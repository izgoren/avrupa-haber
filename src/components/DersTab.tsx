import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  GraduationCap,
  HelpCircle,
  KeyRound,
  ListChecks,
  Lock,
  RotateCcw,
  ShieldCheck,
  Shuffle,
  Trophy,
  X,
  XCircle,
} from 'lucide-react';
import {
  ALL_COURSE_QUESTIONS,
  COURSE_DUPLICATE_STATS,
  COURSES,
  EXAM_TERM_GROUP_TABS,
  TOTAL_ACTIVE_QUESTIONS,
  TOTAL_DUPLICATES_REMOVED,
} from '../data/courses';
import type {
  CourseId,
  ExamTerm,
  ExamTermGroup,
  OptionKey,
  QuestionAppearance,
  QuizQuestion,
} from '../types';

type ExamFilter = 'tumu' | ExamTermGroup | 'farkli-yillar' | 'yanlislar';
type StudyMode = 'soru-cevap' | 'liste' | 'deneme';

interface CourseProgressState {
  answers: Record<string, OptionKey>;
  revealed: Record<string, boolean>;
  examSubmitted: boolean;
}

type SavedProgressMap = Partial<Record<CourseId, CourseProgressState>>;

interface DersSessionState {
  selectedCourseId: CourseId;
  examFilter: ExamFilter;
  studyMode: StudyMode;
  isShuffled: boolean;
  shuffleSeed: number;
  showAllAnswersInList: boolean;
  indexByScope: Record<string, number>;
}

interface DersTabProps {
  isActive?: boolean;
}

const STORAGE_DERS_KEY = 'pusula_ders_progress_v1';
const STORAGE_DERS_SESSION_KEY = 'pusula_ders_session_v1';
const STORAGE_DERS_PASSWORD_HASH_KEY = 'pusula_ders_password_hash_v1';
const SESSION_DERS_UNLOCKED_KEY = 'pusula_ders_unlocked_v1';

async function hashPassword(plain: string): Promise<string> {
  const normalized = plain.trim();
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const encoded = new TextEncoder().encode(`avrupa-pusula:${normalized}`);
    const digest = await window.crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  let hash = 2166136261;
  for (let i = 0; i < normalized.length; i++) {
    hash ^= normalized.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `fnv-${(hash >>> 0).toString(16)}`;
}

function getStoredPasswordHash(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return localStorage.getItem(STORAGE_DERS_PASSWORD_HASH_KEY);
  } catch {
    return null;
  }
}

function getSessionUnlocked(hasPassword: boolean): boolean {
  if (!hasPassword || typeof window === 'undefined') return false;
  try {
    return sessionStorage.getItem(SESSION_DERS_UNLOCKED_KEY) === '1';
  } catch {
    return false;
  }
}

const EMPTY_PROGRESS: CourseProgressState = {
  answers: {},
  revealed: {},
  examSubmitted: false,
};

const DEFAULT_SESSION: DersSessionState = {
  selectedCourseId: 'banka-kredi',
  examFilter: 'tumu',
  studyMode: 'soru-cevap',
  isShuffled: false,
  shuffleSeed: 1,
  showAllAnswersInList: false,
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
  if (typeof window === 'undefined') return DEFAULT_SESSION;
  try {
    const raw = localStorage.getItem(STORAGE_DERS_SESSION_KEY);
    if (!raw) return DEFAULT_SESSION;
    const parsed = JSON.parse(raw) as Partial<DersSessionState>;
    if (!parsed || typeof parsed !== 'object') return DEFAULT_SESSION;
    const validCourses: CourseId[] = ['banka-kredi', 'bina-yapim', 'hukuk-temel', 'iktisada-giris'];
    const validFilters: ExamFilter[] = [
      'tumu',
      'guz-ara',
      'guz-sonu',
      'yaz-okulu',
      'farkli-yillar',
      'yanlislar',
    ];
    const validModes: StudyMode[] = ['soru-cevap', 'liste', 'deneme'];
    return {
      selectedCourseId:
        parsed.selectedCourseId && validCourses.includes(parsed.selectedCourseId)
          ? parsed.selectedCourseId
          : DEFAULT_SESSION.selectedCourseId,
      examFilter:
        parsed.examFilter && validFilters.includes(parsed.examFilter)
          ? parsed.examFilter
          : DEFAULT_SESSION.examFilter,
      studyMode:
        parsed.studyMode && validModes.includes(parsed.studyMode)
          ? parsed.studyMode
          : DEFAULT_SESSION.studyMode,
      isShuffled: Boolean(parsed.isShuffled),
      shuffleSeed: typeof parsed.shuffleSeed === 'number' && parsed.shuffleSeed > 0 ? parsed.shuffleSeed : 1,
      showAllAnswersInList: Boolean(parsed.showAllAnswersInList),
      indexByScope:
        parsed.indexByScope && typeof parsed.indexByScope === 'object' ? parsed.indexByScope : {},
    };
  } catch {
    return DEFAULT_SESSION;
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
};

function getAcademicYear(examId: ExamTerm, examLabel: string): string {
  const match = examLabel.match(/\d{4}[–-]\d{4}/);
  if (match) return match[0].replace('-', '–');
  return EXAM_ACADEMIC_YEAR_MAP[examId] || '';
}

function getExamTermSuffix(examLabel: string): string {
  return examLabel.replace(/^\d{4}[–-]\d{4}\s*/, '').trim();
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

export function DersTab({ isActive = true }: DersTabProps) {
  const [session, setSession] = useState<DersSessionState>(() => loadSavedSession());
  const {
    selectedCourseId,
    examFilter,
    studyMode,
    isShuffled,
    shuffleSeed,
    showAllAnswersInList,
    indexByScope,
  } = session;
  const scopeKey = `${selectedCourseId}:${examFilter}`;
  const rawCurrentIndex = indexByScope[scopeKey] ?? 0;

  const [storedPasswordHash, setStoredPasswordHash] = useState<string | null>(() =>
    getStoredPasswordHash()
  );
  const [isUnlocked, setIsUnlocked] = useState<boolean>(() =>
    getSessionUnlocked(Boolean(getStoredPasswordHash()))
  );
  const [passwordInput, setPasswordInput] = useState<string>('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState<string>('');
  const [showPasswordText, setShowPasswordText] = useState<boolean>(false);
  const [passwordError, setPasswordError] = useState<string>('');
  const [confirmForgotReset, setConfirmForgotReset] = useState<boolean>(false);
  const [showChangePasswordModal, setShowChangePasswordModal] = useState<boolean>(false);
  const [currentPasswordInput, setCurrentPasswordInput] = useState<string>('');
  const [newPasswordInput, setNewPasswordInput] = useState<string>('');
  const [newPasswordConfirmInput, setNewPasswordConfirmInput] = useState<string>('');
  const [changePasswordError, setChangePasswordError] = useState<string>('');

  const [confirmReset, setConfirmReset] = useState<boolean>(false);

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

  const handleCreatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = passwordInput.trim();
    if (trimmed.length < 4) {
      setPasswordError('Şifre en az 4 karakter olmalıdır.');
      return;
    }
    if (trimmed !== confirmPasswordInput.trim()) {
      setPasswordError('Girilen şifreler eşleşmiyor.');
      return;
    }
    const hashed = await hashPassword(trimmed);
    try {
      localStorage.setItem(STORAGE_DERS_PASSWORD_HASH_KEY, hashed);
      sessionStorage.setItem(SESSION_DERS_UNLOCKED_KEY, '1');
    } catch {
      // ignore storage errors
    }
    setStoredPasswordHash(hashed);
    setIsUnlocked(true);
    setPasswordInput('');
    setConfirmPasswordInput('');
    setPasswordError('');
    setShowPasswordText(false);
  };

  const handleUnlockWithPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!storedPasswordHash) return;
    const trimmed = passwordInput.trim();
    if (!trimmed) {
      setPasswordError('Lütfen şifrenizi girin.');
      return;
    }
    const hashed = await hashPassword(trimmed);
    if (hashed !== storedPasswordHash) {
      setPasswordError('Şifre hatalı. Tekrar deneyin.');
      return;
    }
    try {
      sessionStorage.setItem(SESSION_DERS_UNLOCKED_KEY, '1');
    } catch {
      // ignore storage errors
    }
    setIsUnlocked(true);
    setPasswordInput('');
    setPasswordError('');
    setConfirmForgotReset(false);
    setShowPasswordText(false);
  };

  const handleResetForgottenPassword = () => {
    try {
      localStorage.removeItem(STORAGE_DERS_PASSWORD_HASH_KEY);
      sessionStorage.removeItem(SESSION_DERS_UNLOCKED_KEY);
    } catch {
      // ignore storage errors
    }
    setStoredPasswordHash(null);
    setIsUnlocked(false);
    setPasswordInput('');
    setConfirmPasswordInput('');
    setPasswordError('');
    setConfirmForgotReset(false);
  };

  const handleLockTab = () => {
    try {
      sessionStorage.removeItem(SESSION_DERS_UNLOCKED_KEY);
    } catch {
      // ignore storage errors
    }
    setIsUnlocked(false);
    setPasswordInput('');
    setPasswordError('');
    setShowChangePasswordModal(false);
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!storedPasswordHash) return;
    const currentHashed = await hashPassword(currentPasswordInput.trim());
    if (currentHashed !== storedPasswordHash) {
      setChangePasswordError('Mevcut şifre hatalı.');
      return;
    }
    const nextTrimmed = newPasswordInput.trim();
    if (nextTrimmed.length < 4) {
      setChangePasswordError('Yeni şifre en az 4 karakter olmalıdır.');
      return;
    }
    if (nextTrimmed !== newPasswordConfirmInput.trim()) {
      setChangePasswordError('Yeni şifreler eşleşmiyor.');
      return;
    }
    const nextHashed = await hashPassword(nextTrimmed);
    try {
      localStorage.setItem(STORAGE_DERS_PASSWORD_HASH_KEY, nextHashed);
    } catch {
      // ignore storage errors
    }
    setStoredPasswordHash(nextHashed);
    setShowChangePasswordModal(false);
    setCurrentPasswordInput('');
    setNewPasswordInput('');
    setNewPasswordConfirmInput('');
    setChangePasswordError('');
  };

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

  const setCurrentIndex = useCallback(
    (updater: number | ((idx: number) => number)) => {
      setSession((prev) => {
        const key = `${prev.selectedCourseId}:${prev.examFilter}`;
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

  const courseQuestions = useMemo(
    () => ALL_COURSE_QUESTIONS[selectedCourseId] || [],
    [selectedCourseId]
  );

  const courseState = useMemo<CourseProgressState>(
    () => progressByCourse[selectedCourseId] || EMPTY_PROGRESS,
    [progressByCourse, selectedCourseId]
  );

  const wrongQuestionIds = useMemo(() => {
    const set = new Set<string>();
    for (const q of courseQuestions) {
      const picked = courseState.answers[q.id];
      if (picked && picked !== q.correctAnswer) {
        set.add(q.id);
      }
    }
    return set;
  }, [courseQuestions, courseState.answers]);

  const termGroupCounts = useMemo<Record<ExamTermGroup, number>>(() => {
    const counts: Record<ExamTermGroup, number> = {
      'guz-ara': 0,
      'guz-sonu': 0,
      'yaz-okulu': 0,
    };
    for (const q of courseQuestions) {
      if (questionBelongsToGroup(q, 'guz-ara')) counts['guz-ara']++;
      if (questionBelongsToGroup(q, 'guz-sonu')) counts['guz-sonu']++;
      if (questionBelongsToGroup(q, 'yaz-okulu')) counts['yaz-okulu']++;
    }
    return counts;
  }, [courseQuestions]);

  const multiYearQuestionsCount = useMemo(
    () => courseQuestions.filter((q) => getQuestionAppearanceMeta(q).isMultiYear).length,
    [courseQuestions]
  );

  const filteredQuestions = useMemo<QuizQuestion[]>(() => {
    let list = courseQuestions;
    if (examFilter === 'yanlislar') {
      list = courseQuestions.filter((q) => wrongQuestionIds.has(q.id));
    } else if (examFilter === 'farkli-yillar') {
      list = courseQuestions.filter((q) => getQuestionAppearanceMeta(q).isMultiYear);
    } else if (examFilter !== 'tumu') {
      list = courseQuestions.filter((q) => questionBelongsToGroup(q, examFilter));
    }
    if (isShuffled) {
      return seededShuffleArray(list, shuffleSeed);
    }
    return list;
  }, [courseQuestions, examFilter, wrongQuestionIds, isShuffled, shuffleSeed]);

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

  const handleSelectCourse = (courseId: CourseId) => {
    setSession((prev) => ({
      ...prev,
      selectedCourseId: courseId,
      examFilter: 'tumu',
      showAllAnswersInList: false,
    }));
    setConfirmReset(false);
  };

  const handleSelectFilter = (nextFilter: ExamFilter) => {
    setSession((prev) => ({
      ...prev,
      examFilter: nextFilter,
      studyMode: nextFilter === 'farkli-yillar' ? 'liste' : prev.studyMode,
    }));
    setConfirmReset(false);
  };

  const handleAnswerOption = useCallback(
    (question: QuizQuestion, optionKey: OptionKey) => {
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
    [studyMode, courseState.answers, courseState.revealed, courseState.examSubmitted, updateCourseProgress]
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
      const key = `${prev.selectedCourseId}:${prev.examFilter}`;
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
    if (examFilter === 'tumu') {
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
      const nextFilter = prev.examFilter === 'yanlislar' ? 'tumu' : prev.examFilter;
      const key = `${prev.selectedCourseId}:${nextFilter}`;
      return {
        ...prev,
        examFilter: nextFilter,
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

  // Desktop keyboard navigation (A-E or 1-5 to answer, Left/Right arrows to move)
  useEffect(() => {
    if (!isActive || !isUnlocked || showChangePasswordModal) return;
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
    isUnlocked,
    showChangePasswordModal,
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

  const activeFilterLabel =
    examFilter === 'tumu'
      ? 'Tüm Sınavlar'
      : examFilter === 'farkli-yillar'
      ? 'Farklı Yıllarda Çıkanlar'
      : examFilter === 'yanlislar'
      ? 'Yanlışlarım'
      : EXAM_TERM_GROUP_TABS.find((t) => t.id === examFilter)?.label || '';

  if (!isUnlocked) {
    const isSetupMode = !storedPasswordHash;
    return (
      <div className="max-w-md mx-auto py-8 sm:py-12">
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-7 shadow-sm space-y-5">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800/70 flex items-center justify-center shrink-0">
              {isSetupMode ? (
                <ShieldCheck className="w-5 h-5 text-teal-700 dark:text-teal-400" />
              ) : (
                <Lock className="w-5 h-5 text-teal-700 dark:text-teal-400" />
              )}
            </div>
            <div className="space-y-1">
              <h1 className="font-display text-lg font-bold text-slate-900 dark:text-slate-50">
                {isSetupMode ? 'Dersler Sekmesi Şifre Koruması' : 'Dersler Sekmesi Kilitli'}
              </h1>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {isSetupMode
                  ? 'Dersler alanına giriş için kişisel bir şifre oluşturun. Çalışma ilerlemeniz ve şifreniz yalnızca bu cihazda saklanır.'
                  : 'Derslere ve çalışma geçmişinize devam etmek için belirlediğiniz şifreyi girin.'}
              </p>
            </div>
          </div>

          <form
            onSubmit={isSetupMode ? handleCreatePassword : handleUnlockWithPassword}
            className="space-y-3.5"
          >
            <div className="space-y-1.5">
              <label
                htmlFor="ders-password-input"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                {isSetupMode ? 'Yeni Şifre (en az 4 karakter)' : 'Şifre'}
              </label>
              <div className="relative">
                <input
                  id="ders-password-input"
                  type={showPasswordText ? 'text' : 'password'}
                  value={passwordInput}
                  onChange={(e) => {
                    setPasswordInput(e.target.value);
                    if (passwordError) setPasswordError('');
                  }}
                  placeholder={isSetupMode ? 'Şifrenizi belirleyin' : 'Şifrenizi girin'}
                  autoComplete={isSetupMode ? 'new-password' : 'current-password'}
                  className="w-full min-h-[44px] pl-3.5 pr-11 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/60 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-700 dark:focus:border-teal-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPasswordText((prev) => !prev)}
                  aria-label={showPasswordText ? 'Şifreyi gizle' : 'Şifreyi göster'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100"
                >
                  {showPasswordText ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {isSetupMode && (
              <div className="space-y-1.5">
                <label
                  htmlFor="ders-password-confirm"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Şifre Tekrar
                </label>
                <input
                  id="ders-password-confirm"
                  type={showPasswordText ? 'text' : 'password'}
                  value={confirmPasswordInput}
                  onChange={(e) => {
                    setConfirmPasswordInput(e.target.value);
                    if (passwordError) setPasswordError('');
                  }}
                  placeholder="Şifrenizi tekrar girin"
                  autoComplete="new-password"
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/60 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-700 dark:focus:border-teal-400"
                />
              </div>
            )}

            {passwordError && (
              <p className="text-xs font-medium text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 rounded-lg px-3 py-2">
                {passwordError}
              </p>
            )}

            <button
              type="submit"
              className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white text-sm font-semibold transition-colors"
            >
              {isSetupMode ? 'Şifre Oluştur ve Giriş Yap' : 'Kilidi Aç'}
            </button>
          </form>

          {!isSetupMode && (
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
              {!confirmForgotReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmForgotReset(true)}
                  className="text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-teal-700 dark:hover:text-teal-300 underline-offset-2 hover:underline"
                >
                  Şifremi unuttum / sıfırla
                </button>
              ) : (
                <div className="p-3 rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 space-y-2">
                  <p className="text-[11px] text-amber-900 dark:text-amber-200 leading-relaxed">
                    Mevcut şifre kaldırılacak ve yeni şifre belirleyebileceksiniz. Çözülen sorularınız silinmez.
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleResetForgottenPassword}
                      className="px-3 py-1.5 rounded-lg bg-amber-700 hover:bg-amber-800 text-white text-xs font-semibold"
                    >
                      Şifreyi Sıfırla
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmForgotReset(false)}
                      className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-medium"
                    >
                      Vazgeç
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 md:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-teal-700 dark:text-teal-400">
              <GraduationCap className="w-4 h-4 shrink-0" />
              <span>Anadolu Üniversitesi AÖF · {activeCourse.subtitle}</span>
            </div>
            <h1 className="font-display text-xl md:text-2xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">
              Dersler &amp; Soru-Cevap Çalışma Alanı
            </h1>
            <p className="text-xs md:text-sm text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed">
              4 ders, {TOTAL_ACTIVE_QUESTIONS} tekil soru ({TOTAL_DUPLICATES_REMOVED} tekrar eden soru ayıklandı). Güz Ara, Güz Dönem Sonu, Yaz Okulu ve Farklı Yıllarda Çıkanlar altında çalışabilirsiniz.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 self-start lg:self-center shrink-0">
            {/* Mode Toggle */}
            <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setStudyMode('soru-cevap')}
                className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  studyMode === 'soru-cevap'
                    ? 'bg-white dark:bg-slate-900 text-teal-700 dark:text-teal-300 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                Soru-Cevap İlerle
              </button>
              <button
                type="button"
                onClick={() => setStudyMode('liste')}
                className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap inline-flex items-center gap-1.5 ${
                  studyMode === 'liste'
                    ? 'bg-white dark:bg-slate-900 text-teal-700 dark:text-teal-300 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                <ListChecks className="w-3.5 h-3.5" />
                <span>Liste Görünümü</span>
              </button>
              <button
                type="button"
                onClick={() => setStudyMode('deneme')}
                className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  studyMode === 'deneme'
                    ? 'bg-white dark:bg-slate-900 text-teal-700 dark:text-teal-300 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                Deneme Sınavı
              </button>
            </div>

            {/* Lock Controls */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setChangePasswordError('');
                  setCurrentPasswordInput('');
                  setNewPasswordInput('');
                  setNewPasswordConfirmInput('');
                  setShowChangePasswordModal(true);
                }}
                title="Şifre Değiştir"
                className="min-h-[40px] px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Şifre</span>
              </button>
              <button
                type="button"
                onClick={handleLockTab}
                title="Dersler Sekmesini Kilitle"
                className="min-h-[40px] px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Kilitle</span>
              </button>
            </div>
          </div>
        </div>

        {/* Course Selector Grid */}
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {COURSES.map((course) => {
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
                onClick={() => handleSelectCourse(course.id)}
                className={`text-left p-3.5 rounded-xl border transition-all min-h-[82px] flex flex-col justify-between gap-2 ${
                  isSelected
                    ? 'border-teal-700 dark:border-teal-400 bg-teal-50/70 dark:bg-teal-950/40 ring-1 ring-teal-700/20 dark:ring-teal-400/20'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 hover:bg-slate-100/80 dark:hover:bg-slate-800'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={`text-sm font-bold leading-snug ${
                      isSelected
                        ? 'text-teal-900 dark:text-teal-100'
                        : 'text-slate-900 dark:text-slate-100'
                    }`}
                  >
                    {course.title}
                  </span>
                  <BookOpen
                    className={`w-4 h-4 shrink-0 mt-0.5 ${
                      isSelected
                        ? 'text-teal-700 dark:text-teal-400'
                        : 'text-slate-400 dark:text-slate-500'
                    }`}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-600 dark:text-slate-400">
                  <span>
                    {list.length} Tekil Soru
                    {dupStats.removedCount > 0 ? ` (-${dupStats.removedCount})` : ''}
                  </span>
                  <span>
                    {cAnswered > 0
                      ? `${cAnswered}/${list.length} · ${cCorrect}D`
                      : 'Henüz başlanmadı'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Unified Term Tabs & Action Controls */}
        <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleSelectFilter('tumu')}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                examFilter === 'tumu'
                  ? 'border-teal-700 bg-teal-700 text-white dark:border-teal-500 dark:bg-teal-600'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              Tümü ({courseQuestions.length})
            </button>
            {EXAM_TERM_GROUP_TABS.map((tab) => {
              const count = termGroupCounts[tab.id];
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleSelectFilter(tab.id)}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                    examFilter === tab.id
                      ? 'border-teal-700 bg-teal-700 text-white dark:border-teal-500 dark:bg-teal-600'
                      : count === 0
                      ? 'border-slate-200/70 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 text-slate-400 dark:text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  {tab.label} ({count})
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => handleSelectFilter('farkli-yillar')}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors inline-flex items-center gap-1.5 ${
                examFilter === 'farkli-yillar'
                  ? 'border-amber-600 bg-amber-600 text-white dark:border-amber-500 dark:bg-amber-600'
                  : 'border-amber-300/90 dark:border-amber-700/70 bg-amber-50/80 dark:bg-amber-950/35 text-amber-900 dark:text-amber-200 hover:bg-amber-100/80 dark:hover:bg-amber-950/60'
              }`}
            >
              <Calendar className="w-3.5 h-3.5 shrink-0" />
              <span>Farklı Yıllarda Çıkanlar ({multiYearQuestionsCount})</span>
            </button>
            {wrongQuestionIds.size > 0 && (
              <button
                type="button"
                onClick={() => handleSelectFilter('yanlislar')}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                  examFilter === 'yanlislar'
                    ? 'border-rose-700 bg-rose-700 text-white dark:border-rose-500 dark:bg-rose-600'
                    : 'border-rose-200 dark:border-rose-900/60 bg-rose-50/70 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300 hover:bg-rose-100/70 dark:hover:bg-rose-950/50'
                }`}
              >
                Yanlışlarım ({wrongQuestionIds.size})
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {activeCourseStats.removedCount > 0 && (
              <span className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-[11px] font-medium text-slate-600 dark:text-slate-300 font-mono tabular-nums">
                {activeCourseStats.removedCount} aynı soru ayıklandı
              </span>
            )}

            <button
              type="button"
              onClick={handleToggleShuffle}
              className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold border inline-flex items-center gap-1.5 transition-colors ${
                isShuffled
                  ? 'border-teal-700/40 bg-teal-50 dark:bg-teal-950/50 text-teal-800 dark:text-teal-200'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>{isShuffled ? 'Karışık Sıra' : 'Soruları Karıştır'}</span>
            </button>

            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                disabled={stats.answered === 0 && !courseState.examSubmitted}
                className="min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:pointer-events-none inline-flex items-center gap-1.5 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>İlerlemeyi Sıfırla</span>
              </button>
            ) : (
              <div className="inline-flex items-center gap-1.5 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 rounded-lg px-2.5 py-1">
                <span className="text-[11px] font-medium text-rose-800 dark:text-rose-200">
                  Sıfırlansın mı?
                </span>
                <button
                  type="button"
                  onClick={handleResetActiveScope}
                  className="px-2 py-1 rounded bg-rose-700 hover:bg-rose-800 text-white text-[11px] font-semibold"
                >
                  Evet
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-2 py-1 rounded bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-[11px] font-medium border border-slate-200 dark:border-slate-700"
                >
                  Vazgeç
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Main Two-Zone Interactive Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Zone: Active Question Card OR Full Unified List View */}
        <section className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          {filteredQuestions.length === 0 ? (
            <div className="p-8 text-center space-y-3">
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                {examFilter === 'guz-sonu' || examFilter === 'guz-ara' || examFilter === 'yaz-okulu'
                  ? `${activeCourse.title} için "${activeFilterLabel}" sekmesinde henüz sınav kitapçığı bulunmuyor.`
                  : 'Bu filtrede görüntülenecek soru bulunamadı.'}
              </p>
              <button
                type="button"
                onClick={() => handleSelectFilter('tumu')}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-teal-700 text-white text-xs font-semibold"
              >
                Tüm Sorulara Dön
              </button>
            </div>
          ) : studyMode === 'liste' ? (
            <div>
              {/* List Mode Header */}
              <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 bg-slate-50/60 dark:bg-slate-800/30">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <h2 className="font-display text-sm md:text-base font-bold text-slate-900 dark:text-slate-50">
                      {activeCourse.title} · {activeFilterLabel} Listesi
                    </h2>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                    {filteredQuestions.length} tekil soru · Tekrar eden sorular otomatik ayıklandı
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setShowAllAnswersInList((prev) => !prev)}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold border inline-flex items-center gap-1.5 transition-colors ${
                    showAllAnswersInList
                      ? 'border-teal-700 bg-teal-700 text-white dark:border-teal-500 dark:bg-teal-600'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {showAllAnswersInList ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5" />
                      <span>Cevapları Gizle</span>
                    </>
                  ) : (
                    <>
                      <Eye className="w-3.5 h-3.5" />
                      <span>Tüm Cevapları Göster</span>
                    </>
                  )}
                </button>
              </div>

              {/* Progress Bar */}
              <div className="px-5 pt-3">
                <div
                  className="h-1.5 w-full rounded-sm bg-slate-100 dark:bg-slate-800 overflow-hidden"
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
              </div>

              {/* Scrollable Interactive Question List */}
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredQuestions.map((q, idx) => {
                  const picked = courseState.answers[q.id];
                  const isRevealed = Boolean(courseState.revealed[q.id]);
                  const showItemFeedback = Boolean(picked || isRevealed || showAllAnswersInList);
                  const locked = Boolean(picked || isRevealed);
                  const meta = getQuestionAppearanceMeta(q);
                  const isCorrect = Boolean(picked && picked === q.correctAnswer);

                  return (
                    <article
                      key={q.id}
                      id={`list-q-${q.id}`}
                      className="p-5 md:p-6 space-y-4 scroll-mt-20"
                    >
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                            <span className="px-2 py-0.5 rounded-md bg-teal-700 text-white dark:bg-teal-600 font-mono font-bold tabular-nums">
                              #{idx + 1}
                            </span>
                            {meta.isMultiYear ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-amber-300/90 dark:border-amber-700/70 bg-amber-50 dark:bg-amber-950/50 text-amber-900 dark:text-amber-200 font-semibold font-mono tabular-nums">
                                <Calendar className="w-3 h-3 text-amber-700 dark:text-amber-300 shrink-0" />
                                <span>
                                  Farklı Yıllarda Çıktı ({meta.distinctYears.length} Yıl:{' '}
                                  {meta.distinctYears.join(', ')})
                                </span>
                              </span>
                            ) : meta.isRepeated ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-amber-300/90 dark:border-amber-700/70 bg-amber-50 dark:bg-amber-950/50 text-amber-900 dark:text-amber-200 font-semibold font-mono tabular-nums">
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
                                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium font-mono tabular-nums"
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
                            )}
                          </div>

                          {!showItemFeedback && (
                            <button
                              type="button"
                              onClick={() => handleRevealQuestion(q.id)}
                              className="px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-[11px] font-semibold text-slate-600 dark:text-slate-300 inline-flex items-center gap-1"
                            >
                              <Eye className="w-3 h-3" />
                              <span>Cevabı Gör</span>
                            </button>
                          )}
                        </div>

                        {meta.isRepeated && (
                          <div className="flex flex-wrap items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-amber-200/80 dark:border-amber-800/50 bg-amber-50/60 dark:bg-amber-950/25 text-[11px]">
                            <span className="font-semibold text-amber-900 dark:text-amber-200">
                              Çıktığı Tarihler:
                            </span>
                            {meta.appearances.map((app) => {
                              const year = getAcademicYear(app.examId, app.examLabel);
                              const termSuffix = getExamTermSuffix(app.examLabel);
                              return (
                                <span
                                  key={`${app.examId}-${app.number}`}
                                  className="px-2 py-0.5 rounded bg-white dark:bg-slate-900 border border-amber-200/80 dark:border-amber-800/60 text-slate-700 dark:text-slate-200 font-mono tabular-nums"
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
                      </div>

                      <p className="text-sm md:text-[15px] font-medium text-slate-900 dark:text-slate-50 leading-relaxed whitespace-pre-line">
                        {q.question}
                      </p>

                      <div className="grid grid-cols-1 gap-2">
                        {q.options.map((option) => {
                          const isPicked = picked === option.key;
                          const isCorrectOption = option.key === q.correctAnswer;

                          let rowStyle =
                            'border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 hover:border-teal-600/50 dark:hover:border-teal-400/50 hover:bg-slate-50 dark:hover:bg-slate-800/60';
                          let keyStyle =
                            'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700';

                          if (showItemFeedback) {
                            if (isCorrectOption) {
                              rowStyle =
                                'border-emerald-600 dark:border-emerald-500 bg-emerald-50/75 dark:bg-emerald-950/35';
                              keyStyle =
                                'bg-emerald-600 text-white border-emerald-600 dark:bg-emerald-500 dark:border-emerald-500';
                            } else if (isPicked) {
                              rowStyle =
                                'border-rose-600 dark:border-rose-500 bg-rose-50/75 dark:bg-rose-950/35';
                              keyStyle =
                                'bg-rose-600 text-white border-rose-600 dark:bg-rose-500 dark:border-rose-500';
                            } else {
                              rowStyle =
                                'border-slate-200/70 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-900/40 opacity-75';
                            }
                          }

                          return (
                            <button
                              key={option.key}
                              type="button"
                              disabled={locked}
                              onClick={() => handleAnswerOption(q, option.key)}
                              className={`w-full text-left min-h-[44px] px-3.5 py-2.5 rounded-xl border transition-all flex items-center justify-between gap-3 ${rowStyle} ${
                                locked ? 'cursor-default' : 'cursor-pointer'
                              }`}
                            >
                              <div className="flex items-start gap-2.5 min-w-0">
                                <span
                                  className={`w-6 h-6 rounded-md border font-mono text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5 ${keyStyle}`}
                                >
                                  {option.key}
                                </span>
                                <span className="text-xs md:text-sm text-slate-800 dark:text-slate-100 leading-snug pt-0.5">
                                  {option.text}
                                </span>
                              </div>

                              {showItemFeedback && isCorrectOption && (
                                <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-300 shrink-0" />
                              )}
                              {showItemFeedback && isPicked && !isCorrectOption && (
                                <XCircle className="w-4 h-4 text-rose-700 dark:text-rose-300 shrink-0" />
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {showItemFeedback && (
                        <div className="text-xs font-medium text-slate-600 dark:text-slate-300 flex items-center gap-2 pt-0.5">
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
                    </article>
                  );
                })}
              </div>
            </div>
          ) : currentQuestion ? (
            <>
              {/* Single Question Header + Progress Bar */}
              <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 space-y-3">
                {(() => {
                  const meta = getQuestionAppearanceMeta(currentQuestion);
                  return (
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5 text-xs">
                          {meta.isMultiYear ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-amber-300/90 dark:border-amber-700/70 bg-amber-50 dark:bg-amber-950/50 text-amber-900 dark:text-amber-200 font-semibold">
                              <Calendar className="w-3.5 h-3.5 text-amber-700 dark:text-amber-300 shrink-0" />
                              <span>
                                Farklı Yıllarda Çıkan Soru ({meta.distinctYears.length} Yıl:{' '}
                                {meta.distinctYears.join(', ')})
                              </span>
                            </span>
                          ) : meta.isRepeated ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-amber-300/90 dark:border-amber-700/70 bg-amber-50 dark:bg-amber-950/50 text-amber-900 dark:text-amber-200 font-semibold">
                              <Calendar className="w-3.5 h-3.5 text-amber-700 dark:text-amber-300 shrink-0" />
                              <span>
                                {meta.distinctYears[0]} · {meta.appearances.length} Farklı Sınavda Çıktı
                              </span>
                            </span>
                          ) : (
                            meta.appearances.map((app) => {
                              const year = getAcademicYear(app.examId, app.examLabel);
                              const termSuffix = getExamTermSuffix(app.examLabel);
                              return (
                                <span
                                  key={`${app.examId}-${app.number}`}
                                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 font-medium text-slate-700 dark:text-slate-200 font-mono tabular-nums"
                                >
                                  <Calendar className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400 shrink-0" />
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
                            A Grubu
                          </span>
                        </div>
                        <span className="text-xs font-mono tabular-nums font-semibold text-teal-700 dark:text-teal-400">
                          {currentIndex + 1} / {filteredQuestions.length}
                        </span>
                      </div>

                      {meta.isRepeated && (
                        <div className="flex flex-wrap items-center gap-1.5 px-3 py-2 rounded-lg border border-amber-200/80 dark:border-amber-800/50 bg-amber-50/70 dark:bg-amber-950/25 text-xs">
                          <span className="font-semibold text-amber-900 dark:text-amber-200 mr-0.5">
                            Çıktığı Sınav Tarihleri:
                          </span>
                          {meta.appearances.map((app) => {
                            const year = getAcademicYear(app.examId, app.examLabel);
                            const termSuffix = getExamTermSuffix(app.examLabel);
                            return (
                              <span
                                key={`${app.examId}-${app.number}`}
                                className="px-2 py-0.5 rounded-md bg-white dark:bg-slate-900 border border-amber-200/90 dark:border-amber-800/70 text-slate-700 dark:text-slate-200 font-mono tabular-nums text-[11px]"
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
                    </div>
                  );
                })()}

                {/* Progress Bar */}
                <div
                  className="h-1.5 w-full rounded-sm bg-slate-100 dark:bg-slate-800 overflow-hidden"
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
              </div>

              {/* Question Body & Options */}
              <div className="p-5 md:p-6 space-y-5">
                <div className="text-base md:text-[17px] font-medium text-slate-900 dark:text-slate-50 leading-relaxed whitespace-pre-line">
                  {currentQuestion.question}
                </div>

                <div className="space-y-2.5" role="radiogroup" aria-label="Soru seçenekleri">
                  {currentQuestion.options.map((option) => {
                    const isPicked = currentUserAnswer === option.key;
                    const isCorrectOption = option.key === currentQuestion.correctAnswer;

                    let cardStyle =
                      'border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 hover:border-teal-600/50 dark:hover:border-teal-400/50 hover:bg-slate-50 dark:hover:bg-slate-800/60';
                    let badgeStyle =
                      'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700';

                    if (showFeedback) {
                      if (isCorrectOption) {
                        cardStyle =
                          'border-emerald-600 dark:border-emerald-500 bg-emerald-50/80 dark:bg-emerald-950/35';
                        badgeStyle =
                          'bg-emerald-600 text-white border-emerald-600 dark:bg-emerald-500 dark:border-emerald-500';
                      } else if (isPicked) {
                        cardStyle =
                          'border-rose-600 dark:border-rose-500 bg-rose-50/80 dark:bg-rose-950/35';
                        badgeStyle =
                          'bg-rose-600 text-white border-rose-600 dark:bg-rose-500 dark:border-rose-500';
                      } else {
                        cardStyle =
                          'border-slate-200/70 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-900/40 opacity-75';
                      }
                    } else if (isPicked) {
                      cardStyle =
                        'border-teal-700 dark:border-teal-400 bg-teal-50/70 dark:bg-teal-950/40 ring-1 ring-teal-700/20';
                      badgeStyle =
                        'bg-teal-700 text-white border-teal-700 dark:bg-teal-500 dark:border-teal-500';
                    }

                    const locked =
                      studyMode === 'soru-cevap'
                        ? Boolean(currentUserAnswer || currentIsRevealed)
                        : courseState.examSubmitted;

                    return (
                      <button
                        key={option.key}
                        type="button"
                        disabled={locked}
                        onClick={() => handleAnswerOption(currentQuestion, option.key)}
                        className={`w-full text-left min-h-[52px] px-4 py-3 rounded-xl border transition-all flex items-center justify-between gap-3 ${cardStyle} ${
                          locked ? 'cursor-default' : 'cursor-pointer active:scale-[0.995]'
                        }`}
                      >
                        <div className="flex items-start gap-3 min-w-0">
                          <span
                            className={`w-7 h-7 rounded-lg border font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 ${badgeStyle}`}
                          >
                            {option.key}
                          </span>
                          <span className="text-sm md:text-[15px] text-slate-800 dark:text-slate-100 leading-snug pt-0.5">
                            {option.text}
                          </span>
                        </div>

                        {showFeedback && isCorrectOption && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300 shrink-0">
                            <CheckCircle2 className="w-4 h-4" />
                            <span className="hidden sm:inline">Doğru</span>
                          </span>
                        )}
                        {showFeedback && isPicked && !isCorrectOption && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 dark:text-rose-300 shrink-0">
                            <XCircle className="w-4 h-4" />
                            <span className="hidden sm:inline">Seçiminiz</span>
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Explicit Dual-Coded Feedback Panel */}
                {showFeedback && (
                  <div
                    className={`p-4 rounded-xl border flex items-start gap-3 ${
                      isCurrentCorrect
                        ? 'border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-950 dark:text-emerald-100'
                        : currentUserAnswer
                        ? 'border-rose-200 dark:border-rose-800/70 bg-rose-50/70 dark:bg-rose-950/30 text-rose-950 dark:text-rose-100'
                        : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-slate-100'
                    }`}
                  >
                    {isCurrentCorrect ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
                    ) : currentUserAnswer ? (
                      <XCircle className="w-5 h-5 text-rose-700 dark:text-rose-400 shrink-0 mt-0.5" />
                    ) : (
                      <HelpCircle className="w-5 h-5 text-teal-700 dark:text-teal-400 shrink-0 mt-0.5" />
                    )}

                    <div className="space-y-1 text-xs md:text-sm">
                      <p className="font-bold">
                        {isCurrentCorrect
                          ? `Doğru Cevap (${currentQuestion.correctAnswer})`
                          : currentUserAnswer
                          ? `Yanlış Cevap — Seçiminiz: ${currentUserAnswer}, Doğru Cevap: ${currentQuestion.correctAnswer}`
                          : `Resmi Cevap Anahtarı: ${currentQuestion.correctAnswer}`}
                      </p>
                      {currentCorrectOption && (
                        <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                          <span className="font-semibold">{currentQuestion.correctAnswer})</span>{' '}
                          {currentCorrectOption.text}
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* Exam Mode Summary Banner if Submitted */}
                {studyMode === 'deneme' && courseState.examSubmitted && (
                  <div className="p-4 rounded-xl border border-teal-200 dark:border-teal-800/70 bg-teal-50/70 dark:bg-teal-950/30 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <Trophy className="w-5 h-5 text-teal-700 dark:text-teal-400 shrink-0" />
                      <div>
                        <p className="text-sm font-bold text-slate-900 dark:text-slate-50">
                          Deneme Sınavı Tamamlandı · Puan: {stats.scoreOver100} / 100
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-400 font-mono tabular-nums">
                          {stats.correct} Doğru · {stats.wrong} Yanlış · {stats.remaining} Boş
                        </p>
                      </div>
                    </div>
                    {wrongQuestionIds.size > 0 && (
                      <button
                        type="button"
                        onClick={() => handleSelectFilter('yanlislar')}
                        className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold transition-colors"
                      >
                        Yanlışları İncele ({wrongQuestionIds.size})
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Bottom Step Controls */}
              <div className="px-5 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/30 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handlePrev}
                  disabled={currentIndex === 0}
                  className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:pointer-events-none text-xs md:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Önceki</span>
                </button>

                <div className="flex items-center gap-2">
                  {studyMode === 'soru-cevap' && !showFeedback && (
                    <button
                      type="button"
                      onClick={handleRevealCurrent}
                      className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                    >
                      <Eye className="w-4 h-4" />
                      <span>Cevabı Gör</span>
                    </button>
                  )}

                  {studyMode === 'deneme' && !courseState.examSubmitted && (
                    <button
                      type="button"
                      onClick={handleSubmitExam}
                      className="min-h-[44px] px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs md:text-sm font-semibold transition-colors"
                    >
                      Sınavı Bitir ({stats.answered}/{stats.total})
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleNext}
                    disabled={currentIndex >= filteredQuestions.length - 1}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white disabled:opacity-40 disabled:pointer-events-none text-xs md:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors"
                  >
                    <span>Sonraki Soru</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </>
          ) : null}
        </section>

        {/* Right Zone: Performance Stats, Question Map & Official PDFs */}
        <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-20">
          {/* Performance Metrics */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm font-bold text-slate-900 dark:text-slate-50">
                Çalışma Performansı
              </h2>
              <span className="text-xs font-mono tabular-nums font-bold text-teal-700 dark:text-teal-400">
                Başarı %{stats.accuracy}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-900/50">
                <p className="text-[11px] font-medium text-emerald-800 dark:text-emerald-300">
                  Doğru
                </p>
                <p className="text-xl font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-300 mt-0.5">
                  {studyMode === 'deneme' && !courseState.examSubmitted ? '—' : stats.correct}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200/70 dark:border-rose-900/50">
                <p className="text-[11px] font-medium text-rose-800 dark:text-rose-300">
                  Yanlış
                </p>
                <p className="text-xl font-bold font-mono tabular-nums text-rose-700 dark:text-rose-300 mt-0.5">
                  {studyMode === 'deneme' && !courseState.examSubmitted ? '—' : stats.wrong}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-800">
                <p className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                  Cevaplanan
                </p>
                <p className="text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100 mt-0.5">
                  {stats.answered}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-800">
                <p className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                  Kalan
                </p>
                <p className="text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100 mt-0.5">
                  {stats.remaining}
                </p>
              </div>
            </div>
          </div>

          {/* Clickable Question Navigator Grid */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-sm font-bold text-slate-900 dark:text-slate-50">
                Soru Haritası
              </h2>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                {filteredQuestions.length} Soru
              </span>
            </div>

            <div className="grid grid-cols-5 sm:grid-cols-10 lg:grid-cols-5 gap-1.5 max-h-[340px] overflow-y-auto pr-1">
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
                  'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800';

                if (canShowColor && picked) {
                  if (picked === q.correctAnswer) {
                    btnStyle =
                      'border-emerald-500/60 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-200';
                  } else {
                    btnStyle =
                      'border-rose-500/60 bg-rose-50 dark:bg-rose-950/50 text-rose-800 dark:text-rose-200';
                  }
                } else if (picked) {
                  btnStyle =
                    'border-teal-600/50 bg-teal-50 dark:bg-teal-950/40 text-teal-800 dark:text-teal-200';
                } else if (canShowColor && isRevealed) {
                  btnStyle =
                    'border-amber-500/50 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-200';
                }

                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => handleJumpToQuestion(idx, q.id)}
                    title={
                      meta.isMultiYear
                        ? `Soru ${idx + 1} · Farklı yıllar: ${meta.distinctYears.join(', ')}`
                        : `Soru ${idx + 1} · ${meta.distinctYears[0] || ''}`
                    }
                    aria-label={`Soru ${idx + 1}${meta.isMultiYear ? ` (${meta.distinctYears.join(', ')})` : ''}`}
                    aria-current={isCurrent ? 'step' : undefined}
                    className={`relative h-10 rounded-lg border font-mono text-xs font-bold tabular-nums transition-all ${btnStyle} ${
                      isCurrent ? 'ring-2 ring-teal-700 dark:ring-teal-400 ring-offset-1 dark:ring-offset-slate-900' : ''
                    }`}
                  >
                    {idx + 1}
                    {meta.isMultiYear && (
                      <span
                        aria-hidden="true"
                        className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-amber-500 dark:bg-amber-400"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="space-y-1 pt-1">
              <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="inline-block w-2 h-2 rounded-full bg-amber-500 dark:bg-amber-400 shrink-0"
                />
                <span>Turuncu noktalı sorular farklı yıllarda da çıkmıştır.</span>
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {studyMode === 'liste'
                  ? 'İpucu: Haritadan bir numaraya tıklayarak listedeki o soruya doğrudan kaydırabilirsiniz.'
                  : 'İpucu: Masaüstünde A–E veya 1–5 tuşları ile şık seçebilir, yön tuşlarıyla sorular arası geçebilirsiniz.'}
              </p>
            </div>
          </div>
        </aside>
      </div>

      {/* Change Password Modal */}
      {showChangePasswordModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Şifre Değiştir"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-teal-700 dark:text-teal-400" />
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-50">
                  Dersler Şifresini Değiştir
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowChangePasswordModal(false)}
                aria-label="Kapat"
                className="min-h-[36px] min-w-[36px] rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleChangePassword} className="space-y-3">
              <div className="space-y-1">
                <label
                  htmlFor="ders-current-pass"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Mevcut Şifre
                </label>
                <input
                  id="ders-current-pass"
                  type="password"
                  value={currentPasswordInput}
                  onChange={(e) => {
                    setCurrentPasswordInput(e.target.value);
                    if (changePasswordError) setChangePasswordError('');
                  }}
                  autoComplete="current-password"
                  className="w-full min-h-[42px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/60 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-700 dark:focus:border-teal-400"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="ders-new-pass"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Yeni Şifre (en az 4 karakter)
                </label>
                <input
                  id="ders-new-pass"
                  type="password"
                  value={newPasswordInput}
                  onChange={(e) => {
                    setNewPasswordInput(e.target.value);
                    if (changePasswordError) setChangePasswordError('');
                  }}
                  autoComplete="new-password"
                  className="w-full min-h-[42px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/60 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-700 dark:focus:border-teal-400"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="ders-new-pass-confirm"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Yeni Şifre Tekrar
                </label>
                <input
                  id="ders-new-pass-confirm"
                  type="password"
                  value={newPasswordConfirmInput}
                  onChange={(e) => {
                    setNewPasswordConfirmInput(e.target.value);
                    if (changePasswordError) setChangePasswordError('');
                  }}
                  autoComplete="new-password"
                  className="w-full min-h-[42px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/60 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-700 dark:focus:border-teal-400"
                />
              </div>

              {changePasswordError && (
                <p className="text-xs font-medium text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 rounded-lg px-3 py-2">
                  {changePasswordError}
                </p>
              )}

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowChangePasswordModal(false)}
                  className="min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-white text-xs font-semibold"
                >
                  Kaydet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

