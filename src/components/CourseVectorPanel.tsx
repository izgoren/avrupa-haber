import { useMemo, useState } from 'react';
import { BookOpen, ChevronDown, ScrollText, X } from './Icons';
import type {
  CourseQuestionSummary,
  CourseVectorChunk,
  CourseVectorStore,
} from '../utils/courseVectorStore';

interface QuestionSummaryCardProps {
  noteSummary?: string;
  topic?: string;
  vectorSummary?: CourseQuestionSummary | null;
  vectorChunk?: CourseVectorChunk | null;
  compact?: boolean;
  headingOverride?: string;
}

export function CourseQuestionSummaryCard({
  noteSummary,
  topic,
  vectorSummary,
  vectorChunk,
  compact = false,
  headingOverride,
}: QuestionSummaryCardProps) {
  const [showSource, setShowSource] = useState(false);

  const summaryText = noteSummary || vectorSummary?.summary;
  if (!summaryText) return null;

  const isFromBook = !noteSummary && Boolean(vectorSummary);
  const headingLabel = headingOverride || (isFromBook ? 'Kitap Özeti' : 'Not Özeti');
  const topicLabel = topic || vectorSummary?.topic;
  const pageNum = isFromBook && vectorSummary?.page ? vectorSummary.page : null;
  const hasExpandablePassage =
    isFromBook &&
    Boolean(vectorChunk?.text) &&
    vectorChunk!.text.length > summaryText.length + 120;

  const paragraphs = summaryText
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div
      className={`rounded-xl border border-teal-200/80 dark:border-teal-800/60 bg-teal-50/40 dark:bg-teal-950/25 ${
        compact ? 'px-3 py-2 text-xs space-y-1.5' : 'px-3.5 py-2.5 text-xs md:text-[13px] space-y-2'
      } text-slate-700 dark:text-slate-200 leading-relaxed`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold text-teal-800 dark:text-teal-300">
          <ScrollText className="w-3.5 h-3.5 shrink-0" />
          <span>{headingLabel}</span>
          {topicLabel && (
            <span className="font-normal text-slate-500 dark:text-slate-400">
              · {topicLabel}
            </span>
          )}
          {pageNum !== null && (
            <span className="font-mono font-medium text-teal-700/85 dark:text-teal-300/85">
              · s. {pageNum}
            </span>
          )}
        </div>

        {hasExpandablePassage && (
          <button
            type="button"
            onClick={() => setShowSource((prev) => !prev)}
            aria-expanded={showSource}
            className="text-[11px] font-semibold text-teal-700 hover:text-teal-900 dark:text-teal-300 dark:hover:text-teal-100 inline-flex items-center gap-1 transition-colors"
          >
            <span>{showSource ? 'Metni Gizle' : 'Kitap Metnini Gör'}</span>
            <ChevronDown
              className={`w-3 h-3 transition-transform ${showSource ? 'rotate-180' : ''}`}
            />
          </button>
        )}
      </div>

      <div className="space-y-1.5">
        {paragraphs.map((para, idx) => (
          <p key={idx} className="whitespace-pre-line">
            {para}
          </p>
        ))}
      </div>

      {showSource && vectorChunk && (
        <div className="mt-1.5 pt-2 border-t border-teal-200/70 dark:border-teal-800/50 text-[11.5px] text-slate-600 dark:text-slate-300 space-y-1">
          <div className="flex flex-wrap items-center gap-1.5 text-[10.5px] font-semibold text-slate-500 dark:text-slate-400">
            <BookOpen className="w-3 h-3 shrink-0" />
            <span>{vectorChunk.section}</span>
            <span>·</span>
            <span className="font-mono">Kitap s. {vectorChunk.page}</span>
          </div>
          <p className="leading-relaxed">{vectorChunk.text}</p>
        </div>
      )}
    </div>
  );
}

interface CourseVectorExplorerProps {
  store: CourseVectorStore | null;
  loading: boolean;
  error: string | null;
  onClose?: () => void;
}

export function CourseVectorExplorer({
  store,
  loading,
  error,
  onClose,
}: CourseVectorExplorerProps) {
  const [expandedUnits, setExpandedUnits] = useState<number[]>([1]);

  const glossaryChunks = useMemo(() => {
    if (!store) return [];
    return store.chunks.filter((c) => c.unitNo === 0 && c.kind === 'sozluk');
  }, [store]);

  const regularUnitCount = useMemo(() => {
    if (!store) return 0;
    return store.units.filter((u) => u.unitNo > 0).length;
  }, [store]);

  const allExpanded = useMemo(() => {
    if (!store || store.units.length === 0) return false;
    return store.units.every((u) => expandedUnits.includes(u.unitNo));
  }, [store, expandedUnits]);

  const toggleUnit = (unitNo: number) => {
    setExpandedUnits((prev) =>
      prev.includes(unitNo) ? prev.filter((id) => id !== unitNo) : [...prev, unitNo]
    );
  };

  const toggleAllUnits = () => {
    if (!store) return;
    if (allExpanded) {
      setExpandedUnits([]);
    } else {
      setExpandedUnits(store.units.map((u) => u.unitNo));
    }
  };

  return (
    <div className="rounded-2xl border border-teal-200/80 dark:border-teal-800/70 bg-white dark:bg-slate-900 overflow-hidden shadow-xs">
      {/* Header */}
      <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 bg-teal-50/40 dark:bg-teal-950/25 flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold text-teal-800 dark:text-teal-300">
            <BookOpen className="w-4 h-4 shrink-0" />
            <span>{store ? `${store.bookTitle} · Kitap Özetleri` : 'Ders Kitabı Özetleri'}</span>
          </div>
          {store && (
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              {store.publisher} · {regularUnitCount} Ünite
              {glossaryChunks.length > 0 ? ` + Sözlük (${glossaryChunks.length} terim)` : ''} ·{' '}
              {Object.keys(store.questionSummaries).length} soru özeti
            </p>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {store && store.units.length > 0 && (
            <button
              type="button"
              onClick={toggleAllUnits}
              className="min-h-[30px] px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:text-teal-700 dark:hover:text-teal-300 hover:border-teal-300 dark:hover:border-teal-700 transition-colors"
            >
              {allExpanded ? 'Tümünü Kapat' : 'Tümünü Aç'}
            </button>
          )}
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Kitap özetleri panelini kapat"
              className="min-h-[32px] min-w-[32px] flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Body: Expanded Unit Summaries & Glossary */}
      <div className="p-4">
        {loading && !store ? (
          <p className="text-xs text-slate-500 dark:text-slate-400 py-4 text-center">
            Ders kitabı özetleri yükleniyor...
          </p>
        ) : error ? (
          <p className="text-xs text-rose-600 dark:text-rose-400 py-2">{error}</p>
        ) : !store ? null : (
          <div className="space-y-2.5 max-h-[62vh] overflow-y-auto pr-1">
            {store.units.map((u) => {
              const isExpanded = expandedUnits.includes(u.unitNo);
              const isGlossary = u.unitNo === 0 && glossaryChunks.length > 0;
              const blocks = u.summary
                .split(/\n{2,}/)
                .map((b) => b.trim())
                .filter(Boolean);

              return (
                <div
                  key={u.unitNo}
                  className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    onClick={() => toggleUnit(u.unitNo)}
                    className="w-full px-3.5 py-2.5 text-left flex items-center justify-between gap-2 hover:bg-slate-100/70 dark:hover:bg-slate-800/60 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-xs sm:text-[13px] font-semibold text-slate-900 dark:text-slate-100">
                        {u.unitNo > 0 ? `${u.unitNo}. Ünite — ${u.title}` : u.title}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono mt-0.5">
                        {u.pageRange} ·{' '}
                        {isGlossary
                          ? `${glossaryChunks.length} kavram`
                          : `${blocks.length} bölüm özeti`}
                      </p>
                    </div>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                        isExpanded ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {isExpanded && (
                    <div className="px-4 pb-4 pt-2.5 border-t border-slate-200/60 dark:border-slate-800 text-xs sm:text-[13px] text-slate-700 dark:text-slate-300 leading-relaxed space-y-2.5">
                      {isGlossary ? (
                        <>
                          <p className="text-slate-600 dark:text-slate-400">{u.summary}</p>
                          <div className="divide-y divide-slate-200/60 dark:divide-slate-800/80 rounded-lg border border-slate-200/70 dark:border-slate-800 bg-white/70 dark:bg-slate-900/50 max-h-[360px] overflow-y-auto">
                            {glossaryChunks.map((entry) => {
                              const colonIdx = entry.text.indexOf(':');
                              const term =
                                colonIdx > 0 ? entry.text.slice(0, colonIdx).trim() : entry.section;
                              const def =
                                colonIdx > 0 ? entry.text.slice(colonIdx + 1).trim() : entry.text;
                              return (
                                <div key={entry.id} className="px-3 py-2 text-xs leading-relaxed">
                                  <span className="font-semibold text-teal-800 dark:text-teal-300">
                                    {term}:
                                  </span>{' '}
                                  <span>{def}</span>{' '}
                                  <span className="font-mono text-[10.5px] text-slate-400">
                                    (s. {entry.page})
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </>
                      ) : (
                        blocks.map((block, idx) => {
                          const lines = block.split('\n');
                          const hasSubhead =
                            lines.length > 1 && lines[0].trim().endsWith(':');
                          if (hasSubhead) {
                            return (
                              <div key={idx} className="space-y-1.5 pt-1">
                                <p className="text-xs font-bold text-teal-800 dark:text-teal-300">
                                  {lines[0].trim()}
                                </p>
                                <p>{lines.slice(1).join(' ')}</p>
                              </div>
                            );
                          }
                          return <p key={idx}>{block}</p>;
                        })
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
