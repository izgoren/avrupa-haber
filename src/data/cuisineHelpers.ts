import type {
  CourseCategory,
  DishRecipe,
  DishVisualKey,
  MenuGenerationMode,
} from '../types';

const assetUrl = (relativePath: string) =>
  `${import.meta.env.BASE_URL}${relativePath.replace(/^\/+/, '')}`;

export const HERO_IMAGES = [
  assetUrl('src/assets/images/sofra_dogu_hero_1795702324517.jpg'),
  assetUrl('src/assets/images/sofra_mardin_avlusu_1795702951014.jpg'),
  assetUrl('src/assets/images/sofra_anadolu_guvec_1795702951343.jpg'),
] as const;

export const DISH_VISUAL_IMAGES: Record<DishVisualKey, string> = {
  patlican_kebap: assetUrl('src/assets/images/anayemek_dogu_kebap_1795702324421.jpg'),
  cag_tandir_sis: assetUrl('src/assets/images/anayemek_cag_tandir_1795702952336.jpg'),
  guvec_pilav: assetUrl('src/assets/images/anayemek_guvec_pilav_1795702952928.jpg'),
  izgara_kofte: assetUrl('src/assets/images/anayemek_izgara_kofte_1795759322130.jpg'),
  tepsi_tava: assetUrl('src/assets/images/anayemek_tepsi_tava_1795759322820.jpg'),
  icli_kofte_borek: assetUrl('src/assets/images/arayemek_icli_kofte_1795702325897.jpg'),
  manti_yogurt: assetUrl('src/assets/images/arayemek_manti_yogurt_1795702953441.jpg'),
  cigkofte_humus: assetUrl('src/assets/images/arayemek_cigkofte_humus_1795702954060.jpg'),
  sulu_kofte: assetUrl('src/assets/images/arayemek_sulu_kofte_1795759323630.jpg'),
  kuymak_mucver: assetUrl('src/assets/images/arayemek_kuymak_mucver_1795759323598.jpg'),
  gavurdagi_bostana: assetUrl('src/assets/images/salata_gavurdagi_bostana_1795702324973.jpg'),
  sumak_sogan_coban: assetUrl('src/assets/images/salata_sumak_sogan_1795702954295.jpg'),
  semizotu_otlu_peynir: assetUrl('src/assets/images/salata_semizotu_otlu_peynir_1795702954939.jpg'),
  baklava_kadayif: assetUrl('src/assets/images/tatli_fistikli_kadayif_1795702325690.jpg'),
  kunefe_tepsi: assetUrl('src/assets/images/tatli_kunefe_tepsi_1795702955177.jpg'),
  irmik_kayisi: assetUrl('src/assets/images/tatli_irmik_kayisi_1795702955953.jpg'),
  firin_sutlac: assetUrl('src/assets/images/tatli_firin_sutlac_1795759324238.jpg'),
  kabak_tahin_ceviz: assetUrl('src/assets/images/tatli_kabak_ceviz_1795759323598.jpg'),
  corba_mercimek: assetUrl('src/assets/images/corba_mercimek_ev_1796744580037.jpg'),
  firin_tavuk: assetUrl('src/assets/images/anayemek_firin_tavuk_1796744581817.jpg'),
  firin_balik: assetUrl('src/assets/images/anayemek_firin_balik_1796744580598.jpg'),
  firin_borek_makarna: assetUrl('src/assets/images/anayemek_firin_borek_makarna_1796744581836.jpg'),
};

export function pickAlternateHeroImage(excludeUrl?: string): string {
  const candidates = excludeUrl
    ? HERO_IMAGES.filter((url) => url !== excludeUrl)
    : [...HERO_IMAGES];
  const pool = candidates.length > 0 ? candidates : HERO_IMAGES;
  return pool[Math.floor(Math.random() * pool.length)];
}

const CATEGORY_LABELS: Record<CourseCategory, DishRecipe['categoryLabel']> = {
  'ana-yemek': 'Ana Yemek',
  'ara-yemek': 'Ara Yemek',
  salata: 'Salata',
  tatli: 'Tatlı',
};

export interface HomeDishSeed {
  id: string;
  category: CourseCategory;
  name: string;
  visualKey: DishVisualKey;
  kitchenStyle: string;
  tags: MenuGenerationMode[];
  description: string;
  prepMinutes: number;
  servings: string;
  ingredients: string[];
  steps: string[];
  tip: string;
}

export function buildHomeDish(seed: HomeDishSeed): DishRecipe {
  return {
    id: seed.id,
    category: seed.category,
    categoryLabel: CATEGORY_LABELS[seed.category],
    visualKey: seed.visualKey,
    name: seed.name,
    kitchenStyle: seed.kitchenStyle,
    tags: seed.tags,
    description: seed.description,
    prepMinutes: seed.prepMinutes,
    servings: seed.servings,
    imageUrl: DISH_VISUAL_IMAGES[seed.visualKey],
    ingredients: seed.ingredients,
    steps: seed.steps,
    tip: seed.tip,
  };
}
