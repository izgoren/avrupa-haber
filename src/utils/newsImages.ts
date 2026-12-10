import type { BursaEventItem, NewsItem } from '../types';
import { isSafeHttpUrl } from './formatters';

const BAD_NEWS_IMAGE_PATTERN =
  /(?:loader|preloader|spinner|placeholder|no[-_]?image|noimage|default[-_]?(?:img|image|thumb|post|share|og|haber)|haber[-_]?default|og[-_]?default|share[-_]?image|apple-touch-icon|favicon|sprite|blank\.|spacer\.|1x1|pixel\.|cw150h84|cw1\d{2}h\d{2}|\/logo(?:[._/?-]|$)|site[-_]?logo|brand[-_]?logo|aa[-_]?logo|trt[-_]?logo|ntv[-_]?logo|bbc[-_]?news[-_]?logo|euronews[-_]?logo|dw[-_]?logo|static\.euronews\.com\/website|images\.euronews\.com\/websites|gstatic\.com\/news|lh3\.googleusercontent\.com\/J6_coFbogxhRI9iM864NL_liGXvsQp2AupsKei7z0cNNfDvGUmWUy20nuUhkREQyrpY4bEeIBuc)/i;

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

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export type NewsImageCandidate = Pick<
  NewsItem,
  'title' | 'summary' | 'region' | 'regionLabel' | 'source' | 'imageUrl'
> &
  Partial<Pick<BursaEventItem, 'categoryTag' | 'venue'>>;

type TopicKey =
  | 'savunma'
  | 'teknoloji'
  | 'goc_vize'
  | 'diplomasi'
  | 'ekonomi'
  | 'emlak'
  | 'enerji'
  | 'hukuk'
  | 'saglik'
  | 'afet_hava'
  | 'ulasim'
  | 'spor'
  | 'kultur'
  | 'egitim'
  | 'tarim'
  | 'bursa'
  | 'turkiye'
  | 'dunya';

interface TopicTheme {
  key: TopicKey;
  label: string;
  palettes: Array<[string, string, string, string]>; // [bgStart, bgMid, bgEnd, accent]
}

const TOPIC_THEMES: Record<TopicKey, TopicTheme> = {
  savunma: {
    key: 'savunma',
    label: 'SAVUNMA & GÜVENLİK',
    palettes: [
      ['#111827', '#3f1d2e', '#0f172a', '#f43f5e'],
      ['#18181b', '#451a1a', '#0c0a09', '#fb7185'],
      ['#0f172a', '#312e4a', '#1e1b2e', '#f59e0b'],
    ],
  },
  teknoloji: {
    key: 'teknoloji',
    label: 'SİBER & TEKNOLOJİ',
    palettes: [
      ['#090d1f', '#1e1b4b', '#0b1120', '#38bdf8'],
      ['#081321', '#0f3057', '#06111c', '#22d3ee'],
      ['#110c24', '#2e1065', '#090916', '#a78bfa'],
    ],
  },
  goc_vize: {
    key: 'goc_vize',
    label: 'VİZE & SINIR',
    palettes: [
      ['#0c1e2c', '#134e4a', '#091521', '#fbbf24'],
      ['#102030', '#1d4057', '#0a1622', '#2dd4bf'],
      ['#1b1d2e', '#283d59', '#0e1726', '#f59e0b'],
    ],
  },
  diplomasi: {
    key: 'diplomasi',
    label: 'AVRUPA & DİPLOMASİ',
    palettes: [
      ['#0a1633', '#1e3a8a', '#0c1830', '#facc15'],
      ['#0f1c3d', '#1d4ed8', '#0a1329', '#fbbf24'],
      ['#111827', '#1e3a5f', '#0a1020', '#93c5fd'],
    ],
  },
  ekonomi: {
    key: 'ekonomi',
    label: 'EKONOMİ & PİYASA',
    palettes: [
      ['#061c17', '#065f46', '#041412', '#34d399'],
      ['#17150a', '#422006', '#0c0a09', '#fbbf24'],
      ['#082026', '#0f4c5c', '#06151a', '#2dd4bf'],
    ],
  },
  emlak: {
    key: 'emlak',
    label: 'EMLAK & KONUT',
    palettes: [
      ['#1c1412', '#5c2d1f', '#120e0d', '#fb923c'],
      ['#141b24', '#334155', '#0f172a', '#f59e0b'],
      ['#18181b', '#44322a', '#0e0c0b', '#fdba74'],
    ],
  },
  enerji: {
    key: 'enerji',
    label: 'ENERJİ & İKLİM',
    palettes: [
      ['#052019', '#0f5132', '#041712', '#4ade80'],
      ['#0b1f2a', '#155e75', '#07131a', '#facc15'],
      ['#152112', '#365314', '#0b1209', '#a3e635'],
    ],
  },
  hukuk: {
    key: 'hukuk',
    label: 'HUKUK & ADALET',
    palettes: [
      ['#1c1218', '#4c1d3d', '#110c10', '#e5c17b'],
      ['#181824', '#312e59', '#0f0f17', '#f59e0b'],
      ['#1e1714', '#45281f', '#110d0b', '#fbbf24'],
    ],
  },
  saglik: {
    key: 'saglik',
    label: 'SAĞLIK & TIP',
    palettes: [
      ['#08212b', '#0e5a6d', '#06161d', '#38bdf8'],
      ['#072322', '#0f5c54', '#051717', '#2dd4bf'],
      ['#131b2e', '#1e4068', '#0a111f', '#7dd3fc'],
    ],
  },
  afet_hava: {
    key: 'afet_hava',
    label: 'HAVA & AFET',
    palettes: [
      ['#0f172a', '#334155', '#0b1120', '#38bdf8'],
      ['#1c1917', '#44403c', '#0c0a09', '#fbbf24'],
      ['#111827', '#1e3a5f', '#090f1a', '#93c5fd'],
    ],
  },
  ulasim: {
    key: 'ulasim',
    label: 'ULAŞIM & OTOMOTİV',
    palettes: [
      ['#0b1528', '#1e3a5f', '#070e1c', '#60a5fa'],
      ['#111827', '#273649', '#0a0f18', '#fb923c'],
      ['#0c1926', '#164e63', '#071018', '#38bdf8'],
    ],
  },
  spor: {
    key: 'spor',
    label: 'SPOR',
    palettes: [
      ['#052014', '#14532d', '#04150d', '#4ade80'],
      ['#0a1a2e', '#1e3a8a', '#071020', '#facc15'],
      ['#1f1210', '#7c2d12', '#130b09', '#fb923c'],
    ],
  },
  kultur: {
    key: 'kultur',
    label: 'KÜLTÜR & SAHNE',
    palettes: [
      ['#1e1028', '#581c87', '#12091a', '#f472b6'],
      ['#24111b', '#6b213f', '#14090f', '#fbbf24'],
      ['#161329', '#3730a3', '#0d0b1a', '#c084fc'],
    ],
  },
  egitim: {
    key: 'egitim',
    label: 'EĞİTİM',
    palettes: [
      ['#0c1a33', '#1e40af', '#081224', '#fbbf24'],
      ['#0c2128', '#155e75', '#07151a', '#38bdf8'],
      ['#19172e', '#4338ca', '#0e0d1c', '#fcd34d'],
    ],
  },
  tarim: {
    key: 'tarim',
    label: 'TARIM & GIDA',
    palettes: [
      ['#141f0f', '#3f6212', '#0c1409', '#facc15'],
      ['#1d180c', '#713f12', '#110e07', '#bef264'],
      ['#0c2017', '#166534', '#07150e', '#fde047'],
    ],
  },
  bursa: {
    key: 'bursa',
    label: 'BURSA GÜNDEM',
    palettes: [
      ['#06201a', '#0f5c4a', '#041411', '#2dd4bf'],
      ['#0b1e28', '#155464', '#06131a', '#34d399'],
      ['#0a2117', '#166534', '#05140d', '#5eead4'],
    ],
  },
  turkiye: {
    key: 'turkiye',
    label: 'TÜRKİYE GÜNDEM',
    palettes: [
      ['#1f0d13', '#7f1d1d', '#14080b', '#fca5a5'],
      ['#1a1218', '#581c2b', '#0f0a0e', '#f87171'],
      ['#111827', '#4c1d24', '#0b0f19', '#fbbf24'],
    ],
  },
  dunya: {
    key: 'dunya',
    label: 'DÜNYA GÜNDEMİ',
    palettes: [
      ['#091729', '#164e63', '#06101c', '#2dd4bf'],
      ['#0d1829', '#1e3a5f', '#08101c', '#38bdf8'],
      ['#111827', '#1f3b4d', '#090f18', '#5eead4'],
    ],
  },
};

function detectTopicFromHeadline(item: NewsImageCandidate): TopicKey {
  const titleText = normalizeTr(`${item.categoryTag || ''} ${item.title || ''}`);
  const fullText = normalizeTr(
    `${item.categoryTag || ''} ${item.title || ''} ${(item.summary || '').slice(0, 220)} ${item.venue || ''}`
  );

  // Headline-first matching ensures the visual matches the story itself, not just its generic feed bucket.
  const match = (re: RegExp) => re.test(titleText) || re.test(fullText);

  if (
    /\b(tiyatro|sahne|muzikal|konser|opera|bale|sergi|festival|sinema|film|muze|orkestra|gosteri|devlet tiyatrosu|sehir tiyatrosu|merinos|tayyare|kultur sanat)\b/.test(
      titleText
    )
  ) {
    return 'kultur';
  }
  if (
    /\b(fuze|patriot|savas|ordusu|asker|askeri|nato|saldiri|catisma|bomba|iha|siha|savunma|cephe|silah|drone|fethi|kaliningrad|ateskes|isgal|gazze|ukrayna|putin)\b/.test(
      titleText
    )
  ) {
    return 'savunma';
  }
  if (
    /\b(siber|veri|sizinti|hacker|yapay zeka|anthropic|openai|google|apple|yazilim|teknoloji|uzay|roket|uydu|cip|dijital|algoritma|internet)\b/.test(
      titleText
    )
  ) {
    return 'teknoloji';
  }
  if (
    /\b(vize|gocmen|multeci|iltica|sinir|schengen|pasaport|sinir disi|geri kabul|oturum izni|vatandaslik)\b/.test(
      titleText
    )
  ) {
    return 'goc_vize';
  }
  if (
    /\b(tapu|konut|emlak|kira|kiraci|ev sahibi|gayrimenkul|toki|kentsel donusum|arsa|tarla|imar|iskan|daire|konut kredisi|emlak vergisi|rayic)\b/.test(
      titleText
    )
  ) {
    return 'emlak';
  }
  if (
    /\b(altin|gram altin|ons|dolar|euro|doviz|borsa|bist|faiz|enflasyon|merkez bankasi|tcmb|fed|ecb|ekonomi|piyasa|kripto|bitcoin|hisse|butce|milyar|vergi|kredi|maas|asgari ucret|finans)\b/.test(
      titleText
    )
  ) {
    return 'ekonomi';
  }
  if (
    /\b(enerji|petrol|dogalgaz|elektrik|sarj|gunes enerjisi|ruzgar|nukleer|iklim|karbon|fatura|akaryakit|benzin|motorin|cevre)\b/.test(
      titleText
    )
  ) {
    return 'enerji';
  }
  if (
    /\b(mahkeme|yargi|anayasa|hukuk|insan haklari|ceza|dava|tutukl|savci|polis|gozalti|resmi gazete|meclis|tbmm|yaptirim|nobel)\b/.test(
      titleText
    )
  ) {
    return 'hukuk';
  }
  if (
    /\b(saglik|hastane|doktor|ilac|tedavi|salgin|virus|asi|kanser|ameliyat|fenalasan|tip|hekim|acil)\b/.test(
      titleText
    )
  ) {
    return 'saglik';
  }
  if (
    /\b(kar yagis|saganak|firtina|meteoroloji|sari kod|deprem|sel|yangin|sicaklik|hava durumu|don|buzlanma|heyelan)\b/.test(
      titleText
    )
  ) {
    return 'afet_hava';
  }
  if (
    /\b(ucak|havalimani|thy|havayolu|tren|metro|otoyol|otomobil|maserati|arac|trafik|gemi|liman|sefer|togg|ulasim)\b/.test(
      titleText
    )
  ) {
    return 'ulasim';
  }
  if (
    /\b(futbol|basketbol|nba|fiba|super lig|sampiyonlar ligi|uefa|mac|gol|transfer|galatasaray|fenerbahce|besiktas|bursaspor|olimpiyat|voleybol|tenis|milli takim)\b/.test(
      titleText
    )
  ) {
    return 'spor';
  }
  if (
    /\b(okul|egitim|universite|ogrenci|ogretmen|sinav|yks|lgs|kpss|tatil edildi|meb|burs)\b/.test(
      titleText
    )
  ) {
    return 'egitim';
  }
  if (
    /\b(tarim|ciftci|bugday|gida|hasat|zeytin|sebze|meyve|hayvancilik|kuraklik|sulama)\b/.test(
      titleText
    )
  ) {
    return 'tarim';
  }
  if (
    /\b(zirve|ab|avrupa birligi|bruksel|parlamento|diplomat|secim|basbakan|cumhurbaskani|bakan|hukumet|koalisyon|lider|sanchez|costa|macron|merz|trump|starmer)\b/.test(
      titleText
    )
  ) {
    return 'diplomasi';
  }

  // Secondary check using summary/region when headline is brief or idiomatic
  if (match(/\b(savas|nato|fuze|askeri|ukrayna|ordusu)\b/)) return 'savunma';
  if (match(/\b(yapay zeka|siber|teknoloji|yazilim)\b/)) return 'teknoloji';
  if (match(/\b(vize|gocmen|schengen|sinir)\b/)) return 'goc_vize';
  if (item.region === 'emlak' || match(/\b(tapu|emlak|konut|kira|arsa)\b/)) return 'emlak';
  if (item.region === 'ekonomi' || item.region === 'piyasa' || match(/\b(ekonomi|enflasyon|faiz|borsa|altin|dolar)\b/)) {
    return 'ekonomi';
  }
  if (item.region === 'bursa' || /\b(bursa|uludag|nilufer|osmangazi|yildirim|mudanya|iznik|inegol|gemlik)\b/.test(titleText)) {
    return 'bursa';
  }
  if (
    ['avrupa', 'almanya', 'fransa', 'ingiltere', 'hollanda', 'italya', 'ispanya', 'belcika', 'avusturya', 'isvicre'].includes(
      item.region || ''
    )
  ) {
    return 'diplomasi';
  }
  if (item.region === 'turkiye') return 'turkiye';
  return 'dunya';
}

function detectPlaceBadge(item: NewsImageCandidate): { label: string; stripes?: [string, string, string] } | null {
  const txt = normalizeTr(`${item.title || ''} ${item.regionLabel || ''} ${item.region || ''}`);
  if (/\b(almanya|berlin|munih|frankfurt|alman)\b/.test(txt)) {
    return { label: 'ALMANYA', stripes: ['#111827', '#dc2626', '#facc15'] };
  }
  if (/\b(fransa|paris|macron|fransiz)\b/.test(txt)) {
    return { label: 'FRANSA', stripes: ['#1d4ed8', '#f8fafc', '#dc2626'] };
  }
  if (/\b(ingiltere|londra|britanya|birlesik krallik|ingiliz)\b/.test(txt)) {
    return { label: 'İNGİLTERE', stripes: ['#1e3a8a', '#f8fafc', '#dc2626'] };
  }
  if (/\b(ispanya|madrid|sanchez|barselona)\b/.test(txt)) {
    return { label: 'İSPANYA', stripes: ['#dc2626', '#facc15', '#dc2626'] };
  }
  if (/\b(italya|roma|milano|meloni)\b/.test(txt)) {
    return { label: 'İTALYA', stripes: ['#16a34a', '#f8fafc', '#dc2626'] };
  }
  if (/\b(hollanda|amsterdam|lahey|rotterdam)\b/.test(txt)) {
    return { label: 'HOLLANDA', stripes: ['#dc2626', '#f8fafc', '#1d4ed8'] };
  }
  if (/\b(belcika|bruksel)\b/.test(txt)) {
    return { label: 'BRÜKSEL', stripes: ['#111827', '#facc15', '#dc2626'] };
  }
  if (/\b(portekiz|lizbon)\b/.test(txt)) {
    return { label: 'PORTEKİZ', stripes: ['#15803d', '#dc2626', '#facc15'] };
  }
  if (/\b(ukrayna|kiev)\b/.test(txt)) {
    return { label: 'UKRAYNA', stripes: ['#2563eb', '#facc15', '#2563eb'] };
  }
  if (/\b(rusya|moskova|putin|kaliningrad)\b/.test(txt)) {
    return { label: 'RUSYA', stripes: ['#f8fafc', '#2563eb', '#dc2626'] };
  }
  if (/\b(abd|washington|trump|new york|pentagon)\b/.test(txt)) {
    return { label: 'ABD', stripes: ['#1d4ed8', '#f8fafc', '#dc2626'] };
  }
  if (/\b(bursa|uludag|nilufer|osmangazi|mudanya|iznik)\b/.test(txt)) {
    return { label: 'BURSA', stripes: ['#0f766e', '#f8fafc', '#10b981'] };
  }
  if (/\b(turkiye|ankara|istanbul|tbmm|izmir)\b/.test(txt)) {
    return { label: 'TÜRKİYE', stripes: ['#dc2626', '#f8fafc', '#dc2626'] };
  }
  if (/\b(avrupa|ab|schengen|strasbourg)\b/.test(txt)) {
    return { label: 'AVRUPA BİRLİĞİ', stripes: ['#1d4ed8', '#facc15', '#1d4ed8'] };
  }
  return null;
}

/**
 * Returns a clean, multi-layered vector illustration centered around (400, 175)
 * so it remains completely visible above hero card bottom overlays AND crisp inside 80x64 thumbnails.
 */
function renderTopicIllustration(topic: TopicKey, accent: string, seed: number): string {
  const variant = seed % 3;
  const shiftX = (variant - 1) * 18;

  switch (topic) {
    case 'savunma':
      return `<g transform="translate(${400 + shiftX}, 178)">
        <circle r="118" fill="none" stroke="${accent}" stroke-opacity="0.22" stroke-width="2" stroke-dasharray="8 8"/>
        <circle r="84" fill="none" stroke="${accent}" stroke-opacity="0.34" stroke-width="2"/>
        <circle r="48" fill="${accent}" fill-opacity="0.12" stroke="${accent}" stroke-opacity="0.45" stroke-width="1.5"/>
        <line x1="-132" y1="0" x2="132" y2="0" stroke="${accent}" stroke-opacity="0.22" stroke-width="1.5"/>
        <line x1="0" y1="-132" x2="0" y2="132" stroke="${accent}" stroke-opacity="0.22" stroke-width="1.5"/>
        <path d="M0 0 L86 -68 A110 110 0 0 1 110 0 Z" fill="${accent}" fill-opacity="0.18"/>
        <path d="M0 -66 L54 -40 L54 12 C54 48 28 74 0 86 C-28 74 -54 48 -54 12 L-54 -40 Z" fill="#0f172a" fill-opacity="0.65" stroke="${accent}" stroke-width="4" stroke-linejoin="round"/>
        <path d="M0 -34 L12 -4 L36 6 L12 14 L0 44 L-12 14 L-36 6 L-12 -4 Z" fill="${accent}" fill-opacity="0.9"/>
      </g>`;

    case 'teknoloji':
      return `<g transform="translate(${400 + shiftX}, 178)">
        <g stroke="${accent}" stroke-opacity="0.32" stroke-width="2.2" fill="none">
          <path d="M-170 -45 H-95 L-68 -18"/>
          <path d="M-160 42 H-92 L-64 16"/>
          <path d="M170 -42 H96 L68 -14"/>
          <path d="M164 46 H92 L64 18"/>
          <path d="M0 -118 V-74"/>
          <path d="M0 74 V118"/>
        </g>
        <g fill="${accent}">
          <circle cx="-170" cy="-45" r="5"/>
          <circle cx="-160" cy="42" r="5"/>
          <circle cx="170" cy="-42" r="5"/>
          <circle cx="164" cy="46" r="5"/>
          <circle cx="0" cy="-118" r="5"/>
        </g>
        <rect x="-68" y="-68" width="136" height="136" rx="24" fill="#0f172a" fill-opacity="0.7" stroke="${accent}" stroke-width="4"/>
        <rect x="-42" y="-42" width="84" height="84" rx="14" fill="${accent}" fill-opacity="0.16" stroke="${accent}" stroke-opacity="0.7" stroke-width="2"/>
        <circle cx="0" cy="-8" r="14" fill="none" stroke="${accent}" stroke-width="4"/>
        <path d="M-20 26 C-20 12 -10 6 0 6 C10 6 20 12 20 26" fill="none" stroke="${accent}" stroke-width="4" stroke-linecap="round"/>
      </g>`;

    case 'goc_vize':
      return `<g transform="translate(${400 + shiftX}, 178)">
        <path d="M-190 48 Q-70 -78 40 -26 T195 -58" fill="none" stroke="${accent}" stroke-opacity="0.45" stroke-width="3" stroke-dasharray="8 8"/>
        <circle cx="-175" cy="36" r="7" fill="${accent}" fill-opacity="0.7"/>
        <circle cx="182" cy="-52" r="8" fill="${accent}"/>
        <rect x="-64" y="-80" width="128" height="158" rx="16" fill="#0f172a" fill-opacity="0.72" stroke="${accent}" stroke-width="4"/>
        <circle cx="0" cy="-14" r="34" fill="none" stroke="${accent}" stroke-width="3"/>
        <ellipse cx="0" cy="-14" rx="16" ry="34" fill="none" stroke="${accent}" stroke-width="2"/>
        <line x1="-34" y1="-14" x2="34" y2="-14" stroke="${accent}" stroke-width="2"/>
        <line x1="-32" y1="42" x2="32" y2="42" stroke="${accent}" stroke-width="4" stroke-linecap="round"/>
        <line x1="-22" y1="56" x2="22" y2="56" stroke="${accent}" stroke-opacity="0.65" stroke-width="3" stroke-linecap="round"/>
      </g>`;

    case 'diplomasi': {
      // EU 12-star ring + classical parliamentary columns
      const stars = Array.from({ length: 12 }, (_, i) => {
        const angle = (i * Math.PI * 2) / 12 - Math.PI / 2;
        const cx = Math.cos(angle) * 98;
        const cy = Math.sin(angle) * 98;
        return `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="4.5" fill="${accent}" fill-opacity="0.88"/>`;
      }).join('');
      return `<g transform="translate(${400 + shiftX}, 178)">
        ${stars}
        <path d="M-74 -12 L0 -58 L74 -12 Z" fill="${accent}" fill-opacity="0.22" stroke="${accent}" stroke-width="3.5" stroke-linejoin="round"/>
        <rect x="-78" y="-12" width="156" height="12" rx="3" fill="${accent}" fill-opacity="0.85"/>
        <rect x="-60" y="6" width="16" height="58" rx="3" fill="#f8fafc" fill-opacity="0.82"/>
        <rect x="-24" y="6" width="16" height="58" rx="3" fill="#f8fafc" fill-opacity="0.82"/>
        <rect x="12" y="6" width="16" height="58" rx="3" fill="#f8fafc" fill-opacity="0.82"/>
        <rect x="48" y="6" width="16" height="58" rx="3" fill="#f8fafc" fill-opacity="0.82"/>
        <rect x="-86" y="64" width="172" height="12" rx="4" fill="${accent}" fill-opacity="0.9"/>
      </g>`;
    }

    case 'ekonomi':
      return `<g transform="translate(${400 + shiftX}, 182)">
        <line x1="-150" y1="74" x2="155" y2="74" stroke="#f8fafc" stroke-opacity="0.28" stroke-width="2.5"/>
        <rect x="-126" y="18" width="26" height="56" rx="5" fill="${accent}" fill-opacity="0.34"/>
        <rect x="-82" y="-6" width="26" height="80" rx="5" fill="${accent}" fill-opacity="0.5"/>
        <rect x="-38" y="8" width="26" height="66" rx="5" fill="${accent}" fill-opacity="0.42"/>
        <rect x="6" y="-28" width="26" height="102" rx="5" fill="${accent}" fill-opacity="0.65"/>
        <rect x="50" y="-52" width="26" height="126" rx="5" fill="${accent}" fill-opacity="0.82"/>
        <rect x="94" y="-76" width="26" height="150" rx="5" fill="${accent}"/>
        <path d="M-128 2 L-68 -24 L-24 -12 L22 -52 L66 -74 L118 -102" fill="none" stroke="#f8fafc" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M96 -104 L122 -104 L116 -78" fill="none" stroke="#f8fafc" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
      </g>`;

    case 'emlak':
      return `<g transform="translate(${400 + shiftX}, 186)">
        <rect x="-148" y="-34" width="54" height="108" rx="6" fill="#f8fafc" fill-opacity="0.14" stroke="${accent}" stroke-opacity="0.55" stroke-width="2.5"/>
        <rect x="94" y="-54" width="56" height="128" rx="6" fill="#f8fafc" fill-opacity="0.14" stroke="${accent}" stroke-opacity="0.55" stroke-width="2.5"/>
        <path d="M-92 -12 L0 -84 L92 -12 V74 H-92 Z" fill="#0f172a" fill-opacity="0.72" stroke="${accent}" stroke-width="4.5" stroke-linejoin="round"/>
        <path d="M-108 -2 L0 -88 L108 -2" fill="none" stroke="${accent}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
        <rect x="-24" y="16" width="48" height="58" rx="4" fill="${accent}" fill-opacity="0.85"/>
        <rect x="-64" y="-6" width="26" height="24" rx="3" fill="#f8fafc" fill-opacity="0.75"/>
        <rect x="38" y="-6" width="26" height="24" rx="3" fill="#f8fafc" fill-opacity="0.75"/>
      </g>`;

    case 'enerji':
      return `<g transform="translate(${400 + shiftX}, 178)">
        <circle r="92" fill="${accent}" fill-opacity="0.12" stroke="${accent}" stroke-opacity="0.4" stroke-width="2.5" stroke-dasharray="10 8"/>
        <circle r="64" fill="#0f172a" fill-opacity="0.65" stroke="${accent}" stroke-width="3.5"/>
        <path d="M12 -46 L-30 8 H4 L-10 48 L32 -6 H-2 Z" fill="${accent}" stroke="#f8fafc" stroke-opacity="0.6" stroke-width="2" stroke-linejoin="round"/>
      </g>`;

    case 'hukuk':
      return `<g transform="translate(${400 + shiftX}, 178)">
        <line x1="0" y1="-74" x2="0" y2="74" stroke="${accent}" stroke-width="5" stroke-linecap="round"/>
        <line x1="-88" y1="-44" x2="88" y2="-44" stroke="${accent}" stroke-width="5" stroke-linecap="round"/>
        <circle cx="0" cy="-76" r="10" fill="${accent}"/>
        <path d="M-84 -44 L-112 18 H-56 Z" fill="none" stroke="${accent}" stroke-width="3"/>
        <path d="M-118 18 A34 22 0 0 0 -50 18 Z" fill="${accent}" fill-opacity="0.75"/>
        <path d="M84 -44 L56 18 H112 Z" fill="none" stroke="${accent}" stroke-width="3"/>
        <path d="M50 18 A34 22 0 0 0 118 18 Z" fill="${accent}" fill-opacity="0.75"/>
        <rect x="-56" y="68" width="112" height="12" rx="5" fill="${accent}"/>
      </g>`;

    case 'saglik':
      return `<g transform="translate(${400 + shiftX}, 178)">
        <circle r="86" fill="#0f172a" fill-opacity="0.6" stroke="${accent}" stroke-width="3.5"/>
        <rect x="-18" y="-52" width="36" height="104" rx="8" fill="${accent}" fill-opacity="0.88"/>
        <rect x="-52" y="-18" width="104" height="36" rx="8" fill="${accent}" fill-opacity="0.88"/>
        <path d="M-175 18 H-108 L-92 -24 L-72 42 L-54 18 H54 L74 -30 L94 36 L112 18 H175" fill="none" stroke="#f8fafc" stroke-opacity="0.8" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
      </g>`;

    case 'afet_hava':
      return `<g transform="translate(${400 + shiftX}, 174)">
        <path d="M-86 24 C-112 24 -128 4 -124 -20 C-120 -44 -96 -58 -72 -52 C-58 -82 -24 -94 8 -82 C36 -72 52 -46 50 -18 C78 -18 100 2 98 28 C96 52 76 66 50 66 H-72 C-82 66 -86 24 -86 24 Z" fill="#0f172a" fill-opacity="0.68" stroke="${accent}" stroke-width="4" stroke-linejoin="round"/>
        <line x1="-54" y1="84" x2="-66" y2="110" stroke="${accent}" stroke-width="4" stroke-linecap="round"/>
        <line x1="-10" y1="84" x2="-22" y2="112" stroke="${accent}" stroke-width="4" stroke-linecap="round"/>
        <line x1="34" y1="84" x2="22" y2="110" stroke="${accent}" stroke-width="4" stroke-linecap="round"/>
        <path d="M12 -22 L-14 14 H10 L-2 46 L28 4 H4 Z" fill="${accent}"/>
      </g>`;

    case 'ulasim':
      return `<g transform="translate(${400 + shiftX}, 178)">
        <circle r="92" fill="none" stroke="${accent}" stroke-opacity="0.28" stroke-width="2" stroke-dasharray="10 8"/>
        <path d="M-112 46 Q0 -16 118 46" fill="none" stroke="${accent}" stroke-opacity="0.55" stroke-width="3"/>
        <path d="M0 -70 L16 -12 L84 12 L84 28 L16 14 L12 52 L34 66 L34 78 L0 68 L-34 78 L-34 66 L-12 52 L-16 14 L-84 28 L-84 12 L-16 -12 Z" fill="${accent}" fill-opacity="0.92" stroke="#0f172a" stroke-opacity="0.35" stroke-width="2" stroke-linejoin="round"/>
      </g>`;

    case 'spor':
      return `<g transform="translate(${400 + shiftX}, 178)">
        <rect x="-132" y="-76" width="264" height="152" rx="16" fill="#0f172a" fill-opacity="0.45" stroke="${accent}" stroke-opacity="0.5" stroke-width="3"/>
        <line x1="0" y1="-76" x2="0" y2="76" stroke="${accent}" stroke-opacity="0.45" stroke-width="2.5"/>
        <circle r="38" fill="${accent}" fill-opacity="0.18" stroke="${accent}" stroke-width="3.5"/>
        <polygon points="0,-24 22,-8 14,18 -14,18 -22,-8" fill="${accent}" fill-opacity="0.92"/>
      </g>`;

    case 'kultur':
      return `<g transform="translate(${400 + shiftX}, 178)">
        <path d="M-148 -78 Q-74 -28 0 -78 Q74 -28 148 -78" fill="none" stroke="${accent}" stroke-opacity="0.45" stroke-width="4"/>
        <path d="M-80 -44 C-80 -44 -20 -58 22 -44 L14 26 C8 58 -24 72 -46 72 C-70 72 -88 52 -86 18 Z" fill="#0f172a" fill-opacity="0.72" stroke="${accent}" stroke-width="4"/>
        <circle cx="-54" cy="-6" r="6" fill="${accent}"/>
        <circle cx="-18" cy="-6" r="6" fill="${accent}"/>
        <path d="M-56 20 Q-36 40 -16 20" fill="none" stroke="${accent}" stroke-width="4" stroke-linecap="round"/>
        <path d="M22 -18 C52 -28 84 -18 84 -18 L78 36 C74 62 50 74 30 74" fill="none" stroke="#f8fafc" stroke-opacity="0.75" stroke-width="3.5" stroke-linecap="round"/>
      </g>`;

    case 'egitim':
      return `<g transform="translate(${400 + shiftX}, 178)">
        <polygon points="0,-68 104,-20 0,28 -104,-20" fill="#0f172a" fill-opacity="0.75" stroke="${accent}" stroke-width="4.5" stroke-linejoin="round"/>
        <path d="M-64 2 V44 C-64 62 64 62 64 44 V2" fill="${accent}" fill-opacity="0.22" stroke="${accent}" stroke-width="4"/>
        <line x1="88" y1="-12" x2="88" y2="48" stroke="${accent}" stroke-width="4" stroke-linecap="round"/>
        <circle cx="88" cy="54" r="8" fill="${accent}"/>
      </g>`;

    case 'tarim':
      return `<g transform="translate(${400 + shiftX}, 182)">
        <circle cx="0" cy="-36" r="46" fill="${accent}" fill-opacity="0.26" stroke="${accent}" stroke-width="3.5"/>
        <path d="M-165 64 Q-70 -6 20 44 T165 26" fill="none" stroke="${accent}" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M-165 82 Q-50 24 50 64 T165 56" fill="none" stroke="${accent}" stroke-opacity="0.55" stroke-width="3.5"/>
        <line x1="0" y1="-64" x2="0" y2="66" stroke="#f8fafc" stroke-opacity="0.85" stroke-width="3.5" stroke-linecap="round"/>
        <ellipse cx="-16" cy="-16" rx="14" ry="7" transform="rotate(-30 -16 -16)" fill="${accent}"/>
        <ellipse cx="16" cy="-4" rx="14" ry="7" transform="rotate(30 16 -4)" fill="${accent}"/>
        <ellipse cx="-16" cy="14" rx="14" ry="7" transform="rotate(-30 -16 14)" fill="${accent}"/>
        <ellipse cx="16" cy="26" rx="14" ry="7" transform="rotate(30 16 26)" fill="${accent}"/>
      </g>`;

    case 'bursa':
      return `<g transform="translate(${400 + shiftX}, 188)">
        <path d="M-175 64 L-72 -58 L-10 8 L64 -76 L175 64 Z" fill="#0f172a" fill-opacity="0.55" stroke="${accent}" stroke-opacity="0.65" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M-56 64 C-56 14 -32 -14 0 -14 C32 -14 56 14 56 64 Z" fill="${accent}" fill-opacity="0.28" stroke="${accent}" stroke-width="4"/>
        <line x1="0" y1="-14" x2="0" y2="-36" stroke="${accent}" stroke-width="3.5" stroke-linecap="round"/>
        <circle cx="0" cy="-40" r="6" fill="${accent}"/>
        <rect x="-86" y="4" width="12" height="60" rx="4" fill="#f8fafc" fill-opacity="0.78"/>
        <rect x="74" y="4" width="12" height="60" rx="4" fill="#f8fafc" fill-opacity="0.78"/>
      </g>`;

    case 'turkiye':
      return `<g transform="translate(${400 + shiftX}, 178)">
        <circle r="86" fill="#0f172a" fill-opacity="0.55" stroke="${accent}" stroke-opacity="0.5" stroke-width="3"/>
        <path d="M10 -48 A52 52 0 1 0 10 48 A40 40 0 1 1 10 -48 Z" fill="${accent}" fill-opacity="0.92"/>
        <polygon points="36,-18 42,-2 58,-2 45,8 50,24 36,14 22,24 27,8 14,-2 30,-2" fill="#f8fafc" fill-opacity="0.92"/>
      </g>`;

    case 'dunya':
    default:
      return `<g transform="translate(${400 + shiftX}, 178)">
        <circle r="86" fill="#0f172a" fill-opacity="0.6" stroke="${accent}" stroke-width="4"/>
        <ellipse rx="42" ry="86" fill="none" stroke="${accent}" stroke-opacity="0.7" stroke-width="2.5"/>
        <ellipse rx="86" ry="30" fill="none" stroke="${accent}" stroke-opacity="0.6" stroke-width="2.2"/>
        <line x1="-86" y1="0" x2="86" y2="0" stroke="${accent}" stroke-opacity="0.7" stroke-width="2.5"/>
        <line x1="0" y1="-86" x2="0" y2="86" stroke="${accent}" stroke-opacity="0.5" stroke-width="2.2"/>
        <circle cx="34" cy="-26" r="7" fill="#f8fafc"/>
        <circle cx="-40" cy="22" r="6" fill="${accent}"/>
      </g>`;
  }
}

function generateHeadlineMatchedVisual(item: NewsImageCandidate): string {
  const topicKey = detectTopicFromHeadline(item);
  const theme = TOPIC_THEMES[topicKey];
  const seed = hashString(`${item.title || ''}|${item.source || ''}|${item.region || ''}`);
  const [bgStart, bgMid, bgEnd, accent] = theme.palettes[seed % theme.palettes.length];
  const place = detectPlaceBadge(item);

  const glowX = 22 + (seed % 56);
  const glowY = 18 + ((seed >> 4) % 30);
  const angleX2 = seed % 2 === 0 ? '100%' : '0%';
  const topLabel = place ? `${place.label} · ${theme.label}` : theme.label;

  const stripesSvg = place?.stripes
    ? `<g transform="translate(36, 30)">
        <rect x="0" y="0" width="10" height="22" rx="3" fill="${place.stripes[0]}"/>
        <rect x="13" y="0" width="10" height="22" rx="3" fill="${place.stripes[1]}"/>
        <rect x="26" y="0" width="10" height="22" rx="3" fill="${place.stripes[2]}"/>
      </g>`
    : `<rect x="36" y="34" width="28" height="10" rx="5" fill="${accent}"/>`;

  const labelX = place?.stripes ? 84 : 76;
  const illustration = renderTopicIllustration(topicKey, accent, seed);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450" width="800" height="450">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="${angleX2}" y2="100%">
      <stop offset="0%" stop-color="${bgStart}"/>
      <stop offset="52%" stop-color="${bgMid}"/>
      <stop offset="100%" stop-color="${bgEnd}"/>
    </linearGradient>
    <radialGradient id="glow" cx="${glowX}%" cy="${glowY}%" r="60%">
      <stop offset="0%" stop-color="${accent}" stop-opacity="0.34"/>
      <stop offset="100%" stop-color="${bgEnd}" stop-opacity="0"/>
    </radialGradient>
    <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
      <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#ffffff" stroke-opacity="0.045" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="800" height="450" fill="url(#bg)"/>
  <rect width="800" height="450" fill="url(#grid)"/>
  <rect width="800" height="450" fill="url(#glow)"/>
  ${stripesSvg}
  <text x="${labelX}" y="47" fill="#f8fafc" fill-opacity="0.92" font-family="system-ui, -apple-system, sans-serif" font-size="17" font-weight="700" letter-spacing="1.2">${escapeXml(topLabel.slice(0, 44))}</text>
  ${illustration}
</svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const fallbackVisualCache = new Map<string, string>();

/**
 * Generates a unique, headline-matched editorial visual illustration whenever
 * an external news photograph is unavailable or fails to load.
 * Never reuses a single unrelated stock photo across different headlines.
 */
export function getContextualNewsFallback(item: NewsImageCandidate | null | undefined): string {
  const safeItem: NewsImageCandidate = item ?? {
    title: 'Güncel Haber',
    summary: '',
    region: 'dunya',
    regionLabel: 'Dünya',
    source: 'Haber',
  };
  const cacheKey = `${safeItem.region || ''}|${safeItem.categoryTag || ''}|${safeItem.title || ''}|${safeItem.source || ''}`;
  const cached = fallbackVisualCache.get(cacheKey);
  if (cached) return cached;

  const generated = generateHeadlineMatchedVisual(safeItem);
  if (fallbackVisualCache.size > 250) {
    fallbackVisualCache.clear();
  }
  fallbackVisualCache.set(cacheKey, generated);
  return generated;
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
