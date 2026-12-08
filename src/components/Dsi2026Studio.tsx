import { useCallback, useEffect, useMemo, useRef, useState, type SyntheticEvent } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  EyeOff,
  FileText,
  ListChecks,
  Lock,
  Pause,
  Play,
  Printer,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  Trash2,
  Trophy,
  X,
  XCircle,
} from './Icons';
import {
  DSI_BOOKLET_CATEGORIES,
  DSI_BOOKLET_MAP,
  DSI_BOOKLET_YEARS,
  DSI_BOOKLETS_2026,
  DSI_HISTORICAL_BOOKLETS,
  type DsiBooklet2026,
  type DsiBookletCategory,
  type DsiBookletYear,
  type DsiHistoricalBooklet,
} from '../data/courses/dsiBooklets2026';
import type {
  DsiQuestionDifficulty,
  GeneratedDsiQuestion,
  OptionKey,
  QuizQuestion,
} from '../types';
import {
  buildProbableDsiMockExam,
  DSI_2026_DEFAULT_MIX_SEGMENTS,
  generateDsi2026QuestionsOffline,
  generateDsi2026StructuredMixOffline,
  loadDsi2026BookletContent,
  type DsiBookletSection,
  type ProbableMockExamResult,
} from '../utils/dsi2026QuestionEngine';
import { analyzeQuestionPredicate } from '../utils/questionPredicate';

const STORAGE_GENERATED_KEY = 'pusula_dsi_2026_generated_v1';
const STORAGE_ANSWERS_KEY = 'pusula_dsi_2026_answers_v1';

const DIFFICULTY_LABELS: Record<DsiQuestionDifficulty, string> = {
  temel: 'Temel',
  orta: 'Orta',
  zor: 'Zor',
};

type GeneratorMode = 'mix-5-10-5' | 'custom';
type ReaderTarget =
  | { kind: '2026'; booklet: DsiBooklet2026 }
  | { kind: 'historical'; booklet: DsiHistoricalBooklet; initialQuery?: string };

function loadGeneratedQuestions(): GeneratedDsiQuestion[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_GENERATED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is GeneratedDsiQuestion =>
        Boolean(item) &&
        typeof item.id === 'string' &&
        typeof item.question === 'string' &&
        Array.isArray(item.options) &&
        item.options.length >= 4
    );
  } catch {
    return [];
  }
}

function loadGeneratedAnswers(): Record<string, OptionKey> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(STORAGE_ANSWERS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return {};
    return parsed as Record<string, OptionKey>;
  } catch {
    return {};
  }
}

function formatTimer(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function blockCopyEvent(e: SyntheticEvent) {
  e.preventDefault();
}

function renderStemWithPredicate(questionText: string) {
  const analysis = analyzeQuestionPredicate(questionText);
  if (!analysis.predicate) {
    return questionText;
  }
  return (
    <>
      {analysis.before}
      <span
        className={`font-bold underline decoration-2 underline-offset-4 ${
          analysis.polarity === 'negative'
            ? 'text-rose-700 dark:text-rose-400 decoration-rose-500/85 dark:decoration-rose-400/85'
            : 'text-slate-950 dark:text-white decoration-slate-900/75 dark:decoration-slate-200/80'
        }`}
      >
        {analysis.predicate}
      </span>
      {analysis.after}
    </>
  );
}

export interface Dsi2026StudioProps {
  activeSubTab: 'kitapciklar' | 'soru-turet' | 'deneme';
  onSwitchSubTab: (tab: 'kitapciklar' | 'soru-turet' | 'deneme') => void;
  onPrintGeneratedQuestions: (questions: GeneratedDsiQuestion[], title: string) => void;
  pastQuestions: QuizQuestion[];
  onJumpToPastExam: (termScope: 'yaz-okulu' | 'guz-ara') => void;
  requestedHistoricalTopic?: { topicTitle: string; nonce: number } | null;
  mockExamLaunchNonce?: number;
}

export function Dsi2026Studio({
  activeSubTab,
  onSwitchSubTab,
  onPrintGeneratedQuestions,
  pastQuestions,
  onJumpToPastExam,
  requestedHistoricalTopic,
  mockExamLaunchNonce = 0,
}: Dsi2026StudioProps) {
  // Unified 2015/2018/2021/2026 booklets filter & protected reader state
  const [bookletYear, setBookletYear] = useState<'tumu' | DsiBookletYear>('tumu');
  const [bookletCategory, setBookletCategory] = useState<'tumu' | DsiBookletCategory>('tumu');
  const [bookletSearch, setBookletSearch] = useState<string>('');
  const [readerTarget, setReaderTarget] = useState<ReaderTarget | null>(null);
  const [readerSections, setReaderSections] = useState<DsiBookletSection[]>([]);
  const [readerLoading, setReaderLoading] = useState<boolean>(false);
  const [readerError, setReaderError] = useState<string | null>(null);
  const [readerSearch, setReaderSearch] = useState<string>('');

  // 2026 Question generator state (defaults to Karma + 5 Temel · 10 Orta · 5 Zor = 20 soru)
  const [selectedBookletId, setSelectedBookletId] = useState<string>('karma');
  const [karmaCategory, setKarmaCategory] = useState<'tumu' | DsiBookletCategory>('tumu');
  const [generatorMode, setGeneratorMode] = useState<GeneratorMode>('mix-5-10-5');
  const [questionCount, setQuestionCount] = useState<5 | 10 | 15 | 20>(20);
  const [optionCount, setOptionCount] = useState<4 | 5>(5);
  const [difficulty, setDifficulty] = useState<DsiQuestionDifficulty>('orta');
  const [focusNote, setFocusNote] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generateError, setGenerateError] = useState<string | null>(null);
  const [lastBatchNotice, setLastBatchNotice] = useState<string | null>(null);

  // Saved generated questions & solver state
  const [generatedQuestions, setGeneratedQuestions] = useState<GeneratedDsiQuestion[]>(() =>
    loadGeneratedQuestions()
  );
  const [answers, setAnswers] = useState<Record<string, OptionKey>>(() => loadGeneratedAnswers());
  const [bankFilterBookletId, setBankFilterBookletId] = useState<string>('tumu');
  const [showAllAnswers, setShowAllAnswers] = useState<boolean>(false);
  const [confirmClearAll, setConfirmClearAll] = useState<boolean>(false);

  // Probable Mock Exam (İhtimalli Deneme Sınavı) state
  const [mockExamSize, setMockExamSize] = useState<50 | 20>(50);
  const [mockExam, setMockExam] = useState<ProbableMockExamResult | null>(null);
  const [mockExamLoading, setMockExamLoading] = useState<boolean>(false);
  const [mockExamError, setMockExamError] = useState<string | null>(null);
  const [mockAnswers, setMockAnswers] = useState<Record<string, OptionKey>>({});
  const [mockFlaggedIds, setMockFlaggedIds] = useState<string[]>([]);
  const [mockCurrentIdx, setMockCurrentIdx] = useState<number>(0);
  const [mockSubmitted, setMockSubmitted] = useState<boolean>(false);
  const [mockReviewFilter, setMockReviewFilter] = useState<'tumu' | 'yanlis' | 'bos' | 'isaretli'>('tumu');
  const [mockSecondsLeft, setMockSecondsLeft] = useState<number>(60 * 60);
  const [mockTimerPaused, setMockTimerPaused] = useState<boolean>(false);
  const lastLaunchNonceRef = useRef<number>(mockExamLaunchNonce);

  // Persist generated questions & answers
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_GENERATED_KEY, JSON.stringify(generatedQuestions));
    } catch {
      // ignore storage quota errors
    }
  }, [generatedQuestions]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ANSWERS_KEY, JSON.stringify(answers));
    } catch {
      // ignore storage quota errors
    }
  }, [answers]);

  // Global copy/cut/select-all/save keyboard shortcut guard for DSİ ÜDS content
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditable =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);
      if (isEditable) return;

      if ((e.ctrlKey || e.metaKey) && ['c', 'x', 'a', 's', 'u'].includes(e.key.toLowerCase())) {
        e.preventDefault();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Open 2021 booklet reader filtered to a requested topic (from Konu Dağılımı)
  useEffect(() => {
    if (!requestedHistoricalTopic) return;
    const booklet2021 = DSI_HISTORICAL_BOOKLETS[0];
    if (!booklet2021) return;
    setReaderTarget({
      kind: 'historical',
      booklet: booklet2021,
      initialQuery: requestedHistoricalTopic.topicTitle,
    });
  }, [requestedHistoricalTopic]);

  // Load sections whenever readerTarget changes
  useEffect(() => {
    if (!readerTarget) {
      setReaderSections([]);
      setReaderError(null);
      setReaderSearch('');
      return;
    }

    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setReaderTarget(null);
    };
    window.addEventListener('keydown', handleEsc);

    if (readerTarget.kind === 'historical') {
      setReaderLoading(false);
      setReaderError(null);
      setReaderSections(readerTarget.booklet.sections);
      setReaderSearch(readerTarget.initialQuery || '');
      return () => {
        window.removeEventListener('keydown', handleEsc);
      };
    }

    let cancelled = false;
    setReaderLoading(true);
    setReaderError(null);
    setReaderSearch('');

    loadDsi2026BookletContent(readerTarget.booklet.id)
      .then((content) => {
        if (!cancelled) setReaderSections(content.sections);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setReaderError(err instanceof Error ? err.message : 'Kitapçık metni yüklenemedi.');
        }
      })
      .finally(() => {
        if (!cancelled) setReaderLoading(false);
      });

    return () => {
      cancelled = true;
      window.removeEventListener('keydown', handleEsc);
    };
  }, [readerTarget]);

  const handleStartProbableMockExam = useCallback(
    async (size: 50 | 20 = mockExamSize) => {
      if (mockExamLoading) return;
      setMockExamLoading(true);
      setMockExamError(null);
      try {
        const previousStems = mockExam ? mockExam.questions.map((q) => q.question) : [];
        const result = await buildProbableDsiMockExam({
          pastQuestions,
          size,
          excludeStems: previousStems,
        });
        setMockExamSize(size);
        setMockExam(result);
        setMockAnswers({});
        setMockFlaggedIds([]);
        setMockCurrentIdx(0);
        setMockSubmitted(false);
        setMockReviewFilter('tumu');
        setMockSecondsLeft(result.durationMinutes * 60);
        setMockTimerPaused(false);
      } catch (err) {
        setMockExamError(
          err instanceof Error
            ? err.message
            : 'İhtimalli deneme sınavı oluşturulurken bir hata oluştu.'
        );
      } finally {
        setMockExamLoading(false);
      }
    },
    [mockExamLoading, mockExamSize, mockExam, pastQuestions]
  );

  // Auto-launch probable mock exam when user clicks the top header button in DersTab
  useEffect(() => {
    if (mockExamLaunchNonce > lastLaunchNonceRef.current) {
      lastLaunchNonceRef.current = mockExamLaunchNonce;
      if (!mockExam || mockSubmitted) {
        void handleStartProbableMockExam(mockExamSize);
      }
    }
  }, [mockExamLaunchNonce, mockExam, mockSubmitted, mockExamSize, handleStartProbableMockExam]);

  // Live countdown timer for active mock exam
  useEffect(() => {
    if (activeSubTab !== 'deneme' || !mockExam || mockSubmitted || mockTimerPaused) return;
    if (mockSecondsLeft <= 0) {
      setMockSubmitted(true);
      return;
    }
    const timer = window.setInterval(() => {
      setMockSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [activeSubTab, mockExam, mockSubmitted, mockTimerPaused, mockSecondsLeft]);

  const categoryCounts = useMemo(() => {
    const counts: Record<'tumu' | DsiBookletCategory, number> = {
      tumu: DSI_BOOKLETS_2026.length,
      'ortak-mevzuat': 0,
      'dsi-mevzuati': 0,
      'mali-ihale-idari': 0,
    };
    for (const booklet of DSI_BOOKLETS_2026) {
      counts[booklet.category] += 1;
    }
    return counts;
  }, []);

  const generatedCountByBooklet = useMemo(() => {
    const map: Record<string, number> = {};
    for (const q of generatedQuestions) {
      map[q.bookletId] = (map[q.bookletId] || 0) + 1;
    }
    return map;
  }, [generatedQuestions]);

  const filteredHistoricalBooklets = useMemo(() => {
    if (bookletYear === '2026') return [];
    const query = bookletSearch.trim().toLocaleLowerCase('tr-TR');
    return DSI_HISTORICAL_BOOKLETS.filter((b) => {
      if (bookletYear !== 'tumu' && b.year !== bookletYear) return false;
      if (!query) return true;
      const haystack = `${b.year} ${b.code} ${b.title} ${b.shortTitle} ${b.categoryLabel} ${b.summary} ${b.sections
        .map((s) => s.ref)
        .join(' ')}`.toLocaleLowerCase('tr-TR');
      return haystack.includes(query);
    });
  }, [bookletYear, bookletSearch]);

  const filteredBooklets2026 = useMemo(() => {
    if (bookletYear !== 'tumu' && bookletYear !== '2026') return [];
    const query = bookletSearch.trim().toLocaleLowerCase('tr-TR');
    return DSI_BOOKLETS_2026.filter((b) => {
      if (bookletCategory !== 'tumu' && b.category !== bookletCategory) return false;
      if (!query) return true;
      const orderStr = String(b.order).padStart(2, '0');
      const haystack = `2026 ${orderStr} ${b.order} ${b.code} ${b.title} ${b.shortTitle} ${b.categoryLabel} ${b.summary}`.toLocaleLowerCase(
        'tr-TR'
      );
      return haystack.includes(query);
    });
  }, [bookletYear, bookletCategory, bookletSearch]);

  const filteredReaderSections = useMemo(() => {
    const q = readerSearch.trim().toLocaleLowerCase('tr-TR');
    if (!q) return readerSections;
    return readerSections.filter(
      (sec) =>
        sec.ref.toLocaleLowerCase('tr-TR').includes(q) ||
        sec.body.toLocaleLowerCase('tr-TR').includes(q)
    );
  }, [readerSections, readerSearch]);

  const bankBookletOptions = useMemo(() => {
    const seen = new Set<string>();
    const options: { id: string; label: string; count: number }[] = [];
    for (const q of generatedQuestions) {
      if (seen.has(q.bookletId)) continue;
      seen.add(q.bookletId);
      const booklet = DSI_BOOKLET_MAP[q.bookletId];
      options.push({
        id: q.bookletId,
        label: booklet ? `${String(booklet.order).padStart(2, '0')}. ${booklet.shortTitle}` : q.bookletTitle,
        count: generatedCountByBooklet[q.bookletId] || 0,
      });
    }
    return options;
  }, [generatedQuestions, generatedCountByBooklet]);

  const visibleGeneratedQuestions = useMemo(() => {
    if (bankFilterBookletId === 'tumu') return generatedQuestions;
    return generatedQuestions.filter((q) => q.bookletId === bankFilterBookletId);
  }, [generatedQuestions, bankFilterBookletId]);

  const solverStats = useMemo(() => {
    let correct = 0;
    let wrong = 0;
    for (const q of visibleGeneratedQuestions) {
      const chosen = answers[q.id];
      if (!chosen) continue;
      if (chosen === q.correctAnswer) correct += 1;
      else wrong += 1;
    }
    const unanswered = Math.max(0, visibleGeneratedQuestions.length - correct - wrong);
    return { correct, wrong, unanswered };
  }, [visibleGeneratedQuestions, answers]);

  // Mock Exam derived stats
  const mockStats = useMemo(() => {
    if (!mockExam) return null;
    const total = mockExam.questions.length;
    let correct = 0;
    let wrong = 0;
    let answered = 0;

    const bySource: Record<
      '2021' | '2018' | '2009' | '2026-temel' | '2026-orta' | '2026-zor',
      { label: string; total: number; correct: number; wrong: number }
    > = {
      '2021': { label: '2021 DSİ GYS', total: 0, correct: 0, wrong: 0 },
      '2018': { label: '2018 DSİ ÜDS', total: 0, correct: 0, wrong: 0 },
      '2009': { label: '2009 GYS (Ortak)', total: 0, correct: 0, wrong: 0 },
      '2026-temel': { label: '2026 · Temel', total: 0, correct: 0, wrong: 0 },
      '2026-orta': { label: '2026 · Orta', total: 0, correct: 0, wrong: 0 },
      '2026-zor': { label: '2026 · Zor', total: 0, correct: 0, wrong: 0 },
    };

    for (const q of mockExam.questions) {
      const bucketKey =
        q.sourceGroup === '2026'
          ? q.difficulty === 'zor'
            ? '2026-zor'
            : q.difficulty === 'temel'
            ? '2026-temel'
            : '2026-orta'
          : q.sourceGroup;
      bySource[bucketKey].total += 1;

      const chosen = mockAnswers[q.id];
      if (!chosen) continue;
      answered += 1;
      if (chosen === q.correctAnswer) {
        correct += 1;
        bySource[bucketKey].correct += 1;
      } else {
        wrong += 1;
        bySource[bucketKey].wrong += 1;
      }
    }

    const blank = Math.max(0, total - answered);
    const score100 = total > 0 ? Math.round((correct / total) * 100) : 0;
    const passed = score100 >= 70;

    return { total, correct, wrong, blank, answered, score100, passed, bySource };
  }, [mockExam, mockAnswers]);

  const mockVisibleQuestions = useMemo(() => {
    if (!mockExam) return [];
    if (!mockSubmitted || mockReviewFilter === 'tumu') return mockExam.questions;
    const flagSet = new Set(mockFlaggedIds);
    return mockExam.questions.filter((q) => {
      const chosen = mockAnswers[q.id];
      if (mockReviewFilter === 'yanlis') return Boolean(chosen) && chosen !== q.correctAnswer;
      if (mockReviewFilter === 'bos') return !chosen;
      if (mockReviewFilter === 'isaretli') return flagSet.has(q.id);
      return true;
    });
  }, [mockExam, mockSubmitted, mockReviewFilter, mockAnswers, mockFlaggedIds]);

  const handleOpenGeneratorForBooklet = (bookletId: string) => {
    setSelectedBookletId(bookletId);
    setGenerateError(null);
    setLastBatchNotice(null);
    onSwitchSubTab('soru-turet');
  };

  const handleGenerateQuestions = async () => {
    if (isGenerating) return;
    setIsGenerating(true);
    setGenerateError(null);
    setLastBatchNotice(null);

    try {
      const excludeStems = generatedQuestions
        .filter((q) => selectedBookletId === 'karma' || q.bookletId === selectedBookletId)
        .map((q) => q.question);

      const result =
        generatorMode === 'mix-5-10-5'
          ? await generateDsi2026StructuredMixOffline({
              bookletId: selectedBookletId,
              category: selectedBookletId === 'karma' ? karmaCategory : undefined,
              segments: DSI_2026_DEFAULT_MIX_SEGMENTS,
              optionCount,
              focusNote: focusNote.trim() || undefined,
              excludeStems,
            })
          : await generateDsi2026QuestionsOffline({
              bookletId: selectedBookletId,
              category: selectedBookletId === 'karma' ? karmaCategory : undefined,
              count: questionCount,
              optionCount,
              difficulty,
              focusNote: focusNote.trim() || undefined,
              excludeStems,
            });

      setGeneratedQuestions((prev) => [...result.questions, ...prev]);
      if (selectedBookletId !== 'karma') {
        setBankFilterBookletId(selectedBookletId);
      } else {
        setBankFilterBookletId('tumu');
      }

      const temelCount = result.questions.filter((q) => q.difficulty === 'temel').length;
      const ortaCount = result.questions.filter((q) => q.difficulty === 'orta').length;
      const zorCount = result.questions.filter((q) => q.difficulty === 'zor').length;
      const sourceNames =
        result.sourceBooklets.length > 0
          ? result.sourceBooklets
              .slice(0, 3)
              .map((s) => `${String(s.order).padStart(2, '0')}. ${s.shortTitle}`)
              .join(' + ') +
            (result.sourceBooklets.length > 3 ? ` (+${result.sourceBooklets.length - 3})` : '')
          : '2026 Mevzuat Kitapçığı';

      setLastBatchNotice(
        generatorMode === 'mix-5-10-5'
          ? `${result.questions.length} soru türetildi (${temelCount} Temel · ${ortaCount} Orta · ${zorCount} Zor) · Kaynak: ${sourceNames}`
          : `${result.questions.length} yeni soru türetildi · Kaynak: ${sourceNames}`
      );
    } catch (err) {
      setGenerateError(
        err instanceof Error ? err.message : 'Soru türetilirken beklenmeyen bir hata oluştu.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSelectOption = (questionId: string, key: OptionKey) => {
    setAnswers((prev) => ({ ...prev, [questionId]: key }));
  };

  const handleDeleteQuestion = (questionId: string) => {
    setGeneratedQuestions((prev) => prev.filter((q) => q.id !== questionId));
    setAnswers((prev) => {
      if (!(questionId in prev)) return prev;
      const next = { ...prev };
      delete next[questionId];
      return next;
    });
  };

  const handleResetVisibleAnswers = () => {
    const visibleIds = new Set(visibleGeneratedQuestions.map((q) => q.id));
    setAnswers((prev) => {
      const next: Record<string, OptionKey> = {};
      for (const [k, v] of Object.entries(prev)) {
        if (!visibleIds.has(k)) next[k] = v;
      }
      return next;
    });
  };

  const handleClearVisibleQuestions = () => {
    if (!confirmClearAll) {
      setConfirmClearAll(true);
      return;
    }
    const visibleIds = new Set(visibleGeneratedQuestions.map((q) => q.id));
    setGeneratedQuestions((prev) => prev.filter((q) => !visibleIds.has(q.id)));
    setAnswers((prev) => {
      const next: Record<string, OptionKey> = {};
      for (const [k, v] of Object.entries(prev)) {
        if (!visibleIds.has(k)) next[k] = v;
      }
      return next;
    });
    if (bankFilterBookletId !== 'tumu') {
      setBankFilterBookletId('tumu');
    }
    setConfirmClearAll(false);
  };

  const handlePrintVisible = () => {
    if (visibleGeneratedQuestions.length === 0) return;
    const activeBooklet =
      bankFilterBookletId !== 'tumu' ? DSI_BOOKLET_MAP[bankFilterBookletId] : null;
    const title = activeBooklet
      ? `DSİ ÜDS 2026 Türetilmiş Sorular · ${activeBooklet.shortTitle}`
      : 'DSİ ÜDS 2026 Güncel Mevzuat Türetilmiş Sorular';
    onPrintGeneratedQuestions(visibleGeneratedQuestions, title);
  };

  const handleToggleMockFlag = (qId: string) => {
    setMockFlaggedIds((prev) =>
      prev.includes(qId) ? prev.filter((id) => id !== qId) : [...prev, qId]
    );
  };

  const selectedBookletMeta =
    selectedBookletId !== 'karma' ? DSI_BOOKLET_MAP[selectedBookletId] ?? null : null;

  const activeMockQuestion =
    mockExam && mockExam.questions[mockCurrentIdx] ? mockExam.questions[mockCurrentIdx] : null;

  return (
    <div
      className="space-y-3.5 select-none"
      onCopy={blockCopyEvent}
      onCut={blockCopyEvent}
      onContextMenu={blockCopyEvent}
      onDragStart={blockCopyEvent}
    >
      {activeSubTab === 'kitapciklar' ? (
        <div className="space-y-3">
          {/* Unified Year Filter (2015 · 2018 · 2021 · 2026) + Search */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {DSI_BOOKLET_YEARS.map((yr) => {
                const isActive = bookletYear === yr.id;
                const countLabel =
                  yr.id === 'tumu'
                    ? `Tümü (${DSI_BOOKLETS_2026.length + DSI_HISTORICAL_BOOKLETS.length})`
                    : yr.label;
                return (
                  <button
                    key={yr.id}
                    type="button"
                    onClick={() => setBookletYear(yr.id)}
                    className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-semibold border whitespace-nowrap font-mono tabular-nums transition-colors ${
                      isActive
                        ? 'border-teal-700 bg-teal-700 text-white dark:border-teal-500 dark:bg-teal-600'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    {countLabel}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full lg:w-72 shrink-0">
              <Search className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={bookletSearch}
                onChange={(e) => setBookletSearch(e.target.value)}
                placeholder="Kitapçık, yıl, kanun no veya konu ara..."
                className="w-full min-h-[34px] pl-8 pr-7 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/60 text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-teal-600 dark:focus:border-teal-400 select-text"
              />
              {bookletSearch && (
                <button
                  type="button"
                  onClick={() => setBookletSearch('')}
                  aria-label="Aramayı temizle"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* 2026 Category Sub-filters + Read-Only Notice */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            {(bookletYear === 'tumu' || bookletYear === '2026') ? (
              <div className="flex flex-wrap items-center gap-1.5">
                {DSI_BOOKLET_CATEGORIES.map((cat) => {
                  const isActive = bookletCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setBookletCategory(cat.id)}
                      className={`min-h-[30px] px-2.5 py-1 rounded-lg text-[11px] font-semibold border whitespace-nowrap font-mono tabular-nums transition-colors ${
                        isActive
                          ? 'border-slate-800 bg-slate-800 text-white dark:border-slate-200 dark:bg-slate-100 dark:text-slate-900'
                          : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      {cat.label} ({categoryCounts[cat.id]})
                    </button>
                  );
                })}
              </div>
            ) : (
              <div />
            )}
            <p className="text-[11px] text-slate-500 dark:text-slate-400 inline-flex items-center gap-1.5">
              <Lock className="w-3 h-3 shrink-0" />
              <span>Salt okunur arşiv · Metin indirme ve kopyalama kapalı</span>
            </p>
          </div>

          {filteredHistoricalBooklets.length === 0 && filteredBooklets2026.length === 0 ? (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 p-5 text-center text-xs text-slate-600 dark:text-slate-300">
              Aramanızla eşleşen 2015–2026 DSİ ÜDS kitapçığı bulunamadı.
            </div>
          ) : (
            <div className="space-y-3">
              {/* 2015 · 2018 · 2021 Historical Booklets Block */}
              {filteredHistoricalBooklets.length > 0 && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 px-0.5">
                    <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                      2021 · 2018 · 2015 DSİ ÜDS / GYS Ders Kitapçıkları ({filteredHistoricalBooklets.length})
                    </h3>
                  </div>
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden bg-white dark:bg-slate-900">
                    {filteredHistoricalBooklets.map((booklet) => (
                      <article
                        key={booklet.id}
                        className="px-3.5 py-3 flex flex-col md:flex-row md:items-center justify-between gap-2.5 hover:bg-slate-50/70 dark:hover:bg-slate-800/35 transition-colors"
                      >
                        <div className="flex items-start gap-2.5 min-w-0">
                          <span className="font-mono tabular-nums text-xs font-bold text-amber-700 dark:text-amber-400 pt-0.5 shrink-0 w-10">
                            {booklet.year}
                          </span>
                          <div className="min-w-0 space-y-0.5">
                            <h4 className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                              {booklet.title}
                            </h4>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                              {booklet.summary}
                            </p>
                            <p className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                              {booklet.code} · {booklet.categoryLabel} · {booklet.sections.length} bölüm
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 pl-12 md:pl-0 shrink-0">
                          <button
                            type="button"
                            onClick={() => setReaderTarget({ kind: 'historical', booklet })}
                            className="min-h-[32px] px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-[11px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
                          >
                            <FileText className="w-3.5 h-3.5 shrink-0" />
                            <span>Kitapçığı Oku</span>
                          </button>
                          {booklet.linkedTermScope && booklet.linkedExamLabel && (
                            <button
                              type="button"
                              onClick={() => onJumpToPastExam(booklet.linkedTermScope!)}
                              className="min-h-[32px] px-3 py-1 rounded-lg border border-teal-700/35 bg-teal-50/75 dark:bg-teal-950/45 hover:bg-teal-100/80 dark:hover:bg-teal-900/60 text-teal-800 dark:text-teal-200 text-[11px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
                            >
                              <BookOpen className="w-3.5 h-3.5 shrink-0" />
                              <span>{booklet.linkedExamLabel}</span>
                            </button>
                          )}
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              )}

              {/* 2026 Current Legislation Booklets Block */}
              {filteredBooklets2026.length > 0 && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 px-0.5">
                    <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                      2026 Güncel Mevzuat Konu Kitapçıkları ({filteredBooklets2026.length})
                    </h3>
                  </div>
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden bg-white dark:bg-slate-900">
                    {filteredBooklets2026.map((booklet) => {
                      const genCount = generatedCountByBooklet[booklet.id] || 0;
                      return (
                        <article
                          key={booklet.id}
                          className="px-3.5 py-2.5 flex flex-col md:flex-row md:items-center justify-between gap-2.5 hover:bg-slate-50/70 dark:hover:bg-slate-800/35 transition-colors"
                        >
                          <div className="flex items-start gap-2.5 min-w-0">
                            <span className="font-mono tabular-nums text-xs font-bold text-teal-700 dark:text-teal-400 pt-0.5 shrink-0 w-10">
                              2026·{String(booklet.order).padStart(2, '0')}
                            </span>
                            <div className="min-w-0 space-y-0.5">
                              <h4 className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                                {booklet.title}
                              </h4>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                                {booklet.summary}
                              </p>
                              <p className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                                {booklet.code} · {booklet.categoryLabel} · {booklet.sectionCount} madde/bölüm
                                {genCount > 0 && (
                                  <span className="text-teal-700 dark:text-teal-300 font-semibold">
                                    {' '}
                                    · {genCount} türetilmiş soru
                                  </span>
                                )}
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5 pl-12 md:pl-0 shrink-0">
                            <button
                              type="button"
                              onClick={() => setReaderTarget({ kind: '2026', booklet })}
                              className="min-h-[32px] px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-[11px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
                            >
                              <FileText className="w-3.5 h-3.5 shrink-0" />
                              <span>Oku</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleOpenGeneratorForBooklet(booklet.id)}
                              className="min-h-[32px] px-3 py-1 rounded-lg border border-teal-700/35 bg-teal-50/75 dark:bg-teal-950/45 hover:bg-teal-100/80 dark:hover:bg-teal-900/60 text-teal-800 dark:text-teal-200 text-[11px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
                            >
                              <BookOpen className="w-3.5 h-3.5 shrink-0" />
                              <span>Soru Türet</span>
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      ) : activeSubTab === 'soru-turet' ? (
        /* Soru Türet (2026 Mevzuat — Varsayılan: 5 Zor · 10 Orta · 5 Zor) */
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/35 p-3.5 sm:p-4 space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              {/* Source Booklet Select */}
              <div
                className={
                  selectedBookletId === 'karma' ? 'md:col-span-7 space-y-1' : 'md:col-span-12 space-y-1'
                }
              >
                <label
                  htmlFor="dsi-2026-booklet-select"
                  className="block text-xs font-semibold text-slate-600 dark:text-slate-300"
                >
                  Kaynak 2026 Konu Kitapçığı
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    id="dsi-2026-booklet-select"
                    value={selectedBookletId}
                    onChange={(e) => setSelectedBookletId(e.target.value)}
                    disabled={isGenerating}
                    className="flex-1 min-w-[220px] min-h-[38px] px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:border-teal-600 dark:focus:border-teal-400"
                  >
                    <option value="karma">
                      Karma · Tüm 2026 Kitapçıklarından (29 Güncel Mevzuat)
                    </option>
                    {DSI_BOOKLETS_2026.map((b) => (
                      <option key={b.id} value={b.id}>
                        {String(b.order).padStart(2, '0')}. {b.title} ({b.sectionCount} madde)
                      </option>
                    ))}
                  </select>
                  {selectedBookletMeta && (
                    <button
                      type="button"
                      onClick={() => setReaderTarget({ kind: '2026', booklet: selectedBookletMeta })}
                      className="min-h-[38px] px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
                    >
                      <FileText className="w-3.5 h-3.5 shrink-0" />
                      <span>Mevzuatı Oku</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Karma Category Select */}
              {selectedBookletId === 'karma' && (
                <div className="md:col-span-5 space-y-1">
                  <label
                    htmlFor="dsi-2026-karma-category"
                    className="block text-xs font-semibold text-slate-600 dark:text-slate-300"
                  >
                    Karma Kategori
                  </label>
                  <select
                    id="dsi-2026-karma-category"
                    value={karmaCategory}
                    onChange={(e) => setKarmaCategory(e.target.value as 'tumu' | DsiBookletCategory)}
                    disabled={isGenerating}
                    className="w-full min-h-[38px] px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:border-teal-600 dark:focus:border-teal-400"
                  >
                    {DSI_BOOKLET_CATEGORIES.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.label} ({categoryCounts[cat.id]} kitapçık)
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* Parameters Row: Default 5 Temel · 10 Orta · 5 Zor Preset + Custom */}
            <div className="flex flex-wrap items-end gap-x-5 gap-y-2.5">
              <div className="space-y-1">
                <span className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Dağılım Kalıbı
                </span>
                <div className="inline-flex flex-wrap items-center gap-1">
                  <button
                    type="button"
                    disabled={isGenerating}
                    onClick={() => setGeneratorMode('mix-5-10-5')}
                    className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-semibold font-mono tabular-nums border whitespace-nowrap transition-colors ${
                      generatorMode === 'mix-5-10-5'
                        ? 'border-teal-700 bg-teal-700 text-white dark:border-teal-500 dark:bg-teal-600'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    5 Temel · 10 Orta · 5 Zor (20 Soru)
                  </button>
                  <button
                    type="button"
                    disabled={isGenerating}
                    onClick={() => setGeneratorMode('custom')}
                    className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-semibold border whitespace-nowrap transition-colors ${
                      generatorMode === 'custom'
                        ? 'border-teal-700 bg-teal-700 text-white dark:border-teal-500 dark:bg-teal-600'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    Özel Seçim
                  </button>
                </div>
              </div>

              {generatorMode === 'custom' && (
                <>
                  <div className="space-y-1">
                    <span className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                      Soru Adedi
                    </span>
                    <div className="inline-flex items-center gap-1">
                      {([5, 10, 15, 20] as const).map((n) => (
                        <button
                          key={n}
                          type="button"
                          disabled={isGenerating}
                          onClick={() => setQuestionCount(n)}
                          className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-semibold font-mono tabular-nums border whitespace-nowrap transition-colors ${
                            questionCount === n
                              ? 'border-teal-700 bg-teal-700 text-white dark:border-teal-500 dark:bg-teal-600'
                              : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                          }`}
                        >
                          {n}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <span className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                      Zorluk
                    </span>
                    <div className="inline-flex items-center gap-1">
                      {(['temel', 'orta', 'zor'] as const).map((lvl) => (
                        <button
                          key={lvl}
                          type="button"
                          disabled={isGenerating}
                          onClick={() => setDifficulty(lvl)}
                          className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-semibold border whitespace-nowrap transition-colors ${
                            difficulty === lvl
                              ? 'border-teal-700 bg-teal-700 text-white dark:border-teal-500 dark:bg-teal-600'
                              : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                          }`}
                        >
                          {DIFFICULTY_LABELS[lvl]}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {/* Option Count */}
              <div className="space-y-1">
                <span className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Seçenek Biçimi
                </span>
                <div className="inline-flex items-center gap-1">
                  {([5, 4] as const).map((optN) => (
                    <button
                      key={optN}
                      type="button"
                      disabled={isGenerating}
                      onClick={() => setOptionCount(optN)}
                      className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-semibold border whitespace-nowrap transition-colors ${
                        optionCount === optN
                          ? 'border-teal-700 bg-teal-700 text-white dark:border-teal-500 dark:bg-teal-600'
                          : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      {optN === 5 ? '5 Şık (A–E)' : '4 Şık (A–D)'}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Focus Note + Primary Action */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-1">
              <input
                type="text"
                value={focusNote}
                onChange={(e) => setFocusNote(e.target.value)}
                disabled={isGenerating}
                maxLength={140}
                placeholder="İsteğe bağlı odak konu/madde (ör. süreler, disiplin, Madde 120, doğrudan temin)..."
                className="flex-1 min-h-[38px] px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-teal-600 dark:focus:border-teal-400 select-text"
              />
              <button
                type="button"
                onClick={handleGenerateQuestions}
                disabled={isGenerating}
                className="min-h-[38px] px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors shrink-0"
              >
                <RefreshCw className={`w-4 h-4 shrink-0 ${isGenerating ? 'animate-spin' : ''}`} />
                <span>
                  {isGenerating
                    ? 'Sorular Hazırlanıyor...'
                    : generatorMode === 'mix-5-10-5'
                    ? '20 Soru Türet (5 Temel · 10 Orta · 5 Zor)'
                    : `${questionCount} Özgün Soru Türet`}
                </span>
              </button>
            </div>

            {generateError && (
              <div
                role="alert"
                className="rounded-lg border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/35 px-3 py-2 text-xs text-rose-900 dark:text-rose-100 flex items-start justify-between gap-2"
              >
                <span>{generateError}</span>
                <button
                  type="button"
                  onClick={() => setGenerateError(null)}
                  aria-label="Hata mesajını kapat"
                  className="text-rose-600 dark:text-rose-300 hover:text-rose-800 shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {lastBatchNotice && !generateError && (
              <div className="rounded-lg border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/70 dark:bg-emerald-950/30 px-3 py-2 text-xs text-emerald-900 dark:text-emerald-100 flex items-center justify-between gap-2">
                <span>{lastBatchNotice}</span>
                <button
                  type="button"
                  onClick={() => setLastBatchNotice(null)}
                  aria-label="Bilgiyi kapat"
                  className="text-emerald-700 dark:text-emerald-300 shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          {/* Generated Question Bank Header & Controls */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-slate-100 dark:border-slate-800 pb-2.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <h3 className="font-display text-sm font-bold text-slate-900 dark:text-slate-50">
                  Türetilmiş 2026 Soruları ({visibleGeneratedQuestions.length})
                </h3>
                {visibleGeneratedQuestions.length > 0 && (
                  <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    Doğru:{' '}
                    <strong className="text-emerald-700 dark:text-emerald-400">
                      {solverStats.correct}
                    </strong>{' '}
                    · Yanlış:{' '}
                    <strong className="text-rose-700 dark:text-rose-400">
                      {solverStats.wrong}
                    </strong>{' '}
                    · Boş: <strong>{solverStats.unanswered}</strong>
                  </span>
                )}
              </div>

              {generatedQuestions.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  {bankBookletOptions.length > 1 && (
                    <select
                      aria-label="Kitapçığa göre filtrele"
                      value={bankFilterBookletId}
                      onChange={(e) => {
                        setBankFilterBookletId(e.target.value);
                        setConfirmClearAll(false);
                      }}
                      className="min-h-[30px] px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-700 dark:text-slate-200 max-w-[220px]"
                    >
                      <option value="tumu">Tüm Kitapçıklar ({generatedQuestions.length})</option>
                      {bankBookletOptions.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.label} ({opt.count})
                        </option>
                      ))}
                    </select>
                  )}

                  <button
                    type="button"
                    onClick={() => setShowAllAnswers((prev) => !prev)}
                    className={`min-h-[30px] px-2.5 py-1 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1 whitespace-nowrap transition-colors ${
                      showAllAnswers
                        ? 'border-teal-700 bg-teal-700 text-white dark:border-teal-500 dark:bg-teal-600'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    {showAllAnswers ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5 shrink-0" />
                        <span>Cevapları Gizle</span>
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5 shrink-0" />
                        <span>Cevapları Göster</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleResetVisibleAnswers}
                    disabled={solverStats.correct === 0 && solverStats.wrong === 0}
                    className="min-h-[30px] px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 text-slate-700 dark:text-slate-200 text-[11px] font-semibold inline-flex items-center gap-1 whitespace-nowrap transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                    <span>Sıfırla</span>
                  </button>

                  <button
                    type="button"
                    onClick={handlePrintVisible}
                    disabled={visibleGeneratedQuestions.length === 0}
                    className="min-h-[30px] px-2.5 py-1 rounded-lg border border-teal-700/35 bg-teal-50/75 dark:bg-teal-950/45 hover:bg-teal-100/80 dark:hover:bg-teal-900/60 disabled:opacity-40 text-teal-800 dark:text-teal-200 text-[11px] font-semibold inline-flex items-center gap-1 whitespace-nowrap transition-colors"
                  >
                    <Printer className="w-3.5 h-3.5 shrink-0" />
                    <span>A4 Çıktı Al</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleClearVisibleQuestions}
                    onBlur={() => setConfirmClearAll(false)}
                    className={`min-h-[30px] px-2.5 py-1 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1 whitespace-nowrap transition-colors ${
                      confirmClearAll
                        ? 'border-rose-600 bg-rose-600 text-white'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-slate-600 dark:text-slate-300 hover:text-rose-700 dark:hover:text-rose-300'
                    }`}
                  >
                    <Trash2 className="w-3.5 h-3.5 shrink-0" />
                    <span>{confirmClearAll ? 'Emin misin? Sil' : 'Temizle'}</span>
                  </button>
                </div>
              )}
            </div>

            {visibleGeneratedQuestions.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/40 dark:bg-slate-800/20 px-4 py-6 text-center space-y-1.5">
                <p className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100">
                  Henüz türetilmiş soru bulunmuyor.
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-lg mx-auto">
                  Yukarıdan <strong>20 Soru Türet (5 Temel · 10 Orta · 5 Zor)</strong> düğmesine
                  basarak 29 güncel 2026 mevzuat kitapçığından anında çözümlü ve madde dayanaklı
                  sorular oluşturabilirsiniz.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {visibleGeneratedQuestions.map((q, index) => {
                  const chosen = answers[q.id];
                  const isRevealed = Boolean(chosen) || showAllAnswers;
                  const booklet = DSI_BOOKLET_MAP[q.bookletId];
                  return (
                    <article
                      key={q.id}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 sm:p-4 space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                          <span className="font-bold text-teal-700 dark:text-teal-400">
                            Soru {String(index + 1).padStart(2, '0')}
                          </span>
                          <span>·</span>
                          <span>
                            {booklet
                              ? `${String(booklet.order).padStart(2, '0')}. ${booklet.shortTitle}`
                              : q.bookletTitle}
                          </span>
                          <span>·</span>
                          <span
                            className={
                              q.difficulty === 'zor'
                                ? 'font-bold text-rose-700 dark:text-rose-400'
                                : 'font-semibold text-slate-700 dark:text-slate-200'
                            }
                          >
                            {DIFFICULTY_LABELS[q.difficulty]}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteQuestion(q.id)}
                          aria-label="Soruyu sil"
                          className="p-1 rounded-md text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <p className="text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100 leading-relaxed whitespace-pre-line">
                        {renderStemWithPredicate(q.question)}
                      </p>

                      <div className="space-y-1.5">
                        {q.options.map((opt) => {
                          const isSelected = chosen === opt.key;
                          const isCorrectOption = opt.key === q.correctAnswer;
                          let optionStyle =
                            'border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 hover:border-teal-600/50 hover:bg-slate-50/70 dark:hover:bg-slate-800/60 text-slate-800 dark:text-slate-100';

                          if (isRevealed) {
                            if (isCorrectOption) {
                              optionStyle =
                                'border-emerald-500 dark:border-emerald-500 bg-emerald-50/80 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-100';
                            } else if (isSelected && !isCorrectOption) {
                              optionStyle =
                                'border-rose-500 dark:border-rose-500 bg-rose-50/80 dark:bg-rose-950/40 text-rose-950 dark:text-rose-100';
                            } else {
                              optionStyle =
                                'border-slate-200/70 dark:border-slate-800 bg-white/60 dark:bg-slate-900/50 text-slate-500 dark:text-slate-400';
                            }
                          }

                          return (
                            <button
                              key={opt.key}
                              type="button"
                              onClick={() => handleSelectOption(q.id, opt.key)}
                              className={`w-full text-left px-3 py-2 rounded-lg border text-xs sm:text-[13px] leading-snug flex items-start gap-2.5 transition-colors ${optionStyle}`}
                            >
                              <span className="font-mono font-bold shrink-0 w-5">{opt.key})</span>
                              <span className="flex-1 min-w-0">{opt.text}</span>
                              {isRevealed && isCorrectOption && (
                                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                              )}
                              {isRevealed && isSelected && !isCorrectOption && (
                                <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {isRevealed && (
                        <div className="rounded-lg border border-slate-200/90 dark:border-slate-700/80 bg-slate-50/80 dark:bg-slate-800/50 px-3 py-2.5 text-xs text-slate-700 dark:text-slate-200 space-y-1">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[11px] text-slate-600 dark:text-slate-300">
                            <span className="font-bold text-emerald-700 dark:text-emerald-400">
                              Doğru Cevap: {q.correctAnswer}
                            </span>
                            {q.sourceRef && (
                              <>
                                <span>·</span>
                                <span className="font-semibold text-slate-800 dark:text-slate-100">
                                  Dayanak: {q.sourceRef}
                                </span>
                              </>
                            )}
                          </div>
                          {q.explanation && (
                            <p className="leading-relaxed text-slate-700 dark:text-slate-200">
                              {q.explanation}
                            </p>
                          )}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      ) : (
        /* İhtimalli Deneme Sınavı (Geçmiş Sınavlar + 2026 Mevzuat) */
        <div className="space-y-4">
          {/* Launch / Control Header */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/35 p-3.5 sm:p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-2">
                <Trophy className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0" />
                <h3 className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-slate-50">
                  {mockExam ? mockExam.title : 'DSİ ÜDS İhtimalli Deneme Sınavı'}
                </h3>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 font-mono tabular-nums">
                {mockExam
                  ? `2021 GYS: ${mockExam.breakdown.y2021} · 2018 ÜDS: ${mockExam.breakdown.y2018} · 2009 GYS: ${mockExam.breakdown.y2009} · 2026: ${mockExam.breakdown.y2026Temel} Temel · ${mockExam.breakdown.y2026Orta} Orta · ${mockExam.breakdown.y2026Zor} Zor`
                  : 'Geçmiş sınavların konu ağırlıklarına göre (2021 · 2018 · 2009) + 2026 güncel mevzuat (5 Temel · 10 Orta · 5 Zor) karma sınav'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <div className="inline-flex items-center gap-1">
                {([50, 20] as const).map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    disabled={mockExamLoading}
                    onClick={() => void handleStartProbableMockExam(sz)}
                    className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold font-mono tabular-nums border whitespace-nowrap transition-colors ${
                      mockExam && mockExamSize === sz
                        ? 'border-teal-700 bg-teal-700 text-white dark:border-teal-500 dark:bg-teal-600'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    {sz === 50 ? '50 Soru · 60 Dk' : '20 Soru · 25 Dk'}
                  </button>
                ))}
              </div>

              <button
                type="button"
                disabled={mockExamLoading}
                onClick={() => void handleStartProbableMockExam(mockExamSize)}
                className="min-h-[36px] px-3.5 py-1.5 rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
              >
                <RefreshCw className={`w-3.5 h-3.5 shrink-0 ${mockExamLoading ? 'animate-spin' : ''}`} />
                <span>
                  {mockExamLoading
                    ? 'Hazırlanıyor...'
                    : mockExam
                    ? 'Yeni İhtimalli Deneme'
                    : 'Denemeyi Başlat'}
                </span>
              </button>
            </div>
          </div>

          {mockExamError && (
            <div
              role="alert"
              className="rounded-lg border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/35 px-3 py-2 text-xs text-rose-900 dark:text-rose-100"
            >
              {mockExamError}
            </div>
          )}

          {!mockExam && !mockExamLoading && (
            <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/40 dark:bg-slate-800/20 px-5 py-8 text-center space-y-3">
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Geçmiş Sınav Ağırlıklı + 2026 Güncel Mevzuat İhtimalli Deneme Sınavı
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300 max-w-xl mx-auto leading-relaxed">
                Son dönem DSİ sınavlarında en çok soru çıkan konulardan (Barajlar &amp; HES, Strateji
                &amp; 5018, TAKK, Makina, İşletme-Bakım, Kamulaştırma) ağırlıklı 30 geçmiş soru ile
                2026 güncel mevzuat kitapçıklarından 5 Temel · 10 Orta · 5 Zor düzeninde 20 soruyu bir
                araya getirir.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => void handleStartProbableMockExam(50)}
                  className="min-h-[40px] px-5 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap transition-colors"
                >
                  <ListChecks className="w-4 h-4 shrink-0" />
                  <span>50 Soruluk İhtimalli Denemeyi Başlat</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleStartProbableMockExam(20)}
                  className="min-h-[40px] px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors"
                >
                  20 Soruluk Hızlı Deneme
                </button>
              </div>
            </div>
          )}

          {mockExam && mockStats && (
            <>
              {/* Post-Exam Scoreboard */}
              {mockSubmitted && (
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        {mockStats.passed ? (
                          <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        ) : (
                          <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
                        )}
                        <h4 className="font-display text-base font-bold text-slate-900 dark:text-slate-50">
                          Deneme Sonucu ·{' '}
                          <span
                            className={`font-mono tabular-nums ${
                              mockStats.passed
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : 'text-rose-700 dark:text-rose-400'
                            }`}
                          >
                            {mockStats.score100} Puan
                          </span>{' '}
                          ({mockStats.passed ? '70 Barajı Geçildi' : '70 Baraj Altı'})
                        </h4>
                      </div>
                      <p className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                        Doğru: <strong className="text-emerald-700 dark:text-emerald-400">{mockStats.correct}</strong> ·
                        Yanlış: <strong className="text-rose-700 dark:text-rose-400">{mockStats.wrong}</strong> ·
                        Boş: <strong>{mockStats.blank}</strong> · Toplam: {mockStats.total}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {(
                        [
                          { id: 'tumu', label: `Tümü (${mockStats.total})` },
                          { id: 'yanlis', label: `Yanlış (${mockStats.wrong})` },
                          { id: 'bos', label: `Boş (${mockStats.blank})` },
                          { id: 'isaretli', label: `İşaretli (${mockFlaggedIds.length})` },
                        ] as const
                      ).map((flt) => (
                        <button
                          key={flt.id}
                          type="button"
                          onClick={() => setMockReviewFilter(flt.id)}
                          className={`min-h-[30px] px-2.5 py-1 rounded-lg text-[11px] font-semibold font-mono tabular-nums border whitespace-nowrap transition-colors ${
                            mockReviewFilter === flt.id
                              ? 'border-teal-700 bg-teal-700 text-white dark:border-teal-500 dark:bg-teal-600'
                              : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                          }`}
                        >
                          {flt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Per-Source Accuracy Breakdown */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                    {Object.values(mockStats.bySource).map((src) => {
                      const pct = src.total > 0 ? Math.round((src.correct / src.total) * 100) : 0;
                      return (
                        <div
                          key={src.label}
                          className="rounded-lg border border-slate-200/80 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/35 px-3 py-2 space-y-0.5"
                        >
                          <p className="text-[11px] font-semibold text-slate-700 dark:text-slate-200 truncate">
                            {src.label}
                          </p>
                          <p className="text-xs font-mono tabular-nums text-slate-900 dark:text-slate-50 font-bold">
                            {src.correct} / {src.total}{' '}
                            <span className="text-[11px] font-normal text-slate-500 dark:text-slate-400">
                              (%{pct})
                            </span>
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Active Exam Two-Zone Workspace OR Post-Submit Filtered Review List */}
              {!mockSubmitted ? (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-start">
                  {/* Left Zone: Active Question */}
                  <div className="lg:col-span-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3.5">
                    {/* Timer & Exam Bar */}
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-2.5">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300">
                        <span className="font-bold text-teal-700 dark:text-teal-400">
                          Soru {String(mockCurrentIdx + 1).padStart(2, '0')} / {mockStats.total}
                        </span>
                        <span>·</span>
                        <span>İşaretlenen: {mockStats.answered}</span>
                        <span>·</span>
                        <span>Boş: {mockStats.blank}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-mono tabular-nums font-bold ${
                            mockSecondsLeft <= 300
                              ? 'text-rose-700 dark:text-rose-400'
                              : 'text-slate-800 dark:text-slate-100'
                          }`}
                        >
                          <Clock className="w-3.5 h-3.5 shrink-0" />
                          <span>{formatTimer(mockSecondsLeft)}</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => setMockTimerPaused((p) => !p)}
                          aria-label={mockTimerPaused ? 'Süreyi devam ettir' : 'Süreyi duraklat'}
                          className="min-h-[30px] px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-[11px] font-semibold inline-flex items-center gap-1 whitespace-nowrap"
                        >
                          {mockTimerPaused ? (
                            <>
                              <Play className="w-3 h-3" />
                              <span>Devam</span>
                            </>
                          ) : (
                            <>
                              <Pause className="w-3 h-3" />
                              <span>Duraklat</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    {activeMockQuestion && (
                      <div className="space-y-3">
                        {(() => {
                          const pred = analyzeQuestionPredicate(activeMockQuestion.question);
                          return (
                            <>
                              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                                <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                                  <span className="font-semibold text-slate-800 dark:text-slate-100">
                                    {activeMockQuestion.sourceLabel}
                                  </span>
                                  <span>·</span>
                                  <span>{activeMockQuestion.topicLabel}</span>
                                  <span>·</span>
                                  <span
                                    className={
                                      activeMockQuestion.difficulty === 'zor'
                                        ? 'font-bold text-rose-700 dark:text-rose-400'
                                        : 'font-semibold text-teal-700 dark:text-teal-400'
                                    }
                                  >
                                    {activeMockQuestion.probabilityLabel}
                                  </span>
                                  {pred.predicateClean && (
                                    <>
                                      <span>·</span>
                                      <span
                                        className={
                                          pred.polarity === 'negative'
                                            ? 'font-bold text-rose-700 dark:text-rose-400'
                                            : 'font-semibold text-slate-700 dark:text-slate-200'
                                        }
                                      >
                                        {pred.polarity === 'negative' ? 'Olumsuz Yüklem' : 'Olumlu Yüklem'}
                                      </span>
                                    </>
                                  )}
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleToggleMockFlag(activeMockQuestion.id)}
                                  className={`px-2 py-0.5 rounded-md border text-[11px] font-semibold transition-colors ${
                                    mockFlaggedIds.includes(activeMockQuestion.id)
                                      ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-200'
                                      : 'border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-100'
                                  }`}
                                >
                                  {mockFlaggedIds.includes(activeMockQuestion.id)
                                    ? 'İşaretli ★'
                                    : 'Sonra Bak'}
                                </button>
                              </div>

                              <p className="text-sm font-medium text-slate-900 dark:text-slate-100 leading-relaxed whitespace-pre-line">
                                {renderStemWithPredicate(activeMockQuestion.question)}
                              </p>
                            </>
                          );
                        })()}

                        <div className="space-y-1.5">
                          {activeMockQuestion.options.map((opt) => {
                            const isSelected = mockAnswers[activeMockQuestion.id] === opt.key;
                            return (
                              <button
                                key={opt.key}
                                type="button"
                                onClick={() =>
                                  setMockAnswers((prev) => ({
                                    ...prev,
                                    [activeMockQuestion.id]: opt.key,
                                  }))
                                }
                                className={`w-full text-left px-3.5 py-2.5 rounded-lg border text-xs sm:text-sm leading-snug flex items-start gap-2.5 transition-colors ${
                                  isSelected
                                    ? 'border-teal-700 dark:border-teal-400 bg-teal-50/80 dark:bg-teal-950/45 text-teal-950 dark:text-teal-50 font-medium'
                                    : 'border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 hover:border-teal-600/50 hover:bg-slate-50/70 dark:hover:bg-slate-800/60 text-slate-800 dark:text-slate-100'
                                }`}
                              >
                                <span className="font-mono font-bold shrink-0 w-5">{opt.key})</span>
                                <span className="flex-1 min-w-0">{opt.text}</span>
                              </button>
                            );
                          })}
                        </div>

                        {/* Prev / Next / Finish Footer */}
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={mockCurrentIdx === 0}
                              onClick={() => setMockCurrentIdx((i) => Math.max(0, i - 1))}
                              className="min-h-[36px] px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1 whitespace-nowrap"
                            >
                              <ChevronLeft className="w-3.5 h-3.5" />
                              <span>Önceki</span>
                            </button>
                            <button
                              type="button"
                              disabled={mockCurrentIdx >= mockExam.questions.length - 1}
                              onClick={() =>
                                setMockCurrentIdx((i) =>
                                  Math.min(mockExam.questions.length - 1, i + 1)
                                )
                              }
                              className="min-h-[36px] px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1 whitespace-nowrap"
                            >
                              <span>Sonraki</span>
                              <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => setMockSubmitted(true)}
                            className="min-h-[36px] px-4 py-1.5 rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                            <span>Sınavı Bitir &amp; Sonucu Gör</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Right Zone: Optik Soru Haritası */}
                  <aside className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-display text-xs font-bold text-slate-900 dark:text-slate-50">
                        Optik Soru Haritası
                      </h4>
                      <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                        {mockStats.answered} / {mockStats.total}
                      </span>
                    </div>

                    <div className="grid grid-cols-5 sm:grid-cols-10 lg:grid-cols-5 gap-1.5">
                      {mockExam.questions.map((q, idx) => {
                        const chosen = mockAnswers[q.id];
                        const isActive = idx === mockCurrentIdx;
                        const isFlagged = mockFlaggedIds.includes(q.id);
                        return (
                          <button
                            key={q.id}
                            type="button"
                            onClick={() => setMockCurrentIdx(idx)}
                            className={`min-h-[32px] rounded-md border text-[11px] font-mono tabular-nums font-semibold transition-colors ${
                              isActive
                                ? 'border-teal-700 bg-teal-700 text-white dark:border-teal-400 dark:bg-teal-600'
                                : isFlagged
                                ? 'border-amber-400 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200'
                                : chosen
                                ? 'border-teal-300 dark:border-teal-700 bg-teal-50/75 dark:bg-teal-950/35 text-teal-900 dark:text-teal-200'
                                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                            }`}
                          >
                            {idx + 1}
                            {chosen ? `·${chosen}` : ''}
                          </button>
                        );
                      })}
                    </div>

                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 space-y-1 font-mono tabular-nums">
                      <p>Geçmiş Sınavlar: Q01–Q{mockExam.breakdown.y2021 + mockExam.breakdown.y2018 + mockExam.breakdown.y2009}</p>
                      <p>
                        2026 Mevzuat (5T·10O·5Z): Q
                        {mockExam.breakdown.y2021 + mockExam.breakdown.y2018 + mockExam.breakdown.y2009 + 1}
                        –Q{mockExam.questions.length}
                      </p>
                    </div>
                  </aside>
                </div>
              ) : (
                /* Post-Submit Detailed Review List */
                <div className="space-y-3">
                  {mockVisibleQuestions.length === 0 ? (
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 p-6 text-center text-xs text-slate-600 dark:text-slate-300">
                      Seçili filtrede görüntülenecek soru bulunmuyor.
                    </div>
                  ) : (
                    mockVisibleQuestions.map((q) => {
                      const chosen = mockAnswers[q.id];
                      const isCorrect = chosen === q.correctAnswer;
                      return (
                        <article
                          key={q.id}
                          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 sm:p-4 space-y-2.5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                            <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                              <span className="font-bold text-teal-700 dark:text-teal-400">
                                Soru {String(q.number).padStart(2, '0')}
                              </span>
                              <span>·</span>
                              <span className="font-semibold text-slate-700 dark:text-slate-200">
                                {q.sourceLabel}
                              </span>
                              <span>·</span>
                              <span>{q.topicLabel}</span>
                            </div>
                            <span
                              className={`font-semibold ${
                                !chosen
                                  ? 'text-slate-500 dark:text-slate-400'
                                  : isCorrect
                                  ? 'text-emerald-700 dark:text-emerald-400'
                                  : 'text-rose-700 dark:text-rose-400'
                              }`}
                            >
                              {!chosen ? 'Boş' : isCorrect ? 'Doğru' : `Yanlış (İşaretlenen: ${chosen})`}
                            </span>
                          </div>

                          <p className="text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100 leading-relaxed whitespace-pre-line">
                            {renderStemWithPredicate(q.question)}
                          </p>

                          <div className="space-y-1.5">
                            {q.options.map((opt) => {
                              const isSelected = chosen === opt.key;
                              const isCorrectOption = opt.key === q.correctAnswer;
                              let optClass =
                                'border-slate-200/70 dark:border-slate-800 bg-white/60 dark:bg-slate-900/50 text-slate-500 dark:text-slate-400';
                              if (isCorrectOption) {
                                optClass =
                                  'border-emerald-500 bg-emerald-50/80 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-100';
                              } else if (isSelected && !isCorrectOption) {
                                optClass =
                                  'border-rose-500 bg-rose-50/80 dark:bg-rose-950/40 text-rose-950 dark:text-rose-100';
                              }
                              return (
                                <div
                                  key={opt.key}
                                  className={`px-3 py-2 rounded-lg border text-xs sm:text-[13px] leading-snug flex items-start gap-2.5 ${optClass}`}
                                >
                                  <span className="font-mono font-bold shrink-0 w-5">{opt.key})</span>
                                  <span className="flex-1 min-w-0">{opt.text}</span>
                                  {isCorrectOption && (
                                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                                  )}
                                  {isSelected && !isCorrectOption && (
                                    <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                                  )}
                                </div>
                              );
                            })}
                          </div>

                          <div className="rounded-lg border border-slate-200/90 dark:border-slate-700/80 bg-slate-50/80 dark:bg-slate-800/50 px-3 py-2 text-xs text-slate-700 dark:text-slate-200 space-y-1">
                            <p className="font-mono text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                              Doğru Cevap: {q.correctAnswer}
                            </p>
                            {q.explanation && <p className="leading-relaxed">{q.explanation}</p>}
                          </div>
                        </article>
                      );
                    })
                  )}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Read-Only, Copy-Protected, Download-Disabled Structured Booklet Reader Modal */}
      {readerTarget && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex flex-col p-2 sm:p-4 md:p-6 select-none"
          role="dialog"
          aria-modal="true"
          aria-label={readerTarget.booklet.title}
          onCopy={blockCopyEvent}
          onCut={blockCopyEvent}
          onContextMenu={blockCopyEvent}
          onDragStart={blockCopyEvent}
        >
          <div className="w-full max-w-4xl mx-auto bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col h-full max-h-[92vh] overflow-hidden">
            {/* Modal Header */}
            <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 space-y-2.5 shrink-0">
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="min-w-0 space-y-0.5">
                  <h2 className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-slate-50 truncate">
                    {readerTarget.kind === '2026'
                      ? `2026 · ${String(readerTarget.booklet.order).padStart(2, '0')}. ${readerTarget.booklet.title}`
                      : readerTarget.booklet.title}
                  </h2>
                  <p className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    {readerTarget.booklet.code} · {readerTarget.booklet.categoryLabel} · Salt okunur
                    (indirme ve kopyalama kapalı)
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  {readerTarget.kind === '2026' ? (
                    <button
                      type="button"
                      onClick={() => {
                        const id = readerTarget.booklet.id;
                        setReaderTarget(null);
                        handleOpenGeneratorForBooklet(id);
                      }}
                      className="min-h-[34px] px-3 py-1.5 rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
                    >
                      <BookOpen className="w-3.5 h-3.5 shrink-0" />
                      <span>Bu Kitapçıktan Soru Türet</span>
                    </button>
                  ) : readerTarget.booklet.linkedTermScope && readerTarget.booklet.linkedExamLabel ? (
                    <button
                      type="button"
                      onClick={() => {
                        const term = readerTarget.booklet.linkedTermScope!;
                        setReaderTarget(null);
                        onJumpToPastExam(term);
                      }}
                      className="min-h-[34px] px-3 py-1.5 rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
                    >
                      <BookOpen className="w-3.5 h-3.5 shrink-0" />
                      <span>{readerTarget.booklet.linkedExamLabel}</span>
                    </button>
                  ) : null}

                  <button
                    type="button"
                    onClick={() => setReaderTarget(null)}
                    aria-label="Kapat"
                    className="min-h-[34px] min-w-[34px] rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* In-booklet live article search */}
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Search className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={readerSearch}
                    onChange={(e) => setReaderSearch(e.target.value)}
                    placeholder="Kitapçık içinde madde veya kelime ara (ör. Madde 14, TAKK, 5018, 15 iş günü)..."
                    className="w-full min-h-[34px] pl-8 pr-7 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/60 text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-teal-600 dark:focus:border-teal-400 select-text"
                  />
                  {readerSearch && (
                    <button
                      type="button"
                      onClick={() => setReaderSearch('')}
                      aria-label="Aramayı temizle"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                  {filteredReaderSections.length} / {readerSections.length} bölüm
                </span>
              </div>
            </div>

            {/* Protected Structured Article Body */}
            <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5 space-y-3 bg-slate-50/40 dark:bg-slate-950/40 select-none">
              {readerLoading ? (
                <div className="py-12 text-center text-xs text-slate-500 dark:text-slate-400">
                  Mevzuat maddeleri yükleniyor...
                </div>
              ) : readerError ? (
                <div className="rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/35 p-4 text-xs text-rose-900 dark:text-rose-100">
                  {readerError}
                </div>
              ) : filteredReaderSections.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-500 dark:text-slate-400">
                  "{readerSearch}" aramasıyla eşleşen bölüm bulunamadı.
                </div>
              ) : (
                filteredReaderSections.map((sec, idx) => (
                  <article
                    key={`${sec.ref}-${idx}`}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 sm:p-4 space-y-1.5"
                  >
                    <h3 className="font-mono text-xs font-bold text-teal-700 dark:text-teal-400">
                      {sec.ref}
                    </h3>
                    <p className="text-xs sm:text-[13px] text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-line">
                      {sec.body}
                    </p>
                  </article>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
