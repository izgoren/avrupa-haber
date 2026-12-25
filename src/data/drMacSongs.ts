export interface DrMacSongLine {
  en: string;
  tr: string;
  /** Optional clearer pronunciation override for TTS (e.g. "leavin'" -> "leaving") */
  speakText?: string;
}

export interface DrMacSong {
  id: string;
  week: number; // 0 = cumulative
  group?: 'haftalik' | 'kumulatif' | 'ozel';
  badge?: string;
  title: string;
  artist: string;
  bpm: number;
  beatsPerMeasure: 3 | 4;
  beatStyle: 'ballad' | 'rock';
  youtubeId?: string;
  youtubeUrl: string;
  note?: string;
  lines: DrMacSongLine[];
  isCustom?: boolean;
}

export const DR_MAC_BUILTIN_SONGS: DrMacSong[] = [
  {
    id: 'song-week-01',
    week: 1,
    group: 'haftalik',
    badge: '1. Hafta · 1. Kısım',
    title: 'What a Wonderful World (1. Kısım)',
    artist: 'Louis Armstrong',
    bpm: 74,
    beatsPerMeasure: 3,
    beatStyle: 'ballad',
    youtubeId: 'A3yCcXgbKrE',
    youtubeUrl: 'https://www.youtube.com/watch?v=A3yCcXgbKrE',
    note: '1. Hafta şarkı ezberi (1. Kısım): Bir ay boyunca her gün dinleyip ritimle tekrar ederek telaffuzunuzu geliştirin.',
    lines: [
      {
        en: 'I see trees of green, red roses too',
        tr: 'Çok Yeşil ağaçlar görüyorum, kızıl gülleri de',
      },
      {
        en: 'I see them bloom for me and you.',
        tr: 'Senin ve benim için açtıklarını',
      },
      {
        en: 'And I think to myself what a wonderful world.',
        tr: 'Ve düşünüyorum kendi kendime ne harika bir dünya diye.',
      },
    ],
  },
  {
    id: 'song-week-02',
    week: 2,
    group: 'haftalik',
    badge: '2. Hafta · 1. Bölüm',
    title: 'The Final Countdown (1. Bölüm)',
    artist: 'Europe',
    bpm: 112,
    beatsPerMeasure: 4,
    beatStyle: 'rock',
    youtubeId: '9jK-NcRmVcw',
    youtubeUrl: 'https://www.youtube.com/watch?v=9jK-NcRmVcw',
    note: '2. Hafta şarkı ezberi: 4/4 ritimle akıcı şekilde tekrar edin ve kelime atlamadan söyleyin.',
    lines: [
      {
        en: "We're leavin' together",
        speakText: "We're leaving together",
        tr: 'Birlikte ayrılıyoruz.',
      },
      {
        en: "But still it's farewell",
        tr: 'Ama yine de bu bir veda',
      },
      {
        en: "And maybe we'll come back",
        tr: 'Ve belki geri döneriz.',
      },
      {
        en: 'To Earth, who can tell?',
        tr: "Dünya'ya, kim bilir?",
      },
    ],
  },
  {
    id: 'song-week-03',
    week: 3,
    group: 'haftalik',
    badge: '3. Hafta · 2. Bölüm / Nakarat',
    title: 'The Final Countdown (2. Bölüm)',
    artist: 'Europe',
    bpm: 112,
    beatsPerMeasure: 4,
    beatStyle: 'rock',
    youtubeId: '9jK-NcRmVcw',
    youtubeUrl: 'https://www.youtube.com/results?search_query=Europe+The+Final+Countdown+Lyrics',
    note: '3. Hafta şarkı ezberi: Her satırı ritimle ve kelime atlamadan dinleyip tekrar edin (Pazar kontrolünde en fazla 3 telaffuz hatası kabul edilir).',
    lines: [
      {
        en: 'I guess there is no one to blame',
        tr: 'Sanırım kimseyi suçlamaya gerek yok',
      },
      {
        en: "We're leaving ground (leaving ground)",
        speakText: "We're leaving ground, leaving ground",
        tr: 'Yerden ayrılıyoruz (yerden ayrılıyoruz)',
      },
      {
        en: 'Will things ever be the same again?',
        tr: 'Her şey eskisi gibi olacak mı?',
      },
      {
        en: "It's the final countdown",
        tr: 'Bu son geri sayım',
      },
      {
        en: 'The final countdown',
        tr: 'Son geri sayım',
      },
    ],
  },
  {
    id: 'song-cumulative-2-3',
    week: 0,
    group: 'kumulatif',
    badge: 'Kümülatif · 2–3. Hafta',
    title: 'The Final Countdown (2–3. Hafta Tam Bölüm)',
    artist: 'Europe',
    bpm: 112,
    beatsPerMeasure: 4,
    beatStyle: 'rock',
    youtubeId: '9jK-NcRmVcw',
    youtubeUrl: 'https://www.youtube.com/watch?v=9jK-NcRmVcw',
    note: '2. ve 3. haftanın bölümlerini tek akışta ritimle kesintisiz söyleme pratiği.',
    lines: [
      {
        en: "We're leavin' together",
        speakText: "We're leaving together",
        tr: 'Birlikte ayrılıyoruz.',
      },
      {
        en: "But still it's farewell",
        tr: 'Ama yine de bu bir veda',
      },
      {
        en: "And maybe we'll come back",
        tr: 'Ve belki geri döneriz.',
      },
      {
        en: 'To Earth, who can tell?',
        tr: "Dünya'ya, kim bilir?",
      },
      {
        en: 'I guess there is no one to blame',
        tr: 'Sanırım kimseyi suçlamaya gerek yok',
      },
      {
        en: "We're leaving ground (leaving ground)",
        speakText: "We're leaving ground, leaving ground",
        tr: 'Yerden ayrılıyoruz (yerden ayrılıyoruz)',
      },
      {
        en: 'Will things ever be the same again?',
        tr: 'Her şey eskisi gibi olacak mı?',
      },
      {
        en: "It's the final countdown",
        tr: 'Bu son geri sayım',
      },
      {
        en: 'The final countdown',
        tr: 'Son geri sayım',
      },
    ],
  },
];

const CUSTOM_SONGS_KEY = 'pusula_drmac1_custom_songs_v1';
const DONE_SONGS_KEY = 'pusula_drmac1_songs_done_v1';

export function loadCustomSongs(): DrMacSong[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(CUSTOM_SONGS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return (parsed as Partial<DrMacSong>[]).map((s, i) => ({
      id: s.id || `song-custom-${i}`,
      week: Number(s.week) || 4,
      group: 'ozel' as const,
      badge: s.badge || `${Number(s.week) || 4}. Hafta · Eklenen`,
      title: s.title || 'Özel Şarkı',
      artist: s.artist || 'WhatsEnglish',
      bpm: Number(s.bpm) || 96,
      beatsPerMeasure: s.beatsPerMeasure === 3 ? 3 : 4,
      beatStyle: s.beatStyle === 'ballad' ? 'ballad' : 'rock',
      youtubeId: s.youtubeId,
      youtubeUrl: s.youtubeUrl || '',
      note: s.note,
      lines: Array.isArray(s.lines) ? s.lines : [],
      isCustom: true,
    }));
  } catch {
    return [];
  }
}

export function saveCustomSongs(songs: DrMacSong[]): void {
  try {
    localStorage.setItem(CUSTOM_SONGS_KEY, JSON.stringify(songs));
  } catch {
    // ignore storage errors
  }
}

export function loadDoneSongs(): Record<string, boolean> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(DONE_SONGS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, boolean>) : {};
  } catch {
    return {};
  }
}

export function saveDoneSongs(done: Record<string, boolean>): void {
  try {
    localStorage.setItem(DONE_SONGS_KEY, JSON.stringify(done));
  } catch {
    // ignore storage errors
  }
}

export function extractYouTubeVideoId(url: string): string | undefined {
  const trimmed = url.trim();
  if (!trimmed) return undefined;
  const match = trimmed.match(
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([A-Za-z0-9_-]{11})/
  );
  return match?.[1];
}
