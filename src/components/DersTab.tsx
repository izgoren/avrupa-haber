import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from 'react';
import {
  BookOpen,
  Calculator,
  Calendar,
  Check,
  ChevronRight,
  Eye,
  EyeOff,
  Fingerprint,
  KeyRound,
  Lock,
  Moon,
  Newspaper,
  ScrollText,
  Sun,
} from './Icons';
import type { CourseId, DepartmentId } from '../types';

const DrMacVocabStudio = lazy(() =>
  import('./DrMacVocabStudio').then((m) => ({ default: m.DrMacVocabStudio }))
);
const SayacNameStudio = lazy(() =>
  import('./SayacNameStudio').then((m) => ({ default: m.SayacNameStudio }))
);
const OzelExpenseStudio = lazy(() =>
  import('./OzelExpenseStudio').then((m) => ({ default: m.OzelExpenseStudio }))
);
const HkgmFeeStudio = lazy(() =>
  import('./HkgmFeeStudio').then((m) => ({ default: m.HkgmFeeStudio }))
);
const DersCourseWorkspace = lazy(() =>
  import('./DersCourseWorkspace').then((m) => ({ default: m.DersCourseWorkspace }))
);

export type KindleTheme = 'paper' | 'sepia' | 'night';

const STORAGE_KINDLE_THEME_KEY = 'pusula_kindle_theme_v2';
const STORAGE_DERS_ACTIVE_GROUP_KEY = 'pusula_ders_active_group_v4';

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

export type CourseAccessGroupId =
  | 'aof'
  | 'dsi'
  | 'osym'
  | 'dr-mac'
  | 'dr-mac-2'
  | 'sayac'
  | 'ozel'
  | 'hkgm';

export interface CourseAccessGroupConfig {
  id: CourseAccessGroupId;
  title: string;
  badge: string;
  departmentIds: DepartmentId[];
  passcode?: string;
  defaultCourseId: CourseId;
}

const OSYM_SAYAC_PASSCODE = '24';
const OZEL_PASSCODE = '25';

export const COURSE_ACCESS_GROUPS: CourseAccessGroupConfig[] = [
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
  {
    id: 'ozel',
    title: 'Özel',
    badge: 'Özel',
    departmentIds: [],
    passcode: OZEL_PASSCODE,
    defaultCourseId: 'genel-isletme',
  },
  {
    id: 'hkgm',
    title: 'HKGM',
    badge: 'HKGM',
    departmentIds: [],
    defaultCourseId: 'genel-isletme',
  },
];

export function getAccessGroupConfig(groupId: CourseAccessGroupId): CourseAccessGroupConfig {
  return (
    COURSE_ACCESS_GROUPS.find((g) => g.id === groupId) ||
    COURSE_ACCESS_GROUPS.find((g) => g.id === 'aof') ||
    COURSE_ACCESS_GROUPS[0]
  );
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
      raw === 'sayac' ||
      raw === 'ozel' ||
      raw === 'hkgm'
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

interface DersTabProps {
  isActive?: boolean;
  onExitDers?: () => void;
}

function StudioFallback({ kindleTheme, label }: { kindleTheme: KindleTheme; label: string }) {
  return (
    <div
      className="kindle-reader h-full w-full flex items-center justify-center p-6 text-sm font-medium text-slate-500"
      data-kindle-theme={kindleTheme}
    >
      {label}
    </div>
  );
}

export function DersTab({ isActive = true, onExitDers }: DersTabProps) {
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

  // Zero timers on launch: refresh day countdown only when returning from background
  useEffect(() => {
    if (activeAccessGroup || !isActive) return;
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        setCountdownNow(new Date());
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [activeAccessGroup, isActive]);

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

  const handleLock = useCallback(() => {
    setActiveAccessGroup(null);
    setSelectedGateGroup(null);
    setPinInput('');
    setPinError(null);
    saveActiveAccessGroup(null);
  }, []);

  const KindleThemeIcon =
    kindleTheme === 'paper' ? Sun : kindleTheme === 'sepia' ? ScrollText : Moon;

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
                {COURSE_ACCESS_GROUPS.filter((g) => g.id !== 'ozel' && g.id !== 'hkgm').map((group) => {
                  const isSelected = selectedGateGroup === group.id;
                  const requiresPasscode = Boolean(group.passcode);
                  return (
                    <button
                      key={group.id}
                      type="button"
                      onClick={() => handleSelectGateGroup(group.id)}
                      className={`min-h-[56px] sm:min-h-[68px] rounded-xl border px-3.5 sm:px-4 py-2.5 sm:py-3 transition-colors flex items-center justify-between gap-2 text-left cursor-pointer ${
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

              {/* Discreet HKGM & Fingerprint Access Buttons */}
              <div className="pt-2 flex items-center justify-center gap-8 sm:gap-10">
                <button
                  type="button"
                  onClick={() => handleSelectGateGroup('hkgm')}
                  aria-label="HKGM Ücret Hesabı aç"
                  className="group flex flex-col items-center gap-1.5 cursor-pointer focus-visible:outline-none"
                >
                  <span className="w-14 h-14 rounded-full border-2 inline-flex items-center justify-center transition-all group-focus-visible:ring-2 group-focus-visible:ring-teal-700 kindle-btn-secondary hover:scale-105">
                    <Calculator className="w-6 h-6" />
                  </span>
                  <span className="text-[11px] font-mono font-semibold tracking-wide text-slate-600">
                    HKGM
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleSelectGateGroup('ozel')}
                  aria-label="Şifre ile giriş"
                  aria-pressed={selectedGateGroup === 'ozel'}
                  className="group flex flex-col items-center gap-1.5 cursor-pointer focus-visible:outline-none"
                >
                  <span
                    className={`w-14 h-14 rounded-full border-2 inline-flex items-center justify-center transition-all group-focus-visible:ring-2 group-focus-visible:ring-teal-700 ${
                      selectedGateGroup === 'ozel'
                        ? 'kindle-btn-active scale-105 shadow-md'
                        : 'kindle-btn-secondary hover:scale-105'
                    }`}
                  >
                    <Fingerprint className="w-7 h-7" />
                  </span>
                  <span className="text-[11px] font-mono font-semibold tracking-wide text-slate-600">
                    Şifre
                  </span>
                </button>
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
                    {activeGateConfig.id === 'ozel'
                      ? 'Şifre'
                      : `${activeGateConfig.title} Giriş Şifresi`}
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
                      placeholder={
                        activeGateConfig.id === 'ozel'
                          ? 'Şifreyi girin'
                          : `${activeGateConfig.title} şifresini girin`
                      }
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
                  <span>
                    {activeGateConfig.id === 'ozel'
                      ? 'Giriş Yap'
                      : `${activeGateConfig.title} · Kitaplığı Aç`}
                  </span>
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
      <Suspense fallback={<StudioFallback kindleTheme={kindleTheme} label="Dr.Mac yükleniyor…" />}>
        <DrMacVocabStudio
          key={activeAccessGroup}
          variant={activeAccessGroup}
          onLock={handleLock}
          onExitDers={onExitDers}
          kindleTheme={kindleTheme}
          onCycleKindleTheme={cycleKindleTheme}
        />
      </Suspense>
    );
  }

  if (activeAccessGroup === 'sayac') {
    if (!isActive) return null;
    return (
      <Suspense fallback={<StudioFallback kindleTheme={kindleTheme} label="Sayaç yükleniyor…" />}>
        <SayacNameStudio
          onLock={handleLock}
          onExitDers={onExitDers}
          kindleTheme={kindleTheme}
          onCycleKindleTheme={cycleKindleTheme}
        />
      </Suspense>
    );
  }

  if (activeAccessGroup === 'ozel') {
    if (!isActive) return null;
    return (
      <Suspense
        fallback={<StudioFallback kindleTheme={kindleTheme} label="Özel analiz paneli yükleniyor…" />}
      >
        <OzelExpenseStudio
          onLock={handleLock}
          onExitDers={onExitDers}
          kindleTheme={kindleTheme}
          onCycleKindleTheme={cycleKindleTheme}
        />
      </Suspense>
    );
  }

  if (activeAccessGroup === 'hkgm') {
    if (!isActive) return null;
    return (
      <Suspense
        fallback={<StudioFallback kindleTheme={kindleTheme} label="HKGM Ücret Hesabı yükleniyor…" />}
      >
        <HkgmFeeStudio
          onLock={handleLock}
          onExitDers={onExitDers}
          kindleTheme={kindleTheme}
          onCycleKindleTheme={cycleKindleTheme}
        />
      </Suspense>
    );
  }

  return (
    <Suspense fallback={<StudioFallback kindleTheme={kindleTheme} label="Ders kitaplığı yükleniyor…" />}>
      <DersCourseWorkspace
        key={activeAccessGroup}
        isActive={isActive}
        activeAccessGroup={activeAccessGroup}
        onLock={handleLock}
        onExitDers={onExitDers}
        kindleTheme={kindleTheme}
        onCycleKindleTheme={cycleKindleTheme}
      />
    </Suspense>
  );
}
