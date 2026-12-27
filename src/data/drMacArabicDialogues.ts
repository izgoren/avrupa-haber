import type { DrMacDialogue } from './drMacDialogues';

export interface DrMacArabicDialogueLine {
  speaker: 'A' | 'B';
  en: string; // Arabic text
  translit?: string;
  tr: string;
}

export interface DrMacArabicDialogue extends Omit<DrMacDialogue, 'lines'> {
  lines: DrMacArabicDialogueLine[];
}

export const DR_MAC_ARABIC_BUILTIN_DIALOGUES: DrMacArabicDialogue[] = [
  {
    id: 'ar-dialogue-week-03',
    week: 3,
    group: 'haftalik',
    badge: '3. Hafta · PDF Diyalogu',
    title: 'Selamlaşma, Tanışma ve Memleket (Sesli Görüşme)',
    subtitle: '3. Hafta her gün arkadaşınızla sesli yapılacak konuşma',
    note: 'Aşağıdaki konuşmayı arkadaşınızla sesli olarak her gün yapınız (görüntü açmaya gerek yok). Kırmızı işaretli ad alanlarına kendi adınızı ve arkadaşınızın adını yazabilirsiniz.',
    lines: [
      {
        speaker: 'A',
        en: 'السَّلَامُ عَلَيْكُمْ',
        translit: 'Es-selâmu aleykum',
        tr: 'Selamun aleyküm',
      },
      {
        speaker: 'B',
        en: 'وَعَلَيْكُمُ السَّلَامُ',
        translit: 'Ve aleykumu’s-selâm',
        tr: 'Aleyküm selam',
      },
      {
        speaker: 'A',
        en: 'كَيْفَ حَالُكَ؟',
        translit: 'Keyfe hâluke?',
        tr: 'Nasılsın?',
      },
      {
        speaker: 'B',
        en: 'أَنَا بِخَيْرٍ، وَأَنْتَ؟',
        translit: 'Enâ bi-hayrin, ve ente?',
        tr: 'İyiyim, ya sen?',
      },
      {
        speaker: 'A',
        en: 'أَنَا بِخَيْرٍ أَيْضًا، شُكْرًا',
        translit: 'Enâ bi-hayrin eydan, şukran',
        tr: 'Ben de iyiyim, teşekkürler.',
      },
      {
        speaker: 'B',
        en: 'مَا اسْمُكَ؟',
        translit: 'Mâ ismuke? (Mesmuke?)',
        tr: 'İsmin/iz nedir?',
      },
      {
        speaker: 'A',
        en: 'اسْمِي {A}، وَمَا اسْمُكَ؟',
        translit: 'İsmî {A}, ve mâ ismuke?',
        tr: 'Adım {A}, peki senin adın ne?',
      },
      {
        speaker: 'B',
        en: 'اسْمِي {B}، فُرْصَةٌ سَعِيدَةٌ',
        translit: 'İsmî {B}, fursatun saîde',
        tr: 'Benim adım {B}. Memnun oldum.',
      },
      {
        speaker: 'A',
        en: 'مَا جِنْسِيَّتُكَ؟',
        translit: 'Mâ cinsiyyetuke?',
        tr: 'Uyruğun ne?',
      },
      {
        speaker: 'B',
        en: 'أَنَا تُرْكِيٌّ',
        translit: 'Enâ turkiyyun',
        tr: 'Ben Türk’üm',
      },
      {
        speaker: 'A',
        en: 'وَمِنْ أَيْنَ أَنْتَ؟',
        translit: 'Ve min eyne ente?',
        tr: 'Sen neredensin?',
      },
      {
        speaker: 'B',
        en: 'أَنَا مِنْ إِسْطَنْبُولَ',
        translit: 'Enâ min İstânbûl',
        tr: 'Ben İstanbul’danım',
      },
    ],
  },
  {
    id: 'ar-dialogue-week-02',
    week: 2,
    group: 'haftalik',
    badge: '2. Hafta · Kitap Diyalogu',
    title: 'Selamlaşma, Hal Hatır ve İsim Tanışma',
    subtitle: '2. Hafta her gün arkadaşınızla sesli yapılacak 8 satırlık konuşma',
    note: 'Aşağıdaki konuşmayı arkadaşınızla sesli olarak her gün yapınız (görüntü açmaya gerek yok). Ad alanlarına kendi adınızı ve arkadaşınızın adını yazabilirsiniz.',
    lines: [
      {
        speaker: 'A',
        en: 'السَّلَامُ عَلَيْكُمْ',
        translit: 'Es-selâmu aleykum',
        tr: 'Selamun aleyküm',
      },
      {
        speaker: 'B',
        en: 'وَعَلَيْكُمُ السَّلَامُ',
        translit: 'Ve aleykumu’s-selâm',
        tr: 'Aleyküm selam',
      },
      {
        speaker: 'A',
        en: 'كَيْفَ حَالُكَ؟',
        translit: 'Keyfe hâluke?',
        tr: 'Nasılsın?',
      },
      {
        speaker: 'B',
        en: 'أَنَا بِخَيْرٍ، وَأَنْتَ؟',
        translit: 'Enâ bi-hayrin, ve ente?',
        tr: 'İyiyim, ya sen?',
      },
      {
        speaker: 'A',
        en: 'أَنَا بِخَيْرٍ أَيْضًا، شُكْرًا',
        translit: 'Enâ bi-hayrin eydan, şukran',
        tr: 'Ben de iyiyim, teşekkürler.',
      },
      {
        speaker: 'B',
        en: 'مَا اسْمُكَ؟',
        translit: 'Mâ ismuke? (Mesmuke?)',
        tr: 'İsmin/iz nedir?',
      },
      {
        speaker: 'A',
        en: 'اسْمِي {A}، وَمَا اسْمُكَ؟',
        translit: 'İsmî {A}, ve mâ ismuke?',
        tr: 'Adım {A}, peki senin adın ne?',
      },
      {
        speaker: 'B',
        en: 'اسْمِي {B}، فُرْصَةٌ سَعِيدَةٌ',
        translit: 'İsmî {B}, fursatun saîde',
        tr: 'Benim adım {B}. Memnun oldum.',
      },
    ],
  },
  {
    id: 'ar-dialogue-week-01',
    week: 1,
    group: 'haftalik',
    badge: '1. Hafta · İsim Cümlesi',
    title: 'Selamlaşma ve Kısa İsim Cümleleri',
    subtitle: '1. Hafta kelimeleriyle günlük konuşma alıştırması',
    note: 'Mübteda–haber ve sıfat tamlaması kalıplarını günlük konuşma içinde pekiştirme diyaloğu.',
    lines: [
      {
        speaker: 'A',
        en: 'السَّلَامُ عَلَيْكُمْ يَا {B}',
        translit: 'Es-selâmu aleykum yâ {B}',
        tr: 'Selamun aleyküm {B}',
      },
      {
        speaker: 'B',
        en: 'وَعَلَيْكُمُ السَّلَامُ يَا {A}، كَيْفَ الْبَيْتُ؟',
        translit: 'Ve aleykumu’s-selâm yâ {A}, keyfe’l-beytu?',
        tr: 'Aleyküm selam {A}, ev nasıl?',
      },
      {
        speaker: 'A',
        en: 'الْبَيْتُ كَبِيرٌ وَأَبْيَضُ',
        translit: 'El-beytu kebîrun ve ebyadu',
        tr: 'Ev büyük ve beyazdır.',
      },
      {
        speaker: 'B',
        en: 'وَهَلِ الْبَحْرُ بَعِيدٌ؟',
        translit: 'Ve heli’l-bahru baîdun?',
        tr: 'Peki deniz uzak mıdır?',
      },
      {
        speaker: 'A',
        en: 'لَا، الْبَحْرُ لَيْسَ بَعِيدًا',
        translit: 'Lâ, el-bahru leyse baîden',
        tr: 'Hayır, deniz uzak değildir.',
      },
      {
        speaker: 'B',
        en: 'وَكَيْفَ الْحَسَاءُ وَالْخُبْزُ؟',
        translit: 'Ve keyfe’l-hasâu ve’l-hubzu?',
        tr: 'Çorba ve ekmek nasıl?',
      },
      {
        speaker: 'A',
        en: 'الْحَسَاءُ حَارٌّ وَالْخُبْزُ رَخِيصٌ',
        translit: 'El-hasâu hârrun ve’l-hubzu rahîsun',
        tr: 'Çorba sıcak ve ekmek ucuzdur.',
      },
    ],
  },
  {
    id: 'ar-dialogue-cumulative-1-4',
    week: 0,
    group: 'kumulatif',
    badge: 'Kümülatif · 1–4. Hafta',
    title: 'Tam Sesli Görüşme (1–4. Hafta Tekrar)',
    subtitle: 'Tanışma, isim tamlaması, soru edatları, mazi fiiller ve yer-yön edatları',
    note: '1., 2., 3. ve 4. haftanın tanışma, soru edatları, isim tamlaması, mazi fiil (ذَهَبَ، سَأَلَ) ve yer-yön edatlarını tek konuşmada birleştirir.',
    lines: [
      {
        speaker: 'A',
        en: 'السَّلَامُ عَلَيْكُمْ، كَيْفَ حَالُكَ؟',
        translit: 'Es-selâmu aleykum, keyfe hâluke?',
        tr: 'Selamun aleyküm, nasılsın?',
      },
      {
        speaker: 'B',
        en: 'وَعَلَيْكُمُ السَّلَامُ، أَنَا بِخَيْرٍ وَأَنْتَ؟',
        translit: 'Ve aleykumu’s-selâm, enâ bi-hayrin ve ente?',
        tr: 'Aleyküm selam, iyiyim ya sen?',
      },
      {
        speaker: 'A',
        en: 'أَنَا بِخَيْرٍ أَيْضًا، شُكْرًا. اسْمِي {A}، وَمَا اسْمُكَ؟',
        translit: 'Enâ bi-hayrin eydan, şukran. İsmî {A}, ve mâ ismuke?',
        tr: 'Ben de iyiyim, teşekkürler. Adım {A}, senin adın ne?',
      },
      {
        speaker: 'B',
        en: 'اسْمِي {B}، فُرْصَةٌ سَعِيدَةٌ. مَا جِنْسِيَّتُكَ وَمِنْ أَيْنَ أَنْتَ؟',
        translit: 'İsmî {B}, fursatun saîde. Mâ cinsiyyetuke ve min eyne ente?',
        tr: 'Adım {B}, memnun oldum. Uyruğun ne ve sen neredensin?',
      },
      {
        speaker: 'A',
        en: 'أَنَا تُرْكِيٌّ، أَنَا مِنْ إِسْطَنْبُولَ. هَلْ ذَهَبْتَ إِلَى الْجَامِعَةِ؟',
        translit: 'Enâ turkiyyun, enâ min İstânbûl. Hel zehebte ile’l-câmiati?',
        tr: 'Ben Türk’üm, İstanbul’danım. Üniversiteye gittin mi?',
      },
      {
        speaker: 'B',
        en: 'نَعَمْ، ذَهَبْتُ إِلَى الْكُلِّيَّةِ وَسَأَلْتُ الْأُسْتَاذَ',
        translit: 'Neam, zehebtu ile’l-kulliyyeti ve se’eltu’l-ustâze',
        tr: 'Evet, fakülteye gittim ve öğretmene sordum.',
      },
      {
        speaker: 'A',
        en: 'كَيْفَ حَدِيقَةُ الْمَدْرَسَةِ؟ هَلِ الشَّجَرَةُ طَوِيلَةٌ؟',
        translit: 'Keyfe hadîkatu’l-medreseti? Heli’ş-şeceratu tavîletun?',
        tr: 'Okulun bahçesi nasıl? Ağaç uzun mudur?',
      },
      {
        speaker: 'B',
        en: 'نَعَمْ، الشَّجَرَةُ طَوِيلَةٌ أَمَامَ الْمَدْرَسَةِ وَالزَّهْرَةُ جَمِيلَةٌ',
        translit: 'Neam, eş-şeceratu tavîletun emâme’l-medreseti ve’z-zehratu cemîletun',
        tr: 'Evet, ağaç okulun önünde uzundur ve çiçek güzeldir.',
      },
      {
        speaker: 'A',
        en: 'أَيُّ تِلْمِيذٍ سَرِيعٌ؟ الطَّالِبُ لَيْسَ بَطِيئًا',
        translit: 'Eyyu tilmîzin serîun? Et-tâlibu leyse batîen',
        tr: 'Hangi öğrenci hızlıdır? Öğrenci yavaş değildir.',
      },
      {
        speaker: 'B',
        en: 'صَحِيحٌ! حَبْلُ الْكَذِبِ قَصِيرٌ. إِلَى اللِّقَاءِ يَا {A}',
        translit: 'Sahîh! Hablü’l-kezibi kasîr. İle’l-likâi yâ {A}',
        tr: 'Doğru! Yalanın ipi kısadır. Görüşürüz {A}.',
      },
    ],
  },
];

const AR_CUSTOM_DIALOGUES_KEY = 'pusula_drmac2_custom_dialogues_v1';
const AR_DONE_DIALOGUES_KEY = 'pusula_drmac2_dialogues_done_v1';
const AR_DIALOGUE_NAMES_KEY = 'pusula_drmac2_dialogue_names_v1';

export function formatArabicDialogueText(template: string, nameA: string, nameB: string): string {
  const a = nameA.trim() || 'Ahmed';
  const b = nameB.trim() || 'Hüseyin';
  return template.replace(/\{A\}/g, a).replace(/\{B\}/g, b);
}

export function loadCustomArabicDialogues(): DrMacArabicDialogue[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(AR_CUSTOM_DIALOGUES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as DrMacArabicDialogue[]) : [];
  } catch {
    return [];
  }
}

export function saveCustomArabicDialogues(dialogues: DrMacArabicDialogue[]): void {
  try {
    localStorage.setItem(AR_CUSTOM_DIALOGUES_KEY, JSON.stringify(dialogues));
  } catch {
    // ignore storage errors
  }
}

export function loadDoneArabicDialogues(): Record<string, boolean> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(AR_DONE_DIALOGUES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, boolean>) : {};
  } catch {
    return {};
  }
}

export function saveDoneArabicDialogues(done: Record<string, boolean>): void {
  try {
    localStorage.setItem(AR_DONE_DIALOGUES_KEY, JSON.stringify(done));
  } catch {
    // ignore storage errors
  }
}

export function loadArabicDialogueNames(): { nameA: string; nameB: string } {
  const fallback = { nameA: 'Ahmed', nameB: 'Hüseyin' };
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(AR_DIALOGUE_NAMES_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as { nameA?: string; nameB?: string };
    return {
      nameA: typeof parsed?.nameA === 'string' && parsed.nameA.trim() ? parsed.nameA : fallback.nameA,
      nameB: typeof parsed?.nameB === 'string' && parsed.nameB.trim() ? parsed.nameB : fallback.nameB,
    };
  } catch {
    return fallback;
  }
}

export function saveArabicDialogueNames(nameA: string, nameB: string): void {
  try {
    localStorage.setItem(AR_DIALOGUE_NAMES_KEY, JSON.stringify({ nameA, nameB }));
  } catch {
    // ignore storage errors
  }
}
