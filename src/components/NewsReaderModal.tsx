import { useEffect, useState } from 'react';
import { ArrowLeft, BookOpen, ExternalLink } from './Icons';
import type { ArticleReaderContent, NewsItem } from '../types';
import { formatRelativeTimeTr, isSafeHttpUrl } from '../utils/formatters';
import { fetchApiJson, shouldTryBackendApi } from '../utils/api';
import { resolveNewsImage } from '../utils/newsImages';

interface NewsReaderModalProps {
  item: NewsItem | null;
  onClose: () => void;
}

export function NewsReaderModal({ item, onClose }: NewsReaderModalProps) {
  const [article, setArticle] = useState<ArticleReaderContent | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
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
    setArticle(null);
    setFailedImgKey(null);
    if (!item || !isSafeHttpUrl(item.link) || !shouldTryBackendApi()) return;

    let cancelled = false;
    setLoading(true);
    fetchApiJson<{ article?: ArticleReaderContent | null }>(
      `/api/news/detail?url=${encodeURIComponent(item.link)}`
    )
      .then((data) => {
        if (!cancelled && data?.article) {
          setArticle(data.article);
        }
      })
      .catch(() => {
        // gracefully fall back to RSS summary
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [item]);

  if (!item) return null;

  const safeLink = isSafeHttpUrl(item.link) ? item.link : '';
  const imgKey = `${item.id}:${article?.imageUrl || item.imageUrl || ''}`;
  const imgHidden = failedImgKey === imgKey;
  const heroImage = resolveNewsImage(item, imgHidden, article?.imageUrl);

  let domainLabel = item.source;
  try {
    if (safeLink) {
      domainLabel = new URL(safeLink).hostname.replace(/^www\./, '');
    }
  } catch {
    // ignore
  }

  const bodyParagraphs =
    article && article.paragraphs.length > 0
      ? article.paragraphs
      : item.summary
          .split(/\n{2,}/)
          .map((p) => p.trim())
          .filter(Boolean);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-50 dark:bg-slate-950 flex flex-col"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pwa-reader-title"
    >
      {/* Top In-PWA Reader Navigation Bar */}
      <header className="sticky top-0 z-20 h-14 md:h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-3 md:px-6 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onClose}
          className="min-h-[44px] px-3 py-2 -ml-1 rounded-xl text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Geri</span>
        </button>

        <div className="min-w-0 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <BookOpen className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400 shrink-0" />
          <span className="truncate font-medium text-slate-700 dark:text-slate-200">
            {item.source}
          </span>
          <span aria-hidden="true" className="hidden sm:inline">·</span>
          <span className="hidden sm:inline truncate font-mono">{article?.domain || domainLabel}</span>
        </div>

        {safeLink ? (
          <a
            href={safeLink}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Harici tarayıcıda aç"
            title="Harici tarayıcıda aç"
            className="min-h-[44px] min-w-[44px] -mr-1 rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center transition-colors shrink-0"
          >
            <ExternalLink className="w-4 h-4" />
          </a>
        ) : (
          <div className="w-11 shrink-0" />
        )}
      </header>

      {/* Full In-PWA Article Content */}
      <div className="flex-1 overflow-y-auto">
        <article className="max-w-3xl mx-auto px-4 md:px-8 py-6 md:py-10 space-y-6">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-semibold text-teal-700 dark:text-teal-400">{item.regionLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{article?.siteName || item.source}</span>
            <span aria-hidden="true">·</span>
            <span>{formatRelativeTimeTr(item.publishedAt)}</span>
          </div>

          <h1
            id="pwa-reader-title"
            className="font-display text-2xl md:text-3xl font-bold tracking-tight leading-[1.2] text-slate-900 dark:text-slate-50 [text-wrap:balance]"
          >
            {item.title}
          </h1>

          <p className="font-sans font-light text-base md:text-[18.5px] leading-[1.68] text-slate-600 dark:text-slate-300">
            {article?.lead && article.lead.length > item.summary.length ? article.lead : item.summary}
          </p>

          <div className="rounded-2xl overflow-hidden bg-slate-200 dark:bg-slate-800 border border-slate-200 dark:border-slate-800">
            <img
              key={`${item.id}-${heroImage}`}
              src={heroImage}
              alt={item.title}
              referrerPolicy="no-referrer"
              onError={() => {
                if (!imgHidden) setFailedImgKey(imgKey);
              }}
              className="w-full max-h-[420px] object-cover object-center"
            />
          </div>

          {loading ? (
            <div className="space-y-3 pt-2 animate-pulse">
              <div className="h-4 w-full bg-slate-200 dark:bg-slate-800 rounded" />
              <div className="h-4 w-11/12 bg-slate-200 dark:bg-slate-800 rounded" />
              <div className="h-4 w-4/5 bg-slate-200 dark:bg-slate-800 rounded" />
              <div className="h-4 w-full bg-slate-200 dark:bg-slate-800 rounded" />
            </div>
          ) : (
            <div className="space-y-4 pt-2 border-t border-slate-200 dark:border-slate-800">
              {bodyParagraphs.map((paragraph, idx) => (
                <p
                  key={idx}
                  className="font-sans font-normal text-[15.5px] md:text-[17px] leading-[1.78] text-slate-700 dark:text-slate-300"
                >
                  {paragraph}
                </p>
              ))}

              {(!article || article.paragraphs.length <= 1) && safeLink && (
                <div className="mt-6 p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Yayıncı tam metin aktarımını kısıtladığı için özet metin gösterilmektedir.
                  </p>
                  <a
                    href={safeLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[40px] px-4 py-2 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
                  >
                    <span>Orijinal Sayfaya Git</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}
            </div>
          )}
        </article>
      </div>

      {/* Bottom Safe-Area Return Bar */}
      <div className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 pb-safe flex items-center justify-between gap-3">
        <span className="text-xs text-slate-500 dark:text-slate-400 truncate">
          {item.source} · {article?.domain || domainLabel}
        </span>
        <button
          type="button"
          onClick={onClose}
          className="min-h-[44px] px-5 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
        >
          Okumayı Kapat
        </button>
      </div>
    </div>
  );
}
