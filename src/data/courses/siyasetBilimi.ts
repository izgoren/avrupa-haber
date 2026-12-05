import type { QuizQuestion } from '../../types';
import { SIYASET_2020_2021_YAZ_OKULU } from './siyasetBilimi/exam_2020_2021_yaz_okulu';
import { SIYASET_2021_2022_GUZ_ARA } from './siyasetBilimi/exam_2021_2022_guz_ara';
import { SIYASET_2021_2022_GUZ_SONU } from './siyasetBilimi/exam_2021_2022_guz_sonu';
import { SIYASET_2021_2022_YAZ_OKULU } from './siyasetBilimi/exam_2021_2022_yaz_okulu';
import { SIYASET_2022_2023_GUZ_ARA } from './siyasetBilimi/exam_2022_2023_guz_ara';
import { SIYASET_2022_2023_GUZ_SONU } from './siyasetBilimi/exam_2022_2023_guz_sonu';
import { SIYASET_2022_2023_YAZ_OKULU } from './siyasetBilimi/exam_2022_2023_yaz_okulu';
import { SIYASET_2023_2024_GUZ_ARA } from './siyasetBilimi/exam_2023_2024_guz_ara';
import { SIYASET_2023_2024_GUZ_SONU } from './siyasetBilimi/exam_2023_2024_guz_sonu';
import { SIYASET_2023_2024_YAZ_OKULU } from './siyasetBilimi/exam_2023_2024_yaz_okulu';
import { SIYASET_2024_2025_GUZ_ARA } from './siyasetBilimi/exam_2024_2025_guz_ara';
import { SIYASET_2024_2025_GUZ_SONU } from './siyasetBilimi/exam_2024_2025_guz_sonu';
import { SIYASET_2024_2025_YAZ_OKULU } from './siyasetBilimi/exam_2024_2025_yaz_okulu';
import { SIYASET_2025_2026_GUZ_ARA } from './siyasetBilimi/exam_2025_2026_guz_ara';
import { SIYASET_2025_2026_GUZ_SONU } from './siyasetBilimi/exam_2025_2026_guz_sonu';
import { SIYASET_2025_2026_YAZ_OKULU } from './siyasetBilimi/exam_2025_2026_yaz_okulu';

export const SIYASET_BILIMI_QUESTIONS: QuizQuestion[] = [
  ...SIYASET_2025_2026_GUZ_ARA,
  ...SIYASET_2025_2026_GUZ_SONU,
  ...SIYASET_2025_2026_YAZ_OKULU,
  ...SIYASET_2024_2025_YAZ_OKULU,
  ...SIYASET_2024_2025_GUZ_ARA,
  ...SIYASET_2024_2025_GUZ_SONU,
  ...SIYASET_2023_2024_YAZ_OKULU,
  ...SIYASET_2023_2024_GUZ_SONU,
  ...SIYASET_2023_2024_GUZ_ARA,
  ...SIYASET_2022_2023_YAZ_OKULU,
  ...SIYASET_2022_2023_GUZ_SONU,
  ...SIYASET_2022_2023_GUZ_ARA,
  ...SIYASET_2021_2022_YAZ_OKULU,
  ...SIYASET_2021_2022_GUZ_SONU,
  ...SIYASET_2021_2022_GUZ_ARA,
  ...SIYASET_2020_2021_YAZ_OKULU,
];
