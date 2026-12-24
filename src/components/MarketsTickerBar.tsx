import { useEffect, useMemo, useRef, useState } from 'react';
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

type TrendDirection = 'up' | 'down' | 'flat';

interface TickerEntry {
  id: string;
  label: string;
  rawValue: number;
  buy: string;
  sell: string;
  changePercent?: number;
  accent?: 'gold' | 'fx' | 'index';
}

interface StoredTickerTrend {
  lastPrice: number;
  baselinePrice: number;
  direction: TrendDirection;
  dateKey: string;
}

const STORAGE_TICKER_TRENDS_KEY = 'pusula_market_ticker_trends_v1';

function getTodayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function loadStoredTrends(): Record<string, StoredTickerTrend> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(STORAGE_TICKER_TRENDS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, StoredTickerTrend>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveStoredTrends(data: Record<string, StoredTickerTrend>) {
  try {
    localStorage.setItem(STORAGE_TICKER_TRENDS_KEY, JSON.stringify(data));
  } catch {
    // ignore storage errors
  }
}

function TrendArrow({ direction }: { direction: TrendDirection }) {
  if (direction === 'up') {
    return (
      <span
        aria-label="Yükseliyor"
        title="Yükseliyor"
        className="inline-flex items-center justify-center w-4 h-4 rounded bg-emerald-100/90 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400 shrink-0"
      >
        <svg viewBox="0 0 12 12" className="w-2.5 h-2.5 fill-current" aria-hidden="true">
          <path d="M6 2L11 9.5H1L6 2Z" />
        </svg>
      </span>
    );
  }
  if (direction === 'down') {
    return (
      <span
        aria-label="Düşüyor"
        title="Düşüyor"
        className="inline-flex items-center justify-center w-4 h-4 rounded bg-rose-100/90 text-rose-600 dark:bg-rose-500/20 dark:text-rose-400 shrink-0"
      >
        <svg viewBox="0 0 12 12" className="w-2.5 h-2.5 fill-current" aria-hidden="true">
          <path d="M6 10L1 2.5H11L6 10Z" />
        </svg>
      </span>
    );
  }
  return null;
}

export function MarketsTickerBar({
  markets,
  loading,
  onNavigateMarkets,
}: MarketsTickerBarProps) {
  const storedRef = useRef<Record<string, StoredTickerTrend>>(loadStoredTrends());
  const [trendMap, setTrendMap] = useState<Record<string, TrendDirection>>(() => {
    const initial: Record<string, TrendDirection> = {};
    for (const [key, item] of Object.entries(storedRef.current)) {
      if (item && (item.direction === 'up' || item.direction === 'down')) {
        initial[key] = item.direction;
      }
    }
    return initial;
  });

  const entries: TickerEntry[] = useMemo(() => {
    if (!markets) return [];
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
        id: 'gram-altin',
        label: 'GRAM ALTIN',
        rawValue: markets.gramAltinTry,
        buy: `₺${formatTry(gram.buy, 0)}`,
        sell: `₺${formatTry(gram.sell, 0)}`,
        accent: 'gold' as const,
      },
      {
        id: 'ceyrek-altin',
        label: 'ÇEYREK ALTIN',
        rawValue: markets.ceyrekAltinTry,
        buy: `₺${formatTry(ceyrek.buy, 0)}`,
        sell: `₺${formatTry(ceyrek.sell, 0)}`,
        accent: 'gold' as const,
      },
      {
        id: 'altin-ons',
        label: 'ALTIN ONS',
        rawValue: markets.onsAltinUsd,
        buy: `$${formatUsd(ons.buy, 0)}`,
        sell: `$${formatUsd(ons.sell, 0)}`,
        accent: 'gold' as const,
      },
      {
        id: 'usd-try',
        label: 'DOLAR (USD/TL)',
        rawValue: markets.usdTry,
        buy: `₺${formatTry(usd.buy, 2)}`,
        sell: `₺${formatTry(usd.sell, 2)}`,
        accent: 'fx' as const,
      },
      {
        id: 'eur-try',
        label: 'EURO (EUR/TL)',
        rawValue: markets.eurTry,
        buy: `₺${formatTry(eur.buy, 2)}`,
        sell: `₺${formatTry(eur.sell, 2)}`,
        accent: 'fx' as const,
      },
      {
        id: 'gbp-try',
        label: 'STERLİN (GBP/TL)',
        rawValue: markets.gbpTry,
        buy: `₺${formatTry(gbp.buy, 2)}`,
        sell: `₺${formatTry(gbp.sell, 2)}`,
        accent: 'fx' as const,
      },
      {
        id: 'chf-try',
        label: 'İSVİÇRE FRANGI',
        rawValue: markets.chfTry,
        buy: `₺${formatTry(chf.buy, 2)}`,
        sell: `₺${formatTry(chf.sell, 2)}`,
        accent: 'fx' as const,
      },
      {
        id: 'gumus-gram',
        label: 'GÜMÜŞ GRAM',
        rawValue: markets.gramGumusTry,
        buy: `₺${formatTry(gumus.buy, 2)}`,
        sell: `₺${formatTry(gumus.sell, 2)}`,
        accent: 'gold' as const,
      },
      ...(markets.bist100 && bist
        ? [
            {
              id: 'bist-100',
              label: 'BIST 100',
              rawValue: markets.bist100.price,
              buy: formatTry(bist.buy, 0),
              sell: formatTry(bist.sell, 0),
              changePercent: markets.bist100.changePercent,
              accent: 'index' as const,
            },
          ]
        : []),
      {
        id: 'btc-usd',
        label: 'BITCOIN',
        rawValue: markets.btcUsd,
        buy: `$${formatUsd(btc.buy, 0)}`,
        sell: `$${formatUsd(btc.sell, 0)}`,
        changePercent: markets.btcChange24h,
        accent: 'index' as const,
      },
    ];
  }, [markets]);

  useEffect(() => {
    if (entries.length === 0) return;
    const today = getTodayKey();
    const nextStored: Record<string, StoredTickerTrend> = { ...storedRef.current };
    const nextDirections: Record<string, TrendDirection> = {};
    let storageDirty = false;

    for (const entry of entries) {
      if (!Number.isFinite(entry.rawValue) || entry.rawValue <= 0) continue;
      const prev = nextStored[entry.id];
      const eps = Math.max(entry.rawValue * 1e-6, 1e-6);

      let direction: TrendDirection = prev?.direction ?? 'flat';
      const hasApiChange =
        typeof entry.changePercent === 'number' &&
        Number.isFinite(entry.changePercent) &&
        Math.abs(entry.changePercent) > 1e-6;

      if (hasApiChange) {
        direction = entry.changePercent! > 0 ? 'up' : 'down';
      } else if (prev) {
        if (entry.rawValue > prev.lastPrice + eps) {
          direction = 'up';
        } else if (entry.rawValue < prev.lastPrice - eps) {
          direction = 'down';
        } else if (direction === 'flat') {
          if (entry.rawValue > prev.baselinePrice + eps) direction = 'up';
          else if (entry.rawValue < prev.baselinePrice - eps) direction = 'down';
        }
      }

      const baselinePrice =
        prev && prev.dateKey === today && prev.baselinePrice > 0
          ? prev.baselinePrice
          : entry.rawValue;

      if (
        !prev ||
        prev.dateKey !== today ||
        Math.abs(prev.lastPrice - entry.rawValue) > eps ||
        prev.direction !== direction
      ) {
        nextStored[entry.id] = {
          lastPrice: entry.rawValue,
          baselinePrice,
          direction,
          dateKey: today,
        };
        storageDirty = true;
      }

      nextDirections[entry.id] = direction;
    }

    if (storageDirty) {
      storedRef.current = nextStored;
      saveStoredTrends(nextStored);
    }

    setTrendMap((prevMap) => {
      let changed = false;
      for (const [k, v] of Object.entries(nextDirections)) {
        if (prevMap[k] !== v) {
          changed = true;
          break;
        }
      }
      return changed ? { ...prevMap, ...nextDirections } : prevMap;
    });
  }, [entries]);

  const renderTrack = (copyIndex: number) => (
    <div
      key={copyIndex}
      aria-hidden={copyIndex === 1 ? true : undefined}
      className="flex items-center shrink-0"
    >
      {entries.map((entry, idx) => {
        const hasChange = typeof entry.changePercent === 'number' && Number.isFinite(entry.changePercent);
        const direction: TrendDirection =
          hasChange && Math.abs(entry.changePercent!) > 1e-6
            ? entry.changePercent! > 0
              ? 'up'
              : 'down'
            : trendMap[entry.id] ?? 'flat';
        const isUp = direction === 'up';
        const isDown = direction === 'down';

        return (
          <div
            key={`${copyIndex}-${entry.label}-${idx}`}
            className="flex items-center gap-2 px-4 whitespace-nowrap border-r border-slate-200/90 dark:border-slate-800/80"
          >
            <TrendArrow direction={direction} />
            <span
              className={`text-[10px] font-bold tracking-wider ${
                entry.accent === 'gold'
                  ? 'text-amber-700 dark:text-amber-300'
                  : entry.accent === 'index'
                  ? 'text-teal-700 dark:text-teal-300'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {entry.label}
            </span>
            <span
              className={`font-mono tabular-nums text-[11px] font-semibold ${
                isUp
                  ? 'text-emerald-950 dark:text-emerald-100'
                  : isDown
                  ? 'text-rose-950 dark:text-rose-100'
                  : 'text-slate-900 dark:text-white'
              }`}
            >
              <span className="text-emerald-700 dark:text-emerald-400 mr-1">Alış</span>
              {entry.buy}
              <span className="text-slate-300 dark:text-slate-600 mx-1">/</span>
              <span className="text-amber-700 dark:text-amber-300 mr-1">Satış</span>
              {entry.sell}
            </span>
            {hasChange && (
              <span
                className={`font-mono tabular-nums text-[11px] font-semibold inline-flex items-center gap-0.5 ${
                  entry.changePercent! >= 0
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {entry.changePercent! >= 0 ? '+' : ''}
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
      className="w-full max-w-full bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border-b border-slate-200 dark:border-slate-800 h-9 flex items-center overflow-hidden"
    >
      <div className="max-w-6xl w-full mx-auto px-3 md:px-6 h-full flex items-center gap-2 min-w-0">
        <button
          type="button"
          onClick={onNavigateMarkets}
          className="shrink-0 inline-flex items-center gap-1.5 pr-3 border-r border-slate-200 dark:border-slate-800 text-[11px] font-bold tracking-wide text-amber-700 hover:text-amber-800 dark:text-amber-300 dark:hover:text-amber-200 transition-colors cursor-pointer"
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
          <div className="flex-1 min-w-0 text-[11px] text-slate-500 dark:text-slate-400 truncate px-2">
            {loading
              ? 'Canlı altın ve döviz kurları yükleniyor...'
              : 'Piyasalar sekmesinden canlı verileri görüntüleyebilirsiniz.'}
          </div>
        )}
      </div>
    </div>
  );
}
