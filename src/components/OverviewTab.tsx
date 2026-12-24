import { useEffect, useMemo, useRef, useState } from 'react';
import type { TouchEvent } from 'react';
import {
  BookOpen,
  Calendar,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Newspaper,
  Pause,
  Play,
} from './Icons';
import type {
  AppTab,
  BursaEventItem,
  BursaPulseData,
  DishRecipe,
  MarketRates,
  NewsItem,
  PrayerTimesResponse,
} from '../types';
import {
  computePrayerCountdown,
  formatRelativeTimeTr,
  formatTimeShort,
  isSafeHttpUrl,
} from '../utils/formatters';
import type { CommodityTopicSelection } from '../utils/commodities';
import { fetchApiJson } from '../utils/api';
import { PWAInstallButton } from './PWAInstallButton';
import { getContextualNewsFallback, resolveNewsImage } from '../utils/newsImages';

interface OverviewTabProps {
  allNews: NewsItem[];
  europeNews: NewsItem[];
  emlakNews: NewsItem[];
  countryNews: NewsItem[];
  agencies: string[];
  newsLoading: boolean;
  bursaData: BursaPulseData | null;
  bursaLoading: boolean;
  markets: MarketRates | null;
  marketsLoading: boolean;
  prayer: PrayerTimesResponse | null;
  prayerLoading: boolean;
  prayerNotifyEnabled: boolean;
  onTogglePrayerNotifications: () => void;
  now: Date;
  lastUpdatedAt: string;
  onNavigate: (tab: AppTab) => void;
  onSelectNews: (item: NewsItem) => void;
  onOpenReader?: (item: NewsItem) => void;
  onSelectDish: (dish: DishRecipe) => void;
  onSelectCommodity: (commodity: CommodityTopicSelection) => void;
}

type OverviewFeedCategory = 'tumu' | 'avrupa' | 'emlak' | 'ulkeler' | 'bursa';

interface ExpandedCacheEntry {
  summary?: string;
  imageUrl?: string;
}

const expandedSummaryCache = new Map<string, ExpandedCacheEntry>();

export function OverviewTab({
  allNews,
  europeNews,
  emlakNews,
  countryNews,
  newsLoading,
  bursaData,
  bursaLoading,
  prayer,
  now,
  lastUpdatedAt,
  onSelectNews,
  onOpenReader,
}: OverviewTabProps) {
  const [category, setCategory] = useState<OverviewFeedCategory>('tumu');
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [autoPlay, setAutoPlay] = useState<boolean>(true);
  const [failedImgKey, setFailedImgKey] = useState<string | null>(null);
  const [expandedText, setExpandedText] = useState<string | null>(null);
  const [expandedImgUrl, setExpandedImgUrl] = useState<string | undefined>(undefined);
  const [expanding, setExpanding] = useState<boolean>(false);

  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);
  const summaryScrollRef = useRef<HTMLDivElement | null>(null);

  const bursaStreamItems: BursaEventItem[] = useMemo(() => {
    if (bursaData?.stream && bursaData.stream.length > 0) return bursaData.stream;
    return [
      ...(bursaData?.news ?? []),
      ...(bursaData?.events ?? []),
      ...(bursaData?.theaters ?? []),
    ];
  }, [bursaData]);

  const feedMap = useMemo<Record<OverviewFeedCategory, (NewsItem | BursaEventItem)[]>>(
    () => ({
      tumu: allNews.length > 0 ? allNews : europeNews,
      avrupa: europeNews,
      emlak: emlakNews,
      ulkeler: countryNews,
      bursa: bursaStreamItems,
    }),
    [allNews, europeNews, emlakNews, countryNews, bursaStreamItems]
  );

  const items = feedMap[category];
  const isLoading = category === 'bursa' ? bursaLoading && items.length === 0 : newsLoading && items.length === 0;

  useEffect(() => {
    setActiveIndex(0);
  }, [category]);

  useEffect(() => {
    if (items.length === 0) return;
    if (activeIndex >= items.length) {
      setActiveIndex(0);
    }
  }, [items.length, activeIndex]);

  useEffect(() => {
    if (!autoPlay || items.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % items.length);
    }, 12_000);
    return () => window.clearInterval(timer);
  }, [autoPlay, items.length, activeIndex, category]);

  const currentItem = (items[activeIndex] ?? null) as BursaEventItem | null;

  useEffect(() => {
    if (summaryScrollRef.current) {
      summaryScrollRef.current.scrollTop = 0;
    }
  }, [currentItem?.id]);

  // Aktif haberin özetini açık ekranda en kapsamlı haliyle göstermek için detay varsa otomatik genişlet
  useEffect(() => {
    setExpandedText(null);
    setExpandedImgUrl(undefined);
    setExpanding(false);

    if (!currentItem || !isSafeHttpUrl(currentItem.link)) return;

    const cached = expandedSummaryCache.get(currentItem.id);
    if (cached) {
      if (cached.summary && cached.summary.length > currentItem.summary.length) {
        setExpandedText(cached.summary);
      }
      if (cached.imageUrl) {
        setExpandedImgUrl(cached.imageUrl);
      }
      return;
    }

    if (currentItem.summary.length >= 480 && currentItem.imageUrl) return;

    let cancelled = false;
    setExpanding(true);
    fetchApiJson<{ expandedSummary?: string | null; article?: { imageUrl?: string } | null }>(
      `/api/news/detail?url=${encodeURIComponent(currentItem.link)}`,
      6500
    )
      .then((data) => {
        if (cancelled) return;
        const entry: ExpandedCacheEntry = {
          summary:
            data?.expandedSummary && data.expandedSummary.length > currentItem.summary.length
              ? data.expandedSummary
              : undefined,
          imageUrl: data?.article?.imageUrl || undefined,
        };
        expandedSummaryCache.set(currentItem.id, entry);
        if (entry.summary) setExpandedText(entry.summary);
        if (entry.imageUrl) setExpandedImgUrl(entry.imageUrl);
      })
      .catch(() => {
        // Statik modda mevcut RSS özeti doğrudan açık gösterilmeye devam eder
      })
      .finally(() => {
        if (!cancelled) setExpanding(false);
      });

    return () => {
      cancelled = true;
    };
  }, [currentItem]);

  const handlePrev = () => {
    if (items.length <= 1) return;
    setActiveIndex((prev) => (prev - 1 + items.length) % items.length);
  };

  const handleNext = () => {
    if (items.length <= 1) return;
    setActiveIndex((prev) => (prev + 1) % items.length);
  };

  const handleTouchStart = (e: TouchEvent<HTMLElement>) => {
    if (e.touches.length === 1) {
      touchStartXRef.current = e.touches[0].clientX;
      touchStartYRef.current = e.touches[0].clientY;
    }
  };

  const handleTouchEnd = (e: TouchEvent<HTMLElement>) => {
    if (
      touchStartXRef.current === null ||
      touchStartYRef.current === null ||
      e.changedTouches.length === 0
    ) {
      return;
    }
    const dx = e.changedTouches[0].clientX - touchStartXRef.current;
    const dy = e.changedTouches[0].clientY - touchStartYRef.current;
    touchStartXRef.current = null;
    touchStartYRef.current = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx < 0) {
        handleNext();
      } else {
        handlePrev();
      }
    }
  };

  const prayerState = prayer ? computePrayerCountdown(prayer.timings, prayer.timezone, now) : null;
  const dateLabel = prayerState
    ? prayerState.miladiDateTr
    : new Intl.DateTimeFormat('tr-TR', {
        day: 'numeric',
        month: 'short',
        weekday: 'short',
      }).format(now);

  const imgKey = currentItem
    ? `${currentItem.id}:${expandedImgUrl || currentItem.imageUrl || ''}`
    : '';
  const imgFailed = Boolean(currentItem && failedImgKey === imgKey);
  const resolvedImage = currentItem
    ? resolveNewsImage(currentItem, imgFailed, expandedImgUrl)
    : getContextualNewsFallback({
        title: 'Günün Özeti',
        summary: '',
        region: 'avrupa',
        regionLabel: 'Günün Özeti',
        source: 'Avrupa Pusula',
      });

  const displaySummary = currentItem ? expandedText || currentItem.summary || currentItem.title : '';
  const summaryParagraphs = useMemo(
    () =>
      displaySummary
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean),
    [displaySummary]
  );

  const categoryTabs: { id: OverviewFeedCategory; label: string; count: number }[] = [
    { id: 'tumu', label: 'Tümü', count: feedMap.tumu.length },
    { id: 'avrupa', label: 'Avrupa', count: feedMap.avrupa.length },
    { id: 'emlak', label: 'Emlak', count: feedMap.emlak.length },
    { id: 'ulkeler', label: 'Ülkeler', count: feedMap.ulkeler.length },
    { id: 'bursa', label: 'Bursa', count: feedMap.bursa.length },
  ];

  const handleOpenCurrentSource = () => {
    if (!currentItem) return;
    if (onOpenReader && isSafeHttpUrl(currentItem.link)) {
      onOpenReader(currentItem);
    } else {
      onSelectNews(currentItem);
    }
  };

  return (
    <div className="h-full min-h-0 flex flex-col gap-2 overflow-hidden">
      {/* Compact Single-Row Title + Category Switcher */}
      <div className="shrink-0 flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2 min-w-0">
          <div className="flex items-baseline gap-2 min-w-0">
            <h1 className="font-display text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50 whitespace-nowrap">
              Günün Özeti
            </h1>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              {dateLabel}
              {bursaData?.info.weather ? ` · Bursa ${bursaData.info.weather.temperature}°C` : ''}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {items.length > 0 && (
              <span className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono tabular-nums text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                {activeIndex + 1}/{items.length}
              </span>
            )}
            <button
              type="button"
              onClick={() => setAutoPlay((prev) => !prev)}
              aria-label={autoPlay ? 'Otomatik akışı duraklat' : 'Otomatik akışı başlat'}
              title={autoPlay ? 'Otomatik akışı duraklat (12 sn)' : 'Otomatik akışı başlat'}
              className={`h-7 px-2 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1 transition-colors ${
                autoPlay
                  ? 'border-teal-300 dark:border-teal-700 bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300'
              }`}
            >
              {autoPlay ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
              <span className="hidden sm:inline">{autoPlay ? 'Akış' : 'Durdu'}</span>
            </button>
            <div className="hidden md:block">
              <PWAInstallButton />
            </div>
          </div>
        </div>

        {/* Category Tabs */}
        <div
          role="tablist"
          aria-label="Haber kategorileri"
          className="flex items-center gap-1 overflow-x-auto no-scrollbar"
        >
          {categoryTabs.map((tab) => {
            const active = category === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(tab.id)}
                className={`h-7 px-2.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors inline-flex items-center gap-1 ${
                  active
                    ? 'bg-teal-700 text-white dark:bg-teal-600 shadow-2xs'
                    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <span>{tab.label}</span>
                {tab.count > 0 && (
                  <span
                    className={`font-mono text-[10px] ${
                      active ? 'text-teal-100' : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
          <span className="ml-auto hidden sm:inline font-mono tabular-nums text-[10px] text-slate-400 dark:text-slate-500 whitespace-nowrap pl-2">
            {formatTimeShort(lastUpdatedAt)}
          </span>
        </div>
      </div>

      {/* Main Single-Screen News Stage */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-3 overflow-hidden">
        {/* Active News Card with Open Summary */}
        <section
          aria-label="Günün Haber Özeti"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="lg:col-span-8 h-full min-h-0 flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs"
        >
          {isLoading ? (
            <div className="flex-1 min-h-0 flex flex-col animate-pulse">
              <div className="h-36 sm:h-44 bg-slate-200 dark:bg-slate-800 shrink-0" />
              <div className="p-4 space-y-3 flex-1">
                <div className="h-4 w-36 bg-slate-200 dark:bg-slate-800 rounded" />
                <div className="h-6 w-5/6 bg-slate-200 dark:bg-slate-800 rounded" />
                <div className="h-4 w-full bg-slate-200 dark:bg-slate-800 rounded" />
                <div className="h-4 w-full bg-slate-200 dark:bg-slate-800 rounded" />
                <div className="h-4 w-3/4 bg-slate-200 dark:bg-slate-800 rounded" />
              </div>
            </div>
          ) : currentItem ? (
            <>
              {/* Hero Image Strip */}
              <div className="relative h-32 sm:h-44 md:h-48 shrink-0 bg-slate-900 overflow-hidden select-none">
                <img
                  key={`${currentItem.id}-${resolvedImage}`}
                  src={resolvedImage}
                  alt={currentItem.title}
                  referrerPolicy="no-referrer"
                  onError={() => {
                    if (!imgFailed) setFailedImgKey(imgKey);
                  }}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-slate-950/15 pointer-events-none" />

                {/* Floating Prev / Next Chevrons on Image */}
                {items.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={handlePrev}
                      aria-label="Önceki haber"
                      className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-slate-950/55 hover:bg-slate-950/80 text-white flex items-center justify-center transition-colors backdrop-blur-xs"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={handleNext}
                      aria-label="Sonraki haber"
                      className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-slate-950/55 hover:bg-slate-950/80 text-white flex items-center justify-center transition-colors backdrop-blur-xs"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </>
                )}

                {/* Meta Overlay */}
                <div className="absolute bottom-2 left-3 right-3 flex items-center justify-between gap-2 text-[11px] text-white/95">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="px-2 py-0.5 rounded-md bg-teal-600/90 text-white font-semibold shrink-0">
                      {currentItem.categoryTag || currentItem.regionLabel}
                    </span>
                    <span className="font-medium truncate">{currentItem.source}</span>
                  </div>
                  <span className="font-mono text-white/85 shrink-0">
                    {formatRelativeTimeTr(currentItem.publishedAt)}
                  </span>
                </div>
              </div>

              {/* Open Expanded Summary Reading Area */}
              <div
                ref={summaryScrollRef}
                className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 sm:px-5 py-3.5 space-y-2.5"
              >
                <h2 className="font-display text-[17px] sm:text-xl font-bold leading-snug text-slate-900 dark:text-slate-50 [text-wrap:balance]">
                  {currentItem.title}
                </h2>

                {(currentItem.dateText || currentItem.venue) && (
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-teal-800 dark:text-teal-300">
                    {currentItem.dateText && (
                      <span className="inline-flex items-center gap-1 font-medium">
                        <Calendar className="w-3.5 h-3.5 shrink-0" />
                        <span>{currentItem.dateText}</span>
                      </span>
                    )}
                    {currentItem.venue && (
                      <span className="inline-flex items-center gap-1 font-medium">
                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                        <span>{currentItem.venue}</span>
                      </span>
                    )}
                  </div>
                )}

                <div className="space-y-2.5 pt-0.5">
                  {summaryParagraphs.map((paragraph, idx) => (
                    <p
                      key={idx}
                      className="text-[14.5px] sm:text-[15px] leading-relaxed text-slate-700 dark:text-slate-200"
                    >
                      {paragraph}
                    </p>
                  ))}
                  {expanding && (
                    <p className="text-[11px] text-slate-400 dark:text-slate-500">
                      Haber özeti genişletiliyor...
                    </p>
                  )}
                </div>
              </div>

              {/* Compact Bottom Action Bar */}
              <div className="shrink-0 px-3 sm:px-4 py-2 border-t border-slate-100 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/90 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handlePrev}
                    disabled={items.length <= 1}
                    className="h-9 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-40 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1 transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Önceki</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    disabled={items.length <= 1}
                    className="h-9 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-40 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1 transition-colors"
                  >
                    <span>Sonraki</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleOpenCurrentSource}
                  className="h-9 px-3.5 rounded-xl bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  <BookOpen className="w-3.5 h-3.5 shrink-0" />
                  <span>Haberi Aç</span>
                </button>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-sm text-slate-500 dark:text-slate-400 gap-2">
              <Newspaper className="w-6 h-6 text-slate-400" />
              <p>Bu bölümdeki haberler güncelleniyor.</p>
            </div>
          )}
        </section>

        {/* Desktop Side Headline List (Fits Inside the Same Single Viewport) */}
        <aside
          aria-label="Haber Başlıkları"
          className="hidden lg:flex lg:col-span-4 h-full min-h-0 flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs"
        >
          <div className="shrink-0 px-3.5 py-2.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
              Başlık Akışı
            </span>
            <span className="font-mono text-[11px] text-slate-400 dark:text-slate-500">
              {items.length} haber
            </span>
          </div>
          <div className="flex-1 min-h-0 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80">
            {items.map((item, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`w-full text-left px-3.5 py-2.5 transition-colors block ${
                    isSelected
                      ? 'bg-teal-50/90 dark:bg-teal-950/50 border-l-2 border-teal-600 dark:border-teal-400'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <p className="text-[10.5px] text-slate-500 dark:text-slate-400 flex items-center justify-between gap-2">
                    <span className="font-semibold text-teal-700 dark:text-teal-400 truncate">
                      {item.source}
                    </span>
                    <span className="shrink-0 font-mono">
                      {formatRelativeTimeTr(item.publishedAt)}
                    </span>
                  </p>
                  <p
                    className={`text-xs leading-snug mt-0.5 line-clamp-2 ${
                      isSelected
                        ? 'font-bold text-slate-900 dark:text-slate-50'
                        : 'font-medium text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {item.title}
                  </p>
                </button>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
}
