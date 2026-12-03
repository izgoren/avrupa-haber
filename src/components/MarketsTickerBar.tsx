import { Coins } from 'lucide-react';
import type { MarketRates } from '../types';
import { formatTry, formatUsd } from '../utils/formatters';

interface MarketsTickerBarProps {
  markets: MarketRates | null;
  loading: boolean;
  onNavigateMarkets: () => void;
}

interface TickerEntry {
  label: string;
  value: string;
  changePercent?: number;
  accent?: 'gold' | 'fx' | 'index';
}

export function MarketsTickerBar({
  markets,
  loading,
  onNavigateMarkets,
}: MarketsTickerBarProps) {
  const entries: TickerEntry[] = markets
    ? [
        {
          label: 'GRAM ALTIN',
          value: `₺${formatTry(markets.gramAltinTry, 0)}`,
          accent: 'gold',
        },
        {
          label: 'ÇEYREK ALTIN',
          value: `₺${formatTry(markets.ceyrekAltinTry, 0)}`,
          accent: 'gold',
        },
        {
          label: 'ALTIN ONS',
          value: `$${formatUsd(markets.onsAltinUsd, 0)}`,
          accent: 'gold',
        },
        {
          label: 'DOLAR (USD/TL)',
          value: `₺${formatTry(markets.usdTry, 2)}`,
          accent: 'fx',
        },
        {
          label: 'EURO (EUR/TL)',
          value: `₺${formatTry(markets.eurTry, 2)}`,
          accent: 'fx',
        },
        {
          label: 'STERLİN (GBP/TL)',
          value: `₺${formatTry(markets.gbpTry, 2)}`,
          accent: 'fx',
        },
        {
          label: 'İSVİÇRE FRANGI',
          value: `₺${formatTry(markets.chfTry, 2)}`,
          accent: 'fx',
        },
        {
          label: 'GÜMÜŞ GRAM',
          value: `₺${formatTry(markets.gramGumusTry, 2)}`,
          accent: 'gold',
        },
        ...(markets.bist100
          ? [
              {
                label: 'BIST 100',
                value: formatTry(markets.bist100.price, 0),
                changePercent: markets.bist100.changePercent,
                accent: 'index' as const,
              },
            ]
          : []),
        {
          label: 'BITCOIN',
          value: `$${formatUsd(markets.btcUsd, 0)}`,
          changePercent: markets.btcChange24h,
          accent: 'index',
        },
      ]
    : [];

  const renderTrack = (copyIndex: number) => (
    <div
      key={copyIndex}
      aria-hidden={copyIndex === 1 ? true : undefined}
      className="flex items-center shrink-0"
    >
      {entries.map((entry, idx) => {
        const hasChange = typeof entry.changePercent === 'number' && Number.isFinite(entry.changePercent);
        const isUp = (entry.changePercent ?? 0) >= 0;
        return (
          <div
            key={`${copyIndex}-${entry.label}-${idx}`}
            className="flex items-center gap-2 px-4 whitespace-nowrap border-r border-slate-800/80"
          >
            <span
              className={`text-[10px] font-semibold tracking-wider ${
                entry.accent === 'gold'
                  ? 'text-amber-300'
                  : entry.accent === 'index'
                  ? 'text-teal-300'
                  : 'text-slate-400'
              }`}
            >
              {entry.label}
            </span>
            <span className="font-mono tabular-nums text-xs font-semibold text-white">
              {entry.value}
            </span>
            {hasChange && (
              <span
                className={`font-mono tabular-nums text-[11px] font-medium ${
                  isUp ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {isUp ? '+' : ''}
                {entry.changePercent!.toFixed(2)}%
              </span>
            )}
          </div>
        );
      })}
    </div>
  );

  return (
    <div
      role="region"
      aria-label="Canlı Altın ve Döviz Kayan Piyasa Bandı"
      className="bg-slate-950 text-slate-100 border-b border-slate-800 h-9 flex items-center overflow-hidden"
    >
      <div className="max-w-6xl w-full mx-auto px-3 md:px-6 h-full flex items-center gap-2 min-w-0">
        <button
          type="button"
          onClick={onNavigateMarkets}
          className="shrink-0 inline-flex items-center gap-1.5 pr-3 border-r border-slate-800 text-[11px] font-semibold tracking-wide text-amber-300 hover:text-amber-200 transition-colors cursor-pointer"
        >
          <Coins className="w-3.5 h-3.5 shrink-0" />
          <span className="hidden sm:inline">ALTIN &amp; DÖVİZ</span>
          <span className="sm:hidden">PİYASA</span>
        </button>

        {entries.length > 0 ? (
          <button
            type="button"
            onClick={onNavigateMarkets}
            aria-label="Tüm piyasa verilerini aç"
            className="pusula-marquee-wrap relative flex-1 min-w-0 h-full overflow-hidden flex items-center text-left cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-teal-500"
          >
            <div className="animate-pusula-marquee items-center">
              {renderTrack(0)}
              {renderTrack(1)}
            </div>
          </button>
        ) : (
          <div className="flex-1 min-w-0 text-[11px] text-slate-400 truncate px-2">
            {loading
              ? 'Canlı altın ve döviz kurları yükleniyor...'
              : 'Piyasalar sekmesinden canlı verileri görüntüleyebilirsiniz.'}
          </div>
        )}
      </div>
    </div>
  );
}
