import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  ActivePrayerAlert,
  PrayerNotificationLeadMinutes,
  PrayerNotificationSettings,
  PrayerTimesResponse,
  PrayerTimings,
} from '../types';

const STORAGE_NOTIFY_SETTINGS_KEY = 'pusula_prayer_notify_settings_v1';
const STORAGE_NOTIFIED_LOG_KEY = 'pusula_prayer_notified_log_v1';

const PRAYER_LABELS: Record<keyof PrayerTimings, string> = {
  Imsak: 'İmsak (Sabah)',
  Sunrise: 'Güneş',
  Dhuhr: 'Öğle',
  Asr: 'İkindi',
  Maghrib: 'Akşam',
  Isha: 'Yatsı',
};

const DEFAULT_SETTINGS: PrayerNotificationSettings = {
  enabled: false,
  leadMinutes: 0,
  soundEnabled: true,
  prayers: {
    Imsak: true,
    Sunrise: false,
    Dhuhr: true,
    Asr: true,
    Maghrib: true,
    Isha: true,
  },
};

export type BrowserNotificationPermission = NotificationPermission | 'unsupported';

function readStoredSettings(): PrayerNotificationSettings {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS;
  try {
    const raw = localStorage.getItem(STORAGE_NOTIFY_SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<PrayerNotificationSettings>;
    const lead = parsed.leadMinutes;
    const safeLead: PrayerNotificationLeadMinutes =
      lead === 0 || lead === 5 || lead === 10 || lead === 15 ? lead : 0;
    return {
      enabled: Boolean(parsed.enabled),
      leadMinutes: safeLead,
      soundEnabled: parsed.soundEnabled !== false,
      prayers: {
        Imsak: parsed.prayers?.Imsak ?? true,
        Sunrise: parsed.prayers?.Sunrise ?? false,
        Dhuhr: parsed.prayers?.Dhuhr ?? true,
        Asr: parsed.prayers?.Asr ?? true,
        Maghrib: parsed.prayers?.Maghrib ?? true,
        Isha: parsed.prayers?.Isha ?? true,
      },
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function readNotifiedLog(): Record<string, number> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(STORAGE_NOTIFIED_LOG_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, number>;
    const cutoff = Date.now() - 48 * 60 * 60 * 1000;
    const pruned: Record<string, number> = {};
    for (const [k, ts] of Object.entries(parsed)) {
      if (typeof ts === 'number' && ts > cutoff) {
        pruned[k] = ts;
      }
    }
    return pruned;
  } catch {
    return {};
  }
}

function writeNotifiedLog(log: Record<string, number>) {
  try {
    localStorage.setItem(STORAGE_NOTIFIED_LOG_KEY, JSON.stringify(log));
  } catch {
    // ignore storage quota errors
  }
}

function getPermissionState(): BrowserNotificationPermission {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

function getCityDateAndMinutes(timezone: string, now: Date): { dateKey: string; totalMinutes: number } {
  try {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: timezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(now);

    const getVal = (type: string) => parts.find((p) => p.type === type)?.value ?? '00';
    const year = getVal('year');
    const month = getVal('month');
    const day = getVal('day');
    const hour = Number(getVal('hour')) % 24;
    const minute = Number(getVal('minute'));
    return {
      dateKey: `${year}-${month}-${day}`,
      totalMinutes: hour * 60 + minute,
    };
  } catch {
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return {
      dateKey: `${y}-${m}-${d}`,
      totalMinutes: now.getHours() * 60 + now.getMinutes(),
    };
  }
}

function parsePrayerMinutes(hhmm: string): number {
  const [hStr, mStr] = hhmm.split(':');
  return (Number(hStr) || 0) * 60 + (Number(mStr) || 0);
}

function playGentlePrayerChime(audioCtxRef: { current: AudioContext | null }) {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtx();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    // Warm, calm 4-note acoustic chime (E4 - G#4 - B4 - E5)
    const notes = [329.63, 415.3, 493.88, 659.25];
    const start = ctx.currentTime + 0.03;

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const noteStart = start + idx * 0.24;
      const duration = idx === notes.length - 1 ? 1.15 : 0.55;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, noteStart);

      gain.gain.setValueAtTime(0.0001, noteStart);
      gain.gain.exponentialRampToValueAtTime(0.14, noteStart + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, noteStart + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(noteStart);
      osc.stop(noteStart + duration + 0.05);
    });
  } catch {
    // ignore audio restrictions
  }
}

async function showBrowserOrSwNotification(title: string, body: string, tag: string) {
  if (typeof window === 'undefined' || !('Notification' in window)) return;
  if (Notification.permission !== 'granted') return;

  const iconUrl = `${import.meta.env.BASE_URL}icon-192-v3.png`;
  const options: NotificationOptions = {
    body,
    tag,
    icon: iconUrl,
    badge: iconUrl,
    requireInteraction: false,
  };

  try {
    if ('serviceWorker' in navigator) {
      const reg = await Promise.race([
        navigator.serviceWorker.ready,
        new Promise<null>((resolve) => window.setTimeout(() => resolve(null), 1200)),
      ]);
      if (reg && 'showNotification' in reg) {
        await reg.showNotification(title, options);
        return;
      }
    }
    new Notification(title, options);
  } catch {
    try {
      new Notification(title, options);
    } catch {
      // fallback handled by in-app alert banner
    }
  }
}

interface UsePrayerNotificationsOptions {
  prayer: PrayerTimesResponse | null;
  now: Date;
}

export function usePrayerNotifications({ prayer, now }: UsePrayerNotificationsOptions) {
  const [settings, setSettings] = useState<PrayerNotificationSettings>(() => readStoredSettings());
  const [permission, setPermission] = useState<BrowserNotificationPermission>(() => getPermissionState());
  const [activeAlert, setActiveAlert] = useState<ActivePrayerAlert | null>(null);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const notifiedLogRef = useRef<Record<string, number>>(readNotifiedLog());

  // Persist settings
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_NOTIFY_SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // ignore
    }
  }, [settings]);

  // Keep permission synced and suspend AudioContext in background to save battery
  useEffect(() => {
    const syncPerm = () => {
      if (document.visibilityState !== 'visible') {
        if (audioCtxRef.current && audioCtxRef.current.state === 'running') {
          void audioCtxRef.current.suspend().catch(() => {});
        }
        return;
      }
      setPermission(getPermissionState());
    };
    document.addEventListener('visibilitychange', syncPerm);
    window.addEventListener('focus', syncPerm);
    return () => {
      document.removeEventListener('visibilitychange', syncPerm);
      window.removeEventListener('focus', syncPerm);
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        void audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const unlockAudio = useCallback(() => {
    if (typeof window === 'undefined') return;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtx();
      }
      if (audioCtxRef.current.state === 'suspended') {
        audioCtxRef.current.resume().catch(() => {});
      }
    } catch {
      // ignore
    }
  }, []);

  const dispatchPrayerAlert = useCallback(
    async (
      prayerKey: keyof PrayerTimings,
      prayerTime: string,
      city: string,
      leadMinutes: PrayerNotificationLeadMinutes,
      options?: { isTest?: boolean; soundEnabled?: boolean }
    ) => {
      const prayerLabel = PRAYER_LABELS[prayerKey];
      const isTest = Boolean(options?.isTest);
      const shouldPlaySound = options?.soundEnabled ?? settings.soundEnabled;

      const title =
        leadMinutes === 0
          ? `${prayerLabel} Vakti Geldi`
          : `${prayerLabel} Vaktine ${leadMinutes} Dakika Kaldı`;

      const body =
        leadMinutes === 0
          ? `${city} için ${prayerLabel.toLocaleLowerCase('tr-TR')} ezan vakti (${prayerTime}).`
          : `${city} için ${prayerLabel.toLocaleLowerCase('tr-TR')} vakti saat ${prayerTime} itibarıyla girecek.`;

      setActiveAlert({
        id: `${prayerKey}-${Date.now()}`,
        prayerKey,
        prayerLabel,
        prayerTime,
        city,
        leadMinutes,
        triggeredAt: new Date().toISOString(),
        isTest,
      });

      if (shouldPlaySound) {
        playGentlePrayerChime(audioCtxRef);
      }

      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        try {
          navigator.vibrate([180, 90, 180]);
        } catch {
          // ignore
        }
      }

      await showBrowserOrSwNotification(
        isTest ? `Test · ${title}` : title,
        body,
        `pusula-prayer-${prayerKey}`
      );
    },
    [settings.soundEnabled]
  );

  // Check every second when prayer data is loaded and notifications are enabled
  useEffect(() => {
    if (!settings.enabled || !prayer) return;

    const { dateKey, totalMinutes } = getCityDateAndMinutes(prayer.timezone, now);
    const keys: (keyof PrayerTimings)[] = ['Imsak', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

    for (const key of keys) {
      if (!settings.prayers[key]) continue;
      const timeStr = prayer.timings[key];
      if (!timeStr) continue;

      const prayerMinutes = parsePrayerMinutes(timeStr);
      const targetMinute = (prayerMinutes - settings.leadMinutes + 1440) % 1440;

      if (totalMinutes === targetMinute) {
        const logKey = `${dateKey}:${prayer.city}:${key}:${settings.leadMinutes}`;
        if (!notifiedLogRef.current[logKey]) {
          notifiedLogRef.current[logKey] = Date.now();
          writeNotifiedLog(notifiedLogRef.current);
          void dispatchPrayerAlert(key, timeStr, prayer.city, settings.leadMinutes);
        }
      }
    }
  }, [now, prayer, settings, dispatchPrayerAlert]);

  const enableNotifications = useCallback(async () => {
    unlockAudio();
    let currentPerm = getPermissionState();
    if (currentPerm === 'default' && 'Notification' in window) {
      try {
        currentPerm = await Notification.requestPermission();
      } catch {
        currentPerm = getPermissionState();
      }
    }
    setPermission(currentPerm);
    setSettings((prev) => ({ ...prev, enabled: true }));
    return currentPerm;
  }, [unlockAudio]);

  const disableNotifications = useCallback(() => {
    setSettings((prev) => ({ ...prev, enabled: false }));
  }, []);

  const toggleNotifications = useCallback(async () => {
    if (settings.enabled) {
      disableNotifications();
      return;
    }
    await enableNotifications();
  }, [settings.enabled, disableNotifications, enableNotifications]);

  const setLeadMinutes = useCallback((leadMinutes: PrayerNotificationLeadMinutes) => {
    setSettings((prev) => ({ ...prev, leadMinutes }));
  }, []);

  const toggleSound = useCallback(() => {
    unlockAudio();
    setSettings((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  }, [unlockAudio]);

  const togglePrayerItem = useCallback((key: keyof PrayerTimings) => {
    setSettings((prev) => ({
      ...prev,
      prayers: {
        ...prev.prayers,
        [key]: !prev.prayers[key],
      },
    }));
  }, []);

  const sendTestNotification = useCallback(
    async (nextKey: keyof PrayerTimings = 'Dhuhr', nextTime = '13:05') => {
      unlockAudio();
      let currentPerm = getPermissionState();
      if (currentPerm === 'default' && 'Notification' in window) {
        try {
          currentPerm = await Notification.requestPermission();
        } catch {
          currentPerm = getPermissionState();
        }
      }
      setPermission(currentPerm);

      const city = prayer?.city || 'Bursa';
      const time = prayer?.timings[nextKey] || nextTime;
      await dispatchPrayerAlert(nextKey, time, city, settings.leadMinutes, {
        isTest: true,
        soundEnabled: settings.soundEnabled,
      });
    },
    [unlockAudio, prayer, settings.leadMinutes, settings.soundEnabled, dispatchPrayerAlert]
  );

  const dismissAlert = useCallback(() => {
    setActiveAlert(null);
  }, []);

  return {
    settings,
    permission,
    activeAlert,
    enableNotifications,
    disableNotifications,
    toggleNotifications,
    setLeadMinutes,
    toggleSound,
    togglePrayerItem,
    sendTestNotification,
    dismissAlert,
  };
}
