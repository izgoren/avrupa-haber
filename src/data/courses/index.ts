import type {
  CourseDefinition,
  CourseId,
  DepartmentDefinition,
  DgsExamTerm,
  ExamTerm,
  ExamTermGroup,
  QuestionAppearance,
  QuizQuestion,
} from '../../types';
import { ATATURK_ILKELERI_QUESTIONS } from './ataturkIlkeleri';
import { BANKA_KREDI_QUESTIONS } from './bankaKredi';
import { BINA_YAPIM_QUESTIONS } from './binaYapim';
import { DAVRANIS_BILIMLERI_QUESTIONS } from './davranisBilimleri';
import { DGS_SAYISAL_QUESTIONS } from './dgsSayisal';
import { DGS_SOZEL_QUESTIONS } from './dgsSozel';
import { GENEL_ISLETME_QUESTIONS } from './genelIsletme';
import { GENEL_MUHASEBE_QUESTIONS } from './genelMuhasebe';
import { HUKUK_TEMEL_QUESTIONS } from './hukukTemel';
import { IKTISADA_GIRIS_QUESTIONS } from './iktisadaGiris';
import { INGILIZCE_1_QUESTIONS } from './ingilizce1';
import { SIYASET_BILIMI_QUESTIONS } from './siyasetBilimi';
import { DSI_TEKNIKERLIK_QUESTIONS } from './dsiTeknikerlik';

export const EXAM_TERM_GROUP_MAP: Record<ExamTerm, ExamTermGroup> = {
  'guz-ara': 'guz-ara',
  '2425-guz-ara': 'guz-ara',
  '2324-guz-ara': 'guz-ara',
  '2223-guz-ara': 'guz-ara',
  '2122-guz-ara': 'guz-ara',
  'guz-sonu': 'guz-sonu',
  '2425-guz-sonu': 'guz-sonu',
  '2324-guz-sonu': 'guz-sonu',
  '2223-guz-sonu': 'guz-sonu',
  '2122-guz-sonu': 'guz-sonu',
  'yaz-okulu': 'yaz-okulu',
  '2425-yaz-okulu': 'yaz-okulu',
  '2324-yaz-okulu': 'yaz-okulu',
  '2223-yaz-okulu': 'yaz-okulu',
  '2122-yaz-okulu': 'yaz-okulu',
  '2021-yaz-okulu': 'yaz-okulu',
  '2018-dsi-uds': 'guz-ara',
  '2009-gys-memur': 'guz-sonu',
  'dsi-gys-a': 'yaz-okulu',
  '2026-dsi-turetilmis': 'guz-ara',
  '2025-dgs': 'guz-ara',
  '2024-dgs': 'guz-ara',
  '2023-dgs': 'guz-ara',
  '2022-dgs': 'guz-ara',
  '2021-dgs': 'guz-ara',
  '2020-dgs': 'guz-ara',
  '2019-dgs': 'guz-ara',
  '2018-dgs': 'guz-ara',
  '2017-dgs': 'guz-ara',
  '2016-dgs': 'guz-ara',
  '2015-dgs': 'guz-ara',
  '2014-dgs': 'guz-ara',
};

export const EXAM_TERM_GROUP_TABS: { id: ExamTermGroup; label: string }[] = [
  { id: 'guz-ara', label: 'Güz Ara' },
  { id: 'guz-sonu', label: 'Güz Dönem Sonu' },
  { id: 'yaz-okulu', label: 'Yaz Okulu' },
];

export const DGS_EXAM_TERM_TABS: { id: DgsExamTerm; label: string }[] = [
  { id: '2025-dgs', label: '2025 DGS' },
  { id: '2024-dgs', label: '2024 DGS' },
  { id: '2023-dgs', label: '2023 DGS' },
  { id: '2022-dgs', label: '2022 DGS' },
  { id: '2021-dgs', label: '2021 DGS' },
  { id: '2020-dgs', label: '2020 DGS' },
  { id: '2019-dgs', label: '2019 DGS' },
  { id: '2018-dgs', label: '2018 DGS' },
  { id: '2017-dgs', label: '2017 DGS' },
  { id: '2016-dgs', label: '2016 DGS' },
  { id: '2015-dgs', label: '2015 DGS' },
  { id: '2014-dgs', label: '2014 DGS' },
];

export const DEPARTMENTS: DepartmentDefinition[] = [
  {
    id: 'kamu-yonetimi',
    title: 'Kamu Yönetimi',
    subtitle: '6 Ders · AÖF Çıkmış Sınav Soruları',
  },
  {
    id: 'emlak-yonetimi',
    title: 'Emlak Yönetimi',
    subtitle: '4 Ders · AÖF Çıkmış Sınav Soruları',
  },
  {
    id: 'dsi-uds',
    title: 'DSİ ÜDS',
    subtitle: '2015–2026 Kitapçıkları (32) · 5T·10O·5Z Soru Türet & İhtimalli Deneme',
  },
  {
    id: 'dgs',
    title: 'DGS',
    subtitle: '2 Ders · Son 5 Yıl (2021–2025) Çözümlü + 2014–2017 Arşiv',
  },
];

export const COURSES: CourseDefinition[] = [
  {
    id: 'genel-isletme',
    departmentId: 'kamu-yonetimi',
    title: 'Genel İşletme',
    shortTitle: 'Genel İşletme',
    subtitle: '2023–2026 Çıkmış Sınav Soruları',
    exams: [
      {
        id: 'guz-ara',
        label: '2025–2026 Güz Dönemi Ara Sınavı',
        shortLabel: '25–26 Güz Ara',
        totalQuestions: 20,
      },
      {
        id: 'guz-sonu',
        label: '2025–2026 Güz Dönemi Dönem Sonu Sınavı',
        shortLabel: '25–26 Dönem Sonu',
        totalQuestions: 20,
      },
      {
        id: 'yaz-okulu',
        label: '2025–2026 Yaz Okulu Sınavı',
        shortLabel: '25–26 Yaz Okulu',
        totalQuestions: 20,
      },
      {
        id: '2425-yaz-okulu',
        label: '2024–2025 Yaz Okulu Sınavı',
        shortLabel: '24–25 Yaz Okulu',
        totalQuestions: 20,
      },
      {
        id: '2425-guz-ara',
        label: '2024–2025 Güz Dönemi Ara Sınavı',
        shortLabel: '24–25 Güz Ara',
        totalQuestions: 20,
      },
      {
        id: '2425-guz-sonu',
        label: '2024–2025 Güz Dönemi Dönem Sonu Sınavı',
        shortLabel: '24–25 Dönem Sonu',
        totalQuestions: 19,
        note: 'Resmi cevap anahtarında 20. soru iptal edildiği için 19 aktif soru içerir.',
      },
      {
        id: '2324-yaz-okulu',
        label: '2023–2024 Yaz Okulu Sınavı',
        shortLabel: '23–24 Yaz Okulu',
        totalQuestions: 20,
      },
      {
        id: '2324-guz-sonu',
        label: '2023–2024 Güz Dönemi Dönem Sonu Sınavı',
        shortLabel: '23–24 Dönem Sonu',
        totalQuestions: 20,
      },
      {
        id: '2324-guz-ara',
        label: '2023–2024 Güz Dönemi Ara Sınavı',
        shortLabel: '23–24 Güz Ara',
        totalQuestions: 19,
        note: 'Resmi cevap anahtarında 18. soru iptal edildiği için 19 aktif soru içerir.',
      },
    ],
  },
  {
    id: 'genel-muhasebe',
    departmentId: 'kamu-yonetimi',
    title: 'Genel Muhasebe I',
    shortTitle: 'Genel Muhasebe I',
    subtitle: '2020–2026 Çıkmış Sınav Soruları',
    exams: [
      {
        id: 'guz-ara',
        label: '2025–2026 Güz Dönemi Ara Sınavı',
        shortLabel: '25–26 Güz Ara',
        totalQuestions: 20,
      },
      {
        id: 'guz-sonu',
        label: '2025–2026 Güz Dönemi Dönem Sonu Sınavı',
        shortLabel: '25–26 Dönem Sonu',
        totalQuestions: 20,
      },
      {
        id: 'yaz-okulu',
        label: '2025–2026 Yaz Okulu Sınavı',
        shortLabel: '25–26 Yaz Okulu',
        totalQuestions: 20,
      },
      {
        id: '2425-yaz-okulu',
        label: '2024–2025 Yaz Okulu Sınavı',
        shortLabel: '24–25 Yaz Okulu',
        totalQuestions: 20,
      },
      {
        id: '2425-guz-ara',
        label: '2024–2025 Güz Dönemi Ara Sınavı',
        shortLabel: '24–25 Güz Ara',
        totalQuestions: 20,
      },
      {
        id: '2425-guz-sonu',
        label: '2024–2025 Güz Dönemi Dönem Sonu Sınavı',
        shortLabel: '24–25 Dönem Sonu',
        totalQuestions: 20,
      },
      {
        id: '2324-yaz-okulu',
        label: '2023–2024 Yaz Okulu Sınavı',
        shortLabel: '23–24 Yaz Okulu',
        totalQuestions: 20,
      },
      {
        id: '2324-guz-sonu',
        label: '2023–2024 Güz Dönemi Dönem Sonu Sınavı',
        shortLabel: '23–24 Dönem Sonu',
        totalQuestions: 20,
      },
      {
        id: '2324-guz-ara',
        label: '2023–2024 Güz Dönemi Ara Sınavı',
        shortLabel: '23–24 Güz Ara',
        totalQuestions: 20,
      },
      {
        id: '2223-yaz-okulu',
        label: '2022–2023 Yaz Okulu Sınavı',
        shortLabel: '22–23 Yaz Okulu',
        totalQuestions: 20,
      },
      {
        id: '2223-guz-sonu',
        label: '2022–2023 Güz Dönemi Dönem Sonu Sınavı',
        shortLabel: '22–23 Dönem Sonu',
        totalQuestions: 20,
      },
      {
        id: '2223-guz-ara',
        label: '2022–2023 Güz Dönemi Ara Sınavı',
        shortLabel: '22–23 Güz Ara',
        totalQuestions: 20,
      },
      {
        id: '2122-yaz-okulu',
        label: '2021–2022 Yaz Okulu Sınavı',
        shortLabel: '21–22 Yaz Okulu',
        totalQuestions: 20,
      },
      {
        id: '2122-guz-sonu',
        label: '2021–2022 Güz Dönemi Dönem Sonu Sınavı',
        shortLabel: '21–22 Dönem Sonu',
        totalQuestions: 20,
      },
      {
        id: '2122-guz-ara',
        label: '2021–2022 Güz Dönemi Ara Sınavı',
        shortLabel: '21–22 Güz Ara',
        totalQuestions: 20,
      },
      {
        id: '2021-yaz-okulu',
        label: '2020–2021 Yaz Okulu Sınavı',
        shortLabel: '20–21 Yaz Okulu',
        totalQuestions: 20,
      },
    ],
  },
  {
    id: 'davranis-bilimleri',
    departmentId: 'kamu-yonetimi',
    title: 'Davranış Bilimleri I',
    shortTitle: 'Davranış Bilimleri I',
    subtitle: '2020–2026 Çıkmış Sınav Soruları',
    exams: [
      {
        id: 'guz-ara',
        label: '2025–2026 Güz Dönemi Ara Sınavı',
        shortLabel: '25–26 Güz Ara',
        totalQuestions: 20,
      },
      {
        id: 'guz-sonu',
        label: '2025–2026 Güz Dönemi Dönem Sonu Sınavı',
        shortLabel: '25–26 Dönem Sonu',
        totalQuestions: 20,
      },
      {
        id: 'yaz-okulu',
        label: '2025–2026 Yaz Okulu Sınavı',
        shortLabel: '25–26 Yaz Okulu',
        totalQuestions: 20,
      },
      {
        id: '2425-yaz-okulu',
        label: '2024–2025 Yaz Okulu Sınavı',
        shortLabel: '24–25 Yaz Okulu',
        totalQuestions: 20,
      },
      {
        id: '2425-guz-ara',
        label: '2024–2025 Güz Dönemi Ara Sınavı',
        shortLabel: '24–25 Güz Ara',
        totalQuestions: 20,
      },
      {
        id: '2425-guz-sonu',
        label: '2024–2025 Güz Dönemi Dönem Sonu Sınavı',
        shortLabel: '24–25 Dönem Sonu',
        totalQuestions: 20,
      },
      {
        id: '2324-yaz-okulu',
        label: '2023–2024 Yaz Okulu Sınavı',
        shortLabel: '23–24 Yaz Okulu',
        totalQuestions: 20,
      },
      {
        id: '2324-guz-sonu',
        label: '2023–2024 Güz Dönemi Dönem Sonu Sınavı',
        shortLabel: '23–24 Dönem Sonu',
        totalQuestions: 20,
      },
      {
        id: '2324-guz-ara',
        label: '2023–2024 Güz Dönemi Ara Sınavı',
        shortLabel: '23–24 Güz Ara',
        totalQuestions: 20,
      },
      {
        id: '2223-yaz-okulu',
        label: '2022–2023 Yaz Okulu Sınavı',
        shortLabel: '22–23 Yaz Okulu',
        totalQuestions: 20,
      },
      {
        id: '2223-guz-sonu',
        label: '2022–2023 Güz Dönemi Dönem Sonu Sınavı',
        shortLabel: '22–23 Dönem Sonu',
        totalQuestions: 20,
      },
      {
        id: '2223-guz-ara',
        label: '2022–2023 Güz Dönemi Ara Sınavı',
        shortLabel: '22–23 Güz Ara',
        totalQuestions: 20,
      },
      {
        id: '2122-yaz-okulu',
        label: '2021–2022 Yaz Okulu Sınavı',
        shortLabel: '21–22 Yaz Okulu',
        totalQuestions: 20,
      },
      {
        id: '2122-guz-sonu',
        label: '2021–2022 Güz Dönemi Dönem Sonu Sınavı',
        shortLabel: '21–22 Dönem Sonu',
        totalQuestions: 20,
      },
      {
        id: '2122-guz-ara',
        label: '2021–2022 Güz Dönemi Ara Sınavı',
        shortLabel: '21–22 Güz Ara',
        totalQuestions: 20,
      },
      {
        id: '2021-yaz-okulu',
        label: '2020–2021 Yaz Okulu Sınavı',
        shortLabel: '20–21 Yaz Okulu',
        totalQuestions: 20,
      },
    ],
  },
  {
    id: 'ataturk-ilkeleri',
    departmentId: 'kamu-yonetimi',
    title: 'Atatürk İlkeleri ve İnkılap Tarihi I',
    shortTitle: 'İnkılap Tarihi I',
    subtitle: '2021–2026 Çıkmış Sınav Soruları',
    exams: [
      {
        id: 'guz-ara',
        label: '2025–2026 Güz Dönemi Ara Sınavı',
        shortLabel: '25–26 Güz Ara',
        totalQuestions: 59,
        note: 'Resmi cevap anahtarında 11. soru iptal edildiği için 59 aktif soru içerir.',
      },
      {
        id: 'guz-sonu',
        label: '2025–2026 Güz Dönemi Dönem Sonu Sınavı',
        shortLabel: '25–26 Dönem Sonu',
        totalQuestions: 60,
      },
      {
        id: 'yaz-okulu',
        label: '2025–2026 Yaz Okulu Sınavı',
        shortLabel: '25–26 Yaz Okulu',
        totalQuestions: 19,
        note: 'Resmi cevap anahtarında 1. soru iptal edildiği için 19 aktif soru içerir.',
      },
      {
        id: '2425-yaz-okulu',
        label: '2024–2025 Yaz Okulu Sınavı',
        shortLabel: '24–25 Yaz Okulu',
        totalQuestions: 20,
      },
      {
        id: '2425-guz-ara',
        label: '2024–2025 Güz Dönemi Ara Sınavı',
        shortLabel: '24–25 Güz Ara',
        totalQuestions: 60,
      },
      {
        id: '2425-guz-sonu',
        label: '2024–2025 Güz Dönemi Dönem Sonu Sınavı',
        shortLabel: '24–25 Dönem Sonu',
        totalQuestions: 60,
      },
      {
        id: '2324-yaz-okulu',
        label: '2023–2024 Yaz Okulu Sınavı',
        shortLabel: '23–24 Yaz Okulu',
        totalQuestions: 20,
      },
      {
        id: '2324-guz-sonu',
        label: '2023–2024 Güz Dönemi Dönem Sonu Sınavı',
        shortLabel: '23–24 Dönem Sonu',
        totalQuestions: 59,
        note: 'Resmi cevap anahtarında 12. soru iptal edildiği için 59 aktif soru içerir.',
      },
      {
        id: '2324-guz-ara',
        label: '2023–2024 Güz Dönemi Ara Sınavı',
        shortLabel: '23–24 Güz Ara',
        totalQuestions: 59,
        note: 'Resmi cevap anahtarında 56. soru iptal edildiği için 59 aktif soru içerir.',
      },
      {
        id: '2223-yaz-okulu',
        label: '2022–2023 Yaz Okulu Sınavı',
        shortLabel: '22–23 Yaz Okulu',
        totalQuestions: 20,
      },
      {
        id: '2223-guz-sonu',
        label: '2022–2023 Güz Dönemi Dönem Sonu Sınavı',
        shortLabel: '22–23 Dönem Sonu',
        totalQuestions: 60,
      },
      {
        id: '2223-guz-ara',
        label: '2022–2023 Güz Dönemi Ara Sınavı',
        shortLabel: '22–23 Güz Ara',
        totalQuestions: 48,
      },
      {
        id: '2122-yaz-okulu',
        label: '2021–2022 Yaz Okulu Sınavı',
        shortLabel: '21–22 Yaz Okulu',
        totalQuestions: 20,
      },
      {
        id: '2122-guz-sonu',
        label: '2021–2022 Güz Dönemi Dönem Sonu Sınavı',
        shortLabel: '21–22 Dönem Sonu',
        totalQuestions: 20,
      },
      {
        id: '2122-guz-ara',
        label: '2021–2022 Güz Dönemi Ara Sınavı',
        shortLabel: '21–22 Güz Ara',
        totalQuestions: 62,
      },
    ],
  },
  {
    id: 'siyaset-bilimi',
    departmentId: 'kamu-yonetimi',
    title: 'Siyaset Bilimi',
    shortTitle: 'Siyaset Bilimi',
    subtitle: '2020–2026 Çıkmış Sınav Soruları',
    exams: [
      {
        id: 'guz-ara',
        label: '2025–2026 Güz Dönemi Ara Sınavı',
        shortLabel: '25–26 Güz Ara',
        totalQuestions: 20,
      },
      {
        id: 'guz-sonu',
        label: '2025–2026 Güz Dönemi Dönem Sonu Sınavı',
        shortLabel: '25–26 Dönem Sonu',
        totalQuestions: 20,
      },
      {
        id: 'yaz-okulu',
        label: '2025–2026 Yaz Okulu Sınavı',
        shortLabel: '25–26 Yaz Okulu',
        totalQuestions: 20,
      },
      {
        id: '2425-yaz-okulu',
        label: '2024–2025 Yaz Okulu Sınavı',
        shortLabel: '24–25 Yaz Okulu',
        totalQuestions: 20,
      },
      {
        id: '2425-guz-ara',
        label: '2024–2025 Güz Dönemi Ara Sınavı',
        shortLabel: '24–25 Güz Ara',
        totalQuestions: 20,
      },
      {
        id: '2425-guz-sonu',
        label: '2024–2025 Güz Dönemi Dönem Sonu Sınavı',
        shortLabel: '24–25 Dönem Sonu',
        totalQuestions: 20,
      },
      {
        id: '2324-yaz-okulu',
        label: '2023–2024 Yaz Okulu Sınavı',
        shortLabel: '23–24 Yaz Okulu',
        totalQuestions: 20,
      },
      {
        id: '2324-guz-sonu',
        label: '2023–2024 Güz Dönemi Dönem Sonu Sınavı',
        shortLabel: '23–24 Dönem Sonu',
        totalQuestions: 20,
      },
      {
        id: '2324-guz-ara',
        label: '2023–2024 Güz Dönemi Ara Sınavı',
        shortLabel: '23–24 Güz Ara',
        totalQuestions: 20,
      },
      {
        id: '2223-yaz-okulu',
        label: '2022–2023 Yaz Okulu Sınavı',
        shortLabel: '22–23 Yaz Okulu',
        totalQuestions: 20,
      },
      {
        id: '2223-guz-sonu',
        label: '2022–2023 Güz Dönemi Dönem Sonu Sınavı',
        shortLabel: '22–23 Dönem Sonu',
        totalQuestions: 20,
      },
      {
        id: '2223-guz-ara',
        label: '2022–2023 Güz Dönemi Ara Sınavı',
        shortLabel: '22–23 Güz Ara',
        totalQuestions: 20,
      },
      {
        id: '2122-yaz-okulu',
        label: '2021–2022 Yaz Okulu Sınavı',
        shortLabel: '21–22 Yaz Okulu',
        totalQuestions: 20,
      },
      {
        id: '2122-guz-sonu',
        label: '2021–2022 Güz Dönemi Dönem Sonu Sınavı',
        shortLabel: '21–22 Dönem Sonu',
        totalQuestions: 20,
      },
      {
        id: '2122-guz-ara',
        label: '2021–2022 Güz Dönemi Ara Sınavı',
        shortLabel: '21–22 Güz Ara',
        totalQuestions: 20,
      },
      {
        id: '2021-yaz-okulu',
        label: '2020–2021 Yaz Okulu Sınavı',
        shortLabel: '20–21 Yaz Okulu',
        totalQuestions: 20,
      },
    ],
  },
  {
    id: 'ingilizce-1',
    departmentId: 'kamu-yonetimi',
    title: 'İngilizce I',
    shortTitle: 'İngilizce I',
    subtitle: '2020–2026 Çıkmış Sınav Soruları',
    exams: [
      {
        id: 'guz-ara',
        label: '2025–2026 Güz Dönemi Ara Sınavı',
        shortLabel: '25–26 Güz Ara',
        totalQuestions: 60,
      },
      {
        id: 'guz-sonu',
        label: '2025–2026 Güz Dönemi Dönem Sonu Sınavı',
        shortLabel: '25–26 Dönem Sonu',
        totalQuestions: 60,
      },
      {
        id: 'yaz-okulu',
        label: '2025–2026 Yaz Okulu Sınavı',
        shortLabel: '25–26 Yaz Okulu',
        totalQuestions: 20,
      },
      {
        id: '2425-yaz-okulu',
        label: '2024–2025 Yaz Okulu Sınavı',
        shortLabel: '24–25 Yaz Okulu',
        totalQuestions: 20,
      },
      {
        id: '2425-guz-ara',
        label: '2024–2025 Güz Dönemi Ara Sınavı',
        shortLabel: '24–25 Güz Ara',
        totalQuestions: 60,
      },
      {
        id: '2425-guz-sonu',
        label: '2024–2025 Güz Dönemi Dönem Sonu Sınavı',
        shortLabel: '24–25 Dönem Sonu',
        totalQuestions: 60,
      },
      {
        id: '2324-yaz-okulu',
        label: '2023–2024 Yaz Okulu Sınavı',
        shortLabel: '23–24 Yaz Okulu',
        totalQuestions: 20,
      },
      {
        id: '2324-guz-sonu',
        label: '2023–2024 Güz Dönemi Dönem Sonu Sınavı',
        shortLabel: '23–24 Dönem Sonu',
        totalQuestions: 60,
      },
      {
        id: '2324-guz-ara',
        label: '2023–2024 Güz Dönemi Ara Sınavı',
        shortLabel: '23–24 Güz Ara',
        totalQuestions: 59,
        note: 'Resmi cevap anahtarında 50. soru iptal edildiği için 59 aktif soru içerir.',
      },
      {
        id: '2223-yaz-okulu',
        label: '2022–2023 Yaz Okulu Sınavı',
        shortLabel: '22–23 Yaz Okulu',
        totalQuestions: 20,
      },
      {
        id: '2223-guz-sonu',
        label: '2022–2023 Güz Dönemi Dönem Sonu Sınavı',
        shortLabel: '22–23 Dönem Sonu',
        totalQuestions: 60,
      },
      {
        id: '2223-guz-ara',
        label: '2022–2023 Güz Dönemi Ara Sınavı',
        shortLabel: '22–23 Güz Ara',
        totalQuestions: 48,
      },
      {
        id: '2122-yaz-okulu',
        label: '2021–2022 Yaz Okulu Sınavı',
        shortLabel: '21–22 Yaz Okulu',
        totalQuestions: 20,
      },
      {
        id: '2122-guz-sonu',
        label: '2021–2022 Güz Dönemi Dönem Sonu Sınavı',
        shortLabel: '21–22 Dönem Sonu',
        totalQuestions: 20,
      },
      {
        id: '2122-guz-ara',
        label: '2021–2022 Güz Dönemi Ara Sınavı',
        shortLabel: '21–22 Güz Ara',
        totalQuestions: 63,
      },
      {
        id: '2021-yaz-okulu',
        label: '2020–2021 Yaz Okulu Sınavı',
        shortLabel: '20–21 Yaz Okulu',
        totalQuestions: 20,
      },
    ],
  },
  {
    id: 'banka-kredi',
    departmentId: 'emlak-yonetimi',
    title: 'Bankalarda Kredi Yönetimi',
    shortTitle: 'Kredi Yönetimi',
    subtitle: '2020–2026 Çıkmış Sınav Soruları',
    exams: [
      {
        id: 'guz-ara',
        label: '2025–2026 Güz Dönemi Ara Sınavı',
        shortLabel: '25–26 Güz Ara',
        totalQuestions: 20,
      },
      {
        id: 'guz-sonu',
        label: '2025–2026 Güz Dönemi Dönem Sonu Sınavı',
        shortLabel: '25–26 Dönem Sonu',
        totalQuestions: 20,
      },
      {
        id: 'yaz-okulu',
        label: '2025–2026 Yaz Okulu Sınavı',
        shortLabel: '25–26 Yaz Okulu',
        totalQuestions: 20,
      },
      {
        id: '2425-yaz-okulu',
        label: '2024–2025 Yaz Okulu Sınavı',
        shortLabel: '24–25 Yaz Okulu',
        totalQuestions: 20,
      },
      {
        id: '2425-guz-ara',
        label: '2024–2025 Güz Dönemi Ara Sınavı',
        shortLabel: '24–25 Güz Ara',
        totalQuestions: 20,
      },
      {
        id: '2425-guz-sonu',
        label: '2024–2025 Güz Dönemi Dönem Sonu Sınavı',
        shortLabel: '24–25 Dönem Sonu',
        totalQuestions: 20,
      },
      {
        id: '2324-yaz-okulu',
        label: '2023–2024 Yaz Okulu Sınavı',
        shortLabel: '23–24 Yaz Okulu',
        totalQuestions: 20,
      },
      {
        id: '2324-guz-sonu',
        label: '2023–2024 Güz Dönemi Dönem Sonu Sınavı',
        shortLabel: '23–24 Dönem Sonu',
        totalQuestions: 20,
      },
      {
        id: '2324-guz-ara',
        label: '2023–2024 Güz Dönemi Ara Sınavı',
        shortLabel: '23–24 Güz Ara',
        totalQuestions: 20,
      },
      {
        id: '2223-yaz-okulu',
        label: '2022–2023 Yaz Okulu Sınavı',
        shortLabel: '22–23 Yaz Okulu',
        totalQuestions: 20,
      },
      {
        id: '2223-guz-sonu',
        label: '2022–2023 Güz Dönemi Dönem Sonu Sınavı',
        shortLabel: '22–23 Dönem Sonu',
        totalQuestions: 20,
      },
      {
        id: '2223-guz-ara',
        label: '2022–2023 Güz Dönemi Ara Sınavı',
        shortLabel: '22–23 Güz Ara',
        totalQuestions: 20,
      },
      {
        id: '2122-yaz-okulu',
        label: '2021–2022 Yaz Okulu Sınavı',
        shortLabel: '21–22 Yaz Okulu',
        totalQuestions: 20,
      },
      {
        id: '2122-guz-sonu',
        label: '2021–2022 Güz Dönemi Dönem Sonu Sınavı',
        shortLabel: '21–22 Dönem Sonu',
        totalQuestions: 20,
      },
      {
        id: '2122-guz-ara',
        label: '2021–2022 Güz Dönemi Ara Sınavı',
        shortLabel: '21–22 Güz Ara',
        totalQuestions: 20,
      },
      {
        id: '2021-yaz-okulu',
        label: '2020–2021 Yaz Okulu Sınavı',
        shortLabel: '20–21 Yaz Okulu',
        totalQuestions: 20,
      },
    ],
  },
  {
    id: 'bina-yapim',
    departmentId: 'emlak-yonetimi',
    title: 'Bina ve Yapım Bilgisi',
    shortTitle: 'Bina ve Yapım',
    subtitle: '2020–2026 Çıkmış Sınav Soruları',
    exams: [
      {
        id: 'guz-ara',
        label: '2025–2026 Güz Dönemi Ara Sınavı',
        shortLabel: '25–26 Güz Ara',
        totalQuestions: 20,
      },
      {
        id: 'guz-sonu',
        label: '2025–2026 Güz Dönemi Dönem Sonu Sınavı',
        shortLabel: '25–26 Dönem Sonu',
        totalQuestions: 20,
      },
      {
        id: 'yaz-okulu',
        label: '2025–2026 Yaz Okulu Sınavı',
        shortLabel: '25–26 Yaz Okulu',
        totalQuestions: 20,
      },
      {
        id: '2425-yaz-okulu',
        label: '2024–2025 Yaz Okulu Sınavı',
        shortLabel: '24–25 Yaz Okulu',
        totalQuestions: 20,
      },
      {
        id: '2425-guz-ara',
        label: '2024–2025 Güz Dönemi Ara Sınavı',
        shortLabel: '24–25 Güz Ara',
        totalQuestions: 20,
      },
      {
        id: '2425-guz-sonu',
        label: '2024–2025 Güz Dönemi Dönem Sonu Sınavı',
        shortLabel: '24–25 Dönem Sonu',
        totalQuestions: 20,
      },
      {
        id: '2324-yaz-okulu',
        label: '2023–2024 Yaz Okulu Sınavı',
        shortLabel: '23–24 Yaz Okulu',
        totalQuestions: 20,
      },
      {
        id: '2324-guz-sonu',
        label: '2023–2024 Güz Dönemi Dönem Sonu Sınavı',
        shortLabel: '23–24 Dönem Sonu',
        totalQuestions: 18,
        note: 'Resmi cevap anahtarında 1. ve 13. sorular iptal edildiği için 18 aktif soru içerir.',
      },
      {
        id: '2324-guz-ara',
        label: '2023–2024 Güz Dönemi Ara Sınavı',
        shortLabel: '23–24 Güz Ara',
        totalQuestions: 20,
      },
      {
        id: '2223-yaz-okulu',
        label: '2022–2023 Yaz Okulu Sınavı',
        shortLabel: '22–23 Yaz Okulu',
        totalQuestions: 20,
      },
      {
        id: '2223-guz-sonu',
        label: '2022–2023 Güz Dönemi Dönem Sonu Sınavı',
        shortLabel: '22–23 Dönem Sonu',
        totalQuestions: 20,
      },
      {
        id: '2223-guz-ara',
        label: '2022–2023 Güz Dönemi Ara Sınavı',
        shortLabel: '22–23 Güz Ara',
        totalQuestions: 20,
      },
      {
        id: '2122-yaz-okulu',
        label: '2021–2022 Yaz Okulu Sınavı',
        shortLabel: '21–22 Yaz Okulu',
        totalQuestions: 20,
      },
      {
        id: '2122-guz-sonu',
        label: '2021–2022 Güz Dönemi Dönem Sonu Sınavı',
        shortLabel: '21–22 Dönem Sonu',
        totalQuestions: 20,
      },
      {
        id: '2122-guz-ara',
        label: '2021–2022 Güz Dönemi Ara Sınavı',
        shortLabel: '21–22 Güz Ara',
        totalQuestions: 20,
      },
      {
        id: '2021-yaz-okulu',
        label: '2020–2021 Yaz Okulu Sınavı',
        shortLabel: '20–21 Yaz Okulu',
        totalQuestions: 19,
        note: 'Resmi cevap anahtarında 11. soru iptal edildiği için 19 aktif soru içerir.',
      },
    ],
  },
  {
    id: 'hukuk-temel',
    departmentId: 'emlak-yonetimi',
    title: 'Hukukun Temel Kavramları',
    shortTitle: 'Hukukun Temel',
    subtitle: '2020–2026 Çıkmış Sınav Soruları',
    exams: [
      {
        id: 'guz-ara',
        label: '2025–2026 Güz Dönemi Ara Sınavı',
        shortLabel: '25–26 Güz Ara',
        totalQuestions: 20,
      },
      {
        id: 'guz-sonu',
        label: '2025–2026 Güz Dönemi Dönem Sonu Sınavı',
        shortLabel: '25–26 Dönem Sonu',
        totalQuestions: 20,
      },
      {
        id: 'yaz-okulu',
        label: '2025–2026 Yaz Okulu Sınavı',
        shortLabel: '25–26 Yaz Okulu',
        totalQuestions: 20,
      },
      {
        id: '2425-guz-ara',
        label: '2024–2025 Güz Dönemi Ara Sınavı',
        shortLabel: '24–25 Güz Ara',
        totalQuestions: 20,
      },
      {
        id: '2425-guz-sonu',
        label: '2024–2025 Güz Dönemi Dönem Sonu Sınavı',
        shortLabel: '24–25 Dönem Sonu',
        totalQuestions: 20,
      },
      {
        id: '2425-yaz-okulu',
        label: '2024–2025 Yaz Okulu Sınavı',
        shortLabel: '24–25 Yaz Okulu',
        totalQuestions: 20,
      },
      {
        id: '2324-guz-sonu',
        label: '2023–2024 Güz Dönemi Dönem Sonu Sınavı',
        shortLabel: '23–24 Dönem Sonu',
        totalQuestions: 20,
      },
      {
        id: '2324-yaz-okulu',
        label: '2023–2024 Yaz Okulu Sınavı',
        shortLabel: '23–24 Yaz Okulu',
        totalQuestions: 20,
      },
      {
        id: '2223-guz-ara',
        label: '2022–2023 Güz Dönemi Ara Sınavı',
        shortLabel: '22–23 Güz Ara',
        totalQuestions: 19,
        note: 'Resmi cevap anahtarında 20. soru iptal edildiği için 19 aktif soru içerir.',
      },
      {
        id: '2223-guz-sonu',
        label: '2022–2023 Güz Dönemi Dönem Sonu Sınavı',
        shortLabel: '22–23 Dönem Sonu',
        totalQuestions: 20,
      },
      {
        id: '2223-yaz-okulu',
        label: '2022–2023 Yaz Okulu Sınavı',
        shortLabel: '22–23 Yaz Okulu',
        totalQuestions: 20,
      },
      {
        id: '2122-guz-ara',
        label: '2021–2022 Güz Dönemi Ara Sınavı',
        shortLabel: '21–22 Güz Ara',
        totalQuestions: 20,
      },
      {
        id: '2122-guz-sonu',
        label: '2021–2022 Güz Dönemi Dönem Sonu Sınavı',
        shortLabel: '21–22 Dönem Sonu',
        totalQuestions: 19,
        note: 'Resmi cevap anahtarında 16. soru iptal edildiği için 19 aktif soru içerir.',
      },
      {
        id: '2122-yaz-okulu',
        label: '2021–2022 Yaz Okulu Sınavı',
        shortLabel: '21–22 Yaz Okulu',
        totalQuestions: 20,
      },
      {
        id: '2021-yaz-okulu',
        label: '2020–2021 Yaz Okulu Sınavı',
        shortLabel: '20–21 Yaz Okulu',
        totalQuestions: 20,
      },
    ],
  },
  {
    id: 'iktisada-giris',
    departmentId: 'emlak-yonetimi',
    title: 'İktisada Giriş',
    shortTitle: 'İktisada Giriş',
    subtitle: '2023–2026 Çıkmış Sınav Soruları',
    exams: [
      {
        id: 'guz-ara',
        label: '2025–2026 Güz Dönemi Ara Sınavı',
        shortLabel: '25–26 Güz Ara',
        totalQuestions: 20,
      },
      {
        id: 'guz-sonu',
        label: '2025–2026 Güz Dönemi Dönem Sonu Sınavı',
        shortLabel: '25–26 Dönem Sonu',
        totalQuestions: 20,
      },
      {
        id: 'yaz-okulu',
        label: '2025–2026 Yaz Okulu Sınavı',
        shortLabel: '25–26 Yaz Okulu',
        totalQuestions: 19,
        note: 'Resmi cevap anahtarında 6. soru iptal edildiği için 19 aktif soru içerir.',
      },
      {
        id: '2425-yaz-okulu',
        label: '2024–2025 Yaz Okulu Sınavı',
        shortLabel: '24–25 Yaz Okulu',
        totalQuestions: 20,
      },
      {
        id: '2425-guz-ara',
        label: '2024–2025 Güz Dönemi Ara Sınavı',
        shortLabel: '24–25 Güz Ara',
        totalQuestions: 20,
      },
      {
        id: '2425-guz-sonu',
        label: '2024–2025 Güz Dönemi Dönem Sonu Sınavı',
        shortLabel: '24–25 Dönem Sonu',
        totalQuestions: 20,
      },
      {
        id: '2324-yaz-okulu',
        label: '2023–2024 Yaz Okulu Sınavı',
        shortLabel: '23–24 Yaz Okulu',
        totalQuestions: 20,
      },
      {
        id: '2324-guz-sonu',
        label: '2023–2024 Güz Dönemi Dönem Sonu Sınavı',
        shortLabel: '23–24 Dönem Sonu',
        totalQuestions: 20,
      },
      {
        id: '2324-guz-ara',
        label: '2023–2024 Güz Dönemi Ara Sınavı',
        shortLabel: '23–24 Güz Ara',
        totalQuestions: 20,
      },
    ],
  },
  {
    id: 'dsi-teknikerlik',
    departmentId: 'dsi-uds',
    title: 'DSİ Teknikerlik ÜDS',
    shortTitle: 'DSİ Teknikerlik',
    subtitle: '2015 · 2018 · 2021 · 2026 Kitapçıkları · 5T·10O·5Z Türet · İhtimalli Deneme',
    exams: [
      {
        id: 'dsi-gys-a',
        label: '2021 DSİ Teknikerlik GYS (A Kitapçığı)',
        shortLabel: '2021 DSİ GYS',
        totalQuestions: 50,
        note: 'AYBÜ Hukuk Fakültesi · 4 seçenekli 50 soru ve optik cevap anahtarı.',
      },
      {
        id: '2018-dsi-uds',
        label: '27.10.2018 DSİ Teknikerlik Ünvan Değişikliği Sınavı',
        shortLabel: '2018 DSİ ÜDS',
        totalQuestions: 50,
        note: '30 Ortak Alan + 20 Alan Bilgisi sorusundan oluşan 5 seçenekli sınav.',
      },
      {
        id: '2009-gys-memur',
        label: '15.03.2009 Çevre ve Orman Bak. GYS (1. Grup: Memur)',
        shortLabel: '2009 GYS',
        totalQuestions: 80,
        note: 'B Kitapçığı · 4 seçenekli 80 soru ve resmi cevap anahtarı.',
      },
    ],
  },
  {
    id: 'dgs-sayisal',
    departmentId: 'dgs',
    title: 'DGS Sayısal Bölüm',
    shortTitle: 'DGS Sayısal',
    subtitle: 'Son 5 Yıl (2021–2025) Adım Adım Çözümlü + 2014–2017 Arşiv (340 Soru)',
    exams: [
      {
        id: '2025-dgs',
        label: '2025 DGS Sayısal Bölüm (Çözümlü)',
        shortLabel: '2025 DGS',
        totalQuestions: 20,
        note: 'ÖSYM 2025 DGS (%10 temel kitapçık ve sınav müfredatı kalıpları) adım adım çözüm yollarıyla.',
      },
      {
        id: '2024-dgs',
        label: '2024 DGS Sayısal Bölüm (Çözümlü)',
        shortLabel: '2024 DGS',
        totalQuestions: 20,
        note: 'ÖSYM 2024 DGS (%10 temel kitapçık ve sınav müfredatı kalıpları) adım adım çözüm yollarıyla.',
      },
      {
        id: '2023-dgs',
        label: '2023 DGS Sayısal Bölüm (Çözümlü)',
        shortLabel: '2023 DGS',
        totalQuestions: 20,
        note: 'ÖSYM 2023 DGS (%10 temel kitapçık ve sınav müfredatı kalıpları) adım adım çözüm yollarıyla.',
      },
      {
        id: '2022-dgs',
        label: '2022 DGS Sayısal Bölüm (Çözümlü)',
        shortLabel: '2022 DGS',
        totalQuestions: 20,
        note: 'ÖSYM 2022 DGS (%10 temel kitapçık ve sınav müfredatı kalıpları) adım adım çözüm yollarıyla.',
      },
      {
        id: '2021-dgs',
        label: '2021 DGS Sayısal Bölüm (Çözümlü)',
        shortLabel: '2021 DGS',
        totalQuestions: 20,
        note: 'ÖSYM 2021 DGS (%10 temel kitapçık ve sınav müfredatı kalıpları) adım adım çözüm yollarıyla.',
      },
      { id: '2017-dgs', label: '2017 DGS Sayısal Bölüm', shortLabel: '2017 DGS', totalQuestions: 60 },
      { id: '2016-dgs', label: '2016 DGS Sayısal Bölüm', shortLabel: '2016 DGS', totalQuestions: 60 },
      { id: '2015-dgs', label: '2015 DGS Sayısal Bölüm', shortLabel: '2015 DGS', totalQuestions: 60 },
      { id: '2014-dgs', label: '2014 DGS Sayısal Bölüm', shortLabel: '2014 DGS', totalQuestions: 60 },
    ],
  },
  {
    id: 'dgs-sozel',
    departmentId: 'dgs',
    title: 'DGS Sözel Bölüm',
    shortTitle: 'DGS Sözel',
    subtitle: 'Son 5 Yıl (2021–2025) Adım Adım Çözümlü + 2014–2017 Arşiv (315 Soru)',
    exams: [
      {
        id: '2025-dgs',
        label: '2025 DGS Sözel Bölüm (Çözümlü)',
        shortLabel: '2025 DGS',
        totalQuestions: 15,
        note: 'ÖSYM 2025 DGS (anlam, paragraf ve sözel mantık kalıpları) adım adım çözüm yollarıyla.',
      },
      {
        id: '2024-dgs',
        label: '2024 DGS Sözel Bölüm (Çözümlü)',
        shortLabel: '2024 DGS',
        totalQuestions: 15,
        note: 'ÖSYM 2024 DGS (anlam, paragraf ve sözel mantık kalıpları) adım adım çözüm yollarıyla.',
      },
      {
        id: '2023-dgs',
        label: '2023 DGS Sözel Bölüm (Çözümlü)',
        shortLabel: '2023 DGS',
        totalQuestions: 15,
        note: 'ÖSYM 2023 DGS (anlam, paragraf ve sözel mantık kalıpları) adım adım çözüm yollarıyla.',
      },
      {
        id: '2022-dgs',
        label: '2022 DGS Sözel Bölüm (Çözümlü)',
        shortLabel: '2022 DGS',
        totalQuestions: 15,
        note: 'ÖSYM 2022 DGS (anlam, paragraf ve sözel mantık kalıpları) adım adım çözüm yollarıyla.',
      },
      {
        id: '2021-dgs',
        label: '2021 DGS Sözel Bölüm (Çözümlü)',
        shortLabel: '2021 DGS',
        totalQuestions: 15,
        note: 'ÖSYM 2021 DGS (anlam, paragraf ve sözel mantık kalıpları) adım adım çözüm yollarıyla.',
      },
      { id: '2017-dgs', label: '2017 DGS Sözel Bölüm', shortLabel: '2017 DGS', totalQuestions: 60 },
      { id: '2016-dgs', label: '2016 DGS Sözel Bölüm', shortLabel: '2016 DGS', totalQuestions: 60 },
      { id: '2015-dgs', label: '2015 DGS Sözel Bölüm', shortLabel: '2015 DGS', totalQuestions: 60 },
      { id: '2014-dgs', label: '2014 DGS Sözel Bölüm', shortLabel: '2014 DGS', totalQuestions: 60 },
    ],
  },
];

// Aynı sorunun farklı sınavlarda küçük ifade farklarıyla tekrarlandığı doğrulanmış eşleştirmeler
const NEAR_DUPLICATE_CANONICAL_ID: Record<string, string> = {
  'bk-2324-yaz-8': 'bk-guz-17',
  'bk-2425-yaz-13': 'bk-yaz-14',
  'bk-2324-guz-1': 'bk-sonu-1',
  'bk-2223-sonu-3': 'bk-2324-guz-9',
  'bk-2223-guz-17': 'bk-guz-19',
  'bk-2122-yaz-12': 'bk-2324-sonu-7',
  'bk-2122-guz-14': 'bk-2223-guz-10',
  'by-2425-yaz-5': 'by-guz-9',
  'by-2324-sonu-3': 'by-guz-10',
  'by-2324-yaz-8': 'by-guz-13',
  'by-2223-yaz-8': 'by-guz-15',
  'by-2122-guz-2': 'by-sonu-1',
  'by-2324-sonu-4': 'by-sonu-6',
  'by-2324-yaz-15': 'by-sonu-10',
  'by-2223-yaz-13': 'by-sonu-11',
  'by-2324-sonu-12': 'by-sonu-16',
  'by-2324-yaz-19': 'by-yaz-20',
  'by-2324-guz-5': 'by-guz-2',
  'by-2425-guz-1': 'by-guz-4',
  'by-2223-guz-7': 'by-guz-9',
  'by-2324-guz-11': 'by-guz-11',
  'by-2122-guz-15': 'by-yaz-9',
  'ht-2425-guz-2': 'ht-guz-5',
  'ht-yaz-5': 'ht-guz-8',
  'ht-2425-guz-8': 'ht-guz-9',
  'ht-2425-guz-13': 'ht-guz-15',
  'ht-2425-sonu-11': 'ht-sonu-9',
  'ht-2425-yaz-6': 'ht-yaz-8',
  'ht-2425-yaz-8': 'ht-yaz-9',
  'ht-2425-yaz-10': 'ht-2425-sonu-8',
  'ht-2425-yaz-18': 'ht-sonu-9',
  'ht-2324-yaz-7': 'ht-yaz-7',
  'ht-2324-yaz-9': 'ht-2425-yaz-7',
  'ht-2324-yaz-19': 'ht-sonu-19',
  'ht-2324-sonu-5': 'ht-2324-yaz-13',
  'ht-2223-sonu-8': 'ht-yaz-9',
  'ht-2223-sonu-16': 'ht-2425-sonu-16',
  'ht-2223-sonu-17': 'ht-2324-sonu-15',
  'ht-2223-yaz-14': 'ht-2425-sonu-10',
  'ht-2223-yaz-17': 'ht-2425-sonu-15',
  'ht-2223-yaz-18': 'ht-2425-yaz-20',
  'ht-2122-guz-5': 'ht-guz-8',
  'ht-2122-guz-7': 'ht-2425-sonu-2',
  'ht-2122-sonu-17': 'ht-2425-sonu-13',
  'ht-2223-guz-8': 'ht-2425-guz-10',
  'ht-2223-guz-9': 'ht-2425-sonu-2',
  'ht-2223-guz-10': 'ht-guz-8',
  'ht-2223-guz-12': 'ht-2425-guz-11',
  'ht-2223-guz-15': 'ht-yaz-7',
  'ht-2223-guz-16': 'ht-2425-guz-16',
  'ht-2021-yaz-13': 'ht-2122-sonu-13',
  'ht-2021-yaz-14': 'ht-2122-sonu-14',
  'ig-2425-yaz-7': 'ig-guz-12',
  'ig-2425-yaz-14': 'ig-sonu-10',
  'ig-2324-sonu-9': 'ig-yaz-13',
  'ig-2324-sonu-8': 'ig-2324-yaz-11',
  'ig-2324-guz-2': 'ig-guz-3',
  'gi-yaz-6': 'gi-2425-guz-13',
  'gm-guz-sonu-19': 'gm-yo-18',
  'gm-2425-guz-sonu-19': 'gm-yo-18',
  'gm-guz-sonu-17': 'gm-2122-yo-5',
  'gm-2122-guz-sonu-1': 'gm-2122-yo-5',
  'gm-2223-yo-7': 'gm-2122-yo-5',
  'gm-2223-guz-ara-14': 'gm-guz-ara-1',
  'db-2122-yo-5': 'db-yo-5',
  'db-2324-guz-sonu-4': 'db-yo-5',
  'db-2223-guz-sonu-3': 'db-yo-5',
  'db-guz-sonu-9': 'db-yo-13',
  'db-2324-guz-sonu-6': 'db-yo-13',
  'db-2223-yo-14': 'db-yo-14',
  'db-2425-guz-sonu-14': 'db-2425-yo-17',
  'db-2223-guz-sonu-15': 'db-2425-yo-17',
  'db-2223-guz-sonu-6': 'db-2122-yo-12',
  'db-2122-guz-sonu-2': 'db-2425-guz-ara-3',
  'ai-2324-guz-ara-33': 'ai-guz-ara-6',
  'ai-2122-guz-ara-20': 'ai-guz-ara-6',
  'ai-2122-guz-ara-12': 'ai-guz-ara-41',
  'ai-2223-guz-ara-45': 'ai-guz-ara-51',
  'ai-2223-guz-ara-20': 'ai-guz-ara-52',
  'ai-2425-yaz-okulu-10': 'ai-guz-sonu-17',
  'ai-2223-yaz-okulu-17': 'ai-guz-sonu-21',
  'ai-2425-guz-sonu-56': 'ai-guz-sonu-28',
  'ai-2425-yaz-okulu-15': 'ai-guz-sonu-48',
  'ai-2324-guz-sonu-20': 'ai-yaz-okulu-13',
  'ai-2122-guz-sonu-14': 'ai-yaz-okulu-17',
  'ai-2223-yaz-okulu-10': 'ai-2425-guz-ara-4',
  'ai-2122-yaz-okulu-19': 'ai-2425-guz-ara-7',
  'ai-2223-yaz-okulu-11': 'ai-2425-guz-ara-8',
  'ai-2223-guz-ara-39': 'ai-2425-guz-ara-24',
  'ai-2122-yaz-okulu-4': 'ai-2425-guz-ara-29',
  'ai-2122-guz-ara-51': 'ai-2425-guz-ara-46',
  'ai-2223-guz-ara-27': 'ai-2425-guz-ara-50',
  'ai-2223-yaz-okulu-4': 'ai-2425-guz-sonu-8',
  'ai-2223-guz-sonu-17': 'ai-2324-yaz-okulu-9',
  'ai-2122-guz-ara-60': 'ai-2324-guz-sonu-13',
  'ai-2122-guz-ara-28': 'ai-2324-guz-sonu-43',
  'ai-2122-guz-ara-40': 'ai-2324-guz-ara-1',
  'ai-2122-guz-sonu-4': 'ai-2324-guz-ara-11',
  'ai-2223-guz-sonu-57': 'ai-2324-guz-ara-53',
  'ai-2223-guz-ara-12': 'ai-2324-guz-ara-55',
  'ai-2122-guz-ara-36': 'ai-2223-guz-sonu-1',
  'ai-2122-guz-ara-47': 'ai-2223-guz-ara-14',
  'sb-2324-guz-ara-19': 'sb-guz-ara-18',
  'sb-2122-yaz-okulu-11': 'sb-guz-ara-18',
  'sb-2122-guz-ara-17': 'sb-guz-sonu-1',
  'sb-2324-guz-ara-3': 'sb-guz-sonu-4',
  'sb-2122-yaz-okulu-7': 'sb-guz-sonu-4',
  'sb-2223-guz-ara-20': 'sb-yaz-okulu-3',
  'sb-2324-guz-ara-18': 'sb-2425-yaz-okulu-10',
  'sb-2122-guz-sonu-20': 'sb-2425-yaz-okulu-12',
  'sb-2324-guz-sonu-14': 'sb-2425-guz-sonu-13',
  'sb-2223-guz-ara-6': 'sb-2324-yaz-okulu-5',
  'sb-2223-guz-sonu-6': 'sb-2324-guz-sonu-7',
};

function normalizeQuestionStem(text: string): string {
  return text
    .toLowerCase()
    .replace(/[\u2018\u2019\u201c\u201d'".,;:!?()\-–—/]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function deduplicateQuestions(rawQuestions: QuizQuestion[]): QuizQuestion[] {
  const uniqueList: QuizQuestion[] = [];
  const byId = new Map<string, QuizQuestion>();
  const byStem = new Map<string, QuizQuestion>();

  for (const q of rawQuestions) {
    const termGroup = EXAM_TERM_GROUP_MAP[q.examId];
    const appearance: QuestionAppearance = {
      examId: q.examId,
      examLabel: q.examLabel,
      termGroup,
      number: q.number,
    };

    const nearCanonicalId = NEAR_DUPLICATE_CANONICAL_ID[q.id];
    const imageSuffix = q.imageUrl ? `::img:${q.imageUrl}` : '';
    const correctOptionText =
      q.options.find((opt) => opt.key === q.correctAnswer)?.text || '';
    const answerSuffix =
      q.courseId === 'ingilizce-1' && correctOptionText
        ? `::ans:${normalizeQuestionStem(correctOptionText)}`
        : '';
    const stemKey = `${normalizeQuestionStem(q.question)}${imageSuffix}${answerSuffix}`;
    const existing =
      (nearCanonicalId ? byId.get(nearCanonicalId) : undefined) || byStem.get(stemKey);

    if (existing) {
      const appearances = existing.appearedIn || [];
      const alreadyTracked = appearances.some(
        (a) => a.examId === appearance.examId && a.number === appearance.number
      );
      if (!alreadyTracked) {
        appearances.push(appearance);
      }
      existing.appearedIn = appearances;
      byId.set(q.id, existing);
      if (!byStem.has(stemKey)) {
        byStem.set(stemKey, existing);
      }
      continue;
    }

    const canonical: QuizQuestion = {
      ...q,
      termGroup,
      appearedIn: [appearance],
    };
    uniqueList.push(canonical);
    byId.set(q.id, canonical);
    byStem.set(stemKey, canonical);
  }

  return uniqueList;
}

export const RAW_COURSE_QUESTIONS: Record<CourseId, QuizQuestion[]> = {
  'genel-isletme': GENEL_ISLETME_QUESTIONS,
  'genel-muhasebe': GENEL_MUHASEBE_QUESTIONS,
  'davranis-bilimleri': DAVRANIS_BILIMLERI_QUESTIONS,
  'ataturk-ilkeleri': ATATURK_ILKELERI_QUESTIONS,
  'siyaset-bilimi': SIYASET_BILIMI_QUESTIONS,
  'ingilizce-1': INGILIZCE_1_QUESTIONS,
  'banka-kredi': BANKA_KREDI_QUESTIONS,
  'bina-yapim': BINA_YAPIM_QUESTIONS,
  'hukuk-temel': HUKUK_TEMEL_QUESTIONS,
  'iktisada-giris': IKTISADA_GIRIS_QUESTIONS,
  'dsi-teknikerlik': DSI_TEKNIKERLIK_QUESTIONS,
  'dgs-sayisal': DGS_SAYISAL_QUESTIONS,
  'dgs-sozel': DGS_SOZEL_QUESTIONS,
};

export const ALL_COURSE_QUESTIONS: Record<CourseId, QuizQuestion[]> = {
  'genel-isletme': deduplicateQuestions(GENEL_ISLETME_QUESTIONS),
  'genel-muhasebe': deduplicateQuestions(GENEL_MUHASEBE_QUESTIONS),
  'davranis-bilimleri': deduplicateQuestions(DAVRANIS_BILIMLERI_QUESTIONS),
  'ataturk-ilkeleri': deduplicateQuestions(ATATURK_ILKELERI_QUESTIONS),
  'siyaset-bilimi': deduplicateQuestions(SIYASET_BILIMI_QUESTIONS),
  'ingilizce-1': deduplicateQuestions(INGILIZCE_1_QUESTIONS),
  'banka-kredi': deduplicateQuestions(BANKA_KREDI_QUESTIONS),
  'bina-yapim': deduplicateQuestions(BINA_YAPIM_QUESTIONS),
  'hukuk-temel': deduplicateQuestions(HUKUK_TEMEL_QUESTIONS),
  'iktisada-giris': deduplicateQuestions(IKTISADA_GIRIS_QUESTIONS),
  'dsi-teknikerlik': deduplicateQuestions(DSI_TEKNIKERLIK_QUESTIONS),
  'dgs-sayisal': deduplicateQuestions(DGS_SAYISAL_QUESTIONS),
  'dgs-sozel': deduplicateQuestions(DGS_SOZEL_QUESTIONS),
};

export const COURSE_DUPLICATE_STATS: Record<
  CourseId,
  { rawCount: number; uniqueCount: number; removedCount: number }
> = {
  'genel-isletme': {
    rawCount: GENEL_ISLETME_QUESTIONS.length,
    uniqueCount: ALL_COURSE_QUESTIONS['genel-isletme'].length,
    removedCount: GENEL_ISLETME_QUESTIONS.length - ALL_COURSE_QUESTIONS['genel-isletme'].length,
  },
  'genel-muhasebe': {
    rawCount: GENEL_MUHASEBE_QUESTIONS.length,
    uniqueCount: ALL_COURSE_QUESTIONS['genel-muhasebe'].length,
    removedCount: GENEL_MUHASEBE_QUESTIONS.length - ALL_COURSE_QUESTIONS['genel-muhasebe'].length,
  },
  'davranis-bilimleri': {
    rawCount: DAVRANIS_BILIMLERI_QUESTIONS.length,
    uniqueCount: ALL_COURSE_QUESTIONS['davranis-bilimleri'].length,
    removedCount: DAVRANIS_BILIMLERI_QUESTIONS.length - ALL_COURSE_QUESTIONS['davranis-bilimleri'].length,
  },
  'ataturk-ilkeleri': {
    rawCount: ATATURK_ILKELERI_QUESTIONS.length,
    uniqueCount: ALL_COURSE_QUESTIONS['ataturk-ilkeleri'].length,
    removedCount: ATATURK_ILKELERI_QUESTIONS.length - ALL_COURSE_QUESTIONS['ataturk-ilkeleri'].length,
  },
  'siyaset-bilimi': {
    rawCount: SIYASET_BILIMI_QUESTIONS.length,
    uniqueCount: ALL_COURSE_QUESTIONS['siyaset-bilimi'].length,
    removedCount: SIYASET_BILIMI_QUESTIONS.length - ALL_COURSE_QUESTIONS['siyaset-bilimi'].length,
  },
  'ingilizce-1': {
    rawCount: INGILIZCE_1_QUESTIONS.length,
    uniqueCount: ALL_COURSE_QUESTIONS['ingilizce-1'].length,
    removedCount: INGILIZCE_1_QUESTIONS.length - ALL_COURSE_QUESTIONS['ingilizce-1'].length,
  },
  'banka-kredi': {
    rawCount: BANKA_KREDI_QUESTIONS.length,
    uniqueCount: ALL_COURSE_QUESTIONS['banka-kredi'].length,
    removedCount: BANKA_KREDI_QUESTIONS.length - ALL_COURSE_QUESTIONS['banka-kredi'].length,
  },
  'bina-yapim': {
    rawCount: BINA_YAPIM_QUESTIONS.length,
    uniqueCount: ALL_COURSE_QUESTIONS['bina-yapim'].length,
    removedCount: BINA_YAPIM_QUESTIONS.length - ALL_COURSE_QUESTIONS['bina-yapim'].length,
  },
  'hukuk-temel': {
    rawCount: HUKUK_TEMEL_QUESTIONS.length,
    uniqueCount: ALL_COURSE_QUESTIONS['hukuk-temel'].length,
    removedCount: HUKUK_TEMEL_QUESTIONS.length - ALL_COURSE_QUESTIONS['hukuk-temel'].length,
  },
  'iktisada-giris': {
    rawCount: IKTISADA_GIRIS_QUESTIONS.length,
    uniqueCount: ALL_COURSE_QUESTIONS['iktisada-giris'].length,
    removedCount: IKTISADA_GIRIS_QUESTIONS.length - ALL_COURSE_QUESTIONS['iktisada-giris'].length,
  },
  'dsi-teknikerlik': {
    rawCount: DSI_TEKNIKERLIK_QUESTIONS.length,
    uniqueCount: ALL_COURSE_QUESTIONS['dsi-teknikerlik'].length,
    removedCount: DSI_TEKNIKERLIK_QUESTIONS.length - ALL_COURSE_QUESTIONS['dsi-teknikerlik'].length,
  },
  'dgs-sayisal': {
    rawCount: DGS_SAYISAL_QUESTIONS.length,
    uniqueCount: ALL_COURSE_QUESTIONS['dgs-sayisal'].length,
    removedCount: DGS_SAYISAL_QUESTIONS.length - ALL_COURSE_QUESTIONS['dgs-sayisal'].length,
  },
  'dgs-sozel': {
    rawCount: DGS_SOZEL_QUESTIONS.length,
    uniqueCount: ALL_COURSE_QUESTIONS['dgs-sozel'].length,
    removedCount: DGS_SOZEL_QUESTIONS.length - ALL_COURSE_QUESTIONS['dgs-sozel'].length,
  },
};

export const TOTAL_RAW_QUESTIONS = Object.values(RAW_COURSE_QUESTIONS).reduce(
  (sum, list) => sum + list.length,
  0
);

export const TOTAL_ACTIVE_QUESTIONS = Object.values(ALL_COURSE_QUESTIONS).reduce(
  (sum, list) => sum + list.length,
  0
);

export const TOTAL_DUPLICATES_REMOVED = TOTAL_RAW_QUESTIONS - TOTAL_ACTIVE_QUESTIONS;

