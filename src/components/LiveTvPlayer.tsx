import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { Maximize2, Minimize2, RefreshCw, Tv, Volume2, VolumeX, X } from './Icons';

const TRT_HABER_STREAMS = [
  'https://tv-trthaber.medya.trt.com.tr/master.m3u8',
  'https://tv-trthaber.medya.trt.com.tr/master_720.m3u8',
  'https://tv-trthaber.medya.trt.com.tr/master_480.m3u8',
];

interface LiveTvPlayerProps {
  onClose: () => void;
}

type TvStatus = 'loading' | 'playing' | 'error';

const DEFAULT_TV_VOLUME = 0.15;

export const LiveTvPlayer = memo(function LiveTvPlayer({ onClose }: LiveTvPlayerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const hlsRef = useRef<{
    destroy: () => void;
    stopLoad?: () => void;
    startLoad?: () => void;
  } | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const [status, setStatus] = useState<TvStatus>('loading');
  const [muted, setMuted] = useState<boolean>(false);
  const [volume, setVolume] = useState<number>(DEFAULT_TV_VOLUME);
  const [autoplayMutedHint, setAutoplayMutedHint] = useState<boolean>(false);
  const [expanded, setExpanded] = useState<boolean>(false);
  const [streamIdx, setStreamIdx] = useState<number>(0);
  const [reloadNonce, setReloadNonce] = useState<number>(0);

  const attemptPlay = useCallback((video: HTMLVideoElement) => {
    try {
      video.volume = DEFAULT_TV_VOLUME;
    } catch {
      // iOS Safari treats video.volume as read-only
    }
    video.muted = false;
    setVolume(DEFAULT_TV_VOLUME);
    setMuted(false);
    setAutoplayMutedHint(false);
    const p = video.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        // Browser autoplay policy blocked unmuted play -> fallback to muted so live video starts immediately
        video.muted = true;
        setMuted(true);
        setAutoplayMutedHint(true);
        void video.play().catch(() => {
          // User can tap native video play control
        });
      });
    }
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    let cancelled = false;
    let waitingTimer: number | null = null;
    setStatus('loading');

    const streamUrl = TRT_HABER_STREAMS[streamIdx] || TRT_HABER_STREAMS[0];

    const clearWaitingTimer = () => {
      if (waitingTimer !== null) {
        window.clearTimeout(waitingTimer);
        waitingTimer = null;
      }
    };

    const markPlaying = () => {
      clearWaitingTimer();
      if (!cancelled) setStatus('playing');
    };

    const cleanupHls = () => {
      clearWaitingTimer();
      if (hlsRef.current) {
        try {
          hlsRef.current.destroy();
        } catch {
          // ignore
        }
        hlsRef.current = null;
      }
      video.pause();
      video.removeAttribute('src');
      video.load();
    };

    const onPlaying = () => markPlaying();
    const onCanPlay = () => {
      if (!cancelled && !video.paused && video.readyState >= 3) {
        markPlaying();
      }
    };
    const onTimeUpdate = () => {
      if (!cancelled && video.currentTime > 0 && !video.paused) {
        markPlaying();
      }
    };
    const onWaiting = () => {
      if (cancelled || waitingTimer !== null) return;
      // Avoid flickering overlay on brief micro-buffers
      waitingTimer = window.setTimeout(() => {
        waitingTimer = null;
        if (!cancelled && video.readyState < 3 && !video.paused) {
          setStatus('loading');
        }
      }, 900);
    };
    const onVolumeChange = () => {
      if (!cancelled) {
        setMuted(video.muted || video.volume === 0);
        setVolume(video.volume);
        if (!video.muted && video.volume > 0) setAutoplayMutedHint(false);
      }
    };
    const onNativeError = () => {
      if (cancelled) return;
      clearWaitingTimer();
      if (streamIdx + 1 < TRT_HABER_STREAMS.length) {
        setStreamIdx((prev) => prev + 1);
      } else {
        setStatus('error');
      }
    };

    video.addEventListener('playing', onPlaying);
    video.addEventListener('canplay', onCanPlay);
    video.addEventListener('timeupdate', onTimeUpdate);
    video.addEventListener('waiting', onWaiting);
    video.addEventListener('volumechange', onVolumeChange);

    // MediaSession metadata for PWA lock-screen / system media controls
    if (typeof navigator !== 'undefined' && 'mediaSession' in navigator) {
      try {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: 'TRT Haber',
          artist: 'Canlı TV Yayını',
          album: 'Avrupa Pusula',
        });
        navigator.mediaSession.setActionHandler('stop', () => onCloseRef.current());
      } catch {
        // ignore unsupported mediaSession
      }
    }

    const startStream = async () => {
      try {
        const HlsModule = await import('hls.js');
        if (cancelled) return;
        const Hls = HlsModule.default;

        if (Hls && Hls.isSupported()) {
          const hls = new Hls({
            enableWorker: true,
            // TRT Haber uses standard 6s HLS segments (not LL-HLS); lowLatencyMode causes false stalls
            lowLatencyMode: false,
            liveSyncDurationCount: 3,
            liveMaxLatencyDurationCount: 6,
            maxBufferLength: 15,
            maxMaxBufferLength: 20,
            backBufferLength: 10,
            capLevelToPlayerSize: true,
            startLevel: -1,
            manifestLoadingTimeOut: 12000,
            fragLoadingTimeOut: 20000,
          });
          hlsRef.current = hls;

          hls.on(Hls.Events.MANIFEST_PARSED, () => {
            if (!cancelled) attemptPlay(video);
          });

          hls.on(Hls.Events.ERROR, (_evt, data) => {
            if (!data.fatal || cancelled) return;
            clearWaitingTimer();
            if (data.type === Hls.ErrorTypes.NETWORK_ERROR) {
              if (streamIdx + 1 < TRT_HABER_STREAMS.length) {
                setStreamIdx((prev) => prev + 1);
              } else {
                hls.startLoad();
                setStatus('error');
              }
            } else if (data.type === Hls.ErrorTypes.MEDIA_ERROR) {
              hls.recoverMediaError();
            } else if (streamIdx + 1 < TRT_HABER_STREAMS.length) {
              setStreamIdx((prev) => prev + 1);
            } else {
              setStatus('error');
            }
          });

          hls.loadSource(streamUrl);
          hls.attachMedia(video);
          return;
        }
      } catch {
        // Fallback to native HLS below
      }

      if (cancelled) return;
      // Native HLS playback (iOS PWA / Safari / macOS Safari)
      if (
        video.canPlayType('application/vnd.apple.mpegurl') ||
        video.canPlayType('application/x-mpegURL')
      ) {
        video.addEventListener('error', onNativeError);
        video.src = streamUrl;
        video.load();
        attemptPlay(video);
      } else {
        setStatus('error');
      }
    };

    void startStream();

    return () => {
      cancelled = true;
      video.removeEventListener('playing', onPlaying);
      video.removeEventListener('canplay', onCanPlay);
      video.removeEventListener('timeupdate', onTimeUpdate);
      video.removeEventListener('waiting', onWaiting);
      video.removeEventListener('volumechange', onVolumeChange);
      video.removeEventListener('error', onNativeError);
      cleanupHls();
      if (typeof navigator !== 'undefined' && 'mediaSession' in navigator) {
        try {
          navigator.mediaSession.playbackState = 'none';
        } catch {
          // ignore
        }
      }
    };
  }, [attemptPlay, reloadNonce, streamIdx]);

  // Arkaplanda video indirme ve pil tüketimini tamamen durdur
  useEffect(() => {
    let pausedByBackground = false;
    const handleVisibility = () => {
      const video = videoRef.current;
      const hls = hlsRef.current;
      if (document.visibilityState !== 'visible') {
        if (video && !video.paused) {
          pausedByBackground = true;
          video.pause();
        }
        try {
          hls?.stopLoad?.();
        } catch {
          // ignore
        }
      } else {
        try {
          hls?.startLoad?.();
        } catch {
          // ignore
        }
        if (pausedByBackground && video) {
          pausedByBackground = false;
          void video.play().catch(() => {});
        }
      }
    };
    const handlePageHide = () => {
      const video = videoRef.current;
      if (video) video.pause();
      try {
        hlsRef.current?.stopLoad?.();
      } catch {
        // ignore
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('pagehide', handlePageHide);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('pagehide', handlePageHide);
    };
  }, []);

  // Escape closes expanded mode first, or closes player
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (expanded) {
          setExpanded(false);
        } else {
          onCloseRef.current();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [expanded]);

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !(video.muted || video.volume === 0);
    video.muted = nextMuted;
    if (!nextMuted && video.volume === 0) {
      try {
        video.volume = DEFAULT_TV_VOLUME;
      } catch {
        // ignore read-only volume
      }
      setVolume(DEFAULT_TV_VOLUME);
    }
    setMuted(nextMuted);
    if (!nextMuted) {
      setAutoplayMutedHint(false);
      void video.play().catch(() => {});
    }
  };

  const handleVolumeSlider = (nextVol: number) => {
    const video = videoRef.current;
    const clamped = Math.max(0, Math.min(1, nextVol));
    setVolume(clamped);
    if (!video) return;
    try {
      video.volume = clamped;
    } catch {
      // ignore read-only volume on iOS
    }
    const isZero = clamped === 0;
    video.muted = isZero;
    setMuted(isZero);
    if (!isZero) {
      setAutoplayMutedHint(false);
      void video.play().catch(() => {});
    }
  };

  const handleRetry = () => {
    setStreamIdx(0);
    setReloadNonce((n) => n + 1);
  };

  const containerClass = expanded
    ? 'print:hidden fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-6'
    : 'print:hidden sticky top-14 z-30 md:fixed md:top-auto md:bottom-4 md:left-4 md:z-40 w-full md:w-[440px] lg:w-[490px] px-2 pt-2 md:p-0';

  return (
    <div
      className={containerClass}
      role="region"
      aria-label="TRT Haber Canlı TV Oynatıcı"
      onClick={expanded ? () => setExpanded(false) : undefined}
    >
      <div
        className={`w-full overflow-hidden rounded-2xl border border-slate-700/80 bg-slate-950 text-white shadow-2xl ${
          expanded ? 'max-w-5xl' : ''
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Control Bar */}
        <div className="flex items-center justify-between gap-2 px-3 py-2 bg-slate-900/95 border-b border-slate-800">
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-rose-600 text-white text-[10px] font-bold tracking-wider uppercase shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
              CANLI
            </span>
            <Tv className="w-4 h-4 text-rose-400 shrink-0" />
            <span className="text-xs sm:text-sm font-bold tracking-tight text-white truncate">
              TRT Haber
            </span>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <div className="flex items-center gap-1.5 mr-0.5">
              <button
                type="button"
                onClick={toggleMute}
                title={muted ? 'Sesi aç' : 'Sesi kapat'}
                aria-label={muted ? 'Sesi aç' : 'Sesi kapat'}
                className="min-h-[32px] min-w-[32px] flex items-center justify-center rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
              >
                {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={muted ? 0 : volume}
                onChange={(e) => handleVolumeSlider(Number(e.target.value))}
                aria-label="TV ses düzeyi"
                title={`Ses düzeyi: %${Math.round((muted ? 0 : volume) * 100)}`}
                className="hidden sm:block w-16 h-1.5 accent-rose-500 cursor-pointer"
              />
            </div>

            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              title={expanded ? 'Küçült' : 'Büyüt'}
              aria-label={expanded ? 'Oynatıcıyı küçült' : 'Oynatıcıyı büyüt'}
              className="min-h-[32px] min-w-[32px] flex items-center justify-center rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
            >
              {expanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => onCloseRef.current()}
              title="TV yayınını kapat"
              aria-label="TRT Haber TV yayınını kapat"
              className="min-h-[32px] px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-rose-600 text-slate-100 text-xs font-semibold inline-flex items-center gap-1 transition-colors"
            >
              <X className="w-3.5 h-3.5 shrink-0" />
              <span>Kapat</span>
            </button>
          </div>
        </div>

        {/* 16:9 Live Video Viewport */}
        <div className="relative w-full aspect-video bg-black">
          <video
            ref={videoRef}
            controls
            playsInline
            autoPlay
            className="w-full h-full object-contain bg-black"
          />

          {status === 'loading' && (
            <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center gap-2 bg-slate-950/65">
              <RefreshCw className="w-6 h-6 text-rose-400 animate-spin" />
              <span className="text-xs font-medium text-slate-200">
                TRT Haber canlı yayını bağlanıyor...
              </span>
            </div>
          )}

          {status === 'playing' && autoplayMutedHint && muted && (
            <button
              type="button"
              onClick={toggleMute}
              className="absolute top-3 left-3 px-3 py-1.5 rounded-xl bg-rose-600/95 hover:bg-rose-500 text-white text-xs font-semibold shadow-lg inline-flex items-center gap-1.5 transition-colors"
            >
              <Volume2 className="w-3.5 h-3.5 shrink-0" />
              <span>Sesi Aç</span>
            </button>
          )}

          {status === 'error' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-slate-950/90 p-4 text-center">
              <p className="text-xs sm:text-sm font-medium text-slate-200">
                TRT Haber canlı akışına şu anda ulaşılamıyor.
              </p>
              <button
                type="button"
                onClick={handleRetry}
                className="min-h-[38px] px-4 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5 shrink-0" />
                <span>Tekrar Dene</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
});
