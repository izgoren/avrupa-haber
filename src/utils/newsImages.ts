import type { BursaEventItem, NewsItem } from '../types';
import { isSafeHttpUrl } from './formatters';
import europeEditorialBanner from '../assets/images/europe_editorial_banner_1795502800465.jpg';
import bursaEditorialBanner from '../assets/images/bursa_editorial_banner_1796028120398.jpg';
import emlakEditorialBanner from '../assets/images/news_emlak_konut_1796744582506.jpg';
import kulturEditorialBanner from '../assets/images/news_kultur_sahne_1796744584821.jpg';
import financeEditorialBanner from '../assets/images/gold_markets_minimal_1795502801792.jpg';

const BAD_NEWS_IMAGE_PATTERN =
  /(?:loader|preloader|spinner|placeholder|no[-_]?image|noimage|default[-_]?(?:img|image|thumb|post|share|og|haber)|haber[-_]?default|og[-_]?default|share[-_]?image|favicon|sprite|blank\.|spacer\.|1x1|pixel\.|cw150h84|cw1\d{2}h\d{2}|\/logo(?:[._/?-]|$)|site[-_]?logo|brand[-_]?logo|aa[-_]?logo|trt[-_]?logo|ntv[-_]?logo|bbc[-_]?news[-_]?logo|gstatic\.com\/news|lh3\.googleusercontent\.com\/J6_coFbogxhRI9iM864NL_liGXvsQp2AupsKei7z0cNNfDvGUmWUy20nuUhkREQyrpY4bEeIBuc)/i;

export function isUsableNewsImageUrl(url?: string): url is string {
  if (!url || !isSafeHttpUrl(url)) return false;
  const lower = url.toLowerCase();
  if (lower.endsWith('.svg') || lower.includes('.svg?')) return false;
  if (BAD_NEWS_IMAGE_PATTERN.test(lower)) return false;
  return true;
}

export function normalizeNewsImageUrl(url: string): string {
  // Upgrade plain http:// article images to https:// to avoid mixed-content blocking on HTTPS pages
  if (/^http:\/\//i.test(url)) {
    return url.replace(/^http:\/\//i, 'https://');
  }
  return url;
}

function normalizeTr(input: string): string {
  return input
    .toLocaleLowerCase('tr-TR')
    .replace(/ç/g, 'c')
    .replace(/ğ/g, 'g')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ş/g, 's')
    .replace(/ü/g, 'u');
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function wrapEditorialLines(text: string, maxChars = 30, maxLines = 3): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';
  for (const w of words) {
    const candidate = current ? `${current} ${w}` : w;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = w;
    }
    if (lines.length === maxLines) break;
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

function generateEditorialNewsCard(item: NewsImageCandidate): string {
  const kicker = `${item.regionLabel || 'Gündem'} · ${item.source || 'Haber'}`;
  const lines = wrapEditorialLines(item.title || 'Güncel Haber', 30, 3);
  const startY = lines.length === 1 ? 255 : lines.length === 2 ? 235 : 215;

  const titleSvg = lines
    .map(
      (line, idx) =>
        `<text x="64" y="${startY + idx * 44}" fill="#f8fafc" font-family="system-ui, -apple-system, sans-serif" font-size="31" font-weight="700" letter-spacing="-0.4">${escapeXml(line)}</text>`
    )
    .join('');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450" width="800" height="450">
  <defs>
    <linearGradient id="newsBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0f172a"/>
      <stop offset="55%" stop-color="#134e4a"/>
      <stop offset="100%" stop-color="#0f172a"/>
    </linearGradient>
    <radialGradient id="newsGlow" cx="85%" cy="18%" r="55%">
      <stop offset="0%" stop-color="#2dd4bf" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#0f172a" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="800" height="450" fill="url(#newsBg)"/>
  <rect width="800" height="450" fill="url(#newsGlow)"/>
  <line x1="64" y1="144" x2="148" y2="144" stroke="#2dd4bf" stroke-width="3" stroke-linecap="round"/>
  <text x="64" y="122" fill="#5eead4" font-family="system-ui, -apple-system, sans-serif" font-size="16" font-weight="600" letter-spacing="0.6">${escapeXml(kicker.slice(0, 56))}</text>
  ${titleSvg}
</svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export type NewsImageCandidate = Pick<
  NewsItem,
  'title' | 'summary' | 'region' | 'regionLabel' | 'source' | 'imageUrl'
> &
  Partial<Pick<BursaEventItem, 'categoryTag' | 'venue'>>;

/**
 * Selects an editorial visual strictly matched to the story's own topic or city
 * whenever an external news photo is unavailable or fails to load.
 * Never assigns a food/meal photograph to a news article.
 */
export function getContextualNewsFallback(item: NewsImageCandidate | null | undefined): string {
  if (!item) return europeEditorialBanner;

  const titleAndTags = normalizeTr(
    `${item.categoryTag || ''} ${item.region || ''} ${item.regionLabel || ''} ${item.venue || ''} ${item.title || ''}`
  );
  const titleOnly = normalizeTr(`${item.categoryTag || ''} ${item.title || ''}`);

  // 1. Tiyatro, konser, müzikal, kültür & sahne etkinlikleri
  if (
    /\b(tiyatro|sahne|muzikal|konser|opera|bale|sergi|festival|devlet tiyatrosu|sehir tiyatrosu|merinos|tayyare|orkestra|gosteri)\b/.test(
      titleAndTags
    )
  ) {
    return kulturEditorialBanner;
  }

  // 2. Emlak, konut, tapu, kira, inşaat ve gayrimenkul haberleri
  if (
    item.region === 'emlak' ||
    /\b(emlak|konut|tapu|kira|kiraci|ev sahibi|gayrimenkul|toki|kentsel donusum|arsa|imar|iskan|daire|konut kredisi|emlak vergisi)\b/.test(
      titleOnly
    )
  ) {
    return emlakEditorialBanner;
  }

  // 3. Ekonomi, piyasalar, altın, döviz, borsa ve finans haberleri
  if (
    item.region === 'ekonomi' ||
    item.region === 'piyasa' ||
    /\b(altin|gram altin|ons|dolar|euro|doviz|borsa|bist|faiz|enflasyon|merkez bankasi|tcmb|fed|ecb|ekonomi|piyasa|kripto|bitcoin|ethereum|hisse)\b/.test(
      titleOnly
    )
  ) {
    return financeEditorialBanner;
  }

  // 4. Bursa yerel haberleri ve şehir gündemi
  if (
    item.region === 'bursa' ||
    /\b(bursa|uludag|nilufer|osmangazi|yildirim|mudanya|iznik|inegol|gemlik|bursaspor)\b/.test(
      titleOnly
    )
  ) {
    return bursaEditorialBanner;
  }

  // 5. Avrupa ve Avrupa ülkeleri gündemi
  if (
    ['avrupa', 'almanya', 'fransa', 'ingiltere', 'hollanda', 'italya', 'ispanya', 'belcika', 'avusturya', 'isvicre'].includes(
      item.region || ''
    ) ||
    /\b(avrupa|ab|almanya|fransa|ingiltere|hollanda|italya|bruksel|berlin|paris|londra)\b/.test(
      titleOnly
    )
  ) {
    return europeEditorialBanner;
  }

  // 6. Diğer genel haberler için başlığa özel temiz editoryal haber kartı (alakasız stok görsel kullanılmaz)
  return generateEditorialNewsCard(item);
}

export function resolveNewsImage(
  item: NewsImageCandidate | null | undefined,
  externalFailed = false,
  preferredUrl?: string
): string {
  if (!externalFailed) {
    if (isUsableNewsImageUrl(preferredUrl)) {
      return normalizeNewsImageUrl(preferredUrl);
    }
    if (isUsableNewsImageUrl(item?.imageUrl)) {
      return normalizeNewsImageUrl(item.imageUrl);
    }
  }
  return getContextualNewsFallback(item);
}
