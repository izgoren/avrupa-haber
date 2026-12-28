import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Download,
  Home,
  Lock,
  Moon,
  ScrollText,
  Search,
  Sun,
  TrendingDown,
} from './Icons';
import {
  STATEMENT_CARDS,
  STATEMENT_TRANSACTIONS,
  SPECIFIC_INSIGHTS,
  buildInstallmentProjection,
  computeStatementAggregates,
  type ExpenseCategory,
  type StatementCardId,
  type TxType,
} from '../data/ozelStatementsData';

type KindleTheme = 'paper' | 'sepia' | 'night';
type OzelTab = 'ozet' | 'spesifik' | 'taksit' | 'islemler' | 'odeme';

interface OzelExpenseStudioProps {
  onLock: () => void;
  onExitDers?: () => void;
  kindleTheme: KindleTheme;
  onCycleKindleTheme?: () => void;
}

const PAID_STORAGE_KEY = 'avrupa-pusula:ozel-paid-cards-2026-12';

const KINDLE_THEME_LABELS: Record<KindleTheme, string> = {
  paper: 'Kağıt',
  sepia: 'Sepya',
  night: 'Gece',
};

function formatTRY(amount: number, showSign = false): string {
  const abs = Math.abs(amount);
  const formatted = new Intl.NumberFormat('tr-TR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(abs);
  if (amount < 0) return `-${formatted} TL`;
  if (showSign && amount > 0) return `+${formatted} TL`;
  return `${formatted} TL`;
}

function loadPaidCards(): Record<StatementCardId, boolean> {
  if (typeof window === 'undefined') {
    return {
      'vakif-7012': false,
      'vakif-1404': false,
      'enpara-8275': false,
      'isbank-4181': false,
      'kuveyt-1555': false,
    };
  }
  try {
    const raw = window.localStorage.getItem(PAID_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<Record<StatementCardId, boolean>>;
      return {
        'vakif-7012': Boolean(parsed['vakif-7012']),
        'vakif-1404': Boolean(parsed['vakif-1404']),
        'enpara-8275': Boolean(parsed['enpara-8275']),
        'isbank-4181': Boolean(parsed['isbank-4181']),
        'kuveyt-1555': Boolean(parsed['kuveyt-1555']),
      };
    }
  } catch {
    // ignore storage errors
  }
  return {
    'vakif-7012': false,
    'vakif-1404': false,
    'enpara-8275': false,
    'isbank-4181': false,
    'kuveyt-1555': false,
  };
}

export function OzelExpenseStudio({
  onLock,
  onExitDers,
  kindleTheme,
  onCycleKindleTheme,
}: OzelExpenseStudioProps) {
  const [activeTab, setActiveTab] = useState<OzelTab>('ozet');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCardFilter, setSelectedCardFilter] = useState<StatementCardId | 'all'>('all');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<ExpenseCategory | 'all'>('all');
  const [selectedTypeFilter, setSelectedTypeFilter] = useState<TxType | 'all'>('all');
  const [sortBy, setSortBy] = useState<'amount-desc' | 'date-desc'>('amount-desc');
  const [paidCards, setPaidCards] = useState<Record<StatementCardId, boolean>>(() =>
    loadPaidCards()
  );

  const agg = useMemo(() => computeStatementAggregates(), []);
  const projection = useMemo(() => buildInstallmentProjection(), []);
  const cardById = useMemo(
    () => new Map(STATEMENT_CARDS.map((c) => [c.id, c])),
    []
  );

  const sortedCardsByDue = useMemo(
    () => [...STATEMENT_CARDS].sort((a, b) => a.dueDateIso.localeCompare(b.dueDateIso)),
    []
  );

  const filteredTransactions = useMemo(() => {
    const q = searchQuery.trim().toLocaleLowerCase('tr-TR');
    const list = STATEMENT_TRANSACTIONS.filter((tx) => {
      if (selectedCardFilter !== 'all' && tx.cardId !== selectedCardFilter) return false;
      if (selectedCategoryFilter !== 'all' && tx.category !== selectedCategoryFilter) return false;
      if (selectedTypeFilter !== 'all' && tx.type !== selectedTypeFilter) return false;
      if (q) {
        const card = cardById.get(tx.cardId);
        const hay = `${tx.merchant} ${tx.merchantGroup} ${tx.category} ${tx.date} ${card?.bank || ''} ${tx.note || ''}`.toLocaleLowerCase('tr-TR');
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    return [...list].sort((a, b) => {
      if (sortBy === 'amount-desc') return Math.abs(b.amount) - Math.abs(a.amount);
      return b.dateIso.localeCompare(a.dateIso);
    });
  }, [
    searchQuery,
    selectedCardFilter,
    selectedCategoryFilter,
    selectedTypeFilter,
    sortBy,
    cardById,
  ]);

  const filteredNetTotal = useMemo(
    () => filteredTransactions.reduce((s, t) => s + t.amount, 0),
    [filteredTransactions]
  );

  const remainingToPay = useMemo(
    () =>
      STATEMENT_CARDS.reduce(
        (sum, card) => (paidCards[card.id] ? sum : sum + card.currentDebt),
        0
      ),
    [paidCards]
  );

  const paidCount = useMemo(
    () => STATEMENT_CARDS.filter((c) => paidCards[c.id]).length,
    [paidCards]
  );

  const toggleCardPaid = (cardId: StatementCardId) => {
    setPaidCards((prev) => {
      const next = { ...prev, [cardId]: !prev[cardId] };
      try {
        window.localStorage.setItem(PAID_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const openFilteredTransactions = (opts: {
    cardId?: StatementCardId;
    category?: ExpenseCategory;
    type?: TxType;
  }) => {
    setSelectedCardFilter(opts.cardId || 'all');
    setSelectedCategoryFilter(opts.category || 'all');
    setSelectedTypeFilter(opts.type || 'all');
    setSearchQuery('');
    setActiveTab('islemler');
  };

  const exportCsv = () => {
    const header = ['Tarih', 'Banka / Kart', 'Alt Kart', 'İşyeri', 'Kategori', 'Tip', 'Taksit', 'Tutar (TL)'];
    const rows = filteredTransactions.map((tx) => {
      const card = cardById.get(tx.cardId);
      return [
        tx.date,
        card ? `${card.bank} ${card.cardName}` : tx.cardId,
        tx.subCard || '-',
        `"${tx.merchant.replace(/"/g, '""')}"`,
        tx.category,
        tx.type,
        tx.installmentLabel || '-',
        tx.amount.toFixed(2).replace('.', ','),
      ].join(';');
    });
    const csv = '\uFEFF' + [header.join(';'), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ozel-ekstre-analizi-aralik-2026.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const maxCategoryTotal = agg.categories[0]?.total || 1;
  const maxProjectionTotal = Math.max(...projection.map((p) => p.total), 1);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Özel — Kişisel Ekstre ve Harcama Analizi"
      data-kindle-theme={kindleTheme}
      className="kindle-reader fixed inset-0 z-[70] h-[100dvh] w-full flex flex-col overflow-hidden overscroll-none"
    >
      {/* Top Bar */}
      <header className="kindle-bar pt-safe shrink-0 h-13 px-3 sm:px-5 border-b flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <button
            type="button"
            onClick={onLock}
            aria-label="Dersler ekranına dön"
            title="Dersler ekranına dön"
            className="kindle-btn-secondary w-9 h-9 rounded-lg inline-flex items-center justify-center shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          {onExitDers && (
            <button
              type="button"
              onClick={onExitDers}
              aria-label="Anasayfaya dön"
              className="kindle-btn-secondary h-9 px-2.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Home className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">Anasayfa</span>
            </button>
          )}
          <div className="min-w-0 pl-1">
            <h1 className="font-serif text-sm sm:text-base font-bold tracking-tight truncate">
              Özel · Ekstre Analizi
            </h1>
            <p className="text-[11px] opacity-65 truncate">
              Aralık 2026 · 5 Kart · 66 Hareket
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {onCycleKindleTheme && (
            <button
              type="button"
              onClick={onCycleKindleTheme}
              title={`Tema: ${KINDLE_THEME_LABELS[kindleTheme]}`}
              aria-label={`Tema: ${KINDLE_THEME_LABELS[kindleTheme]}`}
              className="kindle-btn-secondary w-9 h-9 rounded-lg inline-flex items-center justify-center shrink-0 cursor-pointer"
            >
              {kindleTheme === 'night' ? (
                <Moon className="w-4 h-4" />
              ) : kindleTheme === 'sepia' ? (
                <ScrollText className="w-4 h-4" />
              ) : (
                <Sun className="w-4 h-4" />
              )}
            </button>
          )}
          <button
            type="button"
            onClick={onLock}
            className="kindle-btn-secondary h-9 px-2.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5 shrink-0" />
            <span>Kilitle</span>
          </button>
        </div>
      </header>

      {/* Single-Row Navigation Tabs */}
      <nav
        aria-label="Ekstre analiz sekmeleri"
        className="kindle-bar shrink-0 border-b px-3 sm:px-5 py-2 overflow-x-auto no-scrollbar"
      >
        <div className="max-w-5xl mx-auto flex items-center gap-1.5">
          {(
            [
              { id: 'ozet', label: 'Genel Bakış' },
              { id: 'spesifik', label: `Spesifik Analiz (${SPECIFIC_INSIGHTS.length})` },
              { id: 'taksit', label: 'Taksit Takvimi' },
              { id: 'islemler', label: `İşlemler (${STATEMENT_TRANSACTIONS.length})` },
              { id: 'odeme', label: `Ödeme Planı (${paidCount}/5)` },
            ] as { id: OzelTab; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 ${
                activeTab === tab.id ? 'kindle-btn-active' : 'kindle-btn-secondary'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </nav>

      {/* Scrollable Workspace */}
      <main className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden">
        <div className="max-w-5xl mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-5 pb-safe">
          {/* ==================== TAB 1: GENEL BAKIŞ ==================== */}
          {activeTab === 'ozet' && (
            <>
              {/* Executive KPI Strip */}
              <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="kindle-page rounded-xl border p-4 space-y-1">
                  <p className="text-xs opacity-65">Toplam Dönem Borcu</p>
                  <p className="font-mono text-lg sm:text-2xl font-bold tabular-nums tracking-tight">
                    {formatTRY(agg.totalCurrentDebt)}
                  </p>
                  <p className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1">
                    <TrendingDown className="w-3.5 h-3.5 shrink-0" />
                    <span className="tabular-nums">
                      Önceki aya göre {agg.deltaPct.toFixed(1)}% ({formatTRY(agg.deltaFromPrev)})
                    </span>
                  </p>
                </div>

                <div className="kindle-page rounded-xl border p-4 space-y-1">
                  <p className="text-xs opacity-65">Taksit / Peşin Dağılımı</p>
                  <p className="font-mono text-lg sm:text-2xl font-bold tabular-nums tracking-tight">
                    {formatTRY(agg.installmentTotal)}
                  </p>
                  <p className="text-[11px] opacity-75 tabular-nums">
                    %{((agg.installmentTotal / agg.totalCurrentDebt) * 100).toFixed(1)} taksit · Peşin{' '}
                    {formatTRY(agg.cashTotal)}
                  </p>
                </div>

                <div className="kindle-page rounded-xl border p-4 space-y-1">
                  <p className="text-xs opacity-65">Kullanılabilir Hazır Puan</p>
                  <p className="font-mono text-lg sm:text-2xl font-bold tabular-nums tracking-tight text-teal-800 dark:text-teal-300">
                    {formatTRY(agg.totalRewards)}
                  </p>
                  <p className="text-[11px] opacity-75 tabular-nums">
                    Worldpuan 3.096,53 · MaxiPuan 800,00
                  </p>
                </div>

                <div className="kindle-page rounded-xl border p-4 space-y-1">
                  <p className="text-xs opacity-65">Toplam Limit / Kullanım</p>
                  <p className="font-mono text-lg sm:text-2xl font-bold tabular-nums tracking-tight">
                    %{agg.limitUtilizationPct.toFixed(1)}
                  </p>
                  <p className="text-[11px] opacity-75 tabular-nums">
                    Ortak düzeltmeli limit {formatTRY(agg.totalUniqueLimit)}
                  </p>
                </div>
              </section>

              {/* Top Priority Alert Strip */}
              <section className="kindle-page rounded-xl border p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <p className="text-xs font-semibold text-rose-700 dark:text-rose-400">
                    Öne Çıkan 3 Kritik Tespit · 410,20 TL Faiz + 139 TL Hong Kong Abonelik + 31.12 Enpara Ödemesi
                  </p>
                  <p className="text-xs sm:text-sm opacity-80 leading-relaxed">
                    VakıfBank 1404’te geç/parçalı ödeme yüzünden 410,20 TL faiz oluşmuş; Kuveyt Türk sanal kartta resmi olmayan Chatbotgpt.app çekimi var; Enpara (17.809,50 TL · %4,08 faiz) son ödeme tarihi 31.12.2026.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('spesifik')}
                  className="kindle-btn-primary min-h-[42px] px-4 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Spesifik Analizi Aç</span>
                  <ChevronRight className="w-4 h-4 shrink-0" />
                </button>
              </section>

              {/* 5 Credit Cards Comparison Table */}
              <section className="kindle-page rounded-xl border overflow-hidden">
                <div className="px-4 sm:px-5 py-3.5 border-b border-black/10 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-serif text-base font-bold">5 Kart Özeti ve Kıyaslama</h2>
                    <p className="text-xs opacity-65">
                      Önceki dönem toplam {formatTRY(agg.totalPreviousBalance)} borcun tamamı ödenmiştir
                    </p>
                  </div>
                  <p className="text-xs font-mono opacity-75 tabular-nums">
                    Toplam Asgari: {formatTRY(agg.totalMinPayment)}
                  </p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-black/10 text-[11px] opacity-65">
                        <th className="py-2.5 px-4 font-semibold">Banka / Kart</th>
                        <th className="py-2.5 px-3 font-semibold">Son Ödeme</th>
                        <th className="py-2.5 px-3 font-semibold text-right">Dönem Borcu</th>
                        <th className="py-2.5 px-3 font-semibold text-right">Pay</th>
                        <th className="py-2.5 px-3 font-semibold text-right">Asgari</th>
                        <th className="py-2.5 px-3 font-semibold text-right">Faiz / Ay</th>
                        <th className="py-2.5 px-4 font-semibold text-right">Puan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/10">
                      {STATEMENT_CARDS.map((card) => {
                        const share = (card.currentDebt / agg.totalCurrentDebt) * 100;
                        return (
                          <tr
                            key={card.id}
                            onClick={() => openFilteredTransactions({ cardId: card.id })}
                            className="hover:bg-black/[0.03] transition-colors cursor-pointer"
                          >
                            <td className="py-3 px-4">
                              <div className="font-semibold">{card.bank} · {card.cardName}</div>
                              <div className="text-[11px] opacity-65 font-mono">
                                {card.maskedNo} · Kesim {card.statementDate}
                              </div>
                            </td>
                            <td className="py-3 px-3 font-mono tabular-nums whitespace-nowrap">
                              {card.dueDate}
                            </td>
                            <td className="py-3 px-3 font-mono font-bold tabular-nums text-right whitespace-nowrap">
                              {formatTRY(card.currentDebt)}
                            </td>
                            <td className="py-3 px-3 font-mono tabular-nums text-right opacity-75 whitespace-nowrap">
                              %{share.toFixed(1)}
                            </td>
                            <td className="py-3 px-3 font-mono tabular-nums text-right whitespace-nowrap">
                              {formatTRY(card.minPayment)}
                              <span className="block text-[10px] opacity-60">%{card.minPaymentRatePct}</span>
                            </td>
                            <td className="py-3 px-3 font-mono tabular-nums text-right whitespace-nowrap">
                              %{card.monthlyInterestRate.toFixed(2)}
                              {card.interestAndFees > 0 && (
                                <span className="block text-[10px] font-semibold text-rose-700 dark:text-rose-400">
                                  +{formatTRY(card.interestAndFees)}
                                </span>
                              )}
                            </td>
                            <td className="py-3 px-4 font-mono tabular-nums text-right whitespace-nowrap">
                              {card.rewardBalance > 0 ? formatTRY(card.rewardBalance) : '—'}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </section>

              {/* Category Breakdown + Top Merchants (2-Column Balanced Split) */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Category Breakdown */}
                <section className="kindle-page rounded-xl border p-4 sm:p-5 space-y-3.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <h2 className="font-serif text-base font-bold">Kategori Dağılımı</h2>
                    <span className="text-[11px] opacity-65">Detay için kategoriye dokunun</span>
                  </div>
                  <div className="space-y-2.5">
                    {agg.categories.map((cat) => {
                      const pctWidth = Math.max(2, (cat.total / maxCategoryTotal) * 100);
                      return (
                        <button
                          key={cat.category}
                          type="button"
                          onClick={() => openFilteredTransactions({ category: cat.category })}
                          className="w-full text-left group cursor-pointer space-y-1"
                        >
                          <div className="flex items-baseline justify-between gap-2 text-xs">
                            <span className="font-semibold group-hover:underline truncate">
                              {cat.category}{' '}
                              <span className="font-normal opacity-60">({cat.count} işlem)</span>
                            </span>
                            <span className="font-mono tabular-nums shrink-0">
                              <strong className="font-bold">{formatTRY(cat.total)}</strong>
                              <span className="opacity-60 ml-1.5">%{cat.sharePct.toFixed(1)}</span>
                            </span>
                          </div>
                          <div className="h-2 w-full rounded-full bg-black/10 overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                cat.category === 'Faiz & Vergi'
                                  ? 'bg-rose-600'
                                  : cat.category === 'Sağlık' || cat.category === 'Vergi & Resmi'
                                  ? 'bg-teal-700'
                                  : 'bg-slate-700 dark:bg-slate-400'
                              }`}
                              style={{ width: `${pctWidth}%` }}
                            />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* Top Merchants */}
                <section className="kindle-page rounded-xl border p-4 sm:p-5 space-y-3.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <h2 className="font-serif text-base font-bold">En Yüksek 12 İşyeri / Kurum</h2>
                    <span className="text-[11px] opacity-65">Net harcama sırası</span>
                  </div>
                  <ol className="divide-y divide-black/10">
                    {agg.topMerchants.slice(0, 12).map((m, idx) => (
                      <li
                        key={m.merchant}
                        className="py-2 first:pt-0 last:pb-0 flex items-center justify-between gap-3 text-xs sm:text-sm"
                      >
                        <div className="min-w-0">
                          <p className="font-semibold truncate">
                            <span className="font-mono opacity-50 mr-2 tabular-nums">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            {m.merchant}
                          </p>
                          <p className="text-[11px] opacity-65 pl-6">
                            {m.category} · {m.count} işlem
                          </p>
                        </div>
                        <span className="font-mono font-bold tabular-nums shrink-0">
                          {formatTRY(m.total)}
                        </span>
                      </li>
                    ))}
                  </ol>
                </section>
              </div>
            </>
          )}

          {/* ==================== TAB 2: SPESİFİK ANALİZ ==================== */}
          {activeTab === 'spesifik' && (
            <div className="space-y-4">
              {/* Structural Split Banner */}
              <section className="kindle-page rounded-xl border p-4 sm:p-5 space-y-3">
                <div className="space-y-1">
                  <h2 className="font-serif text-lg font-bold">
                    Harcama DNA’sı: Zorunlu/Tek Seferlik vs. Çekirdek Yaşam Gideri
                  </h2>
                  <p className="text-xs opacity-75">
                    135.702,21 TL toplam borcun yalnızca %21,1’i (28.592 TL) günlük yaşam gideridir; geri kalanı büyük sağlık, vergi, sigorta ve dönemsel alımlardan oluşuyor.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                  <div className="rounded-lg border border-black/10 p-3 space-y-1">
                    <p className="text-[11px] opacity-65">Sağlık + Vergi + Sigorta (Zorunlu / Şok)</p>
                    <p className="font-mono text-lg font-bold tabular-nums">78.108,34 TL</p>
                    <p className="text-[11px] opacity-70 tabular-nums">
                      Toplamın %57,6’sı · Doruk 29.250 + Vergi 25.110 + Sigorta 22.996
                    </p>
                  </div>
                  <div className="rounded-lg border border-black/10 p-3 space-y-1">
                    <p className="text-[11px] opacity-65">E-Ticaret + Araç Bakım (Dönemsel)</p>
                    <p className="font-mono text-lg font-bold tabular-nums">28.591,40 TL</p>
                    <p className="text-[11px] opacity-70 tabular-nums">
                      Toplamın %21,1’i · Hepsiburada, Çiftçiler, Davet Oto, AKO, Gama, Amazon
                    </p>
                  </div>
                  <div className="rounded-lg border border-black/10 p-3 space-y-1">
                    <p className="text-[11px] opacity-65">Günlük Çekirdek Yaşam Gideri</p>
                    <p className="font-mono text-lg font-bold tabular-nums text-teal-800 dark:text-teal-300">
                      28.592,28 TL
                    </p>
                    <p className="text-[11px] opacity-70 tabular-nums">
                      Toplamın %21,1’i · Market 11.050 + Giyim 5.400 + Yakıt 4.500 + Fatura 3.645
                    </p>
                  </div>
                </div>
              </section>

              {/* Specific Insights List */}
              <div className="space-y-3">
                {SPECIFIC_INSIGHTS.map((ins, idx) => {
                  const sevTextClass =
                    ins.severity === 'kritik'
                      ? 'text-rose-700 dark:text-rose-400'
                      : ins.severity === 'uyari'
                      ? 'text-amber-700 dark:text-amber-400'
                      : ins.severity === 'firsat'
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-teal-800 dark:text-teal-300';

                  return (
                    <article
                      key={ins.id}
                      className="kindle-page rounded-xl border p-4 sm:p-5 space-y-2.5"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <div className="flex items-baseline gap-2 text-xs">
                          <span className="font-mono opacity-55 tabular-nums">
                            {String(idx + 1).padStart(2, '0')}.
                          </span>
                          <span className={`font-bold ${sevTextClass}`}>{ins.severityLabel}</span>
                        </div>
                        <span className={`font-mono text-sm sm:text-base font-bold tabular-nums ${sevTextClass}`}>
                          {ins.metric}
                        </span>
                      </div>

                      <h3 className="font-serif text-base sm:text-lg font-bold leading-snug">
                        {ins.title}
                      </h3>

                      <p className="text-xs sm:text-sm opacity-85 leading-relaxed">{ins.detail}</p>

                      <div className="pt-2 border-t border-black/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <p className="text-xs leading-relaxed">
                          <strong className="font-semibold">Aksiyon:</strong>{' '}
                          <span className="opacity-85">{ins.action}</span>
                        </p>
                        {(ins.filterCardId || ins.filterCategory) && (
                          <button
                            type="button"
                            onClick={() =>
                              openFilteredTransactions({
                                cardId: ins.filterCardId,
                                category: ins.filterCategory,
                              })
                            }
                            className="kindle-btn-secondary min-h-[36px] px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <span>İlgili İşlemleri Gör</span>
                            <ChevronRight className="w-3.5 h-3.5 shrink-0" />
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>

              {/* Micro-Pattern Audit Table */}
              <section className="kindle-page rounded-xl border p-4 sm:p-5 space-y-3">
                <h3 className="font-serif text-base font-bold">
                  Tekrarlayan Alışkanlık &amp; Fatura İncelemesi
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-black/10 text-[11px] opacity-65">
                        <th className="py-2 pr-3 font-semibold">Harcama Kalemi</th>
                        <th className="py-2 px-3 font-semibold">Sıklık / Desen</th>
                        <th className="py-2 px-3 font-semibold text-right">Dönem Toplamı</th>
                        <th className="py-2 pl-3 font-semibold">Spesifik Not</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/10">
                      <tr>
                        <td className="py-2.5 pr-3 font-semibold">BİM Market (Net)</td>
                        <td className="py-2.5 px-3 font-mono tabular-nums">9 net işlem (1 iade)</td>
                        <td className="py-2.5 px-3 font-mono font-bold tabular-nums text-right">5.630,35 TL</td>
                        <td className="py-2.5 pl-3 text-xs opacity-75">
                          Sepet ortalaması 625,59 TL; çoğunlukla J291 Davutdede şubesi.
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2.5 pr-3 font-semibold">Payfour CarrefourSA</td>
                        <td className="py-2.5 px-3 font-mono tabular-nums">5 işlem (420 / 2K / 3×1K)</td>
                        <td className="py-2.5 px-3 font-mono font-bold tabular-nums text-right">5.420,00 TL</td>
                        <td className="py-2.5 pl-3 text-xs opacity-75">
                          Yuvarlak 1.000–2.000 TL Denizli Payfour yüklemeleri.
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2.5 pr-3 font-semibold">Akaryakıt (Total + Tercih)</td>
                        <td className="py-2.5 px-3 font-mono tabular-nums">3 × 1.500,00 TL</td>
                        <td className="py-2.5 px-3 font-mono font-bold tabular-nums text-right">4.500,00 TL</td>
                        <td className="py-2.5 pl-3 text-xs opacity-75">
                          30.11’de aynı gün 2 ayrı 1.500 TL yakıt alımı (toplam 3.000 TL).
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2.5 pr-3 font-semibold">Uludağ Elektrik (18868451)</td>
                        <td className="py-2.5 px-3 font-mono tabular-nums">3 ödeme (2’si 30.11)</td>
                        <td className="py-2.5 px-3 font-mono font-bold tabular-nums text-right">1.876,12 TL</td>
                        <td className="py-2.5 pl-3 text-xs opacity-75">
                          Aynı abone no’ya 30.11’de 702,42 + 621,70 TL ve 17.12’de 552,00 TL.
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2.5 pr-3 font-semibold">Dijital Abonelikler</td>
                        <td className="py-2.5 px-3 font-mono tabular-nums">Apple + Google + AI</td>
                        <td className="py-2.5 px-3 font-mono font-bold tabular-nums text-right">518,98 TL</td>
                        <td className="py-2.5 pl-3 text-xs opacity-75">
                          Apple 159,99 + Google One 219,99 + Chatbotgpt.app 139,00 TL (kontrol!).
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          )}

          {/* ==================== TAB 3: TAKSİT TAKVİMİ ==================== */}
          {activeTab === 'taksit' && (
            <div className="space-y-4">
              {/* Summary Strip */}
              <section className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="kindle-page rounded-xl border p-4 space-y-1">
                  <p className="text-xs opacity-65">Bu Ay Yansıyan Taksitler</p>
                  <p className="font-mono text-xl font-bold tabular-nums">
                    {formatTRY(agg.installmentTotal)}
                  </p>
                  <p className="text-[11px] opacity-70">19 aktif taksit (3’ü bu ay bitti)</p>
                </div>
                <div className="kindle-page rounded-xl border p-4 space-y-1">
                  <p className="text-xs opacity-65">Gelecek Aylara Kalan Toplam Taksit</p>
                  <p className="font-mono text-xl font-bold tabular-nums">
                    {formatTRY(agg.futureInstallmentDebt)}
                  </p>
                  <p className="text-[11px] opacity-70">Ocak–Mart 2027 arasında tamamen kapanıyor</p>
                </div>
                <div className="kindle-page rounded-xl border p-4 space-y-1">
                  <p className="text-xs opacity-65">Şubat 2027 Aylık Rahatlama</p>
                  <p className="font-mono text-xl font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
                    -59.453,68 TL / ay
                  </p>
                  <p className="text-[11px] opacity-70">Aralığa göre -%67,5 düşüş (Nisan 2027: 0 TL)</p>
                </div>
              </section>

              {/* Visual Bar Chart of Monthly Cliff */}
              <section className="kindle-page rounded-xl border p-4 sm:p-5 space-y-4">
                <div>
                  <h2 className="font-serif text-base font-bold">
                    Ay Ay Taksit Düşüş Projeksiyonu (Mevcut Taksitler)
                  </h2>
                  <p className="text-xs opacity-65">
                    Yeni taksit eklenmezse Nisan 2027 itibarıyla mevcut taksit yükünüz tamamen sıfırlanıyor.
                  </p>
                </div>

                <div className="space-y-3.5">
                  {projection.map((month) => {
                    const widthPct = Math.max(4, (month.total / maxProjectionTotal) * 100);
                    return (
                      <div key={month.monthLabel} className="space-y-1.5">
                        <div className="flex items-baseline justify-between gap-2 text-xs sm:text-sm">
                          <span className="font-semibold">
                            {month.monthLabel}{' '}
                            <span className="font-normal opacity-65">
                              · {month.activeCount} taksit
                            </span>
                          </span>
                          <span className="font-mono font-bold tabular-nums">
                            {formatTRY(month.total)}
                          </span>
                        </div>
                        <div className="h-3 w-full rounded-full bg-black/10 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-teal-700"
                            style={{ width: `${widthPct}%` }}
                          />
                        </div>
                        {month.finishingItems.length > 0 && (
                          <p className="text-[11px] opacity-75">
                            <strong className="text-emerald-700 dark:text-emerald-400">
                              Bu ay bitenler ({month.finishingItems.length}):
                            </strong>{' '}
                            {month.finishingItems
                              .map((f) => `${f.merchant} (${formatTRY(f.amount)})`)
                              .join(' · ')}
                          </p>
                        )}
                      </div>
                    );
                  })}

                  <div className="space-y-1.5 pt-1">
                    <div className="flex items-baseline justify-between gap-2 text-xs sm:text-sm">
                      <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                        Nisan 2027 · Mevcut tüm taksitler biter
                      </span>
                      <span className="font-mono font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
                        0,00 TL
                      </span>
                    </div>
                    <div className="h-3 w-full rounded-full bg-emerald-500/15" />
                  </div>
                </div>
              </section>

              {/* Active Installments Full Table */}
              <section className="kindle-page rounded-xl border overflow-hidden">
                <div className="px-4 sm:px-5 py-3.5 border-b border-black/10">
                  <h3 className="font-serif text-base font-bold">
                    Tüm Aktif Taksit Planları (19 Kalem)
                  </h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-black/10 text-[11px] opacity-65">
                        <th className="py-2.5 px-4 font-semibold">İşyeri / Kurum</th>
                        <th className="py-2.5 px-3 font-semibold">Kart</th>
                        <th className="py-2.5 px-3 font-semibold">Durum</th>
                        <th className="py-2.5 px-3 font-semibold text-right">Bu Ay</th>
                        <th className="py-2.5 px-4 font-semibold text-right">Kalan Toplam</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/10">
                      {STATEMENT_TRANSACTIONS.filter((t) => t.type === 'taksit')
                        .sort((a, b) => b.amount - a.amount)
                        .map((tx) => {
                          const card = cardById.get(tx.cardId);
                          const remCount = tx.remainingInstallments ?? 0;
                          const remTotal = remCount * (tx.remainingUnitAmount ?? 0);
                          return (
                            <tr key={tx.id} className="hover:bg-black/[0.02]">
                              <td className="py-2.5 px-4">
                                <div className="font-semibold">{tx.merchant}</div>
                                <div className="text-[11px] opacity-65">
                                  {tx.category} · İlk işlem {tx.date}
                                </div>
                              </td>
                              <td className="py-2.5 px-3 text-xs whitespace-nowrap">
                                {card?.bank}
                              </td>
                              <td className="py-2.5 px-3 text-xs whitespace-nowrap">
                                <span
                                  className={
                                    remCount === 0
                                      ? 'font-semibold text-emerald-700 dark:text-emerald-400'
                                      : ''
                                  }
                                >
                                  {tx.installmentLabel}
                                </span>
                                {remCount > 0 && (
                                  <span className="block text-[11px] opacity-65 tabular-nums">
                                    {remCount} taksit kaldı
                                  </span>
                                )}
                              </td>
                              <td className="py-2.5 px-3 font-mono font-bold tabular-nums text-right whitespace-nowrap">
                                {formatTRY(tx.amount)}
                              </td>
                              <td className="py-2.5 px-4 font-mono tabular-nums text-right whitespace-nowrap">
                                {remTotal > 0 ? (
                                  formatTRY(remTotal)
                                ) : (
                                  <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                                    Bitti
                                  </span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          )}

          {/* ==================== TAB 4: TÜM İŞLEMLER ==================== */}
          {activeTab === 'islemler' && (
            <div className="space-y-3">
              {/* Filter Bar */}
              <section className="kindle-page rounded-xl border p-3.5 sm:p-4 space-y-3">
                <div className="flex flex-col sm:flex-row gap-2">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 opacity-45 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="İşyeri, kategori, banka veya tutar ara (örn. BİM, Sigorta, Doruk)..."
                      className="w-full min-h-[42px] pl-9 pr-3 rounded-lg border border-black/15 bg-transparent text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-teal-700"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={exportCsv}
                    className="kindle-btn-secondary min-h-[42px] px-3.5 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 shrink-0" />
                    <span>CSV İndir</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <select
                    aria-label="Kart filtresi"
                    value={selectedCardFilter}
                    onChange={(e) =>
                      setSelectedCardFilter(e.target.value as StatementCardId | 'all')
                    }
                    className="min-h-[38px] px-2.5 rounded-lg border border-black/15 bg-white text-slate-900 text-xs font-medium cursor-pointer"
                  >
                    <option value="all">Tüm Kartlar (5)</option>
                    {STATEMENT_CARDS.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.bank} · {c.cardName}
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label="Kategori filtresi"
                    value={selectedCategoryFilter}
                    onChange={(e) =>
                      setSelectedCategoryFilter(e.target.value as ExpenseCategory | 'all')
                    }
                    className="min-h-[38px] px-2.5 rounded-lg border border-black/15 bg-white text-slate-900 text-xs font-medium cursor-pointer"
                  >
                    <option value="all">Tüm Kategoriler</option>
                    {agg.categories.map((c) => (
                      <option key={c.category} value={c.category}>
                        {c.category} ({c.count})
                      </option>
                    ))}
                    <option value="İade & Düzeltme">İade &amp; Düzeltme</option>
                  </select>

                  <select
                    aria-label="İşlem tipi filtresi"
                    value={selectedTypeFilter}
                    onChange={(e) => setSelectedTypeFilter(e.target.value as TxType | 'all')}
                    className="min-h-[38px] px-2.5 rounded-lg border border-black/15 bg-white text-slate-900 text-xs font-medium cursor-pointer"
                  >
                    <option value="all">Tüm Tipler</option>
                    <option value="taksit">Taksitli</option>
                    <option value="pesin">Peşin</option>
                    <option value="faiz">Faiz &amp; Vergi</option>
                    <option value="iade">İade / Mahsup</option>
                  </select>

                  <select
                    aria-label="Sıralama"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as 'amount-desc' | 'date-desc')}
                    className="min-h-[38px] px-2.5 rounded-lg border border-black/15 bg-white text-slate-900 text-xs font-medium cursor-pointer"
                  >
                    <option value="amount-desc">Tutara Göre (Büyük → Küçük)</option>
                    <option value="date-desc">Tarihe Göre (Yeni → Eski)</option>
                  </select>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
                  <span className="opacity-70 tabular-nums">
                    Gösterilen: <strong>{filteredTransactions.length}</strong> hareket · Net Toplam:{' '}
                    <strong className="font-mono">{formatTRY(filteredNetTotal)}</strong>
                  </span>
                  {(selectedCardFilter !== 'all' ||
                    selectedCategoryFilter !== 'all' ||
                    selectedTypeFilter !== 'all' ||
                    searchQuery.trim() !== '') && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCardFilter('all');
                        setSelectedCategoryFilter('all');
                        setSelectedTypeFilter('all');
                        setSearchQuery('');
                      }}
                      className="underline font-semibold opacity-80 hover:opacity-100 cursor-pointer"
                    >
                      Filtreleri Temizle
                    </button>
                  )}
                </div>
              </section>

              {/* High-Density Transaction Ledger */}
              <section className="kindle-page rounded-xl border overflow-hidden">
                {filteredTransactions.length === 0 ? (
                  <div className="p-8 text-center space-y-2">
                    <p className="font-serif text-base font-semibold">
                      Seçili filtrelere uyan işlem bulunamadı.
                    </p>
                    <p className="text-xs opacity-65">
                      Arama kelimesini veya kart/kategori filtresini değiştirerek tekrar deneyin.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs sm:text-sm">
                      <thead>
                        <tr className="border-b border-black/10 text-[11px] opacity-65">
                          <th className="py-2.5 px-4 font-semibold">Tarih</th>
                          <th className="py-2.5 px-3 font-semibold">İşyeri / Açıklama</th>
                          <th className="py-2.5 px-3 font-semibold">Kart</th>
                          <th className="py-2.5 px-3 font-semibold">Kategori · Tip</th>
                          <th className="py-2.5 px-4 font-semibold text-right">Tutar</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-black/10">
                        {filteredTransactions.map((tx) => {
                          const card = cardById.get(tx.cardId);
                          return (
                            <tr key={tx.id} className="hover:bg-black/[0.02]">
                              <td className="py-2.5 px-4 font-mono tabular-nums whitespace-nowrap text-xs">
                                {tx.date}
                              </td>
                              <td className="py-2.5 px-3">
                                <div className="font-semibold">{tx.merchant}</div>
                                {(tx.installmentLabel || tx.subCard || tx.note) && (
                                  <div className="text-[11px] opacity-65">
                                    {[tx.installmentLabel, tx.subCard, tx.note]
                                      .filter(Boolean)
                                      .join(' · ')}
                                  </div>
                                )}
                              </td>
                              <td className="py-2.5 px-3 text-xs whitespace-nowrap">
                                {card?.bank}
                              </td>
                              <td className="py-2.5 px-3 text-xs whitespace-nowrap opacity-80">
                                {tx.category} ·{' '}
                                {tx.type === 'taksit'
                                  ? 'Taksit'
                                  : tx.type === 'pesin'
                                  ? 'Peşin'
                                  : tx.type === 'faiz'
                                  ? 'Faiz'
                                  : 'İade'}
                              </td>
                              <td
                                className={`py-2.5 px-4 font-mono font-bold tabular-nums text-right whitespace-nowrap ${
                                  tx.amount < 0
                                    ? 'text-emerald-700 dark:text-emerald-400'
                                    : tx.type === 'faiz'
                                    ? 'text-rose-700 dark:text-rose-400'
                                    : ''
                                }`}
                              >
                                {formatTRY(tx.amount)}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </div>
          )}

          {/* ==================== TAB 5: ÖDEME PLANI ==================== */}
          {activeTab === 'odeme' && (
            <div className="space-y-4">
              <section className="kindle-page rounded-xl border p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-xs opacity-65">Ödenmemiş Kalan Ekstre Toplamı</p>
                  <p className="font-mono text-2xl font-bold tabular-nums">
                    {formatTRY(remainingToPay)}
                  </p>
                  <p className="text-xs opacity-75">
                    Ödediğiniz kartları işaretleyerek kalan nakit ihtiyacınızı takip edin (tarayıcıda saklanır).
                  </p>
                </div>
                <div className="text-right font-mono text-xs opacity-75 tabular-nums space-y-0.5">
                  <p>Toplam Ekstre: {formatTRY(agg.totalCurrentDebt)}</p>
                  <p>Ödenen Kart: {paidCount} / {STATEMENT_CARDS.length}</p>
                </div>
              </section>

              <div className="space-y-2.5">
                {sortedCardsByDue.map((card) => {
                  const isPaid = paidCards[card.id];
                  const isUrgentEnpara = card.id === 'enpara-8275' && !isPaid;
                  return (
                    <div
                      key={card.id}
                      className={`kindle-page rounded-xl border p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-opacity ${
                        isPaid ? 'opacity-65' : ''
                      }`}
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                          <span className="inline-flex items-center gap-1 font-mono font-bold tabular-nums">
                            <Calendar className="w-3.5 h-3.5 shrink-0" />
                            Son Ödeme: {card.dueDate}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="opacity-70">
                            Sonraki Kesim: {card.nextStatementDate}
                          </span>
                          {isUrgentEnpara && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-bold text-rose-700 dark:text-rose-400">
                                En Yüksek Faiz (%4,08/ay) — Öncelikli
                              </span>
                            </>
                          )}
                        </div>
                        <h3 className="font-serif text-base font-bold">
                          {card.bank} — {card.cardName}
                        </h3>
                        <p className="text-xs opacity-75">{card.statusNote}</p>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                        <div className="text-left sm:text-right font-mono tabular-nums">
                          <p className="text-base sm:text-lg font-bold">
                            {formatTRY(card.currentDebt)}
                          </p>
                          <p className="text-[11px] opacity-65">
                            Asgari: {formatTRY(card.minPayment)} (%{card.minPaymentRatePct})
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => toggleCardPaid(card.id)}
                          aria-pressed={isPaid}
                          className={`min-h-[42px] px-3.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
                            isPaid ? 'kindle-btn-active' : 'kindle-btn-primary'
                          }`}
                        >
                          <CheckCircle2 className="w-4 h-4 shrink-0" />
                          <span>{isPaid ? 'Ödendi' : 'Ödendi İşaretle'}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
