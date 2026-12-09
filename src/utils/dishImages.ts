import type { CourseCategory, DishRecipe, DishVisualKey } from '../types';

import sofraDoguHero from '../assets/images/sofra_dogu_hero_1795702324517.jpg';
import sofraMardinHero from '../assets/images/sofra_mardin_avlusu_1795702951014.jpg';
import sofraAnadoluHero from '../assets/images/sofra_anadolu_guvec_1795702951343.jpg';

import imgPatlicanKebap from '../assets/images/anayemek_dogu_kebap_1795702324421.jpg';
import imgCagTandir from '../assets/images/anayemek_cag_tandir_1795702952336.jpg';
import imgGuvecPilav from '../assets/images/anayemek_guvec_pilav_1795702952928.jpg';
import imgIzgaraKofte from '../assets/images/anayemek_izgara_kofte_1795759322130.jpg';
import imgTepsiTava from '../assets/images/anayemek_tepsi_tava_1795759322820.jpg';
import imgKurufasulyePilav from '../assets/images/anayemek_kurufasulye_pilav_1796813253542.jpg';
import imgFirinTavuk from '../assets/images/anayemek_firin_tavuk_1796744581817.jpg';
import imgFirinBalik from '../assets/images/anayemek_firin_balik_1796744580598.jpg';
import imgFirinBorekMakarna from '../assets/images/anayemek_firin_borek_makarna_1796744581836.jpg';

import imgIcliKofte from '../assets/images/arayemek_icli_kofte_1795702325897.jpg';
import imgMantiYogurt from '../assets/images/arayemek_manti_yogurt_1795702953441.jpg';
import imgCigkofteHumus from '../assets/images/arayemek_cigkofte_humus_1795702954060.jpg';
import imgKisirMercimekKofte from '../assets/images/arayemek_kisir_mercimek_kofte_1796813254433.jpg';
import imgSuluKofte from '../assets/images/arayemek_sulu_kofte_1795759323630.jpg';
import imgKuymakMucver from '../assets/images/arayemek_kuymak_mucver_1795759323598.jpg';

import imgCorbaMercimek from '../assets/images/corba_mercimek_ev_1796744580037.jpg';
import imgCorbaYaylaCacik from '../assets/images/corba_yayla_cacik_1796813255243.jpg';
import imgCorbaDomatesTarhana from '../assets/images/corba_domates_tarhana_1796813255983.jpg';

import imgGavurdagiBostana from '../assets/images/salata_gavurdagi_bostana_1795702324973.jpg';
import imgSumakSoganCoban from '../assets/images/salata_sumak_sogan_1795702954295.jpg';
import imgSemizotuOtluPeynir from '../assets/images/salata_semizotu_otlu_1795702954939.jpg';

import imgBaklavaKadayif from '../assets/images/tatli_fistikli_kadayif_1795702325690.jpg';
import imgKunefeTepsi from '../assets/images/tatli_kunefe_tepsi_1795702955177.jpg';
import imgIrmikKayisi from '../assets/images/tatli_irmik_kayisi_1795702955953.jpg';
import imgFirinSutlac from '../assets/images/tatli_firin_sutlac_1795759324238.jpg';
import imgKabakCeviz from '../assets/images/tatli_kabak_ceviz_1795759323598.jpg';
import imgCikolataliPasta from '../assets/images/tatli_cikolatali_pasta_1796813256565.jpg';
import imgRevaniSekerpare from '../assets/images/tatli_revani_sekerpare_1796813257690.jpg';

export const DISH_HERO_IMAGES = [
  sofraDoguHero,
  sofraMardinHero,
  sofraAnadoluHero,
] as const;

export const DISH_VISUAL_IMAGE_MAP: Record<DishVisualKey, string> = {
  patlican_kebap: imgPatlicanKebap,
  cag_tandir_sis: imgCagTandir,
  guvec_pilav: imgGuvecPilav,
  izgara_kofte: imgIzgaraKofte,
  tepsi_tava: imgTepsiTava,
  kurufasulye_pilav: imgKurufasulyePilav,
  icli_kofte_borek: imgIcliKofte,
  manti_yogurt: imgMantiYogurt,
  cigkofte_humus: imgCigkofteHumus,
  kisir_mercimek_kofte: imgKisirMercimekKofte,
  sulu_kofte: imgSuluKofte,
  kuymak_mucver: imgKuymakMucver,
  gavurdagi_bostana: imgGavurdagiBostana,
  sumak_sogan_coban: imgSumakSoganCoban,
  semizotu_otlu_peynir: imgSemizotuOtluPeynir,
  baklava_kadayif: imgBaklavaKadayif,
  kunefe_tepsi: imgKunefeTepsi,
  irmik_kayisi: imgIrmikKayisi,
  firin_sutlac: imgFirinSutlac,
  kabak_tahin_ceviz: imgKabakCeviz,
  cikolatali_pasta: imgCikolataliPasta,
  revani_sekerpare: imgRevaniSekerpare,
  corba_mercimek: imgCorbaMercimek,
  corba_yayla_cacik: imgCorbaYaylaCacik,
  corba_domates_tarhana: imgCorbaDomatesTarhana,
  firin_tavuk: imgFirinTavuk,
  firin_balik: imgFirinBalik,
  firin_borek_makarna: imgFirinBorekMakarna,
};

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

export type DishImageCandidate = Pick<DishRecipe, 'name' | 'category'> &
  Partial<Pick<DishRecipe, 'visualKey' | 'imageUrl' | 'kitchenStyle' | 'categoryLabel' | 'ingredients'>>;

/**
 * Matches a dish title (and category/ingredients) to the most visually faithful Turkish home-cooking photo.
 * Returns null if the dish has no close visual match in the local photo library so a title-based visual can be generated.
 */
export function matchDishVisualKeyByTitle(
  dish: DishImageCandidate | null | undefined
): DishVisualKey | null {
  if (!dish?.name) return null;

  const title = normalizeTr(dish.name);
  const full = normalizeTr(`${dish.name} ${(dish.ingredients || []).slice(0, 4).join(' ')}`);

  // 1. Çorbalar & Cacık
  if (/\b(yayla|yogurt corba|cacik)\b/.test(title)) {
    return 'corba_yayla_cacik';
  }
  if (/\b(domates corba|tarhana|ezogelin)\b/.test(title)) {
    return 'corba_domates_tarhana';
  }
  if (/\b(mercimek corba|sehriye|tavuk suyuna|corba)\b/.test(title)) {
    return 'corba_mercimek';
  }

  // 2. Tatlılar (specific first)
  if (/\b(mozaik|cikolata|kakao|brownie|supangle)\b/.test(title)) {
    return 'cikolatali_pasta';
  }
  if (/\b(revani|sekerpare|kalburabasti|tulumba|lokma)\b/.test(title)) {
    return 'revani_sekerpare';
  }
  if (/\b(kunefe)\b/.test(title)) {
    return 'kunefe_tepsi';
  }
  if (/\b(baklava|kadayif)\b/.test(title)) {
    return 'baklava_kadayif';
  }
  if (/\b(sutlac|tavukgogsu|muhallebi|kazandibi|keskul)\b/.test(title)) {
    return 'firin_sutlac';
  }
  if (/\b(irmik|un helvasi|helva)\b/.test(title)) {
    return 'irmik_kayisi';
  }
  if (/\b(balkabagi|kabak tatlisi|elma tatlisi|ayva tatlisi)\b/.test(title)) {
    return 'kabak_tahin_ceviz';
  }

  // 3. Ara yemekler & Hamur işi / Köfte / Kısır
  if (/\b(mercimek kofte|kisir)\b/.test(title)) {
    return 'kisir_mercimek_kofte';
  }
  if (/\b(cig kofte|cigkofte|humus)\b/.test(title)) {
    return 'cigkofte_humus';
  }
  if (/\b(icli kofte)\b/.test(title)) {
    return 'icli_kofte_borek';
  }
  if (/\b(manti|eriste)\b/.test(title)) {
    return 'manti_yogurt';
  }
  if (/\b(mucver|karnabahar|kuymak|graten)\b/.test(title)) {
    return 'kuymak_mucver';
  }
  if (/\b(borek|makarna|lazanya|su boregi|sigara boregi)\b/.test(title)) {
    return 'firin_borek_makarna';
  }

  // 4. Ana yemekler (Balık, Tavuk, Bakliyat, Köfte, Fırın/Güveç)
  if (/\b(somon|levrek|balik|hamsi|cupra|palamut)\b/.test(title)) {
    return 'firin_balik';
  }
  if (/\b(tavuk|baget|kapama|pili[cç])\b/.test(title)) {
    return 'firin_tavuk';
  }
  if (/\b(sulu kofte|eksili kofte)\b/.test(title)) {
    return 'sulu_kofte';
  }
  if (/\b(izmir kofte|izgara kofte|kofte)\b/.test(title)) {
    return 'izgara_kofte';
  }
  if (/\b(kuru fasulye|nohut|barbunya|taze fasulye|yesil mercimek|pilaki|bakliyat)\b/.test(title)) {
    return 'kurufasulye_pilav';
  }
  if (/\b(karniyarik|patlican|kabak sandal|imambayildi|musakka|kebap)\b/.test(title)) {
    return 'patlican_kebap';
  }
  if (/\b(patates oturtma|oturtma|tepsi|tava)\b/.test(title)) {
    return 'tepsi_tava';
  }
  if (/\b(tandir|cag|sis)\b/.test(title)) {
    return 'cag_tandir_sis';
  }
  if (/\b(guvec|turlu|pilav)\b/.test(title)) {
    return 'guvec_pilav';
  }

  // 5. Salata & Mezeler
  if (/\b(gavurdagi|bostana|kasik salata)\b/.test(title)) {
    return 'gavurdagi_bostana';
  }
  if (/\b(coban salata|sogan salata|piyaz|sumak)\b/.test(title)) {
    return 'sumak_sogan_coban';
  }
  if (/\b(semizotu|mevsim salata|roka|tarator|koz biber|meze|salata)\b/.test(title)) {
    return 'semizotu_otlu_peynir';
  }

  // Secondary check on ingredients when title is unusual
  if (/\b(balik|somon|levrek)\b/.test(full)) return 'firin_balik';
  if (/\b(tavuk)\b/.test(full)) return 'firin_tavuk';
  if (/\b(kuru fasulye|nohut|barbunya)\b/.test(full)) return 'kurufasulye_pilav';

  return null;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function wrapTitleLines(title: string, maxChars = 22): string[] {
  const words = title.trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const w of words) {
    if ((current ? `${current} ${w}` : w).length <= maxChars) {
      current = current ? `${current} ${w}` : w;
    } else {
      if (current) lines.push(current);
      current = w;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, 3);
}

const CATEGORY_PALETTES: Record<
  CourseCategory,
  { bg1: string; bg2: string; accent: string; plate: string; badge: string }
> = {
  'ana-yemek': {
    bg1: '#1e293b',
    bg2: '#0f766e',
    accent: '#f59e0b',
    plate: '#fef3c7',
    badge: 'Ana Yemek',
  },
  'ara-yemek': {
    bg1: '#3b2416',
    bg2: '#b45309',
    accent: '#fde68a',
    plate: '#fffbeb',
    badge: 'Ara Yemek',
  },
  salata: {
    bg1: '#064e3b',
    bg2: '#047857',
    accent: '#a7f3d0',
    plate: '#ecfdf5',
    badge: 'Salata & Meze',
  },
  tatli: {
    bg1: '#451a03',
    bg2: '#9a3412',
    accent: '#fdba74',
    plate: '#fff7ed',
    badge: 'Ev Tatlısı',
  },
};

/**
 * Generates an on-the-fly editorial SVG artwork derived directly from the dish's title, category and style
 * whenever no matching photo exists or a photo fails to load.
 */
export function generateDishTitleArtwork(dish: DishImageCandidate): string {
  const palette = CATEGORY_PALETTES[dish.category] ?? CATEGORY_PALETTES['ana-yemek'];
  const titleLines = wrapTitleLines(dish.name, 22);
  const subtitle = dish.kitchenStyle || dish.categoryLabel || palette.badge;
  const ingredientHint = (dish.ingredients || []).slice(0, 3).join(' · ');

  const titleSvg = titleLines
    .map(
      (line, idx) =>
        `<text x="400" y="${285 + idx * 42}" text-anchor="middle" fill="#ffffff" font-family="system-ui, -apple-system, sans-serif" font-size="32" font-weight="700" letter-spacing="-0.4">${escapeXml(line)}</text>`
    )
    .join('');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="800" height="600">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${palette.bg1}"/>
      <stop offset="100%" stop-color="${palette.bg2}"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="38%" r="55%">
      <stop offset="0%" stop-color="${palette.accent}" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="${palette.bg1}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="800" height="600" fill="url(#bg)"/>
  <rect width="800" height="600" fill="url(#glow)"/>
  <circle cx="400" cy="155" r="72" fill="${palette.plate}" fill-opacity="0.14" stroke="${palette.accent}" stroke-opacity="0.45" stroke-width="2"/>
  <circle cx="400" cy="155" r="52" fill="${palette.plate}" fill-opacity="0.12" stroke="${palette.plate}" stroke-opacity="0.35" stroke-width="1.5"/>
  <path d="M368 164 C368 182 432 182 432 164 Z" fill="${palette.accent}" fill-opacity="0.9"/>
  <path d="M360 162 H440" stroke="${palette.plate}" stroke-width="3.5" stroke-linecap="round"/>
  <path d="M385 138 Q389 128 385 120 M400 135 Q404 124 400 116 M415 138 Q419 128 415 120" fill="none" stroke="${palette.plate}" stroke-opacity="0.85" stroke-width="2.5" stroke-linecap="round"/>
  <text x="400" y="246" text-anchor="middle" fill="${palette.accent}" font-family="system-ui, -apple-system, sans-serif" font-size="16" font-weight="600" letter-spacing="1.8">${escapeXml(subtitle.toUpperCase())}</text>
  ${titleSvg}
  ${
    ingredientHint
      ? `<text x="400" y="${305 + titleLines.length * 42}" text-anchor="middle" fill="#e2e8f0" fill-opacity="0.85" font-family="system-ui, -apple-system, sans-serif" font-size="16">${escapeXml(ingredientHint.slice(0, 62))}</text>`
      : ''
  }
</svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/**
 * Resolves the best visual for any dish:
 * 1) Matches dish title -> curated photorealistic dish image (statically bundled via Vite)
 * 2) Falls back to title-generated SVG artwork whenever no matching photo exists or loading fails.
 */
export function resolveDishImage(
  dish: DishImageCandidate | null | undefined,
  externalFailed = false
): string {
  if (!dish) return DISH_HERO_IMAGES[0];
  if (!externalFailed) {
    const matchedKey = matchDishVisualKeyByTitle(dish);
    if (matchedKey && DISH_VISUAL_IMAGE_MAP[matchedKey]) {
      return DISH_VISUAL_IMAGE_MAP[matchedKey];
    }
    if (dish.visualKey && DISH_VISUAL_IMAGE_MAP[dish.visualKey]) {
      return DISH_VISUAL_IMAGE_MAP[dish.visualKey];
    }
  }
  return generateDishTitleArtwork(dish);
}
