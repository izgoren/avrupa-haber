export type AppTab = 'ozet' | 'haberler' | 'piyasalar' | 'vakitler';

export interface NewsItem {
  id: string;
  title: string;
  summary: string;
  source: string;
  region: string;
  regionLabel: string;
  link: string;
  publishedAt: string;
  imageUrl?: string;
}

export interface ArticleReaderContent {
  title: string;
  lead: string;
  imageUrl?: string;
  siteName?: string;
  publishedAt?: string;
  paragraphs: string[];
  domain: string;
}

export interface BistQuote {
  symbol: string;
  name: string;
  price: number;
  changePercent: number;
}

export interface MarketRates {
  onsAltinUsd: number;
  gramAltinUsd: number;
  gramAltinTry: number;
  ceyrekAltinTry: number;
  onsGumusUsd: number;
  gramGumusTry: number;
  usdTry: number;
  eurTry: number;
  gbpTry: number;
  chfTry: number;
  eurUsd: number;
  btcUsd: number;
  btcChange24h: number;
  ethUsd: number;
  ethChange24h: number;
  bist100: BistQuote | null;
  bistStocks: BistQuote[];
  updatedAt: string;
  source: string;
}

export interface PrayerTimings {
  Imsak: string;
  Sunrise: string;
  Dhuhr: string;
  Asr: string;
  Maghrib: string;
  Isha: string;
}

export interface PrayerTimesResponse {
  city: string;
  country: string;
  timezone: string;
  methodName: string;
  hijriDate: string;
  timings: PrayerTimings;
}

export interface RegionOption {
  id: string;
  label: string;
  group: 'genel' | 'avrupa' | 'dunya';
}
