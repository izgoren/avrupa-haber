import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Globe,
  Newspaper,
  RefreshCw,
  Volume2,
  VolumeX,
} from './Icons';
import type {
  NewsItem,
  UsNewsTopic,
  UsRegionalNewsItem,
  UsRegionId,
} from '../types';
import { formatRelativeTimeTr, isSafeHttpUrl } from '../utils/formatters';

type RegionFilter = 'all' | UsRegionId;
type TopicFilter = 'all' | UsNewsTopic;
type LanguageViewMode = 'both' | 'tr' | 'en';

interface UsRegionalNewsSectionProps {
  items: UsRegionalNewsItem[];
  loading: boolean;
  activeItemId?: string | null;
  onRefresh: () => void;
  onSelectForFlow?: (item: UsRegionalNewsItem) => void;
  onSelectNews: (item: NewsItem) => void;
  onOpenReader?: (item: NewsItem) => void;
}

const REGION_OPTIONS: { id: RegionFilter; label: string }[] = [
  { id: 'all', label: 'Tümü' },
  { id: 'brooklyn', label: 'Brooklyn' },
  { id: 'new-jersey', label: 'New Jersey' },
  { id: 'virginia', label: 'Virginia' },
  { id: 'california', label: 'Kaliforniya' },
];

const TOPIC_OPTIONS: { id: TopicFilter; label: string }[] = [
  { id: 'all', label: 'Tümü' },
  { id: 'ekonomi', label: 'Ekonomi' },
  { id: 'yerel', label: 'Yerel Olaylar' },
];

export function UsRegionalNewsSection({
  items,
  loading,
  activeItemId,
  onRefresh,
  onSelectForFlow,
  onSelectNews,
  onOpenReader,
}: UsRegionalNewsSectionProps) {
  const [regionFilter, setRegionFilter] = useState<RegionFilter>('all');
  const [topicFilter, setTopicFilter] = useState<TopicFilter>('all');
  const [langMode, setLangMode] = useState<LanguageViewMode>('both');
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  const regionCounts = useMemo(() => {
    const counts: Record<RegionFilter, number> = {
      all: items.length,
      brooklyn: 0,
      'new-jersey': 0,
      virginia: 0,
      california: 0,
    };
    for (const item of items) {
      if (topicFilter !== 'all' && item.topic !== topicFilter) continue;
      counts[item.usRegion] = (counts[item.usRegion] ?? 0) + 1;
    }
    counts.all =
      topicFilter === 'all'
        ? items.length
        : items.filter((item) => item.topic === topicFilter).length;
    return counts;
  }, [items, topicFilter]);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (regionFilter !== 'all' && item.usRegion !== regionFilter) return false;
      if (topicFilter !== 'all' && item.topic !== topicFilter) return false;
      return true;
    });
  }, [items, regionFilter, topicFilter]);

  const handleSpeakEnglish = (item: UsRegionalNewsItem) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      if (speakingId === item.id) {
        window.speechSynthesis.cancel();
        setSpeakingId(null);
        return;
      }
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(`${item.titleEn}. ${item.summaryEn}`);
      utterance.lang = 'en-US';
      utterance.rate = 0.94;
      utterance.onend = () => setSpeakingId((cur) => (cur === item.id ? null : cur));
      utterance.onerror = () => setSpeakingId((cur) => (cur === item.id ? null : cur));
      setSpeakingId(item.id);
      window.speechSynthesis.speak(utterance);
    } catch {
      setSpeakingId(null);
    }
  };

  const handleOpenArticle = (item: UsRegionalNewsItem) => {
    if (onOpenReader && isSafeHttpUrl(item.link)) {
      onOpenReader(item);
    } else {
      onSelectNews(item);
    }
  };

  return (
    <section
      id="abd-bolge-haberleri"
      aria-label="ABD Ekonomi ve Yerel Haberler (Brooklyn, New Jersey, Virginia, Kaliforniya)"
      className="lg:h-full lg:min-h-0 flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs overflow-hidden"
    >
      {/* Header Bar */}
      <div className="shrink-0 px-3.5 sm:px-4 py-2.5 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-teal-50 dark:bg-teal-950/70 border border-teal-200/80 dark:border-teal-800/70 text-teal-700 dark:text-teal-300 flex items-center justify-center shrink-0">
            <Globe className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h2 className="font-display text-sm sm:text-[15px] font-bold text-slate-900 dark:text-slate-50 leading-tight truncate">
              ABD Ekonomi &amp; Yerel Haberler
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              Brooklyn · New Jersey · Virginia · Kaliforniya
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {/* Language Display Toggle */}
          <div
            role="group"
            aria-label="Dil görünümü"
            className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 p-0.5 text-[11px] font-semibold"
          >
            {(
              [
                { id: 'both', label: 'TR + EN' },
                { id: 'tr', label: 'TR' },
                { id: 'en', label: 'EN' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setLangMode(opt.id)}
                className={`px-2 py-0.5 rounded-md transition-colors whitespace-nowrap ${
                  langMode === opt.id
                    ? 'bg-white dark:bg-slate-900 text-teal-700 dark:text-teal-300 shadow-2xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            aria-label="ABD haberlerini yenile"
            title="ABD haberlerini yenile"
            className="h-7 w-7 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 inline-flex items-center justify-center transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="shrink-0 px-3.5 sm:px-4 py-2 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/35 flex flex-col gap-1.5">
        {/* Regions */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {REGION_OPTIONS.map((opt) => {
            const active = regionFilter === opt.id;
            const count = regionCounts[opt.id] ?? 0;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setRegionFilter(opt.id)}
                className={`h-7 px-2.5 rounded-lg text-[11.5px] font-semibold inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 border ${
                  active
                    ? 'bg-slate-900 dark:bg-teal-600 text-white border-slate-900 dark:border-teal-600'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <span>{opt.label}</span>
                {items.length > 0 && (
                  <span
                    className={`font-mono text-[10px] ${
                      active ? 'text-white/80' : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Topics */}
        <div className="flex items-center gap-1.5">
          {TOPIC_OPTIONS.map((opt) => {
            const active = topicFilter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTopicFilter(opt.id)}
                className={`h-6 px-2.5 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap border ${
                  active
                    ? 'bg-teal-50 dark:bg-teal-950/70 text-teal-800 dark:text-teal-200 border-teal-300 dark:border-teal-700'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* News Cards List */}
      <div className="lg:flex-1 lg:min-h-0 lg:overflow-y-auto overscroll-contain p-3 sm:p-3.5">
        {loading && items.length === 0 ? (
          <div className="space-y-2.5 animate-pulse">
            {[0, 1, 2].map((idx) => (
              <div
                key={idx}
                className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 space-y-2"
              >
                <div className="flex items-center gap-2">
                  <div className="h-4 w-20 bg-slate-200 dark:bg-slate-800 rounded" />
                  <div className="h-4 w-16 bg-slate-200 dark:bg-slate-800 rounded" />
                </div>
                <div className="h-4 w-11/12 bg-slate-200 dark:bg-slate-800 rounded" />
                <div className="h-3.5 w-full bg-slate-200 dark:bg-slate-800 rounded" />
                <div className="h-12 w-full bg-slate-100 dark:bg-slate-800/70 rounded-lg" />
              </div>
            ))}
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="py-8 text-center flex flex-col items-center gap-2 text-slate-500 dark:text-slate-400">
            <Newspaper className="w-5 h-5 text-slate-400" />
            <p className="text-xs">
              {items.length === 0
                ? 'ABD bölge haberleri yüklenemedi. Yenile butonuna dokunarak tekrar deneyebilirsiniz.'
                : 'Seçili bölge ve kategori filtresine uygun haber bulunamadı.'}
            </p>
            {items.length === 0 && (
              <button
                type="button"
                onClick={onRefresh}
                className="mt-1 h-8 px-3 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold transition-colors"
              >
                Tekrar Dene
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredItems.map((item) => {
              const isSpeaking = speakingId === item.id;
              const isEconomy = item.topic === 'ekonomi';
              const isActiveInFlow = activeItemId === item.id;
              return (
                <article
                  key={item.id}
                  onClick={() => onSelectForFlow?.(item)}
                  className={`rounded-xl border transition-colors p-3.5 flex flex-col justify-between gap-2.5 ${
                    onSelectForFlow ? 'cursor-pointer' : ''
                  } ${
                    isActiveInFlow
                      ? 'border-teal-500 dark:border-teal-400 bg-teal-50/45 dark:bg-teal-950/35 ring-1 ring-teal-500/20'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="space-y-2.5">
                    {/* Top Meta */}
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                        <span className="px-2 py-0.5 rounded-md bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-semibold shrink-0">
                          {item.usRegionLabel}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-md font-semibold shrink-0 border ${
                            isEconomy
                              ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-800/70'
                              : 'bg-sky-50 dark:bg-sky-950/50 text-sky-800 dark:text-sky-300 border-sky-200/80 dark:border-sky-800/70'
                          }`}
                        >
                          {item.topicLabel}
                        </span>
                        <span className="text-slate-500 dark:text-slate-400 font-medium truncate">
                          {item.source}
                        </span>
                      </div>
                      <span className="font-mono text-[10.5px] text-slate-400 dark:text-slate-500 shrink-0">
                        {formatRelativeTimeTr(item.publishedAt)}
                      </span>
                    </div>

                    {/* Turkish Block */}
                    {(langMode === 'both' || langMode === 'tr') && (
                      <div className="space-y-1">
                        <div className="flex items-start gap-1.5">
                          <span className="mt-0.5 px-1.5 py-0.5 rounded text-[9.5px] font-bold tracking-wide bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200/70 dark:border-rose-800/60 shrink-0">
                            TR
                          </span>
                          <h3 className="text-[13.5px] sm:text-sm font-bold leading-snug text-slate-900 dark:text-slate-50">
                            {item.titleTr}
                          </h3>
                        </div>
                        <p className="text-xs sm:text-[12.5px] leading-relaxed text-slate-600 dark:text-slate-300 pl-7">
                          {item.summaryTr}
                        </p>
                      </div>
                    )}

                    {/* English Block */}
                    {(langMode === 'both' || langMode === 'en') && (
                      <div
                        className={
                          langMode === 'both'
                            ? 'rounded-lg bg-slate-50 dark:bg-slate-800/55 border border-slate-200/70 dark:border-slate-700/60 px-2.5 py-2 space-y-1'
                            : 'space-y-1'
                        }
                      >
                        <div className="flex items-start gap-1.5">
                          <span className="mt-0.5 px-1.5 py-0.5 rounded text-[9.5px] font-bold tracking-wide bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-800/60 shrink-0">
                            EN
                          </span>
                          <h4
                            className={`leading-snug ${
                              langMode === 'both'
                                ? 'text-xs font-semibold text-slate-800 dark:text-slate-100'
                                : 'text-[13.5px] sm:text-sm font-bold text-slate-900 dark:text-slate-50'
                            }`}
                          >
                            {item.titleEn}
                          </h4>
                        </div>
                        <p
                          className={`leading-relaxed pl-7 ${
                            langMode === 'both'
                              ? 'text-[11.5px] text-slate-600 dark:text-slate-300'
                              : 'text-xs sm:text-[12.5px] text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {item.summaryEn}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Card Footer Actions */}
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSpeakEnglish(item);
                      }}
                      className={`h-7 px-2.5 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1 transition-colors ${
                        isSpeaking
                          ? 'border-teal-400 dark:border-teal-600 bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-200'
                          : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'
                      }`}
                    >
                      {isSpeaking ? (
                        <VolumeX className="w-3.5 h-3.5 shrink-0" />
                      ) : (
                        <Volume2 className="w-3.5 h-3.5 shrink-0" />
                      )}
                      <span>{isSpeaking ? 'Durdur' : 'EN Dinle'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenArticle(item);
                      }}
                      className="h-7 px-2.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-teal-50 dark:hover:bg-teal-950/60 hover:text-teal-800 dark:hover:text-teal-300 text-slate-700 dark:text-slate-200 text-[11px] font-semibold inline-flex items-center gap-1 transition-colors"
                    >
                      <BookOpen className="w-3.5 h-3.5 shrink-0" />
                      <span>Haberi Aç</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
