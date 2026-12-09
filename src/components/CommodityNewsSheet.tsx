import { useEffect, useState } from 'react';
import { ChevronRight, Coins, Newspaper, TrendingDown, TrendingUp, X } from './Icons';
import type { NewsItem } from '../types';
import { fetchTopicNews } from '../utils/api';
import type { CommodityTopicSelection } from '../utils/commodities';
import { formatRelativeTimeTr, formatTry } from '../utils/formatters';
import { resolveNewsImage } from '../utils/newsImages';

interface CommodityNewsSheetProps {
  commodity: CommodityTopicSelection | null;
  allNews: NewsItem[];
  onClose: () => void;
  onSelectNews: (item: NewsItem) => void;
}

function CommodityNewsThumb({ item }: { item: NewsItem }) {
  const [failedId, setFailedId] = useState<string | null>(null);
  const failed = failedId === item.id;

  return (
    <img
      key={`${item.id}-${failed ? 'fb' : 'img'}`}
      src={resolveNewsImage(item, failed)}
      alt={item.title}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => {
        if (!failed) setFailedId(item.id);
      }}
      className="w-16 h-16 rounded-xl object-cover bg-slate-100 dark:bg-slate-800 shrink-0 mt-0.5"
    />
  );
}

export function CommodityNewsSheet({
  commodity,
  allNews,
  onClose,
  onSelectNews,
}: CommodityNewsSheetProps) {
  const [items, setItems] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    if (!commodity) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [commodity, onClose]);

  useEffect(() => {
    if (!commodity) {
      setItems([]);
      return;
    }

    const lowerKeywords = commodity.keywords.map((kw) => kw.toLocaleLowerCase('tr-TR'));
    const instantMatches = allNews.filter((item) => {
      const text = ` ${item.title} ${item.summary} `.toLocaleLowerCase('tr-TR');
      return lowerKeywords.some((kw) => text.includes(kw));
    });
    setItems(instantMatches);
    setLoading(true);

    let cancelled = false;
    fetchTopicNews(commodity.query, commodity.keywords, allNews)
      .then((fetched) => {
        if (!cancelled) {
          setItems(fetched.length > 0 ? fetched : instantMatches);
        }
      })
      .catch(() => {
        // Keep instant matches on error
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [commodity, allNews]);

  if (!commodity) return null;

  const hasChange =
    typeof commodity.changePercent === 'number' && Number.isFinite(commodity.changePercent);
  const isUp = (commodity.changePercent ?? 0) >= 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-slate-950/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="commodity-sheet-title"
      onClick={onClose}
    >
      <div
        className="w-full md:max-w-xl bg-white dark:bg-slate-900 rounded-t-3xl md:rounded-2xl border-t md:border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden max-h-[88vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="md:hidden pt-3 pb-1 flex justify-center">
          <div className="w-10 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700" />
        </div>

        {/* Header */}
        <div className="flex items-start justify-between gap-3 px-5 py-3.5 border-b border-slate-100 dark:border-slate-800">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <Coins className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
              <span className="font-medium text-teal-700 dark:text-teal-400">
                Emtia &amp; Piyasa Haberleri
              </span>
              {hasChange && commodity.changePercent !== 0 && (
                <span
                  className={`font-mono tabular-nums inline-flex items-center gap-0.5 font-semibold ${
                    isUp
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-rose-700 dark:text-rose-400'
                  }`}
                >
                  {isUp ? (
                    <TrendingUp className="w-3 h-3" />
                  ) : (
                    <TrendingDown className="w-3 h-3" />
                  )}
                  {isUp ? '+' : ''}
                  {formatTry(commodity.changePercent!, 2)}%
                </span>
              )}
            </div>
            <h2
              id="commodity-sheet-title"
              className="font-display text-lg font-bold text-slate-900 dark:text-slate-50 truncate mt-0.5"
            >
              {commodity.name}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
              {commodity.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="min-h-[40px] min-w-[40px] -mr-1 flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Alış / Satış Summary Strip */}
        <div className="px-5 py-3 bg-slate-50/70 dark:bg-slate-800/40 border-b border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 px-3.5 py-2.5">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400 block">
              Alış
            </span>
            <span className="font-mono tabular-nums text-base sm:text-lg font-bold text-slate-900 dark:text-slate-50 mt-0.5 block">
              {commodity.buyText}
            </span>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 px-3.5 py-2.5">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-amber-700 dark:text-amber-400 block">
              Satış
            </span>
            <span className="font-mono tabular-nums text-base sm:text-lg font-bold text-slate-900 dark:text-slate-50 mt-0.5 block">
              {commodity.sellText}
            </span>
          </div>
        </div>

        {/* Related News Feed */}
        <div className="overflow-y-auto flex-1 divide-y divide-slate-100 dark:divide-slate-800/80">
          {loading && items.length === 0 ? (
            <div className="p-5 space-y-3 animate-pulse">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="space-y-2 py-2">
                  <div className="h-3 w-28 rounded bg-slate-200 dark:bg-slate-800" />
                  <div className="h-4 w-5/6 rounded bg-slate-200 dark:bg-slate-800" />
                  <div className="h-3 w-full rounded bg-slate-100 dark:bg-slate-800/60" />
                </div>
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="p-8 text-center space-y-2">
              <Newspaper className="w-7 h-7 mx-auto text-slate-400 dark:text-slate-500" />
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Bu emtia için şu anda eşleşen güncel haber bulunamadı.
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Kısa süre sonra tekrar kontrol edebilirsiniz.
              </p>
            </div>
          ) : (
            items.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectNews(item)}
                className="w-full text-left px-5 py-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors flex items-start gap-3"
              >
                <CommodityNewsThumb item={item} />
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-teal-700 dark:text-teal-400 truncate">
                      {item.source}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="shrink-0">{formatRelativeTimeTr(item.publishedAt)}</span>
                  </div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug line-clamp-2">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                    {item.summary}
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 shrink-0 mt-1" />
              </button>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3 pb-safe">
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            {loading ? 'Güncel haberler taranıyor...' : `${items.length} ilgili haber`}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold transition-colors"
          >
            Kapat
          </button>
        </div>
      </div>
    </div>
  );
}
