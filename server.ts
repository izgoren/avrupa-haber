import dotenv from 'dotenv';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;

interface NewsItem {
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

interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

const newsCache = new Map<string, CacheEntry<NewsItem[]>>();
let marketsCache: CacheEntry<Record<string, unknown>> | null = null;
const prayerCache = new Map<string, CacheEntry<Record<string, unknown>>>();

const NEWS_TTL_MS = 3 * 60 * 1000;
const MARKETS_TTL_MS = 60 * 1000;
const PRAYER_TTL_MS = 30 * 60 * 1000;

const REGION_FEEDS: Record<string, { label: string; urls: string[] }> = {
  avrupa: {
    label: 'Avrupa',
    urls: [
      'https://tr.euronews.com/rss?level=theme&name=europe',
      'https://rss.dw.com/xml/rss-tur-all',
      'https://www.bing.com/news/search?q=Avrupa+Birli%C4%9Fi+g%C3%BCndem&format=rss&mkt=tr-TR',
    ],
  },
  dunya: {
    label: 'Dünya',
    urls: [
      'https://www.trthaber.com/dunya_articles.rss',
      'https://www.aa.com.tr/tr/rss/default?cat=dunya',
      'https://feeds.bbci.co.uk/turkce/rss.xml',
    ],
  },
  turkiye: {
    label: 'Türkiye',
    urls: [
      'https://www.trthaber.com/gundem_articles.rss',
      'https://www.aa.com.tr/tr/rss/default?cat=turkiye',
    ],
  },
  almanya: {
    label: 'Almanya',
    urls: ['https://www.bing.com/news/search?q=Almanya+g%C3%BCndem+haberleri&format=rss&mkt=tr-TR'],
  },
  fransa: {
    label: 'Fransa',
    urls: ['https://www.bing.com/news/search?q=Fransa+g%C3%BCndem+haberleri&format=rss&mkt=tr-TR'],
  },
  ingiltere: {
    label: 'İngiltere',
    urls: ['https://www.bing.com/news/search?q=%C4%B0ngiltere+g%C3%BCndem+haberleri&format=rss&mkt=tr-TR'],
  },
  hollanda: {
    label: 'Hollanda',
    urls: ['https://www.bing.com/news/search?q=Hollanda+g%C3%BCndem+haberleri&format=rss&mkt=tr-TR'],
  },
  avusturya: {
    label: 'Avusturya',
    urls: ['https://www.bing.com/news/search?q=Avusturya+g%C3%BCndem+haberleri&format=rss&mkt=tr-TR'],
  },
  belcika: {
    label: 'Belçika',
    urls: ['https://www.bing.com/news/search?q=Bel%C3%A7ika+g%C3%BCndem+haberleri&format=rss&mkt=tr-TR'],
  },
  isvicre: {
    label: 'İsviçre',
    urls: ['https://www.bing.com/news/search?q=%C4%B0svi%C3%A7re+g%C3%BCndem+haberleri&format=rss&mkt=tr-TR'],
  },
  italya: {
    label: 'İtalya',
    urls: ['https://www.bing.com/news/search?q=%C4%B0talya+g%C3%BCndem+haberleri&format=rss&mkt=tr-TR'],
  },
  ispanya: {
    label: 'İspanya',
    urls: ['https://www.bing.com/news/search?q=%C4%B0spanya+g%C3%BCndem+haberleri&format=rss&mkt=tr-TR'],
  },
  abd: {
    label: 'ABD',
    urls: ['https://www.bing.com/news/search?q=ABD+g%C3%BCndem+haberleri&format=rss&mkt=tr-TR'],
  },
};

const HIJRI_MONTHS_TR: Record<number, string> = {
  1: 'Muharrem',
  2: 'Safer',
  3: 'Rebiülevvel',
  4: 'Rebiülahir',
  5: 'Cemaziyelevvel',
  6: 'Cemaziyelahir',
  7: 'Recep',
  8: 'Şaban',
  9: 'Ramazan',
  10: 'Şevval',
  11: 'Zilkade',
  12: 'Zilhicce',
};

function decodeHtmlEntities(input: string): string {
  const named: Record<string, string> = {
    '&amp;': '&',
    '&lt;': '<',
    '&gt;': '>',
    '&quot;': '"',
    '&#39;': "'",
    '&apos;': "'",
    '&nbsp;': ' ',
    '&rsquo;': '’',
    '&lsquo;': '‘',
    '&ldquo;': '“',
    '&rdquo;': '”',
    '&mdash;': '—',
    '&ndash;': '–',
  };
  let out = input.replace(
    /&(amp|lt|gt|quot|#39|apos|nbsp|rsquo|lsquo|ldquo|rdquo|mdash|ndash);/gi,
    (m) => named[m.toLowerCase()] ?? m
  );
  out = out.replace(/&#(\d+);/g, (_, num) => {
    const code = Number(num);
    return Number.isFinite(code) && code > 0 ? String.fromCodePoint(code) : '';
  });
  out = out.replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
    const code = parseInt(hex, 16);
    return Number.isFinite(code) && code > 0 ? String.fromCodePoint(code) : '';
  });
  return out;
}

function stripCdata(raw: string): string {
  return raw.replace(/^<!\[CDATA\[([\s\S]*?)\]\]>$/i, '$1').trim();
}

function cleanText(raw: string): string {
  const withoutCdata = stripCdata(raw);
  const decoded = decodeHtmlEntities(withoutCdata);
  const withoutTags = decoded.replace(/<[^>]+>/g, ' ');
  return decodeHtmlEntities(withoutTags).replace(/\s+/g, ' ').trim();
}

function extractTag(block: string, tagName: string): string {
  const escaped = tagName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`<${escaped}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${escaped}>`, 'i');
  const match = block.match(regex);
  return match ? match[1].trim() : '';
}

function sanitizeHttpUrl(rawUrl: string): string {
  try {
    const decoded = decodeHtmlEntities(rawUrl.trim());
    const parsed = new URL(decoded);
    if (parsed.hostname.includes('bing.com') && parsed.pathname.includes('apiclick.aspx')) {
      const inner = parsed.searchParams.get('url');
      if (inner) {
        const innerParsed = new URL(inner);
        if (innerParsed.protocol === 'https:' || innerParsed.protocol === 'http:') {
          return innerParsed.toString();
        }
      }
    }
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return '';
  }
  return '';
}

function extractImageFromItem(block: string): string | undefined {
  const mediaMatch = block.match(/<(?:media:content|media:thumbnail|enclosure)[^>]+url=["']([^"']+)["']/i);
  if (mediaMatch) {
    const valid = sanitizeHttpUrl(mediaMatch[1]);
    if (valid) return valid;
  }
  const newsImg = cleanText(extractTag(block, 'News:Image'));
  if (newsImg) {
    const valid = sanitizeHttpUrl(newsImg.replace(/^http:\/\//i, 'https://'));
    if (valid) return valid;
  }
  const desc = stripCdata(extractTag(block, 'description'));
  const imgMatch = desc.match(/<img[^>]+src=["']([^"']+)["']/i);
  if (imgMatch) {
    const valid = sanitizeHttpUrl(imgMatch[1]);
    if (valid) return valid;
  }
  return undefined;
}

function parseRssXml(xml: string, regionKey: string, regionLabel: string, fallbackSource: string): NewsItem[] {
  const items: NewsItem[] = [];
  const itemMatches = xml.match(/<item\b[\s\S]*?<\/item>/gi) || [];

  for (let i = 0; i < itemMatches.length && items.length < 20; i++) {
    const block = itemMatches[i];
    const rawTitle = cleanText(extractTag(block, 'title'));
    const rawLink = stripCdata(extractTag(block, 'link'));
    const link = sanitizeHttpUrl(rawLink);
    if (!rawTitle || !link) continue;

    // Skip generic category hub titles like "Almanya Haberleri"
    if (
      rawTitle.length < 20 ||
      rawTitle.toLowerCase() === `${regionLabel.toLowerCase()} haberleri`
    ) {
      continue;
    }

    const rawSource =
      cleanText(extractTag(block, 'News:Source')) ||
      cleanText(extractTag(block, 'source'));
    let title = rawTitle;
    let source = rawSource || fallbackSource;

    if (rawTitle.includes(' - ')) {
      const lastDash = rawTitle.lastIndexOf(' - ');
      const candidateSource = rawTitle.slice(lastDash + 3).trim();
      const candidateTitle = rawTitle.slice(0, lastDash).trim();
      if (candidateTitle.length > 15 && candidateSource.length > 1 && candidateSource.length < 45) {
        title = candidateTitle;
        if (!rawSource) source = candidateSource;
      }
    }

    const rawDesc = extractTag(block, 'description');
    let summary = cleanText(rawDesc);

    const normalizedTitle = title.toLowerCase();
    if (summary.toLowerCase().startsWith(normalizedTitle)) {
      summary = summary.slice(title.length).replace(/^[\s\-–·:]+/, '').trim();
    }
    if (summary === source || summary.length < 24) {
      summary = `${regionLabel} gündeminden öne çıkan gelişme. ${source} tarafından aktarılan haberin detayları için kaynağı inceleyebilirsiniz.`;
    } else if (summary.length > 260) {
      const cut = summary.slice(0, 255);
      const lastSpace = cut.lastIndexOf(' ');
      summary = `${lastSpace > 180 ? cut.slice(0, lastSpace) : cut}...`;
    }

    const rawPubDate = cleanText(extractTag(block, 'pubDate'));
    const parsedDate = rawPubDate ? new Date(rawPubDate) : new Date();
    const publishedAt = Number.isNaN(parsedDate.getTime()) ? new Date().toISOString() : parsedDate.toISOString();

    const imageUrl = extractImageFromItem(block);
    const id = `${regionKey}-${Buffer.from(link).toString('base64url').slice(0, 14)}`;

    items.push({
      id,
      title,
      summary,
      source,
      region: regionKey,
      regionLabel,
      link,
      publishedAt,
      imageUrl,
    });
  }

  return items;
}

function inferFallbackSource(url: string): string {
  if (url.includes('euronews')) return 'Euronews Türkçe';
  if (url.includes('trthaber')) return 'TRT Haber';
  if (url.includes('aa.com.tr')) return 'Anadolu Ajansı';
  if (url.includes('dw.com')) return 'DW Türkçe';
  if (url.includes('bbci.co.uk')) return 'BBC Türkçe';
  return 'Gündem';
}

async function fetchRegionNews(regionKey: string): Promise<NewsItem[]> {
  const safeKey = Object.prototype.hasOwnProperty.call(REGION_FEEDS, regionKey) ? regionKey : 'avrupa';
  const cached = newsCache.get(safeKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  const config = REGION_FEEDS[safeKey];
  const results = await Promise.allSettled(
    config.urls.map(async (feedUrl) => {
      const resp = await fetch(feedUrl, {
        headers: {
          'User-Agent': 'AvrupaPusula/1.0 (+https://avrupapusula.local)',
          Accept: 'application/rss+xml, application/xml, text/xml',
        },
        signal: AbortSignal.timeout(5500),
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const xml = await resp.text();
      return parseRssXml(xml, safeKey, config.label, inferFallbackSource(feedUrl));
    })
  );

  const merged: NewsItem[] = [];
  const seenTitles = new Set<string>();

  for (const r of results) {
    if (r.status === 'fulfilled') {
      for (const item of r.value) {
        const key = item.title.toLowerCase().slice(0, 60);
        if (!seenTitles.has(key)) {
          seenTitles.add(key);
          merged.push(item);
        }
      }
    }
  }

  merged.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
  const sliced = merged.slice(0, 20);

  if (sliced.length > 0) {
    newsCache.set(safeKey, { data: sliced, expiresAt: Date.now() + NEWS_TTL_MS });
    return sliced;
  }

  if (cached) return cached.data;
  return [];
}

interface BistQuote {
  symbol: string;
  name: string;
  price: number;
  changePercent: number;
}

const BIST_SYMBOLS: { ticker: string; symbol: string; name: string }[] = [
  { ticker: 'XU100.IS', symbol: 'BIST 100', name: 'Borsa İstanbul 100 Endeksi' },
  { ticker: 'THYAO.IS', symbol: 'THYAO', name: 'Türk Hava Yolları' },
  { ticker: 'ASELS.IS', symbol: 'ASELS', name: 'Aselsan' },
  { ticker: 'GARAN.IS', symbol: 'GARAN', name: 'Garanti BBVA' },
  { ticker: 'AKBNK.IS', symbol: 'AKBNK', name: 'Akbank' },
  { ticker: 'KCHOL.IS', symbol: 'KCHOL', name: 'Koç Holding' },
  { ticker: 'TUPRS.IS', symbol: 'TUPRS', name: 'Tüpraş' },
];

async function fetchYahooQuote(ticker: string, symbol: string, name: string): Promise<BistQuote | null> {
  try {
    const resp = await fetch(
      `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(ticker)}?interval=1d&range=2d`,
      {
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; AvrupaPusula/1.0)',
          Accept: 'application/json',
        },
        signal: AbortSignal.timeout(4500),
      }
    );
    if (!resp.ok) return null;
    const json = (await resp.json()) as {
      chart?: {
        result?: Array<{
          meta?: {
            regularMarketPrice?: number;
            chartPreviousClose?: number;
            previousClose?: number;
          };
        }>;
      };
    };
    const meta = json.chart?.result?.[0]?.meta;
    const price = Number(meta?.regularMarketPrice);
    const prev = Number(meta?.chartPreviousClose ?? meta?.previousClose);
    if (!Number.isFinite(price) || price <= 0) return null;
    const changePercent =
      Number.isFinite(prev) && prev > 0 ? ((price - prev) / prev) * 100 : 0;
    return { symbol, name, price, changePercent };
  } catch {
    return null;
  }
}

async function fetchCryptoUsd(): Promise<{
  btcUsd: number;
  btcChange24h: number;
  ethUsd: number;
  ethChange24h: number;
}> {
  try {
    const cgRes = await fetch(
      'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum&vs_currencies=usd&include_24hr_change=true',
      { signal: AbortSignal.timeout(4500) }
    );
    if (cgRes.ok) {
      const cg = (await cgRes.json()) as {
        bitcoin?: { usd?: number; usd_24h_change?: number };
        ethereum?: { usd?: number; usd_24h_change?: number };
      };
      const btcUsd = Number(cg.bitcoin?.usd) || 0;
      const ethUsd = Number(cg.ethereum?.usd) || 0;
      if (btcUsd > 0 && ethUsd > 0) {
        return {
          btcUsd,
          btcChange24h: Number(cg.bitcoin?.usd_24h_change) || 0,
          ethUsd,
          ethChange24h: Number(cg.ethereum?.usd_24h_change) || 0,
        };
      }
    }
  } catch {
    // fallback below
  }

  const [btcRes, ethRes] = await Promise.allSettled([
    fetch('https://api.gold-api.com/price/BTC', { signal: AbortSignal.timeout(4000) }),
    fetch('https://api.gold-api.com/price/ETH', { signal: AbortSignal.timeout(4000) }),
  ]);

  let btcUsd = 0;
  let ethUsd = 0;
  if (btcRes.status === 'fulfilled' && btcRes.value.ok) {
    const j = (await btcRes.value.json()) as { price?: number };
    btcUsd = Number(j.price) || 0;
  }
  if (ethRes.status === 'fulfilled' && ethRes.value.ok) {
    const j = (await ethRes.value.json()) as { price?: number };
    ethUsd = Number(j.price) || 0;
  }
  return { btcUsd, btcChange24h: 0, ethUsd, ethChange24h: 0 };
}

async function fetchMarketsData() {
  if (marketsCache && marketsCache.expiresAt > Date.now()) {
    return marketsCache.data;
  }

  try {
    const [fxRes, xauRes, xagRes, cryptoData, ...bistResults] = await Promise.all([
      fetch('https://open.er-api.com/v6/latest/USD', { signal: AbortSignal.timeout(5000) }),
      fetch('https://api.gold-api.com/price/XAU', { signal: AbortSignal.timeout(5000) }),
      fetch('https://api.gold-api.com/price/XAG', { signal: AbortSignal.timeout(5000) }),
      fetchCryptoUsd(),
      ...BIST_SYMBOLS.map((b) => fetchYahooQuote(b.ticker, b.symbol, b.name)),
    ]);

    if (!fxRes.ok || !xauRes.ok) {
      throw new Error('Market API error');
    }

    const fxJson = (await fxRes.json()) as {
      rates?: Record<string, number>;
      time_last_update_utc?: string;
    };
    const xauJson = (await xauRes.json()) as { price?: number; updatedAt?: string };
    const xagJson = xagRes.ok
      ? ((await xagRes.json()) as { price?: number; updatedAt?: string })
      : { price: 0 };

    const rates = fxJson.rates ?? {};
    const usdTry = Number(rates.TRY);
    const usdPerEur = Number(rates.EUR);
    const usdPerGbp = Number(rates.GBP);
    const usdPerChf = Number(rates.CHF);
    const onsAltinUsd = Number(xauJson.price);
    const onsGumusUsd = Number(xagJson.price) || 0;

    if (!Number.isFinite(usdTry) || !Number.isFinite(onsAltinUsd) || usdTry <= 0 || onsAltinUsd <= 0) {
      throw new Error('Invalid market values');
    }

    const GRAMS_PER_TROY_OUNCE = 31.1034768;
    const eurTry = usdPerEur > 0 ? usdTry / usdPerEur : 0;
    const gbpTry = usdPerGbp > 0 ? usdTry / usdPerGbp : 0;
    const chfTry = usdPerChf > 0 ? usdTry / usdPerChf : 0;
    const eurUsd = usdPerEur > 0 ? 1 / usdPerEur : 0;
    const gramAltinUsd = onsAltinUsd / GRAMS_PER_TROY_OUNCE;
    const gramAltinTry = gramAltinUsd * usdTry;
    const ceyrekAltinTry = gramAltinTry * 1.635;
    const gramGumusTry = onsGumusUsd > 0 ? (onsGumusUsd / GRAMS_PER_TROY_OUNCE) * usdTry : 0;

    const validBist = bistResults.filter((item): item is BistQuote => item !== null);
    const bist100 = validBist.find((b) => b.symbol === 'BIST 100') ?? null;
    const bistStocks = validBist.filter((b) => b.symbol !== 'BIST 100');

    const payload = {
      onsAltinUsd,
      gramAltinUsd,
      gramAltinTry,
      ceyrekAltinTry,
      onsGumusUsd,
      gramGumusTry,
      usdTry,
      eurTry,
      gbpTry,
      chfTry,
      eurUsd,
      btcUsd: cryptoData.btcUsd,
      btcChange24h: cryptoData.btcChange24h,
      ethUsd: cryptoData.ethUsd,
      ethChange24h: cryptoData.ethChange24h,
      bist100,
      bistStocks,
      updatedAt: xauJson.updatedAt || new Date().toISOString(),
      source: 'ExchangeRate-API, Gold-API, CoinGecko & BIST',
    };

    marketsCache = { data: payload, expiresAt: Date.now() + MARKETS_TTL_MS };
    return payload;
  } catch (err) {
    if (marketsCache) {
      return marketsCache.data;
    }
    throw err;
  }
}

function sanitizeLocationName(raw: unknown, fallback: string): string {
  if (typeof raw !== 'string') return fallback;
  const cleaned = raw.trim().replace(/[^\p{L}\p{N}\s\-']/gu, '').slice(0, 60);
  return cleaned.length > 0 ? cleaned : fallback;
}

async function fetchPrayerTimes(params: {
  city?: string;
  country?: string;
  lat?: number;
  lng?: number;
}) {
  const hasCoords =
    typeof params.lat === 'number' &&
    typeof params.lng === 'number' &&
    Number.isFinite(params.lat) &&
    Number.isFinite(params.lng) &&
    params.lat >= -90 &&
    params.lat <= 90 &&
    params.lng >= -180 &&
    params.lng <= 180;

  const city = sanitizeLocationName(params.city, 'Istanbul');
  const country = sanitizeLocationName(params.country, 'Turkey');
  const cacheKey = hasCoords
    ? `coords:${params.lat!.toFixed(2)},${params.lng!.toFixed(2)}`
    : `city:${city.toLowerCase()}:${country.toLowerCase()}`;

  const cached = prayerCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  const endpoint = hasCoords
    ? `https://api.aladhan.com/v1/timings?latitude=${encodeURIComponent(params.lat!.toFixed(4))}&longitude=${encodeURIComponent(params.lng!.toFixed(4))}&method=13`
    : `https://api.aladhan.com/v1/timingsByCity?city=${encodeURIComponent(city)}&country=${encodeURIComponent(country)}&method=13`;

  const resp = await fetch(endpoint, { signal: AbortSignal.timeout(5500) });
  if (!resp.ok) {
    throw new Error(`Aladhan HTTP ${resp.status}`);
  }

  const json = (await resp.json()) as {
    code?: number;
    data?: {
      timings: Record<string, string>;
      date: {
        readable: string;
        hijri: {
          day: string;
          year: string;
          month: { number: number; en: string };
        };
      };
      meta: {
        timezone: string;
        method?: { name?: string };
      };
    };
  };

  if (json.code !== 200 || !json.data) {
    throw new Error('Aladhan invalid payload');
  }

  const { timings, date, meta } = json.data;
  const cleanTime = (t: string | undefined) => (t ? t.replace(/\s*\([^)]*\)/g, '').trim() : '--:--');

  const hijriMonthTr = HIJRI_MONTHS_TR[date.hijri.month.number] || date.hijri.month.en;
  const hijriDateTr = `${Number(date.hijri.day)} ${hijriMonthTr} ${date.hijri.year}`;

  const payload = {
    city: hasCoords ? 'Mevcut Konum' : city,
    country: hasCoords ? '' : country,
    timezone: meta.timezone || 'Europe/Istanbul',
    methodName: 'Diyanet İşleri Başkanlığı',
    hijriDate: hijriDateTr,
    timings: {
      Imsak: cleanTime(timings.Imsak || timings.Fajr),
      Sunrise: cleanTime(timings.Sunrise),
      Dhuhr: cleanTime(timings.Dhuhr),
      Asr: cleanTime(timings.Asr),
      Maghrib: cleanTime(timings.Maghrib),
      Isha: cleanTime(timings.Isha),
    },
  };

  prayerCache.set(cacheKey, { data: payload, expiresAt: Date.now() + PRAYER_TTL_MS });
  return payload;
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.get('/api/news', async (req: Request, res: Response) => {
    try {
      const regionParam = typeof req.query.region === 'string' ? req.query.region.toLowerCase() : 'avrupa';
      const safeRegion = Object.prototype.hasOwnProperty.call(REGION_FEEDS, regionParam)
        ? regionParam
        : 'avrupa';
      const items = await fetchRegionNews(safeRegion);
      res.json({
        region: safeRegion,
        label: REGION_FEEDS[safeRegion].label,
        items,
        updatedAt: new Date().toISOString(),
      });
    } catch {
      res.status(502).json({ error: 'Haber akışına şu anda ulaşılamıyor.' });
    }
  });

  app.get('/api/news/overview', async (_req: Request, res: Response) => {
    try {
      const featuredRegions = ['avrupa', 'turkiye', 'almanya', 'fransa', 'ingiltere', 'hollanda', 'italya'];
      const results = await Promise.all(
        featuredRegions.map(async (region) => ({
          region,
          label: REGION_FEEDS[region].label,
          items: await fetchRegionNews(region),
        }))
      );

      const europeItems = results.find((r) => r.region === 'avrupa')?.items ?? [];
      const countryHighlights = results
        .filter((r) => r.region !== 'avrupa')
        .flatMap((r) => r.items.slice(0, 2));

      res.json({
        europeItems: europeItems.slice(0, 6),
        countryHighlights,
        updatedAt: new Date().toISOString(),
      });
    } catch {
      res.status(502).json({ error: 'Özet haberler yüklenemedi.' });
    }
  });

  app.get('/api/markets', async (_req: Request, res: Response) => {
    try {
      const data = await fetchMarketsData();
      res.json(data);
    } catch {
      res.status(502).json({ error: 'Piyasa verileri şu anda alınamıyor.' });
    }
  });

  app.get('/api/prayer-times', async (req: Request, res: Response) => {
    try {
      const latRaw = typeof req.query.lat === 'string' ? Number(req.query.lat) : undefined;
      const lngRaw = typeof req.query.lng === 'string' ? Number(req.query.lng) : undefined;
      const city = typeof req.query.city === 'string' ? req.query.city : undefined;
      const country = typeof req.query.country === 'string' ? req.query.country : undefined;

      const data = await fetchPrayerTimes({ city, country, lat: latRaw, lng: lngRaw });
      res.json(data);
    } catch {
      res.status(502).json({ error: 'Namaz vakitleri şu anda alınamıyor.' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Avrupa Pusula sunucusu http://0.0.0.0:${PORT} adresinde çalışıyor`);
  });
}

startServer();
