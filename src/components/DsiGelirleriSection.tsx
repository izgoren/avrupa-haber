import { useMemo, useState } from 'react';
import {
  DEFAULT_DSI_PAYROLLS,
  DSI_EMPLOYEE_PROFILE,
  DSI_PAYROLL_KIND_LABEL,
  summarizeDsiByMonth,
  type DsiPayrollEntry,
  type DsiPayrollKind,
} from '../data/dsiGelirleriData';

interface DsiGelirleriSectionProps {
  izgoren2026Income: number;
  izgoren2026PendingReceivables: number;
  izgoren2025Income: number;
}

type YearFilter = '2026' | '2025' | 'all';
type KindFilter = 'all' | 'maas' | 'ikramiye-all' | 'fark' | 'seyyar' | 'fazla-mesai';

function formatTRY(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  return `${safe.toLocaleString('tr-TR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} TL`;
}

function formatCompactK(value: number): string {
  if (value <= 0) return '0';
  if (value >= 1000) {
    return `${Math.round(value / 1000)}b`;
  }
  return `${Math.round(value)}`;
}

function getKindBadgeClass(kind: DsiPayrollKind): string {
  switch (kind) {
    case 'maas':
      return 'bg-teal-100 text-teal-900 dark:bg-teal-950/60 dark:text-teal-300';
    case 'ikramiye':
    case 'ek-ikramiye':
      return 'bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-300';
    case 'fark-maas':
    case 'fark-ikramiye':
      return 'bg-violet-100 text-violet-900 dark:bg-violet-950/60 dark:text-violet-300';
    case 'seyyar':
      return 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300';
    case 'fazla-mesai':
      return 'bg-sky-100 text-sky-900 dark:bg-sky-950/60 dark:text-sky-300';
  }
}

export function DsiGelirleriSection({
  izgoren2026Income,
  izgoren2026PendingReceivables,
  izgoren2025Income,
}: DsiGelirleriSectionProps) {
  const [yearFilter, setYearFilter] = useState<YearFilter>('2026');
  const [kindFilter, setKindFilter] = useState<KindFilter>('all');
  const [monthFilter, setMonthFilter] = useState<string>('all');

  const handleYearChange = (next: YearFilter) => {
    setYearFilter(next);
    setMonthFilter('all');
    if (next === '2026' && kindFilter === 'fark') {
      setKindFilter('all');
    } else if (next === '2025' && kindFilter === 'fazla-mesai') {
      setKindFilter('all');
    }
  };

  // Precomputed 2025 & 2026 totals for YoY comparison
  const yoySummary = useMemo(() => {
    let net2025 = 0;
    let count2025 = 0;
    let net2026 = 0;
    let count2026 = 0;
    for (const e of DEFAULT_DSI_PAYROLLS) {
      if (e.year === 2025) {
        net2025 += e.netAmount;
        count2025 += 1;
      } else if (e.year === 2026) {
        net2026 += e.netAmount;
        count2026 += 1;
      }
    }
    const diff = net2026 - net2025;
    const pct = net2025 > 0 ? (diff / net2025) * 100 : 0;
    return {
      net2025,
      count2025,
      net2026,
      count2026,
      combinedNet: net2025 + net2026,
      diff,
      pct,
    };
  }, []);

  const entries: DsiPayrollEntry[] = useMemo(() => {
    if (yearFilter === 'all') return DEFAULT_DSI_PAYROLLS;
    const yr = Number(yearFilter);
    return DEFAULT_DSI_PAYROLLS.filter((e) => e.year === yr);
  }, [yearFilter]);

  const stats = useMemo(() => {
    let totalNet = 0;
    let totalGross = 0;
    let totalDeduction = 0;
    let totalIncomeTax = 0;
    let totalSsk = 0;
    let totalUnion = 0;
    let totalHousing = 0;
    let totalStamp = 0;
    let maasNet = 0;
    let maasCount = 0;
    let ikramiyeNet = 0;
    let ikramiyeCount = 0;
    let ikramiye13Count = 0;
    let ekIkramiye30Count = 0;
    let farkNet = 0;
    let farkCount = 0;
    let farkMaasCount = 0;
    let farkIkrCount = 0;
    let seyyarNet = 0;
    let seyyarCount = 0;
    let seyyarDays = 0;
    let mesaiNet = 0;
    let mesaiCount = 0;

    for (const e of entries) {
      totalNet += e.netAmount;
      totalGross += e.grossAmount;
      totalDeduction += e.deductionAmount;
      totalIncomeTax += e.incomeTax;
      totalSsk += e.sskEmployee + e.unemploymentEmployee;
      totalUnion += e.unionFee;
      totalHousing += e.housingFee;
      totalStamp += e.stampTax;

      if (e.kind === 'maas') {
        maasNet += e.netAmount;
        maasCount += 1;
      } else if (e.kind === 'ikramiye' || e.kind === 'ek-ikramiye') {
        ikramiyeNet += e.netAmount;
        ikramiyeCount += 1;
        if (e.kind === 'ikramiye') ikramiye13Count += 1;
        else ekIkramiye30Count += 1;
      } else if (e.kind === 'fark-maas' || e.kind === 'fark-ikramiye') {
        farkNet += e.netAmount;
        farkCount += 1;
        if (e.kind === 'fark-maas') farkMaasCount += 1;
        else farkIkrCount += 1;
      } else if (e.kind === 'seyyar') {
        seyyarNet += e.netAmount;
        seyyarCount += 1;
        seyyarDays += e.fieldTravelDays;
      } else if (e.kind === 'fazla-mesai') {
        mesaiNet += e.netAmount;
        mesaiCount += 1;
      }
    }

    const monthDivisor = yearFilter === 'all' ? 24 : 12;

    return {
      totalNet,
      totalGross,
      totalDeduction,
      totalIncomeTax,
      totalSsk,
      totalUnion,
      totalHousing,
      totalStamp,
      monthlyAvgNet: totalNet / monthDivisor,
      maasNet,
      maasCount,
      ikramiyeNet,
      ikramiyeCount,
      ikramiye13Count,
      ekIkramiye30Count,
      farkNet,
      farkCount,
      farkMaasCount,
      farkIkrCount,
      seyyarNet,
      seyyarCount,
      seyyarDays,
      mesaiNet,
      mesaiCount,
    };
  }, [entries, yearFilter]);

  const monthlySeries2025 = useMemo(() => summarizeDsiByMonth(DEFAULT_DSI_PAYROLLS, 2025), []);
  const monthlySeries2026 = useMemo(() => summarizeDsiByMonth(DEFAULT_DSI_PAYROLLS, 2026), []);

  const activeMonthlySeries = yearFilter === '2025' ? monthlySeries2025 : monthlySeries2026;

  const maxMonthNet = useMemo(() => {
    if (yearFilter === 'all') {
      return Math.max(
        1,
        ...monthlySeries2025.map((m) => m.totalNet),
        ...monthlySeries2026.map((m) => m.totalNet)
      );
    }
    return Math.max(1, ...activeMonthlySeries.map((m) => m.totalNet));
  }, [yearFilter, activeMonthlySeries, monthlySeries2025, monthlySeries2026]);

  const filteredEntries = useMemo(() => {
    return entries.filter((e) => {
      if (monthFilter !== 'all') {
        if (yearFilter === 'all') {
          if (e.monthKey.slice(5, 7) !== monthFilter) return false;
        } else if (e.monthKey !== monthFilter) {
          return false;
        }
      }
      if (kindFilter === 'maas') return e.kind === 'maas';
      if (kindFilter === 'ikramiye-all') return e.kind === 'ikramiye' || e.kind === 'ek-ikramiye';
      if (kindFilter === 'fark') return e.kind === 'fark-maas' || e.kind === 'fark-ikramiye';
      if (kindFilter === 'seyyar') return e.kind === 'seyyar';
      if (kindFilter === 'fazla-mesai') return e.kind === 'fazla-mesai';
      return true;
    });
  }, [entries, kindFilter, monthFilter, yearFilter]);

  const filteredNetSum = useMemo(
    () => filteredEntries.reduce((s, e) => s + e.netAmount, 0),
    [filteredEntries]
  );

  const selectedIzgorenIncome =
    yearFilter === '2026'
      ? izgoren2026Income
      : yearFilter === '2025'
      ? izgoren2025Income
      : izgoren2026Income + izgoren2025Income;

  const combinedSelectedNet = stats.totalNet + selectedIzgorenIncome;
  const includePendingInCombined = yearFilter !== '2025' && izgoren2026PendingReceivables > 0.01;
  const combinedWithPending = combinedSelectedNet + izgoren2026PendingReceivables;

  const dedupedCount =
    yearFilter === 'all'
      ? (DSI_EMPLOYEE_PROFILE.dedupedDuplicateCountByYear[2026] ?? 0) +
        (DSI_EMPLOYEE_PROFILE.dedupedDuplicateCountByYear[2025] ?? 0)
      : DSI_EMPLOYEE_PROFILE.dedupedDuplicateCountByYear[Number(yearFilter)] ?? 0;

  const yevmiyeBadgeText =
    yearFilter === '2026'
      ? 'Yevmiye: 2.185 → 2.757 TL (+%26,2)'
      : yearFilter === '2025'
      ? 'Yevmiye: 1.345 → 2.185 TL (+%62,5)'
      : 'Yevmiye (25–26): 1.345 → 2.757 TL (+%105,0)';

  const yearTitleLabel =
    yearFilter === 'all' ? '2025–2026 Yılları' : `${yearFilter} Yılı`;

  const yearShortLabel = yearFilter === 'all' ? '2025–2026' : yearFilter;

  const kindButtons: [KindFilter, string][] = [
    ['all', `Tümü (${entries.length})`],
    ['maas', `Maaş (${stats.maasCount})`],
    ['ikramiye-all', `İkramiye (${stats.ikramiyeCount})`],
    ...(stats.farkCount > 0 ? ([['fark', `TİS Farkı (${stats.farkCount})`]] as [KindFilter, string][]) : []),
    ['seyyar', `Seyyar (${stats.seyyarCount})`],
    ...(stats.mesaiCount > 0
      ? ([['fazla-mesai', `Mesai (${stats.mesaiCount})`]] as [KindFilter, string][])
      : []),
  ];

  return (
    <div className="space-y-4">
      {/* DSİ Executive Summary */}
      <section className="kindle-page rounded-xl border p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <h2 className="font-serif text-lg sm:text-xl font-bold tracking-tight">
              DSİ Gelirleri · {yearTitleLabel} Bordro Özeti
            </h2>
            <p className="text-xs opacity-75 leading-relaxed">
              {DSI_EMPLOYEE_PROFILE.fullName} · {DSI_EMPLOYEE_PROFILE.title} · Sicil{' '}
              {DSI_EMPLOYEE_PROFILE.registryNo} · {entries.length} benzersiz bordro (vektör arşivi
              · {dedupedCount} kopya elendi)
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="DSİ yıl seçimi"
              className="inline-flex items-center gap-1 rounded-lg border border-black/10 p-1"
            >
              {(
                [
                  ['2026', '2026'],
                  ['2025', '2025'],
                  ['all', 'Tümü (25–26)'],
                ] as [YearFilter, string][]
              ).map(([yr, label]) => (
                <button
                  key={yr}
                  type="button"
                  onClick={() => handleYearChange(yr)}
                  aria-pressed={yearFilter === yr}
                  className={`min-h-[30px] px-2.5 rounded-md text-[11px] font-bold transition-colors cursor-pointer ${
                    yearFilter === yr ? 'kindle-btn-primary' : 'kindle-btn-secondary'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <span className="px-2.5 py-1 rounded-lg border border-black/10 text-[11px] font-mono font-semibold opacity-80">
              {yevmiyeBadgeText}
            </span>
          </div>
        </div>

        {/* 2025 vs 2026 Year-over-Year Quick Comparison Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => handleYearChange('2025')}
            className={`text-left rounded-xl border p-3 transition-colors cursor-pointer ${
              yearFilter === '2025'
                ? 'border-teal-600/50 bg-teal-50/40 dark:bg-teal-950/25'
                : 'border-black/10 hover:bg-black/[0.02]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold opacity-70">2025 DSİ Net</span>
              <span className="text-[10.5px] font-mono opacity-65">
                {yoySummary.count2025} bordro
              </span>
            </div>
            <p className="font-mono text-sm sm:text-base font-bold tabular-nums mt-0.5">
              {formatTRY(yoySummary.net2025)}
            </p>
            <p className="text-[10.5px] opacity-65">
              Ort: {formatTRY(yoySummary.net2025 / 12)}/ay
            </p>
          </button>

          <button
            type="button"
            onClick={() => handleYearChange('2026')}
            className={`text-left rounded-xl border p-3 transition-colors cursor-pointer ${
              yearFilter === '2026'
                ? 'border-emerald-600/50 bg-emerald-50/40 dark:bg-emerald-950/25'
                : 'border-black/10 hover:bg-black/[0.02]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold opacity-70">2026 DSİ Net</span>
              <span className="text-[10.5px] font-mono opacity-65">
                {yoySummary.count2026} bordro
              </span>
            </div>
            <p className="font-mono text-sm sm:text-base font-bold tabular-nums mt-0.5 text-emerald-700 dark:text-emerald-400">
              {formatTRY(yoySummary.net2026)}
            </p>
            <p className="text-[10.5px] opacity-65">
              Ort: {formatTRY(yoySummary.net2026 / 12)}/ay
            </p>
          </button>

          <button
            type="button"
            onClick={() => handleYearChange('all')}
            className={`text-left rounded-xl border p-3 transition-colors cursor-pointer ${
              yearFilter === 'all'
                ? 'border-violet-600/50 bg-violet-50/40 dark:bg-violet-950/25'
                : 'border-black/10 hover:bg-black/[0.02]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold opacity-70">2025 → 2026 Artış</span>
              <span className="text-[10.5px] font-mono font-bold text-emerald-700 dark:text-emerald-400">
                +%{yoySummary.pct.toLocaleString('tr-TR', { maximumFractionDigits: 1 })}
              </span>
            </div>
            <p className="font-mono text-sm sm:text-base font-bold tabular-nums mt-0.5">
              +{formatTRY(yoySummary.diff)}
            </p>
            <p className="text-[10.5px] opacity-65">
              2 Yıl Top: {formatTRY(yoySummary.combinedNet)}
            </p>
          </button>
        </div>

        {/* Primary KPI Cards */}
        <div
          className={`grid grid-cols-2 ${
            stats.farkCount > 0 ? 'sm:grid-cols-3 lg:grid-cols-5' : 'lg:grid-cols-4'
          } gap-2.5 sm:gap-3`}
        >
          <div className="rounded-xl border border-emerald-600/30 bg-emerald-50/40 dark:bg-emerald-950/20 p-3 space-y-1">
            <p className="text-[11px] font-semibold opacity-75">
              {yearShortLabel} DSİ Toplam Net
            </p>
            <p className="font-mono text-base sm:text-lg font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
              {formatTRY(stats.totalNet)}
            </p>
            <p className="text-[11px] opacity-70">
              Aylık ort: {formatTRY(stats.monthlyAvgNet)}
            </p>
          </div>

          <div className="rounded-xl border border-black/10 p-3 space-y-1">
            <p className="text-[11px] font-semibold opacity-65">Aylık Maaş Net</p>
            <p className="font-mono text-base sm:text-lg font-bold tabular-nums">
              {formatTRY(stats.maasNet)}
            </p>
            <p className="text-[11px] opacity-65">{stats.maasCount} maaş bordrosu</p>
          </div>

          <div className="rounded-xl border border-black/10 p-3 space-y-1">
            <p className="text-[11px] font-semibold opacity-65">İkramiye &amp; Ek İkramiye</p>
            <p className="font-mono text-base sm:text-lg font-bold tabular-nums text-amber-700 dark:text-amber-400">
              {formatTRY(stats.ikramiyeNet)}
            </p>
            <p className="text-[11px] opacity-65">
              {stats.ikramiyeCount} bordro ({stats.ikramiye13Count}×13g + {stats.ekIkramiye30Count}
              ×30g)
            </p>
          </div>

          {stats.farkCount > 0 && (
            <div className="rounded-xl border border-violet-600/25 bg-violet-50/35 dark:bg-violet-950/20 p-3 space-y-1">
              <p className="text-[11px] font-semibold opacity-75">TİS Fark Ödemeleri</p>
              <p className="font-mono text-base sm:text-lg font-bold tabular-nums text-violet-700 dark:text-violet-300">
                {formatTRY(stats.farkNet)}
              </p>
              <p className="text-[11px] opacity-65">
                {stats.farkMaasCount} maaş + {stats.farkIkrCount} ikr. farkı
              </p>
            </div>
          )}

          <div className="rounded-xl border border-black/10 p-3 space-y-1">
            <p className="text-[11px] font-semibold opacity-65">
              {stats.mesaiCount > 0 ? 'Seyyar & Fazla Mesai' : 'Seyyar Görev'}
            </p>
            <p className="font-mono text-base sm:text-lg font-bold tabular-nums">
              {formatTRY(stats.seyyarNet + stats.mesaiNet)}
            </p>
            <p className="text-[11px] opacity-65">
              {stats.seyyarCount} seyyar ({stats.seyyarDays} gün)
              {stats.mesaiCount > 0 ? ` · ${stats.mesaiCount} mesai` : ''}
            </p>
          </div>
        </div>

        {/* Combined Total Income Strip (DSİ + İzgören Harita) */}
        <div className="rounded-xl border border-black/10 p-3.5 bg-black/[0.02] flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5">
            <p className="text-[11px] font-semibold opacity-70">
              {yearShortLabel} Genel Toplam Gelir (DSİ Net + İzgören Harita Gerçekleşen)
            </p>
            <p className="text-xs opacity-75">
              DSİ {yearShortLabel}:{' '}
              <strong className="font-mono">{formatTRY(stats.totalNet)}</strong> + İzgören{' '}
              {yearShortLabel}:{' '}
              <strong className="font-mono">{formatTRY(selectedIzgorenIncome)}</strong>
              {includePendingInCombined && (
                <>
                  {' '}
                  · 2026 açık alacak dahil:{' '}
                  <strong className="font-mono">{formatTRY(combinedWithPending)}</strong>
                </>
              )}
            </p>
          </div>
          <div className="text-right">
            <p className="font-mono text-lg sm:text-xl font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
              {formatTRY(combinedSelectedNet)}
            </p>
            <p className="text-[11px] font-mono opacity-65">
              Aylık ort: {formatTRY(combinedSelectedNet / (yearFilter === 'all' ? 24 : 12))}
            </p>
          </div>
        </div>

        {/* Tax & Deduction Breakdown */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 text-xs">
          <div className="rounded-lg border border-black/10 p-2.5">
            <p className="text-[10.5px] opacity-65">Brüt Tahakkuk</p>
            <p className="font-mono font-bold tabular-nums mt-0.5">{formatTRY(stats.totalGross)}</p>
          </div>
          <div className="rounded-lg border border-black/10 p-2.5">
            <p className="text-[10.5px] opacity-65">Resmi Kesinti Top.</p>
            <p className="font-mono font-bold tabular-nums mt-0.5 text-rose-700 dark:text-rose-400">
              {formatTRY(stats.totalDeduction)}
            </p>
            <p className="text-[10px] font-mono opacity-60">Pul: {formatTRY(stats.totalStamp)}</p>
          </div>
          <div className="rounded-lg border border-black/10 p-2.5">
            <p className="text-[10.5px] opacity-65">Gelir Vergisi</p>
            <p className="font-mono font-bold tabular-nums mt-0.5">
              {formatTRY(stats.totalIncomeTax)}
            </p>
          </div>
          <div className="rounded-lg border border-black/10 p-2.5">
            <p className="text-[10.5px] opacity-65">SSK + İşsizlik (Şahıs)</p>
            <p className="font-mono font-bold tabular-nums mt-0.5">{formatTRY(stats.totalSsk)}</p>
          </div>
          <div className="rounded-lg border border-black/10 p-2.5">
            <p className="text-[10.5px] opacity-65">Sendika Kesintisi</p>
            <p className="font-mono font-bold tabular-nums mt-0.5">{formatTRY(stats.totalUnion)}</p>
          </div>
          <div className="rounded-lg border border-black/10 p-2.5">
            <p className="text-[10.5px] opacity-65">Lojman Kesintisi</p>
            <p className="font-mono font-bold tabular-nums mt-0.5">
              {formatTRY(stats.totalHousing)}
            </p>
          </div>
        </div>
      </section>

      {/* Lightweight Vector Monthly Chart */}
      <section className="kindle-page rounded-xl border p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-serif text-base font-bold tracking-tight">
              {yearFilter === 'all'
                ? '2025 vs 2026 Aylık DSİ Net Karşılaştırması (Vektör Grafik)'
                : `Aylık DSİ Net Ödeme Dağılımı (${yearFilter} · Vektör Grafik)`}
            </h3>
            <p className="text-xs opacity-70">
              Ay sütununa dokunarak ilgili ayın bordrolarını aşağıda filtreleyebilirsiniz.
            </p>
          </div>
          {monthFilter !== 'all' && (
            <button
              type="button"
              onClick={() => setMonthFilter('all')}
              className="kindle-btn-secondary min-h-[32px] px-2.5 rounded-lg text-[11px] font-semibold cursor-pointer"
            >
              Ay Filtresini Temizle
            </button>
          )}
        </div>

        {yearFilter === 'all' ? (
          <svg
            viewBox="0 0 640 205"
            role="img"
            aria-label="2025 ve 2026 yılları aylık DSİ net gelir karşılaştırma grafiği"
            className="w-full h-auto rounded-lg border border-black/10 bg-white/70 dark:bg-slate-900/50"
          >
            <line x1="20" y1="158" x2="624" y2="158" stroke="currentColor" strokeOpacity="0.18" />
            <line
              x1="20"
              y1="100"
              x2="624"
              y2="100"
              stroke="currentColor"
              strokeOpacity="0.08"
              strokeDasharray="3 3"
            />
            <line
              x1="20"
              y1="42"
              x2="624"
              y2="42"
              stroke="currentColor"
              strokeOpacity="0.08"
              strokeDasharray="3 3"
            />

            {monthlySeries2026.map((m26, idx) => {
              const m25 = monthlySeries2025[idx];
              const mm = m26.monthKey.slice(5, 7);
              const colW = 50;
              const barW = 16;
              const gap = 3;
              const x25 = 24 + idx * colW;
              const x26 = x25 + barW + gap;
              const maxBarH = 114;
              const h25 = (m25.totalNet / maxMonthNet) * maxBarH;
              const h26 = (m26.totalNet / maxMonthNet) * maxBarH;
              const y25 = 158 - h25;
              const y26 = 158 - h26;
              const isSelected = monthFilter === mm;

              return (
                <g
                  key={mm}
                  onClick={() => setMonthFilter((prev) => (prev === mm ? 'all' : mm))}
                  style={{ cursor: 'pointer' }}
                  opacity={monthFilter !== 'all' && !isSelected ? 0.42 : 1}
                >
                  {isSelected && (
                    <rect
                      x={x25 - 4}
                      y={18}
                      width={barW * 2 + gap + 8}
                      height={160}
                      rx="6"
                      fill="currentColor"
                      fillOpacity="0.06"
                    />
                  )}
                  {h25 > 0.5 && (
                    <rect x={x25} y={y25} width={barW} height={h25} rx="2" fill="#64748b" />
                  )}
                  {h26 > 0.5 && (
                    <rect x={x26} y={y26} width={barW} height={h26} rx="2" fill="#0f766e" />
                  )}
                  <text
                    x={x25 + barW / 2}
                    y={Math.max(25, y25 - 4)}
                    textAnchor="middle"
                    fontSize="8"
                    fontWeight="600"
                    fill="currentColor"
                    opacity="0.68"
                  >
                    {formatCompactK(m25.totalNet)}
                  </text>
                  <text
                    x={x26 + barW / 2}
                    y={Math.max(25, y26 - 4)}
                    textAnchor="middle"
                    fontSize="8.5"
                    fontWeight="700"
                    fill="currentColor"
                    opacity="0.9"
                  >
                    {formatCompactK(m26.totalNet)}
                  </text>
                  <text
                    x={x25 + barW + gap / 2}
                    y={173}
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight={isSelected ? '700' : '600'}
                    fill="currentColor"
                    opacity={isSelected ? 1 : 0.72}
                  >
                    {m26.monthLabel}
                  </text>
                </g>
              );
            })}

            <g fontSize="10" fill="currentColor" opacity="0.82">
              <rect x="24" y="186" width="9" height="9" rx="2" fill="#64748b" />
              <text x="38" y="194">
                2025 DSİ Net ({formatTRY(yoySummary.net2025)})
              </text>
              <rect x="260" y="186" width="9" height="9" rx="2" fill="#0f766e" />
              <text x="274" y="194">
                2026 DSİ Net ({formatTRY(yoySummary.net2026)})
              </text>
            </g>
          </svg>
        ) : (
          <svg
            viewBox="0 0 640 205"
            role="img"
            aria-label={`${yearFilter} yılı aylık DSİ net gelir vektör grafiği`}
            className="w-full h-auto rounded-lg border border-black/10 bg-white/70 dark:bg-slate-900/50"
          >
            {/* Baseline & horizontal guide lines */}
            <line x1="20" y1="158" x2="624" y2="158" stroke="currentColor" strokeOpacity="0.18" />
            <line
              x1="20"
              y1="100"
              x2="624"
              y2="100"
              stroke="currentColor"
              strokeOpacity="0.08"
              strokeDasharray="3 3"
            />
            <line
              x1="20"
              y1="42"
              x2="624"
              y2="42"
              stroke="currentColor"
              strokeOpacity="0.08"
              strokeDasharray="3 3"
            />

            {activeMonthlySeries.map((m, idx) => {
              const colW = 50;
              const barW = 30;
              const x = 26 + idx * colW;
              const maxBarH = 116;
              const totalH = (m.totalNet / maxMonthNet) * maxBarH;
              const maasH = (m.maasNet / maxMonthNet) * maxBarH;
              const ikrH = (m.ikramiyeNet / maxMonthNet) * maxBarH;
              const farkH = (m.farkNet / maxMonthNet) * maxBarH;
              const seyH = Math.max(0, totalH - maasH - ikrH - farkH);

              const yMaas = 158 - maasH;
              const yIkr = yMaas - ikrH;
              const yFark = yIkr - farkH;
              const ySey = yFark - seyH;
              const isSelected = monthFilter === m.monthKey;

              return (
                <g
                  key={m.monthKey}
                  onClick={() =>
                    setMonthFilter((prev) => (prev === m.monthKey ? 'all' : m.monthKey))
                  }
                  style={{ cursor: 'pointer' }}
                  opacity={monthFilter !== 'all' && !isSelected ? 0.42 : 1}
                >
                  {isSelected && (
                    <rect
                      x={x - 5}
                      y={18}
                      width={barW + 10}
                      height={160}
                      rx="6"
                      fill="currentColor"
                      fillOpacity="0.06"
                    />
                  )}
                  {maasH > 0.5 && (
                    <rect
                      x={x}
                      y={yMaas}
                      width={barW}
                      height={maasH}
                      rx="2"
                      fill="#0f766e"
                    />
                  )}
                  {ikrH > 0.5 && (
                    <rect
                      x={x}
                      y={yIkr}
                      width={barW}
                      height={ikrH}
                      rx="2"
                      fill="#d97706"
                    />
                  )}
                  {farkH > 0.5 && (
                    <rect
                      x={x}
                      y={yFark}
                      width={barW}
                      height={farkH}
                      rx="2"
                      fill="#7c3aed"
                    />
                  )}
                  {seyH > 0.5 && (
                    <rect
                      x={x}
                      y={ySey}
                      width={barW}
                      height={Math.max(2, seyH)}
                      rx="1.5"
                      fill="#059669"
                    />
                  )}
                  <text
                    x={x + barW / 2}
                    y={Math.max(26, ySey - 5)}
                    textAnchor="middle"
                    fontSize="9.5"
                    fontWeight="700"
                    fill="currentColor"
                    opacity="0.82"
                  >
                    {formatCompactK(m.totalNet)}
                  </text>
                  <text
                    x={x + barW / 2}
                    y={173}
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight={isSelected ? '700' : '600'}
                    fill="currentColor"
                    opacity={isSelected ? 1 : 0.72}
                  >
                    {m.monthLabel}
                  </text>
                </g>
              );
            })}

            {/* Legend */}
            {stats.farkCount > 0 ? (
              <g fontSize="9.5" fill="currentColor" opacity="0.82">
                <rect x="20" y="186" width="9" height="9" rx="2" fill="#0f766e" />
                <text x="33" y="194">
                  Maaş ({formatTRY(stats.maasNet)})
                </text>
                <rect x="176" y="186" width="9" height="9" rx="2" fill="#d97706" />
                <text x="189" y="194">
                  İkramiye ({formatTRY(stats.ikramiyeNet)})
                </text>
                <rect x="348" y="186" width="9" height="9" rx="2" fill="#7c3aed" />
                <text x="361" y="194">
                  TİS Fark ({formatTRY(stats.farkNet)})
                </text>
                <rect x="514" y="186" width="9" height="9" rx="2" fill="#059669" />
                <text x="527" y="194">
                  Seyyar ({formatTRY(stats.seyyarNet)})
                </text>
              </g>
            ) : (
              <g fontSize="10" fill="currentColor" opacity="0.8">
                <rect x="24" y="186" width="9" height="9" rx="2" fill="#0f766e" />
                <text x="38" y="194">
                  Aylık Maaş ({formatTRY(stats.maasNet)})
                </text>
                <rect x="228" y="186" width="9" height="9" rx="2" fill="#d97706" />
                <text x="242" y="194">
                  İkramiye / Ek İkramiye ({formatTRY(stats.ikramiyeNet)})
                </text>
                <rect x="466" y="186" width="9" height="9" rx="2" fill="#059669" />
                <text x="480" y="194">
                  Seyyar &amp; Mesai ({formatTRY(stats.seyyarNet + stats.mesaiNet)})
                </text>
              </g>
            )}
          </svg>
        )}
      </section>

      {/* Filterable DSİ Payroll Register */}
      <section className="kindle-page rounded-xl border p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div>
            <h3 className="font-serif text-base font-bold tracking-tight">
              {yearShortLabel} DSİ Bordro Listesi ({filteredEntries.length} Kayıt)
            </h3>
            <p className="text-xs opacity-70">
              Seçili filtre net toplamı:{' '}
              <strong className="font-mono text-emerald-700 dark:text-emerald-400">
                {formatTRY(filteredNetSum)}
              </strong>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {kindButtons.map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setKindFilter(key)}
                className={`min-h-[32px] px-2.5 rounded-lg text-[11px] font-semibold cursor-pointer ${
                  kindFilter === key ? 'kindle-btn-primary' : 'kindle-btn-secondary'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto -mx-2 px-2">
          <table className="w-full text-xs border-collapse min-w-[620px]">
            <thead>
              <tr className="border-b border-black/15 text-[11px] opacity-70 text-left">
                <th className="py-2 pr-2 font-semibold">Dönem</th>
                <th className="py-2 px-2 font-semibold">Bordro Türü</th>
                <th className="py-2 px-2 font-semibold text-right">Yevmiye</th>
                <th className="py-2 px-2 font-semibold text-right">Brüt Tahakkuk</th>
                <th className="py-2 px-2 font-semibold text-right">Kesinti / GV</th>
                <th className="py-2 pl-2 font-semibold text-right">Ödeme Net</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/10">
              {filteredEntries.map((e) => (
                <tr key={e.id} className="hover:bg-black/[0.02]">
                  <td className="py-2 pr-2 font-mono whitespace-nowrap">
                    {e.startDate} – {e.endDate}
                  </td>
                  <td className="py-2 px-2">
                    <span
                      className={`inline-block px-2 py-0.5 rounded text-[10.5px] font-bold ${getKindBadgeClass(
                        e.kind
                      )}`}
                    >
                      {DSI_PAYROLL_KIND_LABEL[e.kind]}
                    </span>
                    {e.kind === 'seyyar' && e.fieldTravelDays > 0 && (
                      <span className="ml-1.5 text-[10.5px] opacity-65">
                        ({e.fieldTravelDays} gün)
                      </span>
                    )}
                  </td>
                  <td className="py-2 px-2 font-mono tabular-nums text-right opacity-80">
                    {e.bazYevmiye.toLocaleString('tr-TR', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </td>
                  <td className="py-2 px-2 font-mono tabular-nums text-right">
                    {formatTRY(e.grossAmount)}
                  </td>
                  <td className="py-2 px-2 font-mono tabular-nums text-right opacity-80">
                    <span>{formatTRY(e.deductionAmount)}</span>
                    {e.incomeTax > 0 && (
                      <span className="block text-[10px] opacity-65">
                        GV: {formatTRY(e.incomeTax)}
                      </span>
                    )}
                  </td>
                  <td className="py-2 pl-2 font-mono font-bold tabular-nums text-right text-emerald-700 dark:text-emerald-400">
                    {formatTRY(e.netAmount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
