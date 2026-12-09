import { Coins } from './Icons';
import type { MarketRates } from '../types';
import {
  computeBuySell,
  SPREAD_BIST,
  SPREAD_CRYPTO,
  SPREAD_FX,
  SPREAD_GOLD_PHYSICAL,
  SPREAD_METAL_SPOT,
  SPREAD_SILVER_GRAM,
} from '../utils/commodities';
import { formatTry, formatUsd } from '../utils/formatters';

interface MarketsTickerBarProps {
  markets: MarketRates | null;
  loading: boolean;
  onNavigateMarkets: () => void;
}

interface TickerEntry {
  label: string;
  buy: string;
  sell: string;
  changePercent?: number;
  accent?: 'gold' | 'fx' | 'index';
}

export function MarketsTickerBar({
  markets,
  loading,
  onNavigateMarkets,
}: MarketsTickerBarProps) {
  const entries: TickerEntry[] = markets
    ? (() => {
        const gram = computeBuySell(markets.gramAltinTry, SPREAD_GOLD_PHYSICAL);
        const ceyrek = computeBuySell(markets.ceyrekAltinTry, SPREAD_GOLD_PHYSICAL);
        const ons = computeBuySell(markets.onsAltinUsd, SPREAD_METAL_SPOT);
        const usd = computeBuySell(markets.usdTry, SPREAD_FX);
        const eur = computeBuySell(markets.eurTry, SPREAD_FX);
        const gbp = computeBuySell(markets.gbpTry, SPREAD_FX);
        const chf = computeBuySell(markets.chfTry, SPREAD_FX);
        const gumus = computeBuySell(markets.gramGumusTry, SPREAD_SILVER_GRAM);
        const bist = markets.bist100 ? computeBuySell(markets.bist100.price, SPREAD_BIST) : null;
        const btc = computeBuySell(markets.btcUsd, SPREAD_CRYPTO);

        return [
          {
            label: 'GRAM ALTIN',
            buy: `₺${formatTry(gram.buy, 0)}`,
            sell: `₺${formatTry(gram.sell, 0)}`,
            accent: 'gold' as const,
          },
          {
            label: 'ÇEYREK ALTIN',
            buy: `₺${formatTry(ceyrek.buy, 0)}`,
            sell: `₺${formatTry(ceyrek.sell, 0)}`,
            accent: 'gold' as const,
          },
          {
            label: 'ALTIN ONS',
            buy: `$${formatUsd(ons.buy, 0)}`,
            sell: `$${formatUsd(ons.sell, 0)}`,
            accent: 'gold' as const,
          },
          {
            label: 'DOLAR (USD/TL)',
            buy: `₺${formatTry(usd.buy, 2)}`,
            sell: `₺${formatTry(usd.sell, 2)}`,
            accent: 'fx' as const,
          },
          {
            label: 'EURO (EUR/TL)',
            buy: `₺${formatTry(eur.buy, 2)}`,
            sell: `₺${formatTry(eur.sell, 2)}`,
            accent: 'fx' as const,
          },
          {
            label: 'STERLİN (GBP/TL)',
            buy: `₺${formatTry(gbp.buy, 2)}`,
            sell: `₺${formatTry(gbp.sell, 2)}`,
            accent: 'fx' as const,
          },
          {
            label: 'İSVİÇRE FRANGI',
            buy: `₺${formatTry(chf.buy, 2)}`,
            sell: `₺${formatTry(chf.sell, 2)}`,
            accent: 'fx' as const,
          },
          {
            label: 'GÜMÜŞ GRAM',
            buy: `₺${formatTry(gumus.buy, 2)}`,
            sell: `₺${formatTry(gumus.sell, 2)}`,
            accent: 'gold' as const,
          },
          ...(markets.bist100 && bist
            ? [
                {
                  label: 'BIST 100',
                  buy: formatTry(bist.buy, 0),
                  sell: formatTry(bist.sell, 0),
                  changePercent: markets.bist100.changePercent,
                  accent: 'index' as const,
                },
              ]
            : []),
          {
            label: 'BITCOIN',
            buy: `$${formatUsd(btc.buy, 0)}`,
            sell: `$${formatUsd(btc.sell, 0)}`,
            changePercent: markets.btcChange24h,
            accent: 'index' as const,
          },
        ];
      })()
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
            <span className="font-mono tabular-nums text-[11px] font-semibold text-white">
              <span className="text-emerald-400 mr-1">Alış</span>
              {entry.buy}
              <span className="text-slate-600 mx-1">/</span>
              <span className="text-amber-300 mr-1">Satış</span>
              {entry.sell}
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
      className="w-full max-w-full bg-slate-950 text-slate-100 border-b border-slate-800 h-9 flex items-center overflow-hidden"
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
