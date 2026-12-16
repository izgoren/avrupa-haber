import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  Check,
  ChevronLeft,
  Copy,
  Heart,
  Moon,
  Newspaper,
  RotateCcw,
  ScrollText,
  Search,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Trash2,
  X,
} from './Icons';
import { KINDLE_THEME_LABELS, type KindleTheme } from './DersTab';
import {
  ISLAMIC_GIRL_NAMES,
  MAX_SAYAC_NAME_LIMIT,
  NAME_SOURCE_OPTIONS,
  NAME_THEME_OPTIONS,
  THEME_SHORT_LABELS,
  TURKISH_ALPHABET_FILTERS,
  analyzeCustomDoubleName,
  buildCandidateSuggestions,
  getHarmonyVerdict,
  normalizeTurkish,
  pickNextHarmoniousSuggestion,
  type CustomDoubleNameAnalysis,
  type GeneratedNameSuggestion,
  type GenerationMode,
  type IslamicGirlName,
  type NameSourceType,
  type NameThemeId,
} from '../data/islamicGirlNames';

type SayacTab = 'turet' | 'elle' | 'favoriler' | 'rehber';

interface SavedFavoriteName {
  key: string;
  displayName: string;
  surname?: string;
  mode: GenerationMode;
  combinedMeaning: string;
  references: string[];
  sources: NameSourceType[];
  harmonyPercent?: number;
  savedAt: number;
}

interface SayacNameStudioProps {
  onLock: () => void;
  onExitDers?: () => void;
  kindleTheme: KindleTheme;
  onCycleKindleTheme: () => void;
}

const STORAGE_FAVORITES_KEY = 'pusula_sayac_favorites_v1';
const STORAGE_COUNTER_KEY = 'pusula_sayac_counter_v1';

function loadFavorites(): SavedFavoriteName[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_FAVORITES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveFavorites(items: SavedFavoriteName[]) {
  try {
    localStorage.setItem(STORAGE_FAVORITES_KEY, JSON.stringify(items));
  } catch {
    // ignore storage errors
  }
}

function loadCounter(): number {
  if (typeof window === 'undefined') return 1;
  try {
    const raw = Number(localStorage.getItem(STORAGE_COUNTER_KEY));
    if (!Number.isFinite(raw) || raw < 1) return 1;
    return Math.min(Math.floor(raw), MAX_SAYAC_NAME_LIMIT);
  } catch {
    return 1;
  }
}

function saveCounter(value: number) {
  try {
    localStorage.setItem(STORAGE_COUNTER_KEY, String(value));
  } catch {
    // ignore storage errors
  }
}

function formatSourceSummary(parts: IslamicGirlName[]): string {
  const hasKuran = parts.some((p) => p.source === 'kuran');
  const hasIslami = parts.some((p) => p.source === 'islami');
  if (hasKuran && hasIslami) return "Kur'an & İslami Gelenek";
  if (hasKuran) return "Kur'an'da Geçen";
  return 'İslami & Sahabiye';
}

export function SayacNameStudio({
  onLock,
  onExitDers,
  kindleTheme,
  onCycleKindleTheme,
}: SayacNameStudioProps) {
  const [activeTab, setActiveTab] = useState<SayacTab>('turet');
  const [mode, setMode] = useState<GenerationMode>('cift');
  const [sourceFilter, setSourceFilter] = useState<'tumu' | NameSourceType>('tumu');
  const [themeFilter, setThemeFilter] = useState<NameThemeId>('tumu');
  const [startsWith, setStartsWith] = useState<string>('');
  const [surname, setSurname] = useState<string>('');
  const [anchorNameId, setAnchorNameId] = useState<string | null>(null);

  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const [guideQuery, setGuideQuery] = useState('');
  const [guideSource, setGuideSource] = useState<'tumu' | NameSourceType>('tumu');
  const [customFirstName, setCustomFirstName] = useState('');
  const [customSecondName, setCustomSecondName] = useState('');

  const [favorites, setFavorites] = useState<SavedFavoriteName[]>(() => loadFavorites());
  const [generatedCount, setGeneratedCount] = useState<number>(() => loadCounter());
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const candidates = useMemo(
    () =>
      buildCandidateSuggestions({
        mode,
        source: sourceFilter,
        theme: themeFilter,
        startsWith,
        surname,
        anchorNameId,
      }),
    [mode, sourceFilter, themeFilter, startsWith, surname, anchorNameId]
  );

  const [history, setHistory] = useState<GeneratedNameSuggestion[]>(() => {
    const initialList = buildCandidateSuggestions({
      mode: 'cift',
      source: 'tumu',
      theme: 'tumu',
      startsWith: '',
      surname: '',
      anchorNameId: null,
    });
    const firstPick = pickNextHarmoniousSuggestion(initialList, []);
    return firstPick ? [firstPick] : [];
  });
  const [historyIndex, setHistoryIndex] = useState(0);

  const currentSuggestion = history[historyIndex] || null;

  const anchorNameObj = useMemo(
    () => (anchorNameId ? ISLAMIC_GIRL_NAMES.find((n) => n.id === anchorNameId) || null : null),
    [anchorNameId]
  );

  // When filters change and current suggestion no longer belongs to candidates, generate a matching one
  useEffect(() => {
    if (candidates.length === 0) {
      setHistory([]);
      setHistoryIndex(0);
      return;
    }
    const stillValid =
      currentSuggestion && candidates.some((c) => c.key === currentSuggestion.key);
    if (!stillValid) {
      const next = pickNextHarmoniousSuggestion(candidates, []);
      if (next) {
        setHistory([next]);
        setHistoryIndex(0);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [candidates]);

  const handleGenerateNext = useCallback(() => {
    if (candidates.length === 0) return;

    // If user stepped backward in history, step forward first
    if (historyIndex < history.length - 1) {
      setHistoryIndex((idx) => idx + 1);
      return;
    }

    const recentKeys = history.slice(-30).map((item) => item.key);
    const next = pickNextHarmoniousSuggestion(candidates, recentKeys);
    if (!next) return;

    setHistory((prev) => {
      const trimmed = prev.slice(-39);
      return [...trimmed, next];
    });
    setHistoryIndex((prev) => Math.min(prev + 1, 39));
    setGeneratedCount((prev) => {
      const updated = prev >= MAX_SAYAC_NAME_LIMIT ? 1 : prev + 1;
      saveCounter(updated);
      return updated;
    });
  }, [candidates, history, historyIndex]);

  const handleStepBack = useCallback(() => {
    setHistoryIndex((idx) => Math.max(0, idx - 1));
  }, []);

  const handleToggleFavorite = useCallback(
    (suggestion: GeneratedNameSuggestion) => {
      setFavorites((prev) => {
        const exists = prev.some((f) => f.key === suggestion.key);
        const next = exists
          ? prev.filter((f) => f.key !== suggestion.key)
          : [
              {
                key: suggestion.key,
                displayName: suggestion.displayName,
                surname: surname.trim() || undefined,
                mode: suggestion.mode,
                combinedMeaning: suggestion.combinedMeaning,
                references: suggestion.parts.map((p) => `${p.name}: ${p.reference}`),
                sources: suggestion.parts.map((p) => p.source),
                harmonyPercent: suggestion.harmonyPercent,
                savedAt: Date.now(),
              },
              ...prev,
            ];
        saveFavorites(next);
        return next;
      });
    },
    [surname]
  );

  const handleToggleCustomFavorite = useCallback((analysis: CustomDoubleNameAnalysis) => {
    setFavorites((prev) => {
      const exists = prev.some((f) => f.key === analysis.key);
      const refs: string[] = [];
      const sources: NameSourceType[] = [];
      if (analysis.firstMatch) {
        refs.push(`${analysis.firstMatch.name}: ${analysis.firstMatch.reference}`);
        sources.push(analysis.firstMatch.source);
      }
      if (analysis.secondMatch) {
        refs.push(`${analysis.secondMatch.name}: ${analysis.secondMatch.reference}`);
        sources.push(analysis.secondMatch.source);
      }
      if (refs.length === 0) {
        refs.push('Elle girilen çift isim');
      }
      const next = exists
        ? prev.filter((f) => f.key !== analysis.key)
        : [
            {
              key: analysis.key,
              displayName: analysis.displayName,
              surname: analysis.surname || undefined,
              mode: 'cift' as const,
              combinedMeaning: analysis.combinedMeaning,
              references: refs,
              sources,
              harmonyPercent: analysis.harmonyPercent,
              savedAt: Date.now(),
            },
            ...prev,
          ];
      saveFavorites(next);
      return next;
    });
  }, []);

  const handleToggleSingleFavorite = useCallback((item: IslamicGirlName, harmonyPercent?: number) => {
    const key = `tek:${item.id}`;
    setFavorites((prev) => {
      const exists = prev.some((f) => f.key === key);
      const next = exists
        ? prev.filter((f) => f.key !== key)
        : [
            {
              key,
              displayName: item.name,
              mode: 'tek' as const,
              combinedMeaning: item.meaning,
              references: [`${item.name}: ${item.reference}`],
              sources: [item.source],
              harmonyPercent,
              savedAt: Date.now(),
            },
            ...prev,
          ];
      saveFavorites(next);
      return next;
    });
  }, []);

  const handleRemoveFavorite = useCallback((key: string) => {
    setFavorites((prev) => {
      const next = prev.filter((f) => f.key !== key);
      saveFavorites(next);
      return next;
    });
  }, []);

  const handleCopyText = useCallback((key: string, title: string, detail: string) => {
    const text = `${title} — ${detail}`;
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedKey(key);
    window.setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? null : prev));
    }, 1500);
  }, []);

  const handlePairWithName = useCallback((item: IslamicGirlName) => {
    setMode('cift');
    setSourceFilter('tumu');
    setThemeFilter('tumu');
    setStartsWith('');
    setAnchorNameId(item.id);
    setActiveTab('turet');
  }, []);

  const handleResetFilters = useCallback(() => {
    setSourceFilter('tumu');
    setThemeFilter('tumu');
    setStartsWith('');
    setSurname('');
    setAnchorNameId(null);
  }, []);

  const activeFilterCount =
    (sourceFilter !== 'tumu' ? 1 : 0) +
    (themeFilter !== 'tumu' ? 1 : 0) +
    (startsWith ? 1 : 0) +
    (surname.trim() ? 1 : 0) +
    (anchorNameId ? 1 : 0);

  const handleInspectInCustom = useCallback((first: string, second: string) => {
    setCustomFirstName(first);
    setCustomSecondName(second);
    setActiveTab('elle');
  }, []);

  const handleSwapCustomNames = useCallback(() => {
    const firstTrim = customFirstName.trim();
    const secondTrim = customSecondName.trim();
    if (!secondTrim && firstTrim.includes(' ')) {
      const parts = firstTrim.split(/\s+/).filter(Boolean);
      if (parts.length >= 2) {
        setCustomFirstName(parts.slice(1).join(' '));
        setCustomSecondName(parts[0]);
        return;
      }
    }
    setCustomFirstName(customSecondName);
    setCustomSecondName(customFirstName);
  }, [customFirstName, customSecondName]);

  const customAnalysis = useMemo(() => {
    const firstTrim = customFirstName.trim();
    const secondTrim = customSecondName.trim();
    if (firstTrim && secondTrim) {
      return analyzeCustomDoubleName(firstTrim, secondTrim, surname);
    }
    // If user typed both names into the first input separated by space
    if (firstTrim && !secondTrim) {
      const parts = firstTrim.split(/\s+/).filter(Boolean);
      if (parts.length >= 2) {
        return analyzeCustomDoubleName(parts[0], parts.slice(1).join(' '), surname);
      }
    }
    return null;
  }, [customFirstName, customSecondName, surname]);

  const isCustomFavorite = customAnalysis
    ? favorites.some((f) => f.key === customAnalysis.key)
    : false;

  const isCurrentFavorite = currentSuggestion
    ? favorites.some((f) => f.key === currentSuggestion.key)
    : false;

  const singleHarmonyById = useMemo(() => {
    const list = buildCandidateSuggestions({
      mode: 'tek',
      source: 'tumu',
      theme: 'tumu',
      startsWith: '',
      surname,
      anchorNameId: null,
    });
    const map = new Map<string, number>();
    for (const item of list) {
      const part = item.parts[0];
      if (part) map.set(part.id, item.harmonyPercent);
    }
    return map;
  }, [surname]);

  const filteredGuideNames = useMemo(() => {
    const q = normalizeTurkish(guideQuery);
    return [...ISLAMIC_GIRL_NAMES]
      .filter((item) => {
        if (guideSource !== 'tumu' && item.source !== guideSource) return false;
        if (!q) return true;
        return (
          normalizeTurkish(item.name).includes(q) ||
          normalizeTurkish(item.meaning).includes(q) ||
          normalizeTurkish(item.reference).includes(q)
        );
      })
      .sort((a, b) => a.name.localeCompare(b.name, 'tr-TR'));
  }, [guideQuery, guideSource]);

  const KindleThemeIcon =
    kindleTheme === 'paper' ? Sun : kindleTheme === 'sepia' ? ScrollText : Moon;

  const renderFilterControls = () => (
    <div className="space-y-4">
      <div className="space-y-2">
        <p className="text-[11px] font-semibold uppercase tracking-wider opacity-65">Kaynak</p>
        <div className="grid grid-cols-3 gap-1.5">
          {NAME_SOURCE_OPTIONS.map((opt) => {
            const active = sourceFilter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSourceFilter(opt.id)}
                className={`min-h-[38px] px-2 py-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                  active ? 'kindle-btn-active' : 'kindle-btn-secondary'
                }`}
              >
                {opt.id === 'kuran' ? "Kur'an" : opt.id === 'islami' ? 'İslami' : 'Tümü'}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-[11px] font-semibold uppercase tracking-wider opacity-65">Anlam Alanı</p>
        <div className="grid grid-cols-2 gap-1.5">
          {NAME_THEME_OPTIONS.map((opt) => {
            const active = themeFilter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setThemeFilter(opt.id)}
                className={`min-h-[38px] px-2.5 py-1.5 rounded-xl border text-xs font-semibold text-left truncate transition-colors cursor-pointer ${
                  active ? 'kindle-btn-active' : 'kindle-btn-secondary'
                }`}
              >
                {opt.id === 'tumu'
                  ? 'Tümü'
                  : THEME_SHORT_LABELS[opt.id]}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[11px] font-semibold uppercase tracking-wider opacity-65">Baş Harf</p>
          {startsWith && (
            <button
              type="button"
              onClick={() => setStartsWith('')}
              className="text-xs font-semibold underline underline-offset-2 opacity-75 hover:opacity-100 cursor-pointer"
            >
              Temizle
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {TURKISH_ALPHABET_FILTERS.map((letter) => {
            const active = startsWith === letter;
            return (
              <button
                key={letter}
                type="button"
                onClick={() => {
                  setAnchorNameId(null);
                  setStartsWith((prev) => (prev === letter ? '' : letter));
                }}
                className={`w-8 h-8 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                  active ? 'kindle-btn-active' : 'kindle-btn-secondary'
                }`}
              >
                {letter}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="sayac-surname-input"
          className="block text-[11px] font-semibold uppercase tracking-wider opacity-65"
        >
          Soyadı ile Uyum (İsteğe Bağlı)
        </label>
        <div className="relative">
          <input
            id="sayac-surname-input"
            type="text"
            value={surname}
            onChange={(e) => setSurname(e.target.value)}
            placeholder="Örn: Yılmaz, Kaya, Demir"
            maxLength={28}
            className="w-full min-h-[40px] pl-3 pr-9 py-2 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-slate-700"
          />
          {surname && (
            <button
              type="button"
              onClick={() => setSurname('')}
              aria-label="Soyadını temizle"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {activeFilterCount > 0 && (
        <button
          type="button"
          onClick={handleResetFilters}
          className="w-full min-h-[38px] px-3 py-1.5 rounded-xl border kindle-btn-secondary text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Filtreleri Sıfırla</span>
        </button>
      )}
    </div>
  );

  return (
    <div
      className="kindle-reader fixed inset-0 z-[70] h-[100dvh] w-full flex flex-col overflow-hidden overscroll-none"
      data-kindle-theme={kindleTheme}
    >
      {/* Top Bar */}
      <header className="shrink-0 kindle-bar pt-safe border-b px-3 sm:px-5 min-h-[52px] flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <button
            type="button"
            onClick={onLock}
            aria-label="Dersler ekranına dön"
            className="min-h-[40px] px-2.5 sm:px-3 rounded-xl text-sm font-semibold inline-flex items-center gap-1.5 hover:bg-black/5 transition-colors shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span>Dersler</span>
          </button>

          {onExitDers && (
            <button
              type="button"
              onClick={onExitDers}
              aria-label="Haberler ekranına dön"
              className="min-h-[40px] px-2.5 sm:px-3 rounded-xl text-sm font-semibold inline-flex items-center gap-1.5 hover:bg-black/5 transition-colors shrink-0 cursor-pointer"
            >
              <Newspaper className="w-4 h-4 shrink-0" />
              <span>Haberler</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onCycleKindleTheme}
            aria-label={`Tema: ${KINDLE_THEME_LABELS[kindleTheme]}`}
            title={`Tema: ${KINDLE_THEME_LABELS[kindleTheme]}`}
            className="min-h-[40px] min-w-[40px] px-2.5 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-black/5 transition-colors cursor-pointer"
          >
            <KindleThemeIcon className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">{KINDLE_THEME_LABELS[kindleTheme]}</span>
          </button>

          {activeTab === 'turet' && (
            <button
              type="button"
              onClick={() => setFilterDrawerOpen(true)}
              className={`lg:hidden min-h-[40px] px-3 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                activeFilterCount > 0 ? 'kindle-btn-active' : 'kindle-btn-secondary'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
              <span>Filtre{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}</span>
            </button>
          )}
        </div>
      </header>

      {/* Mode Switcher Strip */}
      <nav
        aria-label="Sayaç bölümleri"
        className="shrink-0 kindle-bar border-b px-3 sm:px-5 py-1.5"
      >
        <div className="max-w-5xl mx-auto grid grid-cols-4 gap-1.5">
          {(
            [
              { id: 'turet', label: 'Türet' },
              { id: 'elle', label: 'Elle Uyum' },
              { id: 'favoriler', label: `Favori (${favorites.length})`, fullLabel: `Favoriler (${favorites.length})` },
              { id: 'rehber', label: `Rehber (${ISLAMIC_GIRL_NAMES.length})` },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[38px] px-1.5 sm:px-2.5 rounded-xl text-[11px] sm:text-sm font-bold transition-colors truncate cursor-pointer ${
                  active ? 'kindle-btn-active' : 'hover:bg-black/5 opacity-80'
                }`}
              >
                {'fullLabel' in tab ? (
                  <>
                    <span className="sm:hidden">{tab.label}</span>
                    <span className="hidden sm:inline">{tab.fullLabel}</span>
                  </>
                ) : (
                  tab.label
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* TAB 1: TÜRET (Single-Screen Fixed Ergonomics) */}
      {activeTab === 'turet' && (
        <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
          <div className="flex-1 min-h-0 max-w-5xl w-full mx-auto px-3 sm:px-5 pt-2.5 pb-2 flex flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_310px] lg:gap-5 overflow-hidden">
            {/* Left / Main Stage */}
            <div className="flex-1 min-h-0 flex flex-col gap-2.5 overflow-hidden">
              {/* Compact Meta & Single/Double Switcher */}
              <div className="shrink-0 flex items-center justify-between gap-2">
                <div className="text-xs sm:text-sm font-serif opacity-75 truncate">
                  <strong className="font-bold opacity-100">Sayaç</strong> · {generatedCount}. öneri
                  {candidates.length > 0 ? ` · ${candidates.length} uyumlu seçenek` : ''}
                </div>

                <div className="inline-flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setMode('cift');
                    }}
                    className={`min-h-[34px] px-3 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                      mode === 'cift' ? 'kindle-btn-active' : 'kindle-btn-secondary'
                    }`}
                  >
                    Çift İsim
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAnchorNameId(null);
                      setMode('tek');
                    }}
                    className={`min-h-[34px] px-3 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                      mode === 'tek' ? 'kindle-btn-active' : 'kindle-btn-secondary'
                    }`}
                  >
                    Tek İsim
                  </button>
                </div>
              </div>

              {/* Mobile Quick Source Row */}
              <div className="shrink-0 flex lg:hidden items-center gap-1.5">
                {NAME_SOURCE_OPTIONS.map((opt) => {
                  const active = sourceFilter === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSourceFilter(opt.id)}
                      className={`flex-1 min-h-[34px] px-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                        active ? 'kindle-btn-active' : 'kindle-btn-secondary'
                      }`}
                    >
                      {opt.id === 'kuran' ? "Kur'an'da Geçen" : opt.id === 'islami' ? 'İslami' : 'Tümü'}
                    </button>
                  );
                })}
              </div>

              {/* Active Anchor Notice */}
              {anchorNameObj && (
                <div className="shrink-0 flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl border kindle-page text-xs">
                  <span className="font-serif truncate">
                    Sabit ilk isim: <strong>{anchorNameObj.name}</strong> ile uyumlu eşleşmeler
                  </span>
                  <button
                    type="button"
                    onClick={() => setAnchorNameId(null)}
                    className="font-bold underline underline-offset-2 shrink-0 cursor-pointer"
                  >
                    Kaldır
                  </button>
                </div>
              )}

              {/* Primary Book-Page Focal Card */}
              <section className="flex-1 min-h-0 kindle-page rounded-2xl border p-4 sm:p-6 flex flex-col justify-between overflow-y-auto">
                {currentSuggestion ? (
                  <>
                    {/* Name Display Block */}
                    <div className="text-center space-y-2 py-2 sm:py-4">
                      <p className="text-xs font-serif tracking-wide opacity-70">
                        {formatSourceSummary(currentSuggestion.parts)}
                        {currentSuggestion.parts.length === 1
                          ? ` · ${THEME_SHORT_LABELS[currentSuggestion.parts[0].theme]}`
                          : ''}
                      </p>

                      <h1 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight leading-tight">
                        {currentSuggestion.displayName}
                      </h1>

                      {surname.trim() && (
                        <p className="font-serif text-sm sm:text-base opacity-75">
                          {currentSuggestion.displayName} {surname.trim()}
                        </p>
                      )}

                      <p className="font-serif text-xs sm:text-sm opacity-75 pt-0.5">
                        {currentSuggestion.harmonyNote}
                      </p>

                      {/* Harmony Percentage Bar */}
                      <div className="max-w-xs mx-auto pt-2 space-y-1.5">
                        <div className="flex items-center justify-between gap-2 text-xs font-serif">
                          <span className="opacity-75">
                            {getHarmonyVerdict(currentSuggestion.harmonyPercent)}
                          </span>
                          <span className="font-bold tabular-nums">
                            %{currentSuggestion.harmonyPercent} Uyum
                          </span>
                        </div>
                        <div
                          className="h-1.5 w-full rounded-full bg-current/15 overflow-hidden"
                          aria-label={`Uyum oranı yüzde ${currentSuggestion.harmonyPercent}`}
                        >
                          <div
                            className="h-full rounded-full bg-current/80 transition-all duration-300"
                            style={{ width: `${currentSuggestion.harmonyPercent}%` }}
                          />
                        </div>
                        {currentSuggestion.mode === 'cift' &&
                          currentSuggestion.parts.length === 2 && (
                            <button
                              type="button"
                              onClick={() =>
                                handleInspectInCustom(
                                  currentSuggestion.parts[0].name,
                                  currentSuggestion.parts[1].name
                                )
                              }
                              className="text-[11px] font-semibold underline underline-offset-2 opacity-70 hover:opacity-100 cursor-pointer pt-0.5"
                            >
                              Detaylı uyum analizini aç
                            </button>
                          )}
                      </div>
                    </div>

                    {/* Meaning & Verified Source Block */}
                    <div className="space-y-3 pt-3 border-t border-current/10">
                      {currentSuggestion.mode === 'cift' && currentSuggestion.parts.length === 2 ? (
                        <>
                          <p className="font-serif text-sm sm:text-base leading-relaxed text-center">
                            {currentSuggestion.combinedMeaning}
                          </p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                            {currentSuggestion.parts.map((part) => (
                              <div
                                key={part.id}
                                className="rounded-xl border border-current/10 p-3 space-y-1"
                              >
                                <div className="flex items-baseline justify-between gap-2">
                                  <h2 className="font-serif text-base font-bold">{part.name}</h2>
                                  <span className="text-[11px] font-medium opacity-70">
                                    {part.source === 'kuran' ? "Kur'an" : 'İslami'}
                                  </span>
                                </div>
                                <p className="text-xs font-serif leading-relaxed opacity-90">
                                  {part.meaning}
                                </p>
                                <p className="text-[11px] font-serif opacity-65 pt-0.5">
                                  {part.reference}
                                </p>
                              </div>
                            ))}
                          </div>
                        </>
                      ) : (
                        <div className="max-w-xl mx-auto text-center space-y-2.5 py-1">
                          <p className="font-serif text-base sm:text-lg leading-relaxed">
                            {currentSuggestion.parts[0].meaning}
                          </p>
                          <p className="text-xs sm:text-sm font-serif opacity-70">
                            Kaynak: {currentSuggestion.parts[0].reference}
                          </p>
                        </div>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="my-auto text-center space-y-3 py-6">
                    <p className="font-serif text-base font-semibold">
                      Seçilen filtrelere uygun uyumlu isim bulunamadı.
                    </p>
                    <p className="font-serif text-sm opacity-75">
                      Baş harf veya anlam filtresini genişleterek yeniden deneyebilirsiniz.
                    </p>
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="min-h-[42px] px-4 rounded-xl border kindle-btn-primary text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>Filtreleri Sıfırla</span>
                    </button>
                  </div>
                )}
              </section>
            </div>

            {/* Desktop Persistent Filter Panel */}
            <aside className="hidden lg:flex flex-col kindle-page rounded-2xl border p-4 overflow-y-auto">
              <div className="pb-3 mb-3 border-b border-current/10 flex items-center justify-between">
                <h2 className="font-serif text-base font-bold">Uyum Filtreleri</h2>
                <span className="text-xs font-serif opacity-65">
                  {ISLAMIC_GIRL_NAMES.length} isim
                </span>
              </div>
              {renderFilterControls()}
            </aside>
          </div>

          {/* Bottom Thumb-Zone Action Bar */}
          <footer className="shrink-0 kindle-bar border-t px-3 sm:px-5 pt-2.5 pb-2.5 pb-safe">
            <div className="max-w-5xl mx-auto flex items-center gap-2">
              <button
                type="button"
                onClick={handleStepBack}
                disabled={historyIndex <= 0}
                aria-label="Önceki öneri"
                title="Önceki öneri"
                className="min-h-[46px] min-w-[46px] px-3 rounded-xl border kindle-btn-secondary flex items-center justify-center disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={handleGenerateNext}
                disabled={candidates.length === 0}
                className="flex-1 min-h-[46px] px-4 rounded-xl border kindle-btn-primary text-sm sm:text-base font-bold inline-flex items-center justify-center gap-2 disabled:opacity-40 cursor-pointer"
              >
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>Yeni İsim Türet</span>
              </button>

              <button
                type="button"
                onClick={() => currentSuggestion && handleToggleFavorite(currentSuggestion)}
                disabled={!currentSuggestion}
                aria-label={isCurrentFavorite ? 'Favorilerden çıkar' : 'Favorilere kaydet'}
                title={isCurrentFavorite ? 'Favorilerden çıkar' : 'Favorilere kaydet'}
                className={`min-h-[46px] px-3.5 rounded-xl border text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-colors disabled:opacity-40 cursor-pointer ${
                  isCurrentFavorite ? 'kindle-btn-active' : 'kindle-btn-secondary'
                }`}
              >
                <Heart
                  className="w-4 h-4 shrink-0"
                  fill={isCurrentFavorite ? 'currentColor' : 'none'}
                />
                <span className="hidden sm:inline">
                  {isCurrentFavorite ? 'Kaydedildi' : 'Kaydet'}
                </span>
              </button>

              <button
                type="button"
                onClick={() =>
                  currentSuggestion &&
                  handleCopyText(
                    currentSuggestion.key,
                    surname.trim()
                      ? `${currentSuggestion.displayName} ${surname.trim()}`
                      : currentSuggestion.displayName,
                    currentSuggestion.combinedMeaning
                  )
                }
                disabled={!currentSuggestion}
                aria-label="İsmi kopyala"
                title="İsmi kopyala"
                className="min-h-[46px] min-w-[46px] px-3 rounded-xl border kindle-btn-secondary flex items-center justify-center disabled:opacity-40 cursor-pointer"
              >
                {currentSuggestion && copiedKey === currentSuggestion.key ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </button>
            </div>
          </footer>
        </div>
      )}

      {/* TAB 2: ELLE ÇİFT İSİM UYUMU */}
      {activeTab === 'elle' && (
        <div className="flex-1 min-h-0 overflow-y-auto px-3 sm:px-5 py-3 pb-safe">
          <div className="max-w-4xl mx-auto space-y-3">
            {/* Manual Input Card */}
            <section className="kindle-page rounded-2xl border p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h1 className="font-serif text-lg sm:text-xl font-bold">
                    Elle Çift İsim Uyumu
                  </h1>
                  <p className="font-serif text-xs sm:text-sm opacity-75">
                    İki ismi girin; ses geçişi, ünlü uyumu, hece ritmi ve anlam oranını anında görün.
                  </p>
                </div>
                {(customFirstName || customSecondName) && (
                  <button
                    type="button"
                    onClick={() => {
                      setCustomFirstName('');
                      setCustomSecondName('');
                    }}
                    className="min-h-[34px] px-2.5 rounded-xl border kindle-btn-secondary text-xs font-semibold shrink-0 cursor-pointer"
                  >
                    Temizle
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] gap-2 items-end">
                <div className="space-y-1">
                  <label
                    htmlFor="sayac-custom-first"
                    className="block text-[11px] font-semibold uppercase tracking-wider opacity-70"
                  >
                    1. İsim
                  </label>
                  <input
                    id="sayac-custom-first"
                    type="text"
                    value={customFirstName}
                    onChange={(e) => setCustomFirstName(e.target.value)}
                    placeholder="Örn: Meryem"
                    maxLength={32}
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-slate-700"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleSwapCustomNames}
                  disabled={!customFirstName.trim() && !customSecondName.trim()}
                  aria-label="İsimlerin sırasını değiştir"
                  title="İsimlerin sırasını değiştir"
                  className="min-h-[42px] min-w-[42px] px-3 rounded-xl border kindle-btn-secondary inline-flex items-center justify-center gap-1.5 text-xs font-semibold disabled:opacity-40 cursor-pointer"
                >
                  <ArrowLeftRight className="w-4 h-4 shrink-0" />
                  <span className="sm:hidden">Sırayı Değiştir</span>
                </button>

                <div className="space-y-1">
                  <label
                    htmlFor="sayac-custom-second"
                    className="block text-[11px] font-semibold uppercase tracking-wider opacity-70"
                  >
                    2. İsim
                  </label>
                  <input
                    id="sayac-custom-second"
                    type="text"
                    value={customSecondName}
                    onChange={(e) => setCustomSecondName(e.target.value)}
                    placeholder="Örn: Nur"
                    maxLength={32}
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-slate-700"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="sayac-custom-surname"
                  className="block text-[11px] font-semibold uppercase tracking-wider opacity-70"
                >
                  Soyadı (İsteğe Bağlı)
                </label>
                <div className="relative">
                  <input
                    id="sayac-custom-surname"
                    type="text"
                    value={surname}
                    onChange={(e) => setSurname(e.target.value)}
                    placeholder="Örn: Yılmaz, Kaya, Demir"
                    maxLength={28}
                    className="w-full min-h-[40px] pl-3 pr-9 py-2 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-slate-700"
                  />
                  {surname && (
                    <button
                      type="button"
                      onClick={() => setSurname('')}
                      aria-label="Soyadını temizle"
                      className="absolute right-1.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {!customAnalysis && (
                <div className="pt-1 space-y-1.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider opacity-60">
                    Hızlı Örnekler
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      ['Meryem', 'Nur'],
                      ['Elif', 'Asel'],
                      ['Zeyneb', 'Ravza'],
                      ['Hira', 'Zehra'],
                      ['Eslem', 'Sena'],
                    ].map(([first, second]) => (
                      <button
                        key={`${first}-${second}`}
                        type="button"
                        onClick={() => {
                          setCustomFirstName(first);
                          setCustomSecondName(second);
                        }}
                        className="min-h-[34px] px-3 rounded-xl border kindle-btn-secondary text-xs font-semibold cursor-pointer"
                      >
                        {first} {second}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* Live Compatibility Analysis Result */}
            {customAnalysis && (
              <section className="kindle-page rounded-2xl border p-4 sm:p-6 space-y-4">
                <div className="text-center space-y-2">
                  <p className="text-xs font-serif opacity-70">
                    {customAnalysis.firstSyllables}+{customAnalysis.secondSyllables} hece (
                    {customAnalysis.totalSyllables} hece)
                  </p>
                  <h2 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight leading-tight">
                    {customAnalysis.displayName}
                  </h2>
                  {customAnalysis.surname && (
                    <p className="font-serif text-sm sm:text-base opacity-75">
                      {customAnalysis.displayName} {customAnalysis.surname}
                    </p>
                  )}

                  {/* Overall Percentage Gauge */}
                  <div className="max-w-sm mx-auto pt-2 space-y-1.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-serif text-sm font-bold">
                        {customAnalysis.verdict}
                      </span>
                      <span className="font-serif text-2xl sm:text-3xl font-bold tabular-nums">
                        %{customAnalysis.harmonyPercent}
                      </span>
                    </div>
                    <div
                      className="h-2.5 w-full rounded-full bg-current/15 overflow-hidden"
                      aria-label={`Genel uyum oranı yüzde ${customAnalysis.harmonyPercent}`}
                    >
                      <div
                        className="h-full rounded-full bg-current/85 transition-all duration-300"
                        style={{ width: `${customAnalysis.harmonyPercent}%` }}
                      />
                    </div>
                    <p className="font-serif text-xs opacity-75">{customAnalysis.summaryNote}</p>
                  </div>
                </div>

                {/* Reverse-order suggestion if better */}
                {customAnalysis.reversePercent >= customAnalysis.harmonyPercent + 2 && (
                  <div className="rounded-xl border border-current/15 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-serif">
                      Ters sıra daha uyumlu:{' '}
                      <strong>
                        {customAnalysis.reverseDisplayName} (%{customAnalysis.reversePercent})
                      </strong>
                    </span>
                    <button
                      type="button"
                      onClick={handleSwapCustomNames}
                      className="min-h-[32px] px-3 rounded-lg border kindle-btn-secondary font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <ArrowLeftRight className="w-3.5 h-3.5" />
                      <span>Sırayı Değiştir</span>
                    </button>
                  </div>
                )}

                {/* Metric Breakdown */}
                <div className="space-y-2.5 pt-2 border-t border-current/10">
                  <p className="text-[11px] font-semibold uppercase tracking-wider opacity-65">
                    Uyum Oranı Dağılımı
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {customAnalysis.metrics.map((metric) => (
                      <div
                        key={metric.id}
                        className="rounded-xl border border-current/10 p-3 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs font-bold">
                          <span>{metric.label}</span>
                          <span className="tabular-nums">%{metric.percent}</span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-current/15 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-current/80 transition-all duration-300"
                            style={{ width: `${metric.percent}%` }}
                          />
                        </div>
                        <p className="font-serif text-xs leading-relaxed opacity-80">
                          {metric.note}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Individual Name Details */}
                <div className="space-y-2.5 pt-2 border-t border-current/10">
                  <p className="font-serif text-sm leading-relaxed text-center opacity-90">
                    {customAnalysis.combinedMeaning}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {[
                      {
                        label: '1. İsim',
                        name: customAnalysis.firstName,
                        syllables: customAnalysis.firstSyllables,
                        match: customAnalysis.firstMatch,
                      },
                      {
                        label: '2. İsim',
                        name: customAnalysis.secondName,
                        syllables: customAnalysis.secondSyllables,
                        match: customAnalysis.secondMatch,
                      },
                    ].map((entry) => (
                      <div
                        key={entry.label}
                        className="rounded-xl border border-current/10 p-3 space-y-1"
                      >
                        <div className="flex items-baseline justify-between gap-2">
                          <h3 className="font-serif text-base font-bold">{entry.name}</h3>
                          <span className="text-[11px] font-medium opacity-70">
                            {entry.syllables} hece ·{' '}
                            {entry.match
                              ? entry.match.source === 'kuran'
                                ? "Kur'an"
                                : 'İslami'
                              : 'Özel'}
                          </span>
                        </div>
                        {entry.match ? (
                          <>
                            <p className="text-xs font-serif leading-relaxed opacity-90">
                              {entry.match.meaning}
                            </p>
                            <p className="text-[11px] font-serif opacity-65 pt-0.5">
                              {entry.match.reference}
                            </p>
                          </>
                        ) : (
                          <p className="text-xs font-serif leading-relaxed opacity-75">
                            Rehberde kayıtlı değil; ses geçişi, ünlü uyumu ve hece ritmi üzerinden
                            analiz edildi.
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 pt-2 border-t border-current/10">
                  <button
                    type="button"
                    onClick={() => handleToggleCustomFavorite(customAnalysis)}
                    className={`flex-1 min-h-[44px] px-4 rounded-xl border text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                      isCustomFavorite ? 'kindle-btn-active' : 'kindle-btn-primary'
                    }`}
                  >
                    <Heart
                      className="w-4 h-4 shrink-0"
                      fill={isCustomFavorite ? 'currentColor' : 'none'}
                    />
                    <span>{isCustomFavorite ? 'Favorilerde Kayıtlı' : 'Favorilere Kaydet'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      handleCopyText(
                        customAnalysis.key,
                        customAnalysis.surname
                          ? `${customAnalysis.displayName} ${customAnalysis.surname}`
                          : customAnalysis.displayName,
                        `Uyum Oranı: %${customAnalysis.harmonyPercent} (${customAnalysis.verdict}) · ${customAnalysis.combinedMeaning}`
                      )
                    }
                    className="min-h-[44px] px-4 rounded-xl border kindle-btn-secondary text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    {copiedKey === customAnalysis.key ? (
                      <>
                        <Check className="w-4 h-4 shrink-0" />
                        <span>Kopyalandı</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4 shrink-0" />
                        <span>Kopyala</span>
                      </>
                    )}
                  </button>
                </div>
              </section>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: FAVORİLER */}
      {activeTab === 'favoriler' && (
        <div className="flex-1 min-h-0 overflow-y-auto px-3 sm:px-5 py-3 pb-safe">
          <div className="max-w-4xl mx-auto space-y-2.5">
            {favorites.length === 0 ? (
              <div className="kindle-page rounded-2xl border p-6 sm:p-8 text-center space-y-3 mt-4">
                <p className="font-serif text-lg font-bold">Henüz kaydedilmiş isim yok</p>
                <p className="font-serif text-sm opacity-75 max-w-md mx-auto">
                  Beğendiğiniz Kur&apos;an ve İslami kız isimlerini kalp düğmesiyle burada
                  biriktirebilirsiniz.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('turet')}
                  className="min-h-[42px] px-5 rounded-xl border kindle-btn-primary text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>İsim Türetmeye Dön</span>
                </button>
              </div>
            ) : (
              favorites.map((fav) => {
                const fullTitle = fav.surname
                  ? `${fav.displayName} ${fav.surname}`
                  : fav.displayName;
                return (
                  <article
                    key={fav.key}
                    className="kindle-page rounded-2xl border p-4 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-baseline gap-2">
                          <h2 className="font-serif text-xl sm:text-2xl font-bold leading-tight">
                            {fullTitle}
                          </h2>
                          {typeof fav.harmonyPercent === 'number' && (
                            <span className="text-xs font-bold tabular-nums opacity-80">
                              %{fav.harmonyPercent} Uyum
                            </span>
                          )}
                        </div>
                        <p className="text-xs font-serif opacity-65 mt-0.5">
                          {fav.mode === 'cift' ? 'Çift İsim' : 'Tek İsim'} ·{' '}
                          {fav.references.join(' · ')}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleCopyText(fav.key, fullTitle, fav.combinedMeaning)}
                          aria-label="Kopyala"
                          className="min-h-[38px] min-w-[38px] rounded-xl border kindle-btn-secondary flex items-center justify-center cursor-pointer"
                        >
                          {copiedKey === fav.key ? (
                            <Check className="w-4 h-4" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveFavorite(fav.key)}
                          aria-label="Favoriden kaldır"
                          className="min-h-[38px] min-w-[38px] rounded-xl border kindle-btn-secondary flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <p className="font-serif text-sm leading-relaxed opacity-90">
                      {fav.combinedMeaning}
                    </p>
                  </article>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* TAB 3: İSİM REHBERİ */}
      {activeTab === 'rehber' && (
        <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
          <div className="shrink-0 max-w-4xl w-full mx-auto px-3 sm:px-5 pt-2.5 pb-2 space-y-2">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 opacity-55" />
              <input
                type="search"
                value={guideQuery}
                onChange={(e) => setGuideQuery(e.target.value)}
                placeholder="İsim, anlam veya sure ara..."
                className="w-full min-h-[42px] pl-10 pr-9 py-2 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-slate-700"
              />
              {guideQuery && (
                <button
                  type="button"
                  onClick={() => setGuideQuery('')}
                  aria-label="Aramayı temizle"
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-lg flex items-center justify-center text-slate-500 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              {NAME_SOURCE_OPTIONS.map((opt) => {
                const active = guideSource === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setGuideSource(opt.id)}
                    className={`flex-1 min-h-[34px] px-2.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                      active ? 'kindle-btn-active' : 'kindle-btn-secondary'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto px-3 sm:px-5 pb-4 pb-safe">
            <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {filteredGuideNames.map((item) => {
                const isFav = favorites.some((f) => f.key === `tek:${item.id}`);
                const singlePercent = singleHarmonyById.get(item.id) ?? 88;
                return (
                  <article
                    key={item.id}
                    className="kindle-page rounded-2xl border p-3.5 flex flex-col justify-between gap-2"
                  >
                    <div className="space-y-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <div className="flex items-baseline gap-2 min-w-0">
                          <h3 className="font-serif text-lg font-bold truncate">{item.name}</h3>
                          <span className="text-xs font-bold tabular-nums opacity-75 shrink-0">
                            %{singlePercent}
                          </span>
                        </div>
                        <span className="text-[11px] font-serif opacity-65 shrink-0">
                          {item.source === 'kuran' ? "Kur'an" : 'İslami'} ·{' '}
                          {THEME_SHORT_LABELS[item.theme]}
                        </span>
                      </div>
                      <p className="font-serif text-xs sm:text-sm leading-relaxed opacity-90">
                        {item.meaning}
                      </p>
                      <p className="text-[11px] font-serif opacity-65">{item.reference}</p>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-current/10">
                      <button
                        type="button"
                        onClick={() => handlePairWithName(item)}
                        className="min-h-[34px] px-3 rounded-xl border kindle-btn-secondary text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Uyumlu Çift Türet</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleToggleSingleFavorite(item, singlePercent)}
                        aria-label={isFav ? 'Favorilerden çıkar' : 'Favorilere ekle'}
                        className={`min-h-[34px] min-w-[34px] px-2.5 rounded-xl border inline-flex items-center justify-center cursor-pointer ${
                          isFav ? 'kindle-btn-active' : 'kindle-btn-secondary'
                        }`}
                      >
                        <Heart className="w-3.5 h-3.5" fill={isFav ? 'currentColor' : 'none'} />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Filter Sheet (No backdrop-blur for crisp Kindle corners) */}
      {filterDrawerOpen && (
        <div
          className="fixed inset-0 z-[80] bg-black/55 flex items-end justify-center lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Uyum Filtreleri"
          onClick={() => setFilterDrawerOpen(false)}
        >
          <div
            className="w-full max-w-lg kindle-page rounded-t-3xl border-t max-h-[82dvh] flex flex-col overflow-hidden pb-safe"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 border-b border-current/10 flex items-center justify-between">
              <h2 className="font-serif text-base font-bold">Uyum Filtreleri</h2>
              <button
                type="button"
                onClick={() => setFilterDrawerOpen(false)}
                aria-label="Kapat"
                className="min-h-[36px] min-w-[36px] rounded-xl flex items-center justify-center hover:bg-black/5 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 overflow-y-auto">{renderFilterControls()}</div>
            <div className="px-4 pb-3 pt-2 border-t border-current/10">
              <button
                type="button"
                onClick={() => setFilterDrawerOpen(false)}
                className="w-full min-h-[44px] rounded-xl border kindle-btn-primary text-sm font-bold cursor-pointer"
              >
                Uygula ({candidates.length} seçenek)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
