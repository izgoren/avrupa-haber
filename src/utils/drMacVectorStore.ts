import { cosineSparse, normalizeTurkishAscii, stemTurkishToken } from './courseVectorStore';

export type DrMacWordCategory = 'fiil' | 'isim' | 'sifat' | 'zarf' | 'zamir-edat' | 'ifade';

export interface DrMacWordEntry {
  id: string;
  en: string;
  speakText: string;
  tr: string;
  page: number;
  letter: string;
  category: DrMacWordCategory;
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
  id: 'dr-mac';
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

let drMacStoreCache: DrMacVectorStore | null = null;
let drMacStorePromise: Promise<DrMacVectorStore> | null = null;

function withBaseUrl(relativePath: string): string {
  const base =
    typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL
      ? import.meta.env.BASE_URL
      : '/';
  const cleanBase = base.endsWith('/') ? base : `${base}/`;
  const cleanPath = relativePath.replace(/^\/+/, '');
  return `${cleanBase}${cleanPath}`;
}

export async function loadDrMacVectorStore(): Promise<DrMacVectorStore> {
  if (drMacStoreCache) return drMacStoreCache;
  if (drMacStorePromise) return drMacStorePromise;

  drMacStorePromise = fetch(withBaseUrl('data/vectors/dr-mac.json'))
    .then(async (res) => {
      if (!res.ok) {
        throw new Error(`Dr.Mac kelime vektör verisi yüklenemedi (${res.status}).`);
      }
      const data = (await res.json()) as DrMacVectorStore;
      drMacStoreCache = data;
      drMacStorePromise = null;
      return data;
    })
    .catch((err) => {
      drMacStorePromise = null;
      throw err;
    });

  return drMacStorePromise;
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

/** Hybrid exact + prefix + sparse TF-IDF vector search across English & Turkish */
export function searchDrMacVectors(
  store: DrMacVectorStore,
  query: string,
  topK = 40
): DrMacSearchHit[] {
  const trimmed = query.trim();
  if (!trimmed) return [];

  const normQ = normalizeTurkishAscii(trimmed);
  const qVec = buildDrMacQueryVector(trimmed, store.idf);
  const hasVec = Object.keys(qVec).length > 0;

  const hits: DrMacSearchHit[] = [];

  for (const word of store.words) {
    const normEn = normalizeTurkishAscii(word.en);
    const normSpeak = normalizeTurkishAscii(word.speakText);
    const normTr = normalizeTurkishAscii(word.tr);

    let score = hasVec ? cosineSparse(qVec, word.vec).score : 0;
    let matchType: DrMacSearchHit['matchType'] = 'vector';

    if (normEn === normQ || normSpeak === normQ || normTr === normQ) {
      score += 1.6;
      matchType = 'exact';
    } else if (
      normEn.startsWith(normQ) ||
      normSpeak.startsWith(normQ) ||
      normTr.startsWith(normQ)
    ) {
      score += 0.95;
      matchType = 'prefix';
    } else if (normQ.length >= 2 && (normEn.includes(normQ) || normTr.includes(normQ))) {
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
  const targetClusters = new Set(targetWord.clusters);

  for (const candidate of store.words) {
    if (candidate.id === targetWord.id) continue;
    let { score } = cosineSparse(targetWord.vec, candidate.vec);
    if (targetClusters.size > 0 && candidate.clusters.some((c) => targetClusters.has(c))) {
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
