import type { CourseId, QuizQuestion } from '../types';

export interface CourseVectorUnit {
  unitNo: number; // 1..7, 0 for Sözlük
  title: string;
  pageRange: string;
  summary: string;
}

export interface CourseVectorChunk {
  id: string;
  unitNo: number;
  unitTitle: string;
  section: string;
  page: number;
  kind: 'konu' | 'ozet' | 'sozluk';
  text: string;
  /** L2-normalized sparse TF-IDF vector (top weighted terms & bigrams) */
  vec: Record<string, number>;
}

export interface CourseQuestionSummary {
  unitNo: number;
  topic: string;
  page: number;
  summary: string;
  chunkId: string;
  score: number;
}

export interface CourseVectorStore {
  courseId: CourseId;
  bookTitle: string;
  publisher: string;
  sourcePdf: string;
  totalPages: number;
  chunkCount: number;
  generatedAt: string;
  units: CourseVectorUnit[];
  idf: Record<string, number>;
  chunks: CourseVectorChunk[];
  questionSummaries: Record<string, CourseQuestionSummary>;
}

export interface CourseVectorCatalogEntry {
  courseId: CourseId;
  bookTitle: string;
  shortLabel: string;
  dataPath: string;
  sourcePdf: string;
  searchPlaceholder?: string;
  quickChips?: string[];
}

export interface VectorSearchHit {
  chunk: CourseVectorChunk;
  score: number; // 0..1 cosine + phrase boost normalized
  matchedTerms: string[];
}

export const COURSE_VECTOR_CATALOG: Partial<Record<CourseId, CourseVectorCatalogEntry>> = {
  'bina-yapim': {
    courseId: 'bina-yapim',
    bookTitle: 'Bina ve Yapım Bilgisi — Anadolu Üniversitesi AÖF Ders Kitabı',
    shortLabel: 'Bina ve Yapım Kitabı (7 Ünite + Sözlük)',
    dataPath: 'data/vectors/bina-yapim.json',
    sourcePdf: '',
    searchPlaceholder:
      'Kavram, kanun veya yapı elemanı arayın (ör. radye temel, parçalı blok, 4708, tünel kalıp)...',
    quickChips: [
      'avan proje',
      'parçalı blok',
      'radye temel',
      'yükseltilmiş döşeme',
      '4708 yapı denetimi',
      'uzay kafes',
      'tünel kalıp',
      'hidrolik asansör',
    ],
  },
  'banka-kredi': {
    courseId: 'banka-kredi',
    bookTitle: 'Bankalarda Kredi Yönetimi — Anadolu Üniversitesi AÖF Ders Kitabı',
    shortLabel: 'Bankalarda Kredi Yönetimi Kitabı (8 Ünite)',
    dataPath: 'data/vectors/banka-kredi.json',
    sourcePdf: '',
    searchPlaceholder:
      'Kavram, kanun veya kredi türü arayın (ör. cari rasyo, spot kredi, akreditif, Basel III)...',
    quickChips: [
      '5411 Bankacılık Kanunu',
      'cari rasyo',
      'asit-test rasyosu',
      'spot kredi',
      'teminat mektubu',
      'kırmızı kayıtlı akreditif',
      'sorunlu krediler',
      'Basel III',
    ],
  },
  'hukuk-temel': {
    courseId: 'hukuk-temel',
    bookTitle: 'Hukukun Temel Kavramları — Anadolu Üniversitesi AÖF Ders Kitabı',
    shortLabel: 'Hukukun Temel Kavramları Kitabı (8 Ünite + Sözlük)',
    dataPath: 'data/vectors/hukuk-temel.json',
    sourcePdf: '',
    searchPlaceholder:
      'Hukuk kavramı, yaptırım veya mahkeme arayın (ör. mutlak butlan, cebri icra, iyiniyet, istinaf)...',
    quickChips: [
      'mutlak butlan',
      'cebri icra',
      'yersellik ilkesi',
      'bölge adliye mahkemesi',
      'yenilik doğuran haklar',
      'iyiniyet kuralı',
      'dürüstlük kuralı',
      'devletler özel hukuku',
    ],
  },
  'ataturk-ilkeleri': {
    courseId: 'ataturk-ilkeleri',
    bookTitle: 'Atatürk İlkeleri ve İnkılap Tarihi I — Anadolu Üniversitesi AÖF Ders Kitabı',
    shortLabel: 'Atatürk İlkeleri ve İnkılap Tarihi I Kitabı (8 Ünite)',
    dataPath: 'data/vectors/ataturk-ilkeleri.json',
    sourcePdf: '',
    searchPlaceholder:
      'Kongre, antlaşma veya kavram arayın (ör. Mondros, Amasya Genelgesi, Misak-ı Millî, Lozan, Montrö)...',
    quickChips: [
      'Tanzimat Fermanı',
      'Mondros Mütarekesi',
      'Amasya Genelgesi',
      'Erzurum Kongresi',
      'Misak-ı Millî',
      'Sakarya Meydan Muharebesi',
      'Lozan Barış Antlaşması',
      'Montrö Boğazlar Sözleşmesi',
    ],
  },
  'iktisada-giris': {
    courseId: 'iktisada-giris',
    bookTitle: 'İktisada Giriş — Anadolu Üniversitesi AÖF Ders Kitabı',
    shortLabel: 'İktisada Giriş Kitabı (8 Ünite + Sözlük)',
    dataPath: 'data/vectors/iktisada-giris.json',
    sourcePdf: '',
    searchPlaceholder:
      'Kavram, eğri veya politika arayın (ör. fırsat maliyeti, esneklik, GSYİH, çoğaltan, tam rekabet)...',
    quickChips: [
      'fırsat maliyeti',
      'talebin fiyat esnekliği',
      'azalan verimler',
      'tam rekabet',
      'GSYİH deflatörü',
      'çoğaltan',
      'kaydi para',
      'stagflasyon',
    ],
  },
  'genel-isletme': {
    courseId: 'genel-isletme',
    bookTitle: 'Genel İşletme — Anadolu Üniversitesi AÖF Ders Kitabı',
    shortLabel: 'Genel İşletme Kitabı (8 Ünite)',
    dataPath: 'data/vectors/genel-isletme.json',
    sourcePdf: '',
    searchPlaceholder:
      'Kavram, fonksiyon veya analiz arayın (ör. üretim faktörleri, açık sistem, sosyal sorumluluk, pazarlama karması)...',
    quickChips: [
      'üretim faktörleri',
      'açık sistem',
      'sosyal sorumluluk',
      'yapılabilirlik araştırması',
      'yönetimin fonksiyonları',
      'üretim sistemleri',
      'pazarlama karması',
      'bilanço ve gelir tablosu',
    ],
  },
  'davranis-bilimleri': {
    courseId: 'davranis-bilimleri',
    bookTitle: 'Davranış Bilimleri I — Anadolu Üniversitesi AÖF Ders Kitabı',
    shortLabel: 'Davranış Bilimleri I Kitabı (8 Ünite)',
    dataPath: 'data/vectors/davranis-bilimleri.json',
    sourcePdf: '',
    searchPlaceholder:
      'Kuram, sosyolog veya kavram arayın (ör. sosyolojik imgelem, anomi, etnosantrizm, kast sistemi, kırık camlar)...',
    quickChips: [
      'sosyolojik bakış açısı',
      'anomi',
      'etnosantrizm',
      'çekirdek aile',
      'küreyellik',
      'kast ve sınıf sistemi',
      'karşı kentleşme',
      'etiketleme kuramı',
    ],
  },
  'genel-muhasebe': {
    courseId: 'genel-muhasebe',
    bookTitle: 'Genel Muhasebe I — Anadolu Üniversitesi AÖF Ders Kitabı',
    shortLabel: 'Genel Muhasebe I Kitabı (8 Ünite + Sözlük)',
    dataPath: 'data/vectors/genel-muhasebe.json',
    sourcePdf: '',
    searchPlaceholder:
      'Kavram, hesap kodu veya tablo arayın (ör. temel muhasebe eşitliği, bilanço, 102 Bankalar, kesin mizan, devamlı envanter)...',
    quickChips: [
      'temel muhasebe eşitliği',
      'bilanço ilkeleri',
      'yevmiye defteri',
      'kesin mizan',
      'alınan çekler',
      'alacak senetleri',
      'hisse senetleri',
      'devamlı envanter',
    ],
  },
  'ingilizce-1': {
    courseId: 'ingilizce-1',
    bookTitle: 'İngilizce I — AÖF Çıkmış Sınav Soruları & Konu Vektör İndeksi',
    shortLabel: 'İngilizce I Vektör İndeksi (8 Ünite + 459 Soru + Sözlük)',
    dataPath: 'data/vectors/ingilizce-1.json',
    sourcePdf: '',
    searchPlaceholder:
      'İngilizce kalıp, zaman veya kelime arayın (ör. simple present, what time, soap opera, there are, how often, possessive)...',
    quickChips: [
      'verb be',
      'simple present',
      'what time is it',
      'tv show cartoon',
      'how often',
      'there is there are',
      'possessive adjectives',
      'some any',
    ],
  },
  'siyaset-bilimi': {
    courseId: 'siyaset-bilimi',
    bookTitle: 'Siyaset Bilimi — AÖF Çıkmış Sınav Soruları & Konu Vektör İndeksi',
    shortLabel: 'Siyaset Bilimi Vektör İndeksi (8 Ünite + 237 Soru + Sözlük)',
    dataPath: 'data/vectors/siyaset-bilimi.json',
    sourcePdf: '',
    searchPlaceholder:
      'Kavram, düşünür veya rejim arayın (ör. Max Weber, poliarşi, meşruluk krizi, Magna Carta, federal devlet, gündem belirleme)...',
    quickChips: [
      'Max Weber otorite',
      'poliarşi',
      'meşruluk krizi',
      'Magna Carta',
      'siyasal toplumsallaşma',
      'gündem belirleme',
      'Üçüncü Yol',
      'Avrupa Komisyonu',
    ],
  },
};

export function hasCourseVectorStore(courseId: CourseId): boolean {
  return Boolean(COURSE_VECTOR_CATALOG[courseId]);
}

export function getCourseVectorMeta(courseId: CourseId): CourseVectorCatalogEntry | null {
  return COURSE_VECTOR_CATALOG[courseId] || null;
}

const TURKISH_STOPWORDS = new Set([
  've', 'veya', 'ya', 'da', 'de', 'ile', 'icin', 'gibi', 'olarak', 'olan', 'olanlar',
  'bir', 'bu', 'su', 'o', 'ise', 'ama', 'fakat', 'ancak', 'hem', 'ki', 'mi', 'mu',
  'mı', 'mü', 'ne', 'nasil', 'neden', 'nicin', 'hangi', 'hangisi', 'hangileri',
  'hangisidir', 'hangileridir', 'asagidaki', 'asagidakilerden', 'yukaridaki',
  'yukaridakilerden', 'ifadelerden', 'cumlede', 'paragrafta', 'bos', 'birakilan',
  'yeri', 'yere', 'dogru', 'sekilde', 'tamamlar', 'yanlistir', 'dogrudur',
  'degildir', 'verilmistir', 'soylenemez', 'soylenebilir', 'bulunur', 'bulunmaz',
  'olup', 'gore', 'daha', 'cok', 'en', 'her', 'tum', 'butun', 'bazi', 'diger',
  'kendi', 'ayni', 'farkli', 'kadar', 'sonra', 'once', 'uzere', 'uzerinde',
  'icinde', 'icerisinde', 'arasinda', 'tarafindan', 'halinde', 'durumunda',
  'ilgili', 'iliskin', 'hakkinda', 'yonelik', 'bagli', 'dolayi', 'nedeniyle',
  'amaciyla', 'sekli', 'turu', 'turleri', 'ozellikleri', 'kavrami', 'adi',
  'verilir', 'denir', 'edilir', 'yapilir', 'olur', 'olabilir', 'olmalidir',
  'vardir', 'yoktur', 'sahiptir', 'sahip', 'yalniz', 'buna', 'gore', 'sadece',
  'genellikle', 'ozellikle', 'ayrica', 'bunun', 'bunlar', 'bircok', 'pek',
  'az', 'fazla', 'buyuk', 'kucuk', 'yeni', 'eski', 'genel', 'onemli',
  'uygun', 'cesitli', 'bilgisi', 'unite', 'bina', 'yapi', 'yapilar', 'binalar',
]);

/** Fold Turkish diacritics to ASCII lowercase for stable vector term keys */
export function normalizeTurkishAscii(input: string): string {
  return input
    .replace(/İ/g, 'i')
    .replace(/I/g, 'i')
    .replace(/ı/g, 'i')
    .toLowerCase()
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/â/g, 'a')
    .replace(/î/g, 'i')
    .replace(/û/g, 'u')
    .replace(/['’`´"“”.,;:!?()[\]{}<>/\\|—–\-_*+=~^%$#@&]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const TR_SUFFIXES = [
  'larindan', 'lerinden', 'larinda', 'lerinde', 'larinin', 'lerinin',
  'larina', 'lerine', 'larini', 'lerini', 'lardan', 'lerden',
  'liklar', 'likler', 'luklar', 'lukler', 'ciligi', 'ciligi',
  'maktadir', 'mektedir', 'ilmistir', 'ulmustur', 'mistir', 'mustur',
  'abilen', 'ebilen', 'abilir', 'ebilir', 'ilecek', 'ilacak',
  'masini', 'mesini', 'masina', 'mesine', 'masinin', 'mesinin',
  'larin', 'lerin', 'larla', 'lerle', 'larda', 'lerde',
  'ligin', 'lugin', 'likta', 'likte', 'lukta', 'lukte',
  'indan', 'inden', 'undan', 'unden', 'sinda', 'sinde', 'sunda', 'sunde',
  'sinin', 'sunun', 'sini', 'sunu', 'sina', 'suna',
  'dir', 'tir', 'dur', 'tur', 'lar', 'ler',
  'lik', 'luk', 'dan', 'den', 'tan', 'ten',
  'nin', 'nun', 'yla', 'yle', 'sal', 'sel',
  'lik', 'luk', 'siz', 'suz', 'igi', 'ugu',
  'da', 'de', 'ta', 'te', 'ya', 'ye', 'la', 'le',
  'in', 'un', 'si', 'su', 'ni', 'nu', 'na', 'ne',
];

/** Lightweight Turkish suffix stemmer keeping minimum 4-char stems */
export function stemTurkishToken(token: string): string {
  if (token.length <= 4) return token;
  let t = token;
  for (let pass = 0; pass < 2; pass++) {
    let changed = false;
    for (const suf of TR_SUFFIXES) {
      if (t.length - suf.length >= 4 && t.endsWith(suf)) {
        t = t.slice(0, t.length - suf.length);
        changed = true;
        break;
      }
    }
    if (!changed) break;
  }
  return t;
}

/** Extract unigrams (stemmed) + meaningful bigrams for sparse vector representation */
export function extractVectorFeatures(
  text: string,
  options?: { includeGenericDomainTerms?: boolean }
): string[] {
  const norm = normalizeTurkishAscii(text);
  if (!norm) return [];
  const rawTokens = norm.split(' ');
  const contentTokens: string[] = [];

  for (const tok of rawTokens) {
    if (tok.length < 2) continue;
    // Keep meaningful numeric identifiers like 4708, 634, 3194, etc., skip tiny numbers like 1, 2
    if (/^\d+$/.test(tok)) {
      if (tok.length >= 3) contentTokens.push(tok);
      continue;
    }
    if (!options?.includeGenericDomainTerms && TURKISH_STOPWORDS.has(tok)) continue;
    const stemmed = stemTurkishToken(tok);
    if (!options?.includeGenericDomainTerms && TURKISH_STOPWORDS.has(stemmed)) continue;
    if (stemmed.length >= 3) {
      contentTokens.push(stemmed);
    }
  }

  const features: string[] = [...contentTokens];
  for (let i = 0; i < contentTokens.length - 1; i++) {
    const a = contentTokens[i];
    const b = contentTokens[i + 1];
    if (a !== b) {
      features.push(`${a}_${b}`);
    }
  }
  return features;
}

/** Build L2-normalized sparse TF-IDF vector from raw text and IDF table */
export function buildQueryVector(
  text: string,
  idf: Record<string, number>,
  boostText?: string
): Record<string, number> {
  const tf: Record<string, number> = {};
  const mainFeats = extractVectorFeatures(text);
  for (const f of mainFeats) {
    const weight = f.includes('_') ? 1.45 : 1.0;
    tf[f] = (tf[f] || 0) + weight;
  }
  if (boostText) {
    const boostFeats = extractVectorFeatures(boostText);
    for (const f of boostFeats) {
      const weight = f.includes('_') ? 2.4 : 1.75;
      tf[f] = (tf[f] || 0) + weight;
    }
  }

  const vec: Record<string, number> = {};
  let normSq = 0;
  for (const [term, count] of Object.entries(tf)) {
    const idfVal = idf[term];
    if (!idfVal) continue;
    const w = (1 + Math.log(count)) * idfVal;
    vec[term] = w;
    normSq += w * w;
  }

  const norm = Math.sqrt(normSq);
  if (norm > 0) {
    for (const term of Object.keys(vec)) {
      vec[term] = vec[term] / norm;
    }
  }
  return vec;
}

/** Cosine similarity between two L2-normalized sparse vectors */
export function cosineSparse(
  a: Record<string, number> | null | undefined,
  b: Record<string, number> | null | undefined
): { score: number; matchedTerms: string[] } {
  if (!a || !b) return { score: 0, matchedTerms: [] };
  let dot = 0;
  const matched: { term: string; contrib: number }[] = [];
  const aKeys = Object.keys(a);
  const bKeys = Object.keys(b);
  const [smaller, larger] = aKeys.length <= bKeys.length ? [a, b] : [b, a];

  for (const [term, w] of Object.entries(smaller)) {
    const other = larger[term];
    if (other !== undefined) {
      const c = w * other;
      dot += c;
      matched.push({ term, contrib: c });
    }
  }

  matched.sort((x, y) => y.contrib - x.contrib);
  return {
    score: dot,
    matchedTerms: matched.slice(0, 6).map((m) => m.term.replace(/_/g, ' ')),
  };
}

/** Semantic / sparse-vector search over indexed textbook chunks */
export function searchCourseVectors(
  store: CourseVectorStore,
  query: string,
  options?: {
    topK?: number;
    unitNo?: number;
    boostText?: string;
    preferKonu?: boolean;
  }
): VectorSearchHit[] {
  const topK = options?.topK ?? 6;
  const trimmed = query.trim();
  if (!trimmed && !options?.boostText) return [];

  const qVec = buildQueryVector(trimmed, store.idf, options?.boostText);
  const normQuery = normalizeTurkishAscii(trimmed);
  const normBoost = options?.boostText ? normalizeTurkishAscii(options.boostText) : '';
  const hasQueryVec = Object.keys(qVec).length > 0;

  const hits: VectorSearchHit[] = [];

  for (const chunk of store.chunks) {
    if (options?.unitNo !== undefined && chunk.unitNo !== options.unitNo) {
      continue;
    }

    let { score, matchedTerms } = hasQueryVec
      ? cosineSparse(qVec, chunk.vec)
      : { score: 0, matchedTerms: [] };

    const normChunk = normalizeTurkishAscii(`${chunk.section} ${chunk.text}`);

    // Exact phrase & heading bonuses
    if (normQuery.length >= 4 && normQuery.length <= 70 && normChunk.includes(normQuery)) {
      score += 0.24;
    }
    if (normBoost.length >= 4 && normBoost.length <= 80 && normChunk.includes(normBoost)) {
      score += 0.28;
    }

    // Subtle preference for core conceptual paragraphs over glossary when tied
    if (options?.preferKonu && chunk.kind === 'konu') {
      score *= 1.05;
    }

    if (score > 0.03) {
      hits.push({
        chunk,
        score: Math.min(0.99, Number(score.toFixed(4))),
        matchedTerms,
      });
    }
  }

  hits.sort((a, b) => b.score - a.score);
  return hits.slice(0, topK);
}

/** Retrieve the best answer summary for a quiz question (precomputed first, live vector fallback second) */
export function resolveQuestionVectorSummary(
  store: CourseVectorStore | null | undefined,
  question: QuizQuestion
): {
  summary: CourseQuestionSummary;
  chunk: CourseVectorChunk | null;
} | null {
  if (!store || store.courseId !== question.courseId) return null;

  const precomputed = store.questionSummaries[question.id];
  if (precomputed) {
    const chunk = store.chunks.find((c) => c.id === precomputed.chunkId) || null;
    return { summary: precomputed, chunk };
  }

  // Fallback: dynamic vector search using question + correct option text
  const correctOpt =
    question.options.find((o) => o.key === question.correctAnswer)?.text || '';
  const hits = searchCourseVectors(store, question.question, {
    topK: 1,
    boostText: correctOpt,
    preferKonu: true,
  });
  if (hits.length === 0) return null;

  const best = hits[0];
  const sentences = splitTurkishSentences(best.chunk.text);
  const bestSnippet = pickBestSentencesForAnswer(sentences, question.question, correctOpt, 2);

  return {
    summary: {
      unitNo: best.chunk.unitNo,
      topic:
        best.chunk.unitNo > 0
          ? `Ünite ${best.chunk.unitNo} · ${best.chunk.unitTitle}`
          : 'Sözlük',
      page: best.chunk.page,
      summary: bestSnippet || best.chunk.text.slice(0, 260),
      chunkId: best.chunk.id,
      score: best.score,
    },
    chunk: best.chunk,
  };
}

export function splitTurkishSentences(text: string): string[] {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];
  // Avoid splitting after common abbreviations like vb., vs., s., m., Dr., Doç., Prof., Şb., Md.
  const protectedText = cleaned.replace(
    /\b(vb|vs|bkz|ör|örn|s|m|md|şb|dr|doç|prof|yrd|öğr|gör|t\.c|no|yy|cm|mm|km|kg|lt)\./gi,
    '$1<DOT>'
  );
  const parts = protectedText
    .split(/(?<=[.!?])\s+(?=[A-ZÇĞİÖŞÜ0-9"“])/)
    .map((s) => s.replace(/<DOT>/g, '.').trim())
    .filter((s) => s.length >= 25);
  return parts.length > 0 ? parts : [cleaned];
}

export function pickBestSentencesForAnswer(
  sentences: string[],
  questionText: string,
  correctOptionText: string,
  maxSentences = 2
): string {
  const cleanSentences = sentences.filter((s) => {
    const t = s.trim();
    if (t.length < 30) return false;
    if (t.endsWith('?')) return false;
    if (/^[a-zçğıöşü]/.test(t)) return false;
    return true;
  });
  const pool = cleanSentences.length > 0 ? cleanSentences : sentences;
  if (pool.length === 0) return '';
  if (pool.length <= maxSentences) {
    return pool.join(' ');
  }

  const qTerms = new Set(extractVectorFeatures(questionText));
  const aTerms = new Set(extractVectorFeatures(correctOptionText));
  const normAns = normalizeTurkishAscii(correctOptionText);

  const scored = pool.map((sent, idx) => {
    const sFeats = extractVectorFeatures(sent);
    const normSent = normalizeTurkishAscii(sent);
    let score = 0;
    for (const f of sFeats) {
      if (aTerms.has(f)) score += f.includes('_') ? 4.0 : 2.5;
      if (qTerms.has(f)) score += f.includes('_') ? 2.2 : 1.1;
    }
    if (normAns.length >= 4 && normAns.length <= 75 && normSent.includes(normAns)) {
      score += 6.0;
    }
    if (sent.length > 340) score *= 0.85;
    if (sent.length < 40) score *= 0.7;
    return { sent, idx, score };
  });

  scored.sort((a, b) => b.score - a.score);
  const top = scored.slice(0, maxSentences).sort((a, b) => a.idx - b.idx);
  let combined = top.map((t) => t.sent).join(' ');
  if (combined.length > 420 && top.length > 1) {
    combined = scored[0].sent;
  }
  return combined;
}

const vectorStoreCache = new Map<CourseId, CourseVectorStore>();
const vectorStorePromises = new Map<CourseId, Promise<CourseVectorStore>>();

function withBaseUrl(relativePath: string): string {
  const base =
    typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL
      ? import.meta.env.BASE_URL
      : '/';
  const cleanBase = base.endsWith('/') ? base : `${base}/`;
  const cleanPath = relativePath.replace(/^\/+/, '');
  return `${cleanBase}${cleanPath}`;
}

export async function loadCourseVectorStore(courseId: CourseId): Promise<CourseVectorStore> {
  const cached = vectorStoreCache.get(courseId);
  if (cached) return cached;

  const inflight = vectorStorePromises.get(courseId);
  if (inflight) return inflight;

  const entry = COURSE_VECTOR_CATALOG[courseId];
  if (!entry) {
    throw new Error(`Bu ders için kayıtlı kitap vektör indeksi bulunamadı (${courseId}).`);
  }

  const promise = fetch(withBaseUrl(entry.dataPath))
    .then(async (res) => {
      if (!res.ok) {
        throw new Error(`Kitap vektör verisi yüklenemedi (${res.status}).`);
      }
      const data = (await res.json()) as CourseVectorStore;
      if (Array.isArray(data.chunks) && Array.isArray(data.units)) {
        const unitMap = new Map<number, string>();
        for (const u of data.units) {
          unitMap.set(u.unitNo, u.title);
        }
        for (const chunk of data.chunks) {
          if (!chunk.unitTitle) {
            chunk.unitTitle = unitMap.get(chunk.unitNo) || (chunk.unitNo === 0 ? 'Sözlük' : `Ünite ${chunk.unitNo}`);
          }
          if (!chunk.section) {
            chunk.section = chunk.unitNo === 0 ? 'Sözlük' : `Ünite ${chunk.unitNo}`;
          }
        }
      }
      vectorStoreCache.set(courseId, data);
      vectorStorePromises.delete(courseId);
      return data;
    })
    .catch((err) => {
      vectorStorePromises.delete(courseId);
      throw err;
    });

  vectorStorePromises.set(courseId, promise);
  return promise;
}
