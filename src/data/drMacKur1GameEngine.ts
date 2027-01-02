import { DR_MAC_50_WEEK_LESSONS } from './drMac50WeekLessons';
import { DR_MAC_50_WEEK_NOTES, type DrMacWeeklyLessonNote } from './drMac50WeekNotes';
import { DR_MAC_ARABIC_1KUR_LESSONS } from './drMacArabic1KurLessons';
import { DR_MAC_ARABIC_1KUR_NOTES } from './drMacArabic1KurNotes';
import { generateArabicWeeklyQuizQuestions } from './drMacArabicQuizGenerator';
import { generateWeeklyQuizQuestions } from './drMacWeeklyQuizGenerator';
import {
  getDrMacLessonWords,
  type DrMacDeckVariant,
  type DrMacVectorStore,
  type DrMacWordEntry,
} from '../utils/drMacVectorStore';

export type Kur1GameMode = 'karma' | 'kelime' | 'konu';
export type Kur1WeekSelection = number | 'kur-1-mix';

export type Kur1GameCardKind =
  | 'word-to-tr'
  | 'tr-to-word'
  | 'word-tf'
  | 'grammar'
  | 'example';

export interface Kur1WeekMeta {
  week: number;
  lessonId: string;
  topic: string;
  rule: string;
  summary: string;
  words: DrMacWordEntry[];
  hasExplicitLessonDeck: boolean;
  exampleCount: number;
}

export interface Kur1GameCard {
  id: string;
  week: number;
  weekTopic: string;
  kind: Kur1GameCardKind;
  badge: string;
  prompt: string;
  headline?: string;
  headlineLang?: 'en' | 'ar' | 'tr';
  subtext?: string;
  options: string[];
  optionsLang?: 'en' | 'ar' | 'tr';
  correctIndex: number;
  explanation: string;
  wordEntry?: DrMacWordEntry;
}

function createRng(seed: number): () => number {
  let s = (seed >>> 0) || 123456789;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

function shuffleWithRng<T>(items: T[], rng: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

function formatShortMeaning(tr: string): string {
  const clean = tr.trim();
  if (clean.length <= 36) return clean;
  const firstPart = clean.split(/[;,/]/)[0]?.trim();
  return firstPart && firstPart.length >= 2 ? firstPart : clean;
}

function normalizeTextKey(value: string): string {
  return value.trim().toLocaleLowerCase('tr-TR').replace(/\s+/g, ' ');
}

function buildWeekWordPartitions(
  store: DrMacVectorStore,
  totalWeeks: number
): Map<number, { words: DrMacWordEntry[]; hasExplicitLessonDeck: boolean }> {
  const result = new Map<number, { words: DrMacWordEntry[]; hasExplicitLessonDeck: boolean }>();
  const usedIds = new Set<string>();

  // First bind explicit weekly lesson decks (e.g. ders-1..ders-5 for EN, ders-1..ders-4 for AR)
  for (let week = 1; week <= totalWeeks; week++) {
    const lessonId = `ders-${week}`;
    const lesson = (store.lessons || []).find((l) => l.id === lessonId);
    if (lesson) {
      const lessonWords = getDrMacLessonWords(store, lesson);
      if (lessonWords.length > 0) {
        result.set(week, { words: lessonWords, hasExplicitLessonDeck: true });
        for (const w of lessonWords) usedIds.add(w.id);
      }
    }
  }

  // Partition remaining 1. Kur words deterministically across the remaining weeks (up to 25)
  const remainingWeeks: number[] = [];
  for (let week = 1; week <= totalWeeks; week++) {
    if (!result.has(week)) remainingWeeks.push(week);
  }

  if (remainingWeeks.length > 0) {
    const remainingWords = store.words.filter((w) => !usedIds.has(w.id));
    const pool = remainingWords.length >= remainingWeeks.length ? remainingWords : store.words;
    const baseSize = Math.floor(pool.length / remainingWeeks.length);
    const extra = pool.length % remainingWeeks.length;

    let cursor = 0;
    remainingWeeks.forEach((week, idx) => {
      const size = baseSize + (idx < extra ? 1 : 0);
      let slice = pool.slice(cursor, cursor + size);
      cursor += size;

      // Guarantee at least 6 words per week for smooth 4-choice distractors
      if (slice.length < 6 && store.words.length >= 6) {
        const seen = new Set(slice.map((w) => w.id));
        const offset = (week * 7) % store.words.length;
        for (let k = 0; k < store.words.length && slice.length < 8; k++) {
          const cand = store.words[(offset + k) % store.words.length];
          if (!seen.has(cand.id)) {
            seen.add(cand.id);
            slice = [...slice, cand];
          }
        }
      }

      result.set(week, { words: slice, hasExplicitLessonDeck: false });
    });
  }

  return result;
}

export function getKur1WeekCatalog(
  variant: DrMacDeckVariant,
  store: DrMacVectorStore
): Kur1WeekMeta[] {
  const isArabic = variant === 'dr-mac-2';
  const lessons = (isArabic ? DR_MAC_ARABIC_1KUR_LESSONS : DR_MAC_50_WEEK_LESSONS)
    .filter((l) => l.week >= 1 && l.week <= 25)
    .sort((a, b) => a.week - b.week);

  const notesMap: Record<string, DrMacWeeklyLessonNote> = isArabic
    ? DR_MAC_ARABIC_1KUR_NOTES
    : DR_MAC_50_WEEK_NOTES;

  const wordPartitions = buildWeekWordPartitions(store, 25);

  return lessons.map((lesson) => {
    const note = notesMap[lesson.id];
    const part = wordPartitions.get(lesson.week);
    return {
      week: lesson.week,
      lessonId: lesson.id,
      topic: lesson.topic,
      rule: note?.rule || lesson.topic,
      summary: note?.summary || `${lesson.week}. Hafta 1. Kur konusu`,
      words: part?.words || store.words.slice(0, 12),
      hasExplicitLessonDeck: Boolean(part?.hasExplicitLessonDeck),
      exampleCount: (note?.examples?.length || 0) + (note?.exercises?.length || 0),
    };
  });
}

function pickUniqueWordDistractors(
  target: DrMacWordEntry,
  primaryPool: DrMacWordEntry[],
  fallbackPool: DrMacWordEntry[],
  field: 'tr' | 'en',
  needed: number,
  rng: () => number
): string[] {
  const targetVal = field === 'tr' ? formatShortMeaning(target.tr) : target.en.trim();
  const seen = new Set<string>([normalizeTextKey(targetVal)]);
  const picked: string[] = [];

  const scan = (pool: DrMacWordEntry[]) => {
    const shuffled = shuffleWithRng(pool, rng);
    for (const w of shuffled) {
      if (picked.length >= needed) break;
      if (w.id === target.id) continue;
      const val = field === 'tr' ? formatShortMeaning(w.tr) : w.en.trim();
      const key = normalizeTextKey(val);
      if (!val || seen.has(key)) continue;
      seen.add(key);
      picked.push(val);
    }
  };

  scan(primaryPool);
  if (picked.length < needed) scan(fallbackPool);
  return picked.slice(0, needed);
}

function buildWordCards(params: {
  isArabic: boolean;
  weekMeta: Kur1WeekMeta;
  allWords: DrMacWordEntry[];
  count: number;
  rng: () => number;
  includeTrueFalse: boolean;
}): Kur1GameCard[] {
  const { isArabic, weekMeta, allWords, count, rng, includeTrueFalse } = params;
  const targetLang: 'ar' | 'en' = isArabic ? 'ar' : 'en';
  const langLabel = isArabic ? 'Arapça' : 'İngilizce';

  const candidates = shuffleWithRng(weekMeta.words, rng);
  const cards: Kur1GameCard[] = [];

  for (let i = 0; i < count && candidates.length > 0; i++) {
    const word = candidates[i % candidates.length];
    const shortTr = formatShortMeaning(word.tr);

    // Mix simple game mechanics: EN->TR, TR->EN, and occasional Doğru/Yanlış quick-check
    const roll = i % 5;
    if (includeTrueFalse && roll === 4 && weekMeta.words.length >= 2) {
      const showTruth = rng() >= 0.45;
      let shownTr = shortTr;
      if (!showTruth) {
        const wrongChoices = pickUniqueWordDistractors(word, weekMeta.words, allWords, 'tr', 1, rng);
        if (wrongChoices.length > 0) shownTr = wrongChoices[0];
      }
      const isActuallyTrue = normalizeTextKey(shownTr) === normalizeTextKey(shortTr);

      cards.push({
        id: `w-tf-${weekMeta.week}-${i}-${word.id}`,
        week: weekMeta.week,
        weekTopic: weekMeta.topic,
        kind: 'word-tf',
        badge: 'Doğru / Yanlış',
        prompt: 'Bu kelime–anlam eşleşmesi doğru mu?',
        headline: word.en,
        headlineLang: targetLang,
        subtext: `= "${shownTr}"`,
        options: ['Doğru', 'Yanlış'],
        optionsLang: 'tr',
        correctIndex: isActuallyTrue ? 0 : 1,
        explanation: `${word.en} → ${word.tr}${word.translit ? ` (${word.translit})` : ''}`,
        wordEntry: word,
      });
      continue;
    }

    if (roll === 2) {
      // Reverse: Turkish -> Target word
      const distractors = pickUniqueWordDistractors(word, weekMeta.words, allWords, 'en', 3, rng);
      if (distractors.length === 3) {
        const allOpts = shuffleWithRng([word.en.trim(), ...distractors], rng);
        cards.push({
          id: `w-tr-${weekMeta.week}-${i}-${word.id}`,
          week: weekMeta.week,
          weekTopic: weekMeta.topic,
          kind: 'tr-to-word',
          badge: `Türkçe → ${langLabel}`,
          prompt: `Aşağıdakilerden hangisinin anlamı "${shortTr}"?`,
          headline: shortTr,
          headlineLang: 'tr',
          options: allOpts,
          optionsLang: targetLang,
          correctIndex: allOpts.indexOf(word.en.trim()),
          explanation: `${word.en} = ${word.tr}${word.translit ? ` (${word.translit})` : ''}`,
          wordEntry: word,
        });
        continue;
      }
    }

    // Default: Target word -> Turkish meaning
    const distractors = pickUniqueWordDistractors(word, weekMeta.words, allWords, 'tr', 3, rng);
    if (distractors.length === 3) {
      const allOpts = shuffleWithRng([shortTr, ...distractors], rng);
      cards.push({
        id: `w-en-${weekMeta.week}-${i}-${word.id}`,
        week: weekMeta.week,
        weekTopic: weekMeta.topic,
        kind: 'word-to-tr',
        badge: 'Kelime Anlamı',
        prompt: 'Bu kelimenin Türkçe karşılığı hangisidir?',
        headline: word.en,
        headlineLang: targetLang,
        subtext: word.translit ? `Okunuş: ${word.translit}` : undefined,
        options: allOpts,
        optionsLang: 'tr',
        correctIndex: allOpts.indexOf(shortTr),
        explanation: `${word.en} = ${word.tr}`,
        wordEntry: word,
      });
    }
  }

  return cards;
}

function buildExampleCards(params: {
  isArabic: boolean;
  weekMeta: Kur1WeekMeta;
  allNotes: Record<string, DrMacWeeklyLessonNote>;
  count: number;
  rng: () => number;
}): Kur1GameCard[] {
  const { isArabic, weekMeta, allNotes, count, rng } = params;
  const note = allNotes[weekMeta.lessonId];
  if (!note) return [];

  const ownPairs = [
    ...(note.examples || []).map((ex) => ({ en: ex.en.trim(), tr: ex.tr.trim() })),
    ...(note.exercises || []).map((ex) => ({ en: ex.en.trim(), tr: ex.tr.trim() })),
  ].filter((p) => p.en.length >= 3 && p.tr.length >= 3 && p.en.length <= 90 && p.tr.length <= 95);

  if (ownPairs.length === 0) return [];

  const otherTrs: string[] = [];
  const otherEns: string[] = [];
  for (const [id, n] of Object.entries(allNotes)) {
    if (id === weekMeta.lessonId) continue;
    for (const ex of n.examples || []) {
      if (ex.tr && ex.tr.length <= 95) otherTrs.push(ex.tr.trim());
      if (ex.en && ex.en.length <= 90) otherEns.push(ex.en.trim());
    }
  }

  const shuffledOwn = shuffleWithRng(ownPairs, rng);
  const cards: Kur1GameCard[] = [];

  // Forward pass: target language -> Turkish
  for (let idx = 0; idx < shuffledOwn.length && cards.length < count; idx++) {
    const ex = shuffledOwn[idx];
    const seen = new Set<string>([normalizeTextKey(ex.tr)]);
    const distractors: string[] = [];

    for (const candidate of shuffleWithRng(
      [...ownPairs.map((p) => p.tr), ...otherTrs],
      rng
    )) {
      if (distractors.length >= 3) break;
      const key = normalizeTextKey(candidate);
      if (seen.has(key)) continue;
      seen.add(key);
      distractors.push(candidate);
    }

    if (distractors.length === 3) {
      const options = shuffleWithRng([ex.tr, ...distractors], rng);
      cards.push({
        id: `ex-fwd-${weekMeta.week}-${idx}`,
        week: weekMeta.week,
        weekTopic: weekMeta.topic,
        kind: 'example',
        badge: 'Haftanın Cümlesi',
        prompt: `${weekMeta.week}. Hafta örneğinin doğru anlamı hangisidir?`,
        headline: ex.en,
        headlineLang: isArabic ? 'ar' : 'en',
        options,
        optionsLang: 'tr',
        correctIndex: options.indexOf(ex.tr),
        explanation: `${ex.en} → ${ex.tr}`,
      });
    }
  }

  // Reverse pass when more example cards are needed: Turkish -> target language
  if (cards.length < count) {
    const langLabel = isArabic ? 'Arapça' : 'İngilizce';
    for (let idx = 0; idx < shuffledOwn.length && cards.length < count; idx++) {
      const ex = shuffledOwn[idx];
      const seen = new Set<string>([normalizeTextKey(ex.en)]);
      const distractors: string[] = [];

      for (const candidate of shuffleWithRng(
        [...ownPairs.map((p) => p.en), ...otherEns],
        rng
      )) {
        if (distractors.length >= 3) break;
        const key = normalizeTextKey(candidate);
        if (seen.has(key)) continue;
        seen.add(key);
        distractors.push(candidate);
      }

      if (distractors.length === 3) {
        const options = shuffleWithRng([ex.en, ...distractors], rng);
        cards.push({
          id: `ex-rev-${weekMeta.week}-${idx}`,
          week: weekMeta.week,
          weekTopic: weekMeta.topic,
          kind: 'example',
          badge: `Cümle Kur (${langLabel})`,
          prompt: `"${ex.tr}" cümlesinin ${langLabel} karşılığı hangisidir?`,
          headline: ex.tr,
          headlineLang: 'tr',
          options,
          optionsLang: isArabic ? 'ar' : 'en',
          correctIndex: options.indexOf(ex.en),
          explanation: `${ex.tr} → ${ex.en}`,
        });
      }
    }
  }

  return cards;
}

function buildGrammarCards(params: {
  isArabic: boolean;
  weekMeta: Kur1WeekMeta;
  count: number;
  seed: number;
}): Kur1GameCard[] {
  const { isArabic, weekMeta, count, seed } = params;
  const generated = isArabic
    ? generateArabicWeeklyQuizQuestions({
        scope: 'single-week',
        week: weekMeta.week,
        count: Math.max(count + 2, 6),
        seed,
      })
    : generateWeeklyQuizQuestions({
        scope: 'single-week',
        week: weekMeta.week,
        count: Math.max(count + 2, 6),
        seed,
      });

  return generated
    .filter((q) => {
      const uniq = new Set(q.options.map((o) => normalizeTextKey(o)));
      return q.options.length === 4 && uniq.size === 4 && q.correctIndex >= 0 && q.correctIndex < 4;
    })
    .slice(0, count)
    .map((q, idx) => ({
      id: `gr-${weekMeta.week}-${idx}-${q.id}`,
      week: q.week,
      weekTopic: weekMeta.topic,
      kind: 'grammar',
      badge: 'Konu & Kural',
      prompt: q.prompt,
      headline: q.quote
        ? q.quote.replace(/^"+|"+$/g, '')
        : q.compareA && q.compareB
        ? `${q.compareA}\n${q.compareB}`
        : undefined,
      headlineLang: isArabic ? 'ar' : 'en',
      options: q.options,
      optionsLang: 'tr',
      correctIndex: q.correctIndex,
      explanation: q.explanation,
    }));
}

export function buildKur1GameRound(params: {
  variant: DrMacDeckVariant;
  weekSelection: Kur1WeekSelection;
  mode: Kur1GameMode;
  store: DrMacVectorStore;
  seed?: number;
  count?: number;
}): Kur1GameCard[] {
  const { variant, weekSelection, mode, store, count = 10 } = params;
  const seed = params.seed ?? (Date.now() % 1_000_000);
  const rng = createRng(seed);
  const isArabic = variant === 'dr-mac-2';
  const catalog = getKur1WeekCatalog(variant, store);
  const allNotes = isArabic ? DR_MAC_ARABIC_1KUR_NOTES : DR_MAC_50_WEEK_NOTES;

  if (weekSelection === 'kur-1-mix') {
    const pickedWeeks = shuffleWithRng(catalog, rng).slice(0, count);
    const cards: Kur1GameCard[] = [];

    pickedWeeks.forEach((weekMeta, idx) => {
      if (mode === 'kelime') {
        const wc = buildWordCards({
          isArabic,
          weekMeta,
          allWords: store.words,
          count: 1,
          rng,
          includeTrueFalse: idx % 3 === 2,
        });
        if (wc[0]) cards.push(wc[0]);
      } else if (mode === 'konu') {
        const gc = buildGrammarCards({
          isArabic,
          weekMeta,
          count: 1,
          seed: seed + idx * 37 + weekMeta.week,
        });
        if (gc[0]) cards.push(gc[0]);
      } else {
        // Karma: alternate word and topic cards across random 1. Kur weeks
        if (idx % 2 === 0) {
          const wc = buildWordCards({
            isArabic,
            weekMeta,
            allWords: store.words,
            count: 1,
            rng,
            includeTrueFalse: idx % 4 === 2,
          });
          if (wc[0]) cards.push(wc[0]);
        } else {
          const gc = buildGrammarCards({
            isArabic,
            weekMeta,
            count: 1,
            seed: seed + idx * 53 + weekMeta.week,
          });
          if (gc[0]) cards.push(gc[0]);
        }
      }
    });

    return cards.slice(0, count);
  }

  const weekMeta = catalog.find((w) => w.week === weekSelection) || catalog[0];
  if (!weekMeta) return [];

  if (mode === 'kelime') {
    return buildWordCards({
      isArabic,
      weekMeta,
      allWords: store.words,
      count,
      rng,
      includeTrueFalse: true,
    });
  }

  if (mode === 'konu') {
    const grammarCards = buildGrammarCards({
      isArabic,
      weekMeta,
      count: Math.max(count - 3, 6),
      seed,
    });
    const exampleNeeded = Math.max(3, count - grammarCards.length);
    const exampleCards = buildExampleCards({
      isArabic,
      weekMeta,
      allNotes,
      count: exampleNeeded,
      rng,
    });
    const combined = shuffleWithRng([...grammarCards, ...exampleCards], rng);
    if (combined.length < count) {
      const topUp = buildWordCards({
        isArabic,
        weekMeta,
        allWords: store.words,
        count: count - combined.length,
        rng,
        includeTrueFalse: true,
      });
      combined.push(...topUp);
    }
    return combined.slice(0, count);
  }

  // 'karma': balanced 5 word cards + 3 grammar cards + 2 example cards = 10 fun varied cards
  const wordTarget = Math.ceil(count / 2);
  const exampleTarget = 2;
  const grammarTarget = Math.max(1, count - wordTarget - exampleTarget);

  const wordCards = buildWordCards({
    isArabic,
    weekMeta,
    allWords: store.words,
    count: wordTarget,
    rng,
    includeTrueFalse: true,
  });
  const grammarCards = buildGrammarCards({
    isArabic,
    weekMeta,
    count: grammarTarget,
    seed,
  });
  const exampleCards = buildExampleCards({
    isArabic,
    weekMeta,
    allNotes,
    count: Math.max(exampleTarget, count - wordCards.length - grammarCards.length),
    rng,
  });

  // Interleave word & topic cards so gameplay alternates smoothly
  const topicCards = shuffleWithRng([...grammarCards, ...exampleCards], rng);
  const mixed: Kur1GameCard[] = [];
  const maxLen = Math.max(wordCards.length, topicCards.length);
  for (let i = 0; i < maxLen && mixed.length < count; i++) {
    if (wordCards[i] && mixed.length < count) mixed.push(wordCards[i]);
    if (topicCards[i] && mixed.length < count) mixed.push(topicCards[i]);
  }

  if (mixed.length < count) {
    const extraWords = buildWordCards({
      isArabic,
      weekMeta,
      allWords: store.words,
      count: count - mixed.length,
      rng,
      includeTrueFalse: true,
    });
    mixed.push(...extraWords);
  }

  return mixed.slice(0, count);
}
