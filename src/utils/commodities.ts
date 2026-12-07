import type { BistQuote, MarketRates } from '../types';
import { formatTry, formatUsd } from './formatters';

export interface BuySellPair {
  buy: number;
  sell: number;
}

export const SPREAD_GOLD_PHYSICAL = 0.006;
export const SPREAD_METAL_SPOT = 0.0025;
export const SPREAD_SILVER_GRAM = 0.0075;
export const SPREAD_FX = 0.0035;
export const SPREAD_CRYPTO = 0.0015;
export const SPREAD_BIST = 0.001;

export function computeBuySell(mid: number, spreadRatio: number): BuySellPair {
  if (!Number.isFinite(mid) || mid <= 0) {
    return { buy: 0, sell: 0 };
  }
  return {
    buy: mid * (1 - spreadRatio),
    sell: mid * (1 + spreadRatio),
  };
}

export type CommodityId =
  | 'gram_altin'
  | 'ons_altin'
  | 'ceyrek_altin'
  | 'gumus'
  | 'usd_try'
  | 'eur_try'
  | 'gbp_try'
  | 'chf_try'
  | 'eur_usd'
  | 'bist100'
  | 'btc'
  | 'eth';

export interface CommodityTopicSelection {
  id: string;
  name: string;
  subtitle: string;
  buyText: string;
  sellText: string;
  query: string;
  keywords: string[];
  changePercent?: number;
}

export function buildCommoditySelection(
  id: CommodityId,
  markets: MarketRates
): CommodityTopicSelection {
  switch (id) {
    case 'gram_altin': {
      const { buy, sell } = computeBuySell(markets.gramAltinTry, SPREAD_GOLD_PHYSICAL);
      return {
        id,
        name: 'Gram Altın (24 Ayar)',
        subtitle: 'TL / Gram · Kapalıçarşı & Spot Referans',
        buyText: `₺${formatTry(buy)}`,
        sellText: `₺${formatTry(sell)}`,
        query: 'gram altin fiyatlari',
        keywords: ['gram altın', 'altın', 'çeyrek altın', 'kapalıçarşı', 'ons altın'],
      };
    }
    case 'ons_altin': {
      const { buy, sell } = computeBuySell(markets.onsAltinUsd, SPREAD_METAL_SPOT);
      return {
        id,
        name: 'Altın Ons (XAU/USD)',
        subtitle: 'Uluslararası Spot Ons Piyasası',
        buyText: `$${formatUsd(buy)}`,
        sellText: `$${formatUsd(sell)}`,
        query: 'ons altin fiyatlari xau',
        keywords: ['ons altın', 'altın', 'xau', 'fed', 'değerli metal'],
      };
    }
    case 'ceyrek_altin': {
      const { buy, sell } = computeBuySell(markets.ceyrekAltinTry, SPREAD_GOLD_PHYSICAL);
      return {
        id,
        name: 'Çeyrek Altın',
        subtitle: '22 Ayar · 1,75 gr Referans',
        buyText: `₺${formatTry(buy)}`,
        sellText: `₺${formatTry(sell)}`,
        query: 'ceyrek altin fiyatlari',
        keywords: ['çeyrek altın', 'altın', 'gram altın', 'kapalıçarşı'],
      };
    }
    case 'gumus': {
      const { buy, sell } = computeBuySell(markets.gramGumusTry, SPREAD_SILVER_GRAM);
      const onsPair = computeBuySell(markets.onsGumusUsd, SPREAD_METAL_SPOT);
      return {
        id,
        name: 'Gümüş (XAG)',
        subtitle: `Ons Alış $${formatUsd(onsPair.buy)} · Satış $${formatUsd(onsPair.sell)}`,
        buyText: `₺${formatTry(buy)}`,
        sellText: `₺${formatTry(sell)}`,
        query: 'gumus fiyatlari ons gram',
        keywords: ['gümüş', 'değerli metal', 'emtia', 'ons', 'xag'],
      };
    }
    case 'usd_try': {
      const { buy, sell } = computeBuySell(markets.usdTry, SPREAD_FX);
      return {
        id,
        name: 'ABD Doları (USD/TRY)',
        subtitle: 'Serbest Piyasa Döviz Kuru',
        buyText: `₺${formatTry(buy, 4)}`,
        sellText: `₺${formatTry(sell, 4)}`,
        query: 'dolar kuru usd try',
        keywords: ['dolar', 'usd', 'döviz', 'kur', 'merkez bankası', 'tcmb', 'fed'],
      };
    }
    case 'eur_try': {
      const { buy, sell } = computeBuySell(markets.eurTry, SPREAD_FX);
      return {
        id,
        name: 'Euro (EUR/TRY)',
        subtitle: 'Serbest Piyasa Döviz Kuru',
        buyText: `₺${formatTry(buy, 4)}`,
        sellText: `₺${formatTry(sell, 4)}`,
        query: 'euro kuru eur try',
        keywords: ['euro', 'ecb', 'avrupa merkez bankası', 'döviz', 'kur'],
      };
    }
    case 'gbp_try': {
      const { buy, sell } = computeBuySell(markets.gbpTry, SPREAD_FX);
      return {
        id,
        name: 'İngiliz Sterlini (GBP/TRY)',
        subtitle: 'Serbest Piyasa Döviz Kuru',
        buyText: `₺${formatTry(buy, 4)}`,
        sellText: `₺${formatTry(sell, 4)}`,
        query: 'ingiliz sterlini gbp try kuru',
        keywords: ['sterlin', 'gbp', 'ingiltere', 'döviz', 'kur'],
      };
    }
    case 'chf_try': {
      const { buy, sell } = computeBuySell(markets.chfTry, SPREAD_FX);
      return {
        id,
        name: 'İsviçre Frangı (CHF/TRY)',
        subtitle: 'Serbest Piyasa Döviz Kuru',
        buyText: `₺${formatTry(buy, 4)}`,
        sellText: `₺${formatTry(sell, 4)}`,
        query: 'isvicre frangi chf try kuru',
        keywords: ['frank', 'isviçre frangı', 'chf', 'döviz', 'kur'],
      };
    }
    case 'eur_usd': {
      const { buy, sell } = computeBuySell(markets.eurUsd, SPREAD_FX);
      return {
        id,
        name: 'Euro / Dolar Paritesi (EUR/USD)',
        subtitle: 'Küresel Parite Piyasası',
        buyText: `$${formatTry(buy, 4)}`,
        sellText: `$${formatTry(sell, 4)}`,
        query: 'eur usd parite euro dolar',
        keywords: ['parite', 'eur/usd', 'euro', 'dolar', 'fed', 'ecb'],
      };
    }
    case 'bist100': {
      const price = markets.bist100?.price ?? 0;
      const { buy, sell } = computeBuySell(price, SPREAD_BIST);
      return {
        id,
        name: markets.bist100?.symbol || 'BIST 100',
        subtitle: markets.bist100?.name || 'Borsa İstanbul 100 Endeksi',
        buyText: `${formatTry(buy, 2)} ₺`,
        sellText: `${formatTry(sell, 2)} ₺`,
        query: 'borsa istanbul bist 100',
        keywords: ['bist', 'borsa istanbul', 'endeks', 'hisse'],
        changePercent: markets.bist100?.changePercent,
      };
    }
    case 'btc': {
      const { buy, sell } = computeBuySell(markets.btcUsd, SPREAD_CRYPTO);
      return {
        id,
        name: 'Bitcoin (BTC/USD)',
        subtitle: `≈ ₺${formatTry(markets.btcUsd * markets.usdTry, 0)}`,
        buyText: markets.btcUsd > 0 ? `$${formatUsd(buy, 2)}` : '—',
        sellText: markets.btcUsd > 0 ? `$${formatUsd(sell, 2)}` : '—',
        query: 'bitcoin btc kripto para',
        keywords: ['bitcoin', 'btc', 'kripto', 'etf'],
        changePercent: markets.btcChange24h,
      };
    }
    case 'eth': {
      const { buy, sell } = computeBuySell(markets.ethUsd, SPREAD_CRYPTO);
      return {
        id,
        name: 'Ethereum (ETH/USD)',
        subtitle: `≈ ₺${formatTry(markets.ethUsd * markets.usdTry, 0)}`,
        buyText: markets.ethUsd > 0 ? `$${formatUsd(buy, 2)}` : '—',
        sellText: markets.ethUsd > 0 ? `$${formatUsd(sell, 2)}` : '—',
        query: 'ethereum eth kripto para',
        keywords: ['ethereum', 'eth', 'kripto'],
        changePercent: markets.ethChange24h,
      };
    }
  }
}

export function buildBistStockCommodity(stock: BistQuote): CommodityTopicSelection {
  const { buy, sell } = computeBuySell(stock.price, SPREAD_BIST);
  const firstWord = stock.name.toLocaleLowerCase('tr-TR').split(' ')[0] || stock.symbol;
  return {
    id: `bist_${stock.symbol}`,
    name: `${stock.symbol} · ${stock.name}`,
    subtitle: 'Borsa İstanbul Hisse Senedi',
    buyText: `₺${formatTry(buy, 2)}`,
    sellText: `₺${formatTry(sell, 2)}`,
    query: `${stock.symbol} ${stock.name} hisse borsa`,
    keywords: [stock.symbol.toLocaleLowerCase('tr-TR'), firstWord, 'borsa istanbul', 'hisse'],
    changePercent: stock.changePercent,
  };
}
