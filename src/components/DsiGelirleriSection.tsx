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
}

type KindFilter = 'all' | 'maas' | 'ikramiye-all' | 'seyyar' | 'fazla-mesai';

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
    case 'seyyar':
      return 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300';
    case 'fazla-mesai':
      return 'bg-sky-100 text-sky-900 dark:bg-sky-950/60 dark:text-sky-300';
  }
}

export function DsiGelirleriSection({
  izgoren2026Income,
  izgoren2026PendingReceivables,
}: DsiGelirleriSectionProps) {
  const [kindFilter, setKindFilter] = useState<KindFilter>('all');
  const [monthFilter, setMonthFilter] = useState<string>('all');

  const entries: DsiPayrollEntry[] = DEFAULT_DSI_PAYROLLS;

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
      } else if (e.kind === 'seyyar') {
        seyyarNet += e.netAmount;
        seyyarCount += 1;
        seyyarDays += e.fieldTravelDays;
      } else if (e.kind === 'fazla-mesai') {
        mesaiNet += e.netAmount;
        mesaiCount += 1;
      }
    }

    return {
      totalNet,
      totalGross,
      totalDeduction,
      totalIncomeTax,
      totalSsk,
      totalUnion,
      totalHousing,
      totalStamp,
      monthlyAvgNet: totalNet / 12,
      maasNet,
      maasCount,
      ikramiyeNet,
      ikramiyeCount,
      ikramiye13Count,
      ekIkramiye30Count,
      seyyarNet,
      seyyarCount,
      seyyarDays,
      mesaiNet,
      mesaiCount,
    };
  }, [entries]);

  const monthlySeries = useMemo(() => summarizeDsiByMonth(entries), [entries]);
  const maxMonthNet = useMemo(
    () => Math.max(1, ...monthlySeries.map((m) => m.totalNet)),
    [monthlySeries]
  );

  const filteredEntries = useMemo(() => {
    return entries.filter((e) => {
      if (monthFilter !== 'all' && e.monthKey !== monthFilter) return false;
      if (kindFilter === 'maas') return e.kind === 'maas';
      if (kindFilter === 'ikramiye-all') return e.kind === 'ikramiye' || e.kind === 'ek-ikramiye';
      if (kindFilter === 'seyyar') return e.kind === 'seyyar';
      if (kindFilter === 'fazla-mesai') return e.kind === 'fazla-mesai';
      return true;
    });
  }, [entries, kindFilter, monthFilter]);

  const filteredNetSum = useMemo(
    () => filteredEntries.reduce((s, e) => s + e.netAmount, 0),
    [filteredEntries]
  );

  const combined2026Net = stats.totalNet + izgoren2026Income;
  const combined2026WithPending = combined2026Net + izgoren2026PendingReceivables;

  return (
    <div className="space-y-4">
      {/* DSİ Executive Summary */}
      <section className="kindle-page rounded-xl border p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <h2 className="font-serif text-lg sm:text-xl font-bold tracking-tight">
              DSİ Gelirleri · 2026 Yılı Bordro Özeti
            </h2>
            <p className="text-xs opacity-75 leading-relaxed">
              {DSI_EMPLOYEE_PROFILE.fullName} · {DSI_EMPLOYEE_PROFILE.title} · Sicil{' '}
              {DSI_EMPLOYEE_PROFILE.registryNo} · {DSI_EMPLOYEE_PROFILE.sourceRecordCount} benzersiz
              bordro (vektör arşivi · {DSI_EMPLOYEE_PROFILE.dedupedDuplicateCount} kopya elendi)
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-lg border border-black/10 text-[11px] font-mono font-semibold opacity-80">
            Yevmiye: 2.185 → 2.757 TL (+%26,2)
          </span>
        </div>

        {/* 4 Primary KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
          <div className="rounded-xl border border-emerald-600/30 bg-emerald-50/40 dark:bg-emerald-950/20 p-3 space-y-1">
            <p className="text-[11px] font-semibold opacity-75">2026 DSİ Toplam Net</p>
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
              {stats.ikramiyeCount} bordro ({stats.ikramiye13Count}×13g + {stats.ekIkramiye30Count}×30g)
            </p>
          </div>

          <div className="rounded-xl border border-black/10 p-3 space-y-1">
            <p className="text-[11px] font-semibold opacity-65">Seyyar &amp; Fazla Mesai</p>
            <p className="font-mono text-base sm:text-lg font-bold tabular-nums">
              {formatTRY(stats.seyyarNet + stats.mesaiNet)}
            </p>
            <p className="text-[11px] opacity-65">
              {stats.seyyarCount} seyyar ({stats.seyyarDays} gün) · {stats.mesaiCount} mesai
            </p>
          </div>
        </div>

        {/* Combined 2026 Total Income Strip (DSİ + İzgören Harita) */}
        <div className="rounded-xl border border-black/10 p-3.5 bg-black/[0.02] flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5">
            <p className="text-[11px] font-semibold opacity-70">
              2026 Genel Toplam Gelir (DSİ Net + İzgören Harita Gerçekleşen)
            </p>
            <p className="text-xs opacity-75">
              DSİ: <strong className="font-mono">{formatTRY(stats.totalNet)}</strong> + İzgören
              2026: <strong className="font-mono">{formatTRY(izgoren2026Income)}</strong>
              {izgoren2026PendingReceivables > 0.01 && (
                <>
                  {' '}
                  · Açık alacak dahil:{' '}
                  <strong className="font-mono">{formatTRY(combined2026WithPending)}</strong>
                </>
              )}
            </p>
          </div>
          <div className="text-right">
            <p className="font-mono text-lg sm:text-xl font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
              {formatTRY(combined2026Net)}
            </p>
            <p className="text-[11px] font-mono opacity-65">
              Aylık ort: {formatTRY(combined2026Net / 12)}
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

      {/* Lightweight Vector Monthly Stacked Bar Chart */}
      <section className="kindle-page rounded-xl border p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-serif text-base font-bold tracking-tight">
              Aylık DSİ Net Ödeme Dağılımı (2026 · Vektör Grafik)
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

        <svg
          viewBox="0 0 640 205"
          role="img"
          aria-label="2026 yılı aylık DSİ net gelir vektör grafiği"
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

          {monthlySeries.map((m, idx) => {
            const colW = 50;
            const barW = 30;
            const x = 26 + idx * colW;
            const maxBarH = 116;
            const totalH = (m.totalNet / maxMonthNet) * maxBarH;
            const maasH = (m.maasNet / maxMonthNet) * maxBarH;
            const ikrH = (m.ikramiyeNet / maxMonthNet) * maxBarH;
            const seyH = Math.max(0, totalH - maasH - ikrH);

            const yMaas = 158 - maasH;
            const yIkr = yMaas - ikrH;
            const ySey = yIkr - seyH;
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
        </svg>
      </section>

      {/* Filterable DSİ Payroll Register */}
      <section className="kindle-page rounded-xl border p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div>
            <h3 className="font-serif text-base font-bold tracking-tight">
              2026 DSİ Bordro Listesi ({filteredEntries.length} Kayıt)
            </h3>
            <p className="text-xs opacity-70">
              Seçili filtre net toplamı:{' '}
              <strong className="font-mono text-emerald-700 dark:text-emerald-400">
                {formatTRY(filteredNetSum)}
              </strong>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                ['all', `Tümü (${entries.length})`],
                ['maas', `Maaş (${stats.maasCount})`],
                ['ikramiye-all', `İkramiye (${stats.ikramiyeCount})`],
                ['seyyar', `Seyyar (${stats.seyyarCount})`],
                ['fazla-mesai', `Mesai (${stats.mesaiCount})`],
              ] as [KindFilter, string][]
            ).map(([key, label]) => (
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
