import { useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  CheckCircle2,
  Download,
  RotateCcw,
  Upload,
  X,
} from './Icons';
import type {
  StatementCardSummary,
  StatementTransaction,
} from '../data/ozelStatementsData';
import {
  ACCOUNTANT_PROFILE,
  BUSINESS_PROFILE,
  DEFAULT_ACCOUNTING_PAYMENTS,
  DEFAULT_INCOME_ENTRIES,
  DEFAULT_INVOICES,
  DEFAULT_NOTEBOOK_JOBS,
  extractVehicleExpenses,
  mergeAccountingPayments,
  mergeBusinessIncomes,
  mergeBusinessInvoices,
  reconcileInvoicesWithIncomes,
  type AccountingPayment,
  type BusinessIncomeEntry,
  type BusinessInvoice,
  type InvoicePaymentStatus,
  type InvoiceProjectCategory,
  type IzgorenHaritaStore,
  type NotebookJobNote,
  type NotebookJobStatus,
  type VehicleSubCategory,
} from '../data/izgorenHaritaData';
import {
  parseEarsivInvoicePdf,
  parseIzgorenBankPdf,
} from '../utils/statementPdfParser';
import { DEFAULT_DSI_PAYROLLS } from '../data/dsiGelirleriData';
import { DsiGelirleriSection } from './DsiGelirleriSection';

const IZGOREN_STORAGE_KEY = 'avrupa-pusula:izgoren-harita-store-v1';

interface IzgorenHaritaTabProps {
  cards: StatementCardSummary[];
  transactions: StatementTransaction[];
}

interface PdfImportNotice {
  mode: 'muhasebe' | 'gelir' | 'fatura';
  ok: boolean;
  message: string;
  detail?: string;
}

const MONTH_NAMES_TR = [
  'Ocak',
  'Şubat',
  'Mart',
  'Nisan',
  'Mayıs',
  'Haziran',
  'Temmuz',
  'Ağustos',
  'Eylül',
  'Ekim',
  'Kasım',
  'Aralık',
];

const PROJECT_CATEGORY_LABELS: Record<InvoiceProjectCategory, string> = {
  'ifraz-tevhid': 'Tevhid / İfraz Dosya & Arazi',
  kamulastirma: 'Kamulaştırma Planı & Ölçüm',
  olcum: 'Arazi Ölçüm Hizmeti',
  diger: 'Diğer Harita Hizmetleri',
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

function formatMonthLabelTr(ym: string): string {
  const [y, m] = ym.split('-');
  const names = [
    'Ocak',
    'Şubat',
    'Mart',
    'Nisan',
    'Mayıs',
    'Haziran',
    'Temmuz',
    'Ağustos',
    'Eylül',
    'Ekim',
    'Kasım',
    'Aralık',
  ];
  const idx = Number(m) - 1;
  return `${names[idx] || m} ${y}`;
}

function loadIzgorenStore(): IzgorenHaritaStore {
  if (typeof window === 'undefined') {
    return {
      accountingPayments: DEFAULT_ACCOUNTING_PAYMENTS,
      incomeEntries: DEFAULT_INCOME_ENTRIES,
      invoices: DEFAULT_INVOICES,
      notebookJobs: DEFAULT_NOTEBOOK_JOBS,
      hasCustomAccountingUpload: false,
      hasCustomIncomeUpload: false,
      hasCustomInvoiceUpload: false,
      hasCustomNotebookEdit: false,
      notebookHydratedV1: true,
    };
  }
  try {
    const raw = window.localStorage.getItem(IZGOREN_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<IzgorenHaritaStore>;
      const accountingPayments =
        Array.isArray(parsed.accountingPayments) && parsed.accountingPayments.length > 0
          ? parsed.accountingPayments
          : DEFAULT_ACCOUNTING_PAYMENTS;
      const hasCustomIncomeUpload = Boolean(parsed.hasCustomIncomeUpload);
      let incomeEntries =
        !hasCustomIncomeUpload &&
        (!Array.isArray(parsed.incomeEntries) || parsed.incomeEntries.length === 0)
          ? DEFAULT_INCOME_ENTRIES
          : Array.isArray(parsed.incomeEntries)
          ? parsed.incomeEntries
          : DEFAULT_INCOME_ENTRIES;

      // One-time hydration for users who opened the tab before handwritten notebook items were added
      if (!parsed.notebookHydratedV1) {
        const notebookIncomes = DEFAULT_INCOME_ENTRIES.filter((x) => x.sourceKind === 'defter');
        const merged = mergeBusinessIncomes(incomeEntries, notebookIncomes);
        incomeEntries = merged.merged;
      }

      const hasCustomInvoiceUpload = Boolean(parsed.hasCustomInvoiceUpload);
      const invoices =
        !hasCustomInvoiceUpload &&
        (!Array.isArray(parsed.invoices) || parsed.invoices.length === 0)
          ? DEFAULT_INVOICES
          : Array.isArray(parsed.invoices)
          ? parsed.invoices
          : DEFAULT_INVOICES;

      const hasCustomNotebookEdit = Boolean(parsed.hasCustomNotebookEdit);
      const notebookJobs =
        !hasCustomNotebookEdit &&
        (!Array.isArray(parsed.notebookJobs) || parsed.notebookJobs.length === 0)
          ? DEFAULT_NOTEBOOK_JOBS
          : Array.isArray(parsed.notebookJobs)
          ? parsed.notebookJobs
          : DEFAULT_NOTEBOOK_JOBS;

      return {
        accountingPayments,
        incomeEntries,
        invoices,
        notebookJobs,
        hasCustomAccountingUpload: Boolean(parsed.hasCustomAccountingUpload),
        hasCustomIncomeUpload,
        hasCustomInvoiceUpload,
        hasCustomNotebookEdit,
        notebookHydratedV1: true,
        lastUpdatedIso: parsed.lastUpdatedIso,
      };
    }
  } catch {
    // ignore storage errors
  }
  return {
    accountingPayments: DEFAULT_ACCOUNTING_PAYMENTS,
    incomeEntries: DEFAULT_INCOME_ENTRIES,
    invoices: DEFAULT_INVOICES,
    notebookJobs: DEFAULT_NOTEBOOK_JOBS,
    hasCustomAccountingUpload: false,
    hasCustomIncomeUpload: false,
    hasCustomInvoiceUpload: false,
    hasCustomNotebookEdit: false,
    notebookHydratedV1: true,
  };
}

function saveIzgorenStore(store: IzgorenHaritaStore): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(IZGOREN_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // ignore quota errors
  }
}

export function IzgorenHaritaTab({ cards, transactions }: IzgorenHaritaTabProps) {
  const [subSection, setSubSection] = useState<'izgoren' | 'dsi'>('izgoren');
  const [store, setStore] = useState<IzgorenHaritaStore>(() => loadIzgorenStore());
  const [analysisYear, setAnalysisYear] = useState<string>('2026');
  const [invoiceYearFilter, setInvoiceYearFilter] = useState<string>('all');
  const [invoiceStatusFilter, setInvoiceStatusFilter] = useState<'all' | InvoicePaymentStatus>('all');
  const [notebookFilter, setNotebookFilter] = useState<'all' | NotebookJobStatus>('all');
  const [showNotebookPhoto, setShowNotebookPhoto] = useState<boolean>(false);
  const [showAddNotebookForm, setShowAddNotebookForm] = useState<boolean>(false);
  const [nbTitle, setNbTitle] = useState<string>('');
  const [nbStatus, setNbStatus] = useState<NotebookJobStatus>('kalan-alacak');
  const [nbAmount, setNbAmount] = useState<string>('');
  const [nbNote, setNbNote] = useState<string>('');
  const [vehicleFilter, setVehicleFilter] = useState<'all' | VehicleSubCategory>('all');
  const [accountingYearFilter, setAccountingYearFilter] = useState<string>('all');
  const [incomeYearFilter, setIncomeYearFilter] = useState<string>('all');
  const [isParsingAccounting, setIsParsingAccounting] = useState<boolean>(false);
  const [isParsingIncome, setIsParsingIncome] = useState<boolean>(false);
  const [isParsingInvoice, setIsParsingInvoice] = useState<boolean>(false);
  const [importNotice, setImportNotice] = useState<PdfImportNotice | null>(null);

  // Manual income quick-add state
  const [showManualIncomeForm, setShowManualIncomeForm] = useState<boolean>(false);
  const [manualDate, setManualDate] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [manualSender, setManualSender] = useState<string>('');
  const [manualDesc, setManualDesc] = useState<string>('');
  const [manualAmount, setManualAmount] = useState<string>('');

  const accountingFileRef = useRef<HTMLInputElement | null>(null);
  const incomeFileRef = useRef<HTMLInputElement | null>(null);
  const invoiceFileRef = useRef<HTMLInputElement | null>(null);

  const cardById = useMemo(() => new Map(cards.map((c) => [c.id, c])), [cards]);

  // 1) Vehicle / Fuel / HGS extracted dynamically from active credit card statements
  const vehicleExpenses = useMemo(() => extractVehicleExpenses(transactions), [transactions]);

  const vehicleStats = useMemo(() => {
    let fuelTotal = 0;
    let fuelCount = 0;
    let hgsTotal = 0;
    let hgsCount = 0;
    let maintTotal = 0;
    let maintCount = 0;

    for (const item of vehicleExpenses) {
      if (item.subCategory === 'yakit') {
        fuelTotal += item.tx.amount;
        fuelCount++;
      } else if (item.subCategory === 'hgs') {
        hgsTotal += item.tx.amount;
        hgsCount++;
      } else {
        maintTotal += item.tx.amount;
        maintCount++;
      }
    }

    return {
      total: fuelTotal + hgsTotal + maintTotal,
      count: vehicleExpenses.length,
      fuelTotal,
      fuelCount,
      hgsTotal,
      hgsCount,
      maintTotal,
      maintCount,
    };
  }, [vehicleExpenses]);

  const filteredVehicleExpenses = useMemo(
    () =>
      vehicleFilter === 'all'
        ? vehicleExpenses
        : vehicleExpenses.filter((v) => v.subCategory === vehicleFilter),
    [vehicleExpenses, vehicleFilter]
  );

  // 2) Murat Alp Accounting stats & monthly breakdown
  const accountingYears = useMemo(() => {
    const years = new Set<string>();
    for (const p of store.accountingPayments) {
      const y = p.dateIso.slice(0, 4);
      if (y) years.add(y);
    }
    return Array.from(years).sort((a, b) => b.localeCompare(a));
  }, [store.accountingPayments]);

  const filteredAccountingPayments = useMemo(
    () =>
      accountingYearFilter === 'all'
        ? store.accountingPayments
        : store.accountingPayments.filter((p) => p.dateIso.startsWith(accountingYearFilter)),
    [store.accountingPayments, accountingYearFilter]
  );

  const accountingStats = useMemo(() => {
    const all = store.accountingPayments;
    const totalAll = all.reduce((s, p) => s + p.amount, 0);
    const total2026 = all
      .filter((p) => p.dateIso.startsWith('2026'))
      .reduce((s, p) => s + p.amount, 0);
    const count2026 = all.filter((p) => p.dateIso.startsWith('2026')).length;
    const latest = all[0] ?? null;

    const byMonth = new Map<string, { ym: string; total: number; count: number }>();
    for (const p of filteredAccountingPayments) {
      const ym = p.dateIso.slice(0, 7);
      const cur = byMonth.get(ym) ?? { ym, total: 0, count: 0 };
      cur.total += p.amount;
      cur.count += 1;
      byMonth.set(ym, cur);
    }
    const monthlyBreakdown = Array.from(byMonth.values()).sort((a, b) =>
      b.ym.localeCompare(a.ym)
    );
    const filteredTotal = filteredAccountingPayments.reduce((s, p) => s + p.amount, 0);
    const avgPerActiveMonth =
      monthlyBreakdown.length > 0 ? filteredTotal / monthlyBreakdown.length : 0;

    return {
      totalAll,
      countAll: all.length,
      total2026,
      count2026,
      latest,
      filteredTotal,
      avgPerActiveMonth,
      monthlyBreakdown,
    };
  }, [store.accountingPayments, filteredAccountingPayments]);

  // 3) Business Income stats, monthly breakdown & Net Position
  const incomeYears = useMemo(() => {
    const years = new Set<string>();
    for (const inc of store.incomeEntries) {
      const y = inc.dateIso.slice(0, 4);
      if (y) years.add(y);
    }
    return Array.from(years).sort((a, b) => b.localeCompare(a));
  }, [store.incomeEntries]);

  const filteredIncomeEntries = useMemo(
    () =>
      incomeYearFilter === 'all'
        ? store.incomeEntries
        : store.incomeEntries.filter((inc) => inc.dateIso.startsWith(incomeYearFilter)),
    [store.incomeEntries, incomeYearFilter]
  );

  const incomeStats = useMemo(() => {
    const all = store.incomeEntries;
    const totalAll = all.reduce((s, inc) => s + inc.amount, 0);
    const entries2026 = all.filter((inc) => inc.dateIso.startsWith('2026'));
    const total2026 = entries2026.reduce((s, inc) => s + inc.amount, 0);
    const count2026 = entries2026.length;
    const latest = all[0] ?? null;

    const byMonth = new Map<string, { ym: string; total: number; count: number }>();
    for (const inc of filteredIncomeEntries) {
      const ym = inc.dateIso.slice(0, 7);
      const cur = byMonth.get(ym) ?? { ym, total: 0, count: 0 };
      cur.total += inc.amount;
      cur.count += 1;
      byMonth.set(ym, cur);
    }
    const monthlyBreakdown = Array.from(byMonth.values()).sort((a, b) =>
      b.ym.localeCompare(a.ym)
    );
    const filteredTotal = filteredIncomeEntries.reduce((s, inc) => s + inc.amount, 0);
    const avgPerActiveMonth =
      monthlyBreakdown.length > 0 ? filteredTotal / monthlyBreakdown.length : 0;

    return {
      totalAll,
      countAll: all.length,
      total2026,
      count2026,
      latest,
      filteredTotal,
      avgPerActiveMonth,
      monthlyBreakdown,
    };
  }, [store.incomeEntries, filteredIncomeEntries]);

  const totalIncome = incomeStats.totalAll;
  const totalBusinessExpenses = vehicleStats.total + accountingStats.totalAll;
  const netPosition = totalIncome - totalBusinessExpenses;

  // 4) e-Arşiv Invoices & Bank Reconciliation
  const reconciledInvoices = useMemo(
    () => reconcileInvoicesWithIncomes(store.invoices, store.incomeEntries),
    [store.invoices, store.incomeEntries]
  );

  const invoiceYears = useMemo(() => {
    const years = new Set<string>();
    for (const inv of store.invoices) {
      const y = inv.dateIso.slice(0, 4);
      if (y) years.add(y);
    }
    for (const inc of store.incomeEntries) {
      const y = inc.dateIso.slice(0, 4);
      if (y) years.add(y);
    }
    for (const p of store.accountingPayments) {
      const y = p.dateIso.slice(0, 4);
      if (y) years.add(y);
    }
    return Array.from(years).sort((a, b) => b.localeCompare(a));
  }, [store.invoices, store.incomeEntries, store.accountingPayments]);

  const invoiceGlobalStats = useMemo(() => {
    let grossAll = 0;
    let netAll = 0;
    let vatAll = 0;
    let paidAll = 0;
    let pendingAll = 0;
    let pendingCount = 0;
    let paidCount = 0;

    for (const r of reconciledInvoices) {
      grossAll += r.invoice.grossAmount;
      netAll += r.invoice.netAmount;
      vatAll += r.invoice.vatAmount;
      paidAll += r.paidAmount;
      pendingAll += r.remainingAmount;
      if (r.status === 'odendi') paidCount++;
      else pendingCount++;
    }

    return {
      countAll: reconciledInvoices.length,
      grossAll,
      netAll,
      vatAll,
      paidAll,
      pendingAll,
      pendingCount,
      paidCount,
      collectionRatePct: grossAll > 0 ? (paidAll / grossAll) * 100 : 0,
    };
  }, [reconciledInvoices]);

  const filteredReconciledInvoices = useMemo(
    () =>
      reconciledInvoices.filter((r) => {
        if (invoiceYearFilter !== 'all' && !r.invoice.dateIso.startsWith(invoiceYearFilter)) {
          return false;
        }
        if (invoiceStatusFilter !== 'all' && r.status !== invoiceStatusFilter) {
          return false;
        }
        return true;
      }),
    [reconciledInvoices, invoiceYearFilter, invoiceStatusFilter]
  );

  // 4b) Handwritten Notebook Missing Jobs & Field Notes stats
  const notebookStats = useMemo(() => {
    const jobs = store.notebookJobs;
    const collectedTotal = jobs.reduce((s, j) => s + j.collectedAmount, 0);
    const collectedCount = jobs.filter((j) => j.status === 'tahsil-edildi').length;
    const pendingTotal = jobs.reduce((s, j) => s + j.remainingReceivable, 0);
    const pendingCount = jobs.filter((j) => j.remainingReceivable > 0.01).length;
    const warningCount = jobs.filter((j) => j.status === 'is-yapma').length;
    const courtCount = jobs.filter((j) => j.status === 'mahkeme').length;
    const zeroCount = jobs.filter((j) => j.status === 'bedelsiz').length;
    return {
      countAll: jobs.length,
      collectedTotal,
      collectedCount,
      pendingTotal,
      pendingCount,
      warningCount,
      courtCount,
      zeroCount,
    };
  }, [store.notebookJobs]);

  const filteredNotebookJobs = useMemo(
    () =>
      notebookFilter === 'all'
        ? store.notebookJobs
        : store.notebookJobs.filter((j) => j.status === notebookFilter),
    [store.notebookJobs, notebookFilter]
  );

  const totalPendingAllReceivables = invoiceGlobalStats.pendingAll + notebookStats.pendingTotal;
  const totalPendingAllCount = invoiceGlobalStats.pendingCount + notebookStats.pendingCount;

  const izgoren2026PendingReceivables = useMemo(() => {
    const inv2026 = reconciledInvoices
      .filter((r) => r.invoice.dateIso.startsWith('2026'))
      .reduce((s, r) => s + r.remainingAmount, 0);
    const nb2026 = store.notebookJobs
      .filter((j) => j.remainingReceivable > 0.01 && j.dateIso.startsWith('2026'))
      .reduce((s, j) => s + j.remainingReceivable, 0);
    return inv2026 + nb2026;
  }, [reconciledInvoices, store.notebookJobs]);

  const dsi2026NetTotal = useMemo(
    () => DEFAULT_DSI_PAYROLLS.filter((e) => e.year === 2026).reduce((s, e) => s + e.netAmount, 0),
    []
  );

  const izgoren2025Income = useMemo(
    () =>
      store.incomeEntries
        .filter((inc) => inc.dateIso.startsWith('2025'))
        .reduce((s, inc) => s + inc.amount, 0),
    [store.incomeEntries]
  );

  // 5) Comprehensive Annual Analysis (2026 / 2025 / All)
  const annualAnalysis = useMemo(() => {
    const matchYear = (dateIso: string) =>
      analysisYear === 'all' ? true : dateIso.startsWith(analysisYear);

    const yearRecs = reconciledInvoices.filter((r) => matchYear(r.invoice.dateIso));
    const yearIncomes = store.incomeEntries.filter((inc) => matchYear(inc.dateIso));
    const yearAccounting = store.accountingPayments.filter((p) => matchYear(p.dateIso));
    const yearNotebookPendingJobs = store.notebookJobs.filter(
      (j) => j.remainingReceivable > 0.01 && matchYear(j.dateIso)
    );

    const invoicedGross = yearRecs.reduce((s, r) => s + r.invoice.grossAmount, 0);
    const invoicedNet = yearRecs.reduce((s, r) => s + r.invoice.netAmount, 0);
    const invoicedVat = yearRecs.reduce((s, r) => s + r.invoice.vatAmount, 0);
    const invoicePendingReceivables = yearRecs.reduce((s, r) => s + r.remainingAmount, 0);
    const notebookPendingReceivables = yearNotebookPendingJobs.reduce(
      (s, j) => s + j.remainingReceivable,
      0
    );
    const pendingReceivables = invoicePendingReceivables + notebookPendingReceivables;
    const pendingList = yearRecs.filter((r) => r.remainingAmount > 0.01);

    const bankCollected = yearIncomes
      .filter((inc) => !inc.isUninvoiced)
      .reduce((s, inc) => s + inc.amount, 0);
    const uninvoicedCollected = yearIncomes
      .filter((inc) => inc.isUninvoiced)
      .reduce((s, inc) => s + inc.amount, 0);
    const uninvoicedCount = yearIncomes.filter((inc) => inc.isUninvoiced).length;
    const cashCollected = bankCollected + uninvoicedCollected;
    const accountingTotal = yearAccounting.reduce((s, p) => s + p.amount, 0);
    const netCashAfterAccounting = cashCollected - accountingTotal;
    const potentialNetWithPending = netCashAfterAccounting + pendingReceivables;
    const accountingRatioOfGross = invoicedGross > 0 ? (accountingTotal / invoicedGross) * 100 : 0;
    const accountingRatioOfNet = invoicedNet > 0 ? (accountingTotal / invoicedNet) * 100 : 0;
    const collectionRatePct =
      invoicedGross > 0 ? ((invoicedGross - invoicePendingReceivables) / invoicedGross) * 100 : 0;

    // Monthly timeline (12 months for specific year, or sorted active YYYY-MM for 'all')
    interface MonthlyRow {
      key: string;
      label: string;
      invoiceCount: number;
      invoicedNet: number;
      invoicedVat: number;
      invoicedGross: number;
      collected: number;
      accounting: number;
      netCash: number;
    }

    const monthMap = new Map<string, MonthlyRow>();
    if (analysisYear !== 'all') {
      for (let m = 1; m <= 12; m++) {
        const mm = String(m).padStart(2, '0');
        const key = `${analysisYear}-${mm}`;
        monthMap.set(key, {
          key,
          label: `${MONTH_NAMES_TR[m - 1]} ${analysisYear}`,
          invoiceCount: 0,
          invoicedNet: 0,
          invoicedVat: 0,
          invoicedGross: 0,
          collected: 0,
          accounting: 0,
          netCash: 0,
        });
      }
    }

    const ensureMonth = (ym: string) => {
      if (!monthMap.has(ym)) {
        monthMap.set(ym, {
          key: ym,
          label: formatMonthLabelTr(ym),
          invoiceCount: 0,
          invoicedNet: 0,
          invoicedVat: 0,
          invoicedGross: 0,
          collected: 0,
          accounting: 0,
          netCash: 0,
        });
      }
      return monthMap.get(ym)!;
    };

    for (const r of yearRecs) {
      const row = ensureMonth(r.invoice.dateIso.slice(0, 7));
      row.invoiceCount += 1;
      row.invoicedNet += r.invoice.netAmount;
      row.invoicedVat += r.invoice.vatAmount;
      row.invoicedGross += r.invoice.grossAmount;
    }
    for (const inc of yearIncomes) {
      const row = ensureMonth(inc.dateIso.slice(0, 7));
      row.collected += inc.amount;
    }
    for (const p of yearAccounting) {
      const row = ensureMonth(p.dateIso.slice(0, 7));
      row.accounting += p.amount;
    }

    const monthlyRows = Array.from(monthMap.values())
      .map((r) => ({ ...r, netCash: r.collected - r.accounting }))
      .sort((a, b) => a.key.localeCompare(b.key));

    // Quarterly aggregation (only meaningful when a specific year is selected, or grouped by Q1..Q4 across selection)
    const quarters = [
      { id: 'Q1', label: '1. Çeyrek (Oca–Mar)', months: ['01', '02', '03'] },
      { id: 'Q2', label: '2. Çeyrek (Nis–Haz)', months: ['04', '05', '06'] },
      { id: 'Q3', label: '3. Çeyrek (Tem–Eyl)', months: ['07', '08', '09'] },
      { id: 'Q4', label: '4. Çeyrek (Eki–Ara)', months: ['10', '11', '12'] },
    ].map((q) => {
      const rows = monthlyRows.filter((r) => q.months.includes(r.key.slice(5, 7)));
      const qInvGross = rows.reduce((s, r) => s + r.invoicedGross, 0);
      const qInvNet = rows.reduce((s, r) => s + r.invoicedNet, 0);
      const qInvCount = rows.reduce((s, r) => s + r.invoiceCount, 0);
      const qCollected = rows.reduce((s, r) => s + r.collected, 0);
      const qAccounting = rows.reduce((s, r) => s + r.accounting, 0);
      return {
        ...q,
        invoicedGross: qInvGross,
        invoicedNet: qInvNet,
        invoiceCount: qInvCount,
        collected: qCollected,
        accounting: qAccounting,
        netCash: qCollected - qAccounting,
      };
    });

    const peakQuarter = quarters.reduce(
      (best, cur) => (cur.invoicedGross > best.invoicedGross ? cur : best),
      quarters[0]
    );
    const peakInvoiceMonth = monthlyRows.reduce(
      (best, cur) => (cur.invoicedGross > best.invoicedGross ? cur : best),
      monthlyRows[0] ?? null
    );
    const peakCashMonth = monthlyRows.reduce(
      (best, cur) => (cur.collected > best.collected ? cur : best),
      monthlyRows[0] ?? null
    );

    // Project / Service category breakdown
    const catMap = new Map<
      InvoiceProjectCategory,
      { category: InvoiceProjectCategory; label: string; count: number; net: number; gross: number }
    >();
    for (const r of yearRecs) {
      const cat = r.invoice.projectCategory;
      const cur = catMap.get(cat) ?? {
        category: cat,
        label: PROJECT_CATEGORY_LABELS[cat],
        count: 0,
        net: 0,
        gross: 0,
      };
      cur.count += 1;
      cur.net += r.invoice.netAmount;
      cur.gross += r.invoice.grossAmount;
      catMap.set(cat, cur);
    }
    const projectBreakdown = Array.from(catMap.values()).sort((a, b) => b.gross - a.gross);
    const activeInvoiceMonths = monthlyRows.filter((r) => r.invoiceCount > 0).length;
    const avgInvoiceAmount = yearRecs.length > 0 ? invoicedGross / yearRecs.length : 0;

    return {
      invoiceCount: yearRecs.length,
      incomeCount: yearIncomes.length,
      accountingCount: yearAccounting.length,
      invoicedGross,
      invoicedNet,
      invoicedVat,
      invoicePendingReceivables,
      notebookPendingReceivables,
      pendingReceivables,
      pendingList,
      yearNotebookPendingJobs,
      bankCollected,
      uninvoicedCollected,
      uninvoicedCount,
      cashCollected,
      accountingTotal,
      netCashAfterAccounting,
      potentialNetWithPending,
      accountingRatioOfGross,
      accountingRatioOfNet,
      collectionRatePct,
      monthlyRows,
      quarters,
      peakQuarter,
      peakInvoiceMonth,
      peakCashMonth,
      projectBreakdown,
      activeInvoiceMonths,
      avgInvoiceAmount,
    };
  }, [analysisYear, reconciledInvoices, store.incomeEntries, store.accountingPayments, store.notebookJobs]);

  const updateStore = (next: IzgorenHaritaStore) => {
    setStore(next);
    saveIzgorenStore(next);
  };

  const handleBankPdfFiles = async (
    e: ChangeEvent<HTMLInputElement>,
    mode: 'muhasebe' | 'gelir'
  ) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);
    e.target.value = '';

    if (mode === 'muhasebe') setIsParsingAccounting(true);
    else setIsParsingIncome(true);

    let workingAccounting = [...store.accountingPayments];
    let workingIncome = [...store.incomeEntries];
    let totalAdded = 0;
    let totalUpdated = 0;
    const errors: string[] = [];

    for (const file of files) {
      if (!file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf') {
        errors.push(`${file.name}: Yalnızca PDF dosyaları desteklenir.`);
        continue;
      }
      try {
        const res = await parseIzgorenBankPdf(file, mode);
        if (mode === 'muhasebe') {
          if (res.accountingPayments.length === 0) {
            errors.push(`${file.name}: Muhasebe / giden transfer satırı bulunamadı.`);
            continue;
          }
          const merged = mergeAccountingPayments(workingAccounting, res.accountingPayments);
          workingAccounting = merged.merged;
          totalAdded += merged.addedCount;
          totalUpdated += merged.updatedCount;
        } else {
          if (res.incomeEntries.length === 0) {
            errors.push(`${file.name}: Gelen transfer / gelir satırı bulunamadı.`);
            continue;
          }
          const merged = mergeBusinessIncomes(workingIncome, res.incomeEntries);
          workingIncome = merged.merged;
          totalAdded += merged.addedCount;
          totalUpdated += merged.updatedCount;
        }
      } catch (err) {
        errors.push(
          `${file.name}: ${err instanceof Error ? err.message : 'PDF okunurken hata oluştu.'}`
        );
      }
    }

    if (totalAdded > 0 || totalUpdated > 0) {
      const nextStore: IzgorenHaritaStore = {
        ...store,
        accountingPayments: workingAccounting,
        incomeEntries: workingIncome,
        hasCustomAccountingUpload:
          mode === 'muhasebe' ? true : store.hasCustomAccountingUpload,
        hasCustomIncomeUpload: mode === 'gelir' ? true : store.hasCustomIncomeUpload,
        lastUpdatedIso: new Date().toISOString(),
      };
      updateStore(nextStore);
      setImportNotice({
        mode,
        ok: true,
        message:
          mode === 'muhasebe'
            ? `Murat Alp muhasebe kayıtları güncellendi (${totalAdded} yeni, ${totalUpdated} mevcut eşleşti).`
            : `İzgören Harita gelir kayıtları güncellendi (${totalAdded} yeni, ${totalUpdated} mevcut eşleşti).`,
        detail: errors.length > 0 ? errors.join(' · ') : undefined,
      });
    } else {
      setImportNotice({
        mode,
        ok: false,
        message: errors[0] || 'PDF içinden uygun hareket satırı bulunamadı.',
      });
    }

    if (mode === 'muhasebe') setIsParsingAccounting(false);
    else setIsParsingIncome(false);
  };

  const handleInvoicePdfFiles = async (e: ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);
    e.target.value = '';

    setIsParsingInvoice(true);
    let workingInvoices = [...store.invoices];
    let totalAdded = 0;
    let totalUpdated = 0;
    const errors: string[] = [];

    for (const file of files) {
      if (!file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf') {
        errors.push(`${file.name}: Yalnızca PDF dosyaları desteklenir.`);
        continue;
      }
      try {
        const res = await parseEarsivInvoicePdf(file);
        const merged = mergeBusinessInvoices(workingInvoices, [res.invoice]);
        workingInvoices = merged.merged;
        totalAdded += merged.addedCount;
        totalUpdated += merged.updatedCount;
      } catch (err) {
        errors.push(
          `${file.name}: ${err instanceof Error ? err.message : 'Fatura PDF okunurken hata oluştu.'}`
        );
      }
    }

    if (totalAdded > 0 || totalUpdated > 0) {
      updateStore({
        ...store,
        invoices: workingInvoices,
        hasCustomInvoiceUpload: true,
        lastUpdatedIso: new Date().toISOString(),
      });
      setImportNotice({
        mode: 'fatura',
        ok: true,
        message: `e-Arşiv faturalar işlendi (${totalAdded} yeni, ${totalUpdated} mevcut güncellendi).`,
        detail: errors.length > 0 ? errors.join(' · ') : undefined,
      });
    } else {
      setImportNotice({
        mode: 'fatura',
        ok: false,
        message: errors[0] || 'PDF içinden geçerli e-Arşiv fatura okunamadı.',
      });
    }

    setIsParsingInvoice(false);
  };

  const handleResetInvoiceDefaults = () => {
    updateStore({
      ...store,
      invoices: DEFAULT_INVOICES,
      hasCustomInvoiceUpload: false,
      lastUpdatedIso: new Date().toISOString(),
    });
    setInvoiceYearFilter('all');
    setInvoiceStatusFilter('all');
    setImportNotice(null);
  };

  const handleDeleteInvoice = (id: string) => {
    const nextInvoices = store.invoices.filter((inv) => inv.id !== id);
    updateStore({
      ...store,
      invoices: nextInvoices,
      hasCustomInvoiceUpload: true,
      lastUpdatedIso: new Date().toISOString(),
    });
  };

  const handleAddNotebookJob = (e: FormEvent) => {
    e.preventDefault();
    const title = nbTitle.trim();
    if (!title) return;
    const cleaned = nbAmount.replace(/\./g, '').replace(',', '.').trim();
    const parsedVal = cleaned ? Number.parseFloat(cleaned) : 0;
    const amountVal = Number.isFinite(parsedVal) && parsedVal > 0 ? Math.round(parsedVal * 100) / 100 : 0;
    const nextLineNo =
      store.notebookJobs.reduce((max, j) => Math.max(max, j.lineNo), 21) + 1;
    const todayIso = new Date().toISOString().slice(0, 10);
    const [y, m, d] = todayIso.split('-');
    const trDate = `${d}.${m}.${y}`;

    const jobId = `defter-job-${Date.now()}`;
    const linkedIncomeId =
      nbStatus === 'tahsil-edildi' && amountVal > 0 ? `gelir-defter-${Date.now()}` : undefined;

    const newJob: NotebookJobNote = {
      id: jobId,
      lineNo: nextLineNo,
      title,
      deliveryDate: trDate,
      dateIso: todayIso,
      collectedAmount: nbStatus === 'tahsil-edildi' ? amountVal : 0,
      remainingReceivable: nbStatus === 'kalan-alacak' ? amountVal : 0,
      status: nbStatus,
      note: nbNote.trim() || 'Defter notu olarak eklendi.',
      linkedIncomeId,
    };

    let nextIncomes = store.incomeEntries;
    if (linkedIncomeId && amountVal > 0) {
      const incEntry: BusinessIncomeEntry = {
        id: linkedIncomeId,
        date: trDate,
        dateIso: todayIso,
        sender: `Defter Kaydı · ${title}`,
        bank: 'Defter Notu (Faturasız)',
        description: `${title} (Defter #${nextLineNo})`,
        amount: amountVal,
        isUninvoiced: true,
        sourceKind: 'defter',
      };
      nextIncomes = mergeBusinessIncomes(store.incomeEntries, [incEntry]).merged;
    }

    updateStore({
      ...store,
      notebookJobs: [...store.notebookJobs, newJob],
      incomeEntries: nextIncomes,
      hasCustomNotebookEdit: true,
      hasCustomIncomeUpload: linkedIncomeId ? true : store.hasCustomIncomeUpload,
      lastUpdatedIso: new Date().toISOString(),
    });
    setNbTitle('');
    setNbAmount('');
    setNbNote('');
    setShowAddNotebookForm(false);
  };

  const handleDeleteNotebookJob = (job: NotebookJobNote) => {
    const nextJobs = store.notebookJobs.filter((j) => j.id !== job.id);
    const nextIncomes = job.linkedIncomeId
      ? store.incomeEntries.filter((inc) => inc.id !== job.linkedIncomeId)
      : store.incomeEntries;
    updateStore({
      ...store,
      notebookJobs: nextJobs,
      incomeEntries: nextIncomes,
      hasCustomNotebookEdit: true,
      hasCustomIncomeUpload: job.linkedIncomeId ? true : store.hasCustomIncomeUpload,
      lastUpdatedIso: new Date().toISOString(),
    });
  };

  const handleResetNotebookDefaults = () => {
    const notebookIncomes = DEFAULT_INCOME_ENTRIES.filter((x) => x.sourceKind === 'defter');
    const nonNotebookIncomes = store.incomeEntries.filter((x) => x.sourceKind !== 'defter');
    const mergedIncomes = mergeBusinessIncomes(nonNotebookIncomes, notebookIncomes).merged;
    updateStore({
      ...store,
      notebookJobs: DEFAULT_NOTEBOOK_JOBS,
      incomeEntries: mergedIncomes,
      hasCustomNotebookEdit: false,
      lastUpdatedIso: new Date().toISOString(),
    });
    setNotebookFilter('all');
  };

  const handleResetAccountingDefaults = () => {
    const nextStore: IzgorenHaritaStore = {
      ...store,
      accountingPayments: DEFAULT_ACCOUNTING_PAYMENTS,
      hasCustomAccountingUpload: false,
      lastUpdatedIso: new Date().toISOString(),
    };
    updateStore(nextStore);
    setImportNotice(null);
  };

  const handleAddManualIncome = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = manualAmount.replace(/\./g, '').replace(',', '.').trim();
    const val = Number.parseFloat(cleaned);
    if (!Number.isFinite(val) || val <= 0) return;

    const [y, m, d] = manualDate.split('-');
    const trDate = y && m && d ? `${d}.${m}.${y}` : manualDate;
    const sender = manualSender.trim() || 'Müşteri Tahsilatı';
    const desc = manualDesc.trim() || `${sender} · Gelir Kaydı`;

    const entry: BusinessIncomeEntry = {
      id: `gelir-manuel-${Date.now()}`,
      date: trDate,
      dateIso: manualDate,
      sender,
      bank: 'Manuel Kayıt',
      description: desc,
      amount: Math.round(val * 100) / 100,
    };

    const merged = mergeBusinessIncomes(store.incomeEntries, [entry]);
    updateStore({
      ...store,
      incomeEntries: merged.merged,
      hasCustomIncomeUpload: true,
      lastUpdatedIso: new Date().toISOString(),
    });
    setManualSender('');
    setManualDesc('');
    setManualAmount('');
    setShowManualIncomeForm(false);
  };

  const handleResetIncomeDefaults = () => {
    const nextStore: IzgorenHaritaStore = {
      ...store,
      incomeEntries: DEFAULT_INCOME_ENTRIES,
      hasCustomIncomeUpload: false,
      lastUpdatedIso: new Date().toISOString(),
    };
    updateStore(nextStore);
    setIncomeYearFilter('all');
    setImportNotice(null);
  };

  const handleDeleteIncome = (id: string) => {
    const nextEntries = store.incomeEntries.filter((inc) => inc.id !== id);
    updateStore({
      ...store,
      incomeEntries: nextEntries,
      hasCustomIncomeUpload: true,
      lastUpdatedIso: new Date().toISOString(),
    });
  };

  const exportAccountingCsv = () => {
    const header = ['Tarih', 'Muhasebeci', 'Banka', 'Bildirim No', 'FAST Sorgu No', 'Açıklama', 'Tutar (TL)', 'Kalan Bakiye (TL)'];
    const rows = filteredAccountingPayments.map((p) => [
      p.date,
      p.accountantName,
      p.bank,
      p.noticeNo || '-',
      p.fastQueryNo || '-',
      `"${p.description.replace(/"/g, '""')}"`,
      p.amount.toFixed(2).replace('.', ','),
      p.balanceAfter !== undefined ? p.balanceAfter.toFixed(2).replace('.', ',') : '-',
    ]);
    const csv = '\uFEFF' + [header.join(';'), ...rows.map((r) => r.join(';'))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'izgoren-harita-muhasebe-murat-alp.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const exportIncomeCsv = () => {
    const header = ['Tarih', 'Gönderen', 'Banka', 'Proje / Parsel Açıklaması', 'Tutar (TL)', 'Bakiye (TL)'];
    const rows = filteredIncomeEntries.map((inc) => [
      inc.date,
      `"${inc.sender.replace(/"/g, '""')}"`,
      inc.bank,
      `"${inc.description.replace(/"/g, '""')}"`,
      inc.amount.toFixed(2).replace('.', ','),
      inc.balanceAfter !== undefined ? inc.balanceAfter.toFixed(2).replace('.', ',') : '-',
    ]);
    const csv = '\uFEFF' + [header.join(';'), ...rows.map((r) => r.join(';'))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'izgoren-harita-gelirler-gokce-harita.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const exportInvoicesCsv = () => {
    const header = [
      'Fatura No',
      'Tarih',
      'Alıcı',
      'VKN',
      'Hizmet / Proje',
      'Matrah (TL)',
      'KDV (%20)',
      'KDV Dahil Toplam (TL)',
      'Tahsil Edilen (TL)',
      'Kalan Alacak (TL)',
      'Durum',
      'ETTN',
    ];
    const rows = filteredReconciledInvoices.map((r) => [
      r.invoice.invoiceNo,
      r.invoice.date,
      `"${r.invoice.customerName.replace(/"/g, '""')}"`,
      r.invoice.customerVkn || '-',
      `"${r.invoice.serviceDescription.replace(/"/g, '""')}"`,
      r.invoice.netAmount.toFixed(2).replace('.', ','),
      r.invoice.vatAmount.toFixed(2).replace('.', ','),
      r.invoice.grossAmount.toFixed(2).replace('.', ','),
      r.paidAmount.toFixed(2).replace('.', ','),
      r.remainingAmount.toFixed(2).replace('.', ','),
      r.status === 'odendi' ? 'Ödendi' : r.status === 'kismi' ? 'Kısmi Ödendi' : 'Tahsilat Bekliyor',
      r.invoice.ettn || '-',
    ]);
    const csv = '\uFEFF' + [header.join(';'), ...rows.map((r) => r.join(';'))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'izgoren-harita-earsiv-faturalar.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {/* Hidden PDF Inputs for Muhasebe, Gelir & e-Arşiv Fatura */}
      <input
        ref={accountingFileRef}
        type="file"
        accept="application/pdf,.pdf"
        multiple
        onChange={(e) => void handleBankPdfFiles(e, 'muhasebe')}
        className="hidden"
        aria-label="Murat Alp muhasebe hesap hareketleri PDF dosyası seç"
      />
      <input
        ref={incomeFileRef}
        type="file"
        accept="application/pdf,.pdf"
        multiple
        onChange={(e) => void handleBankPdfFiles(e, 'gelir')}
        className="hidden"
        aria-label="İzgören Harita gelir hesap hareketleri PDF dosyası seç"
      />
      <input
        ref={invoiceFileRef}
        type="file"
        accept="application/pdf,.pdf"
        multiple
        onChange={(e) => void handleInvoicePdfFiles(e)}
        className="hidden"
        aria-label="İzgören Harita e-Arşiv fatura PDF dosyası seç"
      />

      {/* Import Feedback Banner */}
      {importNotice && (
        <section
          role="status"
          className="kindle-page rounded-xl border p-3.5 flex items-start justify-between gap-3 text-xs"
        >
          <div className="space-y-0.5 min-w-0">
            <p
              className={`font-bold ${
                importNotice.ok
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-rose-700 dark:text-rose-400'
              }`}
            >
              {importNotice.message}
            </p>
            {importNotice.detail && <p className="opacity-75">{importNotice.detail}</p>}
          </div>
          <button
            type="button"
            onClick={() => setImportNotice(null)}
            aria-label="Bildirimi kapat"
            className="w-7 h-7 rounded-md inline-flex items-center justify-center opacity-70 hover:opacity-100 shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </section>
      )}

      {/* Sub-section Switcher: İzgören Harita | DSİ Gelirleri */}
      <nav
        aria-label="İzgören Harita alt sekmeleri"
        className="kindle-page rounded-xl border p-2 flex flex-wrap items-center justify-between gap-2"
      >
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSubSection('izgoren')}
            aria-pressed={subSection === 'izgoren'}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              subSection === 'izgoren' ? 'kindle-btn-primary' : 'kindle-btn-secondary'
            }`}
          >
            İzgören Harita · Muhasebe &amp; Faturalar
          </button>
          <button
            type="button"
            onClick={() => setSubSection('dsi')}
            aria-pressed={subSection === 'dsi'}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-2 ${
              subSection === 'dsi' ? 'kindle-btn-primary' : 'kindle-btn-secondary'
            }`}
          >
            <span>DSİ Gelirleri</span>
            <span className="font-mono text-[11px] tabular-nums opacity-85">
              {formatTRY(dsi2026NetTotal)}
            </span>
          </button>
        </div>
        <span className="text-[11px] opacity-65 px-2 hidden sm:inline">
          2026 Toplam Gelir: {formatTRY(dsi2026NetTotal + incomeStats.total2026)}
        </span>
      </nav>

      {subSection === 'dsi' ? (
        <DsiGelirleriSection
          izgoren2026Income={incomeStats.total2026}
          izgoren2026PendingReceivables={izgoren2026PendingReceivables}
          izgoren2025Income={izgoren2025Income}
        />
      ) : (
        <>
          {/* Top Executive Summary: İzgören Harita */}
          <section className="kindle-page rounded-xl border p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <h2 className="font-serif text-lg sm:text-xl font-bold tracking-tight">
              {BUSINESS_PROFILE.brandName} · İşletme Özeti
            </h2>
            <p className="text-xs opacity-75 leading-relaxed">
              e-Arşiv faturalar · Gökçe Harita tahsilatları · Mali Müşavir ({ACCOUNTANT_PROFILE.name})
              ödemeleri · Kredi kartı araç, yakıt ve HGS harcamaları
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => invoiceFileRef.current?.click()}
              disabled={isParsingInvoice}
              className="kindle-btn-primary min-h-[38px] px-3 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer disabled:opacity-60"
            >
              <Upload className="w-3.5 h-3.5 shrink-0" />
              <span>{isParsingInvoice ? 'Okunuyor…' : 'Fatura PDF Yükle'}</span>
            </button>
            <button
              type="button"
              onClick={() => accountingFileRef.current?.click()}
              disabled={isParsingAccounting}
              className="kindle-btn-secondary min-h-[38px] px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer disabled:opacity-60"
            >
              <Upload className="w-3.5 h-3.5 shrink-0" />
              <span>{isParsingAccounting ? 'Okunuyor…' : 'Muhasebe PDF'}</span>
            </button>
            <button
              type="button"
              onClick={() => incomeFileRef.current?.click()}
              disabled={isParsingIncome}
              className="kindle-btn-secondary min-h-[38px] px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer disabled:opacity-60"
            >
              <Upload className="w-3.5 h-3.5 shrink-0" />
              <span>{isParsingIncome ? 'Okunuyor…' : 'Gelir PDF'}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
          <div className="rounded-xl border border-black/10 p-3 space-y-1">
            <p className="text-[11px] font-semibold opacity-65">Faturalanan Ciro (KDV Dahil)</p>
            <p className="font-mono text-base sm:text-lg font-bold tabular-nums">
              {formatTRY(invoiceGlobalStats.grossAll)}
            </p>
            <p className="text-[11px] opacity-65">
              {invoiceGlobalStats.countAll} fatura · Matrah: {formatTRY(invoiceGlobalStats.netAll)}
            </p>
          </div>

          <div className="rounded-xl border border-black/10 p-3 space-y-1">
            <p className="text-[11px] font-semibold opacity-65">Toplam Gelir &amp; Açık Alacak</p>
            <p className="font-mono text-base sm:text-lg font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
              {formatTRY(totalIncome)}
            </p>
            <p className="text-[11px] opacity-75">
              {totalPendingAllReceivables > 0.01 ? (
                <span className="font-semibold text-amber-700 dark:text-amber-400">
                  Açık Alacak: {formatTRY(totalPendingAllReceivables)} ({totalPendingAllCount} kayıt)
                </span>
              ) : (
                <span>Tüm fatura ve defter alacakları tahsil edildi</span>
              )}
            </p>
          </div>

          <div className="rounded-xl border border-black/10 p-3 space-y-1">
            <p className="text-[11px] font-semibold opacity-65">Toplam İşletme Gideri</p>
            <p className="font-mono text-base sm:text-lg font-bold tabular-nums text-rose-700 dark:text-rose-400">
              {formatTRY(totalBusinessExpenses)}
            </p>
            <p className="text-[11px] opacity-65">
              Muhasebe: {formatTRY(accountingStats.totalAll)} + Araç/Yakıt: {formatTRY(vehicleStats.total)}
            </p>
          </div>

          <div className="rounded-xl border border-black/10 p-3 space-y-1">
            <p className="text-[11px] font-semibold opacity-65">Net Durum (Gelir − Gider)</p>
            <p
              className={`font-mono text-base sm:text-lg font-bold tabular-nums ${
                netPosition >= 0
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-rose-700 dark:text-rose-400'
              }`}
            >
              {formatTRY(netPosition, true)}
            </p>
            <p className="text-[11px] opacity-65">
              {totalPendingAllReceivables > 0.01
                ? `Alacak dahil: ${formatTRY(netPosition + totalPendingAllReceivables, true)}`
                : `Hesaplanan KDV: ${formatTRY(invoiceGlobalStats.vatAll)}`}
            </p>
          </div>
        </div>
      </section>

      {/* Section 0: Comprehensive Annual Analysis (Fatura · Tahsilat · Muhasebe · KDV) */}
      <section className="kindle-page rounded-xl border p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <h3 className="font-serif text-base sm:text-lg font-bold tracking-tight">
              Yıllık İşletme ve Vergi Analizi · {analysisYear === 'all' ? 'Tüm Dönem' : analysisYear}
            </h3>
            <p className="text-xs opacity-75">
              Kesilen e-Arşiv faturalar, banka tahsilatları, hesaplanan KDV (%20) ve {ACCOUNTANT_PROFILE.name} muhasebe ödemelerinin dönemsel mutabakatı.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            {invoiceYears.map((yr) => (
              <button
                key={yr}
                type="button"
                onClick={() => setAnalysisYear(yr)}
                className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold font-mono cursor-pointer ${
                  analysisYear === yr ? 'kindle-btn-active' : 'kindle-btn-secondary'
                }`}
              >
                {yr}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setAnalysisYear('all')}
              className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold cursor-pointer ${
                analysisYear === 'all' ? 'kindle-btn-active' : 'kindle-btn-secondary'
              }`}
            >
              Tüm Dönem
            </button>
          </div>
        </div>

        {/* 4 Annual KPIs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="rounded-xl border border-black/10 p-3">
            <p className="text-[11px] opacity-65">Matrah (KDV Hariç Ciro)</p>
            <p className="font-mono text-sm sm:text-base font-bold tabular-nums mt-0.5">
              {formatTRY(annualAnalysis.invoicedNet)}
            </p>
            <p className="text-[10.5px] opacity-65">
              KDV (%20): {formatTRY(annualAnalysis.invoicedVat)}
            </p>
          </div>
          <div className="rounded-xl border border-black/10 p-3">
            <p className="text-[11px] opacity-65">Faturalanan (KDV Dahil)</p>
            <p className="font-mono text-sm sm:text-base font-bold tabular-nums mt-0.5">
              {formatTRY(annualAnalysis.invoicedGross)}
            </p>
            <p className="text-[10.5px] opacity-65">
              {annualAnalysis.invoiceCount} fatura · Ort. {formatTRY(annualAnalysis.avgInvoiceAmount)}
            </p>
          </div>
          <div className="rounded-xl border border-black/10 p-3">
            <p className="text-[11px] opacity-65">Toplam Gerçekleşen Gelir</p>
            <p className="font-mono text-sm sm:text-base font-bold tabular-nums mt-0.5 text-emerald-700 dark:text-emerald-400">
              {formatTRY(annualAnalysis.cashCollected)}
            </p>
            <p className="text-[10.5px] opacity-65">
              Banka: {formatTRY(annualAnalysis.bankCollected)}
              {annualAnalysis.uninvoicedCollected > 0
                ? ` + Defter: ${formatTRY(annualAnalysis.uninvoicedCollected)}`
                : ` · %${annualAnalysis.collectionRatePct.toFixed(1)}`}
            </p>
          </div>
          <div className="rounded-xl border border-black/10 p-3">
            <p className="text-[11px] opacity-65">Muhasebe / Vergi Ödemeleri</p>
            <p className="font-mono text-sm sm:text-base font-bold tabular-nums mt-0.5 text-rose-700 dark:text-rose-400">
              {formatTRY(annualAnalysis.accountingTotal)}
            </p>
            <p className="text-[10.5px] opacity-65">
              Matrahın %{annualAnalysis.accountingRatioOfNet.toFixed(1)}&apos;i ({annualAnalysis.accountingCount} ödeme)
            </p>
          </div>
        </div>

        {/* Pending Receivable Alert Banner (Invoices + Notebook Open Balances) */}
        {(annualAnalysis.pendingList.length > 0 || annualAnalysis.yearNotebookPendingJobs.length > 0) && (
          <div className="rounded-xl border border-amber-500/40 bg-amber-50/70 dark:bg-amber-950/30 p-3.5 space-y-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-bold text-amber-900 dark:text-amber-300">
                Tahsilat Bekleyen Açık Alacaklar ({annualAnalysis.pendingList.length + annualAnalysis.yearNotebookPendingJobs.length} kayıt)
              </p>
              <span className="font-mono text-xs sm:text-sm font-bold tabular-nums text-amber-900 dark:text-amber-300">
                {formatTRY(annualAnalysis.pendingReceivables)}
              </span>
            </div>
            {annualAnalysis.pendingList.map((r) => (
              <p key={r.invoice.id} className="text-[11.5px] opacity-85 leading-snug">
                <span className="font-mono font-semibold">{r.invoice.invoiceNo}</span> ({r.invoice.date}) — {r.invoice.serviceDescription} · Kalan:{' '}
                <span className="font-mono font-bold">{formatTRY(r.remainingAmount)}</span>
              </p>
            ))}
            {annualAnalysis.yearNotebookPendingJobs.map((j) => (
              <p key={j.id} className="text-[11.5px] opacity-85 leading-snug">
                <span className="font-mono font-semibold">Defter #{j.lineNo}</span> — {j.title} · Kalan Bakiye:{' '}
                <span className="font-mono font-bold">{formatTRY(j.remainingReceivable)}</span>
              </p>
            ))}
          </div>
        )}

        {/* Quarters + Project Type Distribution */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
          {/* Quarterly Summary */}
          <div className="rounded-xl border border-black/10 p-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-xs font-bold">Çeyreklik Performans (Q1–Q4)</h4>
              <span className="text-[11px] opacity-65">
                {analysisYear === 'all' ? 'Tüm Yıllar' : analysisYear}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {annualAnalysis.quarters.map((q) => {
                const isPeak =
                  annualAnalysis.peakQuarter &&
                  q.id === annualAnalysis.peakQuarter.id &&
                  q.invoicedGross > 0;
                return (
                  <div
                    key={q.id}
                    className={`rounded-lg border p-2.5 space-y-1 ${
                      isPeak
                        ? 'border-emerald-600/50 bg-emerald-50/40 dark:bg-emerald-950/20'
                        : 'border-black/10'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[11px] font-bold">{q.label}</span>
                      {isPeak && (
                        <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
                          Zirve
                        </span>
                      )}
                    </div>
                    <p className="font-mono text-xs sm:text-sm font-bold tabular-nums">
                      {formatTRY(q.invoicedGross)}
                    </p>
                    <p className="text-[10.5px] opacity-70">
                      Tahsilat: {formatTRY(q.collected)} · {q.invoiceCount} fatura
                    </p>
                    <p className="text-[10.5px] opacity-65">
                      Muhasebe: {formatTRY(q.accounting)}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Service / Project Breakdown + Key Insights */}
          <div className="rounded-xl border border-black/10 p-3.5 space-y-3">
            <h4 className="text-xs font-bold">İş Türüne Göre Ciro Dağılımı</h4>
            <div className="space-y-2.5">
              {annualAnalysis.projectBreakdown.map((item) => {
                const pct =
                  annualAnalysis.invoicedGross > 0
                    ? (item.gross / annualAnalysis.invoicedGross) * 100
                    : 0;
                return (
                  <div key={item.category} className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold truncate">{item.label}</span>
                      <span className="font-mono font-bold tabular-nums shrink-0">
                        {formatTRY(item.gross)} <span className="opacity-65 font-normal">(%{pct.toFixed(1)})</span>
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-black/10 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-emerald-600 dark:bg-emerald-500"
                        style={{ width: `${Math.max(3, Math.min(100, pct))}%` }}
                      />
                    </div>
                    <p className="text-[10.5px] opacity-65">
                      {item.count} fatura · KDV Hariç Matrah: {formatTRY(item.net)}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="pt-2 border-t border-black/10 space-y-1 text-[11.5px] opacity-85 leading-relaxed">
              <p>
                <span className="font-bold">Net Nakit (Tahsilat − Muhasebe):</span>{' '}
                <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400">
                  {formatTRY(annualAnalysis.netCashAfterAccounting)}
                </span>
                {annualAnalysis.pendingReceivables > 0.01 && (
                  <> · Alacak dahil: <span className="font-mono font-bold">{formatTRY(annualAnalysis.potentialNetWithPending)}</span></>
                )}
              </p>
              {annualAnalysis.peakInvoiceMonth && annualAnalysis.peakInvoiceMonth.invoicedGross > 0 && (
                <p>
                  <span className="font-bold">En Yoğun Fatura Ayı:</span>{' '}
                  {annualAnalysis.peakInvoiceMonth.label} ({formatTRY(annualAnalysis.peakInvoiceMonth.invoicedGross)} · {annualAnalysis.peakInvoiceMonth.invoiceCount} fatura)
                  {annualAnalysis.peakCashMonth && annualAnalysis.peakCashMonth.collected > 0 && (
                    <> · <span className="font-bold">En Yüksek Tahsilat:</span> {annualAnalysis.peakCashMonth.label} ({formatTRY(annualAnalysis.peakCashMonth.collected)})</>
                  )}
                </p>
              )}
              <p>
                <span className="font-bold">Müşteri Dağılımı:</span> Tüm e-Arşiv faturalar {BUSINESS_PROFILE.primaryCustomer} adına kesilmiş olup, defterdeki {annualAnalysis.uninvoicedCount} faturasız iş ({formatTRY(annualAnalysis.uninvoicedCollected)}) Eskişehir, Erdek, Karapınar ve Balıkesir Esenli dış işlerinden gelmiştir.
              </p>
            </div>
          </div>
        </div>

        {/* Monthly Comparative Table */}
        <div className="overflow-x-auto -mx-4 sm:-mx-5 px-4 sm:px-5">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-black/10 text-[11px] opacity-65">
                <th className="py-2 pr-3 font-semibold whitespace-nowrap">Ay</th>
                <th className="py-2 px-2 font-semibold text-right whitespace-nowrap hidden md:table-cell">Matrah</th>
                <th className="py-2 px-2 font-semibold text-right whitespace-nowrap hidden sm:table-cell">KDV (%20)</th>
                <th className="py-2 px-2 font-semibold text-right whitespace-nowrap">Fatura (Brüt)</th>
                <th className="py-2 px-2 font-semibold text-right whitespace-nowrap">Tahsilat</th>
                <th className="py-2 px-2 font-semibold text-right whitespace-nowrap">Muhasebe</th>
                <th className="py-2 pl-2 font-semibold text-right whitespace-nowrap">Net Akış</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/10">
              {annualAnalysis.monthlyRows.map((m) => {
                const isQuiet = m.invoicedGross === 0 && m.collected === 0 && m.accounting === 0;
                return (
                  <tr key={m.key} className={isQuiet ? 'opacity-45' : 'hover:bg-black/[0.02]'}>
                    <td className="py-2 pr-3 font-semibold whitespace-nowrap">
                      {m.label}
                      {m.invoiceCount > 0 && (
                        <span className="ml-1.5 text-[10px] font-mono opacity-60">({m.invoiceCount})</span>
                      )}
                    </td>
                    <td className="py-2 px-2 text-right font-mono tabular-nums whitespace-nowrap hidden md:table-cell">
                      {m.invoicedNet > 0 ? formatTRY(m.invoicedNet) : '—'}
                    </td>
                    <td className="py-2 px-2 text-right font-mono tabular-nums whitespace-nowrap hidden sm:table-cell">
                      {m.invoicedVat > 0 ? formatTRY(m.invoicedVat) : '—'}
                    </td>
                    <td className="py-2 px-2 text-right font-mono font-semibold tabular-nums whitespace-nowrap">
                      {m.invoicedGross > 0 ? formatTRY(m.invoicedGross) : '—'}
                    </td>
                    <td className="py-2 px-2 text-right font-mono font-semibold tabular-nums whitespace-nowrap text-emerald-700 dark:text-emerald-400">
                      {m.collected > 0 ? formatTRY(m.collected) : '—'}
                    </td>
                    <td className="py-2 px-2 text-right font-mono tabular-nums whitespace-nowrap text-rose-700 dark:text-rose-400">
                      {m.accounting > 0 ? `-${formatTRY(m.accounting)}` : '—'}
                    </td>
                    <td
                      className={`py-2 pl-2 text-right font-mono font-bold tabular-nums whitespace-nowrap ${
                        m.netCash > 0
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : m.netCash < 0
                          ? 'text-rose-700 dark:text-rose-400'
                          : 'opacity-60'
                      }`}
                    >
                      {m.netCash !== 0 ? formatTRY(m.netCash, true) : '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-black/15 font-bold">
                <td className="py-2.5 pr-3 whitespace-nowrap">
                  TOPLAM ({annualAnalysis.invoiceCount} fatura)
                </td>
                <td className="py-2.5 px-2 text-right font-mono tabular-nums whitespace-nowrap hidden md:table-cell">
                  {formatTRY(annualAnalysis.invoicedNet)}
                </td>
                <td className="py-2.5 px-2 text-right font-mono tabular-nums whitespace-nowrap hidden sm:table-cell">
                  {formatTRY(annualAnalysis.invoicedVat)}
                </td>
                <td className="py-2.5 px-2 text-right font-mono tabular-nums whitespace-nowrap">
                  {formatTRY(annualAnalysis.invoicedGross)}
                </td>
                <td className="py-2.5 px-2 text-right font-mono tabular-nums whitespace-nowrap text-emerald-700 dark:text-emerald-400">
                  {formatTRY(annualAnalysis.cashCollected)}
                </td>
                <td className="py-2.5 px-2 text-right font-mono tabular-nums whitespace-nowrap text-rose-700 dark:text-rose-400">
                  -{formatTRY(annualAnalysis.accountingTotal)}
                </td>
                <td
                  className={`py-2.5 pl-2 text-right font-mono tabular-nums whitespace-nowrap ${
                    annualAnalysis.netCashAfterAccounting >= 0
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-rose-700 dark:text-rose-400'
                  }`}
                >
                  {formatTRY(annualAnalysis.netCashAfterAccounting, true)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      {/* Section 1: Kesilen e-Arşiv Faturalar (DAP2026000000001 – DAP2026000000014) */}
      <section className="kindle-page rounded-xl border p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <h3 className="font-serif text-base sm:text-lg font-bold tracking-tight">
              Kesilen e-Arşiv Faturalar ({store.invoices.length} Fatura)
            </h3>
            <p className="text-xs opacity-75">
              {BUSINESS_PROFILE.ownerName} · {BUSINESS_PROFILE.taxOffice} · Fatura-banka tahsilat eşleştirmesi otomatik yapılır.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => invoiceFileRef.current?.click()}
              disabled={isParsingInvoice}
              className="kindle-btn-primary min-h-[38px] px-3 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer disabled:opacity-60"
            >
              <Upload className="w-3.5 h-3.5 shrink-0" />
              <span>{isParsingInvoice ? 'Okunuyor…' : 'Fatura PDF Yükle'}</span>
            </button>
            <button
              type="button"
              onClick={exportInvoicesCsv}
              title="Fatura listesini CSV indir"
              className="kindle-btn-secondary min-h-[38px] px-2.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">CSV</span>
            </button>
            {store.hasCustomInvoiceUpload && (
              <button
                type="button"
                onClick={handleResetInvoiceDefaults}
                title="Varsayılan 14 e-Arşiv faturaya dön"
                aria-label="Varsayılan faturalara dön"
                className="kindle-btn-secondary w-9 h-9 rounded-lg inline-flex items-center justify-center cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Status + Year Filters */}
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'all', label: `Tümü (${invoiceGlobalStats.countAll})` },
              { id: 'odendi', label: `Ödendi (${invoiceGlobalStats.paidCount})` },
              { id: 'bekliyor', label: `Tahsilat Bekleyen (${invoiceGlobalStats.pendingCount})` },
            ] as { id: 'all' | InvoicePaymentStatus; label: string }[]
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setInvoiceStatusFilter(f.id)}
              className={`min-h-[32px] px-2.5 rounded-lg text-xs font-semibold cursor-pointer ${
                invoiceStatusFilter === f.id ? 'kindle-btn-active' : 'kindle-btn-secondary'
              }`}
            >
              {f.label}
            </button>
          ))}
          <span className="mx-1 opacity-30">|</span>
          <button
            type="button"
            onClick={() => setInvoiceYearFilter('all')}
            className={`min-h-[32px] px-2.5 rounded-lg text-xs font-semibold cursor-pointer ${
              invoiceYearFilter === 'all' ? 'kindle-btn-active' : 'kindle-btn-secondary'
            }`}
          >
            Tüm Yıllar
          </button>
          {invoiceYears.map((yr) => (
            <button
              key={yr}
              type="button"
              onClick={() => setInvoiceYearFilter(yr)}
              className={`min-h-[32px] px-2.5 rounded-lg text-xs font-semibold font-mono cursor-pointer ${
                invoiceYearFilter === yr ? 'kindle-btn-active' : 'kindle-btn-secondary'
              }`}
            >
              {yr}
            </button>
          ))}
        </div>

        {/* Invoice Register Table */}
        {filteredReconciledInvoices.length > 0 ? (
          <div className="overflow-x-auto -mx-4 sm:-mx-5 px-4 sm:px-5">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-black/10 text-[11px] opacity-65">
                  <th className="py-2 pr-3 font-semibold whitespace-nowrap">Fatura No &amp; Tarih</th>
                  <th className="py-2 px-2.5 font-semibold">Hizmet / Proje &amp; Alıcı</th>
                  <th className="py-2 px-2 font-semibold text-right whitespace-nowrap hidden md:table-cell">Matrah</th>
                  <th className="py-2 px-2 font-semibold text-right whitespace-nowrap hidden sm:table-cell">KDV</th>
                  <th className="py-2 px-2 font-semibold text-right whitespace-nowrap">Toplam</th>
                  <th className="py-2 px-2 font-semibold text-right whitespace-nowrap">Durum</th>
                  <th className="py-2 pl-1 font-semibold text-right w-8" />
                </tr>
              </thead>
              <tbody className="divide-y divide-black/10">
                {filteredReconciledInvoices.map((r) => {
                  const inv: BusinessInvoice = r.invoice;
                  return (
                    <tr key={inv.id} className="hover:bg-black/[0.02]">
                      <td className="py-2.5 pr-3 font-mono text-xs tabular-nums whitespace-nowrap">
                        <div className="font-bold">{inv.invoiceNo.replace(/^DAP20260+/, 'DAP#')}</div>
                        <div className="text-[11px] opacity-70">{inv.date}</div>
                      </td>
                      <td className="py-2.5 px-2.5 min-w-0">
                        <div className="font-semibold leading-snug break-words">{inv.serviceDescription}</div>
                        <div className="text-[11px] opacity-65 break-words">
                          {inv.customerName}
                          {r.matchedIncomes.length > 0 && (
                            <>
                              {' '}
                              · Banka:{' '}
                              {r.matchedIncomes.map((inc) => inc.date).join(' + ')}
                            </>
                          )}
                        </div>
                      </td>
                      <td className="py-2.5 px-2 text-right font-mono text-xs tabular-nums whitespace-nowrap opacity-80 hidden md:table-cell">
                        {formatTRY(inv.netAmount)}
                      </td>
                      <td className="py-2.5 px-2 text-right font-mono text-xs tabular-nums whitespace-nowrap opacity-75 hidden sm:table-cell">
                        {formatTRY(inv.vatAmount)}
                      </td>
                      <td className="py-2.5 px-2 text-right font-mono font-bold tabular-nums whitespace-nowrap">
                        {formatTRY(inv.grossAmount)}
                      </td>
                      <td className="py-2.5 px-2 text-right whitespace-nowrap">
                        {r.status === 'odendi' ? (
                          <span className="inline-block px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-100 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300">
                            Ödendi
                          </span>
                        ) : r.status === 'kismi' ? (
                          <span className="inline-block px-2 py-0.5 rounded text-[11px] font-bold bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-300">
                            Kısmi ({formatTRY(r.remainingAmount)})
                          </span>
                        ) : (
                          <span className="inline-block px-2 py-0.5 rounded text-[11px] font-bold bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-300">
                            Bekliyor
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 pl-1 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteInvoice(inv.id)}
                          aria-label="Fatura kaydını sil"
                          title="Sil"
                          className="w-7 h-7 rounded-md inline-flex items-center justify-center opacity-50 hover:opacity-100 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-xs opacity-65 py-4 text-center">
            Bu filtrede e-Arşiv fatura kaydı bulunmuyor.
          </p>
        )}
      </section>

      {/* Section 1B: İş Defteri & Eksik Notlar (IMG_0502 — 9 Missing Records) */}
      <section className="kindle-page rounded-xl border p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <h3 className="font-serif text-base sm:text-lg font-bold tracking-tight">
              İş Defteri &amp; Eksik Notlar ({store.notebookJobs.length} Kayıt)
            </h3>
            <p className="text-xs opacity-75">
              El yazısı defterinizdeki 21 satırdan 12&apos;si e-Arşiv faturalarla eşleşti; eksik kalan faturasız gelirler ({formatTRY(notebookStats.collectedTotal)}), açık bakiyeler ({formatTRY(notebookStats.pendingTotal)}), mahkeme ve &ldquo;İş yapma&rdquo; uyarıları burada takip edilir.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setShowNotebookPhoto((prev) => !prev)}
              className="kindle-btn-secondary min-h-[36px] px-3 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer"
            >
              {showNotebookPhoto ? 'Vektör Özeti Gizle' : 'Defter Özeti (Vektör)'}
            </button>
            <button
              type="button"
              onClick={() => setShowAddNotebookForm((prev) => !prev)}
              className="kindle-btn-primary min-h-[36px] px-3 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer"
            >
              {showAddNotebookForm ? 'Formu Kapat' : '+ Defter Notu'}
            </button>
            {store.hasCustomNotebookEdit && (
              <button
                type="button"
                onClick={handleResetNotebookDefaults}
                title="Varsayılan defter kayıtlarına dön"
                aria-label="Varsayılan defter kayıtlarına dön"
                className="kindle-btn-secondary w-9 h-9 rounded-lg inline-flex items-center justify-center cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Summary Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="rounded-xl border border-black/10 p-2.5">
            <p className="text-[11px] opacity-65">Faturasız Tahsilat</p>
            <p className="font-mono text-sm sm:text-base font-bold tabular-nums mt-0.5 text-emerald-700 dark:text-emerald-400">
              {formatTRY(notebookStats.collectedTotal)}
            </p>
            <p className="text-[10.5px] opacity-65">{notebookStats.collectedCount} iş (gelirlere eklendi)</p>
          </div>
          <div className="rounded-xl border border-black/10 p-2.5">
            <p className="text-[11px] opacity-65">Defter Kalan Alacak</p>
            <p className="font-mono text-sm sm:text-base font-bold tabular-nums mt-0.5 text-amber-700 dark:text-amber-400">
              {formatTRY(notebookStats.pendingTotal)}
            </p>
            <p className="text-[10.5px] opacity-65">{notebookStats.pendingCount} açık bakiye</p>
          </div>
          <div className="rounded-xl border border-black/10 p-2.5">
            <p className="text-[11px] opacity-65">Mahkeme / Bedelsiz</p>
            <p className="font-mono text-sm sm:text-base font-bold tabular-nums mt-0.5">
              {notebookStats.courtCount + notebookStats.zeroCount} iş
            </p>
            <p className="text-[10.5px] opacity-65">
              {notebookStats.courtCount} mahkeme · {notebookStats.zeroCount} şantiye/bedelsiz
            </p>
          </div>
          <div className="rounded-xl border border-rose-500/30 bg-rose-50/40 dark:bg-rose-950/20 p-2.5">
            <p className="text-[11px] font-semibold text-rose-800 dark:text-rose-300">İş Yapma Uyarısı</p>
            <p className="font-mono text-sm sm:text-base font-bold tabular-nums mt-0.5 text-rose-700 dark:text-rose-400">
              {notebookStats.warningCount} kayıt
            </p>
            <p className="text-[10.5px] opacity-75">Nova Arsa · Halil Yalın</p>
          </div>
        </div>

        {/* Collapsible Lightweight Vector Notebook Summary */}
        {showNotebookPhoto && (
          <div className="rounded-xl border border-black/10 p-3 bg-black/[0.02] space-y-2">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-semibold opacity-75">
                İş Defteri Vektör Özeti (21 Satır · Sıfır PDF / Görsel Yükü)
              </p>
              <span className="text-[10px] font-mono opacity-60">21 / 21 işlendi</span>
            </div>
            <svg
              viewBox="0 0 640 132"
              role="img"
              aria-label="İzgören Harita 21 satır iş defteri vektör dağılımı"
              className="w-full h-auto rounded-lg border border-black/10 bg-white dark:bg-slate-900/70"
            >
              <text x="16" y="24" fontSize="11" fontWeight="700" fill="currentColor" opacity="0.75">
                21 Satır Defter Kaydı Dağılımı
              </text>
              {/* Proportional stacked horizontal bar (total width 608px for 21 rows) */}
              <rect x="16" y="36" width="347" height="22" rx="4" fill="#0f766e" />
              <rect x="366" y="36" width="115" height="22" rx="4" fill="#059669" />
              <rect x="484" y="36" width="29" height="22" rx="4" fill="#d97706" />
              <rect x="516" y="36" width="56" height="22" rx="4" fill="#64748b" />
              <rect x="575" y="36" width="49" height="22" rx="4" fill="#e11d48" />

              <text x="189" y="51" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#ffffff">
                12 Faturalı (e-Arşiv)
              </text>
              <text x="423" y="51" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#ffffff">
                4 Faturasız
              </text>
              <text x="498" y="51" textAnchor="middle" fontSize="10" fontWeight="700" fill="#ffffff">
                1
              </text>
              <text x="544" y="51" textAnchor="middle" fontSize="10" fontWeight="700" fill="#ffffff">
                2
              </text>
              <text x="599" y="51" textAnchor="middle" fontSize="10" fontWeight="700" fill="#ffffff">
                2
              </text>

              {/* Vector legend */}
              <g fontSize="10.5" fill="currentColor" opacity="0.82">
                <rect x="16" y="76" width="10" height="10" rx="2" fill="#0f766e" />
                <text x="31" y="85">12 Faturalı İş (DAP#03–#14 · 387.600 TL)</text>

                <rect x="278" y="76" width="10" height="10" rx="2" fill="#059669" />
                <text x="293" y="85">4 Faturasız Gelir (112.595 TL)</text>

                <rect x="488" y="76" width="10" height="10" rx="2" fill="#d97706" />
                <text x="503" y="85">1 Kalan (10.820 TL)</text>

                <rect x="16" y="100" width="10" height="10" rx="2" fill="#64748b" />
                <text x="31" y="109">2 Mahkeme / Şantiye (0 TL · Erdek Otel, Kestelek)</text>

                <rect x="330" y="100" width="10" height="10" rx="2" fill="#e11d48" />
                <text x="345" y="109">2 İş Yapma Uyarısı (Nova Arsa, Halil Yalın)</text>
              </g>
            </svg>
          </div>
        )}

        {/* Quick Add Notebook Job / Note Form */}
        {showAddNotebookForm && (
          <form
            onSubmit={handleAddNotebookJob}
            className="rounded-xl border border-black/10 p-3.5 grid grid-cols-1 sm:grid-cols-4 gap-2.5 items-end"
          >
            <label className="space-y-1 text-xs sm:col-span-2">
              <span className="font-semibold opacity-75 block">Proje / Parsel / Müşteri</span>
              <input
                type="text"
                value={nbTitle}
                onChange={(e) => setNbTitle(e.target.value)}
                placeholder="Örn. MKP Güvem 5 Parsel veya Müşteri Adı"
                required
                className="w-full min-h-[38px] px-2.5 rounded-lg border border-black/15 bg-white text-slate-900 text-xs"
              />
            </label>
            <label className="space-y-1 text-xs">
              <span className="font-semibold opacity-75 block">Durum</span>
              <select
                value={nbStatus}
                onChange={(e) => setNbStatus(e.target.value as NotebookJobStatus)}
                className="w-full min-h-[38px] px-2.5 rounded-lg border border-black/15 bg-white text-slate-900 text-xs"
              >
                <option value="tahsil-edildi">Faturasız Tahsilat</option>
                <option value="kalan-alacak">Kalan Alacak</option>
                <option value="mahkeme">Mahkeme</option>
                <option value="bedelsiz">Bedelsiz / Şantiye</option>
                <option value="is-yapma">İş Yapma Uyarısı</option>
              </select>
            </label>
            <label className="space-y-1 text-xs">
              <span className="font-semibold opacity-75 block">Tutar / Kalan (TL)</span>
              <input
                type="text"
                inputMode="decimal"
                value={nbAmount}
                onChange={(e) => setNbAmount(e.target.value)}
                placeholder="0"
                className="w-full min-h-[38px] px-2.5 rounded-lg border border-black/15 bg-white text-slate-900 font-mono text-xs"
              />
            </label>
            <label className="space-y-1 text-xs sm:col-span-3">
              <span className="font-semibold opacity-75 block">Not</span>
              <input
                type="text"
                value={nbNote}
                onChange={(e) => setNbNote(e.target.value)}
                placeholder="Teslimat, mahkeme veya ödeme notu..."
                className="w-full min-h-[36px] px-2.5 rounded-lg border border-black/15 bg-white text-slate-900 text-xs"
              />
            </label>
            <button
              type="submit"
              className="kindle-btn-primary min-h-[38px] px-3 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>Kaydet</span>
            </button>
          </form>
        )}

        {/* Notebook Filter Chips */}
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'all', label: `Tümü (${notebookStats.countAll})` },
              { id: 'tahsil-edildi', label: `Faturasız Tahsilat (${notebookStats.collectedCount})` },
              { id: 'kalan-alacak', label: `Kalan Alacak (${notebookStats.pendingCount})` },
              { id: 'mahkeme', label: `Mahkeme (${notebookStats.courtCount})` },
              { id: 'bedelsiz', label: `Şantiye / 0 TL (${notebookStats.zeroCount})` },
              { id: 'is-yapma', label: `İş Yapma (${notebookStats.warningCount})` },
            ] as { id: 'all' | NotebookJobStatus; label: string }[]
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setNotebookFilter(f.id)}
              className={`min-h-[32px] px-2.5 rounded-lg text-xs font-semibold cursor-pointer ${
                notebookFilter === f.id ? 'kindle-btn-active' : 'kindle-btn-secondary'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Notebook Entries Table */}
        <div className="overflow-x-auto -mx-4 sm:-mx-5 px-4 sm:px-5">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-black/10 text-[11px] opacity-65">
                <th className="py-2 pr-3 font-semibold whitespace-nowrap">Defter #</th>
                <th className="py-2 px-2.5 font-semibold">İş / Parsel &amp; Not</th>
                <th className="py-2 px-2 font-semibold whitespace-nowrap">Durum</th>
                <th className="py-2 px-2 font-semibold text-right whitespace-nowrap">Tutar / Alacak</th>
                <th className="py-2 pl-1 font-semibold text-right w-8" />
              </tr>
            </thead>
            <tbody className="divide-y divide-black/10">
              {filteredNotebookJobs.map((job) => (
                <tr
                  key={job.id}
                  className={
                    job.status === 'is-yapma'
                      ? 'bg-rose-50/40 dark:bg-rose-950/15 hover:bg-rose-50/70 dark:hover:bg-rose-950/25'
                      : 'hover:bg-black/[0.02]'
                  }
                >
                  <td className="py-2.5 pr-3 font-mono text-xs font-bold tabular-nums whitespace-nowrap opacity-80">
                    #{job.lineNo}
                    {job.deliveryDate && (
                      <div className="text-[10.5px] font-normal opacity-70">{job.deliveryDate}</div>
                    )}
                  </td>
                  <td className="py-2.5 px-2.5 min-w-0">
                    <div className="font-semibold leading-snug break-words">{job.title}</div>
                    <div className="text-[11px] opacity-70 break-words">{job.note}</div>
                  </td>
                  <td className="py-2.5 px-2 whitespace-nowrap">
                    {job.status === 'tahsil-edildi' ? (
                      <span className="inline-block px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-100 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300">
                        Faturasız Gelir
                      </span>
                    ) : job.status === 'kalan-alacak' ? (
                      <span className="inline-block px-2 py-0.5 rounded text-[11px] font-bold bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-300">
                        Kalan Alacak
                      </span>
                    ) : job.status === 'mahkeme' ? (
                      <span className="inline-block px-2 py-0.5 rounded text-[11px] font-bold bg-sky-100 text-sky-900 dark:bg-sky-950/60 dark:text-sky-300">
                        Mahkeme
                      </span>
                    ) : job.status === 'is-yapma' ? (
                      <span className="inline-block px-2 py-0.5 rounded text-[11px] font-bold bg-rose-100 text-rose-900 dark:bg-rose-950/70 dark:text-rose-300">
                        İş Yapma
                      </span>
                    ) : (
                      <span className="inline-block px-2 py-0.5 rounded text-[11px] font-semibold bg-slate-200/80 text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                        Şantiye / 0 TL
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 px-2 text-right font-mono font-bold tabular-nums whitespace-nowrap">
                    {job.collectedAmount > 0 ? (
                      <span className="text-emerald-700 dark:text-emerald-400">
                        +{formatTRY(job.collectedAmount)}
                      </span>
                    ) : job.remainingReceivable > 0 ? (
                      <span className="text-amber-700 dark:text-amber-400">
                        {formatTRY(job.remainingReceivable)}
                      </span>
                    ) : (
                      <span className="opacity-50">0,00 TL</span>
                    )}
                  </td>
                  <td className="py-2.5 pl-1 text-right">
                    <button
                      type="button"
                      onClick={() => handleDeleteNotebookJob(job)}
                      aria-label="Defter kaydını sil"
                      title="Sil"
                      className="w-7 h-7 rounded-md inline-flex items-center justify-center opacity-50 hover:opacity-100 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Section 2: Credit Card Vehicle, Fuel & HGS Breakdown */}
      <section className="kindle-page rounded-xl border p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <h3 className="font-serif text-base sm:text-lg font-bold tracking-tight">
              Araç Harcamaları, Yakıt ve HGS Özeti
            </h3>
            <p className="text-xs opacity-75">
              Yüklü kredi kartı ekstrelerindeki tüm akaryakıt, HGS/OGS otoyol ve araç bakım/lastik
              işlemleri otomatik ayrıştırılır.
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-lg border border-black/10 font-mono text-xs font-bold tabular-nums shrink-0">
            {formatTRY(vehicleStats.total)}
          </span>
        </div>

        {/* 3 Sub-Category Summary Boxes */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <button
            type="button"
            onClick={() => setVehicleFilter((prev) => (prev === 'yakit' ? 'all' : 'yakit'))}
            className={`text-left rounded-xl border p-3 transition-colors cursor-pointer ${
              vehicleFilter === 'yakit'
                ? 'border-teal-600 bg-teal-50/70 dark:bg-teal-950/30'
                : 'border-black/10 hover:bg-black/[0.02]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold">Yakıt (Akaryakıt)</span>
              <span className="font-mono text-[11px] opacity-65">{vehicleStats.fuelCount} işlem</span>
            </div>
            <p className="font-mono text-base font-bold tabular-nums mt-1">
              {formatTRY(vehicleStats.fuelTotal)}
            </p>
            <p className="text-[11px] opacity-65 mt-0.5">
              Toplam araç giderinin %
              {vehicleStats.total > 0
                ? ((vehicleStats.fuelTotal / vehicleStats.total) * 100).toFixed(1)
                : '0.0'}
              &apos;i
            </p>
          </button>

          <button
            type="button"
            onClick={() => setVehicleFilter((prev) => (prev === 'hgs' ? 'all' : 'hgs'))}
            className={`text-left rounded-xl border p-3 transition-colors cursor-pointer ${
              vehicleFilter === 'hgs'
                ? 'border-teal-600 bg-teal-50/70 dark:bg-teal-950/30'
                : 'border-black/10 hover:bg-black/[0.02]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold">HGS / OGS &amp; Otoyol</span>
              <span className="font-mono text-[11px] opacity-65">{vehicleStats.hgsCount} işlem</span>
            </div>
            <p className="font-mono text-base font-bold tabular-nums mt-1">
              {formatTRY(vehicleStats.hgsTotal)}
            </p>
            <p className="text-[11px] opacity-65 mt-0.5">
              Toplam araç giderinin %
              {vehicleStats.total > 0
                ? ((vehicleStats.hgsTotal / vehicleStats.total) * 100).toFixed(1)
                : '0.0'}
              &apos;i
            </p>
          </button>

          <button
            type="button"
            onClick={() =>
              setVehicleFilter((prev) => (prev === 'arac-bakim' ? 'all' : 'arac-bakim'))
            }
            className={`text-left rounded-xl border p-3 transition-colors cursor-pointer ${
              vehicleFilter === 'arac-bakim'
                ? 'border-teal-600 bg-teal-50/70 dark:bg-teal-950/30'
                : 'border-black/10 hover:bg-black/[0.02]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold">Araç Bakım &amp; Lastik</span>
              <span className="font-mono text-[11px] opacity-65">{vehicleStats.maintCount} işlem</span>
            </div>
            <p className="font-mono text-base font-bold tabular-nums mt-1">
              {formatTRY(vehicleStats.maintTotal)}
            </p>
            <p className="text-[11px] opacity-65 mt-0.5">
              Toplam araç giderinin %
              {vehicleStats.total > 0
                ? ((vehicleStats.maintTotal / vehicleStats.total) * 100).toFixed(1)
                : '0.0'}
              &apos;i
            </p>
          </button>
        </div>

        {/* Filter Chips */}
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'all', label: `Tümü (${vehicleStats.count})` },
              { id: 'yakit', label: `Yakıt (${vehicleStats.fuelCount})` },
              { id: 'hgs', label: `HGS / Otoyol (${vehicleStats.hgsCount})` },
              { id: 'arac-bakim', label: `Araç & Bakım (${vehicleStats.maintCount})` },
            ] as { id: 'all' | VehicleSubCategory; label: string }[]
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setVehicleFilter(f.id)}
              className={`min-h-[34px] px-2.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                vehicleFilter === f.id ? 'kindle-btn-active' : 'kindle-btn-secondary'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Vehicle Expense Table */}
        {filteredVehicleExpenses.length > 0 ? (
          <div className="overflow-x-auto -mx-4 sm:-mx-5 px-4 sm:px-5">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-black/10 text-[11px] opacity-65">
                  <th className="py-2 pr-3 font-semibold whitespace-nowrap">Tarih</th>
                  <th className="py-2 px-2.5 font-semibold">İşyeri &amp; Kart</th>
                  <th className="py-2 px-2.5 font-semibold whitespace-nowrap">Tür</th>
                  <th className="py-2 pl-2.5 font-semibold text-right whitespace-nowrap">Tutar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/10">
                {filteredVehicleExpenses.map(({ tx, subCategory, subCategoryLabel }) => {
                  const card = cardById.get(tx.cardId);
                  return (
                    <tr key={tx.id} className="hover:bg-black/[0.02]">
                      <td className="py-2.5 pr-3 font-mono text-xs tabular-nums whitespace-nowrap opacity-80">
                        {tx.date}
                      </td>
                      <td className="py-2.5 px-2.5 min-w-0">
                        <div className="font-semibold leading-snug">{tx.merchant}</div>
                        <div className="text-[11px] opacity-65">
                          {card ? `${card.bank} · ${card.cardName}` : tx.cardId}
                          {tx.installmentLabel ? ` · ${tx.installmentLabel}` : ''}
                        </div>
                      </td>
                      <td className="py-2.5 px-2.5 whitespace-nowrap">
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[11px] font-semibold ${
                            subCategory === 'yakit'
                              ? 'bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-300'
                              : subCategory === 'hgs'
                              ? 'bg-sky-100 text-sky-900 dark:bg-sky-950/60 dark:text-sky-300'
                              : 'bg-slate-200/80 text-slate-800 dark:bg-slate-800 dark:text-slate-200'
                          }`}
                        >
                          {subCategoryLabel}
                        </span>
                      </td>
                      <td className="py-2.5 pl-2.5 text-right font-mono font-bold tabular-nums whitespace-nowrap">
                        {formatTRY(tx.amount)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-xs opacity-65 py-4 text-center">
            Bu filtrede araç, yakıt veya HGS hareketi bulunmuyor.
          </p>
        )}
      </section>

      {/* Section 2: Accounting — Murat Alp (Mali Müşavir) */}
      <section className="kindle-page rounded-xl border p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <h3 className="font-serif text-base sm:text-lg font-bold tracking-tight">
              Muhasebe Ödemeleri · {ACCOUNTANT_PROFILE.name}
            </h3>
            <p className="text-xs opacity-75">
              {ACCOUNTANT_PROFILE.title} · {ACCOUNTANT_PROFILE.bank} ({ACCOUNTANT_PROFILE.accountType})
            </p>
            <p className="font-mono text-[11px] opacity-65">IBAN: {ACCOUNTANT_PROFILE.iban}</p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => accountingFileRef.current?.click()}
              disabled={isParsingAccounting}
              className="kindle-btn-primary min-h-[38px] px-3 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer disabled:opacity-60"
            >
              <Upload className="w-3.5 h-3.5 shrink-0" />
              <span>{isParsingAccounting ? 'Okunuyor…' : 'Muhasebe PDF Yükle'}</span>
            </button>
            <button
              type="button"
              onClick={exportAccountingCsv}
              title="Muhasebe listesini CSV indir"
              className="kindle-btn-secondary min-h-[38px] px-2.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">CSV</span>
            </button>
            {store.hasCustomAccountingUpload && (
              <button
                type="button"
                onClick={handleResetAccountingDefaults}
                title="Varsayılan Murat Alp muhasebe kayıtlarına dön"
                aria-label="Varsayılan muhasebe kayıtlarına dön"
                className="kindle-btn-secondary w-9 h-9 rounded-lg inline-flex items-center justify-center cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Accounting Summary Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="rounded-xl border border-black/10 p-2.5">
            <p className="text-[11px] opacity-65">Toplam Ödenen</p>
            <p className="font-mono text-sm sm:text-base font-bold tabular-nums mt-0.5">
              {formatTRY(accountingStats.filteredTotal)}
            </p>
            <p className="text-[10.5px] opacity-65">
              {filteredAccountingPayments.length} ödeme kaydı
            </p>
          </div>
          <div className="rounded-xl border border-black/10 p-2.5">
            <p className="text-[11px] opacity-65">2026 Toplamı</p>
            <p className="font-mono text-sm sm:text-base font-bold tabular-nums mt-0.5">
              {formatTRY(accountingStats.total2026)}
            </p>
            <p className="text-[10.5px] opacity-65">{accountingStats.count2026} transfer</p>
          </div>
          <div className="rounded-xl border border-black/10 p-2.5">
            <p className="text-[11px] opacity-65">Aktif Ay Ortalaması</p>
            <p className="font-mono text-sm sm:text-base font-bold tabular-nums mt-0.5">
              {formatTRY(accountingStats.avgPerActiveMonth)}
            </p>
            <p className="text-[10.5px] opacity-65">
              {accountingStats.monthlyBreakdown.length} aktif ay
            </p>
          </div>
          <div className="rounded-xl border border-black/10 p-2.5">
            <p className="text-[11px] opacity-65">Son Ödeme</p>
            <p className="font-mono text-sm sm:text-base font-bold tabular-nums mt-0.5">
              {accountingStats.latest ? formatTRY(accountingStats.latest.amount) : '—'}
            </p>
            <p className="text-[10.5px] opacity-65 truncate">
              {accountingStats.latest
                ? `${accountingStats.latest.date}${
                    accountingStats.latest.noticeNo ? ` · #${accountingStats.latest.noticeNo}` : ''
                  }`
                : 'Kayıt yok'}
            </p>
          </div>
        </div>

        {/* Year Filter + Monthly Breakdown Strip */}
        <div className="space-y-2.5">
          {accountingYears.length > 1 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setAccountingYearFilter('all')}
                className={`min-h-[32px] px-2.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  accountingYearFilter === 'all' ? 'kindle-btn-active' : 'kindle-btn-secondary'
                }`}
              >
                Tüm Dönem ({store.accountingPayments.length})
              </button>
              {accountingYears.map((yr) => (
                <button
                  key={yr}
                  type="button"
                  onClick={() => setAccountingYearFilter(yr)}
                  className={`min-h-[32px] px-2.5 rounded-lg text-xs font-semibold font-mono cursor-pointer ${
                    accountingYearFilter === yr ? 'kindle-btn-active' : 'kindle-btn-secondary'
                  }`}
                >
                  {yr}
                </button>
              ))}
            </div>
          )}

          {accountingStats.monthlyBreakdown.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
              {accountingStats.monthlyBreakdown.map((m) => (
                <div
                  key={m.ym}
                  className="rounded-lg border border-black/10 px-2.5 py-2 flex flex-col justify-between"
                >
                  <span className="text-[11px] font-semibold opacity-70">
                    {formatMonthLabelTr(m.ym)}
                  </span>
                  <span className="font-mono text-xs sm:text-sm font-bold tabular-nums mt-0.5">
                    {formatTRY(m.total)}
                  </span>
                  {m.count > 1 && (
                    <span className="text-[10px] opacity-60">{m.count} ayrı ödeme</span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Full Murat Alp Transfer Table */}
        <div className="overflow-x-auto -mx-4 sm:-mx-5 px-4 sm:px-5">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-black/10 text-[11px] opacity-65">
                <th className="py-2 pr-3 font-semibold whitespace-nowrap">Tarih</th>
                <th className="py-2 px-2.5 font-semibold whitespace-nowrap">Bildirim</th>
                <th className="py-2 px-2.5 font-semibold">Açıklama &amp; Sorgu No</th>
                <th className="py-2 px-2.5 font-semibold text-right whitespace-nowrap">Tutar</th>
                <th className="py-2 pl-2.5 font-semibold text-right whitespace-nowrap hidden sm:table-cell">
                  Bakiye
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/10">
              {filteredAccountingPayments.map((p: AccountingPayment) => (
                <tr key={p.id} className="hover:bg-black/[0.02]">
                  <td className="py-2.5 pr-3 font-mono text-xs tabular-nums whitespace-nowrap opacity-80">
                    {p.date}
                  </td>
                  <td className="py-2.5 px-2.5 whitespace-nowrap">
                    {p.noticeNo ? (
                      <span className="inline-block px-2 py-0.5 rounded bg-black/[0.06] font-mono text-[11px] font-bold">
                        #{p.noticeNo}
                      </span>
                    ) : (
                      <span className="opacity-50">—</span>
                    )}
                  </td>
                  <td className="py-2.5 px-2.5 min-w-0">
                    <div className="font-semibold leading-snug">
                      {p.accountantName} · Mali Müşavir Ödeme Bildirimi
                    </div>
                    <div className="text-[11px] opacity-65 break-words">
                      {p.bank} · {p.movementType}
                      {p.fastQueryNo ? ` · FAST: ${p.fastQueryNo}` : ''}
                    </div>
                  </td>
                  <td className="py-2.5 px-2.5 text-right font-mono font-bold tabular-nums whitespace-nowrap text-rose-700 dark:text-rose-400">
                    -{formatTRY(p.amount)}
                  </td>
                  <td className="py-2.5 pl-2.5 text-right font-mono text-xs tabular-nums whitespace-nowrap opacity-70 hidden sm:table-cell">
                    {p.balanceAfter !== undefined ? formatTRY(p.balanceAfter) : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Section 3: Business Incomes — Gökçe Harita ve Ticaret Ltd. Şti. */}
      <section className="kindle-page rounded-xl border p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <h3 className="font-serif text-base sm:text-lg font-bold tracking-tight">
              İzgören Harita Gelirleri · Gökçe Harita
            </h3>
            <p className="text-xs opacity-75">
              Gökçe Harita ve Ticaret Ltd. Şti. gelen transfer tahsilatları · {ACCOUNTANT_PROFILE.bank} ({ACCOUNTANT_PROFILE.accountType})
            </p>
            <p className="font-mono text-[11px] opacity-65">IBAN: {ACCOUNTANT_PROFILE.iban}</p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => incomeFileRef.current?.click()}
              disabled={isParsingIncome}
              className="kindle-btn-primary min-h-[38px] px-3 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer disabled:opacity-60"
            >
              <Upload className="w-3.5 h-3.5 shrink-0" />
              <span>{isParsingIncome ? 'Okunuyor…' : 'Gelir PDF Yükle'}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowManualIncomeForm((prev) => !prev)}
              className="kindle-btn-secondary min-h-[38px] px-3 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer"
            >
              {showManualIncomeForm ? 'Formu Kapat' : '+ Manuel Gelir'}
            </button>
            {store.incomeEntries.length > 0 && (
              <button
                type="button"
                onClick={exportIncomeCsv}
                title="Gelir listesini CSV indir"
                className="kindle-btn-secondary min-h-[38px] px-2.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">CSV</span>
              </button>
            )}
            {store.hasCustomIncomeUpload && (
              <button
                type="button"
                onClick={handleResetIncomeDefaults}
                title="Varsayılan Gökçe Harita gelir kayıtlarına dön"
                aria-label="Varsayılan gelir kayıtlarına dön"
                className="kindle-btn-secondary w-9 h-9 rounded-lg inline-flex items-center justify-center cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Income Summary Row */}
        {store.incomeEntries.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="rounded-xl border border-black/10 p-2.5">
              <p className="text-[11px] opacity-65">Toplam Gelir</p>
              <p className="font-mono text-sm sm:text-base font-bold tabular-nums mt-0.5 text-emerald-700 dark:text-emerald-400">
                {formatTRY(incomeStats.filteredTotal)}
              </p>
              <p className="text-[10.5px] opacity-65">
                {filteredIncomeEntries.length} tahsilat kaydı
              </p>
            </div>
            <div className="rounded-xl border border-black/10 p-2.5">
              <p className="text-[11px] opacity-65">2026 Geliri</p>
              <p className="font-mono text-sm sm:text-base font-bold tabular-nums mt-0.5 text-emerald-700 dark:text-emerald-400">
                {formatTRY(incomeStats.total2026)}
              </p>
              <p className="text-[10.5px] opacity-65">{incomeStats.count2026} transfer</p>
            </div>
            <div className="rounded-xl border border-black/10 p-2.5">
              <p className="text-[11px] opacity-65">Aktif Ay Ortalaması</p>
              <p className="font-mono text-sm sm:text-base font-bold tabular-nums mt-0.5">
                {formatTRY(incomeStats.avgPerActiveMonth)}
              </p>
              <p className="text-[10.5px] opacity-65">
                {incomeStats.monthlyBreakdown.length} aktif ay
              </p>
            </div>
            <div className="rounded-xl border border-black/10 p-2.5">
              <p className="text-[11px] opacity-65">Son Tahsilat</p>
              <p className="font-mono text-sm sm:text-base font-bold tabular-nums mt-0.5 text-emerald-700 dark:text-emerald-400">
                {incomeStats.latest ? formatTRY(incomeStats.latest.amount) : '—'}
              </p>
              <p className="text-[10.5px] opacity-65 truncate">
                {incomeStats.latest ? incomeStats.latest.date : 'Kayıt yok'}
              </p>
            </div>
          </div>
        )}

        {/* Income Year Filter + Monthly Breakdown Strip */}
        {store.incomeEntries.length > 0 && (
          <div className="space-y-2.5">
            {incomeYears.length > 1 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setIncomeYearFilter('all')}
                  className={`min-h-[32px] px-2.5 rounded-lg text-xs font-semibold cursor-pointer ${
                    incomeYearFilter === 'all' ? 'kindle-btn-active' : 'kindle-btn-secondary'
                  }`}
                >
                  Tüm Dönem ({store.incomeEntries.length})
                </button>
                {incomeYears.map((yr) => (
                  <button
                    key={yr}
                    type="button"
                    onClick={() => setIncomeYearFilter(yr)}
                    className={`min-h-[32px] px-2.5 rounded-lg text-xs font-semibold font-mono cursor-pointer ${
                      incomeYearFilter === yr ? 'kindle-btn-active' : 'kindle-btn-secondary'
                    }`}
                  >
                    {yr}
                  </button>
                ))}
              </div>
            )}

            {incomeStats.monthlyBreakdown.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
                {incomeStats.monthlyBreakdown.map((m) => (
                  <div
                    key={m.ym}
                    className="rounded-lg border border-black/10 px-2.5 py-2 flex flex-col justify-between"
                  >
                    <span className="text-[11px] font-semibold opacity-70">
                      {formatMonthLabelTr(m.ym)}
                    </span>
                    <span className="font-mono text-xs sm:text-sm font-bold tabular-nums mt-0.5 text-emerald-700 dark:text-emerald-400">
                      {formatTRY(m.total)}
                    </span>
                    {m.count > 1 && (
                      <span className="text-[10px] opacity-60">{m.count} ayrı tahsilat</span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {showManualIncomeForm && (
          <form
            onSubmit={handleAddManualIncome}
            className="rounded-xl border border-black/10 p-3.5 grid grid-cols-1 sm:grid-cols-4 gap-2.5 items-end"
          >
            <label className="space-y-1 text-xs">
              <span className="font-semibold opacity-75 block">Tarih</span>
              <input
                type="date"
                value={manualDate}
                onChange={(e) => setManualDate(e.target.value)}
                required
                className="w-full min-h-[38px] px-2.5 rounded-lg border border-black/15 bg-white text-slate-900 font-mono text-xs"
              />
            </label>
            <label className="space-y-1 text-xs">
              <span className="font-semibold opacity-75 block">Gönderen / Müşteri</span>
              <input
                type="text"
                value={manualSender}
                onChange={(e) => setManualSender(e.target.value)}
                placeholder="Örn. Gökçe Harita ve Ticaret Ltd. Şti."
                required
                className="w-full min-h-[38px] px-2.5 rounded-lg border border-black/15 bg-white text-slate-900 text-xs"
              />
            </label>
            <label className="space-y-1 text-xs">
              <span className="font-semibold opacity-75 block">Tutar (TL)</span>
              <input
                type="text"
                inputMode="decimal"
                value={manualAmount}
                onChange={(e) => setManualAmount(e.target.value)}
                placeholder="Örn. 25000,00"
                required
                className="w-full min-h-[38px] px-2.5 rounded-lg border border-black/15 bg-white text-slate-900 font-mono text-xs"
              />
            </label>
            <button
              type="submit"
              className="kindle-btn-primary min-h-[38px] px-3 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>Geliri Kaydet</span>
            </button>
            <label className="space-y-1 text-xs sm:col-span-4">
              <span className="font-semibold opacity-75 block">Proje / Parsel Açıklaması</span>
              <input
                type="text"
                value={manualDesc}
                onChange={(e) => setManualDesc(e.target.value)}
                placeholder="Ada, parsel, ifraz veya fatura notu..."
                className="w-full min-h-[36px] px-2.5 rounded-lg border border-black/15 bg-white text-slate-900 text-xs"
              />
            </label>
          </form>
        )}

        {filteredIncomeEntries.length > 0 ? (
          <div className="overflow-x-auto -mx-4 sm:-mx-5 px-4 sm:px-5">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-black/10 text-[11px] opacity-65">
                  <th className="py-2 pr-3 font-semibold whitespace-nowrap">Tarih</th>
                  <th className="py-2 px-2.5 font-semibold">Gönderen &amp; Proje / Parsel Açıklaması</th>
                  <th className="py-2 px-2.5 font-semibold text-right whitespace-nowrap">Tutar</th>
                  <th className="py-2 px-2.5 font-semibold text-right whitespace-nowrap hidden sm:table-cell">
                    Bakiye
                  </th>
                  <th className="py-2 pl-2 font-semibold text-right w-9" />
                </tr>
              </thead>
              <tbody className="divide-y divide-black/10">
                {filteredIncomeEntries.map((inc) => (
                  <tr key={inc.id} className="hover:bg-black/[0.02]">
                    <td className="py-2.5 pr-3 font-mono text-xs tabular-nums whitespace-nowrap opacity-80">
                      {inc.date}
                    </td>
                    <td className="py-2.5 px-2.5 min-w-0">
                      <div className="font-semibold leading-snug break-words flex flex-wrap items-center gap-1.5">
                        <span>{inc.description}</span>
                        {inc.isUninvoiced && (
                          <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-300">
                            Faturasız · Defter
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] opacity-65 break-words">
                        {inc.sender} · {inc.bank}
                      </div>
                    </td>
                    <td className="py-2.5 px-2.5 text-right font-mono font-bold tabular-nums whitespace-nowrap text-emerald-700 dark:text-emerald-400">
                      +{formatTRY(inc.amount)}
                    </td>
                    <td className="py-2.5 px-2.5 text-right font-mono text-xs tabular-nums whitespace-nowrap opacity-70 hidden sm:table-cell">
                      {inc.balanceAfter !== undefined ? formatTRY(inc.balanceAfter) : '—'}
                    </td>
                    <td className="py-2.5 pl-2 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteIncome(inc.id)}
                        aria-label="Gelir kaydını sil"
                        title="Sil"
                        className="w-7 h-7 rounded-md inline-flex items-center justify-center opacity-55 hover:opacity-100 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-black/15 p-5 text-center space-y-2">
            <p className="text-xs font-semibold opacity-80">
              {store.incomeEntries.length > 0
                ? 'Seçilen yıl filtresinde gelir kaydı bulunmuyor.'
                : 'Henüz gelir kaydı yüklenmedi.'}
            </p>
            <p className="text-[11px] opacity-65 max-w-md mx-auto">
              Enpara veya banka gelen transfer PDF&apos;inizi yukarıdaki &ldquo;Gelir PDF Yükle&rdquo;
              butonundan seçtiğinizde tüm tahsilatlar otomatik olarak işlenir ve giderlerle
              karşılaştırılır.
            </p>
          </div>
        )}
      </section>
        </>
      )}
    </div>
  );
}
