import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  EyeOff,
  FileText,
  Pause,
  Play,
  Volume2,
} from './Icons';
import { getStoriesForVariant, type DrMacStory } from '../data/drMacStories';
import type { DrMacDeckVariant } from '../utils/drMacVectorStore';
import { exportStoriesToPdf } from '../utils/storyPdfExport';

interface DrMacStoriesTabProps {
  variant?: DrMacDeckVariant;
}

interface StoryAudioIndex {
  version: number;
  count: number;
  clips: Record<string, [number, number]>;
}

const SILENT_WAV_DATA_URI =
  'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

let storyAudioIndexCache: StoryAudioIndex | null = null;
let storyAudioIndexPromise: Promise<StoryAudioIndex | null> | null = null;
let storyAudioPackCache: ArrayBuffer | null = null;
let storyAudioPackPromise: Promise<ArrayBuffer | null> | null = null;

function withBaseUrl(relativePath: string): string {
  const base =
    typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL
      ? import.meta.env.BASE_URL
      : '/';
  const cleanBase = base.endsWith('/') ? base : `${base}/`;
  const cleanPath = relativePath.replace(/^\/+/, '');
  return `${cleanBase}${cleanPath}`;
}

async function fetchStaticStoryAsset(relativePath: string): Promise<Response | null> {
  const candidates = Array.from(
    new Set([withBaseUrl(relativePath), `./${relativePath.replace(/^\/+/, '')}`])
  );
  for (const url of candidates) {
    try {
      const res = await fetch(url);
      const ct = (res.headers.get('content-type') || '').toLowerCase();
      if (res.ok && !ct.includes('text/html')) return res;
    } catch {
      // try next candidate
    }
  }
  return null;
}

async function loadStoryAudioIndex(): Promise<StoryAudioIndex | null> {
  if (storyAudioIndexCache) return storyAudioIndexCache;
  if (storyAudioIndexPromise) return storyAudioIndexPromise;
  storyAudioIndexPromise = fetchStaticStoryAsset('audio/drmac-stories-index.json')
    .then(async (res) => {
      if (!res) return null;
      const data = (await res.json()) as StoryAudioIndex;
      if (!data || typeof data !== 'object' || !data.clips) return null;
      storyAudioIndexCache = data;
      return data;
    })
    .catch(() => null)
    .finally(() => {
      storyAudioIndexPromise = null;
    });
  return storyAudioIndexPromise;
}

async function loadStoryAudioPack(): Promise<ArrayBuffer | null> {
  if (storyAudioPackCache) return storyAudioPackCache;
  if (storyAudioPackPromise) return storyAudioPackPromise;
  storyAudioPackPromise = fetchStaticStoryAsset('audio/drmac-stories.pack.mp3')
    .then(async (res) => {
      if (!res) return null;
      const buf = await res.arrayBuffer();
      if (buf.byteLength < 1024) return null;
      storyAudioPackCache = buf;
      return buf;
    })
    .catch(() => null)
    .finally(() => {
      storyAudioPackPromise = null;
    });
  return storyAudioPackPromise;
}

function pickStoryVoice(lang: 'en' | 'ar' | 'tr'): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  if (lang === 'tr') {
    const trVoices = voices.filter((v) => /^tr([-_]|$)/i.test(v.lang));
    if (!trVoices.length) return null;
    return (
      trVoices.find((v) => /yelda|cem|emel|ahmet|google.*t[uü]rk/i.test(v.name)) ||
      trVoices.find((v) => /^tr[-_]TR/i.test(v.lang)) ||
      trVoices[0]
    );
  }
  if (lang === 'ar') {
    const arVoices = voices.filter((v) => /^ar([-_]|$)/i.test(v.lang));
    if (!arVoices.length) return null;
    return (
      arVoices.find((v) => /maged|majed|tariq|layla|laila|salma|hoda|google.*arab/i.test(v.name)) ||
      arVoices.find((v) => /^ar[-_](SA|EG|AE)/i.test(v.lang)) ||
      arVoices[0]
    );
  }
  const enVoices = voices.filter((v) => /^en([-_]|$)/i.test(v.lang));
  if (!enVoices.length) return null;
  return (
    enVoices.find((v) => /google us english|samantha|ava|aria|jenny/i.test(v.name)) ||
    enVoices.find((v) => /^en[-_]US/i.test(v.lang)) ||
    enVoices[0]
  );
}

function cleanTurkishForStorySpeech(raw: string): string {
  return raw
    .replace(/\([^)]*\)/g, ' ')
    .replace(/[’‘]/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function getDoneStorageKey(variant: DrMacDeckVariant): string {
  return `avrupa-pusula:drmac-stories-done:${variant}`;
}

function loadDoneStories(variant: DrMacDeckVariant): Record<string, boolean> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(getDoneStorageKey(variant));
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, boolean>) : {};
  } catch {
    return {};
  }
}

function saveDoneStories(variant: DrMacDeckVariant, map: Record<string, boolean>): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(getDoneStorageKey(variant), JSON.stringify(map));
  } catch {
    // ignore storage quota errors
  }
}

export function DrMacStoriesTab({ variant = 'dr-mac' }: DrMacStoriesTabProps) {
  const isArabic = variant === 'dr-mac-2';
  const targetCode = isArabic ? 'AR' : 'EN';
  const stories: DrMacStory[] = useMemo(() => getStoriesForVariant(variant), [variant]);

  const [selectedId, setSelectedId] = useState<string>(() => stories[stories.length - 1]?.id || stories[0].id);
  const [doneMap, setDoneMap] = useState<Record<string, boolean>>(() => loadDoneStories(variant));
  const [hideTurkish, setHideTurkish] = useState<boolean>(false);
  const [showReading, setShowReading] = useState<boolean>(true);
  const [bilingualRead, setBilingualRead] = useState<boolean>(true);
  const [speechRate, setSpeechRate] = useState<0.75 | 1>(1);
  const [readingAll, setReadingAll] = useState<boolean>(false);
  const [readingSceneId, setReadingSceneId] = useState<string | null>(null);
  const [activeSentenceId, setActiveSentenceId] = useState<string | null>(null);
  const [activeAudioLang, setActiveAudioLang] = useState<'target' | 'tr' | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const [exportingPdfScope, setExportingPdfScope] = useState<'single' | 'all' | null>(null);

  const cancelReadingRef = useRef<boolean>(false);
  const playNonceRef = useRef<number>(0);
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const activeSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const audioUrlCacheRef = useRef<Map<string, string>>(new Map());
  const audioRawCacheRef = useRef<Map<string, ArrayBuffer>>(new Map());
  const apiTtsUnavailableRef = useRef<boolean>(false);
  const audioUnlockedRef = useRef<boolean>(false);

  const ensureAudioElement = useCallback((): HTMLAudioElement => {
    if (!audioElRef.current) {
      const el = new Audio();
      el.preload = 'auto';
      el.muted = false;
      el.volume = 1;
      el.setAttribute('playsinline', 'true');
      el.setAttribute('webkit-playsinline', 'true');
      audioElRef.current = el;
    }
    return audioElRef.current;
  }, []);

  const unlockAudio = useCallback(
    (skipSilentPrime = false) => {
      if (typeof window === 'undefined') return;
      try {
        const nav = navigator as Navigator & { audioSession?: { type: string } };
        if (nav.audioSession && nav.audioSession.type !== 'playback') {
          nav.audioSession.type = 'playback';
        }
      } catch {
        // ignore unsupported audioSession
      }
      try {
        const el = ensureAudioElement();
        if (!audioUnlockedRef.current && !skipSilentPrime && el.paused) {
          el.onended = null;
          el.onerror = null;
          el.src = SILENT_WAV_DATA_URI;
          const p = el.play();
          if (p && typeof p.then === 'function') {
            p.then(() => {
              audioUnlockedRef.current = true;
            }).catch(() => {});
          } else {
            audioUnlockedRef.current = true;
          }
        }
      } catch {
        // ignore unlock error
      }
      try {
        const Ctx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (Ctx) {
          if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
            audioCtxRef.current = new Ctx();
          }
          const ctx = audioCtxRef.current;
          if (ctx.state === 'suspended' || (ctx.state as string) === 'interrupted') {
            void ctx.resume().catch(() => {});
          }
        }
      } catch {
        // ignore AudioContext error
      }
    },
    [ensureAudioElement]
  );

  const stopAudio = useCallback(() => {
    cancelReadingRef.current = true;
    playNonceRef.current += 1;
    setReadingAll(false);
    setReadingSceneId(null);
    setActiveSentenceId(null);
    setActiveAudioLang(null);
    if (audioElRef.current) {
      try {
        audioElRef.current.onended = null;
        audioElRef.current.onerror = null;
        audioElRef.current.pause();
      } catch {
        // ignore
      }
    }
    if (activeSourceRef.current) {
      try {
        activeSourceRef.current.onended = null;
        activeSourceRef.current.stop();
      } catch {
        // ignore
      }
      activeSourceRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
  }, []);

  // Sync story selection & progress when variant changes
  useEffect(() => {
    stopAudio();
    const list = getStoriesForVariant(variant);
    setSelectedId(list[list.length - 1]?.id || list[0].id);
    setDoneMap(loadDoneStories(variant));
  }, [variant, stopAudio]);

  // Preload static story MP3 pack on mount
  useEffect(() => {
    void loadStoryAudioIndex();
    void loadStoryAudioPack();
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    const urlMap = audioUrlCacheRef.current;
    return () => {
      stopAudio();
      urlMap.forEach((url) => URL.revokeObjectURL(url));
      urlMap.clear();
    };
  }, [stopAudio]);

  const activeStoryIndex = useMemo(() => {
    const idx = stories.findIndex((s) => s.id === selectedId);
    return idx >= 0 ? idx : 0;
  }, [stories, selectedId]);

  const activeStory = stories[activeStoryIndex] || stories[0];

  const fetchClipUrl = useCallback(
    async (
      clipKey: string,
      text: string,
      lang: 'en' | 'ar' | 'tr'
    ): Promise<{ url: string | null; raw: ArrayBuffer | null }> => {
      const cachedUrl = audioUrlCacheRef.current.get(clipKey);
      const cachedRaw = audioRawCacheRef.current.get(clipKey) || null;
      if (cachedUrl) return { url: cachedUrl, raw: cachedRaw };

      // Tier 1: Static pre-packed MP3 bundle
      try {
        const [index, pack] = await Promise.all([loadStoryAudioIndex(), loadStoryAudioPack()]);
        const range = index?.clips?.[clipKey];
        if (range && pack) {
          const [offset, length] = range;
          if (offset >= 0 && length > 128 && offset + length <= pack.byteLength) {
            const slice = pack.slice(offset, offset + length);
            const blob = new Blob([slice], { type: 'audio/mpeg' });
            const url = URL.createObjectURL(blob);
            audioRawCacheRef.current.set(clipKey, slice);
            audioUrlCacheRef.current.set(clipKey, url);
            return { url, raw: slice };
          }
        }
      } catch {
        // fall through
      }

      // Tier 2: Live server TTS API
      if (!apiTtsUnavailableRef.current) {
        try {
          const res = await fetch('/api/drmac/tts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              text: lang === 'tr' ? cleanTurkishForStorySpeech(text) : text,
              speed: 'normal',
              lang,
            }),
          });
          const ct = (res.headers.get('content-type') || '').toLowerCase();
          if (res.status === 404 || res.status === 405 || ct.includes('text/html')) {
            apiTtsUnavailableRef.current = true;
          } else if (res.ok) {
            const buf = await res.arrayBuffer();
            if (buf.byteLength > 256) {
              const mime = ct.includes('mpeg') ? 'audio/mpeg' : 'audio/wav';
              const url = URL.createObjectURL(new Blob([buf], { type: mime }));
              audioRawCacheRef.current.set(clipKey, buf);
              audioUrlCacheRef.current.set(clipKey, url);
              return { url, raw: buf };
            }
          }
        } catch {
          apiTtsUnavailableRef.current = true;
        }
      }

      return { url: null, raw: null };
    },
    []
  );

  const playClip = useCallback(
    async (
      sentenceId: string,
      text: string,
      audioLang: 'target' | 'tr',
      nonce: number
    ): Promise<void> => {
      const apiLang: 'en' | 'ar' | 'tr' =
        audioLang === 'tr' ? 'tr' : isArabic ? 'ar' : 'en';
      const clipKey = `${sentenceId}:${audioLang}`;
      const effectiveRate = audioLang === 'tr' ? 1.0 : speechRate;

      setActiveSentenceId(sentenceId);
      setActiveAudioLang(audioLang);

      const { url, raw } = await fetchClipUrl(clipKey, text, apiLang);
      if (playNonceRef.current !== nonce) return;

      // Primary: HTMLAudioElement (plays even in iOS silent switch)
      if (url) {
        const played = await new Promise<boolean>((resolve) => {
          try {
            const el = ensureAudioElement() as HTMLAudioElement & {
              preservesPitch?: boolean;
              webkitPreservesPitch?: boolean;
            };
            el.preservesPitch = true;
            el.webkitPreservesPitch = true;
            el.playbackRate = effectiveRate;
            el.defaultPlaybackRate = effectiveRate;
            el.onended = () => resolve(true);
            el.onerror = () => resolve(false);
            el.src = url;
            const p = el.play();
            if (p && typeof p.then === 'function') {
              p.then(() => {
                audioUnlockedRef.current = true;
                el.playbackRate = effectiveRate;
              }).catch(() => resolve(false));
            }
          } catch {
            resolve(false);
          }
        });
        if (played || playNonceRef.current !== nonce) return;
      }

      // Secondary: Web Audio API decode
      if (raw && typeof window !== 'undefined') {
        const playedWebAudio = await new Promise<boolean>((resolve) => {
          void (async () => {
            try {
              const Ctx =
                window.AudioContext ||
                (window as unknown as { webkitAudioContext?: typeof AudioContext })
                  .webkitAudioContext;
              if (!Ctx) {
                resolve(false);
                return;
              }
              if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
                audioCtxRef.current = new Ctx();
              }
              const ctx = audioCtxRef.current;
              if (ctx.state === 'suspended' || (ctx.state as string) === 'interrupted') {
                await Promise.race([
                  ctx.resume().catch(() => {}),
                  new Promise<void>((r) => window.setTimeout(r, 250)),
                ]);
              }
              if (playNonceRef.current !== nonce || ctx.state !== 'running') {
                resolve(false);
                return;
              }
              const decoded = await ctx.decodeAudioData(raw.slice(0));
              if (playNonceRef.current !== nonce) {
                resolve(true);
                return;
              }
              const source = ctx.createBufferSource();
              source.buffer = decoded;
              source.playbackRate.value = effectiveRate;
              source.connect(ctx.destination);
              activeSourceRef.current = source;
              source.onended = () => {
                if (activeSourceRef.current === source) activeSourceRef.current = null;
                resolve(true);
              };
              source.start(0);
            } catch {
              resolve(false);
            }
          })();
        });
        if (playedWebAudio || playNonceRef.current !== nonce) return;
      }

      // Tertiary: Browser SpeechSynthesis
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        await new Promise<void>((resolve) => {
          try {
            window.speechSynthesis.cancel();
            const spoken =
              apiLang === 'tr' ? cleanTurkishForStorySpeech(text) : text;
            const utter = new SpeechSynthesisUtterance(spoken);
            utter.lang =
              apiLang === 'tr' ? 'tr-TR' : apiLang === 'ar' ? 'ar-SA' : 'en-US';
            const voice = pickStoryVoice(apiLang);
            if (voice) utter.voice = voice;
            utter.rate = apiLang === 'tr' ? 0.98 : speechRate === 0.75 ? 0.78 : 0.96;
            utter.onend = () => resolve();
            utter.onerror = () => resolve();
            window.speechSynthesis.speak(utter);
          } catch {
            resolve();
          }
        });
      }
    },
    [isArabic, speechRate, fetchClipUrl, ensureAudioElement]
  );

  const handlePlaySingle = async (
    sentenceId: string,
    text: string,
    audioLang: 'target' | 'tr'
  ) => {
    stopAudio();
    unlockAudio(true);
    const nonce = playNonceRef.current;
    await playClip(sentenceId, text, audioLang, nonce);
    if (playNonceRef.current === nonce) {
      setActiveSentenceId(null);
      setActiveAudioLang(null);
    }
  };

  const playSentenceList = async (
    list: DrMacStory['sentences'],
    mode: { kind: 'all' } | { kind: 'scene'; sceneId: string }
  ) => {
    stopAudio();
    unlockAudio(false);
    cancelReadingRef.current = false;
    if (mode.kind === 'all') {
      setReadingAll(true);
      setReadingSceneId(null);
    } else {
      setReadingAll(false);
      setReadingSceneId(mode.sceneId);
    }
    const nonce = playNonceRef.current;

    for (const sentence of list) {
      if (cancelReadingRef.current || playNonceRef.current !== nonce) break;
      await playClip(sentence.id, sentence.target, 'target', nonce);
      if (cancelReadingRef.current || playNonceRef.current !== nonce) break;

      if (bilingualRead) {
        await new Promise((r) => window.setTimeout(r, 240));
        if (cancelReadingRef.current || playNonceRef.current !== nonce) break;
        await playClip(sentence.id, sentence.tr, 'tr', nonce);
        if (cancelReadingRef.current || playNonceRef.current !== nonce) break;
      }

      await new Promise((r) => window.setTimeout(r, 380));
    }

    if (playNonceRef.current === nonce) {
      setReadingAll(false);
      setReadingSceneId(null);
      setActiveSentenceId(null);
      setActiveAudioLang(null);
    }
  };

  const handleToggleReadStory = async () => {
    if (readingAll) {
      stopAudio();
      return;
    }
    await playSentenceList(activeStory.sentences, { kind: 'all' });
  };

  const handleToggleReadScene = async (sceneId: string) => {
    if (readingSceneId === sceneId) {
      stopAudio();
      return;
    }
    const sceneSentences = activeStory.sentences.filter((s) => s.sceneId === sceneId);
    if (!sceneSentences.length) return;
    await playSentenceList(sceneSentences, { kind: 'scene', sceneId });
  };

  const handleJumpToScene = (sceneId: string) => {
    if (typeof document === 'undefined') return;
    const el = document.getElementById(`story-scene-${sceneId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleToggleDone = () => {
    setDoneMap((prev) => {
      const next = { ...prev, [activeStory.id]: !prev[activeStory.id] };
      saveDoneStories(variant, next);
      return next;
    });
  };

  const goChapter = (nextIdx: number) => {
    stopAudio();
    const wrapped = (nextIdx + stories.length) % stories.length;
    setSelectedId(stories[wrapped].id);
  };

  const doneCount = stories.filter((s) => Boolean(doneMap[s.id])).length;
  const isStoryDone = Boolean(doneMap[activeStory.id]);
  const isImageBroken = Boolean(brokenImages[activeStory.id]);
  const activePlayingSceneId = useMemo(() => {
    if (!activeSentenceId || !activeStory.scenes?.length) return null;
    const found = activeStory.sentences.find((s) => s.id === activeSentenceId);
    return found?.sceneId || null;
  }, [activeSentenceId, activeStory]);

  const sentenceNumberMap = useMemo(() => {
    const map = new Map<string, number>();
    activeStory.sentences.forEach((s, idx) => map.set(s.id, idx + 1));
    return map;
  }, [activeStory]);

  const renderSentenceItem = (sentence: DrMacStory['sentences'][number]) => {
    const num = sentenceNumberMap.get(sentence.id) || 1;
    const isCurrent = activeSentenceId === sentence.id;
    return (
      <li
        key={sentence.id}
        className={`py-4 first:pt-1 last:pb-1 transition-colors rounded-xl px-2.5 -mx-2.5 ${
          isCurrent ? 'bg-teal-600/10' : ''
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1 space-y-1.5">
            {/* Sentence Number + Grammar Footnote */}
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] opacity-65">
              <span className="font-mono font-bold tabular-nums">
                {String(num).padStart(2, '0')}
              </span>
              <span aria-hidden="true">·</span>
              <span>{sentence.grammarHint}</span>
            </div>

            {/* Target Sentence */}
            <p
              dir={isArabic ? 'rtl' : 'ltr'}
              lang={isArabic ? 'ar' : 'en'}
              className={`font-serif font-bold leading-relaxed ${
                isArabic ? 'text-xl sm:text-2xl text-right' : 'text-lg sm:text-xl'
              }`}
            >
              {sentence.target}
            </p>

            {/* Phonetic Reading (Okunuş) */}
            {showReading && (
              <p className="text-xs sm:text-sm font-serif italic opacity-75">
                Okunuş: {sentence.reading}
              </p>
            )}

            {/* Natural Turkish Translation */}
            {!hideTurkish && (
              <p className="text-sm sm:text-base font-medium text-teal-800 dark:text-teal-300 leading-relaxed">
                {sentence.tr}
              </p>
            )}
          </div>

          {/* Per-Sentence Audio Controls (Target & TR) */}
          <div className="flex flex-col sm:flex-row items-end sm:items-center gap-1 shrink-0 pt-1">
            <button
              type="button"
              onClick={() => void handlePlaySingle(sentence.id, sentence.target, 'target')}
              aria-label={`${num}. cümleyi ${isArabic ? 'Arapça' : 'İngilizce'} dinle`}
              className={`min-h-[38px] px-2.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 ${
                isCurrent && activeAudioLang === 'target'
                  ? 'kindle-btn-primary'
                  : 'kindle-btn-secondary'
              }`}
            >
              <Volume2 className="w-3.5 h-3.5 shrink-0" />
              <span>{targetCode}</span>
            </button>
            <button
              type="button"
              onClick={() => void handlePlaySingle(sentence.id, sentence.tr, 'tr')}
              aria-label={`${num}. cümleyi Türkçe dinle`}
              className={`min-h-[38px] px-2.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 ${
                isCurrent && activeAudioLang === 'tr'
                  ? 'kindle-btn-primary'
                  : 'kindle-btn-secondary'
              }`}
            >
              <Volume2 className="w-3.5 h-3.5 shrink-0" />
              <span>TR</span>
            </button>
          </div>
        </div>
      </li>
    );
  };

  const handleExportPdf = async (scope: 'single' | 'all') => {
    if (exportingPdfScope) return;
    setExportingPdfScope(scope);
    try {
      const list = scope === 'all' ? stories : [activeStory];
      await exportStoriesToPdf(list, {
        includeReading: showReading,
        includeTurkish: !hideTurkish,
      });
    } finally {
      setExportingPdfScope(null);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-3 sm:px-6 py-3 sm:py-5 space-y-4 pb-safe">
      {/* Chapter Selector Strip */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {stories.map((story) => {
            const active = story.id === activeStory.id;
            const done = Boolean(doneMap[story.id]);
            return (
              <button
                key={story.id}
                type="button"
                onClick={() => {
                  stopAudio();
                  setSelectedId(story.id);
                }}
                className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 ${
                  active ? 'kindle-btn-active' : 'kindle-btn-secondary'
                }`}
              >
                {done && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
                <span>{story.weekScopeLabel}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-2">
          <p className="text-xs font-serif opacity-75 tabular-nums whitespace-nowrap">
            Hikayeler · {doneCount}/{stories.length} okundu
          </p>
          <button
            type="button"
            disabled={exportingPdfScope !== null}
            onClick={() => void handleExportPdf('all')}
            title="Bu kurdaki tüm resimli hikayeleri tek PDF dosyası olarak dışarı aktar"
            className="kindle-btn-secondary min-h-[36px] px-2.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 disabled:opacity-55 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
          >
            <FileText className="w-3.5 h-3.5 shrink-0" />
            <span>{exportingPdfScope === 'all' ? 'PDF Hazırlanıyor…' : 'Tümünü PDF'}</span>
          </button>
        </div>
      </div>

      {/* Main Illustrated Storybook Card */}
      <article className="kindle-page rounded-2xl border overflow-hidden">
        {/* Full-Bleed 16:9 Storybook Cover Illustration Header */}
        <div className="relative w-full aspect-[16/9] bg-slate-900 overflow-hidden">
          {!isImageBroken ? (
            <img
              src={activeStory.imageSrc}
              alt={activeStory.imageAlt}
              referrerPolicy="no-referrer"
              onError={() =>
                setBrokenImages((prev) => ({ ...prev, [activeStory.id]: true }))
              }
              style={
                activeStory.imageObjectPosition
                  ? { objectPosition: activeStory.imageObjectPosition }
                  : undefined
              }
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-slate-800 to-teal-950 text-white/80 p-6 text-center">
              <BookOpen className="w-10 h-10 opacity-70" />
              <p className="font-serif text-base font-semibold">{activeStory.titleTr}</p>
            </div>
          )}

          {/* Measured Bottom Readability Scrim */}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/55 to-transparent px-4 sm:px-6 pt-12 pb-4 sm:pb-5 text-white">
            <p className="text-[11px] sm:text-xs font-medium tracking-wide text-amber-200/95">
              Bölüm {activeStory.chapterNo} · {activeStory.subtitle}
              {activeStory.scenes?.length
                ? ` · ${activeStory.sentences.length} Cümle`
                : ''}
              {activeStory.readMinutes ? ` · ${activeStory.readMinutes} dk` : ''}
            </p>
            <h2
              dir={isArabic ? 'rtl' : 'ltr'}
              lang={isArabic ? 'ar' : 'en'}
              className={`font-serif font-bold tracking-tight leading-snug mt-0.5 text-balance ${
                isArabic ? 'text-2xl sm:text-3xl text-right' : 'text-xl sm:text-3xl'
              }`}
            >
              {activeStory.titleTarget}
            </h2>
            <p className="font-serif text-sm sm:text-base text-white/90 mt-0.5">
              {activeStory.titleTr}
            </p>
          </div>
        </div>

        {/* Storybook Body */}
        <div className="p-4 sm:p-6 space-y-5">
          {/* Scene Caption & Grammar Focus (Unboxed Editorial Metadata) */}
          <div className="space-y-1.5 pb-4 border-b border-black/10">
            <p className="font-serif italic text-sm opacity-80">{activeStory.sceneCaption}</p>
            <p className="text-xs opacity-75 leading-relaxed">
              <span className="font-semibold opacity-95">Dilbilgisi Odağı:</span>{' '}
              {activeStory.grammarSummary}
            </p>
          </div>

          {/* Reading & Audio Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => void handleToggleReadStory()}
                className={`min-h-[42px] px-4 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 ${
                  readingAll ? 'kindle-btn-active' : 'kindle-btn-primary'
                }`}
              >
                {readingAll ? (
                  <>
                    <Pause className="w-4 h-4 shrink-0" />
                    <span>Durdur</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 shrink-0" />
                    <span>{activeStory.isLongStory ? 'Tüm Hikayeyi Dinle' : 'Hikayeyi Dinle'}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setBilingualRead((v) => !v)}
                aria-pressed={bilingualRead}
                className={`min-h-[42px] px-3 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 ${
                  bilingualRead ? 'kindle-btn-active' : 'kindle-btn-secondary'
                }`}
              >
                {bilingualRead ? `${targetCode} + TR` : `Sadece ${targetCode}`}
              </button>

              <button
                type="button"
                onClick={() => setSpeechRate((r) => (r === 1 ? 0.75 : 1))}
                title="Hedef dil okuma hızını değiştir"
                className="kindle-btn-secondary min-h-[42px] px-3 rounded-xl text-xs font-semibold tabular-nums whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
              >
                {speechRate === 0.75 ? '0.75x Yavaş' : '1x Normal'}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setShowReading((v) => !v)}
                className={`min-h-[42px] px-3 rounded-xl text-xs font-semibold whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 ${
                  showReading ? 'kindle-btn-active' : 'kindle-btn-secondary'
                }`}
              >
                {showReading ? 'Okunuş Açık' : 'Okunuş Kapalı'}
              </button>
              <button
                type="button"
                onClick={() => setHideTurkish((v) => !v)}
                className="kindle-btn-secondary min-h-[42px] px-3 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
              >
                {hideTurkish ? (
                  <>
                    <Eye className="w-3.5 h-3.5 shrink-0" />
                    <span>TR Göster</span>
                  </>
                ) : (
                  <>
                    <EyeOff className="w-3.5 h-3.5 shrink-0" />
                    <span>TR Gizle</span>
                  </>
                )}
              </button>
              <button
                type="button"
                disabled={exportingPdfScope !== null}
                onClick={() => void handleExportPdf('single')}
                title="Bu hikayeyi resimleri ve kelime listesiyle PDF olarak dışarı aktar"
                className="kindle-btn-secondary min-h-[42px] px-3 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap disabled:opacity-55 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
              >
                <Download className="w-3.5 h-3.5 shrink-0" />
                <span>{exportingPdfScope === 'single' ? 'Hazırlanıyor…' : 'PDF İndir'}</span>
              </button>
            </div>
          </div>

          {/* Multi-Scene Jump Navigation (Only for Long Illustrated Stories) */}
          {activeStory.scenes && activeStory.scenes.length > 0 && (
            <nav
              aria-label="Hikaye sahneleri"
              className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-2 border-y border-black/10"
            >
              {activeStory.scenes.map((scene) => {
                const isScenePlaying =
                  readingSceneId === scene.id || activePlayingSceneId === scene.id;
                return (
                  <button
                    key={scene.id}
                    type="button"
                    onClick={() => handleJumpToScene(scene.id)}
                    className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 ${
                      isScenePlaying ? 'kindle-btn-active' : 'kindle-btn-secondary'
                    }`}
                  >
                    {scene.shortLabel}
                  </button>
                );
              })}
            </nav>
          )}

          {/* Story Content: Multi-Scene Illustrated Spreads OR Single-Scene Sentence List */}
          {activeStory.scenes && activeStory.scenes.length > 0 ? (
            <div className="space-y-10 pt-1">
              {activeStory.scenes.map((scene) => {
                const sceneSentences = activeStory.sentences.filter(
                  (s) => s.sceneId === scene.id
                );
                const sceneBroken = Boolean(brokenImages[scene.id]);
                const isThisSceneReading = readingSceneId === scene.id;
                return (
                  <section
                    key={scene.id}
                    id={`story-scene-${scene.id}`}
                    className="space-y-4 pt-6 first:pt-0 border-t first:border-t-0 border-black/10 scroll-mt-4"
                  >
                    {/* Editorial Scene Heading + Per-Scene Audio Button */}
                    <div className="flex flex-wrap items-end justify-between gap-3">
                      <div className="space-y-0.5 min-w-0">
                        <p className="text-xs font-mono font-semibold opacity-65 tabular-nums">
                          Sahne {String(scene.sceneNo).padStart(2, '0')} /{' '}
                          {String(activeStory.scenes?.length || 1).padStart(2, '0')} ·{' '}
                          {sceneSentences.length} Cümle
                        </p>
                        <h3
                          lang="en"
                          className="font-serif text-lg sm:text-2xl font-bold tracking-tight leading-snug text-balance"
                        >
                          {scene.titleTarget}
                        </h3>
                        <p className="font-serif text-sm opacity-80">{scene.titleTr}</p>
                      </div>

                      <button
                        type="button"
                        onClick={() => void handleToggleReadScene(scene.id)}
                        className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 ${
                          isThisSceneReading ? 'kindle-btn-active' : 'kindle-btn-secondary'
                        }`}
                      >
                        {isThisSceneReading ? (
                          <>
                            <Pause className="w-3.5 h-3.5 shrink-0" />
                            <span>Sahneyi Durdur</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-3.5 h-3.5 shrink-0" />
                            <span>Bu Sahneyi Dinle</span>
                          </>
                        )}
                      </button>
                    </div>

                    {/* Scene 16:9 Storybook Illustration */}
                    <figure className="space-y-2">
                      <div className="relative w-full aspect-[16/9] rounded-xl overflow-hidden bg-slate-900 border border-black/10">
                        {!sceneBroken ? (
                          <img
                            src={scene.imageSrc}
                            alt={scene.imageAlt}
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setBrokenImages((prev) => ({ ...prev, [scene.id]: true }))
                            }
                            style={
                              scene.imageObjectPosition
                                ? { objectPosition: scene.imageObjectPosition }
                                : undefined
                            }
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-slate-800 to-teal-950 text-white/80 p-6 text-center">
                            <BookOpen className="w-9 h-9 opacity-70" />
                            <p className="font-serif text-sm font-semibold">{scene.titleTr}</p>
                          </div>
                        )}
                      </div>
                      <figcaption className="font-serif italic text-xs sm:text-sm opacity-75">
                        {scene.caption}
                      </figcaption>
                    </figure>

                    {/* Scene Sentences */}
                    <ol className="divide-y divide-black/10">
                      {sceneSentences.map((sentence) => renderSentenceItem(sentence))}
                    </ol>
                  </section>
                );
              })}
            </div>
          ) : (
            <ol className="divide-y divide-black/10">
              {activeStory.sentences.map((sentence) => renderSentenceItem(sentence))}
            </ol>
          )}

          {/* Weekly Vocabulary Ledger */}
          <section className="pt-4 border-t border-black/10 space-y-2.5">
            <h3 className="font-serif text-sm font-bold tracking-tight opacity-80">
              Bu Hikayedeki Kelimeler ({activeStory.vocab.length})
            </h3>
            <dl className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-2 text-xs sm:text-sm">
              {activeStory.vocab.map((item) => (
                <div
                  key={item.word}
                  className="flex items-baseline justify-between gap-2 py-1 border-b border-black/5"
                >
                  <dt
                    dir={isArabic ? 'rtl' : 'ltr'}
                    lang={isArabic ? 'ar' : 'en'}
                    className="font-serif font-bold"
                  >
                    {item.word}
                  </dt>
                  <dd className="opacity-75 text-right truncate">{item.tr}</dd>
                </div>
              ))}
            </dl>
          </section>

          {/* Footer Chapter Navigation & Completion */}
          <div className="pt-4 border-t border-black/10 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => goChapter(activeStoryIndex - 1)}
                disabled={stories.length <= 1}
                className="kindle-btn-secondary min-h-[44px] px-3 rounded-xl text-xs font-semibold inline-flex items-center gap-1 disabled:opacity-45 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4 shrink-0" />
                <span>Önceki</span>
              </button>
              <button
                type="button"
                onClick={() => goChapter(activeStoryIndex + 1)}
                disabled={stories.length <= 1}
                className="kindle-btn-secondary min-h-[44px] px-3 rounded-xl text-xs font-semibold inline-flex items-center gap-1 disabled:opacity-45 cursor-pointer"
              >
                <span>Sonraki</span>
                <ChevronRight className="w-4 h-4 shrink-0" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleToggleDone}
              aria-pressed={isStoryDone}
              className={`min-h-[44px] px-4 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                isStoryDone ? 'kindle-btn-active' : 'kindle-btn-primary'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{isStoryDone ? 'Okundu Olarak İşaretli' : 'Hikayeyi Okudum'}</span>
            </button>
          </div>
        </div>
      </article>
    </div>
  );
}
