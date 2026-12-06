import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import dotenv from 'dotenv';
import express from 'express';
import type { Request, Response } from 'express';
import { createHash } from 'node:crypto';
import { createServer as createHttpServer } from 'node:http';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;

const geminiAi = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

// speechMetadata and speechConfig require v1beta on @google/genai >= 3.0.0
const geminiTtsAi = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

function makeStableItemId(prefix: string, link: string): string {
  const digest = createHash('sha1').update(link).digest('base64url').slice(0, 16);
  return `${prefix}-${digest}`;
}

async function fetchWithTimeout(
  url: string,
  init: globalThis.RequestInit = {},
  timeoutMs = 6000
): Promise<globalThis.Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => {
    controller.abort();
  }, timeoutMs);
  try {
    return await fetch(url, {
      ...init,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timer);
  }
}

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
  fetchedAt: number;
  expiresAt: number;
}

interface ArticleReaderContent {
  title: string;
  lead: string;
  imageUrl?: string;
  siteName?: string;
  publishedAt?: string;
  paragraphs: string[];
  domain: string;
}

interface ArticleDetailResult {
  expandedSummary: string | null;
  article: ArticleReaderContent | null;
}

const newsCache = new Map<string, CacheEntry<NewsItem[]>>();
const detailCache = new Map<string, CacheEntry<ArticleDetailResult>>();
const imageEnrichCache = new Map<string, { url: string | null; expiresAt: number }>();
let marketsCache: CacheEntry<Record<string, unknown>> | null = null;
const prayerCache = new Map<string, CacheEntry<Record<string, unknown>>>();
let bursaCache: CacheEntry<Record<string, unknown>> | null = null;

const NEWS_TTL_MS = 90 * 1000;
const FORCE_COOLDOWN_MS = 10 * 1000;
const MARKETS_TTL_MS = 60 * 1000;
const PRAYER_TTL_MS = 30 * 60 * 1000;
const DETAIL_TTL_MS = 15 * 60 * 1000;
const IMAGE_ENRICH_TTL_MS = 30 * 60 * 1000;

const GENERAL_WORLD_AGENCY_FEEDS: string[] = [
  'https://tr.euronews.com/rss?level=theme&name=europe',
  'https://tr.euronews.com/rss',
  'https://rss.dw.com/xml/rss-tur-all',
  'https://feeds.bbci.co.uk/turkce/rss.xml',
  'https://www.aa.com.tr/tr/rss/default?cat=dunya',
  'https://www.trthaber.com/dunya_articles.rss',
  'https://www.ntv.com.tr/dunya.rss',
  'https://www.cnnturk.com/feed/rss/dunya/news',
  'https://www.haberturk.com/rss/kategori/dunya.xml',
  'https://www.hurriyet.com.tr/rss/dunya',
  'https://www.cumhuriyet.com.tr/rss/dunya.xml',
  'https://www.milliyet.com.tr/rss/rssnew/dunyarss.xml',
  'https://www.sabah.com.tr/rss/dunya.xml',
  'https://www.bloomberght.com/rss',
  'https://www.ekonomim.com/export/rss',
  'https://www.indyturk.com/rss.xml',
];

const REGION_FEEDS: Record<
  string,
  { label: string; urls: string[]; keywords?: string[]; includeGeneralMatch?: boolean }
> = {
  avrupa: {
    label: 'Avrupa',
    urls: [
      'https://tr.euronews.com/rss?level=theme&name=europe',
      'https://tr.euronews.com/rss?level=theme&name=business',
      'https://rss.dw.com/xml/rss-tur-all',
      'https://feeds.bbci.co.uk/turkce/rss.xml',
      'https://www.aa.com.tr/tr/rss/default?cat=dunya',
      'https://www.trthaber.com/dunya_articles.rss',
      'https://www.ntv.com.tr/dunya.rss',
      'https://www.cnnturk.com/feed/rss/dunya/news',
      'https://www.haberturk.com/rss/kategori/dunya.xml',
      'https://www.hurriyet.com.tr/rss/dunya',
      'https://www.cumhuriyet.com.tr/rss/dunya.xml',
      'https://www.milliyet.com.tr/rss/rssnew/dunyarss.xml',
      'https://www.sabah.com.tr/rss/dunya.xml',
      'https://www.bing.com/news/search?q=Avrupa+Birli%C4%9Fi+son+dakika+haberleri&format=rss&mkt=tr-TR',
    ],
    keywords: [
      'avrupa',
      'ab ',
      'ab\'',
      'brüksel',
      'almanya',
      'berlin',
      'fransa',
      'paris',
      'ingiltere',
      'londra',
      'britanya',
      'hollanda',
      'amsterdam',
      'avusturya',
      'viyana',
      'belçika',
      'isviçre',
      'zürih',
      'italya',
      'roma',
      'ispanya',
      'madrid',
      'yunanistan',
      'atina',
      'polonya',
      'isveç',
      'norveç',
      'danimarka',
      'finlandiya',
      'ukrayna',
      'macaristan',
      'romanya',
      'bulgaristan',
      'sırbistan',
      'portekiz',
      'irlanda',
      'euro',
      'ecb',
      'schengen',
      'nato',
      'strasbourg',
    ],
  },
  dunya: {
    label: 'Dünya',
    urls: [
      ...GENERAL_WORLD_AGENCY_FEEDS,
      'https://bianet.org/biamag.rss',
    ],
  },
  turkiye: {
    label: 'Türkiye',
    urls: [
      'https://www.aa.com.tr/tr/rss/default?cat=guncel',
      'https://www.aa.com.tr/tr/rss/default?cat=ekonomi',
      'https://www.trthaber.com/gundem_articles.rss',
      'https://www.trthaber.com/ekonomi_articles.rss',
      'https://www.ntv.com.tr/turkiye.rss',
      'https://www.cnnturk.com/feed/rss/turkiye/news',
      'https://www.haberturk.com/rss/manset.xml',
      'https://www.cumhuriyet.com.tr/rss/son_dakika.xml',
      'https://www.sabah.com.tr/rss/gundem.xml',
      'https://www.bloomberght.com/rss',
      'https://www.ekonomim.com/export/rss',
      'https://www.indyturk.com/rss.xml',
      'https://feeds.bbci.co.uk/turkce/rss.xml',
    ],
  },
  bursa: {
    label: 'Bursa',
    urls: [
      'https://www.bursahakimiyet.com.tr/rss',
      'https://www.olay.com.tr/rss',
      'https://www.bursahaber.com/rss',
      'https://www.yenidonem.com.tr/rss',
      'https://www.bursatv.com.tr/rss',
    ],
  },
  emlak: {
    label: 'Emlak Haberleri',
    urls: [
      'https://www.bing.com/news/search?q=tapu+harc%C4%B1+arsa+tarla+emlak+ceza&format=rss&mkt=tr-TR',
      'https://www.bing.com/news/search?q=emlak+vergisi+imar+cezas%C4%B1+tapu+devir&format=rss&mkt=tr-TR',
      'https://www.bing.com/news/search?q=tarla+arsa+konut+tapu+har%C3%A7+Resmi+Gazete&format=rss&mkt=tr-TR',
      'https://www.bing.com/news/search?q=kira+emlak+arsa+tapu+para+cezas%C4%B1&format=rss&mkt=tr-TR',
      'https://www.trthaber.com/ekonomi_articles.rss',
      'https://www.aa.com.tr/tr/rss/default?cat=ekonomi',
      'https://www.aa.com.tr/tr/rss/default?cat=guncel',
      'https://www.ntv.com.tr/ekonomi.rss',
      'https://www.cnnturk.com/feed/rss/ekonomi/news',
      'https://www.haberturk.com/rss/ekonomi.xml',
      'https://www.hurriyet.com.tr/rss/ekonomi',
      'https://www.milliyet.com.tr/rss/rssnew/ekonomirss.xml',
      'https://www.sabah.com.tr/rss/ekonomi.xml',
      'https://www.cumhuriyet.com.tr/rss/ekonomi.xml',
      'https://www.bloomberght.com/rss',
      'https://www.ekonomim.com/export/rss',
    ],
    keywords: [
      'emlak',
      'tapu',
      'arsa',
      'tarla',
      'konut',
      'tapu harc',
      'harç',
      'imar cezası',
      'para cezası',
      'idari para cezası',
      'vergi cezası',
      'emlak vergisi',
      'kira',
      'kat mülkiyeti',
      'rayiç',
      'kadastro',
      'tarım arazisi',
      'kamulaştırma',
      'toki',
      'kentsel dönüşüm',
      'gayrimenkul',
      'ecrimisil',
      'iskan',
      'yapı ruhsat',
      'ipotek',
      'hisseli',
      'resmi gazete',
      'yapı kayıt',
      'çevre temizlik',
      'değer artış kazancı',
    ],
  },
  almanya: {
    label: 'Almanya',
    urls: [
      'https://rss.dw.com/xml/rss-tur-all',
      'https://www.bing.com/news/search?q=Almanya+son+dakika+ekonomi+siyaset&format=rss&mkt=tr-TR',
    ],
    keywords: ['almanya', 'berlin', 'münih', 'frankfurt', 'hamburg', 'köln', 'alman', 'bundestag', 'merz', 'scholz'],
    includeGeneralMatch: true,
  },
  fransa: {
    label: 'Fransa',
    urls: [
      'https://www.bing.com/news/search?q=Fransa+son+dakika+haberleri&format=rss&mkt=tr-TR',
    ],
    keywords: ['fransa', 'paris', 'macron', 'fransız', 'lyon', 'marsilya'],
    includeGeneralMatch: true,
  },
  ingiltere: {
    label: 'İngiltere',
    urls: [
      'https://feeds.bbci.co.uk/turkce/rss.xml',
      'https://www.bing.com/news/search?q=%C4%B0ngiltere+Londra+son+dakika+haberleri&format=rss&mkt=tr-TR',
    ],
    keywords: ['ingiltere', 'londra', 'britanya', 'birleşik krallık', 'ingiliz', 'starmer'],
    includeGeneralMatch: true,
  },
  hollanda: {
    label: 'Hollanda',
    urls: [
      'https://www.bing.com/news/search?q=Hollanda+son+dakika+haberleri&format=rss&mkt=tr-TR',
    ],
    keywords: ['hollanda', 'amsterdam', 'lahey', 'rotterdam', 'hollandalı'],
    includeGeneralMatch: true,
  },
  avusturya: {
    label: 'Avusturya',
    urls: [
      'https://www.bing.com/news/search?q=Avusturya+Viyana+son+dakika+haberleri&format=rss&mkt=tr-TR',
    ],
    keywords: ['avusturya', 'viyana', 'avusturyalı'],
    includeGeneralMatch: true,
  },
  belcika: {
    label: 'Belçika',
    urls: [
      'https://www.bing.com/news/search?q=Bel%C3%A7ika+Br%C3%BCksel+son+dakika+haberleri&format=rss&mkt=tr-TR',
    ],
    keywords: ['belçika', 'brüksel', 'anvers', 'flaman'],
    includeGeneralMatch: true,
  },
  isvicre: {
    label: 'İsviçre',
    urls: [
      'https://www.bing.com/news/search?q=%C4%B0svi%C3%A7re+Z%C3%BCrih+Cenevre+haberleri&format=rss&mkt=tr-TR',
    ],
    keywords: ['isviçre', 'zürih', 'cenevre', 'bern', 'davos'],
    includeGeneralMatch: true,
  },
  italya: {
    label: 'İtalya',
    urls: [
      'https://www.bing.com/news/search?q=%C4%B0talya+Roma+son+dakika+haberleri&format=rss&mkt=tr-TR',
    ],
    keywords: ['italya', 'roma', 'milano', 'meloni', 'italyan', 'vatikan'],
    includeGeneralMatch: true,
  },
  ispanya: {
    label: 'İspanya',
    urls: [
      'https://www.bing.com/news/search?q=%C4%B0spanya+Madrid+son+dakika+haberleri&format=rss&mkt=tr-TR',
    ],
    keywords: ['ispanya', 'madrid', 'barselona', 'sanchez', 'ispanyol'],
    includeGeneralMatch: true,
  },
  abd: {
    label: 'ABD',
    urls: [
      'https://www.bing.com/news/search?q=ABD+Washington+son+dakika+haberleri&format=rss&mkt=tr-TR',
    ],
    keywords: ['abd', 'washington', 'new york', 'trump', 'beyaz saray', 'pentagon', 'fed', 'amerikan'],
    includeGeneralMatch: true,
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
    '&hellip;': '...',
  };
  let out = input.replace(
    /&(amp|lt|gt|quot|#39|apos|nbsp|rsquo|lsquo|ldquo|rdquo|mdash|ndash|hellip);/gi,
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
  const withoutTags = decoded.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ');
  return decodeHtmlEntities(withoutTags).replace(/\s+/g, ' ').trim();
}

function extractTag(block: string, tagName: string): string {
  const escaped = tagName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`<${escaped}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${escaped}>`, 'i');
  const match = block.match(regex);
  return match ? match[1].trim() : '';
}

function extractAtomLink(block: string): string {
  const relAlt = block.match(/<link[^>]+rel=["']alternate["'][^>]+href=["']([^"']+)["']/i);
  if (relAlt) return relAlt[1].trim();
  const anyHref = block.match(/<link[^>]+href=["']([^"']+)["']/i);
  if (anyHref) return anyHref[1].trim();
  return stripCdata(extractTag(block, 'link'));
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

function isPublicSafeUrl(rawUrl: string): URL | null {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    if (parsed.port && parsed.port !== '80' && parsed.port !== '443') return null;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host.endsWith('.local') ||
      host.endsWith('.internal') ||
      host === '0.0.0.0' ||
      host === '::1'
    ) {
      return null;
    }
    const ipVersion = net.isIP(host);
    if (ipVersion === 4) {
      const parts = host.split('.').map(Number);
      if (
        parts[0] === 10 ||
        parts[0] === 127 ||
        parts[0] === 0 ||
        (parts[0] === 169 && parts[1] === 254) ||
        (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) ||
        (parts[0] === 192 && parts[1] === 168)
      ) {
        return null;
      }
    } else if (ipVersion === 6) {
      if (host.startsWith('fc') || host.startsWith('fd') || host.startsWith('fe80') || host === '::1') {
        return null;
      }
    }
    return parsed;
  } catch {
    return null;
  }
}

function isBadOrPlaceholderImageUrl(url: string): boolean {
  const lower = url.toLowerCase();
  return (
    /(?:loader|preloader|spinner|placeholder|no[-_]?image|noimage|default[-_]?(?:img|image|thumb|post)|favicon|sprite|blank\.|spacer\.|1x1|pixel\.|cw150h84|cw1\d{2}h\d{2}|\/logo(?:[._/?-]|$)|site[-_]?logo|brand[-_]?logo)/i.test(
      lower
    ) || lower.endsWith('.svg')
  );
}

function sanitizeImageCandidate(raw: string): string | undefined {
  const valid = sanitizeHttpUrl(raw);
  if (!valid || isBadOrPlaceholderImageUrl(valid)) return undefined;
  return valid;
}

function extractImageFromItem(block: string): string | undefined {
  const mediaMatch = block.match(/<(?:media:content|media:thumbnail|enclosure)[^>]+url=["']([^"']+)["']/i);
  if (mediaMatch) {
    const valid = sanitizeImageCandidate(mediaMatch[1]);
    if (valid) return valid;
  }
  const directImgTag = cleanText(extractTag(block, 'image'));
  if (directImgTag && directImgTag.startsWith('http')) {
    const valid = sanitizeImageCandidate(directImgTag);
    if (valid) return valid;
  }
  const newsImg = cleanText(extractTag(block, 'News:Image'));
  if (newsImg) {
    const valid = sanitizeImageCandidate(newsImg.replace(/^http:\/\//i, 'https://'));
    if (valid) return valid;
  }
  const desc = stripCdata(extractTag(block, 'description') || extractTag(block, 'content:encoded'));
  const imgMatch = desc.match(/<img[^>]+src=["']([^"']+)["']/i);
  if (imgMatch) {
    const valid = sanitizeImageCandidate(imgMatch[1]);
    if (valid) return valid;
  }
  return undefined;
}

const SIMILARITY_STOPWORDS = new Set([
  've', 'ile', 'bir', 'bu', 'da', 'de', 'ki', 'icin', 'son', 'dakika', 'haber', 'haberi',
  'haberleri', 'yeni', 'buyuk', 'iliskin', 'hakkinda', 'gore', 'cok', 'daha', 'ne', 'var',
  'mi', 'mu', 'oldu', 'etti', 'yapti', 'basladi', 'acikladi', 'dikkat', 'iste', 'bugun',
  'yarin', 'artik', 'sonra', 'once', 'karsi', 'uzerine', 'tarafindan', 'olarak', 'kadar',
  'belediyesi', 'bursa', 'bursada', 'bursanin', 'turkiye', 'turkiyede', 'turkiyenin',
  'avrupa', 'avrupada', 'dunya', 'devam', 'ozel', 'resmi', 'onemli', 'karar', 'karari',
]);

function normalizeTurkishForCompare(text: string): string {
  return text
    .toLocaleLowerCase('tr-TR')
    .replace(/ç/g, 'c')
    .replace(/ğ/g, 'g')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ş/g, 's')
    .replace(/ü/g, 'u')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function stemTurkishToken(w: string): string {
  if (w.length <= 4) return w;
  let s = w;
  s = s.replace(/(lar|ler)(i|in|inin|ine|ini|a|e|da|de|dan|den)?$/, '');
  s = s.replace(/(nin|nun|yin|yun|ini|unu|ina|una|ine|une|inde|inda|inden|indan)$/, '');
  s = s.replace(/(dan|den|tan|ten|daki|deki)$/, '');
  if (s.length >= 5) {
    s = s.replace(/(in|un|im|um|si|su|yi|yu|ya|ye|da|de|ta|te|i|u|e|a)$/, '');
  }
  if (s.endsWith('b')) s = `${s.slice(0, -1)}p`;
  return s.length >= 4 ? s : w;
}

function extractTopicTokens(title: string): string[] {
  const norm = normalizeTurkishForCompare(title);
  return Array.from(
    new Set(
      norm
        .split(' ')
        .filter((w) => (w.length >= 4 || /^\d{2,}$/.test(w)) && !SIMILARITY_STOPWORDS.has(w))
        .map(stemTurkishToken)
        .filter((w) => !SIMILARITY_STOPWORDS.has(w))
    )
  );
}

function areHeadlinesSimilar(normA: string, tokensA: string[], normB: string, tokensB: string[]): boolean {
  if (!normA || !normB) return false;
  if (normA.slice(0, 38) === normB.slice(0, 38)) return true;
  if (tokensA.length === 0 || tokensB.length === 0) return false;

  const setB = new Set(tokensB);
  let shared = 0;
  let sharedLong = 0;
  for (const t of tokensA) {
    if (setB.has(t)) {
      shared++;
      if (t.length >= 6) sharedLong++;
    }
  }
  if (shared < 2) return false;

  const minLen = Math.min(tokensA.length, tokensB.length);
  const unionLen = tokensA.length + tokensB.length - shared;
  const overlapRatio = shared / minLen;
  const jaccard = shared / unionLen;

  return sharedLong >= 2 || overlapRatio >= 0.45 || jaccard >= 0.34;
}

function deduplicateSimilarNews<T extends NewsItem>(items: T[]): T[] {
  // Prefer keeping the version with a verified photo if two similar headlines compete
  const prioritized = [...items].sort((a, b) => {
    const aHasImg = a.imageUrl ? 1 : 0;
    const bHasImg = b.imageUrl ? 1 : 0;
    if (aHasImg !== bHasImg) return bHasImg - aHasImg;
    return 0;
  });

  const kept: { item: T; norm: string; tokens: string[] }[] = [];
  for (const item of prioritized) {
    const norm = normalizeTurkishForCompare(item.title);
    const tokens = extractTopicTokens(item.title);
    const isDuplicate = kept.some((k) => areHeadlinesSimilar(k.norm, k.tokens, norm, tokens));
    if (!isDuplicate) {
      kept.push({ item, norm, tokens });
    }
  }

  // Restore original relative order of kept items
  const keptIds = new Set(kept.map((k) => k.item.id));
  return items.filter((item) => keptIds.has(item.id));
}

async function fetchArticleOgImage(rawUrl: string): Promise<string | undefined> {
  const safeUrl = isPublicSafeUrl(rawUrl);
  if (!safeUrl) return undefined;
  const key = safeUrl.toString();
  const cached = imageEnrichCache.get(key);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.url || undefined;
  }

  try {
    const resp = await fetchWithTimeout(
      key,
      {
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; AvrupaPusula/1.0)',
          Accept: 'text/html,application/xhtml+xml',
        },
      },
      2800
    );
    if (!resp.ok) {
      imageEnrichCache.set(key, { url: null, expiresAt: Date.now() + 5 * 60 * 1000 });
      return undefined;
    }
    const contentType = resp.headers.get('content-type') || '';
    if (!contentType.includes('text/html') && !contentType.includes('application/xhtml')) {
      imageEnrichCache.set(key, { url: null, expiresAt: Date.now() + 5 * 60 * 1000 });
      return undefined;
    }
    const html = await resp.text();
    const ogRaw =
      extractMetaContent(html, 'property', 'og:image') ||
      extractMetaContent(html, 'name', 'twitter:image');
    const resolved = ogRaw
      ? sanitizeImageCandidate(
          ogRaw.startsWith('http') ? ogRaw : new URL(ogRaw, key).toString()
        )
      : undefined;
    imageEnrichCache.set(key, {
      url: resolved ?? null,
      expiresAt: Date.now() + IMAGE_ENRICH_TTL_MS,
    });
    return resolved;
  } catch {
    imageEnrichCache.set(key, { url: null, expiresAt: Date.now() + 3 * 60 * 1000 });
    return undefined;
  }
}

async function enrichItemsWithOgImages<T extends NewsItem>(items: T[], maxToFetch = 16): Promise<T[]> {
  const needImage = items
    .filter((item) => !item.imageUrl || isBadOrPlaceholderImageUrl(item.imageUrl))
    .slice(0, maxToFetch);

  if (needImage.length === 0) return items;

  const results = await Promise.allSettled(
    needImage.map(async (item) => ({
      id: item.id,
      imageUrl: await fetchArticleOgImage(item.link),
    }))
  );

  const fetchedUrlCounts = new Map<string, number>();
  const enrichedMap = new Map<string, string>();
  for (const r of results) {
    if (r.status === 'fulfilled' && r.value.imageUrl) {
      fetchedUrlCounts.set(r.value.imageUrl, (fetchedUrlCounts.get(r.value.imageUrl) ?? 0) + 1);
      enrichedMap.set(r.value.id, r.value.imageUrl);
    }
  }

  return items.map((item) => {
    const cleanExisting = item.imageUrl && !isBadOrPlaceholderImageUrl(item.imageUrl)
      ? item.imageUrl
      : undefined;
    const fetched = enrichedMap.get(item.id);
    // Reject generic sitewide fallback og:image shared by multiple unrelated article links
    const uniqueFetched =
      fetched && (fetchedUrlCounts.get(fetched) ?? 0) === 1 ? fetched : undefined;
    return {
      ...item,
      imageUrl: cleanExisting || uniqueFetched,
    };
  });
}

function isBoilerplateSummary(text: string): boolean {
  const lower = text.toLocaleLowerCase('tr-TR');
  return (
    lower.includes('sitesi’nde yer almaktadır') ||
    lower.includes('sitesinde yer almaktadır') ||
    lower.includes('son dakika haberleri için tıklayın') ||
    lower.includes('güncel haberler ve gelişmeler') ||
    /haberleri,?\s*türkiye['’]de ve dünyada/i.test(lower)
  );
}

function buildExpandedSummary(
  title: string,
  descRaw: string,
  contentRaw: string,
  regionLabel: string,
  source: string
): string {
  const descClean = cleanText(descRaw);
  const contentClean = cleanText(contentRaw);

  let combined = '';
  if (contentClean.length > descClean.length + 40) {
    if (descClean.length > 35 && !contentClean.toLowerCase().startsWith(descClean.slice(0, 35).toLowerCase())) {
      combined = `${descClean} ${contentClean}`;
    } else {
      combined = contentClean;
    }
  } else {
    combined = descClean || contentClean;
  }

  // Remove repeated headline prefix if present
  const normalizedTitle = title.toLowerCase();
  if (combined.toLowerCase().startsWith(normalizedTitle)) {
    combined = combined.slice(title.length).replace(/^[\s\-–·:|]+/, '').trim();
  }

  // Strip common "Devamı için..." / "Haberin devamı..." trailing noise
  combined = combined
    .replace(/\s*(?:Haberin devamı|Devamını oku|Devamı için tıklayın|Read more)[\s.…]*$/i, '')
    .trim();

  if (!combined || combined === source || combined.length < 24 || isBoilerplateSummary(combined)) {
    return `${regionLabel} gündemine ilişkin öne çıkan gelişme ${source} kaynaklı akışta aktarıldı. Başlık kapsamındaki ayrıntıları incelemek için haberi açabilirsiniz.`;
  }

  const MAX_LEN = 720;
  if (combined.length <= MAX_LEN) {
    return combined;
  }

  // Trim cleanly at a sentence boundary if possible
  const slice = combined.slice(0, MAX_LEN);
  const lastSentenceEnd = Math.max(slice.lastIndexOf('. '), slice.lastIndexOf('! '), slice.lastIndexOf('? '));
  if (lastSentenceEnd > 320) {
    return slice.slice(0, lastSentenceEnd + 1).trim();
  }
  const lastSpace = slice.lastIndexOf(' ');
  return `${lastSpace > 450 ? slice.slice(0, lastSpace) : slice}...`;
}

function inferFallbackSource(url: string): string {
  if (url.includes('euronews')) return 'Euronews Türkçe';
  if (url.includes('trthaber')) return 'TRT Haber';
  if (url.includes('aa.com.tr')) return 'Anadolu Ajansı';
  if (url.includes('dw.com')) return 'DW Türkçe';
  if (url.includes('bbci.co.uk')) return 'BBC Türkçe';
  if (url.includes('ntv.com.tr')) return 'NTV';
  if (url.includes('cnnturk.com')) return 'CNN Türk';
  if (url.includes('haberturk.com')) return 'Habertürk';
  if (url.includes('hurriyet.com.tr')) return 'Hürriyet';
  if (url.includes('cumhuriyet.com.tr')) return 'Cumhuriyet';
  if (url.includes('milliyet.com.tr')) return 'Milliyet';
  if (url.includes('sabah.com.tr')) return 'Sabah';
  if (url.includes('bloomberght.com')) return 'Bloomberg HT';
  if (url.includes('ekonomim.com')) return 'Ekonomim';
  if (url.includes('indyturk.com')) return 'Independent Türkçe';
  if (url.includes('bianet.org')) return 'Bianet';
  if (url.includes('bursahakimiyet.com.tr')) return 'Bursa Hakimiyet';
  if (url.includes('olay.com.tr')) return 'Olay Bursa';
  if (url.includes('bursahaber.com')) return 'Bursa Haber';
  if (url.includes('yenidonem.com.tr')) return 'Yeni Dönem';
  if (url.includes('bursatv.com.tr')) return 'Bursa TV';
  if (url.includes('enbursa.com')) return 'enBursa';
  if (url.includes('sehirtiyatrosu.bursa.bel.tr')) return 'Bursa Şehir Tiyatrosu';
  if (url.includes('nilufer.bel.tr')) return 'Nilüfer Belediyesi';
  if (url.includes('biletinial.com')) return 'Biletinial Bursa';
  if (url.includes('bursa.bel.tr')) return 'Bursa Büyükşehir Belediyesi';
  return 'Gündem';
}

function parseFeedXml(xml: string, regionKey: string, regionLabel: string, fallbackSource: string): NewsItem[] {
  const items: NewsItem[] = [];
  const rssMatches = xml.match(/<item\b[\s\S]*?<\/item>/gi) || [];
  const atomMatches = rssMatches.length === 0 ? xml.match(/<entry\b[\s\S]*?<\/entry>/gi) || [] : [];
  const blocks = rssMatches.length > 0 ? rssMatches : atomMatches;
  const isAtom = rssMatches.length === 0 && atomMatches.length > 0;

  for (let i = 0; i < blocks.length && items.length < 25; i++) {
    const block = blocks[i];
    const rawTitle = cleanText(extractTag(block, 'title'));
    const rawLink = isAtom ? extractAtomLink(block) : stripCdata(extractTag(block, 'link'));
    const link = sanitizeHttpUrl(rawLink);
    if (!rawTitle || !link) continue;

    // Skip generic category hub titles like "Almanya Haberleri"
    const lowerTitle = rawTitle.toLocaleLowerCase('tr-TR');
    if (
      rawTitle.length < 20 ||
      lowerTitle === `${regionLabel.toLocaleLowerCase('tr-TR')} haberleri` ||
      lowerTitle.endsWith('haberleri - son dakika')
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

    source = source.replace(/\s+on MSN$/i, '').trim();
    if (source.toUpperCase() === 'BLOOMBERG HT') {
      source = 'Bloomberg HT';
    }

    const rawDesc = isAtom
      ? extractTag(block, 'summary') || extractTag(block, 'description')
      : extractTag(block, 'description');
    const rawContent = extractTag(block, 'content:encoded') || extractTag(block, 'content');

    const summary = buildExpandedSummary(title, rawDesc, rawContent, regionLabel, source);

    const rawPubDate = cleanText(
      extractTag(block, 'pubDate') || extractTag(block, 'updated') || extractTag(block, 'published')
    );
    const parsedDate = rawPubDate ? new Date(rawPubDate) : new Date();
    const publishedAt = Number.isNaN(parsedDate.getTime()) ? new Date().toISOString() : parsedDate.toISOString();

    const imageUrl = extractImageFromItem(block);
    const id = makeStableItemId(regionKey, link);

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

function matchesKeywords(item: NewsItem, keywords: string[]): boolean {
  const haystack = ` ${item.title} ${item.summary} `.toLocaleLowerCase('tr-TR');
  return keywords.some((kw) => haystack.includes(kw));
}

function interleaveByAgency(items: NewsItem[], limit: number): NewsItem[] {
  // Sort newest first globally, then round-robin across distinct agencies so one outlet never dominates
  const sorted = [...items].sort(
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
  const result: NewsItem[] = [];
  let round = 0;

  while (result.length < limit) {
    let addedInRound = false;
    for (const queue of agencyQueues) {
      if (round < queue.length) {
        result.push(queue[round]);
        addedInRound = true;
        if (result.length >= limit) break;
      }
    }
    if (!addedInRound) break;
    round++;
  }

  return result;
}

async function fetchFeedUrl(feedUrl: string, regionKey: string, regionLabel: string): Promise<NewsItem[]> {
  const resp = await fetchWithTimeout(
    feedUrl,
    {
      headers: {
        'User-Agent': 'AvrupaPusula/1.0 (+https://avrupapusula.local)',
        Accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml',
      },
    },
    5000
  );
  if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
  const xml = await resp.text();
  return parseFeedXml(xml, regionKey, regionLabel, inferFallbackSource(feedUrl));
}

async function fetchRegionNews(regionKey: string, forceRefresh = false): Promise<NewsItem[]> {
  const safeKey = Object.prototype.hasOwnProperty.call(REGION_FEEDS, regionKey) ? regionKey : 'avrupa';
  const cached = newsCache.get(safeKey);
  const now = Date.now();

  if (cached) {
    const cooldownActive = now - cached.fetchedAt < FORCE_COOLDOWN_MS;
    if ((!forceRefresh && cached.expiresAt > now) || (forceRefresh && cooldownActive)) {
      return cached.data;
    }
  }

  const config = REGION_FEEDS[safeKey];
  const urlsToFetch = config.includeGeneralMatch
    ? Array.from(new Set([...config.urls, ...GENERAL_WORLD_AGENCY_FEEDS]))
    : config.urls;

  const results = await Promise.allSettled(
    urlsToFetch.map((feedUrl) => fetchFeedUrl(feedUrl, safeKey, config.label))
  );

  const primarySet = new Set(config.urls);
  const merged: NewsItem[] = [];
  const seenTitles = new Set<string>();

  urlsToFetch.forEach((url, idx) => {
    const r = results[idx];
    if (r.status !== 'fulfilled') return;
    const isPrimaryFeed = primarySet.has(url);

    for (const item of r.value) {
      // For Avrupa or country tabs using general agency feeds, require keyword relevance unless it came from a dedicated feed (like Euronews Europe / Bing country query)
      const isDedicatedEuropeFeed =
        url.includes('name=europe') || url.includes('bing.com/news/search');

      if (config.keywords && !isDedicatedEuropeFeed && (!isPrimaryFeed || safeKey === 'avrupa' || safeKey === 'emlak' || safeKey === 'almanya' || safeKey === 'ingiltere')) {
        if (!matchesKeywords(item, config.keywords)) {
          continue;
        }
        if (safeKey === 'emlak') {
          const lower = `${item.title} ${item.summary}`.toLocaleLowerCase('tr-TR');
          if (/(süper lig|şampiyonlar ligi|uefa|ceza sahası|kırmızı kart|penaltı|maçını.*yönetecek|teknik direktör)/i.test(lower)) {
            continue;
          }
        }
      }

      const normKey = item.title
        .toLocaleLowerCase('tr-TR')
        .replace(/[^\p{L}\p{N}\s]/gu, '')
        .slice(0, 56);
      if (!seenTitles.has(normKey)) {
        seenTitles.add(normKey);
        merged.push(item);
      }
    }
  });

  // Fallback if strict keyword filter left too few items on Europe/Country
  if (merged.length < 6 && config.keywords) {
    for (let idx = 0; idx < urlsToFetch.length; idx++) {
      const r = results[idx];
      if (r.status !== 'fulfilled') continue;
      if (!primarySet.has(urlsToFetch[idx])) continue;
      for (const item of r.value) {
        const normKey = item.title
          .toLocaleLowerCase('tr-TR')
          .replace(/[^\p{L}\p{N}\s]/gu, '')
          .slice(0, 56);
        if (!seenTitles.has(normKey)) {
          seenTitles.add(normKey);
          merged.push(item);
        }
      }
    }
  }

  const deduped = deduplicateSimilarNews(merged);
  const diversified = interleaveByAgency(deduped, 32);

  if (diversified.length > 0) {
    newsCache.set(safeKey, {
      data: diversified,
      fetchedAt: now,
      expiresAt: now + NEWS_TTL_MS,
    });
    return diversified;
  }

  if (cached) return cached.data;
  return [];
}

function extractMetaContent(html: string, attrName: 'property' | 'name', attrVal: string): string {
  const escaped = attrVal.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const m1 = html.match(
    new RegExp(`<meta[^>]+${attrName}=["']${escaped}["'][^>]+content=["']([^"']+)["']`, 'i')
  );
  if (m1) return cleanText(m1[1]);
  const m2 = html.match(
    new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]+${attrName}=["']${escaped}["']`, 'i')
  );
  return m2 ? cleanText(m2[1]) : '';
}

async function fetchArticleExpandedText(rawUrl: string): Promise<ArticleDetailResult> {
  const safeUrl = isPublicSafeUrl(rawUrl);
  if (!safeUrl) return { expandedSummary: null, article: null };

  const key = safeUrl.toString();
  const cached = detailCache.get(key);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  try {
    const resp = await fetchWithTimeout(
      key,
      {
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; AvrupaPusula/1.0)',
          Accept: 'text/html,application/xhtml+xml',
        },
      },
      5500
    );
    if (!resp.ok) return { expandedSummary: null, article: null };
    const contentType = resp.headers.get('content-type') || '';
    if (!contentType.includes('text/html') && !contentType.includes('application/xhtml')) {
      return { expandedSummary: null, article: null };
    }

    const html = await resp.text();
    const ogTitle = extractMetaContent(html, 'property', 'og:title') || cleanText(extractTag(html, 'title'));
    const ogDesc =
      extractMetaContent(html, 'property', 'og:description') ||
      extractMetaContent(html, 'name', 'description');
    const ogImageRaw = extractMetaContent(html, 'property', 'og:image');
    const imageUrl = ogImageRaw ? sanitizeHttpUrl(ogImageRaw) || undefined : undefined;
    const siteName = extractMetaContent(html, 'property', 'og:site_name') || undefined;
    const publishedAt =
      extractMetaContent(html, 'property', 'article:published_time') || undefined;

    const cleanedHtml = html
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
      .replace(/<nav[\s\S]*?<\/nav>/gi, ' ')
      .replace(/<header[\s\S]*?<\/header>/gi, ' ')
      .replace(/<footer[\s\S]*?<\/footer>/gi, ' ')
      .replace(/<aside[\s\S]*?<\/aside>/gi, ' ')
      .replace(/<form[\s\S]*?<\/form>/gi, ' ');

    const paragraphs: string[] = [];
    const seen = new Set<string>();

    // Prefer <article> or <main> content if present
    const articleMatch = cleanedHtml.match(/<article\b[\s\S]*?<\/article>/i);
    const mainMatch = !articleMatch ? cleanedHtml.match(/<main\b[\s\S]*?<\/main>/i) : null;
    const scope = articleMatch ? articleMatch[0] : mainMatch ? mainMatch[0] : cleanedHtml;

    const blockMatches = scope.match(/<(?:p|h2|h3|blockquote)\b[^>]*>[\s\S]*?<\/(?:p|h2|h3|blockquote)>/gi) || [];
    for (const block of blockMatches) {
      const text = cleanText(block);
      if (text.length < 40) continue;
      if (
        /çerez|cookie|abone ol|kvkk|gizlilik politikası|tüm hakları saklıdır|reklam|bizi takip edin|haberleri için tıklayın|google news/i.test(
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
      if (paragraphs.length >= 30) break;
    }

    if (paragraphs.length === 0 && ogDesc && ogDesc.length > 40) {
      paragraphs.push(ogDesc);
    }

    const previewParagraphs = paragraphs.slice(0, 4);
    const expandedSummary = previewParagraphs.join('\n\n').trim() || null;
    const domain = safeUrl.hostname.replace(/^www\./, '');

    const result: ArticleDetailResult = {
      expandedSummary,
      article: paragraphs.length > 0 || ogDesc
        ? {
            title: ogTitle,
            lead: ogDesc,
            imageUrl,
            siteName,
            publishedAt,
            paragraphs,
            domain,
          }
        : null,
    };

    detailCache.set(key, {
      data: result,
      fetchedAt: Date.now(),
      expiresAt: Date.now() + DETAIL_TTL_MS,
    });
    return result;
  } catch {
    return { expandedSummary: null, article: null };
  }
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
    const resp = await fetchWithTimeout(
      `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(ticker)}?interval=1d&range=2d`,
      {
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; AvrupaPusula/1.0)',
          Accept: 'application/json',
        },
      },
      4500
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
    const cgRes = await fetchWithTimeout(
      'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum&vs_currencies=usd&include_24hr_change=true',
      {},
      4500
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
    fetchWithTimeout('https://api.gold-api.com/price/BTC', {}, 4000),
    fetchWithTimeout('https://api.gold-api.com/price/ETH', {}, 4000),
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

async function fetchMarketsData(forceRefresh = false) {
  const now = Date.now();
  if (marketsCache) {
    const cooldownActive = now - marketsCache.fetchedAt < FORCE_COOLDOWN_MS;
    if ((!forceRefresh && marketsCache.expiresAt > now) || (forceRefresh && cooldownActive)) {
      return marketsCache.data;
    }
  }

  try {
    const settled = await Promise.allSettled([
      fetchWithTimeout('https://open.er-api.com/v6/latest/USD', {}, 5500),
      fetchWithTimeout('https://api.gold-api.com/price/XAU', {}, 5500),
      fetchWithTimeout('https://api.gold-api.com/price/XAG', {}, 5500),
      fetchCryptoUsd(),
      ...BIST_SYMBOLS.map((b) => fetchYahooQuote(b.ticker, b.symbol, b.name)),
    ]);

    const fxSettled = settled[0];
    const xauSettled = settled[1];
    const xagSettled = settled[2];
    const cryptoSettled = settled[3];
    const bistResults = settled
      .slice(4)
      .map((r) => (r.status === 'fulfilled' ? (r.value as BistQuote | null) : null));

    if (
      fxSettled.status !== 'fulfilled' ||
      !fxSettled.value.ok ||
      xauSettled.status !== 'fulfilled' ||
      !xauSettled.value.ok
    ) {
      throw new Error('Market API error');
    }

    const fxJson = (await fxSettled.value.json()) as {
      rates?: Record<string, number>;
      time_last_update_utc?: string;
    };
    const xauJson = (await xauSettled.value.json()) as { price?: number; updatedAt?: string };
    const xagJson =
      xagSettled.status === 'fulfilled' && xagSettled.value.ok
        ? ((await xagSettled.value.json()) as { price?: number; updatedAt?: string })
        : { price: 0 };
    const cryptoData =
      cryptoSettled.status === 'fulfilled'
        ? (cryptoSettled.value as {
            btcUsd: number;
            btcChange24h: number;
            ethUsd: number;
            ethChange24h: number;
          })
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

    marketsCache = { data: payload, fetchedAt: now, expiresAt: now + MARKETS_TTL_MS };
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

  const resp = await fetchWithTimeout(endpoint, {}, 6000);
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

  const displayCity = hasCoords ? 'Mevcut Konum' : city === 'Istanbul' ? 'İstanbul' : city;
  const displayCountry = hasCoords ? '' : country === 'Turkey' ? 'Türkiye' : country;

  const payload = {
    city: displayCity,
    country: displayCountry,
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

  prayerCache.set(cacheKey, {
    data: payload,
    fetchedAt: Date.now(),
    expiresAt: Date.now() + PRAYER_TTL_MS,
  });
  return payload;
}

interface BursaEventPayload extends NewsItem {
  categoryTag?: string;
  dateText?: string;
  venue?: string;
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

async function fetchBursaWeather() {
  try {
    const resp = await fetchWithTimeout(
      'https://api.open-meteo.com/v1/forecast?latitude=40.1885&longitude=29.0610&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,relative_humidity_2m&timezone=Europe%2FIstanbul',
      {},
      4500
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

async function fetchBiletinialBursaList(
  url: string,
  regionLabel: string,
  categoryTag: string,
  venue: string
): Promise<BursaEventPayload[]> {
  const items: BursaEventPayload[] = [];
  try {
    const resp = await fetchWithTimeout(
      url,
      {
        headers: {
          'User-Agent': 'AvrupaPusula/1.0 (+https://avrupapusula.local)',
          Accept: 'text/html,application/xhtml+xml',
        },
      },
      5500
    );
    if (!resp.ok) return items;
    const html = await resp.text();
    const ldMatches = [...html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
    for (const m of ldMatches) {
      try {
        const parsed = JSON.parse(m[1]) as {
          '@type'?: string;
          itemListElement?: Array<{ url?: string; name?: string }>;
        };
        if (parsed['@type'] !== 'ItemList' || !Array.isArray(parsed.itemListElement)) continue;
        for (const el of parsed.itemListElement.slice(0, 10)) {
          const link = el.url ? sanitizeHttpUrl(el.url) : '';
          const title = el.name ? cleanText(el.name) : '';
          if (!link || !title) continue;
          const lower = title.toLocaleLowerCase('tr-TR');
          const inferredCategory = lower.includes('müzikal')
            ? 'Müzikal'
            : lower.includes('konser') || lower.includes('orkestra') || lower.includes('koro')
            ? 'Müzikal & Konser'
            : categoryTag;
          items.push({
            id: makeStableItemId('biletinial', link),
            title,
            summary: `${title} — ${inferredCategory} · Bursa sahne ve etkinlik takviminde yer alan program.`,
            source: 'Biletinial Bursa',
            region: 'bursa',
            regionLabel,
            link,
            publishedAt: new Date().toISOString(),
            categoryTag: inferredCategory,
            venue,
          });
        }
      } catch {
        // skip malformed JSON-LD block
      }
    }
  } catch {
    // ignore fetch error
  }
  return items;
}

async function fetchNiluferEvents(): Promise<BursaEventPayload[]> {
  const items: BursaEventPayload[] = [];
  try {
    const resp = await fetchWithTimeout(
      'https://www.nilufer.bel.tr/etkinlikler',
      {
        headers: {
          'User-Agent': 'AvrupaPusula/1.0 (+https://avrupapusula.local)',
          Accept: 'text/html,application/xhtml+xml',
        },
      },
      5500
    );
    if (!resp.ok) return items;
    const html = await resp.text();
    const startIdx = html.indexOf('id="events-div"');
    const pastIdx = html.indexOf('Geçmiş Etkinlikler');
    const slice =
      startIdx >= 0
        ? html.slice(startIdx, pastIdx > startIdx ? pastIdx : startIdx + 20000)
        : html;
    const cards = slice.split('<div class="event">').slice(1, 12);
    for (const card of cards) {
      const linkMatch = card.match(/<h3>\s*<a[^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>\s*<\/h3>/i);
      if (!linkMatch) continue;
      const link = sanitizeHttpUrl(
        linkMatch[1].startsWith('http')
          ? linkMatch[1]
          : `https://www.nilufer.bel.tr${linkMatch[1].startsWith('/') ? '' : '/'}${linkMatch[1]}`
      );
      const title = cleanText(linkMatch[2]);
      if (!link || !title) continue;
      const timeMatch = card.match(/<time[^>]*>([\s\S]*?)<\/time>/i);
      const dateText = timeMatch ? cleanText(timeMatch[1]) : undefined;
      const imgMatch = card.match(/<img[^>]+src=["']([^"']+)["']/i);
      const rawImg = imgMatch ? imgMatch[1] : '';
      const imageUrl = rawImg
        ? sanitizeHttpUrl(rawImg.startsWith('http') ? rawImg : `https://www.nilufer.bel.tr${rawImg.startsWith('/') ? '' : '/'}${rawImg}`)
        : undefined;
      const lower = title.toLocaleLowerCase('tr-TR');
      const categoryTag =
        lower.includes('seminer') || lower.includes('söyleşi') || lower.includes('akademi') || lower.includes('maraton')
          ? 'Seminer & Söyleşi'
          : lower.includes('gezi') || lower.includes('yürüyüş')
          ? 'Gezi & Rota'
          : lower.includes('festival') || lower.includes('caz') || lower.includes('sinema')
          ? 'Festival & Sanat'
          : 'Seminer & Kültür';
      items.push({
        id: makeStableItemId('nilufer', link),
        title,
        summary: `${categoryTag}${dateText ? ` · ${dateText}` : ''} · Nilüfer Belediyesi Bursa kültür, seminer ve etkinlik takvimi.`,
        source: 'Nilüfer Belediyesi',
        region: 'bursa',
        regionLabel: 'Bursa Etkinlik',
        link,
        publishedAt: new Date().toISOString(),
        imageUrl: imageUrl || undefined,
        categoryTag,
        dateText,
        venue: 'Nilüfer Kültür Merkezleri, Bursa',
      });
    }
  } catch {
    // ignore fetch error
  }
  return items;
}

async function fetchBursaMunicipalityEvents(): Promise<BursaEventPayload[]> {
  const items: BursaEventPayload[] = [];
  const seenTitles = new Set<string>();

  const pushUnique = (item: BursaEventPayload) => {
    const key = item.title.toLocaleLowerCase('tr-TR').slice(0, 48);
    if (!key || seenTitles.has(key)) return;
    seenTitles.add(key);
    items.push(item);
  };

  const [bbbResult, niluferEvents, musicEvents, rssCulture, rssTours, rssMusicals] = await Promise.allSettled([
    (async () => {
      const resp = await fetchWithTimeout(
        'https://www.bursa.bel.tr/',
        {
          headers: {
            'User-Agent': 'AvrupaPusula/1.0 (+https://avrupapusula.local)',
            Accept: 'text/html,application/xhtml+xml',
          },
        },
        5500
      );
      if (!resp.ok) return [] as BursaEventPayload[];
      const html = await resp.text();
      const startIdx = html.indexOf('id="etkinlikler"');
      const slice = startIdx >= 0 ? html.slice(startIdx, startIdx + 28000) : html;
      const cards = slice.split('<div class="post-item-wrap').slice(1, 14);
      const parsed: BursaEventPayload[] = [];
      for (const card of cards) {
        const hrefMatch = card.match(/href=["'](\/etkinlik\/[^"']+)["']/i);
        const h3Match = card.match(/<h3[^>]*>[\s\S]*?<a[^>]*>([\s\S]*?)<\/a>[\s\S]*?<\/h3>/i);
        if (!hrefMatch || !h3Match) continue;
        const title = cleanText(h3Match[1]);
        if (!title) continue;
        const link = `https://www.bursa.bel.tr${hrefMatch[1]}`;
        const imgMatch = card.match(/<img[^>]+src=["']([^"']+)["']/i);
        const rawImg = imgMatch ? imgMatch[1] : '';
        const imageUrl = rawImg
          ? sanitizeHttpUrl(rawImg.startsWith('http') ? rawImg : `https://www.bursa.bel.tr${rawImg.startsWith('/') ? '' : '/'}${rawImg}`)
          : undefined;
        const badgeMatch = card.match(/<span[^>]*class=["'][^"']*badge-danger[^"']*["'][^>]*>([\s\S]*?)<\/span>/i);
        const categoryTag = badgeMatch ? cleanText(badgeMatch[1]) : 'Kültür & Etkinlik';
        const venueMatch =
          card.match(/<span[^>]*class=["']post-date["'][^>]*>[\s\S]*?<\/i>([\s\S]*?)<\/span>/i) ||
          card.match(/Yer:\s*([^<]+)/i);
        const venue = venueMatch ? cleanText(venueMatch[1]) : 'Bursa';
        const dateMatch = card.match(/(\d{2}\.\d{2}\.\d{4}(?:\s*-\s*\d{2}\.\d{2}\.\d{4})?)/);
        const dateText = dateMatch ? dateMatch[1].trim() : undefined;
        const summaryParts = [
          categoryTag,
          dateText ? `Tarih: ${dateText}` : '',
          venue ? `Mekan: ${venue}` : '',
        ].filter(Boolean);
        parsed.push({
          id: makeStableItemId('bursa-etkinlik', link),
          title,
          summary: `${summaryParts.join(' · ')}. Bursa Büyükşehir Belediyesi güncel etkinlik takviminde yer almaktadır.`,
          source: 'Bursa Büyükşehir Belediyesi',
          region: 'bursa',
          regionLabel: 'Bursa Etkinlik',
          link,
          publishedAt: new Date().toISOString(),
          imageUrl: imageUrl || undefined,
          categoryTag,
          dateText,
          venue,
        });
      }
      return parsed;
    })(),
    fetchNiluferEvents(),
    fetchBiletinialBursaList(
      'https://www.biletinial.com/tr-tr/muzik/bursa',
      'Bursa Müzikal & Konser',
      'Müzikal & Konser',
      'Merinos AKKM & Bursa Sahne Mekanları'
    ),
    fetchFeedUrl(
      'https://www.bing.com/news/search?q=Bursa+k%C3%BClt%C3%BCr+sanat+etkinlik+konser+festival&format=rss&mkt=tr-TR',
      'bursa',
      'Bursa Etkinlik'
    ),
    fetchFeedUrl(
      'https://www.bing.com/news/search?q=Bursa+gezi+turizm+festival&format=rss&mkt=tr-TR',
      'bursa',
      'Bursa Gezi'
    ),
    fetchFeedUrl(
      'https://www.bing.com/news/search?q=Bursa+m%C3%BCzikal+konser&format=rss&mkt=tr-TR',
      'bursa',
      'Bursa Müzikal'
    ),
  ]);

  const bbb = bbbResult.status === 'fulfilled' ? bbbResult.value : [];
  const nilufer = niluferEvents.status === 'fulfilled' ? niluferEvents.value : [];
  const music = musicEvents.status === 'fulfilled' ? musicEvents.value : [];
  const hasBursa = (x: NewsItem) =>
    `${x.title} ${x.summary} ${x.source}`.toLocaleLowerCase('tr-TR').includes('bursa');
  const tours =
    rssTours.status === 'fulfilled'
      ? rssTours.value.filter(hasBursa).map((x) => ({ ...x, categoryTag: 'Gezi & Turizm' }))
      : [];
  const musicals =
    rssMusicals.status === 'fulfilled'
      ? rssMusicals.value.filter(hasBursa).map((x) => ({ ...x, categoryTag: 'Müzikal & Konser' }))
      : [];
  const culture =
    rssCulture.status === 'fulfilled'
      ? rssCulture.value.filter(hasBursa).map((x) => ({ ...x, categoryTag: 'Etkinlik & Kültür' }))
      : [];

  // Interleave across municipal events, Nilufer seminars, Biletinial musicals, and gezi news
  const queues = [bbb, nilufer, music, tours, musicals, culture];
  let round = 0;
  while (items.length < 18) {
    let added = false;
    for (const q of queues) {
      if (round < q.length) {
        pushUnique(q[round]);
        added = true;
        if (items.length >= 18) break;
      }
    }
    if (!added) break;
    round++;
  }

  return items.slice(0, 16);
}

async function fetchBursaTheaters(): Promise<BursaEventPayload[]> {
  const items: BursaEventPayload[] = [];
  const seenTitles = new Set<string>();

  const pages: { url: string; categoryTag: string }[] = [
    {
      url: 'https://sehirtiyatrosu.bursa.bel.tr/tr/kategori/sezon-oyunlari-3/',
      categoryTag: 'Sezon Oyunu',
    },
    {
      url: 'https://sehirtiyatrosu.bursa.bel.tr/tr/kategori/cocuk-oyunlari-6/',
      categoryTag: 'Çocuk Oyunu',
    },
  ];

  const [pageResults, biletinialTheaters, theaterNews] = await Promise.all([
    Promise.allSettled(
      pages.map(async (p) => {
        const resp = await fetchWithTimeout(
          p.url,
          {
            headers: {
              'User-Agent': 'AvrupaPusula/1.0 (+https://avrupapusula.local)',
              Accept: 'text/html,application/xhtml+xml',
            },
          },
          5500
        );
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        return { html: await resp.text(), categoryTag: p.categoryTag };
      })
    ),
    fetchBiletinialBursaList(
      'https://www.biletinial.com/tr-tr/tiyatro/bursa',
      'Bursa Tiyatro',
      'Tiyatro & Sahne',
      'Bursa Tiyatro Sahneleri'
    ),
    fetchFeedUrl(
      'https://www.bing.com/news/search?q=Bursa+Devlet+Tiyatrosu+Ahmet+Vefik+Pa%C5%9Fa+tiyatro+oyun&format=rss&mkt=tr-TR',
      'bursa',
      'Bursa Tiyatro'
    ).catch(() => [] as NewsItem[]),
  ]);

  const sehirPlays: BursaEventPayload[] = [];
  for (const r of pageResults) {
    if (r.status !== 'fulfilled') continue;
    const { html, categoryTag } = r.value;
    const blocks = html.split('<div class="single-news">').slice(1);
    for (const block of blocks) {
      const titleMatch = block.match(/<h2[^>]*>\s*<a[^>]+href=["'](https:\/\/sehirtiyatrosu\.bursa\.bel\.tr\/tr\/yazi\/[^"']+)["'][^>]*>([\s\S]*?)<\/a>\s*<\/h2>/i);
      if (!titleMatch) continue;
      const link = sanitizeHttpUrl(titleMatch[1]);
      const title = cleanText(titleMatch[2]);
      if (!link || !title) continue;

      const synopsisMatch = block.match(/<p[^>]*class=["'][^"']*text[^"']*["'][^>]*>([\s\S]*?)<\/p>/i);
      const synopsis = synopsisMatch ? cleanText(synopsisMatch[1]) : '';
      const imgMatch = block.match(/<img[^>]+src=["']([^"']+)["']/i);
      const imageUrl = imgMatch ? sanitizeImageCandidate(imgMatch[1]) : undefined;

      sehirPlays.push({
        id: makeStableItemId('bursa-tiyatro', link),
        title,
        summary:
          synopsis.length > 20
            ? `${synopsis} — Bursa Büyükşehir Belediyesi Şehir Tiyatrosu sahne programı.`
            : `Bursa Büyükşehir Belediyesi Şehir Tiyatrosu ${categoryTag.toLocaleLowerCase('tr-TR')} repertuvarında yer alan yapım.`,
        source: 'Bursa Şehir Tiyatrosu',
        region: 'bursa',
        regionLabel: 'Bursa Tiyatro',
        link,
        publishedAt: new Date().toISOString(),
        imageUrl,
        categoryTag,
        venue: 'Tayyare Kültür Merkezi & Şehir Tiyatrosu Sahneleri',
      });
    }
  }

  const dtNews = theaterNews.map((item) => ({
    ...item,
    categoryTag: 'Sahne & Haber',
    venue: 'Ahmet Vefik Paşa & Bursa Sahneleri',
  }));

  const queues = [sehirPlays, biletinialTheaters, dtNews];
  let round = 0;
  while (items.length < 16) {
    let added = false;
    for (const q of queues) {
      if (round < q.length) {
        const candidate = q[round];
        const key = candidate.title.toLocaleLowerCase('tr-TR').slice(0, 48);
        if (!seenTitles.has(key)) {
          seenTitles.add(key);
          items.push(candidate);
        }
        added = true;
        if (items.length >= 16) break;
      }
    }
    if (!added) break;
    round++;
  }

  return items.slice(0, 14);
}

function buildBursaStream(
  news: NewsItem[],
  events: BursaEventPayload[],
  theaters: BursaEventPayload[]
): BursaEventPayload[] {
  const queues: BursaEventPayload[][] = [
    news.map((item) => ({
      ...item,
      regionLabel: item.regionLabel || 'Bursa Yerel',
      categoryTag: 'Bursa Yerel Haber',
    })),
    events,
    theaters,
  ];

  const seen = new Set<string>();
  const combined: BursaEventPayload[] = [];
  let round = 0;

  while (combined.length < 36) {
    let added = false;
    for (const q of queues) {
      if (round < q.length) {
        const item = q[round];
        const key = item.title.toLocaleLowerCase('tr-TR').slice(0, 48);
        if (!seen.has(key)) {
          seen.add(key);
          combined.push(item);
        }
        added = true;
        if (combined.length >= 36) break;
      }
    }
    if (!added) break;
    round++;
  }

  return combined;
}

async function fetchBursaData(forceRefresh = false) {
  const now = Date.now();
  if (bursaCache) {
    const cooldownActive = now - bursaCache.fetchedAt < FORCE_COOLDOWN_MS;
    if ((!forceRefresh && bursaCache.expiresAt > now) || (forceRefresh && cooldownActive)) {
      return bursaCache.data;
    }
  }

  const [weatherRes, newsRes, eventsRes, theatersRes] = await Promise.allSettled([
    fetchBursaWeather(),
    fetchRegionNews('bursa', forceRefresh),
    fetchBursaMunicipalityEvents(),
    fetchBursaTheaters(),
  ]);
  const weather = weatherRes.status === 'fulfilled' ? weatherRes.value : null;
  const news = newsRes.status === 'fulfilled' ? newsRes.value : [];
  const events = eventsRes.status === 'fulfilled' ? eventsRes.value : [];
  const theaters = theatersRes.status === 'fulfilled' ? theatersRes.value : [];

  const localNews = deduplicateSimilarNews(news).slice(0, 14);
  const cleanEvents = deduplicateSimilarNews(events);
  const cleanTheaters = deduplicateSimilarNews(theaters);
  const rawStream = deduplicateSimilarNews(buildBursaStream(localNews, cleanEvents, cleanTheaters));
  const enrichedStream = await enrichItemsWithOgImages(rawStream, 22);
  const streamWithPhotos = enrichedStream.filter((item) => Boolean(item.imageUrl));
  const stream = streamWithPhotos.length >= 10 ? streamWithPhotos : enrichedStream;

  const payload = {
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
    events: cleanEvents,
    theaters: cleanTheaters,
    stream,
    updatedAt: new Date().toISOString(),
  };

  bursaCache = {
    data: payload,
    fetchedAt: now,
    expiresAt: now + NEWS_TTL_MS,
  };
  return payload;
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));
  const httpServer = createHttpServer(app);

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  interface ExplainDistractor {
    key: string;
    reason: string;
  }

  interface QuestionExplainPayload {
    predicate: string;
    predicateFocus: string;
    correctReason: string;
    distractors: ExplainDistractor[];
    speechScript: string;
  }

  const explainCache = new Map<string, QuestionExplainPayload>();
  const ttsCache = new Map<string, { audioBase64: string; mimeType: string }>();
  const ALLOWED_OPTION_KEYS = new Set(['A', 'B', 'C', 'D', 'E']);
  const ALLOWED_TTS_VOICES = new Set(['Kore', 'Zephyr', 'Puck', 'Charon', 'Fenrir']);

  function setBoundedCache<T>(cache: Map<string, T>, key: string, value: T, maxSize: number) {
    if (cache.size >= maxSize) {
      const oldestKey = cache.keys().next().value;
      if (oldestKey !== undefined) {
        cache.delete(oldestKey);
      }
    }
    cache.set(key, value);
  }

  app.post('/api/courses/explain', async (req: Request, res: Response) => {
    try {
      if (!geminiAi) {
        res.status(503).json({
          error: 'Yapay zeka açıklama servisi için GEMINI_API_KEY yapılandırılmamış.',
        });
        return;
      }

      const body = req.body as {
        courseTitle?: unknown;
        question?: unknown;
        imageAlt?: unknown;
        options?: unknown;
        correctAnswer?: unknown;
      };

      const question = typeof body?.question === 'string' ? body.question.trim() : '';
      const imageAlt =
        typeof body?.imageAlt === 'string' ? body.imageAlt.trim().slice(0, 400) : '';
      const courseTitle =
        typeof body?.courseTitle === 'string' ? body.courseTitle.trim().slice(0, 120) : 'AÖF';
      const correctAnswer =
        typeof body?.correctAnswer === 'string' ? body.correctAnswer.trim().toUpperCase() : '';

      if (!question || question.length > 2000) {
        res.status(400).json({ error: 'Geçersiz soru metni.' });
        return;
      }
      if (!ALLOWED_OPTION_KEYS.has(correctAnswer)) {
        res.status(400).json({ error: 'Geçersiz doğru cevap anahtarı.' });
        return;
      }
      if (!Array.isArray(body?.options) || body.options.length < 2 || body.options.length > 5) {
        res.status(400).json({ error: 'Geçersiz şık listesi.' });
        return;
      }

      const cleanOptions: { key: string; text: string }[] = [];
      for (const opt of body.options) {
        if (!opt || typeof opt !== 'object') {
          res.status(400).json({ error: 'Geçersiz şık verisi.' });
          return;
        }
        const rawKey = typeof (opt as { key?: unknown }).key === 'string'
          ? (opt as { key: string }).key.trim().toUpperCase()
          : '';
        const rawText = typeof (opt as { text?: unknown }).text === 'string'
          ? (opt as { text: string }).text.trim().slice(0, 600)
          : '';
        if (!ALLOWED_OPTION_KEYS.has(rawKey) || !rawText) {
          res.status(400).json({ error: 'Geçersiz şık formatı.' });
          return;
        }
        cleanOptions.push({ key: rawKey, text: rawText });
      }

      const cacheKey = createHash('sha1')
        .update(`${courseTitle}|${question}|${imageAlt}|${JSON.stringify(cleanOptions)}|${correctAnswer}`)
        .digest('hex');

      const cached = explainCache.get(cacheKey);
      if (cached) {
        res.json(cached);
        return;
      }

      const correctOpt = cleanOptions.find((o) => o.key === correctAnswer);
      const wrongOpts = cleanOptions.filter((o) => o.key !== correctAnswer);

      const prompt = [
        `Ders: ${courseTitle}`,
        `Soru: ${question}`,
        ...(imageAlt ? [`Soru Görseli Açıklaması: ${imageAlt}`] : []),
        '',
        'Şıklar:',
        ...cleanOptions.map((o) => `${o.key}) ${o.text}`),
        '',
        `Resmi Doğru Cevap: ${correctAnswer}) ${correctOpt?.text ?? ''}`,
        `Yanlış Şıklar: ${wrongOpts.map((o) => o.key).join(', ')}`,
      ].join('\n');

      const systemInstruction =
        "Sen Türkiye'de Anadolu Üniversitesi AÖF öğrencilerine çıkmış soruları sesli ve yazılı olarak açıklayan, akıcı konuşan sıcak kanlı bir akademisyensin. " +
        "Görevin: " +
        "1) Soruyu okuyup soru yüklemini (örneğin 'yer almaz', 'değildir', 'yanlıştır', 'istenmez', 'hangisidir', 'tamamlar', 'ne ad verilir', 'olamaz' gibi sorunun odak yüklemini ve olumlu/olumsuz yapısını) açıkça belirtmek. " +
        "2) Doğru şıkkın neden doğru olduğunu kısa, net ve anlaşılır biçimde açıklamak (İngilizce sorularında da açıklamayı akıcı Türkçe ile yap, İngilizce kelime ve kalıpları net açıkla). " +
        "3) Yanlış olan diğer tüm şıkların HER BİRİNİ tek tek ele alıp neden bu sorunun cevabı olamayacağını somut bilgiyle açıklamak. " +
        "4) 'speechScript' alanında tüm bunları kulağa tamamen doğal, akıcı bir insan konuşması gibi gelecek Türkçe bir anlatımla yazmak. " +
        "Konuşma metni kuralları: " +
        "- İlk cümlede sorunun ne sorduğunu ve soru yüklemini vurgula (örneğin: 'Bu sorumuzda bizden yer almayanı, yani olumsuz durumu bulmamız isteniyor.' veya 'Sorunun yüklemi aşağıdakilerden hangisidir şeklinde olumlu bir ifade.'). " +
        "- Hemen ardından doğru cevabı net söyle ve neden doğru olduğunu açıkla. " +
        "- Sonra sırayla diğer 4 yanlış şıkkın neden olamayacağını akıcı geçişlerle anlat (örneğin: 'Diğer şıklara baktığımızda ise; A şıkkı olamaz çünkü..., C şıkkına gelirsek..., D şıkkı da..., son olarak E şıkkı ise...'). " +
        "- Asla madde işareti, yıldız, parantez veya sembol koyma; noktalama işaretlerini (virgül, nokta) doğal nefes durakları gibi kullan. Yaklaşık 90-145 kelime uzunluğunda, akıcı ve net olsun.";

      const responseSchema = {
        type: Type.OBJECT,
        properties: {
          predicate: {
            type: Type.STRING,
            description:
              "Sorunun yüklemi ve türü (ör. 'yer almaz (Olumsuz yüklem)' veya 'hangisidir (Olumlu yüklem)').",
          },
          predicateFocus: {
            type: Type.STRING,
            description:
              "Sorunun yüklemine göre öğrenciden tam olarak ne istendiğinin 1 kısa cümlelik açıklaması.",
          },
          correctReason: {
            type: Type.STRING,
            description: "Doğru şıkkın neden doğru olduğunun 1-3 cümlelik net açıklaması.",
          },
          distractors: {
            type: Type.ARRAY,
            description: "Yanlış olan her bir şık için neden cevap olamayacağının açıklaması.",
            items: {
              type: Type.OBJECT,
              properties: {
                key: { type: Type.STRING },
                reason: { type: Type.STRING },
              },
              required: ['key', 'reason'],
            },
          },
          speechScript: {
            type: Type.STRING,
            description:
              "Doğal Türkçe seslendirme için akıcı, sembolsüz, soru yüklemini + doğru cevabı + diğer şıkların neden olamayacağını anlatan konuşma metni.",
          },
        },
        required: ['predicate', 'predicateFocus', 'correctReason', 'distractors', 'speechScript'],
      };

      const callExplainModel = async (
        model: 'gemini-3.1-flash-lite' | 'gemini-4-hydrogen',
        timeoutMs: number
      ) => {
        const client = geminiTtsAi || geminiAi;
        return client.models.generateContent({
          model,
          contents: prompt,
          config: {
            abortSignal: AbortSignal.timeout(timeoutMs),
            ...(model === 'gemini-4-hydrogen'
              ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
              : {}),
            systemInstruction,
            responseMimeType: 'application/json',
            responseSchema,
          },
        });
      };

      let response;
      try {
        response = await callExplainModel('gemini-3.1-flash-lite', 15000);
      } catch (primaryErr) {
        console.warn(
          '[courses/explain] primary model failed, retrying with gemini-4-hydrogen:',
          primaryErr instanceof Error ? primaryErr.message : primaryErr
        );
        response = await callExplainModel('gemini-4-hydrogen', 18000);
      }

      const rawText = (response.text ?? '').trim();
      const rawJson = rawText
        .replace(/^```json\s*/i, '')
        .replace(/^```\s*/i, '')
        .replace(/\s*```$/i, '')
        .trim();
      if (!rawJson) {
        res.status(502).json({ error: 'Açıklama yanıtı boş döndü.' });
        return;
      }

      const parsed = JSON.parse(rawJson) as QuestionExplainPayload;
      const normalized: QuestionExplainPayload = {
        predicate: String(parsed.predicate || '').trim(),
        predicateFocus: String(parsed.predicateFocus || '').trim(),
        correctReason: String(parsed.correctReason || '').trim(),
        distractors: Array.isArray(parsed.distractors)
          ? parsed.distractors
              .filter((d) => d && typeof d.key === 'string' && typeof d.reason === 'string')
              .map((d) => ({ key: d.key.trim().toUpperCase(), reason: d.reason.trim() }))
          : [],
        speechScript: String(parsed.speechScript || '').trim(),
      };

      setBoundedCache(explainCache, cacheKey, normalized, 300);
      res.json(normalized);
    } catch (err) {
      console.error('[courses/explain] error:', err);
      const msg = err instanceof Error ? err.message : '';
      const status = msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED') ? 429 : 502;
      res.status(status).json({
        error:
          status === 429
            ? 'Yapay zeka istek limiti aşıldı, lütfen kısa süre sonra tekrar deneyin.'
            : 'Soru açıklaması hazırlanırken bir sorun oluştu.',
      });
    }
  });

  app.post('/api/courses/tts', async (req: Request, res: Response) => {
    try {
      if (!geminiTtsAi) {
        res.status(503).json({
          error: 'Seslendirme servisi için GEMINI_API_KEY yapılandırılmamış.',
        });
        return;
      }

      const body = req.body as {
        text?: unknown;
        voiceName?: unknown;
      };

      const rawText = typeof body?.text === 'string' ? body.text.trim() : '';
      const text = rawText
        .replace(/[*_`#<>|]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      if (!text || text.length > 3500) {
        res.status(400).json({ error: 'Geçersiz seslendirme metni.' });
        return;
      }

      const requestedVoice =
        typeof body?.voiceName === 'string' ? body.voiceName.trim() : 'Kore';
      const voiceName = ALLOWED_TTS_VOICES.has(requestedVoice) ? requestedVoice : 'Kore';

      const cacheKey = createHash('sha1').update(`${voiceName}|${text}`).digest('hex');
      const cached = ttsCache.get(cacheKey);
      if (cached) {
        res.json(cached);
        return;
      }

      const response = await geminiTtsAi.models.generateContent({
        model: 'gemini-3.8-flash-lite-tts',
        contents: [
          {
            role: 'user',
            parts: [
              {
                text,
                speechMetadata: {
                  style:
                    'Gerçek insan sesine yakın, doğal, akıcı, sıcak ve anlaşılır bir Türkçe eğitim anlatımı; doğru yerde nefes ve vurgu ile tane tane ama akıcı konuş.',
                },
              },
            ],
          },
        ],
        config: {
          abortSignal: AbortSignal.timeout(22000),
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName },
            },
          },
        },
      });

      const parts = response.candidates?.[0]?.content?.parts ?? [];
      const audioPart = parts.find((p) => p.inlineData?.data);
      const base64Audio = audioPart?.inlineData?.data;
      const headerSlice = base64Audio ? Buffer.from(base64Audio.slice(0, 16), 'base64').toString('ascii', 0, 4) : '';
      const mimeType = headerSlice === 'RIFF'
        ? 'audio/wav'
        : audioPart?.inlineData?.mimeType || 'audio/wav';

      if (!base64Audio) {
        res.status(502).json({ error: 'Ses verisi üretilemedi.' });
        return;
      }

      const payload = { audioBase64: base64Audio, mimeType };
      setBoundedCache(ttsCache, cacheKey, payload, 150);
      res.json(payload);
    } catch (err) {
      console.error('[courses/tts] error:', err);
      const msg = err instanceof Error ? err.message : '';
      const status = msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED') ? 429 : 502;
      res.status(status).json({
        error:
          status === 429
            ? 'Seslendirme istek limiti aşıldı, lütfen biraz sonra tekrar deneyin.'
            : 'Seslendirme oluşturulurken bir sorun oluştu.',
      });
    }
  });

  app.get('/api/news', async (req: Request, res: Response) => {
    try {
      const regionParam = typeof req.query.region === 'string' ? req.query.region.toLowerCase() : 'avrupa';
      const force = req.query.refresh === '1' || req.query.refresh === 'true';

      if (regionParam === 'tumu') {
        const coreRegions = ['avrupa', 'emlak', 'turkiye', 'dunya'];
        const settledLists = await Promise.allSettled(coreRegions.map((r) => fetchRegionNews(r, force)));
        const combined: NewsItem[] = settledLists.flatMap((r) => (r.status === 'fulfilled' ? r.value : []));
        const items = interleaveByAgency(deduplicateSimilarNews(combined), 48);
        const agencies = Array.from(new Set(items.map((i) => i.source)));
        res.json({
          region: 'tumu',
          label: 'Tüm Haberler',
          items,
          agencies,
          updatedAt: new Date().toISOString(),
        });
        return;
      }

      const safeRegion = Object.prototype.hasOwnProperty.call(REGION_FEEDS, regionParam)
        ? regionParam
        : 'avrupa';
      const items = await fetchRegionNews(safeRegion, force);
      const agencies = Array.from(new Set(items.map((i) => i.source)));
      res.json({
        region: safeRegion,
        label: REGION_FEEDS[safeRegion].label,
        items,
        agencies,
        updatedAt: new Date().toISOString(),
      });
    } catch {
      res.status(502).json({ error: 'Haber akışına şu anda ulaşılamıyor.' });
    }
  });

  app.get('/api/news/overview', async (req: Request, res: Response) => {
    try {
      const force = req.query.refresh === '1' || req.query.refresh === 'true';
      const featuredRegions = [
        'avrupa',
        'emlak',
        'turkiye',
        'dunya',
        'almanya',
        'fransa',
        'ingiltere',
        'hollanda',
        'italya',
      ];
      const settledResults = await Promise.allSettled(
        featuredRegions.map(async (region) => ({
          region,
          label: REGION_FEEDS[region].label,
          items: await fetchRegionNews(region, force),
        }))
      );
      const results = settledResults
        .filter((r): r is PromiseFulfilledResult<{ region: string; label: string; items: NewsItem[] }> => r.status === 'fulfilled')
        .map((r) => r.value);

      const europeItems = deduplicateSimilarNews(results.find((r) => r.region === 'avrupa')?.items ?? []);
      const emlakItems = deduplicateSimilarNews(results.find((r) => r.region === 'emlak')?.items ?? []);
      const countryHighlights = deduplicateSimilarNews(
        results
          .filter((r) => r.region !== 'avrupa' && r.region !== 'emlak' && r.region !== 'dunya')
          .flatMap((r) => r.items.slice(0, 2))
      );

      const mergedAll = deduplicateSimilarNews(results.flatMap((r) => r.items.slice(0, 8)));
      const interleavedAll = interleaveByAgency(mergedAll, 40);
      const enrichedAll = await enrichItemsWithOgImages(interleavedAll, 24);
      const allWithPhotos = enrichedAll.filter((item) => Boolean(item.imageUrl));
      const allItems = allWithPhotos.length >= 12 ? allWithPhotos : enrichedAll;

      const allAgencies = Array.from(
        new Set(allItems.map((item) => item.source))
      );

      res.json({
        allItems,
        europeItems: europeItems.slice(0, 8),
        emlakItems: emlakItems.slice(0, 6),
        countryHighlights,
        agencies: allAgencies,
        updatedAt: new Date().toISOString(),
      });
    } catch {
      res.status(502).json({ error: 'Özet haberler yüklenemedi.' });
    }
  });

  app.get('/api/news/detail', async (req: Request, res: Response) => {
    try {
      const urlParam = typeof req.query.url === 'string' ? req.query.url : '';
      if (!urlParam) {
        res.status(400).json({ error: 'Geçersiz adres' });
        return;
      }
      const detail = await fetchArticleExpandedText(urlParam);
      res.json(detail);
    } catch {
      res.json({ expandedSummary: null, article: null });
    }
  });

  app.get('/api/markets', async (req: Request, res: Response) => {
    try {
      const force = req.query.refresh === '1' || req.query.refresh === 'true';
      const data = await fetchMarketsData(force);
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

  app.get('/api/bursa', async (req: Request, res: Response) => {
    try {
      const force = req.query.refresh === '1' || req.query.refresh === 'true';
      const data = await fetchBursaData(force);
      res.json(data);
    } catch {
      res.status(502).json({ error: 'Bursa bilgileri şu anda alınamıyor.' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        ws: { server: httpServer },
      },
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

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Avrupa Pusula sunucusu http://0.0.0.0:${PORT} adresinde çalışıyor`);
    // Warm core API caches in the background so initial client requests respond quickly
    void Promise.allSettled([
      fetchMarketsData(false),
      fetchPrayerTimes({ city: 'Istanbul', country: 'Turkey' }),
      fetchBursaData(false),
      fetchRegionNews('avrupa', false),
      fetchRegionNews('emlak', false),
      fetchRegionNews('turkiye', false),
      fetchRegionNews('dunya', false),
    ]);
  });
}

startServer();
