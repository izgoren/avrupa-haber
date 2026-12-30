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
  RefreshCw,
  Volume2,
  VolumeX,
} from './Icons';
import type {
  AppTab,
  BursaEventItem,
  BursaPulseData,
  DishRecipe,
  MarketRates,
  NewsItem,
  PrayerTimesResponse,
  UsRegionalNewsItem,
} from '../types';
import {
  computePrayerCountdown,
  formatRelativeTimeTr,
  isSafeHttpUrl,
} from '../utils/formatters';
import type { CommodityTopicSelection } from '../utils/commodities';
import { fetchExpandedNewsDetail } from '../utils/api';
import { PWAInstallButton } from './PWAInstallButton';
import { getContextualNewsFallback, resolveNewsImage } from '../utils/newsImages';

interface OverviewTabProps {
  allNews: NewsItem[];
  europeNews: NewsItem[];
  emlakNews: NewsItem[];
  countryNews: NewsItem[];
  agencies: string[];
  newsLoading: boolean;
  onRefreshNews?: () => void;
  usNews: UsRegionalNewsItem[];
  usNewsLoading: boolean;
  onRefreshUsNews: () => void;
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

interface ExpandedCacheEntry {
  summary?: string;
  imageUrl?: string;
}

type FlowNewsItem = NewsItem | BursaEventItem | UsRegionalNewsItem;

function isUsRegionalNewsItem(item: FlowNewsItem | null | undefined): item is UsRegionalNewsItem {
  return Boolean(item && 'titleEn' in item && 'titleTr' in item && 'usRegionLabel' in item);
}

const expandedSummaryCache = new Map<string, ExpandedCacheEntry>();

export function OverviewTab({
  allNews,
  europeNews,
  newsLoading,
  onRefreshNews,
  usNews,
  usNewsLoading,
  bursaData,
  prayer,
  now,
  onSelectNews,
  onOpenReader,
}: OverviewTabProps) {
  const [activeItemId, setActiveItemId] = useState<string | null>(null);
  const [autoPlay, setAutoPlay] = useState<boolean>(false);
  const [failedImgKey, setFailedImgKey] = useState<string | null>(null);
  const [expandedText, setExpandedText] = useState<string | null>(null);
  const [expandedImgUrl, setExpandedImgUrl] = useState<string | undefined>(undefined);
  const [expanding, setExpanding] = useState<boolean>(false);
  const [speakingFlowId, setSpeakingFlowId] = useState<string | null>(null);

  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);
  const summaryScrollRef = useRef<HTMLDivElement | null>(null);

  const gundemItems = useMemo<(NewsItem | BursaEventItem)[]>(
    () => (allNews.length > 0 ? allNews : europeNews),
    [allNews, europeNews]
  );

  // ABD Ekonomi & Yerel Haberler doğrudan tek akış ekranına entegre edilir
  const items = useMemo<FlowNewsItem[]>(() => {
    if (usNews.length === 0) return gundemItems;
    if (gundemItems.length === 0) return usNews;

    const merged: FlowNewsItem[] = [];
    const maxLen = Math.max(gundemItems.length, usNews.length);
    for (let i = 0; i < maxLen; i++) {
      if (i < gundemItems.length) merged.push(gundemItems[i]);
      if (i < usNews.length) merged.push(usNews[i]);
    }
    return merged;
  }, [gundemItems, usNews]);

  const isLoading = newsLoading && usNewsLoading && items.length === 0;

  // Okunan haberi ID üzerinden türet: arka plan yenilemelerinde haber değişmez, useEffect döngüsü oluşmaz
  const activeIndex = useMemo(() => {
    if (items.length === 0) return 0;
    if (activeItemId) {
      const found = items.findIndex((item) => item.id === activeItemId);
      if (found !== -1) return found;
    }
    return 0;
  }, [items, activeItemId]);

  const currentItem = (items[activeIndex] ?? null) as FlowNewsItem | null;
  const currentUsItem = isUsRegionalNewsItem(currentItem) ? currentItem : null;
  const currentBursaItem = !currentUsItem ? (currentItem as BursaEventItem | null) : null;
  const currentItemId = currentItem?.id ?? null;
  const currentItemLink = currentItem?.link ?? '';
  const currentItemSummary = currentItem?.summary ?? '';
  const currentItemImageUrl = currentItem?.imageUrl;

  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState !== 'visible') {
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
          try {
            window.speechSynthesis.cancel();
          } catch {
            // ignore
          }
        }
        setSpeakingFlowId(null);
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window && speakingFlowId) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
      setSpeakingFlowId(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentItemId]);

  useEffect(() => {
    if (!autoPlay || items.length <= 1) return;
    let timer: number | null = null;

    const startAuto = () => {
      if (timer !== null) window.clearInterval(timer);
      if (document.visibilityState !== 'visible') {
        timer = null;
        return;
      }
      timer = window.setInterval(() => {
        if (document.visibilityState !== 'visible') return;
        setActiveItemId((prevId) => {
          const curIdx = prevId ? items.findIndex((item) => item.id === prevId) : 0;
          const safeIdx = curIdx >= 0 ? curIdx : 0;
          const nextItem = items[(safeIdx + 1) % items.length];
          return nextItem ? nextItem.id : null;
        });
      }, 12_000);
    };

    startAuto();
    const onVisibility = () => {
      if (document.visibilityState !== 'visible') {
        if (timer !== null) {
          window.clearInterval(timer);
          timer = null;
        }
      } else {
        startAuto();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      if (timer !== null) window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [autoPlay, items]);

  useEffect(() => {
    if (summaryScrollRef.current) {
      summaryScrollRef.current.scrollTop = 0;
    }
  }, [currentItemId]);

  // Aktif haberin özetini açık ekranda en kapsamlı haliyle göstermek için detay varsa yalnızca ön planda genişlet
  useEffect(() => {
    setExpandedText(null);
    setExpandedImgUrl(undefined);
    setExpanding(false);

    if (!currentItemId || !isSafeHttpUrl(currentItemLink)) return;
    if (typeof document !== 'undefined' && document.visibilityState !== 'visible') return;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (conn?.saveData) return;

    const cached = expandedSummaryCache.get(currentItemId);
    if (cached) {
      if (!currentUsItem && cached.summary && cached.summary.length > currentItemSummary.length) {
        setExpandedText(cached.summary);
      }
      if (cached.imageUrl) {
        setExpandedImgUrl(cached.imageUrl);
      }
      return;
    }

    // ABD çift dilli haberlerde Türkçe çeviri özeti korunur; yalnızca görsel eksikse OG görsel alınır
    if (currentUsItem && currentItemImageUrl) return;
    if (!currentUsItem && currentItemSummary.length >= 960 && currentItemImageUrl) return;

    let cancelled = false;
    if (!currentUsItem) setExpanding(true);
    fetchExpandedNewsDetail(currentItemLink)
      .then((data) => {
        if (cancelled) return;
        const entry: ExpandedCacheEntry = {
          summary:
            !currentUsItem &&
            data?.expandedSummary &&
            data.expandedSummary.length > currentItemSummary.length
              ? data.expandedSummary
              : undefined,
          imageUrl: data?.article?.imageUrl || undefined,
        };
        expandedSummaryCache.set(currentItemId, entry);
        if (entry.summary) setExpandedText(entry.summary);
        if (entry.imageUrl) setExpandedImgUrl(entry.imageUrl);
      })
      .catch(() => {
        // Mevcut RSS özeti doğrudan açık gösterilmeye devam eder
      })
      .finally(() => {
        if (!cancelled) setExpanding(false);
      });

    return () => {
      cancelled = true;
    };
  }, [currentItemId, currentItemLink, currentItemSummary, currentItemImageUrl, currentUsItem]);

  const handleSpeakCurrentUsEnglish = () => {
    if (!currentUsItem || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      if (speakingFlowId === currentUsItem.id) {
        window.speechSynthesis.cancel();
        setSpeakingFlowId(null);
        return;
      }
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(
        `${currentUsItem.titleEn}. ${currentUsItem.summaryEn}`
      );
      utterance.lang = 'en-US';
      utterance.rate = 0.94;
      utterance.onend = () => setSpeakingFlowId((cur) => (cur === currentUsItem.id ? null : cur));
      utterance.onerror = () => setSpeakingFlowId((cur) => (cur === currentUsItem.id ? null : cur));
      setSpeakingFlowId(currentUsItem.id);
      window.speechSynthesis.speak(utterance);
    } catch {
      setSpeakingFlowId(null);
    }
  };

  const handlePrev = () => {
    if (items.length <= 1) return;
    const prevIdx = (activeIndex - 1 + items.length) % items.length;
    setActiveItemId(items[prevIdx]?.id ?? null);
  };

  const handleNext = () => {
    if (items.length <= 1) return;
    const nextIdx = (activeIndex + 1) % items.length;
    setActiveItemId(items[nextIdx]?.id ?? null);
  };

  const pauseAutoFlowWhileReading = () => {
    if (autoPlay) setAutoPlay(false);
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
      {/* Compact Single-Row Title */}
      <div className="shrink-0 flex items-center justify-between gap-2 min-w-0">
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
          {onRefreshNews && (
            <button
              type="button"
              onClick={() => {
                setActiveItemId(null);
                onRefreshNews();
              }}
              disabled={newsLoading}
              aria-label="Haberleri yenile"
              title="En güncel haberleri şimdi çek"
              className="h-7 px-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 text-[11px] font-semibold inline-flex items-center gap-1 transition-colors disabled:opacity-60"
            >
              <RefreshCw className={`w-3 h-3 ${newsLoading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Yenile</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setAutoPlay((prev) => !prev)}
            aria-label={autoPlay ? 'Otomatik akışı duraklat' : 'Otomatik akışı başlat'}
            title={autoPlay ? 'Otomatik akışı durdur' : 'Otomatik akışı başlat (12 sn)'}
            className={`h-7 px-2 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1 transition-colors ${
              autoPlay
                ? 'border-teal-300 dark:border-teal-700 bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300'
            }`}
          >
            {autoPlay ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            <span className="hidden sm:inline">{autoPlay ? 'Durdur' : 'Akış'}</span>
          </button>
          <div className="hidden md:block">
            <PWAInstallButton />
          </div>
        </div>
      </div>

      {/* Main Single-Screen News Flow Stage */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-3 overflow-hidden">
        {/* Active News Card with Open Summary */}
        <section
          aria-label="Günün Haber Özeti Akış Ekranı"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="lg:col-span-8 h-full min-h-0 flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs"
        >
          {isLoading ? (
            <div className="flex-1 min-h-0 flex flex-col animate-pulse">
              <div className="h-48 sm:h-[264px] md:h-72 bg-slate-200 dark:bg-slate-800 shrink-0" />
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
              <div className="relative h-48 sm:h-[264px] md:h-72 shrink-0 bg-slate-900 overflow-hidden select-none flex items-center justify-center">
                <img
                  key={`${currentItem.id}-${resolvedImage}`}
                  src={resolvedImage}
                  alt={currentItem.title}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={() => {
                    if (!imgFailed) setFailedImgKey(imgKey);
                  }}
                  className="w-full h-full object-cover object-center"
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
                    <span
                      className={`px-2 py-0.5 rounded-md text-white font-semibold shrink-0 ${
                        currentUsItem ? 'bg-indigo-600/95' : 'bg-teal-600/90'
                      }`}
                    >
                      {currentUsItem
                        ? `ABD · ${currentUsItem.usRegionLabel} · ${currentUsItem.topicLabel}`
                        : currentBursaItem?.categoryTag || currentItem.regionLabel}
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
                onPointerDown={pauseAutoFlowWhileReading}
                onWheel={pauseAutoFlowWhileReading}
                onTouchMove={pauseAutoFlowWhileReading}
                className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 sm:px-5 py-3.5 space-y-2.5"
              >
                {currentUsItem ? (
                  <>
                    {/* Turkish Headline & Summary */}
                    <div className="space-y-2">
                      <div className="flex items-start gap-2">
                        <span className="mt-1 px-1.5 py-0.5 rounded text-[10px] font-bold tracking-wide bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200/70 dark:border-rose-800/60 shrink-0">
                          TR
                        </span>
                        <h2 className="font-display text-[17.5px] sm:text-[20px] font-bold tracking-tight leading-[1.28] text-slate-900 dark:text-slate-50 [text-wrap:balance]">
                          {currentUsItem.titleTr}
                        </h2>
                      </div>
                      <p className="font-sans font-normal text-[14.5px] sm:text-[15px] leading-[1.68] text-slate-700 dark:text-slate-200 pl-7">
                        {currentUsItem.summaryTr}
                      </p>
                    </div>

                    {/* English Headline & Summary */}
                    <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/70 p-3 space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2 min-w-0">
                          <span className="mt-0.5 px-1.5 py-0.5 rounded text-[10px] font-bold tracking-wide bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-800/60 shrink-0">
                            EN
                          </span>
                          <h3 className="font-display text-[14px] sm:text-[15px] font-bold tracking-tight leading-snug text-slate-800 dark:text-slate-100">
                            {currentUsItem.titleEn}
                          </h3>
                        </div>
                        <button
                          type="button"
                          onClick={handleSpeakCurrentUsEnglish}
                          aria-label={speakingFlowId === currentUsItem.id ? 'Okumayı durdur' : 'İngilizce dinle'}
                          className={`h-7 px-2 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1 shrink-0 transition-colors ${
                            speakingFlowId === currentUsItem.id
                              ? 'border-teal-400 dark:border-teal-600 bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-200'
                              : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                          }`}
                        >
                          {speakingFlowId === currentUsItem.id ? (
                            <VolumeX className="w-3.5 h-3.5" />
                          ) : (
                            <Volume2 className="w-3.5 h-3.5" />
                          )}
                          <span>{speakingFlowId === currentUsItem.id ? 'Durdur' : 'Dinle'}</span>
                        </button>
                      </div>
                      <p className="font-sans font-light sm:font-normal text-[12.5px] sm:text-[13.5px] leading-[1.65] text-slate-600 dark:text-slate-300 pl-7">
                        {currentUsItem.summaryEn}
                      </p>
                    </div>
                  </>
                ) : (
                  <>
                    <h2 className="font-display text-[18px] sm:text-[21px] font-bold tracking-tight leading-[1.26] text-slate-900 dark:text-slate-50 [text-wrap:balance]">
                      {currentItem.title}
                    </h2>

                    {(currentBursaItem?.dateText || currentBursaItem?.venue) && (
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-teal-800 dark:text-teal-300">
                        {currentBursaItem.dateText && (
                          <span className="inline-flex items-center gap-1 font-medium">
                            <Calendar className="w-3.5 h-3.5 shrink-0" />
                            <span>{currentBursaItem.dateText}</span>
                          </span>
                        )}
                        {currentBursaItem.venue && (
                          <span className="inline-flex items-center gap-1 font-medium">
                            <MapPin className="w-3.5 h-3.5 shrink-0" />
                            <span>{currentBursaItem.venue}</span>
                          </span>
                        )}
                      </div>
                    )}

                    <div className="space-y-2.5 pt-0.5">
                      {summaryParagraphs.map((paragraph, idx) => (
                        <p
                          key={idx}
                          className="font-sans font-normal text-[14.5px] sm:text-[15.5px] leading-[1.7] text-slate-700 dark:text-slate-200"
                        >
                          {paragraph}
                        </p>
                      ))}
                      {expanding && (
                        <p className="font-sans font-light text-[11px] text-slate-400 dark:text-slate-500">
                          Haber özeti genişletiliyor...
                        </p>
                      )}
                    </div>
                  </>
                )}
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
            <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-sm text-slate-500 dark:text-slate-400 gap-3">
              <Newspaper className="w-6 h-6 text-slate-400" />
              <p>Bu bölümdeki haberler güncelleniyor.</p>
              {onRefreshNews && (
                <button
                  type="button"
                  onClick={onRefreshNews}
                  className="h-9 px-4 rounded-xl bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white text-xs font-semibold transition-colors"
                >
                  Haberleri Yenile
                </button>
              )}
            </div>
          )}
        </section>

        {/* Desktop Side Headline List (Unified Gündem + ABD Akışı) */}
        <aside
          aria-label="Başlık Akışı"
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
              const usItem = isUsRegionalNewsItem(item) ? item : null;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveItemId(item.id)}
                  className={`w-full text-left px-3.5 py-2.5 transition-colors block ${
                    isSelected
                      ? 'bg-teal-50/90 dark:bg-teal-950/50 border-l-2 border-teal-600 dark:border-teal-400'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <p className="text-[10.5px] text-slate-500 dark:text-slate-400 flex items-center justify-between gap-2">
                    <span
                      className={`font-semibold truncate ${
                        usItem
                          ? 'text-indigo-700 dark:text-indigo-400'
                          : 'text-teal-700 dark:text-teal-400'
                      }`}
                    >
                      {usItem
                        ? `ABD · ${usItem.usRegionLabel} · ${usItem.topicLabel}`
                        : item.source}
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
                    {usItem ? usItem.titleTr : item.title}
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
