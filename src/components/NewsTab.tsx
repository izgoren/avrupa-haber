import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Search, X } from 'lucide-react';
import { NEWS_REGIONS } from '../data/locations';
import type { NewsItem } from '../types';
import { formatRelativeTimeTr, formatTimeShort } from '../utils/formatters';

interface NewsTabProps {
  activeRegion: string;
  items: NewsItem[];
  loading: boolean;
  error: string | null;
  lastUpdatedAt: string;
  onChangeRegion: (regionId: string) => void;
  onRefresh: () => void;
  onSelectNews: (item: NewsItem) => void;
}

export function NewsTab({
  activeRegion,
  items,
  loading,
  error,
  lastUpdatedAt,
  onChangeRegion,
  onRefresh,
  onSelectNews,
}: NewsTabProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAgency, setSelectedAgency] = useState<string>('ALL');
  const [streamIndex, setStreamIndex] = useState<number>(0);

  const currentRegionLabel =
    NEWS_REGIONS.find((r) => r.id === activeRegion)?.label ?? 'Tüm Haberler';

  const availableAgencies = useMemo(() => {
    const set = new Set<string>();
    for (const item of items) {
      if (item.source) set.add(item.source);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'tr-TR'));
  }, [items]);

  useEffect(() => {
    setSelectedAgency('ALL');
    setStreamIndex(0);
  }, [activeRegion]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLocaleLowerCase('tr-TR');
    return items.filter((item) => {
      if (selectedAgency !== 'ALL' && item.source !== selectedAgency) {
        return false;
      }
      if (!q) return true;
      return (
        item.title.toLocaleLowerCase('tr-TR').includes(q) ||
        item.summary.toLocaleLowerCase('tr-TR').includes(q) ||
        item.source.toLocaleLowerCase('tr-TR').includes(q)
      );
    });
  }, [items, searchQuery, selectedAgency]);

  useEffect(() => {
    if (filteredItems.length === 0) return;
    if (streamIndex >= filteredItems.length) {
      setStreamIndex(0);
    }
  }, [filteredItems.length, streamIndex]);

  // 10 saniyede bir aktif akıştaki haberlerden otomatik ilerle
  useEffect(() => {
    if (filteredItems.length <= 1) return;
    const timer = window.setInterval(() => {
      setStreamIndex((prev) => (prev + 1) % filteredItems.length);
    }, 10_000);
    return () => window.clearInterval(timer);
  }, [filteredItems.length, streamIndex]);

  const currentSpotlight = filteredItems[streamIndex] ?? null;

  const handlePrev = () => {
    if (filteredItems.length <= 1) return;
    setStreamIndex((prev) => (prev - 1 + filteredItems.length) % filteredItems.length);
  };

  const handleNext = () => {
    if (filteredItems.length <= 1) return;
    setStreamIndex((prev) => (prev + 1) % filteredItems.length);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          Otomatik Güncel Akış · {availableAgencies.length} ajans ·{' '}
          <span className="font-mono tabular-nums">{formatTimeShort(lastUpdatedAt)}</span>
        </p>
        <h1 className="font-display text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 mt-0.5">
          {currentRegionLabel.includes('Haber')
            ? currentRegionLabel
            : `${currentRegionLabel} Haber Özetleri`}
        </h1>
      </div>

      {/* Country & Region Filter Bar */}
      <div
        className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
        role="tablist"
        aria-label="Ülke ve Bölge Filtreleri"
      >
        {NEWS_REGIONS.map((region) => {
          const isActive = activeRegion === region.id;
          return (
            <button
              key={region.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onChangeRegion(region.id)}
              className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                isActive
                  ? 'bg-teal-700 text-white dark:bg-teal-600'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              {region.label}
            </button>
          );
        })}
      </div>

      {/* Search & Agency Filter */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
        <div className="relative sm:col-span-8">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={`${currentRegionLabel} haber özetlerinde ara...`}
            className="w-full min-h-[44px] pl-10 pr-10 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Aramayı temizle"
              className="min-h-[44px] min-w-[44px] absolute right-0 top-1/2 -translate-y-1/2 flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="sm:col-span-4">
          <select
            aria-label="Haber ajansı filtresi"
            value={selectedAgency}
            onChange={(e) => setSelectedAgency(e.target.value)}
            className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
          >
            <option value="ALL">Tüm Ajanslar ({availableAgencies.length})</option>
            {availableAgencies.map((agency) => (
              <option key={agency} value={agency}>
                {agency}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 10s Auto-Advancing Stream Spotlight with Geri / İleri Controls */}
      {currentSpotlight && (
        <article className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <button
            type="button"
            onClick={() => onSelectNews(currentSpotlight)}
            className="group w-full text-left p-5 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-600"
          >
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-2">
              <span className="font-semibold text-teal-700 dark:text-teal-400">
                {currentSpotlight.regionLabel}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-slate-700 dark:text-slate-300">
                {currentSpotlight.source}
              </span>
              <span aria-hidden="true">·</span>
              <span>{formatRelativeTimeTr(currentSpotlight.publishedAt)}</span>
            </div>
            <h2 className="font-display text-lg md:text-xl font-bold leading-snug text-slate-900 dark:text-slate-50 group-hover:text-teal-700 dark:group-hover:text-teal-300 transition-colors [text-wrap:balance]">
              {currentSpotlight.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300 line-clamp-4">
              {currentSpotlight.summary}
            </p>
          </button>

          <div className="px-5 py-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-medium text-slate-700 dark:text-slate-200">
                Akış Ekranı
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {streamIndex + 1} / {filteredItems.length}
              </span>
              <span aria-hidden="true" className="hidden sm:inline">·</span>
              <span className="hidden sm:inline">10 sn otomatik</span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handlePrev}
                disabled={filteredItems.length <= 1}
                aria-label="Önceki haber"
                className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold inline-flex items-center gap-1 transition-colors disabled:opacity-40 whitespace-nowrap"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Geri</span>
              </button>
              <button
                type="button"
                onClick={handleNext}
                disabled={filteredItems.length <= 1}
                aria-label="Sonraki haber"
                className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold inline-flex items-center gap-1 transition-colors disabled:opacity-40 whitespace-nowrap"
              >
                <span>İleri</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </article>
      )}

      {/* Content */}
      {loading && items.length === 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3 animate-pulse"
            >
              <div className="h-3.5 w-36 bg-slate-200 dark:bg-slate-800 rounded" />
              <div className="h-5 w-11/12 bg-slate-200 dark:bg-slate-800 rounded" />
              <div className="h-4 w-full bg-slate-200 dark:bg-slate-800 rounded" />
              <div className="h-4 w-2/3 bg-slate-200 dark:bg-slate-800 rounded" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-center space-y-3">
          <p className="text-sm text-slate-600 dark:text-slate-300">{error}</p>
          <button
            type="button"
            onClick={onRefresh}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-teal-700 text-white text-sm font-medium hover:bg-teal-800 transition-colors"
          >
            Tekrar Dene
          </button>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-center">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Bu kriterlere uygun haber özeti bulunamadı.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectNews(item)}
              className="group text-left p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700 transition-colors flex flex-col justify-between gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
            >
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-semibold text-teal-700 dark:text-teal-400">
                    {item.regionLabel}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="truncate max-w-[180px]">{item.source}</span>
                  <span aria-hidden="true">·</span>
                  <span className="whitespace-nowrap">{formatRelativeTimeTr(item.publishedAt)}</span>
                </div>

                <h2 className="font-display text-base md:text-lg font-bold leading-snug text-slate-900 dark:text-slate-50 [text-wrap:balance] group-hover:text-teal-800 dark:group-hover:text-teal-300 transition-colors">
                  {item.title}
                </h2>

                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300 line-clamp-5">
                  {item.summary}
                </p>
              </div>

              <div className="pt-2 flex items-center justify-between text-xs font-medium text-teal-700 dark:text-teal-400">
                <span>Tam Özeti Oku</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
