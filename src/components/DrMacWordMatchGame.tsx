import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Check, CheckCircle2, RotateCcw, Shuffle, Volume2 } from './Icons';
import type { DrMacWordEntry } from '../utils/drMacVectorStore';

interface DrMacWordMatchGameProps {
  words: DrMacWordEntry[];
  lessonTitle: string;
  isArabic: boolean;
  onSpeakWord: (word: DrMacWordEntry) => void;
  onExit: () => void;
}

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
  if (clean.length <= 28) return clean;
  const firstPart = clean.split(/[;,/]/)[0]?.trim();
  return firstPart && firstPart.length >= 2 ? firstPart : clean;
}

export function DrMacWordMatchGame({
  words,
  lessonTitle,
  isArabic,
  onSpeakWord,
  onExit,
}: DrMacWordMatchGameProps) {
  // Split active deck into crisp 10-pair rounds (e.g. 1/2, 2/2)
  const rounds = useMemo<DrMacWordEntry[][]>(() => {
    if (!words.length) return [];
    const chunks: DrMacWordEntry[][] = [];
    for (let i = 0; i < words.length; i += PAIRS_PER_ROUND) {
      chunks.push(words.slice(i, i + PAIRS_PER_ROUND));
    }
    // If the final chunk has only 1–2 leftover words and there is a previous chunk, merge into previous
    if (chunks.length > 1 && chunks[chunks.length - 1].length <= 2) {
      const tail = chunks.pop()!;
      chunks[chunks.length - 1] = [...chunks[chunks.length - 1], ...tail];
    }
    return chunks;
  }, [words]);

  const [roundIdx, setRoundIdx] = useState<number>(0);
  const [shuffleSeed, setShuffleSeed] = useState<number>(() => Date.now() % 100000);
  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null);
  const [selectedRightId, setSelectedRightId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<Record<string, boolean>>({});
  const [wrongPair, setWrongPair] = useState<{ leftId: string; rightId: string } | null>(null);
  const [justMatchedId, setJustMatchedId] = useState<string | null>(null);
  const [mistakes, setMistakes] = useState<number>(0);
  const [timerEnabled, setTimerEnabled] = useState<boolean>(true);
  const [status, setStatus] = useState<'playing' | 'won' | 'timeout'>('playing');

  const safeRoundIdx = rounds.length === 0 ? 0 : Math.min(roundIdx, rounds.length - 1);
  const currentRoundWords = rounds[safeRoundIdx] || [];
  const totalPairs = currentRoundWords.length;
  const roundDurationSec = Math.max(MIN_ROUND_SECONDS, totalPairs * SECONDS_PER_PAIR);

  const [remainingTenths, setRemainingTenths] = useState<number>(roundDurationSec * 10);
  const wrongTimeoutRef = useRef<number | null>(null);
  const matchFlashTimeoutRef = useRef<number | null>(null);

  const leftItems = useMemo(
    () => shuffleList(currentRoundWords, shuffleSeed + safeRoundIdx * 17 + 3),
    [currentRoundWords, shuffleSeed, safeRoundIdx]
  );

  const rightItems = useMemo(() => {
    const shuffled = shuffleList(currentRoundWords, shuffleSeed + safeRoundIdx * 31 + 97);
    // Avoid identical top-to-bottom alignment if possible
    if (shuffled.length > 2 && shuffled.every((w, i) => w.id === leftItems[i]?.id)) {
      const rotated = [...shuffled.slice(1), shuffled[0]];
      return rotated;
    }
    return shuffled;
  }, [currentRoundWords, shuffleSeed, safeRoundIdx, leftItems]);

  const resetRoundState = useCallback(
    (nextRoundIdx: number, nextSeed: number) => {
      if (wrongTimeoutRef.current !== null) {
        window.clearTimeout(wrongTimeoutRef.current);
        wrongTimeoutRef.current = null;
      }
      if (matchFlashTimeoutRef.current !== null) {
        window.clearTimeout(matchFlashTimeoutRef.current);
        matchFlashTimeoutRef.current = null;
      }
      const nextWords = rounds[nextRoundIdx] || [];
      const nextDur = Math.max(MIN_ROUND_SECONDS, nextWords.length * SECONDS_PER_PAIR);
      setRoundIdx(nextRoundIdx);
      setShuffleSeed(nextSeed);
      setSelectedLeftId(null);
      setSelectedRightId(null);
      setMatchedIds({});
      setWrongPair(null);
      setJustMatchedId(null);
      setMistakes(0);
      setStatus('playing');
      setRemainingTenths(nextDur * 10);
    },
    [rounds]
  );

  // Reset if underlying lesson/deck changes
  useEffect(() => {
    resetRoundState(0, (Date.now() % 100000) + words.length);
  }, [words, resetRoundState]);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (wrongTimeoutRef.current !== null) window.clearTimeout(wrongTimeoutRef.current);
      if (matchFlashTimeoutRef.current !== null) window.clearTimeout(matchFlashTimeoutRef.current);
    };
  }, []);

  // Countdown tick (0.1s precision like Dr. MAC screen)
  useEffect(() => {
    if (!timerEnabled || status !== 'playing' || totalPairs === 0) return;
    const id = window.setInterval(() => {
      setRemainingTenths((prev) => {
        if (prev <= 1) {
          setStatus('timeout');
          return 0;
        }
        return prev - 1;
      });
    }, 100);
    return () => window.clearInterval(id);
  }, [timerEnabled, status, totalPairs]);

  const matchedCount = Object.keys(matchedIds).length;

  const evaluatePair = useCallback(
    (leftId: string, rightId: string) => {
      if (leftId === rightId) {
        const nextMatched = { ...matchedIds, [leftId]: true };
        setMatchedIds(nextMatched);
        setSelectedLeftId(null);
        setSelectedRightId(null);
        setWrongPair(null);
        setJustMatchedId(leftId);
        if (matchFlashTimeoutRef.current !== null) {
          window.clearTimeout(matchFlashTimeoutRef.current);
        }
        matchFlashTimeoutRef.current = window.setTimeout(() => {
          setJustMatchedId(null);
        }, 420);

        if (Object.keys(nextMatched).length >= totalPairs) {
          setStatus('won');
        }
      } else {
        setMistakes((m) => m + 1);
        setWrongPair({ leftId, rightId });
        if (wrongTimeoutRef.current !== null) {
          window.clearTimeout(wrongTimeoutRef.current);
        }
        wrongTimeoutRef.current = window.setTimeout(() => {
          setWrongPair(null);
          setSelectedLeftId(null);
          setSelectedRightId(null);
        }, 420);
      }
    },
    [matchedIds, totalPairs]
  );

  const handleSelectLeft = (word: DrMacWordEntry) => {
    if (status !== 'playing' || matchedIds[word.id] || wrongPair) return;
    onSpeakWord(word);
    if (selectedLeftId === word.id) {
      setSelectedLeftId(null);
      return;
    }
    if (selectedRightId) {
      setSelectedLeftId(word.id);
      evaluatePair(word.id, selectedRightId);
    } else {
      setSelectedLeftId(word.id);
    }
  };

  const handleSelectRight = (word: DrMacWordEntry) => {
    if (status !== 'playing' || matchedIds[word.id] || wrongPair) return;
    if (selectedRightId === word.id) {
      setSelectedRightId(null);
      return;
    }
    if (selectedLeftId) {
      setSelectedRightId(word.id);
      evaluatePair(selectedLeftId, word.id);
    } else {
      setSelectedRightId(word.id);
    }
  };

  const timePct = timerEnabled
    ? Math.max(0, Math.min(100, (remainingTenths / (roundDurationSec * 10)) * 100))
    : totalPairs > 0
    ? Math.round((matchedCount / totalPairs) * 100)
    : 0;

  const elapsedSec = Math.max(0.1, (roundDurationSec * 10 - remainingTenths) / 10);
  const formattedTimer = (remainingTenths / 10).toFixed(1);
  const isLowTime = timerEnabled && status === 'playing' && remainingTenths <= 100;

  if (totalPairs === 0) {
    return (
      <div className="w-full max-w-3xl mx-auto px-3 sm:px-6 py-6 text-center space-y-4">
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
      </div>
    );
  }

  return (
    <div className="w-full max-w-3xl mx-auto px-2.5 sm:px-5 py-2 sm:py-3.5 pb-6 space-y-2.5 sm:space-y-3">
      {/* Compact Dr. MAC Style Header Bar */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2 min-w-0">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={onExit}
              aria-label="Ezber ekranına dön"
              title="Ezber ekranına dön"
              className="kindle-btn-secondary w-9 h-9 rounded-xl inline-flex items-center justify-center shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <div className="flex items-baseline gap-1.5 min-w-0">
              <h2 className="text-sm sm:text-base font-bold tracking-tight truncate">
                {lessonTitle}
                {rounds.length > 1 ? ` · ${safeRoundIdx + 1}/${rounds.length}` : ''}
              </h2>
              <span className="font-mono text-xs sm:text-sm font-semibold opacity-65 tabular-nums shrink-0">
                {matchedCount}/{totalPairs}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {timerEnabled ? (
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
            )}
          </div>
        </div>

        {/* Full-Width Olive-to-Amber Countdown Bar */}
        <div
          className="h-1.5 w-full rounded-full overflow-hidden bg-black/10 dark:bg-white/15"
          role="progressbar"
          aria-valuenow={Math.round(timePct)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={timerEnabled ? 'Kalan süre' : 'Eşleştirme ilerlemesi'}
        >
          <div
            className={`h-full rounded-full transition-[width] duration-100 ease-linear ${
              isLowTime
                ? 'bg-gradient-to-r from-rose-700 to-rose-500'
                : 'bg-gradient-to-r from-stone-800 via-amber-700 to-amber-500'
            }`}
            style={{ width: `${timePct}%` }}
          />
        </div>
      </div>

      {/* Round Completion / Timeout Summary Banner */}
      {status !== 'playing' && (
        <div className="kindle-page rounded-2xl border p-4 sm:p-5 space-y-3.5 text-center shadow-sm">
          <div className="flex flex-col items-center gap-1">
            {status === 'won' && (
              <CheckCircle2 className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />
            )}
            <h3 className="font-serif text-lg sm:text-xl font-bold">
              {status === 'won'
                ? 'Tüm kelimeleri eşleştirdin!'
                : 'Süre doldu — tekrar deneyebilirsin'}
            </h3>
            <p className="text-xs sm:text-sm opacity-75 tabular-nums">
              {matchedCount}/{totalPairs} eşleşme · {mistakes} hata
              {timerEnabled && status === 'won' ? ` · ${elapsedSec.toFixed(1)} sn` : ''}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            {status === 'won' && safeRoundIdx + 1 < rounds.length && (
              <button
                type="button"
                onClick={() => resetRoundState(safeRoundIdx + 1, shuffleSeed + 13)}
                className="kindle-btn-primary min-h-[42px] px-4 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer"
              >
                Sonraki Tur ({safeRoundIdx + 2}/{rounds.length})
              </button>
            )}
            <button
              type="button"
              onClick={() => resetRoundState(safeRoundIdx, shuffleSeed + 7)}
              className={`${
                status === 'won' && safeRoundIdx + 1 < rounds.length
                  ? 'kindle-btn-secondary'
                  : 'kindle-btn-primary'
              } min-h-[42px] px-4 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer`}
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" />
              <span>Tekrar Eşleştir</span>
            </button>
            <button
              type="button"
              onClick={onExit}
              className="kindle-btn-secondary min-h-[42px] px-4 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap cursor-pointer"
            >
              Ezber Kartlarına Dön
            </button>
          </div>
        </div>
      )}

      {/* Two-Column Interactive Matching Board (Matches Screenshot Layout) */}
      <div className="grid grid-cols-2 gap-2 sm:gap-2.5">
        {/* Left Column: Target Words (EN / AR) + Speaker Circle */}
        <div className="space-y-2">
          {leftItems.map((word) => {
            const isMatched = Boolean(matchedIds[word.id]);
            const isSelected = selectedLeftId === word.id;
            const isWrong = wrongPair?.leftId === word.id;
            const isJustMatched = justMatchedId === word.id;

            const cardStateClass = isWrong
              ? 'border-rose-500 bg-rose-50 text-rose-900 dark:bg-rose-950/60 dark:text-rose-100 ring-2 ring-rose-500/25'
              : isJustMatched
              ? 'border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-100 ring-2 ring-emerald-500/25'
              : isMatched
              ? 'border-emerald-500/35 bg-emerald-50/45 dark:bg-emerald-950/25 opacity-45'
              : isSelected
              ? 'border-teal-600 bg-teal-50/90 dark:bg-teal-950/50 ring-2 ring-teal-600/25'
              : 'kindle-page hover:border-slate-400/80 active:scale-[0.99]';

            return (
              <div
                key={`left-${word.id}`}
                role="button"
                tabIndex={isMatched || status !== 'playing' ? -1 : 0}
                aria-pressed={isSelected}
                aria-disabled={isMatched || status !== 'playing'}
                onClick={() => handleSelectLeft(word)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleSelectLeft(word);
                  }
                }}
                className={`min-h-[54px] sm:min-h-[60px] rounded-xl border px-3 sm:px-3.5 py-2 flex items-center justify-between gap-2 shadow-[0_1px_2px_rgba(15,23,42,0.05)] transition-all select-none ${
                  isMatched || status !== 'playing' ? 'cursor-default' : 'cursor-pointer'
                } focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 ${cardStateClass}`}
              >
                <span
                  dir={isArabic ? 'rtl' : 'ltr'}
                  lang={isArabic ? 'ar' : 'en'}
                  className={`font-bold leading-tight min-w-0 break-words ${
                    isArabic
                      ? 'font-serif text-lg sm:text-xl text-right flex-1'
                      : 'text-[14.5px] sm:text-base text-left'
                  }`}
                >
                  {word.en}
                </span>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSpeakWord(word);
                  }}
                  aria-label={`${word.en} telaffuzunu dinle`}
                  title="Telaffuzu dinle"
                  className={`w-8 h-8 rounded-full inline-flex items-center justify-center shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 ${
                    isMatched
                      ? 'bg-emerald-600/15 text-emerald-700 dark:text-emerald-300'
                      : 'bg-black/[0.06] dark:bg-white/10 hover:bg-black/[0.12] dark:hover:bg-white/20'
                  }`}
                >
                  {isMatched ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <Volume2 className="w-4 h-4 opacity-80" />
                  )}
                </button>
              </div>
            );
          })}
        </div>

        {/* Right Column: Shuffled Turkish Meanings */}
        <div className="space-y-2">
          {rightItems.map((word) => {
            const isMatched = Boolean(matchedIds[word.id]);
            const isSelected = selectedRightId === word.id;
            const isWrong = wrongPair?.rightId === word.id;
            const isJustMatched = justMatchedId === word.id;
            const displayMeaning = formatPrimaryMeaning(word.tr);

            const cardStateClass = isWrong
              ? 'border-rose-500 bg-rose-50 text-rose-900 dark:bg-rose-950/60 dark:text-rose-100 ring-2 ring-rose-500/25'
              : isJustMatched
              ? 'border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-100 ring-2 ring-emerald-500/25'
              : isMatched
              ? 'border-emerald-500/35 bg-emerald-50/45 dark:bg-emerald-950/25 opacity-45'
              : isSelected
              ? 'border-teal-600 bg-teal-50/90 dark:bg-teal-950/50 ring-2 ring-teal-600/25'
              : 'kindle-page hover:border-slate-400/80 active:scale-[0.99]';

            return (
              <button
                key={`right-${word.id}`}
                type="button"
                disabled={isMatched || status !== 'playing'}
                aria-pressed={isSelected}
                onClick={() => handleSelectRight(word)}
                className={`w-full min-h-[54px] sm:min-h-[60px] rounded-xl border px-3 sm:px-3.5 py-2 flex items-center justify-between gap-2 text-left shadow-[0_1px_2px_rgba(15,23,42,0.05)] transition-all select-none ${
                  isMatched || status !== 'playing' ? 'cursor-default' : 'cursor-pointer'
                } focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 ${cardStateClass}`}
              >
                <span className="text-[14.5px] sm:text-base font-medium leading-tight break-words min-w-0">
                  {displayMeaning}
                </span>
                {isMatched && (
                  <Check className="w-4 h-4 text-emerald-700 dark:text-emerald-300 shrink-0" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Quiet Bottom Utility Strip (Round Selector, Timer Toggle, Reshuffle) */}
      <div className="pt-1 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {rounds.length > 1 &&
            rounds.map((_, idx) => (
              <button
                key={`round-btn-${idx}`}
                type="button"
                onClick={() => resetRoundState(idx, shuffleSeed + idx + 5)}
                className={`min-h-[34px] px-2.5 rounded-lg font-semibold tabular-nums whitespace-nowrap cursor-pointer ${
                  idx === safeRoundIdx ? 'kindle-btn-active' : 'kindle-btn-secondary'
                }`}
              >
                {idx + 1}/{rounds.length}
              </button>
            ))}
        </div>

        <div className="flex items-center gap-1.5 ml-auto">
          <button
            type="button"
            onClick={() => {
              const next = !timerEnabled;
              setTimerEnabled(next);
              if (next && status === 'playing') {
                setRemainingTenths(roundDurationSec * 10);
              }
            }}
            className={`min-h-[34px] px-2.5 rounded-lg font-semibold whitespace-nowrap cursor-pointer ${
              timerEnabled ? 'kindle-btn-active' : 'kindle-btn-secondary'
            }`}
          >
            {timerEnabled ? 'Süre Açık' : 'Süresiz'}
          </button>

          <button
            type="button"
            onClick={() => resetRoundState(safeRoundIdx, shuffleSeed + 19)}
            className="kindle-btn-secondary min-h-[34px] px-2.5 rounded-lg font-semibold inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5 shrink-0" />
            <span>Karıştır</span>
          </button>
        </div>
      </div>
    </div>
  );
}
