import { cosineSparse, normalizeTurkishAscii, stemTurkishToken } from './courseVectorStore';

export type DrMacWordCategory = 'fiil' | 'isim' | 'sifat' | 'zarf' | 'zamir-edat' | 'ifade';

export type DrMacDeckVariant = 'dr-mac' | 'dr-mac-2';

export interface DrMacWordEntry {
  id: string;
  en: string;
  speakText: string;
  translit?: string;
  tr: string;
  page: number;
  letter: string;
  category: DrMacWordCategory;
  visualId?: string;
  imageUrl?: string;
  clusters: string[];
  lessons?: number[];
  vec: Record<string, number>;
}

export interface DrMacLesson {
  id: string;
  lessonNo: number;
  title: string;
  subtitle: string;
  note?: string;
  wordIds: string[];
  pairs?: [string, string][];
}

export interface DrMacVectorStore {
  id: DrMacDeckVariant;
  title: string;
  sourceRange: string;
  wordCount: number;
  letters: string[];
  categoryCounts: Record<string, number>;
  generatedAt: string;
  lessons?: DrMacLesson[];
  idf: Record<string, number>;
  words: DrMacWordEntry[];
}

export interface DrMacSearchHit {
  word: DrMacWordEntry;
  score: number;
  matchType: 'exact' | 'prefix' | 'vector';
}

export const DR_MAC_CATEGORY_LABELS: Record<DrMacWordCategory, string> = {
  fiil: 'Fiil',
  isim: 'İsim',
  sifat: 'Sıfat',
  zarf: 'Zarf',
  'zamir-edat': 'Zamir & Edat',
  ifade: 'İfade',
};

const drMacStoreCache: Partial<Record<DrMacDeckVariant, DrMacVectorStore>> = {};
const drMacStorePromises: Partial<Record<DrMacDeckVariant, Promise<DrMacVectorStore>>> = {};

function withBaseUrl(relativePath: string): string {
  const base =
    typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL
      ? import.meta.env.BASE_URL
      : '/';
  const cleanBase = base.endsWith('/') ? base : `${base}/`;
  const cleanPath = relativePath.replace(/^\/+/, '');
  return `${cleanBase}${cleanPath}`;
}

export function stripArabicDiacritics(raw: string): string {
  return raw
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .trim();
}

export async function loadDrMacVectorStore(
  variant: DrMacDeckVariant = 'dr-mac'
): Promise<DrMacVectorStore> {
  const cached = drMacStoreCache[variant];
  if (cached) return cached;
  const inflight = drMacStorePromises[variant];
  if (inflight) return inflight;

  const dataPath = variant === 'dr-mac-2' ? 'data/vectors/dr-mac-2.json' : 'data/vectors/dr-mac.json';
  const label = variant === 'dr-mac-2' ? 'Dr.Mac2 Arapça' : 'Dr.Mac';
  const buildId = typeof __APP_BUILD_ID__ === 'string' && __APP_BUILD_ID__ ? __APP_BUILD_ID__ : '';
  const baseUrl = withBaseUrl(dataPath);
  const versionedUrl = buildId ? `${baseUrl}?v=${encodeURIComponent(buildId)}` : baseUrl;

  const fetchFreshOrCached = async (): Promise<Response> => {
    try {
      const res = await fetch(versionedUrl, { cache: 'no-cache' });
      if (res.ok) return res;
    } catch {
      // fall back to unversioned URL when offline on an older cache entry
    }
    return fetch(baseUrl);
  };

  const promise = fetchFreshOrCached()
    .then(async (res) => {
      if (!res.ok) {
        throw new Error(`${label} kelime vektör verisi yüklenemedi (${res.status}).`);
      }
      const rawData = (await res.json()) as DrMacVectorStore;
      const validCats = new Set<DrMacWordCategory>([
        'fiil',
        'isim',
        'sifat',
        'zarf',
        'zamir-edat',
        'ifade',
      ]);
      const normalizedWords: DrMacWordEntry[] = (rawData.words || []).map((w) => ({
        ...w,
        en: typeof w.en === 'string' ? w.en : '',
        tr: typeof w.tr === 'string' ? w.tr : '',
        speakText: typeof w.speakText === 'string' && w.speakText ? w.speakText : w.en || '',
        category: validCats.has(w.category) ? w.category : 'zamir-edat',
        clusters: Array.isArray(w.clusters) ? w.clusters : [],
        vec: w.vec && typeof w.vec === 'object' ? w.vec : {},
      }));
      const data: DrMacVectorStore = {
        ...rawData,
        idf: rawData.idf && typeof rawData.idf === 'object' ? rawData.idf : {},
        words: normalizedWords,
      };
      drMacStoreCache[variant] = data;
      delete drMacStorePromises[variant];
      return data;
    })
    .catch((err) => {
      delete drMacStorePromises[variant];
      throw err;
    });

  drMacStorePromises[variant] = promise;
  return promise;
}

/** Parse user-pasted or uploaded Arabic–Turkish lines into a DrMacVectorStore */
export function buildCustomDrMac2Store(
  baseStore: DrMacVectorStore,
  rawLines: string,
  lessonTitle: string,
  replaceAll: boolean
): { store: DrMacVectorStore; addedCount: number; newLessonId: string } {
  const lines = rawLines
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#'));

  const parsedEntries: { ar: string; translit?: string; tr: string; category: DrMacWordCategory }[] = [];

  for (const line of lines) {
    // Support: "Arapça | Okunuş | Türkçe", "Arapça = Türkçe", "Arapça - Türkçe", "Arapça\tTürkçe", "Arapça ; Türkçe"
    let ar = '';
    let translit: string | undefined;
    let tr = '';

    if (line.includes('|')) {
      const cols = line.split('|').map((c) => c.trim()).filter(Boolean);
      if (cols.length >= 3) {
        ar = cols[0];
        translit = cols[1];
        tr = cols.slice(2).join(' / ');
      } else if (cols.length === 2) {
        ar = cols[0];
        tr = cols[1];
      }
    } else if (line.includes('\t')) {
      const cols = line.split('\t').map((c) => c.trim()).filter(Boolean);
      if (cols.length >= 3) {
        ar = cols[0];
        translit = cols[1];
        tr = cols.slice(2).join(' / ');
      } else if (cols.length === 2) {
        ar = cols[0];
        tr = cols[1];
      }
    } else {
      const sepMatch = line.match(/^(.+?)\s*(?:=|;|—|–|\s-\s|:)\s*(.+)$/);
      if (sepMatch) {
        ar = sepMatch[1].trim();
        tr = sepMatch[2].trim();
      }
    }

    if (!ar || !tr) continue;

    // Infer category cleanly from Turkish meaning
    const normTr = normalizeTurkishAscii(tr);
    const category: DrMacWordCategory = /(?:mak|mek)(?:\b|$)/.test(normTr)
      ? 'fiil'
      : tr.split(/\s+/).length >= 3
      ? 'ifade'
      : 'isim';

    parsedEntries.push({ ar, translit, tr, category });
  }

  if (parsedEntries.length === 0) {
    return { store: baseStore, addedCount: 0, newLessonId: baseStore.lessons?.[0]?.id || 'ders-1' };
  }

  const existingWords = replaceAll ? [] : [...baseStore.words];
  const existingLessons = replaceAll ? [] : [...(baseStore.lessons || [])];
  const nextLessonNo = existingLessons.length + 1;
  const newLessonId = `ders-${nextLessonNo}`;
  const cleanTitle = lessonTitle.trim() || `${nextLessonNo}. Ders`;

  const startSeq = existingWords.length + 1;
  const newWords: DrMacWordEntry[] = parsedEntries.map((item, idx) => {
    const seq = startSeq + idx;
    const id = `dm2-u-${String(seq).padStart(3, '0')}`;
    const firstChar = (item.translit || item.tr).trim().charAt(0).toLocaleUpperCase('tr-TR') || 'A';
    return {
      id,
      en: item.ar,
      speakText: item.ar,
      translit: item.translit,
      tr: item.tr,
      page: nextLessonNo,
      letter: firstChar,
      category: item.category,
      clusters: [],
      lessons: [nextLessonNo],
      vec: {},
    };
  });

  const allWords = [...existingWords, ...newWords];

  // Rebuild sparse TF-IDF vectors across all words for instant search & smart quiz distractors
  const docTerms = allWords.map((w) => {
    const tf: Record<string, number> = {};
    const add = (k: string, v: number) => {
      tf[k] = (tf[k] || 0) + v;
    };
    add(`cat:${w.category}`, 1);
    for (const c of w.clusters) add(`cl:${c}`, 1.5);
    for (const tok of normalizeTurkishAscii(w.tr).split(' ').filter(Boolean)) {
      add(`tr:${tok}`, 2.5);
      if (tok.length >= 3) add(`tg3:${tok.slice(0, 3)}`, 1);
    }
    if (w.translit) {
      for (const tok of normalizeTurkishAscii(w.translit).split(' ').filter(Boolean)) {
        add(`en:${tok}`, 2.5);
        if (tok.length >= 3) add(`g3:${tok.slice(0, 3)}`, 1);
      }
    }
    return tf;
  });

  const df: Record<string, number> = {};
  for (const tf of docTerms) {
    for (const k of Object.keys(tf)) df[k] = (df[k] || 0) + 1;
  }
  const nDocs = allWords.length;
  const idf: Record<string, number> = {};
  for (const [k, count] of Object.entries(df)) {
    idf[k] = Number((Math.log((nDocs + 1) / (count + 1)) + 1).toFixed(4));
  }

  const enrichedWords = allWords.map((w, idx) => {
    const tf = docTerms[idx];
    const vec: Record<string, number> = {};
    let normSq = 0;
    for (const [k, count] of Object.entries(tf)) {
      const val = (1 + Math.log(count)) * idf[k];
      vec[k] = val;
      normSq += val * val;
    }
    const denom = Math.sqrt(normSq) || 1;
    for (const k of Object.keys(vec)) {
      vec[k] = Number((vec[k] / denom).toFixed(4));
    }
    return { ...w, vec };
  });

  const categoryCounts: Record<string, number> = {};
  for (const w of enrichedWords) {
    categoryCounts[w.category] = (categoryCounts[w.category] || 0) + 1;
  }
  const letters = Array.from(new Set(enrichedWords.map((w) => w.letter))).sort((a, b) =>
    a.localeCompare(b, 'tr-TR')
  );

  const newLesson: DrMacLesson = {
    id: newLessonId,
    lessonNo: nextLessonNo,
    title: cleanTitle,
    subtitle: `${newWords.length} Arapça–Türkçe kelime`,
    wordIds: newWords.map((w) => w.id),
  };

  const nextStore: DrMacVectorStore = {
    id: 'dr-mac-2',
    title: 'Dr.Mac2 Arapça–Türkçe Kelime Bankası',
    sourceRange: `${existingLessons.length + 1} Ders`,
    wordCount: enrichedWords.length,
    letters,
    categoryCounts,
    generatedAt: new Date().toISOString(),
    lessons: [...existingLessons, newLesson],
    idf,
    words: enrichedWords,
  };

  return { store: nextStore, addedCount: newWords.length, newLessonId };
}

function buildDrMacQueryVector(query: string, idf: Record<string, number>): Record<string, number> {
  const tf: Record<string, number> = {};
  const add = (key: string, weight: number) => {
    if (idf[key] !== undefined) {
      tf[key] = (tf[key] || 0) + weight;
    }
  };

  const norm = normalizeTurkishAscii(query);
  if (!norm) return {};
  const tokens = norm.split(' ').filter((t) => t.length >= 2);

  for (const tok of tokens) {
    add(`en:${tok}`, 3.0);
    add(`tr:${tok}`, 2.8);
    const stem = stemTurkishToken(tok);
    if (stem && stem !== tok && stem.length >= 3) {
      add(`tr:${stem}`, 2.0);
    }
    if (tok.length >= 3) {
      const padded = `^${tok}$`;
      for (let i = 0; i <= padded.length - 3; i++) {
        add(`g3:${padded.slice(i, i + 3)}`, 0.55);
      }
    }
    if (tok.length >= 4) {
      add(`tg3:${tok.slice(0, 3)}`, 0.45);
      if (tok.length >= 5) add(`tg3:${tok.slice(0, 4)}`, 0.55);
    }
  }
  if (tokens.length >= 2) {
    add(`en:${tokens.join('_')}`, 2.6);
  }

  const vec: Record<string, number> = {};
  let normSq = 0;
  for (const [term, count] of Object.entries(tf)) {
    const w = (1 + Math.log(count)) * (idf[term] || 1);
    vec[term] = w;
    normSq += w * w;
  }
  const denom = Math.sqrt(normSq);
  if (denom > 0) {
    for (const key of Object.keys(vec)) {
      vec[key] = vec[key] / denom;
    }
  }
  return vec;
}

/** Hybrid exact + prefix + sparse TF-IDF vector search across English/Arabic, transliteration & Turkish */
export function searchDrMacVectors(
  store: DrMacVectorStore,
  query: string,
  topK = 40
): DrMacSearchHit[] {
  const trimmed = query.trim();
  if (!trimmed) return [];

  const normQ = normalizeTurkishAscii(trimmed);
  const normArQ = stripArabicDiacritics(trimmed);
  const qVec = buildDrMacQueryVector(trimmed, store.idf);
  const hasVec = Object.keys(qVec).length > 0;

  const hits: DrMacSearchHit[] = [];

  for (const word of store.words) {
    const normEn = normalizeTurkishAscii(word.en);
    const normSpeak = normalizeTurkishAscii(word.speakText);
    const normTranslit = word.translit ? normalizeTurkishAscii(word.translit) : '';
    const normTr = normalizeTurkishAscii(word.tr);
    const normAr = stripArabicDiacritics(word.en);
    const normArSpeak = stripArabicDiacritics(word.speakText);

    let score = hasVec ? cosineSparse(qVec, word.vec).score : 0;
    let matchType: DrMacSearchHit['matchType'] = 'vector';

    if (
      (normQ && (normEn === normQ || normSpeak === normQ || normTranslit === normQ || normTr === normQ)) ||
      (normArQ && (normAr === normArQ || normArSpeak === normArQ))
    ) {
      score += 1.6;
      matchType = 'exact';
    } else if (
      (normQ &&
        (normEn.startsWith(normQ) ||
          normSpeak.startsWith(normQ) ||
          normTranslit.startsWith(normQ) ||
          normTr.startsWith(normQ))) ||
      (normArQ && (normAr.startsWith(normArQ) || normArSpeak.startsWith(normArQ)))
    ) {
      score += 0.95;
      matchType = 'prefix';
    } else if (
      (normQ.length >= 2 &&
        (normEn.includes(normQ) || normTranslit.includes(normQ) || normTr.includes(normQ))) ||
      (normArQ.length >= 2 && (normAr.includes(normArQ) || normArSpeak.includes(normArQ)))
    ) {
      score += 0.55;
      matchType = 'prefix';
    }

    if (score >= 0.14) {
      hits.push({
        word,
        score: Number(score.toFixed(4)),
        matchType,
      });
    }
  }

  hits.sort((a, b) => b.score - a.score);
  return hits.slice(0, topK);
}

/** Find semantically / morphologically related words via cosine similarity on sparse vectors */
export function findRelatedDrMacWords(
  store: DrMacVectorStore,
  targetWord: DrMacWordEntry,
  topK = 5
): { word: DrMacWordEntry; score: number }[] {
  const scored: { word: DrMacWordEntry; score: number }[] = [];
  const targetClusters = new Set(Array.isArray(targetWord.clusters) ? targetWord.clusters : []);

  for (const candidate of store.words) {
    if (candidate.id === targetWord.id) continue;
    let { score } = cosineSparse(targetWord.vec, candidate.vec);
    const candClusters = Array.isArray(candidate.clusters) ? candidate.clusters : [];
    if (targetClusters.size > 0 && candClusters.some((c) => targetClusters.has(c))) {
      score += 0.08;
    }
    if (score > 0.08) {
      scored.push({ word: candidate, score });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, topK);
}

/** Resolve ordered word entries for a specific Dr.Mac lesson */
export function getDrMacLessonWords(
  store: DrMacVectorStore,
  lesson: DrMacLesson | null | undefined
): DrMacWordEntry[] {
  if (!lesson) return [];
  const byId = new Map<string, DrMacWordEntry>();
  for (const w of store.words) byId.set(w.id, w);
  const result: DrMacWordEntry[] = [];
  for (const id of lesson.wordIds) {
    const found = byId.get(id);
    if (found) result.push(found);
  }
  return result;
}

/** Return the paired antonym word inside a lesson if one is defined */
export function getLessonOppositeWord(
  store: DrMacVectorStore,
  lesson: DrMacLesson | null | undefined,
  wordId: string
): DrMacWordEntry | null {
  if (!lesson?.pairs?.length) return null;
  for (const [a, b] of lesson.pairs) {
    if (a === wordId) return store.words.find((w) => w.id === b) || null;
    if (b === wordId) return store.words.find((w) => w.id === a) || null;
  }
  return null;
}

/** Build 4-option active-recall quiz choices preferring active lesson / same-category & vector-close distractors */
export function buildSmartQuizOptions(
  store: DrMacVectorStore,
  target: DrMacWordEntry,
  seed: number,
  preferredPool?: DrMacWordEntry[]
): DrMacWordEntry[] {
  const sourcePool = preferredPool && preferredPool.length >= 4 ? preferredPool : store.words;
  const sameCategoryPool = sourcePool.filter(
    (w) =>
      w.id !== target.id &&
      w.tr.toLowerCase().trim() !== target.tr.toLowerCase().trim() &&
      w.category === target.category
  );

  // Pick 1 vector-related distractor (within sourcePool when scoped to a lesson) + 2 pseudo-random distractors
  const allowedIds = new Set(sourcePool.map((w) => w.id));
  const related = findRelatedDrMacWords(store, target, 12)
    .map((r) => r.word)
    .filter(
      (w) =>
        allowedIds.has(w.id) &&
        w.tr.toLowerCase().trim() !== target.tr.toLowerCase().trim()
    );

  const distractors: DrMacWordEntry[] = [];
  const usedIds = new Set<string>([target.id]);
  const usedTr = new Set<string>([target.tr.toLowerCase().trim()]);

  const tryAdd = (w: DrMacWordEntry | undefined) => {
    if (!w) return false;
    const trKey = w.tr.toLowerCase().trim();
    if (usedIds.has(w.id) || usedTr.has(trKey)) return false;
    usedIds.add(w.id);
    usedTr.add(trKey);
    distractors.push(w);
    return true;
  };

  if (related.length > 0) {
    tryAdd(related[seed % Math.min(related.length, 4)]);
  }

  let s = (seed * 2654435761 + 1013904223) >>> 0;
  const nextInt = (max: number) => {
    s = (Math.imul(s ^ (s >>> 15), 1 | s) + 0x6d2b79f5) >>> 0;
    return max > 0 ? s % max : 0;
  };

  const primaryPool = sameCategoryPool.length >= 3 ? sameCategoryPool : sourcePool;
  let guard = 0;
  while (distractors.length < 3 && guard < 80) {
    guard++;
    const cand = primaryPool[nextInt(primaryPool.length)];
    tryAdd(cand);
  }

  // Fill remaining from sourcePool (e.g. other words in same lesson) before whole bank
  let sIdx = 0;
  while (distractors.length < 3 && sIdx < sourcePool.length) {
    tryAdd(sourcePool[(sIdx + seed) % sourcePool.length]);
    sIdx++;
  }

  // Fallback across entire vocabulary if needed
  let idx = 0;
  while (distractors.length < 3 && idx < store.words.length) {
    tryAdd(store.words[idx]);
    idx++;
  }

  const options = [target, ...distractors];
  for (let i = options.length - 1; i > 0; i--) {
    const j = nextInt(i + 1);
    [options[i], options[j]] = [options[j], options[i]];
  }
  return options;
}
