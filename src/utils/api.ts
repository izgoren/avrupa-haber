import type {
  BistQuote,
  BursaEventItem,
  BursaPulseData,
  BursaWeather,
  MarketRates,
  NewsItem,
  PrayerTimesResponse,
  UsNewsTopic,
  UsRegionalNewsItem,
  UsRegionId,
} from '../types';

const RAW_API_BASE = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');
const API_BASE =
  RAW_API_BASE && !/^https?:\/\//i.test(RAW_API_BASE)
    ? `https://${RAW_API_BASE}`
    : RAW_API_BASE;

export function apiUrl(path: string): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return API_BASE ? `${API_BASE}${normalizedPath}` : normalizedPath;
}

async function fetchWithTimeout(
  input: RequestInfo | URL,
  init: RequestInit = {},
  timeoutMs = 10000
): Promise<Response> {
  const controller = new AbortController();
  const timer = globalThis.setTimeout(() => {
    controller.abort();
  }, timeoutMs);
  try {
    return await fetch(input, {
      ...init,
      signal: controller.signal,
    });
  } finally {
    globalThis.clearTimeout(timer);
  }
}

export async function fetchApiJson<T>(path: string, timeoutMs = 10000): Promise<T> {
  const controller = new AbortController();
  const timer = globalThis.setTimeout(() => {
    controller.abort();
  }, timeoutMs);
  try {
    const res = await fetch(apiUrl(path), {
      signal: controller.signal,
      cache: path.includes('refresh=1') ? 'no-store' : 'default',
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      throw new Error('Non-JSON response');
    }
    return (await res.json()) as T;
  } finally {
    globalThis.clearTimeout(timer);
  }
}

interface CacheBucket<T> {
  data: T;
  fetchedAt: number;
}

const memoryCache = new Map<string, CacheBucket<unknown>>();

function readCached<T>(key: string, maxAgeMs: number, allowStale = false): T | null {
  const mem = memoryCache.get(key) as CacheBucket<T> | undefined;
  if (mem && (allowStale || Date.now() - mem.fetchedAt < maxAgeMs)) {
    return mem.data;
  }
  if (typeof window !== 'undefined') {
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw) as CacheBucket<T>;
        if (parsed?.data && (allowStale || Date.now() - parsed.fetchedAt < maxAgeMs)) {
          memoryCache.set(key, parsed);
          return parsed.data;
        }
      }
    } catch {
      // ignore storage errors
    }
  }
  return null;
}

function writeCached<T>(key: string, data: T): void {
  const bucket: CacheBucket<T> = { data, fetchedAt: Date.now() };
  memoryCache.set(key, bucket);
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(key, JSON.stringify(bucket));
    } catch {
      // ignore storage quota errors
    }
  }
}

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

export async function fetchPrayerTimesDirect(
  coords: { lat: number; lng: number } | null
): Promise<PrayerTimesResponse> {
  const cacheKey = coords
    ? `pusula_fb_prayer_${coords.lat.toFixed(2)}_${coords.lng.toFixed(2)}`
    : 'pusula_fb_prayer_bursa';

  const endpoint = coords
    ? `https://api.aladhan.com/v1/timings?latitude=${encodeURIComponent(
        coords.lat.toFixed(4)
      )}&longitude=${encodeURIComponent(coords.lng.toFixed(4))}&method=13`
    : 'https://api.aladhan.com/v1/timingsByCity?city=Bursa&country=Turkey&method=13';

  try {
    const resp = await fetchWithTimeout(endpoint, {}, 8000);
    if (!resp.ok) {
      throw new Error(`Aladhan HTTP ${resp.status}`);
    }

    const json = (await resp.json()) as {
      code?: number;
      data?: {
        timings: Record<string, string>;
        date: {
          hijri: {
            day: string;
            year: string;
            month: { number: number; en: string };
          };
        };
        meta: {
          timezone: string;
        };
      };
    };

    if (json.code !== 200 || !json.data) {
      throw new Error('Aladhan invalid payload');
    }

    const { timings, date, meta } = json.data;
    const cleanTime = (t: string | undefined) =>
      t ? t.replace(/\s*\([^)]*\)/g, '').trim() : '--:--';
    const hijriMonthTr = HIJRI_MONTHS_TR[date.hijri.month.number] || date.hijri.month.en;

    const result: PrayerTimesResponse = {
      city: coords ? 'Mevcut Konum' : 'Bursa',
      country: coords ? '' : 'Türkiye',
      timezone: meta.timezone || 'Europe/Istanbul',
      methodName: 'Diyanet İşleri Başkanlığı',
      hijriDate: `${Number(date.hijri.day)} ${hijriMonthTr} ${date.hijri.year}`,
      timings: {
        Imsak: cleanTime(timings.Imsak || timings.Fajr),
        Sunrise: cleanTime(timings.Sunrise),
        Dhuhr: cleanTime(timings.Dhuhr),
        Asr: cleanTime(timings.Asr),
        Maghrib: cleanTime(timings.Maghrib),
        Isha: cleanTime(timings.Isha),
      },
    };
    writeCached(cacheKey, result);
    return result;
  } catch (err) {
    const stale = readCached<PrayerTimesResponse>(cacheKey, 0, true);
    if (stale) return stale;
    throw err;
  }
}

const CLIENT_BIST_SYMBOLS: Array<{ tvTicker: string; symbol: string; name: string }> = [
  { tvTicker: 'BIST:XU100', symbol: 'BIST 100', name: 'Borsa İstanbul 100 Endeksi' },
  { tvTicker: 'BIST:THYAO', symbol: 'THYAO', name: 'Türk Hava Yolları' },
  { tvTicker: 'BIST:ASELS', symbol: 'ASELS', name: 'Aselsan' },
  { tvTicker: 'BIST:GARAN', symbol: 'GARAN', name: 'Garanti BBVA' },
  { tvTicker: 'BIST:AKBNK', symbol: 'AKBNK', name: 'Akbank' },
  { tvTicker: 'BIST:KCHOL', symbol: 'KCHOL', name: 'Koç Holding' },
  { tvTicker: 'BIST:TUPRS', symbol: 'TUPRS', name: 'Tüpraş' },
];

const BIST_FALLBACK_CACHE_KEY = 'pusula_fb_bist_v1';

export interface BistSnapshotBundle {
  bist100: BistQuote | null;
  bistStocks: BistQuote[];
  updatedAt: string;
}

export async function fetchBistDirect(): Promise<BistSnapshotBundle> {
  try {
    // Use Content-Type: text/plain so browsers send a CORS simple POST without preflight rejection
    const resp = await fetchWithTimeout(
      'https://scanner.tradingview.com/turkey/scan',
      {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify({
          symbols: { tickers: CLIENT_BIST_SYMBOLS.map((b) => b.tvTicker) },
          columns: ['name', 'close', 'change'],
        }),
        cache: 'no-store',
      },
      7500
    );

    if (resp.ok) {
      const json = (await resp.json()) as {
        data?: Array<{ s?: string; d?: [string?, number?, number?] }>;
      };
      const rows = Array.isArray(json.data) ? json.data : [];
      const rowByTicker = new Map<string, [string?, number?, number?]>();
      for (const row of rows) {
        if (row.s && Array.isArray(row.d)) {
          rowByTicker.set(row.s, row.d);
        }
      }

      const quotes: BistQuote[] = [];
      for (const meta of CLIENT_BIST_SYMBOLS) {
        const vals = rowByTicker.get(meta.tvTicker);
        const price = Number(vals?.[1]);
        const changePercent = Number(vals?.[2]);
        if (Number.isFinite(price) && price > 0) {
          quotes.push({
            symbol: meta.symbol,
            name: meta.name,
            price,
            changePercent: Number.isFinite(changePercent) ? changePercent : 0,
          });
        }
      }

      if (quotes.length > 0) {
        const bundle: BistSnapshotBundle = {
          bist100: quotes.find((q) => q.symbol === 'BIST 100') ?? null,
          bistStocks: quotes.filter((q) => q.symbol !== 'BIST 100'),
          updatedAt: new Date().toISOString(),
        };
        writeCached(BIST_FALLBACK_CACHE_KEY, bundle);
        return bundle;
      }
    }
  } catch {
    // fall back to last known BIST snapshot below
  }

  const staleBist = readCached<BistSnapshotBundle>(BIST_FALLBACK_CACHE_KEY, 0, true);
  if (staleBist) return staleBist;
  return { bist100: null, bistStocks: [], updatedAt: new Date().toISOString() };
}

export async function fetchMarketsDirect(force = false): Promise<MarketRates> {
  const cacheKey = 'pusula_fb_markets_v2';
  if (force) {
    memoryCache.delete(cacheKey);
  } else {
    const fresh = readCached<MarketRates>(cacheKey, 45 * 1000);
    if (fresh && (fresh.bist100 || fresh.bistStocks.length > 0)) return fresh;
  }

  try {
    const fetchCrypto = async () => {
      try {
        const cgRes = await fetchWithTimeout(
          'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum&vs_currencies=usd&include_24hr_change=true',
          {},
          6500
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
        // fall back to gold-api below
      }

      const [btcRes, ethRes] = await Promise.allSettled([
        fetchWithTimeout('https://api.gold-api.com/price/BTC', {}, 6000),
        fetchWithTimeout('https://api.gold-api.com/price/ETH', {}, 6000),
      ]);
      const btcUsd =
        btcRes.status === 'fulfilled' && btcRes.value.ok
          ? Number(((await btcRes.value.json()) as { price?: number }).price) || 0
          : 0;
      const ethUsd =
        ethRes.status === 'fulfilled' && ethRes.value.ok
          ? Number(((await ethRes.value.json()) as { price?: number }).price) || 0
          : 0;
      return { btcUsd, btcChange24h: 0, ethUsd, ethChange24h: 0 };
    };

    const [fxResult, xauResult, xagResult, cryptoResult, bistResult] = await Promise.allSettled([
      fetchWithTimeout('https://open.er-api.com/v6/latest/USD', {}, 7500),
      fetchWithTimeout('https://api.gold-api.com/price/XAU', {}, 7500),
      fetchWithTimeout('https://api.gold-api.com/price/XAG', {}, 7500),
      fetchCrypto(),
      fetchBistDirect(),
    ]);

    if (
      fxResult.status !== 'fulfilled' ||
      !fxResult.value.ok ||
      xauResult.status !== 'fulfilled' ||
      !xauResult.value.ok
    ) {
      throw new Error('Market API error');
    }

    const fxJson = (await fxResult.value.json()) as { rates?: Record<string, number> };
    const xauJson = (await xauResult.value.json()) as { price?: number; updatedAt?: string };
    const xagJson =
      xagResult.status === 'fulfilled' && xagResult.value.ok
        ? ((await xagResult.value.json()) as { price?: number })
        : { price: 0 };
    const crypto =
      cryptoResult.status === 'fulfilled'
        ? cryptoResult.value
        : { btcUsd: 0, btcChange24h: 0, ethUsd: 0, ethChange24h: 0 };
    const bist =
      bistResult.status === 'fulfilled'
        ? bistResult.value
        : { bist100: null, bistStocks: [] };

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

    const payload: MarketRates = {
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
      btcUsd: crypto.btcUsd,
      btcChange24h: crypto.btcChange24h,
      ethUsd: crypto.ethUsd,
      ethChange24h: crypto.ethChange24h,
      bist100: bist.bist100,
      bistStocks: bist.bistStocks,
      updatedAt: xauJson.updatedAt || new Date().toISOString(),
      source: 'ExchangeRate-API, Gold-API, CoinGecko & BIST',
    };

    writeCached(cacheKey, payload);
    return payload;
  } catch (err) {
    const stale = readCached<MarketRates>(cacheKey, 0, true);
    if (stale) return stale;
    throw err;
  }
}

interface Rss2JsonResponse {
  status?: string;
  items?: Array<{
    title?: string;
    pubDate?: string;
    link?: string;
    guid?: string;
    thumbnail?: string;
    description?: string;
    content?: string;
    enclosure?: { link?: string; thumbnail?: string };
  }>;
}

function stripHtmlTags(raw: string): string {
  return raw
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<\/(?:p|div|li|br|h[1-6])>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

const CLIENT_BAD_IMAGE_PATTERN =
  /(?:loader|preloader|spinner|placeholder|no[-_]?image|noimage|default[-_]?(?:img|image|thumb|post|share|og|haber)|haber[-_]?default|og[-_]?default|share[-_]?image|apple-touch-icon|favicon|sprite|blank\.|spacer\.|1x1|pixel\.|cw150h84|cw1\d{2}h\d{2}|\/logo(?:[._/?-]|$)|site[-_]?logo|brand[-_]?logo|aa[-_]?logo|trt[-_]?logo|ntv[-_]?logo|bbc[-_]?news[-_]?logo|euronews[-_]?logo|dw[-_]?logo|static\.euronews\.com\/website|images\.euronews\.com\/websites|gstatic\.com\/news|lh3\.googleusercontent\.com\/J6_coFbogxhRI9iM864NL_liGXvsQp2AupsKei7z0cNNfDvGUmWUy20nuUhkREQyrpY4bEeIBuc)/i;

function sanitizeClientImageUrl(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim().replace(/&amp;/gi, '&');
  if (!/^https?:\/\//i.test(trimmed)) return undefined;
  const lower = trimmed.toLowerCase();
  if (lower.endsWith('.svg') || lower.includes('.svg?') || CLIENT_BAD_IMAGE_PATTERN.test(lower)) {
    return undefined;
  }
  return trimmed.replace(/^http:\/\//i, 'https://');
}

function extractImgFromHtml(html: string): string | undefined {
  const match = html.match(/<img[^>]+(?:data-src|src)=["'](https?:\/\/[^"']+)["']/i);
  return sanitizeClientImageUrl(match?.[1]);
}

function makeClientItemId(prefix: string, input: string): string {
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    hash = (hash * 31 + input.charCodeAt(i)) >>> 0;
  }
  return `${prefix}-${hash.toString(36)}`;
}

interface DirectRssFeedConfig {
  url: string;
  source: string;
  region: string;
  regionLabel: string;
}

function extractImageFromXmlNode(node: Element, rawHtml: string): string | undefined {
  const children = Array.from(node.getElementsByTagName('*'));
  for (const el of children) {
    const tag = (el.localName || el.nodeName || '').toLowerCase();
    if (tag === 'content' || tag === 'thumbnail' || tag === 'enclosure') {
      const medium = (el.getAttribute('medium') || '').toLowerCase();
      const type = (el.getAttribute('type') || '').toLowerCase();
      if (medium && medium !== 'image') continue;
      if (type && !type.startsWith('image/') && tag === 'enclosure') continue;
      const candidate = sanitizeClientImageUrl(
        el.getAttribute('url') || el.getAttribute('href') || el.getAttribute('src') || undefined
      );
      if (candidate) return candidate;
    }
    if (tag === 'image' || tag === 'img' || tag === 'imageurl' || tag === 'photo') {
      const candidate = sanitizeClientImageUrl(
        el.getAttribute('url') || el.getAttribute('src') || el.textContent || undefined
      );
      if (candidate) return candidate;
    }
  }
  return extractImgFromHtml(rawHtml);
}

function parseRssXmlDirect(xmlText: string, config: DirectRssFeedConfig): NewsItem[] {
  if (typeof DOMParser === 'undefined' || !xmlText || !xmlText.includes('<')) return [];
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(xmlText, 'text/xml');
    if (doc.querySelector('parsererror')) return [];

    const rawNodes = Array.from(doc.querySelectorAll('item, entry'));
    if (rawNodes.length === 0) return [];

    const items: NewsItem[] = [];
    for (const node of rawNodes) {
      const title = stripHtmlTags(node.querySelector('title')?.textContent || '');
      const linkEl = node.querySelector('link');
      const link = (
        linkEl?.getAttribute('href') ||
        linkEl?.textContent ||
        node.querySelector('guid')?.textContent ||
        ''
      ).trim();

      if (!title || !/^https?:\/\//i.test(link)) continue;

      const rawDesc =
        node.querySelector('description')?.textContent ||
        node.querySelector('summary')?.textContent ||
        '';
      const encodedEl = Array.from(node.getElementsByTagName('*')).find(
        (el) => (el.localName || '').toLowerCase() === 'encoded'
      );
      const rawContent = encodedEl?.textContent || node.querySelector('content')?.textContent || '';
      const combinedHtml = `${rawContent} ${rawDesc}`;

      const descText = stripHtmlTags(rawDesc);
      const contentText = stripHtmlTags(rawContent);
      const bodyText =
        contentText.length > descText.length + 30
          ? descText.length > 35 && !contentText.toLowerCase().startsWith(descText.slice(0, 35).toLowerCase())
            ? `${descText}\n\n${contentText}`
            : contentText
          : descText || contentText;
      const summary = bodyText.slice(0, 1500) || title;
      const imageUrl = extractImageFromXmlNode(node, combinedHtml);

      const dateStr =
        node.querySelector('pubDate')?.textContent ||
        node.querySelector('published')?.textContent ||
        node.querySelector('updated')?.textContent ||
        '';
      const parsedDate = dateStr ? new Date(dateStr.trim()) : new Date();
      const publishedAt = Number.isNaN(parsedDate.getTime())
        ? new Date().toISOString()
        : parsedDate.toISOString();

      items.push({
        id: makeClientItemId(config.region, link),
        title,
        summary,
        source: config.source,
        region: config.region,
        regionLabel: config.regionLabel,
        link,
        publishedAt,
        imageUrl,
      });
    }

    return stripRepeatedFeedImages(items);
  } catch {
    return [];
  }
}

function stripRepeatedFeedImages(items: NewsItem[]): NewsItem[] {
  // Strip generic sitewide fallback logos repeated identically across 2+ different stories
  const imgCounts = new Map<string, number>();
  for (const item of items) {
    if (item.imageUrl) {
      imgCounts.set(item.imageUrl, (imgCounts.get(item.imageUrl) ?? 0) + 1);
    }
  }
  return items.map((item) =>
    item.imageUrl && (imgCounts.get(item.imageUrl) ?? 0) >= 2
      ? { ...item, imageUrl: undefined }
      : item
  );
}

async function fetchRssViaRawXmlProxy(config: DirectRssFeedConfig): Promise<NewsItem[]> {
  const proxies = [
    `https://api.allorigins.win/raw?url=${encodeURIComponent(config.url)}`,
    `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(config.url)}`,
  ];

  for (const endpoint of proxies) {
    try {
      const resp = await fetchWithTimeout(endpoint, { cache: 'no-store' }, 3800);
      if (!resp.ok) continue;
      const xml = await resp.text();
      const parsed = parseRssXmlDirect(xml, config);
      if (parsed.length > 0) return parsed;
    } catch {
      // try next proxy
    }
  }
  return [];
}

async function fetchRssViaRss2Json(config: DirectRssFeedConfig): Promise<NewsItem[]> {
  try {
    const endpoint = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(config.url)}`;
    const resp = await fetchWithTimeout(endpoint, { cache: 'no-store' }, 7000);
    if (!resp.ok) return [];
    const data = (await resp.json()) as Rss2JsonResponse;
    if (data.status !== 'ok' || !Array.isArray(data.items)) return [];

    const items: NewsItem[] = [];
    for (const raw of data.items) {
      const title = stripHtmlTags(raw.title || '');
      const link = (raw.link || raw.guid || '').trim();
      if (!title || !/^https?:\/\//i.test(link)) continue;

      const descText = stripHtmlTags(raw.description || '');
      const contentText = stripHtmlTags(raw.content || '');
      const bodyText =
        contentText.length > descText.length + 30
          ? descText.length > 35 && !contentText.toLowerCase().startsWith(descText.slice(0, 35).toLowerCase())
            ? `${descText}\n\n${contentText}`
            : contentText
          : descText || contentText;
      const summary = bodyText.slice(0, 1500) || title;
      const imageUrl =
        sanitizeClientImageUrl(raw.enclosure?.link) ||
        sanitizeClientImageUrl(raw.enclosure?.thumbnail) ||
        sanitizeClientImageUrl(raw.thumbnail) ||
        extractImgFromHtml(raw.content || raw.description || '');

      const parsedDate = raw.pubDate ? new Date(raw.pubDate.replace(' ', 'T') + 'Z') : new Date();
      const publishedAt = Number.isNaN(parsedDate.getTime())
        ? new Date().toISOString()
        : parsedDate.toISOString();

      items.push({
        id: makeClientItemId(config.region, link),
        title,
        summary,
        source: config.source,
        region: config.region,
        regionLabel: config.regionLabel,
        link,
        publishedAt,
        imageUrl,
      });
    }
    return stripRepeatedFeedImages(items);
  } catch {
    return [];
  }
}

/**
 * Fetches an RSS feed in static PWA mode quickly via rss2json (which preserves MRSS/enclosure/thumbnail photos)
 * and falls back to raw XML CORS proxies only when rss2json fails or yields no photos.
 */
async function fetchRssDirect(config: DirectRssFeedConfig): Promise<NewsItem[]> {
  const jsonItems = await fetchRssViaRss2Json(config);
  const hasJsonPhotos = jsonItems.some((item) => Boolean(item.imageUrl));
  if (jsonItems.length > 0 && hasJsonPhotos) {
    return jsonItems;
  }
  const xmlItems = await fetchRssViaRawXmlProxy(config);
  if (xmlItems.length > 0) {
    return xmlItems;
  }
  return jsonItems;
}

function deduplicateClientNews(items: NewsItem[]): NewsItem[] {
  const seen = new Set<string>();
  const out: NewsItem[] = [];
  for (const item of items) {
    const key = item.title
      .toLocaleLowerCase('tr-TR')
      .replace(/[^\p{L}\p{N}\s]/gu, '')
      .slice(0, 48);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
}

function interleaveNews(groups: NewsItem[][], limit: number): NewsItem[] {
  const out: NewsItem[] = [];
  let idx = 0;
  while (out.length < limit) {
    let added = false;
    for (const group of groups) {
      if (idx < group.length) {
        out.push(group[idx]);
        added = true;
        if (out.length >= limit) break;
      }
    }
    if (!added) break;
    idx++;
  }
  return out;
}

export interface OverviewApiPayload {
  allItems: NewsItem[];
  europeItems: NewsItem[];
  emlakItems: NewsItem[];
  countryHighlights: NewsItem[];
  agencies: string[];
  updatedAt?: string;
}

const DIRECT_EMLAK_KEYWORDS = [
  'emlak',
  'tapu',
  'arsa',
  'tarla',
  'konut',
  'kira',
  'toki',
  'kentsel dönüşüm',
  'gayrimenkul',
  'imar',
  'harç',
  'ceza',
  'resmi gazete',
  'enerji',
  'doğalgaz',
  'vergi',
];

export async function fetchOverviewDirect(force = false): Promise<OverviewApiPayload> {
  const cacheKey = 'pusula_fb_overview_v4';
  if (force) {
    memoryCache.delete(cacheKey);
  } else {
    const fresh = readCached<OverviewApiPayload>(cacheKey, 90 * 1000);
    if (fresh) return fresh;
  }

  const feeds: DirectRssFeedConfig[] = [
    {
      url: 'https://tr.euronews.com/rss?format=mrss&level=theme&name=europe',
      source: 'Euronews Türkçe',
      region: 'avrupa',
      regionLabel: 'Avrupa',
    },
    {
      url: 'https://tr.euronews.com/rss?format=mrss&level=theme&name=news',
      source: 'Euronews Türkçe',
      region: 'dunya',
      regionLabel: 'Dünya',
    },
    {
      url: 'https://feeds.bbci.co.uk/turkce/rss.xml',
      source: 'BBC Türkçe',
      region: 'dunya',
      regionLabel: 'Dünya',
    },
    {
      url: 'https://www.trthaber.com/gundem_articles.rss',
      source: 'TRT Haber',
      region: 'turkiye',
      regionLabel: 'Türkiye',
    },
    {
      url: 'https://www.trthaber.com/dunya_articles.rss',
      source: 'TRT Haber',
      region: 'avrupa',
      regionLabel: 'Avrupa & Dünya',
    },
    {
      url: 'https://www.haberturk.com/rss/kategori/dunya.xml',
      source: 'Habertürk',
      region: 'avrupa',
      regionLabel: 'Avrupa & Dünya',
    },
    {
      url: 'https://www.ntv.com.tr/dunya.rss',
      source: 'NTV',
      region: 'dunya',
      regionLabel: 'Dünya',
    },
    {
      url: 'https://www.haberturk.com/rss/ekonomi.xml',
      source: 'Habertürk Ekonomi',
      region: 'emlak',
      regionLabel: 'Emlak & Ekonomi',
    },
    {
      url: 'https://www.trthaber.com/ekonomi_articles.rss',
      source: 'TRT Ekonomi',
      region: 'emlak',
      regionLabel: 'Emlak & Ekonomi',
    },
    {
      url: 'https://www.bloomberght.com/rss',
      source: 'Bloomberg HT',
      region: 'ekonomi',
      regionLabel: 'Ekonomi',
    },
  ];

  const feedResults = await Promise.all(feeds.map(fetchRssDirect));
  const euronewsEurope = feedResults[0];
  const euronewsWorld = feedResults[1];
  const bbcItems = feedResults[2];
  const trtGundem = feedResults[3];
  const trtDunya = feedResults[4];
  const haberturkDunya = feedResults[5];
  const ntvDunya = feedResults[6];
  const rawEmlakPool = deduplicateClientNews([
    ...feedResults[7],
    ...feedResults[8],
    ...feedResults[9],
  ]);
  const matchedEmlak = rawEmlakPool.filter((item) => {
    const text = ` ${item.title} ${item.summary} `.toLocaleLowerCase('tr-TR');
    return DIRECT_EMLAK_KEYWORDS.some((kw) => text.includes(kw));
  });

  const europeItems = stripRepeatedFeedImages(
    deduplicateClientNews(interleaveNews([euronewsEurope, trtDunya, haberturkDunya, bbcItems], 10))
  ).slice(0, 8);
  const emlakItems = stripRepeatedFeedImages(
    (matchedEmlak.length >= 4 ? matchedEmlak : rawEmlakPool).slice(0, 10)
  );
  const countryHighlights = stripRepeatedFeedImages(
    deduplicateClientNews(interleaveNews([euronewsWorld, bbcItems, trtGundem, ntvDunya], 10))
  ).slice(0, 8);
  const allItems = stripRepeatedFeedImages(
    deduplicateClientNews(
      interleaveNews(
        [euronewsEurope, bbcItems, trtGundem, haberturkDunya, ntvDunya, feedResults[9], euronewsWorld],
        40
      )
    )
  );

  if (allItems.length === 0) {
    const stale = readCached<OverviewApiPayload>(cacheKey, 0, true);
    if (stale) return stale;
    throw new Error('Doğrudan haber akışı alınamadı');
  }

  const payload: OverviewApiPayload = {
    allItems,
    europeItems,
    emlakItems,
    countryHighlights,
    agencies: Array.from(new Set([...allItems, ...emlakItems].map((item) => item.source))),
    updatedAt: new Date().toISOString(),
  };

  writeCached(cacheKey, payload);
  return payload;
}

function mapWmoWeatherCodeTr(code: number | undefined): string {
  if (code === undefined || !Number.isFinite(code)) return 'Güncel';
  if (code === 0) return 'Açık';
  if (code === 1) return 'Az Bulutlu';
  if (code === 2) return 'Parçalı Bulutlu';
  if (code === 3) return 'Çok Bulutlu';
  if (code === 45 || code === 48) return 'Sisli';
  if (code >= 51 && code <= 57) return 'Çisenti';
  if (code >= 61 && code <= 67) return 'Yağmurlu';
  if (code >= 71 && code <= 77) return 'Kar Yağışlı';
  if (code >= 80 && code <= 82) return 'Sağanak Yağışlı';
  if (code >= 85 && code <= 86) return 'Kar Sağanağı';
  if (code >= 95) return 'Gök Gürültülü Fırtına';
  return 'Değişken';
}

async function fetchBursaWeatherDirect(): Promise<BursaWeather | null> {
  try {
    const resp = await fetchWithTimeout(
      'https://api.open-meteo.com/v1/forecast?latitude=40.1885&longitude=29.0610&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,relative_humidity_2m&timezone=Europe%2FIstanbul',
      {},
      6500
    );
    if (!resp.ok) return null;
    const json = (await resp.json()) as {
      current?: {
        temperature_2m?: number;
        apparent_temperature?: number;
        weather_code?: number;
        wind_speed_10m?: number;
        relative_humidity_2m?: number;
      };
    };
    const cur = json.current;
    if (!cur || typeof cur.temperature_2m !== 'number') return null;
    return {
      temperature: Math.round(cur.temperature_2m),
      apparentTemperature: Math.round(cur.apparent_temperature ?? cur.temperature_2m),
      windSpeed: Math.round(cur.wind_speed_10m ?? 0),
      humidity: Math.round(cur.relative_humidity_2m ?? 0),
      conditionLabel: mapWmoWeatherCodeTr(cur.weather_code),
    };
  } catch {
    return null;
  }
}

export async function fetchBursaDirect(force = false): Promise<BursaPulseData> {
  const cacheKey = 'pusula_fb_bursa_v4';
  if (force) {
    memoryCache.delete(cacheKey);
  } else {
    const fresh = readCached<BursaPulseData>(cacheKey, 90 * 1000);
    if (fresh) return fresh;
  }

  const [weatherRes, hakimiyetRes, olayRes] = await Promise.allSettled([
    fetchBursaWeatherDirect(),
    fetchRssDirect({
      url: 'https://www.bursahakimiyet.com.tr/rss',
      source: 'Bursa Hakimiyet',
      region: 'bursa',
      regionLabel: 'Bursa Yerel',
    }),
    fetchRssDirect({
      url: 'https://www.olay.com.tr/rss',
      source: 'Olay Bursa',
      region: 'bursa',
      regionLabel: 'Bursa Yerel',
    }),
  ]);
  const weather = weatherRes.status === 'fulfilled' ? weatherRes.value : null;
  const hakimiyet = hakimiyetRes.status === 'fulfilled' ? hakimiyetRes.value : [];
  const olay = olayRes.status === 'fulfilled' ? olayRes.value : [];

  const localNews = stripRepeatedFeedImages(
    deduplicateClientNews(interleaveNews([hakimiyet, olay], 16))
  );
  const stream: BursaEventItem[] = localNews.map((item) => ({
    ...item,
    categoryTag: 'Bursa Yerel Haber',
  }));

  if (localNews.length === 0 && !weather) {
    const stale = readCached<BursaPulseData>(cacheKey, 0, true);
    if (stale) return stale;
    throw new Error('Bursa verileri alınamadı');
  }

  const payload: BursaPulseData = {
    info: {
      city: 'Bursa',
      plate: '16',
      region: 'Marmara Bölgesi',
      districtNote: 'Osmangazi, Nilüfer, Yıldırım başta olmak üzere 17 ilçe',
      famousFor: [
        'Ulu Camii ve Tarihi Hanlar Bölgesi',
        'Cumalıkızık, Yeşil Türbe ve Muradiye',
        'Uludağ Milli Parkı ve İznik Gölü',
        'İskender Kebap, İnegöl Köfte ve Kestane Şekeri',
      ],
      venues: [
        {
          name: 'Ahmet Vefik Paşa Bursa Devlet Tiyatrosu',
          district: 'Osmangazi',
          type: 'Devlet Tiyatrosu',
        },
        {
          name: 'Bursa Şehir Tiyatrosu (Tayyare Kültür Merkezi)',
          district: 'Osmangazi',
          type: 'Şehir Tiyatrosu',
        },
        {
          name: 'Merinos Atatürk Kongre ve Kültür Merkezi',
          district: 'Osmangazi',
          type: 'Konser & Kültür',
        },
        {
          name: 'Bursa Kent Müzesi',
          district: 'Heykel',
          type: 'Müze & Sergi',
        },
      ],
      weather,
    },
    news: localNews,
    events: [],
    theaters: [],
    stream,
    updatedAt: new Date().toISOString(),
  };

  writeCached(cacheKey, payload);
  return payload;
}

export async function fetchTopicNews(
  query: string,
  keywords: string[] = [],
  existingNews: NewsItem[] = []
): Promise<NewsItem[]> {
  const cleanQuery = query.trim();
  const normalizedKeywords = keywords
    .map((kw) => kw.toLocaleLowerCase('tr-TR').trim())
    .filter(Boolean);

  const localMatches = existingNews.filter((item) => {
    if (normalizedKeywords.length === 0) return false;
    const text = ` ${item.title} ${item.summary} `.toLocaleLowerCase('tr-TR');
    return normalizedKeywords.some((kw) => text.includes(kw));
  });

  if (cleanQuery) {
    try {
      const res = await fetchApiJson<{ items?: NewsItem[] }>(
        `/api/news/topic?q=${encodeURIComponent(cleanQuery)}`,
        10000
      );
      if (Array.isArray(res.items) && res.items.length > 0) {
        return deduplicateClientNews([...res.items, ...localMatches]).slice(0, 16);
      }
    } catch {
      // fall through to RSS2Json fallback
    }

    try {
      const rssResults = await Promise.all([
        fetchRssDirect({
          url: `https://news.google.com/rss/search?q=${encodeURIComponent(cleanQuery)}&hl=tr&gl=TR&ceid=TR:tr`,
          source: 'Google Haberler',
          region: 'piyasa',
          regionLabel: 'Piyasa Haberleri',
        }),
        fetchRssDirect({
          url: 'https://www.bloomberght.com/rss',
          source: 'Bloomberg HT',
          region: 'ekonomi',
          regionLabel: 'Ekonomi',
        }),
      ]);
      const filteredEconomy = rssResults[1].filter((item) => {
        if (normalizedKeywords.length === 0) return true;
        const text = ` ${item.title} ${item.summary} `.toLocaleLowerCase('tr-TR');
        return normalizedKeywords.some((kw) => text.includes(kw));
      });
      const combined = deduplicateClientNews([
        ...rssResults[0],
        ...filteredEconomy,
        ...localMatches,
      ]);
      if (combined.length > 0) {
        return combined.slice(0, 16);
      }
    } catch {
      // ignore fallback errors
    }
  }

  return deduplicateClientNews(localMatches).slice(0, 12);
}

export interface ExpandedNewsDetailPayload {
  expandedSummary?: string | null;
  article?: { imageUrl?: string } | null;
}

export async function fetchExpandedNewsDetail(
  url: string
): Promise<ExpandedNewsDetailPayload | null> {
  try {
    const serverData = await fetchApiJson<ExpandedNewsDetailPayload>(
      `/api/news/detail?url=${encodeURIComponent(url)}`,
      6500
    );
    if (serverData && (serverData.expandedSummary || serverData.article?.imageUrl)) {
      return serverData;
    }
  } catch {
    // Statik PWA modunda doğrudan HTML özet çıkarma yedeğine geç
  }

  if (typeof DOMParser === 'undefined' || !/^https?:\/\//i.test(url)) return null;

  const proxies = [
    `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`,
    `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(url)}`,
  ];

  for (const endpoint of proxies) {
    try {
      const resp = await fetchWithTimeout(endpoint, { cache: 'default' }, 5000);
      if (!resp.ok) continue;
      const html = await resp.text();
      if (!html || html.length < 200) continue;

      const doc = new DOMParser().parseFromString(html, 'text/html');
      const ogImg =
        doc.querySelector('meta[property="og:image"]')?.getAttribute('content') ||
        doc.querySelector('meta[name="twitter:image"]')?.getAttribute('content') ||
        undefined;
      const imageUrl = sanitizeClientImageUrl(ogImg);

      const ogDesc = stripHtmlTags(
        doc.querySelector('meta[property="og:description"]')?.getAttribute('content') ||
          doc.querySelector('meta[name="description"]')?.getAttribute('content') ||
          ''
      );

      const root =
        doc.querySelector('article') ||
        doc.querySelector('main') ||
        doc.body;

      const paragraphs: string[] = [];
      const seen = new Set<string>();
      const nodes = Array.from(root?.querySelectorAll('p') ?? []);
      for (const p of nodes) {
        const text = stripHtmlTags(p.textContent || '');
        if (text.length < 40) continue;
        if (
          /çerez|cookie|abone ol|kvkk|gizlilik politikası|tüm hakları saklıdır|reklam|bizi takip edin|google news/i.test(
            text
          ) &&
          text.length < 180
        ) {
          continue;
        }
        const sig = text.slice(0, 50).toLowerCase();
        if (!seen.has(sig)) {
          seen.add(sig);
          paragraphs.push(text);
        }
        if (paragraphs.length >= 8) break;
      }

      if (paragraphs.length === 0 && ogDesc.length > 40) {
        paragraphs.push(ogDesc);
      }

      const expandedSummary = paragraphs.slice(0, 8).join('\n\n').trim() || null;
      if (expandedSummary || imageUrl) {
        return { expandedSummary, article: imageUrl ? { imageUrl } : null };
      }
    } catch {
      // try next proxy
    }
  }

  return null;
}

interface ClientUsFeedSpec {
  id: UsRegionId;
  labelTr: string;
  labelEn: string;
  topic: UsNewsTopic;
  topicLabelTr: string;
  topicLabelEn: string;
  query: string;
}

const CLIENT_US_FEED_SPECS: ClientUsFeedSpec[] = [
  {
    id: 'brooklyn',
    labelTr: 'Brooklyn',
    labelEn: 'Brooklyn, NY',
    topic: 'ekonomi',
    topicLabelTr: 'Ekonomi',
    topicLabelEn: 'Economy',
    query: '"Brooklyn" (economy OR business OR housing OR rent OR jobs)',
  },
  {
    id: 'brooklyn',
    labelTr: 'Brooklyn',
    labelEn: 'Brooklyn, NY',
    topic: 'yerel',
    topicLabelTr: 'Yerel Olaylar',
    topicLabelEn: 'Local Events',
    query: '"Brooklyn" (local news OR community OR subway OR transit OR event)',
  },
  {
    id: 'new-jersey',
    labelTr: 'New Jersey',
    labelEn: 'New Jersey',
    topic: 'ekonomi',
    topicLabelTr: 'Ekonomi',
    topicLabelEn: 'Economy',
    query: '"New Jersey" (economy OR business OR housing OR taxes OR jobs)',
  },
  {
    id: 'new-jersey',
    labelTr: 'New Jersey',
    labelEn: 'New Jersey',
    topic: 'yerel',
    topicLabelTr: 'Yerel Olaylar',
    topicLabelEn: 'Local Events',
    query: '"New Jersey" (local news OR community OR transit OR city OR event)',
  },
  {
    id: 'virginia',
    labelTr: 'Virginia',
    labelEn: 'Virginia',
    topic: 'ekonomi',
    topicLabelTr: 'Ekonomi',
    topicLabelEn: 'Economy',
    query: '"Virginia" (economy OR business OR jobs OR housing OR tech)',
  },
  {
    id: 'virginia',
    labelTr: 'Virginia',
    labelEn: 'Virginia',
    topic: 'yerel',
    topicLabelTr: 'Yerel Olaylar',
    topicLabelEn: 'Local Events',
    query: '"Virginia" (local news OR community OR transit OR city OR event)',
  },
  {
    id: 'california',
    labelTr: 'Kaliforniya',
    labelEn: 'California',
    topic: 'ekonomi',
    topicLabelTr: 'Ekonomi',
    topicLabelEn: 'Economy',
    query: '"California" (economy OR business OR jobs OR housing OR tech)',
  },
  {
    id: 'california',
    labelTr: 'Kaliforniya',
    labelEn: 'California',
    topic: 'yerel',
    topicLabelTr: 'Yerel Olaylar',
    topicLabelEn: 'Local Events',
    query: '"California" (local news OR community OR city OR transit OR event)',
  },
];

const clientEnTrCache = new Map<string, string>();

async function translateClientEnToTr(text: string): Promise<string> {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return '';
  const hit = clientEnTrCache.get(clean);
  if (hit) return hit;

  const trimmed = clean.slice(0, 440);

  try {
    const resp = await fetchWithTimeout(
      `https://api.mymemory.translated.net/get?q=${encodeURIComponent(trimmed)}&langpair=en|tr`,
      { cache: 'default' },
      5500
    );
    if (resp.ok) {
      const json = (await resp.json()) as {
        responseStatus?: number | string;
        responseData?: { translatedText?: string };
      };
      const candidate = stripHtmlTags(json?.responseData?.translatedText || '').trim();
      if (
        candidate &&
        Number(json?.responseStatus ?? 200) === 200 &&
        !/MYMEMORY WARNING|QUERY LENGTH LIMIT/i.test(candidate)
      ) {
        clientEnTrCache.set(clean, candidate);
        return candidate;
      }
    }
  } catch {
    // fall through
  }

  try {
    const resp = await fetchWithTimeout(
      `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=tr&dt=t&q=${encodeURIComponent(trimmed)}`,
      { cache: 'default' },
      5000
    );
    if (resp.ok) {
      const json = (await resp.json()) as unknown;
      if (Array.isArray(json) && Array.isArray(json[0])) {
        const joined = (json[0] as unknown[])
          .map((seg) => (Array.isArray(seg) && typeof seg[0] === 'string' ? seg[0] : ''))
          .join('')
          .trim();
        if (joined) {
          clientEnTrCache.set(clean, joined);
          return joined;
        }
      }
    }
  } catch {
    // fallback to original English
  }

  return clean;
}

export async function fetchUsRegionalNewsDirect(force = false): Promise<UsRegionalNewsItem[]> {
  const cacheKey = 'pusula_fb_us_regions_v1';
  if (force) {
    memoryCache.delete(cacheKey);
  } else {
    const fresh = readCached<UsRegionalNewsItem[]>(cacheKey, 15 * 60 * 1000);
    if (fresh && fresh.length > 0) return fresh;
  }

  const settled = await Promise.allSettled(
    CLIENT_US_FEED_SPECS.map(async (spec) => {
      const url = `https://www.bing.com/news/search?q=${encodeURIComponent(spec.query)}&format=rss&setlang=en-US&mkt=en-US`;
      let rows = await fetchRssDirect({
        url,
        source: 'US News',
        region: spec.id,
        regionLabel: `${spec.labelTr} · ${spec.topicLabelTr}`,
      });
      if (rows.length < 2) {
        const googleRows = await fetchRssDirect({
          url: `https://news.google.com/rss/search?q=${encodeURIComponent(`${spec.query} when:7d`)}&hl=en-US&gl=US&ceid=US:en`,
          source: 'Google News',
          region: spec.id,
          regionLabel: `${spec.labelTr} · ${spec.topicLabelTr}`,
        });
        rows = [...rows, ...googleRows];
      }
      return { spec, rows: rows.slice(0, 3) };
    })
  );

  const buckets = settled
    .filter(
      (r): r is PromiseFulfilledResult<{ spec: ClientUsFeedSpec; rows: NewsItem[] }> =>
        r.status === 'fulfilled'
    )
    .map((r) => r.value);

  const selected: { spec: ClientUsFeedSpec; item: NewsItem }[] = [];
  const seen = new Set<string>();
  for (let round = 0; round < 3; round++) {
    for (const bucket of buckets) {
      const item = bucket.rows[round];
      if (!item) continue;
      const key = item.title.toLowerCase().replace(/[^a-z0-9\s]/g, '').slice(0, 50);
      if (!key || seen.has(key)) continue;
      seen.add(key);
      selected.push({ spec: bucket.spec, item });
    }
  }

  const result: UsRegionalNewsItem[] = [];
  const BATCH_SIZE = 4;
  for (let i = 0; i < selected.length; i += BATCH_SIZE) {
    const chunk = selected.slice(i, i + BATCH_SIZE);
    const translatedChunk = await Promise.all(
      chunk.map(async ({ spec, item }) => {
        let titleEn = item.title;
        let source = item.source;
        if (titleEn.includes(' - ')) {
          const idx = titleEn.lastIndexOf(' - ');
          const candSrc = titleEn.slice(idx + 3).trim();
          const candTitle = titleEn.slice(0, idx).trim();
          if (candTitle.length > 14 && candSrc.length > 1 && candSrc.length < 48) {
            titleEn = candTitle;
            if (source === 'Google News' || source === 'US News') source = candSrc;
          }
        }
        let summaryEn = (item.summary || '').trim();
        if (
          summaryEn.length < 28 ||
          summaryEn.toLowerCase() === titleEn.toLowerCase() ||
          /gündemine ilişkin|özetini görmek/i.test(summaryEn)
        ) {
          summaryEn =
            spec.topic === 'ekonomi'
              ? `Latest economy and business update in ${spec.labelEn}, reported by ${source}.`
              : `Recent local news and community update from ${spec.labelEn}, reported by ${source}.`;
        } else if (summaryEn.length > 320) {
          summaryEn = `${summaryEn.slice(0, 316).trim()}...`;
        }

        const sep = ' ||| ';
        let titleTr = titleEn;
        let summaryTr = summaryEn;
        if (titleEn.length + summaryEn.length + sep.length <= 420) {
          const combined = await translateClientEnToTr(`${titleEn}${sep}${summaryEn}`);
          const parts = combined.split(/\s*\|\|\|\s*/);
          if (parts.length === 2 && parts[0].trim().length >= 8 && parts[1].trim().length >= 12) {
            titleTr = parts[0].trim();
            summaryTr = parts[1].trim();
          } else {
            [titleTr, summaryTr] = await Promise.all([
              translateClientEnToTr(titleEn),
              translateClientEnToTr(summaryEn),
            ]);
          }
        } else {
          [titleTr, summaryTr] = await Promise.all([
            translateClientEnToTr(titleEn),
            translateClientEnToTr(summaryEn),
          ]);
        }

        return {
          ...item,
          id: `us-${spec.id}-${spec.topic}-${item.id}`,
          source,
          region: spec.id,
          regionLabel: `${spec.labelTr} · ${spec.topicLabelTr}`,
          title: titleTr,
          summary: summaryTr,
          usRegion: spec.id,
          usRegionLabel: spec.labelTr,
          usRegionEnLabel: spec.labelEn,
          topic: spec.topic,
          topicLabel: spec.topicLabelTr,
          topicEnLabel: spec.topicLabelEn,
          titleEn,
          summaryEn,
          titleTr,
          summaryTr,
        };
      })
    );
    result.push(...translatedChunk);
  }

  if (result.length > 0) {
    writeCached(cacheKey, result);
    return result;
  }

  const stale = readCached<UsRegionalNewsItem[]>(cacheKey, 0, true);
  return stale ?? [];
}


