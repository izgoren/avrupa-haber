import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  CheckCircle2,
  ChevronRight,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  ListChecks,
  MessageCircle,
  Music,
  RotateCcw,
  Sparkles,
  Tv,
  Volume2,
  XCircle,
} from './Icons';
import {
  DR_MAC_KONU_GUIDES,
  type DrMacWeekKonuGuide,
  type KonuDrillItem,
} from '../data/drMacKonuGuides';
import { DR_MAC_50_WEEK_LESSONS } from '../data/drMac50WeekLessons';
import { DR_MAC_50_WEEK_NOTES } from '../data/drMac50WeekNotes';
import { DR_MAC_ARABIC_1KUR_LESSONS } from '../data/drMacArabic1KurLessons';
import { DR_MAC_ARABIC_1KUR_NOTES } from '../data/drMacArabic1KurNotes';
import type { DrMacDeckVariant } from '../utils/drMacVectorStore';

type KonuSubSection = 'anlatim' | 'alistirma' | 'kontrol';

interface DrMacKonuTabProps {
  variant?: DrMacDeckVariant;
  onJumpToMode?: (target: 'diyalog' | 'sarkilar' | 'haftalar' | 'test' | 'kart') => void;
}

const STORAGE_MASTERED_RULES_KEY = 'pusula_drmac1_konu_mastered_v1';
const STORAGE_LAST_WEEK_KEY = 'pusula_drmac1_konu_week_v1';

function loadMasteredRules(): Record<string, boolean> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(STORAGE_MASTERED_RULES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, boolean>) : {};
  } catch {
    return {};
  }
}

function saveMasteredRules(map: Record<string, boolean>) {
  try {
    localStorage.setItem(STORAGE_MASTERED_RULES_KEY, JSON.stringify(map));
  } catch {
    // ignore storage errors
  }
}

function loadLastWeek(): number {
  if (typeof window === 'undefined') return 1;
  try {
    const raw = Number(localStorage.getItem(STORAGE_LAST_WEEK_KEY));
    if (raw >= 1 && raw <= 50) return raw;
    return 1;
  } catch {
    return 1;
  }
}

function normalizeAnswerForCheck(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/[.!?,;:]+$/g, '')
    .replace(/\s+/g, ' ')
    .replace(/\bi'm\b/g, 'i am')
    .replace(/\byou're\b/g, 'you are')
    .replace(/\bhe's\b/g, 'he is')
    .replace(/\bshe's\b/g, 'she is')
    .replace(/\bit's\b/g, 'it is')
    .replace(/\bwe're\b/g, 'we are')
    .replace(/\bthey're\b/g, 'they are')
    .replace(/\bisn't\b/g, 'is not')
    .replace(/\baren't\b/g, 'are not')
    .replace(/\bdon't\b/g, 'do not')
    .replace(/\bdoesn't\b/g, 'does not')
    .trim();
}

function pickEnglishVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  return (
    voices.find((v) => /google us english|samantha|ava|aria|jenny/i.test(v.name)) ||
    voices.find((v) => /^en[-_]US/i.test(v.lang)) ||
    voices.find((v) => /^en([-_]|$)/i.test(v.lang)) ||
    null
  );
}

export function DrMacKonuTab({ variant = 'dr-mac', onJumpToMode }: DrMacKonuTabProps) {
  const isArabic = variant === 'dr-mac-2';

  const [selectedWeek, setSelectedWeek] = useState<number>(() => (isArabic ? 1 : loadLastWeek()));
  const [subSection, setSubSection] = useState<KonuSubSection>('anlatim');
  const [speechRate, setSpeechRate] = useState<0.8 | 1>(0.8);
  const [speakingText, setSpeakingText] = useState<string | null>(null);
  const [mastered, setMastered] = useState<Record<string, boolean>>(() => loadMasteredRules());

  // Drill interactive state (per drill id)
  const [drillInputs, setDrillInputs] = useState<Record<string, string>>({});
  const [drillStatuses, setDrillStatuses] = useState<Record<string, 'correct' | 'wrong'>>({});
  const [drillRevealed, setDrillRevealed] = useState<Record<string, boolean>>({});
  const [showAllDrillAnswers, setShowAllDrillAnswers] = useState<boolean>(false);

  // Quick check interactive state (per question id)
  const [pickedOptions, setPickedOptions] = useState<Record<string, number>>({});
  const [showSourcePdf, setShowSourcePdf] = useState<boolean>(false);

  // Cancel TTS cleanly on unmount or tab background (PWA battery conservation)
  useEffect(() => {
    const cancelSpeech = () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      setSpeakingText(null);
    };
    const onVisibility = () => {
      if (document.visibilityState !== 'visible') cancelSpeech();
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      cancelSpeech();
    };
  }, []);

  useEffect(() => {
    setShowSourcePdf(false);
    if (!isArabic) {
      try {
        localStorage.setItem(STORAGE_LAST_WEEK_KEY, String(selectedWeek));
      } catch {
        // ignore
      }
    }
  }, [selectedWeek, isArabic]);

  const speakEnglish = useCallback(
    (text: string) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      const clean = text.replace(/\s*\/\s*/g, '. ').trim();
      if (!clean) return;
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(clean);
      utter.lang = 'en-US';
      utter.rate = speechRate;
      const voice = pickEnglishVoice();
      if (voice) utter.voice = voice;
      utter.onstart = () => setSpeakingText(text);
      utter.onend = () => setSpeakingText(null);
      utter.onerror = () => setSpeakingText(null);
      window.speechSynthesis.speak(utter);
    },
    [speechRate]
  );

  const toggleMastered = useCallback((ruleId: string) => {
    setMastered((prev) => {
      const next = { ...prev };
      if (next[ruleId]) delete next[ruleId];
      else next[ruleId] = true;
      saveMasteredRules(next);
      return next;
    });
  }, []);

  // Arabic fallback view (Dr.Mac2) — crisp reference reader of 43 weeks
  if (isArabic) {
    const activeLesson =
      DR_MAC_ARABIC_1KUR_LESSONS.find((l) => l.week === selectedWeek) ||
      DR_MAC_ARABIC_1KUR_LESSONS[0];
    const activeNote = DR_MAC_ARABIC_1KUR_NOTES[activeLesson.id];

    return (
      <div className="w-full max-w-4xl mx-auto px-3.5 sm:px-6 py-4 sm:py-6 space-y-4 pb-safe">
        <section className="kindle-page rounded-2xl border p-4 sm:p-5 space-y-3">
          <div className="text-[11px] font-mono font-bold uppercase tracking-wider opacity-65">
            Dr.Mac2 · Arapça Konu Anlatımı
          </div>
          <h1 className="font-serif text-xl sm:text-2xl font-bold tracking-tight">
            {activeLesson.week}. Hafta: {activeLesson.topic}
          </h1>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {DR_MAC_ARABIC_1KUR_LESSONS.slice(0, 12).map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => setSelectedWeek(l.week)}
                className={`min-h-[36px] px-2.5 rounded-lg border text-xs font-bold cursor-pointer ${
                  selectedWeek === l.week ? 'kindle-btn-active' : 'kindle-btn-secondary'
                }`}
              >
                {l.week}. Hafta
              </button>
            ))}
          </div>
        </section>

        {activeNote && (
          <section className="kindle-page rounded-2xl border p-4 sm:p-5 space-y-3.5">
            <p className="text-sm sm:text-[15px] leading-relaxed opacity-90">{activeNote.summary}</p>
            <div className="rounded-xl border border-current/15 bg-current/[0.04] px-3.5 py-2.5">
              <div className="text-[10px] font-mono font-bold uppercase tracking-wider opacity-60">
                Temel Kural
              </div>
              <div className="font-mono text-xs sm:text-sm font-bold mt-0.5">{activeNote.rule}</div>
            </div>
            <div className="space-y-2">
              {activeNote.examples.map((ex, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-current/10 bg-current/[0.02] px-3.5 py-2.5 space-y-0.5"
                >
                  <div className="font-serif text-base font-bold">{ex.en}</div>
                  <div className="text-xs sm:text-sm opacity-75">{ex.tr}</div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    );
  }

  // Dr.Mac1 — Interactive Personal Teacher (Weeks 1–5 Deep Guides + Weeks 6–50 Reference)
  const activeGuide: DrMacWeekKonuGuide | null = useMemo(
    () => DR_MAC_KONU_GUIDES.find((g) => g.week === selectedWeek) || null,
    [selectedWeek]
  );

  const fallbackLesson = useMemo(
    () => DR_MAC_50_WEEK_LESSONS.find((l) => l.week === selectedWeek) || DR_MAC_50_WEEK_LESSONS[0],
    [selectedWeek]
  );
  const fallbackNote = DR_MAC_50_WEEK_NOTES[fallbackLesson.id];

  const totalCoreRules = useMemo(
    () => DR_MAC_KONU_GUIDES.reduce((acc, g) => acc + g.rules.length, 0),
    []
  );
  const masteredCoreRules = useMemo(
    () =>
      DR_MAC_KONU_GUIDES.reduce(
        (acc, g) => acc + g.rules.filter((r) => Boolean(mastered[r.id])).length,
        0
      ),
    [mastered]
  );
  const overallPct =
    totalCoreRules > 0 ? Math.round((masteredCoreRules / totalCoreRules) * 100) : 0;

  const checkDrill = (item: KonuDrillItem) => {
    const userRaw = drillInputs[item.id] || '';
    if (!userRaw.trim()) return;
    const normUser = normalizeAnswerForCheck(userRaw);
    const isOk = item.acceptedAnswers.some((ans) => normalizeAnswerForCheck(ans) === normUser);
    setDrillStatuses((prev) => ({ ...prev, [item.id]: isOk ? 'correct' : 'wrong' }));
    if (isOk) {
      setDrillRevealed((prev) => ({ ...prev, [item.id]: true }));
    }
  };

  const resetWeekPractice = () => {
    if (!activeGuide) return;
    setDrillInputs((prev) => {
      const next = { ...prev };
      for (const d of activeGuide.drills) delete next[d.id];
      return next;
    });
    setDrillStatuses((prev) => {
      const next = { ...prev };
      for (const d of activeGuide.drills) delete next[d.id];
      return next;
    });
    setDrillRevealed((prev) => {
      const next = { ...prev };
      for (const d of activeGuide.drills) delete next[d.id];
      return next;
    });
    setPickedOptions((prev) => {
      const next = { ...prev };
      for (const q of activeGuide.quickChecks) delete next[q.id];
      return next;
    });
    setShowAllDrillAnswers(false);
  };

  const weekQuickScore = useMemo(() => {
    if (!activeGuide) return { answered: 0, correct: 0 };
    let answered = 0;
    let correct = 0;
    for (const q of activeGuide.quickChecks) {
      if (pickedOptions[q.id] !== undefined) {
        answered++;
        if (pickedOptions[q.id] === q.correctIndex) correct++;
      }
    }
    return { answered, correct };
  }, [activeGuide, pickedOptions]);

  return (
    <div className="w-full max-w-5xl mx-auto px-3.5 sm:px-6 py-4 sm:py-6 space-y-4 pb-safe">
      {/* Top Mastery Header + Week Ribbon */}
      <section className="kindle-page rounded-2xl border p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider opacity-65">
              <BookOpen className="w-3.5 h-3.5 shrink-0" />
              <span>WhatsEnglish · Adım Adım Konu Öğretimi</span>
            </div>
            <h1 className="font-serif text-xl sm:text-2xl font-bold tracking-tight">
              {activeGuide
                ? `${activeGuide.week}. Hafta: ${activeGuide.title}`
                : `${fallbackLesson.week}. Hafta: ${fallbackLesson.topic}`}
            </h1>
            <p className="text-xs sm:text-sm opacity-75">
              {activeGuide
                ? activeGuide.subtitle
                : 'Haftalık gramer özeti, temel kalıp ve örnek cümleler.'}
            </p>
          </div>

          {/* Audio Speed Toggle + Progress Pill */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSpeechRate((prev) => (prev === 0.8 ? 1 : 0.8))}
              title="İngilizce telaffuz hızı"
              className="min-h-[38px] px-3 rounded-xl border kindle-btn-secondary text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Volume2 className="w-3.5 h-3.5 shrink-0" />
              <span>{speechRate === 0.8 ? 'Yavaş (0.8x)' : 'Normal (1x)'}</span>
            </button>
            <div className="min-h-[38px] px-3 rounded-xl border border-current/15 bg-current/[0.03] inline-flex items-center gap-1.5 text-xs font-mono font-bold tabular-nums">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
              <span>
                {masteredCoreRules}/{totalCoreRules} (%{overallPct})
              </span>
            </div>
          </div>
        </div>

        {/* Core Interactive Weeks (1–5) + Quick Selector for 6–50 */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          {DR_MAC_KONU_GUIDES.map((g) => {
            const isSel = selectedWeek === g.week;
            const weekDoneCount = g.rules.filter((r) => Boolean(mastered[r.id])).length;
            const weekAllDone = weekDoneCount === g.rules.length;
            return (
              <button
                key={g.week}
                type="button"
                onClick={() => {
                  setSelectedWeek(g.week);
                  setSubSection('anlatim');
                }}
                className={`min-h-[40px] px-3 rounded-xl border text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                  isSel ? 'kindle-btn-active' : 'kindle-btn-secondary'
                }`}
              >
                <span>{g.week}. Hafta</span>
                {weekAllDone ? (
                  <Check className="w-3.5 h-3.5 shrink-0" />
                ) : (
                  <span className="font-mono text-[10px] opacity-70 tabular-nums">
                    {weekDoneCount}/{g.rules.length}
                  </span>
                )}
              </button>
            );
          })}

          <label className="inline-flex items-center gap-1.5 ml-auto">
            <span className="text-[11px] font-semibold opacity-65 whitespace-nowrap">
              Diğer Haftalar:
            </span>
            <select
              aria-label="6 ile 50 arası hafta seç"
              value={selectedWeek > 5 ? selectedWeek : ''}
              onChange={(e) => {
                const v = Number(e.target.value);
                if (v >= 1 && v <= 50) setSelectedWeek(v);
              }}
              className="min-h-[40px] px-2.5 rounded-xl border border-current/20 bg-transparent text-xs font-semibold cursor-pointer focus:outline-none focus:ring-2 focus:ring-teal-700"
            >
              <option value="">6–50. Hafta...</option>
              {DR_MAC_50_WEEK_LESSONS.filter((l) => l.week > 5).map((l) => (
                <option key={l.id} value={l.week} className="text-slate-900 bg-white">
                  {l.week}. Hafta — {l.topic}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* 3-Step Sub-navigation for Core Weeks 1–5 */}
        {activeGuide && (
          <div className="grid grid-cols-3 gap-1.5 pt-2 border-t border-current/10">
            {(
              [
                {
                  id: 'anlatim' as const,
                  label: '1. Konu Anlatımı',
                  meta: `${activeGuide.rules.length} kural`,
                  icon: BookOpen,
                },
                {
                  id: 'alistirma' as const,
                  label: '2. Alıştırmalar',
                  meta: `${activeGuide.drills.length} cümle`,
                  icon: Sparkles,
                },
                {
                  id: 'kontrol' as const,
                  label: '3. Tuzak Testi',
                  meta: `${weekQuickScore.correct}/${activeGuide.quickChecks.length}`,
                  icon: ListChecks,
                },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const isSel = subSection === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSubSection(tab.id)}
                  className={`min-h-[46px] px-2.5 py-2 rounded-xl border text-left transition-colors flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 sm:gap-2 cursor-pointer ${
                    isSel ? 'kindle-btn-active' : 'kindle-btn-secondary'
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold leading-tight">
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{tab.label}</span>
                  </span>
                  <span className="font-mono text-[10px] opacity-75 tabular-nums shrink-0">
                    {tab.meta}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* CORE INTERACTIVE WEEKS 1–5 */}
      {activeGuide ? (
        <>
          {/* SECTION 1: KONU ANLATIMI */}
          {subSection === 'anlatim' && (
            <div className="space-y-4">
              {/* Big Picture + Visual Blueprint */}
              <section className="kindle-page rounded-2xl border p-4 sm:p-5 space-y-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono font-bold uppercase tracking-wider opacity-65">
                    {activeGuide.badge} · Mantığı Kavra
                  </span>
                  <button
                    type="button"
                    onClick={() => speakEnglish(activeGuide.keyPhrase.en)}
                    className="min-h-[34px] px-2.5 rounded-lg border kindle-btn-secondary text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5 shrink-0" />
                    <span>{activeGuide.keyPhrase.en}</span>
                  </button>
                </div>

                <p className="text-sm sm:text-[15px] leading-relaxed opacity-90">
                  {activeGuide.bigPicture}
                </p>

                {/* Visual Formula Blueprint */}
                <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-2 pt-1">
                  {activeGuide.blueprint.map((slot, idx) => (
                    <div
                      key={idx}
                      className={`rounded-xl border px-3 py-2.5 space-y-0.5 ${
                        slot.accent === 'highlight'
                          ? 'border-teal-700/50 bg-teal-700/10'
                          : slot.accent === 'primary'
                          ? 'border-current/25 bg-current/[0.05]'
                          : 'border-current/12 bg-current/[0.02]'
                      }`}
                    >
                      <div className="text-[10px] font-mono font-bold uppercase tracking-wider opacity-65">
                        {slot.label}
                      </div>
                      <div className="font-serif text-sm font-bold leading-snug">{slot.value}</div>
                    </div>
                  ))}
                </div>

                {activeGuide.sourcePdfUrl && (() => {
                  const base = import.meta.env.BASE_URL || '/';
                  const normalizedBase = base.endsWith('/') ? base.slice(0, -1) : base;
                  const resolvedPdfUrl = activeGuide.sourcePdfUrl.startsWith('/')
                    ? `${normalizedBase}${activeGuide.sourcePdfUrl}`
                    : activeGuide.sourcePdfUrl;
                  return (
                    <div className="pt-2 border-t border-current/10 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => setShowSourcePdf((prev) => !prev)}
                          className={`min-h-[38px] px-3 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                            showSourcePdf ? 'kindle-btn-active' : 'kindle-btn-secondary'
                          }`}
                        >
                          <FileText className="w-3.5 h-3.5 shrink-0" />
                          <span>
                            {showSourcePdf
                              ? 'Ders PDF’ini Gizle'
                              : activeGuide.sourcePdfLabel || 'Orijinal Konu PDF’ini Görüntüle'}
                          </span>
                        </button>
                        <a
                          href={resolvedPdfUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="min-h-[38px] px-3 rounded-xl border kindle-btn-secondary text-xs font-bold inline-flex items-center gap-1.5"
                        >
                          <span>PDF Yeni Sekmede Aç</span>
                          <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                        </a>
                      </div>
                      {showSourcePdf && (
                        <div className="rounded-xl border border-current/20 overflow-hidden bg-white">
                          <iframe
                            src={resolvedPdfUrl}
                            title={activeGuide.sourcePdfLabel || `${activeGuide.week}. Hafta Konu PDF`}
                            className="w-full h-[540px] sm:h-[680px] border-0"
                          />
                        </div>
                      )}
                    </div>
                  );
                })()}
              </section>

              {/* Step-by-Step Numbered Rule Cards */}
              {activeGuide.rules.map((rule) => {
                const isDone = Boolean(mastered[rule.id]);
                return (
                  <article
                    key={rule.id}
                    className="kindle-page rounded-2xl border p-4 sm:p-5 space-y-3.5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2.5">
                      <div className="space-y-1 min-w-0 flex-1">
                        <div className="inline-flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded-md border border-current/25 bg-current/[0.06] font-mono text-[11px] font-bold">
                            Kural {rule.code}
                          </span>
                        </div>
                        <h2 className="font-serif text-base sm:text-lg font-bold leading-snug">
                          {rule.title}
                        </h2>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleMastered(rule.id)}
                        className={`min-h-[38px] px-3 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors ${
                          isDone
                            ? 'border-emerald-700 bg-emerald-700 text-white'
                            : 'kindle-btn-secondary'
                        }`}
                      >
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>{isDone ? 'Anladım' : 'Anladım İşaretle'}</span>
                      </button>
                    </div>

                    <p className="text-sm sm:text-[15px] leading-relaxed opacity-90">
                      {rule.mantik}
                    </p>

                    {rule.formula && (
                      <div className="rounded-xl border border-current/15 bg-current/[0.04] px-3.5 py-2.5">
                        <div className="text-[10px] font-mono font-bold uppercase tracking-wider opacity-60">
                          Altın Formül
                        </div>
                        <div className="font-mono text-xs sm:text-sm font-bold mt-0.5">
                          {rule.formula}
                        </div>
                      </div>
                    )}

                    {/* Structured Reference Table */}
                    {rule.table && (
                      <div className="space-y-1.5">
                        {rule.table.caption && (
                          <div className="text-[11px] font-mono font-bold uppercase tracking-wider opacity-65">
                            {rule.table.caption}
                          </div>
                        )}
                        <div className="overflow-x-auto rounded-xl border border-current/15">
                          <table className="w-full text-left border-collapse text-xs sm:text-sm">
                            <thead>
                              <tr className="border-b border-current/15 bg-current/[0.04]">
                                {rule.table.headers.map((h, i) => (
                                  <th key={i} className="px-3 py-2 font-bold whitespace-nowrap">
                                    {h}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {rule.table.rows.map((row, rIdx) => (
                                <tr
                                  key={rIdx}
                                  className="border-b last:border-b-0 border-current/10"
                                >
                                  {row.map((cell, cIdx) => (
                                    <td
                                      key={cIdx}
                                      className={`px-3 py-2 align-top leading-snug ${
                                        cIdx === 0 ? 'font-semibold' : 'opacity-85'
                                      }`}
                                    >
                                      {cell}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}

                    {/* Spoken Examples */}
                    <div className="space-y-1.5">
                      <div className="text-[11px] font-mono font-bold uppercase tracking-wider opacity-65">
                        Sesli Örnekler (Dinlemek için dokun)
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {rule.examples.map((ex, eIdx) => {
                          const isSpeaking = speakingText === ex.en;
                          return (
                            <button
                              key={eIdx}
                              type="button"
                              onClick={() => speakEnglish(ex.en)}
                              className={`text-left rounded-xl border px-3 py-2.5 flex items-start gap-2.5 transition-colors cursor-pointer ${
                                isSpeaking
                                  ? 'border-teal-700 bg-teal-700/10'
                                  : 'border-current/12 bg-current/[0.02] hover:bg-current/[0.05]'
                              }`}
                            >
                              <Volume2 className="w-4 h-4 mt-0.5 shrink-0 opacity-75" />
                              <div className="min-w-0 flex-1 space-y-0.5">
                                <div className="font-serif text-sm font-bold leading-snug">
                                  {ex.en}
                                </div>
                                <div className="text-xs opacity-75 leading-snug">{ex.tr}</div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Pitfall / Warning Callout */}
                    {rule.pitfall && (
                      <div className="rounded-xl border border-amber-600/35 bg-amber-500/10 px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed">
                        <span className="font-bold uppercase tracking-wider text-[11px] mr-1.5">
                          Dikkat:
                        </span>
                        <span>{rule.pitfall}</span>
                      </div>
                    )}
                  </article>
                );
              })}

              {/* Next Step CTA */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="text-xs opacity-75">
                  Kuralları okudun mu? Şimdi kitapçık cümlelerini kendin kurarak pekiştir.
                </div>
                <button
                  type="button"
                  onClick={() => setSubSection('alistirma')}
                  className="min-h-[44px] px-4 rounded-xl border kindle-btn-primary text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <span>2. Adıma Geç: Alıştırmalar</span>
                  <ChevronRight className="w-4 h-4 shrink-0" />
                </button>
              </div>
            </div>
          )}

          {/* SECTION 2: INTERACTIVE DRILLS */}
          {subSection === 'alistirma' && (
            <section className="kindle-page rounded-2xl border p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="space-y-0.5">
                  <div className="text-[11px] font-mono font-bold uppercase tracking-wider opacity-65">
                    {activeGuide.week}. Hafta Kitapçık Alıştırmaları
                  </div>
                  <h2 className="font-serif text-lg font-bold">
                    Aşağıdaki Cümleleri Kurunuz / Tercüme Ediniz
                  </h2>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setShowAllDrillAnswers((prev) => !prev)}
                    className="min-h-[38px] px-3 rounded-xl border kindle-btn-secondary text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    {showAllDrillAnswers ? (
                      <EyeOff className="w-3.5 h-3.5" />
                    ) : (
                      <Eye className="w-3.5 h-3.5" />
                    )}
                    <span>{showAllDrillAnswers ? 'Cevapları Gizle' : 'Tüm Cevapları Göster'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={resetWeekPractice}
                    className="min-h-[38px] px-3 rounded-xl border kindle-btn-secondary text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Sıfırla</span>
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                {activeGuide.drills.map((item, idx) => {
                  const val = drillInputs[item.id] || '';
                  const status = drillStatuses[item.id];
                  const revealed = showAllDrillAnswers || Boolean(drillRevealed[item.id]);
                  const canonical = item.acceptedAnswers[0];

                  return (
                    <div
                      key={item.id}
                      className="rounded-xl border border-current/15 bg-current/[0.02] p-3.5 space-y-2.5"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <div className="flex items-baseline gap-2 min-w-0">
                          <span className="font-mono text-xs font-bold opacity-60 tabular-nums">
                            {idx + 1}.
                          </span>
                          <span className="font-serif text-sm sm:text-base font-bold">
                            {item.tr}
                          </span>
                        </div>
                        <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-md border border-current/15 opacity-75">
                          Kural {item.ruleRef}
                        </span>
                      </div>

                      {item.hint && (
                        <div className="text-xs opacity-70">İpucu: {item.hint}</div>
                      )}

                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          type="text"
                          value={val}
                          onChange={(e) => {
                            setDrillInputs((prev) => ({ ...prev, [item.id]: e.target.value }));
                            if (status) {
                              setDrillStatuses((prev) => {
                                const next = { ...prev };
                                delete next[item.id];
                                return next;
                              });
                            }
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              checkDrill(item);
                            }
                          }}
                          placeholder="İngilizce cümleyi yazın..."
                          className="flex-1 min-w-[200px] min-h-[42px] px-3 py-2 rounded-xl border border-current/25 bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-teal-700"
                        />
                        <button
                          type="button"
                          onClick={() => checkDrill(item)}
                          className="min-h-[42px] px-3.5 rounded-xl border kindle-btn-primary text-xs font-bold cursor-pointer"
                        >
                          Kontrol Et
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setDrillRevealed((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                          }
                          className="min-h-[42px] px-3 rounded-xl border kindle-btn-secondary text-xs font-bold cursor-pointer"
                        >
                          {revealed ? 'Gizle' : 'Cevap'}
                        </button>
                      </div>

                      {status === 'correct' && (
                        <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                          <CheckCircle2 className="w-4 h-4 shrink-0" />
                          <span>Harika! Doğru kurdun.</span>
                        </div>
                      )}
                      {status === 'wrong' && (
                        <div className="flex items-center gap-1.5 text-xs font-bold text-rose-700">
                          <XCircle className="w-4 h-4 shrink-0" />
                          <span>Küçük bir fark var — tekrar dene veya "Cevap" butonuna bak.</span>
                        </div>
                      )}

                      {revealed && (
                        <div className="rounded-xl border border-teal-700/30 bg-teal-700/10 px-3 py-2.5 flex flex-wrap items-center justify-between gap-2">
                          <div className="space-y-0.5 min-w-0">
                            <div className="font-serif text-sm sm:text-base font-bold">
                              {canonical}
                            </div>
                            <div className="text-xs opacity-80">{item.explanation}</div>
                          </div>
                          <button
                            type="button"
                            onClick={() => speakEnglish(canonical)}
                            className="min-h-[36px] px-2.5 rounded-lg border kindle-btn-secondary text-xs font-bold inline-flex items-center gap-1 shrink-0 cursor-pointer"
                          >
                            <Volume2 className="w-3.5 h-3.5 shrink-0" />
                            <span>Dinle</span>
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={() => setSubSection('kontrol')}
                  className="min-h-[44px] px-4 rounded-xl border kindle-btn-primary text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <span>3. Adıma Geç: Tuzak Testi</span>
                  <ChevronRight className="w-4 h-4 shrink-0" />
                </button>
              </div>
            </section>
          )}

          {/* SECTION 3: QUICK PITFALL CHECK */}
          {subSection === 'kontrol' && (
            <section className="kindle-page rounded-2xl border p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="space-y-0.5">
                  <div className="text-[11px] font-mono font-bold uppercase tracking-wider opacity-65">
                    {activeGuide.week}. Hafta Hızlı Pekiştirme
                  </div>
                  <h2 className="font-serif text-lg font-bold">
                    {activeGuide.quickChecks.length} Kritik Tuzak Kontrolü ({weekQuickScore.correct}/{activeGuide.quickChecks.length}{' '}
                    Doğru)
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={resetWeekPractice}
                  className="min-h-[38px] px-3 rounded-xl border kindle-btn-secondary text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Testi Yenile</span>
                </button>
              </div>

              <div className="space-y-3.5">
                {activeGuide.quickChecks.map((q, qIdx) => {
                  const picked = pickedOptions[q.id];
                  const answered = picked !== undefined;
                  return (
                    <div
                      key={q.id}
                      className="rounded-xl border border-current/15 bg-current/[0.02] p-3.5 space-y-2.5"
                    >
                      <div className="font-serif text-sm sm:text-base font-bold leading-snug">
                        {qIdx + 1}. {q.prompt}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {q.options.map((opt, optIdx) => {
                          const isThisPicked = picked === optIdx;
                          const isRight = optIdx === q.correctIndex;
                          let cls = 'kindle-btn-secondary';
                          if (answered && isRight) {
                            cls = 'border-emerald-700 bg-emerald-700/15 text-emerald-900 dark:text-emerald-200 font-bold';
                          } else if (answered && isThisPicked && !isRight) {
                            cls = 'border-rose-700 bg-rose-700/15 text-rose-900 dark:text-rose-200';
                          }
                          return (
                            <button
                              key={optIdx}
                              type="button"
                              disabled={answered}
                              onClick={() =>
                                setPickedOptions((prev) => ({ ...prev, [q.id]: optIdx }))
                              }
                              className={`min-h-[42px] px-3 py-2 rounded-xl border text-left text-xs sm:text-sm transition-colors cursor-pointer disabled:cursor-default ${cls}`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                      {answered && (
                        <div className="text-xs sm:text-sm leading-relaxed pt-1 border-t border-current/10 opacity-90">
                          <strong className="mr-1">
                            {picked === q.correctIndex ? 'Doğru!' : 'Açıklama:'}
                          </strong>
                          {q.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Cross-Links to Dialogue, Song & Video for this Week */}
          <section className="kindle-page rounded-2xl border p-4 space-y-3">
            <div className="text-[11px] font-mono font-bold uppercase tracking-wider opacity-65">
              {activeGuide.week}. Hafta Tamamlayıcı Pratikler
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs sm:text-sm">
              <div className="rounded-xl border border-current/12 bg-current/[0.02] p-3 space-y-1">
                <div className="font-bold flex items-center gap-1.5">
                  <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>Telefon Diyalogu</span>
                </div>
                <p className="opacity-80 leading-snug">{activeGuide.dialogueHint}</p>
              </div>
              <div className="rounded-xl border border-current/12 bg-current/[0.02] p-3 space-y-1">
                <div className="font-bold flex items-center gap-1.5">
                  <Music className="w-3.5 h-3.5 shrink-0" />
                  <span>Şarkı ile Ezber</span>
                </div>
                <p className="opacity-80 leading-snug">{activeGuide.songHint}</p>
              </div>
            </div>
            {onJumpToMode && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => onJumpToMode('kart')}
                  className="min-h-[38px] px-3 rounded-xl border kindle-btn-secondary text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Kelime Kartları</span>
                </button>
                <button
                  type="button"
                  onClick={() => onJumpToMode('diyalog')}
                  className="min-h-[38px] px-3 rounded-xl border kindle-btn-secondary text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Diyalog Sekmesi</span>
                </button>
                <button
                  type="button"
                  onClick={() => onJumpToMode('sarkilar')}
                  className="min-h-[38px] px-3 rounded-xl border kindle-btn-secondary text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Music className="w-3.5 h-3.5" />
                  <span>Şarkılar Sekmesi</span>
                </button>
                <button
                  type="button"
                  onClick={() => onJumpToMode('haftalar')}
                  className="min-h-[38px] px-3 rounded-xl border kindle-btn-secondary text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Tv className="w-3.5 h-3.5" />
                  <span>Video Dersi İzle</span>
                </button>
                <button
                  type="button"
                  onClick={() => onJumpToMode('test')}
                  className="min-h-[38px] px-3 rounded-xl border kindle-btn-secondary text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ListChecks className="w-3.5 h-3.5" />
                  <span>Haftalık Test</span>
                </button>
              </div>
            )}
          </section>
        </>
      ) : (
        /* WEEKS 6–50 REFERENCE VIEW */
        fallbackNote && (
          <section className="kindle-page rounded-2xl border p-4 sm:p-5 space-y-4">
            <p className="text-sm sm:text-[15px] leading-relaxed opacity-90">
              {fallbackNote.summary}
            </p>
            <div className="rounded-xl border border-current/15 bg-current/[0.04] px-3.5 py-2.5">
              <div className="text-[10px] font-mono font-bold uppercase tracking-wider opacity-60">
                Temel Kalıp
              </div>
              <div className="font-mono text-xs sm:text-sm font-bold mt-0.5">
                {fallbackNote.rule}
              </div>
            </div>
            <div className="space-y-2">
              <div className="text-[11px] font-mono font-bold uppercase tracking-wider opacity-65">
                Örnek Cümleler (Dinlemek için dokun)
              </div>
              {fallbackNote.examples.map((ex, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => speakEnglish(ex.en)}
                  className="w-full text-left rounded-xl border border-current/12 bg-current/[0.02] hover:bg-current/[0.05] px-3.5 py-2.5 flex items-start gap-2.5 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4 mt-0.5 shrink-0 opacity-75" />
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="font-serif text-sm font-bold">{ex.en}</div>
                    <div className="text-xs sm:text-sm opacity-75">{ex.tr}</div>
                  </div>
                </button>
              ))}
            </div>
            {onJumpToMode && (
              <div className="pt-2 border-t border-current/10 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onJumpToMode('haftalar')}
                  className="min-h-[40px] px-3.5 rounded-xl border kindle-btn-primary text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Tv className="w-3.5 h-3.5" />
                  <span>{fallbackLesson.week}. Hafta Videosunu Aç</span>
                </button>
                <button
                  type="button"
                  onClick={() => onJumpToMode('test')}
                  className="min-h-[40px] px-3.5 rounded-xl border kindle-btn-secondary text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ListChecks className="w-3.5 h-3.5" />
                  <span>Haftalık Teste Git</span>
                </button>
              </div>
            )}
          </section>
        )
      )}
    </div>
  );
}
