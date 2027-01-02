import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent, type TouchEvent } from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  EyeOff,
  FileText,
  Gamepad2,
  Home,
  LayoutGrid,
  ListChecks,
  MessageCircle,
  Mic,
  Moon,
  Music,
  Pause,
  Play,
  RotateCcw,
  ScrollText,
  Search,
  ShieldCheck,
  Shuffle,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Tv,
  Volume2,
  VolumeX,
  X,
  XCircle,
} from './Icons';
import { KINDLE_THEME_LABELS, type KindleTheme } from './DersTab';
import {
  DR_MAC_CATEGORY_LABELS,
  buildCustomDrMac2Store,
  buildSmartQuizOptions,
  findRelatedDrMacWords,
  getDrMacLessonWords,
  getLessonOppositeWord,
  loadDrMacVectorStore,
  searchDrMacVectors,
  type DrMacDeckVariant,
  type DrMacLesson,
  type DrMacVectorStore,
  type DrMacWordCategory,
  type DrMacWordEntry,
} from '../utils/drMacVectorStore';
import { DrMacWordVisual } from './DrMacWordVisual';

const DrMacSentenceStudio = lazy(() =>
  import('./DrMacSentenceStudio').then((m) => ({ default: m.DrMacSentenceStudio }))
);
const DrMacCommunityRulesTab = lazy(() =>
  import('./DrMacCommunityRulesTab').then((m) => ({ default: m.DrMacCommunityRulesTab }))
);
const DrMacVoiceCoach = lazy(() =>
  import('./DrMacVoiceCoach').then((m) => ({ default: m.DrMacVoiceCoach }))
);
const DrMacWeeklyVideosTab = lazy(() =>
  import('./DrMacWeeklyVideosTab').then((m) => ({ default: m.DrMacWeeklyVideosTab }))
);
const DrMacWeeklyQuizTab = lazy(() =>
  import('./DrMacWeeklyQuizTab').then((m) => ({ default: m.DrMacWeeklyQuizTab }))
);
const DrMacSongsTab = lazy(() =>
  import('./DrMacSongsTab').then((m) => ({ default: m.DrMacSongsTab }))
);
const DrMacDialoguesTab = lazy(() =>
  import('./DrMacDialoguesTab').then((m) => ({ default: m.DrMacDialoguesTab }))
);
const DrMacStoriesTab = lazy(() =>
  import('./DrMacStoriesTab').then((m) => ({ default: m.DrMacStoriesTab }))
);
const DrMacWordMatchGame = lazy(() =>
  import('./DrMacWordMatchGame').then((m) => ({ default: m.DrMacWordMatchGame }))
);
const DrMacKonuTab = lazy(() =>
  import('./DrMacKonuTab').then((m) => ({ default: m.DrMacKonuTab }))
);
const DrMacKur1GameTab = lazy(() =>
  import('./DrMacKur1GameTab').then((m) => ({ default: m.DrMacKur1GameTab }))
);

type StudyMode =
  | 'kart'
  | 'konu'
  | 'akis'
  | 'cumle'
  | 'konusma'
  | 'oyun'
  | 'diyalog'
  | 'hikaye'
  | 'haftalar'
  | 'sarkilar'
  | 'test'
  | 'sozluk'
  | 'kurallar';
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
type FlowSpeedSec = 1 | 3 | 5 | 8;

const FLOW_SPEED_OPTIONS: FlowSpeedSec[] = [1, 3, 5, 8];

function getNextFlowSpeed(current: FlowSpeedSec): FlowSpeedSec {
  const idx = FLOW_SPEED_OPTIONS.indexOf(current);
  return FLOW_SPEED_OPTIONS[(idx + 1) % FLOW_SPEED_OPTIONS.length];
}

interface DrMacPreferences {
  direction: Direction;
  autoSpeak: boolean;
  showVisuals: boolean;
  voiceSpeed: VoiceSpeed;
  autoSpeedSec: FlowSpeedSec;
  isShuffled: boolean;
  shuffleSeed: number;
  activePack: number; // 0 = all words, 1..N = 25-word 1. Kur pack
  activeLessonId: string | null; // e.g. 'ders-1' or null for 1. Kur packs
}

const PACK_SIZE = 25;
const ALL_LESSONS_ID = '__all_lessons__';
const ALL_DICTIONARY_ID = '__all_dictionary__';
const CUMULATIVE_PREFIX = 'cumulative:';
const ACTIVE_PACK_PREFIX = 'pack:';

function isCumulativeLessonId(id: string | null | undefined): boolean {
  return id === ALL_LESSONS_ID || Boolean(id && id.startsWith(CUMULATIVE_PREFIX));
}

function getStorageKeys(variant: DrMacDeckVariant) {
  if (variant === 'dr-mac-2') {
    return {
      progress: 'pusula_drmac2_progress_v2',
      prefs: 'pusula_drmac2_prefs_v2',
      customStore: 'pusula_drmac2_custom_store_v1',
    };
  }
  return {
    progress: 'pusula_drmac_progress_v1',
    prefs: 'pusula_drmac_prefs_v6',
    customStore: null,
  };
}

function getDefaultPrefs(variant: DrMacDeckVariant): DrMacPreferences {
  if (variant === 'dr-mac-2') {
    return {
      direction: 'tr-en',
      autoSpeak: true,
      showVisuals: true,
      voiceSpeed: 'slow',
      autoSpeedSec: 5,
      isShuffled: false,
      shuffleSeed: 1,
      activePack: 1,
      activeLessonId: 'ders-1',
    };
  }
  return {
    direction: 'tr-en',
    autoSpeak: true,
    showVisuals: true,
    voiceSpeed: 'slow',
    autoSpeedSec: 5,
    isShuffled: true,
    shuffleSeed: 1,
    activePack: 1,
    activeLessonId: ALL_LESSONS_ID,
  };
}

function loadProgress(storageKey: string): ProgressMap {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(storageKey);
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

function loadPrefs(storageKey: string, variant: DrMacDeckVariant): DrMacPreferences {
  const defaults = getDefaultPrefs(variant);
  if (typeof window === 'undefined') return defaults;
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<DrMacPreferences>;
    return {
      direction: parsed.direction === 'en-tr' ? 'en-tr' : 'tr-en',
      autoSpeak: typeof parsed.autoSpeak === 'boolean' ? parsed.autoSpeak : true,
      showVisuals: typeof parsed.showVisuals === 'boolean' ? parsed.showVisuals : true,
      voiceSpeed: parsed.voiceSpeed === 'normal' ? 'normal' : 'slow',
      autoSpeedSec:
        parsed.autoSpeedSec === 1 ||
        parsed.autoSpeedSec === 3 ||
        parsed.autoSpeedSec === 5 ||
        parsed.autoSpeedSec === 8
          ? parsed.autoSpeedSec
          : 5,
      isShuffled:
        typeof parsed.isShuffled === 'boolean' ? parsed.isShuffled : defaults.isShuffled,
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
          : defaults.activeLessonId,
    };
  } catch {
    return defaults;
  }
}

function loadCustomDrMac2Store(storageKey: string | null): DrMacVectorStore | null {
  if (!storageKey || typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as DrMacVectorStore;
    if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.words) || parsed.words.length === 0) {
      return null;
    }
    return parsed;
  } catch {
    return null;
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

function cleanEnglishForSpeech(raw: string, isArabicTarget = false): string {
  if (isArabicTarget) {
    return raw
      .replace(/\(\s*ج\s*\)/g, '، ')
      .replace(/\([^)]*[a-zA-ZçğıöşüÇĞİÖŞÜ][^)]*\)/g, ' ')
      .replace(/[()]/g, '، ')
      .replace(/\s*\/\s*/g, '، ')
      .replace(/\.{2,}/g, ' ')
      .replace(/\s*،\s*،+/g, '، ')
      .replace(/^\s*،\s*|\s*،\s*$/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }
  return raw
    .replace(/\([^)]*\)/g, ' ')
    .replace(/\s*\/\s*/g, ', ')
    .replace(/\.{2,}/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

type AudioLang = 'target' | 'tr';

function cleanTurkishForSpeechClient(raw: string): string {
  return raw
    .replace(/\(\s*ç\s*\)/gi, ', çoğulu ')
    .replace(/\([^)]*\)/g, ' ')
    .replace(/[\u0600-\u06FF]+/g, ' ')
    .replace(/\bvs\.?/gi, 'vesaire')
    .replace(/[’‘]/g, "'")
    .replace(/\s*[—–]\s*/g, ', ')
    .replace(/\s*\/\s*/g, ', ')
    .replace(/\.{2,}/g, ' ')
    .replace(/(^|[\s,(])[-']+/g, '$1')
    .replace(/\s+([,?.!;:])/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function pickFluentVoiceForLang(lang: 'en' | 'ar' | 'tr'): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  if (lang === 'tr') {
    const trVoices = voices.filter((v) => /^tr([-_]|$)/i.test(v.lang));
    if (!trVoices.length) return null;
    const preferredTr = [
      /yelda|cem|emel|ahmet/i,
      /google.*t[uü]rk/i,
      /natural|neural|enhanced|premium/i,
    ];
    for (const rx of preferredTr) {
      const match = trVoices.find((v) => rx.test(v.name));
      if (match) return match;
    }
    return trVoices.find((v) => /^tr[-_]TR/i.test(v.lang)) || trVoices[0];
  }

  if (lang === 'ar') {
    const arVoices = voices.filter((v) => /^ar([-_]|$)/i.test(v.lang));
    if (!arVoices.length) return null;
    const preferredAr = [
      /maged|majed|tariq|layla|laila|salma|hoda|naayf/i,
      /google.*arab/i,
      /natural|neural|enhanced|premium/i,
    ];
    for (const rx of preferredAr) {
      const match = arVoices.find((v) => rx.test(v.name));
      if (match) return match;
    }
    return arVoices.find((v) => /^ar[-_](SA|EG|AE)/i.test(v.lang)) || arVoices[0];
  }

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

// Minimal valid 44-byte silent PCM WAV data URI used once inside a user gesture to unlock HTMLAudioElement on iOS/mobile
const SILENT_WAV_DATA_URI =
  'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

const drMacAudioIndexCache: Partial<Record<string, DrMacAudioIndex>> = {};
const drMacAudioIndexPromise: Partial<Record<string, Promise<DrMacAudioIndex | null>>> = {};
const drMacAudioPackCache: Partial<Record<string, ArrayBuffer>> = {};
const drMacAudioPackPromises: Partial<Record<string, Promise<ArrayBuffer | null>>> = {};

function getAudioPackPrefix(variant: DrMacDeckVariant, audioLang: AudioLang = 'target'): string {
  const base = variant === 'dr-mac-2' ? 'drmac2' : 'drmac';
  return audioLang === 'tr' ? `${base}-tr` : base;
}

async function fetchWithAudioFallback(relativePath: string): Promise<Response | null> {
  const buildId = typeof __APP_BUILD_ID__ === 'string' && __APP_BUILD_ID__ ? __APP_BUILD_ID__ : '';
  const primary = withBaseUrl(relativePath);
  const versioned = buildId ? `${primary}?v=${encodeURIComponent(buildId)}` : primary;
  const candidates = Array.from(
    new Set([versioned, primary, `./${relativePath.replace(/^\/+/, '')}`])
  );
  for (const url of candidates) {
    try {
      const res = await fetch(url);
      const ct = (res.headers.get('content-type') || '').toLowerCase();
      if (res.ok && !ct.includes('text/html')) {
        return res;
      }
    } catch {
      // try next candidate
    }
  }
  return null;
}

async function loadDrMacAudioIndex(
  variant: DrMacDeckVariant,
  audioLang: AudioLang = 'target'
): Promise<DrMacAudioIndex | null> {
  const idxKey = `${variant}:${audioLang}`;
  const cached = drMacAudioIndexCache[idxKey];
  if (cached) return cached;
  const inflight = drMacAudioIndexPromise[idxKey];
  if (inflight) return inflight;

  const prefix = getAudioPackPrefix(variant, audioLang);
  const promise = fetchWithAudioFallback(`audio/${prefix}-index.json`)
    .then(async (res) => {
      if (!res) return null;
      const data = (await res.json()) as DrMacAudioIndex;
      if (!data || typeof data !== 'object' || !data.normal || !data.slow) return null;
      drMacAudioIndexCache[idxKey] = data;
      return data;
    })
    .catch(() => null)
    .finally(() => {
      delete drMacAudioIndexPromise[idxKey];
    });

  drMacAudioIndexPromise[idxKey] = promise;
  return promise;
}

async function loadDrMacAudioPack(
  variant: DrMacDeckVariant,
  speed: VoiceSpeed,
  audioLang: AudioLang = 'target'
): Promise<ArrayBuffer | null> {
  const key = `${variant}:${audioLang}:${speed}`;
  const existing = drMacAudioPackCache[key];
  if (existing) return existing;
  const inflight = drMacAudioPackPromises[key];
  if (inflight) return inflight;

  const prefix = getAudioPackPrefix(variant, audioLang);
  const promise = fetchWithAudioFallback(`audio/${prefix}-${speed}.pack.mp3`)
    .then(async (res) => {
      if (!res) return null;
      const buf = await res.arrayBuffer();
      if (buf.byteLength < 1024) return null;
      drMacAudioPackCache[key] = buf;
      return buf;
    })
    .catch(() => null)
    .finally(() => {
      delete drMacAudioPackPromises[key];
    });

  drMacAudioPackPromises[key] = promise;
  return promise;
}

function getCachedSliceObjectUrl(
  variant: DrMacDeckVariant,
  cache: Map<string, string>,
  speed: VoiceSpeed,
  resolvedId?: string,
  audioLang: AudioLang = 'target'
): string | null {
  if (!resolvedId) return null;
  const cacheKey = `${variant}:${audioLang}:${speed}:${resolvedId}`;
  const existing = cache.get(cacheKey);
  if (existing) return existing;
  const idxCache = drMacAudioIndexCache[`${variant}:${audioLang}`];
  if (!idxCache) return null;
  const packBuffer = drMacAudioPackCache[`${variant}:${audioLang}:${speed}`];
  if (!packBuffer) return null;
  const range = idxCache[speed]?.[resolvedId];
  if (!range) return null;
  const [offset, length] = range;
  if (offset < 0 || length <= 128 || offset + length > packBuffer.byteLength) return null;
  const slice = packBuffer.slice(offset, offset + length);
  const blob = new Blob([slice], { type: 'audio/mpeg' });
  const objectUrl = URL.createObjectURL(blob);
  cache.set(cacheKey, objectUrl);
  return objectUrl;
}

interface DrMacSentenceAudioIndex {
  version: number;
  count: number;
  clips: Record<string, [number, number]>;
}

let drMacSentenceIndexCache: DrMacSentenceAudioIndex | null = null;
let drMacSentenceIndexPromise: Promise<DrMacSentenceAudioIndex | null> | null = null;
let drMacSentencePackCache: ArrayBuffer | null = null;
let drMacSentencePackPromise: Promise<ArrayBuffer | null> | null = null;

async function loadDrMacSentenceAudioIndex(): Promise<DrMacSentenceAudioIndex | null> {
  if (drMacSentenceIndexCache) return drMacSentenceIndexCache;
  if (drMacSentenceIndexPromise) return drMacSentenceIndexPromise;
  drMacSentenceIndexPromise = fetchWithAudioFallback('audio/drmac-sentences-index.json')
    .then(async (res) => {
      if (!res) return null;
      const data = (await res.json()) as DrMacSentenceAudioIndex;
      if (!data || typeof data !== 'object' || !data.clips) return null;
      drMacSentenceIndexCache = data;
      return data;
    })
    .catch(() => null)
    .finally(() => {
      drMacSentenceIndexPromise = null;
    });
  return drMacSentenceIndexPromise;
}

async function loadDrMacSentenceAudioPack(): Promise<ArrayBuffer | null> {
  if (drMacSentencePackCache) return drMacSentencePackCache;
  if (drMacSentencePackPromise) return drMacSentencePackPromise;
  drMacSentencePackPromise = fetchWithAudioFallback('audio/drmac-sentences.pack.mp3')
    .then(async (res) => {
      if (!res) return null;
      const buf = await res.arrayBuffer();
      if (buf.byteLength < 1024) return null;
      drMacSentencePackCache = buf;
      return buf;
    })
    .catch(() => null)
    .finally(() => {
      drMacSentencePackPromise = null;
    });
  return drMacSentencePackPromise;
}

function getCachedSentenceClipUrl(
  cache: Map<string, string>,
  sentenceKey?: string
): string | null {
  if (!sentenceKey) return null;
  const cacheKey = `sentence:${sentenceKey}`;
  const existing = cache.get(cacheKey);
  if (existing) return existing;
  if (!drMacSentenceIndexCache || !drMacSentencePackCache) return null;
  const range = drMacSentenceIndexCache.clips[sentenceKey];
  if (!range) return null;
  const [offset, length] = range;
  if (offset < 0 || length <= 128 || offset + length > drMacSentencePackCache.byteLength) {
    return null;
  }
  const slice = drMacSentencePackCache.slice(offset, offset + length);
  const blob = new Blob([slice], { type: 'audio/mpeg' });
  const objectUrl = URL.createObjectURL(blob);
  cache.set(cacheKey, objectUrl);
  return objectUrl;
}

const drMacDecodedBuffers = new Map<string, AudioBuffer>();

interface DrMacVocabStudioProps {
  variant?: DrMacDeckVariant;
  onLock: () => void;
  onExitDers?: () => void;
  kindleTheme?: KindleTheme;
  onCycleKindleTheme?: () => void;
}

export function DrMacVocabStudio({
  variant = 'dr-mac',
  onLock,
  onExitDers,
  kindleTheme = 'paper',
  onCycleKindleTheme,
}: DrMacVocabStudioProps) {
  const isArabic = variant === 'dr-mac-2';
  const brandTitle = isArabic ? 'Dr.Mac2' : 'Dr.Mac1';
  const sourceLangCode = isArabic ? 'AR' : 'EN';
  const storageKeys = useMemo(() => getStorageKeys(variant), [variant]);

  const [store, setStore] = useState<DrMacVectorStore | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [mode, setMode] = useState<StudyMode>('kart');
  useEffect(() => {
    if (isArabic && mode === 'sarkilar') {
      setMode('kart');
    }
  }, [isArabic, mode]);
  const [scope, setScope] = useState<DeckScope>('tumu');
  const [selectedCategory, setSelectedCategory] = useState<'tumu' | DrMacWordCategory>('tumu');
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);

  // Dr.Mac2 word import / export drawer state
  const [importText, setImportText] = useState<string>('');
  const [importLessonTitle, setImportLessonTitle] = useState<string>('');
  const [importStatus, setImportStatus] = useState<string | null>(null);
  const [hasCustomDeck, setHasCustomDeck] = useState<boolean>(() =>
    Boolean(loadCustomDrMac2Store(getStorageKeys(variant).customStore))
  );

  const [progress, setProgress] = useState<ProgressMap>(() =>
    loadProgress(getStorageKeys(variant).progress)
  );
  const [prefs, setPrefs] = useState<DrMacPreferences>(() =>
    loadPrefs(getStorageKeys(variant).prefs, variant)
  );
  // In Dr.Mac1 Akış, default to cumulative added lessons (null = cumulative all added lessons)
  const [akisLessonOverride, setAkisLessonOverride] = useState<string | null>(null);
  const [akisCumulativeShuffled, setAkisCumulativeShuffled] = useState<boolean>(true);
  const [akisShuffleSeed, setAkisShuffleSeed] = useState<number>(() => (Date.now() % 90000) + 17);
  // Akış always mirrors the exact opposite direction of Dil Kartları for two-way mastery
  const akisDirection: Direction = prefs.direction === 'tr-en' ? 'en-tr' : 'tr-en';

  // Flashcard fluid state
  const [cardIndex, setCardIndex] = useState<number>(0);
  const [isRevealed, setIsRevealed] = useState<boolean>(false);
  const [glideDir, setGlideDir] = useState<'none' | 'next' | 'prev'>('none');
  const [sessionStreak, setSessionStreak] = useState<number>(0);
  const [confirmReset, setConfirmReset] = useState<boolean>(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState<boolean>(false);

  // Auto-flow cinema state
  const [autoRunning, setAutoRunning] = useState<boolean>(false);
  const [autoPhase, setAutoPhase] = useState<'prompt' | 'reveal'>('prompt');
  const [autoTickPct, setAutoTickPct] = useState<number>(0);
  const [autoRunSeq, setAutoRunSeq] = useState<number>(0);
  const [kartAutoFlow, setKartAutoFlow] = useState<boolean>(false);
  const [kartMatchOpen, setKartMatchOpen] = useState<boolean>(false);
  const [lexiconAutoFlow, setLexiconAutoFlow] = useState<boolean>(false);
  const [lexiconFlowIndex, setLexiconFlowIndex] = useState<number>(0);
  const lexiconRowRefs = useRef<Record<string, HTMLDivElement | null>>({});

  // Explicit user-triggered audio start gate: never emit lesson audio until user clicks "Başla"
  const [audioStarted, setAudioStarted] = useState<boolean>(false);

  // Quiz state
  const [testSubMode, setTestSubMode] = useState<'haftalik' | 'kelime'>('haftalik');
  const [quizIndex, setQuizIndex] = useState<number>(0);
  const [quizSeed, setQuizSeed] = useState<number>(23);
  const [quizPickedId, setQuizPickedId] = useState<string | null>(null);
  const [quizCorrect, setQuizCorrect] = useState<number>(0);
  const [quizTotal, setQuizTotal] = useState<number>(0);

  // Lexicon search & self-check state
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [lexiconLetter, setLexiconLetter] = useState<string>('Tümü');
  const [lexiconScope, setLexiconScope] = useState<'ders' | 'kumulatif' | 'tumu'>('ders');
  const [lexiconShuffleSeed, setLexiconShuffleSeed] = useState<number>(
    () => (Date.now() % 90000) + 37
  );
  const [hideMeanings, setHideMeanings] = useState<boolean>(false);
  const [revealedRowIds, setRevealedRowIds] = useState<Record<string, boolean>>({});

  // Fluent static MP3 audio state (GitHub Pages CDN + unlocked persistent HTMLAudioElement + Web Audio fallback)
  const [speakingSpeed, setSpeakingSpeed] = useState<VoiceSpeed | null>(null);
  const [loadingVoiceSpeed, setLoadingVoiceSpeed] = useState<VoiceSpeed | null>(null);
  const [speakingLang, setSpeakingLang] = useState<AudioLang | null>(null);
  const [loadingVoiceLang, setLoadingVoiceLang] = useState<AudioLang | null>(null);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const audioCacheRef = useRef<Map<string, string>>(new Map());
  const audioRawBytesRef = useRef<Map<string, ArrayBuffer>>(new Map());
  const audioInflightRef = useRef<Map<string, Promise<string | null>>>(new Map());
  const apiTtsUnavailableRef = useRef<boolean>(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const activeBufferSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const audioElementRef = useRef<HTMLAudioElement | null>(null);
  const activeUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const htmlAudioUnlockedRef = useRef<boolean>(false);
  const userGestureSeenRef = useRef<boolean>(false);
  const ttsAbortRef = useRef<AbortController | null>(null);
  const playNonceRef = useRef<number>(0);
  const speechActiveRef = useRef<boolean>(false);
  const speechEndedAtRef = useRef<number>(0);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const markSpeechFinished = useCallback(() => {
    if (speechActiveRef.current) {
      speechActiveRef.current = false;
      speechEndedAtRef.current = Date.now();
    }
  }, []);

  const ensureAudioElement = useCallback((): HTMLAudioElement => {
    if (!audioElementRef.current) {
      const el = new Audio();
      el.preload = 'auto';
      el.muted = false;
      el.volume = 1;
      el.setAttribute('playsinline', 'true');
      el.setAttribute('webkit-playsinline', 'true');
      audioElementRef.current = el;
    }
    return audioElementRef.current;
  }, []);

  const unlockAudioSession = useCallback(
    (options?: { skipSilentPrime?: boolean }) => {
      if (typeof window === 'undefined') return;
      userGestureSeenRef.current = true;

      // Route iOS 17+ audio through playback channel so sound plays even with hardware silent switch ON
      try {
        const nav = navigator as Navigator & { audioSession?: { type: string } };
        if (nav.audioSession && nav.audioSession.type !== 'playback') {
          nav.audioSession.type = 'playback';
        }
      } catch {
        // ignore unsupported audioSession API
      }

      // Unlock persistent HTMLAudioElement synchronously inside the user gesture
      try {
        const el = ensureAudioElement();
        if (!htmlAudioUnlockedRef.current && !options?.skipSilentPrime && el.paused) {
          el.onloadedmetadata = null;
          el.onplay = null;
          el.onended = null;
          el.onerror = null;
          el.muted = false;
          el.volume = 1;
          el.src = SILENT_WAV_DATA_URI;
          const p = el.play();
          if (p && typeof p.then === 'function') {
            p.then(() => {
              htmlAudioUnlockedRef.current = true;
            }).catch(() => {
              // will retry on next gesture
            });
          } else {
            htmlAudioUnlockedRef.current = true;
          }
        }
      } catch {
        // ignore HTMLAudioElement unlock errors
      }

      // Also unlock Web Audio API context as a resilient secondary engine
      try {
        const AudioCtxCtor =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (AudioCtxCtor) {
          if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
            audioCtxRef.current = new AudioCtxCtor();
            drMacDecodedBuffers.clear();
          }
          const ctx = audioCtxRef.current;
          if (ctx.state === 'suspended' || (ctx.state as string) === 'interrupted') {
            void ctx.resume().catch(() => {});
          }
          const silent = ctx.createBuffer(1, 1, 22050);
          const src = ctx.createBufferSource();
          src.buffer = silent;
          src.connect(ctx.destination);
          src.start(0);
        }
      } catch {
        // ignore Web Audio unlock errors
      }
    },
    [ensureAudioElement]
  );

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
        audioElementRef.current.onloadedmetadata = null;
        audioElementRef.current.onplay = null;
        audioElementRef.current.onended = null;
        audioElementRef.current.onerror = null;
        audioElementRef.current.pause();
      } catch {
        // ignore
      }
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
          window.speechSynthesis.cancel();
        }
      } catch {
        // ignore
      }
    }
    activeUtteranceRef.current = null;
    speechActiveRef.current = false;
    setSpeakingSpeed(null);
    setLoadingVoiceSpeed(null);
    setSpeakingLang(null);
    setLoadingVoiceLang(null);
  }, []);

  // Unlock audio on user gestures (click/touchend/keydown) and re-unlock if mobile OS suspends audio after tab switch
  useEffect(() => {
    const onGesture = () => {
      const ctxState = audioCtxRef.current?.state as string | undefined;
      if (
        !htmlAudioUnlockedRef.current ||
        !userGestureSeenRef.current ||
        ctxState === 'suspended' ||
        ctxState === 'interrupted'
      ) {
        unlockAudioSession();
      }
    };
    window.addEventListener('click', onGesture, { passive: true, capture: true });
    window.addEventListener('touchend', onGesture, { passive: true, capture: true });
    window.addEventListener('keydown', onGesture, { passive: true, capture: true });

    // Warm up browser speechSynthesis voice list for Tier-3 fallback
    let cleanupVoices: (() => void) | undefined;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.getVoices();
        const onVoicesChanged = () => {
          try {
            window.speechSynthesis.getVoices();
          } catch {
            // ignore
          }
        };
        window.speechSynthesis.addEventListener?.('voiceschanged', onVoicesChanged);
        cleanupVoices = () => {
          window.speechSynthesis.removeEventListener?.('voiceschanged', onVoicesChanged);
        };
      } catch {
        // ignore
      }
    }

    return () => {
      window.removeEventListener('click', onGesture, { capture: true });
      window.removeEventListener('touchend', onGesture, { capture: true });
      window.removeEventListener('keydown', onGesture, { capture: true });
      cleanupVoices?.();
    };
  }, [unlockAudioSession]);

  // Lock background scroll & rubber-band overscroll so studio feels like a fixed native app screen
  useEffect(() => {
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverscroll = document.body.style.overscrollBehavior;
    const prevHtmlOverscroll = document.documentElement.style.overscrollBehavior;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overscrollBehavior = 'none';
    document.documentElement.style.overscrollBehavior = 'none';
    const cacheMap = audioCacheRef.current;
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overscrollBehavior = prevBodyOverscroll;
      document.documentElement.style.overscrollBehavior = prevHtmlOverscroll;
      stopActiveAudio();
      for (const url of cacheMap.values()) {
        URL.revokeObjectURL(url);
      }
      cacheMap.clear();
    };
  }, [stopActiveAudio]);

  // Load vector store (prefer custom uploaded deck in Dr.Mac2 if present)
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    const customSaved = loadCustomDrMac2Store(storageKeys.customStore);
    if (customSaved) {
      setStore(customSaved);
      setHasCustomDeck(true);
      setLoading(false);
      return;
    }
    loadDrMacVectorStore(variant)
      .then((data) => {
        if (!cancelled) {
          setStore(data);
          setHasCustomDeck(false);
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
  }, [variant, storageKeys.customStore]);

  // Persist
  useEffect(() => {
    try {
      localStorage.setItem(storageKeys.progress, JSON.stringify(progress));
    } catch {
      // ignore
    }
  }, [progress, storageKeys.progress]);

  useEffect(() => {
    try {
      localStorage.setItem(storageKeys.prefs, JSON.stringify(prefs));
    } catch {
      // ignore
    }
  }, [prefs, storageKeys.prefs]);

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
    async (
      text: string,
      speed: VoiceSpeed,
      wordId?: string,
      audioLang: AudioLang = 'target',
      sentenceKey?: string
    ): Promise<string | null> => {
      const clean = text.trim();
      const resolvedId = wordId || (audioLang === 'target' ? wordIdByText.get(clean.toLowerCase()) : undefined);
      const cacheKey = sentenceKey
        ? `sentence:${sentenceKey}`
        : `${variant}:${audioLang}:${speed}:${resolvedId || clean.toLowerCase()}`;

      const cached = audioCacheRef.current.get(cacheKey);
      if (cached) return cached;

      const inflight = audioInflightRef.current.get(cacheKey);
      if (inflight) return inflight;

      const loader = (async (): Promise<string | null> => {
        // Tier 0 (Primary for Cümle Kur — Packed static Lesson 1 sentence MP3 bundle)
        if (sentenceKey) {
          try {
            const [sentIndex, sentPack] = await Promise.all([
              loadDrMacSentenceAudioIndex(),
              loadDrMacSentenceAudioPack(),
            ]);
            const range = sentIndex?.clips?.[sentenceKey];
            if (range && sentPack) {
              const [offset, length] = range;
              if (offset >= 0 && length > 128 && offset + length <= sentPack.byteLength) {
                const slice = sentPack.slice(offset, offset + length);
                audioRawBytesRef.current.set(cacheKey, slice);
                const blob = new Blob([slice], { type: 'audio/mpeg' });
                const objectUrl = URL.createObjectURL(blob);
                audioCacheRef.current.set(cacheKey, objectUrl);
                return objectUrl;
              }
            }
          } catch {
            // Fall through to dynamic TTS tier
          }
        }

        // Tier 1 (Primary for Words — Packed static GitHub Pages MP3 bundle): 1 single fetch, 0ms slicing
        if (resolvedId) {
          try {
            const [audioIndex, packBuffer] = await Promise.all([
              loadDrMacAudioIndex(variant, audioLang),
              loadDrMacAudioPack(variant, speed, audioLang),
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

        // Tier 2 (Live server TTS API with automatic MP3 fallback for custom Serbest Kur sentences)
        if (!apiTtsUnavailableRef.current) {
          try {
            const apiLang = audioLang === 'tr' ? 'tr' : isArabic ? 'ar' : 'en';
            const res = await fetch('/api/drmac/tts', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                text:
                  audioLang === 'tr'
                    ? cleanTurkishForSpeechClient(clean)
                    : cleanEnglishForSpeech(clean, isArabic),
                speed,
                lang: apiLang,
              }),
            });
            const contentType = (res.headers.get('content-type') || '').toLowerCase();
            if (res.status === 404 || res.status === 405 || contentType.includes('text/html')) {
              apiTtsUnavailableRef.current = true;
            } else if (res.ok) {
              const arrayBuf = await res.arrayBuffer();
              if (arrayBuf.byteLength > 256) {
                audioRawBytesRef.current.set(cacheKey, arrayBuf);
                const mime = contentType.includes('mpeg') ? 'audio/mpeg' : 'audio/wav';
                const blob = new Blob([arrayBuf], { type: mime });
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
    [wordIdByText, variant, isArabic]
  );

  const speakWithBrowserFallback = useCallback(
    (text: string, speed: VoiceSpeed, nonce: number, audioLang: AudioLang = 'target'): boolean => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
      const clean =
        audioLang === 'tr'
          ? cleanTurkishForSpeechClient(text)
          : cleanEnglishForSpeech(text, isArabic);
      if (!clean) return false;
      try {
        if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
          window.speechSynthesis.cancel();
        }
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }
        const utter = new SpeechSynthesisUtterance(clean);
        const resolvedLang: 'en' | 'ar' | 'tr' =
          audioLang === 'tr' ? 'tr' : isArabic ? 'ar' : 'en';
        utter.lang = resolvedLang === 'tr' ? 'tr-TR' : resolvedLang === 'ar' ? 'ar-SA' : 'en-US';
        const voice = pickFluentVoiceForLang(resolvedLang);
        if (voice) utter.voice = voice;
        utter.rate = resolvedLang === 'tr' ? 0.98 : speed === 'slow' ? 0.78 : 0.96;
        utter.pitch = 1.0;
        utter.volume = 1.0;
        utter.onstart = () => {
          if (playNonceRef.current !== nonce) return;
          setLoadingVoiceSpeed(null);
          setLoadingVoiceLang(null);
          setSpeakingSpeed(speed);
          setSpeakingLang(audioLang);
        };
        utter.onend = () => {
          if (activeUtteranceRef.current === utter) activeUtteranceRef.current = null;
          if (playNonceRef.current !== nonce) return;
          markSpeechFinished();
          setSpeakingSpeed(null);
          setLoadingVoiceSpeed(null);
          setSpeakingLang(null);
          setLoadingVoiceLang(null);
        };
        utter.onerror = () => {
          if (activeUtteranceRef.current === utter) activeUtteranceRef.current = null;
          if (playNonceRef.current !== nonce) return;
          markSpeechFinished();
          setSpeakingSpeed(null);
          setLoadingVoiceSpeed(null);
          setSpeakingLang(null);
          setLoadingVoiceLang(null);
        };
        activeUtteranceRef.current = utter;
        window.speechSynthesis.speak(utter);
        return true;
      } catch {
        return false;
      }
    },
    [isArabic, markSpeechFinished]
  );

  const playSliceWithAudioContext = useCallback(
    async (
      speed: VoiceSpeed,
      resolvedId: string,
      nonce: number,
      audioLang: AudioLang = 'target'
    ): Promise<boolean> => {
      if (typeof window === 'undefined') return false;
      try {
        const AudioCtxCtor =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtxCtor) return false;
        if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
          audioCtxRef.current = new AudioCtxCtor();
          drMacDecodedBuffers.clear();
        }
        const ctx = audioCtxRef.current;
        if (ctx.state === 'suspended' || (ctx.state as string) === 'interrupted') {
          // Never hang indefinitely on ctx.resume() when autoplay policy blocks before a user gesture
          await Promise.race([
            ctx.resume().catch(() => {}),
            new Promise<void>((resolve) => window.setTimeout(resolve, 220)),
          ]);
        }
        if (playNonceRef.current !== nonce) return true;
        if (ctx.state !== 'running') return false;

        const bufKey = `${variant}:${audioLang}:${speed}:${resolvedId}`;
        let audioBuffer = drMacDecodedBuffers.get(bufKey);
        if (!audioBuffer) {
          const [audioIndex, packBuffer] = await Promise.all([
            loadDrMacAudioIndex(variant, audioLang),
            loadDrMacAudioPack(variant, speed, audioLang),
          ]);
          if (playNonceRef.current !== nonce) return true;
          const range = audioIndex?.[speed]?.[resolvedId];
          if (!range || !packBuffer) return false;
          const [offset, length] = range;
          if (offset < 0 || length <= 128 || offset + length > packBuffer.byteLength) return false;
          const sliceCopy = packBuffer.slice(offset, offset + length);
          audioBuffer = await ctx.decodeAudioData(sliceCopy);
          if (drMacDecodedBuffers.size > 320) {
            const firstKey = drMacDecodedBuffers.keys().next().value;
            if (firstKey) drMacDecodedBuffers.delete(firstKey);
          }
          drMacDecodedBuffers.set(bufKey, audioBuffer);
        }

        if (playNonceRef.current !== nonce) return true;

        const source = ctx.createBufferSource();
        source.buffer = audioBuffer;
        // Slow packs are already studio-slow (Turkish pack uses atempo=0.76); keep clarity crisp with natural pitch
        source.playbackRate.value = speed === 'slow' ? (audioLang === 'tr' ? 1.0 : 0.94) : 1.0;
        source.connect(ctx.destination);
        activeBufferSourceRef.current = source;

        setLoadingVoiceSpeed(null);
        setLoadingVoiceLang(null);
        setSpeakingSpeed(speed);
        setSpeakingLang(audioLang);

        source.onended = () => {
          if (activeBufferSourceRef.current === source) {
            activeBufferSourceRef.current = null;
          }
          if (playNonceRef.current !== nonce) return;
          markSpeechFinished();
          setSpeakingSpeed(null);
          setLoadingVoiceSpeed(null);
          setSpeakingLang(null);
          setLoadingVoiceLang(null);
        };

        source.start(0);
        return true;
      } catch {
        return false;
      }
    },
    [variant, markSpeechFinished]
  );

  const playUrlWithHtmlAudio = useCallback(
    async (
      objectUrl: string,
      speed: VoiceSpeed,
      nonce: number,
      audioLang: AudioLang = 'target',
      onAsyncError?: () => void
    ): Promise<'played' | 'aborted' | 'blocked' | 'error'> => {
      try {
        const audio = ensureAudioElement() as HTMLAudioElement & {
          preservesPitch?: boolean;
          webkitPreservesPitch?: boolean;
          mozPreservesPitch?: boolean;
        };
        const targetRate = speed === 'slow' ? (audioLang === 'tr' ? 1.0 : 0.88) : 1.0;

        audio.preload = 'auto';
        audio.muted = false;
        audio.volume = 1;
        audio.preservesPitch = true;
        audio.webkitPreservesPitch = true;
        audio.mozPreservesPitch = true;
        audio.defaultPlaybackRate = targetRate;
        audio.playbackRate = targetRate;

        audio.onloadedmetadata = () => {
          if (playNonceRef.current !== nonce) return;
          audio.playbackRate = targetRate;
        };
        audio.onplay = () => {
          if (playNonceRef.current !== nonce) return;
          audio.playbackRate = targetRate;
          setLoadingVoiceSpeed(null);
          setLoadingVoiceLang(null);
          setSpeakingSpeed(speed);
          setSpeakingLang(audioLang);
        };
        audio.onended = () => {
          if (playNonceRef.current !== nonce) return;
          markSpeechFinished();
          setSpeakingSpeed(null);
          setLoadingVoiceSpeed(null);
          setSpeakingLang(null);
          setLoadingVoiceLang(null);
        };
        audio.onerror = () => {
          if (playNonceRef.current !== nonce) return;
          setSpeakingSpeed(null);
          setLoadingVoiceSpeed(null);
          setSpeakingLang(null);
          setLoadingVoiceLang(null);
          if (onAsyncError) {
            onAsyncError();
          } else {
            markSpeechFinished();
          }
        };

        if (audio.src !== objectUrl) {
          audio.src = objectUrl;
        } else {
          try {
            audio.currentTime = 0;
          } catch {
            audio.src = objectUrl;
          }
        }

        await audio.play();
        if (playNonceRef.current !== nonce) return 'aborted';
        htmlAudioUnlockedRef.current = true;
        audio.playbackRate = targetRate;
        setLoadingVoiceSpeed(null);
        setLoadingVoiceLang(null);
        setSpeakingSpeed(speed);
        setSpeakingLang(audioLang);
        return 'played';
      } catch (err) {
        if (playNonceRef.current !== nonce) return 'aborted';
        if (err instanceof DOMException && err.name === 'NotAllowedError') {
          return 'blocked';
        }
        return 'error';
      }
    },
    [ensureAudioElement, markSpeechFinished]
  );

  const playRawBufferWithAudioContext = useCallback(
    async (
      rawBuffer: ArrayBuffer,
      speed: VoiceSpeed,
      nonce: number,
      audioLang: AudioLang = 'target'
    ): Promise<boolean> => {
      if (typeof window === 'undefined') return false;
      try {
        const AudioCtxCtor =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtxCtor) return false;
        if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
          audioCtxRef.current = new AudioCtxCtor();
          drMacDecodedBuffers.clear();
        }
        const ctx = audioCtxRef.current;
        if (ctx.state === 'suspended' || (ctx.state as string) === 'interrupted') {
          await Promise.race([
            ctx.resume().catch(() => {}),
            new Promise<void>((resolve) => window.setTimeout(resolve, 250)),
          ]);
        }
        if (playNonceRef.current !== nonce || ctx.state !== 'running') return false;
        const decoded = await ctx.decodeAudioData(rawBuffer.slice(0));
        if (playNonceRef.current !== nonce) return true;
        const source = ctx.createBufferSource();
        source.buffer = decoded;
        source.playbackRate.value = audioLang === 'tr' ? 1.0 : speed === 'slow' ? 0.9 : 1.0;
        source.connect(ctx.destination);
        activeBufferSourceRef.current = source;
        setLoadingVoiceSpeed(null);
        setLoadingVoiceLang(null);
        setSpeakingSpeed(speed);
        setSpeakingLang(audioLang);
        source.onended = () => {
          if (activeBufferSourceRef.current === source) activeBufferSourceRef.current = null;
          if (playNonceRef.current !== nonce) return;
          markSpeechFinished();
          setSpeakingSpeed(null);
          setLoadingVoiceSpeed(null);
          setSpeakingLang(null);
          setLoadingVoiceLang(null);
        };
        source.start(0);
        return true;
      } catch {
        return false;
      }
    },
    [markSpeechFinished]
  );

  const speakEnglish = useCallback(
    async (
      text: string,
      speed: VoiceSpeed = prefs.voiceSpeed,
      wordId?: string,
      options?: { userInitiated?: boolean; lang?: AudioLang; sentenceKey?: string }
    ) => {
      if (typeof window === 'undefined' || !text.trim()) return;
      const userInitiated = Boolean(options?.userInitiated);
      const audioLang: AudioLang = options?.lang === 'tr' ? 'tr' : 'target';
      const sentenceKey = options?.sentenceKey;
      const clean = text.trim();
      const resolvedId = wordId || (audioLang === 'target' ? wordIdByText.get(clean.toLowerCase()) : undefined);
      const cacheKey = sentenceKey
        ? `sentence:${sentenceKey}`
        : `${variant}:${audioLang}:${speed}:${resolvedId || clean.toLowerCase()}`;

      // Check synchronously if static MP3 slice (sentence or word) is already cached for 0-await playback
      const syncObjectUrl =
        getCachedSentenceClipUrl(audioCacheRef.current, sentenceKey) ||
        getCachedSliceObjectUrl(variant, audioCacheRef.current, speed, resolvedId, audioLang) ||
        audioCacheRef.current.get(cacheKey) ||
        null;

      stopActiveAudio();
      const nonce = playNonceRef.current;
      speechActiveRef.current = true;
      const controller = new AbortController();
      ttsAbortRef.current = controller;
      setVoiceError(null);

      if (userInitiated) {
        unlockAudioSession({ skipSilentPrime: Boolean(syncObjectUrl) });
      }

      // If no static bundle ID and server TTS is known unavailable, call SpeechSynthesis synchronously inside user gesture
      if (!syncObjectUrl && !resolvedId && !sentenceKey && apiTtsUnavailableRef.current) {
        const started = speakWithBrowserFallback(clean, speed, nonce, audioLang);
        if (!started && playNonceRef.current === nonce) {
          markSpeechFinished();
          if (userInitiated) {
            setVoiceError('Ses dosyası oynatılamadı.');
          }
        }
        return;
      }

      if (!syncObjectUrl) {
        const isDecodedCached = resolvedId
          ? drMacDecodedBuffers.has(`${variant}:${audioLang}:${speed}:${resolvedId}`)
          : false;
        if (!isDecodedCached) {
          setLoadingVoiceSpeed(speed);
          setLoadingVoiceLang(audioLang);
        }
      }

      // Tier 1 (Primary — Persistent HTMLAudioElement): Plays audibly on ALL devices including iOS hardware silent mode
      const objectUrl =
        syncObjectUrl || (await fetchRealVoiceUrl(clean, speed, resolvedId, audioLang, sentenceKey));
      if (playNonceRef.current !== nonce) return;

      if (objectUrl) {
        const htmlResult = await playUrlWithHtmlAudio(objectUrl, speed, nonce, audioLang, () => {
          if (playNonceRef.current !== nonce) return;
          void (async () => {
            if (resolvedId) {
              const ok = await playSliceWithAudioContext(speed, resolvedId, nonce, audioLang);
              if (ok || playNonceRef.current !== nonce) return;
            }
            const rawBytes = audioRawBytesRef.current.get(cacheKey);
            if (rawBytes) {
              const ok = await playRawBufferWithAudioContext(rawBytes, speed, nonce, audioLang);
              if (ok || playNonceRef.current !== nonce) return;
            }
            const started = speakWithBrowserFallback(clean, speed, nonce, audioLang);
            if (!started && playNonceRef.current === nonce) {
              markSpeechFinished();
              setVoiceError('Ses dosyası oynatılamadı.');
            }
          })();
        });

        if (htmlResult === 'played' || htmlResult === 'aborted' || playNonceRef.current !== nonce) {
          return;
        }
      }

      // Tier 2 (Secondary — Web Audio API): Decodes word slice OR fetched sentence buffer through already-unlocked AudioContext
      if (resolvedId) {
        const playedViaWebAudio = await playSliceWithAudioContext(speed, resolvedId, nonce, audioLang);
        if (playedViaWebAudio || playNonceRef.current !== nonce) {
          return;
        }
      }

      const rawBytes = audioRawBytesRef.current.get(cacheKey);
      if (rawBytes) {
        const playedRaw = await playRawBufferWithAudioContext(rawBytes, speed, nonce, audioLang);
        if (playedRaw || playNonceRef.current !== nonce) {
          return;
        }
      }

      if (playNonceRef.current !== nonce) return;
      setLoadingVoiceSpeed(null);
      setLoadingVoiceLang(null);
      setSpeakingSpeed(null);
      setSpeakingLang(null);

      // Tier 3 (Tertiary — Browser SpeechSynthesis fallback)
      if (userInitiated || userGestureSeenRef.current) {
        const started = speakWithBrowserFallback(clean, speed, nonce, audioLang);
        if (!started && playNonceRef.current === nonce) {
          markSpeechFinished();
          if (userInitiated) {
            setVoiceError('Ses dosyası oynatılamadı.');
          }
        }
      } else {
        markSpeechFinished();
      }
    },
    [
      variant,
      prefs.voiceSpeed,
      wordIdByText,
      stopActiveAudio,
      unlockAudioSession,
      fetchRealVoiceUrl,
      playUrlWithHtmlAudio,
      playSliceWithAudioContext,
      playRawBufferWithAudioContext,
      speakWithBrowserFallback,
      markSpeechFinished,
    ]
  );

  const getWordStatus = useCallback(
    (id: string): MasteryStatus => progress[id]?.status || 'new',
    [progress]
  );

  // Lessons (1. Ders, 2. Ders, 3. Ders, ...)
  const lessons = useMemo<DrMacLesson[]>(() => store?.lessons || [], [store]);

  // Single cumulative lesson combining all added lessons from Lesson 1 to the latest added lesson
  const cumulativeLessonsVirtual = useMemo<DrMacLesson[]>(() => {
    if (lessons.length <= 1) return [];
    const seen = new Set<string>();
    const wordIds: string[] = [];
    const pairs: [string, string][] = [];
    for (const lesson of lessons) {
      for (const id of lesson.wordIds) {
        if (!seen.has(id)) {
          seen.add(id);
          wordIds.push(id);
        }
      }
      if (lesson.pairs) {
        pairs.push(...lesson.pairs);
      }
    }
    const firstNo = lessons[0].lessonNo;
    const lastNo = lessons[lessons.length - 1].lessonNo;
    return [
      {
        id: ALL_LESSONS_ID,
        lessonNo: 0,
        title: `${firstNo}–${lastNo}. Ders`,
        subtitle: 'Kümülatif (Tümü)',
        note: `${firstNo}. dersten ${lastNo}. derse kadar eklenen tüm kelimeler birlikte çalışılır.`,
        wordIds,
        pairs,
      },
    ];
  }, [lessons]);

  // Single cumulative lesson covering all added lessons from Lesson 1 onward
  const allAddedLessonsVirtual = cumulativeLessonsVirtual[0] || null;

  const findLessonById = useCallback(
    (id: string | null | undefined): DrMacLesson | null => {
      if (!id) return null;
      if (isCumulativeLessonId(id)) {
        return allAddedLessonsVirtual;
      }
      return lessons.find((l) => l.id === id) || null;
    },
    [allAddedLessonsVirtual, lessons]
  );

  const wordLessonTitleMap = useMemo<Map<string, string>>(() => {
    const map = new Map<string, string>();
    for (const lesson of lessons) {
      for (const wid of lesson.wordIds) {
        if (!map.has(wid)) map.set(wid, lesson.title);
      }
    }
    return map;
  }, [lessons]);

  const activeLesson = useMemo<DrMacLesson | null>(() => {
    if (!prefs.activeLessonId || lessons.length === 0) return null;
    const hit = findLessonById(prefs.activeLessonId);
    if (hit) return hit;
    if (prefs.activeLessonId === ALL_LESSONS_ID) {
      return allAddedLessonsVirtual || lessons[0] || null;
    }
    return null;
  }, [lessons, prefs.activeLessonId, findLessonById, allAddedLessonsVirtual]);

  const activeLessonWords = useMemo<DrMacWordEntry[]>(() => {
    if (!store || !activeLesson) return [];
    return getDrMacLessonWords(store, activeLesson);
  }, [store, activeLesson]);

  const allAddedLessonsWords = useMemo<DrMacWordEntry[]>(() => {
    if (!store || !allAddedLessonsVirtual) return [];
    return getDrMacLessonWords(store, allAddedLessonsVirtual);
  }, [store, allAddedLessonsVirtual]);

  const isAkisAllDictionary =
    akisLessonOverride === ALL_DICTIONARY_ID ||
    (akisLessonOverride === null && !activeLesson && prefs.activePack === 0);

  // In Akış, support any selected cumulative (1–3. Ders, 1–2. Ders), single lesson, or full dictionary
  const effectiveAkisLesson = useMemo<DrMacLesson | null>(() => {
    if (isAkisAllDictionary) return null;
    if (akisLessonOverride) {
      return findLessonById(akisLessonOverride) || allAddedLessonsVirtual || activeLesson;
    }
    if (!activeLesson) return null;
    if (!allAddedLessonsVirtual) return activeLesson;
    return activeLesson;
  }, [
    isAkisAllDictionary,
    activeLesson,
    allAddedLessonsVirtual,
    akisLessonOverride,
    findLessonById,
  ]);

  const effectiveAkisLessonWords = useMemo<DrMacWordEntry[]>(() => {
    if (!store || !effectiveAkisLesson) return [];
    return getDrMacLessonWords(store, effectiveAkisLesson);
  }, [store, effectiveAkisLesson]);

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
    const isCumulativeAkis = mode === 'akis' && Boolean(effectiveAkisLesson);

    let base: DrMacWordEntry[];
    if (mode === 'akis' && isAkisAllDictionary) {
      base = store.words;
    } else if (isCumulativeAkis) {
      base = effectiveAkisLessonWords;
    } else if (activeLesson) {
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

    // Cumulative / full-dictionary Akış is shuffled by default; single-lesson Akış & Ezber respect prefs.isShuffled
    const isCumulativeAkisActive =
      (isCumulativeAkis && isCumulativeLessonId(effectiveAkisLesson?.id)) ||
      (mode === 'akis' && isAkisAllDictionary);
    if (isCumulativeAkisActive) {
      if (akisCumulativeShuffled) {
        list = seededShuffle(list, akisShuffleSeed);
      }
    } else if (prefs.isShuffled) {
      list = seededShuffle(list, prefs.shuffleSeed);
    }
    return list;
  }, [
    store,
    mode,
    isAkisAllDictionary,
    effectiveAkisLesson,
    effectiveAkisLessonWords,
    akisLessonOverride,
    akisCumulativeShuffled,
    akisShuffleSeed,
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

  const isCumulativeLexicon = Boolean(
    (lexiconScope === 'kumulatif' && allAddedLessonsVirtual) ||
      (lexiconScope === 'ders' && isCumulativeLessonId(activeLesson?.id))
  );

  // Lexicon vector search (cumulative added lessons shuffled, single lesson in order, or full 1. Kur)
  const lexiconItems = useMemo(() => {
    if (!store) return [];
    const trimmed = searchQuery.trim();
    const activeLexiconLesson =
      lexiconScope === 'kumulatif' && allAddedLessonsVirtual
        ? allAddedLessonsVirtual
        : lexiconScope === 'ders'
        ? activeLesson
        : null;
    const showLessonOnly = Boolean(activeLexiconLesson);

    if (trimmed) {
      const hits = searchDrMacVectors(store, trimmed, 60).map((h) => h.word);
      const lessonSet = activeLexiconLesson ? new Set(activeLexiconLesson.wordIds) : null;
      return hits.filter((w) => {
        if (lessonSet && !lessonSet.has(w.id)) return false;
        if (!showLessonOnly && lexiconLetter !== 'Tümü' && w.letter !== lexiconLetter) return false;
        return true;
      });
    }

    const base =
      lexiconScope === 'kumulatif' && allAddedLessonsVirtual
        ? allAddedLessonsWords
        : showLessonOnly
        ? activeLessonWords
        : store.words;
    const filtered = base.filter((w) => {
      if (!showLessonOnly && lexiconLetter !== 'Tümü' && w.letter !== lexiconLetter) return false;
      const st = progress[w.id]?.status || 'new';
      if (scope === 'kalan') return st !== 'known';
      if (scope === 'tekrar') return st === 'learning';
      if (scope === 'ezberlenen') return st === 'known';
      return true;
    });

    if (isCumulativeLexicon) {
      return seededShuffle(filtered, lexiconShuffleSeed);
    }
    return filtered;
  }, [
    store,
    activeLesson,
    activeLessonWords,
    allAddedLessonsVirtual,
    allAddedLessonsWords,
    lexiconScope,
    isCumulativeLexicon,
    lexiconShuffleSeed,
    searchQuery,
    lexiconLetter,
    scope,
    progress,
  ]);

  // Bilingual auto-speak in Ezber: strictly silent until user presses "Başla"
  const lastSpokenRef = useRef<string>('');
  useEffect(() => {
    if (mode !== 'kart' || kartMatchOpen || !currentWord || !prefs.autoSpeak || !audioStarted) {
      if (!audioStarted || mode !== 'kart' || kartMatchOpen) {
        lastSpokenRef.current = '';
      }
      return;
    }
    const speakLang: AudioLang =
      prefs.direction === 'tr-en'
        ? isRevealed
          ? 'target'
          : 'tr'
        : isRevealed
        ? 'tr'
        : 'target';
    const textToSpeak = speakLang === 'tr' ? currentWord.tr : currentWord.speakText;
    const phase = isRevealed ? 'reveal' : 'front';
    const key = `${currentWord.id}:${safeCardIndex}:${prefs.direction}:${phase}:${speakLang}:${prefs.voiceSpeed}`;
    if (lastSpokenRef.current !== key) {
      lastSpokenRef.current = key;
      void speakEnglish(textToSpeak, prefs.voiceSpeed, currentWord.id, { lang: speakLang });
    }
  }, [
    mode,
    currentWord,
    safeCardIndex,
    isRevealed,
    audioStarted,
    prefs.autoSpeak,
    prefs.direction,
    prefs.voiceSpeed,
    speakEnglish,
  ]);

  // Warm up BOTH foreign (EN/AR) and Turkish packed audio bundles so all words play with instant 0ms latency
  useEffect(() => {
    if (!store) return;
    const altSpeed: VoiceSpeed = prefs.voiceSpeed === 'slow' ? 'normal' : 'slow';
    const primaryTimer = window.setTimeout(() => {
      void loadDrMacAudioIndex(variant, 'target');
      void loadDrMacAudioPack(variant, prefs.voiceSpeed, 'target');
      void loadDrMacAudioIndex(variant, 'tr');
      void loadDrMacAudioPack(variant, prefs.voiceSpeed, 'tr');
    }, 100);
    const secondaryTimer = window.setTimeout(() => {
      void loadDrMacAudioPack(variant, altSpeed, 'target');
      void loadDrMacAudioPack(variant, altSpeed, 'tr');
      void loadDrMacSentenceAudioIndex();
      void loadDrMacSentenceAudioPack();
    }, 1200);
    return () => {
      window.clearTimeout(primaryTimer);
      window.clearTimeout(secondaryTimer);
    };
  }, [store, variant, prefs.voiceSpeed]);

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
    unlockAudioSession();
    setGlideDir('next');
    setIsRevealed(false);
    setCardIndex((prev) => (prev + 1) % activeDeck.length);
  }, [activeDeck.length, unlockAudioSession]);

  const goPrevCard = useCallback(() => {
    if (activeDeck.length === 0) return;
    unlockAudioSession();
    setGlideDir('prev');
    setIsRevealed(false);
    setCardIndex((prev) => (prev - 1 + activeDeck.length) % activeDeck.length);
  }, [activeDeck.length, unlockAudioSession]);

  const handleRateCard = useCallback(
    (rating: 'learning' | 'known') => {
      if (!currentWord) return;
      unlockAudioSession();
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
    [currentWord, scope, markWordStatus, activeDeck.length, unlockAudioSession]
  );

  // Bilingual auto-flow voice trigger: strictly silent until user presses "Akışı Başlat"
  const lastAkisSpokenRef = useRef<string>('');
  useEffect(() => {
    if (mode !== 'akis' || !autoRunning || !prefs.autoSpeak) {
      lastAkisSpokenRef.current = '';
      return;
    }
    if (!currentWord) return;
    const speakLang: AudioLang =
      akisDirection === 'en-tr'
        ? autoPhase === 'prompt'
          ? 'target'
          : 'tr'
        : autoPhase === 'prompt'
        ? 'tr'
        : 'target';
    const textToSpeak = speakLang === 'tr' ? currentWord.tr : currentWord.speakText;

    const key = `${currentWord.id}:${safeCardIndex}:${akisDirection}:${autoPhase}:${speakLang}:${prefs.voiceSpeed}:${autoRunSeq}`;
    if (lastAkisSpokenRef.current !== key) {
      lastAkisSpokenRef.current = key;
      void speakEnglish(textToSpeak, prefs.voiceSpeed, currentWord.id, { lang: speakLang });
    }
  }, [
    mode,
    autoRunning,
    currentWord,
    safeCardIndex,
    autoPhase,
    autoRunSeq,
    prefs.autoSpeak,
    akisDirection,
    prefs.voiceSpeed,
    speakEnglish,
  ]);

  // Auto-flow timer loop: waits for long words/phrases to finish speaking before advancing
  useEffect(() => {
    if (mode !== 'akis' || !autoRunning || !currentWord) {
      setAutoTickPct(0);
      return;
    }

    const phaseMs = prefs.autoSpeedSec * 1000;
    const maxWaitMs = Math.max(phaseMs + 14000, 20000);
    const postSpeechPauseMs = 420;
    const startedAt = Date.now();
    setAutoTickPct(0);

    const intervalId = window.setInterval(() => {
      const now = Date.now();
      const elapsed = now - startedAt;

      const htmlEl = audioElementRef.current;
      const htmlPlaying = Boolean(
        htmlEl && !htmlEl.paused && !htmlEl.ended && htmlEl.readyState >= 2
      );
      const synthPlaying =
        typeof window !== 'undefined' &&
        'speechSynthesis' in window &&
        (window.speechSynthesis.speaking || window.speechSynthesis.pending);
      const isAudioBusy =
        prefs.autoSpeak &&
        (speechActiveRef.current ||
          htmlPlaying ||
          synthPlaying ||
          activeBufferSourceRef.current !== null);

      if (isAudioBusy && elapsed < maxWaitMs) {
        setAutoTickPct(Math.min(96, (elapsed / phaseMs) * 100));
        return;
      }

      const waitingPostSpeech =
        prefs.autoSpeak &&
        speechEndedAtRef.current > startedAt &&
        now - speechEndedAtRef.current < postSpeechPauseMs;

      if (elapsed < phaseMs || (waitingPostSpeech && elapsed < maxWaitMs)) {
        setAutoTickPct(Math.min(98, (elapsed / phaseMs) * 100));
        return;
      }

      setAutoTickPct(100);
      window.clearInterval(intervalId);
      if (autoPhase === 'prompt') {
        setAutoPhase('reveal');
      } else {
        setAutoPhase('prompt');
        setCardIndex((prev) => (activeDeck.length > 0 ? (prev + 1) % activeDeck.length : 0));
      }
    }, 55);

    return () => window.clearInterval(intervalId);
  }, [
    mode,
    autoRunning,
    autoPhase,
    currentWord,
    prefs.autoSpeedSec,
    prefs.autoSpeak,
    activeDeck.length,
  ]);

  const cycleAutoSpeed = useCallback(() => {
    setPrefs((p) => ({
      ...p,
      autoSpeedSec: getNextFlowSpeed(p.autoSpeedSec),
    }));
  }, []);

  // Ezber auto-flow loop (1 sn / 3 sn / 5 sn / 8 sn), also waits for active speech to finish
  useEffect(() => {
    if (mode !== 'kart' || kartMatchOpen || !kartAutoFlow || !currentWord) return;
    const phaseMs = prefs.autoSpeedSec * 1000;
    const maxWaitMs = Math.max(phaseMs + 14000, 20000);
    const postSpeechPauseMs = 400;
    const startedAt = Date.now();

    const intervalId = window.setInterval(() => {
      const now = Date.now();
      const elapsed = now - startedAt;
      const htmlEl = audioElementRef.current;
      const htmlPlaying = Boolean(
        htmlEl && !htmlEl.paused && !htmlEl.ended && htmlEl.readyState >= 2
      );
      const synthPlaying =
        typeof window !== 'undefined' &&
        'speechSynthesis' in window &&
        (window.speechSynthesis.speaking || window.speechSynthesis.pending);
      const isAudioBusy =
        prefs.autoSpeak &&
        (speechActiveRef.current ||
          htmlPlaying ||
          synthPlaying ||
          activeBufferSourceRef.current !== null);

      if (isAudioBusy && elapsed < maxWaitMs) return;
      const waitingPostSpeech =
        prefs.autoSpeak &&
        speechEndedAtRef.current > startedAt &&
        now - speechEndedAtRef.current < postSpeechPauseMs;
      if (elapsed < phaseMs || (waitingPostSpeech && elapsed < maxWaitMs)) return;

      window.clearInterval(intervalId);
      if (!isRevealed) {
        setIsRevealed(true);
      } else {
        setIsRevealed(false);
        setCardIndex((prev) => (activeDeck.length > 0 ? (prev + 1) % activeDeck.length : 0));
      }
    }, 80);

    return () => window.clearInterval(intervalId);
  }, [
    mode,
    kartAutoFlow,
    isRevealed,
    currentWord,
    prefs.autoSpeedSec,
    prefs.autoSpeak,
    activeDeck.length,
  ]);

  // Test auto-advance after picking an option using prefs.autoSpeedSec (1 sn / 3 sn / 5 sn / 8 sn)
  useEffect(() => {
    if (mode !== 'test' || quizPickedId === null) return;
    const timerId = window.setTimeout(() => {
      setQuizPickedId(null);
      setQuizIndex((prev) => prev + 1);
      setQuizSeed((s) => s + 11);
    }, prefs.autoSpeedSec * 1000);
    return () => window.clearTimeout(timerId);
  }, [mode, quizPickedId, prefs.autoSpeedSec]);

  // Sözlük auto-flow highlight + scroll + optional speech (1 sn / 3 sn / 5 sn / 8 sn)
  useEffect(() => {
    if (mode !== 'sozluk' || !lexiconAutoFlow || lexiconItems.length === 0) return;
    const safeIdx = lexiconFlowIndex % lexiconItems.length;
    const activeWord = lexiconItems[safeIdx];
    if (activeWord) {
      lexiconRowRefs.current[activeWord.id]?.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      });
      if (prefs.autoSpeak) {
        void speakEnglish(activeWord.speakText, prefs.voiceSpeed, activeWord.id, {
          lang: 'target',
        });
      }
    }
    const timerId = window.setTimeout(() => {
      setLexiconFlowIndex((prev) => (prev + 1) % lexiconItems.length);
    }, prefs.autoSpeedSec * 1000);
    return () => window.clearTimeout(timerId);
  }, [
    mode,
    lexiconAutoFlow,
    lexiconFlowIndex,
    lexiconItems,
    prefs.autoSpeedSec,
    prefs.autoSpeak,
    prefs.voiceSpeed,
    speakEnglish,
  ]);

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
      if (audioStarted && prefs.autoSpeak) {
        void speakEnglish(currentQuizWord.speakText, prefs.voiceSpeed, currentQuizWord.id, {
          userInitiated: true,
        });
      }
    },
    [
      currentQuizWord,
      quizPickedId,
      markWordStatus,
      audioStarted,
      prefs.autoSpeak,
      prefs.voiceSpeed,
      speakEnglish,
    ]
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

      if (mode === 'kart' && !kartMatchOpen && currentWord) {
        if (e.code === 'Space' || e.key === 'Enter') {
          e.preventDefault();
          unlockAudioSession();
          setIsRevealed((r) => !r);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          goNextCard();
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          goPrevCard();
        } else if (e.key.toLowerCase() === 's') {
          e.preventDefault();
          void speakEnglish(currentWord.speakText, prefs.voiceSpeed, currentWord.id, {
            userInitiated: true,
          });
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
          setAutoRunning((r) => {
            if (r) {
              stopActiveAudio();
              return false;
            }
            unlockAudioSession();
            setAutoRunSeq((s) => s + 1);
            return true;
          });
        } else if (e.key === 'Enter' && currentWord) {
          e.preventDefault();
          unlockAudioSession();
          if (autoPhase === 'prompt') {
            setAutoPhase('reveal');
          } else {
            setAutoPhase('prompt');
            goNextCard();
          }
        } else if (e.key.toLowerCase() === 's' && currentWord) {
          e.preventDefault();
          void speakEnglish(currentWord.speakText, prefs.voiceSpeed, currentWord.id, {
            userInitiated: true,
          });
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          setAutoPhase('prompt');
          goNextCard();
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          setAutoPhase('prompt');
          goPrevCard();
        }
      } else if (mode === 'test' && testSubMode === 'kelime' && currentQuizWord) {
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
    kartMatchOpen,
    testSubMode,
    currentWord,
    isRevealed,
    autoPhase,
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
    unlockAudioSession,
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
    const isCum = isCumulativeLessonId(lessonId);
    setPrefs((p) => ({
      ...p,
      activeLessonId: lessonId,
      isShuffled: isCum ? true : p.isShuffled,
      shuffleSeed: isCum ? p.shuffleSeed + 1 : p.shuffleSeed,
    }));
    setAkisLessonOverride(lessonId);
    if (isCum) {
      setAkisCumulativeShuffled(true);
      setAkisShuffleSeed((s) => s + 137 + (Date.now() % 97));
      setLexiconShuffleSeed((s) => s + 137 + (Date.now() % 97));
    }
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
    setAkisLessonOverride(packNo === 0 ? ALL_DICTIONARY_ID : null);
    if (packNo === 0) {
      setAkisCumulativeShuffled(true);
      setAkisShuffleSeed((s) => s + 137 + (Date.now() % 97));
    }
    setLexiconScope('tumu');
    setCardIndex(0);
    setQuizIndex(0);
    setQuizPickedId(null);
    setIsRevealed(false);
    setAutoPhase('prompt');
  };

  const handleSelectLessonDropdown = (nextValue: string) => {
    if (nextValue === ALL_DICTIONARY_ID) {
      selectPack(0);
      return;
    }
    if (nextValue.startsWith(ACTIVE_PACK_PREFIX)) {
      const packNo = Number(nextValue.slice(ACTIVE_PACK_PREFIX.length));
      if (Number.isFinite(packNo) && packNo > 0) {
        selectPack(packNo);
        return;
      }
    }
    selectLesson(nextValue);
  };

  const currentLessonDropdownValue = (() => {
    if (mode === 'sozluk') {
      if (lexiconScope === 'tumu') return ALL_DICTIONARY_ID;
      if (lexiconScope === 'kumulatif' && allAddedLessonsVirtual) return ALL_LESSONS_ID;
      if (activeLesson) return activeLesson.id;
      return ALL_DICTIONARY_ID;
    }
    if (mode === 'akis') {
      if (isAkisAllDictionary) return ALL_DICTIONARY_ID;
      if (effectiveAkisLesson) return effectiveAkisLesson.id;
      if (activePackMeta) return `${ACTIVE_PACK_PREFIX}${activePackMeta.packNo}`;
      return ALL_DICTIONARY_ID;
    }
    if (activeLesson) return activeLesson.id;
    if (activePackMeta) return `${ACTIVE_PACK_PREFIX}${activePackMeta.packNo}`;
    return ALL_DICTIONARY_ID;
  })();

  const renderLessonDropdown = (compact = false) => {
    if (lessons.length === 0) {
      return (
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="font-serif font-bold text-xs sm:text-sm truncate cursor-pointer hover:underline"
        >
          {activePackMeta ? `Tur ${activePackMeta.packNo}` : 'Sözlük'}
        </button>
      );
    }

    return (
      <select
        aria-label="Ders veya kümülatif kapsam seç"
        value={currentLessonDropdownValue}
        onChange={(e) => handleSelectLessonDropdown(e.target.value)}
        className={`kindle-btn-secondary rounded-lg border font-semibold cursor-pointer focus:outline-none focus:ring-2 focus:ring-slate-400/50 truncate ${
          compact
            ? 'h-7 sm:h-8 px-1.5 sm:px-2 text-[11px] sm:text-xs min-w-0 max-w-[132px] sm:max-w-[235px]'
            : 'min-h-[40px] px-2.5 text-xs sm:text-sm max-w-[240px] sm:max-w-[280px]'
        }`}
      >
        {cumulativeLessonsVirtual.length > 0 && (
          <optgroup label="Kümülatif Ders">
            {cumulativeLessonsVirtual.map((cum) => (
              <option key={cum.id} value={cum.id}>
                Kümülatif: {cum.title} ({cum.wordIds.length})
              </option>
            ))}
          </optgroup>
        )}
        <optgroup label="Tekil Dersler">
          {lessons.map((lesson) => (
            <option key={lesson.id} value={lesson.id}>
              {lesson.title} ({lesson.wordIds.length})
            </option>
          ))}
        </optgroup>
        <optgroup label="Genel">
          <option value={ALL_DICTIONARY_ID}>Tüm Sözlük ({stats.total})</option>
          {activePackMeta && (
            <option value={`${ACTIVE_PACK_PREFIX}${activePackMeta.packNo}`}>
              Tur {activePackMeta.packNo} ({activePackMeta.rangeLabel})
            </option>
          )}
        </optgroup>
      </select>
    );
  };

  const handleResetProgress = () => {
    setProgress({});
    setSessionStreak(0);
    setQuizCorrect(0);
    setQuizTotal(0);
    setConfirmReset(false);
    try {
      localStorage.removeItem(storageKeys.progress);
    } catch {
      // ignore
    }
  };

  const handleImportDrMac2Words = useCallback(
    (replaceAll: boolean) => {
      if (!isArabic || !store || !storageKeys.customStore) return;
      const trimmed = importText.trim();
      if (!trimmed) {
        setImportStatus('Lütfen her satıra "Arapça = Türkçe" şeklinde kelime yazın.');
        return;
      }

      // Also allow pasting full dr-mac-2.json directly
      if (trimmed.startsWith('{')) {
        try {
          const parsedJson = JSON.parse(trimmed) as DrMacVectorStore;
          if (parsedJson && Array.isArray(parsedJson.words) && parsedJson.words.length > 0) {
            const normalized: DrMacVectorStore = { ...parsedJson, id: 'dr-mac-2' };
            localStorage.setItem(storageKeys.customStore, JSON.stringify(normalized));
            setStore(normalized);
            setHasCustomDeck(true);
            setImportText('');
            setImportStatus(`${normalized.words.length} kelime JSON dosyasından yüklendi.`);
            const firstLessonId = normalized.lessons?.[0]?.id || null;
            setPrefs((p) => ({ ...p, activeLessonId: firstLessonId, activePack: firstLessonId ? 1 : 0 }));
            setCardIndex(0);
            setIsRevealed(false);
            return;
          }
        } catch {
          // fall through to line parser
        }
      }

      const { store: updated, addedCount, newLessonId } = buildCustomDrMac2Store(
        store,
        trimmed,
        importLessonTitle,
        replaceAll
      );
      if (addedCount === 0) {
        setImportStatus('Geçerli satır bulunamadı. Örnek: كِتَاب = kitap veya كِتَاب | kitâb | kitap');
        return;
      }
      try {
        localStorage.setItem(storageKeys.customStore, JSON.stringify(updated));
      } catch {
        // ignore storage quota errors
      }
      setStore(updated);
      setHasCustomDeck(true);
      setImportText('');
      setImportLessonTitle('');
      setImportStatus(`${addedCount} Arapça–Türkçe kelime eklendi.`);
      setPrefs((p) => ({ ...p, activeLessonId: newLessonId }));
      setCardIndex(0);
      setIsRevealed(false);
    },
    [isArabic, store, storageKeys.customStore, importText, importLessonTitle]
  );

  const handleImportDrMac2File = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const content = typeof reader.result === 'string' ? reader.result : '';
        if (content) {
          setImportText(content);
          setImportStatus(`"${file.name}" okundu. Eklemek için aşağıdaki düğmeye dokunun.`);
        }
      };
      reader.readAsText(file, 'utf-8');
      e.target.value = '';
    },
    []
  );

  const handleExportDrMac2Json = useCallback(() => {
    if (!store) return;
    const blob = new Blob([JSON.stringify(store, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'dr-mac-2.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, [store]);

  const handleRestoreDefaultDrMac2 = useCallback(() => {
    if (!isArabic || !storageKeys.customStore) return;
    try {
      localStorage.removeItem(storageKeys.customStore);
    } catch {
      // ignore
    }
    setHasCustomDeck(false);
    setImportStatus('Varsayılan Dr.Mac2 başlangıç listesine dönüldü.');
    void loadDrMacVectorStore('dr-mac-2').then((data) => {
      setStore(data);
      setPrefs((p) => ({ ...p, activeLessonId: data.lessons?.[0]?.id || null, activePack: 1 }));
      setCardIndex(0);
      setIsRevealed(false);
    });
  }, [isArabic, storageKeys.customStore]);

  const targetLangLabel = isArabic ? 'Arapça' : 'İngilizce';
  const targetLangAccusative = isArabic ? 'Arapçasını' : 'İngilizcesini';
  const promptText = (w: DrMacWordEntry) => (prefs.direction === 'en-tr' ? w.en : w.tr);
  const answerText = (w: DrMacWordEntry) => (prefs.direction === 'en-tr' ? w.tr : w.en);
  const isPromptArabic = isArabic && prefs.direction === 'en-tr';
  const isAnswerArabic = isArabic && prefs.direction === 'tr-en';

  // Akış opposite-direction helpers (default EN -> TR / AR -> TR when Kartlar is TR -> EN / TR -> AR)
  const akisPromptText = (w: DrMacWordEntry) => (akisDirection === 'en-tr' ? w.en : w.tr);
  const akisAnswerText = (w: DrMacWordEntry) => (akisDirection === 'en-tr' ? w.tr : w.en);
  const isAkisPromptArabic = isArabic && akisDirection === 'en-tr';
  const isAkisAnswerArabic = isArabic && akisDirection === 'tr-en';
  const akisDirectionShort =
    akisDirection === 'en-tr' ? `${sourceLangCode} → TR` : `TR → ${sourceLangCode}`;
  const cardDirectionShort =
    prefs.direction === 'tr-en' ? `TR → ${sourceLangCode}` : `${sourceLangCode} → TR`;
  const currentStatus: MasteryStatus = currentWord ? getWordStatus(currentWord.id) : 'new';

  const deckProgressPct =
    activeDeck.length > 0 ? Math.round(((safeCardIndex + 1) / activeDeck.length) * 100) : 0;

  const switchMode = (nextMode: StudyMode) => {
    stopActiveAudio();
    setMode(nextMode);
    setMoreMenuOpen(false);
    if (nextMode !== 'akis') setAutoRunning(false);
    if (nextMode !== 'kart') {
      setKartAutoFlow(false);
      setKartMatchOpen(false);
    }
    if (nextMode !== 'sozluk') setLexiconAutoFlow(false);
    if (
      nextMode === 'konu' ||
      nextMode === 'sozluk' ||
      nextMode === 'kurallar' ||
      nextMode === 'konusma' ||
      nextMode === 'diyalog' ||
      nextMode === 'hikaye' ||
      nextMode === 'haftalar' ||
      nextMode === 'sarkilar' ||
      nextMode === 'oyun'
    ) {
      setAudioStarted(false);
    }
  };

  const moreModes: StudyMode[] = isArabic
    ? ['oyun', 'test', 'sozluk', 'haftalar', 'diyalog', 'hikaye', 'kurallar']
    : ['oyun', 'test', 'sozluk', 'haftalar', 'diyalog', 'hikaye', 'sarkilar', 'kurallar'];
  const isMoreModeActive = moreModes.includes(mode);
  const moreTabLabel =
    mode === 'oyun'
      ? 'Oyun'
      : mode === 'test'
      ? 'Test'
      : mode === 'sozluk'
      ? 'Sözlük'
      : mode === 'haftalar'
      ? isArabic
        ? '43 Hafta'
        : '50 Hafta'
      : mode === 'diyalog'
      ? 'Diyalog'
      : mode === 'hikaye'
      ? 'Hikaye'
      : mode === 'sarkilar'
      ? 'Şarkılar'
      : mode === 'kurallar'
      ? 'Kurallar'
      : 'Diğer';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={
        isArabic
          ? 'Dr.Mac2 Arapça–Türkçe Kelime Ezberleme'
          : 'Dr.Mac1 1. Kur İngilizce Kelime Ezberleme'
      }
      data-kindle-theme={kindleTheme}
      className="kindle-reader fixed inset-0 z-[70] h-[100dvh] w-full flex flex-col overflow-hidden overscroll-none select-none"
    >
      {/* Compact Native App Top Bar */}
      <header className="kindle-bar pt-safe shrink-0 h-12 sm:h-13 px-2.5 sm:px-4 border-b flex items-center justify-between gap-2">
        {/* Left: Compact Back + App Title */}
        <div className="flex items-center gap-1.5 min-w-0 shrink-0">
          <button
            type="button"
            onClick={() => {
              stopActiveAudio();
              setAutoRunning(false);
              setAudioStarted(false);
              onLock();
            }}
            aria-label="Dersler ekranına dön"
            title="Dersler ekranına dön"
            className="kindle-btn-secondary w-9 h-9 rounded-lg inline-flex items-center justify-center transition-colors shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
          </button>
          {onExitDers && (
            <button
              type="button"
              onClick={() => {
                stopActiveAudio();
                setAutoRunning(false);
                setAudioStarted(false);
                onExitDers();
              }}
              aria-label="Anasayfaya dön"
              title="Anasayfaya dön"
              className="kindle-btn-secondary h-8 sm:h-9 px-2 rounded-lg text-[11px] sm:text-xs font-semibold inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Home className="w-3.5 h-3.5 shrink-0" />
              <span>Anasayfa</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            title="Ders ve tur değiştir"
            className="min-w-0 text-left px-1 py-1 rounded-lg hover:bg-black/5 transition-colors cursor-pointer flex items-baseline gap-1"
          >
            <span className="font-serif text-xs sm:text-[15px] font-bold tracking-tight whitespace-nowrap">
              {brandTitle}
            </span>
            <span className="hidden xs:inline sm:inline text-[11px] sm:text-xs opacity-65 font-medium whitespace-nowrap truncate max-w-[90px] sm:max-w-[130px]">
              {activeLesson
                ? activeLesson.title
                : activePackMeta
                ? `Tur ${activePackMeta.packNo}`
                : '1. Kur'}
            </span>
          </button>
        </div>

        {/* Center: Minimal Single-Row Mode Tabs (Desktop) */}
        <nav
          aria-label="Çalışma Modları"
          className="hidden md:flex items-center gap-0.5 overflow-x-auto no-scrollbar"
        >
          {(
            [
              { id: 'kart', label: 'Ezber' },
              { id: 'konu', label: 'Konu' },
              { id: 'akis', label: 'Akış' },
              { id: 'cumle', label: 'Cümle' },
              { id: 'konusma', label: 'Konuşma' },
              { id: 'oyun', label: 'Oyun' },
              { id: 'diyalog', label: 'Diyalog' },
              { id: 'hikaye', label: 'Hikaye' },
              { id: 'haftalar', label: isArabic ? '43 Hafta' : '50 Hafta' },
              ...(!isArabic ? [{ id: 'sarkilar' as const, label: 'Şarkılar' }] : []),
              { id: 'test', label: 'Test' },
              { id: 'sozluk', label: 'Sözlük' },
              { id: 'kurallar', label: 'Kurallar' },
            ] as { id: StudyMode; label: string }[]
          ).map((item) => {
            const active = mode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => switchMode(item.id)}
                className={`h-8 px-2.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'kindle-btn-active'
                    : 'opacity-75 hover:opacity-100 hover:bg-black/5'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right: Minimal Icon Theme + Dersler/Ayarlar Trigger */}
        <div className="flex items-center gap-1 shrink-0">
          {onCycleKindleTheme && (
            <button
              type="button"
              onClick={onCycleKindleTheme}
              title={`Tema: ${KINDLE_THEME_LABELS[kindleTheme]}`}
              aria-label={`Tema: ${KINDLE_THEME_LABELS[kindleTheme]}`}
              className="kindle-btn-secondary w-9 h-9 rounded-lg inline-flex items-center justify-center transition-colors shrink-0 cursor-pointer"
            >
              {kindleTheme === 'night' ? (
                <Moon className="w-4 h-4 shrink-0" />
              ) : kindleTheme === 'sepia' ? (
                <ScrollText className="w-4 h-4 shrink-0" />
              ) : (
                <Sun className="w-4 h-4 shrink-0" />
              )}
            </button>
          )}
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Dersler ve ayarlar"
            title="Dersler ve ayarlar"
            className="kindle-btn-secondary h-9 px-2.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
            <span className="font-mono text-[11px] tabular-nums">
              {activeStats.known}/{activeStats.total}
            </span>
          </button>
        </div>
      </header>

      {/* Whisper-Thin Progress Thread */}
      {!loading &&
        store &&
        mode !== 'konu' &&
        mode !== 'sozluk' &&
        mode !== 'cumle' &&
        mode !== 'kurallar' &&
        mode !== 'konusma' &&
        mode !== 'diyalog' &&
        mode !== 'hikaye' &&
        mode !== 'haftalar' &&
        mode !== 'sarkilar' &&
        mode !== 'oyun' &&
        !(mode === 'kart' && kartMatchOpen) &&
        !(mode === 'test' && testSubMode === 'haftalik') && (
          <div className="shrink-0 h-[2px] w-full bg-slate-200/70">
            <div
              className="h-full bg-slate-900 transition-[width] duration-300"
              style={{ width: `${mode === 'akis' && autoRunning ? autoTickPct : deckProgressPct}%` }}
            />
          </div>
        )}

      {/* MAIN STAGE: Locked to viewport for Ezber / Akis / Cumle / Konusma / Kelime Testi, scrollable for Konu, Oyun, Diyalog, Hikaye, 50 Hafta / 1. Kur, Sarkilar, Haftalık Test, Sozluk, Eşleştirme & Kurallar */}
      <main
        className={`flex-1 min-h-0 overflow-x-hidden flex flex-col ${
          mode === 'konu' ||
          mode === 'oyun' ||
          mode === 'sozluk' ||
          mode === 'kurallar' ||
          mode === 'diyalog' ||
          mode === 'hikaye' ||
          mode === 'haftalar' ||
          mode === 'sarkilar' ||
          (mode === 'kart' && kartMatchOpen) ||
          (mode === 'test' && testSubMode === 'haftalik')
            ? 'overflow-y-auto'
            : 'overflow-hidden'
        }`}
      >
        {loading ? (
          <div className="flex-1 flex items-center justify-center p-6">
            <p className="font-serif text-base text-slate-500">
              1. Kur kelime destesi hazırlanıyor...
            </p>
          </div>
        ) : error || !store ? (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-4">
            <p className="font-serif text-base font-medium text-rose-700">
              {error || 'Kelime verisi yüklenemedi.'}
            </p>
            <button
              type="button"
              onClick={onLock}
              className="kindle-btn-primary min-h-[44px] px-6 rounded-xl text-sm font-semibold cursor-pointer"
            >
              Kitaplığa Dön
            </button>
          </div>
        ) : (
          <>
            {/* 1. EZBER (FIXED-SCREEN APP FOLIO OR FULL-SCREEN WORD MATCHING) */}
            {mode === 'kart' && kartMatchOpen && (
              <Suspense
                fallback={
                  <div className="flex-1 flex items-center justify-center p-6 text-xs font-medium text-slate-500">
                    Kelime eşleştirme yükleniyor…
                  </div>
                }
              >
                <DrMacWordMatchGame
                  words={activeDeck}
                  lessonTitle={
                    activeLesson
                      ? `Yeni kelimeler · ${activeLesson.title}`
                      : prefs.activePack > 0
                      ? `Yeni kelimeler · Paket ${prefs.activePack}`
                      : 'Yeni kelimeler'
                  }
                  isArabic={isArabic}
                  kindleTheme={kindleTheme}
                  onSpeakWord={(word) =>
                    void speakEnglish(word.speakText, 'normal', word.id, {
                      userInitiated: true,
                      lang: 'target',
                    })
                  }
                  onSpeakSlow={(word) =>
                    void speakEnglish(word.speakText, 'slow', word.id, {
                      userInitiated: true,
                      lang: 'target',
                    })
                  }
                  onSpeakTurkish={(word) =>
                    void speakEnglish(word.tr, 'normal', word.id, {
                      userInitiated: true,
                      lang: 'tr',
                    })
                  }
                  onExit={() => {
                    stopActiveAudio();
                    setKartMatchOpen(false);
                  }}
                />
              </Suspense>
            )}
            {mode === 'kart' && !kartMatchOpen && (
              <div className="flex-1 min-h-0 h-full overflow-hidden flex flex-col justify-between w-full max-w-4xl mx-auto px-3 sm:px-6 py-2 sm:py-3.5 gap-2">
                {/* Minimal Non-Overlapping Context & Micro-Controls */}
                <div className="shrink-0 flex items-center justify-between gap-1.5 min-w-0 flex-nowrap text-xs">
                  <div className="flex items-center gap-1.5 min-w-0 flex-1 tabular-nums">
                    {renderLessonDropdown(true)}

                    <span className="font-mono text-[10.5px] sm:text-[11px] font-semibold opacity-70 shrink-0">
                      {activeDeck.length > 0 ? `${safeCardIndex + 1}/${activeDeck.length}` : '0'}
                    </span>

                    {scope !== 'tumu' && (
                      <span className="hidden sm:inline text-teal-700 font-semibold text-[11px]">
                        ·{' '}
                        {scope === 'tekrar'
                          ? 'Tekrar'
                          : scope === 'kalan'
                          ? 'Kalanlar'
                          : 'Ezberlenen'}
                      </span>
                    )}
                    {sessionStreak >= 3 && (
                      <span className="hidden sm:inline text-emerald-700 font-semibold text-[11px]">
                        · {sessionStreak} seri
                      </span>
                    )}
                  </div>

                  {/* Minimal Action Icon Strip */}
                  <div className="flex items-center justify-end gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        stopActiveAudio();
                        setKartAutoFlow(false);
                        unlockAudioSession();
                        setKartMatchOpen(true);
                      }}
                      disabled={activeDeck.length === 0}
                      title="İki sütunlu süreli kelime eşleştirme ekranını aç"
                      className="kindle-btn-primary h-7 px-2 sm:px-2.5 rounded-lg inline-flex items-center gap-1 text-[10.5px] sm:text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 disabled:opacity-45 cursor-pointer"
                    >
                      <LayoutGrid className="w-3 h-3 shrink-0" />
                      <span>Eşleştir</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (kartAutoFlow) {
                          setKartAutoFlow(false);
                        } else {
                          unlockAudioSession();
                          setKartAutoFlow(true);
                        }
                      }}
                      aria-label={kartAutoFlow ? 'Otomatik geçişi durdur' : 'Otomatik geçişi başlat'}
                      title={
                        kartAutoFlow
                          ? `Otomatik geçiş açık (${prefs.autoSpeedSec} sn)`
                          : `Otomatik geçişi başlat (${prefs.autoSpeedSec} sn)`
                      }
                      className={`w-7 h-7 rounded-lg inline-flex items-center justify-center transition-colors cursor-pointer ${
                        kartAutoFlow ? 'kindle-btn-active' : 'kindle-btn-secondary'
                      }`}
                    >
                      {kartAutoFlow ? (
                        <Pause className="w-3.5 h-3.5" />
                      ) : (
                        <Play className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={cycleAutoSpeed}
                      title="Kelime akış hızını değiştir (1 sn / 3 sn / 5 sn / 8 sn)"
                      className="kindle-btn-secondary h-7 px-1.5 sm:px-2 rounded-lg text-[10.5px] sm:text-[11px] font-semibold tabular-nums whitespace-nowrap cursor-pointer"
                    >
                      {prefs.autoSpeedSec} sn
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPrefs((p) => ({
                          ...p,
                          direction: p.direction === 'en-tr' ? 'tr-en' : 'en-tr',
                        }));
                        setIsRevealed(false);
                      }}
                      title="Yön değiştir"
                      className="kindle-btn-secondary h-7 px-1.5 sm:px-2 rounded-lg inline-flex items-center gap-0.5 sm:gap-1 text-[10.5px] sm:text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <ArrowLeftRight className="w-3 h-3 shrink-0" />
                      <span>
                        {prefs.direction === 'en-tr'
                          ? `${sourceLangCode}→TR`
                          : `TR→${sourceLangCode}`}
                      </span>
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
                      aria-label={prefs.isShuffled ? 'Karışık açık' : 'Karıştır'}
                      title={prefs.isShuffled ? 'Karışık açık (sıralıya geç)' : 'Karıştır'}
                      className={`w-7 h-7 rounded-lg inline-flex items-center justify-center transition-colors cursor-pointer ${
                        prefs.isShuffled ? 'kindle-btn-active' : 'kindle-btn-secondary'
                      }`}
                    >
                      <Shuffle className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setPrefs((p) => ({
                          ...p,
                          showVisuals: !p.showVisuals,
                        }))
                      }
                      aria-label={prefs.showVisuals ? 'Görseli gizle' : 'Görseli göster'}
                      title={prefs.showVisuals ? 'Görseli gizle' : 'Görseli göster'}
                      className={`w-7 h-7 rounded-lg inline-flex items-center justify-center transition-colors cursor-pointer ${
                        prefs.showVisuals ? 'kindle-btn-active' : 'kindle-btn-secondary'
                      }`}
                    >
                      {prefs.showVisuals ? (
                        <Eye className="w-3.5 h-3.5" />
                      ) : (
                        <EyeOff className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Centerpiece Book Page — Strictly Fitted Inside Remaining Viewport Height */}
                {!currentWord ? (
                  <div className="kindle-page my-auto py-8 px-6 rounded-2xl border text-center space-y-4 max-w-xl mx-auto w-full">
                    <h2 className="font-serif text-xl sm:text-2xl font-bold">
                      {activeLesson
                        ? `${activeLesson.title} kelimeleri tamamlandı`
                        : 'Bu destedeki kelimeler tamamlandı'}
                    </h2>
                    <p className="font-serif text-sm sm:text-base text-slate-500 max-w-md mx-auto leading-relaxed">
                      {activeLesson
                        ? 'Hemen 4 şıklı 1. Ders testine geçerek pekiştirebilir veya kelimeleri yeniden tekrarlayabilirsiniz.'
                        : 'Sonraki 1. Kur turuna geçebilir veya tüm kelimeleri yeniden açabilirsiniz.'}
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                      {activeLesson ? (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              stopActiveAudio();
                              setMode('cumle');
                            }}
                            className="kindle-btn-primary min-h-[46px] px-5 rounded-xl text-sm font-semibold transition-colors cursor-pointer"
                          >
                            Cümle Kur
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setScope('tumu');
                              setSelectedCategory('tumu');
                              setQuizIndex(0);
                              setQuizPickedId(null);
                              setTestSubMode('kelime');
                              setMode('test');
                            }}
                            className="kindle-btn-secondary min-h-[46px] px-5 rounded-xl text-sm font-semibold transition-colors cursor-pointer"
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
                            className="kindle-btn-secondary min-h-[46px] px-5 rounded-xl text-sm font-semibold transition-colors cursor-pointer"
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
                              className="kindle-btn-primary min-h-[46px] px-5 rounded-xl text-sm font-semibold transition-colors cursor-pointer"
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
                            className="kindle-btn-secondary min-h-[46px] px-5 rounded-xl text-sm font-semibold transition-colors cursor-pointer"
                          >
                            Tüm 1. Kur&apos;u Göster
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 min-h-0 flex items-center justify-center gap-3 sm:gap-4 overflow-hidden">
                    {/* Desktop Left Page-Turn Arrow */}
                    <button
                      type="button"
                      onClick={goPrevCard}
                      aria-label="Önceki kelime"
                      className="kindle-btn-secondary hidden md:flex w-11 h-11 rounded-xl items-center justify-center transition-colors shrink-0 cursor-pointer"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>

                    {/* Fixed-Height Kindle Book Folio Page */}
                    <div
                      onTouchStart={handleTouchStart}
                      onTouchEnd={handleTouchEnd}
                      className={`kindle-page w-full max-w-2xl h-full max-h-[560px] rounded-2xl border flex flex-col overflow-hidden transition-[transform,opacity] duration-150 ${
                        glideDir === 'next'
                          ? 'translate-x-2 opacity-80'
                          : glideDir === 'prev'
                          ? '-translate-x-2 opacity-80'
                          : 'translate-x-0 opacity-100'
                      }`}
                    >
                      {/* Top hairline meta + Unified Compact Audio Control */}
                      <div className="shrink-0 px-3.5 sm:px-6 pt-3 pb-1 flex items-center justify-between gap-2">
                        <span className="font-serif text-[11px] sm:text-xs opacity-65 tabular-nums truncate">
                          {activeLesson
                            ? activeLesson.id === ALL_LESSONS_ID
                              ? wordLessonTitleMap.get(currentWord.id) || activeLesson.title
                              : activeLesson.title
                            : `s.${currentWord.page}`}{' '}
                          · {DR_MAC_CATEGORY_LABELS[currentWord.category]}
                          {currentStatus === 'known'
                            ? ' · ✓'
                            : currentStatus === 'learning'
                            ? ' · Tekrar'
                            : ''}
                        </span>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              if (audioStarted) {
                                stopActiveAudio();
                                setAudioStarted(false);
                              } else {
                                unlockAudioSession();
                                setPrefs((p) => (p.autoSpeak ? p : { ...p, autoSpeak: true }));
                                lastSpokenRef.current = '';
                                setAudioStarted(true);
                              }
                            }}
                            aria-pressed={audioStarted}
                            title={audioStarted ? 'Otomatik sesi durdur' : 'Sesli derse başla'}
                            className={`h-8 px-2.5 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1 transition-colors whitespace-nowrap cursor-pointer ${
                              audioStarted ? 'kindle-btn-active' : 'kindle-btn-primary'
                            }`}
                          >
                            {audioStarted ? (
                              <Pause className="w-3 h-3 shrink-0" />
                            ) : (
                              <Play className="w-3 h-3 shrink-0" />
                            )}
                            <span>{audioStarted ? 'Durdur' : 'Başla'}</span>
                          </button>

                          {/* Unified Compact Audio Segment: TR | 0.3x | 1x */}
                          <div className="inline-flex items-center rounded-lg border border-black/15 overflow-hidden h-8">
                            <button
                              type="button"
                              onClick={() => {
                                lastSpokenRef.current = `${currentWord.id}:${safeCardIndex}:${prefs.direction}:${
                                  isRevealed ? 'reveal' : 'front'
                                }:tr:${prefs.voiceSpeed}`;
                                void speakEnglish(currentWord.tr, prefs.voiceSpeed, currentWord.id, {
                                  userInitiated: true,
                                  lang: 'tr',
                                });
                              }}
                              title="Türkçe dinle"
                              aria-label="Türkçe telaffuzu dinle"
                              className={`h-full px-2 text-[11px] font-semibold inline-flex items-center gap-0.5 transition-colors cursor-pointer ${
                                speakingLang === 'tr' || loadingVoiceLang === 'tr'
                                  ? 'kindle-btn-primary'
                                  : 'hover:bg-black/5'
                              }`}
                            >
                              <Volume2
                                className={`w-3 h-3 ${loadingVoiceLang === 'tr' ? 'animate-pulse' : ''}`}
                              />
                              <span>TR</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                lastSpokenRef.current = `${currentWord.id}:${safeCardIndex}:${prefs.direction}:${
                                  isRevealed ? 'reveal' : 'front'
                                }:target:slow`;
                                setPrefs((p) => ({ ...p, voiceSpeed: 'slow' }));
                                void speakEnglish(currentWord.speakText, 'slow', currentWord.id, {
                                  userInitiated: true,
                                  lang: 'target',
                                });
                              }}
                              title={`0.3x yavaş ${targetLangLabel}`}
                              className={`h-full px-2 border-l border-black/10 text-[11px] font-semibold tabular-nums transition-colors cursor-pointer ${
                                (speakingSpeed === 'slow' && speakingLang !== 'tr') ||
                                (loadingVoiceSpeed === 'slow' && loadingVoiceLang !== 'tr')
                                  ? 'kindle-btn-primary'
                                  : prefs.voiceSpeed === 'slow'
                                  ? 'kindle-btn-active'
                                  : 'hover:bg-black/5'
                              }`}
                            >
                              0.3x
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                lastSpokenRef.current = `${currentWord.id}:${safeCardIndex}:${prefs.direction}:${
                                  isRevealed ? 'reveal' : 'front'
                                }:target:normal`;
                                setPrefs((p) => ({ ...p, voiceSpeed: 'normal' }));
                                void speakEnglish(currentWord.speakText, 'normal', currentWord.id, {
                                  userInitiated: true,
                                  lang: 'target',
                                });
                              }}
                              title={`1x akıcı ${targetLangLabel}`}
                              aria-label={
                                isArabic
                                  ? 'Akıcı doğal Arapça telaffuzu dinle'
                                  : 'Akıcı doğal İngilizce telaffuzu dinle'
                              }
                              className={`h-full px-2 border-l border-black/10 text-[11px] font-semibold tabular-nums transition-colors cursor-pointer ${
                                (speakingSpeed === 'normal' && speakingLang !== 'tr') ||
                                (loadingVoiceSpeed === 'normal' && loadingVoiceLang !== 'tr')
                                  ? 'kindle-btn-primary'
                                  : prefs.voiceSpeed === 'normal'
                                  ? 'kindle-btn-active'
                                  : 'hover:bg-black/5'
                              }`}
                            >
                              1x
                            </button>
                          </div>
                        </div>
                      </div>
                      {voiceError && (
                        <p className="shrink-0 px-4 sm:px-7 text-[11px] text-rose-600 text-right">
                          {voiceError}
                        </p>
                      )}

                      {/* Tap-to-Reveal Book Typography Stage */}
                      <button
                        type="button"
                        onClick={() => setIsRevealed((r) => !r)}
                        className="flex-1 min-h-0 w-full px-5 sm:px-10 py-2 flex flex-col items-center justify-center text-center focus:outline-none cursor-pointer overflow-y-auto"
                      >
                        {(prefs.showVisuals || isRevealed) && (
                          <DrMacWordVisual word={currentWord} size="lg" className="mb-3 sm:mb-4" />
                        )}

                        <div
                          dir={isPromptArabic ? 'rtl' : undefined}
                          lang={isPromptArabic ? 'ar' : undefined}
                          className="font-serif font-bold tracking-tight leading-[1.15]"
                          style={{
                            fontSize: 'clamp(2.4rem, 9.5vw, 3.85rem)',
                            textWrap: 'balance',
                          }}
                        >
                          {promptText(currentWord)}
                        </div>
                        {isPromptArabic && currentWord.translit && isRevealed && (
                          <p className="mt-1 font-serif text-sm sm:text-base text-slate-500">
                            ({currentWord.translit})
                          </p>
                        )}

                        <div className="mt-3 sm:mt-4 w-full max-w-lg">
                          {isRevealed ? (
                            <div className="pt-2.5 sm:pt-3.5 border-t border-slate-200/80 space-y-2">
                              <p
                                dir={isAnswerArabic ? 'rtl' : undefined}
                                lang={isAnswerArabic ? 'ar' : undefined}
                                className="font-serif font-semibold text-teal-800 leading-snug"
                                style={{
                                  fontSize: 'clamp(1.65rem, 5.8vw, 2.5rem)',
                                  textWrap: 'balance',
                                }}
                              >
                                {answerText(currentWord)}
                              </p>
                              {isAnswerArabic && currentWord.translit && (
                                <p className="font-serif text-sm text-slate-500">
                                  ({currentWord.translit})
                                </p>
                              )}

                              {oppositeWord && (
                                <div
                                  onClick={(e) => e.stopPropagation()}
                                  className="flex items-center justify-center gap-1.5 text-xs sm:text-sm text-slate-500"
                                >
                                  <span>Zıt anlamlısı:</span>
                                  <button
                                    type="button"
                                    onClick={() => jumpToWord(oppositeWord)}
                                    className="font-serif font-semibold text-teal-700 hover:underline transition-colors cursor-pointer"
                                  >
                                    {oppositeWord.en} ({oppositeWord.tr})
                                  </button>
                                </div>
                              )}

                              {relatedWords.length > 0 && (
                                <div
                                  onClick={(e) => e.stopPropagation()}
                                  className="hidden sm:flex flex-wrap items-center justify-center gap-x-2.5 gap-y-0.5 text-xs text-slate-500"
                                >
                                  <span>İlişkili:</span>
                                  {relatedWords.map(({ word }, idx) => (
                                    <span key={word.id} className="inline-flex items-center gap-2.5">
                                      <button
                                        type="button"
                                        onClick={() => jumpToWord(word)}
                                        className="font-serif font-medium hover:underline transition-colors cursor-pointer"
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
                            <p className="pt-2 font-serif italic text-xs sm:text-sm text-slate-400">
                              {prefs.direction === 'tr-en'
                                ? `${targetLangAccusative} görmek için dokun veya Boşluk tuşuna bas`
                                : 'Türkçesini görmek için dokun veya Boşluk tuşuna bas'}
                            </p>
                          )}
                        </div>
                      </button>

                      {/* Unified Thumb-Zone Action Bar inside Folio */}
                      <div className="shrink-0 px-3 sm:px-6 pb-3.5 pt-1.5 flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={goPrevCard}
                          aria-label="Önceki kelime"
                          className="kindle-btn-secondary md:hidden w-11 h-11 rounded-xl flex items-center justify-center shrink-0 cursor-pointer"
                        >
                          <ChevronLeft className="w-5 h-5" />
                        </button>

                        {isRevealed ? (
                          <>
                            <button
                              type="button"
                              onClick={() => handleRateCard('learning')}
                              className="flex-1 max-w-[190px] h-11 px-3 rounded-xl border border-rose-300 bg-rose-50 text-rose-800 text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                            >
                              <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                              <span>Tekrar</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRateCard('known')}
                              className="kindle-btn-primary flex-1 max-w-[190px] h-11 px-3 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5 shrink-0" />
                              <span>Ezberledim</span>
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setIsRevealed(true)}
                            className="kindle-btn-primary flex-1 md:flex-initial md:min-w-[220px] h-11 px-5 rounded-xl text-sm font-bold transition-colors cursor-pointer"
                          >
                            {prefs.direction === 'tr-en'
                              ? `${targetLangAccusative} Göster`
                              : 'Türkçesini Göster'}
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={goNextCard}
                          aria-label="Sonraki kelime"
                          className="kindle-btn-secondary md:hidden w-11 h-11 rounded-xl flex items-center justify-center shrink-0 cursor-pointer"
                        >
                          <ChevronRight className="w-5 h-5" />
                        </button>
                      </div>
                    </div>

                    {/* Desktop Right Page-Turn Arrow */}
                    <button
                      type="button"
                      onClick={goNextCard}
                      aria-label="Sonraki kelime"
                      className="kindle-btn-secondary hidden md:flex w-10 h-10 rounded-xl items-center justify-center transition-colors shrink-0 cursor-pointer"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                )}

                {/* Whisper-Quiet Bottom Progress Dots (Single Compact Strip) */}
                {(activeLesson && activeDeck.length > 0 && activeDeck.length <= 30) && (
                  <div
                    aria-label={`${activeLesson.title} kelime ilerlemesi`}
                    className="shrink-0 flex flex-wrap items-center justify-center gap-1 max-w-xl mx-auto"
                  >
                    {activeDeck.map((w, idx) => {
                      const st = getWordStatus(w.id);
                      const isCurrent = idx === safeCardIndex;
                      const dotCls =
                        st === 'known'
                          ? 'bg-emerald-600'
                          : st === 'learning'
                          ? 'bg-rose-500'
                          : 'bg-slate-300';
                      return (
                        <button
                          key={w.id}
                          type="button"
                          title={`${idx + 1}. ${w.en}`}
                          onClick={() => {
                            setCardIndex(idx);
                            setIsRevealed(false);
                          }}
                          className={`h-1.5 rounded-full transition-all cursor-pointer ${dotCls} ${
                            isCurrent ? 'w-5 opacity-100' : 'w-1.5 opacity-65 hover:opacity-100'
                          }`}
                        />
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* 2. AKIŞ (FIXED-SCREEN APP FLOW — MINIMIZED PLAYER CONTROLS) */}
            {mode === 'akis' && (
              <div className="flex-1 min-h-0 h-full overflow-hidden flex flex-col justify-between w-full max-w-4xl mx-auto px-3 sm:px-6 py-2 sm:py-3.5 gap-2">
                {/* Minimal Non-Overlapping Top Bar: Lesson Segment + Counter + Cycle Speed + Flip Direction */}
                <div className="shrink-0 flex items-center justify-between gap-1.5 min-w-0 flex-nowrap text-xs tabular-nums">
                  <div className="flex items-center gap-1.5 min-w-0 flex-1">
                    {renderLessonDropdown(true)}

                    <span className="font-mono text-[10.5px] sm:text-[11px] font-semibold opacity-70 shrink-0">
                      {activeDeck.length > 0 ? `${safeCardIndex + 1}/${activeDeck.length}` : '0'}
                    </span>
                  </div>

                  <div className="flex items-center justify-end gap-1 shrink-0">
                    {((allAddedLessonsVirtual && akisLessonOverride === null) ||
                      isAkisAllDictionary) && (
                      <button
                        type="button"
                        onClick={() => {
                          setAkisCumulativeShuffled(true);
                          setAkisShuffleSeed((s) => s + 137 + (Date.now() % 97));
                          setCardIndex(0);
                          setAutoPhase('prompt');
                        }}
                        aria-label="Akışı yeniden karıştır"
                        title="Akışı yeniden karıştır"
                        className={`w-7 h-7 rounded-lg inline-flex items-center justify-center transition-colors cursor-pointer ${
                          akisCumulativeShuffled ? 'kindle-btn-active' : 'kindle-btn-secondary'
                        }`}
                      >
                        <Shuffle className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={cycleAutoSpeed}
                      title="Kelime akış hızını değiştir (1 sn / 3 sn / 5 sn / 8 sn)"
                      className="kindle-btn-secondary h-7 px-1.5 sm:px-2 rounded-lg text-[10.5px] sm:text-[11px] font-semibold tabular-nums whitespace-nowrap cursor-pointer"
                    >
                      {prefs.autoSpeedSec} sn
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPrefs((p) => ({
                          ...p,
                          direction: p.direction === 'en-tr' ? 'tr-en' : 'en-tr',
                        }));
                        setAutoPhase('prompt');
                      }}
                      title="Akış yönünü değiştir"
                      className="kindle-btn-secondary h-7 px-1.5 sm:px-2 rounded-lg inline-flex items-center gap-0.5 sm:gap-1 text-[10.5px] sm:text-[11px] font-semibold whitespace-nowrap cursor-pointer"
                    >
                      <ArrowLeftRight className="w-3 h-3 shrink-0" />
                      <span>{akisDirectionShort.replace(/\s+/g, '')}</span>
                    </button>
                  </div>
                </div>

                {!currentWord ? (
                  <div className="kindle-page my-auto py-8 px-6 rounded-2xl border text-center space-y-4 max-w-xl mx-auto w-full">
                    <p className="font-serif text-xl font-bold">Gösterilecek kelime kalmadı.</p>
                    <button
                      type="button"
                      onClick={() => {
                        setScope('tumu');
                        if (activeLesson) setCardIndex(0);
                        else selectPack(0);
                      }}
                      className="kindle-btn-primary min-h-[44px] px-6 rounded-xl text-sm font-semibold cursor-pointer"
                    >
                      {activeLesson ? `${activeLesson.title} Kelimelerini Aç` : 'Tüm Kelimeleri Aç'}
                    </button>
                  </div>
                ) : (
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      unlockAudioSession();
                      if (autoPhase === 'prompt') {
                        setAutoPhase('reveal');
                      } else {
                        setAutoPhase('prompt');
                        goNextCard();
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        unlockAudioSession();
                        if (autoPhase === 'prompt') {
                          setAutoPhase('reveal');
                        } else {
                          setAutoPhase('prompt');
                          goNextCard();
                        }
                      }
                    }}
                    aria-label={
                      autoPhase === 'prompt'
                        ? 'Cevabı hemen görmek için dokun'
                        : 'Sonraki kelimeye geçmek için dokun'
                    }
                    className="kindle-page flex-1 min-h-0 w-full max-w-3xl mx-auto max-h-[560px] my-auto rounded-2xl border flex flex-col overflow-hidden cursor-pointer select-none"
                  >
                    {/* Top Stage Meta + Unified Compact Audio Segment */}
                    <div className="shrink-0 px-3.5 sm:px-6 pt-3 pb-1.5 flex items-center justify-between gap-2 text-xs">
                      <span className="font-serif text-[11px] sm:text-xs opacity-70 truncate">
                        {effectiveAkisLesson?.id === ALL_LESSONS_ID &&
                        wordLessonTitleMap.get(currentWord.id)
                          ? `${wordLessonTitleMap.get(currentWord.id)} · `
                          : ''}
                        {DR_MAC_CATEGORY_LABELS[currentWord.category]} ·{' '}
                        <span
                          className={
                            autoPhase === 'reveal'
                              ? 'text-teal-700 font-semibold'
                              : 'font-semibold'
                          }
                        >
                          {autoPhase === 'prompt' ? '1/2 Dinle' : '2/2 Cevap'}
                        </span>
                      </span>

                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center rounded-lg border border-black/15 overflow-hidden h-7 shrink-0"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            lastAkisSpokenRef.current = `${currentWord.id}:${safeCardIndex}:${akisDirection}:${autoPhase}:tr:${prefs.voiceSpeed}:${autoRunSeq}`;
                            void speakEnglish(currentWord.tr, prefs.voiceSpeed, currentWord.id, {
                              userInitiated: true,
                              lang: 'tr',
                            });
                          }}
                          aria-label="Türkçe dinle"
                          className={`h-full px-2 text-[11px] font-semibold inline-flex items-center gap-0.5 transition-colors cursor-pointer ${
                            speakingLang === 'tr' || loadingVoiceLang === 'tr'
                              ? 'kindle-btn-primary'
                              : 'hover:bg-black/5'
                          }`}
                        >
                          <Volume2 className="w-3 h-3" />
                          <span>TR</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            lastAkisSpokenRef.current = `${currentWord.id}:${safeCardIndex}:${akisDirection}:${autoPhase}:target:slow:${autoRunSeq}`;
                            setPrefs((p) => ({ ...p, voiceSpeed: 'slow' }));
                            void speakEnglish(currentWord.speakText, 'slow', currentWord.id, {
                              userInitiated: true,
                              lang: 'target',
                            });
                          }}
                          aria-label="0.3x yavaş dinle"
                          className={`h-full px-2 border-l border-black/10 text-[11px] font-semibold tabular-nums transition-colors cursor-pointer ${
                            (speakingSpeed === 'slow' && speakingLang !== 'tr') ||
                            prefs.voiceSpeed === 'slow'
                              ? 'kindle-btn-active'
                              : 'hover:bg-black/5'
                          }`}
                        >
                          0.3x
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            lastAkisSpokenRef.current = `${currentWord.id}:${safeCardIndex}:${akisDirection}:${autoPhase}:target:normal:${autoRunSeq}`;
                            setPrefs((p) => ({ ...p, voiceSpeed: 'normal' }));
                            void speakEnglish(currentWord.speakText, 'normal', currentWord.id, {
                              userInitiated: true,
                              lang: 'target',
                            });
                          }}
                          aria-label="1x akıcı dinle"
                          className={`h-full px-2 border-l border-black/10 text-[11px] font-semibold tabular-nums transition-colors cursor-pointer ${
                            speakingSpeed === 'normal' && speakingLang !== 'tr'
                              ? 'kindle-btn-primary'
                              : prefs.voiceSpeed === 'normal'
                              ? 'kindle-btn-active'
                              : 'hover:bg-black/5'
                          }`}
                        >
                          1x
                        </button>
                      </div>
                    </div>

                    {/* Smooth Stage Timer Hairline */}
                    <div className="shrink-0 px-3.5 sm:px-6">
                      <div className="h-1 w-full rounded-full bg-slate-200/75 overflow-hidden">
                        <div
                          className={`h-full transition-[width] duration-75 ${
                            autoPhase === 'reveal' ? 'bg-teal-700' : 'bg-slate-800'
                          }`}
                          style={{
                            width: `${
                              autoRunning ? autoTickPct : autoPhase === 'reveal' ? 100 : 35
                            }%`,
                          }}
                        />
                      </div>
                    </div>

                    {/* Center Active-Recall Reading Stage */}
                    <div className="flex-1 min-h-0 px-4 sm:px-10 py-3 sm:py-5 text-center flex flex-col items-center justify-center overflow-hidden">
                      {prefs.showVisuals && (
                        <DrMacWordVisual word={currentWord} size="xl" className="mb-3 sm:mb-5" />
                      )}

                      <div
                        dir={isAkisPromptArabic ? 'rtl' : undefined}
                        lang={isAkisPromptArabic ? 'ar' : undefined}
                        className="font-serif font-bold tracking-tight leading-[1.14] max-w-3xl"
                        style={{
                          fontSize: 'clamp(2.5rem, 10vw, 4.3rem)',
                          textWrap: 'balance',
                        }}
                      >
                        {akisPromptText(currentWord)}
                      </div>

                      {isArabic && currentWord.translit && (
                        <p
                          className={`mt-1 font-serif text-sm sm:text-base text-slate-500 transition-opacity duration-200 ${
                            autoPhase === 'reveal' || isAkisPromptArabic
                              ? 'opacity-90'
                              : 'opacity-0'
                          }`}
                        >
                          ({currentWord.translit})
                        </p>
                      )}

                      <div className="mt-4 sm:mt-6 w-full max-w-xl">
                        {autoPhase === 'reveal' ? (
                          <div className="pt-3 sm:pt-4 border-t border-slate-200/80 space-y-1">
                            <span className="block font-serif text-[11px] sm:text-xs uppercase tracking-wider text-slate-400">
                              {akisDirection === 'en-tr'
                                ? 'Türkçe Karşılığı'
                                : `${targetLangLabel} Karşılığı`}
                            </span>
                            <p
                              dir={isAkisAnswerArabic ? 'rtl' : undefined}
                              lang={isAkisAnswerArabic ? 'ar' : undefined}
                              className="font-serif font-semibold text-teal-800 leading-snug"
                              style={{
                                fontSize: 'clamp(1.85rem, 6.4vw, 2.85rem)',
                                textWrap: 'balance',
                              }}
                            >
                              {akisAnswerText(currentWord)}
                            </p>
                            <span className="block pt-1 font-serif italic text-[11px] sm:text-xs text-slate-400">
                              Sonraki kelime için dokun
                            </span>
                          </div>
                        ) : (
                          <div className="pt-3 sm:pt-4 border-t border-dashed border-slate-200/80 space-y-1">
                            <p className="font-serif italic text-xs sm:text-sm text-slate-500">
                              {akisDirection === 'en-tr'
                                ? 'Türkçesini zihninden söyle · cevabı açmak için dokun'
                                : `${targetLangAccusative} zihninden söyle · cevabı açmak için dokun`}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Single-Row Native Player Control Strip */}
                {currentWord && (
                  <div className="shrink-0 flex items-center justify-center gap-2 max-w-md w-full mx-auto">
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
                      className={`w-11 h-11 rounded-xl border flex items-center justify-center transition-colors shrink-0 cursor-pointer ${
                        prefs.autoSpeak
                          ? 'kindle-btn-secondary'
                          : 'border-rose-400 bg-rose-50 text-rose-800'
                      }`}
                    >
                      {prefs.autoSpeak ? (
                        <Volume2 className="w-4 h-4" />
                      ) : (
                        <VolumeX className="w-4 h-4" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        unlockAudioSession();
                        setAutoPhase('prompt');
                        goPrevCard();
                      }}
                      aria-label="Önceki"
                      className="kindle-btn-secondary w-11 h-11 rounded-xl flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (autoRunning) {
                          stopActiveAudio();
                          setAutoRunning(false);
                        } else {
                          unlockAudioSession();
                          setAutoRunSeq((s) => s + 1);
                          setAutoRunning(true);
                        }
                      }}
                      className="kindle-btn-primary flex-1 h-11 px-4 rounded-xl text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
                    >
                      {autoRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                      <span>{autoRunning ? 'Duraklat' : 'Başlat'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        unlockAudioSession();
                        setAutoPhase('prompt');
                        goNextCard();
                      }}
                      aria-label="Sonraki"
                      className="kindle-btn-secondary w-11 h-11 rounded-xl flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        unlockAudioSession();
                        markWordStatus(currentWord.id, 'known');
                        setAutoPhase('prompt');
                        goNextCard();
                      }}
                      aria-label="Ezberledim"
                      title="Ezberledim olarak işaretle"
                      className="h-11 px-3 sm:px-3.5 rounded-xl border border-emerald-400 bg-emerald-50 text-emerald-800 text-xs font-bold inline-flex items-center justify-center gap-1 transition-colors shrink-0 cursor-pointer"
                    >
                      <Check className="w-4 h-4" />
                      <span className="hidden sm:inline">Ezberledim</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* 2.5. CÜMLE KUR (1. VE 2. HAFTA KELİMELERİYLE CÜMLE KURMA STÜDYOSU) */}
            {mode === 'cumle' && (
              <Suspense
                fallback={
                  <div className="flex-1 flex items-center justify-center p-6 text-xs font-medium text-slate-500">
                    Cümle stüdyosu yükleniyor…
                  </div>
                }
              >
                <DrMacSentenceStudio
                  variant={variant}
                  storeWords={store.words}
                  audioStarted={audioStarted}
                  autoSpeedSec={prefs.autoSpeedSec}
                  onCycleAutoSpeed={cycleAutoSpeed}
                  onStartAudio={() => {
                    unlockAudioSession();
                    setAudioStarted(true);
                  }}
                  onStopAudio={() => {
                    stopActiveAudio();
                    setAudioStarted(false);
                  }}
                  onSpeakText={(text, lang, sentenceKey) => {
                    void speakEnglish(text, lang === 'tr' ? 'normal' : prefs.voiceSpeed, undefined, {
                      userInitiated: true,
                      lang,
                      sentenceKey,
                    });
                  }}
                  speakingLang={speakingLang}
                  loadingVoiceLang={loadingVoiceLang}
                />
              </Suspense>
            )}

            {/* 2.6. KONUŞMA (GÜNLÜK SES KONTROLÜ + KONUŞMA İPUÇLARI + SESLİ SOR & CEVAP AL) */}
            {mode === 'konusma' && (
              <Suspense
                fallback={
                  <div className="flex-1 flex items-center justify-center p-6 text-xs font-medium text-slate-500">
                    Konuşma stüdyosu yükleniyor…
                  </div>
                }
              >
                <DrMacVoiceCoach
                  variant={variant}
                  store={store}
                  lessons={lessons}
                  activeLessonId={prefs.activeLessonId}
                  activePack={prefs.activePack}
                  voiceSpeed={prefs.voiceSpeed}
                  onChangeVoiceSpeed={(speed) => setPrefs((p) => ({ ...p, voiceSpeed: speed }))}
                  onUnlockAudio={unlockAudioSession}
                  onStopAudio={stopActiveAudio}
                  onSpeakText={(text, lang, wordId) => {
                    void speakEnglish(text, prefs.voiceSpeed, wordId, {
                      userInitiated: true,
                      lang,
                    });
                  }}
                  speakingLang={speakingLang}
                  loadingVoiceLang={loadingVoiceLang}
                />
              </Suspense>
            )}

            {/* 3. TEST (HAFTALIK KONU TESTİ + KELİME TESTİ) */}
            {mode === 'test' && (
              <>
                <div className="shrink-0 w-full max-w-4xl mx-auto px-3 sm:px-6 pt-2.5 flex items-center justify-center">
                  <div className="inline-flex items-center rounded-xl border border-black/15 p-0.5 bg-white">
                    <button
                      type="button"
                      onClick={() => setTestSubMode('haftalik')}
                      className={`min-h-[32px] px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                        testSubMode === 'haftalik'
                          ? 'kindle-btn-active'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Haftalık Konu Testi
                    </button>
                    <button
                      type="button"
                      onClick={() => setTestSubMode('kelime')}
                      className={`min-h-[32px] px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                        testSubMode === 'kelime'
                          ? 'kindle-btn-active'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Kelime Testi
                    </button>
                  </div>
                </div>

                {testSubMode === 'haftalik' ? (
                  <Suspense
                    fallback={
                      <div className="flex-1 flex items-center justify-center p-6 text-xs font-medium text-slate-500">
                        Test yükleniyor…
                      </div>
                    }
                  >
                    <DrMacWeeklyQuizTab variant={variant} />
                  </Suspense>
                ) : (
                  <div className="flex-1 min-h-0 h-full overflow-hidden flex flex-col items-center justify-center w-full max-w-3xl mx-auto px-3 sm:px-6 py-2.5 sm:py-4">
                    {!currentQuizWord ? (
                      <div className="kindle-page rounded-2xl border p-6 text-center space-y-4 w-full max-w-lg">
                        <p className="font-serif text-xl font-bold">Test için kelime bulunamadı.</p>
                    <button
                      type="button"
                      onClick={() => {
                        setScope('tumu');
                        setSelectedCategory('tumu');
                        selectPack(0);
                      }}
                      className="kindle-btn-primary min-h-[46px] px-6 rounded-xl text-sm font-semibold cursor-pointer"
                    >
                      Tüm 1. Kur&apos;u Aç
                    </button>
                  </div>
                ) : (
                  <div className="kindle-page w-full h-full max-h-[540px] rounded-2xl border p-4 sm:p-6 flex flex-col justify-between gap-3 overflow-hidden">
                    <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums">
                      <div className="flex items-center gap-1.5 min-w-0">
                        {renderLessonDropdown(true)}
                        <span className="font-mono text-[11px] font-bold opacity-75 shrink-0">
                          {quizCorrect}/{quizTotal}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <div className="inline-flex items-center rounded-lg border border-black/15 overflow-hidden h-8">
                          <button
                            type="button"
                            onClick={() =>
                              void speakEnglish(currentQuizWord.tr, prefs.voiceSpeed, currentQuizWord.id, {
                                userInitiated: true,
                                lang: 'tr',
                              })
                            }
                            aria-label="Türkçe sesle dinle"
                            className={`h-full px-2 inline-flex items-center gap-0.5 text-[11px] font-semibold cursor-pointer ${
                              speakingLang === 'tr' ? 'kindle-btn-primary' : 'hover:bg-black/5'
                            }`}
                          >
                            <Volume2 className="w-3 h-3" />
                            <span>TR</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void speakEnglish(currentQuizWord.speakText, 'slow', currentQuizWord.id, {
                                userInitiated: true,
                                lang: 'target',
                              })
                            }
                            className="h-full px-2 border-l border-black/10 text-[11px] font-semibold tabular-nums hover:bg-black/5 cursor-pointer"
                          >
                            0.3x
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void speakEnglish(currentQuizWord.speakText, 'normal', currentQuizWord.id, {
                                userInitiated: true,
                                lang: 'target',
                              })
                            }
                            className="h-full px-2 border-l border-black/10 text-[11px] font-semibold tabular-nums hover:bg-black/5 cursor-pointer"
                          >
                            1x
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={cycleAutoSpeed}
                          title="Sonraki soruya geçiş hızı (1 sn / 3 sn / 5 sn / 8 sn)"
                          className="kindle-btn-secondary h-8 px-2 rounded-lg text-[11px] font-semibold tabular-nums whitespace-nowrap cursor-pointer"
                        >
                          {prefs.autoSpeedSec} sn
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
                          className="kindle-btn-secondary h-8 px-2 rounded-lg inline-flex items-center gap-1 text-[11px] font-semibold cursor-pointer"
                        >
                          <ArrowLeftRight className="w-3 h-3" />
                          <span>
                            {prefs.direction === 'en-tr'
                              ? `${sourceLangCode}→TR`
                              : `TR→${sourceLangCode}`}
                          </span>
                        </button>
                      </div>
                    </div>

                    <div className="flex-1 min-h-0 flex flex-col items-center justify-center text-center py-1">
                      <span className="font-serif text-xs sm:text-sm text-slate-500">
                        {DR_MAC_CATEGORY_LABELS[currentQuizWord.category]} ·{' '}
                        {activeLesson ? activeLesson.title : `s.${currentQuizWord.page}`}
                      </span>
                      <div
                        dir={isPromptArabic ? 'rtl' : undefined}
                        lang={isPromptArabic ? 'ar' : undefined}
                        className="mt-1.5 font-serif font-bold tracking-tight leading-[1.15]"
                        style={{
                          fontSize: 'clamp(2.25rem, 8.5vw, 3.5rem)',
                          textWrap: 'balance',
                        }}
                      >
                        {promptText(currentQuizWord)}
                      </div>
                    </div>

                    <div className="shrink-0 grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-2.5">
                      {quizChoices.map((choice, idx) => {
                        const answered = quizPickedId !== null;
                        const isPicked = quizPickedId === choice.id;
                        const isCorrect = choice.id === currentQuizWord.id;

                        let cls =
                          'border-slate-200 bg-white hover:border-slate-400 text-slate-900';
                        if (answered) {
                          if (isCorrect) {
                            cls = 'border-emerald-600 bg-emerald-50 text-emerald-900';
                          } else if (isPicked) {
                            cls = 'border-rose-600 bg-rose-50 text-rose-900';
                          } else {
                            cls = 'border-slate-200/70 bg-white/50 opacity-60';
                          }
                        }

                        return (
                          <button
                            key={choice.id}
                            type="button"
                            disabled={answered}
                            onClick={() => handleSelectQuizOption(choice)}
                            className={`min-h-[48px] sm:min-h-[56px] px-4 py-2.5 rounded-xl border text-left transition-colors flex items-center justify-between gap-2.5 cursor-pointer ${cls}`}
                          >
                            <div className="flex items-baseline gap-2.5 min-w-0">
                              <span className="font-mono text-xs font-bold text-slate-400 tabular-nums shrink-0">
                                {idx + 1}
                              </span>
                              <span
                                dir={isAnswerArabic ? 'rtl' : undefined}
                                lang={isAnswerArabic ? 'ar' : undefined}
                                className="font-serif font-semibold text-base sm:text-lg leading-snug"
                              >
                                {answerText(choice)}
                              </span>
                            </div>
                            {answered && isCorrect && (
                              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                            )}
                            {answered && isPicked && !isCorrect && (
                              <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    <div className="shrink-0 min-h-[46px] flex items-center justify-between gap-2.5">
                      {quizPickedId !== null ? (
                        <>
                          <div className="flex items-center gap-2.5 min-w-0">
                            {prefs.showVisuals && <DrMacWordVisual word={currentQuizWord} size="sm" />}
                            <p
                              className={`font-serif text-sm sm:text-base font-semibold truncate ${
                                quizPickedId === currentQuizWord.id
                                  ? 'text-emerald-700'
                                  : 'text-rose-700'
                              }`}
                            >
                              {quizPickedId === currentQuizWord.id
                                ? 'Doğru cevap.'
                                : `${currentQuizWord.en}: ${currentQuizWord.tr}`}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={handleNextQuiz}
                            className="kindle-btn-primary min-h-[44px] px-6 rounded-xl text-sm font-bold inline-flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
                          >
                            <span>Devam</span>
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </>
                      ) : (
                        <p className="font-serif italic text-xs sm:text-sm text-slate-400 mx-auto">
                          Seçmek için dokunun veya 1–4 tuşlarını kullanın
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>
                )}
              </>
            )}

            {/* 4B–6. LAZY SUB-TABS (KONU, OYUN, HAFTALAR, DİYALOG, HİKAYE, ŞARKILAR, KURALLAR) */}
            {(mode === 'konu' ||
              mode === 'oyun' ||
              mode === 'haftalar' ||
              mode === 'diyalog' ||
              mode === 'hikaye' ||
              (!isArabic && mode === 'sarkilar') ||
              mode === 'kurallar') && (
              <Suspense
                fallback={
                  <div className="flex-1 flex items-center justify-center p-6 text-xs font-medium text-slate-500">
                    Bölüm yükleniyor…
                  </div>
                }
              >
                {mode === 'konu' && (
                  <DrMacKonuTab
                    variant={variant}
                    onJumpToMode={(target) => switchMode(target)}
                  />
                )}
                {mode === 'oyun' && (
                  <DrMacKur1GameTab
                    variant={variant}
                    store={store}
                    onSpeakWord={(word) =>
                      void speakEnglish(word.speakText, 'normal', word.id, {
                        userInitiated: true,
                        lang: 'target',
                      })
                    }
                  />
                )}
                {mode === 'haftalar' && <DrMacWeeklyVideosTab variant={variant} />}
                {mode === 'diyalog' && <DrMacDialoguesTab variant={variant} />}
                {mode === 'hikaye' && <DrMacStoriesTab variant={variant} />}
                {!isArabic && mode === 'sarkilar' && <DrMacSongsTab />}
                {mode === 'kurallar' && <DrMacCommunityRulesTab variant={variant} />}
              </Suspense>
            )}

            {/* 4. SÖZLÜK (KINDLE LEXICON BOOK) */}
            {mode === 'sozluk' && (
              <div className="w-full max-w-5xl mx-auto px-4 sm:px-8 py-5 sm:py-7 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Kelime veya kavram ara (ör. çiçek, mutlu, genç, aile)..."
                      className="w-full min-h-[42px] pl-10 pr-10 py-2 rounded-xl border border-slate-300 bg-white font-serif text-sm sm:text-base placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-500"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        aria-label="Temizle"
                        className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between sm:justify-end gap-1.5 shrink-0">
                    {renderLessonDropdown(false)}

                    {isCumulativeLexicon && (
                      <button
                        type="button"
                        onClick={() =>
                          setLexiconShuffleSeed((s) => s + 137 + (Date.now() % 97))
                        }
                        aria-label="Kümülatif sözlüğü yeniden karıştır"
                        title="Kümülatif sözlüğü yeniden karıştır"
                        className="kindle-btn-active min-h-[40px] w-10 rounded-xl inline-flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                      >
                        <Shuffle className="w-4 h-4" />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        if (lexiconAutoFlow) {
                          stopActiveAudio();
                          setLexiconAutoFlow(false);
                        } else if (lexiconItems.length > 0) {
                          unlockAudioSession();
                          setLexiconAutoFlow(true);
                        }
                      }}
                      aria-label={lexiconAutoFlow ? 'Sözlük akışını durdur' : 'Sözlük akışını başlat'}
                      title={
                        lexiconAutoFlow
                          ? `Sözlük akışı açık (${prefs.autoSpeedSec} sn)`
                          : `Sözlük akışını başlat (${prefs.autoSpeedSec} sn)`
                      }
                      className={`min-h-[40px] px-2.5 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        lexiconAutoFlow ? 'kindle-btn-active' : 'kindle-btn-secondary'
                      }`}
                    >
                      {lexiconAutoFlow ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                      <span>Akış</span>
                    </button>

                    <button
                      type="button"
                      onClick={cycleAutoSpeed}
                      title="Kelime akış hızını değiştir (1 sn / 3 sn / 5 sn / 8 sn)"
                      className="kindle-btn-secondary min-h-[40px] px-2.5 rounded-xl text-xs sm:text-sm font-semibold tabular-nums whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {prefs.autoSpeedSec} sn
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setHideMeanings((prev) => !prev);
                        setRevealedRowIds({});
                      }}
                      className={`min-h-[40px] px-3 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                        hideMeanings ? 'kindle-btn-active' : 'kindle-btn-secondary'
                      }`}
                    >
                      {hideMeanings ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                      <span>{hideMeanings ? 'Anlamları Göster' : 'Kendini Dene'}</span>
                    </button>

                    <span className="text-xs sm:text-sm font-mono text-slate-500 tabular-nums shrink-0 px-1">
                      {lexiconItems.length} kelime
                    </span>
                  </div>
                </div>

                {/* Horizontal A-Z Ribbon */}
                {!(
                  (activeLesson && lexiconScope === 'ders') ||
                  (allAddedLessonsVirtual && lexiconScope === 'kumulatif')
                ) && (
                  <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pb-2 border-b border-slate-200/80">
                    {['Tümü', ...store.letters].map((letter) => (
                      <button
                        key={letter}
                        type="button"
                        onClick={() => setLexiconLetter(letter)}
                        className={`min-h-[36px] min-w-[36px] px-2.5 text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0 rounded-lg cursor-pointer ${
                          lexiconLetter === letter ? 'kindle-btn-active' : 'kindle-btn-secondary'
                        }`}
                      >
                        {letter}
                      </button>
                    ))}
                  </div>
                )}

                {((activeLesson && lexiconScope === 'ders' && activeLesson.note) ||
                  isCumulativeLexicon) && (
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200/80 text-sm text-slate-500">
                    <span className="font-serif">
                      {isCumulativeLexicon
                        ? 'Kümülatif ders kelimeleri karışık sırada listelenir.'
                        : activeLesson?.note}
                    </span>
                    {hideMeanings && (
                      <span className="text-teal-700 font-semibold">
                        Anlamını görmek için kelimenin üzerine dokun
                      </span>
                    )}
                  </div>
                )}

                {/* Book Lexicon Ledger */}
                {lexiconItems.length === 0 ? (
                  <div className="kindle-page rounded-2xl border py-14 px-6 text-center space-y-3">
                    <p className="font-serif text-base font-medium">
                      Eşleşen kelime bulunamadı.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setLexiconLetter('Tümü');
                        setScope('tumu');
                      }}
                      className="kindle-btn-secondary min-h-[48px] px-5 rounded-xl text-sm font-semibold cursor-pointer"
                    >
                      Filtreyi Sıfırla
                    </button>
                  </div>
                ) : (
                  <div className="kindle-page rounded-2xl border px-4 sm:px-7 py-2 grid grid-cols-1 md:grid-cols-2 gap-x-10 divide-y md:divide-y-0 divide-slate-200/70">
                    {lexiconItems.map((word, idx) => {
                      const st = getWordStatus(word.id);
                      const isMasked = hideMeanings && !revealedRowIds[word.id];
                      const showNumber = Boolean(activeLesson && lexiconScope === 'ders' && !searchQuery.trim());
                      const isFlowCurrent =
                        lexiconAutoFlow && lexiconItems.length > 0 && idx === lexiconFlowIndex % lexiconItems.length;
                      return (
                        <div
                          key={word.id}
                          ref={(el) => {
                            lexiconRowRefs.current[word.id] = el;
                          }}
                          className={`py-4 md:border-b md:border-slate-200/70 flex items-center justify-between gap-3 transition-colors ${
                            isFlowCurrent ? 'bg-teal-50/70 rounded-xl px-2 -mx-2' : ''
                          }`}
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
                                  <span className="font-mono text-xs text-slate-400 tabular-nums w-5 shrink-0">
                                    {idx + 1}.
                                  </span>
                                )}
                                <span
                                  dir={isArabic ? 'rtl' : undefined}
                                  lang={isArabic ? 'ar' : undefined}
                                  className="font-serif text-xl font-bold"
                                >
                                  {word.en}
                                </span>
                                {isArabic && word.translit && !isMasked && (
                                  <span className="text-xs font-serif text-slate-500">
                                    ({word.translit})
                                  </span>
                                )}
                                {isMasked ? (
                                  <span className="text-xs font-semibold text-teal-700 px-2.5 py-1 rounded-lg border border-slate-200">
                                    görmek için dokun
                                  </span>
                                ) : (
                                  <span className="font-serif text-lg text-slate-600">
                                    {word.tr}
                                  </span>
                                )}
                              </div>
                              <span className={`text-xs text-slate-500 tabular-nums ${showNumber ? 'pl-7' : ''}`}>
                                {DR_MAC_CATEGORY_LABELS[word.category]}
                                {isCumulativeLexicon
                                  ? ` · ${wordLessonTitleMap.get(word.id) || allAddedLessonsVirtual?.title || activeLesson?.title || ''}`
                                  : activeLesson && lexiconScope === 'ders'
                                  ? ` · ${activeLesson.title}`
                                  : ` · s.${word.page}`}
                                {st === 'known' ? ' · Ezberlendi' : st === 'learning' ? ' · Tekrar' : ''}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <div className="inline-flex items-center rounded-lg border border-black/15 overflow-hidden h-8">
                              <button
                                type="button"
                                onClick={() =>
                                  void speakEnglish(word.tr, prefs.voiceSpeed, word.id, {
                                    userInitiated: true,
                                    lang: 'tr',
                                  })
                                }
                                aria-label={`${word.tr} Türkçe dinle`}
                                className="h-full px-2 text-[11px] font-bold hover:bg-black/5 cursor-pointer"
                              >
                                TR
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  void speakEnglish(word.speakText, 'slow', word.id, {
                                    userInitiated: true,
                                    lang: 'target',
                                  })
                                }
                                aria-label={`${word.en} 0.3x yavaş dinle`}
                                className="h-full px-2 border-l border-black/10 text-[11px] font-bold tabular-nums hover:bg-black/5 cursor-pointer"
                              >
                                0.3x
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  void speakEnglish(word.speakText, 'normal', word.id, {
                                    userInitiated: true,
                                  })
                                }
                                aria-label={`${word.en} akıcı dinle`}
                                className="h-full px-2 border-l border-black/10 flex items-center justify-center hover:bg-black/5 cursor-pointer"
                              >
                                <Volume2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                markWordStatus(word.id, st === 'known' ? 'learning' : 'known')
                              }
                              aria-label={st === 'known' ? 'Ezberlendi işaretini kaldır' : 'Ezberlendi işaretle'}
                              className={`w-8 h-8 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                                st === 'known'
                                  ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                                  : 'kindle-btn-secondary'
                              }`}
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => jumpToWord(word)}
                              className="kindle-btn-secondary h-8 px-2 rounded-lg text-[11px] font-bold cursor-pointer"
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

      {/* NATIVE MOBILE BOTTOM TAB BAR (FIXED APP DOCK) */}
      <nav
        aria-label="Alt menü"
        className="md:hidden kindle-bar shrink-0 border-t pb-safe relative z-20"
      >
        <div className="grid grid-cols-6 h-[54px] px-1">
          {(
            [
              { id: 'kart' as const, label: 'Ezber', icon: BookOpen },
              { id: 'konu' as const, label: 'Konu', icon: ScrollText },
              { id: 'akis' as const, label: 'Akış', icon: Play },
              { id: 'cumle' as const, label: 'Cümle', icon: Sparkles },
              { id: 'konusma' as const, label: 'Konuşma', icon: Mic },
            ]
          ).map((tab) => {
            const Icon = tab.icon;
            const active = mode === tab.id && !moreMenuOpen;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => switchMode(tab.id)}
                className={`flex flex-col items-center justify-center gap-0.5 rounded-lg transition-colors cursor-pointer ${
                  active ? 'text-teal-700 font-bold' : 'opacity-65 hover:opacity-100 font-medium'
                }`}
              >
                <Icon className="w-[18px] h-[18px] shrink-0" />
                <span className="text-[10px] leading-none whitespace-nowrap">{tab.label}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setMoreMenuOpen((prev) => !prev)}
            aria-expanded={moreMenuOpen}
            className={`flex flex-col items-center justify-center gap-0.5 rounded-lg transition-colors cursor-pointer ${
              moreMenuOpen || isMoreModeActive
                ? 'text-teal-700 font-bold'
                : 'opacity-65 hover:opacity-100 font-medium'
            }`}
          >
            <LayoutGrid className="w-[18px] h-[18px] shrink-0" />
            <span className="text-[10px] leading-none whitespace-nowrap truncate max-w-[60px]">
              {moreTabLabel}
            </span>
          </button>
        </div>
      </nav>

      {/* MOBILE "DİĞER" POPOVER SHEET */}
      {moreMenuOpen && (
        <div className="md:hidden fixed inset-0 z-[75] flex flex-col justify-end">
          <div
            onClick={() => setMoreMenuOpen(false)}
            className="absolute inset-0 bg-slate-950/35"
          />
          <div className="kindle-page relative z-10 mx-2 mb-[62px] rounded-2xl border shadow-2xl p-2 space-y-1">
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => switchMode('oyun')}
                className={`h-11 px-3 rounded-xl text-xs font-semibold inline-flex items-center gap-2 cursor-pointer ${
                  mode === 'oyun' ? 'kindle-btn-active' : 'kindle-btn-secondary'
                }`}
              >
                <Gamepad2 className="w-4 h-4 shrink-0" />
                <span>Oyun</span>
              </button>
              <button
                type="button"
                onClick={() => switchMode('test')}
                className={`h-11 px-3 rounded-xl text-xs font-semibold inline-flex items-center gap-2 cursor-pointer ${
                  mode === 'test' ? 'kindle-btn-active' : 'kindle-btn-secondary'
                }`}
              >
                <ListChecks className="w-4 h-4 shrink-0" />
                <span>Test</span>
              </button>
              <button
                type="button"
                onClick={() => switchMode('sozluk')}
                className={`h-11 px-3 rounded-xl text-xs font-semibold inline-flex items-center gap-2 cursor-pointer ${
                  mode === 'sozluk' ? 'kindle-btn-active' : 'kindle-btn-secondary'
                }`}
              >
                <Search className="w-4 h-4 shrink-0" />
                <span>Sözlük</span>
              </button>
              <button
                type="button"
                onClick={() => switchMode('diyalog')}
                className={`h-11 px-3 rounded-xl text-xs font-semibold inline-flex items-center gap-2 cursor-pointer ${
                  mode === 'diyalog' ? 'kindle-btn-active' : 'kindle-btn-secondary'
                }`}
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span>Diyalog</span>
              </button>
              <button
                type="button"
                onClick={() => switchMode('hikaye')}
                className={`h-11 px-3 rounded-xl text-xs font-semibold inline-flex items-center gap-2 cursor-pointer ${
                  mode === 'hikaye' ? 'kindle-btn-active' : 'kindle-btn-secondary'
                }`}
              >
                <BookOpen className="w-4 h-4 shrink-0" />
                <span>Hikaye</span>
              </button>
              {!isArabic && (
                <button
                  type="button"
                  onClick={() => switchMode('sarkilar')}
                  className={`h-11 px-3 rounded-xl text-xs font-semibold inline-flex items-center gap-2 cursor-pointer ${
                    mode === 'sarkilar' ? 'kindle-btn-active' : 'kindle-btn-secondary'
                  }`}
                >
                  <Music className="w-4 h-4 shrink-0" />
                  <span>Şarkılar</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => switchMode('haftalar')}
                className={`h-11 px-3 rounded-xl text-xs font-semibold inline-flex items-center gap-2 cursor-pointer ${
                  mode === 'haftalar' ? 'kindle-btn-active' : 'kindle-btn-secondary'
                }`}
              >
                <Tv className="w-4 h-4 shrink-0" />
                <span>{isArabic ? '43 Hafta' : '50 Hafta'}</span>
              </button>
              <button
                type="button"
                onClick={() => switchMode('kurallar')}
                className={`h-11 px-3 rounded-xl text-xs font-semibold inline-flex items-center gap-2 cursor-pointer ${
                  mode === 'kurallar' ? 'kindle-btn-active' : 'kindle-btn-secondary'
                }`}
              >
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>Kurallar</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SLIDE-OVER KINDLE DRAWER: DERSLER, TURLAR & AYARLAR */}
      {drawerOpen && store && (
        <div className="fixed inset-0 z-[80] flex justify-end">
          <div
            onClick={() => setDrawerOpen(false)}
            className="absolute inset-0 bg-slate-950/45"
          />
          <aside className="kindle-page relative z-10 w-full max-w-md h-full border-l flex flex-col shadow-2xl">
            <div className="kindle-bar px-5 min-h-[68px] border-b flex items-center justify-between gap-3">
              <div>
                <h2 className="font-serif text-lg font-bold">
                  Dersler, Turlar ve Ayarlar
                </h2>
                <p className="text-xs text-slate-500 tabular-nums">
                  {activeLesson
                    ? `${activeLesson.title}: ${activeStats.known} / ${activeStats.total} ezberlendi (%${activeStats.pct})`
                    : `1. Kur: ${stats.known} / ${stats.total} ezberlendi (%${stats.pct})`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Paneli kapat"
                className="kindle-btn-secondary min-h-[46px] min-w-[46px] rounded-xl flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6">
              {/* Derslerim */}
              {lessonSummaries.length > 0 && (
                <div className="space-y-2.5">
                  <span className="block text-sm font-bold">
                    Derslerim
                  </span>
                  <div className="space-y-2.5">
                    {cumulativeLessonsVirtual.map((cum) => {
                      const totalCount = cum.wordIds.length;
                      const knownCount = cum.wordIds.filter(
                        (id) => (progress[id]?.status || 'new') === 'known'
                      ).length;
                      const combinedPct = totalCount > 0 ? Math.round((knownCount / totalCount) * 100) : 0;
                      const isCombinedActive = prefs.activeLessonId === cum.id;
                      return (
                        <button
                          key={cum.id}
                          type="button"
                          onClick={() => {
                            selectLesson(cum.id);
                            setDrawerOpen(false);
                          }}
                          className={`w-full min-h-[68px] rounded-xl border px-4 py-3.5 text-left transition-colors cursor-pointer ${
                            isCombinedActive ? 'kindle-btn-active' : 'kindle-btn-secondary'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-serif text-base font-bold">
                              Kümülatif: {cum.title}
                            </span>
                            <span className="text-sm font-semibold tabular-nums">
                              {knownCount} / {totalCount}
                            </span>
                          </div>
                          <p className="mt-1 text-xs opacity-75">
                            {cum.note}
                          </p>
                          <div className="mt-2 h-1.5 rounded-full bg-slate-200 overflow-hidden">
                            <div
                              className="h-full bg-slate-900 transition-[width] duration-300"
                              style={{ width: `${combinedPct}%` }}
                            />
                          </div>
                        </button>
                      );
                    })}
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
                          className={`w-full min-h-[68px] rounded-xl border px-4 py-3.5 text-left transition-colors cursor-pointer ${
                            isActiveLesson ? 'kindle-btn-active' : 'kindle-btn-secondary'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-serif text-base font-bold">
                              {lesson.title}
                            </span>
                            <span className="text-sm font-semibold tabular-nums">
                              {known} / {count}
                            </span>
                          </div>
                          <p className="mt-1 text-xs opacity-75">
                            {lesson.subtitle}
                          </p>
                          <div className="mt-2 h-1.5 rounded-full bg-slate-200 overflow-hidden">
                            <div
                              className="h-full bg-slate-900 transition-[width] duration-300"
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
              <div className="space-y-3 pt-4 border-t border-slate-200">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold">
                    1. Kur Eğitim Turları (25&apos;er Kelime)
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      selectPack(0);
                      setDrawerOpen(false);
                    }}
                    className={`min-h-[40px] px-3 rounded-lg text-xs font-bold cursor-pointer ${
                      !activeLesson && prefs.activePack === 0
                        ? 'kindle-btn-active'
                        : 'kindle-btn-secondary'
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
                        className={`min-h-[68px] rounded-xl border px-3 py-2.5 text-left transition-colors cursor-pointer ${
                          active ? 'kindle-btn-active' : 'kindle-btn-secondary'
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs font-bold tabular-nums">
                          <span>Tur {pack.packNo}</span>
                          <span className="text-[11px] opacity-70">{pack.rangeLabel}</span>
                        </div>
                        <div className="mt-1.5 h-1.5 rounded-full bg-slate-200 overflow-hidden">
                          <div
                            className="h-full bg-slate-900"
                            style={{ width: `${pack.pct}%` }}
                          />
                        </div>
                        <span className="mt-1 block text-[11px] opacity-75 tabular-nums">
                          {pack.known}/{pack.count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Odak Havuzu */}
              <div className="space-y-2.5 pt-4 border-t border-slate-200">
                <span className="block text-sm font-bold">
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
                      className={`min-h-[48px] px-3.5 py-2 rounded-xl border text-sm font-semibold text-left transition-colors tabular-nums cursor-pointer ${
                        scope === item.id ? 'kindle-btn-active' : 'kindle-btn-secondary'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Kelime Türü */}
              <div className="space-y-2.5 pt-4 border-t border-slate-200">
                <span className="block text-sm font-bold">
                  Kelime Türü
                </span>
                <div className="flex flex-wrap gap-2">
                  {CATEGORY_ORDER.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        setSelectedCategory(cat);
                        setCardIndex(0);
                        setIsRevealed(false);
                      }}
                      className={`min-h-[44px] px-4 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                        selectedCategory === cat ? 'kindle-btn-active' : 'kindle-btn-secondary'
                      }`}
                    >
                      {cat === 'tumu' ? 'Tümü' : DR_MAC_CATEGORY_LABELS[cat]}
                    </button>
                  ))}
                </div>
              </div>

              {/* İki Yönlü Çalışma Düzeni */}
              <div className="space-y-2.5 pt-4 border-t border-slate-200">
                <span className="block text-sm font-bold">
                  Çalışma Yönü (İki Yönlü Öğrenme)
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setPrefs((p) => ({
                      ...p,
                      direction: p.direction === 'tr-en' ? 'en-tr' : 'tr-en',
                    }));
                    setIsRevealed(false);
                    setAutoPhase('prompt');
                  }}
                  className="kindle-btn-secondary w-full min-h-[58px] px-4 py-2.5 rounded-xl flex items-center justify-between gap-2 text-left text-sm font-semibold cursor-pointer"
                >
                  <div className="space-y-0.5">
                    <span className="block">
                      Kartlar: <strong>{cardDirectionShort}</strong>
                    </span>
                    <span className="block text-xs opacity-75">
                      Akış (tam tersi): <strong>{akisDirectionShort}</strong>
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-bold shrink-0">
                    <ArrowLeftRight className="w-4 h-4" />
                    <span>Değiştir</span>
                  </span>
                </button>
              </div>

              {/* Ses, Görsel & Telaffuz */}
              <div className="space-y-2.5 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setPrefs((p) => ({ ...p, showVisuals: !p.showVisuals }))}
                  className="kindle-btn-secondary w-full min-h-[52px] px-4 rounded-xl flex items-center justify-between text-sm font-semibold cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2.5">
                    {prefs.showVisuals ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                    <span>Akılda Kalıcı Kelime Görselleri</span>
                  </span>
                  <span className="font-bold">
                    {prefs.showVisuals ? 'Açık' : 'Kapalı'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setPrefs((p) => ({ ...p, autoSpeak: !p.autoSpeak }))}
                  className="kindle-btn-secondary w-full min-h-[52px] px-4 rounded-xl flex items-center justify-between text-sm font-semibold cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2.5">
                    {prefs.autoSpeak ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                    <span>Otomatik Gerçek Ses</span>
                  </span>
                  <span className="font-bold">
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
                      className={`min-h-[48px] px-3 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                        prefs.voiceSpeed === opt.id ? 'kindle-btn-active' : 'kindle-btn-secondary'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                <div className="space-y-1.5 pt-1">
                  <span className="block text-xs font-bold opacity-75">
                    Kelime Akış Hızı (Tüm Sekmeler)
                  </span>
                  <div className="grid grid-cols-4 gap-1.5">
                    {FLOW_SPEED_OPTIONS.map((sec) => (
                      <button
                        key={sec}
                        type="button"
                        onClick={() => setPrefs((p) => ({ ...p, autoSpeedSec: sec }))}
                        className={`min-h-[42px] px-2 rounded-xl text-sm font-semibold tabular-nums transition-colors cursor-pointer ${
                          prefs.autoSpeedSec === sec ? 'kindle-btn-active' : 'kindle-btn-secondary'
                        }`}
                      >
                        {sec} sn
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Dr.Mac2 Arapça–Türkçe Kelime Yükle / Dışa Aktar */}
              {isArabic && (
                <div className="space-y-2.5 pt-4 border-t border-slate-200">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold">Arapça–Türkçe Kelime Yükle</span>
                    <label className="kindle-btn-secondary min-h-[34px] px-2.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 cursor-pointer">
                      <FileText className="w-3.5 h-3.5" />
                      <span>Dosya Seç</span>
                      <input
                        type="file"
                        accept=".txt,.csv,.tsv,.json"
                        onChange={handleImportDrMac2File}
                        className="hidden"
                      />
                    </label>
                  </div>
                  <p className="text-xs opacity-75 leading-relaxed">
                    Her satıra <strong>Arapça = Türkçe</strong> veya{' '}
                    <strong>Arapça | Okunuş | Türkçe</strong> yazıp ekleyebilir ya da JSON dosyası
                    yükleyebilirsiniz.
                  </p>
                  <input
                    type="text"
                    value={importLessonTitle}
                    onChange={(e) => setImportLessonTitle(e.target.value)}
                    placeholder="Ders başlığı (örn. 2. Ders)"
                    className="w-full min-h-[40px] px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-slate-700"
                  />
                  <textarea
                    value={importText}
                    onChange={(e) => setImportText(e.target.value)}
                    rows={4}
                    placeholder={'مَاء = su\nشَمْس | şems | güneş\nقَمَر = ay'}
                    className="w-full p-3 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-slate-700"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => handleImportDrMac2Words(false)}
                      className="kindle-btn-primary min-h-[42px] px-3 rounded-xl text-xs font-bold cursor-pointer"
                    >
                      Yeni Ders Ekle
                    </button>
                    <button
                      type="button"
                      onClick={() => handleImportDrMac2Words(true)}
                      className="kindle-btn-secondary min-h-[42px] px-3 rounded-xl text-xs font-bold cursor-pointer"
                    >
                      Listeyi Değiştir
                    </button>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleExportDrMac2Json}
                      className="kindle-btn-secondary min-h-[38px] px-3 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>dr-mac-2.json İndir</span>
                    </button>
                    {hasCustomDeck && (
                      <button
                        type="button"
                        onClick={handleRestoreDefaultDrMac2}
                        className="kindle-btn-secondary min-h-[38px] px-3 rounded-xl text-xs font-semibold cursor-pointer"
                      >
                        Varsayılana Dön
                      </button>
                    )}
                  </div>
                  {importStatus && (
                    <p className="text-xs font-semibold text-teal-700">{importStatus}</p>
                  )}
                </div>
              )}

              {/* Quick Exit & Reset */}
              <div className="pt-4 border-t border-slate-200 space-y-2.5">
                {onExitDers && (
                  <button
                    type="button"
                    onClick={() => {
                      setDrawerOpen(false);
                      stopActiveAudio();
                      setAutoRunning(false);
                      setAudioStarted(false);
                      onExitDers();
                    }}
                    className="kindle-btn-secondary w-full min-h-[44px] px-4 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Home className="w-4 h-4" />
                    <span>Anasayfa</span>
                  </button>
                )}

                {confirmReset ? (
                  <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                    <span className="text-rose-700 font-semibold">
                      1. Kur ilerlemesi sıfırlansın mı?
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleResetProgress}
                        className="min-h-[40px] px-4 rounded-xl bg-rose-600 text-white font-semibold cursor-pointer"
                      >
                        Sıfırla
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmReset(false)}
                        className="kindle-btn-secondary min-h-[40px] px-4 rounded-xl font-semibold cursor-pointer"
                      >
                        Vazgeç
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="kindle-btn-secondary w-full min-h-[44px] px-4 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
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
