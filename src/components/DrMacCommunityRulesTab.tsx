import { useMemo, useState } from 'react';
import { ChevronDown, Search, ShieldCheck, X } from './Icons';
import {
  COMMUNITY_RULE_CATEGORIES,
  DR_MAC1_COMMUNITY_RULES_QA,
  STUDENT_ATTENTION_CHECKLIST,
  type CommunityRuleCategoryId,
  type StudentAttentionPoint,
} from '../data/drMac1CommunityRules';
import type { DrMacDeckVariant } from '../utils/drMacVectorStore';

function normalizeSearch(text: string): string {
  return text
    .trim()
    .toLocaleLowerCase('tr-TR')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/â/g, 'a')
    .replace(/î/g, 'i')
    .replace(/û/g, 'u');
}

const SEVERITY_LABELS: Record<StudentAttentionPoint['severity'], string> = {
  ban: 'Ban Riski',
  cikarilma: 'Çıkarılma',
  pekistirme: 'Pekiştirme',
  gunluk: 'Günlük Kural',
};

const SEVERITY_CLASSES: Record<StudentAttentionPoint['severity'], string> = {
  ban: 'bg-rose-100 text-rose-800 border-rose-200',
  cikarilma: 'bg-amber-100 text-amber-900 border-amber-200',
  pekistirme: 'bg-orange-100 text-orange-900 border-orange-200',
  gunluk: 'bg-teal-100 text-teal-900 border-teal-200',
};

export function DrMacCommunityRulesTab({ variant = 'dr-mac' }: { variant?: DrMacDeckVariant }) {
  const isArabic = variant === 'dr-mac-2';
  const [category, setCategory] = useState<CommunityRuleCategoryId>('tumu');
  const [query, setQuery] = useState('');
  const [showChecklist, setShowChecklist] = useState(true);
  const [openIds, setOpenIds] = useState<Record<string, boolean>>(() => ({
    [DR_MAC1_COMMUNITY_RULES_QA[0]?.id || '']: true,
    [DR_MAC1_COMMUNITY_RULES_QA[1]?.id || '']: true,
  }));

  const normalizedQuery = useMemo(() => normalizeSearch(query), [query]);

  const filteredChecklist = useMemo(() => {
    if (!normalizedQuery) return STUDENT_ATTENTION_CHECKLIST;
    return STUDENT_ATTENTION_CHECKLIST.filter(
      (item) =>
        normalizeSearch(item.title).includes(normalizedQuery) ||
        normalizeSearch(item.detail).includes(normalizedQuery) ||
        normalizeSearch(item.articleRef).includes(normalizedQuery)
    );
  }, [normalizedQuery]);

  const filteredQA = useMemo(() => {
    return DR_MAC1_COMMUNITY_RULES_QA.filter((item) => {
      if (category === 'dikkat') {
        if (item.importance !== 'kritik') return false;
      } else if (category !== 'tumu' && item.category !== category) {
        return false;
      }

      if (!normalizedQuery) return true;
      return (
        normalizeSearch(item.question).includes(normalizedQuery) ||
        normalizeSearch(item.answer).includes(normalizedQuery) ||
        normalizeSearch(item.articleRef).includes(normalizedQuery) ||
        (item.attentionNote ? normalizeSearch(item.attentionNote).includes(normalizedQuery) : false)
      );
    });
  }, [category, normalizedQuery]);

  const allExpanded = useMemo(
    () => filteredQA.length > 0 && filteredQA.every((item) => Boolean(openIds[item.id])),
    [filteredQA, openIds]
  );

  const handleToggleItem = (id: string) => {
    setOpenIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleToggleAll = () => {
    if (allExpanded) {
      setOpenIds({});
    } else {
      const next: Record<string, boolean> = {};
      for (const item of filteredQA) {
        next[item.id] = true;
      }
      setOpenIds(next);
    }
  };

  const shouldRenderChecklist =
    (category === 'tumu' || category === 'dikkat') && filteredChecklist.length > 0;

  return (
    <div className="w-full max-w-4xl mx-auto px-3.5 sm:px-6 py-4 sm:py-6 space-y-4 pb-safe">
      {/* Intro Banner */}
      <section className="kindle-page rounded-2xl border p-4 sm:p-5 space-y-2.5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="space-y-1 min-w-0">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider opacity-70">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>{isArabic ? 'Dr.Mac2 · WhatsArapp 1. Kur' : 'Dr.Mac1 · WhatsEnglish Genel'}</span>
            </div>
            <h1 className="font-serif text-xl sm:text-2xl font-bold tracking-tight">
              Topluluk Kuralları (Soru &amp; Cevap)
            </h1>
            <p className="font-serif text-xs sm:text-sm opacity-80 leading-relaxed">
              Tüm maddeler ve dipnotlar öğrencinin kolayca arayabileceği soru-cevap düzeninde
              sıralanmıştır.
            </p>
          </div>

          <span className="px-2.5 py-1 rounded-xl border border-current/15 text-xs font-semibold tabular-nums shrink-0">
            {DR_MAC1_COMMUNITY_RULES_QA.length} Soru-Cevap
          </span>
        </div>

        {/* Search */}
        <div className="relative pt-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 mt-0.5 opacity-55 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Kural, madde veya konu ara (ör. 23:59, 4g, pekiştirme, afiş, diyalog, ban)..."
            className="w-full min-h-[42px] pl-10 pr-9 py-2 rounded-xl border border-slate-300 bg-white text-slate-900 font-serif text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-600"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Aramayı temizle"
              className="absolute right-2 top-1/2 -translate-y-1/2 mt-0.5 w-7 h-7 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Category Filter Chips */}
        <div className="flex flex-wrap gap-1.5 pt-0.5">
          {COMMUNITY_RULE_CATEGORIES.map((cat) => {
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`min-h-[34px] px-3 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                  active ? 'kindle-btn-active' : 'kindle-btn-secondary'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Öğrenci Nelere Dikkat Etmeli? Critical Checklist */}
      {shouldRenderChecklist && (
        <section className="kindle-page rounded-2xl border p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-serif text-base sm:text-lg font-bold">
                Öğrenci Nelere Dikkat Etmeli?
              </h2>
              <p className="font-serif text-xs opacity-75">
                Pekiştirme, çıkarılma ve ban riskini önleyen 8 temel nokta
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowChecklist((v) => !v)}
              className="min-h-[34px] px-3 rounded-xl border kindle-btn-secondary text-xs font-semibold inline-flex items-center gap-1 shrink-0 cursor-pointer"
            >
              <span>{showChecklist ? 'Gizle' : 'Göster'}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${showChecklist ? 'rotate-180' : ''}`}
              />
            </button>
          </div>

          {showChecklist && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {filteredChecklist.map((point, idx) => (
                <article
                  key={point.id}
                  className="rounded-xl border border-current/12 p-3 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-mono font-bold opacity-65">
                      #{idx + 1} · {point.articleRef}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-md border text-[10px] font-bold shrink-0 ${SEVERITY_CLASSES[point.severity]}`}
                    >
                      {SEVERITY_LABELS[point.severity]}
                    </span>
                  </div>
                  <h3 className="font-serif text-sm font-bold leading-snug">{point.title}</h3>
                  <p className="font-serif text-xs leading-relaxed opacity-85">{point.detail}</p>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Q&A Section Header */}
      <div className="flex items-center justify-between gap-2 px-0.5">
        <p className="font-serif text-xs sm:text-sm font-semibold opacity-80">
          {filteredQA.length} soru-cevap listeleniyor
        </p>
        {filteredQA.length > 0 && !normalizedQuery && (
          <button
            type="button"
            onClick={handleToggleAll}
            className="min-h-[32px] px-3 rounded-xl border kindle-btn-secondary text-xs font-semibold cursor-pointer"
          >
            {allExpanded ? 'Tümünü Kapat' : 'Tümünü Aç'}
          </button>
        )}
      </div>

      {/* Q&A Accordion List */}
      {filteredQA.length === 0 ? (
        <div className="kindle-page rounded-2xl border p-6 text-center space-y-2.5">
          <p className="font-serif text-base font-bold">Aramanızla eşleşen kural bulunamadı.</p>
          <p className="font-serif text-xs sm:text-sm opacity-75">
            Farklı bir anahtar kelime deneyin veya tüm kategorileri seçin.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCategory('tumu');
            }}
            className="min-h-[38px] px-4 rounded-xl border kindle-btn-primary text-xs font-bold cursor-pointer"
          >
            Filtreleri Temizle
          </button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredQA.map((item, idx) => {
            const isOpen = Boolean(normalizedQuery) || Boolean(openIds[item.id]);
            return (
              <article
                key={item.id}
                className="kindle-page rounded-2xl border overflow-hidden transition-colors"
              >
                <button
                  type="button"
                  onClick={() => handleToggleItem(item.id)}
                  aria-expanded={isOpen}
                  className="w-full text-left px-4 py-3.5 flex items-start justify-between gap-3 hover:bg-black/[0.03] transition-colors cursor-pointer"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-mono font-bold opacity-65">
                        S{idx + 1} · {item.articleRef}
                      </span>
                      {item.importance === 'kritik' && (
                        <span className="px-1.5 py-0.5 rounded-md border border-rose-200 bg-rose-100 text-rose-800 text-[10px] font-bold">
                          Kritik
                        </span>
                      )}
                    </div>
                    <h3 className="font-serif text-sm sm:text-base font-bold leading-snug">
                      {item.question}
                    </h3>
                  </div>

                  <ChevronDown
                    className={`w-4 h-4 shrink-0 mt-1 opacity-70 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="px-4 pb-4 pt-2 border-t border-current/10 space-y-2.5">
                    <div className="font-serif text-xs sm:text-sm leading-relaxed whitespace-pre-line opacity-95">
                      {item.answer}
                    </div>
                    {item.attentionNote && (
                      <div className="rounded-xl border border-amber-300/70 bg-amber-50/80 text-amber-950 px-3 py-2 text-xs font-serif leading-relaxed">
                        <strong className="font-bold">Dikkat:</strong> {item.attentionNote}
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
