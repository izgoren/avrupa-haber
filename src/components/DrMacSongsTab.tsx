import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  Music,
  Pause,
  Play,
  RotateCcw,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from './Icons';
import {
  DR_MAC_BUILTIN_SONGS,
  extractYouTubeVideoId,
  loadCustomSongs,
  loadDoneSongs,
  saveCustomSongs,
  saveDoneSongs,
  type DrMacSong,
} from '../data/drMacSongs';

type TempoPreset = 0.75 | 0.9 | 1;

const TEMPO_PRESETS: { value: TempoPreset; label: string }[] = [
  { value: 0.75, label: '0.75x Yavaş' },
  { value: 0.9, label: '0.9x Akıcı' },
  { value: 1, label: '1x Normal' },
];

function pickClearestEnglishVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices || voices.length === 0) return null;

  const preferredNames = [
    'Google US English',
    'Samantha',
    'Ava',
    'Allison',
    'Daniel',
    'Karen',
    'Microsoft Aria',
    'Microsoft Jenny',
    'Google UK English Female',
  ];
  for (const name of preferredNames) {
    const match = voices.find((v) => v.name.toLowerCase().includes(name.toLowerCase()));
    if (match) return match;
  }
  return (
    voices.find((v) => v.lang.toLowerCase() === 'en-us') ||
    voices.find((v) => v.lang.toLowerCase().startsWith('en-')) ||
    null
  );
}

function getWordSpans(text: string): { word: string; start: number; end: number }[] {
  const spans: { word: string; start: number; end: number }[] = [];
  const regex = /\S+/g;
  let m: RegExpExecArray | null;
  while ((m = regex.exec(text)) !== null) {
    spans.push({ word: m[0], start: m.index, end: m.index + m[0].length });
  }
  return spans;
}

export function DrMacSongsTab() {
  const [customSongs, setCustomSongs] = useState<DrMacSong[]>(() => loadCustomSongs());
  const [doneMap, setDoneMap] = useState<Record<string, boolean>>(() => loadDoneSongs());
  const [selectedId, setSelectedId] = useState<string>(DR_MAC_BUILTIN_SONGS[0].id);
  const [playerActive, setPlayerActive] = useState<boolean>(false);
  const [hideTurkish, setHideTurkish] = useState<boolean>(false);
  const [speechRate, setSpeechRate] = useState<TempoPreset>(0.9);
  const [rhythmEnabled, setRhythmEnabled] = useState<boolean>(true);
  const [loopEnabled, setLoopEnabled] = useState<boolean>(false);

  // Live karaoke playback state
  const [readingAll, setReadingAll] = useState<boolean>(false);
  const [countInBeat, setCountInBeat] = useState<number | null>(null);
  const [activeLineIdx, setActiveLineIdx] = useState<number | null>(null);
  const [activeWordIdx, setActiveWordIdx] = useState<number>(-1);
  const [currentBeat, setCurrentBeat] = useState<number>(0);

  // Add-song form state
  const [addFormOpen, setAddFormOpen] = useState<boolean>(false);
  const [formWeek, setFormWeek] = useState<string>('4');
  const [formTitle, setFormTitle] = useState<string>('');
  const [formArtist, setFormArtist] = useState<string>('');
  const [formYoutube, setFormYoutube] = useState<string>('');
  const [formLyrics, setFormLyrics] = useState<string>('');

  // Refs for clean timers, Web Audio rhythm, and smooth scrolling
  const cancelRef = useRef<boolean>(false);
  const runNonceRef = useRef<number>(0);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const beatTimerRef = useRef<number | null>(null);
  const wordTimerRef = useRef<number | null>(null);
  const nextLineTimerRef = useRef<number | null>(null);
  const loopRef = useRef<boolean>(loopEnabled);
  const rhythmRef = useRef<boolean>(rhythmEnabled);
  const rateRef = useRef<TempoPreset>(speechRate);
  const lineRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    loopRef.current = loopEnabled;
  }, [loopEnabled]);

  useEffect(() => {
    rhythmRef.current = rhythmEnabled;
  }, [rhythmEnabled]);

  useEffect(() => {
    rateRef.current = speechRate;
  }, [speechRate]);

  const weeklySongs = useMemo(
    () =>
      DR_MAC_BUILTIN_SONGS.filter((s) => s.group !== 'kumulatif').sort((a, b) => a.week - b.week),
    []
  );

  // Single cumulative song combining Week 1 through the latest added week (including custom added songs)
  const cumulativeSongs = useMemo<DrMacSong[]>(() => {
    const orderedSources = [...weeklySongs, ...customSongs]
      .filter((s) => s.lines.length > 0)
      .sort((a, b) => a.week - b.week);
    if (orderedSources.length < 2) return [];
    const firstWeek = orderedSources[0].week || 1;
    const lastWeek = orderedSources[orderedSources.length - 1].week || orderedSources.length;
    const uniqueArtists = Array.from(new Set(orderedSources.map((s) => s.artist).filter(Boolean)));
    const combinedLines = orderedSources.flatMap((s) => s.lines);
    return [
      {
        id: 'song-cumulative-all',
        week: 0,
        group: 'kumulatif',
        badge: `Kümülatif · ${firstWeek}–${lastWeek}. Hafta`,
        title: `Tüm Şarkılar (${firstWeek}–${lastWeek}. Hafta Toplam)`,
        artist: uniqueArtists.join(' & ') || 'Dr.Mac1',
        bpm: 96,
        beatsPerMeasure: 4,
        beatStyle: 'rock',
        youtubeUrl: orderedSources[orderedSources.length - 1]?.youtubeUrl || '',
        note: `${firstWeek}. haftadan ${lastWeek}. haftaya kadar eklenen tüm şarkı satırlarını tek akışta ritimle tekrar edin.`,
        lines: combinedLines,
      },
    ];
  }, [weeklySongs, customSongs]);

  const allSongs = useMemo<DrMacSong[]>(
    () => [...cumulativeSongs, ...weeklySongs, ...customSongs],
    [cumulativeSongs, weeklySongs, customSongs]
  );

  const activeSong = useMemo<DrMacSong>(
    () => allSongs.find((s) => s.id === selectedId) || allSongs[0],
    [allSongs, selectedId]
  );

  const ensureAudioContext = useCallback((): AudioContext | null => {
    if (typeof window === 'undefined') return null;
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
      audioCtxRef.current = new Ctor();
    }
    if (audioCtxRef.current.state === 'suspended') {
      void audioCtxRef.current.resume().catch(() => {});
    }
    return audioCtxRef.current;
  }, []);

  // Pleasant soft acoustic rhythm sound (kick / rim / warm chord pulse)
  const playBeatPulse = useCallback(
    (
      beatIndex: number,
      beatsPerMeasure: 3 | 4,
      style: 'ballad' | 'rock',
      isCountIn = false
    ) => {
      if (!rhythmRef.current) return;
      const ctx = ensureAudioContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const isDownbeat = beatIndex === 0;

      if (isCountIn) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(isDownbeat ? 880 : 620, now);
        gain.gain.setValueAtTime(isDownbeat ? 0.12 : 0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.1);
        return;
      }

      if (style === 'ballad') {
        if (isDownbeat) {
          // Soft warm bass pulse + gentle acoustic chord shimmer
          const kick = ctx.createOscillator();
          const kickGain = ctx.createGain();
          kick.type = 'sine';
          kick.frequency.setValueAtTime(115, now);
          kick.frequency.exponentialRampToValueAtTime(52, now + 0.14);
          kickGain.gain.setValueAtTime(0.14, now);
          kickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
          kick.connect(kickGain);
          kickGain.connect(ctx.destination);
          kick.start(now);
          kick.stop(now + 0.19);

          const chime = ctx.createOscillator();
          const chimeGain = ctx.createGain();
          chime.type = 'sine';
          chime.frequency.setValueAtTime(329.63, now); // E4 soft warm tone
          chimeGain.gain.setValueAtTime(0.032, now);
          chimeGain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
          chime.connect(chimeGain);
          chimeGain.connect(ctx.destination);
          chime.start(now);
          chime.stop(now + 0.3);
        } else {
          // Gentle brushed tap on beats 2 & 3
          const tap = ctx.createOscillator();
          const tapGain = ctx.createGain();
          tap.type = 'triangle';
          tap.frequency.setValueAtTime(420, now);
          tapGain.gain.setValueAtTime(0.045, now);
          tapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
          tap.connect(tapGain);
          tapGain.connect(ctx.destination);
          tap.start(now);
          tap.stop(now + 0.07);
        }
        return;
      }

      // 4/4 steady rock groove (Final Countdown style)
      const isKick = beatIndex === 0 || (beatsPerMeasure === 4 && beatIndex === 2);
      if (isKick) {
        const kick = ctx.createOscillator();
        const gain = ctx.createGain();
        kick.type = 'sine';
        kick.frequency.setValueAtTime(isDownbeat ? 132 : 112, now);
        kick.frequency.exponentialRampToValueAtTime(46, now + 0.11);
        gain.gain.setValueAtTime(isDownbeat ? 0.16 : 0.11, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
        kick.connect(gain);
        gain.connect(ctx.destination);
        kick.start(now);
        kick.stop(now + 0.15);
      } else {
        const rim = ctx.createOscillator();
        const gain = ctx.createGain();
        rim.type = 'triangle';
        rim.frequency.setValueAtTime(640, now);
        rim.frequency.exponentialRampToValueAtTime(280, now + 0.055);
        gain.gain.setValueAtTime(0.07, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
        rim.connect(gain);
        gain.connect(ctx.destination);
        rim.start(now);
        rim.stop(now + 0.07);
      }
    },
    [ensureAudioContext]
  );

  const clearTimers = useCallback(() => {
    if (beatTimerRef.current !== null) {
      window.clearInterval(beatTimerRef.current);
      beatTimerRef.current = null;
    }
    if (wordTimerRef.current !== null) {
      window.clearInterval(wordTimerRef.current);
      wordTimerRef.current = null;
    }
    if (nextLineTimerRef.current !== null) {
      window.clearTimeout(nextLineTimerRef.current);
      nextLineTimerRef.current = null;
    }
  }, []);

  const stopSpeech = useCallback(() => {
    cancelRef.current = true;
    runNonceRef.current += 1;
    clearTimers();
    setReadingAll(false);
    setCountInBeat(null);
    setActiveLineIdx(null);
    setActiveWordIdx(-1);
    setCurrentBeat(0);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, [clearTimers]);

  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState !== 'visible') {
        stopSpeech();
        if (audioCtxRef.current && audioCtxRef.current.state === 'running') {
          void audioCtxRef.current.suspend().catch(() => {});
        }
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      clearTimers();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        void audioCtxRef.current.close().catch(() => {});
      }
    };
  }, [clearTimers, stopSpeech]);

  // Smoothly keep the active line in view while following along
  useEffect(() => {
    if (activeLineIdx === null) return;
    const el = lineRefs.current[activeLineIdx];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [activeLineIdx]);

  const startBeatLoop = useCallback(
    (song: DrMacSong, rate: TempoPreset, nonce: number) => {
      if (beatTimerRef.current !== null) {
        window.clearInterval(beatTimerRef.current);
      }
      const effectiveBpm = Math.max(54, Math.round(song.bpm * rate));
      const beatMs = Math.round(60000 / effectiveBpm);
      let beat = 0;
      setCurrentBeat(1);
      playBeatPulse(0, song.beatsPerMeasure, song.beatStyle, false);
      beatTimerRef.current = window.setInterval(() => {
        if (cancelRef.current || runNonceRef.current !== nonce) {
          if (beatTimerRef.current !== null) {
            window.clearInterval(beatTimerRef.current);
            beatTimerRef.current = null;
          }
          return;
        }
        beat = (beat + 1) % song.beatsPerMeasure;
        setCurrentBeat(beat + 1);
        playBeatPulse(beat, song.beatsPerMeasure, song.beatStyle, false);
      }, beatMs);
    },
    [playBeatPulse]
  );

  const speakLineWithKaraoke = useCallback(
    (
      song: DrMacSong,
      lineIndex: number,
      nonce: number,
      onComplete: () => void
    ) => {
      if (cancelRef.current || runNonceRef.current !== nonce) return;
      const line = song.lines[lineIndex];
      if (!line) {
        onComplete();
        return;
      }

      if (wordTimerRef.current !== null) {
        window.clearInterval(wordTimerRef.current);
        wordTimerRef.current = null;
      }

      setActiveLineIdx(lineIndex);
      setActiveWordIdx(0);

      const displaySpans = getWordSpans(line.en);
      const spokenText = line.speakText || line.en;
      const spokenSpans = getWordSpans(spokenText);
      const wordCount = Math.max(1, displaySpans.length);
      const rate = rateRef.current;

      // Beat-synced smooth word progression fallback (guarantees fluid karaoke on iOS/Safari too)
      const effectiveBpm = Math.max(54, Math.round(song.bpm * rate));
      const beatMs = 60000 / effectiveBpm;
      const estWordMs = Math.max(240, Math.min(540, Math.round((beatMs * 0.62) / (rate / 0.9))));
      let fallbackIdx = 0;
      let boundaryFired = false;

      wordTimerRef.current = window.setInterval(() => {
        if (cancelRef.current || runNonceRef.current !== nonce || boundaryFired) {
          if (wordTimerRef.current !== null) {
            window.clearInterval(wordTimerRef.current);
            wordTimerRef.current = null;
          }
          return;
        }
        fallbackIdx += 1;
        if (fallbackIdx < wordCount) {
          setActiveWordIdx(fallbackIdx);
        }
      }, estWordMs);

      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        nextLineTimerRef.current = Number(
          globalThis.setTimeout(() => {
            if (!cancelRef.current && runNonceRef.current === nonce) onComplete();
          }, wordCount * estWordMs + 350)
        );
        return;
      }

      const u = new SpeechSynthesisUtterance(spokenText);
      const bestVoice = pickClearestEnglishVoice();
      if (bestVoice) u.voice = bestVoice;
      u.lang = bestVoice?.lang || 'en-US';
      u.rate = rate;
      // Gentle melodic pitch variation so consecutive lines feel musical and natural
      u.pitch = 1.0 + ((lineIndex % 3) * 0.03);

      u.onboundary = (ev) => {
        if (cancelRef.current || runNonceRef.current !== nonce) return;
        if (ev.name && ev.name !== 'word') return;
        boundaryFired = true;
        if (wordTimerRef.current !== null) {
          window.clearInterval(wordTimerRef.current);
          wordTimerRef.current = null;
        }
        const charIdx = ev.charIndex ?? 0;
        let matched = 0;
        for (let i = 0; i < spokenSpans.length; i++) {
          if (charIdx >= spokenSpans[i].start) matched = i;
        }
        setActiveWordIdx(Math.min(matched, wordCount - 1));
      };

      u.onend = () => {
        if (wordTimerRef.current !== null) {
          window.clearInterval(wordTimerRef.current);
          wordTimerRef.current = null;
        }
        if (cancelRef.current || runNonceRef.current !== nonce) return;
        setActiveWordIdx(wordCount - 1);
        onComplete();
      };

      u.onerror = () => {
        if (wordTimerRef.current !== null) {
          window.clearInterval(wordTimerRef.current);
          wordTimerRef.current = null;
        }
        if (cancelRef.current || runNonceRef.current !== nonce) return;
        onComplete();
      };

      window.speechSynthesis.speak(u);
    },
    []
  );

  const speakSingleLine = (lineIndex: number) => {
    stopSpeech();
    ensureAudioContext();
    cancelRef.current = false;
    const nonce = runNonceRef.current;
    const song = activeSong;
    startBeatLoop(song, rateRef.current, nonce);

    speakLineWithKaraoke(song, lineIndex, nonce, () => {
      nextLineTimerRef.current = window.setTimeout(() => {
        if (runNonceRef.current === nonce) {
          stopSpeech();
        }
      }, 320);
    });
  };

  const toggleRhythmicSing = () => {
    if (readingAll || countInBeat !== null) {
      stopSpeech();
      return;
    }

    stopSpeech();
    ensureAudioContext();
    cancelRef.current = false;
    const nonce = runNonceRef.current;
    const song = activeSong;
    const rate = rateRef.current;
    const effectiveBpm = Math.max(54, Math.round(song.bpm * rate));
    const beatMs = Math.round(60000 / effectiveBpm);
    const totalCountIn = song.beatsPerMeasure;

    setReadingAll(true);
    setActiveLineIdx(0);
    setActiveWordIdx(-1);

    const runFromLine = (idx: number) => {
      if (cancelRef.current || runNonceRef.current !== nonce) return;
      if (idx >= song.lines.length) {
        if (loopRef.current) {
          nextLineTimerRef.current = window.setTimeout(() => {
            if (!cancelRef.current && runNonceRef.current === nonce) {
              runFromLine(0);
            }
          }, Math.round(beatMs * 1.5));
          return;
        }
        stopSpeech();
        return;
      }

      speakLineWithKaraoke(song, idx, nonce, () => {
        if (cancelRef.current || runNonceRef.current !== nonce) return;
        // Align pause between lines to 1 musical beat so singing stays right in the pocket
        const pauseMs = Math.max(300, Math.min(750, Math.round(beatMs * 0.95)));
        nextLineTimerRef.current = window.setTimeout(() => {
          runFromLine(idx + 1);
        }, pauseMs);
      });
    };

    // 1-measure rhythmic count-in ("1 - 2 - 3 - 4" or "1 - 2 - 3")
    let step = 0;
    const runCountIn = () => {
      if (cancelRef.current || runNonceRef.current !== nonce) return;
      if (step < totalCountIn) {
        setCountInBeat(step + 1);
        setCurrentBeat(step + 1);
        playBeatPulse(step, song.beatsPerMeasure, song.beatStyle, true);
        step += 1;
        nextLineTimerRef.current = window.setTimeout(runCountIn, beatMs);
      } else {
        setCountInBeat(null);
        startBeatLoop(song, rate, nonce);
        runFromLine(0);
      }
    };

    runCountIn();
  };

  const toggleDone = (id: string) => {
    setDoneMap((prev) => {
      const next = { ...prev };
      if (next[id]) delete next[id];
      else next[id] = true;
      saveDoneSongs(next);
      return next;
    });
  };

  const handleSaveCustomSong = () => {
    const cleanTitle = formTitle.trim();
    const parsedLines = formLyrics
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean)
      .map((row) => {
        const sep = row.match(/^(.+?)\s*(?:\||=|—|–|\t)\s*(.+)$/);
        if (sep) return { en: sep[1].trim(), tr: sep[2].trim() };
        return { en: row, tr: '' };
      });
    if (!cleanTitle || parsedLines.length === 0) return;

    const weekNo = Math.max(1, Math.min(50, Number(formWeek) || 4));
    const ytId = extractYouTubeVideoId(formYoutube);
    const newSong: DrMacSong = {
      id: `song-custom-${Date.now()}`,
      week: weekNo,
      group: 'ozel',
      badge: `${weekNo}. Hafta · Eklenen`,
      title: cleanTitle,
      artist: formArtist.trim() || 'WhatsEnglish',
      bpm: 96,
      beatsPerMeasure: 4,
      beatStyle: 'rock',
      youtubeId: ytId,
      youtubeUrl:
        formYoutube.trim() ||
        `https://www.youtube.com/results?search_query=${encodeURIComponent(
          `${formArtist.trim()} ${cleanTitle} Lyrics`
        )}`,
      lines: parsedLines,
      isCustom: true,
    };

    const next = [...customSongs, newSong];
    setCustomSongs(next);
    saveCustomSongs(next);
    stopSpeech();
    setSelectedId(newSong.id);
    setPlayerActive(false);
    setFormTitle('');
    setFormArtist('');
    setFormYoutube('');
    setFormLyrics('');
    setAddFormOpen(false);
  };

  const handleDeleteCustomSong = (id: string) => {
    stopSpeech();
    const next = customSongs.filter((s) => s.id !== id);
    setCustomSongs(next);
    saveCustomSongs(next);
    if (selectedId === id) {
      setSelectedId(DR_MAC_BUILTIN_SONGS[0].id);
      setPlayerActive(false);
    }
  };

  const isDone = Boolean(doneMap[activeSong.id]);
  const isPlaying = readingAll || countInBeat !== null || activeLineIdx !== null;
  const effectiveBpmDisplay = Math.max(54, Math.round(activeSong.bpm * speechRate));
  const embedUrl = activeSong.youtubeId
    ? `https://www.youtube-nocookie.com/embed/${activeSong.youtubeId}?rel=0&modestbranding=1&autoplay=1`
    : null;
  const thumbUrl = activeSong.youtubeId
    ? `https://i.ytimg.com/vi/${activeSong.youtubeId}/hqdefault.jpg`
    : null;

  const focusedIdx = activeLineIdx !== null ? activeLineIdx : 0;
  const focusedLine = activeSong.lines[focusedIdx] || null;
  const nextLine =
    activeLineIdx !== null && activeLineIdx + 1 < activeSong.lines.length
      ? activeSong.lines[activeLineIdx + 1]
      : null;

  return (
    <div className="w-full max-w-4xl mx-auto px-3 sm:px-6 py-3.5 sm:py-5 space-y-4 pb-safe">
      {/* Header + Grouped Song Picker */}
      <section className="kindle-page rounded-2xl border p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider opacity-65">
              <Music className="w-3.5 h-3.5 shrink-0" />
              <span>Dr.Mac1 · Ritimli Şarkı Ezberleri</span>
            </div>
            <h1 className="font-serif text-xl sm:text-2xl font-bold tracking-tight">
              Şarkılarla Ritimli Telaffuz &amp; Takip
            </h1>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap shrink-0">
            <select
              aria-label="Haftalık şarkı seçiniz"
              value={activeSong.id}
              onChange={(e) => {
                stopSpeech();
                setSelectedId(e.target.value);
                setPlayerActive(false);
              }}
              className="h-9 max-w-[260px] sm:max-w-[310px] px-3 rounded-xl border border-slate-300 bg-white text-slate-900 font-serif text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-teal-700 cursor-pointer"
            >
              <optgroup label="Haftalık Şarkılar">
                {weeklySongs.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.week}. Hafta — {s.artist} · {s.title}
                    {doneMap[s.id] ? ' ✓' : ''}
                  </option>
                ))}
              </optgroup>
              {cumulativeSongs.length > 0 && (
                <optgroup label="Kümülatif Bölüm">
                  {cumulativeSongs.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.badge} — {s.title}
                      {doneMap[s.id] ? ' ✓' : ''}
                    </option>
                  ))}
                </optgroup>
              )}
              {customSongs.length > 0 && (
                <optgroup label="Eklediklerim">
                  {customSongs.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.week}. Hafta — {s.artist} · {s.title}
                      {doneMap[s.id] ? ' ✓' : ''}
                    </option>
                  ))}
                </optgroup>
              )}
            </select>

            <button
              type="button"
              onClick={() => setAddFormOpen((v) => !v)}
              className="kindle-btn-secondary h-9 px-3 rounded-xl border text-xs font-bold whitespace-nowrap cursor-pointer"
            >
              {addFormOpen ? 'Kapat' : '+ Şarkı Ekle'}
            </button>
          </div>
        </div>

        {/* Optional Add Song Form for upcoming weeks */}
        {addFormOpen && (
          <div className="pt-3 border-t border-current/10 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold uppercase tracking-wider opacity-70">
                Yeni Hafta Şarkısı Ekle
              </span>
              <button
                type="button"
                onClick={() => setAddFormOpen(false)}
                className="p-1 rounded-lg opacity-60 hover:opacity-100 cursor-pointer"
                aria-label="Formu kapat"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                type="number"
                min={1}
                max={50}
                value={formWeek}
                onChange={(e) => setFormWeek(e.target.value)}
                placeholder="Hafta (ör. 4)"
                className="h-9 px-3 rounded-xl border border-slate-300 bg-white text-slate-900 text-xs sm:text-sm"
              />
              <input
                type="text"
                value={formArtist}
                onChange={(e) => setFormArtist(e.target.value)}
                placeholder="Sanatçı (ör. Europe)"
                className="h-9 px-3 rounded-xl border border-slate-300 bg-white text-slate-900 text-xs sm:text-sm"
              />
              <input
                type="text"
                value={formTitle}
                onChange={(e) => setFormTitle(e.target.value)}
                placeholder="Şarkı adı"
                className="h-9 px-3 rounded-xl border border-slate-300 bg-white text-slate-900 text-xs sm:text-sm"
              />
            </div>
            <input
              type="url"
              value={formYoutube}
              onChange={(e) => setFormYoutube(e.target.value)}
              placeholder="YouTube linki (isteğe bağlı)"
              className="w-full h-9 px-3 rounded-xl border border-slate-300 bg-white text-slate-900 text-xs sm:text-sm"
            />
            <textarea
              rows={4}
              value={formLyrics}
              onChange={(e) => setFormLyrics(e.target.value)}
              placeholder={'Her satıra "İngilizce | Türkçe" yazınız\nÖrn: It\'s the final countdown | Bu son geri sayım'}
              className="w-full p-3 rounded-xl border border-slate-300 bg-white text-slate-900 text-xs sm:text-sm font-serif"
            />
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleSaveCustomSong}
                disabled={!formTitle.trim() || !formLyrics.trim()}
                className="kindle-btn-primary h-9 px-4 rounded-xl text-xs font-bold disabled:opacity-40 cursor-pointer"
              >
                Şarkıyı Kaydet
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Active Song Card: Rhythmic Karaoke Stage + Lyrics + YouTube Player */}
      <section className="kindle-page rounded-2xl border overflow-hidden">
        <div className="p-4 sm:p-5 space-y-4">
          {/* Song Title + Memorized + YouTube Actions */}
          <div className="flex flex-wrap items-start justify-between gap-2.5">
            <div className="space-y-0.5 min-w-0">
              <div className="text-[11px] font-mono font-bold uppercase tracking-wider opacity-65">
                {activeSong.badge || `${activeSong.week}. Hafta Şarkısı`} · {activeSong.beatsPerMeasure}/4 Ritim · {effectiveBpmDisplay} BPM
              </div>
              <h2 className="font-serif text-lg sm:text-xl font-bold leading-snug">
                {activeSong.artist} — {activeSong.title}
              </h2>
              {activeSong.note && (
                <p className="font-serif text-xs sm:text-sm opacity-75 pt-0.5">
                  {activeSong.note}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => toggleDone(activeSong.id)}
                className={`h-9 px-3 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                  isDone
                    ? 'border-emerald-600 bg-emerald-600 text-white'
                    : 'kindle-btn-secondary'
                }`}
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{isDone ? 'Ezberlendi' : 'Ezberledim'}</span>
              </button>

              {activeSong.youtubeUrl && (
                <a
                  href={activeSong.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-9 px-3 rounded-xl border kindle-btn-secondary text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <span>YouTube</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                </a>
              )}

              {activeSong.isCustom && (
                <button
                  type="button"
                  onClick={() => handleDeleteCustomSong(activeSong.id)}
                  aria-label="Özel şarkıyı sil"
                  className="h-9 w-9 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 flex items-center justify-center cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Rhythmic Singing & Karaoke Controls */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-current/10">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={toggleRhythmicSing}
                className={`h-9 px-4 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                  isPlaying ? 'kindle-btn-active' : 'kindle-btn-primary'
                }`}
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-4 h-4" />
                    <span>Durdur</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-current" />
                    <span>Ritimle Söylet</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setRhythmEnabled((v) => !v)}
                className={`h-9 px-2.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1 cursor-pointer transition-colors ${
                  rhythmEnabled ? 'kindle-btn-active' : 'kindle-btn-secondary'
                }`}
                title="Ritim vuruş sesini aç/kapat"
              >
                {rhythmEnabled ? (
                  <Volume2 className="w-3.5 h-3.5 shrink-0" />
                ) : (
                  <VolumeX className="w-3.5 h-3.5 shrink-0" />
                )}
                <span>Ritim</span>
              </button>

              <button
                type="button"
                onClick={() => setLoopEnabled((v) => !v)}
                className={`h-9 px-2.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1 cursor-pointer transition-colors ${
                  loopEnabled ? 'kindle-btn-active' : 'kindle-btn-secondary'
                }`}
                title="Şarkı bitince başa dönüp tekrar söylet"
              >
                <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                <span>Tekrar</span>
              </button>

              <div className="inline-flex items-center rounded-xl border border-current/15 p-0.5 bg-current/[0.03] h-9">
                {TEMPO_PRESETS.map((preset) => (
                  <button
                    key={preset.value}
                    type="button"
                    onClick={() => setSpeechRate(preset.value)}
                    className={`h-full px-2 rounded-lg text-[11px] font-bold tabular-nums cursor-pointer transition-colors ${
                      speechRate === preset.value
                        ? 'kindle-btn-active'
                        : 'opacity-70 hover:opacity-100'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setHideTurkish((v) => !v)}
              className="kindle-btn-secondary h-9 px-3 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              {hideTurkish ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              <span>{hideTurkish ? 'Türkçeyi Göster' : 'Türkçeyi Gizle'}</span>
            </button>
          </div>

          {/* LIVE KARAOKE FOLLOW STAGE (Fluid Word-by-Word Highlight + Rhythm Pulse) */}
          {focusedLine && (
            <div
              className={`rounded-2xl border p-4 sm:p-5 space-y-3 transition-colors ${
                isPlaying
                  ? 'border-teal-600/60 bg-teal-50/60'
                  : 'border-current/12 bg-current/[0.025]'
              }`}
            >
              {/* Rhythm Beat Bar + Status */}
              <div className="flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1.5" aria-label="Ritim vuruşları">
                    {Array.from({ length: activeSong.beatsPerMeasure }, (_, idx) => {
                      const beatNum = idx + 1;
                      const isHit = currentBeat === beatNum;
                      const isFirst = idx === 0;
                      return (
                        <span
                          key={beatNum}
                          className={`rounded-full transition-transform duration-100 ${
                            isFirst ? 'w-3 h-3' : 'w-2.5 h-2.5'
                          } ${
                            isHit
                              ? isFirst
                                ? 'bg-teal-700 scale-125'
                                : 'bg-teal-500 scale-115'
                              : 'bg-current/20'
                          }`}
                        />
                      );
                    })}
                  </div>
                  <span className="font-mono text-[11px] font-bold uppercase tracking-wider opacity-75">
                    {countInBeat !== null
                      ? `Hazır Ol · ${countInBeat}`
                      : isPlaying
                      ? `Satır ${focusedIdx + 1} / ${activeSong.lines.length}`
                      : 'Canlı Karaoke Takip'}
                  </span>
                </div>

                <span className="font-mono text-[11px] font-semibold opacity-65 tabular-nums">
                  {activeSong.beatsPerMeasure}/4 · {effectiveBpmDisplay} BPM
                </span>
              </div>

              {/* Large Word-by-Word Karaoke Line */}
              <div className="py-1 text-center space-y-1.5">
                {countInBeat !== null ? (
                  <div className="font-serif text-xl sm:text-2xl font-bold text-teal-800">
                    Ritim başlıyor… {countInBeat} / {activeSong.beatsPerMeasure}
                  </div>
                ) : (
                  <div className="font-serif text-xl sm:text-2xl font-bold leading-relaxed flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1">
                    {focusedLine.en.split(/\s+/).map((word, wIdx) => {
                      const isCurrentWord = activeLineIdx !== null && activeWordIdx === wIdx;
                      const isPastWord = activeLineIdx !== null && activeWordIdx > wIdx;
                      return (
                        <span
                          key={wIdx}
                          className={`inline-block rounded-lg px-1.5 py-0.5 transition-all duration-150 ${
                            isCurrentWord
                              ? 'bg-teal-700 text-white shadow-sm scale-105'
                              : isPastWord
                              ? 'text-teal-800 opacity-95'
                              : 'opacity-80'
                          }`}
                        >
                          {word}
                        </span>
                      );
                    })}
                  </div>
                )}

                {!hideTurkish && focusedLine.tr && (
                  <p className="font-serif text-xs sm:text-sm opacity-75">{focusedLine.tr}</p>
                )}

                {nextLine && (
                  <p className="pt-1 font-serif text-xs opacity-55 truncate">
                    Sıradaki: {nextLine.en}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Full Line-by-Line Interactive Lyrics List */}
          <div className="space-y-2">
            {activeSong.lines.map((line, idx) => {
              const isActive = activeLineIdx === idx;
              const words = line.en.split(/\s+/);
              return (
                <div
                  key={`${activeSong.id}-line-${idx}`}
                  ref={(el) => {
                    lineRefs.current[idx] = el;
                  }}
                  onClick={() => speakSingleLine(idx)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      speakSingleLine(idx);
                    }
                  }}
                  className={`rounded-xl border px-3.5 py-2.5 flex items-center justify-between gap-3 transition-all cursor-pointer ${
                    isActive
                      ? 'border-teal-600 bg-teal-50/80 shadow-sm'
                      : 'border-current/10 bg-current/[0.02] hover:bg-current/[0.04]'
                  }`}
                >
                  <div className="flex items-start gap-2.5 min-w-0 flex-1">
                    <span
                      className={`w-6 h-6 mt-0.5 rounded-md border font-mono text-[11px] font-bold flex items-center justify-center shrink-0 ${
                        isActive
                          ? 'border-teal-700 bg-teal-700 text-white'
                          : 'border-current/15 opacity-75'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <div className="min-w-0 space-y-0.5">
                      <div className="font-serif text-sm sm:text-base font-bold leading-snug flex flex-wrap gap-x-1 gap-y-0.5">
                        {words.map((word, wIdx) => {
                          const isWordHit = isActive && activeWordIdx === wIdx;
                          const isWordDone = isActive && activeWordIdx > wIdx;
                          return (
                            <span
                              key={wIdx}
                              className={`rounded px-0.5 transition-colors ${
                                isWordHit
                                  ? 'bg-teal-700 text-white'
                                  : isWordDone
                                  ? 'text-teal-800'
                                  : ''
                              }`}
                            >
                              {word}
                            </span>
                          );
                        })}
                      </div>
                      {!hideTurkish && line.tr && (
                        <div className="font-serif text-xs sm:text-sm opacity-75 leading-snug">
                          {line.tr}
                        </div>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      speakSingleLine(idx);
                    }}
                    aria-label={`Dinle: ${line.en}`}
                    title="Satırı ritimle dinle"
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
        </div>

        {/* Original Song Video Player (Lazy YouTube Embed) */}
        {embedUrl && thumbUrl && (
          <div className="border-t border-current/10">
            <div className="aspect-video w-full max-h-[300px] bg-slate-950 relative overflow-hidden">
              {playerActive ? (
                <iframe
                  key={activeSong.youtubeId}
                  src={embedUrl}
                  title={`${activeSong.artist} - ${activeSong.title}`}
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    stopSpeech();
                    setPlayerActive(true);
                  }}
                  className="group relative w-full h-full flex items-center justify-center cursor-pointer text-left"
                  aria-label={`${activeSong.title} orijinal şarkıyı YouTube'da oynat`}
                >
                  <img
                    src={thumbUrl}
                    alt={`${activeSong.artist} - ${activeSong.title}`}
                    loading="lazy"
                    className="w-full h-full object-cover opacity-80 group-hover:opacity-95 transition-opacity"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-black/20" />
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-4 text-center text-white">
                    <span className="w-14 h-14 rounded-full bg-[#c1272d] group-hover:scale-105 transition-transform shadow-xl flex items-center justify-center">
                      <Play className="w-7 h-7 fill-current ml-1" />
                    </span>
                    <span className="text-xs sm:text-sm font-bold px-3 py-1 rounded-full bg-black/55">
                      Orijinal Şarkıyı Dinle · {activeSong.artist} — {activeSong.title}
                    </span>
                  </div>
                </button>
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
