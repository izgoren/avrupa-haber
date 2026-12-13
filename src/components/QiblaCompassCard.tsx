import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Camera, CheckCircle2, Compass, LocateFixed, RotateCcw } from './Icons';
import { QiblaArModal, requestCompassSensorPermission } from './QiblaArModal';

const KAABA_LAT = 21.422487;
const KAABA_LNG = 39.826206;

interface CityPreset {
  id: string;
  name: string;
  lat: number;
  lng: number;
}

const CITY_PRESETS: CityPreset[] = [
  { id: 'bursa', name: 'Bursa', lat: 40.1885, lng: 29.061 },
  { id: 'istanbul', name: 'İstanbul', lat: 41.0082, lng: 28.9784 },
  { id: 'ankara', name: 'Ankara', lat: 39.9334, lng: 32.8597 },
  { id: 'izmir', name: 'İzmir', lat: 38.4237, lng: 27.1428 },
  { id: 'antalya', name: 'Antalya', lat: 36.8969, lng: 30.7133 },
  { id: 'konya', name: 'Konya', lat: 37.8746, lng: 32.4932 },
  { id: 'adana', name: 'Adana', lat: 37.0, lng: 35.3213 },
  { id: 'gaziantep', name: 'Gaziantep', lat: 37.0662, lng: 37.3833 },
  { id: 'kayseri', name: 'Kayseri', lat: 38.7312, lng: 35.4787 },
  { id: 'eskisehir', name: 'Eskişehir', lat: 39.7767, lng: 30.5206 },
  { id: 'samsun', name: 'Samsun', lat: 41.2867, lng: 36.33 },
  { id: 'trabzon', name: 'Trabzon', lat: 41.0027, lng: 39.7168 },
  { id: 'erzurum', name: 'Erzurum', lat: 39.9055, lng: 41.2658 },
  { id: 'diyarbakir', name: 'Diyarbakır', lat: 37.9144, lng: 40.2306 },
  { id: 'canakkale', name: 'Çanakkale', lat: 40.1553, lng: 26.4142 },
  { id: 'kocaeli', name: 'Kocaeli', lat: 40.7654, lng: 29.9408 },
];

function toRadians(deg: number): number {
  return (deg * Math.PI) / 180;
}

function toDegrees(rad: number): number {
  return (rad * 180) / Math.PI;
}

export function calculateQiblaBearing(lat: number, lng: number): number {
  const phi1 = toRadians(lat);
  const phi2 = toRadians(KAABA_LAT);
  const deltaLambda = toRadians(KAABA_LNG - lng);

  const y = Math.sin(deltaLambda) * Math.cos(phi2);
  const x =
    Math.cos(phi1) * Math.sin(phi2) -
    Math.sin(phi1) * Math.cos(phi2) * Math.cos(deltaLambda);

  const bearing = (toDegrees(Math.atan2(y, x)) + 360) % 360;
  return bearing;
}

export function calculateDistanceToKaabaKm(lat: number, lng: number): number {
  const R = 6371;
  const dLat = toRadians(KAABA_LAT - lat);
  const dLng = toRadians(KAABA_LNG - lng);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat)) * Math.cos(toRadians(KAABA_LAT)) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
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
  const index = Math.round(((deg % 360) + 360) % 360 / 45) % 8;
  return dirs[index];
}

function normalizeSignedAngle(deg: number): number {
  return ((((deg + 180) % 360) + 360) % 360) - 180;
}

interface DeviceOrientationEventWithCompass extends DeviceOrientationEvent {
  webkitCompassHeading?: number;
  webkitCompassAccuracy?: number;
}

interface DeviceOrientationEventConstructorWithPermission {
  requestPermission?: () => Promise<'granted' | 'denied'>;
}

interface QiblaCompassCardProps {
  geoCoords: { lat: number; lng: number } | null;
  cityLabel?: string;
  geolocating: boolean;
  onUseGeolocation: () => void;
  arOpen?: boolean;
  onOpenAr?: () => void;
  onCloseAr?: () => void;
}

const COMPASS_TICKS = Array.from({ length: 72 }, (_, idx) => idx * 5);

export function QiblaCompassCard({
  geoCoords,
  cityLabel,
  geolocating,
  onUseGeolocation,
  arOpen: controlledArOpen,
  onOpenAr,
  onCloseAr,
}: QiblaCompassCardProps) {
  const [selectedCityId, setSelectedCityId] = useState<string>('bursa');
  const [useCityOverride, setUseCityOverride] = useState<boolean>(false);
  const [liveActive, setLiveActive] = useState<boolean>(false);
  const [internalArOpen, setInternalArOpen] = useState<boolean>(false);
  const [heading, setHeading] = useState<number | null>(null);
  const [sensorNote, setSensorNote] = useState<string | null>(null);
  const [isAbsoluteHeading, setIsAbsoluteHeading] = useState<boolean>(false);

  const isArOpen = controlledArOpen !== undefined ? controlledArOpen : internalArOpen;

  const smoothHeadingRef = useRef<number | null>(null);
  const alignedHapticRef = useRef<boolean>(false);
  const sensorTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    if (geoCoords) {
      setUseCityOverride(false);
    }
  }, [geoCoords]);

  const activeLocation = useMemo(() => {
    if (geoCoords && !useCityOverride) {
      return {
        label: cityLabel && cityLabel !== 'Bursa' ? cityLabel : 'Mevcut GPS Konumu',
        lat: geoCoords.lat,
        lng: geoCoords.lng,
        isGps: true,
      };
    }
    const preset = CITY_PRESETS.find((c) => c.id === selectedCityId) || CITY_PRESETS[0];
    return {
      label: preset.name,
      lat: preset.lat,
      lng: preset.lng,
      isGps: false,
    };
  }, [geoCoords, useCityOverride, selectedCityId, cityLabel]);

  const qiblaBearing = useMemo(
    () => calculateQiblaBearing(activeLocation.lat, activeLocation.lng),
    [activeLocation.lat, activeLocation.lng]
  );

  const distanceKm = useMemo(
    () => calculateDistanceToKaabaKm(activeLocation.lat, activeLocation.lng),
    [activeLocation.lat, activeLocation.lng]
  );

  const directionInfo = useMemo(() => getDirectionLabelTr(qiblaBearing), [qiblaBearing]);

  const stopLiveCompass = useCallback(() => {
    setLiveActive(false);
    setHeading(null);
    setIsAbsoluteHeading(false);
    smoothHeadingRef.current = null;
    alignedHapticRef.current = false;
    if (sensorTimeoutRef.current !== null) {
      window.clearTimeout(sensorTimeoutRef.current);
      sensorTimeoutRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (isArOpen && liveActive) {
      stopLiveCompass();
    }
  }, [isArOpen, liveActive, stopLiveCompass]);

  const handleOpenArCamera = async () => {
    if (liveActive) {
      stopLiveCompass();
    }
    await requestCompassSensorPermission();
    if (onOpenAr) {
      onOpenAr();
    } else {
      setInternalArOpen(true);
    }
  };

  const handleCloseArCamera = () => {
    if (onCloseAr) {
      onCloseAr();
    } else {
      setInternalArOpen(false);
    }
  };

  useEffect(() => {
    if (!liveActive) return;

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

    const handleOrientation = (event: Event, fromAbsolute: boolean) => {
      const e = event as DeviceOrientationEventWithCompass;
      let rawHeading: number | null = null;
      let absoluteFlag = fromAbsolute;

      if (typeof e.webkitCompassHeading === 'number' && Number.isFinite(e.webkitCompassHeading)) {
        rawHeading = e.webkitCompassHeading;
        absoluteFlag = true;
      } else if (typeof e.alpha === 'number' && Number.isFinite(e.alpha)) {
        if (fromAbsolute || e.absolute) {
          absoluteFlag = true;
        }
        const screenAngle = getScreenAngle();
        rawHeading = (360 - e.alpha + screenAngle) % 360;
      }

      if (rawHeading === null) return;
      if (!fromAbsolute && absoluteListening) return;

      gotReading = true;
      if (sensorTimeoutRef.current !== null) {
        window.clearTimeout(sensorTimeoutRef.current);
        sensorTimeoutRef.current = null;
      }

      const normalized = ((rawHeading % 360) + 360) % 360;
      if (smoothHeadingRef.current === null) {
        smoothHeadingRef.current = normalized;
      } else {
        const delta = normalizeSignedAngle(normalized - smoothHeadingRef.current);
        smoothHeadingRef.current = ((smoothHeadingRef.current + delta * 0.25) % 360 + 360) % 360;
      }

      setIsAbsoluteHeading(absoluteFlag);
      setHeading(smoothHeadingRef.current);
      setSensorNote(null);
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

    sensorTimeoutRef.current = window.setTimeout(() => {
      if (!gotReading) {
        setLiveActive(false);
        setHeading(null);
        setSensorNote(
          'Bu cihazda canlı pusula sensörü algılanamadı. Sabit Kuzey (K) pusulasını kullanarak kıble açısına göre yönünüzü belirleyebilirsiniz.'
        );
      }
    }, 2600);

    return () => {
      window.removeEventListener('deviceorientationabsolute', onAbsolute, true);
      window.removeEventListener('deviceorientation', onStandard, true);
      if (sensorTimeoutRef.current !== null) {
        window.clearTimeout(sensorTimeoutRef.current);
        sensorTimeoutRef.current = null;
      }
    };
  }, [liveActive]);

  const handleToggleLiveCompass = async () => {
    if (liveActive) {
      stopLiveCompass();
      setSensorNote(null);
      return;
    }

    setSensorNote(null);

    if (typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) {
      setSensorNote(
        'Tarayıcınız canlı pusula sensörünü desteklemiyor. Sabit Kuzey (K) pusulası üzerinden kıble açısını takip edebilirsiniz.'
      );
      return;
    }

    const OrientationCtor =
      window.DeviceOrientationEvent as unknown as DeviceOrientationEventConstructorWithPermission;

    if (typeof OrientationCtor.requestPermission === 'function') {
      try {
        const permission = await OrientationCtor.requestPermission();
        if (permission !== 'granted') {
          setSensorNote(
            'Pusula sensörü izni verilmedi. Telefon ayarlarından Hareket ve Yön erişimine izin vererek canlı pusulayı kullanabilirsiniz.'
          );
          return;
        }
      } catch {
        setSensorNote(
          'Pusula izni alınamadı. Sayfayı güvenli (HTTPS) bağlantı üzerinden açtığınızdan emin olun.'
        );
        return;
      }
    }

    smoothHeadingRef.current = null;
    setLiveActive(true);
  };

  // Relative turn delta when live heading is available
  const turnDelta = useMemo(() => {
    if (heading === null) return null;
    return normalizeSignedAngle(qiblaBearing - heading);
  }, [heading, qiblaBearing]);

  const isAligned = turnDelta !== null && Math.abs(turnDelta) <= 5;

  useEffect(() => {
    if (isAligned && !alignedHapticRef.current) {
      alignedHapticRef.current = true;
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        try {
          navigator.vibrate(25);
        } catch {
          // ignore vibration unsupported
        }
      }
    } else if (!isAligned) {
      alignedHapticRef.current = false;
    }
  }, [isAligned]);

  // Dial rotation: in live mode, rotate dial by -heading so North moves accurately and Qibla hits 0° (top) when aligned
  const dialRotation = liveActive && heading !== null ? -heading : 0;

  const liveGuidanceText = useMemo(() => {
    if (!liveActive) {
      return `Kuzey (K) referansına göre saat yönünde ${qiblaBearing.toFixed(1)}° (${directionInfo.full})`;
    }
    if (heading === null) {
      return 'Pusula sensörü bekleniyor... Telefonu yere paralel tutun.';
    }
    if (isAligned) {
      return 'Kıble yönü hizalandı — Telefonun üst kenarı Kâbe yönündedir.';
    }
    const absDeg = Math.round(Math.abs(turnDelta ?? 0));
    return (turnDelta ?? 0) > 0
      ? `Kıble için sağa doğru ${absDeg}° dönün →`
      : `← Kıble için sola doğru ${absDeg}° dönün`;
  }, [liveActive, heading, isAligned, turnDelta, qiblaBearing, directionInfo.full]);

  return (
    <section
      id="kible-pusulasi"
      aria-label="Kıble Yönü Pusulası"
      className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden"
    >
      {/* Header */}
      <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
              isAligned
                ? 'bg-emerald-600 text-white'
                : 'bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300'
            }`}
          >
            <Compass className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-50">
              Kıble Pusulası
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
              {activeLocation.label} · Kâbe&apos;ye {distanceKm.toLocaleString('tr-TR')} km
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <label htmlFor="qibla-city-select" className="sr-only">
            Kıble için şehir seçin
          </label>
          <select
            id="qibla-city-select"
            value={activeLocation.isGps ? '__gps__' : selectedCityId}
            onChange={(e) => {
              const val = e.target.value;
              if (val === '__gps__') {
                setUseCityOverride(false);
                if (!geoCoords) {
                  onUseGeolocation();
                }
              } else {
                setSelectedCityId(val);
                setUseCityOverride(true);
              }
            }}
            className="min-h-[38px] px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
          >
            {geoCoords && <option value="__gps__">GPS Konumum</option>}
            {CITY_PRESETS.map((city) => (
              <option key={city.id} value={city.id}>
                {city.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Body */}
      <div className="p-5 grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
        {/* Left: SVG Compass Dial */}
        <div className="md:col-span-6 flex flex-col items-center justify-center">
          <div className="relative w-60 h-60 sm:w-64 sm:h-64 flex items-center justify-center">
            <svg
              viewBox="0 0 240 240"
              className="w-full h-full select-none"
              role="img"
              aria-label={`Kıble yönü ${qiblaBearing.toFixed(1)} derece ${directionInfo.full}`}
            >
              {/* Fixed Top Phone Reference Chevron */}
              <polygon
                points="120,4 114,15 126,15"
                className={
                  isAligned
                    ? 'fill-emerald-600 dark:fill-emerald-400'
                    : 'fill-teal-700 dark:fill-teal-400'
                }
              />

              {/* Outer Ring */}
              <circle
                cx="120"
                cy="120"
                r="102"
                fill="none"
                strokeWidth={isAligned ? '3.5' : '2'}
                className={
                  isAligned
                    ? 'stroke-emerald-500 dark:stroke-emerald-400 transition-colors'
                    : 'stroke-slate-200 dark:stroke-slate-700 transition-colors'
                }
              />
              <circle
                cx="120"
                cy="120"
                r="92"
                fill="none"
                strokeWidth="1"
                className="stroke-slate-200/80 dark:stroke-slate-800"
              />

              {/* Rotating Compass Rose + Qibla Pointer */}
              <g transform={`rotate(${dialRotation.toFixed(2)} 120 120)`}>
                {/* 5° and 30° degree ticks */}
                {COMPASS_TICKS.map((deg) => {
                  const isMajor = deg % 90 === 0;
                  const isMedium = deg % 30 === 0;
                  const y1 = isMajor ? 22 : isMedium ? 24 : 27;
                  const y2 = 31;
                  return (
                    <line
                      key={deg}
                      x1="120"
                      y1={y1}
                      x2="120"
                      y2={y2}
                      transform={`rotate(${deg} 120 120)`}
                      strokeWidth={isMajor ? '2.2' : isMedium ? '1.5' : '1'}
                      className={
                        deg === 0
                          ? 'stroke-rose-600 dark:stroke-rose-400'
                          : isMajor
                          ? 'stroke-slate-700 dark:stroke-slate-200'
                          : 'stroke-slate-300 dark:stroke-slate-600'
                      }
                    />
                  );
                })}

                {/* Cardinal Letters */}
                <text
                  x="120"
                  y="46"
                  textAnchor="middle"
                  className="fill-rose-600 dark:fill-rose-400 text-[13px] font-bold font-mono"
                >
                  K
                </text>
                <text
                  x="196"
                  y="124"
                  textAnchor="middle"
                  className="fill-slate-600 dark:fill-slate-300 text-[12px] font-bold font-mono"
                >
                  D
                </text>
                <text
                  x="120"
                  y="203"
                  textAnchor="middle"
                  className="fill-slate-600 dark:fill-slate-300 text-[12px] font-bold font-mono"
                >
                  G
                </text>
                <text
                  x="44"
                  y="124"
                  textAnchor="middle"
                  className="fill-slate-600 dark:fill-slate-300 text-[12px] font-bold font-mono"
                >
                  B
                </text>

                {/* Intercardinal subtle labels */}
                <text
                  x="173"
                  y="71"
                  textAnchor="middle"
                  className="fill-slate-400 dark:fill-slate-500 text-[9px] font-semibold font-mono"
                >
                  KD
                </text>
                <text
                  x="173"
                  y="176"
                  textAnchor="middle"
                  className="fill-slate-400 dark:fill-slate-500 text-[9px] font-semibold font-mono"
                >
                  GD
                </text>
                <text
                  x="67"
                  y="176"
                  textAnchor="middle"
                  className="fill-slate-400 dark:fill-slate-500 text-[9px] font-semibold font-mono"
                >
                  GB
                </text>
                <text
                  x="67"
                  y="71"
                  textAnchor="middle"
                  className="fill-slate-400 dark:fill-slate-500 text-[9px] font-semibold font-mono"
                >
                  KB
                </text>

                {/* Subtle crosshairs */}
                <line
                  x1="120"
                  y1="56"
                  x2="120"
                  y2="184"
                  strokeWidth="1"
                  strokeDasharray="2 3"
                  className="stroke-slate-200 dark:stroke-slate-800"
                />
                <line
                  x1="56"
                  y1="120"
                  x2="184"
                  y2="120"
                  strokeWidth="1"
                  strokeDasharray="2 3"
                  className="stroke-slate-200 dark:stroke-slate-800"
                />

                {/* Qibla Bearing Vector & Kaaba Marker */}
                <g transform={`rotate(${qiblaBearing.toFixed(2)} 120 120)`}>
                  {/* Dashed tail */}
                  <line
                    x1="120"
                    y1="120"
                    x2="120"
                    y2="164"
                    strokeWidth="2"
                    strokeLinecap="round"
                    className="stroke-slate-300 dark:stroke-slate-600"
                  />
                  {/* Main Qibla needle shaft */}
                  <line
                    x1="120"
                    y1="120"
                    x2="120"
                    y2="46"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    className={
                      isAligned
                        ? 'stroke-emerald-600 dark:stroke-emerald-400'
                        : 'stroke-teal-700 dark:stroke-teal-400'
                    }
                  />
                  {/* Arrowhead */}
                  <polygon
                    points="120,36 112,52 128,52"
                    className={
                      isAligned
                        ? 'fill-emerald-600 dark:fill-emerald-400'
                        : 'fill-teal-700 dark:fill-teal-400'
                    }
                  />
                  {/* Stylized Kaaba Emblem at outer edge */}
                  <g transform="translate(120, 26)">
                    <rect
                      x="-8"
                      y="-8"
                      width="16"
                      height="16"
                      rx="3"
                      className="fill-slate-900 dark:fill-slate-100 stroke-amber-400 dark:stroke-amber-500"
                      strokeWidth="1.5"
                    />
                    <line
                      x1="-7"
                      y1="-2.5"
                      x2="7"
                      y2="-2.5"
                      className="stroke-amber-400 dark:stroke-amber-500"
                      strokeWidth="2"
                    />
                  </g>
                </g>
              </g>

              {/* Center Pivot */}
              <circle
                cx="120"
                cy="120"
                r="7"
                className={
                  isAligned
                    ? 'fill-emerald-600 dark:fill-emerald-400'
                    : 'fill-teal-700 dark:fill-teal-400'
                }
              />
              <circle cx="120" cy="120" r="3" className="fill-white dark:fill-slate-900" />
            </svg>
          </div>
        </div>

        {/* Right: Bearing Readout, Guidance & Controls */}
        <div className="md:col-span-6 space-y-4">
          {/* Primary Readout Box */}
          <div
            className={`rounded-xl border p-4 space-y-2 transition-colors ${
              isAligned
                ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50/80 dark:bg-emerald-950/40'
                : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40'
            }`}
          >
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Kıble Açısı
              </span>
              <span className="text-xs font-semibold text-teal-700 dark:text-teal-300">
                {directionInfo.full} ({directionInfo.short})
              </span>
            </div>

            <div className="flex items-baseline gap-2.5">
              <span className="font-mono tabular-nums text-3xl font-bold text-slate-900 dark:text-slate-50">
                {qiblaBearing.toFixed(1)}°
              </span>
              {liveActive && heading !== null && (
                <span className="font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400">
                  Cihaz: {Math.round(heading)}°
                </span>
              )}
            </div>

            <div className="pt-1 flex items-start gap-2 text-xs leading-relaxed">
              {isAligned && (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              )}
              <p
                className={
                  isAligned
                    ? 'font-semibold text-emerald-800 dark:text-emerald-200'
                    : 'text-slate-600 dark:text-slate-300'
                }
              >
                {liveGuidanceText}
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => {
                void handleOpenArCamera();
              }}
              className="min-h-[44px] w-full px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              <Camera className="w-4 h-4 shrink-0" />
              <span>AR Kamera ile Kıbleyi Bul</span>
            </button>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  void handleToggleLiveCompass();
                }}
                aria-pressed={liveActive}
                className={`min-h-[42px] flex-1 px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap ${
                  liveActive
                    ? 'bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-slate-200 text-white dark:text-slate-900'
                    : 'border border-teal-700/30 dark:border-teal-500/40 bg-teal-50/70 dark:bg-teal-950/40 hover:bg-teal-100/70 dark:hover:bg-teal-900/50 text-teal-800 dark:text-teal-200'
                }`}
              >
                {liveActive ? (
                  <>
                    <RotateCcw className="w-4 h-4 shrink-0" />
                    <span>Canlı Pusulayı Durdur</span>
                  </>
                ) : (
                  <>
                    <Compass className="w-4 h-4 shrink-0" />
                    <span>Canlı Pusulayı Başlat</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setUseCityOverride(false);
                  onUseGeolocation();
                }}
                disabled={geolocating}
                className="min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap disabled:opacity-60"
              >
                <LocateFixed className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400 shrink-0" />
                <span>{geolocating ? 'Konum...' : 'GPS Konumum'}</span>
              </button>
            </div>
          </div>

          {/* Sensor / Calibration Hint */}
          {sensorNote ? (
            <p className="text-xs text-amber-800 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 rounded-xl px-3 py-2 leading-relaxed">
              {sensorNote}
            </p>
          ) : (
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
              {liveActive
                ? isAbsoluteHeading
                  ? 'Doğruluk için telefonu yere paralel tutun, metal yüzeylerden uzak durun ve gerekirse havada 8 çizerek kalibre edin.'
                  : 'Bağıl sensör algılandı; en doğru sonuç için cihazı yere paralel tutup kalibre edin.'
                : 'AR Kamera ile telefonu dik tutarak gerçek görüntü üzerinde Kâbe yönünü görebilir veya canlı pusulayı kullanabilirsiniz.'}
            </p>
          )}
        </div>
      </div>

      <QiblaArModal
        open={isArOpen}
        onClose={handleCloseArCamera}
        qiblaBearing={qiblaBearing}
        distanceKm={distanceKm}
        locationLabel={activeLocation.label}
        geolocating={geolocating}
        onUseGeolocation={() => {
          setUseCityOverride(false);
          onUseGeolocation();
        }}
      />
    </section>
  );
}
