import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Building2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Coins,
  Globe,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import type { AppTab, MarketRates, NewsItem, PrayerTimesResponse } from '../types';
import {
  computePrayerCountdown,
  formatRelativeTimeTr,
  formatTimeShort,
  formatTry,
  formatUsd,
  isSafeHttpUrl,
} from '../utils/formatters';
import { PWAInstallButton } from './PWAInstallButton';

interface OverviewTabProps {
  allNews: NewsItem[];
  europeNews: NewsItem[];
  emlakNews: NewsItem[];
  countryNews: NewsItem[];
  agencies: string[];
  newsLoading: boolean;
  markets: MarketRates | null;
  marketsLoading: boolean;
  prayer: PrayerTimesResponse | null;
  prayerLoading: boolean;
  now: Date;
  lastUpdatedAt: string;
  onNavigate: (tab: AppTab, newsRegion?: string) => void;
  onSelectNews: (item: NewsItem) => void;
}

const FALLBACK_BANNER = '/src/assets/images/europe_editorial_banner_1795502800465.jpg';

export function OverviewTab({
  allNews,
  europeNews,
  emlakNews,
  countryNews,
  agencies,
  newsLoading,
  markets,
  marketsLoading,
  prayer,
  prayerLoading,
  now,
  lastUpdatedAt,
  onNavigate,
  onSelectNews,
}: OverviewTabProps) {
  const streamItems = allNews.length > 0 ? allNews : europeNews;
  const [streamIndex, setStreamIndex] = useState<number>(0);
  const [imgFailed, setImgFailed] = useState<boolean>(false);

  useEffect(() => {
    if (streamItems.length === 0) return;
    if (streamIndex >= streamItems.length) {
      setStreamIndex(0);
    }
  }, [streamItems.length, streamIndex]);

  // 10 saniyede bir tüm haberlerden alınan veriler ile otomatik ilerle
  useEffect(() => {
    if (streamItems.length <= 1) return;
    const timer = window.setInterval(() => {
      setStreamIndex((prev) => (prev + 1) % streamItems.length);
    }, 10_000);
    return () => window.clearInterval(timer);
  }, [streamItems.length, streamIndex]);

  const currentStreamItem = streamItems[streamIndex] ?? null;

  useEffect(() => {
    setImgFailed(false);
  }, [currentStreamItem?.id]);

  const handlePrevStream = () => {
    if (streamItems.length <= 1) return;
    setStreamIndex((prev) => (prev - 1 + streamItems.length) % streamItems.length);
  };

  const handleNextStream = () => {
    if (streamItems.length <= 1) return;
    setStreamIndex((prev) => (prev + 1) % streamItems.length);
  };

  const secondaryEurope = europeNews.slice(0, 6);
  const prayerState = prayer ? computePrayerCountdown(prayer.timings, prayer.timezone, now) : null;

  const streamImage =
    !imgFailed && currentStreamItem?.imageUrl && isSafeHttpUrl(currentStreamItem.imageUrl)
      ? currentStreamItem.imageUrl
      : FALLBACK_BANNER;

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
                <div className="h-56 bg-slate-200 dark:bg-slate-800" />
                <div className="p-5 space-y-3">
                  <div className="h-4 w-32 bg-slate-200 dark:bg-slate-800 rounded" />
                  <div className="h-6 w-4/5 bg-slate-200 dark:bg-slate-800 rounded" />
                  <div className="h-4 w-full bg-slate-200 dark:bg-slate-800 rounded" />
                </div>
              </div>
            ) : currentStreamItem ? (
              <article className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs">
                <button
                  type="button"
                  onClick={() => onSelectNews(currentStreamItem)}
                  className="group w-full text-left block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-600"
                >
                  <div className="relative aspect-16/9 max-h-64 w-full overflow-hidden bg-slate-800">
                    <img
                      src={streamImage}
                      alt={currentStreamItem.title}
                      referrerPolicy="no-referrer"
                      onError={() => setImgFailed(true)}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/45 to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-5 text-white">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-200 mb-1.5">
                        <span className="font-semibold text-teal-300">
                          {currentStreamItem.regionLabel}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{currentStreamItem.source}</span>
                        <span aria-hidden="true">·</span>
                        <span>{formatRelativeTimeTr(currentStreamItem.publishedAt)}</span>
                      </div>
                      <h2 className="font-display text-lg md:text-2xl font-bold leading-snug [text-wrap:balance]">
                        {currentStreamItem.title}
                      </h2>
                    </div>
                  </div>
                  <div className="p-5 pb-4">
                    <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300 line-clamp-4">
                      {currentStreamItem.summary}
                    </p>
                  </div>
                </button>

                {/* Stream Controls: Geri / İleri & 10s indicator */}
                <div className="px-5 py-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-medium text-slate-700 dark:text-slate-200">
                      Haber Akışı
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {streamIndex + 1} / {streamItems.length}
                    </span>
                    <span aria-hidden="true" className="hidden sm:inline">·</span>
                    <span className="hidden sm:inline">10 sn otomatik</span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={handlePrevStream}
                      disabled={streamItems.length <= 1}
                      aria-label="Önceki haber"
                      className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold inline-flex items-center gap-1 transition-colors disabled:opacity-40 whitespace-nowrap"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span>Geri</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleNextStream}
                      disabled={streamItems.length <= 1}
                      aria-label="Sonraki haber"
                      className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold inline-flex items-center gap-1 transition-colors disabled:opacity-40 whitespace-nowrap"
                    >
                      <span>İleri</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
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
              <button
                type="button"
                onClick={() => onNavigate('haberler', 'avrupa')}
                className="min-h-[40px] px-2 text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline flex items-center gap-1 whitespace-nowrap shrink-0"
              >
                <span>Tümünü Gör</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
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
                    className="w-full text-left px-5 py-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors flex items-start justify-between gap-3"
                  >
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-medium text-slate-700 dark:text-slate-300">{item.source}</span>
                        <span aria-hidden="true">·</span>
                        <span>{formatRelativeTimeTr(item.publishedAt)}</span>
                      </div>
                      <h3 className="text-[15px] font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                        {item.title}
                      </h3>
                      <p className="text-[13px] text-slate-600 dark:text-slate-400 line-clamp-4 leading-relaxed">
                        {item.summary}
                      </p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 shrink-0 mt-1" />
                  </button>
                ))
              )}
            </div>
          </section>

          {/* Emlak, Tarla, Arsa, Tapu, Harç & Ceza Gündemi */}
          <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2.5">
                  <Building2 className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0" />
                  <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-50">
                    Emlak, Tapu, Harç &amp; Ceza
                  </h2>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 truncate">
                  Tarla, arsa, tapu harçları, imar, kira ve idari para cezaları
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('haberler', 'emlak')}
                className="min-h-[40px] px-2 text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline flex items-center gap-1 whitespace-nowrap shrink-0"
              >
                <span>Tüm Emlak</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {emlakNews.length === 0 && !newsLoading ? (
                <p className="p-5 text-sm text-slate-500 dark:text-slate-400">
                  Emlak ve tapu haberleri yükleniyor...
                </p>
              ) : (
                emlakNews.slice(0, 5).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectNews(item)}
                    className="w-full text-left px-5 py-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-1.5">
                      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-semibold text-teal-700 dark:text-teal-400">Emlak &amp; Tapu</span>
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
              <button
                type="button"
                onClick={() => onNavigate('haberler', 'almanya')}
                className="min-h-[40px] px-2 text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline flex items-center gap-1 whitespace-nowrap shrink-0"
              >
                <span>Ülke Haberleri</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {countryNews.slice(0, 8).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectNews(item)}
                  className="w-full text-left px-5 py-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors flex items-start justify-between gap-3"
                >
                  <div className="min-w-0 space-y-1.5">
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
                  <button
                    type="button"
                    onClick={() => onNavigate('piyasalar')}
                    className="text-left p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block">
                      Gram Altın
                    </span>
                    <span className="font-mono tabular-nums text-lg font-semibold text-slate-900 dark:text-slate-50 mt-1 block">
                      ₺{formatTry(markets.gramAltinTry)}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigate('piyasalar')}
                    className="text-left p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block">
                      Altın Ons
                    </span>
                    <span className="font-mono tabular-nums text-lg font-semibold text-amber-700 dark:text-amber-400 mt-1 block">
                      ${formatUsd(markets.onsAltinUsd)}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigate('piyasalar')}
                    className="text-left p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block">
                      Dolar (USD/TL)
                    </span>
                    <span className="font-mono tabular-nums text-lg font-semibold text-slate-900 dark:text-slate-50 mt-1 block">
                      ₺{formatTry(markets.usdTry, 4)}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigate('piyasalar')}
                    className="text-left p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block">
                      Euro (EUR/TL)
                    </span>
                    <span className="font-mono tabular-nums text-lg font-semibold text-slate-900 dark:text-slate-50 mt-1 block">
                      ₺{formatTry(markets.eurTry, 4)}
                    </span>
                  </button>

                  {markets.bist100 && (
                    <button
                      type="button"
                      onClick={() => onNavigate('piyasalar')}
                      className="text-left p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    >
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block">
                        BIST 100 (TL)
                      </span>
                      <span className="font-mono tabular-nums text-base font-semibold text-slate-900 dark:text-slate-50 mt-1 block">
                        {formatTry(markets.bist100.price, 2)} ₺
                      </span>
                      <span
                        className={`font-mono tabular-nums text-[11px] font-medium inline-flex items-center gap-1 mt-0.5 ${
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
                    </button>
                  )}

                  {markets.btcUsd > 0 && (
                    <button
                      type="button"
                      onClick={() => onNavigate('piyasalar')}
                      className="text-left p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    >
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block">
                        Bitcoin &amp; ETH ($)
                      </span>
                      <span className="font-mono tabular-nums text-base font-semibold text-slate-900 dark:text-slate-50 mt-1 block">
                        ${formatUsd(markets.btcUsd, 0)}
                      </span>
                      <span className="font-mono tabular-nums text-[11px] text-slate-500 dark:text-slate-400 block mt-0.5">
                        ETH ${formatUsd(markets.ethUsd, 0)}
                      </span>
                    </button>
                  )}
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
                <div className="flex items-center justify-between gap-4">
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
                </div>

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

                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 pt-1">
                  <span>{prayer.hijriDate}</span>
                  <button
                    type="button"
                    onClick={() => onNavigate('vakitler')}
                    className="font-semibold text-teal-700 dark:text-teal-400 hover:underline"
                  >
                    Tüm Vakitler
                  </button>
                </div>
              </div>
            ) : (
              <p className="p-5 text-sm text-slate-500 dark:text-slate-400">
                Vakit bilgisi alınamadı.
              </p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
