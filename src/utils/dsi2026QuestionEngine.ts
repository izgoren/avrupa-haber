import {
  DSI_BOOKLET_MAP,
  DSI_BOOKLETS_2026,
  type DsiBooklet2026,
  type DsiBookletCategory,
} from '../data/courses/dsiBooklets2026';
import { DSI_TOPICS } from '../data/courses/dsiNotes';
import type {
  DsiQuestionDifficulty,
  GeneratedDsiQuestion,
  OptionKey,
  QuizOption,
  QuizQuestion,
} from '../types';

export interface DsiBookletSection {
  ref: string;
  body: string;
}

export interface DsiBookletContent {
  id: string;
  order: number;
  code: string;
  title: string;
  shortTitle: string;
  category: DsiBookletCategory;
  categoryLabel: string;
  pageCount: number;
  sectionCount: number;
  sections: DsiBookletSection[];
}

interface BankPayload {
  version: string;
  total: number;
  questions: GeneratedDsiQuestion[];
}

export interface GenerateDsi2026Params {
  bookletId: string; // specific booklet id or 'karma'
  category?: 'tumu' | DsiBookletCategory;
  count: number;
  optionCount: 4 | 5;
  difficulty: DsiQuestionDifficulty;
  focusNote?: string;
  excludeStems?: string[];
}

export interface GenerateDsi2026Result {
  questions: GeneratedDsiQuestion[];
  sourceBooklets: { id: string; order: number; title: string; shortTitle: string }[];
}

const OPTION_KEYS_5: OptionKey[] = ['A', 'B', 'C', 'D', 'E'];
const OPTION_KEYS_4: OptionKey[] = ['A', 'B', 'C', 'D'];

let cachedBank: GeneratedDsiQuestion[] | null = null;
const cachedBookletContents = new Map<string, DsiBookletContent>();

export function withBaseUrl(path: string): string {
  const base = (import.meta.env?.BASE_URL as string | undefined) || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  return `${normalizedBase}${path.replace(/^\/+/, '')}`;
}

export async function loadDsi2026Bank(): Promise<GeneratedDsiQuestion[]> {
  if (cachedBank) return cachedBank;
  const res = await fetch(withBaseUrl('/data/dsi2026/bank.json'));
  if (!res.ok) {
    throw new Error('2026 soru bankası yüklenemedi.');
  }
  const payload = (await res.json()) as BankPayload;
  cachedBank = Array.isArray(payload.questions) ? payload.questions : [];
  return cachedBank;
}

export async function loadDsi2026BookletContent(bookletId: string): Promise<DsiBookletContent> {
  const existing = cachedBookletContents.get(bookletId);
  if (existing) return existing;

  const booklet = DSI_BOOKLET_MAP[bookletId];
  if (!booklet) {
    throw new Error('Seçili 2026 kitapçığı bulunamadı.');
  }

  const res = await fetch(withBaseUrl(booklet.dataPath));
  if (!res.ok) {
    throw new Error(`${booklet.shortTitle} metin verisi yüklenemedi.`);
  }
  const payload = (await res.json()) as DsiBookletContent;
  cachedBookletContents.set(bookletId, payload);
  return payload;
}

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function normalizeStemKey(text: string): string {
  return text
    .toLocaleLowerCase('tr-TR')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
    .slice(0, 180);
}

function adaptQuestionOptionCount(
  q: GeneratedDsiQuestion,
  optionCount: 4 | 5,
  uniqueId: string
): GeneratedDsiQuestion {
  const targetKeys = optionCount === 4 ? OPTION_KEYS_4 : OPTION_KEYS_5;
  const correctOpt = q.options.find((o) => o.key === q.correctAnswer) || q.options[0];
  const distractors = q.options.filter((o) => o.key !== correctOpt.key);

  const chosenTexts = [
    correctOpt.text,
    ...shuffleArray(distractors)
      .slice(0, optionCount - 1)
      .map((d) => d.text),
  ];

  const shuffledTexts = shuffleArray(chosenTexts);
  const newOptions = shuffledTexts.map((text, idx) => ({
    key: targetKeys[idx],
    text,
  }));
  const newCorrectKey =
    newOptions.find((o) => o.text === correctOpt.text)?.key ?? targetKeys[0];

  return {
    ...q,
    id: uniqueId,
    options: newOptions,
    correctAnswer: newCorrectKey,
    createdAt: new Date().toISOString(),
  };
}

// --- Client-Side Deterministic Article Question Synthesizer ---

const AUTHORITY_TERMS = [
  'Türkiye Büyük Millet Meclisi',
  'Cumhurbaşkanı',
  'Anayasa Mahkemesi',
  'Tarım ve Orman Bakanlığı',
  'Devlet Su İşleri Genel Müdürlüğü',
  'Yüksek Disiplin Kurulu',
  'Bilgi Edinme Değerlendirme Kurulu',
  'Kamu İhale Kurumu',
  'Kamu Görevlileri Etik Kurulu',
  'Kişisel Verileri Koruma Kurulu',
  'Danıştay',
  'Sayıştay',
  'Hazine ve Maliye Bakanlığı',
  'Çalışma ve Sosyal Güvenlik Bakanlığı',
  'İçişleri Bakanlığı',
  'Genel Müdürlük',
  'Bölge Müdürlüğü',
  'Disiplin Kurulu',
  'Üst Yönetici',
  'Harcama Yetkilisi',
];

const DURATION_UNITS: Record<string, number[]> = {
  'iş günü': [3, 5, 7, 10, 15, 20, 30, 45],
  gün: [3, 5, 7, 10, 15, 20, 30, 45, 60, 90],
  ay: [1, 2, 3, 4, 6, 9, 12, 18, 24],
  yıl: [1, 2, 3, 4, 5, 6, 7, 10, 15, 20],
};

function cleanSentence(raw: string): string {
  return raw
    .replace(/\s+/g, ' ')
    .replace(/^\(\d+\)\s*/, '')
    .replace(/^[a-zçğıöşü]\)\s*/i, '')
    .trim();
}

function extractCleanSentences(sections: DsiBookletSection[]): Array<{ ref: string; text: string }> {
  const out: Array<{ ref: string; text: string }> = [];
  for (const sec of sections) {
    if (sec.ref === 'Genel / Başlık') continue;
    const rawParts = sec.body
      .replace(/\n+/g, ' ')
      .split(/(?<=[.])\s+(?=[A-ZÇĞİÖŞÜ(])/)
      .map(cleanSentence);

    for (const part of rawParts) {
      if (part.length < 48 || part.length > 320) continue;
      if (/mülga|yürürlükten kaldırılmıştır|değişik:|ek:/i.test(part)) continue;
      if ((part.match(/\d/g) || []).length > 24) continue;
      out.push({ ref: sec.ref, text: part });
    }
  }
  return out;
}

function buildNumericDistractors(value: number, unit: string, needed: number): string[] {
  const pool = DURATION_UNITS[unit] || [
    Math.max(1, value - 2),
    Math.max(1, value - 1),
    value + 1,
    value + 2,
    value * 2,
    Math.max(1, Math.round(value / 2)),
    value + 5,
    value + 10,
  ];
  const candidates = Array.from(new Set(pool.filter((n) => n !== value && n > 0)));
  // Prefer values closest to the true value for realistic exam distractors
  candidates.sort((a, b) => Math.abs(a - value) - Math.abs(b - value));
  return shuffleArray(candidates.slice(0, Math.max(needed + 2, 6)))
    .slice(0, needed)
    .map((n) => `${n} ${unit}`);
}

function buildPercentDistractors(value: number, needed: number): string[] {
  const basePool = [1, 2, 3, 5, 10, 15, 20, 25, 30, 40, 50, 60, 75];
  const candidates = Array.from(
    new Set(
      [...basePool, Math.max(1, value - 5), value + 5, value + 10].filter(
        (n) => n !== value && n > 0 && n <= 100
      )
    )
  );
  candidates.sort((a, b) => Math.abs(a - value) - Math.abs(b - value));
  return shuffleArray(candidates.slice(0, Math.max(needed + 2, 6)))
    .slice(0, needed)
    .map((n) => `% ${n}`);
}

function synthesizeQuestionsFromContent(
  content: DsiBookletContent,
  booklet: DsiBooklet2026,
  neededCount: number,
  optionCount: 4 | 5,
  difficulty: DsiQuestionDifficulty,
  focusTerms: string[],
  seenStems: Set<string>,
  batchTag: string
): GeneratedDsiQuestion[] {
  const targetKeys = optionCount === 4 ? OPTION_KEYS_4 : OPTION_KEYS_5;
  const allSentences = extractCleanSentences(content.sections);

  const scoredSentences = allSentences.map((item) => {
    const lower = `${item.ref} ${item.text}`.toLocaleLowerCase('tr-TR');
    const focusHits =
      focusTerms.length > 0
        ? focusTerms.reduce((acc, term) => acc + (lower.includes(term) ? 1 : 0), 0)
        : 0;
    return { ...item, focusHits };
  });

  const ordered = shuffleArray(scoredSentences).sort((a, b) => b.focusHits - a.focusHits);
  const generated: GeneratedDsiQuestion[] = [];
  const usedRefs = new Set<string>();

  // Pass 1: Duration / Percentage Cloze Questions
  const durationRegex = /\b(\d{1,3})\s+(iş günü|gün|ay|yıl)\b/i;
  const percentRegex = /(?:%\s*|yüzde\s+)(\d{1,2})\b/i;

  for (const item of ordered) {
    if (generated.length >= neededCount) break;
    if (usedRefs.has(item.ref) && ordered.length > neededCount * 2) continue;

    const durMatch = item.text.match(durationRegex);
    const pctMatch = !durMatch ? item.text.match(percentRegex) : null;

    if (durMatch) {
      const numVal = Number(durMatch[1]);
      const unit = durMatch[2].toLocaleLowerCase('tr-TR');
      if (!Number.isFinite(numVal) || numVal <= 0 || numVal > 180) continue;

      const masked = item.text.replace(durMatch[0], '----');
      const stem = `${booklet.title} hükümlerine göre aşağıdaki ifadede boş bırakılan yere hangisi getirilmelidir?\n\n"${masked}"`;
      const stemKey = normalizeStemKey(stem);
      if (seenStems.has(stemKey)) continue;

      const correctText = `${numVal} ${unit}`;
      const distractors = buildNumericDistractors(numVal, unit, optionCount - 1);
      if (distractors.length < optionCount - 1) continue;

      const opts = shuffleArray([correctText, ...distractors]).map((text, idx) => ({
        key: targetKeys[idx],
        text,
      }));
      const correctKey = opts.find((o) => o.text === correctText)?.key ?? 'A';

      seenStems.add(stemKey);
      usedRefs.add(item.ref);
      generated.push({
        id: `${batchTag}-syn-${generated.length + 1}`,
        bookletId: booklet.id,
        bookletOrder: booklet.order,
        bookletTitle: booklet.title,
        bookletShortTitle: booklet.shortTitle,
        question: stem,
        options: opts,
        correctAnswer: correctKey,
        sourceRef: `${booklet.shortTitle} · ${item.ref}`,
        explanation: `İlgili hüküm (${item.ref}): ${item.text}`,
        difficulty,
        createdAt: new Date().toISOString(),
      });
    } else if (pctMatch) {
      const pctVal = Number(pctMatch[1]);
      if (!Number.isFinite(pctVal) || pctVal <= 0 || pctVal > 100) continue;

      const masked = item.text.replace(pctMatch[0], '----');
      const stem = `${booklet.title} kapsamında aşağıdaki hükümde boş bırakılan oran hangisidir?\n\n"${masked}"`;
      const stemKey = normalizeStemKey(stem);
      if (seenStems.has(stemKey)) continue;

      const correctText = `% ${pctVal}`;
      const distractors = buildPercentDistractors(pctVal, optionCount - 1);
      if (distractors.length < optionCount - 1) continue;

      const opts = shuffleArray([correctText, ...distractors]).map((text, idx) => ({
        key: targetKeys[idx],
        text,
      }));
      const correctKey = opts.find((o) => o.text === correctText)?.key ?? 'A';

      seenStems.add(stemKey);
      usedRefs.add(item.ref);
      generated.push({
        id: `${batchTag}-syn-${generated.length + 1}`,
        bookletId: booklet.id,
        bookletOrder: booklet.order,
        bookletTitle: booklet.title,
        bookletShortTitle: booklet.shortTitle,
        question: stem,
        options: opts,
        correctAnswer: correctKey,
        sourceRef: `${booklet.shortTitle} · ${item.ref}`,
        explanation: `İlgili hüküm (${item.ref}): ${item.text}`,
        difficulty,
        createdAt: new Date().toISOString(),
      });
    }
  }

  // Pass 2: Authority / Organ Identification Cloze Questions
  for (const item of ordered) {
    if (generated.length >= neededCount) break;
    if (usedRefs.has(item.ref) && ordered.length > neededCount * 2) continue;

    const foundAuthority = AUTHORITY_TERMS.find((term) => item.text.includes(term));
    if (!foundAuthority) continue;

    const masked = item.text.replace(foundAuthority, '----');
    if (masked === item.text) continue;

    const stem = `${booklet.title} uyarınca aşağıdaki hükümde boş bırakılan yetkili makam/organ hangisidir?\n\n"${masked}"`;
    const stemKey = normalizeStemKey(stem);
    if (seenStems.has(stemKey)) continue;

    const distractors = shuffleArray(
      AUTHORITY_TERMS.filter(
        (t) =>
          t !== foundAuthority &&
          !item.text.toLocaleLowerCase('tr-TR').includes(t.toLocaleLowerCase('tr-TR'))
      )
    ).slice(0, optionCount - 1);
    if (distractors.length < optionCount - 1) continue;

    const opts = shuffleArray([foundAuthority, ...distractors]).map((text, idx) => ({
      key: targetKeys[idx],
      text,
    }));
    const correctKey = opts.find((o) => o.text === foundAuthority)?.key ?? 'A';

    seenStems.add(stemKey);
    usedRefs.add(item.ref);
    generated.push({
      id: `${batchTag}-syn-${generated.length + 1}`,
      bookletId: booklet.id,
      bookletOrder: booklet.order,
      bookletTitle: booklet.title,
      bookletShortTitle: booklet.shortTitle,
      question: stem,
      options: opts,
      correctAnswer: correctKey,
      sourceRef: `${booklet.shortTitle} · ${item.ref}`,
      explanation: `İlgili hüküm (${item.ref}): ${item.text}`,
      difficulty,
      createdAt: new Date().toISOString(),
    });
  }

  // Pass 3: Article Reference Matching Questions (fallback if still short)
  const distinctRefItems: Array<{ ref: string; text: string }> = [];
  const seenRefPass3 = new Set<string>();
  for (const item of ordered) {
    if (seenRefPass3.has(item.ref)) continue;
    if (item.text.length < 52 || item.text.length > 240) continue;
    seenRefPass3.add(item.ref);
    distinctRefItems.push(item);
  }

  for (let i = 0; i < distinctRefItems.length && generated.length < neededCount; i++) {
    const target = distinctRefItems[i];
    if (usedRefs.has(target.ref) && distinctRefItems.length > neededCount) continue;

    const otherRefs = shuffleArray(
      distinctRefItems.filter((x) => x.ref !== target.ref)
    ).slice(0, optionCount - 1);
    if (otherRefs.length < optionCount - 1) break;

    const stem = `${booklet.title} (${target.ref}) kapsamında aşağıdakilerden hangisi ilgili madde metninde yer alan bir hükümdür?`;
    const stemKey = normalizeStemKey(stem);
    if (seenStems.has(stemKey)) continue;

    const opts = shuffleArray([target.text, ...otherRefs.map((o) => o.text)]).map((text, idx) => ({
      key: targetKeys[idx],
      text,
    }));
    const correctKey = opts.find((o) => o.text === target.text)?.key ?? 'A';

    seenStems.add(stemKey);
    usedRefs.add(target.ref);
    generated.push({
      id: `${batchTag}-syn-${generated.length + 1}`,
      bookletId: booklet.id,
      bookletOrder: booklet.order,
      bookletTitle: booklet.title,
      bookletShortTitle: booklet.shortTitle,
      question: stem,
      options: opts,
      correctAnswer: correctKey,
      sourceRef: `${booklet.shortTitle} · ${target.ref}`,
      explanation: `${target.ref} hükmü: ${target.text}`,
      difficulty,
      createdAt: new Date().toISOString(),
    });
  }

  return generated;
}

export async function generateDsi2026QuestionsOffline(
  params: GenerateDsi2026Params
): Promise<GenerateDsi2026Result> {
  const {
    bookletId,
    category = 'tumu',
    count,
    optionCount,
    difficulty,
    focusNote = '',
    excludeStems = [],
  } = params;

  const bank = await loadDsi2026Bank();
  const seenStems = new Set(excludeStems.map(normalizeStemKey));
  const focusTerms = focusNote
    .toLocaleLowerCase('tr-TR')
    .split(/[\s,;:/-]+/)
    .filter((t) => t.length >= 2)
    .slice(0, 6);

  // Determine target booklet(s)
  let targetBooklets: DsiBooklet2026[];
  if (bookletId === 'karma') {
    const pool =
      category === 'tumu'
        ? DSI_BOOKLETS_2026
        : DSI_BOOKLETS_2026.filter((b) => b.category === category);
    targetBooklets = shuffleArray(pool);
  } else {
    const matched = DSI_BOOKLET_MAP[bookletId];
    if (!matched) {
      throw new Error('Geçersiz 2026 konu kitapçığı seçimi.');
    }
    targetBooklets = [matched];
  }

  const targetIds = new Set(targetBooklets.map((b) => b.id));
  const batchTag = `dsi26-${Date.now().toString(36)}`;

  // 1. Score & select from verified curated 2026 question bank
  const bankCandidates = bank
    .filter((q) => targetIds.has(q.bookletId) && !seenStems.has(normalizeStemKey(q.question)))
    .map((q) => {
      const haystack = `${q.question} ${q.sourceRef} ${q.explanation} ${q.bookletTitle}`.toLocaleLowerCase(
        'tr-TR'
      );
      const focusScore =
        focusTerms.length > 0
          ? focusTerms.reduce((acc, term) => acc + (haystack.includes(term) ? 10 : 0), 0)
          : 0;
      const diffScore = q.difficulty === difficulty ? 3 : 0;
      return { q, score: focusScore + diffScore, tie: Math.random() };
    })
    .filter((entry) => focusTerms.length === 0 || entry.score >= 10)
    .sort((a, b) => b.score - a.score || a.tie - b.tie);

  const selectedQuestions: GeneratedDsiQuestion[] = [];
  for (const entry of bankCandidates) {
    if (selectedQuestions.length >= count) break;
    const key = normalizeStemKey(entry.q.question);
    if (seenStems.has(key)) continue;
    seenStems.add(key);
    selectedQuestions.push(
      adaptQuestionOptionCount(entry.q, optionCount, `${batchTag}-b-${selectedQuestions.length + 1}`)
    );
  }

  // 2. If more questions are needed (exhausted bank or custom focusNote), synthesize directly from structured 2026 JSON articles
  if (selectedQuestions.length < count) {
    const bookletsToRead = targetBooklets.slice(0, bookletId === 'karma' ? 4 : 1);
    for (const booklet of bookletsToRead) {
      const remaining = count - selectedQuestions.length;
      if (remaining <= 0) break;
      try {
        const content = await loadDsi2026BookletContent(booklet.id);
        const synthesized = synthesizeQuestionsFromContent(
          content,
          booklet,
          remaining,
          optionCount,
          difficulty,
          focusTerms,
          seenStems,
          `${batchTag}-${booklet.order}`
        );
        selectedQuestions.push(...synthesized);
      } catch {
        // continue with next booklet if karma
      }
    }
  }

  // 3. If focusNote was very narrow and still short, relax focus filter on bank as final fallback
  if (selectedQuestions.length < count && focusTerms.length > 0) {
    const relaxed = shuffleArray(
      bank.filter((q) => targetIds.has(q.bookletId) && !seenStems.has(normalizeStemKey(q.question)))
    );
    for (const q of relaxed) {
      if (selectedQuestions.length >= count) break;
      seenStems.add(normalizeStemKey(q.question));
      selectedQuestions.push(
        adaptQuestionOptionCount(q, optionCount, `${batchTag}-r-${selectedQuestions.length + 1}`)
      );
    }
  }

  if (selectedQuestions.length === 0) {
    throw new Error(
      'Bu kitapçıktaki tüm mevcut sorular zaten listenizde bulunuyor. Yeni set için mevcut soruları temizleyebilir veya farklı bir kitapçık seçebilirsiniz.'
    );
  }

  const usedBookletIds = Array.from(new Set(selectedQuestions.map((q) => q.bookletId)));
  const sourceBooklets = usedBookletIds
    .map((id) => DSI_BOOKLET_MAP[id])
    .filter((b): b is DsiBooklet2026 => Boolean(b))
    .map((b) => ({
      id: b.id,
      order: b.order,
      title: b.title,
      shortTitle: b.shortTitle,
    }));

  return {
    questions: selectedQuestions,
    sourceBooklets,
  };
}

export interface DsiMixSegment {
  difficulty: DsiQuestionDifficulty;
  count: number;
}

export interface GenerateDsi2026MixParams {
  bookletId: string; // specific booklet id or 'karma'
  category?: 'tumu' | DsiBookletCategory;
  segments: DsiMixSegment[]; // e.g. [{difficulty:'temel', count:5}, {difficulty:'orta', count:10}, {difficulty:'zor', count:5}]
  optionCount: 4 | 5;
  focusNote?: string;
  excludeStems?: string[];
}

export const DSI_2026_DEFAULT_MIX_SEGMENTS: DsiMixSegment[] = [
  { difficulty: 'temel', count: 5 },
  { difficulty: 'orta', count: 10 },
  { difficulty: 'zor', count: 5 },
];

export async function generateDsi2026StructuredMixOffline(
  params: GenerateDsi2026MixParams
): Promise<GenerateDsi2026Result> {
  const {
    bookletId,
    category = 'tumu',
    segments,
    optionCount,
    focusNote = '',
    excludeStems = [],
  } = params;

  const bank = await loadDsi2026Bank();
  const seenStems = new Set(excludeStems.map(normalizeStemKey));
  const focusTerms = focusNote
    .toLocaleLowerCase('tr-TR')
    .split(/[\s,;:/-]+/)
    .filter((t) => t.length >= 2)
    .slice(0, 6);

  let targetBooklets: DsiBooklet2026[];
  if (bookletId === 'karma') {
    const pool =
      category === 'tumu'
        ? DSI_BOOKLETS_2026
        : DSI_BOOKLETS_2026.filter((b) => b.category === category);
    targetBooklets = shuffleArray(pool);
  } else {
    const matched = DSI_BOOKLET_MAP[bookletId];
    if (!matched) {
      throw new Error('Geçersiz 2026 konu kitapçığı seçimi.');
    }
    targetBooklets = [matched];
  }

  const targetIds = new Set(targetBooklets.map((b) => b.id));
  const batchTag = `dsi26mix-${Date.now().toString(36)}`;
  const orderedQuestions: GeneratedDsiQuestion[] = [];

  for (let segIdx = 0; segIdx < segments.length; segIdx++) {
    const seg = segments[segIdx];
    const segCollected: GeneratedDsiQuestion[] = [];

    // 1. Strict difficulty match from verified 2026 bank first
    const strictCandidates = bank
      .filter(
        (q) =>
          targetIds.has(q.bookletId) &&
          q.difficulty === seg.difficulty &&
          !seenStems.has(normalizeStemKey(q.question))
      )
      .map((q) => {
        const haystack = `${q.question} ${q.sourceRef} ${q.explanation} ${q.bookletTitle}`.toLocaleLowerCase(
          'tr-TR'
        );
        const focusScore =
          focusTerms.length > 0
            ? focusTerms.reduce((acc, term) => acc + (haystack.includes(term) ? 10 : 0), 0)
            : 0;
        return { q, focusScore, tie: Math.random() };
      })
      .filter((entry) => focusTerms.length === 0 || entry.focusScore >= 10)
      .sort((a, b) => b.focusScore - a.focusScore || a.tie - b.tie);

    for (const entry of strictCandidates) {
      if (segCollected.length >= seg.count) break;
      const key = normalizeStemKey(entry.q.question);
      if (seenStems.has(key)) continue;
      seenStems.add(key);
      segCollected.push({
        ...adaptQuestionOptionCount(
          entry.q,
          optionCount,
          `${batchTag}-s${segIdx + 1}-b${segCollected.length + 1}`
        ),
        difficulty: seg.difficulty,
      });
    }

    // 2. If single booklet or focusNote ran short for this difficulty, synthesize directly from 2026 JSON articles
    if (segCollected.length < seg.count) {
      const bookletsToRead = shuffleArray(targetBooklets).slice(0, bookletId === 'karma' ? 4 : 1);
      for (const booklet of bookletsToRead) {
        const remaining = seg.count - segCollected.length;
        if (remaining <= 0) break;
        try {
          const content = await loadDsi2026BookletContent(booklet.id);
          const synthesized = synthesizeQuestionsFromContent(
            content,
            booklet,
            remaining,
            optionCount,
            seg.difficulty,
            focusTerms,
            seenStems,
            `${batchTag}-s${segIdx + 1}-${booklet.order}`
          );
          segCollected.push(...synthesized);
        } catch {
          // continue with next booklet
        }
      }
    }

    // 3. Final fallback: relax focus filter or pool across same difficulty in bank (ignoring excludeStems only if totally exhausted)
    if (segCollected.length < seg.count) {
      const relaxed = shuffleArray(
        bank.filter(
          (q) =>
            targetIds.has(q.bookletId) &&
            !seenStems.has(normalizeStemKey(q.question))
        )
      ).sort((a, b) => (a.difficulty === seg.difficulty ? -1 : b.difficulty === seg.difficulty ? 1 : 0));

      for (const q of relaxed) {
        if (segCollected.length >= seg.count) break;
        const key = normalizeStemKey(q.question);
        if (seenStems.has(key)) continue;
        seenStems.add(key);
        segCollected.push({
          ...adaptQuestionOptionCount(
            q,
            optionCount,
            `${batchTag}-s${segIdx + 1}-r${segCollected.length + 1}`
          ),
          difficulty: seg.difficulty,
        });
      }
    }

    // 4. If user repeatedly generated from the same small booklet and exhausted all non-excluded items, allow fresh reshuffled draw from bank
    if (segCollected.length < seg.count) {
      const localSeen = new Set(orderedQuestions.concat(segCollected).map((q) => normalizeStemKey(q.question)));
      const recycled = shuffleArray(
        bank.filter(
          (q) =>
            (targetIds.has(q.bookletId) || bookletId === 'karma') &&
            !localSeen.has(normalizeStemKey(q.question))
        )
      ).sort((a, b) => (a.difficulty === seg.difficulty ? -1 : b.difficulty === seg.difficulty ? 1 : 0));

      for (const q of recycled) {
        if (segCollected.length >= seg.count) break;
        const key = normalizeStemKey(q.question);
        if (localSeen.has(key)) continue;
        localSeen.add(key);
        segCollected.push({
          ...adaptQuestionOptionCount(
            q,
            optionCount,
            `${batchTag}-s${segIdx + 1}-c${segCollected.length + 1}`
          ),
          difficulty: seg.difficulty,
        });
      }
    }

    orderedQuestions.push(...segCollected);
  }

  if (orderedQuestions.length === 0) {
    throw new Error('2026 konu kitapçıklarından soru türetilemedi. Lütfen tekrar deneyin.');
  }

  const usedBookletIds = Array.from(new Set(orderedQuestions.map((q) => q.bookletId)));
  const sourceBooklets = usedBookletIds
    .map((id) => DSI_BOOKLET_MAP[id])
    .filter((b): b is DsiBooklet2026 => Boolean(b))
    .map((b) => ({
      id: b.id,
      order: b.order,
      title: b.title,
      shortTitle: b.shortTitle,
    }));

  return {
    questions: orderedQuestions,
    sourceBooklets,
  };
}

// --- Probability-Weighted DSİ ÜDS Mock Exam Builder (Past Exams + 2026 Booklets) ---

export type ProbableExamSourceGroup = '2021' | '2018' | '2009' | '2026';

export interface ProbableExamQuestion {
  id: string;
  number: number;
  question: string;
  options: QuizOption[];
  correctAnswer: OptionKey;
  sourceGroup: ProbableExamSourceGroup;
  sourceLabel: string;
  topicLabel: string;
  probabilityLabel: string;
  difficulty?: DsiQuestionDifficulty;
  explanation?: string;
}

export interface ProbableMockExamResult {
  id: string;
  title: string;
  durationMinutes: number;
  questions: ProbableExamQuestion[];
  breakdown: {
    y2021: number;
    y2018: number;
    y2009: number;
    y2026Temel: number;
    y2026Orta: number;
    y2026Zor: number;
  };
  createdAt: string;
}

const TOPIC_PROBABILITY_WEIGHT: Record<string, { weight: number; label: string }> = Object.fromEntries(
  DSI_TOPICS.map((t) => {
    if (t.priorityLabel === 'Çok Yüksek') return [t.title, { weight: 3.0, label: 'Çok Yüksek İhtimal' }];
    if (t.priorityLabel === 'Yüksek') return [t.title, { weight: 2.2, label: 'Yüksek İhtimal' }];
    if (t.priorityLabel === 'Orta') return [t.title, { weight: 1.4, label: 'Orta İhtimal' }];
    return [t.title, { weight: 0.9, label: 'Temel Mevzuat' }];
  })
);

function pickWeightedPastQuestions(
  pool: QuizQuestion[],
  needed: number,
  seenStems: Set<string>
): QuizQuestion[] {
  const candidates = pool
    .filter((q) => !seenStems.has(normalizeStemKey(q.question)))
    .map((q) => {
      const meta = (q.topic && TOPIC_PROBABILITY_WEIGHT[q.topic]) || { weight: 1.2, label: 'Yüksek İhtimal' };
      // Weighted random key (Efraimidis-Spirakis style)
      const score = Math.pow(Math.random() || 0.0001, 1 / meta.weight);
      return { q, score };
    })
    .sort((a, b) => b.score - a.score);

  const picked: QuizQuestion[] = [];
  for (const entry of candidates) {
    if (picked.length >= needed) break;
    const key = normalizeStemKey(entry.q.question);
    if (seenStems.has(key)) continue;
    seenStems.add(key);
    picked.push(entry.q);
  }
  return picked;
}

export async function buildProbableDsiMockExam(params: {
  pastQuestions: QuizQuestion[];
  size: 50 | 20;
  excludeStems?: string[];
}): Promise<ProbableMockExamResult> {
  const { pastQuestions, size, excludeStems = [] } = params;
  const seenStems = new Set(excludeStems.map(normalizeStemKey));

  const pool2021 = pastQuestions.filter((q) => q.examId === 'dsi-gys-a');
  const pool2018 = pastQuestions.filter((q) => q.examId === '2018-dsi-uds');
  const pool2009 = pastQuestions.filter((q) => q.examId === '2009-gys-memur');

  const targets =
    size === 50
      ? {
          y2021: 14,
          y2018: 11,
          y2009: 5,
          mix2026: DSI_2026_DEFAULT_MIX_SEGMENTS, // 5 Temel + 10 Orta + 5 Zor = 20
          durationMinutes: 60,
        }
      : {
          y2021: 6,
          y2018: 4,
          y2009: 2,
          mix2026: [
            { difficulty: 'temel' as const, count: 2 },
            { difficulty: 'orta' as const, count: 4 },
            { difficulty: 'zor' as const, count: 2 },
          ],
          durationMinutes: 25,
        };

  let picked2021 = pickWeightedPastQuestions(pool2021, targets.y2021, seenStems);
  if (picked2021.length < targets.y2021) {
    picked2021 = [
      ...picked2021,
      ...pickWeightedPastQuestions(
        pool2021.filter((q) => !picked2021.includes(q)),
        targets.y2021 - picked2021.length,
        new Set(picked2021.map((q) => normalizeStemKey(q.question)))
      ),
    ];
  }

  let picked2018 = pickWeightedPastQuestions(pool2018, targets.y2018, seenStems);
  if (picked2018.length < targets.y2018) {
    picked2018 = [
      ...picked2018,
      ...pickWeightedPastQuestions(
        pool2018.filter((q) => !picked2018.includes(q)),
        targets.y2018 - picked2018.length,
        new Set(picked2018.map((q) => normalizeStemKey(q.question)))
      ),
    ];
  }

  let picked2009 = pickWeightedPastQuestions(pool2009, targets.y2009, seenStems);
  if (picked2009.length < targets.y2009) {
    picked2009 = [
      ...picked2009,
      ...pickWeightedPastQuestions(
        pool2009.filter((q) => !picked2009.includes(q)),
        targets.y2009 - picked2009.length,
        new Set(picked2009.map((q) => normalizeStemKey(q.question)))
      ),
    ];
  }

  const mix2026Result = await generateDsi2026StructuredMixOffline({
    bookletId: 'karma',
    category: 'tumu',
    segments: targets.mix2026,
    optionCount: 5,
    excludeStems,
  });

  const examId = `dsi-deneme-${Date.now().toString(36)}`;
  const pastMapped: ProbableExamQuestion[] = [
    ...picked2021.map((q) => ({
      id: `${examId}-2021-${q.id}`,
      number: 0,
      question: q.question,
      options: q.options,
      correctAnswer: q.correctAnswer,
      sourceGroup: '2021' as const,
      sourceLabel: '2021 DSİ GYS',
      topicLabel: q.topic || 'DSİ Alan Bilgisi',
      probabilityLabel:
        (q.topic && TOPIC_PROBABILITY_WEIGHT[q.topic]?.label) || 'Çok Yüksek İhtimal',
      explanation: q.noteSummary,
    })),
    ...picked2018.map((q) => ({
      id: `${examId}-2018-${q.id}`,
      number: 0,
      question: q.question,
      options: q.options,
      correctAnswer: q.correctAnswer,
      sourceGroup: '2018' as const,
      sourceLabel: '2018 DSİ ÜDS',
      topicLabel: q.topic || 'DSİ Alan Bilgisi',
      probabilityLabel:
        (q.topic && TOPIC_PROBABILITY_WEIGHT[q.topic]?.label) || 'Yüksek İhtimal',
      explanation: q.noteSummary,
    })),
    ...picked2009.map((q) => ({
      id: `${examId}-2009-${q.id}`,
      number: 0,
      question: q.question,
      options: q.options,
      correctAnswer: q.correctAnswer,
      sourceGroup: '2009' as const,
      sourceLabel: '2009 GYS',
      topicLabel: q.topic || 'Genel Mevzuat',
      probabilityLabel: 'Ortak Mevzuat İhtimali',
      explanation: q.noteSummary,
    })),
  ];

  const mapped2026: ProbableExamQuestion[] = mix2026Result.questions.map((q) => ({
    id: `${examId}-2026-${q.id}`,
    number: 0,
    question: q.question,
    options: q.options,
    correctAnswer: q.correctAnswer,
    sourceGroup: '2026' as const,
    sourceLabel: `2026 Mevzuat · ${q.bookletShortTitle}`,
    topicLabel: q.sourceRef || q.bookletShortTitle,
    probabilityLabel:
      q.difficulty === 'zor'
        ? '2026 Güncel · Zor'
        : q.difficulty === 'temel'
        ? '2026 Güncel · Temel'
        : '2026 Güncel · Orta',
    difficulty: q.difficulty,
    explanation: q.explanation,
  }));

  // Interleave realistically: Past high-probability exam core first (shuffled), followed by 2026 5 Temel · 10 Orta · 5 Zor block
  const combined = [...shuffleArray(pastMapped), ...mapped2026].map((q, idx) => ({
    ...q,
    number: idx + 1,
  }));

  const y2026Temel = mapped2026.filter((q) => q.difficulty === 'temel').length;
  const y2026Orta = mapped2026.filter((q) => q.difficulty === 'orta').length;
  const y2026Zor = mapped2026.filter((q) => q.difficulty === 'zor').length;

  return {
    id: examId,
    title:
      size === 50
        ? 'DSİ ÜDS 2026 İhtimalli Deneme Sınavı (50 Soru)'
        : 'DSİ ÜDS Hızlı İhtimalli Deneme (20 Soru)',
    durationMinutes: targets.durationMinutes,
    questions: combined,
    breakdown: {
      y2021: picked2021.length,
      y2018: picked2018.length,
      y2009: picked2009.length,
      y2026Temel,
      y2026Orta,
      y2026Zor,
    },
    createdAt: new Date().toISOString(),
  };
}

export function mapDsi2026BankToQuizQuestions(bank: GeneratedDsiQuestion[]): QuizQuestion[] {
  const diffLabels: Record<DsiQuestionDifficulty, string> = {
    temel: 'Temel',
    orta: 'Orta',
    zor: 'Zor',
  };
  return bank.map((q, idx) => ({
    id: `dsi26-bank-${q.id}`,
    courseId: 'dsi-teknikerlik',
    examId: '2026-dsi-turetilmis',
    examLabel: `2026 Türetilmiş · ${diffLabels[q.difficulty] || 'Orta'}`,
    termGroup: 'guz-ara',
    number: idx + 1,
    question: q.question,
    options: q.options,
    correctAnswer: q.correctAnswer,
    topic: q.bookletShortTitle || '2026 Güncel Mevzuat',
    noteSummary: q.sourceRef ? `[Dayanak: ${q.sourceRef}] ${q.explanation || ''}`.trim() : q.explanation,
    appearedIn: [
      {
        examId: '2026-dsi-turetilmis',
        examLabel: '2026 Türetilmiş',
        termGroup: 'guz-ara',
        number: idx + 1,
      },
    ],
  }));
}

