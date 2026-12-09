import { useEffect, useMemo, useRef, useState } from 'react';
import type { TouchEvent } from 'react';
import {
  ArrowRight,
  Bell,
  BellRing,
  Building2,
  Calendar,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  Coins,
  Globe,
  MapPin,
  Newspaper,
  Theater,
  TrendingDown,
  TrendingUp,
  UtensilsCrossed,
} from './Icons';
import {
  getDailyFeaturedRecipe,
  getDailyFixedMenu,
  getIstanbulDateKey,
} from '../data/turkishCuisine';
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
  formatTry,
  formatUsd,
} from '../utils/formatters';
import {
  buildCommoditySelection,
  computeBuySell,
  SPREAD_BIST,
  SPREAD_CRYPTO,
  SPREAD_FX,
  SPREAD_GOLD_PHYSICAL,
  SPREAD_METAL_SPOT,
  type CommodityTopicSelection,
} from '../utils/commodities';
import { PWAInstallButton } from './PWAInstallButton';
import { resolveDishImage } from '../utils/dishImages';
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
  onSelectDish: (dish: DishRecipe) => void;
  onSelectCommodity: (commodity: CommodityTopicSelection) => void;
}

function NewsRowThumb({ item }: { item: NewsItem }) {
  const [failedId, setFailedId] = useState<string | null>(null);
  const failed = failedId === item.id;
  const src = resolveNewsImage(item, failed);

  return (
    <div className="w-20 h-16 sm:w-24 sm:h-[68px] rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 shrink-0 mt-0.5">
      <img
        key={`${item.id}-${failed ? 'fb' : 'img'}`}
        src={src}
        alt={item.title}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => {
          if (!failed) setFailedId(item.id);
        }}
        className="w-full h-full object-cover"
      />
    </div>
  );
}

export function OverviewTab({
  allNews,
  europeNews,
  emlakNews,
  countryNews,
  agencies,
  newsLoading,
  bursaData,
  bursaLoading,
  markets,
  marketsLoading,
  prayer,
  prayerLoading,
  prayerNotifyEnabled,
  onTogglePrayerNotifications,
  now,
  lastUpdatedAt,
  onNavigate,
  onSelectNews,
  onSelectDish,
  onSelectCommodity,
}: OverviewTabProps) {
  const streamItems = allNews.length > 0 ? allNews : europeNews;
  const bursaStreamItems: BursaEventItem[] =
    bursaData?.stream && bursaData.stream.length > 0
      ? bursaData.stream
      : [
          ...(bursaData?.news ?? []),
          ...(bursaData?.events ?? []),
          ...(bursaData?.theaters ?? []),
        ];

  const [streamIndex, setStreamIndex] = useState<number>(0);
  const [failedStreamId, setFailedStreamId] = useState<string | null>(null);
  const [bursaStreamIndex, setBursaStreamIndex] = useState<number>(0);
  const [failedBursaId, setFailedBursaId] = useState<string | null>(null);
  const [bursaFilter, setBursaFilter] = useState<'tumu' | 'haber' | 'etkinlik' | 'tiyatro' | 'bilgi'>('tumu');
  const [failedDailyDishId, setFailedDailyDishId] = useState<string | null>(null);

  const todayKey = getIstanbulDateKey(now);
  const dailyFeatured = useMemo(() => {
    void todayKey;
    return getDailyFeaturedRecipe(now);
  }, [todayKey, now]);
  const dailyMenu = useMemo(() => {
    void todayKey;
    return getDailyFixedMenu(now);
  }, [todayKey, now]);

  const touchStartXRef = useRef<number | null>(null);
  const suppressImageClickRef = useRef<boolean>(false);
  const bursaTouchStartXRef = useRef<number | null>(null);
  const suppressBursaImageClickRef = useRef<boolean>(false);

  useEffect(() => {
    if (streamItems.length === 0) return;
    if (streamIndex >= streamItems.length) {
      setStreamIndex(0);
    }
  }, [streamItems.length, streamIndex]);

  useEffect(() => {
    if (bursaStreamItems.length === 0) return;
    if (bursaStreamIndex >= bursaStreamItems.length) {
      setBursaStreamIndex(0);
    }
  }, [bursaStreamItems.length, bursaStreamIndex]);

  // 10 saniyede bir tüm haberlerden alınan veriler ile otomatik ilerle
  useEffect(() => {
    if (streamItems.length <= 1) return;
    const timer = window.setInterval(() => {
      setStreamIndex((prev) => (prev + 1) % streamItems.length);
    }, 10_000);
    return () => window.clearInterval(timer);
  }, [streamItems.length, streamIndex]);

  // Bursa akışı da 10 saniyede bir Bursa yerel haberleri, gezi, seminer, tiyatro ve müzikallerle otomatik ilerler
  useEffect(() => {
    if (bursaStreamItems.length <= 1) return;
    const timer = window.setInterval(() => {
      setBursaStreamIndex((prev) => (prev + 1) % bursaStreamItems.length);
    }, 10_000);
    return () => window.clearInterval(timer);
  }, [bursaStreamItems.length, bursaStreamIndex]);

  const currentStreamItem = streamItems[streamIndex] ?? null;
  const currentBursaStreamItem = bursaStreamItems[bursaStreamIndex] ?? null;
  const imgFailed = Boolean(currentStreamItem && failedStreamId === currentStreamItem.id);
  const bursaImgFailed = Boolean(currentBursaStreamItem && failedBursaId === currentBursaStreamItem.id);
  const dailyDishImgFailed = failedDailyDishId === dailyFeatured.dish.id;

  const handlePrevStream = () => {
    if (streamItems.length <= 1) return;
    setStreamIndex((prev) => (prev - 1 + streamItems.length) % streamItems.length);
  };

  const handleNextStream = () => {
    if (streamItems.length <= 1) return;
    setStreamIndex((prev) => (prev + 1) % streamItems.length);
  };

  const handleStreamImageClick = () => {
    if (suppressImageClickRef.current) {
      suppressImageClickRef.current = false;
      return;
    }
    handleNextStream();
  };

  const handleStreamTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 1) {
      touchStartXRef.current = e.touches[0].clientX;
    }
  };

  const handleStreamTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    if (touchStartXRef.current === null || e.changedTouches.length === 0) return;
    const dx = e.changedTouches[0].clientX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(dx) > 40) {
      suppressImageClickRef.current = true;
      window.setTimeout(() => {
        suppressImageClickRef.current = false;
      }, 350);
      e.preventDefault();
      if (dx < 0) {
        handleNextStream();
      } else {
        handlePrevStream();
      }
    }
  };

  const handlePrevBursaStream = () => {
    if (bursaStreamItems.length <= 1) return;
    setBursaStreamIndex((prev) => (prev - 1 + bursaStreamItems.length) % bursaStreamItems.length);
  };

  const handleNextBursaStream = () => {
    if (bursaStreamItems.length <= 1) return;
    setBursaStreamIndex((prev) => (prev + 1) % bursaStreamItems.length);
  };

  const handleBursaStreamImageClick = () => {
    if (suppressBursaImageClickRef.current) {
      suppressBursaImageClickRef.current = false;
      return;
    }
    handleNextBursaStream();
  };

  const handleBursaStreamTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 1) {
      bursaTouchStartXRef.current = e.touches[0].clientX;
    }
  };

  const handleBursaStreamTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    if (bursaTouchStartXRef.current === null || e.changedTouches.length === 0) return;
    const dx = e.changedTouches[0].clientX - bursaTouchStartXRef.current;
    bursaTouchStartXRef.current = null;
    if (Math.abs(dx) > 40) {
      suppressBursaImageClickRef.current = true;
      window.setTimeout(() => {
        suppressBursaImageClickRef.current = false;
      }, 350);
      e.preventDefault();
      if (dx < 0) {
        handleNextBursaStream();
      } else {
        handlePrevBursaStream();
      }
    }
  };

  const secondaryEurope = europeNews.slice(0, 6);
  const prayerState = prayer ? computePrayerCountdown(prayer.timings, prayer.timezone, now) : null;

  const streamImage = resolveNewsImage(currentStreamItem, imgFailed);

  const bursaStreamImage = currentBursaStreamItem
    ? resolveNewsImage(currentBursaStreamItem, bursaImgFailed)
    : getContextualNewsFallback({
        title: 'Bursa',
        summary: '',
        region: 'bursa',
        regionLabel: 'Bursa Yerel',
        source: 'Bursa',
      });

  return (
    <div className="space-y-6">
      {/* Top welcome / date row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {prayerState
              ? prayerState.miladiDateTr
              : new Intl.DateTimeFormat('tr-TR', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                  weekday: 'long',
                }).format(now)}
            <span aria-hidden="true"> · </span>
            <span className="font-mono tabular-nums">Otomatik güncelleme: {formatTimeShort(lastUpdatedAt)}</span>
          </p>
          <h1 className="font-display text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 mt-0.5">
            Günün Özeti
          </h1>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <PWAInstallButton />
        </div>
      </div>

      {/* Main Responsive 12-col Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 7 cols: 10s Auto-Updating News Stream, Europe, Emlak/Tapu/Ceza & Country Summaries */}
        <div className="lg:col-span-7 space-y-6">
          {/* 10s Auto-Updating Live News Stream Card */}
          <section aria-label="Canlı Haber Akış Ekranı">
            {newsLoading && !currentStreamItem ? (
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden animate-pulse">
                <div className="h-40 sm:h-44 md:h-48 bg-slate-200 dark:bg-slate-800" />
                <div className="p-3.5 space-y-2.5">
                  <div className="h-3.5 w-32 bg-slate-200 dark:bg-slate-800 rounded" />
                  <div className="h-5 w-4/5 bg-slate-200 dark:bg-slate-800 rounded" />
                  <div className="h-3.5 w-full bg-slate-200 dark:bg-slate-800 rounded" />
                </div>
              </div>
            ) : currentStreamItem ? (
              <article className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs">
                {/* Fotoğraf ekranı: soft şeffaf ileri/geri okları */}
                <div
                  onTouchStart={handleStreamTouchStart}
                  onTouchEnd={handleStreamTouchEnd}
                  className="group relative h-44 sm:h-48 md:h-52 w-full overflow-hidden bg-slate-800 select-none"
                >
                  <button
                    type="button"
                    onClick={handleStreamImageClick}
                    aria-label="Sonraki habere geçmek için görsele dokunun"
                    className="absolute inset-0 w-full h-full block text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-600"
                  >
                    <img
                      key={`${currentStreamItem.id}-${imgFailed ? 'fb' : 'img'}`}
                      src={streamImage}
                      alt={currentStreamItem.title}
                      referrerPolicy="no-referrer"
                      onError={() => {
                        if (!imgFailed) setFailedStreamId(currentStreamItem.id);
                      }}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02] group-active:scale-[0.99]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/45 to-slate-950/20" />
                    <div className="absolute bottom-0 left-0 right-0 p-3.5 sm:p-4 text-white">
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-200 mb-1">
                        <span className="font-semibold text-teal-300">
                          {currentStreamItem.regionLabel}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{currentStreamItem.source}</span>
                        <span aria-hidden="true">·</span>
                        <span>{formatRelativeTimeTr(currentStreamItem.publishedAt)}</span>
                      </div>
                      <h2 className="font-display text-base md:text-xl font-bold leading-snug line-clamp-2 [text-wrap:balance]">
                        {currentStreamItem.title}
                      </h2>
                    </div>
                  </button>

                  {streamItems.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handlePrevStream();
                        }}
                        aria-label="Önceki haber"
                        className="absolute left-2.5 top-1/2 -translate-y-1/2 z-10 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-slate-950/25 hover:bg-slate-950/45 active:scale-95 backdrop-blur-[2px] border border-white/20 text-white/90 flex items-center justify-center transition-all"
                      >
                        <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleNextStream();
                        }}
                        aria-label="Sonraki haber"
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 z-10 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-slate-950/25 hover:bg-slate-950/45 active:scale-95 backdrop-blur-[2px] border border-white/20 text-white/90 flex items-center justify-center transition-all"
                      >
                        <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
                      </button>
                    </>
                  )}
                </div>

                {/* Başlık özeti / detay okuyucu alanı */}
                <button
                  type="button"
                  onClick={() => onSelectNews(currentStreamItem)}
                  className="w-full text-left px-4 py-3 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-600"
                >
                  <p className="text-xs sm:text-[13px] leading-relaxed text-slate-600 dark:text-slate-300 line-clamp-2">
                    {currentStreamItem.summary}
                  </p>
                  <span className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-teal-700 dark:text-teal-400">
                    <span>Haberi Oku</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </button>
              </article>
            ) : null}
          </section>

          {/* 2. Akış Ekranı: Bursa Yerel Haberler, Gezi, Seminer, Tiyatro & Müzikal */}
          <section aria-label="Canlı Bursa Akış Ekranı">
            {bursaLoading && !currentBursaStreamItem ? (
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden animate-pulse">
                <div className="h-44 sm:h-48 bg-slate-200 dark:bg-slate-800" />
                <div className="p-3.5 space-y-2.5">
                  <div className="h-3.5 w-40 bg-slate-200 dark:bg-slate-800 rounded" />
                  <div className="h-5 w-4/5 bg-slate-200 dark:bg-slate-800 rounded" />
                  <div className="h-3.5 w-full bg-slate-200 dark:bg-slate-800 rounded" />
                </div>
              </div>
            ) : currentBursaStreamItem ? (
              <article className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs">
                {/* Fotoğraf ekranı: soft şeffaf ileri/geri okları */}
                <div
                  onTouchStart={handleBursaStreamTouchStart}
                  onTouchEnd={handleBursaStreamTouchEnd}
                  className="group relative h-44 sm:h-48 md:h-52 w-full overflow-hidden bg-slate-800 select-none"
                >
                  <button
                    type="button"
                    onClick={handleBursaStreamImageClick}
                    aria-label="Sonraki Bursa haberine veya etkinliğine geçmek için görsele dokunun"
                    className="absolute inset-0 w-full h-full block text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-600"
                  >
                    <img
                      key={`${currentBursaStreamItem.id}-${bursaImgFailed ? 'fb' : 'img'}`}
                      src={bursaStreamImage}
                      alt={currentBursaStreamItem.title}
                      referrerPolicy="no-referrer"
                      onError={() => {
                        if (!bursaImgFailed) setFailedBursaId(currentBursaStreamItem.id);
                      }}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02] group-active:scale-[0.99]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/45 to-slate-950/20" />
                    <span className="absolute top-2.5 left-2.5 text-[10px] font-semibold text-white bg-teal-700/90 backdrop-blur-xs px-2 py-0.5 rounded-md">
                      Bursa Yerel · Kültür &amp; Sahne
                    </span>
                    <div className="absolute bottom-0 left-0 right-0 p-3.5 sm:p-4 text-white">
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-200 mb-1">
                        <span className="font-semibold text-teal-300">
                          {currentBursaStreamItem.categoryTag || currentBursaStreamItem.regionLabel}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{currentBursaStreamItem.source}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {currentBursaStreamItem.dateText ||
                            formatRelativeTimeTr(currentBursaStreamItem.publishedAt)}
                        </span>
                      </div>
                      <h2 className="font-display text-base md:text-xl font-bold leading-snug line-clamp-2 [text-wrap:balance]">
                        {currentBursaStreamItem.title}
                      </h2>
                    </div>
                  </button>

                  {bursaStreamItems.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handlePrevBursaStream();
                        }}
                        aria-label="Önceki Bursa içeriği"
                        className="absolute left-2.5 top-1/2 -translate-y-1/2 z-10 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-slate-950/25 hover:bg-slate-950/45 active:scale-95 backdrop-blur-[2px] border border-white/20 text-white/90 flex items-center justify-center transition-all"
                      >
                        <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleNextBursaStream();
                        }}
                        aria-label="Sonraki Bursa içeriği"
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 z-10 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-slate-950/25 hover:bg-slate-950/45 active:scale-95 backdrop-blur-[2px] border border-white/20 text-white/90 flex items-center justify-center transition-all"
                      >
                        <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
                      </button>
                    </>
                  )}
                </div>

                {/* Başlık özeti / detay okuyucu alanı */}
                <button
                  type="button"
                  onClick={() => onSelectNews(currentBursaStreamItem)}
                  className="w-full text-left px-4 py-3 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-600"
                >
                  <p className="text-xs sm:text-[13px] leading-relaxed text-slate-600 dark:text-slate-300 line-clamp-2">
                    {currentBursaStreamItem.venue
                      ? `${currentBursaStreamItem.venue} · ${currentBursaStreamItem.summary}`
                      : currentBursaStreamItem.summary}
                  </p>
                  <span className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-teal-700 dark:text-teal-400">
                    <span>Detayı Oku</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </button>
              </article>
            ) : null}
          </section>

          {/* Avrupa Haber Özetleri List */}
          <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2.5">
                  <Globe className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0" />
                  <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-50">
                    Avrupa Haber Özetleri
                  </h2>
                </div>
                {agencies.length > 0 && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 truncate">
                    {agencies.length} ajanstan derlendi · {agencies.slice(0, 5).join(', ')}
                  </p>
                )}
              </div>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {secondaryEurope.length === 0 && !newsLoading ? (
                <p className="p-5 text-sm text-slate-500 dark:text-slate-400">
                  Avrupa haberleri yükleniyor...
                </p>
              ) : (
                secondaryEurope.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectNews(item)}
                    className="w-full text-left px-5 py-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors flex items-start justify-between gap-3.5"
                  >
                    <NewsRowThumb item={item} />
                    <div className="space-y-1.5 min-w-0 flex-1">
                      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-medium text-slate-700 dark:text-slate-300">{item.source}</span>
                        <span aria-hidden="true">·</span>
                        <span>{formatRelativeTimeTr(item.publishedAt)}</span>
                      </div>
                      <h3 className="text-[15px] font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                        {item.title}
                      </h3>
                      <p className="text-[13px] text-slate-600 dark:text-slate-400 line-clamp-3 leading-relaxed">
                        {item.summary}
                      </p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 shrink-0 mt-1" />
                  </button>
                ))
              )}
            </div>
          </section>

          {/* Emlak Haberleri */}
          <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 min-w-0">
                <Building2 className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0" />
                <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-50">
                  Emlak Haberleri
                </h2>
              </div>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {emlakNews.length === 0 && !newsLoading ? (
                <p className="p-5 text-sm text-slate-500 dark:text-slate-400">
                  Emlak haberleri yükleniyor...
                </p>
              ) : (
                emlakNews.slice(0, 5).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectNews(item)}
                    className="w-full text-left px-5 py-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors flex items-start justify-between gap-3.5"
                  >
                    <NewsRowThumb item={item} />
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-semibold text-teal-700 dark:text-teal-400">Emlak Haberleri</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.source}</span>
                        <span aria-hidden="true">·</span>
                        <span>{formatRelativeTimeTr(item.publishedAt)}</span>
                      </div>
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                        {item.title}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-3 leading-relaxed">
                        {item.summary}
                      </p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 shrink-0 mt-1" />
                  </button>
                ))
              )}
            </div>
          </section>

          {/* Ülkelerden Geniş Özetler */}
          <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4">
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-50">
                Ülkelerden Öne Çıkanlar
              </h2>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {countryNews.slice(0, 8).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectNews(item)}
                  className="w-full text-left px-5 py-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors flex items-start justify-between gap-3.5"
                >
                  <NewsRowThumb item={item} />
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-semibold text-teal-700 dark:text-teal-400">{item.regionLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.source}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatRelativeTimeTr(item.publishedAt)}</span>
                    </div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-3 leading-relaxed">
                      {item.summary}
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 shrink-0 mt-1" />
                </button>
              ))}
            </div>
          </section>
        </div>

        {/* Right 5 cols: Markets Quick Strip + Prayer Time Countdown */}
        <div className="lg:col-span-5 space-y-6">
          {/* Canlı Altın & Döviz Özeti */}
          <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <Coins className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-50">
                  Altın &amp; Döviz Kurları
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('piyasalar')}
                className="min-h-[40px] px-2 text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline flex items-center gap-1 whitespace-nowrap shrink-0"
              >
                <span>Çevirici</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {marketsLoading && !markets ? (
              <div className="p-5 grid grid-cols-2 gap-3 animate-pulse">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-20 rounded-xl bg-slate-100 dark:bg-slate-800" />
                ))}
              </div>
            ) : markets ? (
              <div className="p-4 space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  {(() => {
                    const gramPair = computeBuySell(markets.gramAltinTry, SPREAD_GOLD_PHYSICAL);
                    const onsPair = computeBuySell(markets.onsAltinUsd, SPREAD_METAL_SPOT);
                    const usdPair = computeBuySell(markets.usdTry, SPREAD_FX);
                    const eurPair = computeBuySell(markets.eurTry, SPREAD_FX);
                    const bistPair = markets.bist100
                      ? computeBuySell(markets.bist100.price, SPREAD_BIST)
                      : null;
                    const btcPair = computeBuySell(markets.btcUsd, SPREAD_CRYPTO);

                    return (
                      <>
                        <button
                          type="button"
                          onClick={() => onSelectCommodity(buildCommoditySelection('gram_altin', markets))}
                          className="text-left p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                              Gram Altın
                            </span>
                            <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          </div>
                          <div className="mt-1.5 space-y-0.5 font-mono tabular-nums text-xs">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[10px] font-sans font-medium text-emerald-700 dark:text-emerald-400">Alış</span>
                              <span className="font-semibold text-slate-900 dark:text-slate-50">₺{formatTry(gramPair.buy)}</span>
                            </div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[10px] font-sans font-medium text-amber-700 dark:text-amber-400">Satış</span>
                              <span className="font-semibold text-slate-900 dark:text-slate-50">₺{formatTry(gramPair.sell)}</span>
                            </div>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => onSelectCommodity(buildCommoditySelection('ons_altin', markets))}
                          className="text-left p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                              Altın Ons
                            </span>
                            <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          </div>
                          <div className="mt-1.5 space-y-0.5 font-mono tabular-nums text-xs">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[10px] font-sans font-medium text-emerald-700 dark:text-emerald-400">Alış</span>
                              <span className="font-semibold text-amber-700 dark:text-amber-400">${formatUsd(onsPair.buy)}</span>
                            </div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[10px] font-sans font-medium text-amber-700 dark:text-amber-400">Satış</span>
                              <span className="font-semibold text-amber-700 dark:text-amber-400">${formatUsd(onsPair.sell)}</span>
                            </div>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => onSelectCommodity(buildCommoditySelection('usd_try', markets))}
                          className="text-left p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                              Dolar (USD/TL)
                            </span>
                            <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          </div>
                          <div className="mt-1.5 space-y-0.5 font-mono tabular-nums text-xs">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[10px] font-sans font-medium text-emerald-700 dark:text-emerald-400">Alış</span>
                              <span className="font-semibold text-slate-900 dark:text-slate-50">₺{formatTry(usdPair.buy, 4)}</span>
                            </div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[10px] font-sans font-medium text-amber-700 dark:text-amber-400">Satış</span>
                              <span className="font-semibold text-slate-900 dark:text-slate-50">₺{formatTry(usdPair.sell, 4)}</span>
                            </div>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => onSelectCommodity(buildCommoditySelection('eur_try', markets))}
                          className="text-left p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                              Euro (EUR/TL)
                            </span>
                            <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          </div>
                          <div className="mt-1.5 space-y-0.5 font-mono tabular-nums text-xs">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[10px] font-sans font-medium text-emerald-700 dark:text-emerald-400">Alış</span>
                              <span className="font-semibold text-slate-900 dark:text-slate-50">₺{formatTry(eurPair.buy, 4)}</span>
                            </div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[10px] font-sans font-medium text-amber-700 dark:text-amber-400">Satış</span>
                              <span className="font-semibold text-slate-900 dark:text-slate-50">₺{formatTry(eurPair.sell, 4)}</span>
                            </div>
                          </div>
                        </button>

                        {markets.bist100 && bistPair && (
                          <button
                            type="button"
                            onClick={() => onSelectCommodity(buildCommoditySelection('bist100', markets))}
                            className="text-left p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                                BIST 100
                              </span>
                              <span
                                className={`font-mono tabular-nums text-[10px] font-medium inline-flex items-center gap-0.5 ${
                                  markets.bist100.changePercent >= 0
                                    ? 'text-emerald-700 dark:text-emerald-400'
                                    : 'text-rose-700 dark:text-rose-400'
                                }`}
                              >
                                {markets.bist100.changePercent >= 0 ? (
                                  <TrendingUp className="w-3 h-3" />
                                ) : (
                                  <TrendingDown className="w-3 h-3" />
                                )}
                                {markets.bist100.changePercent >= 0 ? '+' : ''}
                                {formatTry(markets.bist100.changePercent, 2)}%
                              </span>
                            </div>
                            <div className="mt-1.5 space-y-0.5 font-mono tabular-nums text-xs">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[10px] font-sans font-medium text-emerald-700 dark:text-emerald-400">Alış</span>
                                <span className="font-semibold text-slate-900 dark:text-slate-50">{formatTry(bistPair.buy, 2)} ₺</span>
                              </div>
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[10px] font-sans font-medium text-amber-700 dark:text-amber-400">Satış</span>
                                <span className="font-semibold text-slate-900 dark:text-slate-50">{formatTry(bistPair.sell, 2)} ₺</span>
                              </div>
                            </div>
                          </button>
                        )}

                        {markets.btcUsd > 0 && (
                          <button
                            type="button"
                            onClick={() => onSelectCommodity(buildCommoditySelection('btc', markets))}
                            className="text-left p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                                Bitcoin (BTC)
                              </span>
                              <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            </div>
                            <div className="mt-1.5 space-y-0.5 font-mono tabular-nums text-xs">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[10px] font-sans font-medium text-emerald-700 dark:text-emerald-400">Alış</span>
                                <span className="font-semibold text-slate-900 dark:text-slate-50">${formatUsd(btcPair.buy, 0)}</span>
                              </div>
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[10px] font-sans font-medium text-amber-700 dark:text-amber-400">Satış</span>
                                <span className="font-semibold text-slate-900 dark:text-slate-50">${formatUsd(btcPair.sell, 0)}</span>
                              </div>
                            </div>
                          </button>
                        )}
                      </>
                    );
                  })()}
                </div>

                <div className="px-1 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>Son güncelleme: {formatTimeShort(markets.updatedAt)}</span>
                  <span className="font-mono tabular-nums">EUR/USD {formatUsd(markets.eurUsd, 4)}</span>
                </div>
              </div>
            ) : (
              <p className="p-5 text-sm text-slate-500 dark:text-slate-400">
                Piyasa verisi şu anda alınamıyor.
              </p>
            )}
          </section>

          {/* Namaz Vakitleri Özeti Kartı */}
          <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0" />
                <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-50">
                  Namaz Vakitleri
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('vakitler')}
                className="min-h-[40px] px-2 text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline flex items-center gap-1 whitespace-nowrap shrink-0"
              >
                <span>Detay</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {prayerLoading && !prayerState ? (
              <div className="p-5 space-y-3 animate-pulse">
                <div className="h-20 rounded-xl bg-slate-100 dark:bg-slate-800" />
                <div className="h-12 rounded-xl bg-slate-100 dark:bg-slate-800" />
              </div>
            ) : prayer && prayerState ? (
              <div className="p-5 space-y-4">
                <button
                  type="button"
                  onClick={() => onNavigate('vakitler')}
                  aria-label={`${prayerState.nextLabel} vaktine kalan süre ${prayerState.countdownText}. Namaz vakitleri sekmesini aç`}
                  className="w-full text-left flex items-center justify-between gap-4 rounded-xl -m-1.5 p-1.5 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
                >
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Sıradaki vakit · {prayer.city}
                    </p>
                    <div className="flex items-baseline gap-2.5 mt-1">
                      <span className="font-display text-2xl font-bold text-slate-900 dark:text-slate-50">
                        {prayerState.nextLabel}
                      </span>
                      <span className="font-mono tabular-nums text-lg font-medium text-teal-700 dark:text-teal-400">
                        {prayerState.nextTime}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-slate-500 dark:text-slate-400 block">Kalan süre</span>
                    <span className="font-mono tabular-nums text-xl font-semibold text-slate-900 dark:text-slate-50 mt-0.5 block">
                      {prayerState.countdownText}
                    </span>
                  </div>
                </button>

                {/* Progress bar */}
                <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-teal-600 dark:bg-teal-400 transition-all duration-500"
                    style={{ width: `${prayerState.progressPercent}%` }}
                  />
                </div>

                {/* 6 Vakit Mini Grid */}
                <div className="grid grid-cols-3 gap-2 pt-1">
                  {prayerState.schedule.map((item) => {
                    const isNext = item.key === prayerState.nextKey;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => onNavigate('vakitler')}
                        className={`p-2.5 rounded-xl text-left transition-colors ${
                          isNext
                            ? 'bg-teal-50 dark:bg-teal-950/60 border border-teal-700/25 dark:border-teal-500/30'
                            : 'bg-slate-50 dark:bg-slate-800/50 border border-transparent'
                        }`}
                      >
                        <span
                          className={`text-[11px] font-medium block ${
                            isNext
                              ? 'text-teal-800 dark:text-teal-300'
                              : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          {item.label}
                        </span>
                        <span className="font-mono tabular-nums text-sm font-semibold text-slate-900 dark:text-slate-100 mt-0.5 block">
                          {item.time}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 pt-1">
                  <span>{prayer.hijriDate}</span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={onTogglePrayerNotifications}
                      aria-pressed={prayerNotifyEnabled}
                      className={`min-h-[36px] px-2.5 py-1 rounded-lg inline-flex items-center gap-1.5 font-semibold transition-colors ${
                        prayerNotifyEnabled
                          ? 'bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 border border-teal-700/25 dark:border-teal-500/35'
                          : 'border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      {prayerNotifyEnabled ? (
                        <BellRing className="w-3.5 h-3.5 shrink-0" />
                      ) : (
                        <Bell className="w-3.5 h-3.5 shrink-0" />
                      )}
                      <span>{prayerNotifyEnabled ? 'Bildirim Açık' : 'Bildirim Aç'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('vakitler')}
                      className="min-h-[36px] font-semibold text-teal-700 dark:text-teal-400 hover:underline"
                    >
                      Tüm Vakitler
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <p className="p-5 text-sm text-slate-500 dark:text-slate-400">
                Vakit bilgisi alınamadı.
              </p>
            )}
          </section>

          {/* Bugün Ne Yiyelim Özet & Günün Tarifi Kartı */}
          <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 min-w-0">
                <UtensilsCrossed className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0" />
                <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-50 truncate">
                  Bugün Ne Yiyelim
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('yemek')}
                className="min-h-[40px] px-2 text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline flex items-center gap-1 whitespace-nowrap shrink-0"
              >
                <span>Menü &amp; Tarifler</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Günün Tarifi */}
            <button
              type="button"
              onClick={() => onSelectDish(dailyFeatured.dish)}
              className="w-full text-left p-5 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors space-y-3 border-b border-slate-100 dark:border-slate-800"
            >
              <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-teal-700 dark:text-teal-400">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 shrink-0" />
                  <span>Günün Ev Tarifi · {dailyFeatured.dateLabel}</span>
                </span>
                <span className="text-slate-500 dark:text-slate-400 font-medium">
                  {dailyFeatured.dish.kitchenStyle}
                </span>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-20 h-20 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 shrink-0">
                  <img
                    key={`${dailyFeatured.dish.id}-${dailyDishImgFailed ? 'fb' : 'photo'}`}
                    src={resolveDishImage(dailyFeatured.dish, dailyDishImgFailed)}
                    alt={dailyFeatured.dish.name}
                    referrerPolicy="no-referrer"
                    onError={() => {
                      if (!dailyDishImgFailed) setFailedDailyDishId(dailyFeatured.dish.id);
                    }}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="min-w-0 flex-1 space-y-1">
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {dailyFeatured.dish.categoryLabel} ·{' '}
                    <span className="font-mono tabular-nums">{dailyFeatured.dish.prepMinutes}</span> dk
                  </p>
                  <h3 className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 leading-snug line-clamp-2">
                    {dailyFeatured.dish.name}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                    {dailyFeatured.dish.description}
                  </p>
                </div>
              </div>
            </button>

            {/* Günün 4 Çeşit Ev Menüsü Özeti */}
            <div className="p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">
                    {dailyMenu.styleLabel} · Her Gün Yenilenir
                  </p>
                  <h3 className="font-display text-sm font-bold text-slate-900 dark:text-slate-100 truncate mt-0.5">
                    {dailyMenu.title}
                  </h3>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {dailyMenu.courses.map((course) => (
                  <button
                    key={course.id}
                    type="button"
                    onClick={() => onSelectDish(course)}
                    className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 text-left transition-colors"
                  >
                    <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 block">
                      {course.categoryLabel}
                    </span>
                    <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 block truncate mt-0.5">
                      {course.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Bursa Özel Bölümü: Bilgiler, Etkinlikler, Tiyatrolar & Anlık Haberler */}
      <section
        aria-label="Bursa Bilgiler, Etkinlikler, Tiyatrolar ve Anlık Haberler"
        className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden"
      >
        {/* Header & Live Bursa Weather */}
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <MapPin className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0" />
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-50">
                Bursa · Bilgiler, Etkinlikler, Tiyatrolar &amp; Anlık Haberler
              </h2>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {bursaData?.info
                ? `Plaka ${bursaData.info.plate} · ${bursaData.info.region} · ${bursaData.info.districtNote}`
                : 'Plaka 16 · Marmara Bölgesi · Bursa canlı şehir rehberi ve kültür akışı'}
              {bursaData?.info.weather && (
                <>
                  <span aria-hidden="true"> · </span>
                  <span className="font-medium text-slate-700 dark:text-slate-200 font-mono tabular-nums">
                    Bursa Hava: {bursaData.info.weather.temperature}°C ({bursaData.info.weather.conditionLabel})
                  </span>
                </>
              )}
            </p>
          </div>
        </div>

        {/* Always-Visible Compact Bursa Bilgileri Strip */}
        {bursaData?.info && (
          <div className="px-5 py-3.5 bg-slate-50/80 dark:bg-slate-800/40 border-b border-slate-100 dark:border-slate-800 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div>
              <span className="font-semibold text-slate-700 dark:text-slate-200 block">
                Bursa Tarihi &amp; Değerleri
              </span>
              <p className="text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                {bursaData.info.famousFor.slice(0, 3).join(' · ')}
              </p>
            </div>
            <div>
              <span className="font-semibold text-slate-700 dark:text-slate-200 block">
                Başlıca Tiyatro &amp; Kültür Sahneleri
              </span>
              <p className="text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                {bursaData.info.venues.map((v) => v.name).slice(0, 3).join(' · ')}
              </p>
            </div>
            <div>
              <span className="font-semibold text-slate-700 dark:text-slate-200 block">
                Canlı Hava Durumu &amp; Coğrafya
              </span>
              <p className="text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                {bursaData.info.weather
                  ? `${bursaData.info.weather.temperature}°C (Hissedilen ${bursaData.info.weather.apparentTemperature}°C) · Nem %${bursaData.info.weather.humidity} · Rüzgar ${bursaData.info.weather.windSpeed} km/s`
                  : 'Uludağ etekleri, 17 ilçe, kültür ve sanayi başkenti'}
              </p>
            </div>
          </div>
        )}

        {/* Filter Tabs */}
        <div
          className="px-5 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2 overflow-x-auto no-scrollbar"
          role="tablist"
          aria-label="Bursa bölümleri"
        >
          {(
            [
              { id: 'tumu', label: 'Tümü' },
              { id: 'haber', label: `Anlık Haberler (${bursaData?.news.length ?? 0})` },
              { id: 'etkinlik', label: `Etkinlikler (${bursaData?.events.length ?? 0})` },
              { id: 'tiyatro', label: `Tiyatrolar (${bursaData?.theaters.length ?? 0})` },
              { id: 'bilgi', label: 'Bursa Bilgileri' },
            ] as const
          ).map((tab) => {
            const active = bursaFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setBursaFilter(tab.id)}
                className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-teal-700 text-white dark:bg-teal-600'
                    : 'bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Bursa Content */}
        {bursaLoading && !bursaData ? (
          <div className="p-5 grid grid-cols-1 md:grid-cols-3 gap-4 animate-pulse">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-44 rounded-xl bg-slate-100 dark:bg-slate-800" />
            ))}
          </div>
        ) : bursaData ? (
          <div className="p-5">
            {bursaFilter === 'tumu' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {/* Column 1: Anlık Bursa Haberleri */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-2">
                      <Newspaper className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0" />
                      <h3 className="font-display text-sm font-bold text-slate-900 dark:text-slate-50">
                        Anlık Bursa Haberleri
                      </h3>
                    </div>
                  </div>
                  <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                    {bursaData.news.slice(0, 5).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onSelectNews(item)}
                        className="w-full text-left py-3 first:pt-1 last:pb-1 hover:bg-slate-50 dark:hover:bg-slate-800/40 rounded-lg px-1.5 -mx-1.5 transition-colors block"
                      >
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          <span className="font-medium text-teal-700 dark:text-teal-400">{item.source}</span>
                          <span aria-hidden="true"> · </span>
                          <span>{formatRelativeTimeTr(item.publishedAt)}</span>
                        </p>
                        <h4 className="text-[13px] font-semibold text-slate-900 dark:text-slate-100 leading-snug mt-1 line-clamp-2">
                          {item.title}
                        </h4>
                        <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 mt-1 leading-relaxed">
                          {item.summary}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Column 2: Bursa Etkinlikleri */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-2">
                      <CalendarDays className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0" />
                      <h3 className="font-display text-sm font-bold text-slate-900 dark:text-slate-50">
                        Bursa Etkinlikleri
                      </h3>
                    </div>
                  </div>
                  <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                    {bursaData.events.slice(0, 5).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onSelectNews(item)}
                        className="w-full text-left py-3 first:pt-1 last:pb-1 hover:bg-slate-50 dark:hover:bg-slate-800/40 rounded-lg px-1.5 -mx-1.5 transition-colors block"
                      >
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          <span className="font-medium text-teal-700 dark:text-teal-400">
                            {item.categoryTag || 'Etkinlik'}
                          </span>
                          {item.dateText && (
                            <>
                              <span aria-hidden="true"> · </span>
                              <span>{item.dateText}</span>
                            </>
                          )}
                        </p>
                        <h4 className="text-[13px] font-semibold text-slate-900 dark:text-slate-100 leading-snug mt-1 line-clamp-2">
                          {item.title}
                        </h4>
                        <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 mt-1 leading-relaxed">
                          {item.venue ? `${item.venue} · ${item.source}` : item.summary}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Column 3: Bursa Tiyatroları */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-2">
                      <Theater className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0" />
                      <h3 className="font-display text-sm font-bold text-slate-900 dark:text-slate-50">
                        Bursa Tiyatroları
                      </h3>
                    </div>
                  </div>
                  <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                    {bursaData.theaters.slice(0, 5).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onSelectNews(item)}
                        className="w-full text-left py-3 first:pt-1 last:pb-1 hover:bg-slate-50 dark:hover:bg-slate-800/40 rounded-lg px-1.5 -mx-1.5 transition-colors block"
                      >
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          <span className="font-medium text-teal-700 dark:text-teal-400">
                            {item.categoryTag || 'Sahne'}
                          </span>
                          <span aria-hidden="true"> · </span>
                          <span>{item.source}</span>
                        </p>
                        <h4 className="text-[13px] font-semibold text-slate-900 dark:text-slate-100 leading-snug mt-1 line-clamp-2">
                          {item.title}
                        </h4>
                        <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 mt-1 leading-relaxed">
                          {item.summary}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {(bursaFilter === 'haber' || bursaFilter === 'etkinlik' || bursaFilter === 'tiyatro') && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {((bursaFilter === 'haber'
                  ? bursaData.news
                  : bursaFilter === 'etkinlik'
                  ? bursaData.events
                  : bursaData.theaters) as BursaEventItem[]
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectNews(item)}
                    className="text-left p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 hover:bg-slate-100/70 dark:hover:bg-slate-800 transition-colors flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-1.5">
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-semibold text-teal-700 dark:text-teal-400">
                          {item.categoryTag || item.source}
                        </span>
                        {item.dateText && (
                          <>
                            <span aria-hidden="true"> · </span>
                            <span>{item.dateText}</span>
                          </>
                        )}
                        {item.venue && (
                          <>
                            <span aria-hidden="true"> · </span>
                            <span>{item.venue}</span>
                          </>
                        )}
                        {!item.dateText && (
                          <>
                            <span aria-hidden="true"> · </span>
                            <span>{formatRelativeTimeTr(item.publishedAt)}</span>
                          </>
                        )}
                      </p>
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                        {item.title}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-3 leading-relaxed">
                        {item.summary}
                      </p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 shrink-0 mt-1" />
                  </button>
                ))}
              </div>
            )}

            {bursaFilter === 'bilgi' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-sm">
                <div className="space-y-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40">
                  <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-50">
                    Bursa Hakkında Temel Bilgiler
                  </h3>
                  <dl className="space-y-2 text-xs">
                    <div className="flex justify-between gap-4 border-b border-slate-200/70 dark:border-slate-700/60 pb-1.5">
                      <dt className="text-slate-500 dark:text-slate-400">İl &amp; Plaka</dt>
                      <dd className="font-semibold text-slate-900 dark:text-slate-100">
                        {bursaData.info.city} · {bursaData.info.plate}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4 border-b border-slate-200/70 dark:border-slate-700/60 pb-1.5">
                      <dt className="text-slate-500 dark:text-slate-400">Bölge &amp; İlçeler</dt>
                      <dd className="font-semibold text-slate-900 dark:text-slate-100 text-right">
                        {bursaData.info.region} · {bursaData.info.districtNote}
                      </dd>
                    </div>
                    {bursaData.info.weather && (
                      <div className="flex justify-between gap-4 border-b border-slate-200/70 dark:border-slate-700/60 pb-1.5">
                        <dt className="text-slate-500 dark:text-slate-400">Anlık Hava</dt>
                        <dd className="font-semibold text-slate-900 dark:text-slate-100 font-mono tabular-nums">
                          {bursaData.info.weather.temperature}°C · {bursaData.info.weather.conditionLabel} · Nem %{bursaData.info.weather.humidity}
                        </dd>
                      </div>
                    )}
                  </dl>
                  <div className="pt-1">
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      Öne Çıkan Tarihi &amp; Kültürel Değerler
                    </p>
                    <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-400">
                      {bursaData.info.famousFor.map((item) => (
                        <li key={item}>· {item}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="space-y-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40">
                  <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-50">
                    Bursa Tiyatro Sahneleri &amp; Kültür Merkezleri
                  </h3>
                  <div className="divide-y divide-slate-200/70 dark:divide-slate-700/60">
                    {bursaData.info.venues.map((venue) => (
                      <div key={venue.name} className="py-2.5 first:pt-0 last:pb-0">
                        <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                          {venue.name}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                          {venue.type} · {venue.district}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          <p className="p-5 text-sm text-slate-500 dark:text-slate-400">
            Bursa bilgileri ve etkinlik akışı şu anda güncelleniyor.
          </p>
        )}
      </section>
    </div>
  );
}
