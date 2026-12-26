import { useCallback, useEffect, useRef, useState } from 'react';

export type RadioStationId = 'off' | 'powerfm' | 'trthaber' | 'radyo45';
export type RadioPlaybackStatus = 'idle' | 'loading' | 'playing' | 'error';

export interface RadioStationMeta {
  id: Exclude<RadioStationId, 'off'>;
  name: string;
  shortName: string;
  streamUrls: string[];
}

export const RADIO_STATIONS: Record<Exclude<RadioStationId, 'off'>, RadioStationMeta> = {
  powerfm: {
    id: 'powerfm',
    name: 'Power FM',
    shortName: 'Power FM',
    streamUrls: [
      'https://live.powerapp.com.tr/powerfmadver/mpeg/icecast.audio',
      '/api/radio/stream?station=powerfm',
      'https://live.powerapp.com.tr/powerfmadver/abr/playlist.m3u8',
    ],
  },
  trthaber: {
    id: 'trthaber',
    name: 'TRT Haber Radyo',
    shortName: 'TRT Haber',
    streamUrls: [
      'https://trt.radyotvonline.net/trthaber',
      '/api/radio/stream?station=trthaber',
      'https://radio-trtradyohaber.live.trt.com.tr/master.m3u8',
    ],
  },
  radyo45: {
    id: 'radyo45',
    name: "Radyo 45'lik",
    shortName: 'Radyo 45',
    streamUrls: [
      'https://stream.radyo45lik.com:4545/stream',
      '/api/radio/stream?station=radyo45',
      'https://stream.radyo45lik.com:4545/',
    ],
  },
};

export function useRadioPlayer() {
  const [station, setStation] = useState<RadioStationId>('off');
  const [status, setStatus] = useState<RadioPlaybackStatus>('idle');
  const [notice, setNotice] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const stationRef = useRef<RadioStationId>('off');
  const candidateIndexRef = useRef<number>(0);
  const noticeTimerRef = useRef<number | null>(null);

  const showNotice = useCallback((message: string | null) => {
    if (noticeTimerRef.current !== null) {
      window.clearTimeout(noticeTimerRef.current);
      noticeTimerRef.current = null;
    }
    setNotice(message);
    if (message) {
      noticeTimerRef.current = window.setTimeout(() => {
        setNotice(null);
        noticeTimerRef.current = null;
      }, 3200);
    }
  }, []);

  const stopAudio = useCallback((silent = false) => {
    stationRef.current = 'off';
    candidateIndexRef.current = 0;
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
    }
    setStation('off');
    setStatus('idle');
    if (typeof navigator !== 'undefined' && 'mediaSession' in navigator) {
      try {
        navigator.mediaSession.playbackState = 'none';
      } catch {
        // ignore unsupported mediaSession updates
      }
    }
    if (!silent) {
      showNotice('Radyo kapatıldı');
    }
  }, [showNotice]);

  const getEligibleUrls = useCallback((audio: HTMLAudioElement, meta: RadioStationMeta): string[] => {
    const supportsHls =
      Boolean(audio.canPlayType('application/vnd.apple.mpegurl')) ||
      Boolean(audio.canPlayType('application/x-mpegURL'));
    return meta.streamUrls.filter((url) => (url.endsWith('.m3u8') ? supportsHls : true));
  }, []);

  const attemptUrlAt = useCallback(
    (
      audio: HTMLAudioElement,
      target: Exclude<RadioStationId, 'off'>,
      urls: string[],
      idx: number
    ) => {
      if (stationRef.current !== target) return;
      const meta = RADIO_STATIONS[target];
      if (idx >= urls.length) {
        setStatus('error');
        showNotice(`${meta.name} yayınına ulaşılamadı`);
        return;
      }
      candidateIndexRef.current = idx;
      audio.src = urls[idx];
      audio.load();
      void audio.play().catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        if (stationRef.current !== target || candidateIndexRef.current !== idx) return;
        attemptUrlAt(audio, target, urls, idx + 1);
      });
    },
    [showNotice]
  );

  const ensureAudio = useCallback((): HTMLAudioElement => {
    if (audioRef.current) return audioRef.current;
    const audio = new Audio();
    audio.preload = 'none';

    audio.addEventListener('playing', () => {
      if (stationRef.current === 'off') return;
      setStatus('playing');
      if (typeof navigator !== 'undefined' && 'mediaSession' in navigator) {
        try {
          navigator.mediaSession.playbackState = 'playing';
        } catch {
          // ignore
        }
      }
    });

    audio.addEventListener('waiting', () => {
      if (stationRef.current === 'off') return;
      setStatus('loading');
    });

    audio.addEventListener('error', () => {
      const activeId = stationRef.current;
      if (activeId === 'off') return;
      const meta = RADIO_STATIONS[activeId];
      const urls = getEligibleUrls(audio, meta);
      const nextIdx = candidateIndexRef.current + 1;
      attemptUrlAt(audio, activeId, urls, nextIdx);
    });

    audioRef.current = audio;
    return audio;
  }, [attemptUrlAt, getEligibleUrls]);

  const playStation = useCallback(
    (target: Exclude<RadioStationId, 'off'>) => {
      const meta = RADIO_STATIONS[target];
      const audio = ensureAudio();
      const urls = getEligibleUrls(audio, meta);

      stationRef.current = target;
      candidateIndexRef.current = 0;
      setStation(target);
      setStatus('loading');
      showNotice(`${meta.name} açılıyor`);

      if (typeof navigator !== 'undefined' && 'mediaSession' in navigator) {
        try {
          navigator.mediaSession.metadata = new MediaMetadata({
            title: meta.name,
            artist: 'Canlı Radyo',
            album: 'Avrupa Pusula',
          });
          navigator.mediaSession.setActionHandler('pause', () => stopAudio(false));
          navigator.mediaSession.setActionHandler('stop', () => stopAudio(false));
        } catch {
          // ignore unsupported mediaSession actions
        }
      }

      attemptUrlAt(audio, target, urls, 0);
    },
    [attemptUrlAt, ensureAudio, getEligibleUrls, showNotice, stopAudio]
  );

  const cycleRadio = useCallback(() => {
    const current = stationRef.current;
    if (current === 'off') {
      playStation('powerfm');
    } else if (current === 'powerfm') {
      playStation('trthaber');
    } else if (current === 'trthaber') {
      playStation('radyo45');
    } else {
      stopAudio(false);
    }
  }, [playStation, stopAudio]);

  // Arkaplanda veri ve pil tüketimini kapatmak için sekme gizlendiğinde canlı radyo akışını durdur
  useEffect(() => {
    const stopOnBackground = () => {
      if (document.visibilityState !== 'visible' && stationRef.current !== 'off') {
        stopAudio(true);
      }
    };
    const stopOnPageHide = () => {
      if (stationRef.current !== 'off') {
        stopAudio(true);
      }
    };
    document.addEventListener('visibilitychange', stopOnBackground);
    window.addEventListener('pagehide', stopOnPageHide);
    return () => {
      document.removeEventListener('visibilitychange', stopOnBackground);
      window.removeEventListener('pagehide', stopOnPageHide);
      stationRef.current = 'off';
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
      const audio = audioRef.current;
      if (audio) {
        audio.pause();
        audio.removeAttribute('src');
        audio.load();
      }
    };
  }, [stopAudio]);

  const activeMeta = station === 'off' ? null : RADIO_STATIONS[station];

  return {
    station,
    activeMeta,
    status,
    notice,
    cycleRadio,
    stopRadio: (silent = false) => stopAudio(silent),
  };
}
