import type {
  CourseCategory,
  DishRecipe,
  DishVisualKey,
  MenuGenerationMode,
} from '../types';
import {
  DISH_HERO_IMAGES,
  DISH_VISUAL_IMAGE_MAP,
  matchDishVisualKeyByTitle,
  resolveDishImage,
} from '../utils/dishImages';

export const HERO_IMAGES = DISH_HERO_IMAGES;

export const DISH_VISUAL_IMAGES: Record<DishVisualKey, string> = DISH_VISUAL_IMAGE_MAP;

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
  const matchedVisualKey = matchDishVisualKeyByTitle(seed) ?? seed.visualKey;
  const imageUrl = resolveDishImage({
    ...seed,
    visualKey: matchedVisualKey,
    categoryLabel: CATEGORY_LABELS[seed.category],
  });

  return {
    id: seed.id,
    category: seed.category,
    categoryLabel: CATEGORY_LABELS[seed.category],
    visualKey: matchedVisualKey,
    name: seed.name,
    kitchenStyle: seed.kitchenStyle,
    tags: seed.tags,
    description: seed.description,
    prepMinutes: seed.prepMinutes,
    servings: seed.servings,
    imageUrl,
    ingredients: seed.ingredients,
    steps: seed.steps,
    tip: seed.tip,
  };
}
