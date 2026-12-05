import type { QuizQuestion } from '../../types';
import { ATATURK_2021_2022_GUZ_ARA } from './ataturkIlkeleri/exam_2021_2022_guz_ara';
import { ATATURK_2021_2022_GUZ_SONU } from './ataturkIlkeleri/exam_2021_2022_guz_sonu';
import { ATATURK_2021_2022_YAZ_OKULU } from './ataturkIlkeleri/exam_2021_2022_yaz_okulu';
import { ATATURK_2022_2023_GUZ_ARA } from './ataturkIlkeleri/exam_2022_2023_guz_ara';
import { ATATURK_2022_2023_GUZ_SONU } from './ataturkIlkeleri/exam_2022_2023_guz_sonu';
import { ATATURK_2022_2023_YAZ_OKULU } from './ataturkIlkeleri/exam_2022_2023_yaz_okulu';
import { ATATURK_2023_2024_GUZ_ARA } from './ataturkIlkeleri/exam_2023_2024_guz_ara';
import { ATATURK_2023_2024_GUZ_SONU } from './ataturkIlkeleri/exam_2023_2024_guz_sonu';
import { ATATURK_2023_2024_YAZ_OKULU } from './ataturkIlkeleri/exam_2023_2024_yaz_okulu';
import { ATATURK_2024_2025_GUZ_ARA } from './ataturkIlkeleri/exam_2024_2025_guz_ara';
import { ATATURK_2024_2025_GUZ_SONU } from './ataturkIlkeleri/exam_2024_2025_guz_sonu';
import { ATATURK_2024_2025_YAZ_OKULU } from './ataturkIlkeleri/exam_2024_2025_yaz_okulu';
import { ATATURK_2025_2026_GUZ_ARA } from './ataturkIlkeleri/exam_2025_2026_guz_ara';
import { ATATURK_2025_2026_GUZ_SONU } from './ataturkIlkeleri/exam_2025_2026_guz_sonu';
import { ATATURK_2025_2026_YAZ_OKULU } from './ataturkIlkeleri/exam_2025_2026_yaz_okulu';

export const ATATURK_ILKELERI_QUESTIONS: QuizQuestion[] = [
  ...ATATURK_2025_2026_GUZ_ARA,
  ...ATATURK_2025_2026_GUZ_SONU,
  ...ATATURK_2025_2026_YAZ_OKULU,
  ...ATATURK_2024_2025_YAZ_OKULU,
  ...ATATURK_2024_2025_GUZ_ARA,
  ...ATATURK_2024_2025_GUZ_SONU,
  ...ATATURK_2023_2024_YAZ_OKULU,
  ...ATATURK_2023_2024_GUZ_SONU,
  ...ATATURK_2023_2024_GUZ_ARA,
  ...ATATURK_2022_2023_YAZ_OKULU,
  ...ATATURK_2022_2023_GUZ_SONU,
  ...ATATURK_2022_2023_GUZ_ARA,
  ...ATATURK_2021_2022_YAZ_OKULU,
  ...ATATURK_2021_2022_GUZ_SONU,
  ...ATATURK_2021_2022_GUZ_ARA,
];
