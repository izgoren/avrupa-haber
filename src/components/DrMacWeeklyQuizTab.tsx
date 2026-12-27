import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Shuffle,
} from './Icons';
import { DR_MAC_50_WEEK_LESSONS } from '../data/drMac50WeekLessons';
import { DR_MAC_ARABIC_1KUR_LESSONS } from '../data/drMacArabic1KurLessons';
import {
  generateWeeklyQuizQuestions,
  type WeeklyQuizScope,
} from '../data/drMacWeeklyQuizGenerator';
import { generateArabicWeeklyQuizQuestions } from '../data/drMacArabicQuizGenerator';
import type { DrMacDeckVariant } from '../utils/drMacVectorStore';

type QuizTabMode = 'kur-1' | 'kur-2' | 'kur-1-mix' | 'all-mix';

const KUR1_LESSONS = DR_MAC_50_WEEK_LESSONS.filter((l) => l.kur === 1);
const KUR2_LESSONS = DR_MAC_50_WEEK_LESSONS.filter((l) => l.kur === 2);
const ARABIC_KUR1_LESSONS = DR_MAC_ARABIC_1KUR_LESSONS.filter((l) => l.kur === 1);

interface DrMacWeeklyQuizTabProps {
  variant?: DrMacDeckVariant;
}

function getQuizStorageKey(isArabic: boolean): string {
  return isArabic ? 'pusula_drmac2_weekly_quiz_week_v1' : 'pusula_drmac1_weekly_quiz_week_v1';
}

function loadInitialWeek(isArabic: boolean): number {
  const defaultWeek = isArabic ? 3 : 1;
  if (typeof window === 'undefined') return defaultWeek;
  try {
    const raw = Number(localStorage.getItem(getQuizStorageKey(isArabic)));
    if (Number.isInteger(raw) && raw >= 1 && raw <= 25) return raw;
  } catch {
    // ignore storage errors
  }
  return defaultWeek;
}

export function DrMacWeeklyQuizTab({ variant = 'dr-mac' }: DrMacWeeklyQuizTabProps) {
  const isArabic = variant === 'dr-mac-2';
  const allLessons = isArabic ? ARABIC_KUR1_LESSONS : DR_MAC_50_WEEK_LESSONS;

  const [tabMode, setTabMode] = useState<QuizTabMode>('kur-1');
  const [selectedWeek, setSelectedWeek] = useState<number>(() => loadInitialWeek(isArabic));
  const [questionCount, setQuestionCount] = useState<5 | 10 | 15>(10);
  const [seed, setSeed] = useState<number>(() => Math.floor(Date.now() % 100000) + 7);
  const [answers, setAnswers] = useState<Record<string, number>>({});

  useEffect(() => {
    setTabMode('kur-1');
    setSelectedWeek(loadInitialWeek(isArabic));
    setAnswers({});
    setSeed((s) => s + 1);
  }, [isArabic]);

  const scope: WeeklyQuizScope =
    tabMode === 'kur-1-mix'
      ? 'kur-1-mix'
      : tabMode === 'all-mix'
      ? 'all-mix'
      : 'single-week';

  const visibleLessons = isArabic
    ? ARABIC_KUR1_LESSONS
    : tabMode === 'kur-2'
    ? KUR2_LESSONS
    : KUR1_LESSONS;

  const activeLesson = useMemo(
    () => allLessons.find((l) => l.week === selectedWeek) ?? allLessons[0],
    [allLessons, selectedWeek]
  );

  const questions = useMemo(
    () =>
      isArabic
        ? generateArabicWeeklyQuizQuestions({
            scope: scope === 'all-mix' ? 'kur-1-mix' : scope,
            week: selectedWeek,
            count: questionCount,
            seed,
          })
        : generateWeeklyQuizQuestions({
            scope,
            week: selectedWeek,
            count: questionCount,
            seed,
          }),
    [isArabic, scope, selectedWeek, questionCount, seed]
  );

  const stats = useMemo(() => {
    let answered = 0;
    let correct = 0;
    for (const q of questions) {
      const picked = answers[q.id];
      if (picked !== undefined) {
        answered++;
        if (picked === q.correctIndex) correct++;
      }
    }
    return {
      total: questions.length,
      answered,
      correct,
      wrong: answered - correct,
      remaining: questions.length - answered,
      pct: questions.length > 0 ? Math.round((correct / questions.length) * 100) : 0,
    };
  }, [questions, answers]);

  const persistWeek = (w: number) => {
    setSelectedWeek(w);
    setAnswers({});
    setSeed((s) => s + 1);
    try {
      localStorage.setItem(getQuizStorageKey(isArabic), String(w));
    } catch {
      // ignore storage errors
    }
  };

  const handleTabModeChange = (next: QuizTabMode) => {
    setTabMode(next);
    setAnswers({});
    setSeed((s) => s + 1);
    if (next === 'kur-1' && selectedWeek > 25) {
      persistWeek(1);
    } else if (next === 'kur-2' && selectedWeek <= 25) {
      persistWeek(26);
    }
  };

  const handleGenerateNew = () => {
    setAnswers({});
    setSeed((s) => s + Math.floor(Math.random() * 97) + 1);
  };

  const handleSelectOption = (questionId: string, optionIdx: number) => {
    setAnswers((prev) => {
      if (prev[questionId] !== undefined) return prev;
      return { ...prev, [questionId]: optionIdx };
    });
  };

  const handleStepWeek = (delta: -1 | 1) => {
    const minW = tabMode === 'kur-2' ? 26 : 1;
    const maxW = tabMode === 'kur-2' ? 50 : 25;
    const next = Math.max(minW, Math.min(maxW, selectedWeek + delta));
    if (next !== selectedWeek) {
      persistWeek(next);
    }
  };

  const isSingleWeek = tabMode === 'kur-1' || tabMode === 'kur-2';
  const minWeek = tabMode === 'kur-2' ? 26 : 1;
  const maxWeek = tabMode === 'kur-2' ? 50 : 25;

  return (
    <div className="w-full max-w-4xl mx-auto px-3 sm:px-6 py-3 sm:py-5 space-y-3.5 pb-safe">
      {/* Compact Controls Header */}
      <section className="kindle-page rounded-2xl border p-3.5 sm:p-4 space-y-3">
        {/* Row 1: Kur / Mix selector + Generate button */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1">
            {(
              isArabic
                ? ([
                    { id: 'kur-1', label: '1. Kur (1–25)' },
                    { id: 'kur-1-mix', label: 'Karma 1. Kur' },
                  ] as { id: QuizTabMode; label: string }[])
                : ([
                    { id: 'kur-1', label: '1. Kur (1–25)' },
                    { id: 'kur-2', label: '2. Kur (26–50)' },
                    { id: 'kur-1-mix', label: 'Karma 1. Kur' },
                    { id: 'all-mix', label: 'Karma 50 Hafta' },
                  ] as { id: QuizTabMode; label: string }[])
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleTabModeChange(item.id)}
                className={`min-h-[32px] px-2.5 rounded-lg border text-[11px] sm:text-xs font-bold transition-colors cursor-pointer ${
                  tabMode === item.id ? 'kindle-btn-active' : 'kindle-btn-secondary'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <div className="inline-flex items-center rounded-lg border border-black/15 overflow-hidden h-8">
              {([5, 10, 15] as const).map((cnt, idx) => (
                <button
                  key={cnt}
                  type="button"
                  onClick={() => {
                    setQuestionCount(cnt);
                    setAnswers({});
                  }}
                  className={`h-full px-2 text-[11px] font-bold tabular-nums cursor-pointer ${
                    idx > 0 ? 'border-l border-black/10' : ''
                  } ${questionCount === cnt ? 'kindle-btn-active' : 'hover:bg-black/5'}`}
                >
                  {cnt}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleGenerateNew}
              className="kindle-btn-primary h-8 px-3 rounded-lg text-[11px] sm:text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5 shrink-0" />
              <span>Yeni Sorular Türet</span>
            </button>
          </div>
        </div>

        {/* Row 2: Week Dropdown (in single-week modes) */}
        {isSingleWeek && (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={selectedWeek <= minWeek}
              onClick={() => handleStepWeek(-1)}
              aria-label="Önceki hafta"
              className="kindle-btn-secondary w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 disabled:opacity-35 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <select
              aria-label="Hafta seçiniz"
              value={selectedWeek}
              onChange={(e) => persistWeek(Number(e.target.value))}
              className="flex-1 min-w-0 h-9 px-3 rounded-xl border border-slate-300 bg-white text-slate-900 font-serif text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-teal-700 cursor-pointer"
            >
              {visibleLessons.map((l) => (
                <option key={l.id} value={l.week}>
                  {l.week}. Hafta — {l.topic}
                </option>
              ))}
            </select>

            <button
              type="button"
              disabled={selectedWeek >= maxWeek}
              onClick={() => handleStepWeek(1)}
              aria-label="Sonraki hafta"
              className="kindle-btn-secondary w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 disabled:opacity-35 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Row 3: Live Score Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-current/10 text-xs tabular-nums">
          <div className="font-serif font-bold truncate">
            {isSingleWeek
              ? `${activeLesson.kur}. Kur · ${activeLesson.week}. Hafta: ${activeLesson.topic}`
              : tabMode === 'kur-1-mix'
              ? '1. Kur Karma Konu Testi (1–25. Hafta)'
              : '50 Hafta Genel Karma Konu Testi'}
          </div>

          <div className="flex items-center gap-2 shrink-0 font-mono text-[11px] font-bold">
            <span className="text-emerald-700">Doğru: {stats.correct}</span>
            <span className="opacity-30">·</span>
            <span className="text-rose-600">Yanlış: {stats.wrong}</span>
            <span className="opacity-30">·</span>
            <span className="opacity-70">Kalan: {stats.remaining}</span>
            {stats.answered > 0 && (
              <button
                type="button"
                onClick={() => setAnswers({})}
                title="Cevapları temizle"
                className="ml-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-current/20 hover:bg-current/5 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Sıfırla</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Stacked Numbered Question Cards (Matching Reference Exam Style) */}
      <div className="space-y-3.5">
        {questions.map((q, qIdx) => {
          const pickedIdx = answers[q.id];
          const isAnswered = pickedIdx !== undefined;
          const isCorrect = isAnswered && pickedIdx === q.correctIndex;

          const cardStyle = !isAnswered
            ? 'border-slate-300 bg-white text-slate-900'
            : isCorrect
            ? 'border-2 border-emerald-600 bg-white text-slate-900'
            : 'border-2 border-rose-500 bg-rose-50/45 text-slate-900';

          return (
            <article
              key={q.id}
              className={`rounded-xl border px-4 py-3.5 sm:px-5 sm:py-4 transition-colors space-y-2.5 ${cardStyle}`}
            >
              {/* Prompt Header */}
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-sm sm:text-[15px] font-bold leading-snug text-slate-900">
                  {qIdx + 1}. {q.prompt}
                </h3>
                {!isSingleWeek && (
                  <span className="shrink-0 text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 border border-slate-200">
                    {q.week}. Hafta
                  </span>
                )}
              </div>

              {/* Quote line (e.g. "He is a doctor." or "The garden is ___.") */}
              {q.quote && (
                <p className="text-sm sm:text-[15px] font-bold text-slate-900 leading-snug">
                  {q.quote}
                </p>
              )}

              {/* Compare (a) / (b) lines */}
              {q.compareA && q.compareB && (
                <div className="space-y-0.5 text-sm font-bold text-slate-900 leading-snug pt-0.5">
                  <div>{q.compareA}</div>
                  <div>{q.compareB}</div>
                </div>
              )}

              {/* Radio Option Rows */}
              <div className="space-y-1 pt-0.5">
                {q.options.map((opt, optIdx) => {
                  const isPicked = pickedIdx === optIdx;
                  const isRightOpt = optIdx === q.correctIndex;

                  let rowClass =
                    'hover:bg-slate-100/80 text-slate-800 border-transparent';
                  if (isAnswered) {
                    if (isRightOpt) {
                      rowClass =
                        'bg-emerald-100/85 text-emerald-950 font-semibold border-emerald-200/80';
                    } else if (isPicked && !isRightOpt) {
                      rowClass =
                        'bg-rose-100/70 text-rose-900 border-rose-200/80';
                    } else {
                      rowClass = 'text-slate-500 border-transparent';
                    }
                  }

                  return (
                    <button
                      key={`${q.id}-opt-${optIdx}`}
                      type="button"
                      disabled={isAnswered}
                      onClick={() => handleSelectOption(q.id, optIdx)}
                      className={`w-full text-left px-2.5 py-2 rounded-lg border transition-colors flex items-center gap-2.5 text-xs sm:text-sm leading-snug ${
                        isAnswered ? 'cursor-default' : 'cursor-pointer'
                      } ${rowClass}`}
                    >
                      <span
                        className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                          isPicked
                            ? isRightOpt
                              ? 'border-sky-600 bg-sky-600'
                              : 'border-sky-500 bg-sky-500'
                            : isAnswered && isRightOpt
                            ? 'border-emerald-600 bg-white'
                            : 'border-slate-300 bg-white'
                        }`}
                      >
                        {isPicked && (
                          <span className="w-1.5 h-1.5 rounded-full bg-white" />
                        )}
                      </span>
                      <span className="flex-1 min-w-0">{opt}</span>
                    </button>
                  );
                })}
              </div>

              {/* Grammar Explanation Revealed After Answering */}
              {isAnswered && (
                <div
                  className={`pt-2 border-t text-xs leading-relaxed ${
                    isCorrect
                      ? 'border-emerald-200/70 text-emerald-900'
                      : 'border-rose-200/80 text-slate-800'
                  }`}
                >
                  <span className="font-bold">Açıklama: </span>
                  {q.explanation}
                </div>
              )}
            </article>
          );
        })}
      </div>

      {/* Completion Summary Card */}
      {stats.total > 0 && stats.answered === stats.total && (
        <section className="rounded-2xl border-2 border-emerald-600 bg-white p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <CheckCircle2 className="w-7 h-7 text-emerald-600 shrink-0" />
            <div>
              <div className="font-serif text-base sm:text-lg font-bold text-slate-900">
                Test Tamamlandı: {stats.correct} / {stats.total} Doğru (%{stats.pct})
              </div>
              <p className="text-xs sm:text-sm text-slate-600">
                Aynı konudan farklı sorular türetebilir veya sonraki haftaya geçebilirsiniz.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleGenerateNew}
              className="kindle-btn-primary min-h-[40px] px-4 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Shuffle className="w-4 h-4 shrink-0" />
              <span>Yeni Sorular Türet</span>
            </button>

            {isSingleWeek && selectedWeek < maxWeek && (
              <button
                type="button"
                onClick={() => handleStepWeek(1)}
                className="kindle-btn-secondary min-h-[40px] px-4 rounded-xl border text-xs sm:text-sm font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <span>{selectedWeek + 1}. Haftaya Geç</span>
                <ChevronRight className="w-4 h-4 shrink-0" />
              </button>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
