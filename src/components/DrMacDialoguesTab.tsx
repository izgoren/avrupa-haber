import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  MessageCircle,
  Pause,
  Play,
  Trash2,
  Volume2,
  X,
} from './Icons';
import {
  DR_MAC_BUILTIN_DIALOGUES,
  formatDialogueText,
  loadCustomDialogues,
  loadDialogueNames,
  loadDoneDialogues,
  saveCustomDialogues,
  saveDialogueNames,
  saveDoneDialogues,
  type DrMacDialogue,
  type DrMacDialogueLine,
} from '../data/drMacDialogues';
import {
  DR_MAC_ARABIC_BUILTIN_DIALOGUES,
  formatArabicDialogueText,
  loadArabicDialogueNames,
  loadCustomArabicDialogues,
  loadDoneArabicDialogues,
  saveArabicDialogueNames,
  saveCustomArabicDialogues,
  saveDoneArabicDialogues,
  type DrMacArabicDialogue,
} from '../data/drMacArabicDialogues';
import type { DrMacDeckVariant } from '../utils/drMacVectorStore';

type PracticeRole = 'all' | 'A' | 'B';

interface DrMacDialoguesTabProps {
  variant?: DrMacDeckVariant;
}

type UnifiedDialogue = DrMacDialogue | DrMacArabicDialogue;

interface DialogueAudioIndex {
  version: number;
  count: number;
  clips: Record<string, [number, number]>;
}

const SILENT_WAV_DATA_URI =
  'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

let arDialogueIndexCache: DialogueAudioIndex | null = null;
let arDialogueIndexPromise: Promise<DialogueAudioIndex | null> | null = null;
let arDialoguePackCache: ArrayBuffer | null = null;
let arDialoguePackPromise: Promise<ArrayBuffer | null> | null = null;

function withBaseUrl(relativePath: string): string {
  const base =
    typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL
      ? import.meta.env.BASE_URL
      : '/';
  const cleanBase = base.endsWith('/') ? base : `${base}/`;
  const cleanPath = relativePath.replace(/^\/+/, '');
  return `${cleanBase}${cleanPath}`;
}

async function fetchStaticAudioAsset(relativePath: string): Promise<Response | null> {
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

async function loadArabicDialogueAudioIndex(): Promise<DialogueAudioIndex | null> {
  if (arDialogueIndexCache) return arDialogueIndexCache;
  if (arDialogueIndexPromise) return arDialogueIndexPromise;
  arDialogueIndexPromise = fetchStaticAudioAsset('audio/drmac2-dialogues-index.json')
    .then(async (res) => {
      if (!res) return null;
      const data = (await res.json()) as DialogueAudioIndex;
      if (!data || typeof data !== 'object' || !data.clips) return null;
      arDialogueIndexCache = data;
      return data;
    })
    .catch(() => null)
    .finally(() => {
      arDialogueIndexPromise = null;
    });
  return arDialogueIndexPromise;
}

async function loadArabicDialogueAudioPack(): Promise<ArrayBuffer | null> {
  if (arDialoguePackCache) return arDialoguePackCache;
  if (arDialoguePackPromise) return arDialoguePackPromise;
  arDialoguePackPromise = fetchStaticAudioAsset('audio/drmac2-dialogues.pack.mp3')
    .then(async (res) => {
      if (!res) return null;
      const buf = await res.arrayBuffer();
      if (buf.byteLength < 1024) return null;
      arDialoguePackCache = buf;
      return buf;
    })
    .catch(() => null)
    .finally(() => {
      arDialoguePackPromise = null;
    });
  return arDialoguePackPromise;
}

function pickDialogueSpeechVoice(isArabic: boolean): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  if (isArabic) {
    const arVoices = voices.filter((v) => /^ar([-_]|$)/i.test(v.lang));
    if (!arVoices.length) return null;
    const preferred = [
      /maged|majed|tariq|layla|laila|salma|hoda|naayf/i,
      /google.*arab/i,
      /natural|neural|enhanced|premium/i,
    ];
    for (const rx of preferred) {
      const hit = arVoices.find((v) => rx.test(v.name));
      if (hit) return hit;
    }
    return arVoices.find((v) => /^ar[-_](SA|EG|AE)/i.test(v.lang)) || arVoices[0];
  }
  const enVoices = voices.filter((v) => /^en([-_]|$)/i.test(v.lang));
  if (!enVoices.length) return null;
  return (
    enVoices.find((v) => /google us english|samantha|ava|aria|jenny/i.test(v.name)) ||
    enVoices.find((v) => /^en[-_]US/i.test(v.lang)) ||
    enVoices[0]
  );
}

function normalizeArabicSpeechNames(text: string): string {
  return text
    .replace(/\bAhmed\b/gi, 'أَحْمَد')
    .replace(/\bHüseyin\b/gi, 'حُسَيْن')
    .replace(/\bHuseyin\b/gi, 'حُسَيْن');
}

export function DrMacDialoguesTab({ variant = 'dr-mac' }: DrMacDialoguesTabProps) {
  const isArabic = variant === 'dr-mac-2';
  const builtinDialogues: UnifiedDialogue[] = isArabic
    ? DR_MAC_ARABIC_BUILTIN_DIALOGUES
    : DR_MAC_BUILTIN_DIALOGUES;

  const initialNames = useMemo(
    () => (isArabic ? loadArabicDialogueNames() : loadDialogueNames()),
    [isArabic]
  );
  const [customDialogues, setCustomDialogues] = useState<UnifiedDialogue[]>(() =>
    isArabic ? loadCustomArabicDialogues() : loadCustomDialogues()
  );
  const [doneMap, setDoneMap] = useState<Record<string, boolean>>(() =>
    isArabic ? loadDoneArabicDialogues() : loadDoneDialogues()
  );
  const [selectedId, setSelectedId] = useState<string>(builtinDialogues[0].id);
  const [nameA, setNameA] = useState<string>(initialNames.nameA);
  const [nameB, setNameB] = useState<string>(initialNames.nameB);
  const [hideTurkish, setHideTurkish] = useState<boolean>(false);
  const [practiceRole, setPracticeRole] = useState<PracticeRole>('all');
  const [revealedRoleLines, setRevealedRoleLines] = useState<Record<number, boolean>>({});
  const [speechRate, setSpeechRate] = useState<0.65 | 1>(1);
  const [activeLineIdx, setActiveLineIdx] = useState<number | null>(null);
  const [readingAll, setReadingAll] = useState<boolean>(false);
  const [addFormOpen, setAddFormOpen] = useState<boolean>(false);

  // Add-dialogue form state
  const [formWeek, setFormWeek] = useState<string>('4');
  const [formTitle, setFormTitle] = useState<string>('');
  const [formLines, setFormLines] = useState<string>('');

  const cancelReadingRef = useRef<boolean>(false);
  const playNonceRef = useRef<number>(0);
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const activeSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const audioUrlCacheRef = useRef<Map<string, string>>(new Map());
  const audioRawCacheRef = useRef<Map<string, ArrayBuffer>>(new Map());
  const apiTtsUnavailableRef = useRef<boolean>(false);
  const audioUnlockedRef = useRef<boolean>(false);

  const ensureAudioElement = (): HTMLAudioElement => {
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
  };

  const unlockAudio = (skipSilentPrime = false) => {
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
      // ignore AudioContext unlock error
    }
  };

  // Warm up static Arabic dialogue MP3 bundle & browser voices when viewing Arabic dialogues
  useEffect(() => {
    if (!isArabic) return;
    void loadArabicDialogueAudioIndex();
    void loadArabicDialogueAudioPack();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.getVoices();
      } catch {
        // ignore
      }
    }
  }, [isArabic]);

  useEffect(() => {
    const names = isArabic ? loadArabicDialogueNames() : loadDialogueNames();
    setNameA(names.nameA);
    setNameB(names.nameB);
    setCustomDialogues(isArabic ? loadCustomArabicDialogues() : loadCustomDialogues());
    setDoneMap(isArabic ? loadDoneArabicDialogues() : loadDoneDialogues());
    setSelectedId(
      (isArabic ? DR_MAC_ARABIC_BUILTIN_DIALOGUES : DR_MAC_BUILTIN_DIALOGUES)[0].id
    );
    setRevealedRoleLines({});
  }, [isArabic]);

  const allDialogues = useMemo<UnifiedDialogue[]>(
    () => [...builtinDialogues, ...customDialogues],
    [builtinDialogues, customDialogues]
  );

  const weeklyDialogues = useMemo(
    () =>
      builtinDialogues
        .filter((d) => d.group === 'haftalik')
        .sort((a, b) => a.week - b.week),
    [builtinDialogues]
  );

  const cumulativeDialogues = useMemo(
    () => builtinDialogues.filter((d) => d.group === 'kumulatif'),
    [builtinDialogues]
  );

  const activeDialogue = useMemo<UnifiedDialogue>(
    () => allDialogues.find((d) => d.id === selectedId) || allDialogues[0],
    [allDialogues, selectedId]
  );

  const resolvedLines = useMemo(
    () =>
      activeDialogue.lines.map((line) => {
        const fmt = isArabic ? formatArabicDialogueText : formatDialogueText;
        const translitRaw = 'translit' in line ? line.translit : undefined;
        return {
          speaker: line.speaker,
          rawEn: line.en,
          en: fmt(line.en, nameA, nameB),
          translit: translitRaw ? fmt(translitRaw, nameA, nameB) : undefined,
          tr: fmt(line.tr, nameA, nameB),
        };
      }),
    [activeDialogue, nameA, nameB, isArabic]
  );

  useEffect(() => {
    if (isArabic) saveArabicDialogueNames(nameA, nameB);
    else saveDialogueNames(nameA, nameB);
  }, [nameA, nameB, isArabic]);

  const stopSpeech = () => {
    cancelReadingRef.current = true;
    playNonceRef.current += 1;
    setReadingAll(false);
    setActiveLineIdx(null);
    if (activeSourceRef.current) {
      try {
        activeSourceRef.current.onended = null;
        activeSourceRef.current.stop();
        activeSourceRef.current.disconnect();
      } catch {
        // ignore
      }
      activeSourceRef.current = null;
    }
    if (audioElRef.current) {
      try {
        audioElRef.current.onended = null;
        audioElRef.current.onerror = null;
        audioElRef.current.pause();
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
  };

  useEffect(() => {
    const urlMap = audioUrlCacheRef.current;
    return () => {
      cancelReadingRef.current = true;
      playNonceRef.current += 1;
      if (activeSourceRef.current) {
        try {
          activeSourceRef.current.stop();
        } catch {
          // ignore
        }
      }
      if (audioElRef.current) {
        try {
          audioElRef.current.pause();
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
      for (const u of urlMap.values()) {
        URL.revokeObjectURL(u);
      }
      urlMap.clear();
    };
  }, []);

  const canUseStaticArabicClip = (rawTemplate: string): boolean => {
    if (!isArabic || activeDialogue.isCustom) return false;
    const usesA = rawTemplate.includes('{A}');
    const usesB = rawTemplate.includes('{B}');
    const aNorm = (nameA.trim() || 'Ahmed').toLocaleLowerCase('tr-TR');
    const bNorm = (nameB.trim() || 'Hüseyin').toLocaleLowerCase('tr-TR');
    if (usesA && aNorm !== 'ahmed' && aNorm !== 'ahmet' && aNorm !== 'أحمد') return false;
    if (usesB && bNorm !== 'hüseyin' && bNorm !== 'huseyin' && bNorm !== 'حسين') return false;
    return true;
  };

  const resolveDialogueAudioUrl = async (
    text: string,
    clipKey: string | null,
    rate: 0.65 | 1
  ): Promise<{ url: string; cacheKey: string } | null> => {
    const speechText = isArabic ? normalizeArabicSpeechNames(text) : text;
    const speedKey = rate < 1 ? 'slow' : 'normal';
    const cacheKey = clipKey
      ? `ar-dlg:${clipKey}`
      : `${isArabic ? 'ar' : 'en'}:${speedKey}:${speechText.trim().toLowerCase()}`;

    const cached = audioUrlCacheRef.current.get(cacheKey);
    if (cached) return { url: cached, cacheKey };

    // Tier 1: Zero-latency static pre-packed Arabic dialogue MP3 bundle
    if (clipKey) {
      try {
        const [idx, pack] = await Promise.all([
          loadArabicDialogueAudioIndex(),
          loadArabicDialogueAudioPack(),
        ]);
        const range = idx?.clips?.[clipKey];
        if (range && pack) {
          const [offset, length] = range;
          if (offset >= 0 && length > 128 && offset + length <= pack.byteLength) {
            const slice = pack.slice(offset, offset + length);
            audioRawCacheRef.current.set(cacheKey, slice);
            const blob = new Blob([slice], { type: 'audio/mpeg' });
            const objUrl = URL.createObjectURL(blob);
            audioUrlCacheRef.current.set(cacheKey, objUrl);
            return { url: objUrl, cacheKey };
          }
        }
      } catch {
        // fall through to Tier 2
      }
    }

    // Tier 2: Live server TTS (/api/drmac/tts)
    if (!apiTtsUnavailableRef.current) {
      try {
        const res = await fetch('/api/drmac/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: speechText.trim().slice(0, 280),
            speed: speedKey,
            lang: isArabic ? 'ar' : 'en',
          }),
        });
        const ct = (res.headers.get('content-type') || '').toLowerCase();
        if (res.status === 404 || res.status === 405 || ct.includes('text/html')) {
          apiTtsUnavailableRef.current = true;
        } else if (res.ok) {
          const buf = await res.arrayBuffer();
          if (buf.byteLength > 256) {
            audioRawCacheRef.current.set(cacheKey, buf);
            const mime = ct.includes('mpeg') ? 'audio/mpeg' : 'audio/wav';
            const blob = new Blob([buf], { type: mime });
            const objUrl = URL.createObjectURL(blob);
            audioUrlCacheRef.current.set(cacheKey, objUrl);
            return { url: objUrl, cacheKey };
          }
        }
      } catch {
        apiTtsUnavailableRef.current = true;
      }
    }

    return null;
  };

  const playHtmlAudioAndWait = (
    url: string,
    rate: 0.65 | 1,
    nonce: number
  ): Promise<'ended' | 'stopped' | 'error'> =>
    new Promise((resolve) => {
      if (playNonceRef.current !== nonce) {
        resolve('stopped');
        return;
      }
      const audio = ensureAudioElement() as HTMLAudioElement & {
        preservesPitch?: boolean;
        webkitPreservesPitch?: boolean;
        mozPreservesPitch?: boolean;
      };
      const targetRate = rate === 0.65 ? 0.78 : 1.0;
      audio.preload = 'auto';
      audio.muted = false;
      audio.volume = 1;
      audio.preservesPitch = true;
      audio.webkitPreservesPitch = true;
      audio.mozPreservesPitch = true;
      audio.defaultPlaybackRate = targetRate;
      audio.playbackRate = targetRate;

      let settled = false;
      const done = (status: 'ended' | 'stopped' | 'error') => {
        if (settled) return;
        settled = true;
        audio.onloadedmetadata = null;
        audio.onended = null;
        audio.onerror = null;
        resolve(status);
      };

      audio.onloadedmetadata = () => {
        if (playNonceRef.current !== nonce) return;
        audio.playbackRate = targetRate;
      };
      audio.onended = () => {
        done(playNonceRef.current === nonce ? 'ended' : 'stopped');
      };
      audio.onerror = () => {
        done(playNonceRef.current === nonce ? 'error' : 'stopped');
      };

      if (audio.src !== url) {
        audio.src = url;
      } else {
        try {
          audio.currentTime = 0;
        } catch {
          audio.src = url;
        }
      }

      const p = audio.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          audioUnlockedRef.current = true;
          audio.playbackRate = targetRate;
        }).catch(() => {
          done(playNonceRef.current === nonce ? 'error' : 'stopped');
        });
      }
    });

  const playWebAudioAndWait = async (
    rawBytes: ArrayBuffer,
    rate: 0.65 | 1,
    nonce: number
  ): Promise<'ended' | 'stopped' | 'error'> => {
    try {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return 'error';
      if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
        audioCtxRef.current = new Ctx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended' || (ctx.state as string) === 'interrupted') {
        await Promise.race([
          ctx.resume().catch(() => {}),
          new Promise<void>((r) => window.setTimeout(r, 240)),
        ]);
      }
      if (playNonceRef.current !== nonce) return 'stopped';
      if (ctx.state !== 'running') return 'error';
      const decoded = await ctx.decodeAudioData(rawBytes.slice(0));
      if (playNonceRef.current !== nonce) return 'stopped';

      return await new Promise<'ended' | 'stopped' | 'error'>((resolve) => {
        const src = ctx.createBufferSource();
        src.buffer = decoded;
        src.playbackRate.value = rate === 0.65 ? 0.84 : 1.0;
        src.connect(ctx.destination);
        activeSourceRef.current = src;
        src.onended = () => {
          if (activeSourceRef.current === src) activeSourceRef.current = null;
          resolve(playNonceRef.current === nonce ? 'ended' : 'stopped');
        };
        src.start(0);
      });
    } catch {
      return 'error';
    }
  };

  const playSpeechSynthAndWait = (
    text: string,
    rate: 0.65 | 1,
    nonce: number
  ): Promise<'ended' | 'stopped' | 'error'> =>
    new Promise((resolve) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        resolve('error');
        return;
      }
      if (playNonceRef.current !== nonce) {
        resolve('stopped');
        return;
      }
      try {
        window.speechSynthesis.cancel();
        if (window.speechSynthesis.paused) window.speechSynthesis.resume();
        const spoken = isArabic ? normalizeArabicSpeechNames(text) : text;
        const u = new SpeechSynthesisUtterance(spoken);
        u.lang = isArabic ? 'ar-SA' : 'en-US';
        const voice = pickDialogueSpeechVoice(isArabic);
        if (voice) u.voice = voice;
        u.rate = rate === 0.65 ? 0.72 : 0.96;
        u.onend = () => resolve(playNonceRef.current === nonce ? 'ended' : 'stopped');
        u.onerror = () => resolve(playNonceRef.current === nonce ? 'error' : 'stopped');
        window.speechSynthesis.speak(u);
      } catch {
        resolve('error');
      }
    });

  const playDialogueLineAndWait = async (
    text: string,
    rawTemplate: string,
    lineIndex: number,
    nonce: number
  ): Promise<'ended' | 'stopped' | 'error'> => {
    const clipKey = canUseStaticArabicClip(rawTemplate)
      ? `${activeDialogue.id}:${lineIndex}`
      : null;

    const resolved = await resolveDialogueAudioUrl(text, clipKey, speechRate);
    if (playNonceRef.current !== nonce) return 'stopped';

    if (resolved) {
      const htmlRes = await playHtmlAudioAndWait(resolved.url, speechRate, nonce);
      if (htmlRes === 'ended' || htmlRes === 'stopped' || playNonceRef.current !== nonce) {
        return htmlRes;
      }
      const rawBytes = audioRawCacheRef.current.get(resolved.cacheKey);
      if (rawBytes) {
        const webRes = await playWebAudioAndWait(rawBytes, speechRate, nonce);
        if (webRes === 'ended' || webRes === 'stopped' || playNonceRef.current !== nonce) {
          return webRes;
        }
      }
    }

    return playSpeechSynthAndWait(text, speechRate, nonce);
  };

  const speakSingleLine = (text: string, rawTemplate: string, lineIndex: number) => {
    stopSpeech();
    unlockAudio();
    cancelReadingRef.current = false;
    const nonce = playNonceRef.current;
    setActiveLineIdx(lineIndex);

    void playDialogueLineAndWait(text, rawTemplate, lineIndex, nonce).then(() => {
      if (playNonceRef.current === nonce) {
        setActiveLineIdx(null);
      }
    });
  };

  const speakAllLines = () => {
    if (readingAll) {
      stopSpeech();
      return;
    }
    stopSpeech();
    unlockAudio();
    cancelReadingRef.current = false;
    const nonce = playNonceRef.current;
    setReadingAll(true);

    const lines = resolvedLines;
    void (async () => {
      for (let idx = 0; idx < lines.length; idx++) {
        if (cancelReadingRef.current || playNonceRef.current !== nonce) break;
        setActiveLineIdx(idx);
        const status = await playDialogueLineAndWait(
          lines[idx].en,
          lines[idx].rawEn,
          idx,
          nonce
        );
        if (status === 'stopped' || cancelReadingRef.current || playNonceRef.current !== nonce) {
          break;
        }
        if (idx < lines.length - 1) {
          await new Promise<void>((r) => window.setTimeout(r, 420));
        }
      }
      if (playNonceRef.current === nonce) {
        setReadingAll(false);
        setActiveLineIdx(null);
      }
    })();
  };

  const toggleDone = (id: string) => {
    setDoneMap((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      if (isArabic) saveDoneArabicDialogues(next);
      else saveDoneDialogues(next);
      return next;
    });
  };

  const handleSelectDialogue = (id: string) => {
    stopSpeech();
    setSelectedId(id);
    setRevealedRoleLines({});
  };

  const handleAddDialogue = () => {
    const title = formTitle.trim();
    if (!title) return;

    const parsedLines: DrMacDialogueLine[] = formLines
      .split('\n')
      .map((row) => row.trim())
      .filter(Boolean)
      .map((row, idx) => {
        let speaker: 'A' | 'B' = idx % 2 === 0 ? 'A' : 'B';
        let clean = row;
        if (/^[Aa]\s*:/.test(clean)) {
          speaker = 'A';
          clean = clean.replace(/^[Aa]\s*:\s*/, '');
        } else if (/^[Bb]\s*:/.test(clean)) {
          speaker = 'B';
          clean = clean.replace(/^[Bb]\s*:\s*/, '');
        }
        const [enPart, ...trParts] = clean.split('|');
        return {
          speaker,
          en: (enPart || '').trim(),
          tr: trParts.join('|').trim(),
        };
      })
      .filter((l) => l.en.length > 0);

    if (parsedLines.length === 0) return;

    const weekNum = Math.max(1, Math.min(50, Number(formWeek) || 4));
    const newDialogue: DrMacDialogue = {
      id: `dialogue-custom-${Date.now()}`,
      week: weekNum,
      group: 'ozel',
      badge: `${weekNum}. Hafta · Eklenen`,
      title,
      subtitle: `${weekNum}. Hafta özel telefon diyalogu`,
      lines: parsedLines,
      isCustom: true,
    };

    const next = [...customDialogues, newDialogue];
    setCustomDialogues(next);
    if (isArabic) saveCustomArabicDialogues(next as DrMacArabicDialogue[]);
    else saveCustomDialogues(next as DrMacDialogue[]);
    handleSelectDialogue(newDialogue.id);
    setAddFormOpen(false);
    setFormTitle('');
    setFormLines('');
    setFormWeek(String(Math.min(50, weekNum + 1)));
  };

  const handleDeleteCustomDialogue = (id: string) => {
    stopSpeech();
    const next = customDialogues.filter((d) => d.id !== id);
    setCustomDialogues(next);
    if (isArabic) saveCustomArabicDialogues(next as DrMacArabicDialogue[]);
    else saveCustomDialogues(next as DrMacDialogue[]);
    if (selectedId === id) {
      setSelectedId(builtinDialogues[0].id);
    }
  };

  const doneCount = allDialogues.filter((d) => doneMap[d.id]).length;
  const isDone = Boolean(doneMap[activeDialogue.id]);
  const displayNameA = nameA.trim() || (isArabic ? 'Ahmed' : 'Fatma');
  const displayNameB = nameB.trim() || (isArabic ? 'Hüseyin' : 'Seher');

  return (
    <div className="w-full max-w-4xl mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-4 pb-safe">
      {/* Top Bar: Grouped Dialogue Selector + Add Button */}
      <section className="kindle-page rounded-2xl border p-3.5 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <MessageCircle className="w-5 h-5 text-teal-700 shrink-0" />
            <div className="min-w-0">
              <h2 className="font-serif text-base sm:text-lg font-bold leading-tight truncate">
                Haftalık Telefon Diyalogları
              </h2>
              <p className="text-[11px] sm:text-xs opacity-65 tabular-nums">
                {allDialogues.length} diyalog · {doneCount} ezberlendi
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <select
              aria-label="Diyalog seç"
              value={activeDialogue.id}
              onChange={(e) => handleSelectDialogue(e.target.value)}
              className="kindle-btn-secondary h-9 px-2.5 rounded-xl border text-xs sm:text-sm font-semibold cursor-pointer focus:outline-none focus:ring-2 focus:ring-teal-700 max-w-[240px] sm:max-w-[300px]"
            >
              <optgroup label="Kümülatif Diyalog">
                {cumulativeDialogues.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.badge} — {d.title}
                    {doneMap[d.id] ? ' ✓' : ''}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Haftalık Diyaloglar">
                {weeklyDialogues.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.week}. Hafta — {d.title}
                    {doneMap[d.id] ? ' ✓' : ''}
                  </option>
                ))}
              </optgroup>
              {customDialogues.length > 0 && (
                <optgroup label="Eklediklerim">
                  {customDialogues.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.week}. Hafta — {d.title}
                      {doneMap[d.id] ? ' ✓' : ''}
                    </option>
                  ))}
                </optgroup>
              )}
            </select>

            <button
              type="button"
              onClick={() => setAddFormOpen((prev) => !prev)}
              className={`h-9 px-3 rounded-xl border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                addFormOpen ? 'kindle-btn-active' : 'kindle-btn-secondary'
              }`}
            >
              {addFormOpen ? 'Kapat' : '+ Diyalog Ekle'}
            </button>
          </div>
        </div>

        {/* Add Custom Dialogue Form */}
        {addFormOpen && (
          <div className="rounded-xl border border-current/15 bg-current/[0.02] p-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-serif text-sm font-bold">Yeni Hafta Diyalogu Ekle</span>
              <button
                type="button"
                onClick={() => setAddFormOpen(false)}
                aria-label="Formu kapat"
                className="w-7 h-7 rounded-lg flex items-center justify-center opacity-70 hover:opacity-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
              <label className="space-y-1">
                <span className="block text-[11px] font-mono font-bold opacity-70">Hafta</span>
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={formWeek}
                  onChange={(e) => setFormWeek(e.target.value)}
                  className="w-full h-9 px-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 text-xs font-semibold"
                />
              </label>
              <label className="space-y-1 sm:col-span-3">
                <span className="block text-[11px] font-mono font-bold opacity-70">Diyalog Başlığı</span>
                <input
                  type="text"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="Örn: 4. Hafta — Nerelisin? Diyalogu"
                  className="w-full h-9 px-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 text-xs font-semibold"
                />
              </label>
            </div>
            <label className="block space-y-1">
              <span className="block text-[11px] font-mono font-bold opacity-70">
                Satırlar (her satıra &quot;A: İngilizce | Türkçe&quot; veya &quot;B: İngilizce | Türkçe&quot;)
              </span>
              <textarea
                rows={4}
                value={formLines}
                onChange={(e) => setFormLines(e.target.value)}
                placeholder={'A: Where are you from? | Nerelisin?\nB: I am from Bursa. And you? | Bursalıyım. Ya sen?'}
                className="w-full p-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 text-xs font-mono leading-relaxed"
              />
            </label>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleAddDialogue}
                disabled={!formTitle.trim() || !formLines.trim()}
                className="kindle-btn-primary h-9 px-4 rounded-xl text-xs font-bold disabled:opacity-45 cursor-pointer"
              >
                Diyalogu Kaydet
              </button>
            </div>
          </div>
        )}

        {/* Editable Participant Names + Role Rehearsal Switcher */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-1">
              <span className="block text-[11px] font-mono font-bold opacity-70">A Kişisi Adı</span>
              <input
                type="text"
                value={nameA}
                onChange={(e) => setNameA(e.target.value)}
                placeholder={isArabic ? 'Ahmed' : 'Fatma'}
                className="w-full h-9 px-3 rounded-xl border border-slate-300 bg-white text-slate-900 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-teal-700"
              />
            </label>
            <label className="space-y-1">
              <span className="block text-[11px] font-mono font-bold opacity-70">B Kişisi Adı</span>
              <input
                type="text"
                value={nameB}
                onChange={(e) => setNameB(e.target.value)}
                placeholder={isArabic ? 'Hüseyin' : 'Seher'}
                className="w-full h-9 px-3 rounded-xl border border-slate-300 bg-white text-slate-900 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-teal-700"
              />
            </label>
          </div>

          <div className="space-y-1">
            <span className="block text-[11px] font-mono font-bold opacity-70">
              Rol Pratiği (Kendi satırlarını gizle ve ezberden söyle)
            </span>
            <div className="grid grid-cols-3 gap-1 p-0.5 rounded-xl border border-current/15 bg-current/[0.03] h-9">
              {(
                [
                  { id: 'all' as const, label: 'Tümü Açık' },
                  { id: 'A' as const, label: `Ben: ${displayNameA}` },
                  { id: 'B' as const, label: `Ben: ${displayNameB}` },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setPracticeRole(item.id);
                    setRevealedRoleLines({});
                  }}
                  className={`rounded-lg text-[11px] font-bold transition-colors truncate px-1.5 cursor-pointer ${
                    practiceRole === item.id ? 'kindle-btn-active' : 'opacity-70 hover:opacity-100'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Active Dialogue Card */}
      <section className="kindle-page rounded-2xl border p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-2.5">
          <div className="space-y-0.5 min-w-0">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider opacity-65">
              {activeDialogue.badge}
            </span>
            <h3 className="font-serif text-lg sm:text-2xl font-bold leading-snug">
              {activeDialogue.title}
            </h3>
            <p className="text-xs sm:text-sm opacity-75">{activeDialogue.subtitle}</p>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap shrink-0">
            <button
              type="button"
              onClick={() => toggleDone(activeDialogue.id)}
              className={`h-9 px-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                isDone
                  ? 'border-emerald-600 bg-emerald-600 text-white'
                  : 'kindle-btn-secondary'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>{isDone ? 'Ezberlendi' : 'Ezberledim'}</span>
            </button>

            {activeDialogue.isCustom && (
              <button
                type="button"
                onClick={() => handleDeleteCustomDialogue(activeDialogue.id)}
                aria-label="Eklenen diyalogu sil"
                title="Eklenen diyalogu sil"
                className="h-9 w-9 rounded-xl border border-rose-300 text-rose-700 hover:bg-rose-50 inline-flex items-center justify-center cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {activeDialogue.note && (
          <p className="rounded-xl border border-current/10 bg-current/[0.03] px-3.5 py-2.5 font-serif text-xs sm:text-sm leading-relaxed opacity-85">
            {activeDialogue.note}
          </p>
        )}

        {/* Audio & Visibility Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={speakAllLines}
              className={`h-9 px-3.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                readingAll ? 'kindle-btn-active' : 'kindle-btn-primary'
              }`}
            >
              {readingAll ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{readingAll ? 'Durdur' : 'Tümünü Dinle'}</span>
            </button>

            <button
              type="button"
              onClick={() => setSpeechRate((r) => (r === 1 ? 0.65 : 1))}
              className="kindle-btn-secondary h-9 px-2.5 rounded-xl border text-xs font-semibold tabular-nums cursor-pointer"
              title="Seslendirme hızını değiştir"
            >
              {speechRate === 0.65 ? '0.65x Yavaş' : '1x Normal'}
            </button>
          </div>

          <button
            type="button"
            onClick={() => setHideTurkish((v) => !v)}
            className="kindle-btn-secondary h-9 px-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            {hideTurkish ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span>{hideTurkish ? 'Türkçeyi Göster' : 'Türkçeyi Gizle'}</span>
          </button>
        </div>

        {/* Conversation Lines */}
        <div className="space-y-2">
          {resolvedLines.map((line, idx) => {
            const isActive = activeLineIdx === idx;
            const isA = line.speaker === 'A';
            const speakerLabel = isA ? displayNameA : displayNameB;
            const isMaskedForRole =
              practiceRole !== 'all' &&
              practiceRole === line.speaker &&
              !revealedRoleLines[idx];

            return (
              <div
                key={`${activeDialogue.id}-${idx}`}
                className={`rounded-xl border px-3.5 py-2.5 flex items-center justify-between gap-3 transition-colors ${
                  isActive
                    ? 'border-teal-600 bg-teal-50/70'
                    : isA
                    ? 'border-current/12 bg-current/[0.02]'
                    : 'border-current/15 bg-current/[0.045]'
                }`}
              >
                <div className="flex items-start gap-2.5 min-w-0 flex-1">
                  <span
                    title={speakerLabel}
                    className={`w-6 h-6 mt-0.5 rounded-full text-[11px] font-mono font-bold flex items-center justify-center shrink-0 ${
                      isA ? 'bg-teal-700 text-white' : 'bg-slate-700 text-white'
                    }`}
                  >
                    {line.speaker}
                  </span>

                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="text-[10.5px] font-mono font-semibold opacity-60">
                      {idx + 1}. {speakerLabel}
                    </div>
                    {isMaskedForRole ? (
                      <button
                        type="button"
                        onClick={() =>
                          setRevealedRoleLines((prev) => ({ ...prev, [idx]: true }))
                        }
                        className="mt-0.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-dashed border-teal-600/60 bg-teal-50/60 text-teal-900 text-xs font-semibold cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          {isArabic
                            ? 'Sıra sende — Arapçasını görmek için dokun'
                            : 'Sıra sende — İngilizcesini görmek için dokun'}
                        </span>
                      </button>
                    ) : (
                      <>
                        <div
                          dir={isArabic ? 'rtl' : undefined}
                          lang={isArabic ? 'ar' : undefined}
                          className={`font-serif font-bold leading-snug ${
                            isArabic ? 'text-lg sm:text-xl text-right' : 'text-sm sm:text-base'
                          }`}
                        >
                          {line.en}
                        </div>
                        {isArabic && line.translit && (
                          <div className="font-mono text-[11px] opacity-65 leading-snug">
                            {line.translit}
                          </div>
                        )}
                      </>
                    )}
                    {!hideTurkish && line.tr && (
                      <div className="font-serif text-xs sm:text-sm opacity-75 leading-snug">
                        {line.tr}
                      </div>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => speakSingleLine(line.en, line.rawEn, idx)}
                  aria-label={`Dinle: ${line.en}`}
                  className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                    isActive ? 'kindle-btn-active' : 'kindle-btn-secondary'
                  }`}
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
