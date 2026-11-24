import dotenv from 'dotenv';
import express from 'express';
import type { Request, Response } from 'express';
import net from 'node:net';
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
let marketsCache: CacheEntry<Record<string, unknown>> | null = null;
const prayerCache = new Map<string, CacheEntry<Record<string, unknown>>>();

const NEWS_TTL_MS = 90 * 1000;
const FORCE_COOLDOWN_MS = 10 * 1000;
const MARKETS_TTL_MS = 60 * 1000;
const PRAYER_TTL_MS = 30 * 60 * 1000;
const DETAIL_TTL_MS = 15 * 60 * 1000;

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
  emlak: {
    label: 'Emlak, Tapu & Ceza',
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

function extractImageFromItem(block: string): string | undefined {
  const mediaMatch = block.match(/<(?:media:content|media:thumbnail|enclosure)[^>]+url=["']([^"']+)["']/i);
  if (mediaMatch) {
    const valid = sanitizeHttpUrl(mediaMatch[1]);
    if (valid) return valid;
  }
  const directImgTag = cleanText(extractTag(block, 'image'));
  if (directImgTag && directImgTag.startsWith('http')) {
    const valid = sanitizeHttpUrl(directImgTag);
    if (valid) return valid;
  }
  const newsImg = cleanText(extractTag(block, 'News:Image'));
  if (newsImg) {
    const valid = sanitizeHttpUrl(newsImg.replace(/^http:\/\//i, 'https://'));
    if (valid) return valid;
  }
  const desc = stripCdata(extractTag(block, 'description') || extractTag(block, 'content:encoded'));
  const imgMatch = desc.match(/<img[^>]+src=["']([^"']+)["']/i);
  if (imgMatch) {
    const valid = sanitizeHttpUrl(imgMatch[1]);
    if (valid) return valid;
  }
  return undefined;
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
  const resp = await fetch(feedUrl, {
    headers: {
      'User-Agent': 'AvrupaPusula/1.0 (+https://avrupapusula.local)',
      Accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml',
    },
    signal: AbortSignal.timeout(5500),
  });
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

  const diversified = interleaveByAgency(merged, 32);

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
    const resp = await fetch(key, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; AvrupaPusula/1.0)',
        Accept: 'text/html,application/xhtml+xml',
      },
      signal: AbortSignal.timeout(5500),
    });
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

async function fetchMarketsData(forceRefresh = false) {
  const now = Date.now();
  if (marketsCache) {
    const cooldownActive = now - marketsCache.fetchedAt < FORCE_COOLDOWN_MS;
    if ((!forceRefresh && marketsCache.expiresAt > now) || (forceRefresh && cooldownActive)) {
      return marketsCache.data;
    }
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

async function startServer() {
  const app = express();
  app.disable('x-powered-by');

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.get('/api/news', async (req: Request, res: Response) => {
    try {
      const regionParam = typeof req.query.region === 'string' ? req.query.region.toLowerCase() : 'avrupa';
      const force = req.query.refresh === '1' || req.query.refresh === 'true';

      if (regionParam === 'tumu') {
        const coreRegions = ['avrupa', 'emlak', 'turkiye', 'dunya'];
        const lists = await Promise.all(coreRegions.map((r) => fetchRegionNews(r, force)));
        const seen = new Set<string>();
        const combined: NewsItem[] = [];
        for (const list of lists) {
          for (const item of list) {
            const key = item.title.toLocaleLowerCase('tr-TR').slice(0, 56);
            if (!seen.has(key)) {
              seen.add(key);
              combined.push(item);
            }
          }
        }
        const items = interleaveByAgency(combined, 48);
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
      const results = await Promise.all(
        featuredRegions.map(async (region) => ({
          region,
          label: REGION_FEEDS[region].label,
          items: await fetchRegionNews(region, force),
        }))
      );

      const europeItems = results.find((r) => r.region === 'avrupa')?.items ?? [];
      const emlakItems = results.find((r) => r.region === 'emlak')?.items ?? [];
      const countryHighlights = results
        .filter((r) => r.region !== 'avrupa' && r.region !== 'emlak' && r.region !== 'dunya')
        .flatMap((r) => r.items.slice(0, 2));

      const seenAll = new Set<string>();
      const mergedAll: NewsItem[] = [];
      for (const r of results) {
        for (const item of r.items.slice(0, 8)) {
          const key = item.title.toLocaleLowerCase('tr-TR').slice(0, 56);
          if (!seenAll.has(key)) {
            seenAll.add(key);
            mergedAll.push(item);
          }
        }
      }
      const allItems = interleaveByAgency(mergedAll, 40);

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
