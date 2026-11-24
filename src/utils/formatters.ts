import type { PrayerTimings } from '../types';

export function formatTry(value: number, decimals = 2): string {
  if (!Number.isFinite(value)) return '—';
  return new Intl.NumberFormat('tr-TR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function formatUsd(value: number, decimals = 2): string {
  if (!Number.isFinite(value)) return '—';
  return new Intl.NumberFormat('tr-TR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function formatRelativeTimeTr(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return 'Bugün';
  const diffMs = Date.now() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return 'Az önce';
  if (diffMin < 60) return `${diffMin} dk önce`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours} sa önce`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return 'Dün';
  return new Intl.DateTimeFormat('tr-TR', {
    day: 'numeric',
    month: 'short',
  }).format(date);
}

export function formatTimeShort(isoDate: string): string {
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return '--:--';
  return new Intl.DateTimeFormat('tr-TR', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(d);
}

export function isSafeHttpUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export interface PrayerScheduleItem {
  key: keyof PrayerTimings;
  label: string;
  time: string;
  minutes: number;
}

export interface NextPrayerState {
  schedule: PrayerScheduleItem[];
  nextKey: keyof PrayerTimings;
  nextLabel: string;
  nextTime: string;
  countdownText: string;
  progressPercent: number;
  cityClock: string;
  miladiDateTr: string;
}

function parseHHMM(timeStr: string): number {
  const parts = timeStr.split(':');
  const h = Number(parts[0]) || 0;
  const m = Number(parts[1]) || 0;
  return h * 60 + m;
}

export function computePrayerCountdown(
  timings: PrayerTimings,
  timezone: string,
  now = new Date()
): NextPrayerState {
  const schedule: PrayerScheduleItem[] = [
    { key: 'Imsak', label: 'İmsak', time: timings.Imsak, minutes: parseHHMM(timings.Imsak) },
    { key: 'Sunrise', label: 'Güneş', time: timings.Sunrise, minutes: parseHHMM(timings.Sunrise) },
    { key: 'Dhuhr', label: 'Öğle', time: timings.Dhuhr, minutes: parseHHMM(timings.Dhuhr) },
    { key: 'Asr', label: 'İkindi', time: timings.Asr, minutes: parseHHMM(timings.Asr) },
    { key: 'Maghrib', label: 'Akşam', time: timings.Maghrib, minutes: parseHHMM(timings.Maghrib) },
    { key: 'Isha', label: 'Yatsı', time: timings.Isha, minutes: parseHHMM(timings.Isha) },
  ];

  let h = now.getHours();
  let m = now.getMinutes();
  let s = now.getSeconds();
  let miladiDateTr = '';

  try {
    const timeParts = new Intl.DateTimeFormat('en-GB', {
      timeZone: timezone,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).formatToParts(now);

    const getPart = (type: string) => Number(timeParts.find((p) => p.type === type)?.value ?? 0);
    h = getPart('hour') % 24;
    m = getPart('minute');
    s = getPart('second');

    miladiDateTr = new Intl.DateTimeFormat('tr-TR', {
      timeZone: timezone,
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      weekday: 'long',
    }).format(now);
  } catch {
    miladiDateTr = new Intl.DateTimeFormat('tr-TR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      weekday: 'long',
    }).format(now);
  }

  const nowSeconds = h * 3600 + m * 60 + s;
  let nextIdx = schedule.findIndex((item) => item.minutes * 60 > nowSeconds);
  let targetSeconds = 0;
  let prevSeconds = 0;

  if (nextIdx === -1) {
    // Next is tomorrow's Imsak
    nextIdx = 0;
    targetSeconds = schedule[0].minutes * 60 + 24 * 3600;
    prevSeconds = schedule[schedule.length - 1].minutes * 60;
  } else if (nextIdx === 0) {
    targetSeconds = schedule[0].minutes * 60;
    prevSeconds = schedule[schedule.length - 1].minutes * 60 - 24 * 3600;
  } else {
    targetSeconds = schedule[nextIdx].minutes * 60;
    prevSeconds = schedule[nextIdx - 1].minutes * 60;
  }

  const remaining = Math.max(0, targetSeconds - nowSeconds);
  const remH = Math.floor(remaining / 3600);
  const remM = Math.floor((remaining % 3600) / 60);
  const remS = remaining % 60;

  const pad = (n: number) => String(n).padStart(2, '0');
  const countdownText = `${pad(remH)}:${pad(remM)}:${pad(remS)}`;

  const totalSpan = Math.max(1, targetSeconds - prevSeconds);
  const elapsed = Math.max(0, nowSeconds - prevSeconds);
  const progressPercent = Math.min(100, Math.max(0, Math.round((elapsed / totalSpan) * 100)));

  return {
    schedule,
    nextKey: schedule[nextIdx].key,
    nextLabel: schedule[nextIdx].label,
    nextTime: schedule[nextIdx].time,
    countdownText,
    progressPercent,
    cityClock: `${pad(h)}:${pad(m)}`,
    miladiDateTr,
  };
}
