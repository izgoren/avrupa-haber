import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronRight,
  Gamepad2,
  Heart,
  Play,
  RotateCcw,
  Shuffle,
  Star,
  Trophy,
  Volume2,
  VolumeX,
  XCircle,
} from './Icons';
import {
  buildKur1GameRound,
  getKur1WeekCatalog,
  type Kur1GameCard,
  type Kur1GameMode,
  type Kur1WeekSelection,
} from '../data/drMacKur1GameEngine';
import type {
  DrMacDeckVariant,
  DrMacVectorStore,
  DrMacWordEntry,
} from '../utils/drMacVectorStore';

interface DrMacKur1GameTabProps {
  variant: DrMacDeckVariant;
  store: DrMacVectorStore;
  onSpeakWord?: (word: DrMacWordEntry) => void;
}

type GameState = 'TITLE_MENU' | 'PLAYING' | 'ROUND_SUMMARY';

interface WeekGameProgress {
  bestStars: number; // 0..3
  bestPct: number; // 0..100
  bestScore: number;
  plays: number;
}

type GameProgressMap = Record<string, WeekGameProgress>;

interface GameMistake {
  card: Kur1GameCard;
  pickedOption: string;
}

const MAX_HEARTS = 3;
const ROUND_SIZE = 10;

function getProgressStorageKey(variant: DrMacDeckVariant): string {
  return variant === 'dr-mac-2'
    ? 'pusula_drmac2_kur1_game_v1'
    : 'pusula_drmac1_kur1_game_v1';
}

function loadGameProgress(variant: DrMacDeckVariant): GameProgressMap {
  try {
    const raw = localStorage.getItem(getProgressStorageKey(variant));
    if (!raw) return {};
    const parsed = JSON.parse(raw) as GameProgressMap;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveGameProgress(variant: DrMacDeckVariant, data: GameProgressMap): void {
  try {
    localStorage.setItem(getProgressStorageKey(variant), JSON.stringify(data));
  } catch {
    // ignore storage errors
  }
}

function calcStars(pct: number): number {
  if (pct >= 90) return 3;
  if (pct >= 70) return 2;
  if (pct >= 50) return 1;
  return 0;
}

function playSynthTone(
  ctxRef: { current: AudioContext | null },
  kind: 'correct' | 'wrong' | 'victory'
) {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    if (!ctxRef.current) {
      ctxRef.current = new AudioCtx();
    }
    const ctx = ctxRef.current;
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime;
    const playNote = (freq: number, start: number, dur: number, gainPeak: number, type: OscillatorType) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(gainPeak, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + dur + 0.02);
    };

    if (kind === 'correct') {
      playNote(587.33, now, 0.11, 0.08, 'sine'); // D5
      playNote(880, now + 0.075, 0.14, 0.08, 'sine'); // A5
    } else if (kind === 'wrong') {
      playNote(246.94, now, 0.16, 0.07, 'triangle'); // B3
      playNote(196, now + 0.1, 0.18, 0.06, 'triangle'); // G3
    } else {
      playNote(523.25, now, 0.12, 0.08, 'sine'); // C5
      playNote(659.25, now + 0.1, 0.12, 0.08, 'sine'); // E5
      playNote(783.99, now + 0.2, 0.14, 0.08, 'sine'); // G5
      playNote(1046.5, now + 0.31, 0.22, 0.09, 'sine'); // C6
    }
  } catch {
    // ignore Web Audio restrictions
  }
}

const MODE_OPTIONS: { id: Kur1GameMode; label: string; hint: string }[] = [
  { id: 'karma', label: 'Konu + Kelime', hint: 'Haftanın kelimeleri ve konu kuralları karışık' },
  { id: 'kelime', label: 'Kelime Avı', hint: 'Sadece seçili haftanın kelimeleriyle hızlı oyun' },
  { id: 'konu', label: 'Konu & Kural', hint: 'Haftanın gramer kuralları ve örnek cümleleri' },
];

export function DrMacKur1GameTab({ variant, store, onSpeakWord }: DrMacKur1GameTabProps) {
  const isArabic = variant === 'dr-mac-2';
  const catalog = useMemo(() => getKur1WeekCatalog(variant, store), [variant, store]);

  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [selectedWeek, setSelectedWeek] = useState<Kur1WeekSelection>(1);
  const [gameMode, setGameMode] = useState<Kur1GameMode>('karma');
  const [sfxEnabled, setSfxEnabled] = useState<boolean>(true);
  const [progress, setProgress] = useState<GameProgressMap>(() => loadGameProgress(variant));

  // Active round state
  const [cards, setCards] = useState<Kur1GameCard[]>([]);
  const [cardIdx, setCardIdx] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [hearts, setHearts] = useState<number>(MAX_HEARTS);
  const [score, setScore] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [bestStreak, setBestStreak] = useState<number>(0);
  const [correctCount, setCorrectCount] = useState<number>(0);
  const [mistakes, setMistakes] = useState<GameMistake[]>([]);
  const [endedByHearts, setEndedByHearts] = useState<boolean>(false);

  const audioCtxRef = useRef<AudioContext | null>(null);

  // Sync progress when switching between Dr.Mac1 and Dr.Mac2
  useEffect(() => {
    setProgress(loadGameProgress(variant));
    setGameState('TITLE_MENU');
    setSelectedWeek(1);
  }, [variant]);

  // Clean up Web Audio context on unmount
  useEffect(() => {
    return () => {
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        void audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const activeWeekMeta = useMemo(() => {
    if (selectedWeek === 'kur-1-mix') return null;
    return catalog.find((w) => w.week === selectedWeek) || catalog[0] || null;
  }, [catalog, selectedWeek]);

  const totalStats = useMemo(() => {
    let completedWeeks = 0;
    let totalStars = 0;
    let topScore = 0;
    for (let w = 1; w <= 25; w++) {
      const rec = progress[`w-${w}`];
      if (!rec) continue;
      if (rec.bestStars > 0) completedWeeks += 1;
      totalStars += rec.bestStars;
      if (rec.bestScore > topScore) topScore = rec.bestScore;
    }
    return { completedWeeks, totalStars, topScore };
  }, [progress]);

  const startRound = useCallback(
    (targetWeek: Kur1WeekSelection = selectedWeek, targetMode: Kur1GameMode = gameMode) => {
      const nextCards = buildKur1GameRound({
        variant,
        weekSelection: targetWeek,
        mode: targetMode,
        store,
        seed: (Date.now() % 1_000_000) + Math.floor(Math.random() * 997),
        count: ROUND_SIZE,
      });

      setSelectedWeek(targetWeek);
      setGameMode(targetMode);
      setCards(nextCards);
      setCardIdx(0);
      setSelectedOption(null);
      setHearts(MAX_HEARTS);
      setScore(0);
      setStreak(0);
      setBestStreak(0);
      setCorrectCount(0);
      setMistakes([]);
      setEndedByHearts(false);
      setGameState('PLAYING');
    },
    [selectedWeek, gameMode, variant, store]
  );

  const finishRound = useCallback(
    (finalCorrect: number, totalCards: number, finalScore: number, outOfHearts: boolean) => {
      const pct = totalCards > 0 ? Math.round((finalCorrect / totalCards) * 100) : 0;
      const earnedStars = outOfHearts && pct < 50 ? 0 : calcStars(pct);

      const storageKey = selectedWeek === 'kur-1-mix' ? 'kur-1-mix' : `w-${selectedWeek}`;
      setProgress((prev) => {
        const existing = prev[storageKey];
        const updated: GameProgressMap = {
          ...prev,
          [storageKey]: {
            bestStars: Math.max(existing?.bestStars || 0, earnedStars),
            bestPct: Math.max(existing?.bestPct || 0, pct),
            bestScore: Math.max(existing?.bestScore || 0, finalScore),
            plays: (existing?.plays || 0) + 1,
          },
        };
        saveGameProgress(variant, updated);
        return updated;
      });

      if (sfxEnabled && earnedStars >= 1) {
        playSynthTone(audioCtxRef, 'victory');
      }
      setEndedByHearts(outOfHearts);
      setGameState('ROUND_SUMMARY');
    },
    [selectedWeek, variant, sfxEnabled]
  );

  const currentCard = cards[cardIdx] || null;
  const isAnswered = selectedOption !== null;

  const handleSelectOption = useCallback(
    (optionIndex: number) => {
      if (gameState !== 'PLAYING' || !currentCard || selectedOption !== null) return;
      setSelectedOption(optionIndex);

      const isCorrect = optionIndex === currentCard.correctIndex;
      if (isCorrect) {
        const nextStreak = streak + 1;
        const pointsEarned = 100 + Math.min(nextStreak - 1, 5) * 20;
        setStreak(nextStreak);
        setBestStreak((prev) => Math.max(prev, nextStreak));
        setCorrectCount((prev) => prev + 1);
        setScore((prev) => prev + pointsEarned);
        if (sfxEnabled) playSynthTone(audioCtxRef, 'correct');
      } else {
        setStreak(0);
        setHearts((prev) => Math.max(0, prev - 1));
        setMistakes((prev) => [
          ...prev,
          {
            card: currentCard,
            pickedOption: currentCard.options[optionIndex] || '',
          },
        ]);
        if (sfxEnabled) playSynthTone(audioCtxRef, 'wrong');
      }
    },
    [gameState, currentCard, selectedOption, streak, sfxEnabled]
  );

  const handleAdvance = useCallback(() => {
    if (gameState !== 'PLAYING' || selectedOption === null) return;

    if (hearts <= 0) {
      finishRound(correctCount, cards.length, score, true);
      return;
    }

    if (cardIdx + 1 >= cards.length) {
      finishRound(correctCount, cards.length, score, false);
      return;
    }

    setCardIdx((prev) => prev + 1);
    setSelectedOption(null);
  }, [gameState, selectedOption, hearts, cardIdx, cards.length, correctCount, score, finishRound]);

  // Keyboard shortcuts: 1-4 to pick option, Enter/Space to advance
  useEffect(() => {
    if (gameState !== 'PLAYING' || !currentCard) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (selectedOption === null) {
        const num = Number(e.key);
        if (num >= 1 && num <= currentCard.options.length) {
          e.preventDefault();
          handleSelectOption(num - 1);
        }
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleAdvance();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [gameState, currentCard, selectedOption, handleSelectOption, handleAdvance]);

  const roundAccuracyPct = cards.length > 0 ? Math.round((correctCount / cards.length) * 100) : 0;
  const roundStars = endedByHearts && roundAccuracyPct < 50 ? 0 : calcStars(roundAccuracyPct);

  // =========================================================================
  // VIEW 1: TITLE MENU & 25-WEEK 1. KUR MAP
  // =========================================================================
  if (gameState === 'TITLE_MENU') {
    const selectedModeMeta = MODE_OPTIONS.find((m) => m.id === gameMode) || MODE_OPTIONS[0];
    const selectedProgress =
      selectedWeek === 'kur-1-mix' ? progress['kur-1-mix'] : progress[`w-${selectedWeek}`];

    return (
      <div className="w-full max-w-4xl mx-auto px-3.5 sm:px-6 py-4 sm:py-6 space-y-5 pb-safe">
        {/* Clean Editorial Header & Unboxed Progress Metadata */}
        <section className="kindle-page rounded-2xl border p-4 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1 min-w-0">
              <div className="text-xs font-mono font-semibold opacity-65 tabular-nums">
                {isArabic ? 'Dr.Mac2 Arapça · 1. Kur' : 'Dr.Mac1 İngilizce · 1. Kur'} · 1–25. Hafta
              </div>
              <h1 className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-balance">
                1. Kur Haftalık Konu ve Kelime Oyunu
              </h1>
              <p className="text-xs sm:text-sm opacity-75">
                Haftanı seç, o haftanın kelimeleri ve gramer kurallarıyla 10 soruluk hızlı tur oyna.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setSfxEnabled((v) => !v)}
              aria-label={sfxEnabled ? 'Oyun seslerini kapat' : 'Oyun seslerini aç'}
              className="kindle-btn-secondary min-h-[40px] px-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {sfxEnabled ? (
                <>
                  <Volume2 className="w-4 h-4 shrink-0" />
                  <span>Ses Açık</span>
                </>
              ) : (
                <>
                  <VolumeX className="w-4 h-4 shrink-0" />
                  <span>Sessiz</span>
                </>
              )}
            </button>
          </div>

          {/* Unboxed Tabular Summary Strip */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-2 border-t border-current/10 text-xs font-mono tabular-nums opacity-80">
            <span>Tamamlanan: {totalStats.completedWeeks}/25 hafta</span>
            <span aria-hidden="true">·</span>
            <span>Yıldız: {totalStats.totalStars}/75</span>
            <span aria-hidden="true">·</span>
            <span>En Yüksek Puan: {totalStats.topScore}</span>
          </div>
        </section>

        {/* Active Week / Mix Control Panel + Mode Selector */}
        <section className="kindle-page rounded-2xl border p-4 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1 min-w-0 flex-1">
              <div className="text-xs font-mono font-semibold opacity-65 tabular-nums">
                {selectedWeek === 'kur-1-mix'
                  ? '1. Kur Karma Mod · 1–25. Hafta'
                  : `${activeWeekMeta?.week}. Hafta · ${activeWeekMeta?.words.length || 0} kelime`}
                {selectedProgress && selectedProgress.plays > 0
                  ? ` · En iyi %${selectedProgress.bestPct}`
                  : ''}
              </div>
              <h2 className="font-serif text-lg sm:text-xl font-bold leading-snug">
                {selectedWeek === 'kur-1-mix'
                  ? 'Tüm 1. Kur Karışık Tur (1–25. Hafta)'
                  : activeWeekMeta?.topic}
              </h2>
              <p className="text-xs sm:text-sm opacity-75 leading-relaxed">
                {selectedWeek === 'kur-1-mix'
                  ? '1. haftadan 25. haftaya kadar rastgele seçilen konu ve kelimelerle 10 kartlık genel tekrar turu.'
                  : activeWeekMeta?.rule}
              </p>
            </div>

            {selectedProgress && selectedProgress.bestStars > 0 && (
              <div
                aria-label={`${selectedProgress.bestStars} yıldız`}
                className="flex items-center gap-0.5 shrink-0 pt-1"
              >
                {[1, 2, 3].map((n) => (
                  <Star
                    key={n}
                    className={`w-4 h-4 ${
                      n <= selectedProgress.bestStars
                        ? 'text-amber-500 fill-amber-500'
                        : 'opacity-25'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>

          {/* 3 Simple Play Modes (Segmented Controls) */}
          <div className="space-y-2">
            <div className="grid grid-cols-3 gap-1.5">
              {MODE_OPTIONS.map((opt) => {
                const active = gameMode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setGameMode(opt.id)}
                    className={`min-h-[44px] px-2.5 py-2 rounded-xl border text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap truncate cursor-pointer ${
                      active ? 'kindle-btn-active' : 'kindle-btn-secondary'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
            <p className="text-xs opacity-65">{selectedModeMeta.hint}</p>
          </div>

          {/* Primary Play Action */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => startRound(selectedWeek, gameMode)}
              className="kindle-btn-primary flex-1 sm:flex-initial min-h-[48px] px-6 rounded-xl text-sm font-bold inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <Play className="w-4 h-4 shrink-0" />
              <span>Oyunu Başlat</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setSelectedWeek('kur-1-mix');
              }}
              className={`min-h-[48px] px-4 rounded-xl border text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
                selectedWeek === 'kur-1-mix' ? 'kindle-btn-active' : 'kindle-btn-secondary'
              }`}
            >
              <Shuffle className="w-4 h-4 shrink-0" />
              <span>1–25 Karışık</span>
            </button>
          </div>
        </section>

        {/* 1–25. Hafta Stage Selection Grid */}
        <section className="space-y-3">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="font-serif text-base sm:text-lg font-bold">
              1. Kur Hafta Haritası (1–25)
            </h2>
            <span className="text-xs opacity-65">Oynamak istediğin haftayı seç</span>
          </div>

          <div className="grid grid-cols-5 sm:grid-cols-5 gap-2">
            {catalog.map((item) => {
              const isSelected = selectedWeek === item.week;
              const rec = progress[`w-${item.week}`];
              const stars = rec?.bestStars || 0;
              return (
                <button
                  key={item.lessonId}
                  type="button"
                  onClick={() => setSelectedWeek(item.week)}
                  title={`${item.week}. Hafta: ${item.topic}`}
                  className={`min-h-[62px] sm:min-h-[68px] p-2 rounded-xl border text-left transition-colors flex flex-col justify-between gap-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 ${
                    isSelected ? 'kindle-btn-active' : 'kindle-page hover:bg-black/[0.03]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 w-full">
                    <span className="font-mono text-xs sm:text-sm font-bold tabular-nums">
                      {item.week}
                    </span>
                    <span
                      aria-label={`${stars} yıldız`}
                      className="inline-flex items-center gap-[1px]"
                    >
                      {[1, 2, 3].map((n) => (
                        <Star
                          key={n}
                          className={`w-2.5 h-2.5 sm:w-3 sm:h-3 ${
                            n <= stars
                              ? 'text-amber-500 fill-amber-500'
                              : 'opacity-20'
                          }`}
                        />
                      ))}
                    </span>
                  </div>
                  <span className="text-[10px] sm:text-[11px] leading-tight line-clamp-2 opacity-80">
                    {item.topic}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    );
  }

  // =========================================================================
  // VIEW 2: ACTIVE PLAY STAGE
  // =========================================================================
  if (gameState === 'PLAYING' && currentCard) {
    const progressPct = cards.length > 0 ? Math.round(((cardIdx + (isAnswered ? 1 : 0)) / cards.length) * 100) : 0;
    const isCorrectSelection = isAnswered && selectedOption === currentCard.correctIndex;

    return (
      <div className="w-full max-w-3xl mx-auto px-3.5 sm:px-6 py-4 sm:py-6 space-y-4 pb-safe">
        {/* Tidy Top Game HUD */}
        <section className="kindle-page rounded-2xl border p-3.5 sm:p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={() => setGameState('TITLE_MENU')}
                aria-label="Hafta haritasına dön"
                className="kindle-btn-secondary min-h-[38px] px-2.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
                <span>Harita</span>
              </button>
              <div className="text-xs sm:text-sm font-semibold truncate">
                {selectedWeek === 'kur-1-mix'
                  ? `1. Kur Karma · ${currentCard.week}. Hafta`
                  : `${currentCard.week}. Hafta · ${currentCard.weekTopic}`}
              </div>
            </div>

            <div className="flex items-center gap-3 text-xs font-mono font-bold tabular-nums shrink-0">
              <span>
                {cardIdx + 1}/{cards.length}
              </span>
              <span aria-hidden="true" className="opacity-35">
                ·
              </span>
              <span className="inline-flex items-center gap-1" aria-label={`Kalan can ${hearts}`}>
                {[1, 2, 3].map((n) => (
                  <Heart
                    key={n}
                    className={`w-3.5 h-3.5 ${
                      n <= hearts
                        ? 'text-rose-600 fill-rose-600 dark:text-rose-400 dark:fill-rose-400'
                        : 'opacity-20'
                    }`}
                  />
                ))}
                <span>{hearts}/{MAX_HEARTS}</span>
              </span>
              <span aria-hidden="true" className="opacity-35">
                ·
              </span>
              <span>Puan {score}</span>
              {streak >= 2 && (
                <>
                  <span aria-hidden="true" className="opacity-35">
                    ·
                  </span>
                  <span className="text-amber-600 dark:text-amber-400">Seri x{streak}</span>
                </>
              )}
            </div>
          </div>

          <div
            className="h-1.5 w-full rounded-full overflow-hidden bg-black/10 dark:bg-white/15"
            role="progressbar"
            aria-valuenow={progressPct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Tur ilerlemesi"
          >
            <div
              className="h-full bg-teal-700 dark:bg-teal-500 transition-[width] duration-200"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </section>

        {/* Active Question Card */}
        <section className="kindle-page rounded-2xl border p-5 sm:p-7 space-y-5">
          <div className="flex items-center justify-between gap-2 text-xs opacity-70">
            <span className="font-mono font-semibold">
              {currentCard.week}. Hafta · {currentCard.badge}
            </span>
            {currentCard.wordEntry && onSpeakWord && (
              <button
                type="button"
                onClick={() => onSpeakWord(currentCard.wordEntry!)}
                aria-label={`${currentCard.wordEntry.en} telaffuzunu dinle`}
                className="kindle-btn-secondary min-h-[36px] px-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5 shrink-0" />
                <span>Dinle</span>
              </button>
            )}
          </div>

          <div className="space-y-2">
            <p className="text-sm sm:text-base font-semibold opacity-85 leading-snug">
              {currentCard.prompt}
            </p>

            {currentCard.headline && (
              <div
                dir={currentCard.headlineLang === 'ar' ? 'rtl' : 'ltr'}
                lang={currentCard.headlineLang}
                className={`font-serif font-bold tracking-tight whitespace-pre-line pt-1 ${
                  currentCard.headlineLang === 'ar'
                    ? 'text-2xl sm:text-3xl leading-relaxed'
                    : currentCard.headline.length > 36
                    ? 'text-lg sm:text-xl leading-snug'
                    : 'text-2xl sm:text-3xl leading-tight'
                }`}
              >
                {currentCard.headline}
              </div>
            )}

            {currentCard.subtext && (
              <p className="text-sm sm:text-base font-medium opacity-75">{currentCard.subtext}</p>
            )}
          </div>

          {/* Tactile Answer Options */}
          <div
            className={`grid gap-2.5 ${
              currentCard.options.length === 2
                ? 'grid-cols-2'
                : 'grid-cols-1 sm:grid-cols-2'
            }`}
          >
            {currentCard.options.map((opt, idx) => {
              const isPicked = selectedOption === idx;
              const isRight = idx === currentCard.correctIndex;

              let stateClass =
                'kindle-btn-secondary hover:bg-black/[0.04] active:scale-[0.99]';
              if (isAnswered) {
                if (isRight) {
                  stateClass =
                    'border-emerald-600 bg-emerald-600/12 text-emerald-900 dark:text-emerald-200 font-bold';
                } else if (isPicked && !isRight) {
                  stateClass =
                    'border-rose-600 bg-rose-600/12 text-rose-900 dark:text-rose-200';
                } else {
                  stateClass = 'kindle-btn-secondary opacity-50';
                }
              }

              return (
                <button
                  key={`${currentCard.id}-opt-${idx}`}
                  type="button"
                  disabled={isAnswered}
                  onClick={() => handleSelectOption(idx)}
                  className={`min-h-[54px] px-4 py-3 rounded-xl border text-left transition-[transform,background-color,border-color] duration-150 flex items-center justify-between gap-2.5 cursor-pointer disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 ${stateClass}`}
                >
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <span className="font-mono text-xs font-bold opacity-55 tabular-nums shrink-0">
                      {idx + 1}
                    </span>
                    <span
                      dir={currentCard.optionsLang === 'ar' ? 'rtl' : 'ltr'}
                      lang={currentCard.optionsLang}
                      className={`leading-snug break-words min-w-0 ${
                        currentCard.optionsLang === 'ar'
                          ? 'font-serif text-lg sm:text-xl text-right flex-1'
                          : 'text-sm sm:text-[15px] font-semibold'
                      }`}
                    >
                      {opt}
                    </span>
                  </div>

                  {isAnswered && isRight && (
                    <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  )}
                  {isAnswered && isPicked && !isRight && (
                    <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Instant Feedback & Next Control */}
          {isAnswered && (
            <div className="pt-4 border-t border-current/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-0.5 min-w-0 flex-1">
                <div
                  className={`text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 ${
                    isCorrectSelection
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-rose-700 dark:text-rose-400'
                  }`}
                >
                  {isCorrectSelection ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>Doğru cevap!</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4 shrink-0" />
                      <span>Doğrusu: {currentCard.options[currentCard.correctIndex]}</span>
                    </>
                  )}
                </div>
                <p className="text-xs opacity-75 leading-relaxed">{currentCard.explanation}</p>
              </div>

              <button
                type="button"
                onClick={handleAdvance}
                className="kindle-btn-primary min-h-[46px] px-5 rounded-xl text-sm font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>
                  {hearts <= 0 || cardIdx + 1 >= cards.length ? 'Sonucu Gör' : 'Sonraki'}
                </span>
                <ChevronRight className="w-4 h-4 shrink-0" />
              </button>
            </div>
          )}
        </section>
      </div>
    );
  }

  // =========================================================================
  // VIEW 3: ROUND SUMMARY & MISTAKE REVIEW
  // =========================================================================
  const hasNextWeek = typeof selectedWeek === 'number' && selectedWeek < 25;

  return (
    <div className="w-full max-w-3xl mx-auto px-3.5 sm:px-6 py-4 sm:py-6 space-y-5 pb-safe">
      <section className="kindle-page rounded-2xl border p-6 sm:p-8 text-center space-y-4">
        <div className="flex items-center justify-center gap-1.5">
          {roundStars > 0 ? (
            [1, 2, 3].map((n) => (
              <Star
                key={n}
                className={`w-8 h-8 ${
                  n <= roundStars ? 'text-amber-500 fill-amber-500' : 'opacity-20'
                }`}
              />
            ))
          ) : (
            <Gamepad2 className="w-9 h-9 opacity-60" />
          )}
        </div>

        <div className="space-y-1">
          <h2 className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-balance">
            {endedByHearts
              ? 'Canlar Bitti — Kısa Tekrarla Devam Et'
              : roundStars === 3
              ? 'Mükemmel! Haftayı Tam Yıldızla Geçtin'
              : roundStars === 2
              ? 'Çok İyi! Güçlü Bir Tur Tamamladın'
              : roundStars === 1
              ? 'Tur Tamamlandı — Bir Tekrarla Pekiştir'
              : 'Tur Tamamlandı — Hatalara Göz Atıp Tekrar Dene'}
          </h2>
          <p className="text-xs sm:text-sm font-mono tabular-nums opacity-75">
            {correctCount}/{cards.length} doğru (%{roundAccuracyPct}) · Puan: {score} · En İyi
            Seri: x{bestStreak}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
          <button
            type="button"
            onClick={() => startRound(selectedWeek, gameMode)}
            className="kindle-btn-primary min-h-[46px] px-5 rounded-xl text-sm font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 shrink-0" />
            <span>Tekrar Oyna</span>
          </button>

          {hasNextWeek && (
            <button
              type="button"
              onClick={() => startRound((selectedWeek as number) + 1, gameMode)}
              className="kindle-btn-secondary min-h-[46px] px-5 rounded-xl border text-sm font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <Trophy className="w-4 h-4 shrink-0" />
              <span>{(selectedWeek as number) + 1}. Haftaya Geç</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setGameState('TITLE_MENU')}
            className="kindle-btn-secondary min-h-[46px] px-4 rounded-xl border text-sm font-semibold whitespace-nowrap cursor-pointer"
          >
            Hafta Haritası
          </button>
        </div>
      </section>

      {/* Review Mistakes Section */}
      {mistakes.length > 0 && (
        <section className="space-y-2.5">
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="font-serif text-base sm:text-lg font-bold">
              Tekrar Edilecekler ({mistakes.length})
            </h3>
            <span className="text-xs opacity-65">Hatalı cevapların doğruları</span>
          </div>

          <ul className="kindle-page rounded-2xl border divide-y divide-current/10 overflow-hidden">
            {mistakes.map((m, idx) => (
              <li
                key={`gm-${idx}-${m.card.id}`}
                className="px-4 py-3.5 flex items-start justify-between gap-3"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="text-xs font-mono opacity-60">
                    {m.card.week}. Hafta · {m.card.badge}
                  </div>
                  <div className="text-sm font-semibold leading-snug">
                    {m.card.headline || m.card.prompt}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs sm:text-sm">
                    <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                      Doğru: {m.card.options[m.card.correctIndex]}
                    </span>
                    {m.pickedOption && (
                      <span className="line-through text-rose-600/85 dark:text-rose-400/85">
                        Seçimin: {m.pickedOption}
                      </span>
                    )}
                  </div>
                  <p className="text-xs opacity-70">{m.card.explanation}</p>
                </div>

                {m.card.wordEntry && onSpeakWord && (
                  <button
                    type="button"
                    onClick={() => onSpeakWord(m.card.wordEntry!)}
                    aria-label={`${m.card.wordEntry.en} telaffuzunu dinle`}
                    className="kindle-btn-secondary w-9 h-9 rounded-full border inline-flex items-center justify-center shrink-0 cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
