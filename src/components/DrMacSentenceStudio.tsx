import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  Shuffle,
  Sparkles,
  Volume2,
  XCircle,
} from './Icons';
import type { DrMacDeckVariant, DrMacWordEntry } from '../utils/drMacVectorStore';
import {
  DR_MAC1_WEEK1_ADJS,
  DR_MAC1_WEEK1_NOUNS,
  DR_MAC1_WEEK2_ADJS,
  DR_MAC1_WEEK2_NOUNS,
  DR_MAC2_ADJS,
  DR_MAC2_NOUNS,
  buildArabicLesson1Sentence,
  buildDictionaryArabicAdjs,
  buildDictionaryArabicNouns,
  buildDictionaryEnglishAdjs,
  buildDictionaryEnglishNouns,
  buildDictionaryExercises,
  buildEnglishLesson1Sentence,
  getEnglishAdjsForScope,
  getEnglishNounsForScope,
  getLessonExercises,
  getWeekDayGroups,
  shuffleSentenceTokens,
  type ArabicBuilderPattern,
  type EnglishBuilderPattern,
  type Lesson1SentenceExercise,
  type SentenceWeekScope,
} from '../data/drMacLesson1Sentences';

type SubMode = 'alistirma' | 'serbest';

interface DrMacSentenceStudioProps {
  variant: DrMacDeckVariant;
  storeWords?: DrMacWordEntry[];
  audioStarted: boolean;
  autoSpeedSec?: 1 | 3 | 5 | 8;
  onCycleAutoSpeed?: () => void;
  onStartAudio: () => void;
  onStopAudio: () => void;
  onSpeakText: (text: string, lang: 'target' | 'tr', sentenceKey?: string) => void;
  speakingLang: 'target' | 'tr' | null;
  loadingVoiceLang?: 'target' | 'tr' | null;
}

const CATEGORY_LABELS: Record<Lesson1SentenceExercise['category'], string> = {
  'isim-cumlesi': 'İsim Cümlesi',
  'belirtisizlik-eki': 'Belirtisizlik Eki (a / an)',
  'soru-cumlesi': 'Soru Cümlesi',
  'olumsuz-cumle': 'Olumsuz Cümle',
  'olumsuz-soru': 'Olumsuz Soru',
  baglacli: 'Bağlaçlı Cümle',
  'sifat-tamlamasi': 'Sıfat Tamlaması',
};

const WEEK_OPTIONS: {
  id: SentenceWeekScope;
  label: string;
  heading: string;
  videoTopic: string;
  group: 'kumulatif' | 'tekil' | 'genel';
}[] = [
  {
    id: 'kumulatif-1-3',
    label: 'Kümülatif: 1–3. Hafta',
    heading: '1–3. Hafta (Kümülatif · 1., 2. ve 3. Video)',
    videoTopic: 'İsim Cümlesi (the) + Belirtisizlik (a / an) + Soru + Olumsuz Cümle',
    group: 'kumulatif',
  },
  {
    id: 'hafta-3',
    label: '3. Hafta — Olumsuz Cümle',
    heading: '3. Hafta (1. Kur · 3. Video)',
    videoTopic: 'Olumsuz İsim Cümlesi (not / isn’t / aren’t) ve Olumsuz Soru',
    group: 'tekil',
  },
  {
    id: 'hafta-2',
    label: '2. Hafta — a / an ve Soru',
    heading: '2. Hafta (1. Kur · 2. Video)',
    videoTopic: 'Belirtisizlik Eki (a / an) ve Soru Cümlesi',
    group: 'tekil',
  },
  {
    id: 'hafta-1',
    label: '1. Hafta — İsim Cümlesi (the)',
    heading: '1. Hafta (1. Kur · 1. Video)',
    videoTopic: 'İsim Cümlesi + Belirti Eki (the)',
    group: 'tekil',
  },
  {
    id: 'sozluk',
    label: 'Tüm Sözlük (Karışık)',
    heading: 'Tüm Sözlük',
    videoTopic: 'Tüm 1. Kur sözlüğündeki isim ve sıfatlarla karışık cümleler',
    group: 'genel',
  },
];

const ARABIC_WEEK_OPTIONS: {
  id: SentenceWeekScope;
  label: string;
  heading: string;
  videoTopic: string;
  group: 'kumulatif' | 'tekil' | 'genel';
}[] = [
  {
    id: 'kumulatif-1-4',
    label: 'Kümülatif: 1–4. Hafta',
    heading: '1–4. Hafta (Kümülatif · Arapça 1. Kur)',
    videoTopic: 'İsim Cümlesi + İsim Tamlaması + Soru Edatları + Mazi Fiiller & Yer-Yön',
    group: 'kumulatif',
  },
  {
    id: 'hafta-4',
    label: '4. Hafta — Mazi Fiiller & Yer-Yön',
    heading: '4. Hafta (1. Kur · 4. Video)',
    videoTopic: 'Mazi Fiiller (سَأَلَ، ذَهَبَ، فَتَحَ), مِنْ/عَنْ/فِي/إِلَى ve 409–410',
    group: 'tekil',
  },
  {
    id: 'hafta-3',
    label: '3. Hafta — Soru Edatları & Leyse',
    heading: '3. Hafta (1. Kur · 3. Video)',
    videoTopic: 'Soru Edatları (مَنْ، هَلْ، أَيْنَ، كَيْفَ، كَمْ، أَيُّ) ve لَيْسَ (301–308)',
    group: 'tekil',
  },
  {
    id: 'hafta-2',
    label: '2. Hafta — İsim Tamlaması',
    heading: '2. Hafta (1. Kur · 2. Video)',
    videoTopic: 'İsim Tamlaması (Muzaf – Muzafun İleyh) ve حَبْلُ الْكَذِبِ قَصِيرٌ',
    group: 'tekil',
  },
  {
    id: 'hafta-1',
    label: '1. Hafta — İsim Cümlesi & Sıfat',
    heading: '1. Hafta (1. Kur · 1. Video)',
    videoTopic: 'İsim Cümlesi (Mübteda–Haber) ve Sıfat Tamlaması (Mevsuf–Sıfat)',
    group: 'tekil',
  },
  {
    id: 'sozluk',
    label: 'Tüm Sözlük (Karışık)',
    heading: 'Tüm Arapça Sözlük',
    videoTopic: 'Tüm 1. Kur Arapça sözlüğündeki isim ve sıfatlarla karışık cümleler',
    group: 'genel',
  },
];

const PATTERNS_BY_SCOPE: Record<
  SentenceWeekScope,
  { id: EnglishBuilderPattern; label: string }[]
> = {
  'hafta-1': [
    { id: 'single', label: 'İsim + Sıfat (the ... is)' },
    { id: 'two-adj', label: '2 Sıfat (and)' },
    { id: 'two-noun', label: '2 İsim (are)' },
    { id: 'you-are', label: 'You are ...' },
  ],
  'hafta-2': [
    { id: 'indefinite-sentence', label: 'Belirtisizlik (a / an)' },
    { id: 'question-article', label: 'Soru + a/an (Is ... a/an?)' },
    { id: 'question-adj', label: 'Soru + the (Is the ...?)' },
    { id: 'single', label: 'İsim Cümlesi (the ... is)' },
  ],
  'hafta-3': [
    { id: 'negative-sentence', label: 'Olumsuz (the ... is not)' },
    { id: 'negative-article', label: 'Olumsuz + a/an (isn’t a/an)' },
    { id: 'negative-question', label: 'Olumsuz Soru (Isn’t the ...?)' },
    { id: 'single', label: 'İsim Cümlesi (the ... is)' },
  ],
  'hafta-4': [
    { id: 'single', label: 'İsim + Sıfat (the ... is)' },
    { id: 'negative-sentence', label: 'Olumsuz (is not)' },
    { id: 'question-adj', label: 'Soru + the (Is the ...?)' },
  ],
  'kumulatif-1-2': [
    { id: 'single', label: 'İsim + Sıfat (the ... is)' },
    { id: 'two-adj', label: '2 Sıfat (and)' },
    { id: 'two-noun', label: '2 İsim (are)' },
    { id: 'you-are', label: 'You are ...' },
    { id: 'indefinite-sentence', label: 'Belirtisizlik (a / an)' },
    { id: 'question-article', label: 'Soru + a/an (Is ... a/an?)' },
    { id: 'question-adj', label: 'Soru + the (Is the ...?)' },
  ],
  'kumulatif-1-3': [
    { id: 'negative-sentence', label: 'Olumsuz (is not)' },
    { id: 'negative-article', label: 'Olumsuz + a/an' },
    { id: 'negative-question', label: 'Olumsuz Soru (Isn’t...?)' },
    { id: 'single', label: 'İsim + Sıfat (the ... is)' },
    { id: 'two-adj', label: '2 Sıfat (and)' },
    { id: 'indefinite-sentence', label: 'Belirtisizlik (a / an)' },
    { id: 'question-article', label: 'Soru + a/an' },
    { id: 'question-adj', label: 'Soru + the' },
  ],
  'kumulatif-1-4': [
    { id: 'negative-sentence', label: 'Olumsuz (is not)' },
    { id: 'negative-article', label: 'Olumsuz + a/an' },
    { id: 'negative-question', label: 'Olumsuz Soru (Isn’t...?)' },
    { id: 'single', label: 'İsim + Sıfat (the ... is)' },
    { id: 'two-adj', label: '2 Sıfat (and)' },
    { id: 'indefinite-sentence', label: 'Belirtisizlik (a / an)' },
    { id: 'question-article', label: 'Soru + a/an' },
    { id: 'question-adj', label: 'Soru + the' },
  ],
  sozluk: [
    { id: 'single', label: 'İsim + Sıfat (the ... is)' },
    { id: 'two-adj', label: '2 Sıfat (and)' },
    { id: 'two-noun', label: '2 İsim (are)' },
    { id: 'you-are', label: 'You are ...' },
    { id: 'indefinite-sentence', label: 'Belirtisizlik (a / an)' },
    { id: 'question-article', label: 'Soru + a/an (Is ... a/an?)' },
    { id: 'question-adj', label: 'Soru + the (Is the ...?)' },
    { id: 'negative-sentence', label: 'Olumsuz (is not)' },
    { id: 'negative-question', label: 'Olumsuz Soru (Isn’t...?)' },
  ],
};

function seededShuffleList<T>(items: T[], seed: number): T[] {
  const arr = [...items];
  let s = (seed + 29) >>> 0;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const j = s % (i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

const EN_WORD_PHONETICS: Record<string, string> = {
  the: 'dı',
  a: 'e',
  an: 'en',
  is: 'iz',
  are: 'ar',
  am: 'em',
  not: 'nat',
  "isn't": 'izınt',
  "aren't": 'arınt',
  and: 'end',
  yes: 'yes',
  no: 'nou',
  you: 'yu',
  he: 'hi',
  she: 'şi',
  it: 'it',
  we: 'vi',
  they: 'dey',
  i: 'ay',
  garden: 'gardın',
  school: 'skuul',
  village: 'vilic',
  city: 'siti',
  house: 'haus',
  home: 'houm',
  peace: 'piis',
  child: 'çayld',
  brother: 'bradır',
  sister: 'sistır',
  hospital: 'hospitıl',
  doctor: 'daktır',
  teacher: 'tiiçır',
  engineer: 'enciniır',
  dentist: 'dentist',
  fireman: 'fayırmen',
  worker: 'vörkır',
  flower: 'flauır',
  brush: 'braş',
  box: 'baks',
  fish: 'fiş',
  bus: 'bas',
  fly: 'flay',
  student: 'styudınt',
  class: 'klas',
  housewife: 'hausvayf',
  nurse: 'nörs',
  handsome: 'hensım',
  generous: 'cenırıs',
  shy: 'şay',
  lazy: 'leyzi',
  ill: 'il',
  pilot: 'paylıt',
  driver: 'drayvır',
  farmer: 'farmır',
  lawyer: 'loyır',
  artist: 'artist',
  actor: 'ektır',
  author: 'ootır',
  office: 'ofis',
  island: 'aylınd',
  ocean: 'ouşın',
  animal: 'enimıl',
  apple: 'epıl',
  orange: 'orınc',
  umbrella: 'ambrela',
  elephant: 'elifınt',
  man: 'men',
  woman: 'vumın',
  book: 'buk',
  car: 'kar',
  water: 'votır',
  bread: 'bred',
  table: 'teybıl',
  chair: 'çeır',
  door: 'door',
  window: 'vindou',
  pen: 'pen',
  bag: 'beg',
  friend: 'frend',
  mother: 'madır',
  father: 'fadır',
  family: 'femili',
  sun: 'san',
  moon: 'muun',
  sea: 'sii',
  tree: 'trii',
  road: 'roud',
  street: 'striit',
  market: 'markıt',
  shop: 'şap',
  room: 'ruum',
  near: 'niır',
  far: 'far',
  clean: 'kliin',
  dirty: 'dörti',
  happy: 'hepi',
  sad: 'sed',
  young: 'yang',
  old: 'ould',
  rich: 'riç',
  poor: 'puır',
  angry: 'engri',
  tired: 'tayrd',
  ready: 'redi',
  serious: 'siıriıs',
  creative: 'krieytiv',
  interesting: 'intresting',
  thin: 'tin',
  thick: 'tik',
  tall: 'tool',
  short: 'şort',
  cold: 'kould',
  hot: 'hat',
  easy: 'iizi',
  difficult: 'difikılt',
  intelligent: 'intelicınt',
  beautiful: 'byutiful',
  ugly: 'agli',
  fast: 'fast',
  slow: 'slou',
  big: 'big',
  small: 'smool',
  good: 'gud',
  bad: 'bed',
  new: 'nyu',
  clever: 'klevır',
  smart: 'smart',
  kind: 'kaynd',
  polite: 'pılayt',
  brave: 'breyv',
  calm: 'kaam',
  strong: 'strong',
  weak: 'viik',
  safe: 'seyf',
  healthy: 'helti',
  sick: 'sik',
  busy: 'bizi',
  free: 'frii',
  late: 'leyt',
  early: 'örli',
  long: 'long',
  wide: 'vayd',
  narrow: 'nerou',
  deep: 'diip',
  high: 'hay',
  low: 'lou',
  full: 'ful',
  empty: 'empti',
  open: 'oupın',
  closed: 'klouzd',
  true: 'truu',
  false: 'fols',
  right: 'rayt',
  wrong: 'rong',
  bright: 'brayt',
  dark: 'dark',
  light: 'layt',
  heavy: 'hevi',
  hard: 'hard',
  soft: 'soft',
  warm: 'vorm',
  cool: 'kuul',
  fresh: 'freş',
  sweet: 'sviit',
  famous: 'feymıs',
  important: 'importınt',
  expensive: 'ikspensiv',
  cheap: 'çiip',
  simple: 'simpıl',
  special: 'speşıl',
  clear: 'kliır',
  real: 'riıl',
  hungry: 'hangri',
  thirsty: 'törsti',
  sleepy: 'sliipi',
  proud: 'praud',
  lucky: 'laki',
  careful: 'keırful',
  helpful: 'helpful',
  useful: 'yusful',
  wonderful: 'vandırful',
  great: 'greyt',
  nice: 'nays',
  fine: 'fayn',
  pretty: 'priti',
  red: 'red',
  blue: 'bluu',
  green: 'griin',
  yellow: 'yelou',
  white: 'vayt',
  black: 'blek',
  brown: 'braun',
};

function getEnglishWordPhonetic(word: string, nextWord?: string): string {
  const norm = word.replace(/[’‘]/g, "'").toLowerCase();
  if (norm === 'the' && nextWord && /^[aeiou]/i.test(nextWord.replace(/^[^a-zA-Z]+/, ''))) {
    return 'di';
  }
  if (EN_WORD_PHONETICS[norm]) return EN_WORD_PHONETICS[norm];
  return norm
    .replace(/tion\b/g, 'şın')
    .replace(/sh/g, 'ş')
    .replace(/ch/g, 'ç')
    .replace(/ee/g, 'ii')
    .replace(/oo/g, 'uu')
    .replace(/th/g, 't')
    .replace(/ph/g, 'f')
    .replace(/w/g, 'v')
    .replace(/x/g, 'ks')
    .replace(/q/g, 'k');
}

function getEnglishPronunciationGuide(sentence: string): string {
  const rawTokens = sentence.trim().split(/\s+/);
  return rawTokens
    .map((tok, idx) => {
      const m = tok.match(/^([^a-zA-Z'’]*)([a-zA-Z'’]+)([^a-zA-Z'’]*)$/);
      if (!m) return tok;
      const [, lead, core, trail] = m;
      const nextTok = rawTokens[idx + 1];
      let spoken = getEnglishWordPhonetic(core, nextTok);
      if (idx === 0 && spoken.length > 0) {
        spoken = spoken.charAt(0).toLocaleUpperCase('tr-TR') + spoken.slice(1);
      }
      return `${lead}${spoken}${trail}`;
    })
    .join(' ');
}

function splitTurkishPrompt(raw: string): { main: string; note: string | null } {
  const notes: string[] = [];
  const main = raw
    .replace(/\(([^)]+)\)/g, (_m, inner: string) => {
      const trimmed = inner.trim();
      if (trimmed) notes.push(trimmed);
      return '';
    })
    .replace(/\s+([,?.!;:])/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
  return { main: main || raw, note: notes.length ? notes.join(' · ') : null };
}

export function DrMacSentenceStudio({
  variant,
  storeWords = [],
  audioStarted,
  autoSpeedSec = 5,
  onCycleAutoSpeed,
  onStartAudio,
  onStopAudio,
  onSpeakText,
  speakingLang,
  loadingVoiceLang = null,
}: DrMacSentenceStudioProps) {
  const isArabic = variant === 'dr-mac-2';
  const targetCode = isArabic ? 'AR' : 'EN';

  const [weekScope, setWeekScope] = useState<SentenceWeekScope>(() =>
    isArabic ? 'kumulatif-1-4' : 'kumulatif-1-3'
  );
  const [dayScope, setDayScope] = useState<string>('tumu');
  const [subMode, setSubMode] = useState<SubMode>('alistirma');
  const [cumulativeSeed, setCumulativeSeed] = useState<number>(() => (Date.now() % 90000) + 71);
  const [sentenceAutoFlow, setSentenceAutoFlow] = useState<boolean>(false);

  useEffect(() => {
    setWeekScope(isArabic ? 'kumulatif-1-4' : 'kumulatif-1-3');
    setDayScope('tumu');
  }, [isArabic]);

  const isCumulativeOrDict =
    weekScope === 'kumulatif-1-4' ||
    weekScope === 'kumulatif-1-3' ||
    weekScope === 'kumulatif-1-2' ||
    weekScope === 'sozluk';

  const dayGroups = useMemo(
    () => getWeekDayGroups(variant, weekScope),
    [variant, weekScope]
  );

  const activeDayGroup = useMemo(
    () => (dayScope === 'tumu' ? null : dayGroups.find((g) => g.id === dayScope) || null),
    [dayGroups, dayScope]
  );

  const rawWeekExercises = useMemo(() => {
    if (weekScope === 'sozluk' && storeWords.length > 0) {
      return buildDictionaryExercises(variant, storeWords, cumulativeSeed);
    }
    const raw = getLessonExercises(variant, weekScope);
    if (
      weekScope === 'kumulatif-1-4' ||
      weekScope === 'kumulatif-1-3' ||
      weekScope === 'kumulatif-1-2'
    ) {
      return seededShuffleList(raw, cumulativeSeed);
    }
    return raw;
  }, [variant, weekScope, storeWords, cumulativeSeed]);

  const exercises = useMemo(
    () => (activeDayGroup ? activeDayGroup.exercises : rawWeekExercises),
    [activeDayGroup, rawWeekExercises]
  );

  const enNouns = useMemo(() => {
    if (weekScope === 'sozluk' && storeWords.length > 0) {
      return seededShuffleList(buildDictionaryEnglishNouns(storeWords), cumulativeSeed + 11);
    }
    const raw = getEnglishNounsForScope(weekScope);
    return isCumulativeOrDict ? seededShuffleList(raw, cumulativeSeed + 11) : raw;
  }, [weekScope, storeWords, cumulativeSeed, isCumulativeOrDict]);

  const enAdjs = useMemo(() => {
    if (weekScope === 'sozluk' && storeWords.length > 0) {
      return seededShuffleList(buildDictionaryEnglishAdjs(storeWords), cumulativeSeed + 23);
    }
    const raw = getEnglishAdjsForScope(weekScope);
    return isCumulativeOrDict ? seededShuffleList(raw, cumulativeSeed + 23) : raw;
  }, [weekScope, storeWords, cumulativeSeed, isCumulativeOrDict]);

  const arNouns = useMemo(() => {
    if (weekScope === 'sozluk' && storeWords.length > 0) {
      return seededShuffleList(buildDictionaryArabicNouns(storeWords), cumulativeSeed + 11);
    }
    return DR_MAC2_NOUNS;
  }, [weekScope, storeWords, cumulativeSeed]);

  const arAdjs = useMemo(() => {
    if (weekScope === 'sozluk' && storeWords.length > 0) {
      return seededShuffleList(buildDictionaryArabicAdjs(storeWords), cumulativeSeed + 23);
    }
    return DR_MAC2_ADJS;
  }, [weekScope, storeWords, cumulativeSeed]);

  const visibleWeekOptions = isArabic ? ARABIC_WEEK_OPTIONS : WEEK_OPTIONS;
  const activeWeekMeta = useMemo(
    () => visibleWeekOptions.find((w) => w.id === weekScope) || visibleWeekOptions[0],
    [visibleWeekOptions, weekScope]
  );
  const activeEnPatterns = PATTERNS_BY_SCOPE[weekScope];

  // Exercise mode state
  const [exIndex, setExIndex] = useState<number>(0);
  const [pickedIndices, setPickedIndices] = useState<number[]>([]);
  const [checkState, setCheckState] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [solvedIds, setSolvedIds] = useState<Record<string, boolean>>({});
  const [shuffleNonce, setShuffleNonce] = useState<number>(1);

  // Free builder state (English)
  const [enPattern, setEnPattern] = useState<EnglishBuilderPattern>('single');
  const [enNoun1Id, setEnNoun1Id] = useState<string>(DR_MAC1_WEEK1_NOUNS[1].id);
  const [enNoun2Id, setEnNoun2Id] = useState<string>(DR_MAC1_WEEK1_NOUNS[5].id);
  const [enAdj1Id, setEnAdj1Id] = useState<string>(DR_MAC1_WEEK1_ADJS[4].id);
  const [enAdj2Id, setEnAdj2Id] = useState<string>(DR_MAC1_WEEK1_ADJS[0].id);

  // Free builder state (Arabic)
  const [arPattern, setArPattern] = useState<ArabicBuilderPattern>('isim-cumlesi');
  const [arNounId, setArNounId] = useState<string>(DR_MAC2_NOUNS[0].id);
  const [arAdj1Id, setArAdj1Id] = useState<string>(DR_MAC2_ADJS[0].id);
  const [arAdj2Id, setArAdj2Id] = useState<string>(DR_MAC2_ADJS[2].id);

  // Reset exercise state if variant changes
  useEffect(() => {
    setExIndex(0);
    setPickedIndices([]);
    setCheckState('idle');
    setSolvedIds({});
  }, [variant]);

  // Reset active exercise & align default words/pattern when switching weekScope
  useEffect(() => {
    setDayScope('tumu');
    setExIndex(0);
    setPickedIndices([]);
    setCheckState('idle');
    if (isArabic) return;

    if (weekScope === 'hafta-2') {
      setEnPattern('question-article');
      setEnNoun1Id(DR_MAC1_WEEK2_NOUNS[3].id); // engineer
      setEnNoun2Id(DR_MAC1_WEEK2_NOUNS[1].id); // teacher
      setEnAdj1Id(DR_MAC1_WEEK2_ADJS[0].id); // cold
      setEnAdj2Id(DR_MAC1_WEEK2_ADJS[10].id); // intelligent
    } else if (weekScope === 'hafta-1') {
      setEnPattern('single');
      setEnNoun1Id(DR_MAC1_WEEK1_NOUNS[1].id); // garden
      setEnNoun2Id(DR_MAC1_WEEK1_NOUNS[5].id); // house
      setEnAdj1Id(DR_MAC1_WEEK1_ADJS[4].id); // clean
      setEnAdj2Id(DR_MAC1_WEEK1_ADJS[0].id); // near
    } else {
      setEnNoun1Id((prev) =>
        enNouns.some((n) => n.id === prev) ? prev : DR_MAC1_WEEK1_NOUNS[3].id
      );
      setEnNoun2Id((prev) =>
        enNouns.some((n) => n.id === prev) ? prev : DR_MAC1_WEEK2_NOUNS[6].id
      );
      setEnAdj1Id((prev) =>
        enAdjs.some((a) => a.id === prev) ? prev : DR_MAC1_WEEK2_ADJS[1].id
      );
      setEnAdj2Id((prev) =>
        enAdjs.some((a) => a.id === prev) ? prev : DR_MAC1_WEEK1_ADJS[2].id
      );
    }
  }, [weekScope, isArabic, enNouns, enAdjs]);

  const safeExIndex = exercises.length > 0 ? Math.min(exIndex, exercises.length - 1) : 0;
  const currentEx = exercises[safeExIndex] || exercises[0];
  const scrambled = useMemo(
    () => shuffleSentenceTokens(currentEx.tokens, safeExIndex * 31 + shuffleNonce * 7),
    [currentEx, safeExIndex, shuffleNonce]
  );

  const solvedCount = useMemo(
    () => exercises.filter((ex) => Boolean(solvedIds[ex.id])).length,
    [exercises, solvedIds]
  );

  const builtSentence = useMemo(() => {
    if (isArabic) {
      const noun = arNouns.find((n) => n.id === arNounId) || arNouns[0];
      const adj1 = arAdjs.find((a) => a.id === arAdj1Id) || arAdjs[0];
      const adj2 = arAdjs.find((a) => a.id === arAdj2Id) || arAdjs[1] || arAdjs[0];
      return buildArabicLesson1Sentence({ pattern: arPattern, noun, adj1, adj2 });
    }
    const noun1 = enNouns.find((n) => n.id === enNoun1Id) || enNouns[0];
    const noun2 = enNouns.find((n) => n.id === enNoun2Id) || enNouns[1] || enNouns[0];
    const adj1 = enAdjs.find((a) => a.id === enAdj1Id) || enAdjs[0];
    const adj2 = enAdjs.find((a) => a.id === enAdj2Id) || enAdjs[1] || enAdjs[0];
    const res = buildEnglishLesson1Sentence({
      pattern: enPattern,
      noun1,
      noun2,
      adj1,
      adj2,
      availableNouns: enNouns,
      availableAdjs: enAdjs,
    });
    return { ...res, translit: undefined };
  }, [
    isArabic,
    arPattern,
    arNounId,
    arAdj1Id,
    arAdj2Id,
    arNouns,
    arAdjs,
    enPattern,
    enNoun1Id,
    enNoun2Id,
    enAdj1Id,
    enAdj2Id,
    enNouns,
    enAdjs,
  ]);

  const findMatchingSentenceKey = (text: string, lang: 'target' | 'tr'): string | undefined => {
    const norm = text.trim().toLowerCase();
    const hit = exercises.find((ex) =>
      lang === 'tr' ? ex.tr.trim().toLowerCase() === norm : ex.target.trim().toLowerCase() === norm
    );
    return hit ? `${hit.id}:${lang}` : undefined;
  };

  const goExercise = (nextIdx: number) => {
    const wrapped = (nextIdx + exercises.length) % exercises.length;
    setExIndex(wrapped);
    setPickedIndices([]);
    setCheckState('idle');
    if (audioStarted) {
      const nextEx = exercises[wrapped];
      if (nextEx) {
        onSpeakText(nextEx.tr, 'tr', `${nextEx.id}:tr`);
      }
    }
  };

  // Auto-advance after solving an exercise using autoSpeedSec (1 sn / 3 sn / 5 sn / 8 sn)
  useEffect(() => {
    if (subMode !== 'alistirma' || checkState !== 'correct' || exercises.length <= 1) return;
    const timerId = window.setTimeout(() => {
      const nextIdx = (exIndex + 1) % exercises.length;
      setExIndex(nextIdx);
      setPickedIndices([]);
      setCheckState('idle');
      if (audioStarted) {
        const nextEx = exercises[nextIdx];
        if (nextEx) {
          onSpeakText(nextEx.tr, 'tr', `${nextEx.id}:tr`);
        }
      }
    }, autoSpeedSec * 1000);
    return () => window.clearTimeout(timerId);
  }, [subMode, checkState, exIndex, exercises, autoSpeedSec, audioStarted, onSpeakText]);

  // Continuous sentence flow mode when user toggles Akış (1 sn / 3 sn / 5 sn / 8 sn)
  useEffect(() => {
    if (!sentenceAutoFlow) return;
    const timerId = window.setTimeout(() => {
      if (subMode === 'alistirma') {
        if (exercises.length === 0) return;
        const nextIdx = (exIndex + 1) % exercises.length;
        setExIndex(nextIdx);
        setPickedIndices([]);
        setCheckState('idle');
        if (audioStarted) {
          const nextEx = exercises[nextIdx];
          if (nextEx) {
            onSpeakText(nextEx.target, 'target', `${nextEx.id}:target`);
          }
        }
      } else {
        if (isArabic) {
          const n = arNouns[Math.floor(Math.random() * arNouns.length)];
          const a1 = arAdjs[Math.floor(Math.random() * arAdjs.length)];
          const others = arAdjs.filter((a) => a.id !== a1.id);
          const a2 = others[Math.floor(Math.random() * others.length)] || arAdjs[0];
          setArNounId(n.id);
          setArAdj1Id(a1.id);
          setArAdj2Id(a2.id);
          if (audioStarted) {
            const next = buildArabicLesson1Sentence({ pattern: arPattern, noun: n, adj1: a1, adj2: a2 });
            onSpeakText(next.target, 'target', findMatchingSentenceKey(next.target, 'target'));
          }
        } else {
          const n1 = enNouns[Math.floor(Math.random() * enNouns.length)];
          const otherNouns = enNouns.filter((n) => n.id !== n1.id);
          const n2 = otherNouns[Math.floor(Math.random() * otherNouns.length)] || enNouns[0];
          const a1 = enAdjs[Math.floor(Math.random() * enAdjs.length)];
          const otherAdjs = enAdjs.filter((a) => a.id !== a1.id);
          const a2 = otherAdjs[Math.floor(Math.random() * otherAdjs.length)] || enAdjs[0];
          setEnNoun1Id(n1.id);
          setEnNoun2Id(n2.id);
          setEnAdj1Id(a1.id);
          setEnAdj2Id(a2.id);
          if (audioStarted) {
            const next = buildEnglishLesson1Sentence({
              pattern: enPattern,
              noun1: n1,
              noun2: n2,
              adj1: a1,
              adj2: a2,
              availableNouns: enNouns,
              availableAdjs: enAdjs,
            });
            onSpeakText(next.target, 'target', findMatchingSentenceKey(next.target, 'target'));
          }
        }
      }
    }, autoSpeedSec * 1000);
    return () => window.clearTimeout(timerId);
  }, [
    sentenceAutoFlow,
    subMode,
    exIndex,
    exercises,
    autoSpeedSec,
    audioStarted,
    isArabic,
    arPattern,
    arNouns,
    arAdjs,
    enPattern,
    enNouns,
    enAdjs,
    onSpeakText,
  ]);

  const handleToggleToken = (originalIdx: number) => {
    if (checkState === 'correct') return;
    setCheckState('idle');
    setPickedIndices((prev) =>
      prev.includes(originalIdx) ? prev.filter((id) => id !== originalIdx) : [...prev, originalIdx]
    );
  };

  const handleCheck = () => {
    if (pickedIndices.length !== currentEx.tokens.length) return;
    const builtText = pickedIndices.map((idx) => currentEx.tokens[idx].text).join(' ');
    const expectedText = currentEx.tokens.map((t) => t.text).join(' ');
    if (builtText === expectedText) {
      setCheckState('correct');
      setSolvedIds((prev) => ({ ...prev, [currentEx.id]: true }));
      if (audioStarted) {
        onSpeakText(currentEx.target, 'target', `${currentEx.id}:target`);
      }
    } else {
      setCheckState('wrong');
    }
  };

  const handleHint = () => {
    if (checkState === 'correct') return;
    let prefixLen = 0;
    while (prefixLen < pickedIndices.length && pickedIndices[prefixLen] === prefixLen) {
      prefixLen++;
    }
    const nextPrefix = pickedIndices.slice(0, prefixLen);
    if (prefixLen < currentEx.tokens.length) {
      nextPrefix.push(prefixLen);
    }
    setPickedIndices(nextPrefix);
    setCheckState('idle');
  };

  const handleRandomFreeSentence = () => {
    if (isArabic) {
      const n = arNouns[Math.floor(Math.random() * arNouns.length)];
      const a1 = arAdjs[Math.floor(Math.random() * arAdjs.length)];
      const others = arAdjs.filter((a) => a.id !== a1.id);
      const a2 = others[Math.floor(Math.random() * others.length)] || arAdjs[0];
      setArNounId(n.id);
      setArAdj1Id(a1.id);
      setArAdj2Id(a2.id);
      if (audioStarted) {
        const next = buildArabicLesson1Sentence({ pattern: arPattern, noun: n, adj1: a1, adj2: a2 });
        onSpeakText(next.target, 'target', findMatchingSentenceKey(next.target, 'target'));
      }
    } else {
      const n1 = enNouns[Math.floor(Math.random() * enNouns.length)];
      const otherNouns = enNouns.filter((n) => n.id !== n1.id);
      const n2 = otherNouns[Math.floor(Math.random() * otherNouns.length)] || enNouns[0];
      const a1 = enAdjs[Math.floor(Math.random() * enAdjs.length)];
      const otherAdjs = enAdjs.filter((a) => a.id !== a1.id);
      const a2 = otherAdjs[Math.floor(Math.random() * otherAdjs.length)] || enAdjs[0];
      setEnNoun1Id(n1.id);
      setEnNoun2Id(n2.id);
      setEnAdj1Id(a1.id);
      setEnAdj2Id(a2.id);
      if (audioStarted) {
        const next = buildEnglishLesson1Sentence({
          pattern: enPattern,
          noun1: n1,
          noun2: n2,
          adj1: a1,
          adj2: a2,
          availableNouns: enNouns,
          availableAdjs: enAdjs,
        });
        onSpeakText(next.target, 'target', findMatchingSentenceKey(next.target, 'target'));
      }
    }
  };

  const handleToggleStartAudio = () => {
    if (audioStarted) {
      onStopAudio();
    } else {
      onStartAudio();
      if (subMode === 'serbest') {
        onSpeakText(
          builtSentence.target,
          'target',
          findMatchingSentenceKey(builtSentence.target, 'target')
        );
      } else {
        onSpeakText(currentEx.target, 'target', `${currentEx.id}:target`);
      }
    }
  };

  const hideAdjSelector =
    enPattern === 'indefinite-sentence' ||
    enPattern === 'question-article' ||
    enPattern === 'negative-article';

  return (
    <div className="flex-1 min-h-0 w-full flex flex-col overflow-hidden">
      <div className="flex-1 min-h-0 overflow-y-auto">
        <div className="w-full max-w-4xl mx-auto px-3 sm:px-6 py-2.5 sm:py-4 space-y-2.5 sm:space-y-3">
          {/* Handy Dropdown Week / Cumulative / Sözlük Selector */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <select
                aria-label="Hafta veya kümülatif ders seçiniz"
                value={visibleWeekOptions.some((w) => w.id === weekScope) ? weekScope : visibleWeekOptions[0].id}
                onChange={(e) => {
                  const next = e.target.value as SentenceWeekScope;
                  setWeekScope(next);
                  setDayScope('tumu');
                  setExIndex(0);
                  setPickedIndices([]);
                  setCheckState('idle');
                  if (next === 'kumulatif-1-4' || next === 'kumulatif-1-3' || next === 'sozluk') {
                    setCumulativeSeed((s) => s + 137 + (Date.now() % 97));
                  }
                }}
                className="h-8 max-w-full min-w-[210px] sm:min-w-[250px] px-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 font-serif text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-teal-700 cursor-pointer"
              >
                <optgroup label="Kümülatif Ders">
                  {visibleWeekOptions.filter((w) => w.group === 'kumulatif').map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Tekil Haftalar">
                  {visibleWeekOptions.filter((w) => w.group === 'tekil').map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Genel">
                  {visibleWeekOptions.filter((w) => w.group === 'genel').map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label} ({storeWords.length} kelime)
                    </option>
                  ))}
                </optgroup>
              </select>
              {isCumulativeOrDict && (
                <button
                  type="button"
                  onClick={() => {
                    setCumulativeSeed((s) => s + 137 + (Date.now() % 97));
                    setExIndex(0);
                    setPickedIndices([]);
                    setCheckState('idle');
                  }}
                  aria-label="Cümleleri yeniden karıştır"
                  title="Cümleleri yeniden karıştır"
                  className="kindle-btn-active w-8 h-8 rounded-lg inline-flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <p className="text-[11px] sm:text-xs font-serif opacity-70 truncate">
              {activeWeekMeta.videoTopic}
            </p>
          </div>

          {/* Day Selector Strip for Single Weeks (1. Gün, 2. Gün, 3. Gün, 4. Gün, 5. Gün, Ders) */}
          {dayGroups.length > 0 && subMode === 'alistirma' && (
            <div
              role="tablist"
              aria-label="Haftanın günleri"
              className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5"
            >
              <button
                type="button"
                role="tab"
                aria-selected={dayScope === 'tumu'}
                onClick={() => {
                  setDayScope('tumu');
                  setExIndex(0);
                  setPickedIndices([]);
                  setCheckState('idle');
                }}
                className={`h-8 px-2.5 rounded-lg text-[11px] sm:text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  dayScope === 'tumu' ? 'kindle-btn-active' : 'kindle-btn-secondary'
                }`}
              >
                <span>Tümü</span>
                <span className="font-mono text-[10px] opacity-75 tabular-nums">
                  ({rawWeekExercises.length})
                </span>
              </button>
              {dayGroups.map((group) => {
                const active = dayScope === group.id;
                const groupSolved = group.exercises.filter((ex) => Boolean(solvedIds[ex.id])).length;
                const allDone = groupSolved === group.exercises.length && group.exercises.length > 0;
                return (
                  <button
                    key={group.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    title={group.label}
                    onClick={() => {
                      setDayScope(group.id);
                      setExIndex(0);
                      setPickedIndices([]);
                      setCheckState('idle');
                    }}
                    className={`h-8 px-2.5 rounded-lg text-[11px] sm:text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active ? 'kindle-btn-active' : 'kindle-btn-secondary'
                    }`}
                  >
                    <span>{group.shortLabel}</span>
                    <span className="font-mono text-[10px] opacity-75 tabular-nums">
                      ({groupSolved > 0 ? `${groupSolved}/${group.exercises.length}` : group.exercises.length})
                    </span>
                    {allDone && <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />}
                  </button>
                );
              })}
            </div>
          )}

          {/* Compact Wrap-Safe Sub-Mode + Audio Gate */}
          <div className="flex flex-wrap items-center justify-between gap-1.5 sm:gap-2">
            <div className="inline-flex items-center rounded-lg border border-black/10 p-0.5 bg-black/[0.03]">
              <button
                type="button"
                onClick={() => setSubMode('alistirma')}
                className={`h-8 px-2 sm:px-2.5 rounded-md text-[11px] sm:text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  subMode === 'alistirma' ? 'kindle-btn-active' : 'opacity-70 hover:opacity-100'
                }`}
              >
                Alıştırma ({solvedCount}/{exercises.length})
              </button>
              <button
                type="button"
                onClick={() => setSubMode('serbest')}
                className={`h-8 px-2 sm:px-2.5 rounded-md text-[11px] sm:text-xs font-semibold inline-flex items-center gap-1 transition-colors whitespace-nowrap cursor-pointer ${
                  subMode === 'serbest' ? 'kindle-btn-active' : 'opacity-70 hover:opacity-100'
                }`}
              >
                <Sparkles className="w-3 h-3 shrink-0" />
                <span>Serbest</span>
              </button>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => setSentenceAutoFlow((v) => !v)}
                aria-label={sentenceAutoFlow ? 'Cümle akışını durdur' : 'Cümle akışını başlat'}
                title={
                  sentenceAutoFlow
                    ? `Cümle akışı açık (${autoSpeedSec} sn)`
                    : `Cümle akışını başlat (${autoSpeedSec} sn)`
                }
                className={`h-8 px-2 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1 transition-colors whitespace-nowrap cursor-pointer ${
                  sentenceAutoFlow ? 'kindle-btn-active' : 'kindle-btn-secondary'
                }`}
              >
                {sentenceAutoFlow ? (
                  <Pause className="w-3 h-3 shrink-0" />
                ) : (
                  <Play className="w-3 h-3 shrink-0" />
                )}
                <span>Akış</span>
              </button>
              {onCycleAutoSpeed && (
                <button
                  type="button"
                  onClick={onCycleAutoSpeed}
                  title="Kelime akış hızını değiştir (1 sn / 3 sn / 5 sn / 8 sn)"
                  className="kindle-btn-secondary h-8 px-2 rounded-lg text-[11px] font-semibold tabular-nums whitespace-nowrap cursor-pointer"
                >
                  {autoSpeedSec} sn
                </button>
              )}
              <button
                type="button"
                onClick={handleToggleStartAudio}
                aria-pressed={audioStarted}
                className={`h-8 px-2.5 rounded-lg text-[11px] sm:text-xs font-semibold inline-flex items-center gap-1 transition-colors whitespace-nowrap cursor-pointer ${
                  audioStarted ? 'kindle-btn-active' : 'kindle-btn-primary'
                }`}
              >
                {audioStarted ? <Pause className="w-3 h-3 shrink-0" /> : <Play className="w-3 h-3 shrink-0" />}
                <span>{audioStarted ? 'Durdur' : 'Başla'}</span>
              </button>
            </div>
          </div>

          {/* MODE 1: EXERCISE SENTENCE BUILDER */}
          {subMode === 'alistirma' && currentEx && (
            <div className="kindle-page rounded-2xl border p-4 sm:p-5 space-y-4">
              {/* Header Meta */}
              <div className="flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-1.5 font-serif opacity-75 tabular-nums truncate">
                  <span className="font-semibold">
                    {activeDayGroup ? activeDayGroup.label : activeWeekMeta.label} · {safeExIndex + 1}/{exercises.length}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="truncate">{CATEGORY_LABELS[currentEx.category]}</span>
                </div>

            <div className="inline-flex items-center rounded-lg border border-black/15 overflow-hidden h-7 shrink-0">
              <button
                type="button"
                onClick={() => onSpeakText(currentEx.tr, 'tr', `${currentEx.id}:tr`)}
                className={`h-full px-2 text-[11px] font-semibold inline-flex items-center gap-0.5 cursor-pointer ${
                  speakingLang === 'tr' || loadingVoiceLang === 'tr'
                    ? 'kindle-btn-primary'
                    : 'hover:bg-black/5'
                }`}
              >
                <Volume2 className={`w-3 h-3 ${loadingVoiceLang === 'tr' ? 'animate-pulse' : ''}`} />
                <span>TR</span>
              </button>
              <button
                type="button"
                onClick={() => onSpeakText(currentEx.target, 'target', `${currentEx.id}:target`)}
                className={`h-full px-2 border-l border-black/10 text-[11px] font-semibold inline-flex items-center gap-0.5 cursor-pointer ${
                  speakingLang === 'target' || loadingVoiceLang === 'target'
                    ? 'kindle-btn-primary'
                    : 'hover:bg-black/5'
                }`}
              >
                <Volume2
                  className={`w-3 h-3 ${loadingVoiceLang === 'target' ? 'animate-pulse' : ''}`}
                />
                <span>{targetCode}</span>
              </button>
            </div>
          </div>

          {/* Turkish Prompt */}
          {(() => {
            const parsedPrompt = splitTurkishPrompt(currentEx.tr);
            return (
              <div className="text-center py-2 space-y-1">
                <span className="text-xs text-slate-500 block">
                  Aşağıdaki kelimeleri sıraya dizerek {isArabic ? 'Arapça' : 'İngilizce'} cümleyi kur:
                </span>
                <p className="font-serif text-2xl sm:text-3xl font-bold tracking-tight">
                  {parsedPrompt.main}
                </p>
                {parsedPrompt.note && (
                  <p className="text-xs font-medium text-teal-800/80">
                    Not: {parsedPrompt.note}
                  </p>
                )}
              </div>
            );
          })()}

          {/* Answer Construction Slot */}
          <div
            dir={isArabic ? 'rtl' : 'ltr'}
            className={`min-h-[82px] rounded-xl border-2 border-dashed p-3.5 flex flex-wrap items-center justify-center gap-2 transition-colors ${
              checkState === 'correct'
                ? 'border-emerald-500 bg-emerald-50/70'
                : checkState === 'wrong'
                ? 'border-rose-500 bg-rose-50/70'
                : 'border-slate-300 bg-slate-50/60'
            }`}
          >
            {pickedIndices.length === 0 ? (
              <span dir="ltr" className="font-serif italic text-xs sm:text-sm text-slate-400">
                Kelime bloklarına dokunarak cümleyi oluşturun...
              </span>
            ) : (
              pickedIndices.map((tokenIdx, pos) => {
                const tok = currentEx.tokens[tokenIdx];
                return (
                  <button
                    key={`${tokenIdx}-${pos}`}
                    type="button"
                    onClick={() => handleToggleToken(tokenIdx)}
                    className="min-h-[44px] px-3.5 py-2 rounded-xl kindle-btn-primary text-sm sm:text-base font-serif font-bold inline-flex flex-col items-center justify-center leading-tight cursor-pointer"
                  >
                    <span lang={isArabic ? 'ar' : 'en'}>{tok.text}</span>
                    {isArabic && tok.translit ? (
                      <span dir="ltr" className="text-[10px] font-sans font-normal opacity-80">
                        {tok.translit}
                      </span>
                    ) : !isArabic ? (
                      <span dir="ltr" className="text-[10px] font-sans font-normal opacity-75">
                        {getEnglishPronunciationGuide(tok.text)}
                      </span>
                    ) : null}
                  </button>
                );
              })
            )}
          </div>

          {/* Scrambled Word Bank */}
          <div
            dir={isArabic ? 'rtl' : 'ltr'}
            className="flex flex-wrap items-center justify-center gap-2"
          >
            {scrambled.map(({ idx, token }) => {
              const used = pickedIndices.includes(idx);
              return (
                <button
                  key={`${currentEx.id}-${idx}`}
                  type="button"
                  disabled={used || checkState === 'correct'}
                  onClick={() => handleToggleToken(idx)}
                  className={`min-h-[46px] px-4 py-2 rounded-xl border text-sm sm:text-base font-serif font-semibold inline-flex flex-col items-center justify-center leading-tight transition-colors cursor-pointer ${
                    used
                      ? 'opacity-30 border-slate-200 bg-slate-100 cursor-default'
                      : 'kindle-btn-secondary hover:border-teal-600'
                  }`}
                >
                  <span lang={isArabic ? 'ar' : 'en'}>{token.text}</span>
                  {isArabic && token.translit ? (
                    <span dir="ltr" className="text-[10px] font-sans font-normal opacity-75">
                      {token.translit}
                    </span>
                  ) : !isArabic ? (
                    <span dir="ltr" className="text-[10px] font-sans font-normal opacity-70">
                      {getEnglishPronunciationGuide(token.text)}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>

          {/* Feedback Box */}
          {checkState !== 'idle' && (
            <div
              className={`rounded-xl border px-4 py-3 space-y-1.5 ${
                checkState === 'correct'
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                  : 'border-rose-300 bg-rose-50 text-rose-900'
              }`}
            >
              <div className="flex items-center gap-2 text-sm font-bold">
                {checkState === 'correct' ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Doğru kurdun!</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                    <span>Sıralama farklı oldu. Tekrar deneyebilir veya İpucu alabilirsin.</span>
                  </>
                )}
              </div>
              {checkState === 'correct' && (
                <>
                  <p
                    dir={isArabic ? 'rtl' : 'ltr'}
                    lang={isArabic ? 'ar' : 'en'}
                    className="font-serif text-base sm:text-lg font-bold"
                  >
                    {currentEx.target}
                  </p>
                  <p className="text-xs opacity-85 font-medium">
                    Okunuş:{' '}
                    {isArabic
                      ? currentEx.translit
                      : getEnglishPronunciationGuide(currentEx.target)}
                  </p>
                  <p className="text-xs opacity-80">{currentEx.grammarNote}</p>
                </>
              )}
            </div>
          )}
        </div>
      )}

      {/* MODE 2: FREE INTERACTIVE SENTENCE BUILDER */}
      {subMode === 'serbest' && (
        <div className="space-y-4">
          {/* Live Constructed Sentence Preview */}
          <div className="kindle-page rounded-2xl border p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-serif text-xs sm:text-sm font-semibold text-slate-500">
                {activeWeekMeta.label} Kelimeleriyle Canlı Cümle Kurucu
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleRandomFreeSentence}
                  className="kindle-btn-secondary min-h-[38px] px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  <span>Rastgele</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onSpeakText(
                      builtSentence.tr,
                      'tr',
                      findMatchingSentenceKey(builtSentence.tr, 'tr')
                    )
                  }
                  className={`min-h-[38px] px-2.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 cursor-pointer ${
                    speakingLang === 'tr' || loadingVoiceLang === 'tr'
                      ? 'kindle-btn-primary'
                      : 'kindle-btn-secondary'
                  }`}
                >
                  <Volume2
                    className={`w-3.5 h-3.5 ${loadingVoiceLang === 'tr' ? 'animate-pulse' : ''}`}
                  />
                  <span>TR</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onSpeakText(
                      builtSentence.target,
                      'target',
                      findMatchingSentenceKey(builtSentence.target, 'target')
                    )
                  }
                  className={`min-h-[38px] px-2.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 cursor-pointer ${
                    speakingLang === 'target' || loadingVoiceLang === 'target'
                      ? 'kindle-btn-primary'
                      : 'kindle-btn-secondary'
                  }`}
                >
                  <Volume2
                    className={`w-3.5 h-3.5 ${
                      loadingVoiceLang === 'target' ? 'animate-pulse' : ''
                    }`}
                  />
                  <span>{targetCode}</span>
                </button>
              </div>
            </div>

            {/* Pattern Switcher (Strictly matching active video topic) */}
            <div className="flex flex-wrap items-center gap-1.5">
              {isArabic
                ? (
                    [
                      { id: 'isim-cumlesi', label: 'İsim Cümlesi' },
                      { id: 'iki-sifat', label: '2 Sıfat (وَ)' },
                      { id: 'sifat-tamlamasi', label: 'Sıfat Tamlaması' },
                    ] as { id: ArabicBuilderPattern; label: string }[]
                  ).map((pat) => (
                    <button
                      key={pat.id}
                      type="button"
                      onClick={() => setArPattern(pat.id)}
                      className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                        arPattern === pat.id ? 'kindle-btn-active' : 'kindle-btn-secondary'
                      }`}
                    >
                      {pat.label}
                    </button>
                  ))
                : activeEnPatterns.map((pat) => (
                    <button
                      key={pat.id}
                      type="button"
                      onClick={() => setEnPattern(pat.id)}
                      className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                        enPattern === pat.id ? 'kindle-btn-active' : 'kindle-btn-secondary'
                      }`}
                    >
                      {pat.label}
                    </button>
                  ))}
            </div>

            {/* Assembled Output */}
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-4 py-5 text-center space-y-2">
              <p
                dir={isArabic ? 'rtl' : 'ltr'}
                lang={isArabic ? 'ar' : 'en'}
                className="font-serif text-2xl sm:text-4xl font-bold tracking-tight leading-snug"
              >
                {builtSentence.target}
              </p>
              {isArabic && builtSentence.translit ? (
                <p className="font-serif text-sm text-slate-600">
                  Okunuş: {builtSentence.translit}
                </p>
              ) : (
                <p className="font-serif text-sm text-slate-600">
                  Okunuş: {getEnglishPronunciationGuide(builtSentence.target)}
                </p>
              )}
              <p className="font-serif text-lg sm:text-xl font-semibold text-teal-800 pt-1">
                {builtSentence.tr}
              </p>
              <p className="text-xs text-slate-500 pt-1">{builtSentence.grammarNote}</p>
            </div>
          </div>

          {/* Word Selectors */}
          <div className="kindle-page rounded-2xl border p-4 sm:p-5 space-y-4">
            {isArabic ? (
              <>
                <div className="space-y-2">
                  <span className="text-xs font-semibold text-slate-500 block">
                    {weekScope === 'sozluk' ? 'Tüm Sözlük' : '1. Ders'} İsim Seç (Mevsuf / Müpteda)
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {arNouns.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          setArNounId(n.id);
                          if (audioStarted) {
                            const next = buildArabicLesson1Sentence({
                              pattern: arPattern,
                              noun: n,
                              adj1: arAdjs.find((a) => a.id === arAdj1Id) || arAdjs[0],
                              adj2: arAdjs.find((a) => a.id === arAdj2Id) || arAdjs[1] || arAdjs[0],
                            });
                            onSpeakText(next.target, 'target', findMatchingSentenceKey(next.target, 'target'));
                          }
                        }}
                        className={`min-h-[42px] px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                          arNounId === n.id ? 'kindle-btn-primary' : 'kindle-btn-secondary'
                        }`}
                      >
                        <span dir="rtl" lang="ar" className="font-serif text-base">
                          {arPattern === 'sifat-tamlamasi' ? n.indefinite : n.definite}
                        </span>
                        <span className="opacity-75">({n.tr})</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-xs font-semibold text-slate-500 block">
                    {weekScope === 'sozluk' ? 'Tüm Sözlük' : '1. Ders'} Sıfat Seç {arPattern === 'iki-sifat' ? '(1. Sıfat)' : ''}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {arAdjs.map((a) => (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => {
                          setArAdj1Id(a.id);
                          if (audioStarted) {
                            const next = buildArabicLesson1Sentence({
                              pattern: arPattern,
                              noun: arNouns.find((n) => n.id === arNounId) || arNouns[0],
                              adj1: a,
                              adj2: arAdjs.find((x) => x.id === arAdj2Id) || arAdjs[1] || arAdjs[0],
                            });
                            onSpeakText(next.target, 'target', findMatchingSentenceKey(next.target, 'target'));
                          }
                        }}
                        className={`min-h-[42px] px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                          arAdj1Id === a.id ? 'kindle-btn-primary' : 'kindle-btn-secondary'
                        }`}
                      >
                        <span dir="rtl" lang="ar" className="font-serif text-base">
                          {a.word}
                        </span>
                        <span className="opacity-75">({a.tr})</span>
                      </button>
                    ))}
                  </div>
                </div>

                {arPattern === 'iki-sifat' && (
                  <div className="space-y-2">
                    <span className="text-xs font-semibold text-slate-500 block">
                      2. Sıfat Seç (وَ bağlacı sonrası)
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {arAdjs.filter((a) => a.id !== arAdj1Id).map((a) => (
                        <button
                          key={a.id}
                          type="button"
                          onClick={() => {
                            setArAdj2Id(a.id);
                            if (audioStarted) {
                              const next = buildArabicLesson1Sentence({
                                pattern: arPattern,
                                noun: arNouns.find((n) => n.id === arNounId) || arNouns[0],
                                adj1: arAdjs.find((x) => x.id === arAdj1Id) || arAdjs[0],
                                adj2: a,
                              });
                              onSpeakText(next.target, 'target', findMatchingSentenceKey(next.target, 'target'));
                            }
                          }}
                          className={`min-h-[42px] px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                            arAdj2Id === a.id ? 'kindle-btn-primary' : 'kindle-btn-secondary'
                          }`}
                        >
                          <span dir="rtl" lang="ar" className="font-serif text-base">
                            {a.word}
                          </span>
                          <span className="opacity-75">({a.tr})</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <>
                {enPattern !== 'you-are' && (
                  <div className="space-y-2">
                    <span className="text-xs font-semibold text-slate-500 block">
                      {activeWeekMeta.label} İsim Seç {enPattern === 'two-noun' ? '(1. İsim)' : ''}
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {enNouns.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            setEnNoun1Id(n.id);
                            if (audioStarted) {
                              const next = buildEnglishLesson1Sentence({
                                pattern: enPattern,
                                noun1: n,
                                noun2: enNouns.find((x) => x.id === enNoun2Id) || enNouns[1] || enNouns[0],
                                adj1: enAdjs.find((a) => a.id === enAdj1Id) || enAdjs[0],
                                adj2: enAdjs.find((a) => a.id === enAdj2Id) || enAdjs[1] || enAdjs[0],
                                availableNouns: enNouns,
                                availableAdjs: enAdjs,
                              });
                              onSpeakText(next.target, 'target', findMatchingSentenceKey(next.target, 'target'));
                            }
                          }}
                          className={`min-h-[42px] px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                            enNoun1Id === n.id ? 'kindle-btn-primary' : 'kindle-btn-secondary'
                          }`}
                        >
                          <span className="font-serif">{n.word}</span>
                          <span className="opacity-75">({n.tr})</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {enPattern === 'two-noun' && (
                  <div className="space-y-2">
                    <span className="text-xs font-semibold text-slate-500 block">
                      2. İsim Seç (&quot;and&quot; sonrası)
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {enNouns
                        .filter((n) => n.id !== enNoun1Id)
                        .map((n) => (
                          <button
                            key={n.id}
                            type="button"
                            onClick={() => {
                              setEnNoun2Id(n.id);
                              if (audioStarted) {
                                const next = buildEnglishLesson1Sentence({
                                  pattern: enPattern,
                                  noun1: enNouns.find((x) => x.id === enNoun1Id) || enNouns[0],
                                  noun2: n,
                                  adj1: enAdjs.find((a) => a.id === enAdj1Id) || enAdjs[0],
                                  adj2: enAdjs.find((a) => a.id === enAdj2Id) || enAdjs[1] || enAdjs[0],
                                  availableNouns: enNouns,
                                  availableAdjs: enAdjs,
                                });
                                onSpeakText(next.target, 'target', findMatchingSentenceKey(next.target, 'target'));
                              }
                            }}
                            className={`min-h-[42px] px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                              enNoun2Id === n.id ? 'kindle-btn-primary' : 'kindle-btn-secondary'
                            }`}
                          >
                            <span className="font-serif">{n.word}</span>
                            <span className="opacity-75">({n.tr})</span>
                          </button>
                        ))}
                    </div>
                  </div>
                )}

                {!hideAdjSelector && (
                  <div className="space-y-2">
                    <span className="text-xs font-semibold text-slate-500 block">
                      {activeWeekMeta.label} Sıfat Seç{' '}
                      {enPattern === 'two-adj' || enPattern === 'you-are' ? '(1. Sıfat)' : ''}
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {enAdjs.map((a) => (
                        <button
                          key={a.id}
                          type="button"
                          onClick={() => {
                            setEnAdj1Id(a.id);
                            if (audioStarted) {
                              const next = buildEnglishLesson1Sentence({
                                pattern: enPattern,
                                noun1: enNouns.find((x) => x.id === enNoun1Id) || enNouns[0],
                                noun2: enNouns.find((x) => x.id === enNoun2Id) || enNouns[1] || enNouns[0],
                                adj1: a,
                                adj2: enAdjs.find((x) => x.id === enAdj2Id) || enAdjs[1] || enAdjs[0],
                                availableNouns: enNouns,
                                availableAdjs: enAdjs,
                              });
                              onSpeakText(next.target, 'target', findMatchingSentenceKey(next.target, 'target'));
                            }
                          }}
                          className={`min-h-[42px] px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                            enAdj1Id === a.id ? 'kindle-btn-primary' : 'kindle-btn-secondary'
                          }`}
                        >
                          <span className="font-serif">{a.word}</span>
                          <span className="opacity-75">({a.tr})</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {(enPattern === 'two-adj' || enPattern === 'you-are') && (
                  <div className="space-y-2">
                    <span className="text-xs font-semibold text-slate-500 block">
                      2. Sıfat Seç (&quot;and&quot; sonrası)
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {enAdjs
                        .filter((a) => a.id !== enAdj1Id)
                        .map((a) => (
                          <button
                            key={a.id}
                            type="button"
                            onClick={() => {
                              setEnAdj2Id(a.id);
                              if (audioStarted) {
                                const next = buildEnglishLesson1Sentence({
                                  pattern: enPattern,
                                  noun1: enNouns.find((x) => x.id === enNoun1Id) || enNouns[0],
                                  noun2: enNouns.find((x) => x.id === enNoun2Id) || enNouns[1] || enNouns[0],
                                  adj1: enAdjs.find((x) => x.id === enAdj1Id) || enAdjs[0],
                                  adj2: a,
                                  availableNouns: enNouns,
                                  availableAdjs: enAdjs,
                                });
                                onSpeakText(next.target, 'target', findMatchingSentenceKey(next.target, 'target'));
                              }
                            }}
                            className={`min-h-[42px] px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                              enAdj2Id === a.id ? 'kindle-btn-primary' : 'kindle-btn-secondary'
                            }`}
                          >
                            <span className="font-serif">{a.word}</span>
                            <span className="opacity-75">({a.tr})</span>
                          </button>
                        ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
        </div>
      </div>

      {/* PINNED BOTTOM ACTION DOCK: Geri, İpucu, Temizle, Kontrol Et, İleri */}
      {subMode === 'alistirma' && currentEx && (
        <div className="shrink-0 kindle-bar border-t px-2.5 sm:px-6 py-2">
          <div className="w-full max-w-4xl mx-auto flex items-center justify-between gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => goExercise(safeExIndex - 1)}
              aria-label="Önceki cümle"
              title="Önceki cümle"
              className="kindle-btn-secondary min-h-[44px] w-10 sm:w-11 rounded-xl inline-flex items-center justify-center shrink-0 cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={handleHint}
              disabled={checkState === 'correct'}
              className="kindle-btn-secondary min-h-[44px] px-2.5 sm:px-3.5 rounded-xl text-xs sm:text-sm font-semibold disabled:opacity-45 shrink-0 whitespace-nowrap cursor-pointer"
            >
              İpucu
            </button>
            <button
              type="button"
              onClick={() => {
                setPickedIndices([]);
                setCheckState('idle');
                setShuffleNonce((n) => n + 1);
              }}
              className="kindle-btn-secondary min-h-[44px] px-2.5 sm:px-3.5 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1 shrink-0 whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" />
              <span>Temizle</span>
            </button>
            {checkState === 'correct' ? (
              <button
                type="button"
                onClick={() => goExercise(safeExIndex + 1)}
                className="kindle-btn-primary flex-1 sm:flex-none min-h-[44px] px-3 sm:px-5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer"
              >
                <span>Sonraki</span>
                <ChevronRight className="w-4 h-4 shrink-0" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleCheck}
                disabled={pickedIndices.length !== currentEx.tokens.length}
                className="kindle-btn-primary flex-1 sm:flex-none min-h-[44px] px-3 sm:px-5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1 disabled:opacity-45 whitespace-nowrap cursor-pointer"
              >
                <Check className="w-4 h-4 shrink-0" />
                <span>Kontrol Et</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => goExercise(safeExIndex + 1)}
              aria-label="Sonraki cümle"
              title="Sonraki cümle"
              className="kindle-btn-secondary min-h-[44px] w-10 sm:w-11 rounded-xl inline-flex items-center justify-center shrink-0 cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
