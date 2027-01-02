import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileText,
  Play,
  Search,
  X,
} from './Icons';
import {
  DR_MAC_50_WEEK_CHANNEL,
  DR_MAC_50_WEEK_INTRO,
  DR_MAC_50_WEEK_LESSONS,
  DR_MAC_50_WEEK_PLAYLIST_ID,
  DR_MAC_50_WEEK_PLAYLIST_URL,
  type DrMacWeeklyVideoLesson,
} from '../data/drMac50WeekLessons';
import { DR_MAC_50_WEEK_NOTES } from '../data/drMac50WeekNotes';
import {
  DR_MAC_ARABIC_1KUR_CHANNEL,
  DR_MAC_ARABIC_1KUR_LESSONS,
  DR_MAC_ARABIC_1KUR_PLAYLIST_ID,
  DR_MAC_ARABIC_1KUR_PLAYLIST_URL,
} from '../data/drMacArabic1KurLessons';
import { DR_MAC_ARABIC_1KUR_NOTES } from '../data/drMacArabic1KurNotes';
import type { DrMacDeckVariant } from '../utils/drMacVectorStore';

type WeekFilter = 'kur-1' | 'kur-2' | 'tumu' | 'kalan' | 'tamamlanan';

interface DrMacWeeklyVideosTabProps {
  variant?: DrMacDeckVariant;
}

function getStorageKeys(isArabic: boolean) {
  return isArabic
    ? {
        watched: 'pusula_drmac2_1kur_watched_v1',
        last: 'pusula_drmac2_1kur_last_id_v1',
      }
    : {
        watched: 'pusula_drmac1_50week_watched_v1',
        last: 'pusula_drmac1_50week_last_id_v1',
      };
}

function loadWatchedIds(storageKey: string): Record<string, boolean> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, boolean>) : {};
  } catch {
    return {};
  }
}

function loadLastSelectedId(
  storageKey: string,
  lessons: DrMacWeeklyVideoLesson[]
): string {
  if (typeof window === 'undefined') return lessons[0].id;
  try {
    const raw = localStorage.getItem(storageKey);
    if (raw) {
      const match = lessons.find((l) => l.id === raw);
      if (match) return match.id;
    }
  } catch {
    // ignore storage errors
  }
  return lessons[0].id;
}

function normalizeTr(raw: string): string {
  return raw
    .toLocaleLowerCase('tr-TR')
    .replace(/ç/g, 'c')
    .replace(/ğ/g, 'g')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ş/g, 's')
    .replace(/ü/g, 'u')
    .trim();
}

export function DrMacWeeklyVideosTab({ variant = 'dr-mac' }: DrMacWeeklyVideosTabProps) {
  const isArabic = variant === 'dr-mac-2';
  const allLessons = isArabic ? DR_MAC_ARABIC_1KUR_LESSONS : DR_MAC_50_WEEK_LESSONS;
  const notesMap = isArabic ? DR_MAC_ARABIC_1KUR_NOTES : DR_MAC_50_WEEK_NOTES;
  const playlistId = isArabic ? DR_MAC_ARABIC_1KUR_PLAYLIST_ID : DR_MAC_50_WEEK_PLAYLIST_ID;
  const playlistUrl = isArabic ? DR_MAC_ARABIC_1KUR_PLAYLIST_URL : DR_MAC_50_WEEK_PLAYLIST_URL;
  const channelName = isArabic ? DR_MAC_ARABIC_1KUR_CHANNEL : DR_MAC_50_WEEK_CHANNEL;
  const storageKeys = useMemo(() => getStorageKeys(isArabic), [isArabic]);

  const [watched, setWatched] = useState<Record<string, boolean>>(() =>
    loadWatchedIds(getStorageKeys(isArabic).watched)
  );
  const [selectedId, setSelectedId] = useState<string>(() =>
    loadLastSelectedId(getStorageKeys(isArabic).last, allLessons)
  );
  const [playerActive, setPlayerActive] = useState<boolean>(false);
  const [showPdf, setShowPdf] = useState<boolean>(false);
  const [filter, setFilter] = useState<WeekFilter>('kur-1');
  const [query, setQuery] = useState<string>('');

  useEffect(() => {
    setWatched(loadWatchedIds(storageKeys.watched));
    setSelectedId(loadLastSelectedId(storageKeys.last, allLessons));
    setPlayerActive(false);
    setShowPdf(false);
    setFilter('kur-1');
    setQuery('');
  }, [storageKeys, allLessons]);

  useEffect(() => {
    try {
      localStorage.setItem(storageKeys.watched, JSON.stringify(watched));
    } catch {
      // ignore storage errors
    }
  }, [watched, storageKeys.watched]);

  useEffect(() => {
    try {
      localStorage.setItem(storageKeys.last, selectedId);
    } catch {
      // ignore storage errors
    }
  }, [selectedId, storageKeys.last]);

  const activeLesson = useMemo<DrMacWeeklyVideoLesson>(() => {
    if (!isArabic && selectedId === DR_MAC_50_WEEK_INTRO.id) return DR_MAC_50_WEEK_INTRO;
    return allLessons.find((l) => l.id === selectedId) || allLessons[0];
  }, [selectedId, isArabic, allLessons]);

  const activeWeekIdx = useMemo(
    () => allLessons.findIndex((l) => l.id === activeLesson.id),
    [allLessons, activeLesson.id]
  );

  const stats = useMemo(() => {
    let totalDone = 0;
    let kur1Done = 0;
    let kur2Done = 0;
    for (const l of allLessons) {
      if (watched[l.id]) {
        totalDone++;
        if (l.kur === 1) kur1Done++;
        if (l.kur === 2) kur2Done++;
      }
    }
    const pct = allLessons.length > 0 ? Math.round((totalDone / allLessons.length) * 100) : 0;
    return { totalDone, kur1Done, kur2Done, pct };
  }, [watched, allLessons]);

  const filteredLessons = useMemo(() => {
    const q = normalizeTr(query);
    return allLessons.filter((lesson) => {
      if (filter === 'kur-1' && lesson.kur !== 1) return false;
      if (filter === 'kur-2' && lesson.kur !== 2) return false;
      if (filter === 'kalan' && watched[lesson.id]) return false;
      if (filter === 'tamamlanan' && !watched[lesson.id]) return false;
      if (!q) return true;
      const note = notesMap[lesson.id];
      const rulesText = note?.rules?.map((r) => `${r.code} ${r.title} ${r.detail}`).join(' ') ?? '';
      const hay = normalizeTr(
        `${lesson.week}. hafta ${lesson.topic} ${lesson.rawTitle} ${note?.summary ?? ''} ${note?.rule ?? ''} ${rulesText}`
      );
      return hay.includes(q);
    });
  }, [filter, query, watched, allLessons, notesMap]);

  const activeNote = notesMap[activeLesson.id];

  const toggleWatched = (id: string) => {
    setWatched((prev) => {
      const next = { ...prev };
      if (next[id]) {
        delete next[id];
      } else {
        next[id] = true;
      }
      return next;
    });
  };

  const selectLesson = (lesson: DrMacWeeklyVideoLesson, openPlayer = false) => {
    setSelectedId(lesson.id);
    setPlayerActive(openPlayer);
    setShowPdf(false);
  };

  const watchUrl = `https://www.youtube.com/watch?v=${activeLesson.videoId}&list=${playlistId}`;
  const embedUrl = `https://www.youtube-nocookie.com/embed/${activeLesson.videoId}?rel=0&modestbranding=1&autoplay=1`;
  const thumbUrl = `https://i.ytimg.com/vi/${activeLesson.videoId}/hqdefault.jpg`;

  return (
    <div className="w-full max-w-6xl mx-auto px-3.5 sm:px-6 py-4 sm:py-6 space-y-4 pb-safe">
      {/* Header & Progress */}
      <section className="kindle-page rounded-2xl border p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <div className="text-xs font-mono font-bold uppercase tracking-wider opacity-65">
              {channelName} ·{' '}
              {isArabic
                ? '2026 WhatsArapp Güncel Konu Anlatımı (1. + 2. Kur)'
                : 'WhatsEnglish Genel (1. + 2. Kur)'}
            </div>
            <h1 className="font-serif text-xl sm:text-2xl font-bold tracking-tight">
              {isArabic
                ? 'Arapça Güncel Video Dersleri ve Konu Anlatımları (43 Hafta)'
                : '50 Haftalık İngilizce Video Dersleri'}
            </h1>
            <p className="font-serif text-xs sm:text-sm opacity-75">
              {isArabic
                ? '1–25. Hafta (1. Kur) ve 26–43. Hafta (2. Kur) 2025–2026 güncel video dersleri, gramer kuralları ve örnekler.'
                : '1–25. Hafta (1. Kur) ve 26–50. Hafta (2. Kur) tüm konu anlatımları.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {!isArabic && (
              <button
                type="button"
                onClick={() => selectLesson(DR_MAC_50_WEEK_INTRO, true)}
                className={`min-h-[36px] px-3 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                  activeLesson.id === DR_MAC_50_WEEK_INTRO.id
                    ? 'kindle-btn-active'
                    : 'kindle-btn-secondary'
                }`}
              >
                <Play className="w-3.5 h-3.5 shrink-0" />
                <span>WhatsEnglish Nedir? ({DR_MAC_50_WEEK_INTRO.duration})</span>
              </button>
            )}
            <a
              href={playlistUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[36px] px-3 rounded-xl border kindle-btn-secondary text-xs font-bold inline-flex items-center gap-1.5"
            >
              <span>YouTube Listesi</span>
              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
            </a>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-1.5 pt-1">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono font-bold tabular-nums">
            <span>
              Tamamlanan: {stats.totalDone} / {allLessons.length} Hafta (%{stats.pct})
            </span>
            <span className="opacity-75">
              {isArabic
                ? `1. Kur: ${stats.kur1Done}/25 · 2. Kur: ${stats.kur2Done}/${allLessons.length - 25}`
                : `1. Kur: ${stats.kur1Done}/25 · 2. Kur: ${stats.kur2Done}/25`}
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-current/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-[#0f766e] transition-[width] duration-300"
              style={{ width: `${stats.pct}%` }}
            />
          </div>
        </div>
      </section>

      {/* Main 2-Column Layout: Sticky Player Left + 50-Week Curriculum List Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left: Active Video Player Card */}
        <section className="lg:col-span-7 lg:sticky lg:top-4 kindle-page rounded-2xl border overflow-hidden">
          <div className="aspect-video w-full bg-slate-950 relative overflow-hidden">
            {playerActive ? (
              <iframe
                key={activeLesson.videoId}
                src={embedUrl}
                title={activeLesson.rawTitle}
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            ) : (
              <button
                type="button"
                onClick={() => setPlayerActive(true)}
                className="group relative w-full h-full flex items-center justify-center cursor-pointer text-left"
                aria-label={`${activeLesson.topic} ders videosunu oynat`}
              >
                <img
                  src={thumbUrl}
                  alt={activeLesson.topic}
                  loading="lazy"
                  className="w-full h-full object-cover opacity-85 group-hover:opacity-95 transition-opacity"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-black/20" />
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-4 text-center text-white">
                  <span className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#c1272d] group-hover:scale-105 transition-transform shadow-xl flex items-center justify-center">
                    <Play className="w-8 h-8 sm:w-9 sm:h-9 fill-current ml-1" />
                  </span>
                  <span className="text-xs sm:text-sm font-bold px-3 py-1 rounded-full bg-black/55">
                    Dersi İzlemek İçin Dokunun ({activeLesson.duration})
                  </span>
                </div>
              </button>
            )}
          </div>

          <div className="p-4 sm:p-5 space-y-3.5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider opacity-70">
                  <span>
                    {activeLesson.week === 0
                      ? 'Tanıtım'
                      : `${activeLesson.kur}. Kur · ${activeLesson.week}. Hafta`}
                  </span>
                  <span>·</span>
                  <span>Süre: {activeLesson.duration}</span>
                </div>
                <h2 className="font-serif text-lg sm:text-xl font-bold leading-snug">
                  {activeLesson.week === 0
                    ? activeLesson.topic
                    : `${activeLesson.week}. Hafta: ${activeLesson.topic}`}
                </h2>
              </div>

              {activeLesson.week > 0 && (
                <button
                  type="button"
                  onClick={() => toggleWatched(activeLesson.id)}
                  className={`min-h-[38px] px-3.5 rounded-xl border text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors ${
                    watched[activeLesson.id]
                      ? 'border-emerald-600 bg-emerald-600 text-white'
                      : 'kindle-btn-secondary'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{watched[activeLesson.id] ? 'İzlendi' : 'İzlendi İşaretle'}</span>
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-current/10">
              <div className="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={activeWeekIdx <= 0}
                  onClick={() => {
                    if (activeWeekIdx > 0) {
                      selectLesson(allLessons[activeWeekIdx - 1], playerActive);
                    }
                  }}
                  className="min-h-[38px] px-3 rounded-xl border kindle-btn-secondary text-xs font-bold inline-flex items-center gap-1 disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4 shrink-0" />
                  <span>Önceki Hafta</span>
                </button>

                <button
                  type="button"
                  disabled={
                    activeWeekIdx < 0 || activeWeekIdx >= allLessons.length - 1
                  }
                  onClick={() => {
                    if (
                      activeWeekIdx >= 0 &&
                      activeWeekIdx < allLessons.length - 1
                    ) {
                      selectLesson(allLessons[activeWeekIdx + 1], playerActive);
                    }
                  }}
                  className="min-h-[38px] px-3 rounded-xl border kindle-btn-primary text-xs font-bold inline-flex items-center gap-1 disabled:opacity-40 cursor-pointer"
                >
                  <span>Sonraki Hafta</span>
                  <ChevronRight className="w-4 h-4 shrink-0" />
                </button>
              </div>

              <div className="inline-flex flex-wrap items-center gap-1.5">
                {activeNote?.sourcePdfUrl && (
                  <button
                    type="button"
                    onClick={() => setShowPdf((prev) => !prev)}
                    className={`min-h-[38px] px-3 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                      showPdf ? 'kindle-btn-active' : 'kindle-btn-secondary'
                    }`}
                  >
                    <FileText className="w-3.5 h-3.5 shrink-0" />
                    <span>{showPdf ? 'PDF Gizle' : 'Konu PDF'}</span>
                  </button>
                )}
                <a
                  href={watchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[38px] px-3 rounded-xl border kindle-btn-secondary text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <span>YouTube&apos;da Aç</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                </a>
              </div>
            </div>

            {activeNote?.sourcePdfUrl && showPdf && (() => {
              const base = import.meta.env.BASE_URL || '/';
              const normalizedBase = base.endsWith('/') ? base.slice(0, -1) : base;
              const resolvedPdfUrl = activeNote.sourcePdfUrl.startsWith('/')
                ? `${normalizedBase}${activeNote.sourcePdfUrl}`
                : activeNote.sourcePdfUrl;
              return (
                <div className="pt-2 border-t border-current/10 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-mono font-bold uppercase tracking-wider opacity-70">
                      {activeNote.sourcePdfLabel || `${activeLesson.week}. Hafta Konu PDF`}
                    </span>
                    <a
                      href={resolvedPdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-bold underline inline-flex items-center gap-1"
                    >
                      <span>Yeni Sekmede Aç</span>
                      <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                  </div>
                  <div className="rounded-xl border border-current/20 overflow-hidden bg-white">
                    <iframe
                      src={resolvedPdfUrl}
                      title={activeNote.sourcePdfLabel || `${activeLesson.week}. Hafta Konu PDF`}
                      className="w-full h-[520px] border-0"
                    />
                  </div>
                </div>
              );
            })()}

            {activeNote && (
              <div className="pt-3.5 border-t border-current/10 space-y-3">
                <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider opacity-70">
                  <BookOpen className="w-3.5 h-3.5 shrink-0" />
                  <span>Konu Özeti ve Örnek Bilgi</span>
                </div>

                <p className="font-serif text-sm leading-relaxed opacity-90">
                  {activeNote.summary}
                </p>

                <div className="rounded-xl border border-current/15 bg-current/[0.04] px-3.5 py-2.5 space-y-1">
                  <div className="text-[10px] font-mono font-bold uppercase tracking-wider opacity-65">
                    Temel Kalıp / İpucu
                  </div>
                  <div className="font-mono text-xs sm:text-[13px] font-bold leading-snug">
                    {activeNote.rule}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-[11px] font-mono font-bold uppercase tracking-wider opacity-65">
                    Örnek Cümleler
                  </div>
                  <ul className="space-y-2">
                    {activeNote.examples.map((ex, idx) => (
                      <li
                        key={`${activeLesson.id}-ex-${idx}`}
                        className="rounded-xl border border-current/10 bg-current/[0.02] px-3 py-2 flex items-start gap-2.5"
                      >
                        <span className="w-5 h-5 mt-0.5 rounded-md border border-current/15 font-mono text-[11px] font-bold flex items-center justify-center shrink-0 opacity-75">
                          {idx + 1}
                        </span>
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <div className="font-serif text-sm font-bold leading-snug">
                            {ex.en}
                          </div>
                          <div className="font-serif text-xs sm:text-sm opacity-75 leading-snug">
                            {ex.tr}
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

                {activeNote.rules && activeNote.rules.length > 0 && (
                  <div className="space-y-2 pt-1">
                    <div className="text-[11px] font-mono font-bold uppercase tracking-wider opacity-65">
                      Ders Kuralları ve Notlar
                    </div>
                    <ul className="space-y-2">
                      {activeNote.rules.map((item) => (
                        <li
                          key={`${activeLesson.id}-rule-${item.code}`}
                          className="rounded-xl border border-current/12 bg-current/[0.025] px-3 py-2.5 space-y-1"
                        >
                          <div className="flex items-center gap-2">
                            <span className="px-1.5 py-0.5 rounded-md border border-current/20 bg-current/[0.05] font-mono text-[10px] font-bold">
                              {item.code}
                            </span>
                            <span className="font-serif text-xs sm:text-sm font-bold leading-snug">
                              {item.title}
                            </span>
                          </div>
                          <p className="font-serif text-xs sm:text-[13px] leading-relaxed opacity-85">
                            {item.detail}
                          </p>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {activeNote.exercises && activeNote.exercises.length > 0 && (
                  <div className="space-y-2 pt-1">
                    <div className="text-[11px] font-mono font-bold uppercase tracking-wider opacity-65">
                      Aşağıdaki Cümleleri Kurunuz (Alıştırmalar)
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {activeNote.exercises.map((ex, idx) => (
                        <div
                          key={`${activeLesson.id}-drill-${idx}`}
                          className="rounded-xl border border-current/12 bg-current/[0.02] px-3 py-2 space-y-0.5"
                        >
                          <div className="font-serif text-xs opacity-75">{ex.tr}</div>
                          <div className="font-serif text-sm font-bold text-teal-800 dark:text-teal-300">
                            {ex.en}
                          </div>
                          {ex.note && (
                            <div className="font-mono text-[10px] opacity-60">{ex.note}</div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>

        {/* Right: Filter + Search + 50-Week Curriculum List */}
        <section className="lg:col-span-5 kindle-page rounded-2xl border p-3.5 sm:p-4 space-y-3">
          {/* Search Input */}
          <div className="relative">
            <Search className="w-4 h-4 opacity-50 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Hafta veya konu ara (ör. 12, edilgen, şart)..."
              className="w-full min-h-[40px] pl-9 pr-9 py-1.5 rounded-xl border border-slate-300 bg-white text-slate-900 font-serif text-xs sm:text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-700"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Aramayı temizle"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg opacity-60 hover:opacity-100 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Filter Strip */}
          <div className="flex flex-wrap items-center gap-1">
            {(
              isArabic
                ? ([
                    { id: 'kur-1', label: '1. Kur (1–25)' },
                    { id: 'kur-2', label: `2. Kur (26–${allLessons.length})` },
                    { id: 'tumu', label: `Tümü (${allLessons.length})` },
                    { id: 'kalan', label: `Kalan (${allLessons.length - stats.totalDone})` },
                    { id: 'tamamlanan', label: `Biten (${stats.totalDone})` },
                  ] as { id: WeekFilter; label: string }[])
                : ([
                    { id: 'kur-1', label: '1. Kur (1–25)' },
                    { id: 'kur-2', label: '2. Kur (26–50)' },
                    { id: 'tumu', label: 'Tümü (50)' },
                    { id: 'kalan', label: `Kalan (${allLessons.length - stats.totalDone})` },
                    { id: 'tamamlanan', label: `Biten (${stats.totalDone})` },
                  ] as { id: WeekFilter; label: string }[])
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={`min-h-[32px] px-2.5 rounded-lg border text-[11px] font-bold transition-colors cursor-pointer ${
                  filter === f.id ? 'kindle-btn-active' : 'kindle-btn-secondary'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Scrollable Lesson List */}
          <div className="space-y-1.5 max-h-[540px] overflow-y-auto pr-1">
            {filteredLessons.length === 0 ? (
              <p className="font-serif text-xs sm:text-sm opacity-70 text-center py-6">
                Aramanıza uygun haftalık ders bulunamadı.
              </p>
            ) : (
              filteredLessons.map((lesson) => {
                const isSelected = activeLesson.id === lesson.id;
                const isDone = Boolean(watched[lesson.id]);
                return (
                  <div
                    key={lesson.id}
                    className={`rounded-xl border transition-colors flex items-center gap-2 p-2 ${
                      isSelected ? 'kindle-btn-active' : 'kindle-btn-secondary'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => selectLesson(lesson, true)}
                      className="flex-1 min-w-0 text-left flex items-center gap-2.5 cursor-pointer"
                    >
                      <span
                        className={`w-8 h-8 rounded-lg font-mono text-xs font-bold flex items-center justify-center shrink-0 border ${
                          isDone
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : isSelected
                            ? 'border-current/30 bg-current/10'
                            : 'border-current/15'
                        }`}
                      >
                        {lesson.week}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="font-serif text-xs sm:text-sm font-bold leading-snug truncate">
                          {lesson.topic}
                        </div>
                        <div className="text-[11px] font-mono opacity-70 flex items-center gap-1.5">
                          <span>{lesson.kur}. Kur</span>
                          <span>·</span>
                          <span>{lesson.duration}</span>
                        </div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleWatched(lesson.id)}
                      aria-label={
                        isDone
                          ? `${lesson.week}. hafta izlendi işaretini kaldır`
                          : `${lesson.week}. haftayı izlendi işaretle`
                      }
                      title={isDone ? 'İzlendi' : 'İzlendi işaretle'}
                      className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                        isDone
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'border-current/20 opacity-70 hover:opacity-100'
                      }`}
                    >
                      <Check className="w-4 h-4" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
