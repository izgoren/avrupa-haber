import { DR_MAC_50_WEEK_LESSONS } from './drMac50WeekLessons';

export type WeeklyQuizQuestionKind =
  | 'choice'
  | 'transform'
  | 'error'
  | 'blank'
  | 'compare';

export interface WeeklyQuizQuestion {
  id: string;
  week: number;
  kur: 1 | 2;
  topic: string;
  kind: WeeklyQuizQuestionKind;
  prompt: string;
  quote?: string;
  compareA?: string;
  compareB?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

interface RawQuestion {
  kind: WeeklyQuizQuestionKind;
  prompt: string;
  quote?: string;
  compareA?: string;
  compareB?: string;
  correct: string;
  distractors: string[];
  fixedTailOptions?: string[];
  explanation: string;
}

// Seeded PRNG (mulberry32) so every "Yeni Sorular Türet" produces fresh deterministic sets
function createRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(arr: readonly T[], rng: () => number): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function pick<T>(arr: readonly T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)];
}

function pickMany<T>(arr: readonly T[], count: number, rng: () => number): T[] {
  return shuffle(arr, rng).slice(0, count);
}

// ---------- SHARED VERIFIED VOCABULARY POOLS ----------

interface JobNoun {
  en: string;
  tr: string;
  art: 'a' | 'an';
  plural: string;
}

const JOBS: JobNoun[] = [
  { en: 'teacher', tr: 'öğretmen', art: 'a', plural: 'teachers' },
  { en: 'doctor', tr: 'doktor', art: 'a', plural: 'doctors' },
  { en: 'engineer', tr: 'mühendis', art: 'an', plural: 'engineers' },
  { en: 'student', tr: 'öğrenci', art: 'a', plural: 'students' },
  { en: 'housewife', tr: 'ev hanımı', art: 'a', plural: 'housewives' },
  { en: 'architect', tr: 'mimar', art: 'an', plural: 'architects' },
  { en: 'artist', tr: 'sanatçı', art: 'an', plural: 'artists' },
  { en: 'driver', tr: 'şoför', art: 'a', plural: 'drivers' },
  { en: 'nurse', tr: 'hemşire', art: 'a', plural: 'nurses' },
  { en: 'actor', tr: 'oyuncu', art: 'an', plural: 'actors' },
  { en: 'pilot', tr: 'pilot', art: 'a', plural: 'pilots' },
  { en: 'lawyer', tr: 'avukat', art: 'a', plural: 'lawyers' },
];

interface ThingNoun {
  en: string;
  tr: string;
  art: 'a' | 'an';
  plural: string;
  adj: string;
  adjTr: string;
}

const THINGS: ThingNoun[] = [
  { en: 'book', tr: 'kitap', art: 'a', plural: 'books', adj: 'new', adjTr: 'yeni' },
  { en: 'house', tr: 'ev', art: 'a', plural: 'houses', adj: 'big', adjTr: 'büyük' },
  { en: 'garden', tr: 'bahçe', art: 'a', plural: 'gardens', adj: 'wide', adjTr: 'geniş' },
  { en: 'apple', tr: 'elma', art: 'an', plural: 'apples', adj: 'fresh', adjTr: 'taze' },
  { en: 'orange', tr: 'portakal', art: 'an', plural: 'oranges', adj: 'sweet', adjTr: 'tatlı' },
  { en: 'umbrella', tr: 'şemsiye', art: 'an', plural: 'umbrellas', adj: 'blue', adjTr: 'mavi' },
  { en: 'box', tr: 'kutu', art: 'a', plural: 'boxes', adj: 'heavy', adjTr: 'ağır' },
  { en: 'watch', tr: 'saat', art: 'a', plural: 'watches', adj: 'expensive', adjTr: 'pahalı' },
  { en: 'bus', tr: 'otobüs', art: 'a', plural: 'buses', adj: 'crowded', adjTr: 'kalabalık' },
  { en: 'city', tr: 'şehir', art: 'a', plural: 'cities', adj: 'quiet', adjTr: 'sakin' },
  { en: 'window', tr: 'pencere', art: 'a', plural: 'windows', adj: 'open', adjTr: 'açık' },
  { en: 'door', tr: 'kapı', art: 'a', plural: 'doors', adj: 'closed', adjTr: 'kapalı' },
  { en: 'car', tr: 'araba', art: 'a', plural: 'cars', adj: 'fast', adjTr: 'hızlı' },
  { en: 'story', tr: 'hikâye', art: 'a', plural: 'stories', adj: 'short', adjTr: 'kısa' },
];

interface VerbEntry {
  v1: string;
  v1s: string;
  v2: string;
  v3: string;
  ving: string;
  obj: string;
  trInf: string;
  irregular?: boolean;
}

const VERBS: VerbEntry[] = [
  { v1: 'write', v1s: 'writes', v2: 'wrote', v3: 'written', ving: 'writing', obj: 'a letter', trInf: 'mektup yazmak', irregular: true },
  { v1: 'read', v1s: 'reads', v2: 'read', v3: 'read', ving: 'reading', obj: 'a book', trInf: 'kitap okumak', irregular: true },
  { v1: 'drink', v1s: 'drinks', v2: 'drank', v3: 'drunk', ving: 'drinking', obj: 'tea', trInf: 'çay içmek', irregular: true },
  { v1: 'buy', v1s: 'buys', v2: 'bought', v3: 'bought', ving: 'buying', obj: 'a jacket', trInf: 'ceket almak', irregular: true },
  { v1: 'see', v1s: 'sees', v2: 'saw', v3: 'seen', ving: 'seeing', obj: 'this film', trInf: 'bu filmi görmek', irregular: true },
  { v1: 'go', v1s: 'goes', v2: 'went', v3: 'gone', ving: 'going', obj: 'to Ankara', trInf: 'Ankara’ya gitmek', irregular: true },
  { v1: 'eat', v1s: 'eats', v2: 'ate', v3: 'eaten', ving: 'eating', obj: 'dinner', trInf: 'akşam yemeği yemek', irregular: true },
  { v1: 'take', v1s: 'takes', v2: 'took', v3: 'taken', ving: 'taking', obj: 'notes', trInf: 'not almak', irregular: true },
  { v1: 'break', v1s: 'breaks', v2: 'broke', v3: 'broken', ving: 'breaking', obj: 'the glass', trInf: 'bardağı kırmak', irregular: true },
  { v1: 'speak', v1s: 'speaks', v2: 'spoke', v3: 'spoken', ving: 'speaking', obj: 'English', trInf: 'İngilizce konuşmak', irregular: true },
  { v1: 'watch', v1s: 'watches', v2: 'watched', v3: 'watched', ving: 'watching', obj: 'a documentary', trInf: 'belgesel izlemek' },
  { v1: 'finish', v1s: 'finishes', v2: 'finished', v3: 'finished', ving: 'finishing', obj: 'the homework', trInf: 'ödevi bitirmek' },
  { v1: 'visit', v1s: 'visits', v2: 'visited', v3: 'visited', ving: 'visiting', obj: 'Bursa', trInf: 'Bursa’yı ziyaret etmek' },
  { v1: 'clean', v1s: 'cleans', v2: 'cleaned', v3: 'cleaned', ving: 'cleaning', obj: 'the room', trInf: 'odayı temizlemek' },
  { v1: 'open', v1s: 'opens', v2: 'opened', v3: 'opened', ving: 'opening', obj: 'the window', trInf: 'pencereyi açmak' },
  { v1: 'play', v1s: 'plays', v2: 'played', v3: 'played', ving: 'playing', obj: 'chess', trInf: 'satranç oynamak' },
];

const COLLOCATION_BLANKS: { quote: string; correct: string; distractors: string[]; explanation: string }[] = [
  {
    quote: '"The garden is ___."',
    correct: 'long',
    distractors: ['tall', 'short'],
    explanation: 'Bahçe, yol veya masa gibi yatay uzunluklar için "tall" değil "long" kullanılır.',
  },
  {
    quote: '"The building is very ___."',
    correct: 'tall',
    distractors: ['long', 'wide'],
    explanation: 'Bina, ağaç veya insan gibi dikey yüksekliklerde "tall" sıfatı tercih edilir.',
  },
  {
    quote: '"The coffee is ___."',
    correct: 'hot',
    distractors: ['tall', 'fast', 'intelligent'],
    explanation: 'İçeceklerin sıcaklığı için "hot" sıfatı uygundur.',
  },
  {
    quote: '"The river is very ___."',
    correct: 'long',
    distractors: ['tall', 'ill', 'hungry'],
    explanation: 'Nehir ve yolların uzunluğu için "long" kullanılır.',
  },
  {
    quote: '"The student is very ___."',
    correct: 'intelligent',
    distractors: ['long', 'wooden', 'crowded'],
    explanation: 'İnsanları nitelemek için "intelligent" (zeki) anlamlı ve doğrudur.',
  },
];

// ---------- WEEK-BY-WEEK GENERATORS (1..50) ----------

function generateWeek1(rng: () => number): RawQuestion[] {
  const qs: RawQuestion[] = [];
  const t1 = pick(THINGS, rng);
  const t2 = pick(THINGS.filter((x) => x.en !== t1.en), rng);
  const j1 = pick(JOBS, rng);
  const col = pick(COLLOCATION_BLANKS, rng);

  qs.push({
    kind: 'blank',
    prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
    quote: `"The ${t1.en} ___ ${t1.adj}."`,
    correct: 'is',
    distractors: ['are', 'am', 'be'],
    explanation: `Tekil özne ("The ${t1.en}") ile isim cümlesinde "is" yardımcı fiili kullanılır.`,
  });

  qs.push({
    kind: 'blank',
    prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
    quote: `"The ${t2.plural} ___ ${t2.adj}."`,
    correct: 'are',
    distractors: ['is', 'am', 'do'],
    explanation: `Çoğul özne ("The ${t2.plural}") ile isim cümlesinde "are" kullanılır.`,
  });

  qs.push({
    kind: 'choice',
    prompt: 'Doğru isim cümlesini seçiniz.',
    correct: `The ${t1.en} is ${t1.adj}.`,
    distractors: [
      `The ${t1.en} are ${t1.adj}.`,
      `The ${t1.en} ${t1.adj} is.`,
      `${t1.adj} is the ${t1.en}.`,
    ],
    explanation: 'İngilizce isim cümlesi "The + Tekil İsim + is + Sıfat" düzeninde kurulur.',
  });

  qs.push({
    kind: 'error',
    prompt: 'Hangi cümle yanlıştır?',
    correct: `The ${t2.plural} is ${t2.adj}.`,
    distractors: [
      `The ${t1.en} is ${t1.adj}.`,
      'I am ready.',
      'We are students.',
    ],
    explanation: `Çoğul özne ("The ${t2.plural}") ile "is" değil "are" kullanılmalıdır.`,
  });

  qs.push({
    kind: 'blank',
    prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
    quote: col.quote,
    correct: col.correct,
    distractors: col.distractors,
    explanation: col.explanation,
  });

  qs.push({
    kind: 'compare',
    prompt: 'Aşağıdaki (a) ve (b) cümlelerinin farkını en iyi açıklayan seçenek hangisidir?',
    compareA: `a) "I am ${j1.art} ${j1.en}."`,
    compareB: `b) "I am the ${j1.en}."`,
    correct: `(a) cümlesi meslekten genel olarak bahsederken, (b) cümlesi belirli bir ${j1.tr}den bahseder.`,
    distractors: [
      '(a) ve (b) cümleleri tamamen aynı anlama gelir.',
      '(b) cümlesi yanlıştır çünkü "the" mesleklerle kullanılmaz.',
      '(a) cümlesi çoğul anlam taşır.',
    ],
    explanation: '"a/an" genel ve belirsiz, "the" ise konuşulan bağlamda belirli bir kişiyi/varlığı işaret eder.',
  });

  qs.push({
    kind: 'choice',
    prompt: `"${t1.tr[0].toUpperCase() + t1.tr.slice(1)} ${t1.adjTr}dir." cümlesinin doğru İngilizce karşılığı hangisidir?`,
    correct: `The ${t1.en} is ${t1.adj}.`,
    distractors: [
      `The ${t1.en} ${t1.adj}.`,
      `Is the ${t1.en} ${t1.adj}.`,
      `The ${t1.en} am ${t1.adj}.`,
    ],
    explanation: 'İsim cümlesinde özne ile sıfat arasında mutlaka "am / is / are" bulunmalıdır.',
  });

  qs.push({
    kind: 'blank',
    prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
    quote: '"You and I ___ ready for the lesson."',
    correct: 'are',
    distractors: ['is', 'am', 'be'],
    explanation: '"You and I" çoğul bir öznedir (We); bu yüzden "are" alır.',
  });

  qs.push({
    kind: 'error',
    prompt: 'Hangi cümle yanlıştır?',
    correct: 'She are a good doctor.',
    distractors: [
      'He is a careful teacher.',
      'The coffee is hot.',
      'They are at home.',
    ],
    explanation: '"She" tekil öznesi ile "are" değil "is" kullanılır.',
  });

  qs.push({
    kind: 'choice',
    prompt: 'Belirli bir nesneden bahsederken ismin başına hangi ek getirilir?',
    correct: 'the',
    distractors: ['a', 'an', 'do'],
    explanation: 'Kural 101: "the" belirti eki, bilinen ve belirli bir varlığı gösterir; özel isimler (Peter) ve zamirler (I, you) "the" almaz.',
  });

  qs.push({
    kind: 'error',
    prompt: '1. Hafta "I" zamiri ve "the" kurallarına göre hangi cümle yanlıştır?',
    correct: 'The Peter is old.',
    distractors: [
      'Peter is old.',
      'Peter and Thomas are old.',
      'The garden and the house are dirty.',
    ],
    explanation: 'Kural 101: Özel isimler ("Peter") zaten belirli olduğundan başına "the" eklenmez.',
  });

  qs.push({
    kind: 'choice',
    prompt: '"Öğretmen yaşlıdır." ve "Çocuk yaşlıdır." cümlelerinin doğru İngilizcesi hangisidir?',
    correct: 'The teacher is old. / The child is old.',
    distractors: [
      'Teacher is old. / Child is old.',
      'The teacher are old. / The child are old.',
      'The teacher is the old. / The child is the old.',
    ],
    explanation: 'Kurallar 101–103: Özneler belirli ("the" alır), ardından "is" gelir, sıfat yüklemler belirsiz olur.',
  });

  const w1Logic = pick([
    {
      correct: 'The garden is clean.',
      distractors: ['The old child is young.', 'İkisi de mantıklıdır.', 'İkisi de mantıksızdır.'],
      explanation: '"The old child is young." (Yaşlı çocuk gençtir) anlamca çelişkilidir; "The garden is clean." mantıklıdır.',
    },
    {
      correct: 'İkisi de mantıksızdır.',
      distractors: ['The rich sister is poor.', 'The cold coffee is hot.', 'İkisi de mantıklıdır.'],
      explanation: 'Zengin birinin fakir, soğuk kahvenin sıcak olması anlamca çelişkilidir; ikisi de mantıksızdır.',
    },
    {
      correct: 'İkisi de mantıklıdır.',
      distractors: ['The child is young.', 'The house is big.', 'İkisi de mantıksızdır.'],
      explanation: '"Çocuk gençtir." ve "Ev büyüktür." cümlelerinin ikisi de anlamca tutarlı ve mantıklıdır.',
    },
  ], rng);
  qs.push({
    kind: 'choice',
    prompt: 'Aşağıdaki cümlelerden hangisi anlam olarak mantıklıdır?',
    correct: w1Logic.correct,
    distractors: w1Logic.distractors,
    fixedTailOptions: ['İkisi de mantıklıdır.', 'İkisi de mantıksızdır.'],
    explanation: w1Logic.explanation,
  });

  const w1Fix = pick([
    {
      quote: '"The teacher old is."',
      correct: '"is" ve "old" kelimeleri yer değiştirmelidir.',
      distractors: [
        '"is" kelimesi "are" olarak değiştirilmelidir.',
        '"The" kelimesi cümleden kaldırılmalıdır.',
        '"old" kelimesinin önüne "a" eklenmelidir.',
      ],
      explanation: 'İngilizce isim cümlesinde yardımcı fiil ("is") özneden hemen sonra, sıfattan önce gelir: "The teacher is old."',
    },
    {
      quote: '"The books is new."',
      correct: '"is" kelimesi "are" olarak değiştirilmelidir.',
      distractors: [
        '"The" kelimesi kaldırılmalıdır.',
        '"new" kelimesi "news" yapılmalıdır.',
        '"is" ve "new" kelimeleri yer değiştirmelidir.',
      ],
      explanation: '"The books" çoğul özne olduğu için "is" yerine "are" kullanılmalıdır: "The books are new."',
    },
  ], rng);
  qs.push({
    kind: 'error',
    prompt: 'Bu cümledeki hatayı düzeltmek için ne yapılmalıdır?',
    quote: w1Fix.quote,
    correct: w1Fix.correct,
    distractors: w1Fix.distractors,
    explanation: w1Fix.explanation,
  });

  return qs;
}

function generateWeek2(rng: () => number): RawQuestion[] {
  const qs: RawQuestion[] = [];
  const w2JobsA = [
    { en: 'teacher', tr: 'öğretmen', art: 'a' as const, plural: 'teachers' },
    { en: 'doctor', tr: 'doktor', art: 'a' as const, plural: 'doctors' },
    { en: 'housewife', tr: 'ev hanımı', art: 'a' as const, plural: 'housewives' },
    { en: 'nurse', tr: 'hemşire', art: 'a' as const, plural: 'nurses' },
  ];
  const w2Vowels = [
    { en: 'engineer', tr: 'mühendis' },
    { en: 'apple', tr: 'elma' },
    { en: 'orange', tr: 'portakal' },
    { en: 'egg', tr: 'yumurta' },
  ];
  const w2Consonants = [
    { en: 'class', tr: 'sınıf' },
    { en: 'teacher', tr: 'öğretmen' },
    { en: 'doctor', tr: 'doktor' },
    { en: 'hospital', tr: 'hastane' },
    { en: 'nurse', tr: 'hemşire' },
    { en: 'housewife', tr: 'ev hanımı' },
  ];

  const jA = pick(w2JobsA, rng);
  const jA2 = pick(w2JobsA.filter((j) => j.en !== jA.en), rng);
  const vWord = pick(w2Vowels, rng);
  const cWord = pick(w2Consonants, rng);
  const subj = pick([
    { s: 'He', be: 'Is', wrongBe: 'Are' },
    { s: 'She', be: 'Is', wrongBe: 'Are' },
  ], rng);

  // 1. 206: Doğru soru formu (Are you a ...?)
  qs.push({
    kind: 'choice',
    prompt: 'Doğru soru formunu seçiniz.',
    correct: `Are you ${jA.art} ${jA.en}?`,
    distractors: [
      `You are ${jA.art} ${jA.en}?`,
      `Is you ${jA.art} ${jA.en}?`,
      `Do you ${jA.art} ${jA.en}?`,
    ],
    explanation: '206: İsim cümlesinde soru yaparken "am / is / are" öznenin başına alınır: "Are you ...?"',
  });

  // 2. 206: Soru cümlesine dönüştürme (He/She is a ...)
  qs.push({
    kind: 'transform',
    prompt: 'Aşağıdaki cümleyi soru cümlesi haline getiriniz.',
    quote: `"${subj.s} is ${jA2.art} ${jA2.en}."`,
    correct: `${subj.be} ${subj.s.toLowerCase()} ${jA2.art} ${jA2.en}?`,
    distractors: [
      `${subj.wrongBe} ${subj.s.toLowerCase()} ${jA2.art} ${jA2.en}?`,
      `${subj.s} ${jA2.en} is?`,
      `${jA2.en[0].toUpperCase() + jA2.en.slice(1)} ${subj.s.toLowerCase()} is?`,
    ],
    explanation: '206: Soru yapmak için yardımcı fiil "is" öznenin başına alınır.',
  });

  // 3. 203: Ses uyumu hatası (a vs an)
  qs.push({
    kind: 'error',
    prompt: 'Hangi cümle yanlıştır?',
    correct: 'Is he a engineer?',
    distractors: [
      `Is she ${jA.art} ${jA.en}?`,
      'Are we intelligent?',
      'Is the doctor ill?',
    ],
    explanation: '203 Ses Uyumu: "engineer" sesli harf ile başladığı için önünde "a" değil "an" kullanılmalıdır ("Is he an engineer?").',
  });

  // 4. tall vs long farkı (2. Hafta ders notu)
  const tallLongItem = pick([
    {
      quote: '"The man is ___." (Adam uzundur — dikey uzunluk)',
      correct: 'tall',
      distractors: ['long', 'cold', 'bad'],
      explanation: 'Dikey uzunluklar için "tall" kelimesi kullanılır: "The man is tall."',
    },
    {
      quote: '"The car is ___." (Araba uzundur — dikey harici uzunluk)',
      correct: 'long',
      distractors: ['tall', 'ill', 'lazy'],
      explanation: 'Dikey harici uzunluklar için "long" kelimesi kullanılır: "The car is long."',
    },
    {
      quote: '"The music is ___." (Müzik uzundur — genel uzunluk)',
      correct: 'long',
      distractors: ['tall', 'handsome', 'ill'],
      explanation: 'Dikey harici ve süre/genel uzunluklar için "long" kullanılır: "The music is long."',
    },
    {
      quote: '"The garden is ___."',
      correct: 'long',
      distractors: ['tall', 'ill', 'handsome'],
      explanation: 'Bahçe gibi yatay/genel uzunluklar için "tall" değil "long" kullanılır.',
    },
  ], rng);
  qs.push({
    kind: 'blank',
    prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
    quote: tallLongItem.quote,
    correct: tallLongItem.correct,
    distractors: tallLongItem.distractors,
    explanation: tallLongItem.explanation,
  });

  // 5. 202: "the" ile özneye dönüşüm karşılaştırması
  const shiftPair = pick([
    {
      a: 'a) "I am a teacher."',
      b: 'b) "I am the teacher."',
      correct: '(a) "Ben öğretmenim" ("teacher" yüklem), (b) "Öğretmen benim" ("the" ile özneye dönüşmüştür).',
      d1: '(a) ve (b) cümleleri tamamen aynı anlama gelir.',
      d2: '(b) cümlesi yanlıştır çünkü "the" mesleklerle kullanılmaz.',
      d3: '(a) cümlesi yanlıştır çünkü "a" yerine "an" kullanılmalıdır.',
    },
    {
      a: 'a) "You are a child."',
      b: 'b) "You are the child."',
      correct: '(a) "Sen çocuksun" ("child" yüklem), (b) "Çocuk sensin" ("the" ile özneye dönüşmüştür).',
      d1: '(a) ve (b) cümleleri aynı anlama gelir.',
      d2: '(b) cümlesi yanlıştır çünkü "child" önünde "the" alamaz.',
      d3: '(a) cümlesi çoğul anlam taşır.',
    },
    {
      a: 'a) "He is a teacher."',
      b: 'b) "He is the teacher."',
      correct: '(a) "O öğretmendir" ("teacher" yüklem), (b) "Öğretmen odur" ("the" ile özneye dönüşmüştür).',
      d1: '(a) ve (b) cümlelerinin anlamı aynıdır.',
      d2: '(b) cümlesi soru cümlesidir.',
      d3: '(a) cümlesi bozuktur çünkü "a" kullanılmaz.',
    },
  ], rng);
  qs.push({
    kind: 'compare',
    prompt: 'Aşağıdaki (a) ve (b) cümlelerinin farkını en iyi açıklayan seçenek hangisidir?',
    compareA: shiftPair.a,
    compareB: shiftPair.b,
    correct: shiftPair.correct,
    distractors: [shiftPair.d1, shiftPair.d2, shiftPair.d3],
    explanation: '202: İsim cümlesinde yükleme "the" belirlilik eki getirilirse özneye dönüşür.',
  });

  // 6. 201: Sıfat yüklem vs İsim yüklem ("a" kullanımı)
  const rule201 = pick([
    {
      prompt: '"Ben gencim" ve "Ben çocuğum" cümlelerinin doğru İngilizce karşılığı hangisidir?',
      correct: 'I am young. / I am a child.',
      distractors: [
        'I am a young. / I am child.',
        'I am a young. / I am a child.',
        'I am young. / I am child.',
      ],
      explanation: '201: "young" sıfat olduğu için "a" eklenmez; "child" isim olduğu için "a" alır.',
    },
    {
      prompt: '"I am old." cümlesinde neden "a" eki kullanılmazken "I am a teacher." cümlesinde kullanılır?',
      correct: '"old" sıfat olduğu için "a" almaz; "teacher" isim olduğu için "a" alır.',
      distractors: [
        '"old" sesli harfle başladığı için hiçbir ek alamaz.',
        '"teacher" kelimesi özel isim olduğu için "a" alır.',
        'İkisinde de "a" kullanmak isteğe bağlıdır.',
      ],
      explanation: '201: Yüklemler sıfat yerine isim olduğunda "a" (veya sesli önünde "an") belirtisizlik ekini alırlar.',
    },
  ], rng);
  qs.push({
    kind: 'choice',
    prompt: rule201.prompt,
    correct: rule201.correct,
    distractors: rule201.distractors,
    explanation: rule201.explanation,
  });

  // 7. 203: Ses uyumu — "an" vs "a" (2. Hafta kelimeleriyle)
  qs.push({
    kind: 'choice',
    prompt: 'Ses uyumuna göre "a / an" kullanımı hangi seçenekte doğrudur?',
    correct: `an ${vWord.en} / a ${cWord.en}`,
    distractors: [
      `a ${vWord.en} / an ${cWord.en}`,
      `an ${vWord.en} / an ${cWord.en}`,
      `a ${vWord.en} / a ${cWord.en}`,
    ],
    explanation: `203 Ses Uyumu: Sesli harfle başlayan "${vWord.en}" önünde "an", sessiz harfle başlayan "${cWord.en}" önünde "a" kullanılır.`,
  });

  // 8. 203: "the" okunuş farkı (ze vs zî)
  qs.push({
    kind: 'choice',
    prompt: 'Ses uyumuna göre "The apple" ve "The class" ifadelerinin okunuşu için hangisi doğrudur?',
    correct: '"The apple" (zî) okunur, "The class" (ze) okunur; yazımı aynıdır.',
    distractors: [
      '"The apple" yazılırken "Then apple" biçiminde değişir.',
      'İkisi de her zaman "ze" diye okunur.',
      '"The" sesli harften önce cümleden düşer.',
    ],
    explanation: '203 Ses Uyumu: Sesli harfle başlayan kelimeden önce "the" (ze) yerine "the" (zî) okunur; yazımı aynı, okunuşu farklıdır.',
  });

  // 9. 204: Belirlilik–Belirsizlik Zorunluluğu
  qs.push({
    kind: 'error',
    prompt: 'Belirlilik–belirsizlik kuralına göre hangi cümle bozuktur?',
    correct: pick(['The A child came.', 'Child came.'], rng),
    distractors: [
      'The child came.',
      'A child came.',
      'A rich child came.',
    ],
    explanation: '204: İngilizcede tekil bir isim ya belirli ("the") ya da belirsiz ("a/an") olmak zorundadır; ikisini birden alamaz ve eksiz kalamaz.',
  });

  // 10. 205: Özel İsimler ve Zamirler ("The Tom" olamaz)
  qs.push({
    kind: 'error',
    prompt: 'Özel isim ve zamir kuralına göre hangi ifade yanlıştır?',
    correct: pick(['The Tom is tall.', 'A Tom is a doctor.', 'The he is a teacher.'], rng),
    distractors: [
      'Tom is tall.',
      'The angry brother is tired.',
      'He is an engineer.',
    ],
    explanation: '205: Özel isimler (Tom) ve zamirler (I, you, he, she...) zaten kendiliğinden belirlidir; "a" ya da "the" ekini almazlar.',
  });

  // 11. 206: Ders çalışma kağıdı soru dönüşümleri (Am I / Is it / Are you / Are we / Is the flower / Is the house)
  const w2Transform = pick([
    {
      quote: '"I am a teacher." (Ben öğretmenim.)',
      correct: 'Am I a teacher?',
      distractors: ['I am a teacher?', 'Is I a teacher?', 'Are I a teacher?'],
      explanation: '206: "I am a teacher." cümlesini soru yapmak için "Am" öznenin başına alınır: "Am I a teacher?"',
    },
    {
      quote: '"It is far." (O uzaktır.)',
      correct: 'Is it far?',
      distractors: ['Are it far?', 'It is far?', 'Do it far?'],
      explanation: '206: "It is far." → "Is" başa alınır: "Is it far?" (O uzak mı?)',
    },
    {
      quote: '"You are ill." (Sen hastasın.)',
      correct: 'Are you ill?',
      distractors: ['Is you ill?', 'Do you ill?', 'You are ill?'],
      explanation: '206: "You are ill." → "Are" başa alınır: "Are you ill?" (Sen hasta mısın?)',
    },
    {
      quote: '"We are young." (Biz genciz.)',
      correct: 'Are we young?',
      distractors: ['Is we young?', 'Am we young?', 'Do we young?'],
      explanation: '206: "We are young." → "Are" başa alınır: "Are we young?" (Biz genç miyiz?)',
    },
    {
      quote: '"The flower is clean." (Çiçek temizdir.)',
      correct: 'Is the flower clean?',
      distractors: ['Are the flower clean?', 'Does the flower clean?', 'The flower is clean?'],
      explanation: '206 Alıştırma: "Çiçek temiz midir?" = "Is the flower clean?"',
    },
    {
      quote: '"The house is far." (Ev uzaktır.)',
      correct: 'Is the house far?',
      distractors: ['Are the house far?', 'Does the house far?', 'House is far?'],
      explanation: '206 Alıştırma: "Ev uzak mıdır?" = "Is the house far?"',
    },
  ], rng);
  qs.push({
    kind: 'transform',
    prompt: 'Aşağıdaki cümleyi soru cümlesi haline getiriniz.',
    quote: w2Transform.quote,
    correct: w2Transform.correct,
    distractors: w2Transform.distractors,
    explanation: w2Transform.explanation,
  });

  // 12. 206: İsim cümlesinde "Do" tuzağı
  qs.push({
    kind: 'error',
    prompt: 'Hangi cümle yanlıştır?',
    correct: 'Do you ill?',
    distractors: [
      'Are you ill?',
      'Is he an engineer?',
      'Is the class cold?',
    ],
    explanation: '206: "ill" bir sıfattır; isim cümlesi soruları "Do" ile değil "am / is / are" ile kurulur.',
  });

  // 13. 2. Hafta kelime testi (Meslek / Mekan / Yiyecek)
  const w2Vocab1 = pick([
    {
      quote: '"O mühendis midir?" kalıbının doğru İngilizcesi hangisidir?',
      correct: 'Is he an engineer?',
      distractors: ['Is he a engineer?', 'Are he an engineer?', 'He is an engineer?'],
      explanation: '2. Hafta kelime kalıbı: "Is he an engineer?" = "O mühendis midir?"',
    },
    {
      quote: '"housewife" kelimesinin Türkçe karşılığı hangisidir?',
      correct: 'ev hanımı',
      distractors: ['hemşire', 'hastane', 'öğretmen'],
      explanation: '2. Hafta sözlüğü: housewife = ev hanımı, nurse = hemşire, hospital = hastane.',
    },
    {
      quote: '"hospital" kelimesinin Türkçe karşılığı hangisidir?',
      correct: 'hastane',
      distractors: ['sınıf', 'ev hanımı', 'doktor'],
      explanation: '2. Hafta sözlüğü: hospital = hastane, class = sınıf, doctor = doktor.',
    },
    {
      quote: '"egg" ve "orange" kelimelerinin Türkçe karşılıkları sırasıyla hangisidir?',
      correct: 'yumurta / portakal',
      distractors: ['elma / portakal', 'portakal / yumurta', 'elma / yumurta'],
      explanation: '2. Hafta sözlüğü: apple = elma, orange = portakal, egg = yumurta.',
    },
  ], rng);
  qs.push({
    kind: 'choice',
    prompt: w2Vocab1.quote,
    correct: w2Vocab1.correct,
    distractors: w2Vocab1.distractors,
    explanation: w2Vocab1.explanation,
  });

  // 14. 2. Hafta sıfat kelime testi
  const w2Vocab2 = pick([
    {
      quote: '"The engineer is very ___." (zeki)',
      correct: 'intelligent',
      distractors: ['lazy', 'cold', 'ill'],
      explanation: '2. Hafta sözlüğü: intelligent = zeki, lazy = tembel, cold = soğuk, ill = hasta.',
    },
    {
      quote: '"The class is ___." (soğuk)',
      correct: 'cold',
      distractors: ['good', 'short', 'handsome'],
      explanation: '2. Hafta sözlüğü: cold = soğuk, good = iyi, short = kısa, handsome = yakışıklı.',
    },
    {
      quote: '"The nurse is ___." (güzel)',
      correct: 'beautiful',
      distractors: ['bad', 'lazy', 'cold'],
      explanation: '2. Hafta sözlüğü: beautiful = güzel, handsome = yakışıklı, bad = kötü.',
    },
    {
      quote: '"The doctor is ___." (yakışıklı)',
      correct: 'handsome',
      distractors: ['short', 'ill', 'bad'],
      explanation: '2. Hafta sözlüğü: handsome = yakışıklı, short = kısa, ill = hasta, bad = kötü.',
    },
  ], rng);
  qs.push({
    kind: 'blank',
    prompt: 'Boşluğa anlamca uygun 2. Hafta kelimesini seçiniz.',
    quote: w2Vocab2.quote,
    correct: w2Vocab2.correct,
    distractors: w2Vocab2.distractors,
    explanation: w2Vocab2.explanation,
  });

  // 15. 203: Boşluk doldurma (an + sesli isim)
  qs.push({
    kind: 'blank',
    prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
    quote: `"It is ___ ${pick(['apple', 'orange', 'egg'], rng)}."`,
    correct: 'an',
    distractors: ['a', 'are', 'am'],
    explanation: '203 Ses Uyumu: Sesli harfle başlayan tekil isimlerden önce "a" yerine "an" kullanılır.',
  });

  // 16. 206: Çoğul özne ile soru (Are they ...?)
  qs.push({
    kind: 'blank',
    prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
    quote: `"___ they ${jA.plural}?"`,
    correct: 'Are',
    distractors: ['Is', 'Am', 'Do'],
    explanation: '206: "They" çoğul öznesiyle isim cümlesi sorusu "Are" ile başlar.',
  });

  // 17. Hata düzeltme (2. Hafta: a/an, soru sırası, sıfat önüne "a" tuzağı)
  const w2Fix = pick([
    {
      quote: '"He is a engineer."',
      correct: '"a" kelimesi "an" olarak değiştirilmelidir.',
      distractors: [
        '"is" kelimesi "are" olarak değiştirilmelidir.',
        '"a" kelimesi "the" olarak değiştirilmelidir.',
        '"He" ve "is" kelimeleri yer değiştirmelidir.',
      ],
      explanation: '203 Ses Uyumu: "engineer" sesli harfle başladığı için önünde "a" değil "an" kullanılır: "He is an engineer."',
    },
    {
      quote: '"She is a intelligent."',
      correct: 'Sıfatın önündeki "a" kelimesi kaldırılmalıdır.',
      distractors: [
        '"is" kelimesi "are" olarak değiştirilmelidir.',
        '"a" kelimesi "the" olarak değiştirilmelidir.',
        '"She" ve "is" yer değiştirmelidir.',
      ],
      explanation: '201: "intelligent" tek başına sıfattır; sıfat yüklemlerin önüne "a/an" getirilmez: "She is intelligent."',
    },
    {
      quote: '"You are a doctor?"',
      correct: '"Are" yardımcı fiili cümlenin başına alınmalıdır.',
      distractors: [
        '"a" kelimesi "an" olarak değiştirilmelidir.',
        '"are" kelimesi "is" olarak değiştirilmelidir.',
        'Başına "Do" kelimesi eklenmelidir.',
      ],
      explanation: '206: İsim cümlesini soru yapmak için yardımcı fiil ("Are") öznenin başına alınır: "Are you a doctor?"',
    },
  ], rng);
  qs.push({
    kind: 'error',
    prompt: 'Bu cümledeki hatayı düzeltmek için ne yapılmalıdır?',
    quote: w2Fix.quote,
    correct: w2Fix.correct,
    distractors: w2Fix.distractors,
    explanation: w2Fix.explanation,
  });

  // 18. Anlam mantığı (2. Hafta kelimeleri)
  const w2Logic = pick([
    {
      correct: 'The doctor is in the hospital.',
      distractors: ['The tall man is short.', 'İkisi de mantıklıdır.', 'İkisi de mantıksızdır.'],
      explanation: 'Uzun adamın kısa olması çelişkilidir; doktorun hastanede olması anlamca mantıklıdır.',
    },
    {
      correct: 'The apple is a fruit.',
      distractors: ['The cold class is hot.', 'İkisi de mantıklıdır.', 'İkisi de mantıksızdır.'],
      explanation: 'Soğuk sınıfın sıcak olması çelişkilidir; "The apple is a fruit." mantıklıdır.',
    },
  ], rng);
  qs.push({
    kind: 'choice',
    prompt: 'Aşağıdaki cümlelerden hangisi anlam olarak mantıklıdır?',
    correct: w2Logic.correct,
    distractors: w2Logic.distractors,
    fixedTailOptions: ['İkisi de mantıklıdır.', 'İkisi de mantıksızdır.'],
    explanation: w2Logic.explanation,
  });

  return qs;
}

function generateWeek3(rng: () => number): RawQuestion[] {
  const j1 = pick(JOBS, rng);
  const t1 = pick(THINGS, rng);
  const t2 = pick(THINGS.filter((t) => t.en !== t1.en), rng);
  const w3Adj = pick([
    { en: 'lazy', tr: 'tembel' },
    { en: 'serious', tr: 'ciddî' },
    { en: 'tired', tr: 'yorgun' },
    { en: 'sad', tr: 'üzgün' },
    { en: 'generous', tr: 'cömert' },
    { en: 'shy', tr: 'utangaç' },
    { en: 'creative', tr: 'yaratıcı' },
  ], rng);

  return [
    {
      kind: 'transform',
      prompt: 'Aşağıdaki cümleyi olumsuz cümle haline getiriniz.',
      quote: `"The ${t1.en} is ${t1.adj}."`,
      correct: `The ${t1.en} is not ${t1.adj}.`,
      distractors: [
        `The ${t1.en} not is ${t1.adj}.`,
        `The ${t1.en} doesn’t ${t1.adj}.`,
        `The ${t1.en} aren’t ${t1.adj}.`,
      ],
      explanation: 'Olumsuz isim cümlesinde yardımcı fiilden (am, is, are) hemen sonra "not" eki gelir.',
    },
    {
      kind: 'choice',
      prompt: 'Doğru olumsuz soru formunu seçiniz ("Sen genç değil misin?").',
      correct: 'Aren’t you young?',
      distractors: [
        'Are not you young?',
        'Not are you young?',
        'You aren’t young?',
      ],
      explanation: 'Olumsuz soruda "are + not" bitişik yazılırsa ("Aren’t") özneden önce, ayrı yazılırsa "Are you not young?" şeklinde özneden sonra gelir.',
    },
    {
      kind: 'compare',
      prompt: 'Aşağıdaki (a) ve (b) olumsuz soru cümleleri hakkında doğru olan seçenek hangisidir?',
      compareA: 'a) "Is he not young?"',
      compareB: 'b) "Isn’t he young?"',
      correct: 'İkisi de doğrudur; ayrı yazılınca "not" özneden sonra, bitişik yazılınca "isn’t" özneden önce gelir.',
      distractors: [
        '(a) cümlesi yanlıştır, yalnızca (b) doğrudur.',
        '(b) cümlesi yanlıştır, "isn’t" özneden sonra gelmelidir.',
        '(a) olumlu, (b) olumsuz sorudur.',
      ],
      explanation: 'PDF 304 kuralı: Ayrı yazıldığında "Is he not...?", bitişik yazıldığında "Isn’t he...?" kullanılır.',
    },
    {
      kind: 'transform',
      prompt: 'Aşağıdaki cümleyi olumsuz soru haline getiriniz.',
      quote: '"He is a child." (O çocuk değil mi?)',
      correct: 'Isn’t he a child?',
      distractors: [
        'Is not he a child?',
        'He isn’t a child?',
        'Aren’t he a child?',
      ],
      explanation: 'Tekil "he" öznesiyle olumsuz soru "Isn’t he a child?" veya "Is he not a child?" şeklinde kurulur.',
    },
    {
      kind: 'choice',
      prompt: '"Hazır değil misin?" ifadesinin doğru İngilizcesi hangisidir?',
      correct: 'Aren’t you ready?',
      distractors: [
        'Are not you ready?',
        'Isn’t you ready?',
        'Don’t you ready?',
      ],
      explanation: '"You" öznesiyle olumsuz soru bitişik olarak "Aren’t you ready?" biçiminde kurulur.',
    },
    {
      kind: 'choice',
      prompt: 'Doğru olumsuz cümleyi seçiniz.',
      correct: `He isn’t ${j1.art} ${j1.en}.`,
      distractors: [
        `He not is ${j1.art} ${j1.en}.`,
        `He don’t ${j1.art} ${j1.en}.`,
        `He aren’t ${j1.art} ${j1.en}.`,
      ],
      explanation: '"is not" kısaltması "isn’t" şeklinde yazılır ve tekil öznelerle kullanılır.',
    },
    {
      kind: 'error',
      prompt: 'Hangi cümle yanlıştır?',
      correct: 'Is not she a dentist?',
      distractors: [
        'Is she not a dentist?',
        'Isn’t she a dentist?',
        'She is not a dentist.',
      ],
      explanation: '"is" ve "not" ayrı yazıldığında "not" özneden sonra gelmelidir: "Is she not a dentist?"',
    },
    {
      kind: 'blank',
      prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
      quote: `"The ${t2.plural} ___ cheap."`,
      correct: 'aren’t',
      distractors: ['isn’t', 'doesn’t', 'am not'],
      explanation: `Çoğul özne ("The ${t2.plural}") olumsuz isim cümlesinde "aren’t" alır.`,
    },
    {
      kind: 'choice',
      prompt: '"Evet, ben bir öğretmenim." cümlesinde "yes" sözcüğünün doğru kullanımı hangisidir?',
      correct: 'Yes, I am a teacher.',
      distractors: [
        'I am yes a teacher.',
        'I am a teacher yes.',
        'Yes am I a teacher.',
      ],
      explanation: 'PDF 305 kuralı: "yes" ve "no" kelimeleri cümlelerin başında kullanılır.',
    },
    {
      kind: 'blank',
      prompt: 'Boşluğa anlamca uygun 3. Hafta kelimesini seçiniz.',
      quote: '"A ___ fights fires and saves people." (itfaiyeci)',
      correct: 'fireman',
      distractors: ['dentist', 'worker', 'brush'],
      explanation: '"fireman" itfaiyeci, "dentist" dişçi, "worker" işçi demektir.',
    },
    {
      kind: 'compare',
      prompt: 'Aşağıdaki (a) ve (b) kelimelerinin farkını en iyi açıklayan seçenek hangisidir?',
      compareA: 'a) "house"',
      compareB: 'b) "home"',
      correct: '(a) fiziksel bina olan evi, (b) sıcak yuva anlamındaki evi ifade eder.',
      distractors: [
        '(a) yuva, (b) sadece apartman binası demektir.',
        'İki kelime her durumda birebir aynı anlamı taşır.',
        '(b) yalnızca çoğul olarak kullanılır.',
      ],
      explanation: '3. Hafta sözlüğü: "home" bina değil yuva anlamında ev demektir.',
    },
    {
      kind: 'transform',
      prompt: 'Aşağıdaki cümleyi olumsuz yapınız.',
      quote: `"We are ${w3Adj.en}."`,
      correct: `We are not ${w3Adj.en}.`,
      distractors: [
        `We don’t ${w3Adj.en}.`,
        `We isn’t ${w3Adj.en}.`,
        `We not are ${w3Adj.en}.`,
      ],
      explanation: '"We are" yapısı olumsuzda "We are not / We aren’t" olur.',
    },
    {
      kind: 'choice',
      prompt: '"İtfaiyeci dişçi değildir." (31b) cümlesinin doğru İngilizce tercümesi hangisidir?',
      correct: 'The fireman is not a dentist.',
      distractors: [
        'The fireman is not dentist.',
        'Fireman aren’t a dentist.',
        'The fireman not is a dentist.',
      ],
      explanation: '31b: Tekil meslek ismi ("dentist") yüklem olduğunda önüne "a" belirtisizlik eki gelir.',
    },
    {
      kind: 'choice',
      prompt: '"Ev ile bahçe uzak değildirler." (31f) cümlesinin doğru İngilizce tercümesi hangisidir?',
      correct: 'The house and the garden aren’t far.',
      distractors: [
        'The house and the garden isn’t far.',
        'The house and garden not far.',
        'The house and the garden aren’t a far.',
      ],
      explanation: '31f: İki isim "and" ile birleştiğinde özne çoğul olur ve olumsuzda "aren’t / are not" alır.',
    },
    {
      kind: 'choice',
      prompt: '"Erkek kardeş ile kız kardeş ciddi değiller mi?" (31m) cümlesinin doğru İngilizcesi hangisidir?',
      correct: 'Aren’t the brother and the sister serious?',
      distractors: [
        'Isn’t the brother and the sister serious?',
        'Are not the brother and the sister serious?',
        'The brother and the sister aren’t serious?',
      ],
      explanation: '31m: Çoğul öznede bitişik olumsuz soru "Aren’t" ile başlar.',
    },
    {
      kind: 'choice',
      prompt: '"Balık otobüs değildir." (31n) cümlesinin doğru İngilizce tercümesi hangisidir?',
      correct: 'The fish is not a bus.',
      distractors: [
        'The fish is not bus.',
        'The fish aren’t a bus.',
        'Fish not is a bus.',
      ],
      explanation: '31n: "bus" sayılabilir tekil isim olduğu için önüne "a" gelir: "The fish is not a bus."',
    },
    {
      kind: 'error',
      prompt: 'Hangi cümle yanlıştır?',
      correct: 'I amn’t tired today.',
      distractors: [
        'I am not tired today.',
        'I’m not tired today.',
        'Aren’t you tired today?',
      ],
      explanation: '"I am not" ifadesi "amn’t" şeklinde kısaltılmaz; "I’m not" olarak kullanılır.',
    },
    {
      kind: 'choice',
      prompt: '"thin ↔ thick" zıt anlamlı çiftinin Türkçe karşılığı hangisidir?',
      correct: 'ince ↔ kalın',
      distractors: [
        'üzgün ↔ yorgun',
        'cömert ↔ utangaç',
        'barış ↔ fırça',
      ],
      explanation: '3. Hafta zıt sıfat çifti: thin (ince) ↔ thick (kalın).',
    },
    {
      kind: 'choice',
      prompt: '"Dişçi öğretmen değil midir?" (32a) cümlesinin doğru İngilizce tercümesi hangisidir?',
      correct: 'Isn’t the dentist a teacher?',
      distractors: [
        'Isn’t the dentist teacher?',
        'Is not the dentist a teacher?',
        'Aren’t the dentist a teacher?',
      ],
      explanation: '32a: Tekil özne ("the dentist") için "Isn’t" başa gelir ve tekil meslek ismi ("teacher") önüne "a" alır.',
    },
    {
      kind: 'choice',
      prompt: '"Kutu kalın ve uzun değildir." (32f) cümlesinin doğru İngilizce tercümesi hangisidir?',
      correct: 'The box is not thick and long.',
      distractors: [
        'The box is not thin and tall.',
        'The box aren’t thick and long.',
        'The box not is thick and long.',
      ],
      explanation: '32f: "thick" (kalın) ve kutu gibi yatay/genel uzunluklar için "long" kullanılır.',
    },
    {
      kind: 'choice',
      prompt: '"The bus isn’t a fish." (32j) cümlesinin Türkçe karşılığı hangisidir?',
      correct: 'Otobüs balık değildir.',
      distractors: [
        'Balık otobüs değildir.',
        'Otobüs balık değil midir?',
        'Otobüs bir kuştur.',
      ],
      explanation: '32j: Özne "The bus" (otobüs), olumsuz yüklem "isn’t a fish" (balık değildir).',
    },
    {
      kind: 'choice',
      prompt: '"Mühendis ciddi ve yaratıcı değildir." (32m) cümlesinin doğru İngilizcesi hangisidir?',
      correct: 'The engineer isn’t serious and creative.',
      distractors: [
        'The engineer aren’t serious and creative.',
        'The engineer isn’t a serious and creative.',
        'Engineer not is serious and creative.',
      ],
      explanation: '32m: Sıfatların ("serious", "creative") önüne "a" gelmez; tekil öznede "isn’t" kullanılır.',
    },
    {
      kind: 'choice',
      prompt: '"İtfaiyeci ile öğretmen yakışıklı ve uzun değil mi?" (34b) cümlesinin doğru İngilizcesi hangisidir?',
      correct: 'Aren’t the fireman and the teacher handsome and tall?',
      distractors: [
        'Isn’t the fireman and the teacher handsome and tall?',
        'Aren’t the fireman and the teacher handsome and long?',
        'Are not the fireman and the teacher handsome and tall?',
      ],
      explanation: '34b: İki özne çoğul olduğundan bitişik olumsuz soru "Aren’t" ile başlar ve insan boyu için "tall" kullanılır.',
    },
    {
      kind: 'choice',
      prompt: '"Sınıf hastane değildir." (34j) cümlesinin doğru İngilizce tercümesi hangisidir?',
      correct: 'The class isn’t a hospital.',
      distractors: [
        'The class isn’t hospital.',
        'The class aren’t a hospital.',
        'Class is not an hospital.',
      ],
      explanation: '34j: Tekil özne "The class" ile "isn’t" kullanılır; sayılabilir tekil isim "hospital" önüne "a" alır.',
    },
    {
      kind: 'choice',
      prompt: '"Ben cömert değil miyim?" (34p) cümlesinin doğru İngilizcesi hangisidir?',
      correct: 'Am I not generous?',
      distractors: [
        'Amn’t I generous?',
        'Am not I generous?',
        'Isn’t I generous?',
      ],
      explanation: '34p: "am + not" için "amn’t" yoktur; ayrı yazılışta "Am I not generous?" (günlük bitişik konuşmada "Aren’t I generous?") kullanılır.',
    },
    {
      kind: 'choice',
      prompt: '"(Erkek) Kardeş ile (kız) kardeş zengin ve mutlu değildir." (35e) cümlesinin doğru İngilizcesi hangisidir?',
      correct: 'The brother and the sister aren’t rich and happy.',
      distractors: [
        'The brother and the sister isn’t rich and happy.',
        'The brother and the sister not are rich and happy.',
        'Brother and sister aren’t a rich and happy.',
      ],
      explanation: '35e: İki özne ("the brother and the sister") çoğul olduğu için olumsuzda "aren’t / are not" kullanılır.',
    },
    {
      kind: 'choice',
      prompt: '"Kutu, fırça değildir." (35h) cümlesinin doğru İngilizce karşılığı hangisidir?',
      correct: 'The box isn’t a brush.',
      distractors: [
        'The box isn’t brush.',
        'The box aren’t a brush.',
        'The box not is a brush.',
      ],
      explanation: '35h: Tekil özne "The box" ile "isn’t" kullanılır; sayılabilir tekil isim yüklemi "brush" önüne "a" alır.',
    },
    {
      kind: 'choice',
      prompt: '"Köy fakir ve cömert değil mi?" (35l) sorusunun doğru İngilizcesi hangisidir?',
      correct: 'Isn’t the village poor and generous?',
      distractors: [
        'Aren’t the village poor and generous?',
        'Is not the village poor and generous?',
        'Isn’t the village a poor and generous?',
      ],
      explanation: '35l: Tekil özne "the village" ile bitişik olumsuz soru "Isn’t" ile başlar ve sıfatlar önüne "a" almaz.',
    },
    {
      kind: 'choice',
      prompt: '"İşçi, öğretmen değil mi?" (36a) sorusunun doğru İngilizcesi hangisidir?',
      correct: 'Isn’t the worker a teacher?',
      distractors: [
        'Isn’t the worker teacher?',
        'Aren’t the worker a teacher?',
        'Is not the worker a teacher?',
      ],
      explanation: '36a: Tekil özne "the worker" ile bitişik olumsuz soru "Isn’t" ile başlar ve tekil meslek yüklemi ("teacher") önüne "a" alır.',
    },
    {
      kind: 'choice',
      prompt: '"Dişçi ile mühendis, zeki ve utangaç değil mi?" (36c) sorusunun doğru İngilizcesi hangisidir?',
      correct: 'Aren’t the dentist and the engineer intelligent and shy?',
      distractors: [
        'Isn’t the dentist and the engineer intelligent and shy?',
        'Are not the dentist and the engineer intelligent and shy?',
        'Aren’t the dentist and the engineer an intelligent and shy?',
      ],
      explanation: '36c: İki özne ("the dentist and the engineer") çoğul olduğu için bitişik olumsuz soru "Aren’t" ile başlar; sıfatlar önüne "a/an" almaz.',
    },
    {
      kind: 'choice',
      prompt: '"Hayır, kutu ile fırça iyi değil." (36e) cümlesinin doğru İngilizce karşılığı hangisidir?',
      correct: 'No, the box and the brush aren’t good.',
      distractors: [
        'No, the box and the brush isn’t good.',
        'No, the box and the brush not are good.',
        'No, the box and the brush aren’t a good.',
      ],
      explanation: '36e: "No" cümle başında yer alır; iki özne ("the box and the brush") çoğul olduğundan "aren’t / are not" alır.',
    },
    // --- Dr. MAC 3. Hafta Sınav Tarzı Sorular (Olumsuz İsim Cümlesi, "no" Tuzağı, Olumsuz Soru, Anlam Mantığı, Hata Düzeltme) ---
    ...(() => {
      const negNominalSet = pick([
        {
          correct: 'She is not a doctor.',
          distractors: ['She is a doctor.', 'She not is a doctor.', 'She no is a doctor.'],
          explanation: 'Olumsuz isim cümlesi "Özne + am/is/are + not + yüklem" düzeniyle kurulur; "no is" veya "not is" yanlıştır.',
        },
        {
          correct: 'He is not an engineer.',
          distractors: ['He is an engineer.', 'He not is an engineer.', 'He no is an engineer.'],
          explanation: 'Olumsuz isim cümlesinde "not" eki mutlaka "is" yardımcı fiilinden hemen sonra gelir: "He is not an engineer."',
        },
        {
          correct: 'They are not teachers.',
          distractors: ['They are teachers.', 'They not are teachers.', 'They no are teachers.'],
          explanation: 'Çoğul öznede olumsuz isim cümlesi "They are not..." şeklinde kurulur; "not" yerine "no" ya da "not are" kullanılamaz.',
        },
        {
          correct: 'The nurse is not tired.',
          distractors: ['The nurse is tired.', 'The nurse not is tired.', 'The nurse no is tired.'],
          explanation: '"not" yardımcı fiilden ("is") hemen sonra yer alır; "not is" ve "no is" dizilimleri yanlıştır.',
        },
        {
          correct: 'I am not a student.',
          distractors: ['I am a student.', 'I not am a student.', 'I no am a student.'],
          explanation: '"I" öznesiyle olumsuz isim cümlesi "I am not..." biçiminde kurulur.',
        },
      ], rng);

      const noVsNotErrorSet = pick([
        {
          correct: 'We are no generous.',
          distractors: ['I am not young.', 'She is not a nurse.', 'They are not serious.'],
          explanation: 'Cümle içinde olumsuzluk "no" ile değil "not" ile yapılır: "We are not generous." ("No" yalnızca cümle başında kullanılır.)',
        },
        {
          correct: 'He is no a dentist.',
          distractors: ['I am not tired.', 'The bus is not near.', 'We are not lazy.'],
          explanation: 'Yardımcı fiilden sonra "no" değil "not" getirilir: "He is not a dentist."',
        },
        {
          correct: 'They are no creative.',
          distractors: ['She is not shy.', 'The box is not thick.', 'I am not poor.'],
          explanation: 'İsim cümlelerinde sıfatları olumsuz yapmak için "no" değil "not" kullanılır: "They are not creative."',
        },
        {
          correct: 'The hospital is no far.',
          distractors: ['The fireman is not sad.', 'You are not old.', 'We are not rich.'],
          explanation: '"is no far" yanlıştır; doğrusu "The hospital is not far." olmalıdır.',
        },
      ], rng);

      const negQuestionTransform = pick([
        {
          quote: '"The bus is near."',
          correct: "Isn't the bus near?",
          distractors: ['The bus is not near?', 'Is the bus near?', 'Is not the bus near?'],
          explanation: 'Olumsuz soru kurarken bitişik "Isn’t" cümle başına alınır: "Isn’t the bus near?" (Ayrı yazılırsa "not" özneden sonra gelir: "Is the bus not near?").',
        },
        {
          quote: '"The nurse is tired."',
          correct: "Isn't the nurse tired?",
          distractors: ['The nurse is not tired?', 'Is the nurse tired?', 'Is not the nurse tired?'],
          explanation: 'Tekil özne "the nurse" ile bitişik olumsuz soru "Isn’t the nurse tired?" şeklinde kurulur.',
        },
        {
          quote: '"We are generous."',
          correct: "Aren't we generous?",
          distractors: ['We are not generous?', 'Are we generous?', 'Are not we generous?'],
          explanation: 'Çoğul "we" öznesiyle bitişik olumsuz soru "Aren’t we generous?" biçiminde kurulur.',
        },
        {
          quote: '"The garden is clean."',
          correct: "Isn't the garden clean?",
          distractors: ['The garden is not clean?', 'Is the garden clean?', 'Is not the garden clean?'],
          explanation: '"The garden is clean." cümlesinin olumsuz sorusu "Isn’t the garden clean?" olur.',
        },
        {
          quote: '"They are serious."',
          correct: "Aren't they serious?",
          distractors: ['They are not serious?', 'Are they serious?', 'Are not they serious?'],
          explanation: '"They are serious." cümlesini olumsuz soru yapmak için "Aren’t" öznenin başına alınır.',
        },
      ], rng);

      const logicalSensePool = pickMany([
        {
          correct: 'The child is not old.',
          distractors: ['The rich sister is poor.', 'İkisi de mantıklıdır.', 'İkisi de mantıksızdır.'],
          explanation: '"Zengin kız kardeş fakirdir." çelişkilidir; "Çocuk yaşlı değildir." ("The child is not old.") anlam olarak mantıklıdır.',
        },
        {
          correct: 'The fish is not a bus.',
          distractors: ['The tall fireman is short.', 'İkisi de mantıklıdır.', 'İkisi de mantıksızdır.'],
          explanation: '"Uzun itfaiyeci kısadır." çelişkilidir; "Balık otobüs değildir." anlam olarak mantıklıdır.',
        },
        {
          correct: 'The happy worker is not sad.',
          distractors: ['The thick box is thin.', 'İkisi de mantıklıdır.', 'İkisi de mantıksızdır.'],
          explanation: '"Kalın kutu incedir." çelişkilidir; "Mutlu işçi üzgün değildir." anlamca mantıklıdır.',
        },
        {
          correct: 'The young brother is not old.',
          distractors: ['The poor village is rich.', 'İkisi de mantıklıdır.', 'İkisi de mantıksızdır.'],
          explanation: '"Fakir köy zengindir." çelişkilidir; "Genç erkek kardeş yaşlı değildir." anlamca mantıklıdır.',
        },
        {
          correct: 'İkisi de mantıklıdır.',
          distractors: ['The child is not old.', 'The class is not a hospital.', 'İkisi de mantıksızdır.'],
          explanation: '"Çocuk yaşlı değildir." ve "Sınıf hastane değildir." cümlelerinin ikisi de anlam bakımından mantıklıdır.',
        },
        {
          correct: 'İkisi de mantıksızdır.',
          distractors: ['The rich sister is poor.', 'The cold house is hot.', 'İkisi de mantıklıdır.'],
          explanation: 'Zengin birinin fakir olması da soğuk bir evin sıcak olması da kendi içinde çelişkilidir; ikisi de mantıksızdır.',
        },
        {
          correct: 'The box is not a brush.',
          distractors: ['The clean garden is dirty.', 'İkisi de mantıklıdır.', 'İkisi de mantıksızdır.'],
          explanation: '"Temiz bahçe kirlidir." çelişkilidir; "Kutu fırça değildir." anlam olarak mantıklıdır.',
        },
      ], 2, rng);

      const errorFixPool = pickMany([
        {
          quote: '"The nurse not is intelligent."',
          correct: '"is" ve "not" kelimeleri yer değiştirmelidir.',
          distractors: [
            '"not" kelimesi "no" olarak değiştirilmelidir.',
            '"is" kelimesi "are" olarak değiştirilmelidir.',
            '"intelligent" ve "is" kelimeleri yer değiştirmelidir.',
          ],
          explanation: 'Olumsuz isim cümlesinde "not" yardımcı fiilden hemen sonra gelmelidir: "The nurse is not intelligent."',
        },
        {
          quote: '"We are no generous."',
          correct: '"no" kelimesi "not" olarak değiştirilmelidir.',
          distractors: [
            '"are" kelimesi "is" olarak değiştirilmelidir.',
            '"are" ve "no" kelimeleri yer değiştirmelidir.',
            '"generous" kelimesinin önüne "a" eklenmelidir.',
          ],
          explanation: 'Yardımcı fiili olumsuz yapmak için "no" değil "not" kullanılır: "We are not generous."',
        },
        {
          quote: '"Is not the bus near?"',
          correct: '"not" kelimesi özneden sonra yazılmalı veya "Isn\'t" şeklinde kısaltılmalıdır.',
          distractors: [
            '"Is" kelimesi "Are" olarak değiştirilmelidir.',
            '"not" kelimesi "no" olarak değiştirilmelidir.',
            '"near" kelimesinin önüne "a" eklenmelidir.',
          ],
          explanation: 'Kural 304: Olumsuz soruda "Is not + özne" yanlıştır; "Isn\'t the bus near?" ya da "Is the bus not near?" olmalıdır.',
        },
        {
          quote: '"I amn\'t tired."',
          correct: '"amn\'t" yerine "am not" (veya "I\'m not") kullanılmalıdır.',
          distractors: [
            '"I" kelimesi "He" olarak değiştirilmelidir.',
            '"tired" kelimesinin önüne "a" eklenmelidir.',
            '"amn\'t" cümlenin başına alınmalıdır.',
          ],
          explanation: 'İngilizcede "amn\'t" şeklinde bir kısaltma yoktur; doğrusu "I am not tired." veya "I\'m not tired." olur.',
        },
        {
          quote: '"The brother and the sister isn\'t serious."',
          correct: '"isn\'t" kelimesi "aren\'t" olarak değiştirilmelidir.',
          distractors: [
            '"serious" kelimesinin önüne "a" eklenmelidir.',
            '"isn\'t" ve "serious" kelimeleri yer değiştirmelidir.',
            '"and" kelimesi cümleden kaldırılmalıdır.',
          ],
          explanation: '"The brother and the sister" iki kişilik çoğul özne olduğu için "isn\'t" yerine "aren\'t" kullanılmalıdır.',
        },
        {
          quote: '"The fireman is not dentist."',
          correct: '"dentist" kelimesinin önüne "a" belirtisizlik eki eklenmelidir.',
          distractors: [
            '"is" kelimesi "are" olarak değiştirilmelidir.',
            '"not" kelimesi "no" olarak değiştirilmelidir.',
            '"is" ve "not" kelimeleri yer değiştirmelidir.',
          ],
          explanation: 'Tekil meslek isimleri yüklem olduğunda belirtisizlik eki alır: "The fireman is not a dentist."',
        },
        {
          quote: '"The engineer isn\'t a creative."',
          correct: 'Sıfatın ("creative") önündeki "a" eki kaldırılmalıdır.',
          distractors: [
            '"a" eki "an" olarak değiştirilmelidir.',
            '"isn\'t" kelimesi "aren\'t" olarak değiştirilmelidir.',
            '"The" kelimesi cümleden kaldırılmalıdır.',
          ],
          explanation: '"creative" tek başına sıfattır; sıfat yüklemlerin önüne "a/an" gelmez: "The engineer isn\'t creative."',
        },
      ], 2, rng);

      const extras: RawQuestion[] = [
        {
          kind: 'choice',
          prompt: 'Doğru kurulan olumsuz isim cümlesini seçiniz.',
          correct: negNominalSet.correct,
          distractors: negNominalSet.distractors,
          explanation: negNominalSet.explanation,
        },
        {
          kind: 'error',
          prompt: 'Hangi cümle yanlıştır?',
          correct: noVsNotErrorSet.correct,
          distractors: noVsNotErrorSet.distractors,
          explanation: noVsNotErrorSet.explanation,
        },
        {
          kind: 'transform',
          prompt: 'Verilen cümleyi olumsuz soru cümlesine çeviriniz.',
          quote: negQuestionTransform.quote,
          correct: negQuestionTransform.correct,
          distractors: negQuestionTransform.distractors,
          explanation: negQuestionTransform.explanation,
        },
        ...logicalSensePool.map((item): RawQuestion => ({
          kind: 'choice',
          prompt: 'Aşağıdaki cümlelerden hangisi anlam olarak mantıklıdır?',
          correct: item.correct,
          distractors: item.distractors,
          fixedTailOptions: ['İkisi de mantıklıdır.', 'İkisi de mantıksızdır.'],
          explanation: item.explanation,
        })),
        ...errorFixPool.map((item): RawQuestion => ({
          kind: 'error',
          prompt: 'Bu cümledeki hatayı düzeltmek için ne yapılmalıdır?',
          quote: item.quote,
          correct: item.correct,
          distractors: item.distractors,
          explanation: item.explanation,
        })),
      ];
      return extras;
    })(),
  ];
}

function generateWeek4(rng: () => number): RawQuestion[] {
  const esPool = THINGS.filter((t) => /(?:s|sh|ch|x|z)$/.test(t.en));
  const tEs = pick(esPool, rng);
  const tIes = pick(THINGS.filter((t) => t.plural.endsWith('ies')), rng);
  const tS = pick(THINGS.filter((t) => !t.plural.endsWith('es')), rng);

  const prepQuiz = pick([
    {
      prompt: '"kedinin yanında" ve "köpeğin yanında" ifadelerinin doğru İngilizcesi hangisidir?',
      correct: 'next to the cat / next to the dog',
      distractors: [
        'under the cat / under the dog',
        'on the cat / on the dog',
        'in the cat / in the dog',
      ],
      explanation: 'Kural 409: "next to" edatı "yanında" anlamı verir ve Türkçeye isim tamlaması şeklinde çevrilir: next to the cat (kedinin yanında), next to the dog (köpeğin yanında).',
    },
    {
      prompt: '"elmanın üstünde", "elmanın altında" ve "elmada / elmanın içinde" terkiplerinin doğru sırası hangisidir?',
      correct: 'on the apple / under the apple / in the apple',
      distractors: [
        'in the apple / under the apple / on the apple',
        'on the apple / next to the apple / out of the apple',
        'under the apple / on the apple / in the apple',
      ],
      explanation: 'Kural 409: "on" üstünde, "under" altında, "in" ise hem "-de/-da" hem de "içinde" anlamında tercüme edilebilir.',
    },
    {
      prompt: '"evin dışında" ve "Tom ile beraber" ifadelerinin doğru İngilizcesi hangisidir?',
      correct: 'out of the house / with Tom',
      distractors: [
        'in the house / next to Tom',
        'under the house / on Tom',
        'out of house / with the Tom',
      ],
      explanation: '4. Hafta yeni kelimeleri: "out of" (dışında, dışına) → out of the house; "with" (ile beraber) → with Tom.',
    },
  ], rng);

  const vocabQuiz = pick([
    {
      prompt: '4. Hafta atasözü "Yalanların kısa bacakları vardır." cümlesinin İngilizcesi hangisidir?',
      correct: 'Lies have short legs.',
      distractors: [
        'Lies are short legs.',
        'The lie has long legs.',
        'Lies have small hands.',
      ],
      explanation: '4. Hafta atasözü: "Lies have short legs." (Yalanların kısa bacakları vardır.)',
    },
    {
      prompt: 'Aşağıdaki 4. Hafta kelime eşleştirmelerinden hangisi tamamen doğrudur?',
      correct: 'button → düğme / screen → ekran / file → dosya / paper → kağıt',
      distractors: [
        'button → ekran / screen → dosya / file → kağıt / paper → düğme',
        'button → düğme / screen → kitap / file → kahve / paper → kalem',
        'button → masa / screen → ekran / file → at / paper → kağıt',
      ],
      explanation: '4. Hafta kelimeleri: button (düğme, tuş), screen (ekran), file (dosya), paper (kağıt), coffee (kahve), sometimes (bazen).',
    },
    {
      prompt: '4. Hafta alıştırmalarındaki "çiçekler, bahçeler, okullar, hastaneler, sınıflar, ülkeler" kelimelerinin doğru çoğulları hangisidir?',
      correct: 'flowers, gardens, schools, hospitals, classes, countries',
      distractors: [
        'flowers, gardens, schools, hospitals, classs, countrys',
        'floweres, gardenes, schooles, hospitales, classes, countries',
        'flowers, gardens, schools, hospitals, classes, countryies',
      ],
      explanation: 'Kurallar 401–403: Genel isimler "-s" (flowers, gardens, schools, hospitals), s/sh/x bitişleri "-es" (classes), ünsüz+y bitişleri "-ies" (countries) alır.',
    },
  ], rng);

  return [
    {
      kind: 'choice',
      prompt: `"${tEs.en}" kelimesinin doğru çoğul hali hangisidir?`,
      correct: tEs.plural,
      distractors: [`${tEs.en}s`, `${tEs.en}ies`, `a ${tEs.plural}`],
      explanation: 'Kural 402: Sonu z, s, sh, ch, x gibi harflerle biten isimler çoğul olurken "-es" alır.',
    },
    {
      kind: 'choice',
      prompt: `"${tIes.en}" kelimesinin doğru çoğul hali hangisidir?`,
      correct: tIes.plural,
      distractors: [`${tIes.en}s`, `${tIes.en}es`, `a ${tIes.plural}`],
      explanation: 'Kural 403: Ünsüz + "y" ile biten isimlerde "y" harfi "ie"ye dönüşür ve "-ies" eklenir.',
    },
    {
      kind: 'error',
      prompt: 'Hangi cümle yanlıştır?',
      correct: `They are a ${tS.plural}.`,
      distractors: [
        `The ${tS.plural} are ${tS.adj}.`,
        `Two ${tEs.plural} are heavy.`,
        'The children are happy.',
      ],
      explanation: 'Kural 406: Çoğul isimlerin önünde asla "a / an" belirtisizlik eki kullanılmaz.',
    },
    {
      kind: 'transform',
      prompt: 'Aşağıdaki cümleyi çoğul hale getiriniz.',
      quote: `"The ${tS.en} is ${tS.adj}."`,
      correct: `The ${tS.plural} are ${tS.adj}.`,
      distractors: [
        `The ${tS.plural} is ${tS.adj}.`,
        `The ${tS.en} are ${tS.adj}s.`,
        `A ${tS.plural} are ${tS.adj}.`,
      ],
      explanation: 'Kural 404: İsim çoğul olduğunda "is" → "are" olur; İngilizcede sıfatlar çoğul "-s" almaz.',
    },
    {
      kind: 'blank',
      prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
      quote: '"Those ___ are very clever."',
      correct: 'children',
      distractors: ['childs', 'childrens', 'child'],
      explanation: 'Kural 408: "child" düzensiz bir isimdir; çoğulu "children" olur.',
    },
    {
      kind: 'choice',
      prompt: 'Düzensiz çoğul eşleştirmelerinden hangisi tamamen doğrudur?',
      correct: 'man → men / woman → women / person → people / child → children',
      distractors: [
        'man → mans / woman → womans / person → persons / child → childs',
        'man → mens / woman → women / person → peoples / child → children',
        'man → men / woman → womans / person → people / child → childrens',
      ],
      explanation: 'Kural 408: Düzensiz çoğullar "-s" almadan kök değişimiyle çoğul yapılır (man→men, woman→women, person→people, child→children).',
    },
    {
      kind: 'error',
      prompt: 'Hangi cümle yanlıştır?',
      correct: 'These apples are reds.',
      distractors: [
        'These apples are red.',
        'The buses are crowded.',
        'The boxes are on the floor.',
      ],
      explanation: 'Kural 404: İngilizcede sıfatlar ("red") çoğul isimlerle kullanılsa bile "-s" almaz.',
    },
    {
      kind: 'blank',
      prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
      quote: `"There are three ___ on the table."`,
      correct: tEs.plural,
      distractors: [tEs.en, `${tEs.en}s`, `a ${tEs.en}`],
      explanation: `Kural 402: "three" çoğul sayıdır; "${tEs.en}" kelimesinin çoğulu "${tEs.plural}" olur.`,
    },
    {
      kind: 'choice',
      prompt: '"Erkek kardeşler öğretmendir." ve "Erkek kardeşler uzaktır." cümlelerinin doğru karşılığı hangisidir?',
      correct: 'The brothers are teachers. / The brothers are far.',
      distractors: [
        'The brothers are teacher. / The brothers are fars.',
        'The brothers are a teachers. / The brothers are far.',
        'The brothers is teachers. / The brothers is far.',
      ],
      explanation: 'Kural 404: Özne çoğul olunca İSİM yüklem de çoğul olur (teachers), ancak SIFAT yüklem her zaman tekil kalır (far).',
    },
    {
      kind: 'compare',
      prompt: 'Aşağıdaki (a) ve (b) cümlelerinin farkı nedir?',
      compareA: 'a) "The teachers are intelligent."',
      compareB: 'b) "Teachers are intelligent."',
      correct: '(a) belirli öğretmenlerden, (b) genel/belirsiz olarak öğretmenlerden bahseder.',
      distractors: [
        '(b) cümlesi yanlıştır çünkü "A teachers" yazılmalıdır.',
        'Her iki cümle de tekil öğretmenden bahseder.',
        '(a) olumsuz, (b) olumlu cümledir.',
      ],
      explanation: 'Kural 406: Çoğul özne belirli ise "the" alır, belirsiz ise ne "the" ne "a" alır (çoğullar asla "a" almaz).',
    },
    {
      kind: 'choice',
      prompt: 'Sonu "-fe" ile biten ve düzensiz çoğul olan kelimeler hangi seçenekte tamamen doğrudur?',
      correct: 'knife → knives / wife → wives / mouse → mice / tooth → teeth',
      distractors: [
        'knife → knifes / wife → wifes / mouse → mouses / tooth → tooths',
        'knife → knives / wife → wives / mouse → mices / tooth → teeths',
        'knife → knifes / wife → wives / mouse → mice / tooth → toothes',
      ],
      explanation: 'Kurallar 407–408: -fe bitişlerinde f→v olur (knives, wives); düzensiz çoğullarda mouse→mice, tooth→teeth, foot→feet, fish→fish, louse→lice kullanılır.',
    },
    {
      kind: 'choice',
      prompt: '"Doktor hastanede." ve "Kuş arabanın üstünde." cümlelerinin doğru İngilizcesi hangisidir?',
      correct: 'The doctor is in the hospital. / The bird is on the car.',
      distractors: [
        'The doctor is on the hospital. / The bird is under the car.',
        'The doctor is under the hospital. / The bird is in the car.',
        'Doctor is in hospital. / Bird is on car.',
      ],
      explanation: 'Kural 409: "in" (-de / içinde), "on" (üstünde), "under" (altında), "next to" (yanında), "out of" (dışında).',
    },
    {
      kind: 'choice',
      prompt: prepQuiz.prompt,
      correct: prepQuiz.correct,
      distractors: prepQuiz.distractors,
      explanation: prepQuiz.explanation,
    },
    {
      kind: 'choice',
      prompt: vocabQuiz.prompt,
      correct: vocabQuiz.correct,
      distractors: vocabQuiz.distractors,
      explanation: vocabQuiz.explanation,
    },
    ...(() => {
      const w4Fix = pick([
        {
          quote: '"The childs are happy."',
          correct: '"childs" kelimesi düzensiz çoğul olan "children" ile değiştirilmelidir.',
          distractors: [
            '"are" kelimesi "is" olarak değiştirilmelidir.',
            '"happy" kelimesi "happies" yapılmalıdır.',
            '"The" kelimesi "A" olarak değiştirilmelidir.',
          ],
          explanation: '"child" düzensiz bir isimdir; çoğulu "childs" değil "children" olur: "The children are happy."',
        },
        {
          quote: '"They are a teachers."',
          correct: 'Çoğul ismin önündeki "a" eki kaldırılmalıdır.',
          distractors: [
            '"are" kelimesi "is" olarak değiştirilmelidir.',
            '"a" eki "an" olarak değiştirilmelidir.',
            '"teachers" kelimesinin sonuna "-es" eklenmelidir.',
          ],
          explanation: 'Kural 406: Çoğul isimlerin önüne asla "a / an" belirtisizlik eki gelmez: "They are teachers."',
        },
        {
          quote: '"The boxes are heavies."',
          correct: '"heavies" kelimesi tekil sıfat olan "heavy" biçiminde yazılmalıdır.',
          distractors: [
            '"are" kelimesi "is" olarak değiştirilmelidir.',
            '"boxes" kelimesi "boxs" olarak değiştirilmelidir.',
            '"The" kelimesi kaldırılmalıdır.',
          ],
          explanation: 'Kural 404: İngilizcede sıfatlar çoğul özneyle kullanılsa bile "-s / -ies" çoğul eki almaz: "The boxes are heavy."',
        },
      ], rng);

      const w4Logic = pick([
        {
          correct: 'The children are not old.',
          distractors: ['The rich doctors are poor.', 'İkisi de mantıklıdır.', 'İkisi de mantıksızdır.'],
          explanation: 'Zengin doktorların fakir olması çelişkilidir; "Çocuklar yaşlı değildir." anlamca mantıklıdır.',
        },
        {
          correct: 'İkisi de mantıklıdır.',
          distractors: ['The nurses are in the hospital.', 'The buses are not fish.', 'İkisi de mantıksızdır.'],
          explanation: 'Hemşirelerin hastanede olması da otobüslerin balık olmaması da anlamca mantıklıdır (fish düzensiz çoğuldur).',
        },
      ], rng);

      return [
        {
          kind: 'error' as const,
          prompt: 'Bu cümledeki hatayı düzeltmek için ne yapılmalıdır?',
          quote: w4Fix.quote,
          correct: w4Fix.correct,
          distractors: w4Fix.distractors,
          explanation: w4Fix.explanation,
        },
        {
          kind: 'choice' as const,
          prompt: 'Aşağıdaki cümlelerden hangisi anlam olarak mantıklıdır?',
          correct: w4Logic.correct,
          distractors: w4Logic.distractors,
          fixedTailOptions: ['İkisi de mantıklıdır.', 'İkisi de mantıksızdır.'],
          explanation: w4Logic.explanation,
        },
      ];
    })(),
  ];
}

function generateWeek5(rng: () => number): RawQuestion[] {
  const v1 = pick(VERBS, rng);
  const v2 = pick(VERBS.filter((v) => v.v1 !== v1.v1), rng);

  return [
    {
      kind: 'choice',
      prompt: 'Doğru geniş zaman (Simple Present) cümlesini seçiniz.',
      correct: `She ${v1.v1s} ${v1.obj} every day.`,
      distractors: [
        `She ${v1.v1} ${v1.obj} every day.`,
        `She is ${v1.v1} ${v1.obj} every day.`,
        `She does ${v1.v1s} ${v1.obj} every day.`,
      ],
      explanation: 'Geniş zamanda "he / she / it" özneleriyle olumlu cümlede fiile "-s / -es" eklenir.',
    },
    {
      kind: 'transform',
      prompt: 'Aşağıdaki cümleyi soru cümlesi haline getiriniz.',
      quote: `"He ${v2.v1s} ${v2.obj} every week."`,
      correct: `Does he ${v2.v1} ${v2.obj} every week?`,
      distractors: [
        `Does he ${v2.v1s} ${v2.obj} every week?`,
        `Do he ${v2.v1} ${v2.obj} every week?`,
        `Is he ${v2.v1} ${v2.obj} every week?`,
      ],
      explanation: '"Does" kullanıldığında ana fiildeki "-s" takısı düşer ve fiil yalın hale döner.',
    },
    {
      kind: 'choice',
      prompt: 'Doğru olumsuz emir cümlesini seçiniz.',
      correct: 'Don’t open the window.',
      distractors: [
        'Not open the window.',
        'Doesn’t open the window.',
        'No open the window.',
      ],
      explanation: 'Olumsuz emir kipi "Don’t + yalın fiil" kalıbıyla kurulur.',
    },
    {
      kind: 'error',
      prompt: 'Hangi cümle yanlıştır?',
      correct: `He doesn’t ${v1.v1s} ${v1.obj}.`,
      distractors: [
        `He doesn’t ${v1.v1} ${v1.obj}.`,
        'Close the door, please.',
        `They ${v2.v1} ${v2.obj} on Sundays.`,
      ],
      explanation: '"doesn’t" yardımcı fiilinden sonra ana fiil yalın halde ("-s" olmadan) kullanılır.',
    },
    {
      kind: 'blank',
      prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
      quote: '"___ your homework before dinner."',
      correct: 'Finish',
      distractors: ['Finishes', 'To finish', 'Finishing'],
      explanation: 'Olumlu emir kipi doğrudan fiilin yalın haliyle başlar.',
    },
    {
      kind: 'blank',
      prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
      quote: `"___ you ${v1.v1} ${v1.obj} in the morning?"`,
      correct: 'Do',
      distractors: ['Are', 'Does', 'Is'],
      explanation: 'Geniş zaman fiil cümlelerinde "you" öznesiyle soru "Do" ile sorulur.',
    },
    {
      kind: 'compare',
      prompt: 'Aşağıdaki (a) ve (b) cümlelerinin farkını en iyi açıklayan seçenek hangisidir?',
      compareA: 'a) "Read the book."',
      compareB: 'b) "You read the book every night."',
      correct: '(a) doğrudan emir/talimat verir; (b) düzenli yapılan geniş zaman alışkanlığını anlatır.',
      distractors: [
        '(a) geçmiş zaman, (b) gelecek zamandır.',
        'Her iki cümle de emir kipindedir.',
        '(a) cümlesi öznesiz olduğu için yanlıştır.',
      ],
      explanation: 'Emir kipinde özne yazılmaz ve fiille başlanır; geniş zamanda özne + alışkanlık bildirilir.',
    },
    {
      kind: 'transform',
      prompt: 'Aşağıdaki cümleyi olumsuz yapınız.',
      quote: `"They ${v1.v1} ${v1.obj}."`,
      correct: `They don’t ${v1.v1} ${v1.obj}.`,
      distractors: [
        `They aren’t ${v1.v1} ${v1.obj}.`,
        `They doesn’t ${v1.v1} ${v1.obj}.`,
        `They not ${v1.v1} ${v1.obj}.`,
      ],
      explanation: 'Kural 507: "They" öznesiyle geniş zaman fiil cümlesi "don’t + V1" ile olumsuz yapılır.',
    },
    {
      kind: 'choice',
      prompt: '"O (bayan) ağlar" ve "O (erkek) dener" cümlelerinin doğru İngilizcesi hangisidir?',
      correct: 'She cries. / He tries.',
      distractors: [
        'She crys. / He trys.',
        'She cry. / He try.',
        'She cryes. / He tryes.',
      ],
      explanation: 'Kural 506: Ünsüz + "y" ile biten fiillerde 3. tekil şahısta "y" düşer ve "-ies" eklenir (cries, tries, studies).',
    },
    {
      kind: 'choice',
      prompt: '"Oturmaz mısın?" ve "O çalışmaz mı?" olumsuz sorularının doğru İngilizcesi hangisidir?',
      correct: 'Don’t you sit? / Doesn’t he work?',
      distractors: [
        'Aren’t you sit? / Doesn’t he works?',
        'Doesn’t you sit? / Don’t he work?',
        'Not you sit? / Isn’t he work?',
      ],
      explanation: 'Kural 509: Geniş zamanda olumsuz soru başa "Don’t / Doesn’t" getirerek kurulur ve "Doesn’t" gelince fiildeki -s kalkar.',
    },
    {
      kind: 'choice',
      prompt: '510 öğe sıralaması kuralına göre "Uzun hemşire uzak hastanede çalışır." cümlesinin doğru İngilizcesi hangisidir?',
      correct: 'The tall nurse works in the far hospital.',
      distractors: [
        'The tall nurse in the far hospital works.',
        'Tall the nurse works in far the hospital.',
        'The nurse tall works the hospital far in.',
      ],
      explanation: 'Kural 510: Fiil cümlesi sırası "Özne + Fiil + Nesne + Dolaylı Tümleç + Zarf Tümleci" biçimindedir.',
    },
    {
      kind: 'compare',
      prompt: 'Nesnede belirlilik kuralına göre (a) ve (b) arasındaki fark nedir?',
      compareA: 'a) "The doctor writes the book."',
      compareB: 'b) "The doctor writes a book."',
      correct: '(a) belirtili nesne ("Doktor kitabı yazar"), (b) belirtisiz nesne ("Doktor (herhangi) bir kitap yazar") demektir.',
      distractors: [
        '(a) çoğul, (b) tekil anlam taşır.',
        'Her iki cümle tamamen aynı anlamdadır.',
        '(b) cümlesi yanlıştır çünkü nesne "a" alamaz.',
      ],
      explanation: 'Kurallar 511 & 513: Belirtili nesne (-ı/-i/-u/-ü) "the", belirtisiz nesne ("bir ...") ise "a/an" alır.',
    },
    {
      kind: 'choice',
      prompt: '"Çiçekleri seviyorum." ve "Çiçek istiyorum." cümleleri neden geniş zamanla kurulur?',
      correct: '"I like the flowers." / "I want a flower." — "want" ve "like" geniş zamanla hem geniş hem şimdiki zaman anlamı verir.',
      distractors: [
        '"I am liking the flowers." / "I am wanting a flower." yazılmalıdır.',
        'Sadece geçmiş zamanda kullanılırlar.',
        'Soru cümlesi olmadan kullanılamazlar.',
      ],
      explanation: 'Kural 515: "want" ve "like" fiilleri sadece geniş zaman kipiyle kullanılır ama Türkçede hem geniş hem şimdiki zaman anlamı taşır.',
    },
  ];
}

function generateWeek6(rng: () => number): RawQuestion[] {
  const t1 = pick(THINGS, rng);
  return [
    {
      kind: 'choice',
      prompt: 'Sıklık zarfı (always / never) doğru yerde kullanılmış cümleyi seçiniz.',
      correct: 'I always drink tea in the morning.',
      distractors: [
        'I drink always tea in the morning.',
        'Always I drink tea in the morning.',
        'I drink tea always in the morning.',
      ],
      explanation: 'Sıklık zarfları ana fiilden önce gelir ("I always drink...").',
    },
    {
      kind: 'choice',
      prompt: '"be" (am/is/are) fiiliyle sıklık zarfının doğru kullanımı hangisidir?',
      correct: 'She is never late for work.',
      distractors: [
        'She never is late for work.',
        'She is late never for work.',
        'Never she is late for work.',
      ],
      explanation: 'Sıklık zarfları ana fiilden önce, ancak "am / is / are" fiilinden sonra gelir.',
    },
    {
      kind: 'choice',
      prompt: 'Doğru sıfat tamlamasını seçiniz.',
      correct: `She has ${t1.art} ${t1.adj} ${t1.en}.`,
      distractors: [
        `She has ${t1.art} ${t1.en} ${t1.adj}.`,
        `She has ${t1.adj} ${t1.art} ${t1.en}.`,
        `She has ${t1.en} ${t1.adj}.`,
      ],
      explanation: 'İngilizce sıfat tamlamasında sıfat her zaman ismin önünde yer alır ("a/an + sıfat + isim").',
    },
    {
      kind: 'error',
      prompt: 'Hangi cümle yanlıştır?',
      correct: 'He doesn’t never drink coffee.',
      distractors: [
        'He never drinks coffee.',
        'They usually wake up early.',
        'It is a very quiet city.',
      ],
      explanation: '"never" zaten olumsuz anlam taşır; "doesn’t" ile birlikte çift olumsuzluk yapılmaz.',
    },
    {
      kind: 'blank',
      prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
      quote: '"We ___ visit our grandparents on weekends."',
      correct: 'often',
      distractors: ['ever', 'already', 'yet'],
      explanation: 'Geniş zamanda düzenli sıklık bildirmek için "often" (sık sık) kullanılır.',
    },
    {
      kind: 'compare',
      prompt: 'Aşağıdaki (a) ve (b) cümlelerinin anlam farkını en iyi açıklayan seçenek hangisidir?',
      compareA: 'a) "He sometimes reads in English."',
      compareB: 'b) "He rarely reads in English."',
      correct: '(a) ara sıra okuduğunu, (b) ise çok nadiren okuduğunu ifade eder.',
      distractors: [
        '(a) hiç okumadığını, (b) her zaman okuduğunu ifade eder.',
        'İki cümle de aynı sıklık derecesini belirtir.',
        '(b) cümlesi yalnızca geçmiş zamanda kullanılır.',
      ],
      explanation: '"sometimes" (bazen), "rarely" (nadiren) sözcüğüne göre daha yüksek bir sıklık bildirir.',
    },
    {
      kind: 'error',
      prompt: 'Hangi cümle yanlıştır?',
      correct: 'They live in a house big.',
      distractors: [
        'They live in a big house.',
        'She always helps her friends.',
        'He is usually calm.',
      ],
      explanation: 'Sıfat ("big") isimden ("house") sonra değil önce gelmelidir.',
    },
    {
      kind: 'blank',
      prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
      quote: '"Ali is ___ punctual; he is never late."',
      correct: 'always',
      distractors: ['never', 'rarely', 'seldom'],
      explanation: '"never late" (asla geç kalmaz) ifadesiyle uyumlu zarf "always" (her zaman) olur.',
    },
  ];
}

function generateWeek7(rng: () => number): RawQuestion[] {
  const v = pick(VERBS, rng);
  return [
    {
      kind: 'choice',
      prompt: 'Doğru yeterlik (modal) cümlesini seçiniz.',
      correct: `She can ${v.v1} ${v.obj}.`,
      distractors: [
        `She can ${v.v1s} ${v.obj}.`,
        `She cans ${v.v1} ${v.obj}.`,
        `She can to ${v.v1} ${v.obj}.`,
      ],
      explanation: '"can / must / may" gibi modal fiiller "-s" almaz ve arkalarından daima yalın fiil gelir.',
    },
    {
      kind: 'transform',
      prompt: 'Aşağıdaki cümleyi soru cümlesi haline getiriniz.',
      quote: '"You can speak English."',
      correct: 'Can you speak English?',
      distractors: [
        'Do you can speak English?',
        'Are you can speak English?',
        'You can speak English?',
      ],
      explanation: 'Modal fiillerle soru yapılırken "Do" kullanılmaz; modal fiilin kendisi ("Can") başa alınır.',
    },
    {
      kind: 'error',
      prompt: 'Hangi cümle yanlıştır?',
      correct: 'You must to study for the exam.',
      distractors: [
        'You must study for the exam.',
        'May I open the window?',
        'He cannot drive a car.',
      ],
      explanation: '"must" fiilinden sonra "to" kullanılmaz; doğrudan yalın fiil ("study") gelir.',
    },
    {
      kind: 'blank',
      prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
      quote: '"___ I borrow your pen, please?"',
      correct: 'May',
      distractors: ['Must', 'Does', 'Am'],
      explanation: 'Kibarca izin isterken "May I ...?" kalıbı kullanılır.',
    },
    {
      kind: 'compare',
      prompt: 'Aşağıdaki (a) ve (b) cümlelerinin farkını en iyi açıklayan seçenek hangisidir?',
      compareA: 'a) "He can swim well."',
      compareB: 'b) "He must swim today."',
      correct: '(a) yetenek/beceri bildirirken, (b) gereklilik/zorunluluk bildirir.',
      distractors: [
        '(a) izin ister, (b) olasılık bildirir.',
        '(b) geçmiş zamandır, (a) gelecek zamandır.',
        'İki cümle aynı anlamdadır.',
      ],
      explanation: '"can" yapabilme becerisini, "must" ise gerekliliği ifade eder.',
    },
    {
      kind: 'transform',
      prompt: 'Aşağıdaki cümleyi olumsuz yapınız.',
      quote: '"She can drive a bus."',
      correct: 'She cannot drive a bus.',
      distractors: [
        'She doesn’t can drive a bus.',
        'She can’t drives a bus.',
        'She isn’t can drive a bus.',
      ],
      explanation: '"can" olumsuzda "cannot / can’t" olur ve fiil yalın kalır.',
    },
    {
      kind: 'blank',
      prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
      quote: '"It is cloudy; it ___ rain later."',
      correct: 'may',
      distractors: ['must to', 'is', 'does'],
      explanation: 'Olasılık belirtmek için "may + yalın fiil" kullanılır.',
    },
    {
      kind: 'error',
      prompt: 'Hangi cümle yanlıştır?',
      correct: 'Does she can play chess?',
      distractors: [
        'Can she play chess?',
        'We must arrive on time.',
        'They can understand the rule.',
      ],
      explanation: '"can" kendi başına yardımcı fiildir; "Does" ile birlikte kullanılmaz.',
    },
  ];
}

function generateWeek8(rng: () => number): RawQuestion[] {
  const v = pick(VERBS, rng);
  const v2 = pick(VERBS.filter((x) => x.v1 !== v.v1), rng);
  return [
    {
      kind: 'blank',
      prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
      quote: `"She ___ ${v.ving} ${v.obj} right now."`,
      correct: 'is',
      distractors: ['are', 'does', 'be'],
      explanation: 'Şimdiki zaman "Özne + am/is/are + Fiil-ing" yapısıyla kurulur.',
    },
    {
      kind: 'transform',
      prompt: 'Aşağıdaki cümleyi soru cümlesi haline getiriniz.',
      quote: `"They are ${v2.ving} ${v2.obj}."`,
      correct: `Are they ${v2.ving} ${v2.obj}?`,
      distractors: [
        `Do they ${v2.ving} ${v2.obj}?`,
        `Is they ${v2.ving} ${v2.obj}?`,
        `Are they ${v2.v1} ${v2.obj}?`,
      ],
      explanation: 'Şimdiki zamanda soru yaparken "am / is / are" başa alınır ve "-ing" korunur.',
    },
    {
      kind: 'error',
      prompt: 'Hangi cümle yanlıştır?',
      correct: `I ${v.ving} ${v.obj} at the moment.`,
      distractors: [
        `I am ${v.ving} ${v.obj} at the moment.`,
        'Swimming is good for your health.',
        'He is writing a letter now.',
      ],
      explanation: 'Şimdiki zamanda "-ing" alan fiilin önünde mutlaka "am / is / are" bulunmalıdır.',
    },
    {
      kind: 'choice',
      prompt: '"-ing" eki doğru yazılmış fiil grubunu seçiniz.',
      correct: 'write → writing / run → running / sit → sitting',
      distractors: [
        'write → writeing / run → runing / sit → siting',
        'write → writting / run → running / sit → sitting',
        'write → writing / run → runing / sit → siteing',
      ],
      explanation: 'Sessiz "e" düşer (writing); kısa tek heceli ünsüz-ünlü-ünsüz fiillerde son harf çiftleşir (running, sitting).',
    },
    {
      kind: 'blank',
      prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
      quote: '"___ every day improves your vocabulary."',
      correct: 'Reading',
      distractors: ['Read', 'Reads', 'To reading'],
      explanation: 'Fiili cümlede özne/isim yapmak için "-ing" (Gerund) kullanılır: "Reading..."',
    },
    {
      kind: 'compare',
      prompt: 'Aşağıdaki (a) ve (b) cümlelerinin farkını en iyi açıklayan seçenek hangisidir?',
      compareA: 'a) "He drinks coffee every morning."',
      compareB: 'b) "He is drinking coffee right now."',
      correct: '(a) düzenli alışkanlığı, (b) tam şu anda devam eden eylemi anlatır.',
      distractors: [
        '(a) gelecek zamanı, (b) geçmiş zamanı anlatır.',
        'İki cümle de aynı zamanı ifade eder.',
        '(b) cümlesinde "is" gereksizdir.',
      ],
      explanation: 'Simple Present alışkanlık, Present Continuous ("is + V-ing") ise şu anki eylemi bildirir.',
    },
    {
      kind: 'transform',
      prompt: 'Aşağıdaki cümleyi olumsuz yapınız.',
      quote: `"We are ${v.ving} ${v.obj}."`,
      correct: `We are not ${v.ving} ${v.obj}.`,
      distractors: [
        `We don’t ${v.ving} ${v.obj}.`,
        `We not ${v.ving} ${v.obj}.`,
        `We isn’t ${v.ving} ${v.obj}.`,
      ],
      explanation: 'Şimdiki zaman olumsuzda "am / is / are + not + V-ing" şeklinde kurulur.',
    },
    {
      kind: 'choice',
      prompt: 'Şu anda gerçekleşen bir eylemi anlatan doğru cümle hangisidir?',
      correct: 'Listen! The birds are singing.',
      distractors: [
        'Listen! The birds sing.',
        'Listen! The birds singing.',
        'Listen! The birds are sing.',
      ],
      explanation: '"Listen!" (Dinle!) şu anki bir olaya işaret eder; "are singing" gerekir.',
    },
  ];
}

function generateWeek9(rng: () => number): RawQuestion[] {
  const v = pick(VERBS, rng);
  return [
    {
      kind: 'choice',
      prompt: 'Gelecek zaman için doğru cümleyi seçiniz.',
      correct: `I will ${v.v1} ${v.obj} tomorrow.`,
      distractors: [
        `I will ${v.v1s} ${v.obj} tomorrow.`,
        `I will to ${v.v1} ${v.obj} tomorrow.`,
        `I am will ${v.v1} ${v.obj} tomorrow.`,
      ],
      explanation: '"will" yardımcı fiilinden sonra ana fiil her zaman yalın halde ("V1") kullanılır.',
    },
    {
      kind: 'blank',
      prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
      quote: '"She has bought a ticket; she ___ visit Istanbul next week."',
      correct: 'is going to',
      distractors: ['going to', 'will to', 'are going to'],
      explanation: 'Önceden planlanmış gelecek eylemler için "am / is / are going to + V1" kullanılır.',
    },
    {
      kind: 'transform',
      prompt: 'Aşağıdaki cümleyi olumsuz yapınız.',
      quote: '"They will arrive late."',
      correct: 'They won’t arrive late.',
      distractors: [
        'They don’t will arrive late.',
        'They willn’t arrive late.',
        'They aren’t will arrive late.',
      ],
      explanation: '"will not" kısaltması "won’t" şeklindedir.',
    },
    {
      kind: 'error',
      prompt: 'Hangi cümle yanlıştır?',
      correct: 'He is going to buys a new car.',
      distractors: [
        'He is going to buy a new car.',
        'Will you help me tomorrow?',
        'It will probably rain tonight.',
      ],
      explanation: '"be going to" kalıbından sonra gelen fiil "-s" almaz, yalın halde ("buy") olur.',
    },
    {
      kind: 'compare',
      prompt: 'Aşağıdaki (a) ve (b) cümlelerinin farkını en iyi açıklayan seçenek hangisidir?',
      compareA: 'a) "The phone is ringing. I will answer it."',
      compareB: 'b) "I am going to start a course next Monday."',
      correct: '(a) konuşma anında verilen anlık kararı, (b) önceden yapılmış planı anlatır.',
      distractors: [
        '(a) geçmiş zaman, (b) şimdiki zamandır.',
        '(a) önceden planlanmış, (b) anlık karardır.',
        'İki yapı arasında hiçbir kullanım farkı yoktur.',
      ],
      explanation: 'Anlık kararlarda "will", önceden tasarlanmış niyet/planlarda "be going to" tercih edilir.',
    },
    {
      kind: 'transform',
      prompt: 'Aşağıdaki cümleyi soru cümlesi haline getiriniz.',
      quote: '"She will finish the project on Friday."',
      correct: 'Will she finish the project on Friday?',
      distractors: [
        'Does she will finish the project on Friday?',
        'Will she finishes the project on Friday?',
        'Is she will finish the project on Friday?',
      ],
      explanation: '"will" öznenin başına alınarak soru cümlesi oluşturulur.',
    },
    {
      kind: 'blank',
      prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
      quote: '"Look at those dark clouds! It ___ rain."',
      correct: 'is going to',
      distractors: ['are going to', 'will to', 'am going to'],
      explanation: 'Gözle görülür kanıta dayalı yakın tahminlerde "is going to" kullanılır.',
    },
    {
      kind: 'error',
      prompt: 'Hangi cümle yanlıştır?',
      correct: 'We going to study tonight.',
      distractors: [
        'We are going to study tonight.',
        'I will call you back soon.',
        'She won’t forget your message.',
      ],
      explanation: '"going to" yapısında "am / is / are" yardımcı fiili unutulmamalıdır.',
    },
  ];
}

function generateWeek10(rng: () => number): RawQuestion[] {
  const vReg = pick(VERBS.filter((v) => !v.irregular), rng);
  const vIrr = pick(VERBS.filter((v) => v.irregular && v.v2 !== v.v1), rng);
  return [
    {
      kind: 'blank',
      prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
      quote: `"I ___ ${vReg.obj} yesterday evening."`,
      correct: vReg.v2,
      distractors: [vReg.v1, vReg.v1s, vReg.ving],
      explanation: `"yesterday" geçmiş zaman ipucudur; düzenli fiile "-ed" (${vReg.v2}) eklenir.`,
    },
    {
      kind: 'transform',
      prompt: 'Aşağıdaki cümleyi soru cümlesi haline getiriniz.',
      quote: `"She ${vReg.v2} ${vReg.obj} yesterday."`,
      correct: `Did she ${vReg.v1} ${vReg.obj} yesterday?`,
      distractors: [
        `Did she ${vReg.v2} ${vReg.obj} yesterday?`,
        `Was she ${vReg.v2} ${vReg.obj} yesterday?`,
        `Does she ${vReg.v1} ${vReg.obj} yesterday?`,
      ],
      explanation: 'Geçmiş zaman sorularında "Did" başa gelir ve ana fiil yalın hale ("V1") döner.',
    },
    {
      kind: 'error',
      prompt: 'Hangi cümle yanlıştır?',
      correct: `He didn’t ${vIrr.v2} ${vIrr.obj} last night.`,
      distractors: [
        `He didn’t ${vIrr.v1} ${vIrr.obj} last night.`,
        `They ${vReg.v2} ${vReg.obj} two days ago.`,
        'Did you arrive on time?',
      ],
      explanation: '"didn’t" kullanıldığında fiilin 2. hali değil yalın hali ("V1") kullanılır.',
    },
    {
      kind: 'transform',
      prompt: 'Aşağıdaki cümleyi olumsuz yapınız.',
      quote: `"We ${vIrr.v2} ${vIrr.obj} last week."`,
      correct: `We didn’t ${vIrr.v1} ${vIrr.obj} last week.`,
      distractors: [
        `We didn’t ${vIrr.v2} ${vIrr.obj} last week.`,
        `We weren’t ${vIrr.v1} ${vIrr.obj} last week.`,
        `We don’t ${vIrr.v2} ${vIrr.obj} last week.`,
      ],
      explanation: 'Dı’lı geçmiş zamanda fiil cümleleri "didn’t + V1" ile olumsuz yapılır.',
    },
    {
      kind: 'blank',
      prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
      quote: '"Where ___ you last Sunday?"',
      correct: 'were',
      distractors: ['did', 'was', 'are'],
      explanation: 'Ana fiil bulunmayan isim cümlelerinde geçmiş zaman "did" ile değil "was / were" ile sorulur.',
    },
    {
      kind: 'choice',
      prompt: 'Doğru geçmiş zaman (Simple Past) cümlesini seçiniz.',
      correct: `They ${vIrr.v2} ${vIrr.obj} yesterday.`,
      distractors: [
        `They did ${vIrr.v2} ${vIrr.obj} yesterday.`,
        `They was ${vIrr.v1} ${vIrr.obj} yesterday.`,
        `They ${vIrr.v1s} ${vIrr.obj} yesterday.`,
      ],
      explanation: 'Olumlu Simple Past cümlesinde "did" eklenmeden doğrudan fiilin 2. hali kullanılır.',
    },
    {
      kind: 'compare',
      prompt: 'Aşağıdaki (a) ve (b) sorularının farkını en iyi açıklayan seçenek hangisidir?',
      compareA: 'a) "Did you go to school yesterday?"',
      compareB: 'b) "Were you at school yesterday?"',
      correct: '(a) bir eylemi (gitmek fiilini), (b) ise bir bulunma durumunu (isim cümlesini) sorar.',
      distractors: [
        '(a) geniş zaman, (b) gelecek zamandır.',
        '(b) cümlesi yanlıştır çünkü "Did" ile başlamalıdır.',
        'İkisi de aynı fiil cümlesidir.',
      ],
      explanation: 'Eylem fiillerinde "Did + V1", durum/yer bildiren isim cümlelerinde "Was/Were" kullanılır.',
    },
    {
      kind: 'error',
      prompt: 'Hangi cümle yanlıştır?',
      correct: 'Did she was at home yesterday?',
      distractors: [
        'Was she at home yesterday?',
        'Did she finish the homework?',
        'I watched a great film last night.',
      ],
      explanation: '"Did" ve "was" aynı soruda birlikte kullanılmaz.',
    },
  ];
}

function generateWeek11(rng: () => number): RawQuestion[] {
  const v = pick(VERBS.filter((x) => x.irregular && x.v3 !== x.v1 && x.v3 !== x.v2), rng);
  const v2 = pick(VERBS.filter((x) => !x.irregular), rng);
  return [
    {
      kind: 'blank',
      prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
      quote: `"She ___ already ${v2.v3} ${v2.obj}."`,
      correct: 'has',
      distractors: ['have', 'is', 'did'],
      explanation: 'Present Perfect yapısında "he / she / it" ile "has + V3" kullanılır.',
    },
    {
      kind: 'choice',
      prompt: 'Doğru Present Perfect cümlesini seçiniz.',
      correct: `I have ${v.v3} ${v.obj}.`,
      distractors: [
        `I have ${v.v2} ${v.obj}.`,
        `I has ${v.v3} ${v.obj}.`,
        `I am ${v.v3} ${v.obj}.`,
      ],
      explanation: '"have / has" yardımcı fiilinden sonra fiilin 3. hali (V3) kullanılır.',
    },
    {
      kind: 'error',
      prompt: 'Hangi cümle yanlıştır?',
      correct: 'I have seen him yesterday.',
      distractors: [
        'I saw him yesterday.',
        'I have seen him twice this week.',
        'Have you finished your homework yet?',
      ],
      explanation: '"yesterday" gibi geçmişte kesin bitmiş zaman zarflarıyla Present Perfect değil Simple Past kullanılır.',
    },
    {
      kind: 'blank',
      prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
      quote: '"We have lived in Bursa ___ 2019."',
      correct: 'since',
      distractors: ['for', 'ago', 'yet'],
      explanation: 'Başlangıç noktası (2019) belirtilirken "since", süre (5 years) belirtilirken "for" kullanılır.',
    },
    {
      kind: 'transform',
      prompt: 'Aşağıdaki cümleyi soru cümlesi haline getiriniz.',
      quote: '"They have visited Ankara."',
      correct: 'Have they visited Ankara?',
      distractors: [
        'Did they visited Ankara?',
        'Do they have visited Ankara?',
        'Has they visited Ankara?',
      ],
      explanation: 'Present Perfect sorusunda "Have / Has" başa alınır ve V3 korunur.',
    },
    {
      kind: 'compare',
      prompt: 'Aşağıdaki (a) ve (b) cümlelerinin farkını en iyi açıklayan seçenek hangisidir?',
      compareA: 'a) "I lost my keys yesterday."',
      compareB: 'b) "I have lost my keys."',
      correct: '(a) geçmişte belirli bir zamandaki olayı, (b) etkisi şu an süren sonucu (hâlâ kayıp) vurgular.',
      distractors: [
        '(a) şu anı, (b) geleceği anlatır.',
        '(b) cümlesi anahtarların bulunduğunu gösterir.',
        'İki cümle arasında zaman farkı yoktur.',
      ],
      explanation: 'Present Perfect geçmiş eylemin bugünkü etkisini/sonucunu öne çıkarır.',
    },
    {
      kind: 'blank',
      prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
      quote: '"He hasn’t called me ___."',
      correct: 'yet',
      distractors: ['already', 'just', 'since'],
      explanation: 'Olumsuz ve soru cümlelerinin sonunda "henüz" anlamında "yet" kullanılır.',
    },
    {
      kind: 'error',
      prompt: 'Hangi cümle yanlıştır?',
      correct: 'She have just arrived.',
      distractors: [
        'She has just arrived.',
        'We have known each other for ten years.',
        'They haven’t eaten dinner yet.',
      ],
      explanation: '"She" öznesiyle "have" değil "has" kullanılır.',
    },
  ];
}

function generateWeek12(rng: () => number): RawQuestion[] {
  const irr = pickMany(VERBS.filter((v) => v.irregular && v.v2 !== v.v1), 4, rng);
  const [a, b, c, d] = irr;
  return [
    {
      kind: 'choice',
      prompt: `"${a.v1}" düzensiz fiilinin (V1 – V2 – V3) doğru sıralaması hangisidir?`,
      correct: `${a.v1} – ${a.v2} – ${a.v3}`,
      distractors: [
        `${a.v1} – ${a.v1}ed – ${a.v1}ed`,
        `${a.v1} – ${a.v3} – ${a.v2}`,
        `${a.v1} – ${a.v2} – ${a.v1}ed`,
      ],
      explanation: `Düzensiz fiiller "-ed" almaz: ${a.v1} → ${a.v2} → ${a.v3}.`,
    },
    {
      kind: 'blank',
      prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
      quote: `"Yesterday, she ___ ${b.obj}." (${b.v1})`,
      correct: b.v2,
      distractors: [`${b.v1}ed`, b.v1, b.v1s],
      explanation: `Simple Past için "${b.v1}" fiilinin 2. hali "${b.v2}" kullanılır.`,
    },
    {
      kind: 'blank',
      prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
      quote: `"Have you ever ___ ${c.obj}?" (${c.v1})`,
      correct: c.v3,
      distractors: [c.v2 !== c.v3 ? c.v2 : `${c.v1}ed`, c.v1, c.ving],
      explanation: `"Have + V3" yapısında "${c.v1}" fiilinin 3. hali "${c.v3}" gerekir.`,
    },
    {
      kind: 'error',
      prompt: 'Hangi cümle yanlıştır?',
      correct: `He ${d.v1}ed ${d.obj} last night.`,
      distractors: [
        `He ${d.v2} ${d.obj} last night.`,
        `They have ${a.v3} ${a.obj}.`,
        `Did she ${b.v1} ${b.obj}?`,
      ],
      explanation: `"${d.v1}" düzensiz bir fiildir; "-ed" değil 2. hali olan "${d.v2}" kullanılır.`,
    },
    {
      kind: 'choice',
      prompt: 'Üç hali de (V1–V2–V3) farklı olan düzensiz fiil grubu hangisidir?',
      correct: 'go – went – gone / write – wrote – written',
      distractors: [
        'buy – bought – bought / cut – cut – cut',
        'put – put – put / read – read – read',
        'watch – watched – watched / play – played – played',
      ],
      explanation: '"go" ve "write" fiillerinin 1., 2. ve 3. halleri birbirinden farklıdır.',
    },
    {
      kind: 'error',
      prompt: 'Hangi cümle yanlıştır?',
      correct: 'I have went to Izmir twice.',
      distractors: [
        'I have been to Izmir twice.',
        'I went to Izmir last summer.',
        'She wrote a clear summary.',
      ],
      explanation: '"have" sonrası V2 ("went") değil V3 ("been / gone") kullanılır.',
    },
    {
      kind: 'blank',
      prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
      quote: '"Someone has ___ the window." (break)',
      correct: 'broken',
      distractors: ['broke', 'breaked', 'breaking'],
      explanation: '"break → broke → broken"; Present Perfect için 3. hal "broken" gerekir.',
    },
    {
      kind: 'choice',
      prompt: 'Simple Past (V2) kullanımı doğru olan cümleyi seçiniz.',
      correct: 'We took useful notes in class.',
      distractors: [
        'We taked useful notes in class.',
        'We taken useful notes in class.',
        'We taking useful notes in class.',
      ],
      explanation: '"take" fiilinin 2. hali "took", 3. hali "taken" olur.',
    },
  ];
}

function generateWeek13(rng: () => number): RawQuestion[] {
  const v = pick(VERBS, rng);
  return [
    {
      kind: 'blank',
      prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
      quote: `"I want ___ ${v.obj}."`,
      correct: `to ${v.v1}`,
      distractors: [v.ving, v.v1, `to ${v.v1s}`],
      explanation: '"want" fiilinden sonra masdar eki "to + yalın fiil" kullanılır.',
    },
    {
      kind: 'choice',
      prompt: 'Masdar (to + V1) kullanımı doğru olan cümleyi seçiniz.',
      correct: 'She decided to stay at home.',
      distractors: [
        'She decided stay at home.',
        'She decided to staying at home.',
        'She decided to stayed at home.',
      ],
      explanation: '"decide + to + yalın fiil" kalıbında "to" sonrası fiil ek almaz.',
    },
    {
      kind: 'error',
      prompt: 'Hangi cümle yanlıştır?',
      correct: 'We need leave early tomorrow.',
      distractors: [
        'We need to leave early tomorrow.',
        'He hopes to pass the exam.',
        'I tried to explain the rule.',
      ],
      explanation: '"need" fiilini başka bir fiil izlediğinde araya "to" masdar eki konur.',
    },
    {
      kind: 'blank',
      prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
      quote: '"They promised ___ on time."',
      correct: 'to arrive',
      distractors: ['arriving', 'arrive', 'to arrived'],
      explanation: '"promise" fiili kendisinden sonra "to + V1" (infinitive) alır.',
    },
    {
      kind: 'transform',
      prompt: 'Aşağıdaki cümleyi olumsuz masdar (not to + V1) kullanarak tamamlayınız.',
      quote: '"He decided ___ late again." (be)',
      correct: 'not to be',
      distractors: ['to not be', 'don’t to be', 'not being'],
      explanation: 'Masdar yapıyı olumsuz yapmak için "not" sözcüğü "to"dan önce gelir: "not to + V1".',
    },
    {
      kind: 'choice',
      prompt: 'Aşağıdaki fiillerden hangilerinin hepsi kendisinden sonra "to + V1" alır?',
      correct: 'want, decide, hope, plan',
      distractors: [
        'enjoy, avoid, finish, mind',
        'can, must, may, should',
        'am, is, are, was',
      ],
      explanation: '"want, decide, hope, plan" fiilleri standart olarak infinitive ("to + V1") ile devam eder.',
    },
    {
      kind: 'error',
      prompt: 'Hangi cümle yanlıştır?',
      correct: 'She wants to learns English fast.',
      distractors: [
        'She wants to learn English fast.',
        'I would like to drink tea.',
        'He forgot to lock the door.',
      ],
      explanation: '"to" masdar ekinden sonra fiil "-s" almaz, yalın kalır ("to learn").',
    },
    {
      kind: 'blank',
      prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
      quote: '"I would like ___ a cup of coffee."',
      correct: 'to order',
      distractors: ['order', 'ordering', 'to ordered'],
      explanation: '"would like + to + V1" nazik istek bildiren masdar kalıbıdır.',
    },
  ];
}

function generateWeek14(rng: () => number): RawQuestion[] {
  const v = pick(VERBS, rng);
  return [
    {
      kind: 'blank',
      prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
      quote: `"At 9 o’clock last night, I ___ ${v.ving} ${v.obj}."`,
      correct: 'was',
      distractors: ['were', 'am', 'did'],
      explanation: 'Sürekli geçmiş zaman "I / he / she / it" ile "was + V-ing" şeklinde kurulur.',
    },
    {
      kind: 'blank',
      prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
      quote: '"They ___ talking when the teacher entered."',
      correct: 'were',
      distractors: ['was', 'are', 'did'],
      explanation: '"They" öznesiyle Past Continuous "were + V-ing" alır.',
    },
    {
      kind: 'choice',
      prompt: 'Doğru sürekli geçmiş zaman (Past Continuous) cümlesini seçiniz.',
      correct: 'While she was cooking, the phone rang.',
      distractors: [
        'While she cooked, the phone was ring.',
        'While she were cooking, the phone rang.',
        'While she is cooking, the phone rang.',
      ],
      explanation: 'Geçmişte devam eden arka plan eylemi "was cooking", onu kesen kısa olay "rang" (V2) olur.',
    },
    {
      kind: 'transform',
      prompt: 'Aşağıdaki cümleyi soru cümlesi haline getiriniz.',
      quote: '"He was sleeping at noon."',
      correct: 'Was he sleeping at noon?',
      distractors: [
        'Did he sleeping at noon?',
        'Were he sleeping at noon?',
        'Was he slept at noon?',
      ],
      explanation: 'Past Continuous sorusunda "Was / Were" başa alınır ve "-ing" korunur.',
    },
    {
      kind: 'error',
      prompt: 'Hangi cümle yanlıştır?',
      correct: 'We was studying when the lights went out.',
      distractors: [
        'We were studying when the lights went out.',
        'I wasn’t watching TV at that time.',
        'What were you doing at 8 pm?',
      ],
      explanation: '"We" çoğul öznesiyle "was" değil "were" kullanılır.',
    },
    {
      kind: 'compare',
      prompt: 'Aşağıdaki (a) ve (b) cümlelerinin farkını en iyi açıklayan seçenek hangisidir?',
      compareA: 'a) "I read a book at 10 pm."',
      compareB: 'b) "I was reading a book at 10 pm."',
      correct: '(a) saat 10’da okumaya başladığını/yaptığını, (b) saat 10’da okuma eyleminin sürdüğünü anlatır.',
      distractors: [
        '(a) şimdiki zaman, (b) gelecek zamandır.',
        '(b) eylemin henüz başlamadığını belirtir.',
        'İki cümle arasında hiçbir anlam farkı yoktur.',
      ],
      explanation: 'Past Continuous geçmişteki belirli bir anda devam etmekte olan süreci ("-yordu") vurgular.',
    },
    {
      kind: 'transform',
      prompt: 'Aşağıdaki cümleyi olumsuz yapınız.',
      quote: '"They were listening to the radio."',
      correct: 'They weren’t listening to the radio.',
      distractors: [
        'They didn’t listening to the radio.',
        'They wasn’t listening to the radio.',
        'They aren’t listening to the radio.',
      ],
      explanation: '"were" olumsuzda "were not / weren’t" olur.',
    },
    {
      kind: 'blank',
      prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
      quote: '"I saw Ali ___ I was walking to work."',
      correct: 'while',
      distractors: ['during', 'since', 'until'],
      explanation: 'Devam eden geçmiş eylemi ("was walking") bağlamak için "while" (-iken) kullanılır.',
    },
  ];
}

function generateWeek15(rng: () => number): RawQuestion[] {
  const t = pick(THINGS, rng);
  return [
    {
      kind: 'blank',
      prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
      quote: `"This is not my ${t.en}; it is ___."`,
      correct: 'hers',
      distractors: ['her', 'she', 'herself'],
      explanation: 'İsim olmadan tek başına kullanılan iyelik zamiri "hers" (onunki) olur.',
    },
    {
      kind: 'choice',
      prompt: 'Aidiyet (’s) kullanımı doğru olan cümleyi seçiniz.',
      correct: 'Ali’s notebook is on the desk.',
      distractors: [
        'Ali notebook is on the desk.',
        'The notebook of Ali’s is on the desk.',
        'Alis’ notebook is on the desk.',
      ],
      explanation: 'Tekil kişi adlarında sahiplik isim sonuna "’s" getirilerek yapılır.',
    },
    {
      kind: 'error',
      prompt: 'Hangi cümle yanlıştır?',
      correct: 'This bag is my.',
      distractors: [
        'This bag is mine.',
        'This is my bag.',
        'The roof of the house is red.',
      ],
      explanation: '"my" iyelik sıfatıdır ve mutlaka bir isimle kullanılır; tek başına "mine" gerekir.',
    },
    {
      kind: 'choice',
      prompt: 'Cansız nesnelerde yaygın aidiyet kullanımı hangisidir?',
      correct: 'the door of the car',
      distractors: [
        'the car’s of door',
        'door’s the car',
        'the car of door',
      ],
      explanation: 'Cansız nesnelerin parçaları genellikle "the + parça + of + the + bütün" ile kurulur.',
    },
    {
      kind: 'blank',
      prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
      quote: '"The ___ books are in the classroom." (öğrencilerin)',
      correct: 'students’',
      distractors: ['student’s', 'students’s', 'student'],
      explanation: '"-s" ile biten çoğul isimlerde sahiplik için yalnızca kesme işareti (students’) konur.',
    },
    {
      kind: 'compare',
      prompt: 'Aşağıdaki (a) ve (b) ifadelerinin farkını en iyi açıklayan seçenek hangisidir?',
      compareA: 'a) "the student’s room"',
      compareB: 'b) "the students’ room"',
      correct: '(a) tek bir öğrencinin odasını, (b) birden fazla öğrencinin odasını anlatır.',
      distractors: [
        '(a) çoğul, (b) tekildir.',
        '(b) yazım hatasıdır.',
        'İki ifade aynı anlama gelir.',
      ],
      explanation: 'Kesme işareti "-s"den önceyse tekil, "-s"den sonraysa çoğul sahiplik gösterir.',
    },
    {
      kind: 'blank',
      prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
      quote: '"We finished ___ homework early."',
      correct: 'our',
      distractors: ['ours', 'us', 'we'],
      explanation: 'İsim ("homework") önünde iyelik sıfatı "our" kullanılır.',
    },
    {
      kind: 'error',
      prompt: 'Hangi cümle yanlıştır?',
      correct: 'Whose is this pen? — It is your.',
      distractors: [
        'Whose is this pen? — It is yours.',
        'Their house is near the park.',
        'My sister’s car is blue.',
      ],
      explanation: 'İsimsiz sahiplik cevabında "your" değil "yours" kullanılmalıdır.',
    },
  ];
}

function generateWeek16(): RawQuestion[] {
  return [
    {
      kind: 'blank',
      prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
      quote: '"Wash your hands ___ eating dinner."',
      correct: 'before',
      distractors: ['after', 'until', 'while'],
      explanation: 'Yemekten önce elleri yıkamak gerekir; "before + V-ing" (-meden önce) kullanılır.',
    },
    {
      kind: 'choice',
      prompt: '"before / after" bağlacından sonra fiil geldiğinde hangi biçim doğrudur?',
      correct: 'Before leaving home, check the lights.',
      distractors: [
        'Before to leave home, check the lights.',
        'Before leave home, check the lights.',
        'Before left home, check the lights.',
      ],
      explanation: 'Özne yazılmadan doğrudan fiil geliyorsa "before / after + V-ing" kullanılır.',
    },
    {
      kind: 'compare',
      prompt: 'Aşağıdaki (a) ve (b) cümlelerinin olay sırası farkını en iyi açıklayan seçenek hangisidir?',
      compareA: 'a) "I drank tea before I studied."',
      compareB: 'b) "I drank tea after I studied."',
      correct: '(a) önce çay içip sonra çalıştığını, (b) önce çalışıp sonra çay içtiğini anlatır.',
      distractors: [
        '(a) ve (b) aynı olay sırasını anlatır.',
        '(a) önce çalışıp sonra çay içtiğini anlatır.',
        '(b) çay içmediğini belirtir.',
      ],
      explanation: '"before" (-den önce), "after" (-den sonra) iki eylemin kronolojik sırasını belirler.',
    },
    {
      kind: 'error',
      prompt: 'Hangi cümle yanlıştır?',
      correct: 'After to finish the class, we went out.',
      distractors: [
        'After finishing the class, we went out.',
        'After we finished the class, we went out.',
        'Brush your teeth before bed.',
      ],
      explanation: '"after" edatından sonra "to + V1" gelmez; "V-ing" veya tam cümle gelir.',
    },
    {
      kind: 'blank',
      prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
      quote: '"I will call you ___ I arrive at the airport."',
      correct: 'after',
      distractors: ['before to', 'during', 'for'],
      explanation: 'Havaalanına vardıktan sonra arama eylemi "after + geniş zaman" ile kurulur.',
    },
    {
      kind: 'choice',
      prompt: 'Gelecek anlamlı "before / after" yan cümlesinde hangi zaman kullanılır?',
      correct: 'Call me before you leave.',
      distractors: [
        'Call me before you will leave.',
        'Call me before you leaving.',
        'Call me before you left.',
      ],
      explanation: '"before / after" zaman yan cümlesinde gelecek anlamı olsa bile "will" kullanılmaz; geniş zaman gelir.',
    },
    {
      kind: 'blank',
      prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
      quote: '"___ hearing the good news, everyone smiled."',
      correct: 'After',
      distractors: ['Before', 'Unless', 'Although'],
      explanation: 'İyi haberi duyduktan sonra gülümsemek anlamca "After" gerektirir.',
    },
    {
      kind: 'transform',
      prompt: 'Aşağıdaki cümleyi "after + V-ing" ile kısaltınız.',
      quote: '"After he finished the report, he sent it."',
      correct: 'After finishing the report, he sent it.',
      distractors: [
        'After finish the report, he sent it.',
        'After to finish the report, he sent it.',
        'After finished the report, he sent it.',
      ],
      explanation: 'İki cümlenin öznesi aynıysa "After + V-ing" ile kısaltma yapılabilir.',
    },
  ];
}

function generateWeek17(rng: () => number): RawQuestion[] {
  const bank = [
    { pv: 'turn off', tr: 'kapatmak (ışık/cihaz)', q: '"Please ___ the lights before you sleep."', dist: ['turn on', 'give up', 'look for'] },
    { pv: 'give up', tr: 'vazgeçmek', q: '"Never ___ on your dreams."', dist: ['wake up', 'put on', 'turn down'] },
    { pv: 'wake up', tr: 'uyanmak', q: '"I ___ at 7 o’clock every weekday."', dist: ['give up', 'break down', 'turn off'] },
    { pv: 'look for', tr: 'aramak', q: '"I lost my keys; I am ___ them everywhere."', dist: ['looking after', 'giving up', 'putting on'], blankForm: 'looking for' },
    { pv: 'put on', tr: 'giymek', q: '"It is cold outside; ___ your coat."', dist: ['take off', 'turn off', 'give up'] },
    { pv: 'take off', tr: 'çıkarmak / havalanmak', q: '"Please ___ your shoes at the entrance."', dist: ['put on', 'wake up', 'find out'] },
    { pv: 'find out', tr: 'öğrenmek / ortaya çıkarmak', q: '"We need to ___ the truth soon."', dist: ['turn on', 'take off', 'run out'] },
    { pv: 'run out of', tr: 'tüketmek / bitirmek', q: '"We have ___ milk; let’s buy some."', dist: ['given up', 'woken up', 'turned off'], blankForm: 'run out of' },
  ];
  const chosen = pickMany(bank, 5, rng);
  const qs: RawQuestion[] = chosen.map((item) => ({
    kind: 'blank',
    prompt: 'Boşluğa anlamca en uygun birleşik fiili (phrasal verb) seçiniz.',
    quote: item.q,
    correct: item.blankForm ?? item.pv,
    distractors: item.dist,
    explanation: `"${item.pv}" birleşik fiili "${item.tr}" anlamına gelir.`,
  }));

  qs.push(
    {
      kind: 'compare',
      prompt: 'Aşağıdaki (a) ve (b) cümlelerinin farkını en iyi açıklayan seçenek hangisidir?',
      compareA: 'a) "She is looking for her bag."',
      compareB: 'b) "She is looking after her sister."',
      correct: '(a) bir şeyi aramak, (b) birine bakmak/ilgilenmek anlamındadır.',
      distractors: [
        '(a) ilgilenmek, (b) aramak anlamındadır.',
        'İki birleşik fiil de "bakmak" anlamında eşanlamlıdır.',
        '(b) cümlesi "vazgeçmek" anlamındadır.',
      ],
      explanation: 'Phrasal verb’lerde edat değiştiğinde anlam tamamen değişir: look for (aramak) vs look after (bakmak).',
    },
    {
      kind: 'choice',
      prompt: 'Zamir nesne (it / them) ile ayrılabilir birleşik fiilin doğru kullanımı hangisidir?',
      correct: 'Turn it off, please.',
      distractors: [
        'Turn off it, please.',
        'It turn off, please.',
        'Off turn it, please.',
      ],
      explanation: 'Nesne zamir ("it / them") olduğunda fiil ile edatın arasına yerleşir: "turn it off".',
    },
    {
      kind: 'error',
      prompt: 'Hangi cümle yanlıştır?',
      correct: 'Put on it before going out.',
      distractors: [
        'Put it on before going out.',
        'Put your jacket on.',
        'Put on your jacket.',
      ],
      explanation: '"it" zamiri ayrılabilir birleşik fiilin sonuna değil ortasına gelir ("Put it on").',
    }
  );
  return qs;
}

function generateWeek18(): RawQuestion[] {
  return [
    {
      kind: 'blank',
      prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
      quote: '"He is a ___ driver, so he drives ___."',
      correct: 'careful / carefully',
      distractors: ['carefully / careful', 'careful / careful', 'carefully / carefully'],
      explanation: 'İsmin önünde sıfat ("careful driver"), fiilden sonra zarf ("drives carefully") kullanılır.',
    },
    {
      kind: 'blank',
      prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
      quote: '"She speaks English very ___."',
      correct: 'fluently',
      distractors: ['fluent', 'fluency', 'more fluent'],
      explanation: '"speaks" fiilinin nasıl yapıldığını anlatmak için zarf ("fluently") gerekir.',
    },
    {
      kind: 'error',
      prompt: 'Hangi cümle yanlıştır?',
      correct: 'He plays the piano very goodly.',
      distractors: [
        'He plays the piano very well.',
        'He is a very good pianist.',
        'They walked quietly into the room.',
      ],
      explanation: '"good" sıfatının zarf hali "goodly" değil düzensiz olarak "well" şeklindedir.',
    },
    {
      kind: 'choice',
      prompt: 'Sıfat ve zarf biçimi aynı olan düzensiz sözcükler hangileridir?',
      correct: 'fast / hard / late / early',
      distractors: [
        'quick / slow / careful / easy',
        'good / bad / happy / clear',
        'beautiful / fluent / quiet / loud',
      ],
      explanation: '"fast, hard, late, early" hem sıfat hem zarf olarak "-ly" almadan kullanılır.',
    },
    {
      kind: 'compare',
      prompt: 'Aşağıdaki (a) ve (b) cümlelerinin farkını en iyi açıklayan seçenek hangisidir?',
      compareA: 'a) "He works hard."',
      compareB: 'b) "He hardly works."',
      correct: '(a) çok sıkı çalıştığını, (b) neredeyse hiç çalışmadığını ifade eder.',
      distractors: [
        '(a) ve (b) aynı anlama gelir.',
        '(b) cümlesi "çok sıkı çalışır" demektir.',
        '(a) cümlesinde "hardly" kullanılmalıdır.',
      ],
      explanation: '"hard" sıkı/çok anlamında zarftır; "hardly" ise "neredeyse hiç" anlamında olumsuz zarftır.',
    },
    {
      kind: 'blank',
      prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
      quote: '"This soup smells ___."',
      correct: 'delicious',
      distractors: ['deliciously', 'more deliciously', 'wellly'],
      explanation: '"smell, taste, look, feel, seem" gibi duyu/durum fiillerinden sonra zarf değil sıfat gelir.',
    },
    {
      kind: 'error',
      prompt: 'Hangi cümle yanlıştır?',
      correct: 'She runs very fastly.',
      distractors: [
        'She runs very fast.',
        'He answered the question easily.',
        'This is an easy question.',
      ],
      explanation: '"fastly" diye bir sözcük yoktur; "fast" zaten zarftır.',
    },
    {
      kind: 'choice',
      prompt: 'Doğru cümleyi seçiniz.',
      correct: 'The teacher explained the lesson clearly.',
      distractors: [
        'The teacher explained the lesson clear.',
        'The teacher is a clearly speaker.',
        'The clearly teacher explained the lesson.',
      ],
      explanation: '"explained" fiilini niteleyen zarf "clearly" olmalıdır.',
    },
  ];
}

function generateWeek19(): RawQuestion[] {
  return [
    {
      kind: 'blank',
      prompt: 'Zaman ipucuna göre boşluğa uygun seçeneği işaretleyiniz.',
      quote: '"I ___ to the office by bus every morning."',
      correct: 'go',
      distractors: ['am going', 'went', 'have gone'],
      explanation: '"every morning" düzenli alışkanlık bildirir; Simple Present ("go") kullanılır.',
    },
    {
      kind: 'blank',
      prompt: 'Zaman ipucuna göre boşluğa uygun seçeneği işaretleyiniz.',
      quote: '"Be quiet! The baby ___ right now."',
      correct: 'is sleeping',
      distractors: ['sleeps', 'slept', 'has slept'],
      explanation: '"right now" ve "Be quiet!" şu an devam eden eylemi gösterir: Present Continuous.',
    },
    {
      kind: 'blank',
      prompt: 'Zaman ipucuna göre boşluğa uygun seçeneği işaretleyiniz.',
      quote: '"We ___ that museum three years ago."',
      correct: 'visited',
      distractors: ['have visited', 'visit', 'are visiting'],
      explanation: '"three years ago" kesin geçmiş zamandır; Simple Past ("visited") gerekir.',
    },
    {
      kind: 'blank',
      prompt: 'Zaman ipucuna göre boşluğa uygun seçeneği işaretleyiniz.',
      quote: '"She ___ in this company since 2021."',
      correct: 'has worked',
      distractors: ['worked', 'works', 'is working'],
      explanation: '"since 2021" geçmişten bugüne süren durumu anlatır; Present Perfect gerekir.',
    },
    {
      kind: 'error',
      prompt: 'Zaman uyumu açısından hangi cümle yanlıştır?',
      correct: 'They have arrived at 5 o’clock yesterday.',
      distractors: [
        'They arrived at 5 o’clock yesterday.',
        'They have just arrived.',
        'They will arrive tomorrow morning.',
      ],
      explanation: 'Kesin geçmiş zaman ifadesi ("yesterday") ile Present Perfect kullanılmaz.',
    },
    {
      kind: 'compare',
      prompt: 'Aşağıdaki (a) ve (b) cümlelerinin farkını en iyi açıklayan seçenek hangisidir?',
      compareA: 'a) "She lived in London for five years."',
      compareB: 'b) "She has lived in London for five years."',
      correct: '(a) artık Londra’da yaşamadığını, (b) hâlâ Londra’da yaşadığını belirtir.',
      distractors: [
        '(a) hâlâ orada yaşadığını, (b) oradan ayrıldığını belirtir.',
        'İki cümle de aynı anlama gelir.',
        '(b) gelecek zamanı anlatır.',
      ],
      explanation: 'Simple Past bitmiş dönemleri, Present Perfect ise bugüne uzanan durumları anlatır.',
    },
    {
      kind: 'blank',
      prompt: 'Zaman ipucuna göre boşluğa uygun seçeneği işaretleyiniz.',
      quote: '"While I ___ home, it started to rain."',
      correct: 'was walking',
      distractors: ['walk', 'have walked', 'will walk'],
      explanation: 'Geçmişte başka bir olay ("started") olurken devam eden eylem Past Continuous olur.',
    },
    {
      kind: 'choice',
      prompt: 'Zaman zarfı – zaman eşleştirmelerinden hangisi tamamen doğrudur?',
      correct: 'every day → Geniş / now → Şimdiki / yesterday → Simple Past',
      distractors: [
        'every day → Şimdiki / now → Simple Past / yesterday → Present Perfect',
        'yesterday → Present Perfect / since 2020 → Simple Past / now → Geniş',
        'ago → Present Perfect / right now → Simple Past / always → Gelecek',
      ],
      explanation: 'Her zaman zarfı kendi zaman kipiyle uyumlu kullanılmalıdır.',
    },
  ];
}

function generateWeek20(rng: () => number): RawQuestion[] {
  const j = pick(JOBS, rng);
  const t = pick(THINGS, rng);
  return [
    {
      kind: 'blank',
      prompt: 'Boşluğa gelecek uygun ilgi zamirini seçiniz.',
      quote: `"The woman ___ lives next door is ${j.art} ${j.en}."`,
      correct: 'who',
      distractors: ['which', 'where', 'what'],
      explanation: 'İnsanları niteleyen özne sıfat cümlesinde "who" (veya "that") kullanılır.',
    },
    {
      kind: 'blank',
      prompt: 'Boşluğa gelecek uygun ilgi zamirini seçiniz.',
      quote: `"The ${t.en} ___ is on the table is mine."`,
      correct: 'which',
      distractors: ['who', 'whom', 'where'],
      explanation: 'Nesneleri niteleyen sıfat cümlesinde "which" (veya "that") kullanılır.',
    },
    {
      kind: 'error',
      prompt: 'Hangi cümle yanlıştır?',
      correct: 'The doctor which helped us was very kind.',
      distractors: [
        'The doctor who helped us was very kind.',
        'The bus which goes to the center is full.',
        'Students that study regularly succeed.',
      ],
      explanation: 'İnsanlar için "which" değil "who" veya "that" kullanılmalıdır.',
    },
    {
      kind: 'choice',
      prompt: 'Özne sıfat cümlesinde (Subject Relative Clause) hangi cümle doğrudur?',
      correct: 'I know a person who speaks four languages.',
      distractors: [
        'I know a person who he speaks four languages.',
        'I know a person speaks four languages.',
        'I know a person which speaks four languages.',
      ],
      explanation: 'Özne konumundaki "who" atılmaz ve arkasına ikinci bir zamir ("he") konmaz.',
    },
    {
      kind: 'transform',
      prompt: 'İki cümleyi özne sıfat cümlesiyle birleştiriniz.',
      quote: '"The man is my uncle. He called you."',
      correct: 'The man who called you is my uncle.',
      distractors: [
        'The man who he called you is my uncle.',
        'The man which called you is my uncle.',
        'The man called you who is my uncle.',
      ],
      explanation: '"He" yerine "who" getirilerek niteleyen cümle "The man" isminin hemen arkasına eklenir.',
    },
    {
      kind: 'blank',
      prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
      quote: '"People ___ exercise regularly feel healthier."',
      correct: 'who',
      distractors: ['which', 'whose', 'what'],
      explanation: '"People" çoğul insan öznesidir; "who" ile nitelenir.',
    },
    {
      kind: 'error',
      prompt: 'Hangi cümle yanlıştır?',
      correct: 'The car that it broke down is red.',
      distractors: [
        'The car that broke down is red.',
        'The teacher who teaches us is patient.',
        'The phone which rang belongs to Ali.',
      ],
      explanation: '"that" zaten özne görevindedir; arkasından tekrar "it" öznesi yazılmaz.',
    },
    {
      kind: 'choice',
      prompt: '"Bize yardım eden öğrenci" ifadesinin doğru İngilizcesi hangisidir?',
      correct: 'the student who helped us',
      distractors: [
        'the student which helped us',
        'the who helped us student',
        'the student helped who us',
      ],
      explanation: 'İngilizcede sıfat cümlesi Türkçenin aksine nitelediği isimden sonra gelir.',
    },
  ];
}

function generateWeek21(): RawQuestion[] {
  return [
    {
      kind: 'choice',
      prompt: 'Nesne sıfat cümlesinde bağlacın düşürülebildiği doğru cümle hangisidir?',
      correct: 'The book I bought yesterday is very useful.',
      distractors: [
        'The book I bought it yesterday is very useful.',
        'The man lives next door is my friend.',
        'The bus goes to Kadıköy is late.',
      ],
      explanation: '"which/that" nesne konumundaysa ("I bought") düşürülebilir ve cümle sonunda tekrar "it" konmaz.',
    },
    {
      kind: 'error',
      prompt: 'Hangi cümle yanlıştır?',
      correct: 'The movie that we watched it was exciting.',
      distractors: [
        'The movie that we watched was exciting.',
        'The movie we watched was exciting.',
        'The friend (who) I met was very polite.',
      ],
      explanation: 'Nesne sıfat cümlesinde "that" nesneyi zaten karşılar; ayrıca "it" eklenmez.',
    },
    {
      kind: 'compare',
      prompt: 'Aşağıdaki (a) ve (b) cümlelerinin yapısal farkını en iyi açıklayan seçenek hangisidir?',
      compareA: 'a) "The student who called me is here."',
      compareB: 'b) "The student (who) I called is here."',
      correct: '(a) özne sıfat cümlesidir ("who" atılamaz); (b) nesne sıfat cümlesidir ("who" atılabilir).',
      distractors: [
        'İki cümlede de "who" mutlaka atılmalıdır.',
        '(a) cümlesinde arayan kişi "ben", (b) cümlesinde "öğrenci"dir.',
        '(b) cümlesi dilbilgisi açısından yanlıştır.',
      ],
      explanation: 'Bağlaçtan sonra doğrudan fiil geliyorsa özne (atılamaz), yeni bir özne geliyorsa nesne (atılabilir) cümlesidir.',
    },
    {
      kind: 'transform',
      prompt: 'İki cümleyi nesne sıfat cümlesiyle birleştiriniz.',
      quote: '"This is the song. I like it most."',
      correct: 'This is the song (that) I like most.',
      distractors: [
        'This is the song that I like it most.',
        'This is the song who I like most.',
        'This is the song I like most it.',
      ],
      explanation: '"it" nesnesi kaldırılır ve yerine isteğe bağlı "that/which" kullanılır.',
    },
    {
      kind: 'blank',
      prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
      quote: '"The cake ___ my mother baked smells wonderful."',
      correct: 'which',
      distractors: ['who', 'where', 'what'],
      explanation: 'Nesne ("the cake") cansız olduğu için "which" veya "that" (ya da boş) kullanılır.',
    },
    {
      kind: 'choice',
      prompt: '"Dün tanıştığımız öğretmen" ifadesinin doğru İngilizcesi hangisidir?',
      correct: 'the teacher we met yesterday',
      distractors: [
        'the teacher which we met yesterday',
        'the teacher we met him yesterday',
        'the we met yesterday teacher',
      ],
      explanation: 'Nesne sıfat cümlesinde "who/that" atılabilir ve "him" tekrar edilmez.',
    },
    {
      kind: 'error',
      prompt: 'Hangi cümle yanlıştır?',
      correct: 'The person who I spoke to him was helpful.',
      distractors: [
        'The person who I spoke to was helpful.',
        'The person I spoke to was helpful.',
        'The bag she carries is heavy.',
      ],
      explanation: 'Nesne ("who") başa taşındığı için "to" sonrasında tekrar "him" yazılmaz.',
    },
    {
      kind: 'choice',
      prompt: 'Hangi cümlede ilgi zamiri (who/which/that) KESİNLİKLE atılamaz?',
      correct: 'The train that arrives at 8 is fast.',
      distractors: [
        'The train that we took was fast.',
        'The letter that she wrote was clear.',
        'The coat that he bought is warm.',
      ],
      explanation: '"that arrives" özne sıfat cümlesidir; özne konumundaki bağlaç düşürülemez.',
    },
  ];
}

function generateWeek22(): RawQuestion[] {
  return [
    {
      kind: 'blank',
      prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
      quote: '"The city ___ I was born is very peaceful."',
      correct: 'where',
      distractors: ['who', 'which', 'what'],
      explanation: 'Bir yerin içinde gerçekleşen olayı nitelemek için "where" kullanılır.',
    },
    {
      kind: 'choice',
      prompt: 'İsim cümlesi + sıfat cümlesi birleşimi doğru olan seçenek hangisidir?',
      correct: 'The tea that is on the desk is cold.',
      distractors: [
        'The tea that on the desk is cold.',
        'The tea that is on the desk cold.',
        'The tea who is on the desk is cold.',
      ],
      explanation: 'Hem yan cümlenin ("is on the desk") hem ana cümlenin ("is cold") kendi fiili bulunmalıdır.',
    },
    {
      kind: 'error',
      prompt: 'Hangi cümle yanlıştır?',
      correct: 'The girl who smiling is my sister.',
      distractors: [
        'The girl who is smiling is my sister.',
        'The girl smiling is my sister.',
        'The house where we live is small.',
      ],
      explanation: '"who" kullanıldıysa yardımcı fiil "is" de bulunmalıdır ("who is smiling").',
    },
    {
      kind: 'blank',
      prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
      quote: '"The restaurant ___ serves fresh soup is near the square."',
      correct: 'which',
      distractors: ['where', 'who', 'when'],
      explanation: 'Boşluktan sonra doğrudan fiil ("serves") geldiği için yer değil özne bağlacı "which / that" gerekir.',
    },
    {
      kind: 'compare',
      prompt: 'Aşağıdaki (a) ve (b) cümlelerinde "where" ve "which" farkını en iyi açıklayan seçenek hangisidir?',
      compareA: 'a) "This is the park where we walk."',
      compareB: 'b) "This is the park which has a lake."',
      correct: '(a) parkta yapılan eylemi (yer), (b) parkın kendi özelliğini (özne) niteler.',
      distractors: [
        'İki cümlede de yalnızca "where" kullanılmalıdır.',
        '(b) cümlesi yanlıştır çünkü park bir yerdir.',
        '(a) cümlesinde "which" tek başına aynı görevi görür.',
      ],
      explanation: 'Yer adından sonra tam cümle ("we walk") varsa "where", doğrudan fiil ("has") varsa "which/that" kullanılır.',
    },
    {
      kind: 'transform',
      prompt: 'İki cümleyi tek bir isim + sıfat cümlesinde birleştiriniz.',
      quote: '"The café is closed today. We always meet there."',
      correct: 'The café where we always meet is closed today.',
      distractors: [
        'The café where we always meet there is closed today.',
        'The café which we always meet is closed today.',
        'The café who we always meet is closed today.',
      ],
      explanation: '"where" zaten "there" (orada) anlamını içerdiği için "there" tekrar yazılmaz.',
    },
    {
      kind: 'blank',
      prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
      quote: '"The book that is in my bag ___ very interesting."',
      correct: 'is',
      distractors: ['are', 'be', 'do'],
      explanation: 'Ana özne tekil ("The book") olduğu için ana fiil "is" olur.',
    },
    {
      kind: 'error',
      prompt: 'Hangi cümle yanlıştır?',
      correct: 'The hotel where we stayed there was clean.',
      distractors: [
        'The hotel where we stayed was clean.',
        'The hotel which we booked was clean.',
        'The man who is at the door is our neighbor.',
      ],
      explanation: '"where" ile birlikte cümle içinde tekrar "there" kullanılmaz.',
    },
  ];
}

function generateWeek23(): RawQuestion[] {
  return [
    {
      kind: 'blank',
      prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
      quote: '"I will text you when I ___ home."',
      correct: 'arrive',
      distractors: ['will arrive', 'arrived', 'am arrive'],
      explanation: '"when / as soon as / until" zaman yan cümlesinde gelecek anlamı için "will" değil geniş zaman kullanılır.',
    },
    {
      kind: 'error',
      prompt: 'Hangi cümle yanlıştır?',
      correct: 'Wait here until the bus will come.',
      distractors: [
        'Wait here until the bus comes.',
        'It might rain when we go out.',
        'As soon as she finishes, she will call us.',
      ],
      explanation: '"until" yan cümlesinde "will" kullanılmaz; "comes" gerekir.',
    },
    {
      kind: 'blank',
      prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
      quote: '"Take an umbrella; it ___ rain this afternoon."',
      correct: 'might',
      distractors: ['must to', 'is', 'does'],
      explanation: 'Zayıf/belirsiz olasılık bildirmek için "may / might + V1" kullanılır.',
    },
    {
      kind: 'compare',
      prompt: 'Aşağıdaki (a) ve (b) cümlelerinin farkını en iyi açıklayan seçenek hangisidir?',
      compareA: 'a) "He will join the meeting."',
      compareB: 'b) "He might join the meeting."',
      correct: '(a) kesin/net gelecek beklentisini, (b) ise belirsiz olasılığı ifade eder.',
      distractors: [
        '(a) geçmiş zaman, (b) şimdiki zamandır.',
        '(b) zorunluluk bildirir.',
        'İki cümle aynı kesinlik derecesindedir.',
      ],
      explanation: '"will" güçlü gelecek öngörüsü/kararı, "may / might" ise olasılık bildirir.',
    },
    {
      kind: 'choice',
      prompt: 'Zaman bağlacı + gelecek zaman uyumu doğru olan cümleyi seçiniz.',
      correct: 'As soon as the rain stops, we will go for a walk.',
      distractors: [
        'As soon as the rain will stop, we will go for a walk.',
        'As soon as the rain stops, we go will for a walk.',
        'As soon as the rain stopped, we will go for a walk.',
      ],
      explanation: '"As soon as" yan cümlesi geniş zaman ("stops"), ana cümle ise "will + V1" olur.',
    },
    {
      kind: 'blank',
      prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
      quote: '"Don’t leave the room ___ I return."',
      correct: 'until',
      distractors: ['since', 'ago', 'during'],
      explanation: '"-e kadar" anlamını veren zaman bağlacı "until"dir.',
    },
    {
      kind: 'error',
      prompt: 'Hangi cümle yanlıştır?',
      correct: 'She may comes with us later.',
      distractors: [
        'She may come with us later.',
        'We will start when everyone is ready.',
        'They might visit us next weekend.',
      ],
      explanation: '"may / might" sonrasında fiil yalın halde ("come") kullanılır, "-s" almaz.',
    },
    {
      kind: 'blank',
      prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
      quote: '"When the bell ___, the exam will end."',
      correct: 'rings',
      distractors: ['will ring', 'rang', 'ringing'],
      explanation: '"When" yan cümlesinde tekil özne ("the bell") ile geniş zaman ("rings") kullanılır.',
    },
  ];
}

function generateWeek24(): RawQuestion[] {
  return [
    {
      kind: 'blank',
      prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
      quote: '"After this course, you ___ speak English more confidently."',
      correct: 'will be able to',
      distractors: ['will can', 'can to', 'be able to'],
      explanation: '"will" ile "can" yan yana kullanılmaz; gelecek yetenek için "will be able to" gerekir.',
    },
    {
      kind: 'blank',
      prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
      quote: '"Ankara is ___ than Izmir in winter."',
      correct: 'colder',
      distractors: ['more cold', 'coldest', 'the colder'],
      explanation: 'Tek heceli sıfatlarda karşılaştırma "-er + than" ile yapılır ("colder than").',
    },
    {
      kind: 'blank',
      prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
      quote: '"This is ___ important lesson in the unit."',
      correct: 'the most',
      distractors: ['more', 'most', 'the more'],
      explanation: 'Uzun sıfatların üstünlük derecesi "the most + sıfat" ile kurulur.',
    },
    {
      kind: 'error',
      prompt: 'Hangi cümle yanlıştır?',
      correct: 'She will can solve the problem tomorrow.',
      distractors: [
        'She will be able to solve the problem tomorrow.',
        'He could swim when he was six.',
        'This book is better than the old one.',
      ],
      explanation: '"will can" yanlıştır; yerine "will be able to" kullanılır.',
    },
    {
      kind: 'choice',
      prompt: 'Düzensiz karşılaştırma (İsm-i Tafdil) sıfatları hangi seçenekte doğrudur?',
      correct: 'good → better → the best / bad → worse → the worst',
      distractors: [
        'good → gooder → the goodest / bad → badder → the baddest',
        'good → more good → the most good / bad → worser → the worsest',
        'good → best → the better / bad → worst → the worse',
      ],
      explanation: '"good" ve "bad" düzensiz sıfatlardır.',
    },
    {
      kind: 'compare',
      prompt: 'Aşağıdaki (a) ve (b) cümlelerinin farkını en iyi açıklayan seçenek hangisidir?',
      compareA: 'a) "I could run fast when I was young."',
      compareB: 'b) "I was able to catch the last train yesterday."',
      correct: '(a) geçmişteki genel yeteneği, (b) geçmişte tek bir seferde başarılan eylemi vurgular.',
      distractors: [
        '(a) gelecek zaman, (b) şimdiki zamandır.',
        '(b) cümlesi olumsuz anlam taşır.',
        'İkisi de yalnızca şimdiki zaman için kullanılır.',
      ],
      explanation: 'Geçmişteki genel beceride "could", belirli bir olayda başarıyı anlatırken "was/were able to" tercih edilir.',
    },
    {
      kind: 'error',
      prompt: 'Hangi cümle yanlıştır?',
      correct: 'My bag is more heavier than yours.',
      distractors: [
        'My bag is heavier than yours.',
        'This chair is more comfortable than that one.',
        'Mount Everest is the highest mountain.',
      ],
      explanation: '"more" ve "-er" aynı sıfatta birlikte kullanılmaz ("heavier than").',
    },
    {
      kind: 'blank',
      prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
      quote: '"Today is ___ day of the year."',
      correct: 'the hottest',
      distractors: ['hottest', 'hotter', 'the most hot'],
      explanation: 'Üstünlük (Superlative) yapısında "the + sıfat-est" kullanılır ("the hottest").',
    },
  ];
}

function generateWeek25(): RawQuestion[] {
  return [
    {
      kind: 'blank',
      prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
      quote: '"If it ___ tomorrow, we will stay at home."',
      correct: 'rains',
      distractors: ['will rain', 'rained', 'raining'],
      explanation: 'Type 1 şart cümlesinde "If" yan cümlesi geniş zaman ("rains"), ana cümle "will + V1" olur.',
    },
    {
      kind: 'blank',
      prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
      quote: '"If I had more free time, I ___ learn Arabic too."',
      correct: 'would',
      distractors: ['will', 'am', 'did'],
      explanation: 'Type 2 (hayali şimdiki durum) şart cümlesinde "If + V2, ... would + V1" kullanılır.',
    },
    {
      kind: 'error',
      prompt: 'Hangi cümle yanlıştır?',
      correct: 'If you will study hard, you will pass.',
      distractors: [
        'If you study hard, you will pass.',
        'If I were you, I would take that offer.',
        'If you heat ice, it melts.',
      ],
      explanation: 'Şart yan cümlesinde ("If ...") gelecek anlamı için "will" kullanılmaz.',
    },
    {
      kind: 'compare',
      prompt: 'Aşağıdaki (a) ve (b) şart cümlelerinin farkını en iyi açıklayan seçenek hangisidir?',
      compareA: 'a) "If I have time, I will visit you."',
      compareB: 'b) "If I had time, I would visit you."',
      correct: '(a) gerçekleşmesi mümkün gerçek olasılığı, (b) şu an zamanı olmadığını (hayali durumu) anlatır.',
      distractors: [
        '(a) hayali, (b) gerçek gelecek planıdır.',
        '(b) dün yaşanan bir olayı anlatır.',
        'İki cümle arasında anlam farkı yoktur.',
      ],
      explanation: 'Type 1 mümkün durumları, Type 2 ise şu anki gerçeğin tersi olan varsayımları anlatır.',
    },
    {
      kind: 'choice',
      prompt: 'Doğru Type 2 şart cümlesini seçiniz.',
      correct: 'If I were you, I would read every day.',
      distractors: [
        'If I am you, I would read every day.',
        'If I were you, I will read every day.',
        'If I would be you, I read every day.',
      ],
      explanation: 'Tavsiye veren Type 2 kalıbı "If I were you, I would + V1" şeklindedir.',
    },
    {
      kind: 'blank',
      prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
      quote: '"If you don’t hurry, you ___ the bus."',
      correct: 'will miss',
      distractors: ['would miss', 'missed', 'missing'],
      explanation: '"If + don’t hurry" (Type 1) ana cümlede "will + V1" ister.',
    },
    {
      kind: 'transform',
      prompt: 'Aşağıdaki cümleyi "unless" (-medikçe) ile aynı anlamda kurunuz.',
      quote: '"If you don’t practice, you won’t improve."',
      correct: 'Unless you practice, you won’t improve.',
      distractors: [
        'Unless you don’t practice, you won’t improve.',
        'Unless you will practice, you won’t improve.',
        'Unless you practiced, you won’t improve.',
      ],
      explanation: '"unless" = "if ... not" anlamındadır; yan cümlesi olumlu kurulur.',
    },
    {
      kind: 'error',
      prompt: 'Hangi cümle yanlıştır?',
      correct: 'If she knew the answer, she will tell us.',
      distractors: [
        'If she knew the answer, she would tell us.',
        'If she knows the answer, she will tell us.',
        'If you mix blue and yellow, you get green.',
      ],
      explanation: '"If + V2" (knew) Type 2’dir; ana cümlede "will" değil "would" kullanılmalıdır.',
    },
  ];
}

// ---------- 2. KUR GENERATORS (WEEKS 26..50) ----------

function generateKur2Week(week: number, rng: () => number): RawQuestion[] {
  const v = pick(VERBS.filter((x) => x.irregular && x.v3 !== x.v1), rng);

  switch (week) {
    case 26: // "as" Kullanımı
      return [
        {
          kind: 'blank',
          prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
          quote: '"He works ___ a civil engineer in Bursa."',
          correct: 'as',
          distractors: ['like', 'for', 'so'],
          explanation: 'Gerçek meslek veya görev belirtirken "as + meslek" (-olarak) kullanılır.',
        },
        {
          kind: 'blank',
          prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
          quote: '"This suitcase is not ___ heavy ___ that one."',
          correct: 'as / as',
          distractors: ['so / than', 'as / than', 'more / as'],
          explanation: 'Eşitlik karşılaştırması "as + sıfat + as" kalıbıyla kurulur.',
        },
        {
          kind: 'compare',
          prompt: 'Aşağıdaki (a) ve (b) cümlelerindeki "as" sözcüğünün anlam farkı nedir?',
          compareA: 'a) "As it was raining, we stayed inside."',
          compareB: 'b) "As I was walking home, I met Ali."',
          correct: '(a) "çünkü / -dığı için" (sebep), (b) "-iken" (zaman) anlamındadır.',
          distractors: [
            '(a) "-olarak", (b) "kadar" anlamındadır.',
            'İki cümlede de "as" sebep bildirir.',
            '(a) zaman, (b) sebep bildirir.',
          ],
          explanation: '"as" bağlama göre sebep ("çünkü"), zaman ("-iken") veya görev ("-olarak") anlamı taşır.',
        },
        {
          kind: 'error',
          prompt: 'Hangi cümle yanlıştır?',
          correct: 'She is as taller as her brother.',
          distractors: [
            'She is as tall as her brother.',
            'As a student, you should read daily.',
            'As he was tired, he went to bed early.',
          ],
          explanation: '"as ... as" arasında sıfatın yalın hali ("tall") kullanılır, "-er" eklenmez.',
        },
        {
          kind: 'choice',
          prompt: '"Müdür olarak konuşuyor." cümlesinin doğru İngilizcesi hangisidir?',
          correct: 'He is speaking as the manager.',
          distractors: [
            'He is speaking like the manager.',
            'He is speaking so the manager.',
            'He is speaking than the manager.',
          ],
          explanation: 'Kişinin gerçek sıfatı/görevi "as" ile, benzetme ise "like" ile verilir.',
        },
        {
          kind: 'blank',
          prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
          quote: '"Please do it ___ I showed you."',
          correct: 'as',
          distractors: ['than', 'which', 'whom'],
          explanation: '"-dığı gibi" anlamında cümle önünde "as" kullanılır.',
        },
      ];

    case 27: // "-meli / -malı" Kullanımı
      return [
        {
          kind: 'blank',
          prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
          quote: '"You look tired; you ___ get some rest."',
          correct: 'should',
          distractors: ['mustn’t', 'have', 'ought'],
          explanation: 'Tavsiye ve öneri verirken "should + yalın fiil" kullanılır.',
        },
        {
          kind: 'compare',
          prompt: 'Aşağıdaki (a) ve (b) cümlelerinin farkını en iyi açıklayan seçenek hangisidir?',
          compareA: 'a) "You mustn’t park here."',
          compareB: 'b) "You don’t have to park here."',
          correct: '(a) kesin yasak bildirir; (b) zorunluluk olmadığını (istersen park edebilirsin) bildirir.',
          distractors: [
            'İki cümle de yasak bildirir.',
            '(a) zorunluluk yok, (b) kesin yasak demektir.',
            '(b) geçmiş zaman cümlesidir.',
          ],
          explanation: '"mustn’t" = yasak, "don’t have to" = gerek yok/zorunlu değilsin anlamındadır.',
        },
        {
          kind: 'error',
          prompt: 'Hangi cümle yanlıştır?',
          correct: 'She should to drink more water.',
          distractors: [
            'She should drink more water.',
            'We have to wear a seatbelt.',
            'He had to work late yesterday.',
          ],
          explanation: '"should" sonrasında "to" kullanılmaz; doğrudan yalın fiil gelir.',
        },
        {
          kind: 'blank',
          prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
          quote: '"Yesterday I ___ wake up at 5 am for my flight."',
          correct: 'had to',
          distractors: ['must', 'musted', 'should to'],
          explanation: '"must" fiilinin geçmiş zamanı yoktur; geçmişteki zorunluluk için "had to" kullanılır.',
        },
        {
          kind: 'choice',
          prompt: 'Dış kural/mecburiyet ifade eden doğru cümle hangisidir?',
          correct: 'Students have to bring their ID cards to the exam.',
          distractors: [
            'Students has to bring their ID cards to the exam.',
            'Students must to bring their ID cards to the exam.',
            'Students having to bring their ID cards to the exam.',
          ],
          explanation: '"have to + V1" kural ve dış kaynaklı zorunlulukları ifade eder.',
        },
        {
          kind: 'blank',
          prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
          quote: '"Tomorrow is Sunday, so I ___ go to work."',
          correct: 'don’t have to',
          distractors: ['mustn’t', 'shouldn’t to', 'haven’t'],
          explanation: 'Pazar günü işe gitmeye gerek olmadığını anlatmak için "don’t have to" gerekir.',
        },
      ];

    case 28: // Present Perfect Continuous ve "ever"
      return [
        {
          kind: 'blank',
          prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
          quote: '"I ___ studying English for two hours."',
          correct: 'have been',
          distractors: ['am', 'was', 'has been'],
          explanation: 'Geçmişte başlayıp hâlâ süren eylemin sürekliliği "have/has been + V-ing" ile anlatılır.',
        },
        {
          kind: 'choice',
          prompt: '"ever" kullanımı doğru olan deneyim sorusu hangisidir?',
          correct: 'Have you ever been to Bursa?',
          distractors: [
            'Did you ever went to Bursa?',
            'Have you ever be to Bursa?',
            'Are you ever been to Bursa?',
          ],
          explanation: 'Hayat boyu deneyimi sorarken "Have you ever + V3?" kalıbı kullanılır.',
        },
        {
          kind: 'error',
          prompt: 'Hangi cümle yanlıştır?',
          correct: 'It is raining since 8 o’clock this morning.',
          distractors: [
            'It has been raining since 8 o’clock this morning.',
            'She has been waiting for thirty minutes.',
            'Have you ever tried Turkish coffee?',
          ],
          explanation: '"since" ile başlayan süreçlerde Present Continuous değil Present Perfect Continuous kullanılır.',
        },
        {
          kind: 'blank',
          prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
          quote: '"How long ___ she been working here?"',
          correct: 'has',
          distractors: ['have', 'is', 'did'],
          explanation: '"she" tekil öznesiyle Present Perfect Continuous sorusu "has ... been + V-ing" olur.',
        },
        {
          kind: 'compare',
          prompt: 'Aşağıdaki (a) ve (b) cümlelerinin farkını en iyi açıklayan seçenek hangisidir?',
          compareA: 'a) "I have painted the room."',
          compareB: 'b) "I have been painting the room."',
          correct: '(a) işin tamamlandığını (sonucu), (b) eylemin devam eden sürecini vurgular.',
          distractors: [
            '(a) işin bitmediğini, (b) bittiğini anlatır.',
            '(a) geçmiş, (b) gelecek zamandır.',
            'İkisi arasında hiçbir vurgu farkı yoktur.',
          ],
          explanation: 'Present Perfect sonucu, Present Perfect Continuous ise harcanan süreci vurgular.',
        },
        {
          kind: 'blank',
          prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
          quote: '"This is the best book I have ___ read."',
          correct: 'ever',
          distractors: ['never', 'yet', 'ago'],
          explanation: 'Üstünlük (the best) kalıbıyla "şimdiye kadar" anlamında "ever" kullanılır.',
        },
      ];

    case 29: // Edilgen Fiiller (Passive Voice)
      return [
        {
          kind: 'transform',
          prompt: 'Aşağıdaki cümleyi edilgen (Passive) yapıya çeviriniz.',
          quote: '"People speak English all over the world."',
          correct: 'English is spoken all over the world.',
          distractors: [
            'English is spoke all over the world.',
            'English speaks all over the world.',
            'English was spoken all over the world.',
          ],
          explanation: 'Geniş zaman edilgen yapı "am / is / are + V3" (is spoken) ile kurulur.',
        },
        {
          kind: 'transform',
          prompt: 'Aşağıdaki cümleyi edilgen (Passive) yapıya çeviriniz.',
          quote: '"They built the bridge in 1995."',
          correct: 'The bridge was built in 1995.',
          distractors: [
            'The bridge is built in 1995.',
            'The bridge was build in 1995.',
            'The bridge were built in 1995.',
          ],
          explanation: 'Geçmiş zaman edilgen yapı tekil öznede "was + V3" (was built) olur.',
        },
        {
          kind: 'blank',
          prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
          quote: '"The emails will ___ sent this afternoon."',
          correct: 'be',
          distractors: ['is', 'are', 'been'],
          explanation: 'Gelecek zaman edilgen yapı "will be + V3" şeklindedir.',
        },
        {
          kind: 'error',
          prompt: 'Hangi cümle yanlıştır?',
          correct: 'The letter was wrote yesterday.',
          distractors: [
            'The letter was written yesterday.',
            'The room is cleaned every day.',
            'The package has been delivered.',
          ],
          explanation: 'Edilgen yapıda V2 ("wrote") değil V3 ("written") kullanılır.',
        },
        {
          kind: 'choice',
          prompt: 'Doğru edilgen (Passive) cümleyi seçiniz.',
          correct: 'This house was designed by a famous architect.',
          distractors: [
            'This house designed by a famous architect.',
            'This house was designing by a famous architect.',
            'This house is design by a famous architect.',
          ],
          explanation: 'Eylemi yapan kişi "by ..." ile belirtilir ve fiil "be + V3" olur.',
        },
        {
          kind: 'blank',
          prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
          quote: `"${v.obj[0].toUpperCase() + v.obj.slice(1)} has been ___." (${v.v1})`,
          correct: v.v3,
          distractors: [v.v2 !== v.v3 ? v.v2 : v.v1, v.v1, v.ving],
          explanation: 'Present Perfect edilgen yapıda "has/have been + V3" kullanılır.',
        },
      ];

    case 30: // "-er" Eki ve "-ing" Eki
      return [
        {
          kind: 'choice',
          prompt: 'Fiilden o işi yapan kişiyi türeten "-er" eşleştirmelerinden hangisi doğrudur?',
          correct: 'teach → teacher / write → writer / drive → driver',
          distractors: [
            'teach → teaching / write → writing / drive → driving',
            'teach → teached / write → wroter / drive → drover',
            'teach → teacherly / write → writely / drive → driverly',
          ],
          explanation: 'Fiil köküne eklenen "-er" eylemi yapan kişiyi veya aracı belirtir.',
        },
        {
          kind: 'blank',
          prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
          quote: '"The documentary was very ___, so I was really ___."',
          correct: 'interesting / interested',
          distractors: ['interested / interesting', 'interesting / interesting', 'interested / interested'],
          explanation: 'Etkiyi yaratan şey "-ing" (interesting), o duyguyu hisseden kişi "-ed" (interested) alır.',
        },
        {
          kind: 'error',
          prompt: 'Hangi cümle yanlıştır?',
          correct: 'I am very boring in this long meeting.',
          distractors: [
            'I am very bored in this long meeting.',
            'This long meeting is very boring.',
            'She is a talented writer.',
          ],
          explanation: 'Kişinin sıkıldığını anlatmak için "boring" (sıkıcı) değil "bored" (sıkılmış) gerekir.',
        },
        {
          kind: 'compare',
          prompt: 'Aşağıdaki (a) ve (b) cümlelerinin farkını en iyi açıklayan seçenek hangisidir?',
          compareA: 'a) "The walk was tiring."',
          compareB: 'b) "The walkers were tired."',
          correct: '(a) yürüyüşün yorucu olduğunu, (b) yürüyenlerin yorulduğunu anlatır.',
          distractors: [
            '(a) ve (b) aynı anlamdadır.',
            '(a) yürüyüşün bittiğini, (b) başlayacağını anlatır.',
            '(b) cümlesi yanlıştır.',
          ],
          explanation: '"-ing" sıfatı niteliği/etkiyi, "-ed" sıfatı ise etkilenen kişinin hissini belirtir.',
        },
        {
          kind: 'blank',
          prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
          quote: '"___ a foreign language opens new doors."',
          correct: 'Learning',
          distractors: ['Learner', 'Learned', 'Learn'],
          explanation: 'Eylem ismi (Gerund) özne olarak kullanıldığında "-ing" eki alır.',
        },
        {
          kind: 'choice',
          prompt: '"printer, cooker, speaker" sözcüklerindeki "-er" eki ne bildirir?',
          correct: 'O eylemi gerçekleştiren aleti / aracı',
          distractors: [
            'Geçmiş zaman kipini',
            'Sıfat karşılaştırmasını',
            'Çoğul anlamını',
          ],
          explanation: '"-er" eki insan dışında belirli bir işi yapan cihazları da adlandırır.',
        },
      ];

    case 31: // "-ing" Ekinin Zarf Anlamı ve Sayılar
      return [
        {
          kind: 'choice',
          prompt: '"-ing" ekinin "-erek / -arak" zarf anlamıyla kullanıldığı cümle hangisidir?',
          correct: 'She walked out of the room smiling.',
          distractors: [
            'She is smiling at the camera.',
            'Smiling is contagious.',
            'She has a smiling face.',
          ],
          explanation: '"walked out smiling" (gülümseyerek çıktı) ifadesinde "-ing" zarf-fiil görevindedir.',
        },
        {
          kind: 'blank',
          prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
          quote: '"___ carefully, the students took notes."',
          correct: 'Listening',
          distractors: ['Listened', 'Listen', 'To listening'],
          explanation: 'Aynı anda yapılan eylemi "-erek/-arak" şeklinde bağlamak için cümle başında "V-ing" kullanılır.',
        },
        {
          kind: 'choice',
          prompt: 'Sıra sayıları (Ordinal Numbers) hangi seçenekte tamamen doğru yazılmıştır?',
          correct: '1st (first) – 2nd (second) – 3rd (third) – 5th (fifth)',
          distractors: [
            '1st (oneth) – 2nd (twoth) – 3rd (threeth) – 5th (fiveth)',
            '1th (first) – 2th (second) – 3th (third) – 5th (fifth)',
            '1st (first) – 2nd (second) – 3rd (third) – 5th (fiveth)',
          ],
          explanation: 'first, second, third ve fifth yazımları özel kurallara sahiptir.',
        },
        {
          kind: 'blank',
          prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
          quote: '"He finished the race in ___ place." (üçüncü)',
          correct: 'third',
          distractors: ['three', 'threeth', 'thirdly'],
          explanation: 'Sıralama belirtirken "three" değil sıra sayısı "third" kullanılır.',
        },
        {
          kind: 'error',
          prompt: 'Hangi cümle yanlıştır?',
          correct: 'Today is the twenty-one of May.',
          distractors: [
            'Today is the twenty-first of May.',
            'Opening the door, he greeted everyone.',
            'This is my second visit to Turkey.',
          ],
          explanation: 'Tarihlerde günler sıra sayısıyla ("the twenty-first") söylenir.',
        },
        {
          kind: 'choice',
          prompt: '"Kapıyı kapatarak dışarı çıktı." cümlesinin doğru İngilizcesi hangisidir?',
          correct: 'Closing the door, he went outside.',
          distractors: [
            'Closed the door, he went outside.',
            'Close the door, he went outside.',
            'To closing the door, he went outside.',
          ],
          explanation: 'Zarf-fiil ("-arak") anlamı cümle başında "V-ing" ile verilir.',
        },
      ];

    case 32: // "Used to" ve Past Perfect Continuous
      return [
        {
          kind: 'blank',
          prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
          quote: '"I ___ live in a small village, but now I live in the city."',
          correct: 'used to',
          distractors: ['use to', 'am used to', 'using to'],
          explanation: 'Geçmişteki eski alışkanlıklar/durumlar "used to + V1" ile ifade edilir.',
        },
        {
          kind: 'error',
          prompt: 'Hangi cümle yanlıştır?',
          correct: 'She didn’t used to drink coffee.',
          distractors: [
            'She didn’t use to drink coffee.',
            'Did you use to play football?',
            'We used to walk to school together.',
          ],
          explanation: '"didn’t" ve "Did" ile birlikte "used to" değil yalın "use to" yazılır.',
        },
        {
          kind: 'blank',
          prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
          quote: '"They ___ waiting for an hour before the train finally arrived."',
          correct: 'had been',
          distractors: ['have been', 'were been', 'are'],
          explanation: 'Geçmişteki bir olaydan ("arrived") önce süregelen eylem "had been + V-ing" ile kurulur.',
        },
        {
          kind: 'compare',
          prompt: 'Aşağıdaki (a) ve (b) cümlelerinin farkını en iyi açıklayan seçenek hangisidir?',
          compareA: 'a) "I used to wake up early."',
          compareB: 'b) "I am used to waking up early."',
          correct: '(a) eskiden erken uyandığını (artık değil), (b) erken uyanmaya alışkın olduğunu anlatır.',
          distractors: [
            'İki cümle de aynı geçmiş alışkanlığı anlatır.',
            '(a) şu an alışkın olduğunu, (b) eskiden yaptığını anlatır.',
            '(b) cümlesi "waking" yerine "wake" almalıdır.',
          ],
          explanation: '"used to + V1" geçmiş alışkanlık; "be used to + V-ing" ise bir şeye alışkın olmaktır.',
        },
        {
          kind: 'transform',
          prompt: 'Aşağıdaki cümleyi soru cümlesi haline getiriniz.',
          quote: '"He used to play the violin."',
          correct: 'Did he use to play the violin?',
          distractors: [
            'Did he used to play the violin?',
            'Used he play the violin?',
            'Was he use to play the violin?',
          ],
          explanation: '"used to" sorusu "Did + özne + use to + V1?" biçiminde kurulur.',
        },
        {
          kind: 'blank',
          prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
          quote: '"Her eyes were red because she ___ crying."',
          correct: 'had been',
          distractors: ['has been', 'is', 'had'],
          explanation: 'Geçmişteki bir sonucun ("were red") öncesinde süren nedeni Past Perfect Continuous ("had been crying") verir.',
        },
      ];

    case 33: // Rivayet Anlatımı (Reported Speech)
      return [
        {
          kind: 'transform',
          prompt: 'Aşağıdaki cümleyi dolaylı anlatıma (Reported Speech) çeviriniz.',
          quote: 'Ali said: "I am tired."',
          correct: 'Ali said that he was tired.',
          distractors: [
            'Ali said that I am tired.',
            'Ali told that he was tired.',
            'Ali said that he is tired yesterday.',
          ],
          explanation: 'Aktaran fiil geçmiş ("said") olduğunda zamir ("I→he") ve zaman ("am→was") bir derece geçmişe kayar.',
        },
        {
          kind: 'transform',
          prompt: 'Aşağıdaki cümleyi dolaylı anlatıma çeviriniz.',
          quote: 'She said to me: "I will call you tomorrow."',
          correct: 'She told me that she would call me the next day.',
          distractors: [
            'She said me that she will call me tomorrow.',
            'She told that she would call me tomorrow.',
            'She told me that I would call you the next day.',
          ],
          explanation: '"said to me" → "told me", "will" → "would", "tomorrow" → "the next day" olur.',
        },
        {
          kind: 'error',
          prompt: 'Hangi cümle yanlıştır?',
          correct: 'He said me that he was busy.',
          distractors: [
            'He told me that he was busy.',
            'He said that he was busy.',
            'She said she could help us.',
          ],
          explanation: '"say" doğrudan kişi zamiri almaz ("said to me" veya "told me" gerekir).',
        },
        {
          kind: 'blank',
          prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
          quote: '"They told us that they ___ the project the week before."',
          correct: 'had finished',
          distractors: ['finish', 'will finish', 'are finishing'],
          explanation: 'Doğrudan cümledeki Simple Past, dolaylı anlatımda Past Perfect ("had + V3") olur.',
        },
        {
          kind: 'choice',
          prompt: 'Dolaylı anlatımda zaman kayması doğru verilen eşleştirme hangisidir?',
          correct: 'can → could / will → would / is → was',
          distractors: [
            'can → must / will → shall / is → were',
            'can → can / will → will / is → been',
            'can → had / will → did / is → has',
          ],
          explanation: 'Geçmiş aktarım fiiliyle modal ve zamanlar bir derece geçmişe çekilir.',
        },
        {
          kind: 'blank',
          prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
          quote: '"The teacher ___ the students to open their books."',
          correct: 'told',
          distractors: ['said', 'spoke', 'talked'],
          explanation: 'Emir/istek aktarımında "told + kişi + to + V1" kullanılır.',
        },
      ];

    case 34: // Ettirgenlik Kalıbı (Causative Verbs)
      return [
        {
          kind: 'blank',
          prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
          quote: '"I had my car ___ at the garage yesterday."',
          correct: 'repaired',
          distractors: ['repair', 'repairing', 'to repair'],
          explanation: 'Bir işi başkasına yaptırmak "have / get + nesne + V3" ile kurulur.',
        },
        {
          kind: 'choice',
          prompt: '"Saçını kestirdi." cümlesinin doğru İngilizcesi hangisidir?',
          correct: 'She got her hair cut.',
          distractors: [
            'She cut her hair by herself.',
            'She got her hair cutting.',
            'She had cut her hair to someone.',
          ],
          explanation: '"get + nesne + V3" (got her hair cut) işi berbere/kuaföre yaptırdığını gösterir.',
        },
        {
          kind: 'blank',
          prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
          quote: '"The teacher made us ___ the paragraph twice."',
          correct: 'read',
          distractors: ['to read', 'reading', 'reads'],
          explanation: '"make / let + kişi + yalın fiil (V1)" yapısında "to" kullanılmaz.',
        },
        {
          kind: 'error',
          prompt: 'Hangi cümle yanlıştır?',
          correct: 'My parents didn’t let me to go out late.',
          distractors: [
            'My parents didn’t let me go out late.',
            'We had the house painted last summer.',
            'I got my brother to help me.',
          ],
          explanation: '"let + kişi + V1" kalıbında "to" kullanılmaz ("let me go").',
        },
        {
          kind: 'compare',
          prompt: 'Aşağıdaki (a) ve (b) cümlelerinin farkını en iyi açıklayan seçenek hangisidir?',
          compareA: 'a) "He washed his car."',
          compareB: 'b) "He had his car washed."',
          correct: '(a) arabayı kendisi yıkadı; (b) arabayı başkasına yıkattı.',
          distractors: [
            '(a) başkasına yıkattı, (b) kendisi yıkadı.',
            'İki cümle de aynı anlama gelir.',
            '(b) cümlesi Past Perfect zamandır.',
          ],
          explanation: 'Ettirgen "have + nesne + V3" kalıbı eylemin başkası tarafından yapıldığını anlatır.',
        },
        {
          kind: 'blank',
          prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
          quote: '"I got the technician ___ the internet connection."',
          correct: 'to fix',
          distractors: ['fix', 'fixed', 'fixing'],
          explanation: '"get + kişi + to + V1" yapısında kişi özne ise "to" gelir ("got him to fix").',
        },
      ];

    case 35: // Question Tag
      return [
        {
          kind: 'blank',
          prompt: 'Boşluğa gelecek uygun eklenti soruyu (Question Tag) seçiniz.',
          quote: '"You are a student, ___?"',
          correct: 'aren’t you',
          distractors: ['are you', 'don’t you', 'isn’t you'],
          explanation: 'Olumlu cümleye olumsuz eklenti ve aynı yardımcı fiil gelir: "aren’t you?"',
        },
        {
          kind: 'blank',
          prompt: 'Boşluğa gelecek uygun eklenti soruyu seçiniz.',
          quote: '"She doesn’t live in Ankara, ___?"',
          correct: 'does she',
          distractors: ['doesn’t she', 'is she', 'did she'],
          explanation: 'Ana cümle olumsuz ("doesn’t") olduğu için eklenti olumlu ("does she?") olur.',
        },
        {
          kind: 'blank',
          prompt: 'Boşluğa gelecek uygun eklenti soruyu seçiniz.',
          quote: '"They arrived early yesterday, ___?"',
          correct: 'didn’t they',
          distractors: ['don’t they', 'weren’t they', 'did they'],
          explanation: 'Olumlu Simple Past fiil cümlesinin eklentisi "didn’t + zamir?" olur.',
        },
        {
          kind: 'choice',
          prompt: 'Özel kural içeren "I am ..." ve "Let’s ..." eklenti soruları hangi seçenekte doğrudur?',
          correct: 'I am right, aren’t I? / Let’s go, shall we?',
          distractors: [
            'I am right, amn’t I? / Let’s go, do we?',
            'I am right, isn’t I? / Let’s go, will we?',
            'I am right, don’t I? / Let’s go, aren’t we?',
          ],
          explanation: '"I am" için eklenti "aren’t I?", "Let’s" için ise "shall we?" olarak sabittir.',
        },
        {
          kind: 'error',
          prompt: 'Hangi cümle yanlıştır?',
          correct: 'He never drinks tea, doesn’t he?',
          distractors: [
            'He never drinks tea, does he?',
            'You can swim, can’t you?',
            'She won’t be late, will she?',
          ],
          explanation: '"never" cümleyi olumsuz yaptığı için eklenti olumlu ("does he?") olmalıdır.',
        },
        {
          kind: 'blank',
          prompt: 'Boşluğa gelecek uygun eklenti soruyu seçiniz.',
          quote: '"Ali has finished the report, ___?"',
          correct: 'hasn’t he',
          distractors: ['doesn’t he', 'isn’t he', 'hasn’t Ali'],
          explanation: 'Eklenti soruda isim yerine zamir ("he") ve aynı yardımcı fiil ("hasn’t") kullanılır.',
        },
      ];

    case 36: // Kısa Cevaplar
      return [
        {
          kind: 'choice',
          prompt: '"Do you like Turkish tea?" sorusuna doğru kısa cevap hangisidir?',
          correct: 'Yes, I do.',
          distractors: ['Yes, I like.', 'Yes, I am.', 'Yes, I does.'],
          explanation: 'Kısa cevaplarda ana fiil değil sorudaki yardımcı fiil ("do") tekrar edilir.',
        },
        {
          kind: 'blank',
          prompt: 'Katılım (Ben de / Ben de değil) ifadesini doğru tamamlayınız.',
          quote: '"I love reading history books." — "___"',
          correct: 'So do I.',
          distractors: ['So am I.', 'Neither do I.', 'So I do.'],
          explanation: 'Olumlu geniş zaman fiil cümlesine "Ben de" derken "So + do + I" kullanılır.',
        },
        {
          kind: 'blank',
          prompt: 'Katılım ifadesini doğru tamamlayınız.',
          quote: '"I can’t swim in deep water." — "___"',
          correct: 'Neither can I.',
          distractors: ['So can I.', 'Neither do I.', 'Neither can’t I.'],
          explanation: 'Olumsuz cümleye katılırken "Neither + olumlu yardımcı fiil + özne" (Neither can I) kullanılır.',
        },
        {
          kind: 'error',
          prompt: 'Hangi diyalog yanlıştır?',
          correct: 'A: Are you ready? — B: Yes, I’m.',
          distractors: [
            'A: Are you ready? — B: Yes, I am.',
            'A: Are you ready? — B: No, I’m not.',
            'A: Did she call? — B: No, she didn’t.',
          ],
          explanation: 'Olumlu kısa cevaplarda kısaltma yapılmaz ("Yes, I am", "Yes, he is").',
        },
        {
          kind: 'blank',
          prompt: 'Diyaloğu uygun kısa yanıtla tamamlayınız.',
          quote: '"She was very happy yesterday." — "___"',
          correct: 'So was I.',
          distractors: ['So did I.', 'Neither was I.', 'So were I.'],
          explanation: '"was" yardımcı fiiline katılım "So was I" şeklinde kurulur.',
        },
        {
          kind: 'compare',
          prompt: 'Aşağıdaki (a) ve (b) yanıtlarının farkı nedir?',
          compareA: 'a) "I don’t like cold weather." — "Neither do I."',
          compareB: 'b) "I don’t like cold weather." — "I do."',
          correct: '(a) konuşmacıya katıldığını (ben de sevmem), (b) katılmadığını (ama ben severim) ifade eder.',
          distractors: [
            'İki yanıt da konuşmacıya katılır.',
            '(b) cümlesi dilbilgisi hatasıdır.',
            '(a) olumlu cümleye verilen cevaptır.',
          ],
          explanation: 'Olumsuz cümleye "Neither do I" katılırken, "I do" karşıt görüş bildirir.',
        },
      ];

    case 37: // Sayılamayan Kelimeler (Uncountable Nouns)
      return [
        {
          kind: 'error',
          prompt: 'Hangi cümle yanlıştır?',
          correct: 'The informations you gave me are very useful.',
          distractors: [
            'The information you gave me is very useful.',
            'Can you give me a piece of advice?',
            'There isn’t much sugar in the jar.',
          ],
          explanation: '"information" sayılamayan bir isimdir; "-s" almaz ve tekil fiil ("is") ile kullanılır.',
        },
        {
          kind: 'blank',
          prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
          quote: '"I need ___ advice about this job."',
          correct: 'some',
          distractors: ['an', 'many', 'a few'],
          explanation: '"advice" sayılamayan isimdir; "an / many / a few" yerine "some" veya "a piece of" alır.',
        },
        {
          kind: 'choice',
          prompt: 'Tamamı sayılamayan (uncountable) isimlerden oluşan grup hangisidir?',
          correct: 'advice, information, furniture, luggage',
          distractors: [
            'book, chair, advice, apple',
            'water, student, bread, car',
            'money, desk, tea, teacher',
          ],
          explanation: '"advice, information, furniture, luggage" İngilizcede sayılamayan temel isimlerdir.',
        },
        {
          kind: 'blank',
          prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
          quote: '"How ___ money do we need for the tickets?"',
          correct: 'much',
          distractors: ['many', 'few', 'a'],
          explanation: '"money" sayılamayan isim olduğu için "How much" ile sorulur.',
        },
        {
          kind: 'choice',
          prompt: 'Sayılamayan bir isme miktar birimi ekleyen doğru ifade hangisidir?',
          correct: 'two slices of bread / a cup of tea',
          distractors: [
            'two breads / a tea of cup',
            'an advice / two furnitures',
            'many waters / three advices',
          ],
          explanation: 'Sayılamayan isimler "a slice of, a cup of, a piece of" gibi birimlerle sayılır.',
        },
        {
          kind: 'blank',
          prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
          quote: '"There is only ___ milk left in the fridge."',
          correct: 'a little',
          distractors: ['a few', 'many', 'several'],
          explanation: 'Sayılamayan isimlerde "biraz" anlamı için "a little" kullanılır ("a few" sayılabilenler içindir).',
        },
      ];

    case 38: // Saatler
      return [
        {
          kind: 'choice',
          prompt: 'Saat "08:30" İngilizcede doğru olarak nasıl söylenir?',
          correct: 'It is half past eight.',
          distractors: [
            'It is half to eight.',
            'It is a quarter past eight.',
            'It is half past nine.',
          ],
          explanation: 'Buçuk saatler "half past + saat" kalıbıyla ifade edilir.',
        },
        {
          kind: 'choice',
          prompt: 'Saat "09:45" İngilizcede doğru olarak nasıl söylenir?',
          correct: 'It is a quarter to ten.',
          distractors: [
            'It is a quarter to nine.',
            'It is a quarter past ten.',
            'It is half to ten.',
          ],
          explanation: '09:45 = ona çeyrek var → "a quarter to ten".',
        },
        {
          kind: 'choice',
          prompt: 'Saat "07:15" İngilizcede doğru olarak nasıl söylenir?',
          correct: 'It is a quarter past seven.',
          distractors: [
            'It is a quarter to seven.',
            'It is half past seven.',
            'It is fifteen to seven.',
          ],
          explanation: 'Çeyrek geçelerde "a quarter past + saat" kullanılır.',
        },
        {
          kind: 'choice',
          prompt: 'Saat "04:20" İngilizcede nasıl ifade edilir?',
          correct: 'It is twenty past four.',
          distractors: [
            'It is twenty to four.',
            'It is four past twenty.',
            'It is twenty o’clock four.',
          ],
          explanation: 'Geçelerde önce dakika, sonra "past" ve saat söylenir: "twenty past four".',
        },
        {
          kind: 'choice',
          prompt: 'Saat "11:50" İngilizcede nasıl ifade edilir?',
          correct: 'It is ten to twelve.',
          distractors: [
            'It is ten to eleven.',
            'It is ten past twelve.',
            'It is fifty to twelve.',
          ],
          explanation: '11:50 = on ikiye on var → "ten to twelve".',
        },
        {
          kind: 'error',
          prompt: 'Saat kullanımında hangi cümle yanlıştır?',
          correct: 'The class starts in 9 o’clock.',
          distractors: [
            'The class starts at 9 o’clock.',
            'It is five o’clock.',
            'What time is it?',
          ],
          explanation: 'Saatlerin önünde "in" değil her zaman "at" edatı kullanılır ("at 9 o’clock").',
        },
      ];

    case 39: // "-ing" Eklerine Genel Bakış ve Şaşırma Kalıbı
      return [
        {
          kind: 'blank',
          prompt: 'Şaşırma kalıbını doğru tamamlayınız.',
          quote: '"___ a beautiful day!"',
          correct: 'What',
          distractors: ['How', 'Which', 'So'],
          explanation: 'İsim tamlaması önünde ("a beautiful day") şaşırma kalıbı "What" ile başlar.',
        },
        {
          kind: 'blank',
          prompt: 'Şaşırma kalıbını doğru tamamlayınız.',
          quote: '"___ fast he runs!"',
          correct: 'How',
          distractors: ['What', 'What a', 'Such'],
          explanation: 'Tek başına sıfat veya zarf önünde ("fast") şaşırma kalıbı "How" ile kurulur.',
        },
        {
          kind: 'error',
          prompt: 'Hangi şaşırma cümlesi yanlıştır?',
          correct: 'What a nice weather!',
          distractors: [
            'What nice weather!',
            'What a wonderful story!',
            'How kind you are!',
          ],
          explanation: '"weather" sayılamayan isim olduğu için "What" sonrası "a" almaz ("What nice weather!").',
        },
        {
          kind: 'blank',
          prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
          quote: '"Thank you for ___ me with my homework."',
          correct: 'helping',
          distractors: ['help', 'to help', 'helped'],
          explanation: 'Edatlardan ("for, in, at, about, of") sonra gelen fiil daima "-ing" (Gerund) alır.',
        },
        {
          kind: 'compare',
          prompt: 'Aşağıdaki (a) ve (b) şaşırma cümlelerinin yapısal farkı nedir?',
          compareA: 'a) "What an interesting book!"',
          compareB: 'b) "How interesting this book is!"',
          correct: '(a) "What + a/an + sıfat + isim", (b) "How + sıfat + özne + fiil" kalıbındadır.',
          distractors: [
            '(a) olumsuz, (b) olumlu şaşırmadır.',
            '(b) cümlesinde "How a" kullanılmalıdır.',
            'İkisi de soru cümlesidir.',
          ],
          explanation: '"What" isim tamlamasını, "How" ise doğrudan sıfat/zarfı vurgular.',
        },
        {
          kind: 'choice',
          prompt: 'Edat + V-ing kullanımı doğru olan cümle hangisidir?',
          correct: 'She is good at solving math problems.',
          distractors: [
            'She is good at to solve math problems.',
            'She is good at solve math problems.',
            'She is good at solved math problems.',
          ],
          explanation: '"good at" edatından sonra fiil "-ing" alır ("solving").',
        },
      ];

    case 40: // Ara Cümleler
      return [
        {
          kind: 'blank',
          prompt: 'İki virgül arasındaki ara cümleyi doğru bağlaçla tamamlayınız.',
          quote: '"My uncle, ___ lives in Bursa, is visiting us next week."',
          correct: 'who',
          distractors: ['that', 'which', 'what'],
          explanation: 'Virgülle ayrılan ara cümlelerde (non-defining) "that" kullanılmaz; insan için "who" gerekir.',
        },
        {
          kind: 'error',
          prompt: 'Ara cümle (non-defining) kurallarına göre hangi cümle yanlıştır?',
          correct: 'Istanbul, that is a historic city, attracts millions of tourists.',
          distractors: [
            'Istanbul, which is a historic city, attracts millions of tourists.',
            'My sister, who is an architect, works in Ankara.',
            'The exam, to be honest, was easier than I expected.',
          ],
          explanation: 'İki virgül arasındaki ek bilgi cümlelerinde "that" kullanılamaz; nesne/şehir için "which" gerekir.',
        },
        {
          kind: 'choice',
          prompt: 'Ara cümle (iki virgül arası ek bilgi) çıkarıldığında ne olur?',
          correct: 'Ana cümle anlamlı ve dilbilgisi açısından eksiksiz kalır.',
          distractors: [
            'Ana cümlenin fiili kaybolur.',
            'Cümle soru cümlesine dönüşür.',
            'Ana cümle anlamsız hale gelir.',
          ],
          explanation: 'Ara cümle yalnızca ek açıklama verir; çıkarılsa bile temel cümle bozulmaz.',
        },
        {
          kind: 'blank',
          prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
          quote: '"This book, ___ I read last year, changed my perspective."',
          correct: 'which',
          distractors: ['that', 'who', 'what'],
          explanation: 'Virgül sonrası cansız isim için "that" değil "which" kullanılır ve atılamaz.',
        },
        {
          kind: 'blank',
          prompt: 'Ara ifadeyi (parenthetical) doğru tamamlayınız.',
          quote: '"The project, ___ , will be completed ahead of schedule."',
          correct: 'in fact',
          distractors: ['because', 'unless', 'until'],
          explanation: '"in fact / to be honest / however" gibi ara ifadeler iki virgül arasında ek vurgu katar.',
        },
        {
          kind: 'error',
          prompt: 'Hangi cümle noktalama ve bağlaç açısından yanlıştır?',
          correct: 'My car, I bought last year, is very economical.',
          distractors: [
            'My car, which I bought last year, is very economical.',
            'The car I bought last year is very economical.',
            'Mr. Yılmaz, who teaches physics, is retiring.',
          ],
          explanation: 'Virgülle ayrılan ara cümlelerde bağlaç ("which") düşürülemez.',
        },
      ];

    case 41: // Öznelerde Masdar Durumu
      return [
        {
          kind: 'choice',
          prompt: 'Masdar özne yapısının modern İngilizcedeki en doğal karşılığı hangisidir?',
          correct: 'It is important to practice English every day.',
          distractors: [
            'Is important to practice English every day.',
            'It is important practice English every day.',
            'That is important practicing English every day.',
          ],
          explanation: '"To practice ... is important" yapısı yaygın olarak "It is + sıfat + to + V1" şeklinde kurulur.',
        },
        {
          kind: 'blank',
          prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
          quote: '"To learn a new language ___ patience and consistency."',
          correct: 'takes',
          distractors: ['take', 'are taking', 'taking'],
          explanation: 'Masdar ("To learn ...") özne olduğunda tekil sayılır ve geniş zamanda "-s" ("takes") alır.',
        },
        {
          kind: 'error',
          prompt: 'Hangi cümle yanlıştır?',
          correct: 'Is easy to understand this grammar rule.',
          distractors: [
            'It is easy to understand this grammar rule.',
            'To understand this grammar rule is easy.',
            'Understanding this grammar rule is easy.',
          ],
          explanation: 'İngilizcede özne boş bırakılamaz; başa hazırlayıcı özne "It" getirilmelidir.',
        },
        {
          kind: 'transform',
          prompt: 'Aşağıdaki cümleyi "It is ..." kalıbıyla yeniden yazınız.',
          quote: '"To wake up early in winter is difficult."',
          correct: 'It is difficult to wake up early in winter.',
          distractors: [
            'It is difficult wake up early in winter.',
            'It difficult is to wake up early in winter.',
            'It is difficult to waking up early in winter.',
          ],
          explanation: '"It is + sıfat + to + V1" kalıbı masdar özneyi cümle sonuna taşır.',
        },
        {
          kind: 'blank',
          prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
          quote: '"It was very kind ___ you to help us."',
          correct: 'of',
          distractors: ['for', 'to', 'with'],
          explanation: 'Kişilik/davranış sıfatlarında ("kind, polite, clever") "It is + sıfat + of + kişi + to V1" kullanılır.',
        },
        {
          kind: 'blank',
          prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
          quote: '"It is necessary ___ students to review their notes."',
          correct: 'for',
          distractors: ['of', 'by', 'at'],
          explanation: 'Gereklilik/zorluk sıfatlarında ("necessary, easy, hard") "It is + sıfat + for + kişi + to V1" kullanılır.',
        },
      ];

    case 42: // "How, why, when, what" ile Sıfat/İsim Cümleleri
      return [
        {
          kind: 'choice',
          prompt: 'Doğru gömülü soru (noun clause) cümlesini seçiniz.',
          correct: 'I don’t know why he left early.',
          distractors: [
            'I don’t know why did he leave early.',
            'I don’t know why he did left early.',
            'I don’t know why left he early.',
          ],
          explanation: 'Soru sözcüğü cümle içine yerleştiğinde soru devrikliği biter; düz cümle ("he left") kullanılır.',
        },
        {
          kind: 'transform',
          prompt: 'Soruyu "Can you tell me ..." ile birleştiriniz.',
          quote: '"When does the class start?"',
          correct: 'Can you tell me when the class starts?',
          distractors: [
            'Can you tell me when does the class start?',
            'Can you tell me when starts the class?',
            'Can you tell me when the class start?',
          ],
          explanation: '"does" kalkar ve düz cümle düzeniyle fiil "-s" alır ("when the class starts").',
        },
        {
          kind: 'error',
          prompt: 'Hangi cümle yanlıştır?',
          correct: 'Do you remember where is the station?',
          distractors: [
            'Do you remember where the station is?',
            'Tell me what you need.',
            'She explained how the machine works.',
          ],
          explanation: '"where" sonrası düz sıra gerekir: "where the station is".',
        },
        {
          kind: 'blank',
          prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
          quote: '"I have no idea ___ he solved the puzzle so fast."',
          correct: 'how',
          distractors: ['which', 'who', 'whom'],
          explanation: 'Bir eylemin nasıl yapıldığını belirtmek için "how + özne + fiil" kullanılır.',
        },
        {
          kind: 'blank',
          prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
          quote: '"This is the reason ___ we postponed the trip."',
          correct: 'why',
          distractors: ['how', 'what', 'whom'],
          explanation: '"the reason" (sebep) sözcüğünü niteleyen bağlaç "why"dır.',
        },
        {
          kind: 'choice',
          prompt: '"Neye ihtiyacın olduğunu söyle." cümlesinin doğru İngilizcesi hangisidir?',
          correct: 'Tell me what you need.',
          distractors: [
            'Tell me what do you need.',
            'Tell me what need you.',
            'Tell me that what you need.',
          ],
          explanation: '"what" bağlacından sonra doğrudan "özne + fiil" (you need) gelir.',
        },
      ];

    case 43: // İki Nesne Alan Fiiller
      return [
        {
          kind: 'transform',
          prompt: 'Aşağıdaki cümleyi edat ("to") kullanarak eşanlamlı biçimde yazınız.',
          quote: '"She gave me a gift."',
          correct: 'She gave a gift to me.',
          distractors: [
            'She gave a gift for me.',
            'She gave to me a gift.',
            'She gave me to a gift.',
          ],
          explanation: '"give + kişi + nesne" yapısı "give + nesne + to + kişi" şeklinde yazılabilir.',
        },
        {
          kind: 'blank',
          prompt: 'Boşluğa gelecek uygun edatı seçiniz.',
          quote: '"He bought a warm jacket ___ his son."',
          correct: 'for',
          distractors: ['to', 'at', 'by'],
          explanation: '"buy, make, cook, build" fiillerinde nesne başa alındığında kişi önünde "for" kullanılır.',
        },
        {
          kind: 'blank',
          prompt: 'Boşluğa gelecek uygun edatı seçiniz.',
          quote: '"I sent the document ___ the manager."',
          correct: 'to',
          distractors: ['for', 'from', 'with'],
          explanation: '"send, give, show, tell, lend" fiillerinde yönelme edatı "to" kullanılır.',
        },
        {
          kind: 'error',
          prompt: 'Hangi cümle yanlıştır?',
          correct: 'Please explain me this rule.',
          distractors: [
            'Please explain this rule to me.',
            'Please show me the photo.',
            'She cooked dinner for her family.',
          ],
          explanation: '"explain" fiili doğrudan "explain me" almaz; "explain + şey + to + kişi" gerektirir.',
        },
        {
          kind: 'choice',
          prompt: 'İki nesne dizilimi doğru olan cümleyi seçiniz.',
          correct: 'Can you pass me the salt?',
          distractors: [
            'Can you pass the salt me?',
            'Can you pass to me the salt?',
            'Can you pass me for the salt?',
          ],
          explanation: 'Kişi önce gelirse edatsız ("pass me the salt"), nesne önce gelirse "to" ile ("pass the salt to me") kurulur.',
        },
        {
          kind: 'choice',
          prompt: 'Hangi fiil grubu nesne başa alındığında kişi önünde "for" edatı alır?',
          correct: 'buy, cook, make, order',
          distractors: [
            'give, send, tell, show',
            'lend, offer, pass, write',
            'explain, say, suggest, describe',
          ],
          explanation: 'Birisi adına/yararına yapılan "buy, cook, make, order" fiilleri "for" ile kullanılır.',
        },
      ];

    case 44: // Zikredilmeyen Özne
      return [
        {
          kind: 'blank',
          prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
          quote: '"___ a pharmacy right across the street."',
          correct: 'There is',
          distractors: ['It has', 'Have', 'There are'],
          explanation: 'Tekil bir varlığın bulunduğunu öznesiz ifade ederken "There is" kullanılır.',
        },
        {
          kind: 'choice',
          prompt: '"Uykunun hafızayı güçlendirdiğine inanılır." cümlesinin doğru İngilizcesi hangisidir?',
          correct: 'It is believed that sleep improves memory.',
          distractors: [
            'Believed that sleep improves memory.',
            'It believes that sleep improves memory.',
            'There is believed that sleep improves memory.',
          ],
          explanation: 'Zikredilmeyen genel özne için edilgen "It is said / believed / known that..." kalıbı kullanılır.',
        },
        {
          kind: 'error',
          prompt: 'Hangi cümle yanlıştır?',
          correct: 'There is many students in the library.',
          distractors: [
            'There are many students in the library.',
            'It is said that this castle is 500 years old.',
            'You never know what might happen.',
          ],
          explanation: 'Çoğul isim ("many students") ile "There is" değil "There are" kullanılır.',
        },
        {
          kind: 'blank',
          prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
          quote: '"___ is raining heavily outside."',
          correct: 'It',
          distractors: ['There', 'He', 'That'],
          explanation: 'Hava durumu, zaman ve mesafe cümlelerinde gerçek özne yoksa başa "It" konur.',
        },
        {
          kind: 'choice',
          prompt: '"Burada sigara içilmez." anlamındaki genel öznesiz ifade hangisidir?',
          correct: 'Smoking is not allowed here.',
          distractors: [
            'Not allowed smoking here.',
            'Is not allowed smoking here.',
            'They not allow smoking here.',
          ],
          explanation: 'Türkçedeki edilgen/genel ifadeler İngilizcede edilgen yapı ("is not allowed") ile karşılanır.',
        },
        {
          kind: 'blank',
          prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
          quote: '"___ takes twenty minutes to walk to the station."',
          correct: 'It',
          distractors: ['There', 'This', 'One'],
          explanation: 'Süre bildiren "It takes + süre + to + V1" kalıbında özne "It" olur.',
        },
      ];

    case 45: // "Whether" ile "if" Kullanımı
      return [
        {
          kind: 'blank',
          prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
          quote: '"We don’t know ___ or not the train is on time."',
          correct: 'whether',
          distractors: ['if', 'that', 'what'],
          explanation: '"or not" hemen bitişik geldiğinde ("whether or not") yalnızca "whether" kullanılır.',
        },
        {
          kind: 'blank',
          prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
          quote: '"Our picnic depends on ___ the weather improves."',
          correct: 'whether',
          distractors: ['if', 'which', 'how'],
          explanation: 'Edatlardan ("on, about, of") hemen sonra "if" gelmez; "whether" kullanılır.',
        },
        {
          kind: 'error',
          prompt: 'Hangi cümle yanlıştır?',
          correct: 'If we go depends on the budget.',
          distractors: [
            'Whether we go depends on the budget.',
            'I wonder if she will join us.',
            'Ask him whether he needs help.',
          ],
          explanation: 'Cümlenin öznesi konumunda ("-ip -meyeceği") "if" değil "whether" kullanılmalıdır.',
        },
        {
          kind: 'choice',
          prompt: 'Aşağıdaki durumlardan hangisinde hem "whether" hem de "if" kullanılabilir?',
          correct: 'I wonder ___ he received my email.',
          distractors: [
            '___ or not he agrees, we must start.',
            'It depends on ___ she accepts the offer.',
            'She hasn’t decided ___ to buy the house.',
          ],
          explanation: 'Standart fiil nesnesinde ("I wonder if/whether ...") ikisi de kullanılabilir; diğer 3 durum yalnızca "whether" ister.',
        },
        {
          kind: 'blank',
          prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
          quote: '"I can’t decide ___ to stay or leave."',
          correct: 'whether',
          distractors: ['if', 'that', 'when'],
          explanation: 'Masdar ("to + V1") önünde yalnızca "whether" kullanılır ("whether to stay").',
        },
        {
          kind: 'compare',
          prompt: 'Aşağıdaki (a) ve (b) cümlelerinin farkını en iyi açıklayan seçenek hangisidir?',
          compareA: 'a) "Tell me if you need help."',
          compareB: 'b) "Tell me whether you need help."',
          correct: 'İkisi de "-ip -mediğini" sorabilir; ancak (b) şart anlamıyla karışmadan daha net ve resmidir.',
          distractors: [
            '(a) geçmiş zaman, (b) gelecek zamandır.',
            '(b) cümlesi yalnızca olumsuz cümlelerde kullanılır.',
            '(a) cümlesi dilbilgisi açısından yanlıştır.',
          ],
          explanation: '"if" şart ("eğer") anlamıyla karışabildiği için resmi ve net anlatımda "whether" tercih edilir.',
        },
      ];

    case 46: // Yapım Ekleri
      return [
        {
          kind: 'choice',
          prompt: '"happy" kökünden sırasıyla olumsuz sıfat ve isim türeten doğru seçenek hangisidir?',
          correct: 'unhappy / happiness',
          distractors: [
            'dishappy / happyment',
            'imhappy / happytion',
            'inhappy / happyful',
          ],
          explanation: 'Olumsuzluk ön eki "un-" (unhappy), isim son eki "-ness" (happiness) olur.',
        },
        {
          kind: 'blank',
          prompt: 'Boşluğa anlamca ve türce doğru türetilmiş kelimeyi seçiniz.',
          quote: '"The rapid ___ of technology changed daily life." (develop)',
          correct: 'development',
          distractors: ['develop', 'developed', 'developing'],
          explanation: '"The rapid ___" isim gerektirir; "develop" fiilinden "-ment" ile isim ("development") türetilir.',
        },
        {
          kind: 'choice',
          prompt: 'Olumsuzluk ön ekleri doğru eşleştirilmiş grup hangisidir?',
          correct: 'possible → impossible / honest → dishonest / kind → unkind',
          distractors: [
            'possible → unpossible / honest → inhonest / kind → diskind',
            'possible → dispossible / honest → imhonest / kind → imkind',
            'possible → repossible / honest → unhonest / kind → unkind',
          ],
          explanation: '"p/m" önünde genelde "im-", "honest" için "dis-", "kind" için "un-" ön eki kullanılır.',
        },
        {
          kind: 'compare',
          prompt: 'Aşağıdaki (a) ve (b) kelimelerinin yapım eki farkı nedir?',
          compareA: 'a) "careful"',
          compareB: 'b) "careless"',
          correct: '"-ful" sahiplik/bolluk (dikkatli), "-less" ise yokluk (dikkatsiz) anlamı katar.',
          distractors: [
            '"-ful" isim, "-less" fiil yapar.',
            'İki kelime de eşanlamlıdır.',
            '"-less" çoğul ekidir.',
          ],
          explanation: '"-ful" (-li) ve "-less" (-siz) zıt anlamlı sıfat yapım ekleridir.',
        },
        {
          kind: 'blank',
          prompt: 'Boşluğa uygun kelimeyi seçiniz.',
          quote: '"Please ___ the document before printing it." (tekrar yazmak)',
          correct: 'rewrite',
          distractors: ['unwrite', 'diswrite', 'writer'],
          explanation: '"re-" ön eki fiile "tekrar / yeniden" anlamı katar ("rewrite").',
        },
        {
          kind: 'choice',
          prompt: 'Hangi son ekler (suffixes) genellikle İSİM (noun) türetir?',
          correct: '-tion, -ment, -ness, -ity',
          distractors: [
            '-ful, -less, -able, -ous',
            '-ly, -ward, -wise',
            '-ed, -ing, -er',
          ],
          explanation: '"-tion (education), -ment (agreement), -ness (kindness), -ity (ability)" isim yapım ekleridir.',
        },
      ];

    case 47: // "to" Edatının "için" Anlamı
      return [
        {
          kind: 'blank',
          prompt: 'Boşluğa amaç ("-mek için") bildiren doğru seçeneği işaretleyiniz.',
          quote: '"I went to the market ___ some fresh fruit."',
          correct: 'to buy',
          distractors: ['for buy', 'for buying', 'buy'],
          explanation: 'Bir eylemin amacını fiille anlatırken "for" değil "to + V1" (to buy) kullanılır.',
        },
        {
          kind: 'error',
          prompt: 'Hangi cümle yanlıştır?',
          correct: 'She studies hard for pass the exam.',
          distractors: [
            'She studies hard to pass the exam.',
            'She studies hard in order to pass the exam.',
            'He left early so as not to miss the bus.',
          ],
          explanation: 'Fiilin önünde amaç için "for" kullanılmaz; "to pass" gerekir.',
        },
        {
          kind: 'choice',
          prompt: 'Olumsuz amaç ("otobüsü kaçırmamak için") kalıbı hangisinde doğrudur?',
          correct: 'He ran fast in order not to miss the bus.',
          distractors: [
            'He ran fast not to miss the bus.',
            'He ran fast for not miss the bus.',
            'He ran fast to don’t miss the bus.',
          ],
          explanation: 'Olumsuz amaçta "in order not to + V1" veya "so as not to + V1" kullanılır.',
        },
        {
          kind: 'compare',
          prompt: 'Aşağıdaki (a) ve (b) cümlelerindeki "to" ve "for" farkı nedir?',
          compareA: 'a) "I went out to get some air."',
          compareB: 'b) "I went out for a walk."',
          correct: '(a) fiil önünde "to + V1", (b) isim önünde "for + isim" kullanılmıştır.',
          distractors: [
            '(b) cümlesi yanlıştır; "to a walk" olmalıdır.',
            '(a) geçmiş, (b) gelecek zamandır.',
            'Fiillerden önce her zaman "for" kullanılır.',
          ],
          explanation: 'Amaç belirtirken fiil önünde "to + V1", isim önünde ise "for + isim" kullanılır.',
        },
        {
          kind: 'blank',
          prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
          quote: '"They moved to a bigger office ___ have more space."',
          correct: 'in order to',
          distractors: ['for to', 'because', 'so that'],
          explanation: '"in order to + V1" amaç bildiren "to + V1" yapısının daha vurgulu biçimidir.',
        },
        {
          kind: 'choice',
          prompt: '"Seni görmek için geldim." cümlesinin doğru İngilizcesi hangisidir?',
          correct: 'I came to see you.',
          distractors: [
            'I came for see you.',
            'I came for to see you.',
            'I came seeing you.',
          ],
          explanation: 'Amaç bildiren mastar doğrudan "to + V1" ("to see") olur.',
        },
      ];

    case 48: // "whose / whom" Kullanımı
      return [
        {
          kind: 'blank',
          prompt: 'Boşluğa gelecek uygun ilgi zamirini seçiniz.',
          quote: '"The student ___ phone rang apologized to the class."',
          correct: 'whose',
          distractors: ['who', 'whom', 'which'],
          explanation: 'Sahiplik ("öğrencinin telefonu") bağlacı olarak isim önünde "whose" kullanılır.',
        },
        {
          kind: 'blank',
          prompt: 'Boşluğa gelecek uygun ilgi zamirini seçiniz.',
          quote: '"The person with ___ I spoke yesterday was very helpful."',
          correct: 'whom',
          distractors: ['who', 'whose', 'which'],
          explanation: 'Edat ("with, to, for, about") hemen öncesinde insan nesnesi için resmi olarak "whom" kullanılır.',
        },
        {
          kind: 'error',
          prompt: 'Hangi cümle yanlıştır?',
          correct: 'This is the author who’s books I admire.',
          distractors: [
            'This is the author whose books I admire.',
            'Who’s knocking at the door?',
            'To whom should I send this form?',
          ],
          explanation: '"who’s" = "who is / who has" demektir; sahiplik için "whose" yazılmalıdır.',
        },
        {
          kind: 'compare',
          prompt: 'Aşağıdaki (a) ve (b) sözcüklerinin farkını en iyi açıklayan seçenek hangisidir?',
          compareA: 'a) "Whose book is this?"',
          compareB: 'b) "Who’s reading this book?"',
          correct: '(a) "Kimin" (sahiplik), (b) "Kim ... -yor" ("Who is" kısaltması) anlamındadır.',
          distractors: [
            'İkisi de aynı kelimenin farklı yazımıdır.',
            '(a) çoğul, (b) tekil sorudur.',
            '(b) sahiplik bildirir.',
          ],
          explanation: 'Okunuşları aynı olsa da "whose" sahiplik, "who’s" ise "who is / who has" kısaltmasıdır.',
        },
        {
          kind: 'choice',
          prompt: 'Doğru "whose" cümlesini seçiniz.',
          correct: 'We visited a town whose streets are very narrow.',
          distractors: [
            'We visited a town whose its streets are very narrow.',
            'We visited a town whom streets are very narrow.',
            'We visited a town which streets are very narrow.',
          ],
          explanation: '"whose" hem insanlar hem yer/nesneler için sahiplik kurar ve arkasına tekrar "its" almaz.',
        },
        {
          kind: 'blank',
          prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
          quote: '"The colleague to ___ I sent the file replied immediately."',
          correct: 'whom',
          distractors: ['whose', 'which', 'what'],
          explanation: '"to" edatının ardından insan nesnesi olarak "whom" kullanılır.',
        },
      ];

    case 49: // "had better" Kullanımı
      return [
        {
          kind: 'blank',
          prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
          quote: '"It is getting dark; we had better ___ home now."',
          correct: 'go',
          distractors: ['to go', 'went', 'going'],
          explanation: '"had better" kalıbından sonra "to" kullanılmaz; doğrudan yalın fiil ("V1") gelir.',
        },
        {
          kind: 'choice',
          prompt: '"had better" yapısının doğru olumsuz biçimi hangisidir?',
          correct: 'You’d better not forget your passport.',
          distractors: [
            'You hadn’t better forget your passport.',
            'You’d better don’t forget your passport.',
            'You’d better not to forget your passport.',
          ],
          explanation: 'Olumsuz biçim "had better not + V1" şeklindedir.',
        },
        {
          kind: 'error',
          prompt: 'Hangi cümle yanlıştır?',
          correct: 'You had better to take an umbrella.',
          distractors: [
            'You had better take an umbrella.',
            'We’d better hurry or we will miss the train.',
            'She had better not be late for the interview.',
          ],
          explanation: '"had better" sonrasında "to" getirilmez.',
        },
        {
          kind: 'choice',
          prompt: '"You had better see a doctor." cümlesi hangi zamanı bildirir?',
          correct: 'Şimdiki veya gelecek zamanı (güçlü tavsiye/uyarı)',
          distractors: [
            'Yalnızca uzak geçmiş zamanı (Past Perfect)',
            'Geçmişteki alışkanlıkları',
            'Şimdiki zaman devamlılığını',
          ],
          explanation: 'İçinde "had" geçmesine rağmen "had better" geçmiş zaman değil şimdiki/gelecek tavsiyedir.',
        },
        {
          kind: 'compare',
          prompt: 'Aşağıdaki (a) ve (b) cümlelerinin farkını en iyi açıklayan seçenek hangisidir?',
          compareA: 'a) "You should leave soon."',
          compareB: 'b) "You had better leave soon."',
          correct: '(a) genel tavsiye verir; (b) yapılmazsa olumsuz sonuç doğacağını ima eden güçlü uyarıdır.',
          distractors: [
            '(b) geçmiş zaman, (a) gelecek zamandır.',
            '(a) daha sert bir uyarıdır.',
            'İki cümle arasında hiçbir ton farkı yoktur.',
          ],
          explanation: '"had better" belirli bir durumda acil ve uyarı tonlu güçlü tavsiye bildirir.',
        },
        {
          kind: 'blank',
          prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
          quote: '"He ___ better check his emails before the meeting."',
          correct: 'had',
          distractors: ['would', 'has', 'should'],
          explanation: 'Kalıp daima "had better" (kısa hali ’d better) şeklindedir; "would better" yanlıştır.',
        },
      ];

    case 50: // Soru Edatlarında "do / did" Kullanımı
    default:
      return [
        {
          kind: 'choice',
          prompt: 'Özne sorusu (do/did kullanılmayan) doğru biçimde hangisinde verilmiştir?',
          correct: 'Who called you last night?',
          distractors: [
            'Who did call you last night?',
            'Who was called you last night?',
            'Who does called you last night?',
          ],
          explanation: '"Who" doğrudan eylemi yapan özneyi soruyorsa "did" kullanılmaz; fiil doğrudan çekimlenir.',
        },
        {
          kind: 'choice',
          prompt: 'Nesne sorusu ("Dün gece kimi aradın?") doğru biçimde hangisinde verilmiştir?',
          correct: 'Who did you call last night?',
          distractors: [
            'Who you called last night?',
            'Who called you last night?',
            'Who did you called last night?',
          ],
          explanation: 'Cümlede ayrı bir özne ("you") varsa soru nesneyi sorar ve "did + özne + V1" kullanılır.',
        },
        {
          kind: 'compare',
          prompt: 'Aşağıdaki (a) ve (b) sorularının anlam farkını en iyi açıklayan seçenek hangisidir?',
          compareA: 'a) "Who invited Ali?"',
          compareB: 'b) "Who did Ali invite?"',
          correct: '(a) "Ali’yi kim davet etti?" (özne sorusu), (b) "Ali kimi davet etti?" (nesne sorusu).',
          distractors: [
            '(a) "Ali kimi davet etti?", (b) "Ali’yi kim davet etti?" demektir.',
            'İki soru da tamamen aynı anlamdadır.',
            '(a) cümlesi "did" eksik olduğu için yanlıştır.',
          ],
          explanation: 'Yardımcı fiil ("did") yoksa soru sözcüğü özneyi, varsa nesneyi sorar.',
        },
        {
          kind: 'blank',
          prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
          quote: '"What ___ at the meeting yesterday?" (Ne oldu?)',
          correct: 'happened',
          distractors: ['did happen', 'was happen', 'does happen'],
          explanation: '"What happened?" bir özne sorusudur; "did" almadan doğrudan V2 kullanılır.',
        },
        {
          kind: 'blank',
          prompt: 'Boşluğa gelecek uygun seçeneği işaretleyiniz.',
          quote: '"Which book ___ you buy at the fair?"',
          correct: 'did',
          distractors: ['were', 'was', 'has'],
          explanation: 'Özne ("you") cümlede bulunduğu için nesne sorusu "did + you + V1" şeklinde kurulur.',
        },
        {
          kind: 'error',
          prompt: 'Hangi soru cümlesi yanlıştır?',
          correct: 'Who did break this window?',
          distractors: [
            'Who broke this window?',
            'What did you see on the road?',
            'Which student answered the question?',
          ],
          explanation: 'Camı kimin kırdığı özne sorusudur; "did" olmadan "Who broke...?" şeklinde sorulur.',
        },
      ];
  }
}

function getRawQuestionsForWeek(week: number, rng: () => number): RawQuestion[] {
  switch (week) {
    case 1:
      return generateWeek1(rng);
    case 2:
      return generateWeek2(rng);
    case 3:
      return generateWeek3(rng);
    case 4:
      return generateWeek4(rng);
    case 5:
      return generateWeek5(rng);
    case 6:
      return generateWeek6(rng);
    case 7:
      return generateWeek7(rng);
    case 8:
      return generateWeek8(rng);
    case 9:
      return generateWeek9(rng);
    case 10:
      return generateWeek10(rng);
    case 11:
      return generateWeek11(rng);
    case 12:
      return generateWeek12(rng);
    case 13:
      return generateWeek13(rng);
    case 14:
      return generateWeek14(rng);
    case 15:
      return generateWeek15(rng);
    case 16:
      return generateWeek16();
    case 17:
      return generateWeek17(rng);
    case 18:
      return generateWeek18();
    case 19:
      return generateWeek19();
    case 20:
      return generateWeek20(rng);
    case 21:
      return generateWeek21();
    case 22:
      return generateWeek22();
    case 23:
      return generateWeek23();
    case 24:
      return generateWeek24();
    case 25:
      return generateWeek25();
    default:
      return generateKur2Week(week, rng);
  }
}

function finalizeQuestion(
  raw: RawQuestion,
  week: number,
  kur: 1 | 2,
  topic: string,
  index: number,
  seed: number,
  rng: () => number
): WeeklyQuizQuestion {
  // Deduplicate distractors and ensure correct answer is unique
  const uniqueDistractors = Array.from(
    new Set(raw.distractors.filter((d) => d.trim() !== raw.correct.trim()))
  ).slice(0, 3);
  const allCandidates = [raw.correct, ...uniqueDistractors];

  let options: string[];
  if (raw.fixedTailOptions && raw.fixedTailOptions.length > 0) {
    const tailSet = new Set(raw.fixedTailOptions);
    const head = allCandidates.filter((opt) => !tailSet.has(opt));
    const tail = raw.fixedTailOptions.filter((opt) => allCandidates.includes(opt));
    options = [...shuffle(head, rng), ...tail];
  } else {
    options = shuffle(allCandidates, rng);
  }
  const correctIndex = options.indexOf(raw.correct);

  return {
    id: `w${week}-s${seed}-q${index}`,
    week,
    kur,
    topic,
    kind: raw.kind,
    prompt: raw.prompt,
    quote: raw.quote,
    compareA: raw.compareA,
    compareB: raw.compareB,
    options,
    correctIndex,
    explanation: raw.explanation,
  };
}

export type WeeklyQuizScope = 'single-week' | 'kur-1-mix' | 'kur-2-mix' | 'all-mix';

export function generateWeeklyQuizQuestions(params: {
  scope: WeeklyQuizScope;
  week: number;
  count: number;
  seed: number;
}): WeeklyQuizQuestion[] {
  const { scope, week, count, seed } = params;
  const rng = createRng(seed * 2654435761 + week * 97 + count * 13);

  const lessonByWeek = new Map(DR_MAC_50_WEEK_LESSONS.map((l) => [l.week, l]));

  if (scope === 'single-week') {
    const lesson = lessonByWeek.get(week) ?? DR_MAC_50_WEEK_LESSONS[0];
    const kur: 1 | 2 = lesson.kur === 2 ? 2 : 1;

    // Collect candidates across up to 3 generation passes so even 10-15 questions stay rich & deduplicated
    const seenKeys = new Set<string>();
    const pool: RawQuestion[] = [];
    for (let pass = 0; pass < 3; pass++) {
      const batch = getRawQuestionsForWeek(lesson.week, rng);
      for (const q of batch) {
        const key = `${q.prompt}|${q.quote ?? ''}|${q.compareA ?? ''}|${q.correct}`;
        if (!seenKeys.has(key)) {
          seenKeys.add(key);
          pool.push(q);
        }
      }
      if (pool.length >= count + 2) break;
    }

    const picked = shuffle(pool, rng).slice(0, Math.min(count, pool.length));
    return picked.map((raw, idx) =>
      finalizeQuestion(raw, lesson.week, kur, lesson.topic, idx, seed, rng)
    );
  }

  // Mixed mode across Kur 1 (1-25), Kur 2 (26-50), or All (1-50)
  const eligibleWeeks = DR_MAC_50_WEEK_LESSONS.filter((l) => {
    if (scope === 'kur-1-mix') return l.kur === 1;
    if (scope === 'kur-2-mix') return l.kur === 2;
    return true;
  });

  const selectedWeeks = shuffle(eligibleWeeks, rng).slice(0, Math.min(count, eligibleWeeks.length));
  const out: WeeklyQuizQuestion[] = [];
  const seenKeys = new Set<string>();

  for (let i = 0; i < selectedWeeks.length; i++) {
    const lesson = selectedWeeks[i];
    const kur: 1 | 2 = lesson.kur === 2 ? 2 : 1;
    const batch = shuffle(getRawQuestionsForWeek(lesson.week, rng), rng);
    const chosen = batch.find((q) => {
      const key = `${q.prompt}|${q.quote ?? ''}|${q.correct}`;
      return !seenKeys.has(key);
    });
    if (chosen) {
      seenKeys.add(`${chosen.prompt}|${chosen.quote ?? ''}|${chosen.correct}`);
      out.push(finalizeQuestion(chosen, lesson.week, kur, lesson.topic, i, seed, rng));
    }
  }

  return out;
}
