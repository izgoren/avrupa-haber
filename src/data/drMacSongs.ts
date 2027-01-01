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
    id: 'song-week-04',
    week: 4,
    group: 'haftalik',
    badge: '4. Hafta · 3. Bölüm',
    title: 'The Final Countdown (3. Bölüm · 4. Hafta)',
    artist: 'Europe',
    bpm: 112,
    beatsPerMeasure: 4,
    beatStyle: 'rock',
    youtubeId: '9jK-NcRmVcw',
    youtubeUrl: 'https://www.youtube.com/results?search_query=Europe+The+Final+Countdown+Lyrics',
    note: '4. Hafta güncel konu PDF şarkı ezberi: Ritimle birlikte telaffuzları takip ederek tüm kıtayı akıcı söyleyin.',
    lines: [
      {
        en: "We're headin' for Venus (Venus)",
        speakText: "We're heading for Venus, Venus",
        tr: "Venüs'e doğru gidiyoruz (Venüs)",
      },
      {
        en: 'And still we stand tall',
        tr: 'Ve hala dimdik ayaktayız',
      },
      {
        en: "Cause maybe they've seen us",
        tr: 'Çünkü belki bizi görmüşlerdir',
      },
      {
        en: 'And welcome us all, yeah',
        tr: 'Ve hepimizi karşılarlar, evet',
      },
      {
        en: 'With so many light years to go',
        tr: 'Gidilecek çok ışık yılı varken',
      },
      {
        en: 'And things to be found (to be found)',
        speakText: 'And things to be found, to be found',
        tr: 'Ve keşfedilecek şeyler varken (keşfedilecek)',
      },
      {
        en: "I'm sure that we all miss her so",
        tr: 'Eminim hepimiz onu çok özleyeceğiz',
      },
      {
        en: "It's the final countdown",
        tr: 'Bu son geri sayım',
      },
    ],
  },
  {
    id: 'song-like-a-prayer-w1',
    week: 1,
    group: 'haftalik',
    badge: '1. Hafta · Madonna',
    title: 'Like A Prayer (1. Hafta)',
    artist: 'Madonna',
    bpm: 111,
    beatsPerMeasure: 4,
    beatStyle: 'rock',
    youtubeId: '79fzeNUqQbQ',
    youtubeUrl: 'https://www.youtube.com/watch?v=79fzeNUqQbQ',
    note: 'Kitapçık 1. Hafta şarkı ezberi: Şarkıda geniş zamanla hikâye anlatımı yapılır; Türkçeye şimdiki zamanla çevrilmiştir.',
    lines: [
      { en: 'Life is a mystery', tr: 'Hayat bir gizem' },
      { en: 'Everyone must stand alone', tr: 'Herkes yalnız ayakta kalmalı' },
      { en: 'I hear you call my name', tr: 'İsmimi seslendiğini duyuyorum' },
      { en: 'And it feels like home', tr: 'Ev gibi hissediliyor.' },
    ],
  },
  {
    id: 'song-like-a-prayer-w2',
    week: 2,
    group: 'haftalik',
    badge: '2. Hafta · Madonna',
    title: 'Like A Prayer (2. Hafta)',
    artist: 'Madonna',
    bpm: 111,
    beatsPerMeasure: 4,
    beatStyle: 'rock',
    youtubeId: '79fzeNUqQbQ',
    youtubeUrl: 'https://www.youtube.com/watch?v=79fzeNUqQbQ',
    note: 'Kitapçık 2. Hafta şarkı ezberi: "wanna" günlük konuşmada "want to" kısaltmasıdır.',
    lines: [
      { en: 'When you call my name', tr: 'İsmimi söylediğinde' },
      { en: "It's like a little prayer", tr: 'Küçük dua gibi oluyor.' },
      { en: "I'm down on my knees", tr: 'Dizlerimin üzerinde çöküyorum' },
      { en: 'I wanna take you there', speakText: 'I want to take you there', tr: 'Seni oraya almak istiyorum.' },
      { en: 'In the midnight hour', tr: 'Gece yarısı saatinde' },
      { en: 'I can feel your power', tr: 'Gücünü hissedebiliyorum.' },
      { en: 'Just like a prayer', tr: 'Sadece dua gibi oluyor.' },
      { en: "You know I'll take you there", tr: 'Biliyorsun seni oraya alacağım' },
    ],
  },
  {
    id: 'song-like-a-prayer-w3',
    week: 3,
    group: 'haftalik',
    badge: '3. Hafta · Madonna',
    title: 'Like A Prayer (3. Hafta)',
    artist: 'Madonna',
    bpm: 111,
    beatsPerMeasure: 4,
    beatStyle: 'rock',
    youtubeId: '79fzeNUqQbQ',
    youtubeUrl: 'https://www.youtube.com/watch?v=79fzeNUqQbQ',
    note: 'Kitapçık 3. Hafta şarkı ezberi: "I hear your voice / I close my eyes" geniş zaman kalıplarına dikkat edin.',
    lines: [
      { en: 'I hear your voice', tr: 'Sesini duyuyorum' },
      { en: "It's like an angel sighing", tr: 'Bir meleğin iç çekişi gibi' },
      { en: 'I have no choice', tr: 'Tercih hakkım yok' },
      { en: 'I hear your voice', tr: 'Sesini duyuyorum' },
      { en: 'Feels like flying', tr: 'Uçar gibi hissediliyor.' },
      { en: 'I close my eyes', tr: 'Gözlerimi kapatıyorum.' },
      { en: "Oh God, I think I'm falling", tr: 'Tanrım sanırım düşüyorum' },
      { en: 'Out of the sky', tr: 'Gökyüzünden aşağı' },
      { en: 'I close my eyes', tr: 'Gözlerimi kapatıyorum.' },
      { en: 'Heaven, help me', tr: 'Cennet, bana yardım et.' },
    ],
  },
  {
    id: 'song-like-a-prayer-w4',
    week: 4,
    group: 'haftalik',
    badge: '4. Hafta · Madonna',
    title: 'Like A Prayer (4. Hafta)',
    artist: 'Madonna',
    bpm: 111,
    beatsPerMeasure: 4,
    beatStyle: 'rock',
    youtubeId: '79fzeNUqQbQ',
    youtubeUrl: 'https://www.youtube.com/watch?v=79fzeNUqQbQ',
    note: 'Kitapçık 4. Hafta şarkı ezberi: "with me" ve "in control" edat kullanımına dikkat edin.',
    lines: [
      { en: 'Like a child', tr: 'Bir çocuk gibi' },
      { en: 'You whisper softly to me', tr: 'Bana yumuşacık fısıldıyorsun.' },
      { en: "You're in control", tr: 'Yönetiyorsun.' },
      { en: 'Just like a child', tr: 'Sadece bir çocuk gibi' },
      { en: "Now I'm dancing", tr: 'Şimdi dans ediyorum.' },
      { en: "It's like a dream", tr: 'Bir rüya gibi.' },
      { en: 'No end and no beginning', tr: 'Son yok, başlangıç yok' },
      { en: "You're here with me", tr: 'Burada benimlesin' },
      { en: "It's like a dream", tr: 'Bir rüya sanki' },
      { en: 'Let the choir sing', tr: 'Bırak koro şarkı söylesin' },
    ],
  },
  {
    id: 'song-like-a-prayer-w5',
    week: 5,
    group: 'haftalik',
    badge: '5. Hafta · Madonna',
    title: 'Like A Prayer (5. Hafta)',
    artist: 'Madonna',
    bpm: 111,
    beatsPerMeasure: 4,
    beatStyle: 'rock',
    youtubeId: '79fzeNUqQbQ',
    youtubeUrl: 'https://www.youtube.com/watch?v=79fzeNUqQbQ',
    note: 'Kitapçık 5. Hafta şarkı ezberi: Geniş zaman ve isim cümlesi ("You are a mystery / You are not what you seem") tekrarları.',
    lines: [
      { en: 'Just like a prayer', tr: 'Sadece bir dua gibi.' },
      { en: 'Your voice can take me there', tr: 'Sesin beni oraya alabilir.' },
      { en: 'Just like a muse to me', tr: 'Sadece bir peri gibi' },
      { en: 'You are a mystery', tr: 'Sen bir gizemsin.' },
      { en: 'Just like a dream', tr: 'Sadece bir rüya gibi' },
      { en: 'You are not what you seem', tr: 'Sanıldığın gibi değilsin.' },
      { en: 'Just like a prayer, no choice', tr: 'Sadece bir dua gibi, tercih hakkı yok.' },
      { en: 'Your voice can take me there', tr: 'Sesin beni oraya götürebilir.' },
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
