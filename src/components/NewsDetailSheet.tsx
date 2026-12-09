import { useEffect, useState } from 'react';
import { BookOpen, X } from './Icons';
import type { NewsItem } from '../types';
import { formatRelativeTimeTr, isSafeHttpUrl } from '../utils/formatters';
import { fetchApiJson } from '../utils/api';
import { resolveNewsImage } from '../utils/newsImages';

interface NewsDetailSheetProps {
  item: NewsItem | null;
  onClose: () => void;
  onOpenReader: (item: NewsItem) => void;
}

export function NewsDetailSheet({ item, onClose, onOpenReader }: NewsDetailSheetProps) {
  const [expandedText, setExpandedText] = useState<string | null>(null);
  const [articleImageUrl, setArticleImageUrl] = useState<string | undefined>(undefined);
  const [expanding, setExpanding] = useState<boolean>(false);
  const [failedImgKey, setFailedImgKey] = useState<string | null>(null);

  useEffect(() => {
    if (!item) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [item, onClose]);

  useEffect(() => {
    setExpandedText(null);
    setArticleImageUrl(undefined);
    setFailedImgKey(null);
    if (!item || !isSafeHttpUrl(item.link)) return;
    if (item.summary.length >= 480 && item.imageUrl) return;

    let cancelled = false;
    setExpanding(true);
    fetchApiJson<{ expandedSummary?: string | null; article?: { imageUrl?: string } | null }>(
      `/api/news/detail?url=${encodeURIComponent(item.link)}`
    )
      .then((data) => {
        if (cancelled) return;
        if (data?.expandedSummary && data.expandedSummary.length > item.summary.length) {
          setExpandedText(data.expandedSummary);
        }
        if (data?.article?.imageUrl) {
          setArticleImageUrl(data.article.imageUrl);
        }
      })
      .catch(() => {
        // fallback cleanly to existing summary
      })
      .finally(() => {
        if (!cancelled) setExpanding(false);
      });

    return () => {
      cancelled = true;
    };
  }, [item]);

  if (!item) return null;

  const hasSafeLink = isSafeHttpUrl(item.link);
  const displaySummary = expandedText || item.summary;
  const paragraphs = displaySummary
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
  const imgKey = `${item.id}:${articleImageUrl || item.imageUrl || ''}`;
  const imgFailed = failedImgKey === imgKey;
  const resolvedSrc = resolveNewsImage(item, imgFailed, articleImageUrl);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-slate-950/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="news-sheet-title"
      onClick={onClose}
    >
      <div
        className="w-full md:max-w-xl bg-white dark:bg-slate-900 rounded-t-3xl md:rounded-2xl border-t md:border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden max-h-[88vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="md:hidden pt-3 pb-1 flex justify-center">
          <div className="w-10 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700" />
        </div>

        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-medium text-teal-700 dark:text-teal-400">{item.regionLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{item.source}</span>
            <span aria-hidden="true">·</span>
            <span>{formatRelativeTimeTr(item.publishedAt)}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          <div className="rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 aspect-video">
            <img
              key={`${item.id}-${resolvedSrc}`}
              src={resolvedSrc}
              alt={item.title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
              onError={() => {
                if (!imgFailed) setFailedImgKey(imgKey);
              }}
            />
          </div>

          <h2
            id="news-sheet-title"
            className="font-display text-xl md:text-2xl font-bold leading-snug text-slate-900 dark:text-slate-50 [text-wrap:balance]"
          >
            {item.title}
          </h2>

          <div className="space-y-3">
            {paragraphs.map((paragraph, idx) => (
              <p
                key={idx}
                className="text-[15px] leading-relaxed text-slate-600 dark:text-slate-300"
              >
                {paragraph}
              </p>
            ))}
            {expanding && (
              <p className="text-xs text-slate-400 dark:text-slate-500">
                Özet genişletiliyor...
              </p>
            )}
          </div>
        </div>

        <div className="p-5 pt-3 border-t border-slate-100 dark:border-slate-800 pb-safe flex items-center gap-3">
          {hasSafeLink ? (
            <button
              type="button"
              onClick={() => onOpenReader(item)}
              className="flex-1 min-h-[48px] px-5 py-3 rounded-xl bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white font-medium text-sm flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              <BookOpen className="w-4 h-4" />
              <span>Haberi Kaynağında Oku</span>
            </button>
          ) : null}
          <button
            type="button"
            onClick={onClose}
            className="min-h-[48px] px-5 py-3 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 font-medium text-sm transition-colors whitespace-nowrap"
          >
            Kapat
          </button>
        </div>
      </div>
    </div>
  );
}
