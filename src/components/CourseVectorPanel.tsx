import { useMemo, useState } from 'react';
import { BookOpen, ChevronDown, FileText, ScrollText, Search, X } from './Icons';
import {
  getCourseVectorMeta,
  searchCourseVectors,
  type CourseQuestionSummary,
  type CourseVectorChunk,
  type CourseVectorStore,
} from '../utils/courseVectorStore';

interface QuestionSummaryCardProps {
  noteSummary?: string;
  topic?: string;
  vectorSummary?: CourseQuestionSummary | null;
  vectorChunk?: CourseVectorChunk | null;
  compact?: boolean;
}

export function CourseQuestionSummaryCard({
  noteSummary,
  topic,
  vectorSummary,
  vectorChunk,
  compact = false,
}: QuestionSummaryCardProps) {
  const [showSource, setShowSource] = useState(false);

  const summaryText = noteSummary || vectorSummary?.summary;
  if (!summaryText) return null;

  const isFromVector = !noteSummary && Boolean(vectorSummary);
  const headingLabel = isFromVector ? 'Kitap Özeti' : 'Not Özeti';
  const topicLabel = topic || vectorSummary?.topic;
  const pageNum = isFromVector && vectorSummary?.page ? vectorSummary.page : null;
  const hasExpandablePassage =
    isFromVector &&
    Boolean(vectorChunk?.text) &&
    vectorChunk!.text.length > summaryText.length + 24;

  return (
    <div
      className={`rounded-xl border border-teal-200/80 dark:border-teal-800/60 bg-teal-50/40 dark:bg-teal-950/25 ${
        compact ? 'px-3 py-2 text-xs space-y-1' : 'px-3.5 py-2.5 text-xs md:text-[13px] space-y-1.5'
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

      <p>{summaryText}</p>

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
  const [activeTab, setActiveTab] = useState<'ara' | 'ozetler'>('ara');
  const [query, setQuery] = useState('');
  const [selectedUnit, setSelectedUnit] = useState<number | 'tumu'>('tumu');
  const [expandedUnitNo, setExpandedUnitNo] = useState<number | null>(1);

  const searchHits = useMemo(() => {
    if (!store) return [];
    const trimmed = query.trim();
    if (!trimmed) return [];
    return searchCourseVectors(store, trimmed, {
      topK: 10,
      unitNo: selectedUnit === 'tumu' ? undefined : selectedUnit,
      preferKonu: true,
    });
  }, [store, query, selectedUnit]);

  const unitCounts = useMemo(() => {
    const map = new Map<number, number>();
    if (!store) return map;
    for (const ch of store.chunks) {
      map.set(ch.unitNo, (map.get(ch.unitNo) || 0) + 1);
    }
    return map;
  }, [store]);

  const catalogMeta = store ? getCourseVectorMeta(store.courseId) : null;
  const searchPlaceholder =
    catalogMeta?.searchPlaceholder || 'Ders kitabında kavram, terim veya konu başlığı arayın...';
  const quickChips = catalogMeta?.quickChips || [];

  return (
    <div className="rounded-2xl border border-teal-200/80 dark:border-teal-800/70 bg-white dark:bg-slate-900 overflow-hidden shadow-xs">
      {/* Header */}
      <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 bg-teal-50/40 dark:bg-teal-950/25 flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold text-teal-800 dark:text-teal-300">
            <BookOpen className="w-4 h-4 shrink-0" />
            <span>{store ? `${store.bookTitle} · Vektör Kaynağı` : 'Ders Kitabı Vektör Kaynağı'}</span>
          </div>
          {store && (
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              {store.publisher} · {store.chunkCount} vektör bölümü · {Object.keys(store.questionSummaries).length} soru özeti
            </p>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setActiveTab('ara')}
              className={`min-h-[30px] px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                activeTab === 'ara'
                  ? 'bg-white dark:bg-slate-900 text-teal-700 dark:text-teal-300 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              Vektör Arama
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('ozetler')}
              className={`min-h-[30px] px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                activeTab === 'ozetler'
                  ? 'bg-white dark:bg-slate-900 text-teal-700 dark:text-teal-300 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              Ünite Özetleri
            </button>
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Kitap vektör panelini kapat"
              className="min-h-[32px] min-w-[32px] flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="p-4 space-y-3">
        {loading && !store ? (
          <p className="text-xs text-slate-500 dark:text-slate-400 py-4 text-center">
            Ders kitabı vektör indeksi yükleniyor...
          </p>
        ) : error ? (
          <p className="text-xs text-rose-600 dark:text-rose-400 py-2">{error}</p>
        ) : !store ? null : activeTab === 'ara' ? (
          <div className="space-y-3">
            {/* Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={searchPlaceholder}
                className="w-full min-h-[42px] pl-9 pr-9 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50 text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600/40 focus:border-teal-600"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Aramayı temizle"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Unit Filter Bar */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedUnit('tumu')}
                className={`min-h-[30px] px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors ${
                  selectedUnit === 'tumu'
                    ? 'border-teal-700 bg-teal-700 text-white dark:border-teal-500 dark:bg-teal-600'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                Tüm Üniteler
              </button>
              {store.units.map((u) => (
                <button
                  key={u.unitNo}
                  type="button"
                  onClick={() => setSelectedUnit(u.unitNo)}
                  className={`min-h-[30px] px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors ${
                    selectedUnit === u.unitNo
                      ? 'border-teal-700 bg-teal-700 text-white dark:border-teal-500 dark:bg-teal-600'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  {u.unitNo > 0 ? `Ünite ${u.unitNo}` : 'Sözlük'}
                </button>
              ))}
            </div>

            {/* Quick Suggestion Chips when query is empty */}
            {!query.trim() ? (
              quickChips.length > 0 ? (
                <div className="space-y-2 pt-1">
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Hızlı kavram araması:
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {quickChips.map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => setQuery(term)}
                        className="min-h-[30px] px-2.5 py-1 rounded-lg border border-teal-200/80 dark:border-teal-800/70 bg-teal-50/50 dark:bg-teal-950/30 text-teal-800 dark:text-teal-200 text-[11px] font-medium hover:bg-teal-100/70 dark:hover:bg-teal-900/50 transition-colors"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null
            ) : searchHits.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 py-4 text-center">
                &ldquo;{query}&rdquo; ile eşleşen kitap bölümü bulunamadı. Farklı bir anahtar kelime deneyin.
              </p>
            ) : (
              <div className="space-y-2.5 max-h-[360px] overflow-y-auto pr-1">
                {searchHits.map((hit) => (
                  <div
                    key={hit.chunk.id}
                    className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/35 p-3 space-y-1.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                      <div className="flex flex-wrap items-center gap-1.5 font-semibold text-teal-800 dark:text-teal-300">
                        <FileText className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          {hit.chunk.unitNo > 0
                            ? `Ünite ${hit.chunk.unitNo} · ${hit.chunk.section}`
                            : `Sözlük · ${hit.chunk.section}`}
                        </span>
                      </div>
                      <span className="font-mono text-[10.5px] text-slate-500 dark:text-slate-400">
                        s. {hit.chunk.page} · %{Math.round(hit.score * 100)} eşleşme
                      </span>
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                      {hit.chunk.text}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1">
            {store.units.map((u) => {
              const isExpanded = expandedUnitNo === u.unitNo;
              const chCount = unitCounts.get(u.unitNo) || 0;
              return (
                <div
                  key={u.unitNo}
                  className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    onClick={() => setExpandedUnitNo(isExpanded ? null : u.unitNo)}
                    className="w-full px-3.5 py-2.5 text-left flex items-center justify-between gap-2 hover:bg-slate-100/70 dark:hover:bg-slate-800/60 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                        {u.unitNo > 0 ? `${u.unitNo}. Ünite — ${u.title}` : u.title}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono mt-0.5">
                        {u.pageRange} · {chCount} vektör bölümü
                      </p>
                    </div>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                        isExpanded ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isExpanded && (
                    <div className="px-3.5 pb-3 pt-1 border-t border-slate-200/60 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 leading-relaxed space-y-2">
                      <p>{u.summary}</p>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedUnit(u.unitNo);
                          setActiveTab('ara');
                        }}
                        className="text-[11px] font-semibold text-teal-700 hover:text-teal-900 dark:text-teal-300 dark:hover:text-teal-100"
                      >
                        Bu ünite içinde vektör arama yap →
                      </button>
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
