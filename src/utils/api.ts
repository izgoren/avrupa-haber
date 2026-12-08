import type {
  BursaEventItem,
  BursaPulseData,
  BursaWeather,
  MarketRates,
  NewsItem,
  PrayerTimesResponse,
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

export async function fetchMarketsDirect(force = false): Promise<MarketRates> {
  const cacheKey = 'pusula_fb_markets_v1';
  if (!force) {
    const fresh = readCached<MarketRates>(cacheKey, 45 * 1000);
    if (fresh) return fresh;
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

    const [fxResult, xauResult, xagResult, cryptoResult] = await Promise.allSettled([
      fetchWithTimeout('https://open.er-api.com/v6/latest/USD', {}, 7500),
      fetchWithTimeout('https://api.gold-api.com/price/XAU', {}, 7500),
      fetchWithTimeout('https://api.gold-api.com/price/XAG', {}, 7500),
      fetchCrypto(),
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
      bist100: null,
      bistStocks: [],
      updatedAt: xauJson.updatedAt || new Date().toISOString(),
      source: 'ExchangeRate-API, Gold-API & CoinGecko',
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
    enclosure?: { link?: string };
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
  /(?:loader|preloader|spinner|placeholder|no[-_]?image|noimage|default[-_]?(?:img|image|thumb|post|share|og)|og[-_]?default|favicon|sprite|blank\.|spacer\.|1x1|pixel\.|\/logo(?:[._/?-]|$)|site[-_]?logo|brand[-_]?logo|gstatic\.com\/news|lh3\.googleusercontent\.com\/J6_coFbogxhRI9iM864NL_liGXvsQp2AupsKei7z0cNNfDvGUmWUy20nuUhkREQyrpY4bEeIBuc)/i;

function sanitizeClientImageUrl(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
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

async function fetchRssViaRss2Json(config: {
  url: string;
  source: string;
  region: string;
  regionLabel: string;
}): Promise<NewsItem[]> {
  try {
    const endpoint = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(config.url)}`;
    const resp = await fetchWithTimeout(endpoint, {}, 8000);
    if (!resp.ok) return [];
    const data = (await resp.json()) as Rss2JsonResponse;
    if (data.status !== 'ok' || !Array.isArray(data.items)) return [];

    const items: NewsItem[] = [];
    for (const raw of data.items) {
      const title = stripHtmlTags(raw.title || '');
      const link = (raw.link || raw.guid || '').trim();
      if (!title || !/^https?:\/\//i.test(link)) continue;

      const bodyText = stripHtmlTags(raw.content || raw.description || '');
      const summary = bodyText.slice(0, 750) || title;
      const imageUrl =
        sanitizeClientImageUrl(raw.enclosure?.link) ||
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
    return items;
  } catch {
    return [];
  }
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

export async function fetchOverviewDirect(force = false): Promise<OverviewApiPayload> {
  const cacheKey = 'pusula_fb_overview_v1';
  if (!force) {
    const fresh = readCached<OverviewApiPayload>(cacheKey, 90 * 1000);
    if (fresh) return fresh;
  }

  const feeds = [
    {
      url: 'https://tr.euronews.com/rss?level=theme&name=europe',
      source: 'Euronews Türkçe',
      region: 'avrupa',
      regionLabel: 'Avrupa',
    },
    {
      url: 'https://rss.dw.com/xml/rss-tur-all',
      source: 'DW Türkçe',
      region: 'avrupa',
      regionLabel: 'Avrupa & Almanya',
    },
    {
      url: 'https://feeds.bbci.co.uk/turkce/rss.xml',
      source: 'BBC Türkçe',
      region: 'dunya',
      regionLabel: 'Dünya',
    },
    {
      url: 'https://www.aa.com.tr/tr/rss/default?cat=guncel',
      source: 'Anadolu Ajansı',
      region: 'turkiye',
      regionLabel: 'Türkiye',
    },
    {
      url: 'https://www.trthaber.com/gundem_articles.rss',
      source: 'TRT Haber',
      region: 'turkiye',
      regionLabel: 'Türkiye',
    },
    {
      url: 'https://www.ntv.com.tr/dunya.rss',
      source: 'NTV',
      region: 'dunya',
      regionLabel: 'Dünya',
    },
  ];

  const feedResults = await Promise.all(feeds.map(fetchRssViaRss2Json));
  const europeItems = deduplicateClientNews([...feedResults[0], ...feedResults[1]]).slice(0, 8);
  const countryHighlights = deduplicateClientNews([
    ...feedResults[1].slice(0, 3),
    ...feedResults[3].slice(0, 3),
    ...feedResults[2].slice(0, 2),
  ]).slice(0, 8);
  const allItems = deduplicateClientNews(interleaveNews(feedResults, 40));

  if (allItems.length === 0) {
    const stale = readCached<OverviewApiPayload>(cacheKey, 0, true);
    if (stale) return stale;
    throw new Error('Doğrudan haber akışı alınamadı');
  }

  const payload: OverviewApiPayload = {
    allItems,
    europeItems,
    emlakItems: [],
    countryHighlights,
    agencies: Array.from(new Set(allItems.map((item) => item.source))),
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
  const cacheKey = 'pusula_fb_bursa_v1';
  if (!force) {
    const fresh = readCached<BursaPulseData>(cacheKey, 90 * 1000);
    if (fresh) return fresh;
  }

  const [weatherRes, hakimiyetRes, olayRes] = await Promise.allSettled([
    fetchBursaWeatherDirect(),
    fetchRssViaRss2Json({
      url: 'https://www.bursahakimiyet.com.tr/rss',
      source: 'Bursa Hakimiyet',
      region: 'bursa',
      regionLabel: 'Bursa Yerel',
    }),
    fetchRssViaRss2Json({
      url: 'https://www.olay.com.tr/rss',
      source: 'Olay Bursa',
      region: 'bursa',
      regionLabel: 'Bursa Yerel',
    }),
  ]);
  const weather = weatherRes.status === 'fulfilled' ? weatherRes.value : null;
  const hakimiyet = hakimiyetRes.status === 'fulfilled' ? hakimiyetRes.value : [];
  const olay = olayRes.status === 'fulfilled' ? olayRes.value : [];

  const localNews = deduplicateClientNews(interleaveNews([hakimiyet, olay], 16));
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
        fetchRssViaRss2Json({
          url: `https://news.google.com/rss/search?q=${encodeURIComponent(cleanQuery)}&hl=tr&gl=TR&ceid=TR:tr`,
          source: 'Google Haberler',
          region: 'piyasa',
          regionLabel: 'Piyasa Haberleri',
        }),
        fetchRssViaRss2Json({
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
