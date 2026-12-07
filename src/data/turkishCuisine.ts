import type {
  DailyFeaturedRecipe,
  DishRecipe,
  GeneratedMenu,
  MenuGenerationMode,
} from '../types';
import { HERO_IMAGES, pickAlternateHeroImage } from './cuisineHelpers';
import {
  ALL_HOME_DISHES,
  HOME_ANA_YEMEK,
  HOME_ARA_YEMEK,
  HOME_SALATA,
  HOME_TATLI,
} from './homeMeals';

export const MENU_STYLE_OPTIONS: Array<{
  id: MenuGenerationMode;
  label: string;
  titlePrefix: string;
  subtitleSuffix: string;
}> = [
  {
    id: 'klasik-ev',
    label: 'Günün Ev Sofrası',
    titlePrefix: 'Günün Ev Yemekleri Menüsü',
    subtitleSuffix: 'Evdeki malzemelerle hazırlanabilen dengeli 4 çeşit sofra',
  },
  {
    id: 'pratik-hizli',
    label: 'Pratik & Hızlı',
    titlePrefix: 'Pratik & Hızlı Ev Menüsü',
    subtitleSuffix: 'Kısa sürede kolayca pişirilebilen pratik 4 çeşit ev menüsü',
  },
  {
    id: 'ekonomik-sebze',
    label: 'Ekonomik & Sebze',
    titlePrefix: 'Ekonomik & Sebzeli Ev Menüsü',
    subtitleSuffix: 'Bütçe dostu, sebze ve bakliyat ağırlıklı günlük ev menüsü',
  },
];

export function getIstanbulDateKey(date: Date = new Date()): string {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Europe/Istanbul',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(date);
  } catch {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
}

export function getIstanbulDateLabel(date: Date = new Date()): string {
  try {
    return new Intl.DateTimeFormat('tr-TR', {
      timeZone: 'Europe/Istanbul',
      day: 'numeric',
      month: 'long',
      weekday: 'long',
    }).format(date);
  } catch {
    return date.toLocaleDateString('tr-TR', {
      day: 'numeric',
      month: 'long',
      weekday: 'long',
    });
  }
}

function getEpochDayNumber(dateKey: string): number {
  const [y, m, d] = dateKey.split('-').map(Number);
  if (!y || !m || !d) return 0;
  return Math.floor(Date.UTC(y, m - 1, d) / 86_400_000);
}

// Deterministic PRNG for daily automatic rotation
function mulberry32(seed: number): () => number {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function filterPoolByMode(pool: DishRecipe[], mode: MenuGenerationMode): DishRecipe[] {
  const tagged = pool.filter((d) => d.tags.includes(mode));
  return tagged.length > 0 ? tagged : pool;
}

function pickSeededDish(
  pool: DishRecipe[],
  rand: () => number,
  avoidIds: Set<string>
): DishRecipe {
  const fresh = pool.filter((d) => !avoidIds.has(d.id));
  const candidates = fresh.length > 0 ? fresh : pool;
  const idx = Math.floor(rand() * candidates.length);
  return candidates[idx] ?? pool[0];
}

export function getDailyFeaturedRecipe(date: Date = new Date()): DailyFeaturedRecipe {
  const dateKey = getIstanbulDateKey(date);
  const dateLabel = getIstanbulDateLabel(date);
  const epochDay = getEpochDayNumber(dateKey);
  const total = ALL_HOME_DISHES.length;
  // Coprime stride (17 vs 50) ensures visiting every home recipe smoothly without adjacent repeats
  const poolIndex = (((epochDay * 17 + 7) % total) + total) % total;
  const dish = ALL_HOME_DISHES[poolIndex] ?? ALL_HOME_DISHES[0];

  return {
    dateKey,
    dateLabel,
    dayIndex: poolIndex + 1,
    dish,
  };
}

function buildDailyCoursesForEpoch(
  epochDay: number,
  mode: MenuGenerationMode,
  avoidIds: Set<string>
): [DishRecipe, DishRecipe, DishRecipe, DishRecipe] {
  const modeSalt = mode === 'klasik-ev' ? 11 : mode === 'pratik-hizli' ? 29 : 47;
  const rand = mulberry32(epochDay * 2654435761 + modeSalt);

  const mainPool = filterPoolByMode(HOME_ANA_YEMEK, mode);
  const sidePool = filterPoolByMode(HOME_ARA_YEMEK, mode);
  const saladPool = filterPoolByMode(HOME_SALATA, mode);
  const dessertPool = filterPoolByMode(HOME_TATLI, mode);

  const main = pickSeededDish(mainPool, rand, avoidIds);
  const side = pickSeededDish(sidePool, rand, avoidIds);
  const salad = pickSeededDish(saladPool, rand, avoidIds);
  const dessert = pickSeededDish(dessertPool, rand, avoidIds);

  return [main, side, salad, dessert];
}

export function getDailyFixedMenu(
  date: Date = new Date(),
  mode: MenuGenerationMode = 'klasik-ev'
): GeneratedMenu {
  const dateKey = getIstanbulDateKey(date);
  const dateLabel = getIstanbulDateLabel(date);
  const epochDay = getEpochDayNumber(dateKey);

  // Avoid yesterday's picks so every new day delivers a visibly fresh 4-course home menu
  const yesterdayCourses = buildDailyCoursesForEpoch(epochDay - 1, mode, new Set());
  const avoidYesterdayIds = new Set(yesterdayCourses.map((c) => c.id));
  const courses = buildDailyCoursesForEpoch(epochDay, mode, avoidYesterdayIds);

  const styleMeta = MENU_STYLE_OPTIONS.find((m) => m.id === mode) ?? MENU_STYLE_OPTIONS[0];
  const heroIndex = ((epochDay % HERO_IMAGES.length) + HERO_IMAGES.length) % HERO_IMAGES.length;
  const totalPrepMinutes = courses.reduce((sum, c) => sum + c.prepMinutes, 0);

  return {
    id: `gunluk-${dateKey}-${mode}`,
    dateKey,
    title: `${courses[0].name} & ${courses[3].name}`,
    subtitle: `${dateLabel} · ${styleMeta.subtitleSuffix}`,
    heroImageUrl: HERO_IMAGES[heroIndex],
    mode,
    styleLabel: styleMeta.label,
    totalPrepMinutes,
    courses,
  };
}

export interface GenerateMenuOptions {
  mode: MenuGenerationMode;
  date?: Date;
  previousCourseIds?: string[];
  previousHeroImage?: string;
}

export function generateDailyMenu(options: GenerateMenuOptions): GeneratedMenu {
  const {
    mode,
    date = new Date(),
    previousCourseIds = [],
    previousHeroImage,
  } = options;

  const dateKey = getIstanbulDateKey(date);
  const dateLabel = getIstanbulDateLabel(date);
  const avoidIds = new Set(previousCourseIds);
  const rand = () => Math.random();

  const main = pickSeededDish(filterPoolByMode(HOME_ANA_YEMEK, mode), rand, avoidIds);
  const side = pickSeededDish(filterPoolByMode(HOME_ARA_YEMEK, mode), rand, avoidIds);
  const salad = pickSeededDish(filterPoolByMode(HOME_SALATA, mode), rand, avoidIds);
  const dessert = pickSeededDish(filterPoolByMode(HOME_TATLI, mode), rand, avoidIds);

  const courses: [DishRecipe, DishRecipe, DishRecipe, DishRecipe] = [
    main,
    side,
    salad,
    dessert,
  ];
  const styleMeta = MENU_STYLE_OPTIONS.find((m) => m.id === mode) ?? MENU_STYLE_OPTIONS[0];
  const heroImageUrl = pickAlternateHeroImage(previousHeroImage);
  const totalPrepMinutes = courses.reduce((sum, c) => sum + c.prepMinutes, 0);

  return {
    id: `ev-${dateKey}-${mode}-${Date.now()}`,
    dateKey,
    title: `${main.name} & ${dessert.name}`,
    subtitle: `${dateLabel} · ${styleMeta.subtitleSuffix}`,
    heroImageUrl,
    mode,
    styleLabel: styleMeta.label,
    totalPrepMinutes,
    courses,
  };
}

export function formatDishShareText(dish: DishRecipe): string {
  return [
    `${dish.name} (${dish.categoryLabel} · ${dish.kitchenStyle})`,
    '',
    dish.description,
    '',
    `Hazırlık: ${dish.prepMinutes} dk | Porsiyon: ${dish.servings}`,
    '',
    'Malzemeler:',
    ...dish.ingredients.map((i) => `- ${i}`),
    '',
    'Hazırlanışı:',
    ...dish.steps.map((s, idx) => `${idx + 1}. ${s}`),
    '',
    `Mutfak Püf Noktası: ${dish.tip}`,
    '',
    'Avrupa Pusula · Evde Yapılabilir Yemekler',
  ].join('\n');
}

export function formatMenuShareText(menu: GeneratedMenu): string {
  const lines = [
    `🍽️ ${menu.title}`,
    menu.subtitle,
    '',
    ...menu.courses.flatMap((c) => [
      `• ${c.categoryLabel}: ${c.name} (${c.prepMinutes} dk)`,
      `  ${c.description}`,
      '',
    ]),
    'Avrupa Pusula · Günlük Ev Yemekleri Menüsü',
  ];
  return lines.join('\n');
}
