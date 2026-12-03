import type {
  DailyFeaturedRecipe,
  DishRecipe,
  DishVisualKey,
  GeneratedMenu,
  MenuGenerationMode,
  ProvinceCuisine,
  TurkishRegion,
} from '../types';
import { HERO_IMAGES, pickAlternateHeroImage } from './cuisineHelpers';
import { ANATOLIA_WEST_PROVINCES } from './provincesAnatoliaWest';
import { EASTERN_PROVINCES } from './provincesEastern';

export const ALL_PROVINCES_CUISINE: ProvinceCuisine[] = [
  ...EASTERN_PROVINCES,
  ...ANATOLIA_WEST_PROVINCES,
].sort((a, b) => Number(a.plate) - Number(b.plate));

export const TURKISH_REGIONS: { id: 'Tümü' | TurkishRegion; label: string }[] = [
  { id: 'Tümü', label: '81 İl (Tümü)' },
  { id: 'Doğu Anadolu', label: 'Doğu Anadolu' },
  { id: 'Güneydoğu Anadolu', label: 'Güneydoğu Anadolu' },
  { id: 'İç Anadolu', label: 'İç Anadolu' },
  { id: 'Karadeniz', label: 'Karadeniz' },
  { id: 'Akdeniz', label: 'Akdeniz' },
  { id: 'Ege', label: 'Ege' },
  { id: 'Marmara', label: 'Marmara' },
];

const DAILY_RECIPE_SLOTS: Array<{
  plate: string;
  course: 'anaYemek' | 'araYemek' | 'salata' | 'tatli';
}> = [
  { plate: '27', course: 'anaYemek' }, // Gaziantep Ali Nazik
  { plate: '38', course: 'anaYemek' }, // Kayseri Mantı
  { plate: '31', course: 'tatli' },    // Antakya Künefe
  { plate: '14', course: 'anaYemek' }, // Bolu Mengen Pilav & Güveç
  { plate: '63', course: 'araYemek' }, // Şanlıurfa Çiğ Köfte & Humus
  { plate: '65', course: 'salata' },   // Van Otlu Peynirli Semizotu
  { plate: '25', course: 'anaYemek' }, // Erzurum Cağ Kebabı
  { plate: '54', course: 'tatli' },    // Sakarya Tahinli Kabak Tatlısı
  { plate: '44', course: 'araYemek' }, // Malatya Analı Kızlı
  { plate: '16', course: 'anaYemek' }, // Bursa İnegöl Köfte
  { plate: '27', course: 'tatli' },    // Gaziantep Baklava & Burma Kadayıf
  { plate: '02', course: 'anaYemek' }, // Adıyaman Besni Tava
  { plate: '08', course: 'araYemek' }, // Artvin Kuymak & Mücver
  { plate: '27', course: 'salata' },   // Gaziantep Gavurdağı
  { plate: '13', course: 'anaYemek' }, // Bitlis Büryan
  { plate: '29', course: 'tatli' },    // Gümüşhane Fındıklı Fırın Sütlaç
  { plate: '23', course: 'araYemek' }, // Elazığ Harput Köftesi
  { plate: '34', course: 'anaYemek' }, // İstanbul Hünkar Beğendi
  { plate: '21', course: 'araYemek' }, // Diyarbakır İçli Köfte & Su Böreği
  { plate: '44', course: 'tatli' },    // Malatya Kayısı Tatlısı & İrmik Helvası
  { plate: '19', course: 'anaYemek' }, // Çorum İskilip Pilav & Güveç
  { plate: '61', course: 'anaYemek' }, // Akçaabat Köfte
  { plate: '25', course: 'salata' },   // Erzurum Sumaklı Mor Soğan & Çoban
  { plate: '56', course: 'anaYemek' }, // Siirt Bademli İç Pilav & Güveç
  { plate: '63', course: 'tatli' },    // Şanlıurfa Kaymaklı Künefe
  { plate: '57', course: 'anaYemek' }, // Sinop Yoğurtlu Mantı
  { plate: '31', course: 'anaYemek' }, // Hatay Tepsi Kebabı
  { plate: '76', course: 'araYemek' }, // Iğdır Bozbaş
  { plate: '21', course: 'tatli' },    // Diyarbakır Burmalı Kadayıf & Baklava
  { plate: '47', course: 'anaYemek' }, // Mardin Kuzu Güveci & Pilav
  { plate: '31', course: 'araYemek' }, // Antakya Humus & Çiğ Köfte
  { plate: '24', course: 'salata' },   // Erzincan Tulum Peynirli Semizotu
  { plate: '20', course: 'anaYemek' }, // Denizli Tandır Kebabı
  { plate: '03', course: 'tatli' },    // Afyon Kaymaklı Kayısı & İrmik Helvası
  { plate: '59', course: 'anaYemek' }, // Tekirdağ Köfte
  { plate: '36', course: 'araYemek' }, // Kars Hangel
];

const PROVINCE_MAP = new Map<string, ProvinceCuisine>(
  ALL_PROVINCES_CUISINE.map((p) => [p.plate, p])
);

const DAILY_FEATURED_POOL: DishRecipe[] = DAILY_RECIPE_SLOTS.map(({ plate, course }) => {
  const prov = PROVINCE_MAP.get(plate);
  return prov ? prov[course] : ALL_PROVINCES_CUISINE[0].anaYemek;
});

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

export function getDailyFeaturedRecipe(date: Date = new Date()): DailyFeaturedRecipe {
  const dateKey = getIstanbulDateKey(date);
  const dateLabel = getIstanbulDateLabel(date);
  const epochDay = getEpochDayNumber(dateKey);
  const poolIndex = ((epochDay % DAILY_FEATURED_POOL.length) + DAILY_FEATURED_POOL.length) % DAILY_FEATURED_POOL.length;
  const dish = DAILY_FEATURED_POOL[poolIndex] ?? ALL_PROVINCES_CUISINE[0].anaYemek;

  return {
    dateKey,
    dateLabel,
    dayIndex: poolIndex + 1,
    dish,
  };
}

export function getDailyFixedMenu(date: Date = new Date()): GeneratedMenu {
  const dateKey = getIstanbulDateKey(date);
  const epochDay = getEpochDayNumber(dateKey);
  const maxWeight = Math.max(...ALL_PROVINCES_CUISINE.map((p) => p.weight));
  const interleavedPool: ProvinceCuisine[] = [];
  for (let round = 0; round < maxWeight; round++) {
    for (const prov of ALL_PROVINCES_CUISINE) {
      if (prov.weight > round) {
        interleavedPool.push(prov);
      }
    }
  }
  const idx = ((epochDay % interleavedPool.length) + interleavedPool.length) % interleavedPool.length;
  const chosen = interleavedPool[idx] ?? ALL_PROVINCES_CUISINE[0];
  const heroImageUrl = HERO_IMAGES[((epochDay % HERO_IMAGES.length) + HERO_IMAGES.length) % HERO_IMAGES.length];

  return {
    id: `gunluk-${dateKey}-${chosen.plate}`,
    title: chosen.sofraTitle,
    subtitle: `${chosen.province} (${chosen.plate}) · ${chosen.region} · Günün 4 Çeşit Seçkisi`,
    heroImageUrl,
    mode: 'dogu-agirlikli',
    primaryProvince: chosen.province,
    primaryPlate: chosen.plate,
    primaryRegion: chosen.region,
    courses: getCourseList(chosen),
  };
}

function getCourseList(p: ProvinceCuisine): [DishRecipe, DishRecipe, DishRecipe, DishRecipe] {
  return [p.anaYemek, p.araYemek, p.salata, p.tatli];
}

function pickWeightedProvince(
  pool: ProvinceCuisine[],
  excludePlates: Set<string>,
  preferEastern: boolean,
  previousVisualKeys?: DishVisualKey[]
): ProvinceCuisine {
  const withoutExcluded = pool.filter((p) => !excludePlates.has(p.plate));
  const baseCandidates = withoutExcluded.length > 0 ? withoutExcluded : pool;

  let list = baseCandidates;
  if (previousVisualKeys && previousVisualKeys.length === 4 && baseCandidates.length > 1) {
    let bestScore = -1;
    const scored = baseCandidates.map((p) => {
      const courses = getCourseList(p);
      const diffCount = courses.reduce(
        (acc, c, idx) => acc + (c.visualKey !== previousVisualKeys[idx] ? 1 : 0),
        0
      );
      if (diffCount > bestScore) bestScore = diffCount;
      return { province: p, diffCount };
    });
    const minDesired = Math.min(bestScore, 3);
    const visuallyFresh = scored
      .filter((s) => s.diffCount >= minDesired)
      .map((s) => s.province);
    if (visuallyFresh.length > 0) {
      list = visuallyFresh;
    }
  }

  if (!preferEastern) {
    return list[Math.floor(Math.random() * list.length)];
  }

  const totalWeight = list.reduce((sum, item) => sum + item.weight, 0);
  let r = Math.random() * totalWeight;
  for (const item of list) {
    r -= item.weight;
    if (r <= 0) return item;
  }
  return list[0];
}

function pickCourseProvince(
  pool: ProvinceCuisine[],
  excludePlates: Set<string>,
  preferEastern: boolean,
  courseGetter: (p: ProvinceCuisine) => DishRecipe,
  avoidVisualKey?: DishVisualKey
): ProvinceCuisine {
  const withoutExcluded = pool.filter((p) => !excludePlates.has(p.plate));
  const baseCandidates = withoutExcluded.length > 0 ? withoutExcluded : pool;

  const visuallyFresh = avoidVisualKey
    ? baseCandidates.filter((p) => courseGetter(p).visualKey !== avoidVisualKey)
    : baseCandidates;
  const list = visuallyFresh.length > 0 ? visuallyFresh : baseCandidates;

  if (!preferEastern) {
    return list[Math.floor(Math.random() * list.length)];
  }

  const totalWeight = list.reduce((sum, item) => sum + item.weight, 0);
  let r = Math.random() * totalWeight;
  for (const item of list) {
    r -= item.weight;
    if (r <= 0) return item;
  }
  return list[0];
}

export interface GenerateMenuOptions {
  mode: MenuGenerationMode;
  regionFilter?: 'Tümü' | TurkishRegion;
  selectedPlate?: string;
  previousMenuId?: string;
  previousHeroImage?: string;
  previousCourseVisualKeys?: DishVisualKey[];
  advanceProvinceIfSingle?: boolean;
}

export function generateDailyMenu(options: GenerateMenuOptions): GeneratedMenu {
  const {
    mode,
    regionFilter = 'Tümü',
    selectedPlate,
    previousMenuId,
    previousHeroImage,
    previousCourseVisualKeys,
    advanceProvinceIfSingle = false,
  } = options;

  const filteredPool =
    regionFilter === 'Tümü'
      ? ALL_PROVINCES_CUISINE
      : ALL_PROVINCES_CUISINE.filter((p) => p.region === regionFilter);

  const activePool = filteredPool.length > 0 ? filteredPool : ALL_PROVINCES_CUISINE;
  const heroImageUrl = pickAlternateHeroImage(previousHeroImage);

  if (mode === 'tek-il' && selectedPlate) {
    let found = ALL_PROVINCES_CUISINE.find((p) => p.plate === selectedPlate) ?? activePool[0];
    if (advanceProvinceIfSingle && activePool.length > 1) {
      const used = new Set<string>([found.plate]);
      found = pickWeightedProvince(
        activePool,
        used,
        regionFilter === 'Tümü',
        previousCourseVisualKeys
      );
    }
    return {
      id: `tek-${found.plate}-${Date.now()}`,
      title: found.sofraTitle,
      subtitle: `${found.province} (${found.plate}) · ${found.region} · Yöresel 4 Çeşit Menü`,
      heroImageUrl,
      mode: 'tek-il',
      primaryProvince: found.province,
      primaryPlate: found.plate,
      primaryRegion: found.region,
      courses: getCourseList(found),
    };
  }

  if (mode === 'karma-81') {
    const used = new Set<string>();
    const mainProv = pickCourseProvince(
      activePool,
      used,
      regionFilter === 'Tümü',
      (p) => p.anaYemek,
      previousCourseVisualKeys?.[0]
    );
    used.add(mainProv.plate);

    const sideProv = pickCourseProvince(
      ALL_PROVINCES_CUISINE,
      used,
      true,
      (p) => p.araYemek,
      previousCourseVisualKeys?.[1]
    );
    used.add(sideProv.plate);

    const saladProv = pickCourseProvince(
      ALL_PROVINCES_CUISINE,
      used,
      true,
      (p) => p.salata,
      previousCourseVisualKeys?.[2]
    );
    used.add(saladProv.plate);

    const dessertProv = pickCourseProvince(
      ALL_PROVINCES_CUISINE,
      used,
      true,
      (p) => p.tatli,
      previousCourseVisualKeys?.[3]
    );

    return {
      id: `karma-${mainProv.plate}-${sideProv.plate}-${dessertProv.plate}-${Date.now()}`,
      title: `${mainProv.province} & ${dessertProv.province} Anadolu Seçkisi`,
      subtitle: `${mainProv.province} ana yemeği, ${sideProv.province} ara sıcağı, ${saladProv.province} salatası ve ${dessertProv.province} tatlısı`,
      heroImageUrl,
      mode: 'karma-81',
      primaryProvince: mainProv.province,
      primaryPlate: mainProv.plate,
      primaryRegion: mainProv.region,
      courses: [
        mainProv.anaYemek,
        sideProv.araYemek,
        saladProv.salata,
        dessertProv.tatli,
      ],
    };
  }

  // Default: 'dogu-agirlikli' — weighted single-province showcase
  const used = new Set<string>();
  if (previousMenuId && activePool.length > 1) {
    const prevPlate = previousMenuId.split('-')[1];
    if (prevPlate) used.add(prevPlate);
  }
  const chosen = pickWeightedProvince(
    activePool,
    used,
    true,
    previousCourseVisualKeys
  );

  return {
    id: `dogu-${chosen.plate}-${Date.now()}`,
    title: chosen.sofraTitle,
    subtitle: `${chosen.province} (${chosen.plate}) · ${chosen.region} · 81 İl Mutfak Seçkisi`,
    heroImageUrl,
    mode: 'dogu-agirlikli',
    primaryProvince: chosen.province,
    primaryPlate: chosen.plate,
    primaryRegion: chosen.region,
    courses: getCourseList(chosen),
  };
}

export function formatDishShareText(dish: DishRecipe): string {
  return [
    `${dish.name} (${dish.province} - ${dish.plate} · ${dish.categoryLabel})`,
    '',
    dish.description,
    '',
    `Tarihçe: ${dish.history}`,
    '',
    `Hazırlık: ${dish.prepMinutes} dk | Porsiyon: ${dish.servings}`,
    '',
    'Malzemeler:',
    ...dish.ingredients.map((i) => `- ${i}`),
    '',
    'Hazırlanışı:',
    ...dish.steps.map((s, idx) => `${idx + 1}. ${s}`),
    '',
    `Püf Noktası: ${dish.tip}`,
    '',
    'Avrupa Pusula · Bugün Ne Yiyelim',
  ].join('\n');
}

export function formatMenuShareText(menu: GeneratedMenu): string {
  const lines = [
    `🍽️ ${menu.title}`,
    menu.subtitle,
    '',
    ...menu.courses.flatMap((c) => [
      `• ${c.categoryLabel}: ${c.name} (${c.province} - ${c.plate})`,
      `  ${c.description}`,
      '',
    ]),
    'Avrupa Pusula · 81 İl Yemek Menüsü',
  ];
  return lines.join('\n');
}
