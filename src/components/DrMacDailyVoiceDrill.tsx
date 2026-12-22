import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  ArrowLeftRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Mic,
  Play,
  RotateCcw,
  Send,
  Shuffle,
  Volume2,
  VolumeX,
  XCircle,
} from './Icons';
import {
  getDrMacLessonWords,
  type DrMacDeckVariant,
  type DrMacLesson,
  type DrMacVectorStore,
  type DrMacWordEntry,
} from '../utils/drMacVectorStore';
import {
  evaluateSpokenAnswer,
  type LocalCheckVerdict,
  type LocalVoiceCheckResult,
} from '../utils/voiceAnswerMatcher';

type DrillDirection = 'target-tr' | 'tr-target';
type DrillOrder = 'sirali' | 'karisik';
type DrillPhase = 'idle' | 'asking' | 'listening' | 'result' | 'summary';

interface DailySourceOption {
  id: string;
  label: string;
  shortLabel: string;
  words: DrMacWordEntry[];
}

interface SessionAttemptRecord {
  word: DrMacWordEntry;
  verdict: LocalCheckVerdict;
  heard: string;
  score: number;
}

interface BrowserSpeechRecognitionAlternative {
  transcript: string;
  confidence: number;
}

interface BrowserSpeechRecognitionResult {
  isFinal: boolean;
  length: number;
  [index: number]: BrowserSpeechRecognitionAlternative;
}

interface BrowserSpeechRecognitionEvent {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: BrowserSpeechRecognitionResult;
  };
}

interface BrowserSpeechRecognitionErrorEvent {
  error: string;
}

interface BrowserSpeechRecognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onsoundstart: (() => void) | null;
  onspeechstart: (() => void) | null;
  onspeechend: (() => void) | null;
  onresult: ((ev: BrowserSpeechRecognitionEvent) => void) | null;
  onerror: ((ev: BrowserSpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => BrowserSpeechRecognition;

export interface DrMacDailyVoiceDrillProps {
  variant: DrMacDeckVariant;
  store: DrMacVectorStore;
  lessons: DrMacLesson[];
  activeLessonId: string | null;
  activePack: number;
  voiceSpeed: 'slow' | 'normal';
  onChangeVoiceSpeed: (speed: 'slow' | 'normal') => void;
  autoSpeakPrompt: boolean;
  onToggleAutoSpeakPrompt: () => void;
  onUnlockAudio: () => void;
  onStopAudio: () => void;
  onSpeakText: (text: string, lang: 'target' | 'tr', wordId?: string) => void;
  speakingLang: 'target' | 'tr' | null;
  loadingVoiceLang: 'target' | 'tr' | null;
}

const PACK_SIZE = 25;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

function detectIsIOS(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return (
    /iPad|iPhone|iPod/i.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  );
}

function seededShuffle<T>(items: T[], seed: number): T[] {
  const arr = [...items];
  let s = (seed || 1) >>> 0;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const j = s % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function DrMacDailyVoiceDrill({
  variant,
  store,
  lessons,
  activeLessonId,
  activePack,
  voiceSpeed,
  onChangeVoiceSpeed,
  autoSpeakPrompt,
  onToggleAutoSpeakPrompt,
  onUnlockAudio,
  onStopAudio,
  onSpeakText,
  speakingLang,
  loadingVoiceLang,
}: DrMacDailyVoiceDrillProps) {
  const isArabic = variant === 'dr-mac-2';
  const targetCode = isArabic ? 'AR' : 'EN';
  const targetName = isArabic ? 'Arapça' : 'İngilizce';
  const hasSpeechRecognition = useMemo(() => Boolean(getSpeechRecognitionCtor()), []);
  const isIOS = useMemo(() => detectIsIOS(), []);

  const sourceOptions = useMemo<DailySourceOption[]>(() => {
    const opts: DailySourceOption[] = [];
    const lessonWordGroups = lessons
      .map((lesson) => ({
        lesson,
        words: getDrMacLessonWords(store, lesson),
      }))
      .filter((g) => g.words.length > 0);

    // Cumulative lessons (e.g. Kümülatif: 1–2. Ders) listed first when 2+ lessons exist
    if (lessonWordGroups.length >= 2) {
      for (let endIdx = lessonWordGroups.length - 1; endIdx >= 1; endIdx--) {
        const seen = new Set<string>();
        const combined: DrMacWordEntry[] = [];
        for (let i = 0; i <= endIdx; i++) {
          for (const w of lessonWordGroups[i].words) {
            if (!seen.has(w.id)) {
              seen.add(w.id);
              combined.push(w);
            }
          }
        }
        const firstNo = lessonWordGroups[0].lesson.lessonNo || 1;
        const lastNo = lessonWordGroups[endIdx].lesson.lessonNo || endIdx + 1;
        opts.push({
          id: `cumulative:${lastNo}`,
          label: `Kümülatif: ${firstNo}–${lastNo}. Ders (${combined.length} kelime)`,
          shortLabel: `${firstNo}–${lastNo}. Ders (Kümülatif)`,
          words: combined,
        });
      }
    }

    for (const { lesson, words } of lessonWordGroups) {
      opts.push({
        id: `lesson:${lesson.id}`,
        label: `${lesson.title} · ${lesson.subtitle} (${words.length} kelime)`,
        shortLabel: lesson.title,
        words,
      });
    }
    const totalPacks = Math.ceil(store.words.length / PACK_SIZE);
    for (let i = 0; i < totalPacks; i++) {
      const packNo = i + 1;
      const start = i * PACK_SIZE;
      const slice = store.words.slice(start, start + PACK_SIZE);
      if (slice.length > 0) {
        opts.push({
          id: `pack:${packNo}`,
          label: `1. Kur · Tur ${packNo} (${start + 1}–${start + slice.length})`,
          shortLabel: `Tur ${packNo}`,
          words: slice,
        });
      }
    }
    if (store.words.length > 0) {
      opts.push({
        id: 'all',
        label: `Tüm Kelimeler (${store.words.length} kelime)`,
        shortLabel: 'Tümü',
        words: store.words,
      });
    }
    return opts;
  }, [store, lessons]);

  const defaultSourceId = useMemo(() => {
    const latestCumulative = sourceOptions.find((o) => o.id.startsWith('cumulative:'));
    if (latestCumulative) {
      return latestCumulative.id;
    }
    if (activeLessonId) {
      const match = sourceOptions.find((o) => o.id === `lesson:${activeLessonId}`);
      if (match) return match.id;
    }
    if (activePack > 0) {
      const match = sourceOptions.find((o) => o.id === `pack:${activePack}`);
      if (match) return match.id;
    }
    return sourceOptions[0]?.id || 'all';
  }, [activeLessonId, activePack, sourceOptions]);

  const [selectedSourceId, setSelectedSourceId] = useState<string>(defaultSourceId);
  const [direction, setDirection] = useState<DrillDirection>('target-tr');
  const [order, setOrder] = useState<DrillOrder>(() =>
    defaultSourceId.startsWith('cumulative:') ? 'karisik' : 'sirali'
  );
  const [answerSeconds, setAnswerSeconds] = useState<1 | 3 | 6 | 8>(6);
  const [shuffleSeed, setShuffleSeed] = useState<number>(() => Date.now() % 100000);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [phase, setPhase] = useState<DrillPhase>('idle');

  const [remainingPct, setRemainingPct] = useState<number>(100);
  const [micLevelPct, setMicLevelPct] = useState<number>(0);
  const [interimHeard, setInterimHeard] = useState<string>('');
  const [lastResult, setLastResult] = useState<LocalVoiceCheckResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [attempts, setAttempts] = useState<Record<string, SessionAttemptRecord>>({});
  const [showTextFallback, setShowTextFallback] = useState<boolean>(!hasSpeechRecognition);
  const [typedAnswer, setTypedAnswer] = useState<string>('');

  // Mutable refs for clean lifecycle & zero stale closures
  const runIdRef = useRef<number>(0);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const meterRafRef = useRef<number | null>(null);
  const timerRafRef = useRef<number | null>(null);
  const phaseTimeoutRef = useRef<number | null>(null);
  const autoNextTimeoutRef = useRef<number | null>(null);
  const latestAlternativesRef = useRef<string[]>([]);
  const finalizedForRunRef = useRef<boolean>(false);
  const speakingBusyRef = useRef<boolean>(false);

  speakingBusyRef.current = Boolean(speakingLang || loadingVoiceLang);

  const activeSource = useMemo(
    () => sourceOptions.find((o) => o.id === selectedSourceId) || sourceOptions[0] || null,
    [sourceOptions, selectedSourceId]
  );

  const deck = useMemo<DrMacWordEntry[]>(() => {
    const base = activeSource?.words || [];
    if (order === 'karisik') {
      return seededShuffle(base, shuffleSeed);
    }
    return base;
  }, [activeSource, order, shuffleSeed]);

  const safeIndex = deck.length > 0 ? Math.min(currentIndex, deck.length - 1) : 0;
  const currentWord = deck[safeIndex] || null;

  const stopAllTimersAndMic = useCallback(() => {
    if (phaseTimeoutRef.current !== null) {
      window.clearTimeout(phaseTimeoutRef.current);
      phaseTimeoutRef.current = null;
    }
    if (autoNextTimeoutRef.current !== null) {
      window.clearTimeout(autoNextTimeoutRef.current);
      autoNextTimeoutRef.current = null;
    }
    if (timerRafRef.current !== null) {
      window.cancelAnimationFrame(timerRafRef.current);
      timerRafRef.current = null;
    }
    if (meterRafRef.current !== null) {
      window.cancelAnimationFrame(meterRafRef.current);
      meterRafRef.current = null;
    }
    if (recognitionRef.current) {
      const rec = recognitionRef.current;
      recognitionRef.current = null;
      rec.onresult = null;
      rec.onerror = null;
      rec.onend = null;
      rec.onsoundstart = null;
      rec.onspeechstart = null;
      rec.onspeechend = null;
      try {
        rec.abort();
      } catch {
        try {
          rec.stop();
        } catch {
          // ignore
        }
      }
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((t) => {
        try {
          t.stop();
        } catch {
          // ignore
        }
      });
      micStreamRef.current = null;
    }
    if (audioCtxRef.current) {
      const ctx = audioCtxRef.current;
      audioCtxRef.current = null;
      void ctx.close().catch(() => {});
    }
    setMicLevelPct(0);
  }, []);

  useEffect(() => {
    return () => {
      runIdRef.current += 1;
      stopAllTimersAndMic();
    };
  }, [stopAllTimersAndMic]);

  // Reset cleanly when switching Dr.Mac1 / Dr.Mac2 or top-level default lesson
  useEffect(() => {
    runIdRef.current += 1;
    stopAllTimersAndMic();
    onStopAudio();
    setSelectedSourceId(defaultSourceId);
    setCurrentIndex(0);
    setPhase('idle');
    setRemainingPct(100);
    setInterimHeard('');
    setLastResult(null);
    setErrorMsg(null);
    setAttempts({});
    setTypedAnswer('');
  }, [variant, defaultSourceId, stopAllTimersAndMic, onStopAudio]);

  const startMicMeter = useCallback(
    async (myRunId: number) => {
      // On iOS Safari, opening getUserMedia alongside webkitSpeechRecognition can interrupt speech recognition.
      // Drive the Mikrofon meter smoothly from recognition audio/speech events on iOS instead.
      if (isIOS) return;
      if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) return;

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          },
        });
        if (runIdRef.current !== myRunId) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        micStreamRef.current = stream;

        const AudioCtxCtor =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtxCtor) return;

        const ctx = new AudioCtxCtor();
        audioCtxRef.current = ctx;
        const source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        analyser.smoothingTimeConstant = 0.72;
        source.connect(analyser);

        const data = new Uint8Array(analyser.frequencyBinCount);
        const tick = () => {
          if (runIdRef.current !== myRunId) return;
          analyser.getByteTimeDomainData(data);
          let sumSq = 0;
          for (let i = 0; i < data.length; i++) {
            const norm = (data[i] - 128) / 128;
            sumSq += norm * norm;
          }
          const rms = Math.sqrt(sumSq / data.length);
          const level = Math.min(100, Math.round(rms * 340));
          setMicLevelPct(level < 4 ? 0 : level);
          meterRafRef.current = window.requestAnimationFrame(tick);
        };
        meterRafRef.current = window.requestAnimationFrame(tick);
      } catch {
        // Gracefully keep mic meter driven by recognition speech events if getUserMedia is unavailable
      }
    },
    [isIOS]
  );

  // Forward ref to allow recursive auto-advance to next word cleanly
  const startWordRoundRef = useRef<(idx: number) => void>(() => {});

  const finalizeWordAttempt = useCallback(
    (
      word: DrMacWordEntry,
      idx: number,
      alternatives: string[],
      myRunId: number,
      timedOut = false
    ) => {
      if (runIdRef.current !== myRunId || finalizedForRunRef.current) return;
      finalizedForRunRef.current = true;
      stopAllTimersAndMic();

      const expected = direction === 'target-tr' ? word.tr : word.en;
      const evaluated = evaluateSpokenAnswer({
        alternatives,
        expectedAnswer: expected,
        direction,
        targetLang: isArabic ? 'ar' : 'en',
        translit: word.translit,
      });

      const finalResult: LocalVoiceCheckResult =
        timedOut && alternatives.length === 0
          ? {
              ...evaluated,
              heard: '(Süre doldu)',
              feedbackTurkish: `Süre doldu. Doğru cevap: "${expected}".`,
            }
          : evaluated;

      setLastResult(finalResult);
      setPhase('result');
      setRemainingPct(0);
      setAttempts((prev) => ({
        ...prev,
        [word.id]: {
          word,
          verdict: finalResult.verdict,
          heard: finalResult.heard,
          score: finalResult.score,
        },
      }));

      // Read correct pronunciation aloud when close or incorrect so the learner hears it immediately
      if (autoSpeakPrompt && finalResult.verdict !== 'correct') {
        const expectedSpeak = direction === 'target-tr' ? word.tr : word.speakText || word.en;
        const expectedLang: 'target' | 'tr' = direction === 'target-tr' ? 'tr' : 'target';
        onSpeakText(expectedSpeak, expectedLang, word.id);
      }

      // Auto-advance hands-free to the next word (faster transition when 1 sn mode is active)
      const advanceDelayMs =
        answerSeconds === 1
          ? finalResult.verdict === 'correct'
            ? 900
            : 1300
          : finalResult.verdict === 'correct'
          ? 1650
          : 2700;
      autoNextTimeoutRef.current = window.setTimeout(() => {
        if (runIdRef.current !== myRunId) return;
        const nextIdx = idx + 1;
        if (nextIdx >= deck.length) {
          stopAllTimersAndMic();
          setPhase('summary');
          return;
        }
        startWordRoundRef.current(nextIdx);
      }, advanceDelayMs);
    },
    [answerSeconds, direction, isArabic, autoSpeakPrompt, onSpeakText, deck.length, stopAllTimersAndMic]
  );

  const beginListeningPhase = useCallback(
    (word: DrMacWordEntry, idx: number, myRunId: number) => {
      if (runIdRef.current !== myRunId) return;

      setPhase('listening');
      setInterimHeard('');
      setRemainingPct(100);
      setErrorMsg(null);
      latestAlternativesRef.current = [];
      finalizedForRunRef.current = false;

      const durationMs = answerSeconds * 1000;
      const startTime = performance.now();

      // Smooth 60fps shrinking "Kalan süre" countdown bar
      const tickTimer = (now: number) => {
        if (runIdRef.current !== myRunId || finalizedForRunRef.current) return;
        const elapsed = now - startTime;
        const pct = Math.max(0, 100 - (elapsed / durationMs) * 100);
        setRemainingPct(pct);
        if (elapsed >= durationMs) {
          finalizeWordAttempt(word, idx, latestAlternativesRef.current, myRunId, true);
          return;
        }
        timerRafRef.current = window.requestAnimationFrame(tickTimer);
      };
      timerRafRef.current = window.requestAnimationFrame(tickTimer);

      const SpeechCtor = getSpeechRecognitionCtor();
      if (!SpeechCtor) {
        setShowTextFallback(true);
        setErrorMsg(
          'Bu tarayıcı yerleşik ses tanımayı desteklemiyor (Chrome, Safari veya Edge önerilir). Aşağıdan yazarak kontrol edebilirsiniz.'
        );
        return;
      }

      void startMicMeter(myRunId);

      try {
        const rec = new SpeechCtor();
        recognitionRef.current = rec;
        rec.lang = direction === 'target-tr' ? 'tr-TR' : isArabic ? 'ar-SA' : 'en-US';
        rec.continuous = false;
        rec.interimResults = true;
        rec.maxAlternatives = 5;

        rec.onsoundstart = () => {
          if (runIdRef.current !== myRunId) return;
          if (isIOS) setMicLevelPct(42);
        };

        rec.onspeechstart = () => {
          if (runIdRef.current !== myRunId) return;
          if (isIOS) setMicLevelPct(76);
        };

        rec.onspeechend = () => {
          if (runIdRef.current !== myRunId) return;
          if (isIOS) setMicLevelPct(18);
        };

        rec.onresult = (event: BrowserSpeechRecognitionEvent) => {
          if (runIdRef.current !== myRunId || finalizedForRunRef.current) return;
          const alts: string[] = [];
          let isFinal = false;

          for (let i = event.resultIndex; i < event.results.length; i++) {
            const res = event.results[i];
            if (res.isFinal) isFinal = true;
            for (let a = 0; a < res.length; a++) {
              const t = res[a]?.transcript?.trim();
              if (t && !alts.includes(t)) {
                alts.push(t);
              }
            }
          }

          if (alts.length > 0) {
            latestAlternativesRef.current = alts;
            setInterimHeard(alts[0]);
            if (isIOS) {
              setMicLevelPct(Math.min(95, 55 + (alts[0].length % 4) * 10));
            }
          }

          if (isFinal && alts.length > 0) {
            finalizeWordAttempt(word, idx, alts, myRunId, false);
          }
        };

        rec.onerror = (ev: BrowserSpeechRecognitionErrorEvent) => {
          if (runIdRef.current !== myRunId || finalizedForRunRef.current) return;
          if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') {
            stopAllTimersAndMic();
            setPhase('idle');
            setShowTextFallback(true);
            setErrorMsg(
              'Mikrofon izni verilmedi. Tarayıcı adres çubuğundan mikrofon iznini açabilir veya aşağıdan yazarak devam edebilirsiniz.'
            );
          } else if (ev.error === 'audio-capture') {
            stopAllTimersAndMic();
            setPhase('idle');
            setShowTextFallback(true);
            setErrorMsg('Cihazda aktif mikrofon bulunamadı.');
          }
          // For 'no-speech' or 'aborted', let countdown complete or onend handle gracefully
        };

        rec.onend = () => {
          if (runIdRef.current !== myRunId || finalizedForRunRef.current) return;
          if (latestAlternativesRef.current.length > 0) {
            finalizeWordAttempt(word, idx, latestAlternativesRef.current, myRunId, false);
          } else {
            // If recognition stopped early with no speech yet while time remains, restart silently once
            const elapsed = performance.now() - startTime;
            if (elapsed + 900 < durationMs && recognitionRef.current === rec) {
              try {
                rec.start();
              } catch {
                // ignore restart error; timer will finish cleanly
              }
            }
          }
        };

        rec.start();
      } catch {
        setShowTextFallback(true);
        setErrorMsg('Ses tanıma başlatılamadı. Tarayıcı izinlerini kontrol edip tekrar deneyin.');
      }
    },
    [answerSeconds, direction, isArabic, isIOS, startMicMeter, finalizeWordAttempt, stopAllTimersAndMic]
  );

  const startWordRound = useCallback(
    (idx: number) => {
      if (deck.length === 0) return;
      const clamped = Math.max(0, Math.min(idx, deck.length - 1));
      const word = deck[clamped];
      if (!word) return;

      runIdRef.current += 1;
      const myRunId = runIdRef.current;

      stopAllTimersAndMic();
      onStopAudio();

      setCurrentIndex(clamped);
      setLastResult(null);
      setInterimHeard('');
      setErrorMsg(null);
      setRemainingPct(100);
      setMicLevelPct(0);
      setTypedAnswer('');
      setPhase('asking');

      const promptSpeak = direction === 'target-tr' ? word.speakText || word.en : word.tr;
      const promptLang: 'target' | 'tr' = direction === 'target-tr' ? 'target' : 'tr';

      if (autoSpeakPrompt) {
        onSpeakText(promptSpeak, promptLang, word.id);
      }

      // Wait until prompt audio finishes playing (with safe floor/ceiling) so mic never hears the app's voice
      const askStart = performance.now();
      const pollUntilAudioDone = () => {
        if (runIdRef.current !== myRunId) return;
        const elapsed = performance.now() - askStart;
        const audioStillPlaying = speakingBusyRef.current;

        if (!autoSpeakPrompt && elapsed >= 650) {
          beginListeningPhase(word, clamped, myRunId);
          return;
        }
        if ((elapsed >= 850 && !audioStillPlaying) || elapsed >= 3200) {
          phaseTimeoutRef.current = window.setTimeout(() => {
            beginListeningPhase(word, clamped, myRunId);
          }, 220);
          return;
        }
        phaseTimeoutRef.current = window.setTimeout(pollUntilAudioDone, 120);
      };

      phaseTimeoutRef.current = window.setTimeout(pollUntilAudioDone, 280);
    },
    [deck, direction, autoSpeakPrompt, onStopAudio, onSpeakText, stopAllTimersAndMic, beginListeningPhase]
  );

  startWordRoundRef.current = startWordRound;

  const handleStartDrill = useCallback(() => {
    if (deck.length === 0) return;
    onUnlockAudio();
    startWordRound(phase === 'summary' ? 0 : safeIndex);
  }, [deck.length, onUnlockAudio, startWordRound, phase, safeIndex]);

  const handleFinishDrill = useCallback(() => {
    runIdRef.current += 1;
    stopAllTimersAndMic();
    onStopAudio();
    const hasAnyAttempt = Object.keys(attempts).length > 0;
    setPhase(hasAnyAttempt ? 'summary' : 'idle');
    setRemainingPct(100);
    setInterimHeard('');
  }, [stopAllTimersAndMic, onStopAudio, attempts]);

  const handleResetAndIdle = useCallback(
    (nextOrder?: DrillOrder, nextDir?: DrillDirection, nextSourceId?: string) => {
      runIdRef.current += 1;
      stopAllTimersAndMic();
      onStopAudio();
      if (nextSourceId !== undefined) {
        setSelectedSourceId(nextSourceId);
        if (nextOrder === undefined && nextSourceId.startsWith('cumulative:')) {
          setOrder('karisik');
          setShuffleSeed((s) => s + 137 + (Date.now() % 97));
        }
      }
      if (nextDir !== undefined) setDirection(nextDir);
      if (nextOrder !== undefined) {
        setOrder(nextOrder);
        if (nextOrder === 'karisik') {
          setShuffleSeed((s) => s + 137 + (Date.now() % 97));
        }
      }
      setCurrentIndex(0);
      setPhase('idle');
      setRemainingPct(100);
      setInterimHeard('');
      setLastResult(null);
      setErrorMsg(null);
      setAttempts({});
      setTypedAnswer('');
    },
    [stopAllTimersAndMic, onStopAudio]
  );

  const handleTypedSubmit = useCallback(
    (e: FormEvent) => {
      e.preventDefault();
      const trimmed = typedAnswer.trim();
      if (!trimmed || !currentWord) return;
      onUnlockAudio();
      const myRunId = runIdRef.current || 1;
      runIdRef.current = myRunId;
      finalizedForRunRef.current = false;
      setTypedAnswer('');
      finalizeWordAttempt(currentWord, safeIndex, [trimmed], myRunId, false);
    },
    [typedAnswer, currentWord, onUnlockAudio, finalizeWordAttempt, safeIndex]
  );

  const scoreCounts = useMemo(() => {
    let correct = 0;
    let close = 0;
    let incorrect = 0;
    for (const rec of Object.values(attempts)) {
      if (rec.verdict === 'correct') correct++;
      else if (rec.verdict === 'close') close++;
      else incorrect++;
    }
    return { correct, close, incorrect, total: correct + close + incorrect };
  }, [attempts]);

  const missedList = useMemo(
    () => Object.values(attempts).filter((a) => a.verdict !== 'correct'),
    [attempts]
  );

  const promptWordDisplay = currentWord
    ? direction === 'target-tr'
      ? currentWord.en
      : currentWord.tr
    : '';
  const expectedWordDisplay = currentWord
    ? direction === 'target-tr'
      ? currentWord.tr
      : currentWord.en
    : '';

  const isRunning = phase === 'asking' || phase === 'listening' || phase === 'result';

  return (
    <div className="flex-1 min-h-0 h-full overflow-hidden flex flex-col justify-between gap-2">
      {/* Ultra-Compact Single-Row Control Strip */}
      <div className="shrink-0 flex items-center justify-between gap-1.5">
        <div className="min-w-0 flex-1 max-w-[200px] sm:max-w-[260px]">
          <label htmlFor="drmac-daily-voice-lesson" className="sr-only">
            Günlük Ders Seçimi
          </label>
          <select
            id="drmac-daily-voice-lesson"
            value={selectedSourceId}
            onChange={(e) => handleResetAndIdle(undefined, undefined, e.target.value)}
            className="w-full h-8 px-2 rounded-lg border border-black/15 bg-white text-slate-900 font-serif text-[11px] sm:text-xs font-semibold truncate focus:outline-none focus:ring-2 focus:ring-teal-700"
          >
            {sourceOptions.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.shortLabel} ({opt.words.length})
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() =>
              handleResetAndIdle(undefined, direction === 'target-tr' ? 'tr-target' : 'target-tr')
            }
            className="kindle-btn-secondary h-8 px-2 rounded-lg inline-flex items-center gap-0.5 text-[11px] font-semibold whitespace-nowrap cursor-pointer"
            title={
              direction === 'target-tr'
                ? `${targetName} sor, Türkçe cevapla`
                : `Türkçe sor, ${targetName} cevapla`
            }
          >
            <ArrowLeftRight className="w-3 h-3 shrink-0" />
            <span>{direction === 'target-tr' ? `${targetCode}→TR` : `TR→${targetCode}`}</span>
          </button>

          <button
            type="button"
            onClick={() => handleResetAndIdle(order === 'karisik' ? 'sirali' : 'karisik')}
            aria-label={order === 'karisik' ? 'Karışık açık' : 'Karıştır'}
            title={order === 'karisik' ? 'Karışık açık (sıralıya geç)' : 'Karışık sıraya geç'}
            className={`w-8 h-8 rounded-lg inline-flex items-center justify-center transition-colors cursor-pointer ${
              order === 'karisik' ? 'kindle-btn-active' : 'kindle-btn-secondary'
            }`}
          >
            <Shuffle className="w-3.5 h-3.5 shrink-0" />
          </button>

          <button
            type="button"
            onClick={() =>
              setAnswerSeconds((s) => (s === 1 ? 3 : s === 3 ? 6 : s === 6 ? 8 : 1))
            }
            className="kindle-btn-secondary h-8 px-2 rounded-lg text-[11px] font-mono font-semibold tabular-nums whitespace-nowrap cursor-pointer"
            title="Kelime akış / cevaplama süresini değiştir (1 sn / 3 sn / 6 sn / 8 sn)"
          >
            {answerSeconds}s
          </button>

          <button
            type="button"
            onClick={() => onChangeVoiceSpeed(voiceSpeed === 'slow' ? 'normal' : 'slow')}
            className="kindle-btn-secondary h-8 px-2 rounded-lg text-[11px] font-mono font-semibold tabular-nums whitespace-nowrap cursor-pointer"
            title="Sesli okuma hızını değiştir"
          >
            {voiceSpeed === 'slow' ? '0.3x' : '1x'}
          </button>

          <button
            type="button"
            onClick={onToggleAutoSpeakPrompt}
            aria-label={autoSpeakPrompt ? 'Otomatik sesi kapat' : 'Otomatik sesi aç'}
            title={autoSpeakPrompt ? 'Otomatik ses açık' : 'Otomatik ses kapalı'}
            className={`w-8 h-8 rounded-lg inline-flex items-center justify-center transition-colors cursor-pointer ${
              autoSpeakPrompt ? 'kindle-btn-active' : 'kindle-btn-secondary'
            }`}
          >
            {autoSpeakPrompt ? (
              <Volume2 className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 shrink-0" />
            )}
          </button>
        </div>
      </div>

      {/* MAIN FIXED-VIEWPORT VOICE Q&A STAGE */}
      <div className="flex-1 min-h-0 flex items-center justify-center overflow-hidden">
        {!currentWord ? (
          <section className="kindle-page rounded-2xl border p-6 text-center max-w-md w-full">
            <p className="font-serif text-sm opacity-75">Bu derste kelime bulunamadı.</p>
          </section>
        ) : phase === 'summary' ? (
          <section className="kindle-page w-full max-w-md h-full max-h-[540px] rounded-2xl border shadow-sm p-4 sm:p-5 flex flex-col justify-between gap-3 text-center overflow-hidden">
            <div className="shrink-0 space-y-0.5">
              <p className="text-[11px] font-mono font-semibold uppercase tracking-wider opacity-60 truncate">
                {activeSource?.shortLabel} · {order === 'karisik' ? 'Karışık' : 'Sıralı'} ·{' '}
                {direction === 'target-tr' ? `${targetCode}→TR` : `TR→${targetCode}`}
              </p>
              <h2 className="font-serif text-lg sm:text-xl font-bold">Deneme Özeti</h2>
            </div>

            <div className="shrink-0 grid grid-cols-3 gap-2">
              <div className="rounded-xl border border-emerald-300/80 bg-emerald-50 text-emerald-900 py-2 px-2">
                <div className="font-mono text-xl font-bold tabular-nums">{scoreCounts.correct}</div>
                <div className="text-[11px] font-semibold">Doğru</div>
              </div>
              <div className="rounded-xl border border-amber-300/80 bg-amber-50 text-amber-900 py-2 px-2">
                <div className="font-mono text-xl font-bold tabular-nums">{scoreCounts.close}</div>
                <div className="text-[11px] font-semibold">Yakın</div>
              </div>
              <div className="rounded-xl border border-rose-300/80 bg-rose-50 text-rose-900 py-2 px-2">
                <div className="font-mono text-xl font-bold tabular-nums">{scoreCounts.incorrect}</div>
                <div className="text-[11px] font-semibold">Tekrar</div>
              </div>
            </div>

            {missedList.length > 0 ? (
              <div className="flex-1 min-h-0 overflow-y-auto text-left space-y-1 pr-0.5">
                <p className="text-[11px] font-bold uppercase tracking-wider opacity-60">
                  Tekrar ({missedList.length})
                </p>
                {missedList.map((item) => (
                  <div
                    key={item.word.id}
                    className="rounded-lg border border-current/12 px-2.5 py-1.5 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0 truncate">
                      <span className="font-bold">{item.word.en}</span>
                      <span className="mx-1 opacity-50">→</span>
                      <span>{item.word.tr}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onUnlockAudio();
                        onSpeakText(item.word.speakText || item.word.en, 'target', item.word.id);
                      }}
                      aria-label={`${item.word.en} dinle`}
                      className="w-7 h-7 rounded-md border kindle-btn-secondary inline-flex items-center justify-center shrink-0 cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex-1 flex items-center justify-center">
                <p className="font-serif text-sm text-emerald-700 font-semibold">
                  Tüm kelimeleri doğru bildiniz!
                </p>
              </div>
            )}

            <div className="shrink-0 space-y-1.5">
              <button
                type="button"
                onClick={() => {
                  setAttempts({});
                  onUnlockAudio();
                  startWordRound(0);
                }}
                className="w-full h-10 rounded-xl bg-[#0f766e] hover:bg-[#0d645d] text-white font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                <span>Baştan Başla</span>
              </button>

              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    handleResetAndIdle(undefined, direction === 'target-tr' ? 'tr-target' : 'target-tr')
                  }
                  className="h-9 px-2.5 rounded-lg border kindle-btn-secondary text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
                >
                  <ArrowLeftRight className="w-3 h-3 shrink-0" />
                  <span>Ters Yön</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleResetAndIdle('karisik')}
                  className="h-9 px-2.5 rounded-lg border kindle-btn-secondary text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Shuffle className="w-3 h-3 shrink-0" />
                  <span>Karıştır</span>
                </button>
              </div>
            </div>
          </section>
        ) : (
          <section className="kindle-page w-full max-w-md h-full max-h-[540px] rounded-2xl border shadow-sm p-3.5 sm:p-5 flex flex-col justify-between gap-2 overflow-hidden">
            {/* Top Header Row: Compact Status/Score + Index */}
            <div className="shrink-0 flex items-center justify-between gap-2 text-xs">
              {scoreCounts.total > 0 ? (
                <div className="flex items-center gap-2 font-mono text-[11px] font-bold tabular-nums">
                  <span className="text-emerald-700">✓ {scoreCounts.correct}</span>
                  <span className="text-amber-700">~ {scoreCounts.close}</span>
                  <span className="text-rose-700">✕ {scoreCounts.incorrect}</span>
                </div>
              ) : (
                <span className="text-xs font-medium opacity-65">Kelime</span>
              )}
              <span className="text-xs font-bold font-mono tabular-nums">
                {safeIndex + 1} / {deck.length}
              </span>
            </div>

            {/* Prompt Word + Replay Speaker */}
            <div className="shrink-0 text-center flex flex-col items-center justify-center">
              <div className="inline-flex items-center gap-1.5 max-w-full">
                <p
                  dir={direction === 'target-tr' && isArabic ? 'rtl' : 'ltr'}
                  className={`font-serif font-bold tracking-tight truncate ${
                    direction === 'target-tr' && isArabic
                      ? 'text-xl sm:text-2xl'
                      : 'text-lg sm:text-2xl'
                  }`}
                >
                  {promptWordDisplay}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onUnlockAudio();
                    const txt =
                      direction === 'target-tr'
                        ? currentWord.speakText || currentWord.en
                        : currentWord.tr;
                    onSpeakText(txt, direction === 'target-tr' ? 'target' : 'tr', currentWord.id);
                  }}
                  aria-label="Kelimeyi dinle"
                  title="Kelimeyi tekrar dinle"
                  className="w-7 h-7 rounded-full border kindle-btn-secondary inline-flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                </button>
              </div>
              {direction === 'target-tr' && isArabic && currentWord.translit && (
                <span className="text-[11px] font-mono opacity-60">{currentWord.translit}</span>
              )}
            </div>

            {/* HERO CENTER CIRCLE (Responsive & Strictly Contained) */}
            <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-1.5">
              {phase === 'idle' && (
                <button
                  type="button"
                  onClick={handleStartDrill}
                  className="w-36 h-36 sm:w-44 sm:h-44 rounded-full bg-[#0f766e] hover:bg-[#0d645d] active:scale-[0.98] text-white shadow-md flex flex-col items-center justify-center gap-1.5 px-4 text-center transition-all cursor-pointer"
                >
                  <Play className="w-8 h-8 fill-current" />
                  <span className="text-xl sm:text-2xl font-bold tracking-tight">Başla</span>
                  <span className="text-[11px] opacity-90 font-medium">Dinle & söyle</span>
                </button>
              )}

              {phase === 'asking' && (
                <div className="w-36 h-36 sm:w-44 sm:h-44 rounded-full bg-[#0f766e] text-white shadow-[0_0_0_8px_rgba(15,118,110,0.14)] flex flex-col items-center justify-center gap-1.5 px-4 text-center transition-all">
                  <Volume2 className="w-8 h-8 animate-pulse" />
                  <span className="text-xl sm:text-2xl font-bold tracking-tight">Dinleyin...</span>
                  <span className="text-[11px] opacity-85">Mikrofon açılıyor</span>
                </div>
              )}

              {phase === 'listening' && (
                <button
                  type="button"
                  onClick={() => {
                    if (latestAlternativesRef.current.length > 0) {
                      finalizeWordAttempt(
                        currentWord,
                        safeIndex,
                        latestAlternativesRef.current,
                        runIdRef.current,
                        false
                      );
                    }
                  }}
                  className="w-36 h-36 sm:w-44 sm:h-44 rounded-full bg-[#c1272d] text-white shadow-[0_0_0_8px_rgba(193,39,45,0.14)] flex flex-col items-center justify-center gap-1 px-4 text-center transition-all cursor-pointer"
                  title="Cevabı erken göndermek için dokunun"
                >
                  <span className="text-lg sm:text-2xl font-bold tracking-tight leading-tight">
                    Şimdi söyleyin!
                  </span>
                  {interimHeard && (
                    <span className="text-[11px] font-medium bg-black/20 px-2.5 py-0.5 rounded-full max-w-[130px] truncate">
                      “{interimHeard}”
                    </span>
                  )}
                </button>
              )}

              {phase === 'result' && lastResult && (
                <button
                  type="button"
                  onClick={() => {
                    const nextIdx = safeIndex + 1;
                    if (nextIdx >= deck.length) {
                      stopAllTimersAndMic();
                      setPhase('summary');
                    } else {
                      startWordRound(nextIdx);
                    }
                  }}
                  className={`w-36 h-36 sm:w-44 sm:h-44 rounded-full text-white shadow-md flex flex-col items-center justify-center gap-1 px-4 text-center transition-all cursor-pointer ${
                    lastResult.verdict === 'correct'
                      ? 'bg-[#059669]'
                      : lastResult.verdict === 'close'
                      ? 'bg-[#d97706]'
                      : 'bg-[#c1272d]'
                  }`}
                  title="Sonraki kelimeye geçmek için dokunun"
                >
                  {lastResult.verdict === 'incorrect' ? (
                    <XCircle className="w-7 h-7" />
                  ) : (
                    <CheckCircle2 className="w-7 h-7" />
                  )}
                  <span className="text-lg sm:text-xl font-bold tracking-tight">
                    {lastResult.verdict === 'correct'
                      ? 'Doğru!'
                      : lastResult.verdict === 'close'
                      ? 'Çok Yakın!'
                      : 'Tekrar!'}
                  </span>
                  <span className="text-[11px] font-mono font-bold bg-black/20 px-2 py-0.5 rounded-full">
                    %{lastResult.score}
                  </span>
                  <span
                    dir={direction === 'tr-target' && isArabic ? 'rtl' : 'ltr'}
                    className="text-xs sm:text-sm font-bold leading-snug line-clamp-2"
                  >
                    {expectedWordDisplay}
                  </span>
                </button>
              )}

              {phase === 'result' && lastResult && (
                <div className="w-full flex items-center justify-between gap-2 px-2.5 py-1 rounded-lg border border-current/12 text-[11px]">
                  <span className="truncate opacity-80">
                    <strong>Duyulan:</strong> {lastResult.heard}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onUnlockAudio();
                      const expSpeak =
                        direction === 'target-tr'
                          ? currentWord.tr
                          : currentWord.speakText || currentWord.en;
                      onSpeakText(
                        expSpeak,
                        direction === 'target-tr' ? 'tr' : 'target',
                        currentWord.id
                      );
                    }}
                    className="px-1.5 py-0.5 rounded border kindle-btn-secondary font-semibold inline-flex items-center gap-1 shrink-0 cursor-pointer"
                  >
                    <Volume2 className="w-3 h-3" />
                    <span>Dinle</span>
                  </button>
                </div>
              )}

              {errorMsg && (
                <p className="w-full rounded-lg border border-rose-300 bg-rose-50 text-rose-900 px-2.5 py-1.5 text-[11px] font-serif leading-snug">
                  {errorMsg}
                </p>
              )}
            </div>

            {/* Slim Dual Progress Bars: Kalan süre & Mikrofon */}
            <div className="shrink-0 space-y-2">
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px] opacity-70">
                  <span>Kalan süre</span>
                  {phase === 'listening' && (
                    <span className="font-mono tabular-nums">
                      {Math.max(0, Math.ceil((remainingPct / 100) * answerSeconds))} sn
                    </span>
                  )}
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-200/80 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#c1272d] transition-[width] duration-75"
                    style={{ width: `${phase === 'idle' ? 100 : remainingPct}%` }}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px] opacity-70">
                  <span className="inline-flex items-center gap-1">
                    <Mic className="w-3 h-3 shrink-0" />
                    <span>Mikrofon</span>
                  </span>
                  {phase === 'listening' && (
                    <span className="font-mono text-[10px]">
                      {micLevelPct > 8 ? 'Ses alınıyor' : 'Dinliyor'}
                    </span>
                  )}
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-200/80 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#0f766e] transition-[width] duration-75"
                    style={{ width: `${phase === 'listening' ? micLevelPct : 0}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Unified Single-Row Thumb Controls + Compact Optional Text Fallback */}
            <div className="shrink-0 space-y-1.5">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    if (safeIndex <= 0) return;
                    if (isRunning) {
                      startWordRound(safeIndex - 1);
                    } else {
                      setCurrentIndex(safeIndex - 1);
                      setLastResult(null);
                    }
                  }}
                  disabled={safeIndex <= 0}
                  aria-label="Önceki kelime"
                  className="kindle-btn-secondary w-10 h-10 rounded-xl flex items-center justify-center shrink-0 disabled:opacity-35 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                {isRunning ? (
                  <button
                    type="button"
                    onClick={handleFinishDrill}
                    className="flex-1 h-10 rounded-xl border border-[#dc2626] bg-transparent hover:bg-red-50 text-[#dc2626] font-semibold text-xs sm:text-sm transition-colors cursor-pointer"
                  >
                    Denemeyi bitir
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleStartDrill}
                    className="flex-1 h-10 rounded-xl bg-[#0f766e] hover:bg-[#0d645d] text-white font-semibold text-xs sm:text-sm transition-colors cursor-pointer"
                  >
                    Denemeyi başlat
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    if (safeIndex + 1 >= deck.length) {
                      if (isRunning) handleFinishDrill();
                      return;
                    }
                    if (isRunning) {
                      startWordRound(safeIndex + 1);
                    } else {
                      setCurrentIndex(safeIndex + 1);
                      setLastResult(null);
                    }
                  }}
                  disabled={safeIndex + 1 >= deck.length && !isRunning}
                  aria-label="Sonraki kelime"
                  className="kindle-btn-secondary w-10 h-10 rounded-xl flex items-center justify-center shrink-0 disabled:opacity-35 cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {showTextFallback ? (
                <form onSubmit={handleTypedSubmit} className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={typedAnswer}
                    onChange={(e) => setTypedAnswer(e.target.value)}
                    placeholder={
                      direction === 'target-tr'
                        ? 'Türkçe cevabı yazın...'
                        : `${targetName} cevabı yazın...`
                    }
                    maxLength={140}
                    className="flex-1 h-9 px-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 font-serif text-xs sm:text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-700 select-text"
                  />
                  <button
                    type="submit"
                    disabled={!typedAnswer.trim()}
                    aria-label="Cevabı kontrol et"
                    className="h-9 px-3 rounded-lg border kindle-btn-primary text-xs font-bold inline-flex items-center gap-1 disabled:opacity-40 cursor-pointer shrink-0"
                  >
                    <Send className="w-3 h-3" />
                    <span>Gönder</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowTextFallback(false)}
                    className="text-[11px] opacity-60 hover:opacity-100 px-1 cursor-pointer shrink-0"
                  >
                    Gizle
                  </button>
                </form>
              ) : (
                <div className="text-center">
                  <button
                    type="button"
                    onClick={() => setShowTextFallback(true)}
                    className="text-[11px] font-medium opacity-55 hover:opacity-100 underline cursor-pointer"
                  >
                    Yazarak cevapla
                  </button>
                </div>
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
