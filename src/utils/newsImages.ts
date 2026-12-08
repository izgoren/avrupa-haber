import type { BursaEventItem, NewsItem } from '../types';
import { isSafeHttpUrl } from './formatters';
import europeEditorialBanner from '../assets/images/europe_editorial_banner_1795502800465.jpg';
import bursaEditorialBanner from '../assets/images/bursa_editorial_banner_1796028120398.jpg';
import emlakEditorialBanner from '../assets/images/news_emlak_konut_1796744582506.jpg';
import kulturEditorialBanner from '../assets/images/news_kultur_sahne_1796744584821.jpg';
import financeEditorialBanner from '../assets/images/gold_markets_minimal_1795502801792.jpg';
import foodEditorialBanner from '../assets/images/sofra_anadolu_guvec_1795702951343.jpg';

const BAD_NEWS_IMAGE_PATTERN =
  /(?:loader|preloader|spinner|placeholder|no[-_]?image|noimage|default[-_]?(?:img|image|thumb|post|share|og)|og[-_]?default|favicon|sprite|blank\.|spacer\.|1x1|pixel\.|cw150h84|cw1\d{2}h\d{2}|\/logo(?:[._/?-]|$)|site[-_]?logo|brand[-_]?logo|aa[-_]?logo|trt[-_]?logo|ntv[-_]?logo|bbc[-_]?news[-_]?logo|gstatic\.com\/news|lh3\.googleusercontent\.com\/J6_coFbogxhRI9iM864NL_liGXvsQp2AupsKei7z0cNNfDvGUmWUy20nuUhkREQyrpY4bEeIBuc)/i;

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

export type NewsImageCandidate = Pick<
  NewsItem,
  'title' | 'summary' | 'region' | 'regionLabel' | 'source' | 'imageUrl'
> &
  Partial<Pick<BursaEventItem, 'categoryTag' | 'venue'>>;

/**
 * Selects an editorial banner image that matches the story's actual topic, category, or city
 * whenever an external news photo is missing or fails to load.
 */
export function getContextualNewsFallback(item: NewsImageCandidate | null | undefined): string {
  if (!item) return europeEditorialBanner;

  const haystack = normalizeTr(
    `${item.categoryTag || ''} ${item.region || ''} ${item.regionLabel || ''} ${item.venue || ''} ${item.title || ''} ${item.summary || ''}`
  );

  // 1. Tiyatro, konser, müzikal, kültür & sahne etkinlikleri
  if (
    /\b(tiyatro|sahne|muzikal|konser|opera|bale|sergi|festival|kultur|sanat|sinema|film|seminer|soylesi|devlet tiyatrosu|sehir tiyatrosu|merinos|tayyare|etkinlik|gosteri)\b/.test(
      haystack
    )
  ) {
    return kulturEditorialBanner;
  }

  // 2. Emlak, konut, tapu, kira, inşaat ve gayrimenkul haberleri
  if (
    /\b(emlak|konut|tapu|kira|kiraci|ev sahibi|gayrimenkul|toki|insaat|kentsel donusum|arsa|imar|iskan|daire|konut kredisi|emlak vergisi|satilik|kiralik|bina|deprem konut)\b/.test(
      haystack
    )
  ) {
    return emlakEditorialBanner;
  }

  // 3. Ekonomi, piyasalar, altın, döviz, borsa ve finans haberleri
  if (
    /\b(altin|gram altin|ons|dolar|euro|doviz|borsa|bist|faiz|enflasyon|merkez bankasi|tcmb|fed|ecb|ekonomi|piyasa|kripto|bitcoin|ethereum|hisse|vergi|kredi|banka|hazine|butce|asgari ucret|emekli maas|zam)\b/.test(
      haystack
    )
  ) {
    return financeEditorialBanner;
  }

  // 4. Gastronomi, mutfak, yemek ve tarım/gıda haberleri
  if (
    /\b(yemek|mutfak|gastronomi|restoran|lokanta|kebap|corba|tatli|tarif|gida|tarim|hasat|kahve|cay)\b/.test(
      haystack
    )
  ) {
    return foodEditorialBanner;
  }

  // 5. Bursa yerel haberleri ve şehir gündemi
  if (
    /\b(bursa|uludag|nilufer|osmangazi|yildirim|mudanya|iznik|inegol|gemlik|karacabey|mustafakemalpasa|kestel|gursu|orhangazi|bursaspor)\b/.test(
      haystack
    )
  ) {
    return bursaEditorialBanner;
  }

  // 6. Avrupa, dünya ve genel gündem
  return europeEditorialBanner;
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
