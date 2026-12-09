import { useMemo, useState } from 'react';
import { ArrowLeftRight, ChevronRight, Minus, RefreshCw, TrendingDown, TrendingUp } from './Icons';
import type { MarketRates } from '../types';
import {
  buildBistStockCommodity,
  buildCommoditySelection,
  computeBuySell,
  SPREAD_BIST,
  SPREAD_CRYPTO,
  SPREAD_FX,
  SPREAD_GOLD_PHYSICAL,
  SPREAD_METAL_SPOT,
  SPREAD_SILVER_GRAM,
  type CommodityTopicSelection,
} from '../utils/commodities';
import { formatTimeShort, formatTry, formatUsd } from '../utils/formatters';
import goldMarketsImg from '../assets/images/gold_markets_minimal_1795502801792.jpg';

interface MarketsTabProps {
  markets: MarketRates | null;
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
  onSelectCommodity: (commodity: CommodityTopicSelection) => void;
}

type CurrencyUnit =
  | 'TRY'
  | 'USD'
  | 'EUR'
  | 'GBP'
  | 'CHF'
  | 'GRAM_ALTIN'
  | 'ONS_ALTIN'
  | 'BTC'
  | 'ETH';

const UNIT_LABELS: Record<CurrencyUnit, string> = {
  TRY: 'Türk Lirası (₺)',
  USD: 'ABD Doları ($)',
  EUR: 'Euro (€)',
  GBP: 'İngiliz Sterlini (£)',
  CHF: 'İsviçre Frangı (CHF)',
  GRAM_ALTIN: 'Gram Altın (gr)',
  ONS_ALTIN: 'Altın Ons (oz)',
  BTC: 'Bitcoin (BTC)',
  ETH: 'Ethereum (ETH)',
};

function ChangeBadge({ value }: { value: number }) {
  const isPositive = value > 0.005;
  const isNegative = value < -0.005;
  return (
    <span
      className={`font-mono tabular-nums text-xs font-medium inline-flex items-center gap-1 ${
        isPositive
          ? 'text-emerald-700 dark:text-emerald-400'
          : isNegative
            ? 'text-rose-700 dark:text-rose-400'
            : 'text-slate-500 dark:text-slate-400'
      }`}
    >
      {isPositive ? (
        <TrendingUp className="w-3.5 h-3.5" />
      ) : isNegative ? (
        <TrendingDown className="w-3.5 h-3.5" />
      ) : (
        <Minus className="w-3.5 h-3.5" />
      )}
      <span>
        {value > 0 ? '+' : ''}
        {formatTry(value, 2)}%
      </span>
    </span>
  );
}

export function MarketsTab({
  markets,
  loading,
  error,
  onRefresh,
  onSelectCommodity,
}: MarketsTabProps) {
  const [amountInput, setAmountInput] = useState('1000');
  const [fromUnit, setFromUnit] = useState<CurrencyUnit>('USD');
  const [toUnit, setToUnit] = useState<CurrencyUnit>('TRY');

  const unitInTry = useMemo(() => {
    if (!markets) return null;
    return {
      TRY: 1,
      USD: markets.usdTry,
      EUR: markets.eurTry,
      GBP: markets.gbpTry,
      CHF: markets.chfTry,
      GRAM_ALTIN: markets.gramAltinTry,
      ONS_ALTIN: markets.onsAltinUsd * markets.usdTry,
      BTC: markets.btcUsd > 0 ? markets.btcUsd * markets.usdTry : 0,
      ETH: markets.ethUsd > 0 ? markets.ethUsd * markets.usdTry : 0,
    } satisfies Record<CurrencyUnit, number>;
  }, [markets]);

  const convertedResult = useMemo(() => {
    if (!unitInTry) return null;
    const numeric = Number(amountInput.replace(',', '.'));
    if (!Number.isFinite(numeric) || numeric < 0) return null;
    const fromRate = unitInTry[fromUnit];
    const toRate = unitInTry[toUnit];
    if (!fromRate || !toRate) return null;
    return (numeric * fromRate) / toRate;
  }, [amountInput, fromUnit, toUnit, unitInTry]);

  const handleSwap = () => {
    setFromUnit(toUnit);
    setToUnit(fromUnit);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Altın, Döviz, Borsa İstanbul &amp; Kripto
          </p>
          <h1 className="font-display text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 mt-0.5">
            Piyasa Verileri
          </h1>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Yenile</span>
        </button>
      </div>

      {loading && !markets ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-pulse">
          <div className="lg:col-span-5 h-64 rounded-2xl bg-slate-200 dark:bg-slate-800" />
          <div className="lg:col-span-7 h-64 rounded-2xl bg-slate-200 dark:bg-slate-800" />
        </div>
      ) : error && !markets ? (
        <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-center space-y-3">
          <p className="text-sm text-slate-600 dark:text-slate-300">{error}</p>
          <button
            type="button"
            onClick={onRefresh}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-teal-700 text-white text-sm font-medium hover:bg-teal-800 transition-colors"
          >
            Tekrar Dene
          </button>
        </div>
      ) : markets ? (
        <>
          {/* Top Section: Gold Spotlight + Currency Converter */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Gold Spotlight Card */}
            <div className="lg:col-span-5 relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900 text-white flex flex-col justify-between min-h-[250px]">
              <img
                src={goldMarketsImg}
                alt="Altın külçe"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover opacity-55"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/60 to-slate-950/30" />

              <div className="relative p-5 flex items-center justify-between text-xs text-slate-300">
                <span className="font-semibold text-amber-300">Altın Piyasası · Alış / Satış</span>
                <span>Güncelleme: {formatTimeShort(markets.updatedAt)}</span>
              </div>

              <div className="relative p-4 pt-6 grid grid-cols-2 gap-3">
                {(() => {
                  const onsPair = computeBuySell(markets.onsAltinUsd, SPREAD_METAL_SPOT);
                  const gramPair = computeBuySell(markets.gramAltinTry, SPREAD_GOLD_PHYSICAL);
                  return (
                    <>
                      <button
                        type="button"
                        onClick={() => onSelectCommodity(buildCommoditySelection('ons_altin', markets))}
                        className="text-left rounded-xl bg-slate-950/55 hover:bg-slate-950/75 border border-white/15 p-3 transition-colors"
                      >
                        <span className="text-xs text-slate-300 flex items-center justify-between gap-1">
                          <span>Altın Ons (XAU)</span>
                          <ChevronRight className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                        </span>
                        <div className="mt-2 space-y-1 font-mono tabular-nums text-xs sm:text-sm">
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-[11px] font-sans text-emerald-300">Alış</span>
                            <span className="font-bold text-amber-300">${formatUsd(onsPair.buy)}</span>
                          </div>
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-[11px] font-sans text-amber-200">Satış</span>
                            <span className="font-bold text-white">${formatUsd(onsPair.sell)}</span>
                          </div>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => onSelectCommodity(buildCommoditySelection('gram_altin', markets))}
                        className="text-left rounded-xl bg-slate-950/55 hover:bg-slate-950/75 border border-white/15 p-3 transition-colors"
                      >
                        <span className="text-xs text-slate-300 flex items-center justify-between gap-1">
                          <span>Gram Altın (TL)</span>
                          <ChevronRight className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                        </span>
                        <div className="mt-2 space-y-1 font-mono tabular-nums text-xs sm:text-sm">
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-[11px] font-sans text-emerald-300">Alış</span>
                            <span className="font-bold text-white">₺{formatTry(gramPair.buy)}</span>
                          </div>
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-[11px] font-sans text-amber-200">Satış</span>
                            <span className="font-bold text-white">₺{formatTry(gramPair.sell)}</span>
                          </div>
                        </div>
                      </button>
                    </>
                  );
                })()}
              </div>
            </div>

            {/* Interactive Converter */}
            <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between gap-4">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-50">
                  Hızlı Altın, Döviz &amp; Kripto Çevirici
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Anlık kurlar üzerinden TL, döviz, altın, BTC ve ETH karşılıklarını hesaplayın.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-11 gap-3 items-end">
                <div className="sm:col-span-5 space-y-1.5">
                  <label htmlFor="conv-amount" className="text-xs font-medium text-slate-600 dark:text-slate-400 block">
                    Miktar ve Birim
                  </label>
                  <div className="space-y-2">
                    <input
                      id="conv-amount"
                      type="number"
                      min="0"
                      step="any"
                      value={amountInput}
                      onChange={(e) => setAmountInput(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono tabular-nums text-base font-semibold text-slate-900 dark:text-slate-50 focus:outline-none focus:ring-2 focus:ring-teal-600"
                    />
                    <select
                      aria-label="Kaynak birim"
                      value={fromUnit}
                      onChange={(e) => setFromUnit(e.target.value as CurrencyUnit)}
                      className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
                    >
                      {(Object.keys(UNIT_LABELS) as CurrencyUnit[]).map((u) => (
                        <option key={u} value={u}>
                          {UNIT_LABELS[u]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="sm:col-span-1 flex justify-center">
                  <button
                    type="button"
                    onClick={handleSwap}
                    aria-label="Birimleri değiştir"
                    className="min-h-[44px] min-w-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 transition-colors"
                  >
                    <ArrowLeftRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="sm:col-span-5 space-y-1.5">
                  <label htmlFor="conv-target" className="text-xs font-medium text-slate-600 dark:text-slate-400 block">
                    Karşılık
                  </label>
                  <div className="space-y-2">
                    <div className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-teal-50/70 dark:bg-teal-950/40 border border-teal-700/20 dark:border-teal-500/30 font-mono tabular-nums text-base font-bold text-teal-900 dark:text-teal-200 flex items-center">
                      {convertedResult !== null
                        ? formatTry(
                            convertedResult,
                            toUnit === 'BTC' || toUnit === 'ETH'
                              ? 5
                              : toUnit === 'ONS_ALTIN' || toUnit === 'GRAM_ALTIN'
                                ? 3
                                : 2
                          )
                        : '—'}
                    </div>
                    <select
                      id="conv-target"
                      aria-label="Hedef birim"
                      value={toUnit}
                      onChange={(e) => setToUnit(e.target.value as CurrencyUnit)}
                      className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
                    >
                      {(Object.keys(UNIT_LABELS) as CurrencyUnit[]).map((u) => (
                        <option key={u} value={u}>
                          {UNIT_LABELS[u]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center justify-between pt-1">
                <span>Kaynak: {markets.source}</span>
                <span className="font-mono tabular-nums">1 Ons = 31,1035 gr</span>
              </div>
            </div>
          </div>

          {/* BIST (Türk Borsası TL) & Kripto (BTC / ETH USD) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Borsa İstanbul (TL) */}
            <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4">
                <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-50">
                  Borsa İstanbul (BIST · TL)
                </h2>
                <span className="text-xs text-slate-500 dark:text-slate-400">Alış / Satış · Haberler</span>
              </div>

              {markets.bist100 || (markets.bistStocks && markets.bistStocks.length > 0) ? (
                <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {markets.bist100 && (() => {
                    const pair = computeBuySell(markets.bist100.price, SPREAD_BIST);
                    return (
                      <button
                        type="button"
                        onClick={() => onSelectCommodity(buildCommoditySelection('bist100', markets))}
                        className="w-full text-left px-5 py-4 bg-slate-50/70 dark:bg-slate-800/40 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-slate-900 dark:text-slate-50">
                            {markets.bist100.symbol}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                            {markets.bist100.name}
                          </div>
                          <div className="mt-1">
                            <ChangeBadge value={markets.bist100.changePercent} />
                          </div>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <div className="grid grid-cols-2 gap-3 text-right font-mono tabular-nums">
                            <div>
                              <span className="block text-[10px] font-sans font-semibold text-emerald-700 dark:text-emerald-400">Alış</span>
                              <span className="text-sm font-bold text-slate-900 dark:text-slate-50">
                                {formatTry(pair.buy, 2)} ₺
                              </span>
                            </div>
                            <div>
                              <span className="block text-[10px] font-sans font-semibold text-amber-700 dark:text-amber-400">Satış</span>
                              <span className="text-sm font-bold text-slate-900 dark:text-slate-50">
                                {formatTry(pair.sell, 2)} ₺
                              </span>
                            </div>
                          </div>
                          <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                        </div>
                      </button>
                    );
                  })()}

                  {markets.bistStocks.map((stock) => {
                    const pair = computeBuySell(stock.price, SPREAD_BIST);
                    return (
                      <button
                        key={stock.symbol}
                        type="button"
                        onClick={() => onSelectCommodity(buildBistStockCommodity(stock))}
                        className="w-full text-left px-5 py-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                            {stock.symbol}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                            {stock.name}
                          </div>
                          <div className="mt-0.5">
                            <ChangeBadge value={stock.changePercent} />
                          </div>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <div className="grid grid-cols-2 gap-3 text-right font-mono tabular-nums">
                            <div>
                              <span className="block text-[10px] font-sans font-semibold text-emerald-700 dark:text-emerald-400">Alış</span>
                              <span className="text-sm font-bold text-slate-900 dark:text-slate-50">
                                ₺{formatTry(pair.buy, 2)}
                              </span>
                            </div>
                            <div>
                              <span className="block text-[10px] font-sans font-semibold text-amber-700 dark:text-amber-400">Satış</span>
                              <span className="text-sm font-bold text-slate-900 dark:text-slate-50">
                                ₺{formatTry(pair.sell, 2)}
                              </span>
                            </div>
                          </div>
                          <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className="p-5 text-sm text-slate-500 dark:text-slate-400">
                  BIST verileri şu anda alınamıyor.
                </p>
              )}
            </section>

            {/* Kripto Varlıklar (Bitcoin & Ethereum USD) */}
            <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden flex flex-col">
              <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4">
                <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-50">
                  Kripto Varlıklar (USD)
                </h2>
                <span className="text-xs text-slate-500 dark:text-slate-400">Alış / Satış · Haberler</span>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {(() => {
                  const btcPair = computeBuySell(markets.btcUsd, SPREAD_CRYPTO);
                  const ethPair = computeBuySell(markets.ethUsd, SPREAD_CRYPTO);
                  return (
                    <>
                      <button
                        type="button"
                        onClick={() => onSelectCommodity(buildCommoditySelection('btc', markets))}
                        className="w-full text-left px-5 py-5 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="text-base font-bold text-slate-900 dark:text-slate-100">
                            Bitcoin
                          </div>
                          <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                            BTC / USD {markets.btcUsd > 0 ? `· ≈ ₺${formatTry(markets.btcUsd * markets.usdTry, 0)}` : ''}
                          </div>
                          {markets.btcChange24h !== 0 && (
                            <div className="mt-1">
                              <ChangeBadge value={markets.btcChange24h} />
                            </div>
                          )}
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <div className="grid grid-cols-2 gap-3 text-right font-mono tabular-nums">
                            <div>
                              <span className="block text-[10px] font-sans font-semibold text-emerald-700 dark:text-emerald-400">Alış</span>
                              <span className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-50">
                                {markets.btcUsd > 0 ? `$${formatUsd(btcPair.buy, 2)}` : '—'}
                              </span>
                            </div>
                            <div>
                              <span className="block text-[10px] font-sans font-semibold text-amber-700 dark:text-amber-400">Satış</span>
                              <span className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-50">
                                {markets.btcUsd > 0 ? `$${formatUsd(btcPair.sell, 2)}` : '—'}
                              </span>
                            </div>
                          </div>
                          <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => onSelectCommodity(buildCommoditySelection('eth', markets))}
                        className="w-full text-left px-5 py-5 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="text-base font-bold text-slate-900 dark:text-slate-100">
                            Ethereum
                          </div>
                          <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                            ETH / USD {markets.ethUsd > 0 ? `· ≈ ₺${formatTry(markets.ethUsd * markets.usdTry, 0)}` : ''}
                          </div>
                          {markets.ethChange24h !== 0 && (
                            <div className="mt-1">
                              <ChangeBadge value={markets.ethChange24h} />
                            </div>
                          )}
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <div className="grid grid-cols-2 gap-3 text-right font-mono tabular-nums">
                            <div>
                              <span className="block text-[10px] font-sans font-semibold text-emerald-700 dark:text-emerald-400">Alış</span>
                              <span className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-50">
                                {markets.ethUsd > 0 ? `$${formatUsd(ethPair.buy, 2)}` : '—'}
                              </span>
                            </div>
                            <div>
                              <span className="block text-[10px] font-sans font-semibold text-amber-700 dark:text-amber-400">Satış</span>
                              <span className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-50">
                                {markets.ethUsd > 0 ? `$${formatUsd(ethPair.sell, 2)}` : '—'}
                              </span>
                            </div>
                          </div>
                          <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                        </div>
                      </button>
                    </>
                  );
                })()}
              </div>
            </section>
          </div>

          {/* Altın & Gümüş + Döviz Kurları */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Altın ve Gümüş */}
            <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4">
                <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-50">
                  Altın &amp; Gümüş Fiyatları
                </h2>
                <span className="text-xs text-slate-500 dark:text-slate-400">Alış / Satış</span>
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {(() => {
                  const gramPair = computeBuySell(markets.gramAltinTry, SPREAD_GOLD_PHYSICAL);
                  const onsPair = computeBuySell(markets.onsAltinUsd, SPREAD_METAL_SPOT);
                  const ceyrekPair = computeBuySell(markets.ceyrekAltinTry, SPREAD_GOLD_PHYSICAL);
                  const gumusGramPair = computeBuySell(markets.gramGumusTry, SPREAD_SILVER_GRAM);
                  return (
                    <>
                      <button
                        type="button"
                        onClick={() => onSelectCommodity(buildCommoditySelection('gram_altin', markets))}
                        className="w-full text-left px-5 py-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                            Gram Altın (24 Ayar)
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400">
                            Ons &amp; Dolar/TL bazlı
                          </div>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <div className="grid grid-cols-2 gap-3 text-right font-mono tabular-nums">
                            <div>
                              <span className="block text-[10px] font-sans font-semibold text-emerald-700 dark:text-emerald-400">Alış</span>
                              <span className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-50">
                                ₺{formatTry(gramPair.buy)}
                              </span>
                            </div>
                            <div>
                              <span className="block text-[10px] font-sans font-semibold text-amber-700 dark:text-amber-400">Satış</span>
                              <span className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-50">
                                ₺{formatTry(gramPair.sell)}
                              </span>
                            </div>
                          </div>
                          <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => onSelectCommodity(buildCommoditySelection('ons_altin', markets))}
                        className="w-full text-left px-5 py-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                            Altın Ons (XAU)
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400">
                            Uluslararası spot ons
                          </div>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <div className="grid grid-cols-2 gap-3 text-right font-mono tabular-nums">
                            <div>
                              <span className="block text-[10px] font-sans font-semibold text-emerald-700 dark:text-emerald-400">Alış</span>
                              <span className="text-sm sm:text-base font-bold text-amber-700 dark:text-amber-400">
                                ${formatUsd(onsPair.buy)}
                              </span>
                            </div>
                            <div>
                              <span className="block text-[10px] font-sans font-semibold text-amber-700 dark:text-amber-400">Satış</span>
                              <span className="text-sm sm:text-base font-bold text-amber-700 dark:text-amber-400">
                                ${formatUsd(onsPair.sell)}
                              </span>
                            </div>
                          </div>
                          <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => onSelectCommodity(buildCommoditySelection('ceyrek_altin', markets))}
                        className="w-full text-left px-5 py-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                            Çeyrek Altın (Yaklaşık)
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400">
                            22 ayar 1,75 gr referans
                          </div>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <div className="grid grid-cols-2 gap-3 text-right font-mono tabular-nums">
                            <div>
                              <span className="block text-[10px] font-sans font-semibold text-emerald-700 dark:text-emerald-400">Alış</span>
                              <span className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-50">
                                ₺{formatTry(ceyrekPair.buy)}
                              </span>
                            </div>
                            <div>
                              <span className="block text-[10px] font-sans font-semibold text-amber-700 dark:text-amber-400">Satış</span>
                              <span className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-50">
                                ₺{formatTry(ceyrekPair.sell)}
                              </span>
                            </div>
                          </div>
                          <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => onSelectCommodity(buildCommoditySelection('gumus', markets))}
                        className="w-full text-left px-5 py-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                            Gümüş Gram / Ons (XAG)
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400">
                            Ons ${formatUsd(markets.onsGumusUsd)}
                          </div>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <div className="grid grid-cols-2 gap-3 text-right font-mono tabular-nums">
                            <div>
                              <span className="block text-[10px] font-sans font-semibold text-emerald-700 dark:text-emerald-400">Alış</span>
                              <span className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-50">
                                ₺{formatTry(gumusGramPair.buy)}
                              </span>
                            </div>
                            <div>
                              <span className="block text-[10px] font-sans font-semibold text-amber-700 dark:text-amber-400">Satış</span>
                              <span className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-50">
                                ₺{formatTry(gumusGramPair.sell)}
                              </span>
                            </div>
                          </div>
                          <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                        </div>
                      </button>
                    </>
                  );
                })()}
              </div>
            </section>

            {/* Döviz Kurları */}
            <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4">
                <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-50">
                  Döviz Kurları (TL Karşılığı)
                </h2>
                <span className="text-xs text-slate-500 dark:text-slate-400">Alış / Satış</span>
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {(
                  [
                    { id: 'usd_try', code: 'USD / TRY', name: 'ABD Doları', rate: markets.usdTry, symbol: '₺' },
                    { id: 'eur_try', code: 'EUR / TRY', name: 'Euro', rate: markets.eurTry, symbol: '₺' },
                    { id: 'gbp_try', code: 'GBP / TRY', name: 'İngiliz Sterlini', rate: markets.gbpTry, symbol: '₺' },
                    { id: 'chf_try', code: 'CHF / TRY', name: 'İsviçre Frangı', rate: markets.chfTry, symbol: '₺' },
                    { id: 'eur_usd', code: 'EUR / USD', name: 'Euro / Dolar Paritesi', rate: markets.eurUsd, symbol: '$' },
                  ] as const
                ).map((fx) => {
                  const pair = computeBuySell(fx.rate, SPREAD_FX);
                  return (
                    <button
                      key={fx.code}
                      type="button"
                      onClick={() => onSelectCommodity(buildCommoditySelection(fx.id, markets))}
                      className="w-full text-left px-5 py-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {fx.name}
                        </div>
                        <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                          {fx.code}
                        </div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <div className="grid grid-cols-2 gap-3 text-right font-mono tabular-nums">
                          <div>
                            <span className="block text-[10px] font-sans font-semibold text-emerald-700 dark:text-emerald-400">Alış</span>
                            <span className="text-sm font-bold text-slate-900 dark:text-slate-50">
                              {fx.symbol}
                              {formatTry(pair.buy, 4)}
                            </span>
                          </div>
                          <div>
                            <span className="block text-[10px] font-sans font-semibold text-amber-700 dark:text-amber-400">Satış</span>
                            <span className="text-sm font-bold text-slate-900 dark:text-slate-50">
                              {fx.symbol}
                              {formatTry(pair.sell, 4)}
                            </span>
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        </>
      ) : null}
    </div>
  );
}
