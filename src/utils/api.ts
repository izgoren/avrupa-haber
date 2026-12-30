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

let backendApiUnavailable = false;

export function shouldTryBackendApi(): boolean {
  if (backendApiUnavailable) return false;
  if (API_BASE) return true;
  if (typeof window !== 'undefined') {
    const host = window.location.hostname.toLowerCase();
    if (host.endsWith('.github.io')) {
      return false;
    }
  }
  return true;
}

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
  if (path.startsWith('/api/') && !shouldTryBackendApi()) {
    throw new Error('Static PWA mode');
  }
  const controller = new AbortController();
  const timer = globalThis.setTimeout(() => {
    controller.abort();
  }, timeoutMs);
  try {
    const isNewsPath = path.startsWith('/api/news');
    const res = await fetch(apiUrl(path), {
      signal: controller.signal,
      cache: isNewsPath || path.includes('refresh=1') ? 'no-store' : 'default',
    });
    if (!res.ok) {
      if (res.status === 404 && path.startsWith('/api/')) {
        backendApiUnavailable = true;
      }
      throw new Error(`HTTP ${res.status}`);
    }
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      if (path.startsWith('/api/')) {
        backendApiUnavailable = true;
      }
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

interface FeedrappResponse {
  responseStatus?: number;
  responseData?: {
    feed?: {
      entries?: Array<{
        title?: string;
        link?: string;
        publishedDate?: string;
        contentSnippet?: string;
        content?: string;
      }>;
    };
  };
}

function decodeClientEntities(raw: string): string {
  const named: Record<string, string> = {
    '&nbsp;': ' ',
    '&amp;': '&',
    '&quot;': '"',
    '&#39;': "'",
    '&#039;': "'",
    '&apos;': "'",
    '&lt;': '<',
    '&gt;': '>',
    '&rsquo;': '’',
    '&lsquo;': '‘',
    '&ldquo;': '“',
    '&rdquo;': '”',
    '&ndash;': '–',
    '&mdash;': '—',
    '&hellip;': '...',
  };
  return raw
    .replace(
      /&(nbsp|amp|quot|#39|#039|apos|lt|gt|rsquo|lsquo|ldquo|rdquo|ndash|mdash|hellip);/gi,
      (m) => named[m.toLowerCase()] ?? m
    )
    .replace(/&#(\d+);/g, (_, num) => {
      const code = Number(num);
      return Number.isFinite(code) && code > 0 ? String.fromCodePoint(code) : '';
    })
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      const code = parseInt(hex, 16);
      return Number.isFinite(code) && code > 0 ? String.fromCodePoint(code) : '';
    });
}

function stripHtmlTags(raw: string): string {
  const decodedOnce = decodeClientEntities(raw);
  const stripped = decodedOnce
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<\/(?:p|div|li|br|h[1-6])>/gi, '\n')
    .replace(/<[^>]+>/g, ' ');
  return decodeClientEntities(stripped)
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
  /** True when the publisher serves Access-Control-Allow-Origin: * directly to browsers. */
  corsDirect?: boolean;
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

    // Support RSS 2.0 <item>, Atom <entry>, and RSS 1.0 RDF <item rdf:about="...">
    const rawNodes = Array.from(doc.getElementsByTagName('*')).filter((el) => {
      const local = (el.localName || el.nodeName || '').toLowerCase();
      return local === 'item' || local === 'entry';
    });
    if (rawNodes.length === 0) return [];

    const items: NewsItem[] = [];
    for (const node of rawNodes) {
      const descendants = Array.from(node.getElementsByTagName('*'));
      const findByLocal = (names: string[]): Element | undefined =>
        descendants.find((el) => names.includes((el.localName || el.nodeName || '').toLowerCase()));

      const title = stripHtmlTags(findByLocal(['title'])?.textContent || '');
      const linkEl = findByLocal(['link']);
      const guidEl = findByLocal(['guid']);
      const rdfAbout = node.getAttribute('rdf:about') || node.getAttribute('about') || '';
      const link = decodeClientEntities(
        (
          linkEl?.getAttribute('href') ||
          linkEl?.textContent ||
          rdfAbout ||
          guidEl?.textContent ||
          ''
        ).trim()
      );

      if (!title || !/^https?:\/\//i.test(link)) continue;

      const rawDesc =
        findByLocal(['description', 'summary'])?.textContent || '';
      const rawContent =
        findByLocal(['encoded', 'content'])?.textContent || '';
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

      const dateStr = decodeClientEntities(
        (findByLocal(['pubdate', 'published', 'updated', 'date'])?.textContent || '').trim()
      );
      const publishedAt = normalizeClientPublishedAt(dateStr);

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

async function fetchRssViaDirectCors(config: DirectRssFeedConfig): Promise<NewsItem[]> {
  try {
    const resp = await fetchWithTimeout(
      config.url,
      {
        mode: 'cors',
        cache: 'no-store',
      },
      6500
    );
    if (!resp.ok) return [];
    const xml = await resp.text();
    return parseRssXmlDirect(xml, config);
  } catch {
    return [];
  }
}

async function fetchRssViaFeedrapp(config: DirectRssFeedConfig): Promise<NewsItem[]> {
  try {
    const endpoint = `https://feedrapp.info/?q=${encodeURIComponent(config.url)}&num=12`;
    const resp = await fetchWithTimeout(endpoint, { cache: 'no-store' }, 6500);
    if (!resp.ok) return [];
    const data = (await resp.json()) as FeedrappResponse;
    const entries = data?.responseData?.feed?.entries;
    if (data.responseStatus !== 200 || !Array.isArray(entries)) return [];

    const items: NewsItem[] = [];
    for (const raw of entries) {
      const title = stripHtmlTags(raw.title || '');
      const link = (raw.link || '').trim();
      if (!title || !/^https?:\/\//i.test(link)) continue;

      const snippet = stripHtmlTags(raw.contentSnippet || '');
      const content = stripHtmlTags(raw.content || '');
      const summary = (content.length > snippet.length + 25 ? content : snippet || content).slice(0, 1500) || title;
      const imageUrl = extractImgFromHtml(raw.content || '');
      const parsedDate = raw.publishedDate ? new Date(raw.publishedDate) : new Date();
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

// Serialize rss2json fallback requests so free-tier burst protection never triggers HTTP 429
let rss2JsonQueue: Promise<void> = Promise.resolve();
let rss2JsonCooldownUntil = 0;

async function fetchRssViaRss2Json(config: DirectRssFeedConfig): Promise<NewsItem[]> {
  if (Date.now() < rss2JsonCooldownUntil) return [];

  let releaseSlot!: () => void;
  const prevSlot = rss2JsonQueue;
  rss2JsonQueue = new Promise<void>((resolve) => {
    releaseSlot = resolve;
  });

  await prevSlot;
  try {
    if (Date.now() < rss2JsonCooldownUntil) return [];
    const endpoint = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(config.url)}`;
    const resp = await fetchWithTimeout(endpoint, { cache: 'no-store' }, 6500);
    if (resp.status === 429) {
      rss2JsonCooldownUntil = Date.now() + 90_000;
      return [];
    }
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

      const publishedAt = normalizeClientPublishedAt(
        raw.pubDate ? raw.pubDate.replace(' ', 'T') + 'Z' : ''
      );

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
  } finally {
    globalThis.setTimeout(releaseSlot, 350);
  }
}

/**
 * Fetches an RSS feed in PWA/static mode:
 * 1. Direct browser CORS XML fetch first (zero proxy, zero rate limit, 100-450ms) for CORS-enabled publishers.
 * 2. Falls back to feedrapp.info (CORS-enabled JSON bridge) and paced rss2json only when needed.
 */
async function fetchRssDirect(config: DirectRssFeedConfig): Promise<NewsItem[]> {
  if (config.corsDirect !== false) {
    const directItems = await fetchRssViaDirectCors(config);
    if (directItems.length > 0) {
      return directItems;
    }
  }
  const feedrappItems = await fetchRssViaFeedrapp(config);
  if (feedrappItems.length > 0) {
    return feedrappItems;
  }
  return fetchRssViaRss2Json(config);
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

function normalizeClientPublishedAt(rawDateStr: string): string {
  const now = Date.now();
  if (!rawDateStr) return new Date(now).toISOString();
  const parsed = new Date(rawDateStr);
  let ms = parsed.getTime();
  if (!Number.isFinite(ms)) return new Date(now).toISOString();
  // Some Turkish RSS publishers stamp Istanbul (+03:00) local time as GMT (3h in the future)
  if (ms > now + 10 * 60 * 1000 && ms <= now + 4 * 60 * 60 * 1000) {
    ms -= 3 * 60 * 60 * 1000;
  }
  if (ms > now) {
    ms = now;
  }
  return new Date(ms).toISOString();
}

function interleaveByFreshness(items: NewsItem[], limit: number): NewsItem[] {
  const deduped = deduplicateClientNews(items);
  const sorted = [...deduped].sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );

  const byAgency = new Map<string, NewsItem[]>();
  for (const item of sorted) {
    const key = item.source.trim().toLowerCase();
    const list = byAgency.get(key) ?? [];
    list.push(item);
    byAgency.set(key, list);
  }

  const agencyQueues = Array.from(byAgency.values());
  const out: NewsItem[] = [];
  let round = 0;

  while (out.length < limit) {
    let added = false;
    for (const queue of agencyQueues) {
      if (round < queue.length) {
        out.push(queue[round]);
        added = true;
        if (out.length >= limit) break;
      }
    }
    if (!added) break;
    round++;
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

const OVERVIEW_SNAPSHOT_KEY = 'pusula_news_overview_v6';
const US_NEWS_SNAPSHOT_KEY = 'pusula_news_us_v3';

export function readCachedOverviewSnapshot(): OverviewApiPayload | null {
  const cached = readCached<OverviewApiPayload>(OVERVIEW_SNAPSHOT_KEY, 0, true);
  if (!cached || (!cached.allItems?.length && !cached.europeItems?.length)) {
    return null;
  }
  return cached;
}

export function saveOverviewSnapshot(payload: OverviewApiPayload): void {
  if (!payload || (!payload.allItems?.length && !payload.europeItems?.length)) return;
  writeCached(OVERVIEW_SNAPSHOT_KEY, payload);
}

export function readCachedUsNewsSnapshot(): UsRegionalNewsItem[] {
  const cached = readCached<UsRegionalNewsItem[]>(US_NEWS_SNAPSHOT_KEY, 0, true);
  return Array.isArray(cached) ? cached : [];
}

export function saveUsNewsSnapshot(items: UsRegionalNewsItem[]): void {
  if (!Array.isArray(items) || items.length === 0) return;
  writeCached(US_NEWS_SNAPSHOT_KEY, items);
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
  if (force) {
    memoryCache.delete(OVERVIEW_SNAPSHOT_KEY);
  } else {
    const fresh = readCached<OverviewApiPayload>(OVERVIEW_SNAPSHOT_KEY, 90 * 1000);
    if (fresh && fresh.allItems.length > 0) return fresh;
  }

  // Native Access-Control-Allow-Origin: * feeds — direct browser fetch in 120-470ms with zero third-party proxy risk
  const directCorsFeeds: DirectRssFeedConfig[] = [
    {
      url: 'https://rss.dw.com/rdf/rss-tur-eu',
      source: 'DW Türkçe',
      region: 'avrupa',
      regionLabel: 'Avrupa',
      corsDirect: true,
    },
    {
      url: 'https://rss.dw.com/xml/rss-tur-all',
      source: 'DW Türkçe',
      region: 'dunya',
      regionLabel: 'Avrupa & Dünya',
      corsDirect: true,
    },
    {
      url: 'https://www.sozcu.com.tr/feeds-rss-category-dunya',
      source: 'Sözcü',
      region: 'avrupa',
      regionLabel: 'Avrupa & Dünya',
      corsDirect: true,
    },
    {
      url: 'https://www.cnnturk.com/feed/rss/dunya/news',
      source: 'CNN Türk',
      region: 'dunya',
      regionLabel: 'Dünya',
      corsDirect: true,
    },
    {
      url: 'https://www.cumhuriyet.com.tr/rss/dunya.xml',
      source: 'Cumhuriyet',
      region: 'avrupa',
      regionLabel: 'Avrupa & Dünya',
      corsDirect: true,
    },
    {
      url: 'https://www.sabah.com.tr/rss/dunya.xml',
      source: 'Sabah',
      region: 'dunya',
      regionLabel: 'Dünya',
      corsDirect: true,
    },
    {
      url: 'https://www.sozcu.com.tr/feeds-rss-category-gundem',
      source: 'Sözcü',
      region: 'turkiye',
      regionLabel: 'Türkiye',
      corsDirect: true,
    },
    {
      url: 'https://www.cnnturk.com/feed/rss/turkiye/news',
      source: 'CNN Türk',
      region: 'turkiye',
      regionLabel: 'Türkiye',
      corsDirect: true,
    },
    {
      url: 'https://www.cumhuriyet.com.tr/rss/turkiye.xml',
      source: 'Cumhuriyet',
      region: 'turkiye',
      regionLabel: 'Türkiye',
      corsDirect: true,
    },
    {
      url: 'https://www.sozcu.com.tr/feeds-rss-category-emlak',
      source: 'Sözcü Emlak',
      region: 'emlak',
      regionLabel: 'Emlak & Ekonomi',
      corsDirect: true,
    },
    {
      url: 'https://www.cnnturk.com/feed/rss/ekonomi/news',
      source: 'CNN Türk Ekonomi',
      region: 'emlak',
      regionLabel: 'Emlak & Ekonomi',
      corsDirect: true,
    },
    {
      url: 'https://www.cumhuriyet.com.tr/rss/ekonomi.xml',
      source: 'Cumhuriyet Ekonomi',
      region: 'ekonomi',
      regionLabel: 'Ekonomi',
      corsDirect: true,
    },
  ];

  const feedResults = await Promise.all(directCorsFeeds.map((cfg) => fetchRssViaDirectCors(cfg)));
  const dwEurope = feedResults[0];
  const dwAll = feedResults[1];
  const sozcuDunya = feedResults[2];
  const cnnDunya = feedResults[3];
  const cumhuriyetDunya = feedResults[4];
  const sabahDunya = feedResults[5];
  const sozcuGundem = feedResults[6];
  const cnnTurkiye = feedResults[7];
  const cumhuriyetTurkiye = feedResults[8];
  const sozcuEmlak = feedResults[9];
  const cnnEkonomi = feedResults[10];
  const cumhuriyetEkonomi = feedResults[11];

  let extraProxyItems: NewsItem[] = [];
  const totalDirectCount = feedResults.reduce((acc, list) => acc + list.length, 0);
  if (totalDirectCount < 6) {
    // Emergency secondary bridge only if direct CORS publishers were blocked on user network
    const bridgeFeeds: DirectRssFeedConfig[] = [
      {
        url: 'https://tr.euronews.com/rss?format=mrss&level=theme&name=europe',
        source: 'Euronews Türkçe',
        region: 'avrupa',
        regionLabel: 'Avrupa',
        corsDirect: false,
      },
      {
        url: 'https://feeds.bbci.co.uk/turkce/rss.xml',
        source: 'BBC Türkçe',
        region: 'dunya',
        regionLabel: 'Dünya',
        corsDirect: false,
      },
      {
        url: 'https://www.trthaber.com/gundem_articles.rss',
        source: 'TRT Haber',
        region: 'turkiye',
        regionLabel: 'Türkiye',
        corsDirect: false,
      },
    ];
    const bridgeResults = await Promise.all(bridgeFeeds.map(fetchRssDirect));
    extraProxyItems = bridgeResults.flat();
  }

  const rawEmlakPool = interleaveByFreshness(
    [...sozcuEmlak, ...cnnEkonomi, ...cumhuriyetEkonomi],
    24
  );
  const matchedEmlak = rawEmlakPool.filter((item) => {
    const text = ` ${item.title} ${item.summary} `.toLocaleLowerCase('tr-TR');
    return DIRECT_EMLAK_KEYWORDS.some((kw) => text.includes(kw));
  });

  const europeItems = stripRepeatedFeedImages(
    interleaveByFreshness(
      [...sozcuDunya, ...cnnDunya, ...cumhuriyetDunya, ...sabahDunya, ...dwEurope, ...extraProxyItems],
      12
    )
  ).slice(0, 8);
  const emlakItems = stripRepeatedFeedImages(
    (matchedEmlak.length >= 4 ? matchedEmlak : rawEmlakPool).slice(0, 10)
  );
  const countryHighlights = stripRepeatedFeedImages(
    interleaveByFreshness([...sozcuGundem, ...cnnTurkiye, ...cumhuriyetTurkiye, ...dwAll], 10)
  ).slice(0, 8);
  const allItems = stripRepeatedFeedImages(
    interleaveByFreshness(
      [
        ...sozcuDunya,
        ...cnnTurkiye,
        ...cumhuriyetDunya,
        ...sozcuGundem,
        ...dwAll,
        ...cnnDunya,
        ...sozcuEmlak,
        ...sabahDunya,
        ...cumhuriyetTurkiye,
        ...cnnEkonomi,
        ...cumhuriyetEkonomi,
        ...dwEurope,
        ...extraProxyItems,
      ],
      44
    )
  );

  if (allItems.length === 0) {
    const stale = readCachedOverviewSnapshot();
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

  saveOverviewSnapshot(payload);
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
      corsDirect: true,
    }),
    fetchRssDirect({
      url: 'https://www.olay.com.tr/rss',
      source: 'Olay Bursa',
      region: 'bursa',
      regionLabel: 'Bursa Yerel',
      corsDirect: false,
    }),
  ]);
  const weather = weatherRes.status === 'fulfilled' ? weatherRes.value : null;
  const hakimiyet = hakimiyetRes.status === 'fulfilled' ? hakimiyetRes.value : [];
  const olay = olayRes.status === 'fulfilled' ? olayRes.value : [];

  const localNews = stripRepeatedFeedImages(
    interleaveByFreshness([...hakimiyet, ...olay], 16)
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
    if (shouldTryBackendApi()) {
      try {
        const res = await fetchApiJson<{ items?: NewsItem[] }>(
          `/api/news/topic?q=${encodeURIComponent(cleanQuery)}`,
          10000
        );
        if (Array.isArray(res.items) && res.items.length > 0) {
          return deduplicateClientNews([...res.items, ...localMatches]).slice(0, 16);
        }
      } catch {
        // fall through to direct CORS feeds
      }
    }

    try {
      const [cnnEco, cumhuriyetEco, sozcuEco, googleTopic] = await Promise.all([
        fetchRssViaDirectCors({
          url: 'https://www.cnnturk.com/feed/rss/ekonomi/news',
          source: 'CNN Türk Ekonomi',
          region: 'ekonomi',
          regionLabel: 'Ekonomi',
          corsDirect: true,
        }),
        fetchRssViaDirectCors({
          url: 'https://www.cumhuriyet.com.tr/rss/ekonomi.xml',
          source: 'Cumhuriyet Ekonomi',
          region: 'ekonomi',
          regionLabel: 'Ekonomi',
          corsDirect: true,
        }),
        fetchRssViaDirectCors({
          url: 'https://www.sozcu.com.tr/feeds-rss-category-ekonomi',
          source: 'Sözcü Ekonomi',
          region: 'ekonomi',
          regionLabel: 'Ekonomi',
          corsDirect: true,
        }),
        fetchRssDirect({
          url: `https://news.google.com/rss/search?q=${encodeURIComponent(cleanQuery)}&hl=tr&gl=TR&ceid=TR:tr`,
          source: 'Google Haberler',
          region: 'piyasa',
          regionLabel: 'Piyasa Haberleri',
          corsDirect: false,
        }),
      ]);
      const directPool = [...cnnEco, ...cumhuriyetEco, ...sozcuEco];
      const filteredDirect = directPool.filter((item) => {
        if (normalizedKeywords.length === 0) return true;
        const text = ` ${item.title} ${item.summary} `.toLocaleLowerCase('tr-TR');
        return normalizedKeywords.some((kw) => text.includes(kw));
      });
      const combined = deduplicateClientNews([
        ...googleTopic,
        ...filteredDirect,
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
  if (!shouldTryBackendApi() || !/^https?:\/\//i.test(url)) {
    return null;
  }
  try {
    const serverData = await fetchApiJson<ExpandedNewsDetailPayload>(
      `/api/news/detail?url=${encodeURIComponent(url)}`,
      6500
    );
    if (serverData && (serverData.expandedSummary || serverData.article?.imageUrl)) {
      return serverData;
    }
  } catch {
    // Mevcut RSS özeti doğrudan gösterilmeye devam eder
  }

  return null;
}

const CLIENT_US_DIRECT_FEEDS: Array<{
  url: string;
  source: string;
  defaultRegion: UsRegionId;
  defaultTopic: UsNewsTopic;
}> = [
  {
    url: 'https://rss.nytimes.com/services/xml/rss/nyt/NYRegion.xml',
    source: 'The New York Times',
    defaultRegion: 'brooklyn',
    defaultTopic: 'yerel',
  },
  {
    url: 'https://abc7ny.com/feed/',
    source: 'ABC7 New York',
    defaultRegion: 'new-jersey',
    defaultTopic: 'yerel',
  },
  {
    url: 'https://wjla.com/news/local.rss',
    source: 'ABC7 Virginia',
    defaultRegion: 'virginia',
    defaultTopic: 'yerel',
  },
  {
    url: 'https://abc7.com/feed/',
    source: 'ABC7 Los Angeles',
    defaultRegion: 'california',
    defaultTopic: 'yerel',
  },
  {
    url: 'https://abc7news.com/feed/',
    source: 'ABC7 Bay Area',
    defaultRegion: 'california',
    defaultTopic: 'yerel',
  },
  {
    url: 'https://rss.nytimes.com/services/xml/rss/nyt/Business.xml',
    source: 'NY Times Economy',
    defaultRegion: 'brooklyn',
    defaultTopic: 'ekonomi',
  },
  {
    url: 'https://search.cnbc.com/rs/search/combinedcms/view.xml?partnerId=wrss01&id=20910258',
    source: 'CNBC Economy',
    defaultRegion: 'virginia',
    defaultTopic: 'ekonomi',
  },
];

const US_REGION_META: Record<UsRegionId, { labelTr: string; labelEn: string }> = {
  brooklyn: { labelTr: 'Brooklyn', labelEn: 'Brooklyn, NY' },
  'new-jersey': { labelTr: 'New Jersey', labelEn: 'New Jersey' },
  virginia: { labelTr: 'Virginia', labelEn: 'Virginia' },
  california: { labelTr: 'Kaliforniya', labelEn: 'California' },
};

const US_ECONOMY_RE =
  /\b(economy|economic|business|market|stock|fed|inflation|jobs|unemployment|housing|rent|mortgage|tax|taxes|tariff|trade|bank|wall street|tech|startup|ai|oil|price|prices|retail|wage|wages|billion|million|company|companies|earnings|gdp|real estate)\b/i;

function inferUsRegionAndTopic(
  text: string,
  fallbackRegion: UsRegionId,
  fallbackTopic: UsNewsTopic
): { region: UsRegionId; topic: UsNewsTopic } {
  const lower = text.toLowerCase();
  let region = fallbackRegion;
  if (/\bnew jersey\b|\bnewark\b|\bjersey city\b|\bhoboken\b|\bnj transit\b|\btrenton\b/i.test(lower)) {
    region = 'new-jersey';
  } else if (/\bbrooklyn\b|\bnyc\b|\bnew york city\b|\bmanhattan\b|\bqueens\b|\bbronx\b|\bsubway\b|\bmta\b/i.test(lower)) {
    region = 'brooklyn';
  } else if (/\bvirginia\b|\barlington\b|\balexandria\b|\bfairfax\b|\brichmond\b|\bnorfolk\b|\bwashington\b|\bd\.?c\.?\b/i.test(lower)) {
    region = 'virginia';
  } else if (/\bcalifornia\b|\blos angeles\b|\bsan francisco\b|\bbay area\b|\bsilicon valley\b|\bsan diego\b|\bsacramento\b|\boakland\b/i.test(lower)) {
    region = 'california';
  }

  const topic: UsNewsTopic = US_ECONOMY_RE.test(text) ? 'ekonomi' : fallbackTopic;
  return { region, topic };
}

const clientEnTrCache = new Map<string, string>();

async function translateClientEnToTr(text: string): Promise<string> {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return '';
  const hit = clientEnTrCache.get(clean);
  if (hit) return hit;

  const trimmed = clean.slice(0, 440);

  // Google Translate public endpoint first (fast, CORS-enabled, no daily 5k quota ceiling)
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
    // fall through to MyMemory
  }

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
    // fallback to original English
  }

  return clean;
}

export async function fetchUsRegionalNewsDirect(force = false): Promise<UsRegionalNewsItem[]> {
  if (force) {
    memoryCache.delete(US_NEWS_SNAPSHOT_KEY);
  } else {
    const fresh = readCached<UsRegionalNewsItem[]>(US_NEWS_SNAPSHOT_KEY, 5 * 60 * 1000);
    if (fresh && fresh.length > 0) return fresh;
  }

  const settled = await Promise.allSettled(
    CLIENT_US_DIRECT_FEEDS.map(async (feed) => {
      const rows = await fetchRssViaDirectCors({
        url: feed.url,
        source: feed.source,
        region: feed.defaultRegion,
        regionLabel: US_REGION_META[feed.defaultRegion].labelTr,
        corsDirect: true,
      });
      return { feed, rows: rows.slice(0, 8) };
    })
  );

  const buckets = new Map<string, Array<{ region: UsRegionId; topic: UsNewsTopic; item: NewsItem }>>();
  const seen = new Set<string>();

  for (const res of settled) {
    if (res.status !== 'fulfilled') continue;
    const { feed, rows } = res.value;
    for (const item of rows) {
      const key = item.title.toLowerCase().replace(/[^a-z0-9\s]/g, '').slice(0, 50);
      if (!key || seen.has(key)) continue;
      seen.add(key);

      const { region, topic } = inferUsRegionAndTopic(
        `${item.title} ${item.summary}`,
        feed.defaultRegion,
        feed.defaultTopic
      );
      const bucketKey = `${region}:${topic}`;
      const list = buckets.get(bucketKey) ?? [];
      list.push({ region, topic, item });
      buckets.set(bucketKey, list);
    }
  }

  for (const [bKey, list] of buckets.entries()) {
    list.sort(
      (a, b) => new Date(b.item.publishedAt).getTime() - new Date(a.item.publishedAt).getTime()
    );
    buckets.set(bKey, list.slice(0, 3));
  }

  // Round-robin across all region+topic buckets for balanced coverage
  const orderedKeys = [
    'brooklyn:ekonomi',
    'brooklyn:yerel',
    'new-jersey:ekonomi',
    'new-jersey:yerel',
    'virginia:ekonomi',
    'virginia:yerel',
    'california:ekonomi',
    'california:yerel',
  ];
  const selected: Array<{ region: UsRegionId; topic: UsNewsTopic; item: NewsItem }> = [];
  for (let round = 0; round < 2; round++) {
    for (const key of orderedKeys) {
      const entry = buckets.get(key)?.[round];
      if (entry) selected.push(entry);
    }
  }

  const result: UsRegionalNewsItem[] = [];
  const BATCH_SIZE = 4;
  for (let i = 0; i < selected.length; i += BATCH_SIZE) {
    const chunk = selected.slice(i, i + BATCH_SIZE);
    const translatedChunk = await Promise.all(
      chunk.map(async ({ region, topic, item }) => {
        const meta = US_REGION_META[region];
        const topicLabelTr = topic === 'ekonomi' ? 'Ekonomi' : 'Yerel Olaylar';
        const topicLabelEn = topic === 'ekonomi' ? 'Economy' : 'Local Events';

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
            topic === 'ekonomi'
              ? `Latest economy and business update in ${meta.labelEn}, reported by ${source}.`
              : `Recent local news and community update from ${meta.labelEn}, reported by ${source}.`;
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
          id: `us-${region}-${topic}-${item.id}`,
          source,
          region,
          regionLabel: `${meta.labelTr} · ${topicLabelTr}`,
          title: titleTr,
          summary: summaryTr,
          usRegion: region,
          usRegionLabel: meta.labelTr,
          usRegionEnLabel: meta.labelEn,
          topic,
          topicLabel: topicLabelTr,
          topicEnLabel: topicLabelEn,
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
    saveUsNewsSnapshot(result);
    return result;
  }

  return readCachedUsNewsSnapshot();
}


