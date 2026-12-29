import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Download,
  Home,
  Lock,
  Moon,
  RotateCcw,
  ScrollText,
  Search,
  Sun,
  TrendingDown,
  Upload,
  X,
} from './Icons';
import {
  STATEMENT_CARDS,
  STATEMENT_TRANSACTIONS,
  buildInstallmentProjection,
  buildNextTwoMonthsForecast,
  buildSpecificInsights,
  computeStatementAggregates,
  createStatementSnapshot,
  getStatementMonthKey,
  type ActualStatementsByMonth,
  type ExpenseCategory,
  type StatementCardId,
  type StatementCardSummary,
  type StatementTransaction,
  type TxType,
} from '../data/ozelStatementsData';
import { parseStatementPdf } from '../utils/statementPdfParser';
import { IzgorenHaritaTab } from './IzgorenHaritaTab';

type KindleTheme = 'paper' | 'sepia' | 'night';
type OzelTab = 'ozet' | 'izgoren' | 'spesifik' | 'taksit' | 'islemler' | 'odeme';

interface OzelExpenseStudioProps {
  onLock: () => void;
  onExitDers?: () => void;
  kindleTheme: KindleTheme;
  onCycleKindleTheme?: () => void;
}

interface StoredStatementsPayload {
  cards: StatementCardSummary[];
  transactions: StatementTransaction[];
  actualSnapshots?: ActualStatementsByMonth;
}

interface UploadReportItem {
  fileName: string;
  cardId?: string;
  bankLabel?: string;
  action: 'updated' | 'added' | 'error';
  txCount?: number;
  currentDebt?: number;
  reconciliationDiff?: number;
  warnings?: string[];
  errorMessage?: string;
}

const PAID_STORAGE_KEY = 'avrupa-pusula:ozel-paid-cards-2026-12';
const STATEMENTS_STORAGE_KEY = 'avrupa-pusula:ozel-statements-store-v1';
const SALARY_DAY_STORAGE_KEY = 'avrupa-pusula:ozel-salary-day-v1';
const CUTOFF_APPLIED_STORAGE_KEY = 'avrupa-pusula:ozel-cutoff-applied-v1';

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

const APPROACHING_DUE_DAYS = 7;

interface DueCountdownInfo {
  daysLeft: number | null;
  isUrgent: boolean; // approaching (0..7 days) or overdue (<0) and unpaid
  status: 'paid' | 'overdue' | 'today' | 'approaching' | 'normal' | 'unknown';
  label: string;
  nextDueDaysLeft: number | null;
}

function parseDateToUtcDayMs(isoOrTrDate?: string): number | null {
  if (!isoOrTrDate) return null;
  const trimmed = isoOrTrDate.trim();
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (isoMatch) {
    return Date.UTC(Number(isoMatch[1]), Number(isoMatch[2]) - 1, Number(isoMatch[3]));
  }
  const trMatch = /^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/.exec(trimmed);
  if (trMatch) {
    return Date.UTC(Number(trMatch[3]), Number(trMatch[2]) - 1, Number(trMatch[1]));
  }
  return null;
}

function getLocalTodayUtcDayMs(now: Date): number {
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
}

function getCardDueCountdown(
  card: StatementCardSummary,
  isPaid: boolean,
  todayUtcMs: number
): DueCountdownInfo {
  const dueUtcMs = parseDateToUtcDayMs(card.dueDateIso) ?? parseDateToUtcDayMs(card.dueDate);
  const nextDueUtcMs = parseDateToUtcDayMs(card.nextDueDate);
  const nextDueDaysLeft =
    nextDueUtcMs !== null ? Math.round((nextDueUtcMs - todayUtcMs) / 86_400_000) : null;

  if (isPaid) {
    return {
      daysLeft: dueUtcMs !== null ? Math.round((dueUtcMs - todayUtcMs) / 86_400_000) : null,
      isUrgent: false,
      status: 'paid',
      label: 'Ödendi',
      nextDueDaysLeft,
    };
  }

  if (dueUtcMs === null) {
    return {
      daysLeft: null,
      isUrgent: false,
      status: 'unknown',
      label: '',
      nextDueDaysLeft,
    };
  }

  const daysLeft = Math.round((dueUtcMs - todayUtcMs) / 86_400_000);
  if (daysLeft < 0) {
    return {
      daysLeft,
      isUrgent: true,
      status: 'overdue',
      label: `${Math.abs(daysLeft)} gün geçti`,
      nextDueDaysLeft,
    };
  }
  if (daysLeft === 0) {
    return {
      daysLeft: 0,
      isUrgent: true,
      status: 'today',
      label: 'Bugün son gün!',
      nextDueDaysLeft,
    };
  }
  if (daysLeft <= APPROACHING_DUE_DAYS) {
    return {
      daysLeft,
      isUrgent: true,
      status: 'approaching',
      label: `${daysLeft} gün kaldı`,
      nextDueDaysLeft,
    };
  }
  return {
    daysLeft,
    isUrgent: false,
    status: 'normal',
    label: `${daysLeft} gün kaldı`,
    nextDueDaysLeft,
  };
}

function loadStoredStatements(): {
  cards: StatementCardSummary[];
  transactions: StatementTransaction[];
  actualSnapshots: ActualStatementsByMonth;
  hasCustomUploads: boolean;
} {
  if (typeof window === 'undefined') {
    return {
      cards: STATEMENT_CARDS,
      transactions: STATEMENT_TRANSACTIONS,
      actualSnapshots: {},
      hasCustomUploads: false,
    };
  }
  try {
    const raw = window.localStorage.getItem(STATEMENTS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StoredStatementsPayload>;
      if (
        Array.isArray(parsed.cards) &&
        parsed.cards.length > 0 &&
        Array.isArray(parsed.transactions)
      ) {
        const snapshots =
          parsed.actualSnapshots && typeof parsed.actualSnapshots === 'object'
            ? parsed.actualSnapshots
            : {};
        return {
          cards: parsed.cards,
          transactions: parsed.transactions,
          actualSnapshots: snapshots,
          hasCustomUploads: true,
        };
      }
    }
  } catch {
    // ignore corrupted localStorage and fall back to defaults
  }
  return {
    cards: STATEMENT_CARDS,
    transactions: STATEMENT_TRANSACTIONS,
    actualSnapshots: {},
    hasCustomUploads: false,
  };
}

function loadPaidCards(): Record<StatementCardId, boolean> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(PAID_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      const result: Record<StatementCardId, boolean> = {};
      for (const [k, v] of Object.entries(parsed)) {
        result[k] = Boolean(v);
      }
      return result;
    }
  } catch {
    // ignore storage errors
  }
  return {};
}

function loadSalaryDay(): number {
  if (typeof window === 'undefined') return 15;
  try {
    const raw = Number(window.localStorage.getItem(SALARY_DAY_STORAGE_KEY));
    if (Number.isInteger(raw) && raw >= 1 && raw <= 28) return raw;
  } catch {
    // ignore
  }
  return 15;
}

function loadAppliedCutoffs(): Record<StatementCardId, boolean> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(CUTOFF_APPLIED_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      const result: Record<StatementCardId, boolean> = {};
      for (const [k, v] of Object.entries(parsed)) {
        result[k] = Boolean(v);
      }
      return result;
    }
  } catch {
    // ignore
  }
  return {};
}

function extractTrDay(dateStr?: string): number | null {
  if (!dateStr) return null;
  const m = /^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/.exec(dateStr.trim());
  if (!m) return null;
  const day = Number(m[1]);
  return Number.isInteger(day) && day >= 1 && day <= 31 ? day : null;
}

function wrapSafeMonthDay(day: number): number {
  const mod = (((day - 1) % 28) + 28) % 28;
  return mod + 1;
}

function inferCardGraceDays(card: StatementCardSummary): number {
  const nextStmt = parseDateToUtcDayMs(card.nextStatementDate);
  const nextDue = parseDateToUtcDayMs(card.nextDueDate);
  if (nextStmt !== null && nextDue !== null) {
    const diff = Math.round((nextDue - nextStmt) / 86_400_000);
    if (diff >= 4 && diff <= 12) return diff;
  }
  const stmt = parseDateToUtcDayMs(card.statementDate);
  const due = parseDateToUtcDayMs(card.dueDateIso) ?? parseDateToUtcDayMs(card.dueDate);
  if (stmt !== null && due !== null) {
    const diff = Math.round((due - stmt) / 86_400_000);
    if (diff >= 4 && diff <= 12) return diff;
  }
  return 10;
}

export function OzelExpenseStudio({
  onLock,
  onExitDers,
  kindleTheme,
  onCycleKindleTheme,
}: OzelExpenseStudioProps) {
  const initialData = useMemo(() => loadStoredStatements(), []);
  const [cards, setCards] = useState<StatementCardSummary[]>(initialData.cards);
  const [transactions, setTransactions] = useState<StatementTransaction[]>(initialData.transactions);
  const [actualSnapshots, setActualSnapshots] = useState<ActualStatementsByMonth>(
    initialData.actualSnapshots
  );
  const [hasCustomUploads, setHasCustomUploads] = useState<boolean>(initialData.hasCustomUploads);

  const [activeTab, setActiveTab] = useState<OzelTab>('ozet');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCardFilter, setSelectedCardFilter] = useState<StatementCardId | 'all'>('all');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<ExpenseCategory | 'all'>('all');
  const [selectedTypeFilter, setSelectedTypeFilter] = useState<TxType | 'all'>('all');
  const [sortBy, setSortBy] = useState<'amount-desc' | 'date-desc'>('amount-desc');
  const [paidCards, setPaidCards] = useState<Record<StatementCardId, boolean>>(() =>
    loadPaidCards()
  );
  const [salaryDay, setSalaryDay] = useState<number>(() => loadSalaryDay());
  const [appliedCutoffs, setAppliedCutoffs] = useState<Record<StatementCardId, boolean>>(() =>
    loadAppliedCutoffs()
  );

  const [isParsingPdf, setIsParsingPdf] = useState<boolean>(false);
  const [uploadReports, setUploadReports] = useState<UploadReportItem[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [todayUtcMs, setTodayUtcMs] = useState<number>(() => getLocalTodayUtcDayMs(new Date()));

  // Sync calendar day cleanly on foreground return (zero background timers / battery drain)
  useEffect(() => {
    const syncDay = () => {
      if (document.visibilityState !== 'visible') return;
      const next = getLocalTodayUtcDayMs(new Date());
      setTodayUtcMs((prev) => (prev === next ? prev : next));
    };
    document.addEventListener('visibilitychange', syncDay);
    return () => document.removeEventListener('visibilitychange', syncDay);
  }, []);

  const todayMonthKey = useMemo(() => {
    const dt = new Date(todayUtcMs);
    return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}`;
  }, [todayUtcMs]);

  const agg = useMemo(() => computeStatementAggregates(cards, transactions), [cards, transactions]);
  const projection = useMemo(
    () => buildInstallmentProjection(cards, transactions),
    [cards, transactions]
  );
  const nextTwoMonthsForecast = useMemo(
    () => buildNextTwoMonthsForecast(cards, transactions, actualSnapshots, todayMonthKey),
    [cards, transactions, actualSnapshots, todayMonthKey]
  );
  const insights = useMemo(() => buildSpecificInsights(cards, transactions), [cards, transactions]);
  const cardById = useMemo(() => new Map(cards.map((c) => [c.id, c])), [cards]);

  const sortedCardsByDue = useMemo(
    () => [...cards].sort((a, b) => a.dueDateIso.localeCompare(b.dueDateIso)),
    [cards]
  );

  // Salary-aligned statement cut-off optimizer ranked from most-used card forward
  const cutoffPlan = useMemo(() => {
    const txCountByCard = new Map<StatementCardId, number>();
    for (const tx of transactions) {
      txCountByCard.set(tx.cardId, (txCountByCard.get(tx.cardId) || 0) + 1);
    }
    const ranked = [...cards].sort((a, b) => {
      const countDiff = (txCountByCard.get(b.id) || 0) - (txCountByCard.get(a.id) || 0);
      if (countDiff !== 0) return countDiff;
      return Math.max(b.currentDebt, b.previousBalance) - Math.max(a.currentDebt, a.previousBalance);
    });

    const step = ranked.length <= 5 ? 3 : 2;
    return ranked.map((card, index) => {
      const txCount = txCountByCard.get(card.id) || 0;
      const graceDays = inferCardGraceDays(card);
      const currentCutoffDay = extractTrDay(card.statementDate);
      const currentDueDay = extractTrDay(card.dueDate);
      const targetDueDay = wrapSafeMonthDay(salaryDay + 3 + index * step);
      const recommendedCutoffDay = wrapSafeMonthDay(targetDueDay - graceDays);
      const bestSpendStartDay = wrapSafeMonthDay(recommendedCutoffDay + 1);

      let reasonNote = `Maaştan ${3 + index * step} gün sonra ödeme · Ayın ${bestSpendStartDay}'inden sonra ~${30 + graceDays} gün vade`;
      if (card.monthlyInterestRate >= 4) {
        reasonNote = `En yüksek faiz (%${card.monthlyInterestRate.toFixed(2)}) · ${graceDays} gün vade ile maaş sonrası güvenli kapanış`;
      } else if (card.interestAndFees > 0) {
        reasonNote = `Önceki dönem ${formatTRY(card.interestAndFees)} faiz oluştu · Maaş sonrası tek seferde kapanır`;
      } else if (card.minPaymentRatePct >= 100) {
        reasonNote = `Asgari %100 kart · Maaş sonrası pencerede risksiz tam ödeme`;
      } else if (index === 0) {
        reasonNote = `Ana kart · Maaştan 3 gün sonra güvenli ödeme, ayın ${bestSpendStartDay}'i sonrası ~40 gün vade`;
      }

      return {
        rank: index + 1,
        card,
        txCount,
        graceDays,
        currentCutoffDay,
        currentDueDay,
        recommendedCutoffDay,
        targetDueDay,
        bestSpendStartDay,
        reasonNote,
      };
    });
  }, [cards, transactions, salaryDay]);

  const handleSalaryDayChange = (nextDay: number) => {
    const clamped = Math.max(1, Math.min(28, Math.round(nextDay)));
    setSalaryDay(clamped);
    try {
      window.localStorage.setItem(SALARY_DAY_STORAGE_KEY, String(clamped));
    } catch {
      // ignore
    }
  };

  const toggleCutoffApplied = (cardId: StatementCardId) => {
    setAppliedCutoffs((prev) => {
      const next = { ...prev, [cardId]: !prev[cardId] };
      try {
        window.localStorage.setItem(CUTOFF_APPLIED_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const dueCountdownByCardId = useMemo(() => {
    const map = new Map<StatementCardId, DueCountdownInfo>();
    for (const c of cards) {
      map.set(c.id, getCardDueCountdown(c, Boolean(paidCards[c.id]), todayUtcMs));
    }
    return map;
  }, [cards, paidCards, todayUtcMs]);

  const urgentDueCards = useMemo(
    () =>
      sortedCardsByDue
        .map((card) => ({ card, due: dueCountdownByCardId.get(card.id)! }))
        .filter((item) => item.due?.isUrgent),
    [sortedCardsByDue, dueCountdownByCardId]
  );

  const approachingDueCards = useMemo(
    () => urgentDueCards.filter((item) => item.due.status === 'approaching' || item.due.status === 'today'),
    [urgentDueCards]
  );

  const overdueDueCards = useMemo(
    () => urgentDueCards.filter((item) => item.due.status === 'overdue'),
    [urgentDueCards]
  );

  const filteredTransactions = useMemo(() => {
    const q = searchQuery.trim().toLocaleLowerCase('tr-TR');
    const list = transactions.filter((tx) => {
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
    transactions,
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
    () => cards.reduce((sum, card) => (paidCards[card.id] ? sum : sum + card.currentDebt), 0),
    [cards, paidCards]
  );

  const paidCount = useMemo(
    () => cards.filter((c) => Boolean(paidCards[c.id])).length,
    [cards, paidCards]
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

  const persistStatements = (
    nextCards: StatementCardSummary[],
    nextTransactions: StatementTransaction[],
    nextSnapshots: ActualStatementsByMonth
  ) => {
    try {
      const payload: StoredStatementsPayload = {
        cards: nextCards,
        transactions: nextTransactions,
        actualSnapshots: nextSnapshots,
      };
      window.localStorage.setItem(STATEMENTS_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage quota errors
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFilesSelected = async (e: ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;

    const files = Array.from(fileList);
    e.target.value = '';
    setIsParsingPdf(true);

    let workingCards = [...cards];
    let workingTxs = [...transactions];
    const workingSnapshots: ActualStatementsByMonth = {};
    for (const [mKey, bucket] of Object.entries(actualSnapshots)) {
      workingSnapshots[mKey] = { ...bucket };
    }
    const nextPaid = { ...paidCards };
    let paidChanged = false;
    const reports: UploadReportItem[] = [];

    for (const file of files) {
      if (!file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf') {
        reports.push({
          fileName: file.name,
          action: 'error',
          errorMessage: 'Yalnızca PDF kredi kartı ekstre dosyaları desteklenir.',
        });
        continue;
      }

      try {
        const res = await parseStatementPdf(file, workingCards);
        const existingIdx = workingCards.findIndex((c) => c.id === res.card.id);
        const newMonthKey = getStatementMonthKey(res.card.statementDate);
        const newSnap = createStatementSnapshot(res.card, res.transactions);

        workingSnapshots[newMonthKey] = {
          ...(workingSnapshots[newMonthKey] || {}),
          [res.card.id]: newSnap,
        };

        if (existingIdx >= 0) {
          const prevCard = workingCards[existingIdx];
          const prevMonthKey = getStatementMonthKey(prevCard.statementDate);
          if (!workingSnapshots[prevMonthKey]?.[prevCard.id]) {
            const prevCardTxs = workingTxs.filter((t) => t.cardId === prevCard.id);
            workingSnapshots[prevMonthKey] = {
              ...(workingSnapshots[prevMonthKey] || {}),
              [prevCard.id]: createStatementSnapshot(prevCard, prevCardTxs),
            };
          }

          if (newMonthKey >= prevMonthKey) {
            workingCards[existingIdx] = res.card;
            workingTxs = [
              ...workingTxs.filter((t) => t.cardId !== res.card.id),
              ...res.transactions,
            ];
            if (prevCard.statementDate !== res.card.statementDate) {
              nextPaid[res.card.id] = false;
              paidChanged = true;
            }
          }
          reports.push({
            fileName: file.name,
            cardId: res.card.id,
            bankLabel: `${res.card.bank} · ${res.card.cardName}`,
            action: 'updated',
            txCount: res.transactions.length,
            currentDebt: res.card.currentDebt,
            reconciliationDiff: res.reconciliationDiff,
            warnings: res.warnings,
          });
        } else {
          workingCards = [...workingCards, res.card];
          workingTxs = [...workingTxs, ...res.transactions];
          reports.push({
            fileName: file.name,
            cardId: res.card.id,
            bankLabel: `${res.card.bank} · ${res.card.cardName}`,
            action: 'added',
            txCount: res.transactions.length,
            currentDebt: res.card.currentDebt,
            reconciliationDiff: res.reconciliationDiff,
            warnings: res.warnings,
          });
        }
      } catch (err) {
        reports.push({
          fileName: file.name,
          action: 'error',
          errorMessage:
            err instanceof Error ? err.message : 'PDF okunurken beklenmeyen bir hata oluştu.',
        });
      }
    }

    const hadSuccess = reports.some((r) => r.action !== 'error');
    if (hadSuccess) {
      setCards(workingCards);
      setTransactions(workingTxs);
      setActualSnapshots(workingSnapshots);
      setHasCustomUploads(true);
      persistStatements(workingCards, workingTxs, workingSnapshots);
      if (paidChanged) {
        setPaidCards(nextPaid);
        try {
          window.localStorage.setItem(PAID_STORAGE_KEY, JSON.stringify(nextPaid));
        } catch {
          // ignore
        }
      }
    }

    setUploadReports(reports);
    setIsParsingPdf(false);
  };

  const handleResetToDefaults = () => {
    setCards(STATEMENT_CARDS);
    setTransactions(STATEMENT_TRANSACTIONS);
    setActualSnapshots({});
    setHasCustomUploads(false);
    setUploadReports([]);
    setSelectedCardFilter('all');
    try {
      window.localStorage.removeItem(STATEMENTS_STORAGE_KEY);
    } catch {
      // ignore
    }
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
    const header = [
      'Tarih',
      'Banka / Kart',
      'Alt Kart',
      'İşyeri',
      'Kategori',
      'Tip',
      'Taksit',
      'Tutar (TL)',
    ];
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
    a.download = `ozel-ekstre-analizi-${agg.periodLabel.toLowerCase().replace(/\s+/g, '-')}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const maxCategoryTotal = agg.categories[0]?.total || 1;
  const maxProjectionTotal = Math.max(...projection.map((p) => p.total), 1);
  const criticalInsights = insights.filter((i) => i.severity === 'kritik');

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Özel — Kişisel Ekstre ve Harcama Analizi"
      data-kindle-theme={kindleTheme}
      className="kindle-reader fixed inset-0 z-[70] h-[100dvh] w-full flex flex-col overflow-hidden overscroll-none"
    >
      {/* Hidden Multi-PDF File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="application/pdf,.pdf"
        multiple
        onChange={handleFilesSelected}
        className="hidden"
        aria-label="PDF kredi kartı ekstresi seç"
      />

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
              {agg.periodLabel} · {cards.length} Kart · {transactions.length} Hareket
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleUploadClick}
            disabled={isParsingPdf}
            className="kindle-btn-primary h-9 px-2.5 sm:px-3 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
          >
            <Upload className="w-3.5 h-3.5 shrink-0" />
            <span>{isParsingPdf ? 'Okunuyor…' : 'Ekstre Yükle'}</span>
          </button>

          {hasCustomUploads && (
            <button
              type="button"
              onClick={handleResetToDefaults}
              title="Varsayılan 6 ekstreye dön"
              aria-label="Varsayılan 6 ekstreye dön"
              className="kindle-btn-secondary w-9 h-9 rounded-lg inline-flex items-center justify-center shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}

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
            <span className="hidden sm:inline">Kilitle</span>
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
              { id: 'izgoren', label: 'İzgören Harita' },
              { id: 'spesifik', label: `Spesifik Analiz (${insights.length})` },
              { id: 'taksit', label: 'Taksit Takvimi' },
              { id: 'islemler', label: `İşlemler (${transactions.length})` },
              { id: 'odeme', label: `Ödeme Planı (${paidCount}/${cards.length})` },
            ] as { id: OzelTab; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 ${
                activeTab === tab.id ? 'kindle-btn-active' : 'kindle-btn-secondary'
              }`}
            >
              <span>{tab.label}</span>
              {tab.id === 'odeme' && approachingDueCards.length > 0 && (
                <strong
                  title={`${approachingDueCards.length} yaklaşan ödeme`}
                  aria-label={`${approachingDueCards.length} yaklaşan ödeme`}
                  className="due-approaching-badge px-1.5 py-0.5 rounded font-mono text-[10px] font-bold leading-none tabular-nums"
                >
                  {approachingDueCards.length}
                </strong>
              )}
              {tab.id === 'odeme' && overdueDueCards.length > 0 && (
                <strong
                  title={`${overdueDueCards.length} süresi geçen ödeme`}
                  aria-label={`${overdueDueCards.length} süresi geçen ödeme`}
                  className="due-overdue-badge px-1.5 py-0.5 rounded font-mono text-[10px] font-bold leading-none tabular-nums"
                >
                  {overdueDueCards.length}
                </strong>
              )}
            </button>
          ))}
        </div>
      </nav>

      {/* Scrollable Workspace */}
      <main className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden">
        <div className="max-w-5xl mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-5 pb-safe">
          {/* PDF Upload Feedback Banner */}
          {uploadReports.length > 0 && (
            <section
              role="status"
              className="kindle-page rounded-xl border p-3.5 sm:p-4 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold">
                  PDF Ekstre İşleme Sonucu ({uploadReports.length} dosya)
                </p>
                <button
                  type="button"
                  onClick={() => setUploadReports([])}
                  aria-label="Sonuç bildirimini kapat"
                  className="w-7 h-7 rounded-md inline-flex items-center justify-center opacity-70 hover:opacity-100 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="divide-y divide-black/10">
                {uploadReports.map((rep, idx) => (
                  <div
                    key={`${rep.fileName}-${idx}`}
                    className="py-2 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                  >
                    <div className="space-y-0.5 min-w-0">
                      {rep.action === 'error' ? (
                        <p className="font-semibold text-rose-700 dark:text-rose-400">
                          {rep.fileName} — {rep.errorMessage}
                        </p>
                      ) : (
                        <>
                          <p className="font-semibold text-emerald-700 dark:text-emerald-400">
                            {rep.action === 'updated' ? 'Güncellendi:' : 'Yeni Kart Eklendi:'}{' '}
                            {rep.bankLabel}
                          </p>
                          <p className="opacity-75 font-mono tabular-nums text-[11px]">
                            {rep.txCount} hareket · Borç {formatTRY(rep.currentDebt ?? 0)} · Mutabakat
                            farkı {formatTRY(rep.reconciliationDiff ?? 0)}
                          </p>
                          {rep.warnings && rep.warnings.length > 0 && (
                            <p className="text-amber-700 dark:text-amber-400 text-[11px]">
                              {rep.warnings.join(' ')}
                            </p>
                          )}
                        </>
                      )}
                    </div>
                    {rep.cardId && rep.action !== 'error' && (
                      <button
                        type="button"
                        onClick={() => openFilteredTransactions({ cardId: rep.cardId })}
                        className="kindle-btn-secondary min-h-[34px] px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span>İşlemleri Gör</span>
                        <ChevronRight className="w-3.5 h-3.5 shrink-0" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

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
                    %{agg.totalGrossSpending > 0 ? ((agg.installmentTotal / agg.totalGrossSpending) * 100).toFixed(1) : '0.0'} taksit · Peşin{' '}
                    {formatTRY(agg.cashTotal)}
                  </p>
                </div>

                <div className="kindle-page rounded-xl border p-4 space-y-1">
                  <p className="text-xs opacity-65">Kullanılabilir Puan &amp; Mil</p>
                  <p className="font-mono text-lg sm:text-2xl font-bold tabular-nums tracking-tight text-teal-800 dark:text-teal-300">
                    {formatTRY(agg.totalRewards)}
                  </p>
                  <p className="text-[11px] opacity-75 tabular-nums">
                    {agg.totalMiles > 0
                      ? `+${agg.totalMiles.toLocaleString('tr-TR')} Mil · Nakit puanlar`
                      : 'Tüm kartlardaki nakit puan'}
                  </p>
                </div>

                <div className="kindle-page rounded-xl border p-4 space-y-1">
                  <p className="text-xs opacity-65">Toplam Limit / Kullanım</p>
                  <p className="font-mono text-lg sm:text-2xl font-bold tabular-nums tracking-tight">
                    %{agg.limitUtilizationPct.toFixed(1)}
                  </p>
                  <p className="text-[11px] opacity-75 tabular-nums">
                    Tekil toplam limit {formatTRY(agg.totalUniqueLimit)}
                  </p>
                </div>
              </section>

              {/* Urgent Approaching (Red) & Overdue (Purple) Payment Countdown Banner */}
              {urgentDueCards.length > 0 && (
                <section
                  aria-label="Son ödeme tarihi yaklaşan ve geçen ekstreler"
                  className="kindle-page rounded-xl border p-4 sm:p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 min-w-0">
                      <Calendar className="w-4 h-4 due-approaching-text shrink-0" />
                      <h2 className="font-serif text-sm sm:text-base font-bold">
                        Son Ödeme Takibi
                      </h2>
                      {approachingDueCards.length > 0 && (
                        <span className="due-approaching-badge px-2 py-0.5 rounded font-mono text-[11px] font-bold tabular-nums">
                          Yaklaşan: {approachingDueCards.length}
                        </span>
                      )}
                      {overdueDueCards.length > 0 && (
                        <span className="due-overdue-badge px-2 py-0.5 rounded font-mono text-[11px] font-bold tabular-nums">
                          Geçen: {overdueDueCards.length}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab('odeme')}
                      className="kindle-btn-secondary min-h-[34px] px-3 rounded-lg text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>Ödeme Planına Git</span>
                      <ChevronRight className="w-3.5 h-3.5 shrink-0" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {[...approachingDueCards, ...overdueDueCards].map(({ card, due }) => {
                      const isOverdue = due.status === 'overdue';
                      return (
                        <button
                          key={`urgent-due-${card.id}`}
                          type="button"
                          onClick={() => setActiveTab('odeme')}
                          className={`text-left rounded-lg border-2 px-3 py-2.5 flex items-center justify-between gap-2 hover:opacity-95 transition-opacity cursor-pointer ${
                            isOverdue ? 'due-overdue-surface' : 'due-approaching-surface'
                          }`}
                        >
                          <div className="min-w-0 space-y-0.5">
                            <p className="text-xs font-bold truncate">
                              {card.bank} · {card.maskedNo.slice(-4)}
                            </p>
                            <p
                              className={`font-mono text-[11px] font-semibold tabular-nums ${
                                isOverdue ? 'due-overdue-text' : 'due-approaching-text'
                              }`}
                            >
                              Son Ödeme: {card.dueDate}
                            </p>
                            <p className="font-mono text-xs font-bold tabular-nums">
                              {formatTRY(card.currentDebt)}
                            </p>
                          </div>
                          <span
                            className={`px-2 py-1 rounded-md font-mono text-[11px] font-extrabold tabular-nums whitespace-nowrap shrink-0 ${
                              isOverdue ? 'due-overdue-badge' : 'due-approaching-badge'
                            }`}
                          >
                            {due.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Next 2 Months Statement Forecast (Yellow = Estimated, Emerald = Real PDF) */}
              {nextTwoMonthsForecast.length > 0 && (
                <section
                  aria-label="Tahmini gelecek sonraki 2 ayın ekstresi"
                  className="kindle-page rounded-xl border p-4 sm:p-5 space-y-3.5"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-serif text-sm sm:text-base font-bold">
                        Sonraki 2 Ayın Ekstresi
                      </h2>
                      <span className="forecast-estimated-badge px-2 py-0.5 rounded font-mono text-[10px] font-extrabold tracking-wide">
                        Sarı = Tahmini
                      </span>
                    </div>
                    <p className="text-[11px] opacity-70">
                      Ay bittiğinde yeni dönem otomatik eklenir; üstten ilgili ayın PDF ekstresi
                      yüklendiğinde gerçek değere döner.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
                    {nextTwoMonthsForecast.map((month) => {
                      const isAllActual = month.status === 'actual';
                      const isPartial = month.status === 'partial';
                      return (
                        <article
                          key={month.monthKey}
                          className={`rounded-xl border-2 p-3.5 sm:p-4 space-y-3 ${
                            isAllActual
                              ? 'forecast-actual-surface'
                              : 'forecast-estimated-surface'
                          }`}
                        >
                          {/* Month Header */}
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <h3 className="font-serif text-base font-bold">
                                  {month.monthLabel}
                                </h3>
                                <span className="font-mono text-[11px] opacity-65 tabular-nums">
                                  +{month.offset} Ay
                                </span>
                              </div>
                              <p
                                className={`font-mono text-xl sm:text-2xl font-bold tabular-nums tracking-tight mt-0.5 ${
                                  isAllActual
                                    ? 'forecast-actual-text'
                                    : 'forecast-estimated-text'
                                }`}
                              >
                                {formatTRY(month.totalAmount)}
                              </p>
                            </div>

                            <div className="flex flex-wrap items-center justify-end gap-1.5 shrink-0">
                              {isAllActual ? (
                                <span className="forecast-actual-badge px-2 py-0.5 rounded font-mono text-[11px] font-extrabold tabular-nums">
                                  Gerçek PDF ({month.actualCardCount}/{month.totalCardCount})
                                </span>
                              ) : isPartial ? (
                                <>
                                  <span className="forecast-actual-badge px-2 py-0.5 rounded font-mono text-[10px] font-extrabold tabular-nums">
                                    Gerçek: {month.actualCardCount}
                                  </span>
                                  <span className="forecast-estimated-badge px-2 py-0.5 rounded font-mono text-[10px] font-extrabold tabular-nums">
                                    Tahmini: {month.estimatedCardCount}
                                  </span>
                                </>
                              ) : (
                                <span className="forecast-estimated-badge px-2 py-0.5 rounded font-mono text-[11px] font-extrabold">
                                  Tahmini Ekstre
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Composition & Delta Summary */}
                          <div className="text-[11px] space-y-0.5 tabular-nums">
                            <p className="font-medium opacity-85">
                              Bu aya göre{' '}
                              <strong className="font-mono">
                                {month.deltaPctFromCurrent > 0 ? '+' : ''}
                                {month.deltaPctFromCurrent.toFixed(1)}% (
                                {formatTRY(month.deltaFromCurrent, true)})
                              </strong>
                            </p>
                            {isAllActual ? (
                              <p className="forecast-actual-text font-semibold">
                                Tüm kartların bu aya ait gerçek PDF ekstresi doğrulandı.
                              </p>
                            ) : isPartial ? (
                              <p className="opacity-80 font-mono">
                                Gerçek PDF {formatTRY(month.actualTotal)} + Tahmini{' '}
                                {formatTRY(month.estimatedTotal)}
                              </p>
                            ) : (
                              <p className="opacity-80 font-mono">
                                Kesin taksit {formatTRY(month.committedInstallmentsTotal)} +
                                Tahmini rutin {formatTRY(month.estimatedRoutineCashTotal)}
                              </p>
                            )}
                          </div>

                          {/* Per-Card Breakdown with Kesim & Son Ödeme Dates */}
                          <div className="pt-2 border-t border-black/10 space-y-1.5">
                            {month.cards.map((row) => (
                              <div
                                key={`${month.monthKey}-${row.cardId}`}
                                className={`rounded-lg border px-2.5 py-2 flex items-center justify-between gap-2 text-xs ${
                                  row.isActual
                                    ? 'forecast-actual-row'
                                    : 'forecast-estimated-row'
                                }`}
                              >
                                <div className="min-w-0 space-y-0.5">
                                  <div className="flex items-center gap-1.5 min-w-0">
                                    <span className="font-semibold truncate">
                                      {row.bank} · {row.maskedLast4}
                                    </span>
                                    <span
                                      className={`px-1.5 py-0.5 rounded font-mono text-[9px] font-extrabold leading-none shrink-0 ${
                                        row.isActual
                                          ? 'forecast-actual-badge'
                                          : 'forecast-estimated-badge'
                                      }`}
                                    >
                                      {row.isActual ? 'Gerçek PDF' : 'Tahmini'}
                                    </span>
                                  </div>
                                  <p className="text-[10px] font-mono font-semibold tabular-nums opacity-85 truncate">
                                    Kesim: {row.statementDate || '-'} · Son Ödeme:{' '}
                                    {row.dueDate || '-'}
                                  </p>
                                  {!row.isActual && (
                                    <p className="text-[10px] opacity-65 font-mono tabular-nums truncate">
                                      Taksit {formatTRY(row.committedInstallments)} · Rutin{' '}
                                      {formatTRY(row.estimatedRoutineCash)}
                                    </p>
                                  )}
                                </div>
                                <span
                                  className={`font-mono font-bold tabular-nums whitespace-nowrap shrink-0 ${
                                    row.isActual
                                      ? 'forecast-actual-text'
                                      : 'forecast-estimated-text'
                                  }`}
                                >
                                  {formatTRY(row.amount)}
                                </span>
                              </div>
                            ))}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Top Priority Alert Strip (Dynamic) */}
              {criticalInsights.length > 0 && (
                <section className="kindle-page rounded-xl border p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <p className="text-xs font-semibold text-rose-700 dark:text-rose-400">
                      Öne Çıkan {criticalInsights.length} Kritik Tespit ·{' '}
                      {criticalInsights.map((c) => `${c.severityLabel} (${c.metric})`).join(' · ')}
                    </p>
                    <p className="text-xs sm:text-sm opacity-80 leading-relaxed">
                      {criticalInsights[0]?.title}
                      {criticalInsights[1] ? ` · ${criticalInsights[1].title}.` : '.'}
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
              )}

              {/* Credit Cards Comparison Table */}
              <section className="kindle-page rounded-xl border overflow-hidden">
                <div className="px-4 sm:px-5 py-3.5 border-b border-black/10 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-serif text-base font-bold">
                      {cards.length} Kart Özeti ve Kıyaslama
                    </h2>
                    <p className="text-xs opacity-65">
                      Önceki dönem {formatTRY(agg.totalPreviousBalance)} bakiye
                      {agg.overpaymentCredit > 1
                        ? ` · ${formatTRY(agg.overpaymentCredit)} fazla ödeme/alacak mahsup`
                        : ''}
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
                        <th className="py-2.5 px-4 font-semibold text-right">Puan / Mil</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/10">
                      {cards.map((card) => {
                        const share =
                          agg.totalCurrentDebt > 0
                            ? (card.currentDebt / agg.totalCurrentDebt) * 100
                            : 0;
                        const due = dueCountdownByCardId.get(card.id);
                        const isOverdue = due?.status === 'overdue';
                        const isApproaching = due?.status === 'approaching' || due?.status === 'today';
                        return (
                          <tr
                            key={card.id}
                            onClick={() => openFilteredTransactions({ cardId: card.id })}
                            className={`hover:bg-black/[0.03] transition-colors cursor-pointer ${
                              isApproaching
                                ? 'due-approaching-row'
                                : isOverdue
                                ? 'due-overdue-row'
                                : ''
                            }`}
                          >
                            <td
                              className={`py-3 px-4 ${
                                isApproaching
                                  ? 'due-approaching-bar'
                                  : isOverdue
                                  ? 'due-overdue-bar'
                                  : ''
                              }`}
                            >
                              <div className="font-semibold">
                                {card.bank} · {card.cardName}
                              </div>
                              <div className="text-[11px] opacity-65 font-mono">
                                {card.maskedNo} · Kesim {card.statementDate}
                                {card.cardHolder ? ` · ${card.cardHolder}` : ''}
                                {card.sourceFileName ? ' · PDF Güncel' : ''}
                              </div>
                            </td>
                            <td className="py-3 px-3 font-mono tabular-nums whitespace-nowrap">
                              <span
                                className={
                                  isApproaching
                                    ? 'font-bold due-approaching-text'
                                    : isOverdue
                                    ? 'font-bold due-overdue-text'
                                    : ''
                                }
                              >
                                {card.dueDate}
                              </span>
                              {due && due.label && (
                                <span
                                  className={`mt-1 block w-fit font-mono text-[10px] font-bold tabular-nums ${
                                    isApproaching
                                      ? 'px-1.5 py-0.5 rounded due-approaching-badge'
                                      : isOverdue
                                      ? 'px-1.5 py-0.5 rounded due-overdue-badge'
                                      : due.status === 'paid'
                                      ? 'text-emerald-700 dark:text-emerald-400'
                                      : 'opacity-70'
                                  }`}
                                >
                                  {due.label}
                                </span>
                              )}
                            </td>
                            <td className="py-3 px-3 font-mono font-bold tabular-nums text-right whitespace-nowrap">
                              {formatTRY(card.currentDebt)}
                            </td>
                            <td className="py-3 px-3 font-mono tabular-nums text-right opacity-75 whitespace-nowrap">
                              %{share.toFixed(1)}
                            </td>
                            <td className="py-3 px-3 font-mono tabular-nums text-right whitespace-nowrap">
                              {formatTRY(card.minPayment)}
                              <span className="block text-[10px] opacity-60">
                                %{card.minPaymentRatePct}
                              </span>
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
                              {card.rewardBalance > 0
                                ? formatTRY(card.rewardBalance)
                                : card.rewardMiles
                                ? `${card.rewardMiles.toLocaleString('tr-TR')} Mil`
                                : '—'}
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
              {/* Dynamic Structural Split Banner */}
              <section className="kindle-page rounded-xl border p-4 sm:p-5 space-y-3">
                <div className="space-y-1">
                  <h2 className="font-serif text-lg font-bold">
                    Harcama DNA’sı: Zorunlu/Tek Seferlik vs. Çekirdek Yaşam Gideri
                  </h2>
                  <p className="text-xs opacity-75">
                    {cards.length} kartta {formatTRY(agg.totalGrossSpending)} brüt harcama + faiz
                    oluştu
                    {agg.overpaymentCredit > 1
                      ? ` (${formatTRY(agg.overpaymentCredit)} fazla ödeme/alacak düşünce net borç ${formatTRY(agg.totalCurrentDebt)})`
                      : ''}
                    . Bunun %{agg.dna.dailyCorePct.toFixed(1)}’i ({formatTRY(agg.dna.dailyCore)})
                    hanenin günlük yaşam gideridir.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                  <div className="rounded-lg border border-black/10 p-3 space-y-1">
                    <p className="text-[11px] opacity-65">Sağlık + Vergi + Sigorta (Zorunlu / Şok)</p>
                    <p className="font-mono text-lg font-bold tabular-nums">
                      {formatTRY(agg.dna.mandatory)}
                    </p>
                    <p className="text-[11px] opacity-70 tabular-nums">
                      Brütün %{agg.dna.mandatoryPct.toFixed(1)}’i · Sağlık{' '}
                      {formatTRY(agg.dna.catTotal('Sağlık'))} · Vergi{' '}
                      {formatTRY(agg.dna.catTotal('Vergi & Resmi'))}
                    </p>
                  </div>
                  <div className="rounded-lg border border-black/10 p-3 space-y-1">
                    <p className="text-[11px] opacity-65">E-Ticaret + Araç Bakım (Dönemsel)</p>
                    <p className="font-mono text-lg font-bold tabular-nums">
                      {formatTRY(agg.dna.seasonal)}
                    </p>
                    <p className="text-[11px] opacity-70 tabular-nums">
                      Brütün %{agg.dna.seasonalPct.toFixed(1)}’i · E-Ticaret{' '}
                      {formatTRY(agg.dna.catTotal('E-Ticaret & Mağaza'))} · Araç{' '}
                      {formatTRY(agg.dna.catTotal('Araç & Bakım'))}
                    </p>
                  </div>
                  <div className="rounded-lg border border-black/10 p-3 space-y-1">
                    <p className="text-[11px] opacity-65">Günlük Çekirdek Yaşam Gideri (Hane)</p>
                    <p className="font-mono text-lg font-bold tabular-nums text-teal-800 dark:text-teal-300">
                      {formatTRY(agg.dna.dailyCore)}
                    </p>
                    <p className="text-[11px] opacity-70 tabular-nums">
                      Brütün %{agg.dna.dailyCorePct.toFixed(1)}’i · Market{' '}
                      {formatTRY(agg.dna.catTotal('Market'))} · Giyim{' '}
                      {formatTRY(agg.dna.catTotal('Giyim'))}
                    </p>
                  </div>
                </div>
              </section>

              {/* Dynamic Specific Insights List */}
              <div className="space-y-3">
                {insights.map((ins, idx) => {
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
                        <span
                          className={`font-mono text-sm sm:text-base font-bold tabular-nums ${sevTextClass}`}
                        >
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

              {/* Dynamic Micro-Pattern Audit Table */}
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
                        <th className="py-2 pl-3 font-semibold">Ortalama / Özet</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/10">
                      {agg.habits.bimStats.count > 0 && (
                        <tr>
                          <td className="py-2.5 pr-3 font-semibold">BİM Market (Hane Geneli)</td>
                          <td className="py-2.5 px-3 font-mono tabular-nums">
                            {agg.habits.bimStats.count} net işlem
                          </td>
                          <td className="py-2.5 px-3 font-mono font-bold tabular-nums text-right">
                            {formatTRY(agg.habits.bimStats.total)}
                          </td>
                          <td className="py-2.5 pl-3 text-xs opacity-75">
                            Sepet ortalaması{' '}
                            {formatTRY(agg.habits.bimStats.total / agg.habits.bimStats.count)}.
                          </td>
                        </tr>
                      )}
                      {agg.habits.giyimStats.count > 0 && (
                        <tr>
                          <td className="py-2.5 pr-3 font-semibold">Giyim &amp; Spor</td>
                          <td className="py-2.5 px-3 font-mono tabular-nums">
                            {agg.habits.giyimStats.count} kalem
                          </td>
                          <td className="py-2.5 px-3 font-mono font-bold tabular-nums text-right">
                            {formatTRY(agg.habits.giyimStats.total)}
                          </td>
                          <td className="py-2.5 pl-3 text-xs opacity-75">
                            {agg.habits.giyimStats.items
                              .slice(0, 4)
                              .map((i) => `${i.merchantGroup} (${formatTRY(i.amount)})`)
                              .join(' · ')}
                          </td>
                        </tr>
                      )}
                      {agg.habits.carrefourStats.count > 0 && (
                        <tr>
                          <td className="py-2.5 pr-3 font-semibold">Payfour CarrefourSA</td>
                          <td className="py-2.5 px-3 font-mono tabular-nums">
                            {agg.habits.carrefourStats.count} işlem
                          </td>
                          <td className="py-2.5 px-3 font-mono font-bold tabular-nums text-right">
                            {formatTRY(agg.habits.carrefourStats.total)}
                          </td>
                          <td className="py-2.5 pl-3 text-xs opacity-75">
                            İşlem ortalaması{' '}
                            {formatTRY(
                              agg.habits.carrefourStats.total / agg.habits.carrefourStats.count
                            )}
                            .
                          </td>
                        </tr>
                      )}
                      {agg.habits.fuelStats.count > 0 && (
                        <tr>
                          <td className="py-2.5 pr-3 font-semibold">Akaryakıt</td>
                          <td className="py-2.5 px-3 font-mono tabular-nums">
                            {agg.habits.fuelStats.count} alım
                          </td>
                          <td className="py-2.5 px-3 font-mono font-bold tabular-nums text-right">
                            {formatTRY(agg.habits.fuelStats.total)}
                          </td>
                          <td className="py-2.5 pl-3 text-xs opacity-75">
                            {agg.habits.fuelStats.items
                              .slice(0, 4)
                              .map((i) => `${i.merchantGroup} ${formatTRY(i.amount)}`)
                              .join(' · ')}
                          </td>
                        </tr>
                      )}
                      {agg.habits.elektrikStats.count > 0 && (
                        <tr>
                          <td className="py-2.5 pr-3 font-semibold">Uludağ Elektrik</td>
                          <td className="py-2.5 px-3 font-mono tabular-nums">
                            {agg.habits.elektrikStats.count} ödeme
                          </td>
                          <td className="py-2.5 px-3 font-mono font-bold tabular-nums text-right">
                            {formatTRY(agg.habits.elektrikStats.total)}
                          </td>
                          <td className="py-2.5 pl-3 text-xs opacity-75">
                            {agg.habits.elektrikStats.items
                              .map((i) => `${i.date}: ${formatTRY(i.amount)}`)
                              .join(' · ')}
                          </td>
                        </tr>
                      )}
                      {agg.habits.digitalStats.count > 0 && (
                        <tr>
                          <td className="py-2.5 pr-3 font-semibold">Dijital Abonelikler</td>
                          <td className="py-2.5 px-3 font-mono tabular-nums">
                            {agg.habits.digitalStats.count} abonelik
                          </td>
                          <td className="py-2.5 px-3 font-mono font-bold tabular-nums text-right">
                            {formatTRY(agg.habits.digitalStats.total)}
                          </td>
                          <td className="py-2.5 pl-3 text-xs opacity-75">
                            {agg.habits.digitalStats.items
                              .map((i) => `${i.merchantGroup} ${formatTRY(i.amount)}`)
                              .join(' · ')}
                          </td>
                        </tr>
                      )}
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
                  <p className="text-[11px] opacity-70">
                    {agg.installmentCount} aktif taksit ({agg.installmentFinishingThisMonthCount}’ü
                    bu ay bitti)
                  </p>
                </div>
                <div className="kindle-page rounded-xl border p-4 space-y-1">
                  <p className="text-xs opacity-65">Gelecek Aylara Kalan Toplam Taksit</p>
                  <p className="font-mono text-xl font-bold tabular-nums">
                    {formatTRY(agg.futureInstallmentDebt)}
                  </p>
                  <p className="text-[11px] opacity-70">
                    {agg.zeroInstallmentMonthLabel} itibarıyla tamamen kapanıyor
                  </p>
                </div>
                <div className="kindle-page rounded-xl border p-4 space-y-1">
                  <p className="text-xs opacity-65">
                    {projection[2]?.monthLabel || '2 Ay Sonra'} Aylık Rahatlama
                  </p>
                  <p className="font-mono text-xl font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
                    {formatTRY((projection[2]?.total ?? 0) - (projection[0]?.total ?? 0))} / ay
                  </p>
                  <p className="text-[11px] opacity-70">
                    Bu aya göre -
                    {(
                      (((projection[0]?.total ?? 1) - (projection[2]?.total ?? 0)) /
                        (projection[0]?.total || 1)) *
                      100
                    ).toFixed(1)}
                    % düşüş ({agg.zeroInstallmentMonthLabel}: 0 TL)
                  </p>
                </div>
              </section>

              {/* Visual Bar Chart of Monthly Cliff */}
              <section className="kindle-page rounded-xl border p-4 sm:p-5 space-y-4">
                <div>
                  <h2 className="font-serif text-base font-bold">
                    Ay Ay Taksit Düşüş Projeksiyonu (Mevcut Taksitler)
                  </h2>
                  <p className="text-xs opacity-65">
                    Yeni taksit eklenmezse {agg.zeroInstallmentMonthLabel} itibarıyla mevcut taksit
                    yükünüz tamamen sıfırlanıyor.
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
                        {agg.zeroInstallmentMonthLabel} · Mevcut tüm taksitler biter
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
                    Tüm Aktif Taksit Planları ({agg.installmentCount} Kalem)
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
                      {transactions
                        .filter((t) => t.type === 'taksit')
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
                    <option value="all">Tüm Kartlar ({cards.length})</option>
                    {cards.map((c) => (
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
                    Ödediğiniz kartları işaretleyerek kalan nakit ihtiyacınızı takip edin (tarayıcıda
                    saklanır).
                  </p>
                </div>
                <div className="text-right font-mono text-xs opacity-75 tabular-nums space-y-0.5">
                  <p>Toplam Ekstre: {formatTRY(agg.totalCurrentDebt)}</p>
                  <p>
                    Ödenen Kart: {paidCount} / {cards.length}
                  </p>
                </div>
              </section>

              <div className="space-y-2.5">
                {sortedCardsByDue.map((card) => {
                  const isPaid = Boolean(paidCards[card.id]);
                  const isHighInterest = card.monthlyInterestRate >= 4 && !isPaid;
                  const due = dueCountdownByCardId.get(card.id);
                  const isOverdue = !isPaid && due?.status === 'overdue';
                  const isApproaching =
                    !isPaid && (due?.status === 'approaching' || due?.status === 'today');
                  return (
                    <div
                      key={card.id}
                      className={`rounded-xl border p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-opacity ${
                        isPaid
                          ? 'kindle-page opacity-65'
                          : isApproaching
                          ? 'border-2 due-approaching-surface'
                          : isOverdue
                          ? 'border-2 due-overdue-surface'
                          : 'kindle-page'
                      }`}
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                          <span
                            className={`inline-flex items-center gap-1 font-mono font-bold tabular-nums ${
                              isApproaching
                                ? 'due-approaching-text'
                                : isOverdue
                                ? 'due-overdue-text'
                                : ''
                            }`}
                          >
                            <Calendar className="w-3.5 h-3.5 shrink-0" />
                            Son Ödeme: {card.dueDate}
                          </span>
                          {due && due.label && (
                            <span
                              className={`px-2 py-0.5 rounded font-mono text-[11px] font-extrabold tabular-nums ${
                                isApproaching
                                  ? 'due-approaching-badge'
                                  : isOverdue
                                  ? 'due-overdue-badge'
                                  : due.status === 'paid'
                                  ? 'bg-emerald-50 text-emerald-700 dark:text-emerald-400 border border-emerald-200'
                                  : 'bg-black/[0.06] dark:bg-white/10 opacity-85'
                              }`}
                            >
                              {due.label}
                            </span>
                          )}
                          {isPaid && card.nextDueDate && due?.nextDueDaysLeft !== null && due && due.nextDueDaysLeft >= 0 && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono text-[11px] opacity-75 tabular-nums">
                                Sonraki Ödeme: {card.nextDueDate} ({due.nextDueDaysLeft} gün)
                              </span>
                            </>
                          )}
                          {card.nextStatementDate && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="opacity-70">
                                Sonraki Kesim: {card.nextStatementDate}
                              </span>
                            </>
                          )}
                          {isHighInterest && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-bold text-rose-700 dark:text-rose-400">
                                Yüksek Faiz (%{card.monthlyInterestRate.toFixed(2)}/ay) — Öncelikli
                              </span>
                            </>
                          )}
                        </div>
                        <h3 className="font-serif text-base font-bold">
                          {card.bank} — {card.cardName}
                          {card.cardHolder ? ` (${card.cardHolder})` : ''}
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

              {/* Salary-Aligned Statement Cut-Off Date Planner */}
              <section className="kindle-page rounded-xl border p-4 sm:p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <h3 className="font-serif text-base sm:text-lg font-bold tracking-tight">
                      Maaş Gününe Göre Kesim Tarihi Düzeni
                    </h3>
                    <p className="text-xs opacity-75 leading-relaxed">
                      Kartlarınız en çok kullandığınızdan aza doğru sıralandı. Tüm son ödemeler maaş
                      gününden 3 gün sonrasından başlayarak kademeli dizilir.
                    </p>
                  </div>

                  <label className="inline-flex items-center gap-2 shrink-0 text-xs font-semibold">
                    <span className="opacity-75">Maaş Günü:</span>
                    <select
                      aria-label="Maaş günü seç"
                      value={salaryDay}
                      onChange={(e) => handleSalaryDayChange(Number(e.target.value))}
                      className="min-h-[38px] px-2.5 rounded-lg border border-black/15 bg-white text-slate-900 font-mono text-xs font-bold cursor-pointer"
                    >
                      {Array.from({ length: 28 }, (_, idx) => idx + 1).map((day) => (
                        <option key={day} value={day}>
                          Her ayın {day}&apos;i
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="overflow-x-auto -mx-4 sm:-mx-5 px-4 sm:px-5">
                  <table className="w-full text-left border-collapse text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-black/10 text-[11px] opacity-65">
                        <th className="py-2 pr-3 font-semibold">Sıra &amp; Kart</th>
                        <th className="py-2 px-2.5 font-semibold whitespace-nowrap">Mevcut</th>
                        <th className="py-2 px-2.5 font-semibold whitespace-nowrap">Önerilen Kesim</th>
                        <th className="py-2 px-2.5 font-semibold whitespace-nowrap">Yeni Son Ödeme</th>
                        <th className="py-2 pl-2.5 font-semibold text-right whitespace-nowrap">Durum</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/10">
                      {cutoffPlan.map((row) => {
                        const isApplied = Boolean(appliedCutoffs[row.card.id]);
                        return (
                          <tr
                            key={row.card.id}
                            className={isApplied ? 'opacity-60' : 'hover:bg-black/[0.02]'}
                          >
                            <td className="py-2.5 pr-3">
                              <div className="font-semibold">
                                #{row.rank} · {row.card.bank} ({row.card.maskedNo.slice(-4)})
                              </div>
                              <div className="text-[11px] opacity-70">
                                {row.txCount} işlem · {formatTRY(row.card.currentDebt)} · {row.reasonNote}
                              </div>
                            </td>
                            <td className="py-2.5 px-2.5 font-mono text-xs tabular-nums whitespace-nowrap opacity-75">
                              {row.currentCutoffDay ?? '—'} → {row.currentDueDay ?? '—'}
                            </td>
                            <td className="py-2.5 px-2.5 font-mono text-xs sm:text-sm font-bold tabular-nums whitespace-nowrap text-teal-800 dark:text-teal-300">
                              Ayın {row.recommendedCutoffDay}&apos;i
                            </td>
                            <td className="py-2.5 px-2.5 font-mono text-xs sm:text-sm font-semibold tabular-nums whitespace-nowrap">
                              Ayın {row.targetDueDay}&apos;i
                              <span className="block text-[10px] font-normal opacity-65">
                                (+{row.graceDays} gün)
                              </span>
                            </td>
                            <td className="py-2.5 pl-2.5 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => toggleCutoffApplied(row.card.id)}
                                aria-pressed={isApplied}
                                className={`min-h-[34px] px-2.5 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors ${
                                  isApplied ? 'kindle-btn-active' : 'kindle-btn-secondary'
                                }`}
                              >
                                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                                <span>{isApplied ? 'Güncellendi' : 'İşaretle'}</span>
                              </button>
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

          {/* ==================== TAB 6: İZGÖREN HARİTA ==================== */}
          {activeTab === 'izgoren' && (
            <IzgorenHaritaTab cards={cards} transactions={transactions} />
          )}
        </div>
      </main>
    </div>
  );
}
