import { useCallback, useEffect, useMemo, useRef, useState, type TouchEvent } from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Pause,
  Play,
  RotateCcw,
  Search,
  Shuffle,
  SlidersHorizontal,
  Volume2,
  VolumeX,
  X,
  XCircle,
} from './Icons';
import {
  DR_MAC_CATEGORY_LABELS,
  buildSmartQuizOptions,
  findRelatedDrMacWords,
  getDrMacLessonWords,
  getLessonOppositeWord,
  loadDrMacVectorStore,
  searchDrMacVectors,
  type DrMacLesson,
  type DrMacVectorStore,
  type DrMacWordCategory,
  type DrMacWordEntry,
} from '../utils/drMacVectorStore';
import { DrMacWordVisual } from './DrMacWordVisual';

type StudyMode = 'kart' | 'akis' | 'test' | 'sozluk';
type MasteryStatus = 'new' | 'learning' | 'known';
type DeckScope = 'tumu' | 'kalan' | 'tekrar' | 'ezberlenen';
type Direction = 'en-tr' | 'tr-en';

interface WordProgressRecord {
  status: MasteryStatus;
  seen: number;
  wrong: number;
  updatedAt: number;
}

type ProgressMap = Record<string, WordProgressRecord>;

type VoiceSpeed = 'slow' | 'normal';

interface DrMacPreferences {
  direction: Direction;
  autoSpeak: boolean;
  showVisuals: boolean;
  voiceSpeed: VoiceSpeed;
  autoSpeedSec: 3 | 5 | 8;
  isShuffled: boolean;
  shuffleSeed: number;
  activePack: number; // 0 = all words, 1..N = 25-word 1. Kur pack
  activeLessonId: string | null; // e.g. 'ders-1' or null for 1. Kur packs
}

const PACK_SIZE = 25;
const STORAGE_PROGRESS_KEY = 'pusula_drmac_progress_v1';
const STORAGE_PREFS_KEY = 'pusula_drmac_prefs_v4';

const DEFAULT_PREFS: DrMacPreferences = {
  direction: 'en-tr',
  autoSpeak: true,
  showVisuals: true,
  voiceSpeed: 'slow',
  autoSpeedSec: 5,
  isShuffled: false,
  shuffleSeed: 1,
  activePack: 1,
  activeLessonId: 'ders-1',
};

function loadProgress(): ProgressMap {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(STORAGE_PROGRESS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, { status?: string; seen?: number; wrong?: number; updatedAt?: number }>;
    if (!parsed || typeof parsed !== 'object') return {};
    const normalized: ProgressMap = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (!v) continue;
      const st: MasteryStatus =
        v.status === 'known' ? 'known' : v.status === 'learning' || v.status === 'review' ? 'learning' : 'new';
      normalized[k] = {
        status: st,
        seen: Number(v.seen) || 0,
        wrong: Number(v.wrong) || 0,
        updatedAt: Number(v.updatedAt) || 0,
      };
    }
    return normalized;
  } catch {
    return {};
  }
}

function loadPrefs(): DrMacPreferences {
  if (typeof window === 'undefined') return DEFAULT_PREFS;
  try {
    const raw = localStorage.getItem(STORAGE_PREFS_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<DrMacPreferences>;
    return {
      direction: parsed.direction === 'tr-en' ? 'tr-en' : 'en-tr',
      autoSpeak: typeof parsed.autoSpeak === 'boolean' ? parsed.autoSpeak : true,
      showVisuals: typeof parsed.showVisuals === 'boolean' ? parsed.showVisuals : true,
      voiceSpeed: parsed.voiceSpeed === 'normal' ? 'normal' : 'slow',
      autoSpeedSec:
        parsed.autoSpeedSec === 3 || parsed.autoSpeedSec === 5 || parsed.autoSpeedSec === 8
          ? parsed.autoSpeedSec
          : 5,
      isShuffled: typeof parsed.isShuffled === 'boolean' ? parsed.isShuffled : false,
      shuffleSeed:
        typeof parsed.shuffleSeed === 'number' && parsed.shuffleSeed > 0
          ? parsed.shuffleSeed
          : 1,
      activePack:
        typeof parsed.activePack === 'number' && parsed.activePack >= 0
          ? parsed.activePack
          : 1,
      activeLessonId:
        parsed.activeLessonId === null
          ? null
          : typeof parsed.activeLessonId === 'string' && parsed.activeLessonId.trim()
          ? parsed.activeLessonId
          : 'ders-1',
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

function seededShuffle<T>(items: T[], seed: number): T[] {
  const arr = [...items];
  let s = (seed || 1) >>> 0;
  const nextRand = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(nextRand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const CATEGORY_ORDER: ('tumu' | DrMacWordCategory)[] = [
  'tumu',
  'fiil',
  'isim',
  'sifat',
  'zarf',
  'zamir-edat',
  'ifade',
];

function withBaseUrl(relativePath: string): string {
  const base =
    typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL
      ? import.meta.env.BASE_URL
      : '/';
  const cleanBase = base.endsWith('/') ? base : `${base}/`;
  const cleanPath = relativePath.replace(/^\/+/, '');
  return `${cleanBase}${cleanPath}`;
}

function cleanEnglishForSpeech(raw: string): string {
  return raw
    .replace(/\([^)]*\)/g, ' ')
    .replace(/\s*\/\s*/g, ', ')
    .replace(/\.{2,}/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function pickFluentEnglishVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  const enVoices = voices.filter((v) => /^en([-_]|$)/i.test(v.lang));
  if (!enVoices.length) return null;

  const preferredPatterns = [
    /google us english/i,
    /samantha/i,
    /ava|allison|nicky|aria|jenny|guy/i,
    /google uk english/i,
    /karen|daniel|moira|tessa/i,
    /natural|neural|enhanced|premium/i,
  ];
  for (const rx of preferredPatterns) {
    const match = enVoices.find((v) => rx.test(v.name));
    if (match) return match;
  }
  return enVoices.find((v) => /^en[-_]US/i.test(v.lang)) || enVoices[0];
}

interface DrMacAudioIndex {
  version: number;
  count: number;
  normal: Record<string, [number, number]>;
  slow: Record<string, [number, number]>;
}

let drMacAudioIndexCache: DrMacAudioIndex | null = null;
let drMacAudioIndexPromise: Promise<DrMacAudioIndex | null> | null = null;
const drMacAudioPackCache: Partial<Record<VoiceSpeed, ArrayBuffer>> = {};
const drMacAudioPackPromises: Partial<Record<VoiceSpeed, Promise<ArrayBuffer | null>>> = {};

async function loadDrMacAudioIndex(): Promise<DrMacAudioIndex | null> {
  if (drMacAudioIndexCache) return drMacAudioIndexCache;
  if (drMacAudioIndexPromise) return drMacAudioIndexPromise;

  drMacAudioIndexPromise = fetch(withBaseUrl('audio/drmac-index.json'))
    .then(async (res) => {
      const ct = (res.headers.get('content-type') || '').toLowerCase();
      if (!res.ok || ct.includes('text/html')) return null;
      const data = (await res.json()) as DrMacAudioIndex;
      if (!data || typeof data !== 'object' || !data.normal || !data.slow) return null;
      drMacAudioIndexCache = data;
      return data;
    })
    .catch(() => null)
    .finally(() => {
      drMacAudioIndexPromise = null;
    });

  return drMacAudioIndexPromise;
}

async function loadDrMacAudioPack(speed: VoiceSpeed): Promise<ArrayBuffer | null> {
  const existing = drMacAudioPackCache[speed];
  if (existing) return existing;
  const inflight = drMacAudioPackPromises[speed];
  if (inflight) return inflight;

  const promise = fetch(withBaseUrl(`audio/drmac-${speed}.pack.mp3`))
    .then(async (res) => {
      const ct = (res.headers.get('content-type') || '').toLowerCase();
      if (!res.ok || ct.includes('text/html')) return null;
      const buf = await res.arrayBuffer();
      if (buf.byteLength < 1024) return null;
      drMacAudioPackCache[speed] = buf;
      return buf;
    })
    .catch(() => null)
    .finally(() => {
      delete drMacAudioPackPromises[speed];
    });

  drMacAudioPackPromises[speed] = promise;
  return promise;
}

const drMacDecodedBuffers = new Map<string, AudioBuffer>();

interface DrMacVocabStudioProps {
  onLock: () => void;
}

export function DrMacVocabStudio({ onLock }: DrMacVocabStudioProps) {
  const [store, setStore] = useState<DrMacVectorStore | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [mode, setMode] = useState<StudyMode>('kart');
  const [scope, setScope] = useState<DeckScope>('tumu');
  const [selectedCategory, setSelectedCategory] = useState<'tumu' | DrMacWordCategory>('tumu');
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);

  const [progress, setProgress] = useState<ProgressMap>(() => loadProgress());
  const [prefs, setPrefs] = useState<DrMacPreferences>(() => loadPrefs());

  // Flashcard fluid state
  const [cardIndex, setCardIndex] = useState<number>(0);
  const [isRevealed, setIsRevealed] = useState<boolean>(false);
  const [glideDir, setGlideDir] = useState<'none' | 'next' | 'prev'>('none');
  const [sessionStreak, setSessionStreak] = useState<number>(0);
  const [confirmReset, setConfirmReset] = useState<boolean>(false);

  // Auto-flow cinema state
  const [autoRunning, setAutoRunning] = useState<boolean>(false);
  const [autoPhase, setAutoPhase] = useState<'prompt' | 'reveal'>('prompt');
  const [autoTickPct, setAutoTickPct] = useState<number>(0);
  const [autoRunSeq, setAutoRunSeq] = useState<number>(0);

  // Quiz state
  const [quizIndex, setQuizIndex] = useState<number>(0);
  const [quizSeed, setQuizSeed] = useState<number>(23);
  const [quizPickedId, setQuizPickedId] = useState<string | null>(null);
  const [quizCorrect, setQuizCorrect] = useState<number>(0);
  const [quizTotal, setQuizTotal] = useState<number>(0);

  // Lexicon search & self-check state
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [lexiconLetter, setLexiconLetter] = useState<string>('Tümü');
  const [lexiconScope, setLexiconScope] = useState<'ders' | 'tumu'>('ders');
  const [hideMeanings, setHideMeanings] = useState<boolean>(false);
  const [revealedRowIds, setRevealedRowIds] = useState<Record<string, boolean>>({});

  // Fluent static MP3 audio state (GitHub Pages CDN + Web Audio unlock + persistent audio element)
  const [speakingSpeed, setSpeakingSpeed] = useState<VoiceSpeed | null>(null);
  const [loadingVoiceSpeed, setLoadingVoiceSpeed] = useState<VoiceSpeed | null>(null);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const audioCacheRef = useRef<Map<string, string>>(new Map());
  const audioInflightRef = useRef<Map<string, Promise<string | null>>>(new Map());
  const apiTtsUnavailableRef = useRef<boolean>(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const activeBufferSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const audioElementRef = useRef<HTMLAudioElement | null>(null);
  const ttsAbortRef = useRef<AbortController | null>(null);
  const playNonceRef = useRef<number>(0);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const unlockAudioSession = useCallback(() => {
    if (typeof window === 'undefined') return;
    try {
      const AudioCtxCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtxCtor) {
        if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
          audioCtxRef.current = new AudioCtxCtor();
        }
        const ctx = audioCtxRef.current;
        if (ctx.state === 'suspended') {
          void ctx.resume().catch(() => {});
        }
        // Play a 1-sample silent buffer synchronously inside user gesture to permanently unlock iOS/Safari timers
        const silent = ctx.createBuffer(1, 1, 22050);
        const src = ctx.createBufferSource();
        src.buffer = silent;
        src.connect(ctx.destination);
        src.start(0);
      }
    } catch {
      // ignore unlock errors
    }
    if (!audioElementRef.current) {
      try {
        const el = new Audio();
        el.preload = 'auto';
        audioElementRef.current = el;
      } catch {
        // ignore
      }
    }
  }, []);

  const stopActiveAudio = useCallback(() => {
    playNonceRef.current += 1;
    if (ttsAbortRef.current) {
      ttsAbortRef.current.abort();
      ttsAbortRef.current = null;
    }
    if (activeBufferSourceRef.current) {
      try {
        activeBufferSourceRef.current.onended = null;
        activeBufferSourceRef.current.stop();
        activeBufferSourceRef.current.disconnect();
      } catch {
        // ignore
      }
      activeBufferSourceRef.current = null;
    }
    if (audioElementRef.current) {
      try {
        audioElementRef.current.onplay = null;
        audioElementRef.current.onended = null;
        audioElementRef.current.onerror = null;
        audioElementRef.current.pause();
        audioElementRef.current.currentTime = 0;
      } catch {
        // ignore
      }
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
    setSpeakingSpeed(null);
    setLoadingVoiceSpeed(null);
  }, []);

  // Unlock Web Audio on first user interaction inside the studio so auto-flow timers play reliably everywhere
  useEffect(() => {
    const onFirstGesture = () => {
      unlockAudioSession();
    };
    window.addEventListener('pointerdown', onFirstGesture, { passive: true, once: true });
    window.addEventListener('keydown', onFirstGesture, { passive: true, once: true });
    return () => {
      window.removeEventListener('pointerdown', onFirstGesture);
      window.removeEventListener('keydown', onFirstGesture);
    };
  }, [unlockAudioSession]);

  // Lock background scroll while full-screen studio is open & clean up audio blobs on unmount
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const cacheMap = audioCacheRef.current;
    return () => {
      document.body.style.overflow = prevOverflow;
      stopActiveAudio();
      for (const url of cacheMap.values()) {
        URL.revokeObjectURL(url);
      }
      cacheMap.clear();
    };
  }, [stopActiveAudio]);

  // Load vector store
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    loadDrMacVectorStore()
      .then((data) => {
        if (!cancelled) {
          setStore(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Kelime vektör bankası yüklenemedi.');
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Persist
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PROGRESS_KEY, JSON.stringify(progress));
    } catch {
      // ignore
    }
  }, [progress]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PREFS_KEY, JSON.stringify(prefs));
    } catch {
      // ignore
    }
  }, [prefs]);

  // Lookup map from English word/speakText -> static MP3 word ID (dm-001 .. dm-503)
  const wordIdByText = useMemo(() => {
    const map = new Map<string, string>();
    if (!store) return map;
    for (const w of store.words) {
      const speakKey = w.speakText.trim().toLowerCase();
      const enKey = w.en.trim().toLowerCase();
      if (speakKey && !map.has(speakKey)) map.set(speakKey, w.id);
      if (enKey && !map.has(enKey)) map.set(enKey, w.id);
    }
    return map;
  }, [store]);

  const fetchRealVoiceUrl = useCallback(
    async (text: string, speed: VoiceSpeed, wordId?: string): Promise<string | null> => {
      const clean = text.trim();
      const resolvedId = wordId || wordIdByText.get(clean.toLowerCase());
      const cacheKey = `${speed}:${resolvedId || clean.toLowerCase()}`;

      const cached = audioCacheRef.current.get(cacheKey);
      if (cached) return cached;

      const inflight = audioInflightRef.current.get(cacheKey);
      if (inflight) return inflight;

      const loader = (async (): Promise<string | null> => {
        // Tier 1 (Primary — Packed static GitHub Pages MP3 bundle): 1 single fetch for all 503 words, 0ms slicing
        if (resolvedId) {
          try {
            const [audioIndex, packBuffer] = await Promise.all([
              loadDrMacAudioIndex(),
              loadDrMacAudioPack(speed),
            ]);
            const range = audioIndex?.[speed]?.[resolvedId];
            if (range && packBuffer) {
              const [offset, length] = range;
              if (offset >= 0 && length > 128 && offset + length <= packBuffer.byteLength) {
                const slice = packBuffer.slice(offset, offset + length);
                const blob = new Blob([slice], { type: 'audio/mpeg' });
                const objectUrl = URL.createObjectURL(blob);
                audioCacheRef.current.set(cacheKey, objectUrl);
                return objectUrl;
              }
            }
          } catch {
            // Fall through to secondary tier
          }
        }

        // Tier 2 (Optional dev server API fallback if available)
        if (!apiTtsUnavailableRef.current) {
          try {
            const res = await fetch('/api/drmac/tts', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ text: clean, speed }),
            });
            const contentType = (res.headers.get('content-type') || '').toLowerCase();
            if (res.status === 404 || res.status === 405 || contentType.includes('text/html')) {
              apiTtsUnavailableRef.current = true;
            } else if (res.ok) {
              const blob = await res.blob();
              if (blob.size > 256) {
                const objectUrl = URL.createObjectURL(blob);
                audioCacheRef.current.set(cacheKey, objectUrl);
                return objectUrl;
              }
            }
          } catch {
            apiTtsUnavailableRef.current = true;
          }
        }

        return null;
      })();

      audioInflightRef.current.set(cacheKey, loader);
      try {
        return await loader;
      } finally {
        audioInflightRef.current.delete(cacheKey);
      }
    },
    [wordIdByText]
  );

  const speakWithBrowserFallback = useCallback(
    (text: string, speed: VoiceSpeed, nonce: number): boolean => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
      const clean = cleanEnglishForSpeech(text);
      if (!clean) return false;
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(clean);
        utter.lang = 'en-US';
        const voice = pickFluentEnglishVoice();
        if (voice) utter.voice = voice;
        utter.rate = speed === 'slow' ? 0.68 : 0.96;
        utter.pitch = 1.0;
        utter.onstart = () => {
          if (playNonceRef.current !== nonce) return;
          setLoadingVoiceSpeed(null);
          setSpeakingSpeed(speed);
        };
        utter.onend = () => {
          if (playNonceRef.current !== nonce) return;
          setSpeakingSpeed(null);
          setLoadingVoiceSpeed(null);
        };
        utter.onerror = () => {
          if (playNonceRef.current !== nonce) return;
          setSpeakingSpeed(null);
          setLoadingVoiceSpeed(null);
        };
        window.speechSynthesis.speak(utter);
        return true;
      } catch {
        return false;
      }
    },
    []
  );

  const playSliceWithAudioContext = useCallback(
    async (speed: VoiceSpeed, resolvedId: string, nonce: number): Promise<boolean> => {
      if (typeof window === 'undefined') return false;
      try {
        const AudioCtxCtor =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtxCtor) return false;
        if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
          audioCtxRef.current = new AudioCtxCtor();
        }
        const ctx = audioCtxRef.current;
        if (ctx.state === 'suspended') {
          await ctx.resume().catch(() => {});
        }
        if (ctx.state !== 'running') return false;

        const bufKey = `${speed}:${resolvedId}`;
        let audioBuffer = drMacDecodedBuffers.get(bufKey);
        if (!audioBuffer) {
          const [audioIndex, packBuffer] = await Promise.all([
            loadDrMacAudioIndex(),
            loadDrMacAudioPack(speed),
          ]);
          if (playNonceRef.current !== nonce) return true;
          const range = audioIndex?.[speed]?.[resolvedId];
          if (!range || !packBuffer) return false;
          const [offset, length] = range;
          if (offset < 0 || length <= 128 || offset + length > packBuffer.byteLength) return false;
          const sliceCopy = packBuffer.slice(offset, offset + length);
          audioBuffer = await ctx.decodeAudioData(sliceCopy);
          if (drMacDecodedBuffers.size > 260) {
            const firstKey = drMacDecodedBuffers.keys().next().value;
            if (firstKey) drMacDecodedBuffers.delete(firstKey);
          }
          drMacDecodedBuffers.set(bufKey, audioBuffer);
        }

        if (playNonceRef.current !== nonce) return true;

        const source = ctx.createBufferSource();
        source.buffer = audioBuffer;
        // Slow pack is already studio-slow (0.24x); 0.94x keeps clarity crisp with natural pitch
        source.playbackRate.value = speed === 'slow' ? 0.94 : 1.0;
        source.connect(ctx.destination);
        activeBufferSourceRef.current = source;

        setLoadingVoiceSpeed(null);
        setSpeakingSpeed(speed);

        source.onended = () => {
          if (activeBufferSourceRef.current === source) {
            activeBufferSourceRef.current = null;
          }
          if (playNonceRef.current !== nonce) return;
          setSpeakingSpeed(null);
          setLoadingVoiceSpeed(null);
        };

        source.start(0);
        return true;
      } catch {
        return false;
      }
    },
    []
  );

  const speakEnglish = useCallback(
    async (text: string, speed: VoiceSpeed = prefs.voiceSpeed, wordId?: string) => {
      if (typeof window === 'undefined' || !text.trim()) return;
      stopActiveAudio();
      const nonce = playNonceRef.current;
      const controller = new AbortController();
      ttsAbortRef.current = controller;
      setVoiceError(null);

      const resolvedId = wordId || wordIdByText.get(text.trim().toLowerCase());
      const cacheKey = `${speed}:${resolvedId || text.trim().toLowerCase()}`;
      const isAlreadyCached =
        audioCacheRef.current.has(cacheKey) ||
        (resolvedId ? drMacDecodedBuffers.has(`${speed}:${resolvedId}`) : false);
      if (!isAlreadyCached) {
        setLoadingVoiceSpeed(speed);
      }

      // Primary path: unlocked Web Audio API (immune to iOS/Safari/Chrome timer autoplay blocks in Akış)
      if (resolvedId) {
        const playedViaWebAudio = await playSliceWithAudioContext(speed, resolvedId, nonce);
        if (playedViaWebAudio || playNonceRef.current !== nonce) {
          return;
        }
      }

      try {
        const objectUrl = await fetchRealVoiceUrl(text, speed, resolvedId);
        if (playNonceRef.current !== nonce) return;

        if (!objectUrl) {
          const started = speakWithBrowserFallback(text, speed, nonce);
          if (!started) {
            setLoadingVoiceSpeed(null);
            setVoiceError('Ses dosyası oynatılamadı.');
          }
          return;
        }

        // Reuse one persistent HTMLAudioElement so mobile browsers preserve playback permission
        const audio = (audioElementRef.current || new Audio()) as HTMLAudioElement & {
          preservesPitch?: boolean;
          webkitPreservesPitch?: boolean;
          mozPreservesPitch?: boolean;
        };
        audioElementRef.current = audio;
        audio.preload = 'auto';
        audio.src = objectUrl;
        audio.preservesPitch = true;
        audio.webkitPreservesPitch = true;
        audio.mozPreservesPitch = true;
        audio.playbackRate = speed === 'slow' ? 0.86 : 1.0;

        audio.onplay = () => {
          if (playNonceRef.current !== nonce) return;
          setLoadingVoiceSpeed(null);
          setSpeakingSpeed(speed);
        };
        audio.onended = () => {
          if (playNonceRef.current !== nonce) return;
          setSpeakingSpeed(null);
          setLoadingVoiceSpeed(null);
        };
        audio.onerror = () => {
          if (playNonceRef.current !== nonce) return;
          setSpeakingSpeed(null);
          setLoadingVoiceSpeed(null);
          const started = speakWithBrowserFallback(text, speed, nonce);
          if (!started) {
            setVoiceError('Ses dosyası oynatılamadı.');
          }
        };

        await audio.play();
      } catch (err) {
        if (controller.signal.aborted || playNonceRef.current !== nonce) return;
        setSpeakingSpeed(null);
        setLoadingVoiceSpeed(null);
        // Ignore browser autoplay policy blocks on automatic entry before first user gesture
        if (err instanceof DOMException && err.name === 'NotAllowedError') {
          return;
        }
        const started = speakWithBrowserFallback(text, speed, nonce);
        if (!started) {
          setVoiceError(err instanceof Error ? err.message : 'Ses oynatılamadı.');
        }
      }
    },
    [
      prefs.voiceSpeed,
      wordIdByText,
      stopActiveAudio,
      playSliceWithAudioContext,
      fetchRealVoiceUrl,
      speakWithBrowserFallback,
    ]
  );

  const getWordStatus = useCallback(
    (id: string): MasteryStatus => progress[id]?.status || 'new',
    [progress]
  );

  // Lessons (1. Ders, ...)
  const lessons = useMemo<DrMacLesson[]>(() => store?.lessons || [], [store]);

  const activeLesson = useMemo<DrMacLesson | null>(() => {
    if (!prefs.activeLessonId || lessons.length === 0) return null;
    return lessons.find((l) => l.id === prefs.activeLessonId) || null;
  }, [lessons, prefs.activeLessonId]);

  const activeLessonWords = useMemo<DrMacWordEntry[]>(() => {
    if (!store || !activeLesson) return [];
    return getDrMacLessonWords(store, activeLesson);
  }, [store, activeLesson]);

  const lessonSummaries = useMemo(() => {
    if (!store) return [];
    return lessons.map((lesson) => {
      const words = getDrMacLessonWords(store, lesson);
      let known = 0;
      let learning = 0;
      for (const w of words) {
        const st = progress[w.id]?.status || 'new';
        if (st === 'known') known++;
        else if (st === 'learning') learning++;
      }
      return {
        lesson,
        count: words.length,
        known,
        learning,
        remaining: Math.max(0, words.length - known),
        pct: words.length > 0 ? Math.round((known / words.length) * 100) : 0,
      };
    });
  }, [store, lessons, progress]);

  // Build 1. Kur 25-word learning packs (Tur 1 .. Tur 21)
  const packs = useMemo(() => {
    if (!store) return [];
    const totalPacks = Math.ceil(store.words.length / PACK_SIZE);
    return Array.from({ length: totalPacks }, (_, idx) => {
      const start = idx * PACK_SIZE;
      const slice = store.words.slice(start, start + PACK_SIZE);
      const firstLetter = slice[0]?.letter || 'A';
      const lastLetter = slice[slice.length - 1]?.letter || firstLetter;
      const rangeLabel = firstLetter === lastLetter ? firstLetter : `${firstLetter}–${lastLetter}`;
      let known = 0;
      let learning = 0;
      for (const w of slice) {
        const st = progress[w.id]?.status || 'new';
        if (st === 'known') known++;
        else if (st === 'learning') learning++;
      }
      return {
        packNo: idx + 1,
        rangeLabel,
        count: slice.length,
        known,
        learning,
        pct: slice.length > 0 ? Math.round((known / slice.length) * 100) : 0,
      };
    });
  }, [store, progress]);

  const activePackMeta = useMemo(
    () => (!activeLesson && prefs.activePack > 0 ? packs.find((p) => p.packNo === prefs.activePack) || null : null),
    [activeLesson, packs, prefs.activePack]
  );

  // Global mastery metrics
  const stats = useMemo(() => {
    const total = store?.words.length || 0;
    let known = 0;
    let learning = 0;
    if (store) {
      for (const w of store.words) {
        const st = progress[w.id]?.status || 'new';
        if (st === 'known') known++;
        else if (st === 'learning') learning++;
      }
    }
    const remaining = Math.max(0, total - known);
    const pct = total > 0 ? Math.round((known / total) * 100) : 0;
    return { total, known, learning, remaining, pct };
  }, [store, progress]);

  // Scoped metrics (active lesson if in a lesson, otherwise active 1. Kur stats)
  const activeStats = useMemo(() => {
    if (!activeLesson) return stats;
    const total = activeLessonWords.length;
    let known = 0;
    let learning = 0;
    for (const w of activeLessonWords) {
      const st = progress[w.id]?.status || 'new';
      if (st === 'known') known++;
      else if (st === 'learning') learning++;
    }
    const remaining = Math.max(0, total - known);
    const pct = total > 0 ? Math.round((known / total) * 100) : 0;
    return { total, known, learning, remaining, pct };
  }, [activeLesson, activeLessonWords, progress, stats]);

  // Active study deck
  const activeDeck = useMemo<DrMacWordEntry[]>(() => {
    if (!store) return [];
    let base: DrMacWordEntry[];
    if (activeLesson) {
      base = activeLessonWords;
    } else if (prefs.activePack > 0) {
      const start = (prefs.activePack - 1) * PACK_SIZE;
      base = store.words.slice(start, start + PACK_SIZE);
    } else {
      base = store.words;
    }

    let list = base.filter((w) => {
      if (selectedCategory !== 'tumu' && w.category !== selectedCategory) return false;
      const st = progress[w.id]?.status || 'new';
      if (scope === 'kalan') return st !== 'known';
      if (scope === 'tekrar') return st === 'learning';
      if (scope === 'ezberlenen') return st === 'known';
      return true;
    });

    if (prefs.isShuffled) {
      list = seededShuffle(list, prefs.shuffleSeed);
    }
    return list;
  }, [
    store,
    activeLesson,
    activeLessonWords,
    prefs.activePack,
    prefs.isShuffled,
    prefs.shuffleSeed,
    scope,
    selectedCategory,
    progress,
  ]);

  const safeCardIndex = activeDeck.length === 0 ? 0 : Math.min(cardIndex, activeDeck.length - 1);
  const currentWord = activeDeck[safeCardIndex] || null;

  const safeQuizIndex = activeDeck.length === 0 ? 0 : quizIndex % activeDeck.length;
  const currentQuizWord = activeDeck[safeQuizIndex] || null;

  // Lesson opposite-pair anchor (e.g. near <-> far, happy <-> angry)
  const oppositeWord = useMemo(() => {
    if (!store || !activeLesson || !currentWord) return null;
    return getLessonOppositeWord(store, activeLesson, currentWord.id);
  }, [store, activeLesson, currentWord]);

  // Compact vector-related words (prefer same-lesson words when in a lesson, excluding oppositeWord)
  const relatedWords = useMemo(() => {
    if (!store || !currentWord) return [];
    const raw = findRelatedDrMacWords(store, currentWord, 8).filter(
      (r) => !oppositeWord || r.word.id !== oppositeWord.id
    );
    if (activeLesson) {
      const lessonIdSet = new Set(activeLesson.wordIds);
      const inLesson = raw.filter((r) => lessonIdSet.has(r.word.id));
      const outside = raw.filter((r) => !lessonIdSet.has(r.word.id));
      return [...inLesson, ...outside].slice(0, 3);
    }
    return raw.slice(0, 3);
  }, [store, currentWord, activeLesson, oppositeWord]);

  // Quiz choices (lesson-scoped distractors when studying a lesson)
  const quizChoices = useMemo(() => {
    if (!store || !currentQuizWord) return [];
    return buildSmartQuizOptions(
      store,
      currentQuizWord,
      quizSeed + safeQuizIndex * 29,
      activeLesson ? activeLessonWords : undefined
    );
  }, [store, currentQuizWord, quizSeed, safeQuizIndex, activeLesson, activeLessonWords]);

  // Lexicon vector search (active lesson in exact table order OR full 1. Kur)
  const lexiconItems = useMemo(() => {
    if (!store) return [];
    const trimmed = searchQuery.trim();
    const showLessonOnly = Boolean(activeLesson && lexiconScope === 'ders');

    if (trimmed) {
      const hits = searchDrMacVectors(store, trimmed, 60).map((h) => h.word);
      const lessonSet = showLessonOnly && activeLesson ? new Set(activeLesson.wordIds) : null;
      return hits.filter((w) => {
        if (lessonSet && !lessonSet.has(w.id)) return false;
        if (!showLessonOnly && lexiconLetter !== 'Tümü' && w.letter !== lexiconLetter) return false;
        return true;
      });
    }

    const base = showLessonOnly ? activeLessonWords : store.words;
    return base.filter((w) => {
      if (!showLessonOnly && lexiconLetter !== 'Tümü' && w.letter !== lexiconLetter) return false;
      const st = progress[w.id]?.status || 'new';
      if (scope === 'kalan') return st !== 'known';
      if (scope === 'tekrar') return st === 'learning';
      if (scope === 'ezberlenen') return st === 'known';
      return true;
    });
  }, [store, activeLesson, activeLessonWords, lexiconScope, searchQuery, lexiconLetter, scope, progress]);

  // Gentle auto-speak on new card in EN->TR using selected voice speed (0.3x or 1x)
  const lastSpokenRef = useRef<string>('');
  useEffect(() => {
    if (mode !== 'kart' || !currentWord || !prefs.autoSpeak) return;
    if (prefs.direction === 'en-tr') {
      const key = `${currentWord.id}:${safeCardIndex}:${prefs.voiceSpeed}`;
      if (lastSpokenRef.current !== key) {
        lastSpokenRef.current = key;
        void speakEnglish(currentWord.speakText, prefs.voiceSpeed, currentWord.id);
      }
    }
  }, [mode, currentWord, safeCardIndex, prefs.autoSpeak, prefs.direction, prefs.voiceSpeed, speakEnglish]);

  useEffect(() => {
    if (mode !== 'kart' || !currentWord || !prefs.autoSpeak) return;
    if (prefs.direction === 'tr-en' && isRevealed) {
      void speakEnglish(currentWord.speakText, prefs.voiceSpeed, currentWord.id);
    }
  }, [mode, currentWord, isRevealed, prefs.autoSpeak, prefs.direction, prefs.voiceSpeed, speakEnglish]);

  // Warm up packed audio bundles once so all 503 words play with instant 0ms latency
  useEffect(() => {
    if (!store) return;
    const altSpeed: VoiceSpeed = prefs.voiceSpeed === 'slow' ? 'normal' : 'slow';
    const primaryTimer = window.setTimeout(() => {
      void loadDrMacAudioIndex();
      void loadDrMacAudioPack(prefs.voiceSpeed);
    }, 100);
    const secondaryTimer = window.setTimeout(() => {
      void loadDrMacAudioPack(altSpeed);
    }, 1200);
    return () => {
      window.clearTimeout(primaryTimer);
      window.clearTimeout(secondaryTimer);
    };
  }, [store, prefs.voiceSpeed]);

  // Clear subtle glide animation
  useEffect(() => {
    if (glideDir === 'none') return;
    const t = window.setTimeout(() => setGlideDir('none'), 180);
    return () => window.clearTimeout(t);
  }, [glideDir]);

  const markWordStatus = useCallback((wordId: string, nextStatus: MasteryStatus, wasWrong = false) => {
    setProgress((prev) => {
      const existing = prev[wordId] || { status: 'new', seen: 0, wrong: 0, updatedAt: 0 };
      return {
        ...prev,
        [wordId]: {
          status: nextStatus,
          seen: existing.seen + 1,
          wrong: existing.wrong + (wasWrong ? 1 : 0),
          updatedAt: Date.now(),
        },
      };
    });
  }, []);

  const goNextCard = useCallback(() => {
    if (activeDeck.length === 0) return;
    setGlideDir('next');
    setIsRevealed(false);
    setCardIndex((prev) => (prev + 1) % activeDeck.length);
  }, [activeDeck.length]);

  const goPrevCard = useCallback(() => {
    if (activeDeck.length === 0) return;
    setGlideDir('prev');
    setIsRevealed(false);
    setCardIndex((prev) => (prev - 1 + activeDeck.length) % activeDeck.length);
  }, [activeDeck.length]);

  const handleRateCard = useCallback(
    (rating: 'learning' | 'known') => {
      if (!currentWord) return;
      const willDrop =
        (scope === 'kalan' && rating === 'known') ||
        (scope === 'tekrar' && rating === 'known') ||
        (scope === 'ezberlenen' && rating !== 'known');

      markWordStatus(currentWord.id, rating, rating === 'learning');
      setSessionStreak((s) => (rating === 'known' ? s + 1 : 0));
      setGlideDir('next');
      setIsRevealed(false);
      if (!willDrop && activeDeck.length > 0) {
        setCardIndex((prev) => (prev + 1) % activeDeck.length);
      }
    },
    [currentWord, scope, markWordStatus, activeDeck.length]
  );

  // Auto-flow voice trigger: speaks cleanly whenever card changes (both auto-running and manual next/prev)
  const lastAkisSpokenRef = useRef<string>('');
  useEffect(() => {
    if (mode !== 'akis' || !prefs.autoSpeak) {
      lastAkisSpokenRef.current = '';
      return;
    }
    if (!currentWord) return;
    const shouldSpeak =
      (prefs.direction === 'en-tr' && autoPhase === 'prompt') ||
      (prefs.direction === 'tr-en' && autoPhase === 'reveal');
    if (!shouldSpeak) return;

    const key = `${currentWord.id}:${safeCardIndex}:${autoPhase}:${prefs.voiceSpeed}:${autoRunSeq}`;
    if (lastAkisSpokenRef.current !== key) {
      lastAkisSpokenRef.current = key;
      void speakEnglish(currentWord.speakText, prefs.voiceSpeed, currentWord.id);
    }
  }, [
    mode,
    currentWord,
    safeCardIndex,
    autoPhase,
    autoRunSeq,
    prefs.autoSpeak,
    prefs.direction,
    prefs.voiceSpeed,
    speakEnglish,
  ]);

  // Auto-flow timer loop
  useEffect(() => {
    if (mode !== 'akis' || !autoRunning || !currentWord) {
      setAutoTickPct(0);
      return;
    }

    const phaseMs = prefs.autoSpeedSec * 1000;
    const startedAt = Date.now();
    setAutoTickPct(0);

    const intervalId = window.setInterval(() => {
      const elapsed = Date.now() - startedAt;
      setAutoTickPct(Math.min(100, (elapsed / phaseMs) * 100));
      if (elapsed >= phaseMs) {
        window.clearInterval(intervalId);
        if (autoPhase === 'prompt') {
          setAutoPhase('reveal');
        } else {
          setAutoPhase('prompt');
          setCardIndex((prev) => (activeDeck.length > 0 ? (prev + 1) % activeDeck.length : 0));
        }
      }
    }, 55);

    return () => window.clearInterval(intervalId);
  }, [mode, autoRunning, autoPhase, currentWord, prefs.autoSpeedSec, activeDeck.length]);

  // Quiz selection
  const handleSelectQuizOption = useCallback(
    (option: DrMacWordEntry) => {
      if (!currentQuizWord || quizPickedId !== null) return;
      setQuizPickedId(option.id);
      const isCorrect = option.id === currentQuizWord.id;
      setQuizTotal((n) => n + 1);
      if (isCorrect) {
        setQuizCorrect((n) => n + 1);
        markWordStatus(currentQuizWord.id, 'known', false);
      } else {
        markWordStatus(currentQuizWord.id, 'learning', true);
      }
      if (prefs.autoSpeak) {
        void speakEnglish(currentQuizWord.speakText, prefs.voiceSpeed, currentQuizWord.id);
      }
    },
    [currentQuizWord, quizPickedId, markWordStatus, prefs.autoSpeak, prefs.voiceSpeed, speakEnglish]
  );

  const handleNextQuiz = useCallback(() => {
    setQuizPickedId(null);
    setQuizIndex((prev) => prev + 1);
    setQuizSeed((s) => s + 11);
  }, []);

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (drawerOpen) {
        if (e.key === 'Escape') setDrawerOpen(false);
        return;
      }
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      ) {
        return;
      }

      if (mode === 'kart' && currentWord) {
        if (e.code === 'Space' || e.key === 'Enter') {
          e.preventDefault();
          setIsRevealed((r) => !r);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          goNextCard();
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          goPrevCard();
        } else if (e.key.toLowerCase() === 's') {
          e.preventDefault();
          void speakEnglish(currentWord.speakText, prefs.voiceSpeed, currentWord.id);
        } else if (isRevealed && e.key === '1') {
          e.preventDefault();
          handleRateCard('learning');
        } else if (isRevealed && (e.key === '2' || e.key === '3')) {
          e.preventDefault();
          handleRateCard('known');
        }
      } else if (mode === 'akis') {
        if (e.code === 'Space') {
          e.preventDefault();
          setAutoRunning((r) => !r);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          setAutoPhase('prompt');
          goNextCard();
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          setAutoPhase('prompt');
          goPrevCard();
        }
      } else if (mode === 'test' && currentQuizWord) {
        if (quizPickedId === null && ['1', '2', '3', '4'].includes(e.key)) {
          const choice = quizChoices[Number(e.key) - 1];
          if (choice) {
            e.preventDefault();
            handleSelectQuizOption(choice);
          }
        } else if (quizPickedId !== null && (e.code === 'Space' || e.key === 'Enter' || e.key === 'ArrowRight')) {
          e.preventDefault();
          handleNextQuiz();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    drawerOpen,
    mode,
    currentWord,
    isRevealed,
    prefs.voiceSpeed,
    speakEnglish,
    goNextCard,
    goPrevCard,
    handleRateCard,
    currentQuizWord,
    quizPickedId,
    quizChoices,
    handleSelectQuizOption,
    handleNextQuiz,
  ]);

  // Smooth touch swipe on card
  const handleTouchStart = (e: TouchEvent) => {
    const touch = e.touches[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e: TouchEvent) => {
    if (!touchStartRef.current) return;
    const touch = e.changedTouches[0];
    if (!touch) return;
    const dx = touch.clientX - touchStartRef.current.x;
    const dy = touch.clientY - touchStartRef.current.y;
    touchStartRef.current = null;
    if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) goNextCard();
      else goPrevCard();
    }
  };

  const jumpToWord = useCallback(
    (word: DrMacWordEntry) => {
      if (!store) return;
      if (activeLesson) {
        const idxInLesson = activeLessonWords.findIndex((w) => w.id === word.id);
        if (idxInLesson >= 0) {
          setScope('tumu');
          setSelectedCategory('tumu');
          setPrefs((p) => ({ ...p, isShuffled: false }));
          setCardIndex(idxInLesson);
          setIsRevealed(false);
          setMode('kart');
          return;
        }
      }
      const globalIdx = store.words.findIndex((w) => w.id === word.id);
      if (globalIdx < 0) return;
      const packNo = Math.floor(globalIdx / PACK_SIZE) + 1;
      const idxInPack = globalIdx % PACK_SIZE;
      setScope('tumu');
      setSelectedCategory('tumu');
      setPrefs((p) => ({ ...p, activeLessonId: null, activePack: packNo, isShuffled: false }));
      setCardIndex(idxInPack);
      setIsRevealed(false);
      setMode('kart');
    },
    [store, activeLesson, activeLessonWords]
  );

  const selectLesson = (lessonId: string | null) => {
    setPrefs((p) => ({ ...p, activeLessonId: lessonId }));
    if (lessonId) setLexiconScope('ders');
    setScope('tumu');
    setSelectedCategory('tumu');
    setCardIndex(0);
    setQuizIndex(0);
    setQuizPickedId(null);
    setIsRevealed(false);
    setAutoPhase('prompt');
  };

  const selectPack = (packNo: number) => {
    setPrefs((p) => ({ ...p, activeLessonId: null, activePack: packNo }));
    setLexiconScope('tumu');
    setCardIndex(0);
    setQuizIndex(0);
    setQuizPickedId(null);
    setIsRevealed(false);
    setAutoPhase('prompt');
  };

  const handleResetProgress = () => {
    setProgress({});
    setSessionStreak(0);
    setQuizCorrect(0);
    setQuizTotal(0);
    setConfirmReset(false);
    try {
      localStorage.removeItem(STORAGE_PROGRESS_KEY);
    } catch {
      // ignore
    }
  };

  const promptText = (w: DrMacWordEntry) => (prefs.direction === 'en-tr' ? w.en : w.tr);
  const answerText = (w: DrMacWordEntry) => (prefs.direction === 'en-tr' ? w.tr : w.en);
  const currentStatus: MasteryStatus = currentWord ? getWordStatus(currentWord.id) : 'new';

  const deckProgressPct =
    activeDeck.length > 0 ? Math.round(((safeCardIndex + 1) / activeDeck.length) * 100) : 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Dr.Mac 1. Kur İngilizce Kelime Ezberleme"
      className="fixed inset-0 z-[70] flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 overflow-x-hidden"
    >
      {/* Ultra-Clean Editorial Header (3-Zone Contract) */}
      <header className="shrink-0 h-14 sm:h-16 px-4 sm:px-8 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/90 dark:bg-slate-950/90 backdrop-blur-md flex items-center justify-between gap-4">
        {/* Zone 1: Back + Wordmark */}
        <div className="flex items-center gap-3 min-w-0 shrink-0">
          <button
            type="button"
            onClick={() => {
              setAutoRunning(false);
              onLock();
            }}
            aria-label="Dersler ekranına dön"
            className="w-9 h-9 rounded-full flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <span className="font-display text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50 whitespace-nowrap shrink-0">
            {activeLesson ? `Dr.Mac · ${activeLesson.title}` : 'Dr.Mac · 1. Kur'}
          </span>
        </div>

        {/* Zone 2: Minimal Text Navigation (Underline Active State) */}
        <nav aria-label="Çalışma Modları" className="hidden md:flex items-center gap-7 h-full">
          {(
            [
              { id: 'kart', label: 'Ezber' },
              { id: 'akis', label: 'Akış' },
              { id: 'test', label: 'Test' },
              { id: 'sozluk', label: 'Sözlük' },
            ] as { id: StudyMode; label: string }[]
          ).map((item) => {
            const active = mode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setMode(item.id);
                  if (item.id !== 'akis') setAutoRunning(false);
                }}
                className={`relative h-full px-1 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 flex items-center ${
                  active
                    ? 'text-teal-700 dark:text-teal-400'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-teal-700 dark:bg-teal-400 rounded-full" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Quiet Action — Dersler & Turlar */}
        <div className="flex items-center gap-3 shrink-0">
          <span className="hidden sm:inline text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
            {activeStats.known} / {activeStats.total}
          </span>
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="min-h-[38px] px-3.5 rounded-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
            <span>
              {activeLesson
                ? activeLesson.title
                : activePackMeta
                ? `Tur ${activePackMeta.packNo}`
                : 'Tüm Kur'}
            </span>
          </button>
        </div>
      </header>

      {/* Mobile Clean Text Mode Strip */}
      <div className="md:hidden shrink-0 border-b border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-950 px-4">
        <div className="flex items-center justify-around">
          {(
            [
              { id: 'kart', label: 'Ezber' },
              { id: 'akis', label: 'Akış' },
              { id: 'test', label: 'Test' },
              { id: 'sozluk', label: 'Sözlük' },
            ] as { id: StudyMode; label: string }[]
          ).map((item) => {
            const active = mode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setMode(item.id);
                  if (item.id !== 'akis') setAutoRunning(false);
                }}
                className={`relative py-2.5 px-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'text-teal-700 dark:text-teal-400'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute bottom-0 left-1 right-1 h-0.5 bg-teal-700 dark:bg-teal-400 rounded-full" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Whisper-Thin Progress Thread */}
      {!loading && store && mode !== 'sozluk' && (
        <div className="shrink-0 h-[2px] w-full bg-slate-200/70 dark:bg-slate-800/70">
          <div
            className="h-full bg-teal-700 dark:bg-teal-400 transition-[width] duration-300"
            style={{ width: `${mode === 'akis' && autoRunning ? autoTickPct : deckProgressPct}%` }}
          />
        </div>
      )}

      {/* MAIN FLUID CANVAS */}
      <main className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden flex flex-col">
        {loading ? (
          <div className="flex-1 flex items-center justify-center p-8">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              1. Kur kelime destesi hazırlanıyor...
            </p>
          </div>
        ) : error || !store ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
            <p className="text-sm font-medium text-rose-700 dark:text-rose-300">
              {error || 'Kelime verisi yüklenemedi.'}
            </p>
            <button
              type="button"
              onClick={onLock}
              className="px-5 py-2.5 rounded-full bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-sm font-semibold"
            >
              Geri Dön
            </button>
          </div>
        ) : (
          <>
            {/* 1. EZBER (SERENE WIDE-SCREEN FOLIO) */}
            {mode === 'kart' && (
              <div className="flex-1 flex flex-col justify-between w-full max-w-5xl mx-auto px-4 sm:px-8 lg:px-12 py-5 sm:py-8">
                {/* Quiet Top Context Line */}
                <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
                  <div className="flex flex-wrap items-center gap-2 tabular-nums">
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {activeLesson
                        ? `${activeLesson.title} · ${activeLesson.subtitle}`
                        : activePackMeta
                        ? `1. Kur · Tur ${activePackMeta.packNo} (${activePackMeta.rangeLabel})`
                        : '1. Kur · Tüm Kelimeler'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {activeDeck.length > 0 ? `${safeCardIndex + 1} / ${activeDeck.length}` : '0 kelime'}
                    </span>
                    {activeLesson && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                          {activeStats.known}/{activeStats.total} ezberlendi
                        </span>
                      </>
                    )}
                    {scope !== 'tumu' && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-teal-700 dark:text-teal-400 font-semibold">
                          {scope === 'tekrar'
                            ? 'Tekrar Listesi'
                            : scope === 'kalan'
                            ? 'Kalanlar'
                            : 'Ezberlenenler'}
                        </span>
                      </>
                    )}
                    {sessionStreak >= 3 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                          {sessionStreak} seri
                        </span>
                      </>
                    )}
                  </div>

                  {/* Minimal Quick Switchers */}
                  <div className="flex items-center gap-4">
                    {activeLesson ? (
                      <button
                        type="button"
                        onClick={() => selectPack(1)}
                        className="font-medium text-slate-500 dark:text-slate-400 hover:text-teal-700 dark:hover:text-teal-400 transition-colors whitespace-nowrap"
                      >
                        1. Kur ({stats.total})
                      </button>
                    ) : lessons.length > 0 ? (
                      <button
                        type="button"
                        onClick={() => selectLesson(lessons[0].id)}
                        className="font-semibold text-teal-700 dark:text-teal-400 hover:underline transition-colors whitespace-nowrap"
                      >
                        {lessons[0].title} ({lessons[0].wordIds.length})
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => {
                        setPrefs((p) => ({
                          ...p,
                          direction: p.direction === 'en-tr' ? 'tr-en' : 'en-tr',
                        }));
                        setIsRevealed(false);
                      }}
                      className="inline-flex items-center gap-1.5 font-medium text-slate-600 dark:text-slate-300 hover:text-teal-700 dark:hover:text-teal-400 transition-colors whitespace-nowrap"
                    >
                      <ArrowLeftRight className="w-3.5 h-3.5" />
                      <span>{prefs.direction === 'en-tr' ? 'EN → TR' : 'TR → EN'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setPrefs((p) => ({
                          ...p,
                          showVisuals: !p.showVisuals,
                        }))
                      }
                      className={`inline-flex items-center gap-1.5 font-medium transition-colors whitespace-nowrap ${
                        prefs.showVisuals
                          ? 'text-teal-700 dark:text-teal-400 font-semibold'
                          : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {prefs.showVisuals ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      <span>Görsel</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setPrefs((p) => ({
                          ...p,
                          isShuffled: !p.isShuffled,
                          shuffleSeed: p.isShuffled ? p.shuffleSeed : p.shuffleSeed + 1,
                        }))
                      }
                      className={`inline-flex items-center gap-1.5 font-medium transition-colors whitespace-nowrap ${
                        prefs.isShuffled
                          ? 'text-teal-700 dark:text-teal-400 font-semibold'
                          : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      <Shuffle className="w-3.5 h-3.5" />
                      <span>Karıştır</span>
                    </button>
                  </div>
                </div>

                {/* Centerpiece Wide Stage with Flanking Ghost Arrows */}
                {!currentWord ? (
                  <div className="my-auto py-16 text-center space-y-4">
                    <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-50">
                      {activeLesson
                        ? `${activeLesson.title} kelimeleri tamamlandı`
                        : 'Bu destedeki kelimeler tamamlandı'}
                    </h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                      {activeLesson
                        ? 'Hemen 4 şıklı 1. Ders testine geçerek pekiştirebilir veya kelimeleri yeniden tekrarlayabilirsiniz.'
                        : 'Sonraki 1. Kur turuna geçebilir veya tüm kelimeleri yeniden açabilirsiniz.'}
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                      {activeLesson ? (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              setScope('tumu');
                              setSelectedCategory('tumu');
                              setQuizIndex(0);
                              setQuizPickedId(null);
                              setMode('test');
                            }}
                            className="min-h-[44px] px-6 rounded-full bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 text-white text-sm font-semibold transition-colors"
                          >
                            {activeLesson.title} Testine Başla
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setScope('tumu');
                              setSelectedCategory('tumu');
                              setCardIndex(0);
                              setIsRevealed(false);
                            }}
                            className="min-h-[44px] px-5 rounded-full border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                          >
                            Baştan Tekrarla
                          </button>
                        </>
                      ) : (
                        <>
                          {activePackMeta && activePackMeta.packNo < packs.length && (
                            <button
                              type="button"
                              onClick={() => {
                                setScope('tumu');
                                setSelectedCategory('tumu');
                                selectPack(activePackMeta.packNo + 1);
                              }}
                              className="min-h-[44px] px-6 rounded-full bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 text-white text-sm font-semibold transition-colors"
                            >
                              Tur {activePackMeta.packNo + 1}&apos;e Geç
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setScope('tumu');
                              setSelectedCategory('tumu');
                              selectPack(0);
                            }}
                            className="min-h-[44px] px-5 rounded-full border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                          >
                            Tüm 1. Kur&apos;u Göster
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="my-auto py-4 sm:py-6 flex items-center justify-center gap-3 sm:gap-6">
                    {/* Desktop Left Glide Arrow */}
                    <button
                      type="button"
                      onClick={goPrevCard}
                      aria-label="Önceki kelime"
                      className="hidden md:flex w-12 h-12 rounded-full border border-slate-200/90 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 hover:bg-white dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 items-center justify-center transition-colors shrink-0"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>

                    {/* Tactile Editorial Folio Card */}
                    <div
                      onTouchStart={handleTouchStart}
                      onTouchEnd={handleTouchEnd}
                      className={`w-full max-w-3xl rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-[0_12px_40px_-24px_rgba(15,23,42,0.18)] dark:shadow-none transition-[transform,opacity] duration-150 ${
                        glideDir === 'next'
                          ? 'translate-x-2 opacity-80'
                          : glideDir === 'prev'
                          ? '-translate-x-2 opacity-80'
                          : 'translate-x-0 opacity-100'
                      }`}
                    >
                      {/* Top hairline meta inside folio */}
                      <div className="px-6 sm:px-10 pt-6 flex items-center justify-between gap-3">
                        <span className="text-xs text-slate-400 dark:text-slate-500 tabular-nums">
                          {DR_MAC_CATEGORY_LABELS[currentWord.category]} ·{' '}
                          {activeLesson ? activeLesson.title : `s.${currentWord.page}`}
                          {currentStatus === 'known'
                            ? ' · Ezberlendi'
                            : currentStatus === 'learning'
                            ? ' · Tekrar'
                            : ''}
                        </span>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setPrefs((p) => ({ ...p, voiceSpeed: 'slow' }));
                              void speakEnglish(currentWord.speakText, 'slow', currentWord.id);
                            }}
                            title="0.3x yavaş ve net ses"
                            className={`h-9 px-3 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 transition-colors tabular-nums ${
                              speakingSpeed === 'slow' || loadingVoiceSpeed === 'slow'
                                ? 'bg-teal-700 text-white dark:bg-teal-500'
                                : prefs.voiceSpeed === 'slow'
                                ? 'bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 border border-teal-200 dark:border-teal-800'
                                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                            }`}
                          >
                            <Volume2 className={`w-3.5 h-3.5 ${loadingVoiceSpeed === 'slow' ? 'animate-pulse' : ''}`} />
                            <span>0.3x</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setPrefs((p) => ({ ...p, voiceSpeed: 'normal' }));
                              void speakEnglish(currentWord.speakText, 'normal', currentWord.id);
                            }}
                            title="1x akıcı doğal ses"
                            aria-label="Akıcı doğal İngilizce telaffuzu dinle"
                            className={`h-9 px-3 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 transition-colors tabular-nums ${
                              speakingSpeed === 'normal' || loadingVoiceSpeed === 'normal'
                                ? 'bg-teal-700 text-white dark:bg-teal-500'
                                : prefs.voiceSpeed === 'normal'
                                ? 'bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 border border-teal-200 dark:border-teal-800'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-teal-50 dark:hover:bg-teal-950/60 hover:text-teal-700 dark:hover:text-teal-300'
                            }`}
                          >
                            <Volume2 className={`w-3.5 h-3.5 ${loadingVoiceSpeed === 'normal' ? 'animate-pulse' : ''}`} />
                            <span>1x</span>
                          </button>
                        </div>
                      </div>
                      {voiceError && (
                        <p className="px-6 sm:px-10 pt-2 text-[11px] text-rose-600 dark:text-rose-400 text-right">
                          {voiceError}
                        </p>
                      )}

                      {/* Tap-to-Reveal Typographic Stage */}
                      <button
                        type="button"
                        onClick={() => setIsRevealed((r) => !r)}
                        className="w-full px-6 sm:px-12 py-8 sm:py-12 min-h-[290px] sm:min-h-[360px] flex flex-col items-center justify-center text-center focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-600 cursor-pointer"
                      >
                        {(prefs.showVisuals || isRevealed) && (
                          <DrMacWordVisual word={currentWord} size="lg" className="mb-5 sm:mb-6" />
                        )}

                        <div
                          className="font-display font-bold tracking-tight text-slate-900 dark:text-slate-50 leading-[1.12]"
                          style={{
                            fontSize: 'clamp(2.25rem, 5.5vw, 4.4rem)',
                            textWrap: 'balance',
                          }}
                        >
                          {promptText(currentWord)}
                        </div>

                        <div className="mt-8 sm:mt-10 w-full max-w-xl">
                          {isRevealed ? (
                            <div className="pt-7 border-t border-slate-200/80 dark:border-slate-800 space-y-5">
                              <p
                                className="font-display font-semibold text-teal-800 dark:text-teal-300 leading-snug"
                                style={{
                                  fontSize: 'clamp(1.55rem, 3.2vw, 2.45rem)',
                                  textWrap: 'balance',
                                }}
                              >
                                {answerText(currentWord)}
                              </p>

                              {/* Opposite-pair memory anchor (near <-> far, happy <-> angry, etc.) */}
                              {oppositeWord && (
                                <div
                                  onClick={(e) => e.stopPropagation()}
                                  className="flex items-center justify-center gap-2 text-xs sm:text-sm text-slate-500 dark:text-slate-400"
                                >
                                  <span>Zıt anlamlısı:</span>
                                  <button
                                    type="button"
                                    onClick={() => jumpToWord(oppositeWord)}
                                    className="font-semibold text-teal-700 dark:text-teal-300 hover:underline transition-colors"
                                  >
                                    {oppositeWord.en} ({oppositeWord.tr})
                                  </button>
                                </div>
                              )}

                              {/* Subtle inline vector neighbors (no heavy cards) */}
                              {relatedWords.length > 0 && (
                                <div
                                  onClick={(e) => e.stopPropagation()}
                                  className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-slate-400 dark:text-slate-500 pt-1"
                                >
                                  <span>İlişkili:</span>
                                  {relatedWords.map(({ word }, idx) => (
                                    <span key={word.id} className="inline-flex items-center gap-3">
                                      <button
                                        type="button"
                                        onClick={() => jumpToWord(word)}
                                        className="text-slate-600 dark:text-slate-300 hover:text-teal-700 dark:hover:text-teal-400 hover:underline transition-colors"
                                      >
                                        {word.en} ({word.tr.split(',')[0].trim()})
                                      </button>
                                      {idx < relatedWords.length - 1 && <span aria-hidden="true">·</span>}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                          ) : (
                            <p className="pt-6 text-xs sm:text-sm text-slate-400 dark:text-slate-500">
                              Anlamı açmak için dokun veya Boşluk tuşuna bas
                            </p>
                          )}
                        </div>
                      </button>

                      {/* Bottom Action Strip inside Folio */}
                      <div className="px-6 sm:px-10 pb-6 pt-2 flex items-center justify-center gap-3">
                        {isRevealed ? (
                          <>
                            <button
                              type="button"
                              onClick={() => handleRateCard('learning')}
                              className="flex-1 max-w-[220px] min-h-[48px] px-5 rounded-full border border-rose-200 dark:border-rose-900/80 bg-rose-50/70 dark:bg-rose-950/30 hover:bg-rose-100/80 dark:hover:bg-rose-950/60 text-rose-800 dark:text-rose-200 text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                            >
                              <RotateCcw className="w-4 h-4" />
                              <span>Tekrar Et</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRateCard('known')}
                              className="flex-1 max-w-[220px] min-h-[48px] px-5 rounded-full bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                            >
                              <Check className="w-4 h-4" />
                              <span>Ezberledim</span>
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setIsRevealed(true)}
                            className="min-h-[46px] px-8 rounded-full bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-white text-white dark:text-slate-900 text-sm font-semibold transition-colors"
                          >
                            Anlamını Göster
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Desktop Right Glide Arrow */}
                    <button
                      type="button"
                      onClick={goNextCard}
                      aria-label="Sonraki kelime"
                      className="hidden md:flex w-12 h-12 rounded-full border border-slate-200/90 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 hover:bg-white dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 items-center justify-center transition-colors shrink-0"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                )}

                {/* Calm Bottom Footer: Lesson 22-Step Mastery Dots + Mobile Arrows */}
                <div className="pt-3 flex flex-col items-center gap-3">
                  {/* Clickable Hairline Mastery Strip when studying a compact lesson */}
                  {activeLesson && activeDeck.length > 0 && activeDeck.length <= 30 && (
                    <div
                      aria-label={`${activeLesson.title} kelime ilerlemesi`}
                      className="flex flex-wrap items-center justify-center gap-1.5 max-w-2xl"
                    >
                      {activeDeck.map((w, idx) => {
                        const st = getWordStatus(w.id);
                        const isCurrent = idx === safeCardIndex;
                        const dotCls =
                          st === 'known'
                            ? 'bg-emerald-500 dark:bg-emerald-400'
                            : st === 'learning'
                            ? 'bg-rose-400 dark:bg-rose-400'
                            : 'bg-slate-300 dark:bg-slate-700';
                        return (
                          <button
                            key={w.id}
                            type="button"
                            title={`${idx + 1}. ${w.en}`}
                            onClick={() => {
                              setCardIndex(idx);
                              setIsRevealed(false);
                            }}
                            className={`h-2 rounded-full transition-all ${dotCls} ${
                              isCurrent
                                ? 'w-6 ring-2 ring-teal-600/40 dark:ring-teal-400/40'
                                : 'w-2 opacity-75 hover:opacity-100'
                            }`}
                          />
                        );
                      })}
                    </div>
                  )}

                  {/* Mobile Prev/Next Row */}
                  {currentWord && (
                    <div className="flex md:hidden items-center justify-between w-full max-w-3xl">
                      <button
                        type="button"
                        onClick={goPrevCard}
                        className="min-h-[40px] px-4 rounded-full text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800 inline-flex items-center gap-1"
                      >
                        <ChevronLeft className="w-4 h-4" />
                        <span>Önceki</span>
                      </button>
                      <span className="text-xs text-slate-400 dark:text-slate-500 tabular-nums">
                        Kaydırarak geçebilirsiniz
                      </span>
                      <button
                        type="button"
                        onClick={goNextCard}
                        className="min-h-[40px] px-4 rounded-full text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800 inline-flex items-center gap-1"
                      >
                        <span>Sonraki</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}

                  {/* Desktop quiet shortcut line */}
                  <p className="hidden md:block text-xs text-slate-400 dark:text-slate-500">
                    Boşluk: çevir · 1: tekrar et · 2: ezberledim · S: telaffuz · ← / →: gezin
                  </p>
                </div>
              </div>
            )}

            {/* 2. AKIŞ (AMBIENT WIDE-SCREEN HANDS-FREE MEMORIZER) */}
            {mode === 'akis' && (
              <div className="flex-1 flex flex-col justify-between w-full max-w-5xl mx-auto px-6 sm:px-12 py-8 sm:py-12">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  <span>
                    {activeLesson
                      ? activeLesson.title
                      : activePackMeta
                      ? `1. Kur · Tur ${activePackMeta.packNo}`
                      : '1. Kur · Tüm Kelimeler'}{' '}
                    · {activeDeck.length > 0 ? `${safeCardIndex + 1} / ${activeDeck.length}` : '0'}
                  </span>
                  <div className="flex items-center gap-4">
                    {([3, 5, 8] as const).map((sec) => (
                      <button
                        key={sec}
                        type="button"
                        onClick={() => setPrefs((p) => ({ ...p, autoSpeedSec: sec }))}
                        className={`font-semibold transition-colors tabular-nums ${
                          prefs.autoSpeedSec === sec
                            ? 'text-teal-700 dark:text-teal-400 underline underline-offset-4'
                            : 'text-slate-400 dark:text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                        }`}
                      >
                        {sec} sn
                      </button>
                    ))}
                  </div>
                </div>

                {!currentWord ? (
                  <div className="my-auto text-center space-y-3">
                    <p className="font-display text-xl font-bold">Gösterilecek kelime kalmadı.</p>
                    <button
                      type="button"
                      onClick={() => {
                        setScope('tumu');
                        if (activeLesson) setCardIndex(0);
                        else selectPack(0);
                      }}
                      className="px-5 py-2.5 rounded-full bg-teal-700 text-white text-sm font-semibold"
                    >
                      {activeLesson ? `${activeLesson.title} Kelimelerini Aç` : 'Tüm Kelimeleri Aç'}
                    </button>
                  </div>
                ) : (
                  <div className="my-auto py-6 sm:py-8 text-center flex flex-col items-center justify-center">
                    <span className="text-xs text-slate-400 dark:text-slate-500 mb-4">
                      {DR_MAC_CATEGORY_LABELS[currentWord.category]} ·{' '}
                      {activeLesson ? activeLesson.title : `Sayfa ${currentWord.page}`}
                    </span>
                    {prefs.showVisuals && (
                      <DrMacWordVisual word={currentWord} size="xl" className="mb-5 sm:mb-7" />
                    )}
                    <div
                      className="font-display font-bold tracking-tight text-slate-900 dark:text-slate-50 leading-[1.08] max-w-4xl"
                      style={{
                        fontSize: 'clamp(2.5rem, 6.8vw, 5.2rem)',
                        textWrap: 'balance',
                      }}
                    >
                      {promptText(currentWord)}
                    </div>

                    <div
                      className={`mt-10 sm:mt-14 transition-opacity duration-300 max-w-2xl ${
                        autoPhase === 'reveal' ? 'opacity-100' : 'opacity-10'
                      }`}
                    >
                      <p
                        className="font-display font-semibold text-teal-800 dark:text-teal-300 leading-snug"
                        style={{
                          fontSize: 'clamp(1.75rem, 4vw, 3.1rem)',
                          textWrap: 'balance',
                        }}
                      >
                        {autoPhase === 'reveal' ? answerText(currentWord) : '• • •'}
                      </p>
                    </div>
                  </div>
                )}

                {/* Minimal Floating Cinema Controls */}
                {currentWord && (
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        unlockAudioSession();
                        setAutoPhase('prompt');
                        goPrevCard();
                      }}
                      aria-label="Önceki"
                      className="w-11 h-11 rounded-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        unlockAudioSession();
                        setAutoRunning((r) => {
                          if (!r) setAutoRunSeq((s) => s + 1);
                          return !r;
                        });
                      }}
                      className="min-h-[46px] px-7 rounded-full bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors"
                    >
                      {autoRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                      <span>{autoRunning ? 'Duraklat' : 'Akışı Başlat'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        unlockAudioSession();
                        setAutoPhase('prompt');
                        goNextCard();
                      }}
                      aria-label="Sonraki"
                      className="w-11 h-11 rounded-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (prefs.autoSpeak) {
                          stopActiveAudio();
                          setPrefs((p) => ({ ...p, autoSpeak: false }));
                        } else {
                          unlockAudioSession();
                          setPrefs((p) => ({ ...p, autoSpeak: true }));
                          setAutoRunSeq((s) => s + 1);
                        }
                      }}
                      aria-label={prefs.autoSpeak ? 'Sesi kıs' : 'Sesi aç'}
                      title={prefs.autoSpeak ? 'Sesi kıs' : 'Sesi aç'}
                      className={`h-11 px-3.5 rounded-full border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                        prefs.autoSpeak
                          ? 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400'
                          : 'border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300'
                      }`}
                    >
                      {prefs.autoSpeak ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                      <span>{prefs.autoSpeak ? 'Sesi Kıs' : 'Sessiz'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        unlockAudioSession();
                        setPrefs((p) => ({ ...p, voiceSpeed: 'slow' }));
                        void speakEnglish(currentWord.speakText, 'slow', currentWord.id);
                      }}
                      aria-label="0.3x yavaş net sesle dinle"
                      className={`h-11 px-3.5 rounded-full border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors tabular-nums ${
                        speakingSpeed === 'slow' || prefs.voiceSpeed === 'slow'
                          ? 'border-teal-600 dark:border-teal-400 bg-teal-50 dark:bg-teal-950/50 text-teal-800 dark:text-teal-200'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:text-teal-700 dark:hover:text-teal-400'
                      }`}
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>0.3x</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        unlockAudioSession();
                        setPrefs((p) => ({ ...p, voiceSpeed: 'normal' }));
                        void speakEnglish(currentWord.speakText, 'normal', currentWord.id);
                      }}
                      aria-label="1x akıcı sesle dinle"
                      className={`h-11 px-3.5 rounded-full border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors tabular-nums ${
                        speakingSpeed === 'normal'
                          ? 'border-teal-600 bg-teal-700 text-white'
                          : prefs.voiceSpeed === 'normal'
                          ? 'border-teal-600 dark:border-teal-400 bg-teal-50 dark:bg-teal-950/50 text-teal-800 dark:text-teal-200'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:text-teal-700 dark:hover:text-teal-400'
                      }`}
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>1x</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        unlockAudioSession();
                        markWordStatus(currentWord.id, 'known');
                        setAutoPhase('prompt');
                        goNextCard();
                      }}
                      className="min-h-[44px] px-4 rounded-full border border-emerald-200 dark:border-emerald-900 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-200 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                    >
                      <Check className="w-4 h-4" />
                      <span>Ezberledim</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* 3. TEST (CLEAN 4-CHOICE RECALL) */}
            {mode === 'test' && (
              <div className="flex-1 flex flex-col justify-center w-full max-w-3xl mx-auto px-4 sm:px-8 py-6 sm:py-10">
                {!currentQuizWord ? (
                  <div className="text-center space-y-3">
                    <p className="font-display text-xl font-bold">Test için kelime bulunamadı.</p>
                    <button
                      type="button"
                      onClick={() => {
                        setScope('tumu');
                        setSelectedCategory('tumu');
                        selectPack(0);
                      }}
                      className="px-5 py-2.5 rounded-full bg-teal-700 text-white text-sm font-semibold"
                    >
                      Tüm 1. Kur&apos;u Aç
                    </button>
                  </div>
                ) : (
                  <div className="space-y-8">
                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      <span>
                        {activeLesson
                          ? activeLesson.title
                          : activePackMeta
                          ? `1. Kur · Tur ${activePackMeta.packNo}`
                          : '1. Kur · Tümü'}{' '}
                        · Doğru: {quizCorrect} / {quizTotal}
                      </span>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => void speakEnglish(currentQuizWord.speakText, 'slow', currentQuizWord.id)}
                          className="inline-flex items-center gap-1 font-semibold text-teal-700 dark:text-teal-400 hover:underline tabular-nums"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>0.3x</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => void speakEnglish(currentQuizWord.speakText, 'normal', currentQuizWord.id)}
                          className="inline-flex items-center gap-1.5 font-medium text-slate-600 dark:text-slate-300 hover:text-teal-700 dark:hover:text-teal-400"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>1x</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setPrefs((p) => ({
                              ...p,
                              direction: p.direction === 'en-tr' ? 'tr-en' : 'en-tr',
                            }));
                            setQuizPickedId(null);
                          }}
                          className="inline-flex items-center gap-1.5 font-medium text-slate-600 dark:text-slate-300 hover:text-teal-700 dark:hover:text-teal-400"
                        >
                          <ArrowLeftRight className="w-3.5 h-3.5" />
                          <span>{prefs.direction === 'en-tr' ? 'EN → TR' : 'TR → EN'}</span>
                        </button>
                      </div>
                    </div>

                    <div className="text-center py-4 sm:py-6">
                      <span className="text-xs text-slate-400 dark:text-slate-500">
                        {DR_MAC_CATEGORY_LABELS[currentQuizWord.category]} ·{' '}
                        {activeLesson ? activeLesson.title : `s.${currentQuizWord.page}`}
                      </span>
                      <div
                        className="mt-2 font-display font-bold tracking-tight text-slate-900 dark:text-slate-50"
                        style={{
                          fontSize: 'clamp(2.2rem, 5vw, 3.8rem)',
                          textWrap: 'balance',
                        }}
                      >
                        {promptText(currentQuizWord)}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {quizChoices.map((choice, idx) => {
                        const answered = quizPickedId !== null;
                        const isPicked = quizPickedId === choice.id;
                        const isCorrect = choice.id === currentQuizWord.id;

                        let cls =
                          'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-teal-600 dark:hover:border-teal-400 text-slate-900 dark:text-slate-100';
                        if (answered) {
                          if (isCorrect) {
                            cls =
                              'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-100';
                          } else if (isPicked) {
                            cls =
                              'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-100';
                          } else {
                            cls =
                              'border-slate-200/70 dark:border-slate-800/70 bg-white/50 dark:bg-slate-900/40 text-slate-400 dark:text-slate-600';
                          }
                        }

                        return (
                          <button
                            key={choice.id}
                            type="button"
                            disabled={answered}
                            onClick={() => handleSelectQuizOption(choice)}
                            className={`min-h-[68px] px-5 py-4 rounded-2xl border text-left transition-colors flex items-center justify-between gap-3 ${cls}`}
                          >
                            <div className="flex items-baseline gap-3 min-w-0">
                              <span className="font-mono text-xs text-slate-400 tabular-nums shrink-0">
                                {idx + 1}
                              </span>
                              <span className="font-semibold text-sm sm:text-base leading-snug">
                                {answerText(choice)}
                              </span>
                            </div>
                            {answered && isCorrect && (
                              <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                            )}
                            {answered && isPicked && !isCorrect && (
                              <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    <div className="min-h-[52px] flex items-center justify-between gap-3">
                      {quizPickedId !== null ? (
                        <>
                          <div className="flex items-center gap-3 min-w-0">
                            {prefs.showVisuals && <DrMacWordVisual word={currentQuizWord} size="sm" />}
                            <p
                              className={`text-sm font-medium ${
                                quizPickedId === currentQuizWord.id
                                  ? 'text-emerald-700 dark:text-emerald-400'
                                  : 'text-rose-700 dark:text-rose-300'
                              }`}
                            >
                              {quizPickedId === currentQuizWord.id
                                ? 'Doğru cevap.'
                                : `Tekrar listesine alındı · ${currentQuizWord.en}: ${currentQuizWord.tr}`}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={handleNextQuiz}
                            className="min-h-[44px] px-6 rounded-full bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 text-white text-sm font-semibold inline-flex items-center gap-1.5 shrink-0 transition-colors"
                          >
                            <span>Devam</span>
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </>
                      ) : (
                        <p className="text-xs text-slate-400 dark:text-slate-500 mx-auto">
                          Seçmek için tıklayın veya 1–4 tuşlarını kullanın
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 4. SÖZLÜK (EDITORIAL BILINGUAL VECTOR LEXICON + SELF-CHECK LIST) */}
            {mode === 'sozluk' && (
              <div className="w-full max-w-5xl mx-auto px-4 sm:px-8 py-6 sm:py-8 space-y-6">
                {/* Airy Search Line + Scope / Self-Test Masking */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Vektör ara: İngilizce, Türkçe veya kavram (ör. çiçek, mutlu, genç, aile)..."
                      className="w-full min-h-[46px] pl-11 pr-10 py-2.5 rounded-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600 dark:focus:ring-teal-400"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        aria-label="Temizle"
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3 shrink-0">
                    {activeLesson && (
                      <div className="inline-flex items-center rounded-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-0.5 text-xs font-semibold">
                        <button
                          type="button"
                          onClick={() => setLexiconScope('ders')}
                          className={`px-3 py-1.5 rounded-full transition-colors whitespace-nowrap ${
                            lexiconScope === 'ders'
                              ? 'bg-teal-700 dark:bg-teal-600 text-white'
                              : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                          }`}
                        >
                          {activeLesson.title} ({activeLessonWords.length})
                        </button>
                        <button
                          type="button"
                          onClick={() => setLexiconScope('tumu')}
                          className={`px-3 py-1.5 rounded-full transition-colors whitespace-nowrap ${
                            lexiconScope === 'tumu'
                              ? 'bg-teal-700 dark:bg-teal-600 text-white'
                              : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                          }`}
                        >
                          1. Kur ({stats.total})
                        </button>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setHideMeanings((prev) => !prev);
                        setRevealedRowIds({});
                      }}
                      className={`min-h-[36px] px-3 rounded-full border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                        hideMeanings
                          ? 'border-teal-600 dark:border-teal-400 bg-teal-50 dark:bg-teal-950/50 text-teal-800 dark:text-teal-200'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {hideMeanings ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      <span>{hideMeanings ? 'Anlamları Göster' : 'Kendini Dene'}</span>
                    </button>

                    <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums shrink-0 px-1">
                      {lexiconItems.length} kelime
                    </span>
                  </div>
                </div>

                {/* Clean Horizontal A-Z Ribbon (shown when browsing full 1. Kur) */}
                {!(activeLesson && lexiconScope === 'ders') && (
                  <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pb-1 border-b border-slate-200/80 dark:border-slate-800/80">
                    {['Tümü', ...store.letters].map((letter) => (
                      <button
                        key={letter}
                        type="button"
                        onClick={() => setLexiconLetter(letter)}
                        className={`px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 rounded-md ${
                          lexiconLetter === letter
                            ? 'text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/50'
                            : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        {letter}
                      </button>
                    ))}
                  </div>
                )}

                {activeLesson && lexiconScope === 'ders' && activeLesson.note && (
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200/80 dark:border-slate-800/80 text-xs text-slate-500 dark:text-slate-400">
                    <span>{activeLesson.note}</span>
                    {hideMeanings && (
                      <span className="text-teal-700 dark:text-teal-400 font-medium">
                        Anlamını görmek için kelimenin üzerine dokun
                      </span>
                    )}
                  </div>
                )}

                {/* Clean Ledger List (Whitespace + Hairline Dividers, Zero Box Clutter) */}
                {lexiconItems.length === 0 ? (
                  <div className="py-16 text-center space-y-2">
                    <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                      Eşleşen kelime bulunamadı.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setLexiconLetter('Tümü');
                        setScope('tumu');
                      }}
                      className="text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline"
                    >
                      Filtreyi sıfırla
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 divide-y md:divide-y-0 divide-slate-200/70 dark:divide-slate-800/70">
                    {lexiconItems.map((word, idx) => {
                      const st = getWordStatus(word.id);
                      const isMasked = hideMeanings && !revealedRowIds[word.id];
                      const showNumber = Boolean(activeLesson && lexiconScope === 'ders' && !searchQuery.trim());
                      return (
                        <div
                          key={word.id}
                          className="py-3.5 md:border-b md:border-slate-200/70 md:dark:border-slate-800/70 flex items-center justify-between gap-3 group"
                        >
                          <div
                            onClick={() => {
                              if (hideMeanings) {
                                setRevealedRowIds((prev) => ({ ...prev, [word.id]: !prev[word.id] }));
                              }
                            }}
                            className={`min-w-0 flex-1 flex items-center gap-3 ${hideMeanings ? 'cursor-pointer' : ''}`}
                          >
                            {prefs.showVisuals && !isMasked && <DrMacWordVisual word={word} size="sm" />}
                            <div className="min-w-0 flex-1">
                              <div className="flex items-baseline gap-2.5 flex-wrap">
                                {showNumber && (
                                  <span className="font-mono text-xs text-slate-400 dark:text-slate-500 tabular-nums w-5 shrink-0">
                                    {idx + 1}.
                                  </span>
                                )}
                                <span className="font-display text-base font-bold text-slate-900 dark:text-slate-50">
                                  {word.en}
                                </span>
                                {isMasked ? (
                                  <span className="text-xs font-medium text-teal-700/80 dark:text-teal-400/80 bg-teal-50/70 dark:bg-teal-950/40 px-2 py-0.5 rounded-full">
                                    görmek için dokun
                                  </span>
                                ) : (
                                  <span className="text-sm text-slate-600 dark:text-slate-300">
                                    {word.tr}
                                  </span>
                                )}
                              </div>
                              <span className={`text-[11px] text-slate-400 dark:text-slate-500 tabular-nums ${showNumber ? 'pl-7' : ''}`}>
                                {DR_MAC_CATEGORY_LABELS[word.category]}
                                {activeLesson && lexiconScope === 'ders'
                                  ? ` · ${activeLesson.title}`
                                  : ` · s.${word.page}`}
                                {st === 'known' ? ' · Ezberlendi' : st === 'learning' ? ' · Tekrar' : ''}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => void speakEnglish(word.speakText, 'slow', word.id)}
                              aria-label={`${word.en} 0.3x yavaş dinle`}
                              className="h-7 px-2 rounded-full text-[11px] font-semibold text-teal-700 dark:text-teal-400 hover:bg-teal-50 dark:hover:bg-teal-950/50 transition-colors tabular-nums"
                            >
                              0.3x
                            </button>
                            <button
                              type="button"
                              onClick={() => void speakEnglish(word.speakText, 'normal', word.id)}
                              aria-label={`${word.en} akıcı dinle`}
                              className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-teal-700 dark:hover:text-teal-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                            >
                              <Volume2 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                markWordStatus(word.id, st === 'known' ? 'learning' : 'known')
                              }
                              aria-label={st === 'known' ? 'Ezberlendi işaretini kaldır' : 'Ezberlendi işaretle'}
                              className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                                st === 'known'
                                  ? 'text-emerald-600 dark:text-emerald-400'
                                  : 'text-slate-300 dark:text-slate-600 hover:text-slate-700 dark:hover:text-slate-200'
                              }`}
                            >
                              <Check className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => jumpToWord(word)}
                              className="px-2.5 py-1 rounded-full text-xs font-semibold text-teal-700 dark:text-teal-400 hover:bg-teal-50 dark:hover:bg-teal-950/50 transition-colors"
                            >
                              Kart
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </main>

      {/* SLIDE-OVER DRAWER: 1. KUR TURLARI & AYARLAR (Keeps Main Screen Pure!) */}
      {drawerOpen && store && (
        <div className="fixed inset-0 z-[80] flex justify-end">
          <div
            onClick={() => setDrawerOpen(false)}
            className="absolute inset-0 bg-slate-950/35 backdrop-blur-[2px]"
          />
          <aside className="relative z-10 w-full max-w-md h-full bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 flex flex-col shadow-2xl">
            <div className="px-6 h-16 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div>
                <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-50">
                  Dersler, Turlar ve Ayarlar
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {activeLesson
                    ? `${activeLesson.title}: ${activeStats.known} / ${activeStats.total} ezberlendi (%${activeStats.pct})`
                    : `1. Kur: ${stats.known} / ${stats.total} ezberlendi (%${stats.pct})`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Paneli kapat"
                className="w-9 h-9 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
              {/* Derslerim (1. Ders, ...) */}
              {lessonSummaries.length > 0 && (
                <div className="space-y-2.5">
                  <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Derslerim
                  </span>
                  <div className="space-y-2">
                    {lessonSummaries.map(({ lesson, count, known, pct }) => {
                      const isActiveLesson = prefs.activeLessonId === lesson.id;
                      return (
                        <button
                          key={lesson.id}
                          type="button"
                          onClick={() => {
                            selectLesson(lesson.id);
                            setDrawerOpen(false);
                          }}
                          className={`w-full rounded-xl border px-4 py-3 text-left transition-colors ${
                            isActiveLesson
                              ? 'border-teal-600 dark:border-teal-400 bg-teal-50/70 dark:bg-teal-950/40'
                              : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
                              {lesson.title}
                            </span>
                            <span className="text-xs font-semibold text-teal-700 dark:text-teal-400 tabular-nums">
                              {known} / {count}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                            {lesson.subtitle}
                          </p>
                          <div className="mt-2 h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                            <div
                              className="h-full bg-teal-700 dark:bg-teal-400 transition-[width] duration-300"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 1. Kur 25'lik Turlar */}
              <div className="space-y-2.5 pt-4 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    1. Kur Eğitim Turları (25&apos;er Kelime)
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      selectPack(0);
                      setDrawerOpen(false);
                    }}
                    className={`text-xs font-semibold ${
                      !activeLesson && prefs.activePack === 0
                        ? 'text-teal-700 dark:text-teal-400 underline'
                        : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                    }`}
                  >
                    Tümü ({stats.total})
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {packs.map((pack) => {
                    const active = !activeLesson && prefs.activePack === pack.packNo;
                    return (
                      <button
                        key={pack.packNo}
                        type="button"
                        onClick={() => {
                          selectPack(pack.packNo);
                          setDrawerOpen(false);
                        }}
                        className={`rounded-xl border px-3 py-2.5 text-left transition-colors ${
                          active
                            ? 'border-teal-600 dark:border-teal-400 bg-teal-50/70 dark:bg-teal-950/40'
                            : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                          <span>Tur {pack.packNo}</span>
                          <span className="text-[11px] font-medium text-slate-400">{pack.rangeLabel}</span>
                        </div>
                        <div className="mt-1.5 h-1 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                          <div
                            className="h-full bg-teal-700 dark:bg-teal-400"
                            style={{ width: `${pack.pct}%` }}
                          />
                        </div>
                        <span className="mt-1 block text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                          {pack.known}/{pack.count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Çalışma Havuzu */}
              <div className="space-y-2 pt-4 border-t border-slate-100 dark:border-slate-800">
                <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Odak Havuzu
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: 'tumu', label: 'Tümü' },
                      { id: 'kalan', label: `Kalanlar (${activeStats.remaining})` },
                      { id: 'tekrar', label: `Tekrar (${activeStats.learning})` },
                      { id: 'ezberlenen', label: `Ezberlenen (${activeStats.known})` },
                    ] as { id: DeckScope; label: string }[]
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setScope(item.id);
                        setCardIndex(0);
                        setIsRevealed(false);
                      }}
                      className={`px-3 py-2 rounded-xl border text-xs font-semibold text-left transition-colors tabular-nums ${
                        scope === item.id
                          ? 'border-teal-600 dark:border-teal-400 bg-teal-50/70 dark:bg-teal-950/40 text-teal-800 dark:text-teal-200'
                          : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Kelime Türü */}
              <div className="space-y-2 pt-4 border-t border-slate-100 dark:border-slate-800">
                <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Kelime Türü
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {CATEGORY_ORDER.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        setSelectedCategory(cat);
                        setCardIndex(0);
                        setIsRevealed(false);
                      }}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                        selectedCategory === cat
                          ? 'bg-teal-700 dark:bg-teal-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      {cat === 'tumu' ? 'Tümü' : DR_MAC_CATEGORY_LABELS[cat]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Ses, Görsel & Telaffuz */}
              <div className="space-y-2.5 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setPrefs((p) => ({ ...p, showVisuals: !p.showVisuals }))}
                  className="w-full min-h-[42px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-200"
                >
                  <span className="inline-flex items-center gap-2">
                    {prefs.showVisuals ? (
                      <Eye className="w-4 h-4 text-teal-600" />
                    ) : (
                      <EyeOff className="w-4 h-4 text-slate-400" />
                    )}
                    <span>Akılda Kalıcı Kelime Görselleri</span>
                  </span>
                  <span className={prefs.showVisuals ? 'text-teal-700 dark:text-teal-400' : 'text-slate-400'}>
                    {prefs.showVisuals ? 'Açık' : 'Kapalı'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setPrefs((p) => ({ ...p, autoSpeak: !p.autoSpeak }))}
                  className="w-full min-h-[42px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-200"
                >
                  <span className="inline-flex items-center gap-2">
                    {prefs.autoSpeak ? (
                      <Volume2 className="w-4 h-4 text-teal-600" />
                    ) : (
                      <VolumeX className="w-4 h-4 text-slate-400" />
                    )}
                    <span>Otomatik Gerçek Ses</span>
                  </span>
                  <span className={prefs.autoSpeak ? 'text-teal-700 dark:text-teal-400' : 'text-slate-400'}>
                    {prefs.autoSpeak ? 'Açık' : 'Kapalı'}
                  </span>
                </button>

                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: 'slow', label: '0.3x Yavaş (Net)' },
                      { id: 'normal', label: '1x Akıcı' },
                    ] as { id: VoiceSpeed; label: string }[]
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPrefs((p) => ({ ...p, voiceSpeed: opt.id }))}
                      className={`min-h-[38px] px-3 rounded-xl border text-xs font-semibold transition-colors ${
                        prefs.voiceSpeed === opt.id
                          ? 'border-teal-600 dark:border-teal-400 bg-teal-50/70 dark:bg-teal-950/40 text-teal-800 dark:text-teal-200'
                          : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Reset */}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                {confirmReset ? (
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-rose-700 dark:text-rose-300 font-medium">
                      1. Kur ilerlemesi sıfırlansın mı?
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleResetProgress}
                        className="px-3 py-1.5 rounded-full bg-rose-600 text-white font-semibold"
                      >
                        Sıfırla
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmReset(false)}
                        className="px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold"
                      >
                        Vazgeç
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="text-xs font-medium text-slate-500 hover:text-rose-700 dark:text-slate-400 dark:hover:text-rose-300 inline-flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Tüm İlerlemeyi Sıfırla</span>
                  </button>
                )}
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
