import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  CameraOff,
  CheckCircle2,
  Compass,
  LocateFixed,
  RefreshCw,
  X,
} from './Icons';

interface DeviceOrientationEventWithCompass extends DeviceOrientationEvent {
  webkitCompassHeading?: number;
  webkitCompassAccuracy?: number;
}

interface DeviceOrientationEventConstructorWithPermission {
  requestPermission?: () => Promise<'granted' | 'denied'>;
}

export async function requestCompassSensorPermission(): Promise<'granted' | 'denied' | 'unsupported'> {
  if (typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) {
    return 'unsupported';
  }
  const OrientationCtor =
    window.DeviceOrientationEvent as unknown as DeviceOrientationEventConstructorWithPermission;
  if (typeof OrientationCtor.requestPermission !== 'function') {
    return 'granted';
  }
  try {
    const result = await OrientationCtor.requestPermission();
    return result === 'granted' ? 'granted' : 'denied';
  } catch {
    return 'denied';
  }
}

export function normalizeSignedAngle(deg: number): number {
  return ((((deg + 180) % 360) + 360) % 360) - 180;
}

export function normalizeHeading(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

export interface CameraOrientationInput {
  alpha: number | null;
  beta: number | null;
  gamma: number | null;
  webkitCompassHeading?: number;
  screenAngle?: number;
}

export interface CameraOrientationResult {
  heading: number | null;
  pitchDeg: number;
  isFlat: boolean;
}

/**
 * Computes true horizontal viewing azimuth (0° = North, 90° = East) and horizon pitch
 * for the rear camera (-Z device axis) using the W3C DeviceOrientation Z-X'-Y'' rotation matrix.
 * Invariant to portrait/landscape orientation when held upright.
 */
export function computeCameraHeadingAndPitch(
  input: CameraOrientationInput
): CameraOrientationResult {
  const { alpha, beta, gamma, webkitCompassHeading, screenAngle = 0 } = input;
  const hasEuler =
    typeof alpha === 'number' &&
    Number.isFinite(alpha) &&
    typeof beta === 'number' &&
    Number.isFinite(beta) &&
    typeof gamma === 'number' &&
    Number.isFinite(gamma);

  let pitchDeg = 0;
  let isFlat = false;
  let eulerHeading: number | null = null;

  if (hasEuler) {
    const a = (alpha * Math.PI) / 180;
    const b = (beta * Math.PI) / 180;
    const g = (gamma * Math.PI) / 180;

    const east = -Math.cos(a) * Math.sin(g) - Math.sin(a) * Math.sin(b) * Math.cos(g);
    const north = -Math.sin(a) * Math.sin(g) + Math.cos(a) * Math.sin(b) * Math.cos(g);
    const up = -Math.cos(b) * Math.cos(g);

    const clampedUp = Math.max(-1, Math.min(1, up));
    pitchDeg = (Math.asin(clampedUp) * 180) / Math.PI;

    const horizNorm = Math.hypot(east, north);
    isFlat = horizNorm < 0.22;

    if (!isFlat) {
      eulerHeading = normalizeHeading((Math.atan2(east, north) * 180) / Math.PI);
    } else {
      eulerHeading = normalizeHeading(360 - alpha + screenAngle);
    }
  } else if (typeof alpha === 'number' && Number.isFinite(alpha)) {
    eulerHeading = normalizeHeading(360 - alpha + screenAngle);
  }

  if (typeof webkitCompassHeading === 'number' && Number.isFinite(webkitCompassHeading)) {
    return {
      heading: normalizeHeading(webkitCompassHeading),
      pitchDeg,
      isFlat,
    };
  }

  return {
    heading: eulerHeading,
    pitchDeg,
    isFlat,
  };
}

function getCardinalShort(deg: number): string {
  const normalized = normalizeHeading(deg);
  const map: Record<number, string> = {
    0: 'K',
    45: 'KD',
    90: 'D',
    135: 'GD',
    180: 'G',
    225: 'GB',
    270: 'B',
    315: 'KB',
  };
  return map[normalized] ?? '';
}

function getDirectionLabelTr(deg: number): { short: string; full: string } {
  const dirs = [
    { short: 'K', full: 'Kuzey' },
    { short: 'KD', full: 'Kuzeydoğu' },
    { short: 'D', full: 'Doğu' },
    { short: 'GD', full: 'Güneydoğu' },
    { short: 'G', full: 'Güney' },
    { short: 'GB', full: 'Güneybatı' },
    { short: 'B', full: 'Batı' },
    { short: 'KB', full: 'Kuzeybatı' },
  ];
  const index = Math.round(normalizeHeading(deg) / 45) % 8;
  return dirs[index];
}

export interface QiblaArModalProps {
  open: boolean;
  onClose: () => void;
  qiblaBearing: number;
  distanceKm: number;
  locationLabel: string;
  geolocating: boolean;
  onUseGeolocation: () => void;
}

const TAPE_DEGREES = Array.from({ length: 72 }, (_, idx) => idx * 5);

export function QiblaArModal({
  open,
  onClose,
  qiblaBearing,
  distanceKm,
  locationLabel,
  geolocating,
  onUseGeolocation,
}: QiblaArModalProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const smoothHeadingRef = useRef<number | null>(null);
  const smoothPitchRef = useRef<number>(0);
  const alignedHapticRef = useRef<boolean>(false);
  const dragStartRef = useRef<{ x: number; heading: number } | null>(null);

  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [cameraState, setCameraState] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
  const [cameraError, setCameraError] = useState<string | null>(null);

  const [sensorHeading, setSensorHeading] = useState<number | null>(null);
  const [sensorPitch, setSensorPitch] = useState<number>(0);
  const [isFlatWarning, setIsFlatWarning] = useState<boolean>(false);
  const [sensorFallback, setSensorFallback] = useState<boolean>(false);
  const [manualHeading, setManualHeading] = useState<number>(() =>
    normalizeHeading(qiblaBearing - 28)
  );

  // Keep initial manual preview heading near Qibla when modal opens
  useEffect(() => {
    if (open) {
      setManualHeading(normalizeHeading(qiblaBearing - 28));
    }
  }, [open, qiblaBearing]);

  const stopCameraStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const startCamera = useCallback(
    async (mode: 'environment' | 'user') => {
      stopCameraStream();
      setCameraError(null);

      if (
        typeof navigator === 'undefined' ||
        !navigator.mediaDevices ||
        typeof navigator.mediaDevices.getUserMedia !== 'function'
      ) {
        setCameraState('error');
        setCameraError(
          'Tarayıcınız kamera erişimini desteklemiyor. Sayfanın güvenli (HTTPS) bağlantı üzerinden açıldığından emin olun.'
        );
        return;
      }

      setCameraState('loading');

      try {
        let stream: MediaStream;
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: {
              facingMode: { ideal: mode },
              width: { ideal: 1280 },
              height: { ideal: 720 },
            },
            audio: false,
          });
        } catch {
          // Fallback to any available camera if ideal constraints fail
          stream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: false,
          });
        }

        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          try {
            await videoRef.current.play();
          } catch {
            // autoPlay handles playback once metadata loads
          }
        }
        setCameraState('ready');
      } catch (err) {
        const name = err instanceof DOMException ? err.name : '';
        setCameraState('error');
        if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
          setCameraError(
            'Kamera izni verilmedi. Tarayıcı site ayarlarından kamera erişimine izin verip tekrar deneyebilirsiniz.'
          );
        } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
          setCameraError(
            'Bu cihazda kullanılabilir kamera algılanamadı. Aşağıdaki AR yön çubuğu ile kıbleyi takip edebilirsiniz.'
          );
        } else {
          setCameraError(
            'Kamera başlatılamadı. Başka bir uygulama kamerayı kullanıyor olabilir.'
          );
        }
      }
    },
    [stopCameraStream]
  );

  // Manage camera lifecycle when modal opens/closes or facingMode toggles
  useEffect(() => {
    if (!open) {
      stopCameraStream();
      setCameraState('idle');
      setCameraError(null);
      return;
    }

    void startCamera(facingMode);

    return () => {
      stopCameraStream();
    };
  }, [open, facingMode, startCamera, stopCameraStream]);

  // Escape key closes AR modal
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  // Live DeviceOrientation listener for upright AR camera
  useEffect(() => {
    if (!open) {
      setSensorHeading(null);
      setSensorPitch(0);
      setIsFlatWarning(false);
      setSensorFallback(false);
      smoothHeadingRef.current = null;
      smoothPitchRef.current = 0;
      alignedHapticRef.current = false;
      return;
    }

    let gotReading = false;
    let absoluteListening = false;

    const getScreenAngle = (): number => {
      if (typeof window === 'undefined') return 0;
      if (window.screen?.orientation && typeof window.screen.orientation.angle === 'number') {
        return window.screen.orientation.angle;
      }
      const legacyOrientation = (window as Window & { orientation?: number }).orientation;
      return typeof legacyOrientation === 'number' ? legacyOrientation : 0;
    };

    const handleOrientation = (ev: Event, fromAbsolute: boolean) => {
      const e = ev as DeviceOrientationEventWithCompass;
      if (!fromAbsolute && absoluteListening) return;

      const result = computeCameraHeadingAndPitch({
        alpha: e.alpha,
        beta: e.beta,
        gamma: e.gamma,
        webkitCompassHeading: e.webkitCompassHeading,
        screenAngle: getScreenAngle(),
      });

      if (result.heading === null) return;

      gotReading = true;
      setSensorFallback(false);

      if (smoothHeadingRef.current === null) {
        smoothHeadingRef.current = result.heading;
      } else {
        const diff = normalizeSignedAngle(result.heading - smoothHeadingRef.current);
        smoothHeadingRef.current = normalizeHeading(smoothHeadingRef.current + diff * 0.24);
      }

      smoothPitchRef.current = smoothPitchRef.current + (result.pitchDeg - smoothPitchRef.current) * 0.2;

      setSensorHeading(smoothHeadingRef.current);
      setSensorPitch(smoothPitchRef.current);
      setIsFlatWarning(result.isFlat);
    };

    const onAbsolute = (ev: Event) => {
      absoluteListening = true;
      handleOrientation(ev, true);
    };

    const onStandard = (ev: Event) => {
      handleOrientation(ev, false);
    };

    window.addEventListener('deviceorientationabsolute', onAbsolute, true);
    window.addEventListener('deviceorientation', onStandard, true);

    const timer = window.setTimeout(() => {
      if (!gotReading) {
        setSensorFallback(true);
      }
    }, 2400);

    return () => {
      window.removeEventListener('deviceorientationabsolute', onAbsolute, true);
      window.removeEventListener('deviceorientation', onStandard, true);
      window.clearTimeout(timer);
    };
  }, [open]);

  const effectiveHeading = sensorHeading !== null ? sensorHeading : manualHeading;
  const effectivePitch = sensorHeading !== null ? sensorPitch : 0;

  const turnDelta = useMemo(
    () => normalizeSignedAngle(qiblaBearing - effectiveHeading),
    [qiblaBearing, effectiveHeading]
  );

  const isAligned = Math.abs(turnDelta) <= 5;
  const isInView = Math.abs(turnDelta) <= 34;
  const directionInfo = useMemo(() => getDirectionLabelTr(qiblaBearing), [qiblaBearing]);

  // Subtle haptic confirmation when user locks onto Qibla in live mode
  useEffect(() => {
    if (!open || sensorHeading === null) return;
    if (isAligned && !alignedHapticRef.current) {
      alignedHapticRef.current = true;
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        try {
          navigator.vibrate(30);
        } catch {
          // ignore if unavailable
        }
      }
    } else if (!isAligned) {
      alignedHapticRef.current = false;
    }
  }, [open, sensorHeading, isAligned]);

  if (!open) return null;

  // AR HUD projection geometry (Horizontal FOV ~60° -> ±30° maps to ±180 SVG units)
  const clampedDeltaForView = Math.max(-34, Math.min(34, turnDelta));
  const kaabaX = (clampedDeltaForView / 30) * 180;
  const horizonY = Math.max(-150, Math.min(150, effectivePitch * 5.2));
  const absTurnDeg = Math.round(Math.abs(turnDelta));

  const guidanceText = isAligned
    ? 'Kıble yönü hizalandı'
    : turnDelta > 0
    ? `Sağa doğru ${absTurnDeg}° çevirin →`
    : `← Sola doğru ${absTurnDeg}° çevirin`;

  const handleRequestSensorAgain = async () => {
    const res = await requestCompassSensorPermission();
    if (res === 'granted') {
      setSensorFallback(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950 text-white select-none overflow-hidden flex flex-col"
      role="dialog"
      aria-modal="true"
      aria-label="AR Kamera Kıble Yönü"
      onPointerDown={(e) => {
        if (sensorHeading !== null) return;
        dragStartRef.current = { x: e.clientX, heading: manualHeading };
      }}
      onPointerMove={(e) => {
        if (sensorHeading !== null || !dragStartRef.current) return;
        const dx = e.clientX - dragStartRef.current.x;
        setManualHeading(normalizeHeading(dragStartRef.current.heading - dx * 0.35));
      }}
      onPointerUp={() => {
        dragStartRef.current = null;
      }}
      onPointerCancel={() => {
        dragStartRef.current = null;
      }}
    >
      {/* Live Camera Video Layer */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className={`absolute inset-0 w-full h-full object-cover ${
          cameraState === 'ready' ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Clean Studio Grid Backdrop when Camera is Loading or Unavailable */}
      {cameraState !== 'ready' && (
        <div className="absolute inset-0 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900" />
      )}

      {/* Top Scrim for High-Contrast Daylight Readability */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-slate-950/90 via-slate-950/50 to-transparent" />

      {/* Bottom Scrim for Thumb Controls */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-slate-950/95 via-slate-950/70 to-transparent" />

      {/* Full-Viewport AR SVG Projection Overlay */}
      <svg
        viewBox="-200 -320 400 640"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 w-full h-full"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="qiblaBeamGrad" x1="0" y1="1" x2="0" y2="0">
            <stop
              offset="0%"
              stopColor={isAligned ? '#10b981' : '#14b8a6'}
              stopOpacity="0.45"
            />
            <stop
              offset="100%"
              stopColor={isAligned ? '#34d399' : '#f59e0b'}
              stopOpacity="0.06"
            />
          </linearGradient>
        </defs>

        {/* Subtle Horizon Reference Line */}
        <line
          x1="-200"
          y1={horizonY}
          x2="200"
          y2={horizonY}
          stroke="#ffffff"
          strokeOpacity="0.22"
          strokeWidth="1"
          strokeDasharray="6 6"
        />

        {/* Center Viewfinder Alignment Reticle */}
        <g transform="translate(0, 0)">
          <circle
            cx="0"
            cy="0"
            r="34"
            fill="none"
            stroke={isAligned ? '#10b981' : '#ffffff'}
            strokeOpacity={isAligned ? '0.95' : '0.45'}
            strokeWidth={isAligned ? '2.5' : '1.2'}
            strokeDasharray={isAligned ? undefined : '5 5'}
          />
          <line
            x1="-46"
            y1="0"
            x2="-36"
            y2="0"
            stroke={isAligned ? '#10b981' : '#ffffff'}
            strokeOpacity="0.75"
            strokeWidth="1.5"
          />
          <line
            x1="36"
            y1="0"
            x2="46"
            y2="0"
            stroke={isAligned ? '#10b981' : '#ffffff'}
            strokeOpacity="0.75"
            strokeWidth="1.5"
          />
          <line
            x1="0"
            y1="-46"
            x2="0"
            y2="-36"
            stroke={isAligned ? '#10b981' : '#ffffff'}
            strokeOpacity="0.75"
            strokeWidth="1.5"
          />
          <line
            x1="0"
            y1="36"
            x2="0"
            y2="46"
            stroke={isAligned ? '#10b981' : '#ffffff'}
            strokeOpacity="0.75"
            strokeWidth="1.5"
          />
        </g>

        {/* Perspective Qibla Ground Path + Floating AR Kaaba Beacon when within Camera FOV */}
        {isInView ? (
          <g>
            {/* Perspective Directional Floor Corridor */}
            <polygon
              points={`-52,290 52,290 ${(kaabaX + 16).toFixed(1)},${(horizonY + 38).toFixed(1)} ${(kaabaX - 16).toFixed(1)},${(horizonY + 38).toFixed(1)}`}
              fill="url(#qiblaBeamGrad)"
            />
            <line
              x1="0"
              y1="280"
              x2={kaabaX}
              y2={horizonY + 36}
              stroke={isAligned ? '#34d399' : '#fbbf24'}
              strokeWidth="2.2"
              strokeDasharray="6 6"
              strokeOpacity="0.85"
            />

            {/* Floating AR Kaaba Waypoint */}
            <g transform={`translate(${kaabaX.toFixed(1)}, ${horizonY.toFixed(1)})`}>
              {/* Outer Halo Ring */}
              <circle
                cx="0"
                cy="0"
                r={isAligned ? '36' : '30'}
                fill={isAligned ? '#064e3b' : '#0f172a'}
                fillOpacity="0.78"
                stroke={isAligned ? '#10b981' : '#f59e0b'}
                strokeWidth={isAligned ? '3' : '2'}
              />

              {/* Stylized 3D Kaaba Cube */}
              <g transform="translate(0, -1)">
                <rect
                  x="-15"
                  y="-15"
                  width="30"
                  height="30"
                  rx="4"
                  fill="#0f172a"
                  stroke="#fbbf24"
                  strokeWidth="2"
                />
                {/* Golden Kiswah Band */}
                <line x1="-14" y1="-5" x2="14" y2="-5" stroke="#fbbf24" strokeWidth="3.2" />
                {/* Kaaba Door Detail */}
                <rect x="4" y="1" width="5" height="9" rx="1" fill="#fbbf24" fillOpacity="0.85" />
              </g>

              {/* Floating Distance & Bearing Plate */}
              <g transform="translate(0, 52)">
                <rect
                  x="-64"
                  y="-13"
                  width="128"
                  height="26"
                  rx="8"
                  fill={isAligned ? '#065f46' : '#0f172a'}
                  fillOpacity="0.88"
                  stroke={isAligned ? '#34d399' : '#f59e0b'}
                  strokeWidth="1.2"
                />
                <text
                  x="0"
                  y="4"
                  textAnchor="middle"
                  fill="#ffffff"
                  className="text-[11px] font-mono font-bold"
                >
                  KÂBE · {distanceKm.toLocaleString('tr-TR')} km
                </text>
              </g>
            </g>
          </g>
        ) : (
          /* Off-Screen Edge Turn Indicator */
          <g transform={`translate(${turnDelta > 0 ? '145' : '-145'}, 0)`}>
            <rect
              x="-44"
              y="-36"
              width="88"
              height="72"
              rx="14"
              fill="#0f172a"
              fillOpacity="0.85"
              stroke="#fbbf24"
              strokeWidth="1.8"
            />
            {turnDelta > 0 ? (
              <polygon points="18,0 2,-12 2,12" fill="#fbbf24" transform="translate(8, -10)" />
            ) : (
              <polygon points="-18,0 -2,-12 -2,12" fill="#fbbf24" transform="translate(-8, -10)" />
            )}
            <text
              x="0"
              y="18"
              textAnchor="middle"
              fill="#ffffff"
              className="text-[13px] font-mono font-bold"
            >
              {absTurnDeg}°
            </text>
          </g>
        )}
      </svg>

      {/* Top HUD Bar: Header + Scrolling Compass Azimuth Tape */}
      <div className="relative z-10 px-4 pt-4 pb-2 space-y-2.5">
        <div className="max-w-2xl mx-auto flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="font-display text-base font-bold text-white truncate">
              AR Kıble Kamerası
            </h2>
            <p className="text-xs text-slate-300 truncate">
              {locationLabel} · Kıble {qiblaBearing.toFixed(1)}° ({directionInfo.short})
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="AR kamerayı kapat"
            className="min-h-[44px] min-w-[44px] px-3 rounded-xl bg-slate-900/85 border border-slate-700 hover:bg-slate-800 text-white inline-flex items-center justify-center gap-1.5 text-xs font-semibold transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
            <span className="hidden sm:inline">Kapat</span>
          </button>
        </div>

        {/* Top Scrolling Azimuth Compass Tape */}
        <div className="max-w-lg mx-auto rounded-xl bg-slate-950/75 border border-slate-800 px-2 py-1.5 overflow-hidden">
          <svg
            viewBox="0 0 360 44"
            className="w-full h-11"
            role="img"
            aria-label={`Mevcut cihaz yönü ${Math.round(effectiveHeading)} derece`}
          >
            {/* Fixed Center Lubber Marker */}
            <polygon
              points="180,2 175,9 185,9"
              fill={isAligned ? '#34d399' : '#2dd4bf'}
            />

            {/* Tick Marks & Cardinal Labels inside ±45° Window */}
            {TAPE_DEGREES.map((deg) => {
              const rel = normalizeSignedAngle(deg - effectiveHeading);
              if (Math.abs(rel) > 48) return null;
              const x = 180 + (rel / 45) * 168;
              const isMajor = deg % 45 === 0;
              const isMedium = deg % 15 === 0;
              const label = getCardinalShort(deg);
              return (
                <g key={deg}>
                  <line
                    x1={x.toFixed(1)}
                    y1={isMajor ? 12 : isMedium ? 16 : 20}
                    x2={x.toFixed(1)}
                    y2="26"
                    stroke={deg === 0 ? '#fb7185' : isMajor ? '#ffffff' : '#94a3b8'}
                    strokeWidth={isMajor ? '1.8' : '1'}
                  />
                  {label && (
                    <text
                      x={x.toFixed(1)}
                      y="39"
                      textAnchor="middle"
                      fill={deg === 0 ? '#fb7185' : '#e2e8f0'}
                      className="text-[10px] font-mono font-bold"
                    >
                      {label}
                    </text>
                  )}
                </g>
              );
            })}

            {/* Qibla Diamond Marker on Azimuth Tape */}
            {Math.abs(turnDelta) <= 46 && (
              <g
                transform={`translate(${(180 + (turnDelta / 45) * 168).toFixed(1)}, 19)`}
              >
                <polygon
                  points="0,-7 6,0 0,7 -6,0"
                  fill={isAligned ? '#10b981' : '#f59e0b'}
                  stroke="#ffffff"
                  strokeWidth="1"
                />
              </g>
            )}
          </svg>
        </div>
      </div>

      {/* Center Status / Camera Warning Notice (if applicable) */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-end pb-4 px-4 pointer-events-none">
        {cameraState === 'error' && cameraError && (
          <div className="pointer-events-auto max-w-md w-full mb-3 rounded-xl bg-slate-900/92 border border-amber-500/50 px-4 py-3 text-center space-y-2">
            <div className="flex items-center justify-center gap-2 text-amber-300 text-xs font-semibold">
              <CameraOff className="w-4 h-4 shrink-0" />
              <span>Kamera Kullanılamıyor</span>
            </div>
            <p className="text-xs text-slate-200 leading-relaxed">{cameraError}</p>
            <button
              type="button"
              onClick={() => {
                void startCamera(facingMode);
              }}
              className="min-h-[40px] px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-600 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Kamerayı Tekrar Dene</span>
            </button>
          </div>
        )}

        {isFlatWarning && sensorHeading !== null && (
          <div className="mb-2 px-3.5 py-1.5 rounded-lg bg-amber-950/90 border border-amber-500/50 text-amber-200 text-xs font-medium">
            En doğru AR hizalaması için telefonu yere dik tutun
          </div>
        )}

        {/* Primary Live Alignment Banner */}
        <div
          className={`px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold flex items-center gap-2 transition-colors ${
            isAligned
              ? 'bg-emerald-900/90 border-emerald-400 text-emerald-100'
              : 'bg-slate-950/85 border-slate-700 text-white'
          }`}
        >
          {isAligned ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
          ) : (
            <Compass className="w-4 h-4 text-amber-400 shrink-0" />
          )}
          <span>{guidanceText}</span>
        </div>
      </div>

      {/* Bottom Controls Sheet */}
      <div className="relative z-10 px-4 pb-5 pt-2">
        <div className="max-w-2xl mx-auto rounded-2xl bg-slate-950/90 border border-slate-800 p-4 space-y-3">
          {/* Metrics Row (Zero-Pill Clean Typography) */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
            <div className="flex items-center gap-2 font-mono tabular-nums">
              <span className="text-white font-bold">Kıble {qiblaBearing.toFixed(1)}°</span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span>Yön {Math.round(effectiveHeading)}°</span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span>{distanceKm.toLocaleString('tr-TR')} km</span>
            </div>
            <span className="text-[11px] text-slate-400">
              {sensorHeading !== null ? 'Canlı Sensör Aktif' : 'Manuel Önizleme Modu'}
            </span>
          </div>

          {/* Desktop / Sensorless Manual Pan Slider */}
          {sensorFallback && sensorHeading === null && (
            <div className="space-y-1.5 pt-1 border-t border-slate-800">
              <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400">
                <label htmlFor="ar-manual-heading">
                  Cihaz sensörü bulunamadı — Yönü sürükleyin veya kaydırın
                </label>
                <button
                  type="button"
                  onClick={() => {
                    void handleRequestSensorAgain();
                  }}
                  className="text-teal-400 hover:text-teal-300 font-semibold whitespace-nowrap"
                >
                  Sensörü Dene
                </button>
              </div>
              <input
                id="ar-manual-heading"
                type="range"
                min={0}
                max={359}
                value={Math.round(manualHeading)}
                onChange={(e) => setManualHeading(Number(e.target.value))}
                className="w-full accent-teal-500 h-2 bg-slate-800 rounded-lg cursor-pointer"
              />
            </div>
          )}

          {/* Thumb-Zone Action Controls */}
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() =>
                setFacingMode((prev) => (prev === 'environment' ? 'user' : 'environment'))
              }
              className="min-h-[44px] px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-white inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <Camera className="w-4 h-4 text-teal-400 shrink-0" />
              <span className="truncate">
                {facingMode === 'environment' ? 'Ön Kamera' : 'Arka Kamera'}
              </span>
            </button>

            <button
              type="button"
              onClick={onUseGeolocation}
              disabled={geolocating}
              className="min-h-[44px] px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-white inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap disabled:opacity-60"
            >
              <LocateFixed className="w-4 h-4 text-teal-400 shrink-0" />
              <span className="truncate">{geolocating ? 'Konum...' : 'GPS Konum'}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-3 py-2 rounded-xl bg-teal-700 hover:bg-teal-600 text-xs font-semibold text-white inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <X className="w-4 h-4 shrink-0" />
              <span>Kapat</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
