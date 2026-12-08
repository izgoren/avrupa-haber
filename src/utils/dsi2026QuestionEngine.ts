import {
  DSI_BOOKLET_MAP,
  DSI_BOOKLETS_2026,
  type DsiBooklet2026,
  type DsiBookletCategory,
} from '../data/courses/dsiBooklets2026';
import type { DsiQuestionDifficulty, GeneratedDsiQuestion, OptionKey } from '../types';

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
    .slice(0, 72);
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
      if (part.length < 75 || part.length > 260) continue;
      if (/mülga|yürürlükten kaldırılmıştır|değişik:|ek:/i.test(part)) continue;
      if ((part.match(/\d/g) || []).length > 18) continue;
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
    if (item.text.length < 85 || item.text.length > 200) continue;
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
