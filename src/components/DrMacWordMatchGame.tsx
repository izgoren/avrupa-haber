import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  RotateCcw,
  Shuffle,
  Volume2,
} from './Icons';
import type { KindleTheme } from './DersTab';
import type { DrMacWordEntry } from '../utils/drMacVectorStore';

interface DrMacWordMatchGameProps {
  words: DrMacWordEntry[];
  lessonTitle: string;
  isArabic: boolean;
  kindleTheme: KindleTheme;
  onSpeakWord: (word: DrMacWordEntry) => void;
  onSpeakSlow?: (word: DrMacWordEntry) => void;
  onSpeakTurkish?: (word: DrMacWordEntry) => void;
  onExit: () => void;
}

interface MarkedPair {
  pairNo: number;
  leftId: string;
  rightId: string;
}

interface MistakeRecord {
  word: DrMacWordEntry;
  pickedTr: string | null;
}

type MatchPhase = 'playing' | 'review' | 'study-mistakes';

const PAIRS_PER_ROUND = 10;
const SECONDS_PER_PAIR = 5;
const MIN_ROUND_SECONDS = 25;

function shuffleList<T>(items: T[], seed: number): T[] {
  const arr = [...items];
  let s = (seed + 1) * 2654435761;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const j = s % (i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

function formatPrimaryMeaning(tr: string): string {
  const clean = tr.trim();
  if (clean.length <= 30) return clean;
  const firstPart = clean.split(/[;,/]/)[0]?.trim();
  return firstPart && firstPart.length >= 2 ? firstPart : clean;
}

export function DrMacWordMatchGame({
  words,
  lessonTitle,
  isArabic,
  kindleTheme,
  onSpeakWord,
  onSpeakSlow,
  onSpeakTurkish,
  onExit,
}: DrMacWordMatchGameProps) {
  // Split active deck into crisp 10-pair rounds (e.g. 1/2, 2/2)
  const rounds = useMemo<DrMacWordEntry[][]>(() => {
    if (!words.length) return [];
    const chunks: DrMacWordEntry[][] = [];
    for (let i = 0; i < words.length; i += PAIRS_PER_ROUND) {
      chunks.push(words.slice(i, i + PAIRS_PER_ROUND));
    }
    if (chunks.length > 1 && chunks[chunks.length - 1].length <= 2) {
      const tail = chunks.pop()!;
      chunks[chunks.length - 1] = [...chunks[chunks.length - 1], ...tail];
    }
    return chunks;
  }, [words]);

  const [roundIdx, setRoundIdx] = useState<number>(0);
  const [retryBoardWords, setRetryBoardWords] = useState<DrMacWordEntry[] | null>(null);
  const [retryIncludesAnchors, setRetryIncludesAnchors] = useState<boolean>(false);
  const [retryAttempt, setRetryAttempt] = useState<number>(0);
  const [shuffleSeed, setShuffleSeed] = useState<number>(() => Date.now() % 100000);

  const [phase, setPhase] = useState<MatchPhase>('playing');
  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null);
  const [selectedRightId, setSelectedRightId] = useState<string | null>(null);
  const [markedPairs, setMarkedPairs] = useState<MarkedPair[]>([]);
  const [mistakes, setMistakes] = useState<MistakeRecord[]>([]);
  const [correctCount, setCorrectCount] = useState<number>(0);
  const [timedOut, setTimedOut] = useState<boolean>(false);
  const [timerEnabled, setTimerEnabled] = useState<boolean>(true);

  // Study-mistakes flashcard state
  const [studyIndex, setStudyIndex] = useState<number>(0);
  const [studyHideTr, setStudyHideTr] = useState<boolean>(false);

  const safeRoundIdx = rounds.length === 0 ? 0 : Math.min(roundIdx, rounds.length - 1);
  const baseRoundWords = rounds[safeRoundIdx] || [];
  const activeBoardWords = retryBoardWords ?? baseRoundWords;
  const totalPairs = activeBoardWords.length;
  const roundDurationSec = Math.max(MIN_ROUND_SECONDS, totalPairs * SECONDS_PER_PAIR);

  const [remainingTenths, setRemainingTenths] = useState<number>(roundDurationSec * 10);
  const markedPairsRef = useRef<MarkedPair[]>(markedPairs);
  markedPairsRef.current = markedPairs;

  const wordById = useMemo(() => {
    const map = new Map<string, DrMacWordEntry>();
    for (const w of activeBoardWords) map.set(w.id, w);
    return map;
  }, [activeBoardWords]);

  const leftItems = useMemo(
    () => shuffleList(activeBoardWords, shuffleSeed + safeRoundIdx * 17 + retryAttempt * 43 + 3),
    [activeBoardWords, shuffleSeed, safeRoundIdx, retryAttempt]
  );

  const rightItems = useMemo(() => {
    const shuffled = shuffleList(
      activeBoardWords,
      shuffleSeed + safeRoundIdx * 31 + retryAttempt * 67 + 97
    );
    if (shuffled.length > 2 && shuffled.every((w, i) => w.id === leftItems[i]?.id)) {
      return [...shuffled.slice(1), shuffled[0]];
    }
    return shuffled;
  }, [activeBoardWords, shuffleSeed, safeRoundIdx, retryAttempt, leftItems]);

  const startBoard = useCallback(
    (options: {
      nextRoundIdx: number;
      nextRetryWords: DrMacWordEntry[] | null;
      withAnchors?: boolean;
      nextRetryAttempt?: number;
      nextSeed: number;
    }) => {
      const targetWords = options.nextRetryWords ?? rounds[options.nextRoundIdx] ?? [];
      const dur = Math.max(MIN_ROUND_SECONDS, targetWords.length * SECONDS_PER_PAIR);
      setRoundIdx(options.nextRoundIdx);
      setRetryBoardWords(options.nextRetryWords);
      setRetryIncludesAnchors(Boolean(options.withAnchors));
      setRetryAttempt(options.nextRetryAttempt ?? 0);
      setShuffleSeed(options.nextSeed);
      setPhase('playing');
      setSelectedLeftId(null);
      setSelectedRightId(null);
      setMarkedPairs([]);
      setMistakes([]);
      setCorrectCount(0);
      setTimedOut(false);
      setStudyIndex(0);
      setStudyHideTr(false);
      setRemainingTenths(dur * 10);
    },
    [rounds]
  );

  // Reset if underlying deck changes
  useEffect(() => {
    startBoard({
      nextRoundIdx: 0,
      nextRetryWords: null,
      nextRetryAttempt: 0,
      nextSeed: (Date.now() % 100000) + words.length,
    });
  }, [words, startBoard]);

  // Evaluate board silently ONLY when finished (all pairs marked or time up)
  const finishAndEvaluateBoard = useCallback(
    (pairsSnapshot: MarkedPair[], isTimeOut: boolean) => {
      const pairByLeft = new Map<string, MarkedPair>();
      for (const p of pairsSnapshot) {
        pairByLeft.set(p.leftId, p);
      }

      const wrongList: MistakeRecord[] = [];
      let rightTotal = 0;

      for (const word of activeBoardWords) {
        const pair = pairByLeft.get(word.id);
        if (!pair) {
          wrongList.push({ word, pickedTr: null });
        } else if (pair.rightId === word.id) {
          rightTotal += 1;
        } else {
          const pickedWord = wordById.get(pair.rightId);
          wrongList.push({
            word,
            pickedTr: pickedWord ? formatPrimaryMeaning(pickedWord.tr) : null,
          });
        }
      }

      setCorrectCount(rightTotal);
      setMistakes(wrongList);
      setTimedOut(isTimeOut);
      setSelectedLeftId(null);
      setSelectedRightId(null);
      setPhase('review');
    },
    [activeBoardWords, wordById]
  );

  // Lock outer page scrolling while full-screen matching board is mounted
  useEffect(() => {
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, []);

  // Battery-friendly countdown timer: 250ms timestamp-accurate tick, auto-paused in background (0% CPU when hidden)
  useEffect(() => {
    if (!timerEnabled || phase !== 'playing' || totalPairs === 0) return;
    let timerId: number | null = null;
    let lastTickMs = performance.now();

    const stopTimer = () => {
      if (timerId !== null) {
        window.clearInterval(timerId);
        timerId = null;
      }
    };

    const startTimer = () => {
      stopTimer();
      if (document.visibilityState !== 'visible') return;
      lastTickMs = performance.now();
      timerId = window.setInterval(() => {
        if (document.visibilityState !== 'visible') {
          stopTimer();
          return;
        }
        const now = performance.now();
        const elapsedTenths = Math.max(1, Math.round((now - lastTickMs) / 100));
        lastTickMs = now;
        setRemainingTenths((prev) => {
          const next = prev - elapsedTenths;
          if (next <= 0) {
            stopTimer();
            window.setTimeout(() => {
              finishAndEvaluateBoard(markedPairsRef.current, true);
            }, 0);
            return 0;
          }
          return next;
        });
      }, 250);
    };

    startTimer();

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        startTimer();
      } else {
        stopTimer();
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      stopTimer();
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [timerEnabled, phase, totalPairs, finishAndEvaluateBoard]);

  // Auto-pronounce current mistaken word during guided memorization
  useEffect(() => {
    if (phase !== 'study-mistakes') return;
    const item = mistakes[studyIndex];
    if (!item) return;
    onSpeakWord(item.word);
  }, [phase, studyIndex, mistakes, onSpeakWord]);

  // Lookup maps for O(1) neutral pair marking
  const leftPairMap = useMemo(() => {
    const m = new Map<string, MarkedPair>();
    for (const p of markedPairs) m.set(p.leftId, p);
    return m;
  }, [markedPairs]);

  const rightPairMap = useMemo(() => {
    const m = new Map<string, MarkedPair>();
    for (const p of markedPairs) m.set(p.rightId, p);
    return m;
  }, [markedPairs]);

  const commitBlindPair = useCallback(
    (leftId: string, rightId: string) => {
      // Assign lowest available pair number 1..N (purely neutral, never reveals correctness)
      const usedNos = new Set(markedPairs.map((p) => p.pairNo));
      let nextNo = 1;
      while (usedNos.has(nextNo)) nextNo += 1;

      const nextPairs: MarkedPair[] = [...markedPairs, { pairNo: nextNo, leftId, rightId }];
      setMarkedPairs(nextPairs);
      setSelectedLeftId(null);
      setSelectedRightId(null);

      // As soon as every card on the board is marked, finish and reveal mistakes
      if (nextPairs.length >= totalPairs) {
        finishAndEvaluateBoard(nextPairs, false);
      }
    },
    [markedPairs, totalPairs, finishAndEvaluateBoard]
  );

  const handleSelectLeft = (word: DrMacWordEntry) => {
    if (phase !== 'playing') return;
    onSpeakWord(word);

    // Tapping an already-marked card unmarks its pair silently so user can revise before finishing
    const existing = leftPairMap.get(word.id);
    if (existing) {
      setMarkedPairs((prev) => prev.filter((p) => p.leftId !== word.id));
      setSelectedLeftId(null);
      setSelectedRightId(null);
      return;
    }

    if (selectedLeftId === word.id) {
      setSelectedLeftId(null);
      return;
    }

    if (selectedRightId) {
      commitBlindPair(word.id, selectedRightId);
    } else {
      setSelectedLeftId(word.id);
    }
  };

  const handleSelectRight = (word: DrMacWordEntry) => {
    if (phase !== 'playing') return;

    const existing = rightPairMap.get(word.id);
    if (existing) {
      setMarkedPairs((prev) => prev.filter((p) => p.rightId !== word.id));
      setSelectedLeftId(null);
      setSelectedRightId(null);
      return;
    }

    if (selectedRightId === word.id) {
      setSelectedRightId(null);
      return;
    }

    if (selectedLeftId) {
      commitBlindPair(selectedLeftId, word.id);
    } else {
      setSelectedRightId(word.id);
    }
  };

  const launchRetryMatchingForMistakes = useCallback(() => {
    const wrongWords = mistakes.map((m) => m.word);
    if (!wrongWords.length) return;

    let nextWords = wrongWords;
    let addedAnchors = false;

    // If only 1 mistaken word exists, add 2 anchor words from the current round so matching still requires choosing
    if (wrongWords.length === 1) {
      const wrongId = wrongWords[0].id;
      const anchors = baseRoundWords.filter((w) => w.id !== wrongId).slice(0, 2);
      if (anchors.length > 0) {
        nextWords = [...wrongWords, ...anchors];
        addedAnchors = true;
      }
    }

    startBoard({
      nextRoundIdx: safeRoundIdx,
      nextRetryWords: nextWords,
      withAnchors: addedAnchors,
      nextRetryAttempt: retryAttempt + 1,
      nextSeed: (Date.now() % 100000) + retryAttempt * 29 + 11,
    });
  }, [mistakes, baseRoundWords, safeRoundIdx, retryAttempt, startBoard]);

  const markedCount = markedPairs.length;
  const timePct = timerEnabled
    ? Math.max(0, Math.min(100, (remainingTenths / (roundDurationSec * 10)) * 100))
    : totalPairs > 0
    ? Math.round((markedCount / totalPairs) * 100)
    : 0;

  const elapsedSec = Math.max(0.1, (roundDurationSec * 10 - remainingTenths) / 10);
  const formattedTimer = (remainingTenths / 10).toFixed(1);
  const isLowTime = timerEnabled && phase === 'playing' && remainingTenths <= 100;
  const isRetryMode = retryBoardWords !== null;

  const headerTitle = isRetryMode
    ? `Hatalı Kelimeler Tekrarı${retryIncludesAnchors ? ' (+2 pekiştirme)' : ''}`
    : `${lessonTitle}${rounds.length > 1 ? ` · ${safeRoundIdx + 1}/${rounds.length}` : ''}`;

  const currentStudyItem = mistakes[studyIndex] || null;

  const content = (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Tam Ekran Kelime Eşleştirme"
      data-kindle-theme={kindleTheme}
      className="kindle-reader fixed inset-0 z-[9999] h-[100dvh] w-screen flex flex-col overflow-hidden overscroll-none select-none"
    >
      {/* Full-Screen Top Bar */}
      <header className="kindle-bar pt-safe shrink-0 px-3 sm:px-6 pt-2 pb-2 border-b space-y-2">
        <div className="max-w-5xl mx-auto w-full flex items-center justify-between gap-2 min-w-0">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => {
                if (phase === 'study-mistakes') {
                  setPhase('review');
                } else {
                  onExit();
                }
              }}
              aria-label={phase === 'study-mistakes' ? 'Sonuçlara dön' : 'Ezber ekranına dön'}
              title={phase === 'study-mistakes' ? 'Sonuçlara dön' : 'Ezber ekranına dön'}
              className="kindle-btn-secondary w-9 h-9 rounded-xl inline-flex items-center justify-center shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <div className="flex items-baseline gap-1.5 min-w-0">
              <h2 className="text-sm sm:text-base font-bold tracking-tight truncate">
                {phase === 'study-mistakes'
                  ? 'Hatalı Kelime Ezberi'
                  : phase === 'review'
                  ? 'Tahta Sonucu'
                  : headerTitle}
              </h2>
              {phase === 'playing' && (
                <span className="font-mono text-xs sm:text-sm font-semibold opacity-65 tabular-nums shrink-0">
                  {markedCount}/{totalPairs}
                </span>
              )}
              {phase === 'study-mistakes' && mistakes.length > 0 && (
                <span className="font-mono text-xs sm:text-sm font-semibold opacity-65 tabular-nums shrink-0">
                  {studyIndex + 1}/{mistakes.length}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {phase === 'playing' ? (
              timerEnabled ? (
                <span
                  aria-live="off"
                  className={`font-mono text-xl sm:text-2xl font-extrabold tabular-nums tracking-tight ${
                    isLowTime ? 'text-rose-600 dark:text-rose-400' : ''
                  }`}
                >
                  {formattedTimer}
                </span>
              ) : (
                <span className="font-mono text-xs font-semibold opacity-70">Süresiz</span>
              )
            ) : (
              <button
                type="button"
                onClick={onExit}
                className="kindle-btn-secondary h-9 px-3 rounded-xl text-xs font-semibold whitespace-nowrap cursor-pointer"
              >
                Ezber&apos;e Dön
              </button>
            )}
          </div>
        </div>

        {/* Full-Width Countdown / Progress Bar */}
        {phase === 'playing' && (
          <div className="max-w-5xl mx-auto w-full">
            <div
              className="h-1.5 w-full rounded-full overflow-hidden bg-black/10 dark:bg-white/15"
              role="progressbar"
              aria-valuenow={Math.round(timePct)}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={timerEnabled ? 'Kalan süre' : 'İşaretlenen kelime oranı'}
            >
              <div
                className={`h-full rounded-full transition-[width] duration-200 ease-linear ${
                  isLowTime
                    ? 'bg-gradient-to-r from-rose-700 to-rose-500'
                    : 'bg-gradient-to-r from-stone-800 via-amber-700 to-amber-500'
                }`}
                style={{ width: `${timePct}%` }}
              />
            </div>
          </div>
        )}
      </header>

      {/* PHASE 1: FULL-SCREEN BLIND TWO-COLUMN MATCHING BOARD */}
      {phase === 'playing' && (
        <>
          {totalPairs === 0 ? (
            <main className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-4">
              <p className="font-serif text-base opacity-80">
                Bu filtrede eşleştirilecek kelime bulunamadı.
              </p>
              <button
                type="button"
                onClick={onExit}
                className="kindle-btn-primary min-h-[44px] px-5 rounded-xl text-sm font-bold cursor-pointer"
              >
                Ezber Kartlarına Dön
              </button>
            </main>
          ) : (
            <main className="flex-1 min-h-0 overflow-y-auto px-2.5 sm:px-6 py-2 sm:py-3">
              <div className="max-w-5xl mx-auto w-full h-full flex flex-col">
                <div
                  className="grid grid-cols-2 gap-2 sm:gap-3 flex-1 min-h-full"
                  style={{
                    gridTemplateRows: `repeat(${totalPairs}, minmax(48px, 1fr))`,
                  }}
                >
                  {leftItems.map((leftWord, rowIdx) => {
                    const rightWord = rightItems[rowIdx];
                    const leftPair = leftPairMap.get(leftWord.id);
                    const rightPair = rightWord ? rightPairMap.get(rightWord.id) : undefined;
                    const isLeftSelected = selectedLeftId === leftWord.id;
                    const isRightSelected = rightWord ? selectedRightId === rightWord.id : false;

                    // High-contrast selection & neutral pair marking — NEVER reveals right or wrong!
                    const leftCardClass = leftPair
                      ? 'match-card-paired'
                      : isLeftSelected
                      ? 'match-card-selected scale-[1.01]'
                      : 'match-card-idle active:scale-[0.99]';

                    const rightCardClass = rightPair
                      ? 'match-card-paired'
                      : isRightSelected
                      ? 'match-card-selected scale-[1.01]'
                      : 'match-card-idle active:scale-[0.99]';

                    return (
                      <div key={`row-${leftWord.id}`} className="contents">
                        {/* Left Column Card: Target Word + Speaker Circle */}
                        <div
                          role="button"
                          tabIndex={0}
                          aria-pressed={isLeftSelected || Boolean(leftPair)}
                          onClick={() => handleSelectLeft(leftWord)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              handleSelectLeft(leftWord);
                            }
                          }}
                          className={`min-h-[48px] h-full rounded-xl px-3 sm:px-4 py-1.5 flex items-center justify-between gap-2 transition-[transform,background-color,border-color,box-shadow] duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${leftCardClass}`}
                        >
                          <div className="flex items-center gap-2 min-w-0 flex-1">
                            {leftPair && (
                              <span
                                aria-label={`Eşleşme ${leftPair.pairNo}`}
                                className="match-pair-badge w-6 h-6 sm:w-7 sm:h-7 rounded-full inline-flex items-center justify-center font-mono text-xs font-extrabold tabular-nums shrink-0 shadow-xs"
                              >
                                {leftPair.pairNo}
                              </span>
                            )}
                            {isLeftSelected && !leftPair && (
                              <span
                                aria-hidden="true"
                                className="w-2.5 h-2.5 rounded-full bg-current shrink-0"
                              />
                            )}
                            <span
                              dir={isArabic ? 'rtl' : 'ltr'}
                              lang={isArabic ? 'ar' : 'en'}
                              className={`font-bold leading-tight min-w-0 break-words ${
                                isArabic
                                  ? 'font-serif text-lg sm:text-2xl text-right flex-1'
                                  : 'text-[15px] sm:text-lg text-left'
                              }`}
                            >
                              {leftWord.en}
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            {isLeftSelected && !leftPair && (
                              <span className="hidden sm:inline font-mono text-[10px] font-extrabold uppercase tracking-wider px-1.5 py-0.5 rounded bg-black/20">
                                Seçili
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onSpeakWord(leftWord);
                              }}
                              aria-label={`${leftWord.en} telaffuzunu dinle`}
                              title="Telaffuzu dinle"
                              className="match-speaker-btn w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-black/[0.08] dark:bg-white/10 hover:bg-black/[0.14] inline-flex items-center justify-center shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
                            >
                              <Volume2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        {/* Right Column Card: Shuffled Turkish Meaning */}
                        {rightWord && (
                          <button
                            type="button"
                            aria-pressed={isRightSelected || Boolean(rightPair)}
                            onClick={() => handleSelectRight(rightWord)}
                            className={`w-full min-h-[48px] h-full rounded-xl px-3 sm:px-4 py-1.5 flex items-center justify-between gap-2 text-left transition-[transform,background-color,border-color,box-shadow] duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${rightCardClass}`}
                          >
                            <div className="flex items-center gap-2 min-w-0 flex-1">
                              {isRightSelected && !rightPair && (
                                <span
                                  aria-hidden="true"
                                  className="w-2.5 h-2.5 rounded-full bg-current shrink-0"
                                />
                              )}
                              <span className="text-[15px] sm:text-lg font-semibold leading-tight break-words min-w-0">
                                {formatPrimaryMeaning(rightWord.tr)}
                              </span>
                            </div>
                            {isRightSelected && !rightPair && (
                              <span className="hidden sm:inline font-mono text-[10px] font-extrabold uppercase tracking-wider px-1.5 py-0.5 rounded bg-black/20 shrink-0">
                                Seçili
                              </span>
                            )}
                            {rightPair && (
                              <span
                                aria-label={`Eşleşme ${rightPair.pairNo}`}
                                className="match-pair-badge w-6 h-6 sm:w-7 sm:h-7 rounded-full inline-flex items-center justify-center font-mono text-xs font-extrabold tabular-nums shrink-0 shadow-xs"
                              >
                                {rightPair.pairNo}
                              </span>
                            )}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </main>
          )}

          {/* Compact Full-Screen Footer Controls */}
          <footer className="kindle-bar pb-safe shrink-0 border-t px-3 sm:px-6 py-2">
            <div className="max-w-5xl mx-auto w-full flex items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                {!isRetryMode &&
                  rounds.length > 1 &&
                  rounds.map((_, idx) => (
                    <button
                      key={`round-btn-${idx}`}
                      type="button"
                      onClick={() =>
                        startBoard({
                          nextRoundIdx: idx,
                          nextRetryWords: null,
                          nextRetryAttempt: 0,
                          nextSeed: shuffleSeed + idx + 5,
                        })
                      }
                      className={`min-h-[36px] px-2.5 rounded-lg font-semibold tabular-nums whitespace-nowrap cursor-pointer ${
                        idx === safeRoundIdx ? 'kindle-btn-active' : 'kindle-btn-secondary'
                      }`}
                    >
                      {idx + 1}/{rounds.length}
                    </button>
                  ))}
                {isRetryMode && (
                  <button
                    type="button"
                    onClick={() =>
                      startBoard({
                        nextRoundIdx: safeRoundIdx,
                        nextRetryWords: null,
                        nextRetryAttempt: 0,
                        nextSeed: shuffleSeed + 17,
                      })
                    }
                    className="kindle-btn-secondary min-h-[36px] px-2.5 rounded-lg font-semibold whitespace-nowrap cursor-pointer"
                  >
                    Tam Tahtaya Dön
                  </button>
                )}
              </div>

              <div className="flex items-center gap-1.5 ml-auto shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    const next = !timerEnabled;
                    setTimerEnabled(next);
                    if (next) setRemainingTenths(roundDurationSec * 10);
                  }}
                  className={`min-h-[36px] px-2.5 rounded-lg font-semibold whitespace-nowrap cursor-pointer ${
                    timerEnabled ? 'kindle-btn-active' : 'kindle-btn-secondary'
                  }`}
                >
                  {timerEnabled ? 'Süre Açık' : 'Süresiz'}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    startBoard({
                      nextRoundIdx: safeRoundIdx,
                      nextRetryWords: retryBoardWords,
                      withAnchors: retryIncludesAnchors,
                      nextRetryAttempt: retryAttempt,
                      nextSeed: shuffleSeed + 19,
                    })
                  }
                  className="kindle-btn-secondary min-h-[36px] px-2.5 rounded-lg font-semibold inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
                >
                  <Shuffle className="w-3.5 h-3.5 shrink-0" />
                  <span>Karıştır</span>
                </button>
              </div>
            </div>
          </footer>
        </>
      )}

      {/* PHASE 2: END-OF-BOARD REVIEW (MISTAKEN WORDS REPORT) */}
      {phase === 'review' && (
        <>
          <main className="flex-1 min-h-0 overflow-y-auto px-3 sm:px-6 py-4 sm:py-6">
            <div className="max-w-3xl mx-auto w-full space-y-5">
              {/* Board Score Summary */}
              <section className="kindle-page rounded-2xl border p-5 sm:p-6 text-center space-y-2">
                {mistakes.length === 0 ? (
                  <CheckCircle2 className="w-10 h-10 mx-auto text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <BookOpen className="w-9 h-9 mx-auto text-amber-600 dark:text-amber-400" />
                )}

                <h3 className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-balance">
                  {mistakes.length === 0
                    ? isRetryMode
                      ? 'Harika! Hatalı kelimelerin tamamını doğru eşleştirdin'
                      : 'Tebrikler! Tahtayı hatasız tamamladın'
                    : timedOut
                    ? `Süre doldu · ${mistakes.length} kelime tekrar gerektiriyor`
                    : `Tahta tamamlandı · ${mistakes.length} hatalı kelime var`}
                </h3>

                <p className="text-xs sm:text-sm opacity-75 tabular-nums">
                  {correctCount}/{totalPairs} doğru · {mistakes.length} hatalı
                  {timerEnabled ? ` · ${elapsedSec.toFixed(1)} sn` : ''}
                </p>
              </section>

              {/* Detailed Mistaken Words List */}
              {mistakes.length > 0 && (
                <section className="space-y-2.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <h4 className="font-serif text-base sm:text-lg font-bold">
                      Hatalı Kelimeler ({mistakes.length})
                    </h4>
                    <span className="text-xs opacity-65">
                      Dinlemek için hoparlöre dokun
                    </span>
                  </div>

                  <ul className="kindle-page rounded-2xl border divide-y divide-black/10 overflow-hidden">
                    {mistakes.map((item, idx) => (
                      <li
                        key={`mistake-${item.word.id}`}
                        className="px-4 py-3.5 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="font-mono text-xs font-bold opacity-50 tabular-nums shrink-0">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            <span
                              dir={isArabic ? 'rtl' : 'ltr'}
                              lang={isArabic ? 'ar' : 'en'}
                              className={`font-serif font-bold ${
                                isArabic ? 'text-xl' : 'text-base sm:text-lg'
                              }`}
                            >
                              {item.word.en}
                            </span>
                            {item.word.translit && (
                              <span className="text-xs italic opacity-65 truncate">
                                ({item.word.translit})
                              </span>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs sm:text-sm pl-6">
                            <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                              Doğrusu: {item.word.tr}
                            </span>
                            <span className="text-rose-600/85 dark:text-rose-400/85 line-through">
                              {item.pickedTr ? `Seçimin: ${item.pickedTr}` : 'Eşleştirilmedi'}
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => onSpeakWord(item.word)}
                          aria-label={`${item.word.en} telaffuzunu dinle`}
                          className="w-10 h-10 rounded-full bg-black/[0.06] dark:bg-white/10 hover:bg-black/[0.12] inline-flex items-center justify-center shrink-0 cursor-pointer"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>
          </main>

          {/* Sticky Thumb-Zone Action Bar */}
          <footer className="kindle-bar pb-safe shrink-0 border-t px-3 sm:px-6 py-3">
            <div className="max-w-3xl mx-auto w-full flex flex-wrap items-center justify-center gap-2">
              {mistakes.length > 0 ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setStudyIndex(0);
                      setStudyHideTr(false);
                      setPhase('study-mistakes');
                    }}
                    className="kindle-btn-primary flex-1 sm:flex-initial min-h-[46px] px-5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                  >
                    <BookOpen className="w-4 h-4 shrink-0" />
                    <span>Hatalıları Ezberle ve Tekrar Sor ({mistakes.length})</span>
                  </button>

                  <button
                    type="button"
                    onClick={launchRetryMatchingForMistakes}
                    className="kindle-btn-secondary min-h-[46px] px-4 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4 shrink-0" />
                    <span>Hemen Tekrar Eşleştir</span>
                  </button>
                </>
              ) : (
                <>
                  {safeRoundIdx + 1 < rounds.length && (
                    <button
                      type="button"
                      onClick={() =>
                        startBoard({
                          nextRoundIdx: safeRoundIdx + 1,
                          nextRetryWords: null,
                          nextRetryAttempt: 0,
                          nextSeed: shuffleSeed + 13,
                        })
                      }
                      className="kindle-btn-primary flex-1 sm:flex-initial min-h-[46px] px-5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer"
                    >
                      Sonraki Tur ({safeRoundIdx + 2}/{rounds.length})
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      startBoard({
                        nextRoundIdx: safeRoundIdx,
                        nextRetryWords: null,
                        nextRetryAttempt: 0,
                        nextSeed: shuffleSeed + 23,
                      })
                    }
                    className={`${
                      safeRoundIdx + 1 < rounds.length
                        ? 'kindle-btn-secondary'
                        : 'kindle-btn-primary'
                    } min-h-[46px] px-5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer`}
                  >
                    <RotateCcw className="w-4 h-4 shrink-0" />
                    <span>Tahtayı Tekrar Çöz</span>
                  </button>

                  <button
                    type="button"
                    onClick={onExit}
                    className="kindle-btn-secondary min-h-[46px] px-4 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap cursor-pointer"
                  >
                    Ezber&apos;e Dön
                  </button>
                </>
              )}
            </div>
          </footer>
        </>
      )}

      {/* PHASE 3: GUIDED MEMORIZATION OF MISTAKEN WORDS BEFORE RE-TESTING */}
      {phase === 'study-mistakes' && currentStudyItem && (
        <>
          <main className="flex-1 min-h-0 overflow-y-auto px-3 sm:px-6 py-4 flex items-center justify-center">
            <div className="max-w-xl mx-auto w-full kindle-page rounded-2xl border p-5 sm:p-8 space-y-6 text-center">
              <div className="flex items-center justify-between gap-2 text-xs opacity-70">
                <span className="font-mono font-semibold tabular-nums">
                  Hatalı Kelime {studyIndex + 1} / {mistakes.length}
                </span>
                <button
                  type="button"
                  onClick={() => setStudyHideTr((v) => !v)}
                  className="kindle-btn-secondary h-8 px-2.5 rounded-lg inline-flex items-center gap-1 font-semibold cursor-pointer"
                >
                  {studyHideTr ? (
                    <>
                      <Eye className="w-3.5 h-3.5" />
                      <span>Anlamı Göster</span>
                    </>
                  ) : (
                    <>
                      <EyeOff className="w-3.5 h-3.5" />
                      <span>Kendini Dene</span>
                    </>
                  )}
                </button>
              </div>

              <div className="space-y-2 py-2">
                <p
                  dir={isArabic ? 'rtl' : 'ltr'}
                  lang={isArabic ? 'ar' : 'en'}
                  className={`font-serif font-bold tracking-tight ${
                    isArabic ? 'text-4xl sm:text-5xl' : 'text-3xl sm:text-4xl'
                  }`}
                >
                  {currentStudyItem.word.en}
                </p>

                {currentStudyItem.word.translit && (
                  <p className="font-serif italic text-sm sm:text-base opacity-70">
                    Okunuş: {currentStudyItem.word.translit}
                  </p>
                )}
              </div>

              {/* Pronunciation Buttons */}
              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => onSpeakWord(currentStudyItem.word)}
                  className="kindle-btn-secondary min-h-[42px] px-4 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4 shrink-0" />
                  <span>Dinle</span>
                </button>
                {onSpeakSlow && (
                  <button
                    type="button"
                    onClick={() => onSpeakSlow(currentStudyItem.word)}
                    className="kindle-btn-secondary min-h-[42px] px-4 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4 shrink-0" />
                    <span>Yavaş</span>
                  </button>
                )}
                {onSpeakTurkish && (
                  <button
                    type="button"
                    onClick={() => onSpeakTurkish(currentStudyItem.word)}
                    className="kindle-btn-secondary min-h-[42px] px-4 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4 shrink-0" />
                    <span>Türkçe</span>
                  </button>
                )}
              </div>

              {/* True Meaning vs Previous Confusion */}
              <div className="pt-4 border-t border-black/10 space-y-2">
                {studyHideTr ? (
                  <button
                    type="button"
                    onClick={() => setStudyHideTr(false)}
                    className="kindle-btn-secondary min-h-[44px] px-5 rounded-xl text-sm font-semibold cursor-pointer"
                  >
                    Doğru Anlamı Gör
                  </button>
                ) : (
                  <>
                    <p className="text-xs font-semibold opacity-60">Doğru Anlamı</p>
                    <p className="font-serif text-2xl sm:text-3xl font-bold text-emerald-700 dark:text-emerald-400">
                      {currentStudyItem.word.tr}
                    </p>
                    {currentStudyItem.pickedTr && (
                      <p className="text-xs opacity-70">
                        Az önce{' '}
                        <span className="line-through text-rose-600 dark:text-rose-400">
                          {currentStudyItem.pickedTr}
                        </span>{' '}
                        ile eşleştirdin — karıştırmayalım.
                      </p>
                    )}
                  </>
                )}
              </div>
            </div>
          </main>

          {/* Guided Study Navigation Footer */}
          <footer className="kindle-bar pb-safe shrink-0 border-t px-3 sm:px-6 py-3">
            <div className="max-w-xl mx-auto w-full flex items-center justify-between gap-2">
              <button
                type="button"
                disabled={studyIndex === 0}
                onClick={() => {
                  setStudyIndex((i) => Math.max(0, i - 1));
                  setStudyHideTr(false);
                }}
                className="kindle-btn-secondary min-h-[46px] px-4 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-1 disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4 shrink-0" />
                <span>Önceki</span>
              </button>

              {studyIndex + 1 < mistakes.length ? (
                <button
                  type="button"
                  onClick={() => {
                    setStudyIndex((i) => i + 1);
                    setStudyHideTr(false);
                  }}
                  className="kindle-btn-primary flex-1 min-h-[46px] px-5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Check className="w-4 h-4 shrink-0" />
                  <span>Ezberledim, Sonraki</span>
                  <ChevronRight className="w-4 h-4 shrink-0" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={launchRetryMatchingForMistakes}
                  className="kindle-btn-primary flex-1 min-h-[46px] px-5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4 shrink-0" />
                  <span>Hatalıları Tekrar Eşleştir ({mistakes.length})</span>
                </button>
              )}
            </div>
          </footer>
        </>
      )}
    </div>
  );

  if (typeof document === 'undefined') return content;
  return createPortal(content, document.body);
}
