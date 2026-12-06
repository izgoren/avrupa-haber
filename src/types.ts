export type AppTab = 'ozet' | 'piyasalar' | 'vakitler' | 'yemek' | 'ders';

export type DepartmentId = 'kamu-yonetimi' | 'emlak-yonetimi';

export interface DepartmentDefinition {
  id: DepartmentId;
  title: string;
  subtitle: string;
}

export type CourseId =
  | 'genel-isletme'
  | 'genel-muhasebe'
  | 'davranis-bilimleri'
  | 'ataturk-ilkeleri'
  | 'siyaset-bilimi'
  | 'ingilizce-1'
  | 'banka-kredi'
  | 'bina-yapim'
  | 'hukuk-temel'
  | 'iktisada-giris';

export type ExamTermGroup = 'guz-ara' | 'guz-sonu' | 'yaz-okulu';

export type ExamTerm =
  | 'guz-ara'
  | 'guz-sonu'
  | 'yaz-okulu'
  | '2425-guz-ara'
  | '2425-guz-sonu'
  | '2425-yaz-okulu'
  | '2324-guz-ara'
  | '2324-guz-sonu'
  | '2324-yaz-okulu'
  | '2223-guz-ara'
  | '2223-guz-sonu'
  | '2223-yaz-okulu'
  | '2122-guz-ara'
  | '2122-guz-sonu'
  | '2122-yaz-okulu'
  | '2021-yaz-okulu';

export type OptionKey = 'A' | 'B' | 'C' | 'D' | 'E';

export interface QuizOption {
  key: OptionKey;
  text: string;
}

export interface QuestionAppearance {
  examId: ExamTerm;
  examLabel: string;
  termGroup: ExamTermGroup;
  number: number;
}

export interface QuizQuestion {
  id: string;
  courseId: CourseId;
  examId: ExamTerm;
  examLabel: string;
  number: number;
  question: string;
  imageUrl?: string;
  imageAlt?: string;
  options: QuizOption[];
  correctAnswer: OptionKey;
  termGroup?: ExamTermGroup;
  appearedIn?: QuestionAppearance[];
}

export interface CourseExamInfo {
  id: ExamTerm;
  label: string;
  shortLabel: string;
  totalQuestions: number;
  note?: string;
}

export interface CourseDefinition {
  id: CourseId;
  departmentId: DepartmentId;
  title: string;
  shortTitle: string;
  subtitle: string;
  exams: CourseExamInfo[];
}

export type TurkishRegion =
  | 'Doğu Anadolu'
  | 'Güneydoğu Anadolu'
  | 'İç Anadolu'
  | 'Karadeniz'
  | 'Akdeniz'
  | 'Ege'
  | 'Marmara';

export type CourseCategory = 'ana-yemek' | 'ara-yemek' | 'salata' | 'tatli';

export type DishVisualKey =
  | 'patlican_kebap'
  | 'cag_tandir_sis'
  | 'guvec_pilav'
  | 'izgara_kofte'
  | 'tepsi_tava'
  | 'icli_kofte_borek'
  | 'manti_yogurt'
  | 'cigkofte_humus'
  | 'sulu_kofte'
  | 'kuymak_mucver'
  | 'gavurdagi_bostana'
  | 'sumak_sogan_coban'
  | 'semizotu_otlu_peynir'
  | 'baklava_kadayif'
  | 'kunefe_tepsi'
  | 'irmik_kayisi'
  | 'firin_sutlac'
  | 'kabak_tahin_ceviz';

export interface DishRecipe {
  id: string;
  category: CourseCategory;
  categoryLabel: 'Ana Yemek' | 'Ara Yemek' | 'Salata' | 'Tatlı';
  visualKey: DishVisualKey;
  name: string;
  province: string;
  plate: string;
  region: TurkishRegion;
  description: string;
  prepMinutes: number;
  servings: string;
  imageUrl: string;
  ingredients: string[];
  steps: string[];
  tip: string;
  history: string;
}

export interface DailyFeaturedRecipe {
  dateKey: string;
  dateLabel: string;
  dayIndex: number;
  dish: DishRecipe;
}

export interface ProvinceCuisine {
  plate: string;
  province: string;
  region: TurkishRegion;
  weight: number;
  sofraTitle: string;
  anaYemek: DishRecipe;
  araYemek: DishRecipe;
  salata: DishRecipe;
  tatli: DishRecipe;
}

export type MenuGenerationMode = 'dogu-agirlikli' | 'karma-81' | 'tek-il';

export interface GeneratedMenu {
  id: string;
  title: string;
  subtitle: string;
  heroImageUrl: string;
  mode: MenuGenerationMode;
  primaryProvince: string;
  primaryPlate: string;
  primaryRegion: TurkishRegion;
  courses: [DishRecipe, DishRecipe, DishRecipe, DishRecipe];
}

export interface NewsItem {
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

export interface ArticleReaderContent {
  title: string;
  lead: string;
  imageUrl?: string;
  siteName?: string;
  publishedAt?: string;
  paragraphs: string[];
  domain: string;
}

export interface BistQuote {
  symbol: string;
  name: string;
  price: number;
  changePercent: number;
}

export interface MarketRates {
  onsAltinUsd: number;
  gramAltinUsd: number;
  gramAltinTry: number;
  ceyrekAltinTry: number;
  onsGumusUsd: number;
  gramGumusTry: number;
  usdTry: number;
  eurTry: number;
  gbpTry: number;
  chfTry: number;
  eurUsd: number;
  btcUsd: number;
  btcChange24h: number;
  ethUsd: number;
  ethChange24h: number;
  bist100: BistQuote | null;
  bistStocks: BistQuote[];
  updatedAt: string;
  source: string;
}

export interface PrayerTimings {
  Imsak: string;
  Sunrise: string;
  Dhuhr: string;
  Asr: string;
  Maghrib: string;
  Isha: string;
}

export interface PrayerTimesResponse {
  city: string;
  country: string;
  timezone: string;
  methodName: string;
  hijriDate: string;
  timings: PrayerTimings;
}

export type PrayerNotificationLeadMinutes = 0 | 5 | 10 | 15;

export interface PrayerNotificationSettings {
  enabled: boolean;
  leadMinutes: PrayerNotificationLeadMinutes;
  soundEnabled: boolean;
  prayers: Record<keyof PrayerTimings, boolean>;
}

export interface ActivePrayerAlert {
  id: string;
  prayerKey: keyof PrayerTimings;
  prayerLabel: string;
  prayerTime: string;
  city: string;
  leadMinutes: PrayerNotificationLeadMinutes;
  triggeredAt: string;
  isTest?: boolean;
}

export interface RegionOption {
  id: string;
  label: string;
  group: 'genel' | 'avrupa' | 'dunya';
}

export interface BursaWeather {
  temperature: number;
  apparentTemperature: number;
  windSpeed: number;
  humidity: number;
  conditionLabel: string;
}

export interface BursaEventItem extends NewsItem {
  categoryTag?: string;
  dateText?: string;
  venue?: string;
}

export interface BursaInfoSnapshot {
  city: string;
  plate: string;
  region: string;
  districtNote: string;
  famousFor: string[];
  venues: { name: string; district: string; type: string }[];
  weather: BursaWeather | null;
}

export interface BursaPulseData {
  info: BursaInfoSnapshot;
  news: NewsItem[];
  events: BursaEventItem[];
  theaters: BursaEventItem[];
  stream?: BursaEventItem[];
  updatedAt: string;
}

