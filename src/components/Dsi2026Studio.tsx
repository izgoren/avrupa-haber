import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  FileText,
  Printer,
  RefreshCw,
  RotateCcw,
  Search,
  Trash2,
  X,
  XCircle,
} from './Icons';
import {
  DSI_BOOKLET_CATEGORIES,
  DSI_BOOKLET_MAP,
  DSI_BOOKLETS_2026,
  type DsiBooklet2026,
  type DsiBookletCategory,
} from '../data/courses/dsiBooklets2026';
import type { DsiQuestionDifficulty, GeneratedDsiQuestion, OptionKey } from '../types';
import {
  generateDsi2026QuestionsOffline,
  loadDsi2026BookletContent,
  type DsiBookletContent,
} from '../utils/dsi2026QuestionEngine';

const STORAGE_GENERATED_KEY = 'pusula_dsi_2026_generated_v1';
const STORAGE_ANSWERS_KEY = 'pusula_dsi_2026_answers_v1';

const DIFFICULTY_LABELS: Record<DsiQuestionDifficulty, string> = {
  temel: 'Temel',
  orta: 'Orta (ÜDS)',
  zor: 'Zor',
};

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

export interface Dsi2026StudioProps {
  activeSubTab: 'kitapciklar' | 'soru-turet';
  onSwitchSubTab: (tab: 'kitapciklar' | 'soru-turet') => void;
  onPrintGeneratedQuestions: (questions: GeneratedDsiQuestion[], title: string) => void;
}

export function Dsi2026Studio({
  activeSubTab,
  onSwitchSubTab,
  onPrintGeneratedQuestions,
}: Dsi2026StudioProps) {
  // Booklets filter & structured reader state
  const [bookletCategory, setBookletCategory] = useState<'tumu' | DsiBookletCategory>('tumu');
  const [bookletSearch, setBookletSearch] = useState<string>('');
  const [previewBooklet, setPreviewBooklet] = useState<DsiBooklet2026 | null>(null);
  const [readerContent, setReaderContent] = useState<DsiBookletContent | null>(null);
  const [readerLoading, setReaderLoading] = useState<boolean>(false);
  const [readerError, setReaderError] = useState<string | null>(null);
  const [readerSearch, setReaderSearch] = useState<string>('');

  // Generator controls state
  const [selectedBookletId, setSelectedBookletId] = useState<string>(DSI_BOOKLETS_2026[0].id);
  const [karmaCategory, setKarmaCategory] = useState<'tumu' | DsiBookletCategory>('tumu');
  const [questionCount, setQuestionCount] = useState<5 | 10 | 15>(5);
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

  // Load structured JSON content whenever previewBooklet changes
  useEffect(() => {
    if (!previewBooklet) {
      setReaderContent(null);
      setReaderError(null);
      setReaderSearch('');
      return;
    }

    let cancelled = false;
    setReaderLoading(true);
    setReaderError(null);
    setReaderSearch('');

    loadDsi2026BookletContent(previewBooklet.id)
      .then((content) => {
        if (!cancelled) setReaderContent(content);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setReaderError(err instanceof Error ? err.message : 'Kitapçık metni yüklenemedi.');
        }
      })
      .finally(() => {
        if (!cancelled) setReaderLoading(false);
      });

    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPreviewBooklet(null);
    };
    window.addEventListener('keydown', handleEsc);
    return () => {
      cancelled = true;
      window.removeEventListener('keydown', handleEsc);
    };
  }, [previewBooklet]);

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

  const filteredBooklets = useMemo(() => {
    const query = bookletSearch.trim().toLocaleLowerCase('tr-TR');
    return DSI_BOOKLETS_2026.filter((b) => {
      if (bookletCategory !== 'tumu' && b.category !== bookletCategory) return false;
      if (!query) return true;
      const orderStr = String(b.order).padStart(2, '0');
      const haystack = `${orderStr} ${b.order} ${b.code} ${b.title} ${b.shortTitle} ${b.categoryLabel} ${b.summary}`.toLocaleLowerCase(
        'tr-TR'
      );
      return haystack.includes(query);
    });
  }, [bookletCategory, bookletSearch]);

  const filteredReaderSections = useMemo(() => {
    if (!readerContent) return [];
    const q = readerSearch.trim().toLocaleLowerCase('tr-TR');
    if (!q) return readerContent.sections;
    return readerContent.sections.filter(
      (sec) =>
        sec.ref.toLocaleLowerCase('tr-TR').includes(q) ||
        sec.body.toLocaleLowerCase('tr-TR').includes(q)
    );
  }, [readerContent, readerSearch]);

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

  const handleOpenGeneratorForBooklet = (bookletId: string) => {
    setSelectedBookletId(bookletId);
    setGenerateError(null);
    setLastBatchNotice(null);
    onSwitchSubTab('soru-turet');
  };

  const handleDownloadBookletText = async (booklet: DsiBooklet2026) => {
    try {
      const content =
        readerContent && readerContent.id === booklet.id
          ? readerContent
          : await loadDsi2026BookletContent(booklet.id);
      const lines = [
        `${String(booklet.order).padStart(2, '0')}. ${booklet.title}`,
        `${booklet.code} · ${booklet.categoryLabel} · DSİ ÜDS 2026 Güncel Mevzuat`,
        '='.repeat(64),
        '',
        ...content.sections.flatMap((sec) => [`[${sec.ref}]`, sec.body, '']),
      ];
      const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${String(booklet.order).padStart(2, '0')}-${booklet.id}.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch {
      // ignore download error
    }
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

      const result = await generateDsi2026QuestionsOffline({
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

      const sourceNames =
        result.sourceBooklets.length > 0
          ? result.sourceBooklets
              .slice(0, 3)
              .map((s) => `${String(s.order).padStart(2, '0')}. ${s.shortTitle}`)
              .join(' + ') + (result.sourceBooklets.length > 3 ? ` (+${result.sourceBooklets.length - 3})` : '')
          : '2026 Mevzuat Kitapçığı';
      setLastBatchNotice(`${result.questions.length} yeni soru türetildi · Kaynak: ${sourceNames}`);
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

  const selectedBookletMeta =
    selectedBookletId !== 'karma' ? DSI_BOOKLET_MAP[selectedBookletId] ?? null : null;

  return (
    <div className="space-y-3.5">
      {activeSubTab === 'kitapciklar' ? (
        <div className="space-y-3">
          {/* Category Filters + Search */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {DSI_BOOKLET_CATEGORIES.map((cat) => {
                const isActive = bookletCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setBookletCategory(cat.id)}
                    className={`min-h-[32px] px-3 py-1 rounded-full text-xs font-semibold border whitespace-nowrap font-mono tabular-nums transition-colors ${
                      isActive
                        ? 'border-teal-700 bg-teal-700 text-white dark:border-teal-500 dark:bg-teal-600'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    {cat.label} ({categoryCounts[cat.id]})
                  </button>
                );
              })}
            </div>

            <div className="relative w-full sm:w-72 shrink-0">
              <Search className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={bookletSearch}
                onChange={(e) => setBookletSearch(e.target.value)}
                placeholder="Kitapçık, kanun no veya konu ara (ör. 6200, 657)..."
                className="w-full min-h-[34px] pl-8 pr-7 py-1 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/60 text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-teal-600 dark:focus:border-teal-400"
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

          {/* Booklets Editorial List */}
          {filteredBooklets.length === 0 ? (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 p-5 text-center text-xs text-slate-600 dark:text-slate-300">
              Aramanızla eşleşen 2026 konu kitapçığı bulunamadı.
            </div>
          ) : (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden bg-white dark:bg-slate-900">
              {filteredBooklets.map((booklet) => {
                const genCount = generatedCountByBooklet[booklet.id] || 0;
                return (
                  <article
                    key={booklet.id}
                    className="px-3.5 py-2.5 flex flex-col md:flex-row md:items-center justify-between gap-2.5 hover:bg-slate-50/70 dark:hover:bg-slate-800/35 transition-colors"
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <span className="font-mono tabular-nums text-xs font-bold text-teal-700 dark:text-teal-400 pt-0.5 shrink-0 w-6">
                        {String(booklet.order).padStart(2, '0')}.
                      </span>
                      <div className="min-w-0 space-y-0.5">
                        <h3 className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                          {booklet.title}
                        </h3>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                          {booklet.summary}
                        </p>
                        <p className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                          {booklet.code} · {booklet.categoryLabel} · {booklet.sectionCount} madde/bölüm ·{' '}
                          {booklet.sizeLabel}
                          {genCount > 0 && (
                            <span className="text-teal-700 dark:text-teal-300 font-semibold">
                              {' '}
                              · {genCount} türetilmiş soru
                            </span>
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 pl-8 md:pl-0 shrink-0">
                      <button
                        type="button"
                        onClick={() => setPreviewBooklet(booklet)}
                        className="min-h-[30px] px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-[11px] font-semibold inline-flex items-center gap-1 whitespace-nowrap transition-colors"
                      >
                        <FileText className="w-3.5 h-3.5 shrink-0" />
                        <span>Oku</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDownloadBookletText(booklet)}
                        className="min-h-[30px] px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-[11px] font-semibold inline-flex items-center gap-1 whitespace-nowrap transition-colors"
                      >
                        <Download className="w-3.5 h-3.5 shrink-0" />
                        <span>Metin İndir</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOpenGeneratorForBooklet(booklet.id)}
                        className="min-h-[30px] px-2.5 py-1 rounded-lg border border-teal-700/35 bg-teal-50/75 dark:bg-teal-950/45 hover:bg-teal-100/80 dark:hover:bg-teal-900/60 text-teal-800 dark:text-teal-200 text-[11px] font-semibold inline-flex items-center gap-1 whitespace-nowrap transition-colors"
                      >
                        <BookOpen className="w-3.5 h-3.5 shrink-0" />
                        <span>Soru Türet</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        /* Soru Türet (2026 Mevzuat) Tab */
        <div className="space-y-4">
          {/* Generator Configuration Card */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/35 p-3.5 sm:p-4 space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              {/* Source Booklet Select */}
              <div className={selectedBookletId === 'karma' ? 'md:col-span-7 space-y-1' : 'md:col-span-12 space-y-1'}>
                <label
                  htmlFor="dsi-2026-booklet-select"
                  className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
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
                    <option value="karma">Karma · Seçili Kategoriden Rastgele 2026 Kitapçıkları</option>
                    {DSI_BOOKLETS_2026.map((b) => (
                      <option key={b.id} value={b.id}>
                        {String(b.order).padStart(2, '0')}. {b.title} ({b.sectionCount} madde)
                      </option>
                    ))}
                  </select>
                  {selectedBookletMeta && (
                    <button
                      type="button"
                      onClick={() => setPreviewBooklet(selectedBookletMeta)}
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
                    className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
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

            {/* Parameters Row */}
            <div className="flex flex-wrap items-end gap-x-5 gap-y-2.5">
              {/* Count */}
              <div className="space-y-1">
                <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Soru Adedi
                </span>
                <div className="inline-flex items-center gap-1">
                  {([5, 10, 15] as const).map((n) => (
                    <button
                      key={n}
                      type="button"
                      disabled={isGenerating}
                      onClick={() => setQuestionCount(n)}
                      className={`min-h-[32px] px-3 py-1 rounded-lg text-xs font-semibold font-mono tabular-nums border whitespace-nowrap transition-colors ${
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

              {/* Difficulty */}
              <div className="space-y-1">
                <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Zorluk Düzeyi
                </span>
                <div className="inline-flex items-center gap-1">
                  {(['temel', 'orta', 'zor'] as const).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      disabled={isGenerating}
                      onClick={() => setDifficulty(lvl)}
                      className={`min-h-[32px] px-3 py-1 rounded-lg text-xs font-semibold border whitespace-nowrap transition-colors ${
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

              {/* Option Count */}
              <div className="space-y-1">
                <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Seçenek Biçimi
                </span>
                <div className="inline-flex items-center gap-1">
                  {([5, 4] as const).map((optN) => (
                    <button
                      key={optN}
                      type="button"
                      disabled={isGenerating}
                      onClick={() => setOptionCount(optN)}
                      className={`min-h-[32px] px-3 py-1 rounded-lg text-xs font-semibold border whitespace-nowrap transition-colors ${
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
                className="flex-1 min-h-[38px] px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-teal-600 dark:focus:border-teal-400"
              />
              <button
                type="button"
                onClick={handleGenerateQuestions}
                disabled={isGenerating}
                className="min-h-[38px] px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors shrink-0"
              >
                <RefreshCw className={`w-4 h-4 shrink-0 ${isGenerating ? 'animate-spin' : ''}`} />
                <span>
                  {isGenerating ? 'Sorular Hazırlanıyor...' : `${questionCount} Özgün Soru Türet`}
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
                  Türetilmiş Sorular ({visibleGeneratedQuestions.length})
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
                  Yukarıdan 29 güncel 2026 mevzuat kitapçığından birini veya karma modu seçip{' '}
                  <strong>Özgün Soru Türet</strong> düğmesine basarak anında çözümlü ve madde
                  dayanaklı sorular oluşturabilirsiniz.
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
                          <span>{DIFFICULTY_LABELS[q.difficulty]}</span>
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
                        {q.question}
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
      )}

      {/* Lightweight Structured Text & Article Reader Modal */}
      {previewBooklet && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex flex-col p-2 sm:p-4 md:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={previewBooklet.title}
        >
          <div className="w-full max-w-4xl mx-auto bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col h-full max-h-[92vh] overflow-hidden">
            {/* Modal Header */}
            <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 space-y-2.5 shrink-0">
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="min-w-0 space-y-0.5">
                  <h2 className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-slate-50 truncate">
                    {String(previewBooklet.order).padStart(2, '0')}. {previewBooklet.title}
                  </h2>
                  <p className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    {previewBooklet.code} · {previewBooklet.categoryLabel} ·{' '}
                    {previewBooklet.sectionCount} madde/bölüm · {previewBooklet.sizeLabel}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      const id = previewBooklet.id;
                      setPreviewBooklet(null);
                      handleOpenGeneratorForBooklet(id);
                    }}
                    className="min-h-[34px] px-3 py-1.5 rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
                  >
                    <BookOpen className="w-3.5 h-3.5 shrink-0" />
                    <span>Bu Kitapçıktan Soru Türet</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDownloadBookletText(previewBooklet)}
                    className="min-h-[34px] px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
                  >
                    <Download className="w-3.5 h-3.5 shrink-0" />
                    <span>Metin İndir</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewBooklet(null)}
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
                    placeholder="Kitapçık içinde madde veya kelime ara (ör. Madde 14, 15 iş günü, disiplin)..."
                    className="w-full min-h-[34px] pl-8 pr-7 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/60 text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-teal-600 dark:focus:border-teal-400"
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
                {readerContent && (
                  <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                    {filteredReaderSections.length} / {readerContent.sections.length} bölüm
                  </span>
                )}
              </div>
            </div>

            {/* Structured Article Body */}
            <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5 space-y-3 bg-slate-50/40 dark:bg-slate-950/40">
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
                  "{readerSearch}" aramasıyla eşleşen madde bulunamadı.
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
