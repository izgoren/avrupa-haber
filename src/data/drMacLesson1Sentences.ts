import type { DrMacDeckVariant } from '../utils/drMacVectorStore';

export interface SentenceToken {
  text: string;
  translit?: string;
}

export interface Lesson1SentenceExercise {
  id: string;
  tr: string;
  target: string;
  translit?: string;
  tokens: SentenceToken[];
  grammarNote: string;
  category: 'isim-cumlesi' | 'sifat-tamlamasi' | 'baglacli';
}

export interface EnglishNounItem {
  id: string;
  word: string;
  tr: string;
  trPredicateSubject: string;
}

export interface EnglishAdjItem {
  id: string;
  word: string;
  tr: string;
  trPredicate: string;
  trYouPredicate: string;
}

export interface ArabicNounItem {
  id: string;
  indefinite: string;
  indefiniteTranslit: string;
  definite: string;
  definiteTranslit: string;
  tr: string;
  trDefinite: string;
}

export interface ArabicAdjItem {
  id: string;
  word: string;
  translit: string;
  tr: string;
  trPredicate: string;
}

// =============================================================================
// DR.MAC 1 (İNGİLİZCE) — 1. DERS KELİMELERİYLE CÜMLE VERİSİ
// 1. Ders kelimeleri: flower, garden, child, brother, sister, house/home,
// school, city, village, country, and, near, far, happy, angry, clean, dirty,
// old, young, rich, poor, You are young.
// =============================================================================

export const DR_MAC1_NOUNS: EnglishNounItem[] = [
  { id: 'flower', word: 'flower', tr: 'çiçek', trPredicateSubject: 'Çiçek' },
  { id: 'garden', word: 'garden', tr: 'bahçe', trPredicateSubject: 'Bahçe' },
  { id: 'child', word: 'child', tr: 'çocuk', trPredicateSubject: 'Çocuk' },
  { id: 'brother', word: 'brother', tr: 'kardeş', trPredicateSubject: 'Kardeş' },
  { id: 'sister', word: 'sister', tr: 'kız kardeş', trPredicateSubject: 'Kız kardeş' },
  { id: 'house', word: 'house', tr: 'ev', trPredicateSubject: 'Ev' },
  { id: 'school', word: 'school', tr: 'okul', trPredicateSubject: 'Okul' },
  { id: 'city', word: 'city', tr: 'şehir', trPredicateSubject: 'Şehir' },
  { id: 'village', word: 'village', tr: 'köy', trPredicateSubject: 'Köy' },
  { id: 'country', word: 'country', tr: 'ülke', trPredicateSubject: 'Ülke' },
];

export const DR_MAC1_ADJS: EnglishAdjItem[] = [
  { id: 'near', word: 'near', tr: 'yakın', trPredicate: 'yakındır', trYouPredicate: 'yakınsın' },
  { id: 'far', word: 'far', tr: 'uzak', trPredicate: 'uzaktır', trYouPredicate: 'uzaksın' },
  { id: 'happy', word: 'happy', tr: 'mutlu', trPredicate: 'mutludur', trYouPredicate: 'mutlusun' },
  { id: 'angry', word: 'angry', tr: 'kızgın', trPredicate: 'kızgındır', trYouPredicate: 'kızgınsın' },
  { id: 'clean', word: 'clean', tr: 'temiz', trPredicate: 'temizdir', trYouPredicate: 'temizsin' },
  { id: 'dirty', word: 'dirty', tr: 'kirli', trPredicate: 'kirlidir', trYouPredicate: 'kirlisin' },
  { id: 'old', word: 'old', tr: 'eski / yaşlı', trPredicate: 'eski / yaşlıdır', trYouPredicate: 'yaşlısın' },
  { id: 'young', word: 'young', tr: 'genç', trPredicate: 'gençtir', trYouPredicate: 'gençsin' },
  { id: 'rich', word: 'rich', tr: 'zengin', trPredicate: 'zengindir', trYouPredicate: 'zenginsin' },
  { id: 'poor', word: 'poor', tr: 'fakir', trPredicate: 'fakirdir', trYouPredicate: 'fakirsin' },
];

export type EnglishBuilderPattern = 'single' | 'two-adj' | 'two-noun' | 'you-are';

export function buildEnglishLesson1Sentence(params: {
  pattern: EnglishBuilderPattern;
  noun1: EnglishNounItem;
  noun2: EnglishNounItem;
  adj1: EnglishAdjItem;
  adj2: EnglishAdjItem;
}): { target: string; tr: string; grammarNote: string } {
  const { pattern, noun1, noun2, adj1, adj2 } = params;
  const effectiveAdj2 = adj2.id === adj1.id
    ? DR_MAC1_ADJS.find((a) => a.id !== adj1.id) || adj2
    : adj2;
  const effectiveNoun2 = noun2.id === noun1.id
    ? DR_MAC1_NOUNS.find((n) => n.id !== noun1.id) || noun2
    : noun2;

  if (pattern === 'you-are') {
    return {
      target: `You are ${adj1.word} and ${effectiveAdj2.word}.`,
      tr: `Sen ${adj1.tr} ve ${effectiveAdj2.trYouPredicate}.`,
      grammarNote: '1. Ders kalıbı: "You" öznesiyle her zaman "are" kullanılır.',
    };
  }
  if (pattern === 'two-adj') {
    return {
      target: `The ${noun1.word} is ${adj1.word} and ${effectiveAdj2.word}.`,
      tr: `${noun1.trPredicateSubject} ${adj1.tr} ve ${effectiveAdj2.trPredicate}.`,
      grammarNote: 'Tekil isimle "is" kullanılır; iki sıfat "and" ile bağlanır.',
    };
  }
  if (pattern === 'two-noun') {
    return {
      target: `The ${noun1.word} and the ${effectiveNoun2.word} are ${adj1.word}.`,
      tr: `${noun1.trPredicateSubject} ve ${effectiveNoun2.tr} ${adj1.trPredicate}.`,
      grammarNote: 'İki isim "and" ile birleşince özne çoğul olur ve "are" alır.',
    };
  }
  return {
    target: `The ${noun1.word} is ${adj1.word}.`,
    tr: `${noun1.trPredicateSubject} ${adj1.trPredicate}.`,
    grammarNote: 'Temel İngilizce isim cümlesi: The + İsim + is + Sıfat.',
  };
}

export const DR_MAC1_EXERCISES: Lesson1SentenceExercise[] = [
  {
    id: 'en-l1-01',
    tr: 'Sen gençsin.',
    target: 'You are young.',
    tokens: [{ text: 'You' }, { text: 'are' }, { text: 'young' }],
    grammarNote: '1. Dersin ilk cümlesi: "You" öznesi "are" alır.',
    category: 'isim-cumlesi',
  },
  {
    id: 'en-l1-02',
    tr: 'Bahçe temizdir.',
    target: 'The garden is clean.',
    tokens: [{ text: 'The' }, { text: 'garden' }, { text: 'is' }, { text: 'clean' }],
    grammarNote: 'Tekil isim + is + sıfat.',
    category: 'isim-cumlesi',
  },
  {
    id: 'en-l1-03',
    tr: 'Okul yakındır.',
    target: 'The school is near.',
    tokens: [{ text: 'The' }, { text: 'school' }, { text: 'is' }, { text: 'near' }],
    grammarNote: '"near" (yakın) zıttı "far" (uzak).',
    category: 'isim-cumlesi',
  },
  {
    id: 'en-l1-04',
    tr: 'Köy uzaktır.',
    target: 'The village is far.',
    tokens: [{ text: 'The' }, { text: 'village' }, { text: 'is' }, { text: 'far' }],
    grammarNote: 'Tekil özne ("The village") + is + sıfat.',
    category: 'isim-cumlesi',
  },
  {
    id: 'en-l1-05',
    tr: 'Çocuk mutludur.',
    target: 'The child is happy.',
    tokens: [{ text: 'The' }, { text: 'child' }, { text: 'is' }, { text: 'happy' }],
    grammarNote: '"happy" (mutlu) zıttı "angry" (kızgın).',
    category: 'isim-cumlesi',
  },
  {
    id: 'en-l1-06',
    tr: 'Sen mutlu ve gençsin.',
    target: 'You are happy and young.',
    tokens: [{ text: 'You' }, { text: 'are' }, { text: 'happy' }, { text: 'and' }, { text: 'young' }],
    grammarNote: 'İki sıfat "and" (ve) ile bağlanır.',
    category: 'baglacli',
  },
  {
    id: 'en-l1-07',
    tr: 'Ev temiz ve yakındır.',
    target: 'The house is clean and near.',
    tokens: [
      { text: 'The' },
      { text: 'house' },
      { text: 'is' },
      { text: 'clean' },
      { text: 'and' },
      { text: 'near' },
    ],
    grammarNote: 'Tekil isim "is" alır; iki sıfat "and" ile bağlanır.',
    category: 'baglacli',
  },
  {
    id: 'en-l1-08',
    tr: 'Şehir zengin ve temizdir.',
    target: 'The city is rich and clean.',
    tokens: [
      { text: 'The' },
      { text: 'city' },
      { text: 'is' },
      { text: 'rich' },
      { text: 'and' },
      { text: 'clean' },
    ],
    grammarNote: '"rich" (zengin) zıttı "poor" (fakir).',
    category: 'baglacli',
  },
  {
    id: 'en-l1-09',
    tr: 'Kardeş genç ve mutludur.',
    target: 'The brother is young and happy.',
    tokens: [
      { text: 'The' },
      { text: 'brother' },
      { text: 'is' },
      { text: 'young' },
      { text: 'and' },
      { text: 'happy' },
    ],
    grammarNote: '"brother" (erkek kardeş) + is + iki sıfat.',
    category: 'baglacli',
  },
  {
    id: 'en-l1-10',
    tr: 'Kız kardeş kızgındır.',
    target: 'The sister is angry.',
    tokens: [{ text: 'The' }, { text: 'sister' }, { text: 'is' }, { text: 'angry' }],
    grammarNote: 'Tekil özne ("The sister") + is + sıfat.',
    category: 'isim-cumlesi',
  },
  {
    id: 'en-l1-11',
    tr: 'Ülke eski ve zengindir.',
    target: 'The country is old and rich.',
    tokens: [
      { text: 'The' },
      { text: 'country' },
      { text: 'is' },
      { text: 'old' },
      { text: 'and' },
      { text: 'rich' },
    ],
    grammarNote: '"old" hem yaşlı hem eski anlamında kullanılır.',
    category: 'baglacli',
  },
  {
    id: 'en-l1-12',
    tr: 'Çiçek temiz ve yakındır.',
    target: 'The flower is clean and near.',
    tokens: [
      { text: 'The' },
      { text: 'flower' },
      { text: 'is' },
      { text: 'clean' },
      { text: 'and' },
      { text: 'near' },
    ],
    grammarNote: '1. Ders isimleri + is + and ile bağlı sıfatlar.',
    category: 'baglacli',
  },
  {
    id: 'en-l1-13',
    tr: 'Bahçe ve ev temizdir.',
    target: 'The garden and the house are clean.',
    tokens: [
      { text: 'The' },
      { text: 'garden' },
      { text: 'and' },
      { text: 'the' },
      { text: 'house' },
      { text: 'are' },
      { text: 'clean' },
    ],
    grammarNote: 'İki isim "and" ile birleştiği için çoğul olur ve "are" alır.',
    category: 'baglacli',
  },
  {
    id: 'en-l1-14',
    tr: 'Kardeş ve kız kardeş mutludur.',
    target: 'The brother and the sister are happy.',
    tokens: [
      { text: 'The' },
      { text: 'brother' },
      { text: 'and' },
      { text: 'the' },
      { text: 'sister' },
      { text: 'are' },
      { text: 'happy' },
    ],
    grammarNote: 'Çoğul özne → "are".',
    category: 'baglacli',
  },
  {
    id: 'en-l1-15',
    tr: 'Şehir ve köy uzaktır.',
    target: 'The city and the village are far.',
    tokens: [
      { text: 'The' },
      { text: 'city' },
      { text: 'and' },
      { text: 'the' },
      { text: 'village' },
      { text: 'are' },
      { text: 'far' },
    ],
    grammarNote: 'İki yer ismi birlikte özne olduğunda "are" kullanılır.',
    category: 'baglacli',
  },
  {
    id: 'en-l1-16',
    tr: 'Temiz bir bahçe.',
    target: 'A clean garden.',
    tokens: [{ text: 'A' }, { text: 'clean' }, { text: 'garden' }],
    grammarNote: 'İngilizce sıfat tamlamasında sıfat isimden önce gelir.',
    category: 'sifat-tamlamasi',
  },
  {
    id: 'en-l1-17',
    tr: 'Mutlu bir çocuk.',
    target: 'A happy child.',
    tokens: [{ text: 'A' }, { text: 'happy' }, { text: 'child' }],
    grammarNote: 'Sıfat + İsim sıralaması: happy child.',
    category: 'sifat-tamlamasi',
  },
  {
    id: 'en-l1-18',
    tr: 'Eski bir ev ve temiz bir bahçe.',
    target: 'An old house and a clean garden.',
    tokens: [
      { text: 'An' },
      { text: 'old' },
      { text: 'house' },
      { text: 'and' },
      { text: 'a' },
      { text: 'clean' },
      { text: 'garden' },
    ],
    grammarNote: 'Sesli harfle başlayan sıfatın ("old") önünde "an" kullanılır.',
    category: 'sifat-tamlamasi',
  },
];

// =============================================================================
// DR.MAC 2 (ARAPÇA) — 1. DERS KELİMELERİYLE CÜMLE VERİSİ
// 1. Ders kelimeleri: أَبْيَض, أَحْمَر, رَجُل, بَعِيد, بَيْت, سَرِيع, طِفْل,
// صَغِير, كَبِير, قَلِيل, بارِد, حارّ, خُبْز, ماء, رَخِيص, غالِي, بَحْر, سَمَك,
// رَأْس, حَساء, أَلْحَرَكَة بَرَكَة
// =============================================================================

export const DR_MAC2_NOUNS: ArabicNounItem[] = [
  {
    id: 'beyt',
    indefinite: 'بَيْتٌ',
    indefiniteTranslit: 'beytun',
    definite: 'اَلْبَيْتُ',
    definiteTranslit: 'el-beytu',
    tr: 'ev',
    trDefinite: 'Ev',
  },
  {
    id: 'racul',
    indefinite: 'رَجُلٌ',
    indefiniteTranslit: 'raculun',
    definite: 'اَلرَّجُلُ',
    definiteTranslit: 'er-raculu',
    tr: 'adam',
    trDefinite: 'Adam',
  },
  {
    id: 'tifl',
    indefinite: 'طِفْلٌ',
    indefiniteTranslit: 'tıflun',
    definite: 'اَلطِّفْلُ',
    definiteTranslit: 'et-tıflu',
    tr: 'çocuk',
    trDefinite: 'Çocuk',
  },
  {
    id: 'hubz',
    indefinite: 'خُبْزٌ',
    indefiniteTranslit: 'hubzun',
    definite: 'اَلْخُبْزُ',
    definiteTranslit: 'el-hubzu',
    tr: 'ekmek',
    trDefinite: 'Ekmek',
  },
  {
    id: 'ma',
    indefinite: 'مَاءٌ',
    indefiniteTranslit: "mâ'un",
    definite: 'اَلْمَاءُ',
    definiteTranslit: "el-mâ'u",
    tr: 'su',
    trDefinite: 'Su',
  },
  {
    id: 'hasa',
    indefinite: 'حَسَاءٌ',
    indefiniteTranslit: 'hasâun',
    definite: 'اَلْحَسَاءُ',
    definiteTranslit: 'el-hasâu',
    tr: 'çorba',
    trDefinite: 'Çorba',
  },
  {
    id: 'bahr',
    indefinite: 'بَحْرٌ',
    indefiniteTranslit: 'bahrun',
    definite: 'اَلْبَحْرُ',
    definiteTranslit: 'el-bahru',
    tr: 'deniz',
    trDefinite: 'Deniz',
  },
  {
    id: 'semek',
    indefinite: 'سَمَكٌ',
    indefiniteTranslit: 'semekun',
    definite: 'اَلسَّمَكُ',
    definiteTranslit: 'es-semeku',
    tr: 'balık',
    trDefinite: 'Balık',
  },
  {
    id: 'res',
    indefinite: 'رَأْسٌ',
    indefiniteTranslit: "re'sun",
    definite: 'اَلرَّأْسُ',
    definiteTranslit: "er-re'su",
    tr: 'kafa',
    trDefinite: 'Kafa',
  },
];

export const DR_MAC2_ADJS: ArabicAdjItem[] = [
  { id: 'kebir', word: 'كَبِيرٌ', translit: 'kebîrun', tr: 'büyük', trPredicate: 'büyüktür' },
  { id: 'sagir', word: 'صَغِيرٌ', translit: 'sagîrun', tr: 'küçük', trPredicate: 'küçüktür' },
  { id: 'baid', word: 'بَعِيدٌ', translit: 'baîdun', tr: 'uzak', trPredicate: 'uzaktır' },
  { id: 'seri', word: 'سَرِيعٌ', translit: "serî'un", tr: 'hızlı', trPredicate: 'hızlıdır' },
  { id: 'barid', word: 'بَارِدٌ', translit: 'bâridun', tr: 'soğuk', trPredicate: 'soğuktur' },
  { id: 'harr', word: 'حَارٌّ', translit: 'hârrun', tr: 'sıcak', trPredicate: 'sıcaktır' },
  { id: 'rahis', word: 'رَخِيصٌ', translit: 'rahîsun', tr: 'ucuz', trPredicate: 'ucuzdur' },
  { id: 'gali', word: 'غَالٍ', translit: 'gâlin', tr: 'pahalı', trPredicate: 'pahalıdır' },
  { id: 'kalil', word: 'قَلِيلٌ', translit: 'kalîlun', tr: 'az', trPredicate: 'azdır' },
  { id: 'ebyad', word: 'أَبْيَضُ', translit: 'ebyadu', tr: 'beyaz', trPredicate: 'beyazdır' },
  { id: 'ahmer', word: 'أَحْمَرُ', translit: 'ahmeru', tr: 'kırmızı', trPredicate: 'kırmızıdır' },
];

export type ArabicBuilderPattern = 'isim-cumlesi' | 'iki-sifat' | 'sifat-tamlamasi';

export function buildArabicLesson1Sentence(params: {
  pattern: ArabicBuilderPattern;
  noun: ArabicNounItem;
  adj1: ArabicAdjItem;
  adj2: ArabicAdjItem;
}): { target: string; translit: string; tr: string; grammarNote: string } {
  const { pattern, noun, adj1, adj2 } = params;
  const effectiveAdj2 = adj2.id === adj1.id
    ? DR_MAC2_ADJS.find((a) => a.id !== adj1.id) || adj2
    : adj2;

  if (pattern === 'sifat-tamlamasi') {
    const capitalizedAdj = adj1.tr.charAt(0).toLocaleUpperCase('tr-TR') + adj1.tr.slice(1);
    return {
      target: `${noun.indefinite} ${adj1.word}`,
      translit: `${noun.indefiniteTranslit} ${adj1.translit}`,
      tr: `${capitalizedAdj} bir ${noun.tr}`,
      grammarNote: 'Sıfat Tamlaması: Mevsuf (isim) önce, sıfat sonra gelir ve ikisi de nekre (belirsiz) olur.',
    };
  }
  if (pattern === 'iki-sifat') {
    return {
      target: `${noun.definite} ${adj1.word} وَ${effectiveAdj2.word}`,
      translit: `${noun.definiteTranslit} ${adj1.translit} ve ${effectiveAdj2.translit}`,
      tr: `${noun.trDefinite} ${adj1.tr} ve ${effectiveAdj2.trPredicate}.`,
      grammarNote: 'İsim Cümlesi: Müpteda marife (الـ), haberler nekre gelir ve "وَ" (ve) ile bağlanır.',
    };
  }
  return {
    target: `${noun.definite} ${adj1.word}`,
    translit: `${noun.definiteTranslit} ${adj1.translit}`,
    tr: `${noun.trDefinite} ${adj1.trPredicate}.`,
    grammarNote: 'İsim Cümlesi: Müpteda marife (الـ) + Haber nekre → "...-dır / -dir" anlamı verir.',
  };
}

export const DR_MAC2_EXERCISES: Lesson1SentenceExercise[] = [
  {
    id: 'ar-l1-01',
    tr: 'Ev büyüktür.',
    target: 'اَلْبَيْتُ كَبِيرٌ',
    translit: 'el-beytu kebîrun',
    tokens: [
      { text: 'اَلْبَيْتُ', translit: 'el-beytu' },
      { text: 'كَبِيرٌ', translit: 'kebîrun' },
    ],
    grammarNote: 'İsim Cümlesi: Müpteda marife (الـ), haber nekre gelir.',
    category: 'isim-cumlesi',
  },
  {
    id: 'ar-l1-02',
    tr: 'Su soğuktur.',
    target: 'اَلْمَاءُ بَارِدٌ',
    translit: "el-mâ'u bâridun",
    tokens: [
      { text: 'اَلْمَاءُ', translit: "el-mâ'u" },
      { text: 'بَارِدٌ', translit: 'bâridun' },
    ],
    grammarNote: '"اَلْمَاءُ" (su) marife müpteda + "بَارِدٌ" (soğuktur) haber.',
    category: 'isim-cumlesi',
  },
  {
    id: 'ar-l1-03',
    tr: 'Çorba sıcaktır.',
    target: 'اَلْحَسَاءُ حَارٌّ',
    translit: 'el-hasâu hârrun',
    tokens: [
      { text: 'اَلْحَسَاءُ', translit: 'el-hasâu' },
      { text: 'حَارٌّ', translit: 'hârrun' },
    ],
    grammarNote: '"حَارٌّ" (sıcak) zıttı "بَارِدٌ" (soğuk).',
    category: 'isim-cumlesi',
  },
  {
    id: 'ar-l1-04',
    tr: 'Ekmek ucuzdur.',
    target: 'اَلْخُبْزُ رَخِيصٌ',
    translit: 'el-hubzu rahîsun',
    tokens: [
      { text: 'اَلْخُبْزُ', translit: 'el-hubzu' },
      { text: 'رَخِيصٌ', translit: 'rahîsun' },
    ],
    grammarNote: '"رَخِيصٌ" (ucuz) zıttı "غَالٍ" (pahalı).',
    category: 'isim-cumlesi',
  },
  {
    id: 'ar-l1-05',
    tr: 'Balık pahalıdır.',
    target: 'اَلسَّمَكُ غَالٍ',
    translit: 'es-semeku gâlin',
    tokens: [
      { text: 'اَلسَّمَكُ', translit: 'es-semeku' },
      { text: 'غَالٍ', translit: 'gâlin' },
    ],
    grammarNote: 'Şemsi harf: "اَلسَّمَكُ" okunurken "es-semeku" şeklinde şeddelenir.',
    category: 'isim-cumlesi',
  },
  {
    id: 'ar-l1-06',
    tr: 'Çocuk küçüktür.',
    target: 'اَلطِّفْلُ صَغِيرٌ',
    translit: 'et-tıflu sagîrun',
    tokens: [
      { text: 'اَلطِّفْلُ', translit: 'et-tıflu' },
      { text: 'صَغِيرٌ', translit: 'sagîrun' },
    ],
    grammarNote: 'Şemsi harf: "اَلطِّفْلُ" → et-tıflu.',
    category: 'isim-cumlesi',
  },
  {
    id: 'ar-l1-07',
    tr: 'Adam hızlıdır.',
    target: 'اَلرَّجُلُ سَرِيعٌ',
    translit: "er-raculu serî'un",
    tokens: [
      { text: 'اَلرَّجُلُ', translit: 'er-raculu' },
      { text: 'سَرِيعٌ', translit: "serî'un" },
    ],
    grammarNote: 'Müpteda marife ("اَلرَّجُلُ"), haber nekre ("سَرِيعٌ").',
    category: 'isim-cumlesi',
  },
  {
    id: 'ar-l1-08',
    tr: 'Deniz uzaktır.',
    target: 'اَلْبَحْرُ بَعِيدٌ',
    translit: 'el-bahru baîdun',
    tokens: [
      { text: 'اَلْبَحْرُ', translit: 'el-bahru' },
      { text: 'بَعِيدٌ', translit: 'baîdun' },
    ],
    grammarNote: 'İsim cümlesi: El-bahru baîdun (Deniz uzaktır).',
    category: 'isim-cumlesi',
  },
  {
    id: 'ar-l1-09',
    tr: 'Büyük bir ev.',
    target: 'بَيْتٌ كَبِيرٌ',
    translit: 'beytun kebîrun',
    tokens: [
      { text: 'بَيْتٌ', translit: 'beytun' },
      { text: 'كَبِيرٌ', translit: 'kebîrun' },
    ],
    grammarNote: 'Arapçada sıfat tamlamasında önce isim (بَيْتٌ), sonra sıfat (كَبِيرٌ) gelir.',
    category: 'sifat-tamlamasi',
  },
  {
    id: 'ar-l1-10',
    tr: 'Soğuk bir su.',
    target: 'مَاءٌ بَارِدٌ',
    translit: "mâ'un bâridun",
    tokens: [
      { text: 'مَاءٌ', translit: "mâ'un" },
      { text: 'بَارِدٌ', translit: 'bâridun' },
    ],
    grammarNote: 'İki kelime de tenvinli (nekre) olunca sıfat tamlaması olur.',
    category: 'sifat-tamlamasi',
  },
  {
    id: 'ar-l1-11',
    tr: 'Sıcak bir çorba.',
    target: 'حَسَاءٌ حَارٌّ',
    translit: 'hasâun hârrun',
    tokens: [
      { text: 'حَسَاءٌ', translit: 'hasâun' },
      { text: 'حَارٌّ', translit: 'hârrun' },
    ],
    grammarNote: 'Mevsuf (حَسَاءٌ) + Sıfat (حَارٌّ).',
    category: 'sifat-tamlamasi',
  },
  {
    id: 'ar-l1-12',
    tr: 'Kırmızı bir balık.',
    target: 'سَمَكٌ أَحْمَرُ',
    translit: 'semekun ahmeru',
    tokens: [
      { text: 'سَمَكٌ', translit: 'semekun' },
      { text: 'أَحْمَرُ', translit: 'ahmeru' },
    ],
    grammarNote: 'Renk sıfatları (أَحْمَرُ, أَبْيَضُ) gayri munsarif olduğu için tenvin almaz.',
    category: 'sifat-tamlamasi',
  },
  {
    id: 'ar-l1-13',
    tr: 'Ev beyaz ve büyüktür.',
    target: 'اَلْبَيْتُ أَبْيَضُ وَ كَبِيرٌ',
    translit: 'el-beytu ebyadu ve kebîrun',
    tokens: [
      { text: 'اَلْبَيْتُ', translit: 'el-beytu' },
      { text: 'أَبْيَضُ', translit: 'ebyadu' },
      { text: 'وَ', translit: 've' },
      { text: 'كَبِيرٌ', translit: 'kebîrun' },
    ],
    grammarNote: 'İki haber "وَ" (ve) bağlacıyla birleşir.',
    category: 'baglacli',
  },
  {
    id: 'ar-l1-14',
    tr: 'Çorba sıcak ve ucuzdur.',
    target: 'اَلْحَسَاءُ حَارٌّ وَ رَخِيصٌ',
    translit: 'el-hasâu hârrun ve rahîsun',
    tokens: [
      { text: 'اَلْحَسَاءُ', translit: 'el-hasâu' },
      { text: 'حَارٌّ', translit: 'hârrun' },
      { text: 'وَ', translit: 've' },
      { text: 'رَخِيصٌ', translit: 'rahîsun' },
    ],
    grammarNote: 'Marife müpteda + iki nekre haber.',
    category: 'baglacli',
  },
  {
    id: 'ar-l1-15',
    tr: 'Su soğuk ve azdır.',
    target: 'اَلْمَاءُ بَارِدٌ وَ قَلِيلٌ',
    translit: "el-mâ'u bâridun ve kalîlun",
    tokens: [
      { text: 'اَلْمَاءُ', translit: "el-mâ'u" },
      { text: 'بَارِدٌ', translit: 'bâridun' },
      { text: 'وَ', translit: 've' },
      { text: 'قَلِيلٌ', translit: 'kalîlun' },
    ],
    grammarNote: '1. Ders kelimeleriyle günlük doğal cümle.',
    category: 'baglacli',
  },
  {
    id: 'ar-l1-16',
    tr: 'Deniz büyük ve uzaktır.',
    target: 'اَلْبَحْرُ كَبِيرٌ وَ بَعِيدٌ',
    translit: 'el-bahru kebîrun ve baîdun',
    tokens: [
      { text: 'اَلْبَحْرُ', translit: 'el-bahru' },
      { text: 'كَبِيرٌ', translit: 'kebîrun' },
      { text: 'وَ', translit: 've' },
      { text: 'بَعِيدٌ', translit: 'baîdun' },
    ],
    grammarNote: 'Müpteda marife + iki sıfat haber.',
    category: 'baglacli',
  },
  {
    id: 'ar-l1-17',
    tr: 'Ekmek sıcak ve ucuzdur.',
    target: 'اَلْخُبْزُ حَارٌّ وَ رَخِيصٌ',
    translit: 'el-hubzu hârrun ve rahîsun',
    tokens: [
      { text: 'اَلْخُبْزُ', translit: 'el-hubzu' },
      { text: 'حَارٌّ', translit: 'hârrun' },
      { text: 'وَ', translit: 've' },
      { text: 'رَخِيصٌ', translit: 'rahîsun' },
    ],
    grammarNote: 'İsim cümlesinde bağlaçlı çift haber.',
    category: 'baglacli',
  },
  {
    id: 'ar-l1-18',
    tr: 'Hareket berekettir.',
    target: 'أَلْحَرَكَةُ بَرَكَةٌ',
    translit: 'el-hareketu bereke',
    tokens: [
      { text: 'أَلْحَرَكَةُ', translit: 'el-hareketu' },
      { text: 'بَرَكَةٌ', translit: 'bereke' },
    ],
    grammarNote: 'Dr.Mac2 1. Dersin kapanış deyimi.',
    category: 'isim-cumlesi',
  },
];

export function getLesson1Exercises(variant: DrMacDeckVariant): Lesson1SentenceExercise[] {
  return variant === 'dr-mac-2' ? DR_MAC2_EXERCISES : DR_MAC1_EXERCISES;
}

/** Deterministic token shuffle that never returns the exact original order when length >= 2 */
export function shuffleSentenceTokens(
  tokens: SentenceToken[],
  seed: number
): { idx: number; token: SentenceToken }[] {
  const indexed = tokens.map((token, idx) => ({ idx, token }));
  if (indexed.length <= 1) return indexed;

  let s = (seed + 17) >>> 0;
  const out = [...indexed];
  for (let i = out.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const j = s % (i + 1);
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }

  // Ensure scrambled order differs from target order
  const sameOrder = out.every((item, i) => item.idx === i);
  if (sameOrder && out.length >= 2) {
    const tmp = out[0];
    out[0] = out[out.length - 1];
    out[out.length - 1] = tmp;
  }
  return out;
}
