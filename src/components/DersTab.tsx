import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { flushSync } from 'react-dom';
import {
  ArrowLeft,
  ArrowUp,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  EyeOff,
  FileText,
  HelpCircle,
  KeyRound,
  LayoutGrid,
  ListChecks,
  Lock,
  Moon,
  Newspaper,
  Printer,
  RotateCcw,
  Save,
  ScrollText,
  Search,
  Shuffle,
  SlidersHorizontal,
  Sun,
  TrendingUp,
  Trophy,
  X,
  XCircle,
} from './Icons';
import { Dsi2026Studio } from './Dsi2026Studio';
import { DrMacVocabStudio } from './DrMacVocabStudio';
import { SayacNameStudio } from './SayacNameStudio';
import { OsymRehberStudio, type OsymGuideTabId } from './OsymRehberStudio';
import {
  CourseQuestionSummaryCard,
  CourseVectorExplorer,
} from './CourseVectorPanel';
import {
  hasCourseVectorStore,
  loadCourseVectorStore,
  resolveQuestionVectorSummary,
  type CourseVectorStore,
} from '../utils/courseVectorStore';
import { analyzeQuestionPredicate } from '../utils/questionPredicate';
import {
  loadDsi2026Bank,
  mapDsi2026BankToQuizQuestions,
} from '../utils/dsi2026QuestionEngine';
import { DSI_TOPICS } from '../data/courses/dsiNotes';
import {
  ALL_COURSE_QUESTIONS,
  COURSE_DUPLICATE_STATS,
  COURSES,
  DEPARTMENTS,
  DGS_EXAM_TERM_TABS,
  EXAM_TERM_GROUP_TABS,
} from '../data/courses';
import {
  buildCoursePredictionSummary,
  type PredictedQuestionAnalysis,
} from '../utils/examPrediction';
import type {
  CourseDefinition,
  CourseId,
  DepartmentId,
  DgsExamTerm,
  ExamTerm,
  ExamTermGroup,
  OptionKey,
  QuestionAppearance,
  QuizQuestion,
} from '../types';

type TermScope = 'tumu' | ExamTermGroup | DgsExamTerm;
type FocusFilter = 'tum' | 'tahmin' | 'farkli-yillar' | 'yanlislar';
type LegacyExamFilter = 'tumu' | ExamTermGroup | 'farkli-yillar' | 'tahmin' | 'yanlislar';
type StudyMode = 'soru-cevap' | 'liste' | 'deneme';
type DsiExamYearKey = '2026' | '2021' | '2018' | '2009';

const DSI_ACTIVE_YEARS_STORAGE_KEY = 'pusula_dsi_active_years_v1';
const DSI_YEAR_CONFIG: { key: DsiExamYearKey; examId: ExamTerm; label: string; shortLabel: string }[] = [
  { key: '2026', examId: '2026-dsi-turetilmis', label: '2026 Türetilmiş', shortLabel: '2026' },
  { key: '2021', examId: 'dsi-gys-a', label: '2021 DSİ GYS', shortLabel: '2021' },
  { key: '2018', examId: '2018-dsi-uds', label: '2018 DSİ ÜDS', shortLabel: '2018' },
  { key: '2009', examId: '2009-gys-memur', label: '2009 GYS', shortLabel: '2009' },
];
const ALL_DSI_YEAR_KEYS: DsiExamYearKey[] = ['2026', '2021', '2018', '2009'];
const PAST_DSI_YEAR_KEYS: DsiExamYearKey[] = ['2021', '2018', '2009'];

function loadSavedDsiActiveYears(): DsiExamYearKey[] {
  if (typeof window === 'undefined') return ALL_DSI_YEAR_KEYS;
  try {
    const raw = localStorage.getItem(DSI_ACTIVE_YEARS_STORAGE_KEY);
    if (!raw) return ALL_DSI_YEAR_KEYS;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return ALL_DSI_YEAR_KEYS;
    const valid = parsed.filter((y): y is DsiExamYearKey =>
      ALL_DSI_YEAR_KEYS.includes(y as DsiExamYearKey)
    );
    return valid;
  } catch {
    return ALL_DSI_YEAR_KEYS;
  }
}
type PrintScope =
  | 'aktif-ders-donem'
  | 'aktif-ders-farkli'
  | 'aktif-ders-tahmin'
  | 'tum-dersler-tahmin'
  | 'tum-dersler-farkli'
  | 'tum-dersler-donem'
  | 'aktif-filtre';
type PrintAnswerMode = 'anahtar-sonda' | 'soru-ici' | 'cevapsiz';
type PrintDensity = 'kompakt' | 'siki' | 'standart';
type PrintLayoutMode = 'sayfali' | 'cift-12' | 'tek-sayfa';

const ALL_VALID_TERMS: TermScope[] = [
  'tumu',
  'guz-ara',
  'guz-sonu',
  'yaz-okulu',
  '2025-dgs',
  '2024-dgs',
  '2023-dgs',
  '2022-dgs',
  '2021-dgs',
  '2020-dgs',
  '2019-dgs',
  '2018-dgs',
  '2017-dgs',
  '2016-dgs',
  '2015-dgs',
  '2014-dgs',
];

const TERM_SCOPE_LABELS: Record<TermScope, string> = {
  tumu: 'Tümü',
  'guz-ara': 'Güz Ara',
  'guz-sonu': 'Güz Dönem Sonu',
  'yaz-okulu': 'Yaz Okulu',
  '2025-dgs': '2025 DGS',
  '2024-dgs': '2024 DGS',
  '2023-dgs': '2023 DGS',
  '2022-dgs': '2022 DGS',
  '2021-dgs': '2021 DGS',
  '2020-dgs': '2020 DGS',
  '2019-dgs': '2019 DGS',
  '2018-dgs': '2018 DGS',
  '2017-dgs': '2017 DGS',
  '2016-dgs': '2016 DGS',
  '2015-dgs': '2015 DGS',
  '2014-dgs': '2014 DGS',
};

function isDgsExamTerm(scope: TermScope): scope is DgsExamTerm {
  return scope.endsWith('-dgs');
}

function isDgsCourse(courseId: CourseId): boolean {
  return courseId === 'dgs-sayisal' || courseId === 'dgs-sozel';
}

function normalizeTermForCourse(courseId: CourseId, term: TermScope): TermScope {
  if (term === 'tumu') return 'tumu';
  if (isDgsCourse(courseId)) {
    return isDgsExamTerm(term) ? term : 'tumu';
  }
  return isDgsExamTerm(term) ? 'tumu' : term;
}

function getCourseKicker(course: CourseDefinition): string {
  if (course.departmentId === 'dgs') return 'ÖSYM · DGS Çıkmış Sınav Soruları';
  if (course.departmentId === 'dsi-uds') return 'DSİ · ÜDS ve GYS Sınav Soruları';
  return '';
}

function getTermScopeLabel(courseId: CourseId, scope: TermScope): string {
  if (courseId === 'dsi-teknikerlik') {
    if (scope === 'guz-ara') return '2018 DSİ ÜDS';
    if (scope === 'guz-sonu') return '2009 GYS';
    if (scope === 'yaz-okulu') return '2021 DSİ GYS';
  }
  return TERM_SCOPE_LABELS[scope] || 'Tümü';
}

interface CourseProgressState {
  answers: Record<string, OptionKey>;
  revealed: Record<string, boolean>;
  examSubmitted: boolean;
}

type SavedProgressMap = Partial<Record<CourseId, CourseProgressState>>;

interface DersSessionState {
  selectedCourseId: CourseId;
  selectedTerm: TermScope;
  focusFilter: FocusFilter;
  studyMode: StudyMode;
  isShuffled: boolean;
  shuffleSeed: number;
  showAllAnswersInList: boolean;
  showOnlyCorrectOption: boolean;
  showQuestionMeta: boolean;
  indexByScope: Record<string, number>;
}

export type KindleTheme = 'paper' | 'sepia' | 'night';

const STORAGE_KINDLE_THEME_KEY = 'pusula_kindle_theme_v2';

export const KINDLE_THEME_LABELS: Record<KindleTheme, string> = {
  paper: 'Beyaz',
  sepia: 'Sepya',
  night: 'Gece',
};

function loadKindleTheme(): KindleTheme {
  if (typeof window === 'undefined') return 'paper';
  try {
    const raw = localStorage.getItem(STORAGE_KINDLE_THEME_KEY);
    if (raw === 'paper' || raw === 'sepia' || raw === 'night') return raw;
    return 'paper';
  } catch {
    return 'paper';
  }
}

function saveKindleTheme(theme: KindleTheme) {
  try {
    localStorage.setItem(STORAGE_KINDLE_THEME_KEY, theme);
  } catch {
    // ignore storage errors
  }
}

interface DersTabProps {
  isActive?: boolean;
  onExitDers?: () => void;
}

const STORAGE_DERS_KEY = 'pusula_ders_progress_v1';
const STORAGE_DERS_SESSION_KEY = 'pusula_ders_session_v1';
const STORAGE_DERS_DEFAULTS_KEY = 'pusula_ders_defaults_v1';
const STORAGE_DERS_ACTIVE_GROUP_KEY = 'pusula_ders_active_group_v4';
const STORAGE_DERS_TAB_UNLOCKED_KEY = 'pusula_ders_tab_unlocked_v1';

type CourseAccessGroupId = 'aof' | 'dsi' | 'osym' | 'dr-mac' | 'dr-mac-2' | 'sayac';

interface CourseAccessGroupConfig {
  id: CourseAccessGroupId;
  title: string;
  badge: string;
  departmentIds: DepartmentId[];
  passcode?: string;
  defaultCourseId: CourseId;
}

const SHARED_PASSCODE = '12';
const OSYM_SAYAC_PASSCODE = '24';

const COURSE_ACCESS_GROUPS: CourseAccessGroupConfig[] = [
  {
    id: 'dr-mac',
    title: 'Dr.Mac1',
    badge: 'Dr.Mac1',
    departmentIds: [],
    defaultCourseId: 'genel-isletme',
  },
  {
    id: 'dr-mac-2',
    title: 'Dr.Mac2',
    badge: 'Dr.Mac2',
    departmentIds: [],
    defaultCourseId: 'genel-isletme',
  },
  {
    id: 'aof',
    title: 'AÖF',
    badge: 'AÖF',
    departmentIds: ['kamu-yonetimi', 'emlak-yonetimi'],
    defaultCourseId: 'genel-isletme',
  },
  {
    id: 'osym',
    title: 'ÖSYM',
    badge: 'ÖSYM',
    departmentIds: ['dgs'],
    passcode: OSYM_SAYAC_PASSCODE,
    defaultCourseId: 'dgs-sayisal',
  },
  {
    id: 'dsi',
    title: 'DSİ',
    badge: 'DSİ',
    departmentIds: ['dsi-uds'],
    defaultCourseId: 'dsi-teknikerlik',
  },
  {
    id: 'sayac',
    title: 'Sayaç',
    badge: 'Sayaç',
    departmentIds: [],
    passcode: OSYM_SAYAC_PASSCODE,
    defaultCourseId: 'genel-isletme',
  },
];

function getAccessGroupConfig(groupId: CourseAccessGroupId): CourseAccessGroupConfig {
  return (
    COURSE_ACCESS_GROUPS.find((g) => g.id === groupId) ||
    COURSE_ACCESS_GROUPS.find((g) => g.id === 'aof') ||
    COURSE_ACCESS_GROUPS[0]
  );
}

function getAccessGroupForDepartment(departmentId: DepartmentId): CourseAccessGroupId {
  const found = COURSE_ACCESS_GROUPS.find((g) => g.departmentIds.includes(departmentId));
  return found ? found.id : 'aof';
}

function getAccessGroupForCourse(courseId: CourseId): CourseAccessGroupId {
  const course = COURSES.find((c) => c.id === courseId);
  return course ? getAccessGroupForDepartment(course.departmentId) : 'aof';
}

interface DersDefaultSettings {
  selectedTerm: TermScope;
  focusFilter: FocusFilter;
  studyMode: StudyMode;
  isShuffled: boolean;
  showAllAnswersInList: boolean;
  showOnlyCorrectOption: boolean;
  showQuestionMeta: boolean;
  predictionLimit: 20 | 40 | 60;
  printAnswerMode: PrintAnswerMode;
  printDensity: PrintDensity;
  printLayoutMode: PrintLayoutMode;
  printShuffled: boolean;
}

const FACTORY_DEFAULTS: DersDefaultSettings = {
  selectedTerm: 'tumu',
  focusFilter: 'tum',
  studyMode: 'soru-cevap',
  isShuffled: false,
  showAllAnswersInList: false,
  showOnlyCorrectOption: false,
  showQuestionMeta: false,
  predictionLimit: 20,
  printAnswerMode: 'anahtar-sonda',
  printDensity: 'siki',
  printLayoutMode: 'sayfali',
  printShuffled: false,
};

function hasStoredDefaults(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return Boolean(localStorage.getItem(STORAGE_DERS_DEFAULTS_KEY));
  } catch {
    return false;
  }
}

function loadSavedDefaults(): DersDefaultSettings {
  if (typeof window === 'undefined') return FACTORY_DEFAULTS;
  try {
    const raw = localStorage.getItem(STORAGE_DERS_DEFAULTS_KEY);
    if (!raw) return FACTORY_DEFAULTS;
    const parsed = JSON.parse(raw) as Partial<DersDefaultSettings>;
    if (!parsed || typeof parsed !== 'object') return FACTORY_DEFAULTS;

    const validFocus: FocusFilter[] = ['tum', 'tahmin', 'farkli-yillar', 'yanlislar'];
    const validModes: StudyMode[] = ['soru-cevap', 'liste', 'deneme'];
    const validAnswerModes: PrintAnswerMode[] = ['anahtar-sonda', 'soru-ici', 'cevapsiz'];
    const validDensities: PrintDensity[] = ['kompakt', 'siki', 'standart'];
    const validLayouts: PrintLayoutMode[] = ['sayfali', 'cift-12', 'tek-sayfa'];
    const validLimits: (20 | 40 | 60)[] = [20, 40, 60];

    return {
      selectedTerm:
        parsed.selectedTerm && ALL_VALID_TERMS.includes(parsed.selectedTerm)
          ? parsed.selectedTerm
          : FACTORY_DEFAULTS.selectedTerm,
      focusFilter:
        parsed.focusFilter && validFocus.includes(parsed.focusFilter)
          ? parsed.focusFilter
          : FACTORY_DEFAULTS.focusFilter,
      studyMode:
        parsed.studyMode && validModes.includes(parsed.studyMode)
          ? parsed.studyMode
          : FACTORY_DEFAULTS.studyMode,
      isShuffled:
        typeof parsed.isShuffled === 'boolean' ? parsed.isShuffled : FACTORY_DEFAULTS.isShuffled,
      showAllAnswersInList:
        typeof parsed.showAllAnswersInList === 'boolean'
          ? parsed.showAllAnswersInList
          : FACTORY_DEFAULTS.showAllAnswersInList,
      showOnlyCorrectOption:
        typeof parsed.showOnlyCorrectOption === 'boolean'
          ? parsed.showOnlyCorrectOption
          : FACTORY_DEFAULTS.showOnlyCorrectOption,
      showQuestionMeta:
        typeof parsed.showQuestionMeta === 'boolean'
          ? parsed.showQuestionMeta
          : FACTORY_DEFAULTS.showQuestionMeta,
      predictionLimit:
        parsed.predictionLimit && validLimits.includes(parsed.predictionLimit)
          ? parsed.predictionLimit
          : FACTORY_DEFAULTS.predictionLimit,
      printAnswerMode:
        parsed.printAnswerMode && validAnswerModes.includes(parsed.printAnswerMode)
          ? parsed.printAnswerMode
          : FACTORY_DEFAULTS.printAnswerMode,
      printDensity:
        parsed.printDensity && validDensities.includes(parsed.printDensity)
          ? parsed.printDensity
          : FACTORY_DEFAULTS.printDensity,
      printLayoutMode:
        parsed.printLayoutMode && validLayouts.includes(parsed.printLayoutMode)
          ? parsed.printLayoutMode
          : FACTORY_DEFAULTS.printLayoutMode,
      printShuffled:
        typeof parsed.printShuffled === 'boolean'
          ? parsed.printShuffled
          : FACTORY_DEFAULTS.printShuffled,
    };
  } catch {
    return FACTORY_DEFAULTS;
  }
}

function withBaseUrl(assetPath: string): string {
  if (!assetPath || /^https?:\/\//i.test(assetPath) || assetPath.startsWith('data:')) {
    return assetPath;
  }
  const base = import.meta.env.BASE_URL || '/';
  return `${base}${assetPath.replace(/^\/+/, '')}`;
}

const EMPTY_PROGRESS: CourseProgressState = {
  answers: {},
  revealed: {},
  examSubmitted: false,
};

const DEFAULT_SESSION: DersSessionState = {
  selectedCourseId: 'banka-kredi',
  selectedTerm: 'tumu',
  focusFilter: 'tum',
  studyMode: 'soru-cevap',
  isShuffled: false,
  shuffleSeed: 1,
  showAllAnswersInList: false,
  showOnlyCorrectOption: false,
  showQuestionMeta: false,
  indexByScope: {},
};

function loadSavedProgress(): SavedProgressMap {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(STORAGE_DERS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as SavedProgressMap;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function loadSavedSession(): DersSessionState {
  const defaults = loadSavedDefaults();
  const baseSession: DersSessionState = {
    ...DEFAULT_SESSION,
    selectedTerm: defaults.selectedTerm,
    focusFilter: defaults.focusFilter,
    studyMode: defaults.studyMode,
    isShuffled: defaults.isShuffled,
    showAllAnswersInList: defaults.showAllAnswersInList,
    showOnlyCorrectOption: defaults.showOnlyCorrectOption,
    showQuestionMeta: defaults.showQuestionMeta,
  };
  if (typeof window === 'undefined') return baseSession;
  try {
    const raw = localStorage.getItem(STORAGE_DERS_SESSION_KEY);
    if (!raw) return baseSession;
    const parsed = JSON.parse(raw) as Partial<DersSessionState> & { examFilter?: LegacyExamFilter };
    if (!parsed || typeof parsed !== 'object') return baseSession;
    const validCourses: CourseId[] = COURSES.map((c) => c.id);
    const validFocus: FocusFilter[] = ['tum', 'tahmin', 'farkli-yillar', 'yanlislar'];
    const validModes: StudyMode[] = ['soru-cevap', 'liste', 'deneme'];

    let resolvedTerm: TermScope = baseSession.selectedTerm;
    if (parsed.selectedTerm && ALL_VALID_TERMS.includes(parsed.selectedTerm)) {
      resolvedTerm = parsed.selectedTerm;
    } else if (
      parsed.examFilter === 'guz-ara' ||
      parsed.examFilter === 'guz-sonu' ||
      parsed.examFilter === 'yaz-okulu'
    ) {
      resolvedTerm = parsed.examFilter;
    }

    let resolvedFocus: FocusFilter = baseSession.focusFilter;
    if (parsed.focusFilter && validFocus.includes(parsed.focusFilter)) {
      resolvedFocus = parsed.focusFilter;
    } else if (
      parsed.examFilter === 'tahmin' ||
      parsed.examFilter === 'farkli-yillar' ||
      parsed.examFilter === 'yanlislar'
    ) {
      resolvedFocus = parsed.examFilter;
    }

    const resolvedCourseId =
      parsed.selectedCourseId && validCourses.includes(parsed.selectedCourseId)
        ? parsed.selectedCourseId
        : baseSession.selectedCourseId;

    return {
      selectedCourseId: resolvedCourseId,
      selectedTerm: normalizeTermForCourse(resolvedCourseId, resolvedTerm),
      focusFilter: resolvedFocus,
      studyMode:
        parsed.studyMode && validModes.includes(parsed.studyMode)
          ? parsed.studyMode
          : baseSession.studyMode,
      isShuffled:
        typeof parsed.isShuffled === 'boolean' ? parsed.isShuffled : baseSession.isShuffled,
      shuffleSeed: typeof parsed.shuffleSeed === 'number' && parsed.shuffleSeed > 0 ? parsed.shuffleSeed : 1,
      showAllAnswersInList:
        typeof parsed.showAllAnswersInList === 'boolean'
          ? parsed.showAllAnswersInList
          : baseSession.showAllAnswersInList,
      showOnlyCorrectOption:
        typeof parsed.showOnlyCorrectOption === 'boolean'
          ? parsed.showOnlyCorrectOption
          : baseSession.showOnlyCorrectOption,
      showQuestionMeta:
        typeof parsed.showQuestionMeta === 'boolean'
          ? parsed.showQuestionMeta
          : baseSession.showQuestionMeta,
      indexByScope:
        parsed.indexByScope && typeof parsed.indexByScope === 'object' ? parsed.indexByScope : {},
    };
  } catch {
    return baseSession;
  }
}

function seededShuffleArray<T>(items: T[], seed: number): T[] {
  const copy = [...items];
  let s = (seed || 1) >>> 0;
  const nextRand = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(nextRand() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function questionBelongsToGroup(q: QuizQuestion, group: ExamTermGroup): boolean {
  if (q.appearedIn && q.appearedIn.length > 0) {
    return q.appearedIn.some((app) => app.termGroup === group);
  }
  return q.termGroup === group;
}

function questionBelongsToScope(q: QuizQuestion, scope: TermScope): boolean {
  if (scope === 'tumu') return true;
  if (isDgsExamTerm(scope)) {
    return (
      q.examId === scope ||
      (q.appearedIn ? q.appearedIn.some((app) => app.examId === scope) : false)
    );
  }
  if (isDgsCourse(q.courseId)) return false;
  return questionBelongsToGroup(q, scope);
}

const EXAM_TERM_SORT_ORDER: Record<ExamTerm, number> = {
  'yaz-okulu': 20253,
  'guz-sonu': 20252,
  'guz-ara': 20251,
  '2425-yaz-okulu': 20243,
  '2425-guz-sonu': 20242,
  '2425-guz-ara': 20241,
  '2324-yaz-okulu': 20233,
  '2324-guz-sonu': 20232,
  '2324-guz-ara': 20231,
  '2223-yaz-okulu': 20223,
  '2223-guz-sonu': 20222,
  '2223-guz-ara': 20221,
  '2122-yaz-okulu': 20213,
  '2122-guz-sonu': 20212,
  '2122-guz-ara': 20211,
  '2021-yaz-okulu': 20203,
  '2018-dsi-uds': 20181,
  '2009-gys-memur': 20091,
  'dsi-gys-a': 20211,
  '2026-dsi-turetilmis': 20261,
  '2025-dgs': 20259,
  '2024-dgs': 20249,
  '2023-dgs': 20239,
  '2022-dgs': 20229,
  '2021-dgs': 20219,
  '2020-dgs': 20209,
  '2019-dgs': 20199,
  '2018-dgs': 20189,
  '2017-dgs': 20179,
  '2016-dgs': 20169,
  '2015-dgs': 20159,
  '2014-dgs': 20149,
};

const EXAM_ACADEMIC_YEAR_MAP: Record<ExamTerm, string> = {
  'guz-ara': '2025–2026',
  'guz-sonu': '2025–2026',
  'yaz-okulu': '2025–2026',
  '2425-guz-ara': '2024–2025',
  '2425-guz-sonu': '2024–2025',
  '2425-yaz-okulu': '2024–2025',
  '2324-guz-ara': '2023–2024',
  '2324-guz-sonu': '2023–2024',
  '2324-yaz-okulu': '2023–2024',
  '2223-guz-ara': '2022–2023',
  '2223-guz-sonu': '2022–2023',
  '2223-yaz-okulu': '2022–2023',
  '2122-guz-ara': '2021–2022',
  '2122-guz-sonu': '2021–2022',
  '2122-yaz-okulu': '2021–2022',
  '2021-yaz-okulu': '2020–2021',
  '2018-dsi-uds': '2018 DSİ ÜDS',
  '2009-gys-memur': '2009 GYS',
  'dsi-gys-a': '2021 DSİ GYS',
  '2026-dsi-turetilmis': '2026 Türetilmiş',
  '2025-dgs': '2025 DGS',
  '2024-dgs': '2024 DGS',
  '2023-dgs': '2023 DGS',
  '2022-dgs': '2022 DGS',
  '2021-dgs': '2021 DGS',
  '2020-dgs': '2020 DGS',
  '2019-dgs': '2019 DGS',
  '2018-dgs': '2018 DGS',
  '2017-dgs': '2017 DGS',
  '2016-dgs': '2016 DGS',
  '2015-dgs': '2015 DGS',
  '2014-dgs': '2014 DGS',
};

function getAcademicYear(examId: ExamTerm, examLabel: string): string {
  const match = examLabel.match(/\d{4}[–-]\d{4}/);
  if (match) return match[0].replace('-', '–');
  return EXAM_ACADEMIC_YEAR_MAP[examId] || '';
}

function getExamTermSuffix(examLabel: string): string {
  return examLabel.replace(/^(\d{4}[–-]\d{4}|\d{4}\s+DGS)\s*/, '').trim();
}

interface QuestionAppearanceMeta {
  appearances: QuestionAppearance[];
  distinctYears: string[];
  isRepeated: boolean;
  isMultiYear: boolean;
}

function getQuestionAppearanceMeta(q: QuizQuestion): QuestionAppearanceMeta {
  const raw: QuestionAppearance[] =
    q.appearedIn && q.appearedIn.length > 0
      ? q.appearedIn
      : [
          {
            examId: q.examId,
            examLabel: q.examLabel,
            termGroup: q.termGroup || 'guz-ara',
            number: q.number,
          },
        ];

  const appearances = [...raw].sort((a, b) => {
    const aOrder = EXAM_TERM_SORT_ORDER[a.examId] ?? 0;
    const bOrder = EXAM_TERM_SORT_ORDER[b.examId] ?? 0;
    return bOrder - aOrder;
  });

  const yearSet = new Set<string>();
  for (const app of appearances) {
    const year = getAcademicYear(app.examId, app.examLabel);
    if (year) yearSet.add(year);
  }
  const distinctYears = Array.from(yearSet);

  return {
    appearances,
    distinctYears,
    isRepeated: appearances.length > 1,
    isMultiYear: distinctYears.length > 1,
  };
}

function loadActiveAccessGroup(): CourseAccessGroupId | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = sessionStorage.getItem(STORAGE_DERS_ACTIVE_GROUP_KEY);
    if (
      raw === 'aof' ||
      raw === 'dsi' ||
      raw === 'osym' ||
      raw === 'dr-mac' ||
      raw === 'dr-mac-2' ||
      raw === 'sayac'
    ) {
      return raw;
    }
    return null;
  } catch {
    return null;
  }
}

function saveActiveAccessGroup(groupId: CourseAccessGroupId | null) {
  try {
    if (!groupId) {
      sessionStorage.removeItem(STORAGE_DERS_ACTIVE_GROUP_KEY);
    } else {
      sessionStorage.setItem(STORAGE_DERS_ACTIVE_GROUP_KEY, groupId);
    }
  } catch {
    // ignore storage errors
  }
}

function loadDersTabUnlocked(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return sessionStorage.getItem(STORAGE_DERS_TAB_UNLOCKED_KEY) === '1';
  } catch {
    return false;
  }
}

function saveDersTabUnlocked(unlocked: boolean) {
  try {
    if (unlocked) {
      sessionStorage.setItem(STORAGE_DERS_TAB_UNLOCKED_KEY, '1');
    } else {
      sessionStorage.removeItem(STORAGE_DERS_TAB_UNLOCKED_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

function getExamCountdown(
  now: Date,
  startYmd: [number, number, number],
  endYmd: [number, number, number] = startYmd
): {
  status: 'upcoming' | 'exam-day' | 'passed';
  daysLeft: number;
} {
  let todayUtcMs: number;
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Europe/Istanbul',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(now);
    const y = Number(parts.find((p) => p.type === 'year')?.value);
    const m = Number(parts.find((p) => p.type === 'month')?.value);
    const d = Number(parts.find((p) => p.type === 'day')?.value);
    todayUtcMs =
      Number.isFinite(y) && Number.isFinite(m) && Number.isFinite(d)
        ? Date.UTC(y, m - 1, d)
        : Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  } catch {
    todayUtcMs = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  }
  const examStartMs = Date.UTC(startYmd[0], startYmd[1] - 1, startYmd[2]);
  const examEndMs = Date.UTC(endYmd[0], endYmd[1] - 1, endYmd[2]);
  const dayMs = 86_400_000;

  if (todayUtcMs < examStartMs) {
    return {
      status: 'upcoming',
      daysLeft: Math.round((examStartMs - todayUtcMs) / dayMs),
    };
  }
  if (todayUtcMs <= examEndMs) {
    return { status: 'exam-day', daysLeft: 0 };
  }
  return { status: 'passed', daysLeft: 0 };
}

export function DersTab({ isActive = true, onExitDers }: DersTabProps) {
  const [isDersUnlocked, setIsDersUnlocked] = useState<boolean>(() => loadDersTabUnlocked());
  const [dersPinInput, setDersPinInput] = useState<string>('');
  const [showDersPin, setShowDersPin] = useState<boolean>(false);
  const [dersPinError, setDersPinError] = useState<string | null>(null);
  const dersPinInputRef = useRef<HTMLInputElement | null>(null);

  const [activeAccessGroup, setActiveAccessGroup] = useState<CourseAccessGroupId | null>(() =>
    loadActiveAccessGroup()
  );
  const [kindleTheme, setKindleTheme] = useState<KindleTheme>(() => loadKindleTheme());
  const [selectedGateGroup, setSelectedGateGroup] = useState<CourseAccessGroupId | null>(null);
  const [pinInput, setPinInput] = useState<string>('');
  const [showPin, setShowPin] = useState<boolean>(false);
  const [pinError, setPinError] = useState<string | null>(null);
  const [countdownNow, setCountdownNow] = useState<Date>(() => new Date());
  const pinInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isActive && !isDersUnlocked) {
      window.requestAnimationFrame(() => {
        dersPinInputRef.current?.focus();
      });
    }
  }, [isActive, isDersUnlocked]);

  useEffect(() => {
    if (activeAccessGroup) return;
    setCountdownNow(new Date());
    const timer = window.setInterval(() => setCountdownNow(new Date()), 60_000);
    return () => window.clearInterval(timer);
  }, [activeAccessGroup]);

  const examCountdowns = useMemo(
    () => [
      {
        id: 'aof-final',
        title: 'AÖF Final',
        dateLabel: '16–17 Ocak 2027',
        ...getExamCountdown(countdownNow, [2027, 1, 16], [2027, 1, 17]),
      },
      {
        id: 'osym',
        title: 'ÖSYM',
        dateLabel: '18 Temmuz 2027',
        ...getExamCountdown(countdownNow, [2027, 7, 18]),
      },
    ],
    [countdownNow]
  );

  const cycleKindleTheme = useCallback(() => {
    setKindleTheme((prev) => {
      const next: KindleTheme = prev === 'paper' ? 'sepia' : prev === 'sepia' ? 'night' : 'paper';
      saveKindleTheme(next);
      return next;
    });
  }, []);

  const activeGateConfig = selectedGateGroup ? getAccessGroupConfig(selectedGateGroup) : null;

  const handleSelectGateGroup = (groupId: CourseAccessGroupId) => {
    const config = getAccessGroupConfig(groupId);
    if (!config.passcode) {
      setActiveAccessGroup(config.id);
      saveActiveAccessGroup(config.id);
      setSelectedGateGroup(null);
      setPinInput('');
      setPinError(null);
      return;
    }
    setSelectedGateGroup(groupId);
    setPinInput('');
    setPinError(null);
    window.requestAnimationFrame(() => {
      pinInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      pinInputRef.current?.focus();
    });
  };

  const handleUnlockSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedGateGroup) {
      setPinError('Lütfen önce bir kategori seçin.');
      return;
    }
    const config = getAccessGroupConfig(selectedGateGroup);
    if (!config.passcode || pinInput.trim() === config.passcode) {
      setActiveAccessGroup(config.id);
      saveActiveAccessGroup(config.id);
      setPinInput('');
      setPinError(null);
      return;
    }
    setPinError(`${config.title} için hatalı şifre. Lütfen tekrar deneyin.`);
  };

  const handleLock = () => {
    setActiveAccessGroup(null);
    setSelectedGateGroup(null);
    setPinInput('');
    setPinError(null);
    saveActiveAccessGroup(null);
  };

  const handleDersTabUnlockSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (dersPinInput.trim() === SHARED_PASSCODE) {
      setIsDersUnlocked(true);
      saveDersTabUnlocked(true);
      setDersPinInput('');
      setDersPinError(null);
      return;
    }
    setDersPinError('Hatalı şifre. Lütfen tekrar deneyin.');
  };

  const handleLockDersTab = () => {
    setIsDersUnlocked(false);
    saveDersTabUnlocked(false);
    setActiveAccessGroup(null);
    saveActiveAccessGroup(null);
    setSelectedGateGroup(null);
    setDersPinInput('');
    setDersPinError(null);
  };

  const KindleThemeIcon =
    kindleTheme === 'paper' ? Sun : kindleTheme === 'sepia' ? ScrollText : Moon;

  if (!isDersUnlocked) {
    return (
      <div
        className="kindle-reader h-full w-full overflow-hidden flex flex-col"
        data-kindle-theme={kindleTheme}
      >
        <header className="shrink-0 kindle-bar pt-safe border-b px-3 sm:px-5 min-h-13 flex items-center justify-between gap-2.5">
          {onExitDers ? (
            <button
              type="button"
              onClick={onExitDers}
              aria-label="Haber ekranına dön"
              title="Haber ekranına dön"
              className="min-h-[40px] px-3.5 rounded-xl border kindle-btn-secondary text-sm font-semibold inline-flex items-center gap-1.5 transition-colors shrink-0 cursor-pointer"
            >
              <Newspaper className="w-4 h-4 shrink-0" />
              <span>Haberler</span>
            </button>
          ) : (
            <div className="w-10" />
          )}

          <div className="flex items-center gap-2 min-w-0">
            <Lock className="w-4 h-4 shrink-0 opacity-80" />
            <span className="font-serif text-base font-bold tracking-tight truncate">
              Ders Kütüphanesi
            </span>
          </div>

          <button
            type="button"
            onClick={cycleKindleTheme}
            title="Okuma temasını değiştir (Kağıt · Sepya · Gece)"
            className="min-h-[40px] px-3.5 rounded-xl border kindle-btn-secondary text-sm font-semibold inline-flex items-center gap-1.5 transition-colors shrink-0 cursor-pointer"
          >
            <KindleThemeIcon className="w-4 h-4 shrink-0" />
            <span>{KINDLE_THEME_LABELS[kindleTheme]}</span>
          </button>
        </header>

        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain flex flex-col items-center p-4 sm:p-6 pb-safe">
          <section className="w-full max-w-sm my-auto shrink-0 kindle-page rounded-2xl border p-5 sm:p-6 space-y-4">
            <div className="text-center space-y-1.5">
              <div className="w-11 h-11 rounded-full kindle-surface border mx-auto flex items-center justify-center">
                <Lock className="w-5 h-5 opacity-80" />
              </div>
              <h1 className="font-serif text-xl font-bold text-slate-900">
                Dersler Giriş
              </h1>
              <p className="font-serif text-xs sm:text-sm text-slate-600">
                Devam etmek için ders sekmesi şifresini girin.
              </p>
            </div>

            <form onSubmit={handleDersTabUnlockSubmit} className="space-y-3">
              <div className="relative">
                <label htmlFor="ders-tab-passcode-input" className="sr-only">
                  Ders sekmesi şifresi
                </label>
                <input
                  ref={dersPinInputRef}
                  id="ders-tab-passcode-input"
                  type={showDersPin ? 'text' : 'password'}
                  inputMode="numeric"
                  autoComplete="off"
                  value={dersPinInput}
                  onChange={(e) => {
                    setDersPinInput(e.target.value);
                    if (dersPinError) setDersPinError(null);
                  }}
                  placeholder="Şifreyi girin"
                  className="w-full min-h-[46px] pl-4 pr-12 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-slate-900 font-mono text-base tracking-widest focus:outline-none focus:ring-2 focus:ring-slate-800"
                />
                <button
                  type="button"
                  onClick={() => setShowDersPin((prev) => !prev)}
                  aria-label={showDersPin ? 'Şifreyi gizle' : 'Şifreyi göster'}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg flex items-center justify-center text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  {showDersPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {dersPinError && (
                <p
                  role="alert"
                  className="text-xs sm:text-sm font-medium text-rose-800 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2"
                >
                  {dersPinError}
                </p>
              )}

              <button
                type="submit"
                className="w-full min-h-[46px] px-5 py-2.5 rounded-xl border kindle-btn-primary text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <KeyRound className="w-4 h-4" />
                <span>Giriş Yap</span>
              </button>
            </form>
          </section>
        </div>
      </div>
    );
  }

  if (!activeAccessGroup) {
    return (
      <div
        className="kindle-reader h-full w-full overflow-hidden flex flex-col"
        data-kindle-theme={kindleTheme}
      >
        {/* Fixed Kindle Library Top Bar */}
        <header className="shrink-0 kindle-bar pt-safe border-b px-3 sm:px-5 min-h-13 flex items-center justify-between gap-2.5">
          {onExitDers ? (
            <button
              type="button"
              onClick={onExitDers}
              aria-label="Haber ekranına dön"
              title="Haber ekranına dön"
              className="min-h-[40px] px-3.5 rounded-xl border kindle-btn-secondary text-sm font-semibold inline-flex items-center gap-1.5 transition-colors shrink-0 cursor-pointer"
            >
              <Newspaper className="w-4 h-4 shrink-0" />
              <span>Haberler</span>
            </button>
          ) : (
            <div className="w-10" />
          )}

          <div className="flex items-center gap-2 min-w-0">
            <BookOpen className="w-4 h-4 shrink-0 opacity-80" />
            <span className="font-serif text-base font-bold tracking-tight truncate">
              Ders Kütüphanesi
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleLockDersTab}
              aria-label="Ders sekmesini kilitle"
              title="Ders sekmesini kilitle"
              className="min-h-[40px] w-10 rounded-xl border kindle-btn-secondary inline-flex items-center justify-center transition-colors shrink-0 cursor-pointer"
            >
              <Lock className="w-4 h-4 shrink-0" />
            </button>
            <button
              type="button"
              onClick={cycleKindleTheme}
              title="Okuma temasını değiştir (Kağıt · Sepya · Gece)"
              className="min-h-[40px] px-3 sm:px-3.5 rounded-xl border kindle-btn-secondary text-sm font-semibold inline-flex items-center gap-1.5 transition-colors shrink-0 cursor-pointer"
            >
              <KindleThemeIcon className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">{KINDLE_THEME_LABELS[kindleTheme]}</span>
            </button>
          </div>
        </header>

        {/* Safe Centered Kindle Book Cover Stage (never clips top on mobile) */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain flex flex-col items-center p-3 sm:p-6 pb-safe">
          <section className="w-full max-w-2xl my-auto shrink-0 kindle-page rounded-2xl border p-4 sm:p-6 space-y-3.5 sm:space-y-4">
            {/* Exam Countdown Row: AÖF Final (16–17 Ocak 2027) & ÖSYM (18 Temmuz 2027) */}
            <div className="grid grid-cols-2 gap-2 sm:gap-3">
              {examCountdowns.map((exam) => (
                <div
                  key={exam.id}
                  className="kindle-surface rounded-xl border px-3 sm:px-3.5 py-2.5 flex items-center justify-between gap-2 min-w-0"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                      <p className="font-serif text-xs sm:text-sm font-bold text-slate-900 leading-tight truncate">
                        {exam.title}
                      </p>
                    </div>
                    <p className="text-[11px] font-mono text-slate-600 mt-0.5 truncate">
                      {exam.dateLabel}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    {exam.status === 'upcoming' ? (
                      <div className="flex flex-col items-end leading-none">
                        <span className="font-serif text-xl sm:text-2xl font-bold tabular-nums text-slate-900">
                          {exam.daysLeft}
                        </span>
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-600 mt-0.5">
                          gün
                        </span>
                      </div>
                    ) : exam.status === 'exam-day' ? (
                      <span className="font-serif text-xs sm:text-sm font-bold text-slate-900">
                        Bugün!
                      </span>
                    ) : (
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        Bitti
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="text-center space-y-1 pb-3 border-b border-slate-200">
              <p className="text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.2em] text-slate-500">
                KİTAP OKUMA &amp; ÇALIŞMA MODU
              </p>
              <h1 className="font-serif text-xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                Dersler
              </h1>
              <p className="font-serif text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
                Çalışmak istediğiniz kitaplığı seçin.
              </p>
            </div>

            {/* Tactile Kindle Chapter Cards */}
            <div className="space-y-2">
              <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-widest text-slate-500">
                Kitaplık Seçin
              </p>
              <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5">
                {COURSE_ACCESS_GROUPS.map((group, idx) => {
                  const isSelected = selectedGateGroup === group.id;
                  const requiresPasscode = Boolean(group.passcode);
                  const isFullWidthLast =
                    COURSE_ACCESS_GROUPS.length % 2 === 1 && idx === COURSE_ACCESS_GROUPS.length - 1;
                  return (
                    <button
                      key={group.id}
                      type="button"
                      onClick={() => handleSelectGateGroup(group.id)}
                      className={`min-h-[56px] sm:min-h-[68px] rounded-xl border px-3.5 sm:px-4 py-2.5 sm:py-3 transition-colors flex items-center justify-between gap-2 text-left cursor-pointer ${
                        isFullWidthLast ? 'col-span-2' : ''
                      } ${
                        isSelected
                          ? 'kindle-btn-active border-2'
                          : 'kindle-btn-secondary border hover:bg-slate-100'
                      }`}
                    >
                      <div className="min-w-0">
                        <span className="block font-serif text-base sm:text-xl font-bold leading-tight">
                          {group.title}
                        </span>
                        <span
                          className={`block text-[11px] sm:text-xs mt-0.5 ${
                            isSelected ? 'opacity-80' : 'text-slate-500'
                          }`}
                        >
                          {requiresPasscode ? 'Şifreli Giriş' : 'Doğrudan Aç'}
                        </span>
                      </div>
                      <span
                        className={`w-8 h-8 rounded-full border flex items-center justify-center shrink-0 ${
                          isSelected
                            ? 'border-current/30 bg-white/15'
                            : 'border-slate-300 bg-slate-100 text-slate-600'
                        }`}
                      >
                        {isSelected ? (
                          <Check className="w-4 h-4" />
                        ) : requiresPasscode ? (
                          <Lock className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronRight className="w-4 h-4" />
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Passcode Form */}
            {activeGateConfig ? (
              <form
                onSubmit={handleUnlockSubmit}
                className="pt-5 border-t border-slate-200 space-y-4"
              >
                <div className="space-y-2">
                  <label
                    htmlFor="ders-passcode-input"
                    className="block font-serif text-sm sm:text-base font-semibold text-slate-800"
                  >
                    {activeGateConfig.title} Giriş Şifresi
                  </label>
                  <div className="relative">
                    <input
                      ref={pinInputRef}
                      id="ders-passcode-input"
                      type={showPin ? 'text' : 'password'}
                      inputMode="numeric"
                      autoComplete="off"
                      value={pinInput}
                      onChange={(e) => {
                        setPinInput(e.target.value);
                        if (pinError) setPinError(null);
                      }}
                      placeholder={`${activeGateConfig.title} şifresini girin`}
                      className="w-full min-h-[46px] pl-4 pr-12 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-slate-900 font-mono text-base tracking-widest focus:outline-none focus:ring-2 focus:ring-slate-800"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPin((prev) => !prev)}
                      aria-label={showPin ? 'Şifreyi gizle' : 'Şifreyi göster'}
                      className="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg flex items-center justify-center text-slate-600 hover:bg-slate-100 cursor-pointer"
                    >
                      {showPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {pinError && (
                  <p
                    role="alert"
                    className="text-sm font-medium text-rose-800 bg-rose-50 border border-rose-200 rounded-xl px-4 py-2.5"
                  >
                    {pinError}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full min-h-[48px] px-5 py-2.5 rounded-xl border kindle-btn-primary text-sm sm:text-base font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <KeyRound className="w-4 h-4" />
                  <span>{activeGateConfig.title} · Kitaplığı Aç</span>
                </button>
              </form>
            ) : (
              <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-5 py-4 text-center">
                <p className="font-serif text-sm text-slate-600">
                  Başlamak için yukarıdan <strong className="text-slate-900">Dr.Mac1</strong>,{' '}
                  <strong className="text-slate-900">Dr.Mac2</strong>,{' '}
                  <strong className="text-slate-900">AÖF</strong>,{' '}
                  <strong className="text-slate-900">ÖSYM</strong>,{' '}
                  <strong className="text-slate-900">DSİ</strong> veya{' '}
                  <strong className="text-slate-900">Sayaç</strong> kartını seçin.
                </p>
              </div>
            )}
          </section>
        </div>

        {/* Quiet Book Page Footer */}
        <footer className="shrink-0 kindle-bar border-t px-4 py-2.5 text-center text-xs font-serif text-slate-500 pb-safe">
          Göz yormayan e-kitap okuma düzeni · {KINDLE_THEME_LABELS[kindleTheme]}
        </footer>
      </div>
    );
  }

  if (activeAccessGroup === 'dr-mac' || activeAccessGroup === 'dr-mac-2') {
    if (!isActive) return null;
    return (
      <DrMacVocabStudio
        key={activeAccessGroup}
        variant={activeAccessGroup}
        onLock={handleLock}
        onExitDers={onExitDers}
        kindleTheme={kindleTheme}
        onCycleKindleTheme={cycleKindleTheme}
      />
    );
  }

  if (activeAccessGroup === 'sayac') {
    if (!isActive) return null;
    return (
      <SayacNameStudio
        onLock={handleLock}
        onExitDers={onExitDers}
        kindleTheme={kindleTheme}
        onCycleKindleTheme={cycleKindleTheme}
      />
    );
  }

  return (
    <DersTabContent
      key={activeAccessGroup}
      isActive={isActive}
      activeAccessGroup={activeAccessGroup}
      onLock={handleLock}
      onExitDers={onExitDers}
      kindleTheme={kindleTheme}
      onCycleKindleTheme={cycleKindleTheme}
    />
  );
}

interface DersTabContentProps {
  isActive: boolean;
  activeAccessGroup: CourseAccessGroupId;
  onLock: () => void;
  onExitDers?: () => void;
  kindleTheme: KindleTheme;
  onCycleKindleTheme: () => void;
}

function DersTabContent({
  isActive,
  activeAccessGroup,
  onLock,
  onExitDers,
  kindleTheme,
  onCycleKindleTheme,
}: DersTabContentProps) {
  const activeGroupConfig = getAccessGroupConfig(activeAccessGroup);

  const visibleDepartments = useMemo(
    () => DEPARTMENTS.filter((dept) => activeGroupConfig.departmentIds.includes(dept.id)),
    [activeGroupConfig.departmentIds]
  );

  const unlockedCourses = useMemo(
    () => COURSES.filter((c) => activeGroupConfig.departmentIds.includes(c.departmentId)),
    [activeGroupConfig.departmentIds]
  );

  const [session, setSession] = useState<DersSessionState>(() => {
    const base = loadSavedSession();
    if (getAccessGroupForCourse(base.selectedCourseId) !== activeAccessGroup) {
      const fallbackCourseId = activeGroupConfig.defaultCourseId;
      return {
        ...base,
        selectedCourseId: fallbackCourseId,
        selectedTerm: normalizeTermForCourse(fallbackCourseId, base.selectedTerm),
      };
    }
    return base;
  });

  const {
    selectedCourseId,
    selectedTerm,
    focusFilter,
    studyMode,
    isShuffled,
    shuffleSeed,
    showAllAnswersInList,
    showOnlyCorrectOption,
    showQuestionMeta,
    indexByScope,
  } = session;
  const scopeKey = `${selectedCourseId}:${selectedTerm}:${focusFilter}`;
  const rawCurrentIndex = indexByScope[scopeKey] ?? 0;

  const [savedDefaults, setSavedDefaults] = useState<DersDefaultSettings>(() => loadSavedDefaults());
  const [hasCustomDefaults, setHasCustomDefaults] = useState<boolean>(() => hasStoredDefaults());
  const [showSettingsPanel, setShowSettingsPanel] = useState<boolean>(false);
  const [defaultsFeedback, setDefaultsFeedback] = useState<string | null>(null);
  const [openDepartmentId, setOpenDepartmentId] = useState<string | null>(null);
  const departmentSelectorRef = useRef<HTMLDivElement | null>(null);
  const [confirmReset, setConfirmReset] = useState<boolean>(false);
  const [selectedTopic, setSelectedTopic] = useState<string>('tumu');
  const [dsiGuideTab, setDsiGuideTab] = useState<
    'kitapciklar' | 'soru-turet' | 'deneme' | 'dagilim' | null
  >(null);
  const [osymGuideTab, setOsymGuideTab] = useState<OsymGuideTabId | null>(null);
  const [requestedHistoricalTopic, setRequestedHistoricalTopic] = useState<{
    topicTitle: string;
    nonce: number;
  } | null>(null);
  const [mockExamLaunchNonce, setMockExamLaunchNonce] = useState<number>(0);
  const [dsi2026BankQuestions, setDsi2026BankQuestions] = useState<QuizQuestion[]>([]);
  const [dsi2026BankLoading, setDsi2026BankLoading] = useState<boolean>(false);
  const [courseVectorStore, setCourseVectorStore] = useState<CourseVectorStore | null>(null);
  const [courseVectorLoading, setCourseVectorLoading] = useState<boolean>(false);
  const [courseVectorError, setCourseVectorError] = useState<string | null>(null);
  const [showVectorExplorer, setShowVectorExplorer] = useState<boolean>(false);
  const [activeDsiYears, setActiveDsiYears] = useState<DsiExamYearKey[]>(() =>
    loadSavedDsiActiveYears()
  );
  const questionWorkspaceRef = useRef<HTMLDivElement | null>(null);
  const questionPageScrollRef = useRef<HTMLDivElement | null>(null);
  const listScrollRef = useRef<HTMLDivElement | null>(null);
  const [showMobileMap, setShowMobileMap] = useState<boolean>(false);
  const [predictionLimit, setPredictionLimit] = useState<20 | 40 | 60>(
    () => loadSavedDefaults().predictionLimit
  );
  const [showPrintModal, setShowPrintModal] = useState<boolean>(false);
  const [customPrintOverride, setCustomPrintOverride] = useState<{
    title: string;
    questions: QuizQuestion[];
  } | null>(null);
  const [printTerm, setPrintTerm] = useState<TermScope>(() => loadSavedDefaults().selectedTerm);
  const [printScope, setPrintScope] = useState<PrintScope>('aktif-ders-donem');
  const [printAnswerMode, setPrintAnswerMode] = useState<PrintAnswerMode>(
    () => loadSavedDefaults().printAnswerMode
  );
  const [printDensity, setPrintDensity] = useState<PrintDensity>(
    () => loadSavedDefaults().printDensity
  );
  const [printLayoutMode, setPrintLayoutMode] = useState<PrintLayoutMode>(
    () => loadSavedDefaults().printLayoutMode
  );
  const [printShuffled, setPrintShuffled] = useState<boolean>(
    () => loadSavedDefaults().printShuffled
  );
  const [printShuffleSeed, setPrintShuffleSeed] = useState<number>(1);
  const [printSinglePageOnly, setPrintSinglePageOnly] = useState<number | null>(null);
  const [oneOffPrintPage, setOneOffPrintPage] = useState<number | null>(null);
  const [printNotice, setPrintNotice] = useState<string | null>(null);

  const activeCourseHasVector = hasCourseVectorStore(selectedCourseId);

  useEffect(() => {
    setShowVectorExplorer(false);
    if (!hasCourseVectorStore(selectedCourseId)) {
      setCourseVectorStore(null);
      setCourseVectorLoading(false);
      setCourseVectorError(null);
      return;
    }
    let cancelled = false;
    setCourseVectorLoading(true);
    setCourseVectorError(null);
    loadCourseVectorStore(selectedCourseId)
      .then((store) => {
        if (!cancelled) {
          setCourseVectorStore(store);
          setCourseVectorLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setCourseVectorStore(null);
          setCourseVectorLoading(false);
          setCourseVectorError(
            err instanceof Error ? err.message : 'Ders kitabı vektör verisi yüklenemedi.'
          );
        }
      });
    return () => {
      cancelled = true;
    };
  }, [selectedCourseId]);

  useEffect(() => {
    if (!openDepartmentId) return;
    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node | null;
      if (departmentSelectorRef.current && target && !departmentSelectorRef.current.contains(target)) {
        setOpenDepartmentId(null);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenDepartmentId(null);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [openDepartmentId]);

  const [progressByCourse, setProgressByCourse] = useState<SavedProgressMap>(() =>
    loadSavedProgress()
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_DERS_KEY, JSON.stringify(progressByCourse));
    } catch {
      // ignore storage quota errors
    }
  }, [progressByCourse]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_DERS_SESSION_KEY, JSON.stringify(session));
    } catch {
      // ignore storage quota errors
    }
  }, [session]);

  const setStudyMode = useCallback((nextMode: StudyMode) => {
    setSession((prev) => ({ ...prev, studyMode: nextMode }));
  }, []);

  const setShowAllAnswersInList = useCallback(
    (updater: boolean | ((prev: boolean) => boolean)) => {
      setSession((prev) => ({
        ...prev,
        showAllAnswersInList:
          typeof updater === 'function' ? updater(prev.showAllAnswersInList) : updater,
      }));
    },
    []
  );

  const handleToggleOnlyCorrectOption = useCallback(() => {
    setSession((prev) => ({
      ...prev,
      showOnlyCorrectOption: !prev.showOnlyCorrectOption,
    }));
  }, []);

  const handleToggleQuestionMeta = useCallback(() => {
    setSession((prev) => ({
      ...prev,
      showQuestionMeta: !prev.showQuestionMeta,
    }));
  }, []);

  const setCurrentIndex = useCallback(
    (updater: number | ((idx: number) => number)) => {
      setSession((prev) => {
        const key = `${prev.selectedCourseId}:${prev.selectedTerm}:${prev.focusFilter}`;
        const prevIdx = prev.indexByScope[key] ?? 0;
        const nextIdx = typeof updater === 'function' ? updater(prevIdx) : updater;
        if (nextIdx === prevIdx) return prev;
        return {
          ...prev,
          indexByScope: {
            ...prev.indexByScope,
            [key]: Math.max(0, nextIdx),
          },
        };
      });
    },
    []
  );

  const activeCourse = useMemo(
    () => COURSES.find((c) => c.id === selectedCourseId) || COURSES[0],
    [selectedCourseId]
  );

  const activeCourseStats = COURSE_DUPLICATE_STATS[selectedCourseId];

  useEffect(() => {
    try {
      localStorage.setItem(DSI_ACTIVE_YEARS_STORAGE_KEY, JSON.stringify(activeDsiYears));
    } catch {
      // ignore storage quota errors
    }
  }, [activeDsiYears]);

  useEffect(() => {
    if (selectedCourseId !== 'dsi-teknikerlik' || dsi2026BankQuestions.length > 0) return;
    let cancelled = false;
    setDsi2026BankLoading(true);
    loadDsi2026Bank()
      .then((bank) => {
        if (!cancelled) {
          setDsi2026BankQuestions(mapDsi2026BankToQuizQuestions(bank));
        }
      })
      .catch(() => {
        // Keep past questions operational even if bank fetch fails
      })
      .finally(() => {
        if (!cancelled) setDsi2026BankLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedCourseId, dsi2026BankQuestions.length]);

  const pastDsiQuestions = useMemo(() => ALL_COURSE_QUESTIONS['dsi-teknikerlik'] || [], []);

  const courseQuestions = useMemo(() => {
    if (selectedCourseId === 'dsi-teknikerlik') {
      return [...dsi2026BankQuestions, ...pastDsiQuestions];
    }
    return ALL_COURSE_QUESTIONS[selectedCourseId] || [];
  }, [selectedCourseId, dsi2026BankQuestions, pastDsiQuestions]);

  const dsiYearCounts = useMemo<Record<DsiExamYearKey, number>>(() => {
    const counts: Record<DsiExamYearKey, number> = {
      '2026': dsi2026BankQuestions.length,
      '2021': 0,
      '2018': 0,
      '2009': 0,
    };
    for (const q of pastDsiQuestions) {
      if (q.examId === 'dsi-gys-a') counts['2021']++;
      else if (q.examId === '2018-dsi-uds') counts['2018']++;
      else if (q.examId === '2009-gys-memur') counts['2009']++;
    }
    return counts;
  }, [dsi2026BankQuestions.length, pastDsiQuestions]);

  const handleToggleDsiYear = useCallback(
    (year: DsiExamYearKey) => {
      setActiveDsiYears((prev) =>
        prev.includes(year) ? prev.filter((y) => y !== year) : [...prev, year]
      );
      setCurrentIndex(0);
    },
    [setCurrentIndex]
  );

  const handleApplyDsiYearsPreset = useCallback(
    (years: DsiExamYearKey[], scrollToQuestions = false) => {
      setActiveDsiYears(years);
      setSelectedTopic('tumu');
      setCurrentIndex(0);
      if (scrollToQuestions) {
        window.requestAnimationFrame(() => {
          questionWorkspaceRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      }
    },
    [setCurrentIndex]
  );

  const courseState = useMemo<CourseProgressState>(
    () => progressByCourse[selectedCourseId] || EMPTY_PROGRESS,
    [progressByCourse, selectedCourseId]
  );

  const termGroupCounts = useMemo<Record<ExamTermGroup, number>>(() => {
    const counts: Record<ExamTermGroup, number> = {
      'guz-ara': 0,
      'guz-sonu': 0,
      'yaz-okulu': 0,
    };
    if (isDgsCourse(selectedCourseId)) return counts;
    for (const q of courseQuestions) {
      if (questionBelongsToGroup(q, 'guz-ara')) counts['guz-ara']++;
      if (questionBelongsToGroup(q, 'guz-sonu')) counts['guz-sonu']++;
      if (questionBelongsToGroup(q, 'yaz-okulu')) counts['yaz-okulu']++;
    }
    return counts;
  }, [courseQuestions, selectedCourseId]);

  const dgsTermCounts = useMemo<Record<DgsExamTerm, number>>(() => {
    const counts: Record<DgsExamTerm, number> = {
      '2025-dgs': 0,
      '2024-dgs': 0,
      '2023-dgs': 0,
      '2022-dgs': 0,
      '2021-dgs': 0,
      '2020-dgs': 0,
      '2019-dgs': 0,
      '2018-dgs': 0,
      '2017-dgs': 0,
      '2016-dgs': 0,
      '2015-dgs': 0,
      '2014-dgs': 0,
    };
    if (!isDgsCourse(selectedCourseId)) return counts;
    for (const q of courseQuestions) {
      if (q.examId in counts) {
        counts[q.examId as DgsExamTerm]++;
      }
    }
    return counts;
  }, [courseQuestions, selectedCourseId]);

  const termQuestions = useMemo(() => {
    if (selectedCourseId === 'dsi-teknikerlik') {
      if (activeDsiYears.length === 0) return [];
      const activeExamIds = new Set<ExamTerm>(
        DSI_YEAR_CONFIG.filter((item) => activeDsiYears.includes(item.key)).map(
          (item) => item.examId
        )
      );
      return courseQuestions.filter((q) => activeExamIds.has(q.examId));
    }
    if (selectedTerm === 'tumu') return courseQuestions;
    return courseQuestions.filter((q) => questionBelongsToScope(q, selectedTerm));
  }, [selectedCourseId, activeDsiYears, courseQuestions, selectedTerm]);

  const wrongQuestionIds = useMemo(() => {
    const set = new Set<string>();
    for (const q of termQuestions) {
      const picked = courseState.answers[q.id];
      if (picked && picked !== q.correctAnswer) {
        set.add(q.id);
      }
    }
    return set;
  }, [termQuestions, courseState.answers]);

  const multiYearQuestions = useMemo(
    () => termQuestions.filter((q) => getQuestionAppearanceMeta(q).isMultiYear),
    [termQuestions]
  );

  const multiYearQuestionsCount = multiYearQuestions.length;

  const coursePrediction = useMemo(
    () =>
      buildCoursePredictionSummary(
        selectedCourseId,
        courseQuestions,
        selectedTerm === 'tumu' ? undefined : selectedTerm
      ),
    [selectedCourseId, courseQuestions, selectedTerm]
  );

  const predictionMap = useMemo(() => {
    const map = new Map<string, PredictedQuestionAnalysis>();
    for (const item of coursePrediction.rankedQuestions) {
      map.set(item.question.id, item);
    }
    return map;
  }, [coursePrediction]);

  const predictedQuestions = useMemo(
    () => coursePrediction.rankedQuestions.slice(0, predictionLimit).map((item) => item.question),
    [coursePrediction, predictionLimit]
  );

  const dsiTopicStats = useMemo(() => {
    if (selectedCourseId !== 'dsi-teknikerlik') return [];
    const total2021 = pastDsiQuestions.filter((q) => q.examId === 'dsi-gys-a').length || 50;
    const total2018 = pastDsiQuestions.filter((q) => q.examId === '2018-dsi-uds').length || 50;
    const total2009 = pastDsiQuestions.filter((q) => q.examId === '2009-gys-memur').length || 80;
    const grandTotal = pastDsiQuestions.length || 180;

    return DSI_TOPICS.map((topic) => {
      const matching = pastDsiQuestions.filter((q) => q.topic === topic.title);
      const y2021 = matching.filter((q) => q.examId === 'dsi-gys-a').length;
      const y2018 = matching.filter((q) => q.examId === '2018-dsi-uds').length;
      const y2009 = matching.filter((q) => q.examId === '2009-gys-memur').length;
      const total = matching.length;
      const recentTotal = y2021 + y2018;
      return {
        topic,
        y2021,
        y2018,
        y2009,
        total,
        recentTotal,
        pct2021: Math.round((y2021 / total2021) * 100),
        pct2018: Math.round((y2018 / total2018) * 100),
        pct2009: Math.round((y2009 / total2009) * 100),
        pctTotal: Math.round((total / grandTotal) * 100),
        pctRecent: Math.round((recentTotal / (total2021 + total2018)) * 100),
      };
    });
  }, [selectedCourseId, pastDsiQuestions]);

  const filteredQuestions = useMemo<QuizQuestion[]>(() => {
    let list = termQuestions;
    if (focusFilter === 'yanlislar') {
      list = termQuestions.filter((q) => wrongQuestionIds.has(q.id));
    } else if (focusFilter === 'tahmin') {
      list = predictedQuestions;
    } else if (focusFilter === 'farkli-yillar') {
      list = multiYearQuestions;
    }
    if (selectedCourseId === 'dsi-teknikerlik' && selectedTopic !== 'tumu') {
      list = list.filter((q) => q.topic === selectedTopic);
    }
    if (isShuffled) {
      return seededShuffleArray(list, shuffleSeed);
    }
    return list;
  }, [
    termQuestions,
    focusFilter,
    wrongQuestionIds,
    predictedQuestions,
    multiYearQuestions,
    selectedCourseId,
    selectedTopic,
    isShuffled,
    shuffleSeed,
  ]);

  const currentIndex =
    filteredQuestions.length === 0
      ? 0
      : Math.min(Math.max(0, rawCurrentIndex), filteredQuestions.length - 1);

  const currentQuestion = filteredQuestions[currentIndex] || null;

  const updateCourseProgress = useCallback(
    (updater: (prev: CourseProgressState) => CourseProgressState) => {
      setProgressByCourse((prev) => {
        const current = prev[selectedCourseId] || EMPTY_PROGRESS;
        return {
          ...prev,
          [selectedCourseId]: updater(current),
        };
      });
    },
    [selectedCourseId]
  );

  const handleSaveAsDefaults = useCallback(() => {
    const nextDefaults: DersDefaultSettings = {
      selectedTerm,
      focusFilter,
      studyMode,
      isShuffled,
      showAllAnswersInList,
      showOnlyCorrectOption,
      showQuestionMeta,
      predictionLimit,
      printAnswerMode,
      printDensity,
      printLayoutMode,
      printShuffled,
    };
    try {
      localStorage.setItem(STORAGE_DERS_DEFAULTS_KEY, JSON.stringify(nextDefaults));
    } catch {
      // ignore storage errors
    }
    setSavedDefaults(nextDefaults);
    setHasCustomDefaults(true);
    setDefaultsFeedback('Varsayılan ayarlar kaydedildi');
    window.setTimeout(() => setDefaultsFeedback(null), 3000);
  }, [
    selectedTerm,
    focusFilter,
    studyMode,
    isShuffled,
    showAllAnswersInList,
    showOnlyCorrectOption,
    showQuestionMeta,
    predictionLimit,
    printAnswerMode,
    printDensity,
    printLayoutMode,
    printShuffled,
  ]);

  const handleApplySavedDefaults = useCallback(() => {
    setSession((prev) => ({
      ...prev,
      selectedTerm: normalizeTermForCourse(prev.selectedCourseId, savedDefaults.selectedTerm),
      focusFilter: savedDefaults.focusFilter,
      studyMode: savedDefaults.studyMode,
      isShuffled: savedDefaults.isShuffled,
      showAllAnswersInList: savedDefaults.showAllAnswersInList,
      showOnlyCorrectOption: savedDefaults.showOnlyCorrectOption,
      showQuestionMeta: savedDefaults.showQuestionMeta,
    }));
    setPredictionLimit(savedDefaults.predictionLimit);
    setPrintAnswerMode(savedDefaults.printAnswerMode);
    setPrintDensity(savedDefaults.printDensity);
    setPrintLayoutMode(savedDefaults.printLayoutMode);
    setPrintShuffled(savedDefaults.printShuffled);
    setConfirmReset(false);
    setDefaultsFeedback('Kayıtlı varsayılanlar uygulandı');
    window.setTimeout(() => setDefaultsFeedback(null), 2500);
  }, [savedDefaults]);

  const handleSelectCourse = (courseId: CourseId) => {
    setOpenDepartmentId(null);
    setOsymGuideTab(null);
    setSelectedTopic('tumu');
    setSession((prev) => ({
      ...prev,
      selectedCourseId: courseId,
      selectedTerm: normalizeTermForCourse(courseId, savedDefaults.selectedTerm),
      focusFilter: savedDefaults.focusFilter,
      showAllAnswersInList: savedDefaults.showAllAnswersInList,
      showOnlyCorrectOption: savedDefaults.showOnlyCorrectOption,
    }));
    setConfirmReset(false);
  };

  const handleSelectTerm = (nextTerm: TermScope) => {
    setSession((prev) => ({
      ...prev,
      selectedTerm: nextTerm,
    }));
    setConfirmReset(false);
  };

  const handleSelectFocusFilter = (nextFocus: FocusFilter) => {
    setSession((prev) => ({
      ...prev,
      focusFilter: nextFocus,
      studyMode:
        nextFocus === 'farkli-yillar' || nextFocus === 'tahmin' ? 'liste' : prev.studyMode,
    }));
    setConfirmReset(false);
  };

  const handleAnswerOption = useCallback(
    (question: QuizQuestion, optionKey: OptionKey) => {
      if (showOnlyCorrectOption && studyMode !== 'deneme') {
        return;
      }
      const alreadyAnswered = Boolean(courseState.answers[question.id]);
      if (
        (studyMode === 'soru-cevap' || studyMode === 'liste') &&
        (alreadyAnswered || courseState.revealed[question.id])
      ) {
        return;
      }
      if (studyMode === 'deneme' && courseState.examSubmitted) {
        return;
      }

      updateCourseProgress((prev) => ({
        ...prev,
        answers: {
          ...prev.answers,
          [question.id]: optionKey,
        },
      }));
    },
    [
      showOnlyCorrectOption,
      studyMode,
      courseState.answers,
      courseState.revealed,
      courseState.examSubmitted,
      updateCourseProgress,
    ]
  );

  const handleRevealQuestion = useCallback(
    (questionId: string) => {
      updateCourseProgress((prev) => ({
        ...prev,
        revealed: {
          ...prev.revealed,
          [questionId]: true,
        },
      }));
    },
    [updateCourseProgress]
  );

  const handleRevealCurrent = () => {
    if (!currentQuestion) return;
    handleRevealQuestion(currentQuestion.id);
  };

  const handleToggleShuffle = () => {
    setSession((prev) => {
      const key = `${prev.selectedCourseId}:${prev.selectedTerm}:${prev.focusFilter}`;
      return {
        ...prev,
        isShuffled: !prev.isShuffled,
        shuffleSeed: prev.shuffleSeed + 1,
        indexByScope: {
          ...prev.indexByScope,
          [key]: 0,
        },
      };
    });
  };

  const handleSubmitExam = () => {
    updateCourseProgress((prev) => ({
      ...prev,
      examSubmitted: true,
    }));
  };

  const handleResetActiveScope = () => {
    if (selectedTerm === 'tumu' && focusFilter === 'tum') {
      updateCourseProgress(() => ({ ...EMPTY_PROGRESS }));
    } else {
      const visibleIds = new Set(filteredQuestions.map((q) => q.id));
      updateCourseProgress((prev) => {
        const nextAnswers = { ...prev.answers };
        const nextRevealed = { ...prev.revealed };
        visibleIds.forEach((id) => {
          delete nextAnswers[id];
          delete nextRevealed[id];
        });
        return {
          answers: nextAnswers,
          revealed: nextRevealed,
          examSubmitted: false,
        };
      });
    }
    setSession((prev) => {
      const nextFocus: FocusFilter = prev.focusFilter === 'yanlislar' ? 'tum' : prev.focusFilter;
      const key = `${prev.selectedCourseId}:${prev.selectedTerm}:${nextFocus}`;
      return {
        ...prev,
        focusFilter: nextFocus,
        showAllAnswersInList: false,
        indexByScope: {
          ...prev.indexByScope,
          [key]: 0,
        },
      };
    });
    setConfirmReset(false);
  };

  const handlePrev = useCallback(() => {
    setCurrentIndex((idx) => Math.max(0, idx - 1));
  }, [setCurrentIndex]);

  const handleNext = useCallback(() => {
    setCurrentIndex((idx) => Math.min(filteredQuestions.length - 1, idx + 1));
  }, [filteredQuestions.length, setCurrentIndex]);

  const handleJumpToQuestion = (idx: number, questionId: string) => {
    setCurrentIndex(idx);
    if (studyMode === 'liste') {
      const el = document.getElementById(`list-q-${questionId}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  useEffect(() => {
    const handleAfterPrint = () => {
      setOneOffPrintPage(null);
    };
    window.addEventListener('afterprint', handleAfterPrint);
    return () => window.removeEventListener('afterprint', handleAfterPrint);
  }, []);

  useEffect(() => {
    setPrintSinglePageOnly(null);
    setPrintNotice(null);
  }, [
    printTerm,
    printScope,
    printDensity,
    printAnswerMode,
    printLayoutMode,
    selectedCourseId,
    printShuffled,
    printShuffleSeed,
  ]);

  useEffect(() => {
    if (!showPrintModal) {
      setOneOffPrintPage(null);
      setPrintNotice(null);
      setCustomPrintOverride(null);
      return;
    }
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowPrintModal(false);
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [showPrintModal]);

  // Desktop keyboard navigation (A-E or 1-5 to answer, Left/Right arrows to move)
  useEffect(() => {
    if (!isActive || showPrintModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (studyMode === 'liste' || !currentQuestion) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
        return;
      }

      const keyMap: Record<string, OptionKey> = {
        a: 'A',
        b: 'B',
        c: 'C',
        d: 'D',
        e: 'E',
        '1': 'A',
        '2': 'B',
        '3': 'C',
        '4': 'D',
        '5': 'E',
      };
      const mapped = keyMap[e.key.toLowerCase()];
      if (mapped) {
        handleAnswerOption(currentQuestion, mapped);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    isActive,
    showPrintModal,
    currentQuestion,
    studyMode,
    handleNext,
    handlePrev,
    handleAnswerOption,
  ]);

  // Metrics for currently visible question list
  const stats = useMemo(() => {
    let correct = 0;
    let wrong = 0;
    let answered = 0;
    for (const q of filteredQuestions) {
      const picked = courseState.answers[q.id];
      if (picked) {
        answered++;
        if (picked === q.correctAnswer) correct++;
        else wrong++;
      }
    }
    const total = filteredQuestions.length;
    const remaining = Math.max(0, total - answered);
    const accuracy = answered > 0 ? Math.round((correct / answered) * 100) : 0;
    const scoreOver100 = total > 0 ? Math.round((correct / total) * 100) : 0;
    return { total, answered, correct, wrong, remaining, accuracy, scoreOver100 };
  }, [filteredQuestions, courseState.answers]);

  // Whether feedback should be shown for the current question
  const currentUserAnswer = currentQuestion ? courseState.answers[currentQuestion.id] : undefined;
  const currentIsRevealed = currentQuestion ? Boolean(courseState.revealed[currentQuestion.id]) : false;
  const showFeedback =
    Boolean(currentQuestion) &&
    (studyMode === 'soru-cevap'
      ? Boolean(currentUserAnswer || currentIsRevealed)
      : courseState.examSubmitted);

  const isCurrentCorrect =
    Boolean(currentQuestion && currentUserAnswer) &&
    currentUserAnswer === currentQuestion?.correctAnswer;

  const currentCorrectOption = currentQuestion?.options.find(
    (opt) => opt.key === currentQuestion.correctAnswer
  );

  const dsiActiveYearsLabel = useMemo(() => {
    if (activeDsiYears.length === 0) return 'Aktif Yıl Seçilmedi';
    if (activeDsiYears.length === ALL_DSI_YEAR_KEYS.length) {
      return 'Tüm Yıllar (2026 · 2021 · 2018 · 2009)';
    }
    if (
      activeDsiYears.length === PAST_DSI_YEAR_KEYS.length &&
      PAST_DSI_YEAR_KEYS.every((k) => activeDsiYears.includes(k))
    ) {
      return 'Geçmiş Sorular (2021 · 2018 · 2009)';
    }
    if (activeDsiYears.length === 1 && activeDsiYears[0] === '2026') {
      return '2026 Türetilmiş Mevzuat';
    }
    const ordered = ALL_DSI_YEAR_KEYS.filter((k) => activeDsiYears.includes(k));
    return `Aktif Yıllar: ${ordered.join(' · ')}`;
  }, [activeDsiYears]);

  const selectedTermLabel =
    selectedCourseId === 'dsi-teknikerlik'
      ? dsiActiveYearsLabel
      : getTermScopeLabel(selectedCourseId, selectedTerm);
  const baseFilterLabel =
    focusFilter === 'tahmin'
      ? `${selectedTermLabel} · Çıkabilecek Sorular (İstatistiksel Tahmin)`
      : focusFilter === 'farkli-yillar'
      ? `${selectedTermLabel} · Farklı Yıllarda Çıkanlar`
      : focusFilter === 'yanlislar'
      ? `${selectedTermLabel} · Yanlışlarım`
      : selectedCourseId === 'dsi-teknikerlik'
      ? dsiActiveYearsLabel
      : selectedTerm === 'tumu'
      ? 'Tüm Sınavlar'
      : selectedTermLabel;
  const activeFilterLabel =
    selectedCourseId === 'dsi-teknikerlik' && selectedTopic !== 'tumu'
      ? `${baseFilterLabel} · Konu: ${selectedTopic}`
      : baseFilterLabel;

  const printTermLabel = getTermScopeLabel(selectedCourseId, printTerm);

  const printActiveTermQuestions = useMemo(() => {
    if (printTerm === 'tumu') return courseQuestions;
    return courseQuestions.filter((q) => questionBelongsToScope(q, printTerm));
  }, [courseQuestions, printTerm]);

  const printActiveMultiYearQuestions = useMemo(
    () => printActiveTermQuestions.filter((q) => getQuestionAppearanceMeta(q).isMultiYear),
    [printActiveTermQuestions]
  );

  const printActivePrediction = useMemo(
    () =>
      buildCoursePredictionSummary(
        selectedCourseId,
        courseQuestions,
        printTerm === 'tumu' ? undefined : printTerm
      ),
    [selectedCourseId, courseQuestions, printTerm]
  );

  const printActivePredictedQuestions = useMemo(
    () => printActivePrediction.rankedQuestions.slice(0, predictionLimit).map((item) => item.question),
    [printActivePrediction, predictionLimit]
  );

  const printAllByCourseTerm = useMemo(
    () =>
      unlockedCourses
        .map((course) => {
          const qs = ALL_COURSE_QUESTIONS[course.id] || [];
          return {
            course,
            questions:
              printTerm === 'tumu' ? qs : qs.filter((q) => questionBelongsToScope(q, printTerm)),
          };
        })
        .filter((entry) => entry.questions.length > 0),
    [printTerm, unlockedCourses]
  );

  const printAllTermCount = useMemo(
    () => printAllByCourseTerm.reduce((sum, entry) => sum + entry.questions.length, 0),
    [printAllByCourseTerm]
  );

  const printAllMultiYearByCourse = useMemo(
    () =>
      printAllByCourseTerm
        .map((entry) => ({
          course: entry.course,
          questions: entry.questions.filter((q) => getQuestionAppearanceMeta(q).isMultiYear),
        }))
        .filter((entry) => entry.questions.length > 0),
    [printAllByCourseTerm]
  );

  const printAllMultiYearCount = useMemo(
    () => printAllMultiYearByCourse.reduce((sum, entry) => sum + entry.questions.length, 0),
    [printAllMultiYearByCourse]
  );

  const printAllPredictedByCourse = useMemo(
    () =>
      unlockedCourses
        .map((course) => {
          const qs = ALL_COURSE_QUESTIONS[course.id] || [];
          const summary = buildCoursePredictionSummary(
            course.id,
            qs,
            printTerm === 'tumu' ? undefined : printTerm
          );
          return {
            course,
            questions: summary.rankedQuestions.slice(0, 20).map((item) => item.question),
          };
        })
        .filter((entry) => entry.questions.length > 0),
    [printTerm, unlockedCourses]
  );

  const printAllPredictedCount = useMemo(
    () => printAllPredictedByCourse.reduce((sum, entry) => sum + entry.questions.length, 0),
    [printAllPredictedByCourse]
  );

  const printSections = useMemo(() => {
    const maybeShuffle = (qs: QuizQuestion[]) =>
      printShuffled ? seededShuffleArray(qs, printShuffleSeed) : qs;

    if (customPrintOverride) {
      const list = maybeShuffle(customPrintOverride.questions);
      return list.length > 0 ? [{ course: activeCourse, questions: list }] : [];
    }

    if (printScope === 'tum-dersler-donem') {
      return printAllByCourseTerm
        .map((entry) => ({
          course: entry.course,
          questions: maybeShuffle(entry.questions),
        }))
        .filter((entry) => entry.questions.length > 0);
    }
    if (printScope === 'tum-dersler-tahmin') {
      return printAllPredictedByCourse
        .map((entry) => ({
          course: entry.course,
          questions: maybeShuffle(entry.questions),
        }))
        .filter((entry) => entry.questions.length > 0);
    }
    if (printScope === 'tum-dersler-farkli') {
      return printAllMultiYearByCourse
        .map((entry) => ({
          course: entry.course,
          questions: maybeShuffle(entry.questions),
        }))
        .filter((entry) => entry.questions.length > 0);
    }
    if (printScope === 'aktif-ders-tahmin') {
      const list = maybeShuffle(printActivePredictedQuestions);
      return list.length > 0 ? [{ course: activeCourse, questions: list }] : [];
    }
    if (printScope === 'aktif-filtre') {
      const list = maybeShuffle(filteredQuestions);
      return list.length > 0 ? [{ course: activeCourse, questions: list }] : [];
    }
    if (printScope === 'aktif-ders-donem') {
      const list = maybeShuffle(printActiveTermQuestions);
      return list.length > 0 ? [{ course: activeCourse, questions: list }] : [];
    }
    const list = maybeShuffle(printActiveMultiYearQuestions);
    return list.length > 0 ? [{ course: activeCourse, questions: list }] : [];
  }, [
    customPrintOverride,
    printScope,
    printShuffled,
    printShuffleSeed,
    printAllByCourseTerm,
    printAllPredictedByCourse,
    printAllMultiYearByCourse,
    printActivePredictedQuestions,
    filteredQuestions,
    activeCourse,
    printActiveTermQuestions,
    printActiveMultiYearQuestions,
  ]);

  const totalPrintQuestions = useMemo(
    () => printSections.reduce((sum, s) => sum + s.questions.length, 0),
    [printSections]
  );

  const printTitleText = customPrintOverride
    ? customPrintOverride.title
    : printScope === 'tum-dersler-donem'
    ? `Tüm Dersler · ${printTermLabel} Sınav Soruları`
    : printScope === 'tum-dersler-tahmin'
    ? `Tüm Dersler · ${printTermLabel} İstatistiksel Tahmin (İlk 20)`
    : printScope === 'aktif-ders-tahmin'
    ? `${activeCourse.title} · ${printTermLabel} İstatistiksel Tahmin (İlk ${printActivePredictedQuestions.length} Soru)`
    : printScope === 'tum-dersler-farkli'
    ? `Tüm Dersler · ${printTermLabel} Farklı Yıllarda Çıkanlar`
    : printScope === 'aktif-filtre'
    ? `${activeCourse.title} · ${activeFilterLabel}`
    : printScope === 'aktif-ders-donem'
    ? `${activeCourse.title} · ${printTerm === 'tumu' ? 'Karma (Tüm Dönemler)' : `${printTermLabel} Soruları`}`
    : `${activeCourse.title} · ${printTermLabel} Farklı Yıllarda Çıkanlar`;

  interface A4QuestionEntry {
    question: QuizQuestion;
    displayNumber: number;
    meta: QuestionAppearanceMeta;
  }

  interface A4AnswerKeyBlock {
    courseTitle: string;
    items: { number: number; answer: OptionKey }[];
  }

  interface A4Page {
    pageNumber: number;
    totalPages: number;
    course: CourseDefinition;
    courseQuestionCount: number;
    left: A4QuestionEntry[];
    right: A4QuestionEntry[];
    answerKey?: A4AnswerKeyBlock;
  }

  const estimateQuestionHeightMm = (
    q: QuizQuestion,
    appearancesCount: number,
    density: PrintDensity,
    includeInlineAnswer: boolean,
    includeMeta: boolean
  ): number => {
    const badgeRows = includeMeta ? Math.max(1, Math.ceil(Math.max(1, appearancesCount) / 2)) : 0;
    if (density === 'kompakt') {
      const headerMm = includeMeta ? badgeRows * 3.1 + 1.4 : 3.6;
      const stemCharsPerLine = 60;
      const stemLineMm = 2.95;
      const stemLines = q.question
        .split('\n')
        .reduce((sum, part) => sum + Math.max(1, Math.ceil(part.trim().length / stemCharsPerLine)), 0);
      const stemMm = stemLines * stemLineMm;

      const optCharsPerLine = 55;
      const optLineMm = 2.7;
      const optGapMm = 0.35;
      let optionsMm = 0.8;
      for (const opt of q.options) {
        const lines = Math.max(1, Math.ceil((opt.text.length + 4) / optCharsPerLine));
        optionsMm += lines * optLineMm + optGapMm;
      }

      const imageMm = q.imageUrl ? 18 : 0;
      const inlineAnsMm = includeInlineAnswer ? 3.6 : 0;
      const cardPaddingMm = 2.4;
      return headerMm + stemMm + imageMm + optionsMm + inlineAnsMm + cardPaddingMm;
    }

    const isDense = density === 'siki';
    const headerMm = includeMeta
      ? isDense
        ? badgeRows * 4.2 + 2.2
        : badgeRows * 4.6 + 2.8
      : isDense
      ? 4.4
      : 5.0;

    const stemCharsPerLine = isDense ? 50 : 44;
    const stemLineMm = isDense ? 3.7 : 4.35;
    const stemLines = q.question
      .split('\n')
      .reduce((sum, part) => sum + Math.max(1, Math.ceil(part.trim().length / stemCharsPerLine)), 0);
    const stemMm = stemLines * stemLineMm;
    const imageMm = q.imageUrl ? (isDense ? 23 : 27) : 0;

    const optCharsPerLine = isDense ? 46 : 40;
    const optLineMm = isDense ? 3.45 : 4.05;
    const optGapMm = isDense ? 0.7 : 1.1;
    let optionsMm = isDense ? 1.5 : 2.0;
    for (const opt of q.options) {
      const lines = Math.max(1, Math.ceil((opt.text.length + 4) / optCharsPerLine));
      optionsMm += lines * optLineMm + optGapMm;
    }

    const inlineAnsMm = includeInlineAnswer ? (isDense ? 4.5 : 5.2) : 0;
    const cardPaddingMm = isDense ? 4.2 : 5.6;
    return headerMm + stemMm + imageMm + optionsMm + inlineAnsMm + cardPaddingMm;
  };

  const a4Pages = useMemo<A4Page[]>(() => {
    if (printSections.length === 0) return [];
    const includeInlineAnswer = printAnswerMode === 'soru-ici';
    const pages: Omit<A4Page, 'pageNumber' | 'totalPages'>[] = [];

    if (printLayoutMode === 'cift-12') {
      for (const section of printSections) {
        const entries: A4QuestionEntry[] = section.questions.map((q, idx) => ({
          question: q,
          displayNumber: idx + 1,
          meta: getQuestionAppearanceMeta(q),
        }));

        const chunkSize = 12;
        for (let i = 0; i < entries.length; i += chunkSize) {
          const chunk = entries.slice(i, i + chunkSize);
          const isLastChunk = i + chunkSize >= entries.length;
          const left = chunk.slice(0, 6);
          const right = chunk.slice(6, 12);

          const keyBlock: A4AnswerKeyBlock | undefined =
            printAnswerMode === 'anahtar-sonda' && isLastChunk && section.questions.length <= 20
              ? {
                  courseTitle: section.course.title,
                  items: section.questions.map((q, idx) => ({
                    number: idx + 1,
                    answer: q.correctAnswer,
                  })),
                }
              : undefined;

          pages.push({
            course: section.course,
            courseQuestionCount: section.questions.length,
            left,
            right,
            answerKey: keyBlock,
          });
        }

        if (printAnswerMode === 'anahtar-sonda' && section.questions.length > 20) {
          pages.push({
            course: section.course,
            courseQuestionCount: section.questions.length,
            left: [],
            right: [],
            answerKey: {
              courseTitle: section.course.title,
              items: section.questions.map((q, idx) => ({
                number: idx + 1,
                answer: q.correctAnswer,
              })),
            },
          });
        }
      }

      const totalPages = pages.length;
      return pages.map((page, index) => ({
        ...page,
        pageNumber: index + 1,
        totalPages,
      }));
    }

    const columnBudgetMm = 218;
    const pageMaxBodyMm = 224;

    for (const section of printSections) {
      let left: A4QuestionEntry[] = [];
      let right: A4QuestionEntry[] = [];
      let leftMm = 0;
      let rightMm = 0;
      let side: 'left' | 'right' = 'left';

      const flushPage = (answerKey?: A4AnswerKeyBlock) => {
        pages.push({
          course: section.course,
          courseQuestionCount: section.questions.length,
          left,
          right,
          answerKey,
        });
        left = [];
        right = [];
        leftMm = 0;
        rightMm = 0;
        side = 'left';
      };

      section.questions.forEach((q, idx) => {
        const meta = getQuestionAppearanceMeta(q);
        const h = estimateQuestionHeightMm(
          q,
          meta.appearances.length,
          printDensity,
          includeInlineAnswer,
          showQuestionMeta
        );
        const entry: A4QuestionEntry = {
          question: q,
          displayNumber: idx + 1,
          meta,
        };

        if (side === 'left' && left.length > 0 && leftMm + h > columnBudgetMm) {
          side = 'right';
        }
        if (side === 'right' && right.length > 0 && rightMm + h > columnBudgetMm) {
          flushPage();
        }

        if (side === 'left') {
          left.push(entry);
          leftMm += h;
        } else {
          right.push(entry);
          rightMm += h;
        }
      });

      if (printAnswerMode === 'anahtar-sonda' && section.questions.length > 0) {
        const keyRows = Math.ceil(section.questions.length / 10);
        const keyHeightMm = 11 + keyRows * 5.8;
        const usedMaxMm = Math.max(leftMm, rightMm);
        const keyBlock: A4AnswerKeyBlock = {
          courseTitle: section.course.title,
          items: section.questions.map((q, idx) => ({
            number: idx + 1,
            answer: q.correctAnswer,
          })),
        };

        if ((left.length > 0 || right.length > 0) && usedMaxMm + keyHeightMm <= pageMaxBodyMm) {
          flushPage(keyBlock);
        } else {
          if (left.length > 0 || right.length > 0) {
            flushPage();
          }
          pages.push({
            course: section.course,
            courseQuestionCount: section.questions.length,
            left: [],
            right: [],
            answerKey: keyBlock,
          });
        }
      } else if (left.length > 0 || right.length > 0) {
        flushPage();
      }
    }

    const totalPages = pages.length;
    return pages.map((page, index) => ({
      ...page,
      pageNumber: index + 1,
      totalPages,
    }));
  }, [printSections, printDensity, printAnswerMode, printLayoutMode, showQuestionMeta]);

  const handleOpenPrintModal = (preferredScope?: PrintScope) => {
    if (selectedCourseId === 'dsi-teknikerlik') return;
    setCustomPrintOverride(null);
    setPrintTerm(normalizeTermForCourse(selectedCourseId, selectedTerm));
    if (preferredScope) {
      setPrintScope(preferredScope);
    } else if (focusFilter === 'tahmin') {
      setPrintScope('aktif-ders-tahmin');
    } else if (focusFilter === 'farkli-yillar') {
      setPrintScope('aktif-ders-farkli');
    } else if (focusFilter === 'yanlislar') {
      setPrintScope('aktif-filtre');
    } else {
      setPrintScope('aktif-ders-donem');
    }
    setPrintSinglePageOnly(null);
    setOneOffPrintPage(null);
    setPrintNotice(null);
    setShowPrintModal(true);
  };

  const triggerBrowserPrint = () => {
    setPrintNotice(null);
    let fired = false;
    const onBeforePrint = () => {
      fired = true;
    };
    window.addEventListener('beforeprint', onBeforePrint, { once: true });
    try {
      window.print();
    } catch {
      // handled below if blocked
    }
    window.setTimeout(() => {
      window.removeEventListener('beforeprint', onBeforePrint);
      if (!fired) {
        setPrintNotice(
          'Önizleme çerçevesi doğrudan yazdırma penceresini engellediyse sağ üstteki "HTML İndir" butonuyla 2 sütunlu A4 dosyasını indirip tarayıcınızdan yazdırabilirsiniz.'
        );
      }
    }, 350);
  };

  const handlePrintSinglePage = (pageNumber: number) => {
    flushSync(() => {
      setOneOffPrintPage(pageNumber);
    });
    triggerBrowserPrint();
  };

  const handleDownloadPrintableHtml = () => {
    if (printSections.length === 0) return;

    const escapeHtml = (value: string) =>
      value
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');

    const activeDensity: PrintDensity =
      printLayoutMode === 'cift-12' && printDensity === 'standart' ? 'kompakt' : printDensity;
    const isKompakt = activeDensity === 'kompakt';
    const isDense = activeDensity === 'siki';

    const resolveAssetUrl = (path: string) => {
      const resolved = withBaseUrl(path);
      return typeof window !== 'undefined' && resolved.startsWith('/')
        ? `${window.location.origin}${resolved}`
        : resolved;
    };

    const renderHtmlQuestion = ({ question: q, displayNumber, meta }: A4QuestionEntry) => {
      const badges = showQuestionMeta
        ? meta.appearances
            .map((app) => {
              const year = getAcademicYear(app.examId, app.examLabel);
              const termSuffix = getExamTermSuffix(app.examLabel);
              return `<span class="badge">${escapeHtml(`${year} ${termSuffix} S.${app.number}`)}</span>`;
            })
            .join('')
        : '';

      const imageHtml = q.imageUrl
        ? `<div class="q-img-wrap"><img class="q-img" src="${escapeHtml(
            resolveAssetUrl(q.imageUrl)
          )}" alt="${escapeHtml(q.imageAlt || 'Soru görseli')}" /></div>`
        : '';

      const optionsHtml = q.options
        .map((opt) => {
          const isCorrectOpt = printAnswerMode === 'soru-ici' && opt.key === q.correctAnswer;
          return `<div class="opt ${isCorrectOpt ? 'opt-correct' : ''}"><span class="opt-k">${escapeHtml(
            opt.key
          )})</span><span>${escapeHtml(opt.text)}</span></div>`;
        })
        .join('');

      const inlineAnsHtml =
        printAnswerMode === 'soru-ici'
          ? `<div class="inline-ans">Doğru Cevap: ${escapeHtml(q.correctAnswer)}</div>`
          : '';

      return `<article class="q-card">
        <div class="q-meta"><span class="q-num">${displayNumber}.</span>${badges}</div>
        <p class="q-stem">${escapeHtml(q.question)}</p>
        ${imageHtml}
        <div class="q-opts">${optionsHtml}</div>
        ${inlineAnsHtml}
      </article>`;
    };

    const renderAnswerKeyHtml = (title: string, items: { number: number; answer: OptionKey }[]) =>
      `<div class="answer-key">
        <div class="ak-title">Cevap Anahtarı · ${escapeHtml(title)}</div>
        <div class="ak-grid">${items
          .map(
            (it) =>
              `<div class="ak-item"><span>${it.number}.</span><strong>${escapeHtml(it.answer)}</strong></div>`
          )
          .join('')}</div>
      </div>`;

    let bodyHtml = '';

    if (printLayoutMode === 'tek-sayfa') {
      bodyHtml = printSections
        .map((section, idx) => {
          const entries: A4QuestionEntry[] = section.questions.map((q, qIdx) => ({
            question: q,
            displayNumber: qIdx + 1,
            meta: getQuestionAppearanceMeta(q),
          }));
          const title =
            printSections.length > 1
              ? printScope === 'tum-dersler-donem'
                ? `${section.course.title} · ${printTermLabel} Sınav Soruları`
                : printScope === 'tum-dersler-tahmin'
                ? `${section.course.title} · ${printTermLabel} Tahmin (İlk 20)`
                : `${section.course.title} · ${printTermLabel} Farklı Yıllarda Çıkanlar`
              : printTitleText;
          const kicker = customPrintOverride
            ? 'DSİ ÜDS 2026 · Güncel Mevzuat Türetilmiş Sorular'
            : getCourseKicker(section.course);
          return `<section class="sheet ${idx > 0 ? 'page-break' : ''}">
            <header class="sheet-head">
              <div>
                ${kicker ? `<div class="kicker">${escapeHtml(kicker)}</div>` : ''}
                <h1>${escapeHtml(title)}</h1>
              </div>
              <div class="meta-right">
                <div><strong>${section.questions.length} Soru · Tam Çıktı</strong></div>
                <div>${printShuffled ? 'Karma Karışık Sıra' : '2 Sütunlu Kesintisiz'}</div>
              </div>
            </header>
            <div class="two-col-flow">${entries.map(renderHtmlQuestion).join('')}</div>
            ${
              printAnswerMode === 'anahtar-sonda' && section.questions.length > 0
                ? renderAnswerKeyHtml(
                    section.course.title,
                    section.questions.map((q, qIdx) => ({
                      number: qIdx + 1,
                      answer: q.correctAnswer,
                    }))
                  )
                : ''
            }
          </section>`;
        })
        .join('');
    } else {
      const targetPages =
        printSinglePageOnly !== null
          ? a4Pages.filter((p) => p.pageNumber === printSinglePageOnly)
          : a4Pages;

      bodyHtml = targetPages
        .map((page, idx) => {
          const hasQuestions = page.left.length > 0 || page.right.length > 0;
          const firstNum = page.left[0]?.displayNumber;
          const lastNum =
            page.right[page.right.length - 1]?.displayNumber ??
            page.left[page.left.length - 1]?.displayNumber;
          const title =
            printSections.length > 1
              ? printScope === 'tum-dersler-donem'
                ? `${page.course.title} · ${printTermLabel} Sınav Soruları`
                : printScope === 'tum-dersler-tahmin'
                ? `${page.course.title} · ${printTermLabel} Tahmin (İlk 20)`
                : `${page.course.title} · ${printTermLabel} Farklı Yıllarda Çıkanlar`
              : printTitleText;

          const kicker = customPrintOverride
            ? 'DSİ ÜDS 2026 · Güncel Mevzuat Türetilmiş Sorular'
            : getCourseKicker(page.course);

          return `<section class="sheet ${idx < targetPages.length - 1 ? 'page-break' : ''}">
            <header class="sheet-head">
              <div>
                ${kicker ? `<div class="kicker">${escapeHtml(kicker)}</div>` : ''}
                <h1>${escapeHtml(title)}</h1>
              </div>
              <div class="meta-right">
                <div><strong>${
                  hasQuestions && firstNum && lastNum
                    ? `Soru ${firstNum}–${lastNum} / ${page.courseQuestionCount}`
                    : 'Cevap Anahtarı'
                }</strong></div>
                <div>Sayfa ${page.pageNumber} / ${page.totalPages}</div>
              </div>
            </header>
            ${
              hasQuestions
                ? `<div class="two-col-grid">
                    <div class="col-left">${page.left.map(renderHtmlQuestion).join('')}</div>
                    <div class="col-right">${page.right.map(renderHtmlQuestion).join('')}</div>
                  </div>`
                : ''
            }
            ${
              page.answerKey
                ? renderAnswerKeyHtml(page.answerKey.courseTitle, page.answerKey.items)
                : ''
            }
            <footer class="sheet-foot">
              <span>${escapeHtml(page.course.shortTitle)} · A4 Çift Bölmeli Baskı</span>
              <span>Sayfa ${page.pageNumber} / ${page.totalPages}</span>
            </footer>
          </section>`;
        })
        .join('');
    }

    const stemFont = isKompakt ? '6.9pt' : isDense ? '8.2pt' : '9.1pt';
    const stemLead = isKompakt ? '1.18' : isDense ? '1.27' : '1.35';
    const optFont = isKompakt ? '6.5pt' : isDense ? '7.8pt' : '8.6pt';
    const optLead = isKompakt ? '1.15' : isDense ? '1.24' : '1.3';
    const badgeFont = isKompakt ? '5.8pt' : '6.8pt';
    const cardPad = isKompakt ? '3px' : isDense ? '6px' : '9px';

    const docHtml = `<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8" />
<title>${escapeHtml(printTitleText)}</title>
<style>
  @page { size: A4 portrait; margin: 9mm 10mm; }
  * { box-sizing: border-box; }
  body { font-family: system-ui, -apple-system, "Segoe UI", sans-serif; color: #0f172a; background: #e2e8f0; margin: 0; padding: 14px; }
  .toolbar { max-width: 210mm; margin: 0 auto 12px; display: flex; justify-content: space-between; align-items: center; gap: 10px; background: #fff; padding: 10px 14px; border-radius: 8px; border: 1px solid #cbd5e1; }
  .toolbar button { background: #0f766e; color: #fff; border: 0; border-radius: 6px; padding: 8px 14px; font-weight: 600; cursor: pointer; font-size: 13px; }
  .sheet { max-width: 210mm; margin: 0 auto 16px; background: #fff; padding: 9mm; border: 1px solid #cbd5e1; border-radius: 6px; }
  .sheet-head { border-bottom: 2px solid #0f172a; padding-bottom: 5px; margin-bottom: 8px; display: flex; justify-content: space-between; align-items: flex-end; gap: 8px; }
  .kicker { font-size: 7.5pt; font-weight: 600; text-transform: uppercase; letter-spacing: .04em; color: #475569; }
  .sheet-head h1 { font-size: 11.5pt; margin: 2px 0 0; line-height: 1.2; }
  .meta-right { text-align: right; font-family: ui-monospace, monospace; font-size: 7.5pt; color: #334155; }
  .two-col-grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); column-gap: 5mm; align-items: start; }
  .col-left { border-right: 0.5pt solid #cbd5e1; padding-right: 4mm; min-width: 0; }
  .col-right { padding-left: 1mm; min-width: 0; }
  .two-col-flow { column-count: 2; column-gap: 5.5mm; column-rule: 0.5pt solid #cbd5e1; }
  .q-card { break-inside: avoid; page-break-inside: avoid; margin-bottom: ${cardPad}; padding-bottom: ${cardPad}; border-bottom: 1px solid #e2e8f0; }
  .q-card:last-child { border-bottom: 0; }
  .q-meta { display: flex; flex-wrap: wrap; gap: 3px; align-items: center; margin-bottom: 2px; }
  .q-num { font-family: ui-monospace, monospace; font-weight: 700; font-size: ${isKompakt ? '7.2pt' : '8.5pt'}; }
  .badge { font-family: ui-monospace, monospace; font-size: ${badgeFont}; border: 1px solid #cbd5e1; background: #f8fafc; padding: 0 3px; border-radius: 3px; color: #334155; }
  .q-stem { margin: 0; white-space: pre-line; font-weight: 600; font-size: ${stemFont}; line-height: ${stemLead}; }
  .q-img-wrap { margin: 3px 0; }
  .q-img { max-height: ${isKompakt ? '16mm' : isDense ? '21mm' : '25mm'}; width: auto; max-width: 100%; border: 1px solid #e2e8f0; border-radius: 3px; background: #fff; }
  .q-opts { margin-top: 3px; }
  .opt { display: flex; gap: 4px; align-items: flex-start; font-size: ${optFont}; line-height: ${optLead}; margin-top: 1.5px; color: #1e293b; }
  .opt-k { font-family: ui-monospace, monospace; font-weight: 700; }
  .opt-correct { background: #ecfdf5; border: 1px solid #10b981; border-radius: 3px; padding: 1px 4px; font-weight: 700; color: #064e3b; }
  .inline-ans { margin-top: 3px; font-family: ui-monospace, monospace; font-size: 6.8pt; font-weight: 700; color: #065f46; }
  .answer-key { margin-top: 8px; padding-top: 6px; border-top: 1px solid #94a3b8; break-inside: avoid; }
  .ak-title { font-size: 8.5pt; font-weight: 700; margin-bottom: 4px; }
  .ak-grid { display: grid; grid-template-columns: repeat(10, 1fr); gap: 3px; font-family: ui-monospace, monospace; font-size: 7.2pt; }
  .ak-item { border: 1px solid #cbd5e1; background: #f8fafc; padding: 2px 4px; border-radius: 3px; display: flex; justify-content: space-between; }
  .sheet-foot { margin-top: 6px; padding-top: 4px; border-top: 1px solid #e2e8f0; display: flex; justify-content: space-between; font-family: ui-monospace, monospace; font-size: 7pt; color: #64748b; }
  @media print {
    body { background: #fff; padding: 0; }
    .toolbar { display: none; }
    .sheet { margin: 0; border: 0; border-radius: 0; padding: 0; max-width: none; }
    .page-break { break-after: page; page-break-after: always; }
  }
</style>
</head>
<body>
  <div class="toolbar">
    <span><strong>${escapeHtml(printTitleText)}</strong> · A4 Çift Bölmeli Çıktı</span>
    <button type="button" onclick="window.print()">Yazdır / PDF Kaydet</button>
  </div>
  ${bodyHtml}
</body>
</html>`;

    const blob = new Blob([docHtml], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${activeCourse.id}-a4-sorular.html`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const renderSinglePrintQuestion = (
    { question: q, displayNumber, meta }: A4QuestionEntry,
    density: PrintDensity,
    extraClass = ''
  ) => {
    const isKompakt = density === 'kompakt';
    const isDense = density === 'siki';

    return (
      <article
        key={`${q.id}-${displayNumber}`}
        className={`a4-question-card ${
          isKompakt
            ? 'mb-1.5 pb-1'
            : isDense
            ? 'mb-2.5 pb-2'
            : 'mb-3.5 pb-2.5'
        } border-b border-slate-200/90 last:border-b-0 ${extraClass}`}
      >
        {/* Question number + exam years */}
        <div className={`flex flex-wrap items-center gap-1 ${isKompakt ? 'mb-0.5' : 'mb-1'}`}>
          <span
            className={`font-mono font-bold text-slate-950 ${
              isKompakt ? 'text-[7.2pt]' : isDense ? 'text-[8.5pt]' : 'text-[9.5pt]'
            }`}
          >
            {displayNumber}.
          </span>
          {showQuestionMeta &&
            meta.appearances.map((app) => {
              const year = getAcademicYear(app.examId, app.examLabel);
              const termSuffix = getExamTermSuffix(app.examLabel);
              return (
                <span
                  key={`${app.examId}-${app.number}`}
                  className={`inline-block rounded border border-slate-300 bg-slate-50 font-mono text-slate-700 leading-tight ${
                    isKompakt ? 'px-0.5 py-0 text-[5.8pt]' : 'px-1 py-[0.5px] text-[6.8pt]'
                  }`}
                >
                  {year} {termSuffix} S.{app.number}
                </span>
              );
            })}
        </div>

        {/* Stem */}
        <p
          className={`font-medium text-slate-950 whitespace-pre-line ${
            isKompakt
              ? 'text-[6.9pt] leading-[1.18]'
              : isDense
              ? 'text-[8.2pt] leading-[1.27]'
              : 'text-[9.1pt] leading-[1.35]'
          }`}
        >
          {q.question}
        </p>

        {q.imageUrl && (
          <div className={isKompakt ? 'my-1' : 'my-1.5'}>
            <img
              src={withBaseUrl(q.imageUrl)}
              alt={q.imageAlt || 'Soru görseli'}
              className={`w-auto max-w-full object-contain rounded border border-slate-200 bg-white ${
                isKompakt ? 'max-h-[16mm]' : isDense ? 'max-h-[21mm]' : 'max-h-[25mm]'
              }`}
            />
          </div>
        )}

        {/* Options */}
        <div
          className={
            isKompakt ? 'mt-0.5 space-y-[1px]' : isDense ? 'mt-1 space-y-[2px]' : 'mt-1.5 space-y-1'
          }
        >
          {q.options.map((opt) => {
            const isCorrectOpt =
              printAnswerMode === 'soru-ici' && opt.key === q.correctAnswer;
            return (
              <div
                key={opt.key}
                className={`flex items-start gap-1 ${
                  isKompakt
                    ? 'text-[6.5pt] leading-[1.15]'
                    : isDense
                    ? 'text-[7.8pt] leading-[1.24]'
                    : 'text-[8.6pt] leading-[1.3]'
                } ${
                  isCorrectOpt
                    ? 'font-bold text-emerald-950 bg-emerald-50 border border-emerald-500/70 rounded px-1 py-[0.5px] -mx-1'
                    : 'text-slate-800'
                }`}
              >
                <span className="font-mono font-bold shrink-0">{opt.key})</span>
                <span>{opt.text}</span>
              </div>
            );
          })}
        </div>

        {printAnswerMode === 'soru-ici' && (
          <p
            className={`font-mono font-bold text-emerald-800 ${
              isKompakt ? 'mt-0.5 text-[6.2pt]' : 'mt-1 text-[7.2pt]'
            }`}
          >
            Doğru Cevap: {q.correctAnswer}
          </p>
        )}
      </article>
    );
  };

  const renderQuestionColumn = (entries: A4QuestionEntry[], density: PrintDensity) =>
    entries.map((entry) => renderSinglePrintQuestion(entry, density));

  const renderSingleSheet = (isForPrint: boolean) => {
    if (printSections.length === 0) {
      return (
        <div className="max-w-[210mm] mx-auto bg-white text-slate-950 rounded-md shadow-md border border-slate-300 p-8 text-center text-xs text-slate-600">
          Bu kapsamda yazdırılacak soru bulunamadı.
        </div>
      );
    }

    return (
      <div className={isForPrint ? 'space-y-6' : 'space-y-6'}>
        {printSections.map((section, sectionIdx) => {
          const entries: A4QuestionEntry[] = section.questions.map((q, idx) => ({
            question: q,
            displayNumber: idx + 1,
            meta: getQuestionAppearanceMeta(q),
          }));

          return (
            <section
              key={`single-sheet-${section.course.id}`}
              className={
                isForPrint
                  ? `a4-single-sheet bg-white text-slate-950 ${
                      sectionIdx > 0 ? 'break-before-page' : ''
                    }`
                  : 'w-full max-w-[210mm] mx-auto bg-white text-slate-950 rounded-md shadow-lg border border-slate-300 p-4 sm:p-[9mm]'
              }
            >
              <header className="border-b-2 border-slate-900 pb-1.5 mb-2.5 flex flex-wrap items-end justify-between gap-2">
                <div>
                  {(() => {
                    const kicker = customPrintOverride
                      ? 'DSİ ÜDS 2026 · Güncel Mevzuat Türetilmiş Sorular'
                      : getCourseKicker(section.course);
                    return kicker ? (
                      <p className="text-[7.5pt] font-semibold uppercase tracking-wider text-slate-600">
                        {kicker}
                      </p>
                    ) : null;
                  })()}
                  <h2 className="font-display text-[11.5pt] font-bold text-slate-950 leading-tight mt-0.5">
                    {printSections.length > 1
                      ? printScope === 'tum-dersler-donem'
                        ? `${section.course.title} · ${printTermLabel} Sınav Soruları`
                        : printScope === 'tum-dersler-tahmin'
                        ? `${section.course.title} · ${printTermLabel} Tahmin (İlk 20)`
                        : `${section.course.title} · ${printTermLabel} Farklı Yıllarda Çıkanlar`
                      : printTitleText}
                  </h2>
                </div>
                <div className="text-right font-mono text-[7.5pt] text-slate-700">
                  <p className="font-bold text-slate-900">
                    {section.questions.length} Soru · Tam Çıktı
                  </p>
                  <p>{printShuffled ? 'Karma Karışık Sıra' : '2 Sütunlu Kesintisiz'}</p>
                </div>
              </header>

              <div
                className={
                  isForPrint
                    ? 'a4-two-col-flow'
                    : 'columns-2 gap-3 sm:gap-5 [column-rule:1px_solid_#cbd5e1]'
                }
              >
                {entries.map((entry) =>
                  renderSinglePrintQuestion(entry, printDensity, 'break-inside-avoid')
                )}
              </div>

              {printAnswerMode === 'anahtar-sonda' && section.questions.length > 0 && (
                <div className="a4-answer-key mt-3 pt-2 border-t border-slate-400">
                  <p className="font-display text-[8.5pt] font-bold text-slate-900 mb-1.5">
                    Cevap Anahtarı · {section.course.title}
                  </p>
                  <div className="grid grid-cols-5 sm:grid-cols-10 gap-1 font-mono text-[7.5pt]">
                    {section.questions.map((q, idx) => (
                      <div
                        key={q.id}
                        className="px-1.5 py-0.5 rounded border border-slate-300 bg-slate-50 flex items-center justify-between"
                      >
                        <span className="text-slate-600">{idx + 1}.</span>
                        <span className="font-bold text-slate-950">{q.correctAnswer}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>
          );
        })}
      </div>
    );
  };

  const renderA4Pages = (isForPrint: boolean) => {
    if (printLayoutMode === 'tek-sayfa') {
      return renderSingleSheet(isForPrint);
    }

    if (a4Pages.length === 0) {
      return (
        <div className="max-w-[210mm] mx-auto bg-white text-slate-950 rounded-md shadow-md border border-slate-300 p-8 text-center text-xs text-slate-600">
          Bu kapsamda yazdırılacak soru bulunamadı.
        </div>
      );
    }

    const activeSingleTarget = oneOffPrintPage ?? printSinglePageOnly;
    const pagesToRender =
      isForPrint && activeSingleTarget !== null
        ? a4Pages.filter((p) => p.pageNumber === activeSingleTarget)
        : a4Pages;

    return pagesToRender.map((page) => {
      const hasQuestions = page.left.length > 0 || page.right.length > 0;
      const firstNum = page.left[0]?.displayNumber;
      const lastNum =
        page.right[page.right.length - 1]?.displayNumber ??
        page.left[page.left.length - 1]?.displayNumber;
      const isSelectedSingle = printSinglePageOnly === page.pageNumber;

      return (
        <section
          key={`a4-page-${page.pageNumber}`}
          id={isForPrint ? undefined : `a4-preview-page-${page.pageNumber}`}
          className={
            isForPrint
              ? 'a4-print-page bg-white text-slate-950'
              : `w-full max-w-[210mm] mx-auto bg-white text-slate-950 rounded-md shadow-lg border p-4 sm:p-[9mm] md:min-h-[296mm] flex flex-col justify-between transition-all ${
                  isSelectedSingle
                    ? 'border-teal-600 ring-2 ring-teal-500/40'
                    : 'border-slate-300'
                }`
          }
        >
          <div className={isForPrint ? 'w-full' : 'flex-1 flex flex-col min-h-0'}>
            {/* Page Header */}
            <header className="border-b-2 border-slate-900 pb-1.5 mb-2.5 flex flex-wrap items-end justify-between gap-2 shrink-0">
              <div>
                {(() => {
                  const kicker = customPrintOverride
                    ? 'DSİ ÜDS 2026 · Güncel Mevzuat Türetilmiş Sorular'
                    : getCourseKicker(page.course);
                  return kicker ? (
                    <p className="text-[7.5pt] font-semibold uppercase tracking-wider text-slate-600">
                      {kicker}
                    </p>
                  ) : null;
                })()}
                <h2 className="font-display text-[11.5pt] font-bold text-slate-950 leading-tight mt-0.5">
                  {printSections.length > 1
                    ? printScope === 'tum-dersler-donem'
                      ? `${page.course.title} · ${printTermLabel} Sınav Soruları`
                      : printScope === 'tum-dersler-tahmin'
                      ? `${page.course.title} · ${printTermLabel} Tahmin (İlk 20)`
                      : `${page.course.title} · ${printTermLabel} Farklı Yıllarda Çıkanlar`
                    : printTitleText}
                </h2>
              </div>
              <div className="flex items-center gap-2.5">
                {!isForPrint && (
                  <button
                    type="button"
                    onClick={() => handlePrintSinglePage(page.pageNumber)}
                    className="print:hidden px-2.5 py-1 rounded-md border border-teal-700/35 bg-teal-50 hover:bg-teal-100 text-teal-900 text-[11px] font-semibold inline-flex items-center gap-1 transition-colors"
                  >
                    <Printer className="w-3 h-3" />
                    <span>Bu Sayfayı Yazdır</span>
                  </button>
                )}
                <div className="text-right font-mono text-[7.8pt] text-slate-700">
                  <p className="font-bold text-slate-900">
                    {hasQuestions && firstNum && lastNum
                      ? `Soru ${firstNum}–${lastNum} / ${page.courseQuestionCount}`
                      : 'Cevap Anahtarı'}
                  </p>
                  <p>
                    Sayfa {page.pageNumber} / {page.totalPages}
                  </p>
                </div>
              </div>
            </header>

            {/* Left & Right Columns (Sağlı-Sollu / Çift Bölmeli) */}
            {hasQuestions && (
              <div
                className={
                  isForPrint
                    ? 'a4-page-columns'
                    : 'grid grid-cols-2 gap-2.5 sm:gap-5 flex-1 min-h-0'
                }
              >
                <div
                  className={
                    isForPrint
                      ? 'a4-col-left'
                      : 'min-w-0 border-r border-slate-300 pr-2.5 sm:pr-4'
                  }
                >
                  {renderQuestionColumn(
                    page.left,
                    printLayoutMode === 'cift-12' && printDensity === 'standart'
                      ? 'siki'
                      : printDensity
                  )}
                </div>
                <div className={isForPrint ? 'a4-col-right' : 'min-w-0 pl-0.5'}>
                  {renderQuestionColumn(
                    page.right,
                    printLayoutMode === 'cift-12' && printDensity === 'standart'
                      ? 'siki'
                      : printDensity
                  )}
                </div>
              </div>
            )}

            {/* Answer Key Block if placed on this page */}
            {page.answerKey && (
              <div className="a4-answer-key mt-2 pt-2 border-t border-slate-400 shrink-0">
                <p className="font-display text-[8.5pt] font-bold text-slate-900 mb-1.5">
                  Cevap Anahtarı · {page.answerKey.courseTitle}
                </p>
                <div className="grid grid-cols-5 sm:grid-cols-10 gap-1 font-mono text-[7.5pt]">
                  {page.answerKey.items.map((item) => (
                    <div
                      key={item.number}
                      className="px-1.5 py-0.5 rounded border border-slate-300 bg-slate-50 flex items-center justify-between"
                    >
                      <span className="text-slate-600">{item.number}.</span>
                      <span className="font-bold text-slate-950">{item.answer}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Page Footer */}
          <footer className="mt-2 pt-1.5 border-t border-slate-200 flex items-center justify-between font-mono text-[7pt] text-slate-500 shrink-0">
            <span>{page.course.shortTitle} · A4 İki Sütunlu Baskı</span>
            <span>
              Sayfa {page.pageNumber} / {page.totalPages}
            </span>
          </footer>
        </section>
      );
    });
  };

  const renderQuestionWithPredicate = (
    questionText: string,
    sizeClass: string,
    questionNumberPrefix?: string
  ) => {
    const analysis = analyzeQuestionPredicate(questionText);
    const isNegative = analysis.polarity === 'negative';

    return (
      <p className={`${sizeClass} font-serif font-medium text-slate-900 dark:text-slate-50 leading-[1.38] whitespace-pre-line`}>
        {questionNumberPrefix ? (
          <span className="font-mono font-bold text-teal-700 dark:text-teal-400 tabular-nums mr-1.5">
            {questionNumberPrefix}
          </span>
        ) : null}
        {analysis.before}
        {analysis.predicate ? (
          <span
            className={`font-semibold underline decoration-2 underline-offset-4 rounded px-0.5 ${
              isNegative
                ? 'decoration-rose-600 dark:decoration-rose-400 bg-rose-50/85 dark:bg-rose-950/45 text-rose-700 dark:text-rose-300'
                : 'decoration-current text-slate-950 dark:text-white'
            }`}
          >
            {analysis.predicate}
          </span>
        ) : null}
        {analysis.after}
      </p>
    );
  };

  const KindleThemeIcon =
    kindleTheme === 'paper' ? Sun : kindleTheme === 'sepia' ? ScrollText : Moon;

  return (
    <>
      <div
        className="kindle-reader h-full w-full overflow-hidden flex flex-col print:hidden"
        data-kindle-theme={kindleTheme}
      >
      {/* Fixed Compact Kindle Top Reader Toolbar */}
      <header className="shrink-0 kindle-bar pt-safe border-b z-30">
        <div className="max-w-6xl mx-auto px-2 sm:px-3 py-1 space-y-1">
          {/* Row 1: Primary Navigation & Compact Reader Tools */}
          <div className="flex items-center justify-between gap-1">
            <div className="flex items-center gap-1 min-w-0">
              <button
                type="button"
                onClick={onLock}
                aria-label="Ders ekranına dön"
                title="Ders ekranına dön"
                className="h-7.5 sm:h-8 px-2 sm:px-2.5 rounded-lg border kindle-btn-secondary text-[11px] sm:text-xs font-semibold inline-flex items-center gap-1 transition-colors shrink-0 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
                <span>Dersler</span>
              </button>

              {onExitDers && (
                <button
                  type="button"
                  onClick={onExitDers}
                  aria-label="Haber ekranına dön"
                  title="Haber ekranına dön"
                  className="h-7.5 sm:h-8 px-2 sm:px-2.5 rounded-lg border kindle-btn-secondary text-[11px] sm:text-xs font-semibold inline-flex items-center gap-1 transition-colors shrink-0 cursor-pointer"
                >
                  <Newspaper className="w-3.5 h-3.5 shrink-0" />
                  <span>Haberler</span>
                </button>
              )}

              <div className="min-w-0 hidden md:flex items-baseline gap-1.5 pl-1">
                <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 shrink-0">
                  {activeGroupConfig.badge} ·
                </span>
                <h1 className="font-serif text-xs sm:text-sm font-bold text-slate-900 truncate leading-tight">
                  {activeCourse.title}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {activeCourseHasVector && (
                <button
                  type="button"
                  aria-expanded={showVectorExplorer}
                  onClick={() => {
                    setShowVectorExplorer((prev) => !prev);
                    setShowSettingsPanel(false);
                    setOpenDepartmentId(null);
                  }}
                  title="Kitap Özetleri"
                  className={`h-7.5 sm:h-8 px-2 sm:px-2.5 rounded-lg border text-[11px] sm:text-xs font-semibold inline-flex items-center gap-1 transition-colors shrink-0 cursor-pointer ${
                    showVectorExplorer ? 'kindle-btn-active' : 'kindle-btn-secondary'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5 shrink-0" />
                  <span className="hidden sm:inline">Özet</span>
                </button>
              )}

              <button
                type="button"
                aria-expanded={showSettingsPanel}
                onClick={() => {
                  setShowSettingsPanel((prev) => !prev);
                  setShowVectorExplorer(false);
                  setOpenDepartmentId(null);
                }}
                className={`h-7.5 sm:h-8 px-2 sm:px-2.5 rounded-lg border text-[11px] sm:text-xs font-semibold inline-flex items-center gap-1 transition-colors shrink-0 cursor-pointer ${
                  showSettingsPanel ? 'kindle-btn-active' : 'kindle-btn-secondary'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden xs:inline sm:inline">Ayarlar</span>
              </button>

              <button
                type="button"
                onClick={() => setShowMobileMap(true)}
                aria-label="Soru haritası ve başarı istatistikleri"
                className="lg:hidden h-7.5 sm:h-8 px-2 rounded-lg border kindle-btn-secondary text-[11px] font-semibold inline-flex items-center gap-1 transition-colors shrink-0 cursor-pointer"
              >
                <LayoutGrid className="w-3.5 h-3.5 shrink-0" />
                <span className="font-mono tabular-nums">
                  {filteredQuestions.length > 0 ? `${currentIndex + 1}/${filteredQuestions.length}` : '0'}
                </span>
              </button>

              <button
                type="button"
                onClick={onCycleKindleTheme}
                title="Kindle okuma teması (Kağıt · Sepya · Gece)"
                className="h-7.5 sm:h-8 px-2 sm:px-2.5 rounded-lg border kindle-btn-secondary text-[11px] sm:text-xs font-semibold inline-flex items-center gap-1 transition-colors shrink-0 cursor-pointer"
              >
                <KindleThemeIcon className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">{KINDLE_THEME_LABELS[kindleTheme]}</span>
              </button>
            </div>
          </div>

          {/* Row 2: Compact Course Dropdown Selector(s) + Compact 3-Mode Switcher */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-1">
            <div
              ref={departmentSelectorRef}
              className={`flex-1 grid gap-1 ${
                visibleDepartments.length === 1 ? 'grid-cols-1' : 'grid-cols-2'
              }`}
            >
              {visibleDepartments.map((dept) => {
                const deptCourses = COURSES.filter((c) => c.departmentId === dept.id);
                const activeInDept = deptCourses.find((c) => c.id === selectedCourseId);
                const isOpen = openDepartmentId === dept.id;

                let activeDeptSummary = dept.title;
                if (activeInDept) {
                  const activeList = ALL_COURSE_QUESTIONS[activeInDept.id] || [];
                  const saved = progressByCourse[activeInDept.id] || EMPTY_PROGRESS;
                  let cAnswered = 0;
                  for (const q of activeList) {
                    if (saved.answers[q.id]) cAnswered++;
                  }
                  activeDeptSummary =
                    cAnswered > 0
                      ? `${activeInDept.title} (${cAnswered}/${activeList.length})`
                      : `${activeInDept.title} (${activeList.length})`;
                }

                return (
                  <div key={dept.id} className="relative">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-haspopup="listbox"
                      onClick={() => {
                        setOpenDepartmentId((prev) => (prev === dept.id ? null : dept.id));
                        setShowSettingsPanel(false);
                        setShowVectorExplorer(false);
                      }}
                      className={`w-full h-7.5 sm:h-8 text-left rounded-lg border px-2 transition-colors flex items-center justify-between gap-1 cursor-pointer ${
                        isOpen
                          ? 'kindle-btn-active'
                          : activeInDept
                          ? 'kindle-btn-secondary border-2'
                          : 'kindle-btn-secondary'
                      }`}
                    >
                      <div className="min-w-0 flex items-baseline gap-1.5">
                        {visibleDepartments.length > 1 && !activeInDept && (
                          <span className="text-[10px] font-mono uppercase text-slate-500 shrink-0 hidden sm:inline">
                            {deptCourses.length} ders ·
                          </span>
                        )}
                        <p className="font-serif text-[11px] sm:text-xs font-bold truncate leading-none">
                          {activeDeptSummary}
                        </p>
                      </div>

                      <ChevronDown
                        className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    {isOpen && (
                      <div
                        role="listbox"
                        aria-label={`${dept.title} ders listesi`}
                        className="absolute left-0 right-0 top-[calc(100%+4px)] z-40 rounded-xl border kindle-page shadow-xl overflow-hidden min-w-[230px]"
                      >
                        <div className="px-3 py-2 border-b border-slate-200 bg-slate-100 flex items-center justify-between text-[11px] font-semibold text-slate-700">
                          <span className="font-serif">{dept.title}</span>
                          <span className="font-mono tabular-nums text-slate-500">
                            {deptCourses.length} Ders
                          </span>
                        </div>

                        <div className="max-h-[52vh] overflow-y-auto divide-y divide-slate-200">
                          {deptCourses.map((course) => {
                            const list = ALL_COURSE_QUESTIONS[course.id] || [];
                            const dupStats = COURSE_DUPLICATE_STATS[course.id];
                            const saved = progressByCourse[course.id] || EMPTY_PROGRESS;
                            let cAnswered = 0;
                            let cCorrect = 0;
                            for (const q of list) {
                              const ans = saved.answers[q.id];
                              if (ans) {
                                cAnswered++;
                                if (ans === q.correctAnswer) cCorrect++;
                              }
                            }
                            const isSelected = course.id === selectedCourseId;
                            return (
                              <button
                                key={course.id}
                                type="button"
                                role="option"
                                aria-selected={isSelected}
                                onClick={() => handleSelectCourse(course.id)}
                                className={`w-full min-h-[44px] text-left px-3 py-2 transition-colors flex items-center justify-between gap-2.5 ${
                                  isSelected
                                    ? 'bg-teal-50 text-slate-950 font-semibold'
                                    : 'bg-white hover:bg-slate-100 text-slate-900'
                                }`}
                              >
                                <div className="min-w-0 flex items-center gap-2.5">
                                  <span
                                    className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                                      isSelected
                                        ? 'kindle-btn-primary'
                                        : 'bg-slate-100 text-slate-500'
                                    }`}
                                  >
                                    {isSelected ? (
                                      <Check className="w-3.5 h-3.5" />
                                    ) : (
                                      <BookOpen className="w-3 h-3" />
                                    )}
                                  </span>
                                  <div className="min-w-0">
                                    <p className="font-serif text-xs sm:text-sm font-bold leading-snug">
                                      {course.title}
                                    </p>
                                    <p className="text-[11px] font-mono tabular-nums text-slate-500">
                                      {list.length} Tekil Soru
                                      {dupStats.removedCount > 0 ? ` (-${dupStats.removedCount} tekrar)` : ''}
                                    </p>
                                  </div>
                                </div>

                                <span className="text-[11px] font-mono tabular-nums shrink-0 text-slate-600">
                                  {cAnswered > 0
                                    ? `${cAnswered}/${list.length} · ${cCorrect}D`
                                    : 'Yeni'}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Compact 3-Mode Book Switcher */}
            <div className="grid grid-cols-3 sm:w-auto items-center gap-0.5 p-0.5 rounded-lg kindle-surface border shrink-0">
              <button
                type="button"
                onClick={() => {
                  setOsymGuideTab(null);
                  setStudyMode('soru-cevap');
                }}
                className={`h-6.5 sm:h-7 px-2 sm:px-2.5 rounded-md text-[11px] sm:text-xs font-semibold transition-colors whitespace-nowrap flex items-center justify-center cursor-pointer ${
                  studyMode === 'soru-cevap' && !osymGuideTab
                    ? 'kindle-btn-active'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                Soru-Cevap
              </button>
              <button
                type="button"
                onClick={() => {
                  setOsymGuideTab(null);
                  setStudyMode('liste');
                }}
                className={`h-6.5 sm:h-7 px-2 sm:px-2.5 rounded-md text-[11px] sm:text-xs font-semibold transition-colors whitespace-nowrap flex items-center justify-center gap-1 cursor-pointer ${
                  studyMode === 'liste' && !osymGuideTab
                    ? 'kindle-btn-active'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <ListChecks className="hidden sm:inline w-3 h-3 shrink-0" />
                <span>Liste</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setOsymGuideTab(null);
                  setStudyMode('deneme');
                }}
                className={`h-6.5 sm:h-7 px-2 sm:px-2.5 rounded-md text-[11px] sm:text-xs font-semibold transition-colors whitespace-nowrap flex items-center justify-center cursor-pointer ${
                  studyMode === 'deneme' && !osymGuideTab
                    ? 'kindle-btn-active'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                Deneme
              </button>
            </div>
          </div>

          {/* ÖSYM Özel Rehber Şeridi: Kontenjanlar, Çarpım Tablosu, DGS Sayısal, Kazanma Püfleri */}
          {activeAccessGroup === 'osym' && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 pt-0.5">
              {(
                [
                  { id: 'kontenjanlar', label: 'Kontenjanlar (Harita/Geomatik)' },
                  { id: 'carpim', label: 'Çarpım Tablosu' },
                  { id: 'sayisal', label: 'DGS Sayısal Konu' },
                  { id: 'puflar', label: 'Kazanma Püfleri' },
                ] as { id: OsymGuideTabId; label: string }[]
              ).map((item) => {
                const isActive = osymGuideTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => {
                      setShowSettingsPanel(false);
                      setOpenDepartmentId(null);
                      setOsymGuideTab((prev) => (prev === item.id ? null : item.id));
                    }}
                    className={`h-7 sm:h-7.5 px-2 rounded-lg border text-[11px] sm:text-xs font-semibold truncate transition-colors cursor-pointer ${
                      isActive ? 'kindle-btn-active border-2' : 'kindle-btn-secondary'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          )}

          {/* Active Filters Quiet Strip (when active) */}
          {(selectedTopic !== 'tumu' || isShuffled || showOnlyCorrectOption || defaultsFeedback) && (
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 pt-0.5">
              <span className="font-serif font-semibold text-slate-900">{activeFilterLabel}</span>
              <span className="font-mono tabular-nums text-slate-500">({filteredQuestions.length} soru)</span>
              {selectedCourseId === 'dsi-teknikerlik' && selectedTopic !== 'tumu' && (
                <button
                  type="button"
                  onClick={() => setSelectedTopic('tumu')}
                  className="min-h-[34px] inline-flex items-center gap-1.5 px-3 rounded-lg border kindle-btn-secondary text-xs font-semibold"
                >
                  <span>Konu Filtresini Kaldır</span>
                  <X className="w-3.5 h-3.5 shrink-0" />
                </button>
              )}
              {isShuffled && <span className="font-mono text-[11px]">· Karışık</span>}
              {showOnlyCorrectOption && <span className="font-mono text-[11px]">· Sadece Cevap Şıkkı</span>}
              {defaultsFeedback && <span className="font-semibold text-emerald-700">· {defaultsFeedback}</span>}
            </div>
          )}

          {/* Expandable Kitap Özetleri Drawer (Scrollable Inside Fixed Frame) */}
          {activeCourseHasVector && showVectorExplorer && (
            <div className="max-h-[65vh] overflow-y-auto pt-1">
              <CourseVectorExplorer
                key={selectedCourseId}
                store={courseVectorStore}
                loading={courseVectorLoading}
                error={courseVectorError}
                onClose={() => setShowVectorExplorer(false)}
              />
            </div>
          )}

          {/* Expandable Seçim & Ayarlar Drawer (Scrollable Inside Fixed Frame) */}
          {showSettingsPanel && (
            <div className="max-h-[68vh] overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                <span className="font-serif text-base font-bold text-slate-900">
                  Seçim &amp; Okuma Ayarları · {activeFilterLabel} ({filteredQuestions.length} soru)
                </span>
                <button
                  type="button"
                  onClick={() => setShowSettingsPanel(false)}
                  className="min-h-[42px] px-4 rounded-xl border kindle-btn-secondary text-sm font-semibold inline-flex items-center gap-1.5"
                >
                  <X className="w-4 h-4" />
                  <span>Kapat</span>
                </button>
              </div>
              {/* 1. Dönem / Sınav Yılı Seçimi */}
              {selectedCourseId === 'dsi-teknikerlik' ? (
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Sınav Yılı Seçimi (Aktif / Pasif)
                    </p>
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                      <button
                        type="button"
                        onClick={() => handleApplyDsiYearsPreset(ALL_DSI_YEAR_KEYS)}
                        className="px-2 py-0.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 font-medium whitespace-nowrap transition-colors"
                      >
                        Tümünü Aktif Et
                      </button>
                      <button
                        type="button"
                        onClick={() => handleApplyDsiYearsPreset(PAST_DSI_YEAR_KEYS)}
                        className="px-2 py-0.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 font-medium whitespace-nowrap transition-colors"
                      >
                        Sadece Geçmiş Yıllar
                      </button>
                      <button
                        type="button"
                        onClick={() => handleApplyDsiYearsPreset(['2026'])}
                        className="px-2 py-0.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 font-medium whitespace-nowrap transition-colors"
                      >
                        Sadece 2026
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {DSI_YEAR_CONFIG.map((yr) => {
                      const isActive = activeDsiYears.includes(yr.key);
                      const count = dsiYearCounts[yr.key];
                      return (
                        <button
                          key={yr.key}
                          type="button"
                          aria-pressed={isActive}
                          onClick={() => handleToggleDsiYear(yr.key)}
                          className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs border inline-flex items-center gap-2 whitespace-nowrap font-mono tabular-nums transition-colors ${
                            isActive
                              ? 'border-teal-700 bg-teal-700 text-white font-semibold dark:border-teal-500 dark:bg-teal-600'
                              : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 font-medium hover:bg-slate-50 dark:hover:bg-slate-800'
                          }`}
                        >
                          <span className="font-sans">
                            {yr.label} ({yr.key === '2026' && dsi2026BankLoading && count === 0 ? '...' : count})
                          </span>
                          <span
                            className={`text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded ${
                              isActive
                                ? 'bg-white/20 text-white'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                            }`}
                          >
                            {isActive ? 'Aktif' : 'Pasif'}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* DSİ ÜDS Deneme, Kitapçıklar, Soru Türet & Konu Dağılımı (Seçim & Ayarlar içinde tek merkez) */}
                  <div className="pt-2.5 border-t border-slate-200/80 dark:border-slate-700/80 space-y-2.5">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      İhtimalli Deneme, Kitapçıklar ve Konu Dağılımı
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        aria-expanded={dsiGuideTab === 'deneme'}
                        onClick={() => {
                          if (dsiGuideTab === 'deneme') {
                            setDsiGuideTab(null);
                          } else {
                            setDsiGuideTab('deneme');
                            setMockExamLaunchNonce((n) => n + 1);
                          }
                        }}
                        className={`min-h-[34px] px-3.5 py-1.5 rounded-lg text-xs font-semibold border inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                          dsiGuideTab === 'deneme'
                            ? 'border-teal-700 bg-teal-700 text-white dark:border-teal-500 dark:bg-teal-600'
                            : 'border-teal-700/50 bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white'
                        }`}
                      >
                        <Trophy className="w-3.5 h-3.5 shrink-0" />
                        <span>İhtimalli Deneme Sınavı</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          if (focusFilter !== 'tum') {
                            handleSelectFocusFilter('tum');
                          }
                          setDsiGuideTab(null);
                          setShowSettingsPanel(false);
                          handleApplyDsiYearsPreset(PAST_DSI_YEAR_KEYS, true);
                        }}
                        className="min-h-[34px] px-3.5 py-1.5 rounded-lg border border-teal-700/40 dark:border-teal-500/50 bg-teal-50/75 dark:bg-teal-950/45 hover:bg-teal-100/80 dark:hover:bg-teal-900/60 text-teal-900 dark:text-teal-100 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap font-mono tabular-nums transition-colors"
                      >
                        <BookOpen className="w-3.5 h-3.5 shrink-0" />
                        <span className="font-sans">Geçmiş Sorular ({pastDsiQuestions.length})</span>
                      </button>

                      <button
                        type="button"
                        aria-expanded={dsiGuideTab === 'kitapciklar'}
                        onClick={() =>
                          setDsiGuideTab((prev) => (prev === 'kitapciklar' ? null : 'kitapciklar'))
                        }
                        className={`min-h-[34px] px-3.5 py-1.5 rounded-lg text-xs font-semibold border inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                          dsiGuideTab === 'kitapciklar'
                            ? 'border-teal-700 bg-teal-700 text-white dark:border-teal-500 dark:bg-teal-600'
                            : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        <FileText className="w-3.5 h-3.5 shrink-0" />
                        <span>Kitapçıklar (2015–2026)</span>
                      </button>

                      <button
                        type="button"
                        aria-expanded={dsiGuideTab === 'soru-turet'}
                        onClick={() =>
                          setDsiGuideTab((prev) => (prev === 'soru-turet' ? null : 'soru-turet'))
                        }
                        className={`min-h-[34px] px-3.5 py-1.5 rounded-lg text-xs font-semibold border inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                          dsiGuideTab === 'soru-turet'
                            ? 'border-teal-700 bg-teal-700 text-white dark:border-teal-500 dark:bg-teal-600'
                            : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        <ListChecks className="w-3.5 h-3.5 shrink-0" />
                        <span>Soru Türet (5T · 10O · 5Z)</span>
                      </button>

                      <button
                        type="button"
                        aria-expanded={dsiGuideTab === 'dagilim'}
                        onClick={() =>
                          setDsiGuideTab((prev) => (prev === 'dagilim' ? null : 'dagilim'))
                        }
                        className={`min-h-[34px] px-3.5 py-1.5 rounded-lg text-xs font-semibold border inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                          dsiGuideTab === 'dagilim'
                            ? 'border-teal-700 bg-teal-700 text-white dark:border-teal-500 dark:bg-teal-600'
                            : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        <TrendingUp className="w-3.5 h-3.5 shrink-0" />
                        <span>Konu Dağılımı</span>
                      </button>
                    </div>

                    {dsiGuideTab && (
                      <div
                        className="rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 p-3.5 md:p-4 space-y-3 select-none"
                        onCopy={(e) => e.preventDefault()}
                        onCut={(e) => e.preventDefault()}
                        onContextMenu={(e) => e.preventDefault()}
                        onDragStart={(e) => e.preventDefault()}
                      >
                        <div className="flex items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
                          <span className="font-display text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-50">
                            {dsiGuideTab === 'deneme'
                              ? 'İhtimalli Deneme Sınavı (Geçmiş Sınavlar + 2026 Mevzuat)'
                              : dsiGuideTab === 'kitapciklar'
                              ? 'DSİ ÜDS Kitapçıkları (2015 · 2018 · 2021 · 2026)'
                              : dsiGuideTab === 'soru-turet'
                              ? '2026 Güncel Mevzuat Soru Türetici (5 Temel · 10 Orta · 5 Zor)'
                              : 'DSİ ÜDS Konu Dağılımı Analizi (2009 · 2018 · 2021)'}
                          </span>
                          <button
                            type="button"
                            onClick={() => setDsiGuideTab(null)}
                            className="min-h-[28px] px-2.5 py-0.5 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white text-[11px] font-semibold inline-flex items-center gap-1 whitespace-nowrap transition-colors"
                          >
                            <X className="w-3 h-3 shrink-0" />
                            <span>Kapat</span>
                          </button>
                        </div>

                        {dsiGuideTab === 'kitapciklar' ||
                        dsiGuideTab === 'soru-turet' ||
                        dsiGuideTab === 'deneme' ? (
                          <Dsi2026Studio
                            activeSubTab={dsiGuideTab}
                            onSwitchSubTab={(tab) => setDsiGuideTab(tab)}
                            pastQuestions={pastDsiQuestions}
                            onJumpToPastExam={(termScope) => {
                              const targetYear: DsiExamYearKey =
                                termScope === 'yaz-okulu' ? '2021' : '2018';
                              if (focusFilter !== 'tum') {
                                handleSelectFocusFilter('tum');
                              }
                              setDsiGuideTab(null);
                              setShowSettingsPanel(false);
                              handleApplyDsiYearsPreset([targetYear], true);
                            }}
                            requestedHistoricalTopic={requestedHistoricalTopic}
                            mockExamLaunchNonce={mockExamLaunchNonce}
                          />
                        ) : (
                          <div className="space-y-3">
                            <div className="rounded-xl border border-slate-200/90 dark:border-slate-700/80 bg-slate-50/60 dark:bg-slate-800/40 px-3.5 py-2.5 text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                              <span className="font-semibold text-slate-900 dark:text-slate-50">
                                Sınav Eğilimi:
                              </span>{' '}
                              2018 ve 2021 sınavlarındaki 100 sorunun tamamı DSİ teşkilat birimleri, HES/Barajlar, 5018/Strateji, İşletme-Bakım, TAKK laboratuvarları, İş Makineleri, Kamulaştırma-Toplulaştırma ve İçmesuyu/Atıksu mevzuatından sorulmuştur. Genel mevzuat-Anayasa-657 soruları yalnızca 2009 sınavında (66 soru) yer almıştır.
                            </div>

                            <div className="overflow-x-auto">
                              <table className="w-full text-left border-collapse text-xs">
                                <thead>
                                  <tr className="border-b border-slate-200 dark:border-slate-700 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                    <th className="py-2 pr-3">Konu Başlığı</th>
                                    <th className="py-2 px-2 text-right font-mono tabular-nums whitespace-nowrap">
                                      2021 GYS
                                    </th>
                                    <th className="py-2 px-2 text-right font-mono tabular-nums whitespace-nowrap">
                                      2018 ÜDS
                                    </th>
                                    <th className="py-2 px-2 text-right font-mono tabular-nums whitespace-nowrap">
                                      2009 GYS
                                    </th>
                                    <th className="py-2 px-2 text-right font-mono tabular-nums whitespace-nowrap">
                                      Son 2 Sınav
                                    </th>
                                    <th className="py-2 pl-3 text-right whitespace-nowrap">İşlem</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                  {dsiTopicStats.map((row) => {
                                    const isActiveTopic = selectedTopic === row.topic.title;
                                    const priorityColor =
                                      row.topic.priorityLabel === 'Çok Yüksek'
                                        ? 'text-teal-700 dark:text-teal-300'
                                        : row.topic.priorityLabel === 'Yüksek'
                                        ? 'text-amber-700 dark:text-amber-300'
                                        : row.topic.priorityLabel === 'Orta'
                                        ? 'text-slate-600 dark:text-slate-300'
                                        : 'text-slate-400 dark:text-slate-500';
                                    return (
                                      <tr
                                        key={row.topic.id}
                                        className={`transition-colors ${
                                          isActiveTopic
                                            ? 'bg-teal-50/70 dark:bg-teal-950/35'
                                            : 'hover:bg-slate-50/70 dark:hover:bg-slate-800/40'
                                        }`}
                                      >
                                        <td className="py-2.5 pr-3 min-w-[210px]">
                                          <div className="space-y-1">
                                            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                                              <span className="font-semibold text-slate-900 dark:text-slate-100">
                                                {row.topic.title}
                                              </span>
                                              <span className={`text-[11px] font-semibold ${priorityColor}`}>
                                                · {row.topic.priorityLabel}
                                              </span>
                                            </div>
                                            <div className="h-1.5 w-full max-w-[240px] rounded-sm bg-slate-100 dark:bg-slate-800 overflow-hidden">
                                              <div
                                                className="h-full bg-teal-700 dark:bg-teal-400 transition-all"
                                                style={{ width: `${Math.min(100, row.pctRecent * 4)}%` }}
                                              />
                                            </div>
                                          </div>
                                        </td>
                                        <td className="py-2.5 px-2 text-right font-mono tabular-nums whitespace-nowrap text-slate-800 dark:text-slate-200">
                                          <span className="font-semibold">{row.y2021}</span>{' '}
                                          <span className="text-[11px] text-slate-400 dark:text-slate-500">
                                            (%{row.pct2021})
                                          </span>
                                        </td>
                                        <td className="py-2.5 px-2 text-right font-mono tabular-nums whitespace-nowrap text-slate-800 dark:text-slate-200">
                                          <span className="font-semibold">{row.y2018}</span>{' '}
                                          <span className="text-[11px] text-slate-400 dark:text-slate-500">
                                            (%{row.pct2018})
                                          </span>
                                        </td>
                                        <td className="py-2.5 px-2 text-right font-mono tabular-nums whitespace-nowrap text-slate-600 dark:text-slate-400">
                                          <span>{row.y2009}</span>{' '}
                                          <span className="text-[11px] text-slate-400 dark:text-slate-500">
                                            (%{row.pct2009})
                                          </span>
                                        </td>
                                        <td className="py-2.5 px-2 text-right font-mono tabular-nums whitespace-nowrap font-semibold text-teal-800 dark:text-teal-300">
                                          {row.recentTotal} / 100
                                        </td>
                                        <td className="py-2.5 pl-3 text-right whitespace-nowrap">
                                          <div className="inline-flex items-center gap-1.5">
                                            <button
                                              type="button"
                                              onClick={() => {
                                                setDsiGuideTab('kitapciklar');
                                                setRequestedHistoricalTopic({
                                                  topicTitle: row.topic.shortTitle,
                                                  nonce: Date.now(),
                                                });
                                              }}
                                              className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 text-[11px] font-medium transition-colors"
                                            >
                                              Kitapçıkta Gör
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() => {
                                                const nextTopic =
                                                  selectedTopic === row.topic.title
                                                    ? 'tumu'
                                                    : row.topic.title;
                                                setSelectedTopic(nextTopic);
                                                setCurrentIndex(0);
                                                if (focusFilter !== 'tum') {
                                                  handleSelectFocusFilter('tum');
                                                }
                                                if (nextTopic !== 'tumu') {
                                                  setActiveDsiYears(PAST_DSI_YEAR_KEYS);
                                                  setDsiGuideTab(null);
                                                  setShowSettingsPanel(false);
                                                  window.requestAnimationFrame(() => {
                                                    questionWorkspaceRef.current?.scrollIntoView({
                                                      behavior: 'smooth',
                                                      block: 'start',
                                                    });
                                                  });
                                                }
                                              }}
                                              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border font-mono tabular-nums transition-colors ${
                                                isActiveTopic
                                                  ? 'border-teal-700 bg-teal-700 text-white dark:border-teal-500 dark:bg-teal-600'
                                                  : 'border-teal-600/40 bg-white dark:bg-slate-900 text-teal-700 dark:text-teal-300 hover:bg-teal-50/70 dark:hover:bg-teal-950/40'
                                              }`}
                                            >
                                              {isActiveTopic ? 'Seçili ×' : `Çöz (${row.total})`}
                                            </button>
                                          </div>
                                        </td>
                                      </tr>
                                    );
                                  })}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {isDgsCourse(selectedCourseId) ? 'Sınav Yılı Seçimi' : 'Dönem Seçimi'}
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleSelectTerm('tumu')}
                      className={`min-h-[34px] px-3.5 py-1 rounded-full text-xs border transition-colors ${
                        selectedTerm === 'tumu'
                          ? 'border-teal-700 bg-teal-700 text-white font-semibold dark:border-teal-500 dark:bg-teal-600'
                          : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 font-medium hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      Tümü ({courseQuestions.length})
                    </button>
                    {isDgsCourse(selectedCourseId)
                      ? DGS_EXAM_TERM_TABS.filter((tab) => dgsTermCounts[tab.id] > 0).map((tab) => {
                          const count = dgsTermCounts[tab.id];
                          return (
                            <button
                              key={tab.id}
                              type="button"
                              onClick={() => handleSelectTerm(tab.id)}
                              className={`min-h-[34px] px-3.5 py-1 rounded-full text-xs border transition-colors ${
                                selectedTerm === tab.id
                                  ? 'border-teal-700 bg-teal-700 text-white font-semibold dark:border-teal-500 dark:bg-teal-600'
                                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 font-medium hover:bg-slate-50 dark:hover:bg-slate-800'
                              }`}
                            >
                              {tab.label} ({count})
                            </button>
                          );
                        })
                      : EXAM_TERM_GROUP_TABS.map((tab) => {
                          const count = termGroupCounts[tab.id];
                          const tabLabel = getTermScopeLabel(selectedCourseId, tab.id);
                          return (
                            <button
                              key={tab.id}
                              type="button"
                              onClick={() => handleSelectTerm(tab.id)}
                              className={`min-h-[34px] px-3.5 py-1 rounded-full text-xs border transition-colors ${
                                selectedTerm === tab.id
                                  ? 'border-teal-700 bg-teal-700 text-white font-semibold dark:border-teal-500 dark:bg-teal-600'
                                  : count === 0
                                  ? 'border-slate-200/70 dark:border-slate-800 bg-slate-100/60 dark:bg-slate-900/50 text-slate-400 dark:text-slate-500 font-medium'
                                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 font-medium hover:bg-slate-50 dark:hover:bg-slate-800'
                              }`}
                            >
                              {tabLabel} ({count})
                            </button>
                          );
                        })}
                  </div>
                </div>
              )}

              {/* 2. Soru Seçimi */}
              <div className="space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Soru Seçimi
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleSelectFocusFilter('tum')}
                    className={`min-h-[34px] px-3.5 py-1 rounded-full text-xs border transition-colors ${
                      focusFilter === 'tum'
                        ? 'border-slate-900 bg-slate-900 text-white font-semibold dark:border-slate-100 dark:bg-slate-100 dark:text-slate-900'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 font-medium hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    Dönem Soruları ({termQuestions.length})
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSelectFocusFilter('tahmin')}
                    className={`min-h-[34px] px-3.5 py-1 rounded-full text-xs border transition-colors inline-flex items-center gap-1.5 ${
                      focusFilter === 'tahmin'
                        ? 'border-indigo-700 bg-indigo-700 text-white font-semibold dark:border-indigo-500 dark:bg-indigo-600'
                        : 'border-indigo-200 dark:border-indigo-800/70 bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 font-medium hover:bg-indigo-50/70 dark:hover:bg-indigo-950/40'
                    }`}
                  >
                    <TrendingUp className="w-3.5 h-3.5 shrink-0" />
                    <span>Çıkabilecek Sorular ({predictedQuestions.length})</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSelectFocusFilter('farkli-yillar')}
                    className={`min-h-[34px] px-3.5 py-1 rounded-full text-xs border transition-colors inline-flex items-center gap-1.5 ${
                      focusFilter === 'farkli-yillar'
                        ? 'border-amber-600 bg-amber-600 text-white font-semibold dark:border-amber-500 dark:bg-amber-600'
                        : 'border-amber-200 dark:border-amber-800/70 bg-white dark:bg-slate-900 text-amber-800 dark:text-amber-300 font-medium hover:bg-amber-50/70 dark:hover:bg-amber-950/40'
                    }`}
                  >
                    <Calendar className="w-3.5 h-3.5 shrink-0" />
                    <span>Farklı Yıllarda Çıkanlar ({multiYearQuestionsCount})</span>
                  </button>

                  {wrongQuestionIds.size > 0 && (
                    <button
                      type="button"
                      onClick={() => handleSelectFocusFilter('yanlislar')}
                      className={`min-h-[34px] px-3.5 py-1 rounded-full text-xs border transition-colors ${
                        focusFilter === 'yanlislar'
                          ? 'border-rose-700 bg-rose-700 text-white font-semibold dark:border-rose-500 dark:bg-rose-600'
                          : 'border-rose-200 dark:border-rose-800/70 bg-white dark:bg-slate-900 text-rose-700 dark:text-rose-300 font-medium hover:bg-rose-50/70 dark:hover:bg-rose-950/40'
                      }`}
                    >
                      Yanlışlarım ({wrongQuestionIds.size})
                    </button>
                  )}
                </div>

                {focusFilter === 'tahmin' && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <span className="text-[11px] font-medium text-indigo-800 dark:text-indigo-300 mr-1">
                      Tahmin Sayısı:
                    </span>
                    {([20, 40, 60] as const).map((limitOpt) => (
                      <button
                        key={limitOpt}
                        type="button"
                        onClick={() => setPredictionLimit(limitOpt)}
                        className={`px-3 py-1 rounded-full text-[11px] border transition-colors ${
                          predictionLimit === limitOpt
                            ? 'border-indigo-700 bg-indigo-700 text-white font-semibold dark:border-indigo-500 dark:bg-indigo-600'
                            : 'border-indigo-200 dark:border-indigo-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 font-medium'
                        }`}
                      >
                        {limitOpt === 20 ? 'İlk 20' : `İlk ${limitOpt}`}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* 3. Görünüm & İstatistik */}
              <div className="space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Görünüm &amp; İstatistik
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleToggleQuestionMeta}
                    aria-pressed={showQuestionMeta}
                    className={`min-h-[34px] px-3.5 py-1 rounded-full text-xs font-medium border inline-flex items-center gap-1.5 transition-colors ${
                      showQuestionMeta
                        ? 'border-amber-500/60 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-200'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    {showQuestionMeta ? (
                      <Eye className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <EyeOff className="w-3.5 h-3.5 shrink-0" />
                    )}
                    <span>{showQuestionMeta ? 'Yıl & İstatistik: Açık' : 'Yıl & İstatistik: Kapalı'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleToggleShuffle}
                    className={`min-h-[34px] px-3.5 py-1 rounded-full text-xs font-medium border inline-flex items-center gap-1.5 transition-colors ${
                      isShuffled
                        ? 'border-teal-600/50 bg-teal-50 dark:bg-teal-950/40 text-teal-800 dark:text-teal-200'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Shuffle className="w-3.5 h-3.5" />
                    <span>{isShuffled ? 'Karışık Sıra: Açık' : 'Soruları Karıştır: Kapalı'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowAllAnswersInList((prev) => !prev)}
                    className={`min-h-[34px] px-3.5 py-1 rounded-full text-xs font-medium border inline-flex items-center gap-1.5 transition-colors ${
                      showAllAnswersInList
                        ? 'border-teal-600/50 bg-teal-50 dark:bg-teal-950/40 text-teal-800 dark:text-teal-200'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    {showAllAnswersInList ? (
                      <Eye className="w-3.5 h-3.5" />
                    ) : (
                      <EyeOff className="w-3.5 h-3.5" />
                    )}
                    <span>{showAllAnswersInList ? 'Liste Cevapları: Açık' : 'Liste Cevapları: Gizli'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleToggleOnlyCorrectOption}
                    aria-pressed={showOnlyCorrectOption}
                    className={`min-h-[34px] px-3.5 py-1 rounded-full text-xs font-medium border inline-flex items-center gap-1.5 transition-colors ${
                      showOnlyCorrectOption
                        ? 'border-emerald-600/60 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {showOnlyCorrectOption
                        ? 'Sadece Cevap Şıklarını Göster: Açık'
                        : 'Sadece Cevap Şıklarını Göster: Kapalı'}
                    </span>
                  </button>
                </div>
              </div>

              {/* 4. Çıktı Ayarları & İşlemler (DSİ ÜDS için A4 çıktı ayarları ve işlemleri kapalıdır) */}
              <div className="space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {selectedCourseId === 'dsi-teknikerlik'
                    ? 'İşlemler'
                    : 'A4 Çıktı Ayarları & İşlemler'}
                </p>

                {selectedCourseId !== 'dsi-teknikerlik' && (
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                    <span className="text-slate-500 dark:text-slate-400 font-medium mr-1">Düzen:</span>
                    {(
                      [
                        { id: 'sayfali', label: 'Sayfalı A4' },
                        { id: 'cift-12', label: 'Çift 12' },
                        { id: 'tek-sayfa', label: 'Tek Sayfa' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setPrintLayoutMode(opt.id);
                          if (opt.id === 'cift-12') setPrintDensity('kompakt');
                        }}
                        className={`px-3 py-1 rounded-full border transition-colors ${
                          printLayoutMode === opt.id
                            ? 'border-teal-700 bg-teal-700 text-white font-semibold dark:border-teal-500 dark:bg-teal-600'
                            : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}

                    <span className="text-slate-300 dark:text-slate-600 mx-1">·</span>
                    <span className="text-slate-500 dark:text-slate-400 font-medium mr-1">Cevap:</span>
                    {(
                      [
                        { id: 'anahtar-sonda', label: 'Sonda' },
                        { id: 'soru-ici', label: 'Soruda' },
                        { id: 'cevapsiz', label: 'Cevapsız' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setPrintAnswerMode(opt.id)}
                        className={`px-3 py-1 rounded-full border transition-colors ${
                          printAnswerMode === opt.id
                            ? 'border-amber-600 bg-amber-600 text-white font-semibold'
                            : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}

                    <span className="text-slate-300 dark:text-slate-600 mx-1">·</span>
                    <span className="text-slate-500 dark:text-slate-400 font-medium mr-1">Yerleşim:</span>
                    {(
                      [
                        { id: 'kompakt', label: 'Kompakt' },
                        { id: 'siki', label: 'Sıkı' },
                        { id: 'standart', label: 'Standart' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setPrintDensity(opt.id)}
                        className={`px-3 py-1 rounded-full border transition-colors ${
                          printDensity === opt.id
                            ? 'border-slate-900 dark:border-slate-100 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-semibold'
                            : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {selectedCourseId !== 'dsi-teknikerlik' && (
                    <button
                      type="button"
                      onClick={() => handleOpenPrintModal()}
                      className="min-h-[34px] px-3.5 py-1 rounded-full text-xs font-medium border border-teal-600/40 bg-white dark:bg-slate-900 text-teal-700 dark:text-teal-300 hover:bg-teal-50/70 dark:hover:bg-teal-950/40 inline-flex items-center gap-1.5 transition-colors"
                    >
                      <Printer className="w-3.5 h-3.5 shrink-0" />
                      <span>A4 Çıktı Al</span>
                    </button>
                  )}

                  {!confirmReset ? (
                    <button
                      type="button"
                      onClick={() => setConfirmReset(true)}
                      disabled={stats.answered === 0 && !courseState.examSubmitted}
                      className="min-h-[34px] px-3.5 py-1 rounded-full text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:pointer-events-none inline-flex items-center gap-1.5 transition-colors"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>İlerlemeyi Sıfırla</span>
                    </button>
                  ) : (
                    <div className="inline-flex items-center gap-1.5 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 rounded-full px-3 py-1">
                      <span className="text-[11px] font-medium text-rose-800 dark:text-rose-200">
                        Sıfırlansın mı?
                      </span>
                      <button
                        type="button"
                        onClick={handleResetActiveScope}
                        className="px-2.5 py-0.5 rounded-full bg-rose-700 hover:bg-rose-800 text-white text-[11px] font-semibold"
                      >
                        Evet
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmReset(false)}
                        className="px-2.5 py-0.5 rounded-full bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-[11px] font-medium border border-slate-200 dark:border-slate-700"
                      >
                        Vazgeç
                      </button>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={onLock}
                    title={
                      activeGroupConfig.passcode
                        ? 'Dersler bölümünü kilitle'
                        : 'Kategori seçimine dön'
                    }
                    className="min-h-[34px] px-3.5 py-1 rounded-full text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 transition-colors"
                  >
                    {activeGroupConfig.passcode ? (
                      <>
                        <Lock className="w-3.5 h-3.5" />
                        <span>Kilitle</span>
                      </>
                    ) : (
                      <>
                        <ChevronLeft className="w-3.5 h-3.5" />
                        <span>Kategoriler</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* 5. Varsayılan Olarak Kaydet */}
              <div className="pt-3 border-t border-slate-200/80 dark:border-slate-700/80 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSaveAsDefaults}
                    className="min-h-[36px] px-4 py-1.5 rounded-full bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                  >
                    <Save className="w-3.5 h-3.5 shrink-0" />
                    <span>Varsayılan Olarak Kaydet</span>
                  </button>

                  {hasCustomDefaults && (
                    <button
                      type="button"
                      onClick={handleApplySavedDefaults}
                      className="min-h-[36px] px-3.5 py-1.5 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-medium transition-colors"
                    >
                      Varsayılanı Uygula
                    </button>
                  )}
                </div>

                {activeCourseStats.removedCount > 0 && (
                  <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    {activeCourseStats.removedCount} aynı soru ayıklandı
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Main Fixed-Viewport Kindle Book Reading Workspace (or ÖSYM Rehber Studio) */}
      {activeAccessGroup === 'osym' && osymGuideTab ? (
        <div className="flex-1 min-h-0 overflow-y-auto pb-safe">
          <OsymRehberStudio
            activeTab={osymGuideTab}
            onSelectTab={(tab) => setOsymGuideTab(tab)}
            onClose={() => setOsymGuideTab(null)}
          />
        </div>
      ) : (
      <div
        ref={questionWorkspaceRef}
        className={`flex-1 min-h-0 overflow-hidden w-full max-w-6xl mx-auto px-0 sm:px-3 py-0 sm:py-1.5 grid grid-cols-1 lg:grid-cols-12 gap-0 lg:gap-2.5 ${
          selectedCourseId === 'dsi-teknikerlik' ? 'select-none' : ''
        }`}
        onCopy={selectedCourseId === 'dsi-teknikerlik' ? (e) => e.preventDefault() : undefined}
        onCut={selectedCourseId === 'dsi-teknikerlik' ? (e) => e.preventDefault() : undefined}
        onContextMenu={
          selectedCourseId === 'dsi-teknikerlik' ? (e) => e.preventDefault() : undefined
        }
      >
        {/* Left Zone: Active Kindle Book Page OR Scrollable List Book */}
        <section className="lg:col-span-8 h-full min-h-0 flex flex-col kindle-page rounded-none sm:rounded-lg border-0 sm:border overflow-hidden">
          {filteredQuestions.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
              <p className="font-serif text-base sm:text-lg font-semibold text-slate-900">
                {selectedCourseId === 'dsi-teknikerlik' && activeDsiYears.length === 0
                  ? 'Tüm sınav yılları pasif durumda. Soruları görmek için en az bir yıl seçin.'
                  : focusFilter === 'tum' && selectedTerm !== 'tumu'
                  ? `${activeCourse.title} için "${selectedTermLabel}" döneminde henüz soru bulunmuyor.`
                  : `${activeCourse.title} · "${activeFilterLabel}" kapsamında görüntülenecek soru bulunamadı.`}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                {selectedCourseId === 'dsi-teknikerlik' && activeDsiYears.length === 0 && (
                  <button
                    type="button"
                    onClick={() => handleApplyDsiYearsPreset(ALL_DSI_YEAR_KEYS)}
                    className="min-h-[50px] px-5 py-2.5 rounded-xl border kindle-btn-primary text-sm font-semibold transition-colors"
                  >
                    Tüm Yılları Aktif Et (2026 · 2021 · 2018 · 2009)
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setSelectedTopic('tumu');
                    handleSelectTerm('tumu');
                    handleSelectFocusFilter('tum');
                  }}
                  className="min-h-[50px] px-5 py-2.5 rounded-xl border kindle-btn-primary text-sm font-semibold transition-colors"
                >
                  Tüm Sorulara Dön
                </button>
              </div>
            </div>
          ) : studyMode === 'liste' ? (
            <div className="h-full min-h-0 flex flex-col overflow-hidden">
              {/* List Mode Ultra-Compact Fixed Header */}
              <div className="shrink-0 px-2.5 sm:px-3.5 py-0.5 border-b border-slate-200 flex items-center justify-between gap-1.5 bg-slate-50">
                <div className="flex items-baseline gap-1 min-w-0">
                  <h2 className="font-serif text-[11px] sm:text-xs font-bold text-slate-900 truncate">
                    {activeCourse.title} · {activeFilterLabel}
                  </h2>
                  <span className="text-[10.5px] text-slate-500 font-mono tabular-nums shrink-0">
                    ({filteredQuestions.length})
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setShowAllAnswersInList((prev) => !prev)}
                  className={`h-6 px-2 rounded text-[10.5px] font-semibold border inline-flex items-center gap-1 transition-colors shrink-0 whitespace-nowrap cursor-pointer ${
                    showAllAnswersInList ? 'kindle-btn-active' : 'kindle-btn-secondary'
                  }`}
                >
                  {showAllAnswersInList ? (
                    <>
                      <EyeOff className="w-3 h-3 shrink-0" />
                      <span>Cevapları Gizle</span>
                    </>
                  ) : (
                    <>
                      <Eye className="w-3 h-3 shrink-0" />
                      <span>Cevapları Göster</span>
                    </>
                  )}
                </button>
              </div>

              {/* Flush 2px Kindle Progress Rule */}
              <div
                className="shrink-0 h-[2px] w-full bg-slate-100 overflow-hidden"
                role="progressbar"
                aria-valuenow={stats.answered}
                aria-valuemin={0}
                aria-valuemax={stats.total}
              >
                <div
                  className="h-full bg-teal-700 transition-all duration-300"
                  style={{
                    width: `${stats.total > 0 ? Math.round((stats.answered / stats.total) * 100) : 0}%`,
                  }}
                />
              </div>

              {/* Internal Scrollable Book Question List */}
              <div ref={listScrollRef} className="flex-1 min-h-0 overflow-y-auto divide-y divide-slate-200">
                {filteredQuestions.map((q, idx) => {
                  const picked = courseState.answers[q.id];
                  const isRevealed = Boolean(courseState.revealed[q.id]);
                  const showItemFeedback = Boolean(
                    picked || isRevealed || showAllAnswersInList || showOnlyCorrectOption
                  );
                  const locked = Boolean(picked || isRevealed || showOnlyCorrectOption);
                  const visibleOptions = showOnlyCorrectOption
                    ? q.options.filter((opt) => opt.key === q.correctAnswer)
                    : q.options;
                  const meta = getQuestionAppearanceMeta(q);
                  const pred = predictionMap.get(q.id);
                  const isCorrect = Boolean(picked && picked === q.correctAnswer);
                  const showPredBadge = Boolean(
                    pred && (focusFilter === 'tahmin' || pred.tier === 'cok-yuksek')
                  );
                  const hasListMetaRow = showPredBadge || showQuestionMeta;

                  return (
                    <article
                      key={q.id}
                      id={`list-q-${q.id}`}
                      className="px-2.5 sm:px-4 py-2 space-y-1.5 scroll-mt-20"
                    >
                      {hasListMetaRow && (
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-1 text-[10.5px]">
                            {showPredBadge && pred && (
                              <span
                                className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded border font-mono font-bold tabular-nums ${
                                  pred.tier === 'cok-yuksek'
                                    ? 'border-indigo-300 dark:border-indigo-700 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-200'
                                    : pred.tier === 'yuksek'
                                    ? 'border-teal-300 dark:border-teal-700 bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-200'
                                    : 'border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                                }`}
                                title={pred.reasons.join(' · ')}
                              >
                                <TrendingUp className="w-3 h-3 shrink-0" />
                                <span>%{pred.probabilityPct} İhtimal</span>
                              </span>
                            )}
                            {showQuestionMeta &&
                              (meta.isMultiYear ? (
                                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded border border-amber-300/90 dark:border-amber-700/70 bg-amber-50 dark:bg-amber-950/50 text-amber-900 dark:text-amber-200 font-semibold font-mono tabular-nums">
                                  <Calendar className="w-3 h-3 text-amber-700 dark:text-amber-300 shrink-0" />
                                  <span>
                                    Farklı Yıllarda ({meta.distinctYears.length} Yıl:{' '}
                                    {meta.distinctYears.join(', ')})
                                  </span>
                                </span>
                              ) : meta.isRepeated ? (
                                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded border border-amber-300/90 dark:border-amber-700/70 bg-amber-50 dark:bg-amber-950/50 text-amber-900 dark:text-amber-200 font-semibold font-mono tabular-nums">
                                  <Calendar className="w-3 h-3 text-amber-700 dark:text-amber-300 shrink-0" />
                                  <span>
                                    {meta.distinctYears[0]} · {meta.appearances.length} Farklı Sınav
                                  </span>
                                </span>
                              ) : (
                                meta.appearances.map((app) => {
                                  const year = getAcademicYear(app.examId, app.examLabel);
                                  const termSuffix = getExamTermSuffix(app.examLabel);
                                  return (
                                    <span
                                      key={`${app.examId}-${app.number}`}
                                      className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium font-mono tabular-nums"
                                    >
                                      <Calendar className="w-3 h-3 text-slate-500 dark:text-slate-400 shrink-0" />
                                      <span>
                                        <strong className="text-slate-900 dark:text-slate-100">
                                          {year}
                                        </strong>{' '}
                                        {termSuffix} · S.{app.number}
                                      </span>
                                    </span>
                                  );
                                })
                              ))}
                          </div>

                          {showQuestionMeta && meta.isRepeated && (
                            <div className="flex flex-wrap items-center gap-1 px-2 py-1 rounded border border-amber-200/80 dark:border-amber-800/50 bg-amber-50/60 dark:bg-amber-950/25 text-[10.5px]">
                              <span className="font-semibold text-amber-900 dark:text-amber-200">
                                Tarihler:
                              </span>
                              {meta.appearances.map((app) => {
                                const year = getAcademicYear(app.examId, app.examLabel);
                                const termSuffix = getExamTermSuffix(app.examLabel);
                                return (
                                  <span
                                    key={`${app.examId}-${app.number}`}
                                    className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 border border-amber-200/80 dark:border-amber-800/60 text-slate-700 dark:text-slate-200 font-mono tabular-nums"
                                  >
                                    <strong className="text-amber-800 dark:text-amber-300">
                                      {year}
                                    </strong>{' '}
                                    {termSuffix} · S.{app.number}
                                  </span>
                                );
                              })}
                            </div>
                          )}

                          {showQuestionMeta && pred && focusFilter === 'tahmin' && pred.reasons.length > 0 && (
                            <div className="flex flex-wrap items-center gap-1 text-[10.5px] text-indigo-800 dark:text-indigo-200">
                              {pred.reasons.map((reason) => (
                                <span
                                  key={reason}
                                  className="px-1.5 py-0.5 rounded bg-indigo-50/80 dark:bg-indigo-950/40 border border-indigo-200/70 dark:border-indigo-800/50"
                                >
                                  {reason}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      )}

                      <div className="flex items-start justify-between gap-1.5">
                        <div className="min-w-0 flex-1">
                          {renderQuestionWithPredicate(q.question, 'text-[14.5px] sm:text-[16px]', `${idx + 1}.`)}
                        </div>
                        {!showItemFeedback && (
                          <button
                            type="button"
                            onClick={() => handleRevealQuestion(q.id)}
                            className="h-5.5 px-1.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-[10px] font-medium text-slate-600 dark:text-slate-300 inline-flex items-center gap-1 transition-colors shrink-0 cursor-pointer"
                          >
                            <Eye className="w-2.5 h-2.5" />
                            <span>Cevap</span>
                          </button>
                        )}
                      </div>

                      {q.imageUrl && (
                        <figure className="rounded-lg border border-slate-200 dark:border-slate-700/80 bg-white p-2 inline-block max-w-full">
                          <img
                            src={withBaseUrl(q.imageUrl)}
                            alt={q.imageAlt || 'Soru görseli'}
                            className="max-h-40 w-auto object-contain rounded"
                            loading="lazy"
                          />
                        </figure>
                      )}

                      <div className="grid grid-cols-1 gap-1.5">
                        {visibleOptions.map((option) => {
                          const isPicked = picked === option.key;
                          const isCorrectOption = option.key === q.correctAnswer;

                          let rowStyle =
                            'border-slate-200/90 dark:border-slate-700/70 bg-white dark:bg-slate-900 hover:border-slate-400 dark:hover:border-slate-500 hover:bg-slate-50/70 dark:hover:bg-slate-800/50';
                          let keyStyle =
                            'bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700';

                          if (showItemFeedback) {
                            if (isCorrectOption) {
                              rowStyle =
                                'border-emerald-500 dark:border-emerald-500 bg-emerald-50/60 dark:bg-emerald-950/30';
                              keyStyle =
                                'bg-emerald-600 text-white border-emerald-600 dark:bg-emerald-500 dark:border-emerald-500';
                            } else if (isPicked) {
                              rowStyle =
                                'border-rose-500 dark:border-rose-500 bg-rose-50/60 dark:bg-rose-950/30';
                              keyStyle =
                                'bg-rose-600 text-white border-rose-600 dark:bg-rose-500 dark:border-rose-500';
                            } else {
                              rowStyle =
                                'border-slate-200/60 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-900/30 opacity-60';
                            }
                          }

                          return (
                            <button
                              key={option.key}
                              type="button"
                              disabled={locked}
                              onClick={() => handleAnswerOption(q, option.key)}
                              className={`w-full text-left min-h-[34px] sm:min-h-[38px] px-2.5 sm:px-3 py-1.5 rounded-lg border transition-colors flex items-center justify-between gap-2 ${rowStyle} ${
                                locked ? 'cursor-default' : 'cursor-pointer'
                              }`}
                            >
                              <div className="flex items-start gap-2 min-w-0">
                                <span
                                  className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full border font-mono text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5 ${keyStyle}`}
                                >
                                  {option.key}
                                </span>
                                <span className="font-serif text-[13px] sm:text-[14.5px] text-slate-800 dark:text-slate-100 leading-snug pt-0.5">
                                  {option.text}
                                </span>
                              </div>

                              {showItemFeedback && isCorrectOption && (
                                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                              )}
                              {showItemFeedback && isPicked && !isCorrectOption && (
                                <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {showItemFeedback && (!showOnlyCorrectOption || Boolean(picked)) && (
                        <div className="text-xs font-medium text-slate-600 dark:text-slate-300 flex flex-wrap items-center gap-2 pt-0.5">
                          <span
                            className={`px-2 py-0.5 rounded-md font-mono font-bold ${
                              isCorrect
                                ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200'
                                : picked
                                ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-200'
                                : 'bg-teal-100 dark:bg-teal-950/60 text-teal-800 dark:text-teal-200'
                            }`}
                          >
                            Doğru Cevap: {q.correctAnswer}
                          </span>
                          {picked && !isCorrect && (
                            <span className="text-rose-700 dark:text-rose-300">
                              Seçiminiz: {picked}
                            </span>
                          )}
                        </div>
                      )}

                      {showItemFeedback && (() => {
                        const vecMatch = !q.noteSummary
                          ? resolveQuestionVectorSummary(courseVectorStore, q)
                          : null;
                        if (!q.noteSummary && !vecMatch) return null;
                        return (
                          <CourseQuestionSummaryCard
                            key={q.id}
                            noteSummary={q.noteSummary}
                            topic={q.topic}
                            vectorSummary={vecMatch?.summary}
                            vectorChunk={vecMatch?.chunk}
                            headingOverride={isDgsCourse(selectedCourseId) ? 'Çözüm Yolu' : undefined}
                            compact
                          />
                        );
                      })()}
                    </article>
                  );
                })}
              </div>

              <div className="shrink-0 px-2.5 py-1 border-t border-slate-200 bg-slate-50 flex justify-end pb-safe">
                <button
                  type="button"
                  onClick={() => listScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="h-7 px-2.5 rounded-md border kindle-btn-secondary text-[11px] font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <ArrowUp className="w-3 h-3 shrink-0" />
                  <span>Başa Dön</span>
                </button>
              </div>
            </div>
          ) : currentQuestion ? (
            <div className="h-full min-h-0 flex flex-col overflow-hidden">
              {/* Flush 2px Hairline Progress Bar at Very Top */}
              <div
                className="shrink-0 h-[2px] w-full bg-slate-100 dark:bg-slate-800 overflow-hidden"
                role="progressbar"
                aria-valuenow={stats.answered}
                aria-valuemin={0}
                aria-valuemax={stats.total}
              >
                <div
                  className="h-full bg-teal-700 dark:bg-teal-400 transition-all duration-300"
                  style={{
                    width: `${stats.total > 0 ? Math.round((stats.answered / stats.total) * 100) : 0}%`,
                  }}
                />
              </div>

              {/* Optional Compact Metadata Strip (Only When Meta or Prediction Badges Exist) */}
              {(() => {
                const meta = getQuestionAppearanceMeta(currentQuestion);
                const pred = predictionMap.get(currentQuestion.id);
                const showPredBadge = Boolean(
                  pred && (focusFilter === 'tahmin' || pred.tier === 'cok-yuksek')
                );
                if (!showPredBadge && !showQuestionMeta) return null;

                return (
                  <div className="shrink-0 px-2.5 sm:px-4 py-1 border-b border-slate-200 space-y-1">
                    <div className="flex flex-wrap items-center gap-1 text-[10.5px]">
                      {showPredBadge && pred && (
                        <span
                          className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded border font-mono font-bold tabular-nums ${
                            pred.tier === 'cok-yuksek'
                              ? 'border-indigo-300 dark:border-indigo-700 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-200'
                              : 'border-teal-300 dark:border-teal-700 bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-200'
                          }`}
                          title={pred.reasons.join(' · ')}
                        >
                          <TrendingUp className="w-3 h-3 shrink-0" />
                          <span>%{pred.probabilityPct} İhtimal</span>
                        </span>
                      )}
                      {showQuestionMeta && (
                        <>
                          {meta.isMultiYear ? (
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded border border-amber-300/90 dark:border-amber-700/70 bg-amber-50 dark:bg-amber-950/50 text-amber-900 dark:text-amber-200 font-semibold">
                              <Calendar className="w-3 h-3 text-amber-700 dark:text-amber-300 shrink-0" />
                              <span>
                                Farklı Yıllarda ({meta.distinctYears.length} Yıl: {meta.distinctYears.join(', ')})
                              </span>
                            </span>
                          ) : meta.isRepeated ? (
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded border border-amber-300/90 dark:border-amber-700/70 bg-amber-50 dark:bg-amber-950/50 text-amber-900 dark:text-amber-200 font-semibold">
                              <Calendar className="w-3 h-3 text-amber-700 dark:text-amber-300 shrink-0" />
                              <span>
                                {meta.distinctYears[0]} · {meta.appearances.length} Farklı Sınav
                              </span>
                            </span>
                          ) : (
                            meta.appearances.map((app) => {
                              const year = getAcademicYear(app.examId, app.examLabel);
                              const termSuffix = getExamTermSuffix(app.examLabel);
                              return (
                                <span
                                  key={`${app.examId}-${app.number}`}
                                  className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-medium text-slate-700 dark:text-slate-200 font-mono tabular-nums"
                                >
                                  <Calendar className="w-3 h-3 text-teal-700 dark:text-teal-400 shrink-0" />
                                  <span>
                                    <strong className="text-slate-900 dark:text-slate-50">
                                      {year}
                                    </strong>{' '}
                                    {termSuffix} · S.{app.number}
                                  </span>
                                </span>
                              );
                            })
                          )}
                          <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                            {activeCourse.departmentId === 'dgs' ? 'ÖSYM' : 'A Grubu'}
                          </span>
                        </>
                      )}
                    </div>

                    {showQuestionMeta && meta.isRepeated && (
                      <div className="flex flex-wrap items-center gap-1 px-2 py-1 rounded border border-amber-200/80 dark:border-amber-800/50 bg-amber-50/70 dark:bg-amber-950/25 text-[10.5px]">
                        <span className="font-semibold text-amber-900 dark:text-amber-200 mr-0.5">
                          Tarihler:
                        </span>
                        {meta.appearances.map((app) => {
                          const year = getAcademicYear(app.examId, app.examLabel);
                          const termSuffix = getExamTermSuffix(app.examLabel);
                          return (
                            <span
                              key={`${app.examId}-${app.number}`}
                              className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 border border-amber-200/90 dark:border-amber-800/70 text-slate-700 dark:text-slate-200 font-mono tabular-nums text-[10px]"
                            >
                              <strong className="text-amber-800 dark:text-amber-300">
                                {year}
                              </strong>{' '}
                              {termSuffix} · S.{app.number}
                            </span>
                          );
                        })}
                      </div>
                    )}

                    {showQuestionMeta && pred && focusFilter === 'tahmin' && pred.reasons.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1 text-[10px] text-indigo-800 dark:text-indigo-200">
                        {pred.reasons.map((reason) => (
                          <span
                            key={reason}
                            className="px-1.5 py-0.5 rounded bg-indigo-50/80 dark:bg-indigo-950/40 border border-indigo-200/70 dark:border-indigo-800/50"
                          >
                            {reason}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* Single-Screen Fitted Kindle Book Page Body & Compact Answer Choices */}
              <div
                ref={questionPageScrollRef}
                className="flex-1 min-h-0 overflow-y-auto px-2.5 sm:px-5 py-2 sm:py-2.5 space-y-2 sm:space-y-2.5"
              >
                {renderQuestionWithPredicate(
                  currentQuestion.question,
                  'text-[14.5px] sm:text-[16.5px]',
                  `${currentIndex + 1}.`
                )}

                {currentQuestion.imageUrl && (
                  <figure className="rounded-lg border border-slate-200 bg-white p-1.5 inline-block max-w-full">
                    <img
                      src={withBaseUrl(currentQuestion.imageUrl)}
                      alt={currentQuestion.imageAlt || 'Soru görseli'}
                      className="max-h-36 sm:max-h-44 w-auto object-contain rounded"
                      loading="lazy"
                    />
                  </figure>
                )}

                {(() => {
                  const applyOnlyCorrect =
                    showOnlyCorrectOption &&
                    (studyMode === 'soru-cevap' || courseState.examSubmitted);
                  const effectiveShowFeedback = showFeedback || applyOnlyCorrect;
                  const visibleOptions = applyOnlyCorrect
                    ? currentQuestion.options.filter(
                        (opt) => opt.key === currentQuestion.correctAnswer
                      )
                    : currentQuestion.options;

                  return (
                    <div className="space-y-1.5" role="radiogroup" aria-label="Soru seçenekleri">
                      {visibleOptions.map((option) => {
                        const isPicked = currentUserAnswer === option.key;
                        const isCorrectOption = option.key === currentQuestion.correctAnswer;

                        let cardStyle =
                          'border-slate-200 bg-white hover:border-slate-400 hover:bg-slate-100';
                        let badgeStyle =
                          'bg-slate-100 text-slate-700 border-slate-300';

                        if (effectiveShowFeedback) {
                          if (isCorrectOption) {
                            cardStyle = 'border-emerald-500 bg-emerald-50 border-2';
                            badgeStyle = 'bg-emerald-600 text-white border-emerald-600';
                          } else if (isPicked) {
                            cardStyle = 'border-rose-500 bg-rose-50 border-2';
                            badgeStyle = 'bg-rose-600 text-white border-rose-600';
                          } else {
                            cardStyle = 'border-slate-200 bg-slate-50 opacity-60';
                          }
                        } else if (isPicked) {
                          cardStyle = 'border-teal-600 bg-teal-50 border-2';
                          badgeStyle = 'bg-teal-700 text-white border-teal-700';
                        }

                        const locked =
                          applyOnlyCorrect ||
                          (studyMode === 'soru-cevap'
                            ? Boolean(currentUserAnswer || currentIsRevealed)
                            : courseState.examSubmitted);

                        return (
                          <button
                            key={option.key}
                            type="button"
                            disabled={locked}
                            onClick={() => handleAnswerOption(currentQuestion, option.key)}
                            className={`w-full text-left min-h-[34px] sm:min-h-[38px] px-2.5 sm:px-3 py-1.5 rounded-lg border transition-colors flex items-center justify-between gap-2 ${cardStyle} ${
                              locked ? 'cursor-default' : 'cursor-pointer'
                            }`}
                          >
                            <div className="flex items-start gap-2 min-w-0">
                              <span
                                className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full border font-mono text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5 ${badgeStyle}`}
                              >
                                {option.key}
                              </span>
                              <span className="font-serif text-[13px] sm:text-[14.5px] text-slate-900 leading-snug pt-0.5">
                                {option.text}
                              </span>
                            </div>

                            {effectiveShowFeedback && isCorrectOption && (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                            )}
                            {effectiveShowFeedback && isPicked && !isCorrectOption && (
                              <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  );
                })()}

                {/* Compact Dual-Coded Feedback Panel */}
                {showFeedback && (
                  <div
                    className={`p-2 sm:p-2.5 rounded-lg border flex items-start gap-2 ${
                      isCurrentCorrect
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-950'
                        : currentUserAnswer
                        ? 'border-rose-500 bg-rose-50 text-rose-950'
                        : 'border-slate-300 bg-slate-100 text-slate-900'
                    }`}
                  >
                    {isCurrentCorrect ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                    ) : currentUserAnswer ? (
                      <XCircle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
                    ) : (
                      <HelpCircle className="w-4 h-4 text-slate-700 shrink-0 mt-0.5" />
                    )}

                    <div className="flex-1 min-w-0 space-y-0.5 text-xs sm:text-sm font-serif">
                      <p className="font-bold leading-snug">
                        {isCurrentCorrect
                          ? `Doğru Cevap (${currentQuestion.correctAnswer})`
                          : currentUserAnswer
                          ? `Yanlış — Seçiminiz: ${currentUserAnswer}, Doğru: ${currentQuestion.correctAnswer}`
                          : `Resmi Cevap Anahtarı: ${currentQuestion.correctAnswer}`}
                      </p>
                      {currentCorrectOption && (
                        <p className="text-slate-700 leading-snug">
                          <span className="font-semibold">{currentQuestion.correctAnswer})</span>{' '}
                          {currentCorrectOption.text}
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* Answer-Based Lecture Note / Vector Textbook Summary Below Answer */}
                {(showFeedback ||
                  (showOnlyCorrectOption &&
                    (studyMode === 'soru-cevap' || courseState.examSubmitted))) && (() => {
                  const vecMatch = !currentQuestion.noteSummary
                    ? resolveQuestionVectorSummary(courseVectorStore, currentQuestion)
                    : null;
                  if (!currentQuestion.noteSummary && !vecMatch) return null;
                  return (
                    <CourseQuestionSummaryCard
                      key={currentQuestion.id}
                      noteSummary={currentQuestion.noteSummary}
                      topic={currentQuestion.topic}
                      vectorSummary={vecMatch?.summary}
                      vectorChunk={vecMatch?.chunk}
                      headingOverride={isDgsCourse(selectedCourseId) ? 'Çözüm Yolu' : undefined}
                      compact
                    />
                  );
                })()}

                {/* Exam Mode Summary Banner if Submitted */}
                {studyMode === 'deneme' && courseState.examSubmitted && (
                  <div className="p-2.5 sm:p-3 rounded-lg border border-slate-300 bg-slate-100 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Trophy className="w-4 h-4 text-slate-800 shrink-0" />
                      <div>
                        <p className="font-serif text-sm font-bold text-slate-900">
                          Deneme Tamamlandı · Puan: {stats.scoreOver100} / 100
                        </p>
                        <p className="text-[11px] sm:text-xs text-slate-600 font-mono tabular-nums">
                          {stats.correct} Doğru · {stats.wrong} Yanlış · {stats.remaining} Boş
                        </p>
                      </div>
                    </div>
                    {wrongQuestionIds.size > 0 && (
                      <button
                        type="button"
                        onClick={() => handleSelectFocusFilter('yanlislar')}
                        className="h-8.5 px-3 rounded-lg border kindle-btn-primary text-xs font-semibold transition-colors cursor-pointer"
                      >
                        Yanlışları İncele ({wrongQuestionIds.size})
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Fixed Compact Kindle Page-Turn Bottom Bar */}
              <div className="shrink-0 px-2.5 sm:px-4 py-1.5 border-t border-slate-200 kindle-bar flex items-center justify-between gap-1.5 pb-safe">
                <button
                  type="button"
                  onClick={() => {
                    handlePrev();
                    questionPageScrollRef.current?.scrollTo({ top: 0, behavior: 'auto' });
                  }}
                  disabled={currentIndex === 0}
                  className="h-8.5 sm:h-9 px-2.5 sm:px-3.5 rounded-lg border kindle-btn-secondary disabled:opacity-35 disabled:pointer-events-none text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1 transition-colors flex-1 sm:flex-none sm:min-w-[104px] cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5 shrink-0" />
                  <span>Önceki</span>
                </button>

                <div className="flex items-center gap-1.5 shrink-0">
                  {studyMode === 'soru-cevap' && !showFeedback && !showOnlyCorrectOption && (
                    <button
                      type="button"
                      onClick={handleRevealCurrent}
                      className="h-8.5 sm:h-9 px-2.5 sm:px-3 rounded-lg border kindle-btn-secondary text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1 transition-colors cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5 shrink-0" />
                      <span>Cevabı Gör</span>
                    </button>
                  )}

                  {studyMode === 'deneme' && !courseState.examSubmitted && (
                    <button
                      type="button"
                      onClick={handleSubmitExam}
                      className="h-8.5 sm:h-9 px-2.5 sm:px-3 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                    >
                      Bitir ({stats.answered}/{stats.total})
                    </button>
                  )}

                  <span className="hidden sm:inline font-mono text-[11px] tabular-nums text-slate-500 px-1">
                    {currentIndex + 1} / {filteredQuestions.length}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    handleNext();
                    questionPageScrollRef.current?.scrollTo({ top: 0, behavior: 'auto' });
                  }}
                  disabled={currentIndex >= filteredQuestions.length - 1}
                  className="h-8.5 sm:h-9 px-2.5 sm:px-3.5 rounded-lg border kindle-btn-primary disabled:opacity-35 disabled:pointer-events-none text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1 transition-colors flex-1 sm:flex-none sm:min-w-[108px] cursor-pointer"
                >
                  <span>Sonraki</span>
                  <ChevronRight className="w-3.5 h-3.5 shrink-0" />
                </button>
              </div>
            </div>
          ) : null}
        </section>

        {/* Right Zone (Desktop): Fixed Scrollable Kindle Margin Stats & Question Map */}
        <aside className="hidden lg:flex lg:col-span-4 h-full min-h-0 flex-col gap-3 overflow-y-auto pr-0.5">
          {/* Performance Metrics */}
          <div className="shrink-0 kindle-page rounded-xl border p-3 space-y-2">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-sm font-bold text-slate-900">
                Çalışma Özeti
              </h2>
              <span className="text-xs font-mono tabular-nums font-bold text-slate-800">
                Başarı %{stats.accuracy}
              </span>
            </div>

            <div className="grid grid-cols-4 gap-1.5 text-center">
              <div className="p-2 rounded-lg bg-emerald-50 border border-emerald-200">
                <p className="text-[10px] font-semibold text-emerald-800">Doğru</p>
                <p className="text-base font-bold font-mono tabular-nums text-emerald-700">
                  {studyMode === 'deneme' && !courseState.examSubmitted ? '—' : stats.correct}
                </p>
              </div>
              <div className="p-2 rounded-lg bg-rose-50 border border-rose-200">
                <p className="text-[10px] font-semibold text-rose-800">Yanlış</p>
                <p className="text-base font-bold font-mono tabular-nums text-rose-700">
                  {studyMode === 'deneme' && !courseState.examSubmitted ? '—' : stats.wrong}
                </p>
              </div>
              <div className="p-2 rounded-lg bg-slate-100 border border-slate-200">
                <p className="text-[10px] font-semibold text-slate-600">Çözülen</p>
                <p className="text-base font-bold font-mono tabular-nums text-slate-900">
                  {stats.answered}
                </p>
              </div>
              <div className="p-2 rounded-lg bg-slate-100 border border-slate-200">
                <p className="text-[10px] font-semibold text-slate-600">Kalan</p>
                <p className="text-base font-bold font-mono tabular-nums text-slate-900">
                  {stats.remaining}
                </p>
              </div>
            </div>
          </div>

          {/* Clickable Question Navigator Grid */}
          <div className="flex-1 min-h-0 flex flex-col kindle-page rounded-xl border p-3 space-y-2 overflow-hidden">
            <div className="shrink-0 flex items-center justify-between gap-2">
              <h2 className="font-serif text-sm font-bold text-slate-900">
                Soru Haritası
              </h2>
              <span className="text-[11px] text-slate-500 font-mono tabular-nums">
                {filteredQuestions.length} Soru
              </span>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto grid grid-cols-6 gap-1.5 content-start p-0.5">
              {filteredQuestions.map((q, idx) => {
                const isCurrent = idx === currentIndex;
                const picked = courseState.answers[q.id];
                const isRevealed = Boolean(courseState.revealed[q.id]);
                const meta = getQuestionAppearanceMeta(q);
                const canShowColor =
                  studyMode === 'soru-cevap' || studyMode === 'liste'
                    ? Boolean(picked || isRevealed)
                    : courseState.examSubmitted;

                let btnStyle =
                  'border-slate-200 bg-white text-slate-700 hover:bg-slate-100';

                if (canShowColor && picked) {
                  if (picked === q.correctAnswer) {
                    btnStyle = 'border-emerald-500 bg-emerald-50 text-emerald-800';
                  } else {
                    btnStyle = 'border-rose-500 bg-rose-50 text-rose-800';
                  }
                } else if (picked) {
                  btnStyle = 'border-teal-600 bg-teal-50 text-slate-900';
                } else if (canShowColor && isRevealed) {
                  btnStyle = 'border-amber-500 bg-amber-50 text-amber-800';
                }

                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => {
                      handleJumpToQuestion(idx, q.id);
                      questionPageScrollRef.current?.scrollTo({ top: 0, behavior: 'auto' });
                    }}
                    title={
                      meta.isMultiYear
                        ? `Soru ${idx + 1} · Farklı yıllar: ${meta.distinctYears.join(', ')}`
                        : `Soru ${idx + 1} · ${meta.distinctYears[0] || ''}`
                    }
                    aria-label={`Soru ${idx + 1}${meta.isMultiYear ? ` (${meta.distinctYears.join(', ')})` : ''}`}
                    aria-current={isCurrent ? 'step' : undefined}
                    className={`relative w-9 h-9 mx-auto rounded-lg border font-mono text-xs font-bold tabular-nums flex items-center justify-center transition-colors cursor-pointer ${
                      isCurrent ? 'kindle-btn-active border-2' : btnStyle
                    }`}
                  >
                    {idx + 1}
                    {meta.isMultiYear && (
                      <span
                        aria-hidden="true"
                        className="absolute top-0.5 right-0.5 w-1.5 h-1.5 rounded-full bg-amber-500"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="shrink-0 space-y-1 pt-2 border-t border-slate-200 text-[11px] text-slate-500 font-serif">
              <p>Klavye: A–E şık seç · ← / → sayfa çevir</p>
            </div>
          </div>
        </aside>
      </div>
      )}

      {/* Mobile / Tablet Question Map & Stats Sheet */}
      {showMobileMap && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Soru Haritası ve Performans"
          onClick={() => setShowMobileMap(false)}
        >
          <div
            className="w-full sm:max-w-lg max-h-[82dvh] kindle-page rounded-t-2xl sm:rounded-2xl border flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="shrink-0 px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h2 className="font-serif text-base font-bold text-slate-900">
                  Soru Haritası &amp; Başarı
                </h2>
                <p className="text-xs font-mono text-slate-500 tabular-nums">
                  %{stats.accuracy} Başarı · {stats.correct}D / {stats.wrong}Y · {stats.remaining} Kalan
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowMobileMap(false)}
                className="min-h-[46px] min-w-[46px] rounded-xl border kindle-btn-secondary flex items-center justify-center"
                aria-label="Haritayı kapat"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto p-4 grid grid-cols-5 sm:grid-cols-8 gap-2 content-start pb-safe">
              {filteredQuestions.map((q, idx) => {
                const isCurrent = idx === currentIndex;
                const picked = courseState.answers[q.id];
                const isRevealed = Boolean(courseState.revealed[q.id]);
                const canShowColor =
                  studyMode === 'soru-cevap' || studyMode === 'liste'
                    ? Boolean(picked || isRevealed)
                    : courseState.examSubmitted;

                let btnStyle = 'border-slate-200 bg-white text-slate-800';
                if (canShowColor && picked) {
                  btnStyle =
                    picked === q.correctAnswer
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                      : 'border-rose-500 bg-rose-50 text-rose-800';
                } else if (picked) {
                  btnStyle = 'border-teal-600 bg-teal-50 text-slate-900';
                } else if (canShowColor && isRevealed) {
                  btnStyle = 'border-amber-500 bg-amber-50 text-amber-800';
                }

                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => {
                      handleJumpToQuestion(idx, q.id);
                      questionPageScrollRef.current?.scrollTo({ top: 0, behavior: 'auto' });
                      setShowMobileMap(false);
                    }}
                    className={`min-h-[48px] rounded-xl border font-mono text-sm font-bold tabular-nums flex items-center justify-center transition-colors ${
                      isCurrent ? 'kindle-btn-active border-2' : btnStyle
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* A4 Two-Column Print Preview Modal */}
      {showPrintModal && selectedCourseId !== 'dsi-teknikerlik' && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 flex flex-col p-2 sm:p-4 md:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="A4 İki Sütunlu Çıktı Önizleme"
        >
          <div className="w-full max-w-5xl mx-auto bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col max-h-full overflow-hidden">
            {/* Modal Header & Print Controls */}
            <div className="px-4 sm:px-6 py-4 border-b border-slate-200 dark:border-slate-800 space-y-3 shrink-0">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800 flex items-center justify-center shrink-0">
                    <Printer className="w-4 h-4 text-teal-700 dark:text-teal-400" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-slate-50 truncate">
                      A4 Sağlı-Sollu Baskı Önizleme
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {printLayoutMode === 'tek-sayfa'
                        ? `Tek sayfa kesintisiz 2 sütunlu tam çıktı (${totalPrintQuestions} soru)`
                        : printLayoutMode === 'cift-12'
                        ? printSinglePageOnly !== null
                          ? `Çift bölmeli tek sayfa · Sadece Sayfa ${printSinglePageOnly} (12 soru/sayfa · toplam ${totalPrintQuestions} soru)`
                          : `Çift bölmeli düzen (6 sol + 6 sağ = 12 soru/sayfa · ${totalPrintQuestions} soru · ${a4Pages.length} sayfa)`
                        : printSinglePageOnly !== null
                        ? `Sadece Sayfa ${printSinglePageOnly} yazdırılacak (${totalPrintQuestions} soru · ${a4Pages.length} sayfa)`
                        : `Sorular A4 sayfalara 2 sütun halinde bölündü (${totalPrintQuestions} soru · ${a4Pages.length} sayfa)`}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2 shrink-0">
                  {printLayoutMode !== 'tek-sayfa' && printSinglePageOnly !== null && (
                    <button
                      type="button"
                      onClick={() => {
                        flushSync(() => {
                          setOneOffPrintPage(null);
                        });
                        triggerBrowserPrint();
                      }}
                      disabled={totalPrintQuestions === 0}
                      className="min-h-[40px] px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-40 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors"
                    >
                      <Printer className="w-4 h-4" />
                      <span>Sayfa {printSinglePageOnly} Yazdır</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      flushSync(() => {
                        setOneOffPrintPage(null);
                        setPrintSinglePageOnly(null);
                      });
                      triggerBrowserPrint();
                    }}
                    disabled={totalPrintQuestions === 0}
                    className="min-h-[40px] px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 disabled:opacity-40 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors"
                  >
                    <Printer className="w-4 h-4" />
                    <span>Tümünü Yazdır ({totalPrintQuestions})</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadPrintableHtml}
                    disabled={totalPrintQuestions === 0}
                    title="Yazdırmaya hazır A4 çift bölmeli HTML dosyasını indir"
                    className="min-h-[40px] px-3 py-2 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-40 text-slate-700 dark:text-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    <span className="hidden sm:inline">HTML İndir</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveAsDefaults}
                    title="Mevcut çıktı ve seçim ayarlarını varsayılan olarak kaydet"
                    className="min-h-[40px] px-3.5 py-2 rounded-full border border-teal-600/40 bg-teal-50/70 dark:bg-teal-950/40 hover:bg-teal-100/70 dark:hover:bg-teal-950/70 text-teal-800 dark:text-teal-200 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                  >
                    <Save className="w-4 h-4" />
                    <span className="hidden sm:inline">
                      {defaultsFeedback ? 'Kaydedildi' : 'Varsayılan Kaydet'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowPrintModal(false);
                      setCustomPrintOverride(null);
                    }}
                    aria-label="Kapat"
                    className="min-h-[40px] min-w-[40px] rounded-full border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {defaultsFeedback && (
                <div className="px-3 py-1.5 rounded-full border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200 text-xs font-medium text-center">
                  {defaultsFeedback}
                </div>
              )}

              {printNotice && (
                <div className="px-3 py-2 rounded-xl border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 text-amber-950 dark:text-amber-100 text-xs flex items-center justify-between gap-2">
                  <span>{printNotice}</span>
                  <button
                    type="button"
                    onClick={handleDownloadPrintableHtml}
                    className="px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-semibold shrink-0"
                  >
                    HTML İndir
                  </button>
                </div>
              )}

              {/* Term, Scope, Layout, Answer Mode, Density & Order Controls */}
              <div className="space-y-2 pt-1 text-xs">
                {customPrintOverride ? (
                  <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-lg border border-teal-200 dark:border-teal-800/70 bg-teal-50/60 dark:bg-teal-950/35 text-teal-900 dark:text-teal-100">
                    <span className="font-semibold">
                      {customPrintOverride.title} ({customPrintOverride.questions.length} soru)
                    </span>
                    <button
                      type="button"
                      onClick={() => setCustomPrintOverride(null)}
                      className="px-2.5 py-1 rounded-md border border-teal-700/30 bg-white dark:bg-slate-900 text-teal-800 dark:text-teal-200 font-semibold hover:bg-teal-50 dark:hover:bg-slate-800 transition-colors"
                    >
                      Çıkmış Sorulara Geç
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-semibold text-slate-600 dark:text-slate-300 mr-0.5">
                        {isDgsCourse(selectedCourseId) ? 'Sınav:' : 'Dönem:'}
                      </span>
                      {(isDgsCourse(selectedCourseId)
                        ? [
                            { id: 'tumu' as const, label: `Tümü (${courseQuestions.length})` },
                            ...DGS_EXAM_TERM_TABS.filter((tab) => dgsTermCounts[tab.id] > 0).map((tab) => ({
                              id: tab.id,
                              label: `${tab.label} (${dgsTermCounts[tab.id]})`,
                            })),
                          ]
                        : [
                            { id: 'tumu' as const, label: `Tümü (${courseQuestions.length})` },
                            {
                              id: 'guz-ara' as const,
                              label: `${getTermScopeLabel(selectedCourseId, 'guz-ara')} (${termGroupCounts['guz-ara']})`,
                            },
                            {
                              id: 'guz-sonu' as const,
                              label: `${getTermScopeLabel(selectedCourseId, 'guz-sonu')} (${termGroupCounts['guz-sonu']})`,
                            },
                            {
                              id: 'yaz-okulu' as const,
                              label: `${getTermScopeLabel(selectedCourseId, 'yaz-okulu')} (${termGroupCounts['yaz-okulu']})`,
                            },
                          ]
                      ).map((tOpt) => (
                        <button
                          key={tOpt.id}
                          type="button"
                          onClick={() => setPrintTerm(tOpt.id)}
                          className={`px-2.5 py-1.5 rounded-lg border font-semibold transition-colors ${
                            printTerm === tOpt.id
                              ? 'border-teal-700 bg-teal-700 text-white dark:border-teal-500 dark:bg-teal-600'
                              : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                          }`}
                        >
                          {tOpt.label}
                        </button>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-semibold text-slate-600 dark:text-slate-300 mr-0.5">
                        Kapsam:
                      </span>
                      <button
                        type="button"
                        onClick={() => setPrintScope('aktif-ders-donem')}
                        className={`px-2.5 py-1.5 rounded-lg border font-semibold transition-colors ${
                          printScope === 'aktif-ders-donem'
                            ? 'border-teal-700 bg-teal-700 text-white dark:border-teal-500 dark:bg-teal-600'
                            : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        {activeCourse.shortTitle} · {printTermLabel} ({printActiveTermQuestions.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setPrintScope('aktif-ders-tahmin')}
                        className={`px-2.5 py-1.5 rounded-lg border font-semibold transition-colors ${
                          printScope === 'aktif-ders-tahmin'
                            ? 'border-indigo-700 bg-indigo-700 text-white dark:border-indigo-500 dark:bg-indigo-600'
                            : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        Çıkabilecek · {printTermLabel} ({printActivePredictedQuestions.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setPrintScope('aktif-ders-farkli')}
                        className={`px-2.5 py-1.5 rounded-lg border font-semibold transition-colors ${
                          printScope === 'aktif-ders-farkli'
                            ? 'border-amber-600 bg-amber-600 text-white'
                            : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        Farklı Yıllar · {printTermLabel} ({printActiveMultiYearQuestions.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setPrintScope('tum-dersler-tahmin')}
                        className={`px-2.5 py-1.5 rounded-lg border font-semibold transition-colors ${
                          printScope === 'tum-dersler-tahmin'
                            ? 'border-indigo-700 bg-indigo-700 text-white dark:border-indigo-500 dark:bg-indigo-600'
                            : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        Tüm {unlockedCourses.length} Ders · Tahmin ({printAllPredictedCount})
                      </button>
                      <button
                        type="button"
                        onClick={() => setPrintScope('tum-dersler-farkli')}
                        className={`px-2.5 py-1.5 rounded-lg border font-semibold transition-colors ${
                          printScope === 'tum-dersler-farkli'
                            ? 'border-amber-600 bg-amber-600 text-white'
                            : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        Tüm {unlockedCourses.length} Ders · Farklı Yıllar ({printAllMultiYearCount})
                      </button>
                      <button
                        type="button"
                        onClick={() => setPrintScope('tum-dersler-donem')}
                        className={`px-2.5 py-1.5 rounded-lg border font-semibold transition-colors ${
                          printScope === 'tum-dersler-donem'
                            ? 'border-teal-700 bg-teal-700 text-white dark:border-teal-500 dark:bg-teal-600'
                            : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        Tüm {unlockedCourses.length} Ders · {printTermLabel} ({printAllTermCount})
                      </button>
                      {focusFilter === 'yanlislar' && (
                        <button
                          type="button"
                          onClick={() => setPrintScope('aktif-filtre')}
                          className={`px-2.5 py-1.5 rounded-lg border font-semibold transition-colors ${
                            printScope === 'aktif-filtre'
                              ? 'border-rose-700 bg-rose-700 text-white'
                              : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                          }`}
                        >
                          Yanlışlarım ({filteredQuestions.length})
                        </button>
                      )}
                    </div>
                  </>
                )}

                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-semibold text-slate-600 dark:text-slate-300 mr-0.5">
                      Düzen:
                    </span>
                    <button
                      type="button"
                      onClick={() => setPrintLayoutMode('sayfali')}
                      className={`px-2.5 py-1.5 rounded-lg border font-semibold transition-colors ${
                        printLayoutMode === 'sayfali'
                          ? 'border-teal-700 bg-teal-700 text-white dark:border-teal-500 dark:bg-teal-600'
                          : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      Sayfalı A4
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPrintLayoutMode('cift-12');
                        setPrintDensity('kompakt');
                      }}
                      className={`px-2.5 py-1.5 rounded-lg border font-semibold transition-colors ${
                        printLayoutMode === 'cift-12'
                          ? 'border-teal-700 bg-teal-700 text-white dark:border-teal-500 dark:bg-teal-600'
                          : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      Çift Bölmeli Tek Sayfa (12 Soru)
                    </button>
                    <button
                      type="button"
                      onClick={() => setPrintLayoutMode('tek-sayfa')}
                      className={`px-2.5 py-1.5 rounded-lg border font-semibold transition-colors ${
                        printLayoutMode === 'tek-sayfa'
                          ? 'border-teal-700 bg-teal-700 text-white dark:border-teal-500 dark:bg-teal-600'
                          : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      Tek Sayfa Tam Çıktı (Kesintisiz)
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-semibold text-slate-600 dark:text-slate-300 mr-0.5">
                      Cevaplar:
                    </span>
                    {(
                      [
                        { id: 'anahtar-sonda', label: 'Anahtar Sonda' },
                        { id: 'soru-ici', label: 'Soruda İşaretli' },
                        { id: 'cevapsiz', label: 'Cevapsız' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setPrintAnswerMode(opt.id)}
                        className={`px-2.5 py-1.5 rounded-lg border font-semibold transition-colors ${
                          printAnswerMode === opt.id
                            ? 'border-amber-600 bg-amber-600 text-white'
                            : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-semibold text-slate-600 dark:text-slate-300 mr-0.5">
                      Yerleşim:
                    </span>
                    {(
                      [
                        { id: 'kompakt', label: 'Kompakt (Tek Sayfa)' },
                        { id: 'siki', label: 'Sıkı' },
                        { id: 'standart', label: 'Standart' },
                      ] as const
                    ).map((dens) => (
                      <button
                        key={dens.id}
                        type="button"
                        onClick={() => setPrintDensity(dens.id)}
                        className={`px-2.5 py-1.5 rounded-lg border font-semibold transition-colors ${
                          printDensity === dens.id
                            ? 'border-slate-900 dark:border-slate-100 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                            : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        {dens.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleToggleQuestionMeta}
                      aria-pressed={showQuestionMeta}
                      className={`px-2.5 py-1.5 rounded-lg border font-semibold inline-flex items-center gap-1 transition-colors ${
                        showQuestionMeta
                          ? 'border-amber-600/45 bg-amber-50 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200'
                          : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      {showQuestionMeta ? (
                        <Eye className="w-3.5 h-3.5" />
                      ) : (
                        <EyeOff className="w-3.5 h-3.5" />
                      )}
                      <span>{showQuestionMeta ? 'Yıl & İstatistik: Açık' : 'Yıl & İstatistik: Kapalı'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (printShuffled) {
                          setPrintShuffled(false);
                        } else {
                          setPrintShuffleSeed((s) => s + 1);
                          setPrintShuffled(true);
                        }
                      }}
                      className={`px-2.5 py-1.5 rounded-lg border font-semibold inline-flex items-center gap-1 transition-colors ${
                        printShuffled
                          ? 'border-teal-700 bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-200'
                          : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      <Shuffle className="w-3.5 h-3.5" />
                      <span>{printShuffled ? 'Karma Karışık' : 'Soruları Karıştır'}</span>
                    </button>
                    {printShuffled && (
                      <button
                        type="button"
                        onClick={() => setPrintShuffleSeed((s) => s + 1)}
                        className="px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold hover:bg-slate-100 dark:hover:bg-slate-700"
                      >
                        Yeniden
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {printLayoutMode !== 'tek-sayfa' && a4Pages.length > 0 && (
                <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 text-xs">
                  <span className="font-semibold text-slate-600 dark:text-slate-300 shrink-0 mr-1">
                    Sayfa ({a4Pages.length}):
                  </span>
                  <button
                    type="button"
                    onClick={() => setPrintSinglePageOnly(null)}
                    className={`px-2.5 py-1 rounded-lg border font-semibold shrink-0 transition-colors ${
                      printSinglePageOnly === null
                        ? 'border-teal-700 bg-teal-700 text-white dark:border-teal-500 dark:bg-teal-600'
                        : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    Tümü ({a4Pages.length})
                  </button>
                  {a4Pages.map((p) => {
                    const isActiveSingle = printSinglePageOnly === p.pageNumber;
                    return (
                      <button
                        key={`jump-${p.pageNumber}`}
                        type="button"
                        onClick={() => {
                          setPrintSinglePageOnly((prev) =>
                            prev === p.pageNumber ? null : p.pageNumber
                          );
                          document
                            .getElementById(`a4-preview-page-${p.pageNumber}`)
                            ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        }}
                        title="Tek sayfa yazdırmak için seçin"
                        className={`px-2.5 py-1 rounded-lg border font-mono font-semibold shrink-0 transition-colors ${
                          isActiveSingle
                            ? 'border-amber-600 bg-amber-600 text-white'
                            : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-teal-50 dark:hover:bg-teal-950/50 hover:border-teal-500 text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        Sayfa {p.pageNumber}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Scrollable White A4 Paper Pages Preview */}
            <div className="flex-1 overflow-y-auto bg-slate-200/80 dark:bg-slate-950 p-3 sm:p-6 space-y-6">
              {renderA4Pages(false)}
            </div>
          </div>
        </div>
      )}
    </div>

    {/* Dedicated Print-Only Two-Column A4 Pages */}
    {selectedCourseId !== 'dsi-teknikerlik' && (
      <div id="a4-print-root" className="hidden print:block bg-white text-slate-950">
        {renderA4Pages(true)}
      </div>
    )}
    </>
  );
}

