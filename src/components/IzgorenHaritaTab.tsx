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
  type VehicleSubCategory,
} from '../data/izgorenHaritaData';
import {
  parseEarsivInvoicePdf,
  parseIzgorenBankPdf,
} from '../utils/statementPdfParser';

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
      hasCustomAccountingUpload: false,
      hasCustomIncomeUpload: false,
      hasCustomInvoiceUpload: false,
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
      const incomeEntries =
        !hasCustomIncomeUpload &&
        (!Array.isArray(parsed.incomeEntries) || parsed.incomeEntries.length === 0)
          ? DEFAULT_INCOME_ENTRIES
          : Array.isArray(parsed.incomeEntries)
          ? parsed.incomeEntries
          : DEFAULT_INCOME_ENTRIES;
      const hasCustomInvoiceUpload = Boolean(parsed.hasCustomInvoiceUpload);
      const invoices =
        !hasCustomInvoiceUpload &&
        (!Array.isArray(parsed.invoices) || parsed.invoices.length === 0)
          ? DEFAULT_INVOICES
          : Array.isArray(parsed.invoices)
          ? parsed.invoices
          : DEFAULT_INVOICES;
      return {
        accountingPayments,
        incomeEntries,
        invoices,
        hasCustomAccountingUpload: Boolean(parsed.hasCustomAccountingUpload),
        hasCustomIncomeUpload,
        hasCustomInvoiceUpload,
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
    hasCustomAccountingUpload: false,
    hasCustomIncomeUpload: false,
    hasCustomInvoiceUpload: false,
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
  const [store, setStore] = useState<IzgorenHaritaStore>(() => loadIzgorenStore());
  const [analysisYear, setAnalysisYear] = useState<string>('2026');
  const [invoiceYearFilter, setInvoiceYearFilter] = useState<string>('all');
  const [invoiceStatusFilter, setInvoiceStatusFilter] = useState<'all' | InvoicePaymentStatus>('all');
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

  // 5) Comprehensive Annual Analysis (2026 / 2025 / All)
  const annualAnalysis = useMemo(() => {
    const matchYear = (dateIso: string) =>
      analysisYear === 'all' ? true : dateIso.startsWith(analysisYear);

    const yearRecs = reconciledInvoices.filter((r) => matchYear(r.invoice.dateIso));
    const yearIncomes = store.incomeEntries.filter((inc) => matchYear(inc.dateIso));
    const yearAccounting = store.accountingPayments.filter((p) => matchYear(p.dateIso));

    const invoicedGross = yearRecs.reduce((s, r) => s + r.invoice.grossAmount, 0);
    const invoicedNet = yearRecs.reduce((s, r) => s + r.invoice.netAmount, 0);
    const invoicedVat = yearRecs.reduce((s, r) => s + r.invoice.vatAmount, 0);
    const pendingReceivables = yearRecs.reduce((s, r) => s + r.remainingAmount, 0);
    const pendingList = yearRecs.filter((r) => r.remainingAmount > 0.01);

    const cashCollected = yearIncomes.reduce((s, inc) => s + inc.amount, 0);
    const accountingTotal = yearAccounting.reduce((s, p) => s + p.amount, 0);
    const netCashAfterAccounting = cashCollected - accountingTotal;
    const potentialNetWithPending = netCashAfterAccounting + pendingReceivables;
    const accountingRatioOfGross = invoicedGross > 0 ? (accountingTotal / invoicedGross) * 100 : 0;
    const accountingRatioOfNet = invoicedNet > 0 ? (accountingTotal / invoicedNet) * 100 : 0;
    const collectionRatePct = invoicedGross > 0 ? ((invoicedGross - pendingReceivables) / invoicedGross) * 100 : 0;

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
      pendingReceivables,
      pendingList,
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
  }, [analysisYear, reconciledInvoices, store.incomeEntries, store.accountingPayments]);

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
            <p className="text-[11px] font-semibold opacity-65">Tahsil Edilen &amp; Alacak</p>
            <p className="font-mono text-base sm:text-lg font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
              {formatTRY(totalIncome)}
            </p>
            <p className="text-[11px] opacity-75">
              {invoiceGlobalStats.pendingAll > 0.01 ? (
                <span className="font-semibold text-amber-700 dark:text-amber-400">
                  Açık Alacak: {formatTRY(invoiceGlobalStats.pendingAll)} ({invoiceGlobalStats.pendingCount} fatura)
                </span>
              ) : (
                <span>Tüm faturalar tahsil edildi (%100)</span>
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
            <p className="text-[11px] font-semibold opacity-65">Net Durum (Tahsilat − Gider)</p>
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
              {invoiceGlobalStats.pendingAll > 0.01
                ? `Alacak dahil: ${formatTRY(netPosition + invoiceGlobalStats.pendingAll, true)}`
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
            <p className="text-[11px] opacity-65">Banka Tahsilatı &amp; Oran</p>
            <p className="font-mono text-sm sm:text-base font-bold tabular-nums mt-0.5 text-emerald-700 dark:text-emerald-400">
              {formatTRY(annualAnalysis.cashCollected)}
            </p>
            <p className="text-[10.5px] opacity-65">
              Tahsilat oranı %{annualAnalysis.collectionRatePct.toFixed(1)} · {annualAnalysis.incomeCount} transfer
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

        {/* Pending Receivable Alert Banner */}
        {annualAnalysis.pendingList.length > 0 && (
          <div className="rounded-xl border border-amber-500/40 bg-amber-50/70 dark:bg-amber-950/30 p-3.5 space-y-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-bold text-amber-900 dark:text-amber-300">
                Tahsilat Bekleyen Açık Fatura ({annualAnalysis.pendingList.length} adet)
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
                <span className="font-bold">Müşteri Yoğunlaşması:</span> Tüm faturalar tek kurumsal müşteri ({BUSINESS_PROFILE.primaryCustomer}) adına kesilmiştir; düzenli nakit akışı güçlü olmakla birlikte yeni müşteri çeşitlendirmesi riski azaltır.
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

      {/* Section 1: Credit Card Vehicle, Fuel & HGS Breakdown */}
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
                      <div className="font-semibold leading-snug break-words">{inc.description}</div>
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
    </div>
  );
}
