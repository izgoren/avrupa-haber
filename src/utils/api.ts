import type { PrayerTimesResponse } from '../types';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');

export function apiUrl(path: string): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return API_BASE ? `${API_BASE}${normalizedPath}` : normalizedPath;
}

const HIJRI_MONTHS_TR: Record<number, string> = {
  1: 'Muharrem',
  2: 'Safer',
  3: 'Rebiülevvel',
  4: 'Rebiülahir',
  5: 'Cemaziyelevvel',
  6: 'Cemaziyelahir',
  7: 'Recep',
  8: 'Şaban',
  9: 'Ramazan',
  10: 'Şevval',
  11: 'Zilkade',
  12: 'Zilhicce',
};

export async function fetchPrayerTimesDirect(
  coords: { lat: number; lng: number } | null
): Promise<PrayerTimesResponse> {
  const endpoint = coords
    ? `https://api.aladhan.com/v1/timings?latitude=${encodeURIComponent(
        coords.lat.toFixed(4)
      )}&longitude=${encodeURIComponent(coords.lng.toFixed(4))}&method=13`
    : 'https://api.aladhan.com/v1/timingsByCity?city=Istanbul&country=Turkey&method=13';

  const resp = await fetch(endpoint);
  if (!resp.ok) {
    throw new Error(`Aladhan HTTP ${resp.status}`);
  }

  const json = (await resp.json()) as {
    code?: number;
    data?: {
      timings: Record<string, string>;
      date: {
        hijri: {
          day: string;
          year: string;
          month: { number: number; en: string };
        };
      };
      meta: {
        timezone: string;
      };
    };
  };

  if (json.code !== 200 || !json.data) {
    throw new Error('Aladhan invalid payload');
  }

  const { timings, date, meta } = json.data;
  const cleanTime = (t: string | undefined) =>
    t ? t.replace(/\s*\([^)]*\)/g, '').trim() : '--:--';
  const hijriMonthTr = HIJRI_MONTHS_TR[date.hijri.month.number] || date.hijri.month.en;

  return {
    city: coords ? 'Mevcut Konum' : 'İstanbul',
    country: coords ? '' : 'Türkiye',
    timezone: meta.timezone || 'Europe/Istanbul',
    methodName: 'Diyanet İşleri Başkanlığı',
    hijriDate: `${Number(date.hijri.day)} ${hijriMonthTr} ${date.hijri.year}`,
    timings: {
      Imsak: cleanTime(timings.Imsak || timings.Fajr),
      Sunrise: cleanTime(timings.Sunrise),
      Dhuhr: cleanTime(timings.Dhuhr),
      Asr: cleanTime(timings.Asr),
      Maghrib: cleanTime(timings.Maghrib),
      Isha: cleanTime(timings.Isha),
    },
  };
}
