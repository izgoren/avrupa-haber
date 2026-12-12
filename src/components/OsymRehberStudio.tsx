import { useMemo, useState } from 'react';
import {
  BookOpen,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  GraduationCap,
  LayoutGrid,
  MapPin,
  RotateCcw,
  Search,
  Sparkles,
  TrendingUp,
  Trophy,
  X,
} from './Icons';
import {
  DGS_MATH_TOPICS,
  EXAM_SUCCESS_TIPS,
  GEO_DEPARTMENT_OVERVIEW,
  GEO_DEPARTMENT_QUOTAS,
  HARD_MULTIPLICATIONS,
  MULTIPLICATION_TRICKS,
  type DgsMathTopic,
} from '../data/osymGuideData';

export type OsymGuideTabId = 'kontenjanlar' | 'carpim' | 'sayisal' | 'puflar';

interface OsymRehberStudioProps {
  activeTab: OsymGuideTabId;
  onSelectTab: (tab: OsymGuideTabId) => void;
  onClose: () => void;
}

interface DrillQuestion {
  a: number;
  b: number;
  answer: number;
  options: number[];
  hint: string;
}

function getMultiplicationHint(a: number, b: number): string {
  const min = Math.min(a, b);
  const max = Math.max(a, b);
  const hard = HARD_MULTIPLICATIONS.find((item) => item.a === min && item.b === max);
  if (hard) return hard.cue;
  if (min === 9 || max === 9) {
    const other = min === 9 ? max : min;
    const tens = other - 1;
    return `9’lar kuralı: (${other}−1)=${tens}, 9−${tens}=${9 - tens} → ${tens}${9 - tens}`;
  }
  if (min === 5 || max === 5) {
    const other = min === 5 ? max : min;
    return other % 2 === 0
      ? `5’ler kuralı: ${other}’in yarısı ${other / 2}, yanına 0 koy → ${other * 5}`
      : `5’ler kuralı: (${other}−1)/2 = ${(other - 1) / 2}, yanına 5 koy → ${other * 5}`;
  }
  if (min === 4 || max === 4) {
    const other = min === 4 ? max : min;
    return `4’ler kuralı: iki kez katla → ${other} → ${other * 2} → ${other * 4}`;
  }
  if (min === 8 || max === 8) {
    const other = min === 8 ? max : min;
    return `8’ler kuralı: üç kez katla → ${other} → ${other * 2} → ${other * 4} → ${other * 8}`;
  }
  if (min === max) {
    return `Tam kare çapa: ${min}² = ${min * min}`;
  }
  return `Parçala: ${a} × ${b} = ${a * b}`;
}

function buildDrillQuestion(mode: 'zor' | 'tumu' | 'kare'): DrillQuestion {
  let a = 7;
  let b = 8;

  if (mode === 'zor') {
    const pick = HARD_MULTIPLICATIONS[Math.floor(Math.random() * HARD_MULTIPLICATIONS.length)];
    const flip = Math.random() > 0.5;
    a = flip ? pick.b : pick.a;
    b = flip ? pick.a : pick.b;
  } else if (mode === 'kare') {
    const pool = [3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15];
    const n = pool[Math.floor(Math.random() * pool.length)];
    a = n;
    b = n;
  } else {
    a = 3 + Math.floor(Math.random() * 7); // 3..9
    b = 3 + Math.floor(Math.random() * 7); // 3..9
  }

  const answer = a * b;
  const wrongSet = new Set<number>([answer]);
  const offsets = [a, -a, b, -b, 2, -2, 10, -10, 1, -1];
  while (wrongSet.size < 4) {
    const delta = offsets[Math.floor(Math.random() * offsets.length)];
    const candidate = answer + delta;
    if (candidate > 4 && candidate !== answer) {
      wrongSet.add(candidate);
    }
  }
  const options = Array.from(wrongSet).sort((x, y) => x - y);
  return {
    a,
    b,
    answer,
    options,
    hint: getMultiplicationHint(a, b),
  };
}

const GUIDE_TABS: { id: OsymGuideTabId; label: string }[] = [
  { id: 'kontenjanlar', label: 'Harita / Geomatik Kontenjanları' },
  { id: 'carpim', label: 'Çarpım Tablosu Teknikleri' },
  { id: 'sayisal', label: 'DGS Sayısal Konu Anlatımı' },
  { id: 'puflar', label: 'Kazanma Püf Noktaları' },
];

export function OsymRehberStudio({
  activeTab,
  onSelectTab,
  onClose,
}: OsymRehberStudioProps) {
  // 1. Kontenjan filter state
  const [quotaQuery, setQuotaQuery] = useState('');
  const [quotaFilter, setQuotaFilter] = useState<'tumu' | 'devlet' | 'vakif' | 'dgs'>('tumu');

  // 2. Çarpım tablosu state
  const [selectedMultiplier, setSelectedMultiplier] = useState<number>(7);
  const [drillMode, setDrillMode] = useState<'zor' | 'tumu' | 'kare'>('zor');
  const [drillQ, setDrillQ] = useState<DrillQuestion>(() => buildDrillQuestion('zor'));
  const [drillPicked, setDrillPicked] = useState<number | null>(null);
  const [drillScore, setDrillScore] = useState<{ correct: number; total: number }>({
    correct: 0,
    total: 0,
  });

  // 3. DGS Sayısal topic filter & expand state
  const [mathCategory, setMathCategory] = useState<'tumu' | DgsMathTopic['category']>('tumu');
  const [openTopicId, setOpenTopicId] = useState<string>(DGS_MATH_TOPICS[0].id);

  // 4. DGS SAY Puan & Net simulator state
  const [simSayNet, setSimSayNet] = useState<number>(34);
  const [simSozNet, setSimSozNet] = useState<number>(18);
  const [simGpa, setSimGpa] = useState<number>(3.0);

  const filteredQuotas = useMemo(() => {
    const q = quotaQuery.trim().toLocaleLowerCase('tr-TR');
    return GEO_DEPARTMENT_QUOTAS.filter((item) => {
      if (quotaFilter === 'devlet' && item.type !== 'Devlet') return false;
      if (quotaFilter === 'vakif' && item.type !== 'Vakıf') return false;
      if (quotaFilter === 'dgs' && (!item.dgsQuota2025 || item.dgsQuota2025 <= 0)) return false;
      if (!q) return true;
      const haystack = `${item.university} ${item.city} ${item.programName} ${item.formerNameNote || ''}`.toLocaleLowerCase('tr-TR');
      return haystack.includes(q);
    });
  }, [quotaQuery, quotaFilter]);

  const totalDgsQuotas = useMemo(
    () =>
      GEO_DEPARTMENT_QUOTAS.reduce((sum, item) => sum + (item.dgsQuota2025 ?? 0), 0),
    []
  );

  const filteredTopics = useMemo(() => {
    if (mathCategory === 'tumu') return DGS_MATH_TOPICS;
    return DGS_MATH_TOPICS.filter((t) => t.category === mathCategory);
  }, [mathCategory]);

  // Approximate DGS SAY score estimation for planning (standard ÖSYM coefficients range)
  const estimatedScore = useMemo(() => {
    const obp = 40 + ((Math.max(2.0, Math.min(4.0, simGpa)) - 2.0) / 2.0) * 40; // 40..80
    const obpContribution = obp * 0.6; // 24..48
    const raw = 148 + simSayNet * 3.05 + simSozNet * 0.6 + obpContribution;
    const clamped = Math.max(150, Math.min(395, raw));
    const hasBaraj = simSayNet >= 1 && simSozNet >= 1;
    let status = 'Temeli güçlendir: 30+ Sayısal ve 15+ Sözel nete odaklan';
    if (!hasBaraj) {
      status = 'Uyarı: Hem Sayısal hem Sözelden en az 1 net (0,5 ham puan) barajı şart!';
    } else if (clamped >= 320) {
      status = 'Çok Güçlü Band: İTÜ, YTÜ, KTÜ, Mersin ve tüm devlet Harita/Geomatik bölümleri ulaşılabilir!';
    } else if (clamped >= 300) {
      status = 'Hedef Bandı: YTÜ, Hacettepe, GTÜ, Kocaeli, KTÜN, OMÜ, Erciyes için güçlü aday!';
    } else if (clamped >= 285) {
      status = 'Sınır Bandı: Anadolu devletleri ve vakıf burslu programlar için +3–5 Sayısal net büyük fark yaratır.';
    }
    return {
      obp: obp.toFixed(1),
      obpContribution: obpContribution.toFixed(1),
      score: clamped.toFixed(1),
      hasBaraj,
      status,
    };
  }, [simSayNet, simSozNet, simGpa]);

  const handleAnswerDrill = (option: number) => {
    if (drillPicked !== null) return;
    setDrillPicked(option);
    setDrillScore((prev) => ({
      correct: prev.correct + (option === drillQ.answer ? 1 : 0),
      total: prev.total + 1,
    }));
  };

  const handleNextDrill = (nextMode: 'zor' | 'tumu' | 'kare' = drillMode) => {
    setDrillPicked(null);
    setDrillQ(buildDrillQuestion(nextMode));
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-2.5 sm:px-5 py-3 sm:py-4 space-y-4">
      {/* Studio Top Bar */}
      <div className="kindle-page rounded-2xl border p-3.5 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-slate-200 pb-3">
          <div className="min-w-0">
            <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-slate-500">
              ÖSYM · DGS &amp; ÜNİVERSİTE ÇALIŞMA REHBERİ
            </p>
            <h2 className="font-serif text-lg sm:text-2xl font-bold text-slate-900 leading-tight mt-0.5">
              {activeTab === 'kontenjanlar'
                ? 'Harita, Geomatik & Jeodezi Kontenjanları'
                : activeTab === 'carpim'
                ? 'Çarpım Tablosunu Kolay Ezberleme Yöntemleri'
                : activeTab === 'sayisal'
                ? 'DGS Sayısal Konu Anlatımları (50 Soru)'
                : 'Üniversiteyi & DGS’yi Kolay Kazanma Püf Noktaları'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[38px] px-3.5 rounded-xl border kindle-btn-secondary text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4 shrink-0" />
            <span>Çıkmış Sorulara Dön</span>
          </button>
        </div>

        {/* 4 Section Tabs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          {GUIDE_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectTab(tab.id)}
                className={`min-h-[42px] px-3 py-2 rounded-xl border text-xs sm:text-sm font-semibold text-left transition-colors cursor-pointer ${
                  isActive ? 'kindle-btn-active border-2' : 'kindle-btn-secondary'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: HARİTA / GEOMATİK / JEODEZİ VE FOTOGRAMETRİ KONTENJANLARI */}
      {activeTab === 'kontenjanlar' && (
        <div className="space-y-4">
          <section className="kindle-page rounded-2xl border p-4 sm:p-6 space-y-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-slate-500">
                <Building2 className="w-4 h-4 shrink-0" />
                <span>Türkiye Üniversiteleri · SAY Puan Türü</span>
              </div>
              <p className="font-serif text-sm sm:text-base text-slate-700 leading-relaxed">
                {GEO_DEPARTMENT_OVERVIEW.summary}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <span className="block text-[11px] font-mono uppercase text-slate-500">
                  DGS Hedef Puan Bandı
                </span>
                <span className="block font-serif text-base sm:text-lg font-bold text-slate-900 mt-0.5">
                  {GEO_DEPARTMENT_OVERVIEW.dgsTargetBand}
                </span>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <span className="block text-[11px] font-mono uppercase text-slate-500">
                  Listelenen DGS Kontenjanı
                </span>
                <span className="block font-serif text-base sm:text-lg font-bold text-slate-900 mt-0.5 tabular-nums">
                  {totalDgsQuotas} Kontenjan · {GEO_DEPARTMENT_QUOTAS.length} Program
                </span>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <span className="block text-[11px] font-mono uppercase text-slate-500">
                  Mühendislik Barajı
                </span>
                <span className="block font-serif text-xs sm:text-sm font-semibold text-slate-800 mt-0.5">
                  YKS: 300.000 SAY · DGS: 0,5 Ham Puan + SAY Puanı
                </span>
              </div>
            </div>

            {/* Search & Filter */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-1">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={quotaQuery}
                  onChange={(e) => setQuotaQuery(e.target.value)}
                  placeholder="Üniversite, şehir veya bölüm ara (örn. İstanbul, Konya, Geomatik)..."
                  className="w-full min-h-[42px] pl-9 pr-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-slate-700"
                />
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: 'tumu', label: 'Tümü' },
                    { id: 'dgs', label: 'DGS Kontenjanlı' },
                    { id: 'devlet', label: 'Devlet' },
                    { id: 'vakif', label: 'Vakıf' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setQuotaFilter(f.id)}
                    className={`min-h-[38px] px-3 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
                      quotaFilter === f.id ? 'kindle-btn-active' : 'kindle-btn-secondary'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* University Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
              {filteredQuotas.map((item) => (
                <article
                  key={item.id}
                  className="rounded-xl border border-slate-200 bg-white p-3.5 sm:p-4 space-y-2.5 flex flex-col justify-between"
                >
                  <div className="space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-serif text-base font-bold text-slate-900 leading-snug">
                        {item.university}
                      </h3>
                      <span className="shrink-0 px-2 py-0.5 rounded-md border border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-700">
                        {item.type} · {item.language}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm font-semibold text-teal-800">
                      {item.programName}
                    </p>
                    <p className="text-xs text-slate-500 inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 shrink-0" />
                      <span>{item.city}</span>
                      {item.formerNameNote && <span>· {item.formerNameNote}</span>}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 text-xs tabular-nums">
                    <div className="rounded-lg bg-slate-50 border border-slate-200/80 px-2.5 py-2">
                      <span className="block text-[10px] font-mono uppercase text-slate-500">
                        DGS Kontenjan / Taban
                      </span>
                      <span className="block font-bold text-slate-900 mt-0.5">
                        {item.dgsQuota2025 ? `${item.dgsQuota2025} Kişi` : 'Kılavuz Kontrol'}
                      </span>
                      {item.dgsMinScore2025 && (
                        <span className="block text-[11px] text-slate-600">
                          2025: <strong>{item.dgsMinScore2025}</strong>
                          {item.dgsMinScore2024 ? ` · 2024: ${item.dgsMinScore2024}` : ''}
                        </span>
                      )}
                    </div>
                    <div className="rounded-lg bg-slate-50 border border-slate-200/80 px-2.5 py-2">
                      <span className="block text-[10px] font-mono uppercase text-slate-500">
                        YKS Kontenjan / Sıra
                      </span>
                      <span className="block font-bold text-slate-900 mt-0.5">
                        {item.yksQuota2024}
                      </span>
                      <span className="block text-[11px] text-slate-600">{item.yksRankNote}</span>
                    </div>
                  </div>

                  {item.statusNote && (
                    <p className="text-xs text-slate-600 leading-relaxed">{item.statusNote}</p>
                  )}
                </article>
              ))}
            </div>

            {filteredQuotas.length === 0 && (
              <p className="text-center font-serif text-sm text-slate-500 py-6">
                Aramanızla eşleşen üniversite bulunamadı.
              </p>
            )}

            <p className="text-xs text-slate-500 border-t border-slate-200 pt-3 leading-relaxed">
              {GEO_DEPARTMENT_OVERVIEW.officialCheckNote}
            </p>
          </section>
        </div>
      )}

      {/* TAB 2: ÇARPIM TABLOSU KOLAY EZBERLEME YÖNTEMLERİ */}
      {activeTab === 'carpim' && (
        <div className="space-y-4">
          {/* Interactive Quick Reflex Drill */}
          <section className="kindle-page rounded-2xl border p-4 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-[11px] font-mono uppercase tracking-wider text-slate-500">
                  HIZLI REFLEKS ALIŞTIRMASI
                </p>
                <h3 className="font-serif text-lg font-bold text-slate-900">
                  Çarpım Hızını Test Et
                </h3>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: 'zor', label: 'Zor 12’ler' },
                    { id: 'tumu', label: '3–9 Karışık' },
                    { id: 'kare', label: 'Tam Kareler' },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setDrillMode(m.id);
                      handleNextDrill(m.id);
                    }}
                    className={`min-h-[34px] px-3 rounded-lg border text-xs font-semibold cursor-pointer ${
                      drillMode === m.id ? 'kindle-btn-active' : 'kindle-btn-secondary'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
                <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50 text-slate-700 tabular-nums">
                  {drillScore.correct}/{drillScore.total}
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-5 text-center space-y-4">
              <div className="font-serif text-3xl sm:text-4xl font-bold text-slate-900 tabular-nums">
                {drillQ.a} × {drillQ.b} = ?
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 max-w-xl mx-auto">
                {drillQ.options.map((opt) => {
                  const answered = drillPicked !== null;
                  const isCorrect = opt === drillQ.answer;
                  const isPicked = drillPicked === opt;
                  let cls = 'kindle-btn-secondary';
                  if (answered) {
                    if (isCorrect) cls = 'border-emerald-600 bg-emerald-50 text-emerald-900';
                    else if (isPicked) cls = 'border-rose-600 bg-rose-50 text-rose-900';
                    else cls = 'border-slate-200 bg-white opacity-60 text-slate-600';
                  }
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={answered}
                      onClick={() => handleAnswerDrill(opt)}
                      className={`min-h-[46px] rounded-xl border text-lg font-mono font-bold tabular-nums cursor-pointer transition-colors ${cls}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {drillPicked !== null && (
                <div className="space-y-2.5 pt-1">
                  <p className="font-serif text-sm text-slate-700">
                    <strong className={drillPicked === drillQ.answer ? 'text-emerald-700' : 'text-rose-700'}>
                      {drillPicked === drillQ.answer
                        ? 'Doğru!'
                        : `Doğru cevap: ${drillQ.answer}`}
                    </strong>{' '}
                    — İpucu: {drillQ.hint}
                  </p>
                  <button
                    type="button"
                    onClick={() => handleNextDrill(drillMode)}
                    className="kindle-btn-primary min-h-[40px] px-5 rounded-xl text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Yeni Çarpım</span>
                  </button>
                </div>
              )}
            </div>
          </section>

          {/* 8 Easy Memorization Techniques */}
          <section className="kindle-page rounded-2xl border p-4 sm:p-6 space-y-3.5">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-teal-700 shrink-0" />
              <h3 className="font-serif text-lg font-bold text-slate-900">
                Çarpım Tablosunu Ezberlemenin 8 Kolay Yöntemi
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {MULTIPLICATION_TRICKS.map((trick) => (
                <article
                  key={trick.id}
                  className="rounded-xl border border-slate-200 bg-white p-4 space-y-2"
                >
                  <span className="inline-block text-[11px] font-mono uppercase tracking-wider text-teal-800 font-bold">
                    {trick.badge}
                  </span>
                  <h4 className="font-serif text-base font-bold text-slate-900 leading-snug">
                    {trick.title}
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{trick.rule}</p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {trick.examples.map((ex) => (
                      <span
                        key={ex}
                        className="px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50 font-mono text-xs font-semibold text-slate-800"
                      >
                        {ex}
                      </span>
                    ))}
                  </div>
                  <p className="text-xs text-slate-500 pt-1 border-t border-slate-100">
                    <strong>Akılda Tutma İpucu:</strong> {trick.memoryCue}
                  </p>
                </article>
              ))}
            </div>
          </section>

          {/* Critical 12 + Interactive Table Selector */}
          <section className="kindle-page rounded-2xl border p-4 sm:p-6 space-y-4">
            <div className="space-y-1">
              <h3 className="font-serif text-lg font-bold text-slate-900">
                En Çok Karıştırılan Kritik 12 Çarpım (Tek Bakışta Ezber)
              </h3>
              <p className="text-xs sm:text-sm text-slate-600">
                Bu 12 çarpımı refleks hâline getirdiğinde çarpım tablosunun tamamını %100 çözmüş olursun.
              </p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
              {HARD_MULTIPLICATIONS.map((item) => (
                <div
                  key={`${item.a}x${item.b}`}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-1"
                >
                  <p className="font-mono text-lg font-bold text-slate-900 tabular-nums">
                    {item.a} × {item.b} = <span className="text-teal-800">{item.result}</span>
                  </p>
                  <p className="text-[11px] text-slate-600 leading-snug">{item.cue}</p>
                </div>
              ))}
            </div>

            {/* Interactive 1-9 Row Explorer */}
            <div className="pt-3 border-t border-slate-200 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="font-serif text-base font-bold text-slate-900 inline-flex items-center gap-1.5">
                  <LayoutGrid className="w-4 h-4 text-slate-600" />
                  <span>Sayı Seçerek Çalış ({selectedMultiplier}’ler Basamağı)</span>
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {[2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setSelectedMultiplier(num)}
                      className={`w-9 h-9 rounded-lg border font-mono text-sm font-bold cursor-pointer ${
                        selectedMultiplier === num ? 'kindle-btn-active' : 'kindle-btn-secondary'
                      }`}
                    >
                      {num}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((k) => (
                  <div
                    key={k}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-center font-mono text-sm font-semibold text-slate-900 tabular-nums"
                  >
                    {selectedMultiplier} × {k} = <strong>{selectedMultiplier * k}</strong>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      )}

      {/* TAB 3: DGS SAYISAL KONU ANLATIMLARI */}
      {activeTab === 'sayisal' && (
        <div className="space-y-4">
          <section className="kindle-page rounded-2xl border p-4 sm:p-6 space-y-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-slate-500">
                <BookOpen className="w-4 h-4 shrink-0" />
                <span>DGS Sayısal Testi · 50 Soru · 14 Temel Konu</span>
              </div>
              <p className="font-serif text-sm sm:text-base text-slate-700 leading-relaxed">
                DGS Sayısal bölümü <strong>50 sorudan</strong> oluşur: ortalama <strong>16–18 Temel İşlem &amp; Cebir</strong>,{' '}
                <strong>14–16 Problem</strong>, <strong>8–10 Sayısal Mantık/Grafik</strong> ve{' '}
                <strong>7 Geometri</strong> sorusu çıkar. Aşağıdaki konu başlıklarına dokunarak formülleri, çözümlü örnekleri ve sınav taktiklerini okuyabilirsiniz.
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'tumu', label: `Tüm Konular (${DGS_MATH_TOPICS.length})` },
                  { id: 'temel', label: 'Temel İşlem & Cebir' },
                  { id: 'problemler', label: 'Problemler' },
                  { id: 'ileri', label: 'Küme · Fonksiyon · Olasılık' },
                  { id: 'geometri', label: 'Sayısal Mantık & Geometri' },
                ] as const
              ).map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setMathCategory(cat.id)}
                  className={`min-h-[36px] px-3 rounded-lg border text-xs font-semibold cursor-pointer ${
                    mathCategory === cat.id ? 'kindle-btn-active' : 'kindle-btn-secondary'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="space-y-2.5">
              {filteredTopics.map((topic) => {
                const isOpen = openTopicId === topic.id;
                return (
                  <article
                    key={topic.id}
                    className="rounded-xl border border-slate-200 bg-white overflow-hidden"
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenTopicId(isOpen ? '' : topic.id)}
                      className="w-full px-4 py-3.5 text-left flex items-center justify-between gap-3 hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      <div className="min-w-0">
                        <h3 className="font-serif text-sm sm:text-base font-bold text-slate-900">
                          {topic.title}
                        </h3>
                        <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-slate-500">
                          <span className="font-mono font-semibold text-teal-800">
                            {topic.avgQuestions}
                          </span>
                          <span>·</span>
                          <span>Öncelik: {topic.priority}</span>
                        </div>
                      </div>
                      <ChevronDown
                        className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    {isOpen && (
                      <div className="px-4 pb-4 pt-2 border-t border-slate-100 space-y-3">
                        <p className="font-serif text-sm text-slate-700 leading-relaxed">
                          {topic.summary}
                        </p>

                        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-1.5">
                          <p className="text-[11px] font-mono uppercase tracking-wider font-bold text-slate-500">
                            Temel Kurallar &amp; Formüller
                          </p>
                          <ul className="space-y-1.5 text-xs sm:text-sm text-slate-800">
                            {topic.keyRules.map((rule) => (
                              <li key={rule} className="flex items-start gap-2">
                                <Check className="w-3.5 h-3.5 text-teal-700 shrink-0 mt-0.5" />
                                <span>{rule}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="rounded-xl border border-teal-200/80 bg-teal-50/50 p-3.5 space-y-1.5">
                          <p className="text-[11px] font-mono uppercase tracking-wider font-bold text-teal-800">
                            Çözümlü Örnek
                          </p>
                          <p className="font-serif text-sm font-semibold text-slate-900">
                            Soru: {topic.exampleQuestion}
                          </p>
                          <p className="text-xs sm:text-sm text-slate-700">
                            <strong>Çözüm:</strong> {topic.exampleSolution}
                          </p>
                        </div>

                        <p className="text-xs sm:text-sm text-slate-700 border-l-2 border-teal-700 pl-3">
                          <strong>Sınav Kısa Yolu:</strong> {topic.examTip}
                        </p>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* TAB 4: ÜNİVERSİTEYİ & DGS'Yİ KOLAY KAZANMA PÜF NOKTALARI */}
      {activeTab === 'puflar' && (
        <div className="space-y-4">
          {/* Interactive DGS SAY Score & Target Estimator */}
          <section className="kindle-page rounded-2xl border p-4 sm:p-6 space-y-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-teal-700 shrink-0" />
              <h3 className="font-serif text-lg font-bold text-slate-900">
                DGS Sayısal Hedef &amp; Tahmini Puan Hesaplayıcı
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-slate-600">
              Sayısal netini, sözel netini ve ön lisans not ortalamanı (4’lük sistem) ayarlayarak Harita / Geomatik Mühendisliği hedefine ne kadar yakın olduğunu hemen gör.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-1.5 block">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                  <span>Sayısal Net (0–50)</span>
                  <span className="font-mono font-bold text-slate-900 tabular-nums">{simSayNet}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={50}
                  step={1}
                  value={simSayNet}
                  onChange={(e) => setSimSayNet(Number(e.target.value))}
                  className="w-full accent-slate-900 cursor-pointer"
                />
              </label>

              <label className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-1.5 block">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                  <span>Sözel Net (0–50)</span>
                  <span className="font-mono font-bold text-slate-900 tabular-nums">{simSozNet}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={50}
                  step={1}
                  value={simSozNet}
                  onChange={(e) => setSimSozNet(Number(e.target.value))}
                  className="w-full accent-slate-900 cursor-pointer"
                />
              </label>

              <label className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-1.5 block">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                  <span>Ön Lisans Notu (2.0–4.0)</span>
                  <span className="font-mono font-bold text-slate-900 tabular-nums">
                    {simGpa.toFixed(2)}
                  </span>
                </div>
                <input
                  type="range"
                  min={2.0}
                  max={4.0}
                  step={0.05}
                  value={simGpa}
                  onChange={(e) => setSimGpa(Number(e.target.value))}
                  className="w-full accent-slate-900 cursor-pointer"
                />
              </label>
            </div>

            <div className="rounded-xl border border-slate-300 bg-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <span className="block text-[11px] font-mono uppercase text-slate-500">
                  Tahmini DGS SAY Puanı (ÖBP: {estimatedScore.obp} → +{estimatedScore.obpContribution} puan)
                </span>
                <p className="font-serif text-sm font-semibold text-slate-800">
                  {estimatedScore.status}
                </p>
              </div>
              <div className="shrink-0 text-left sm:text-right">
                <span className="font-serif text-3xl font-bold tabular-nums text-slate-900">
                  {estimatedScore.hasBaraj ? estimatedScore.score : 'Hesaplanmaz'}
                </span>
                <span className="block text-[11px] font-mono text-slate-500">
                  Hedef: 295 – 330 SAY
                </span>
              </div>
            </div>
          </section>

          {/* 4 Strategy Sections */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {EXAM_SUCCESS_TIPS.map((section) => (
              <section
                key={section.id}
                className="kindle-page rounded-2xl border p-4 sm:p-5 space-y-3"
              >
                <div className="space-y-1 border-b border-slate-200 pb-2.5">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider font-bold text-teal-800">
                    {section.id === 'puan-matematigi' ? (
                      <Trophy className="w-3.5 h-3.5" />
                    ) : (
                      <GraduationCap className="w-3.5 h-3.5" />
                    )}
                    <span>{section.badge}</span>
                  </span>
                  <h3 className="font-serif text-base sm:text-lg font-bold text-slate-900 leading-snug">
                    {section.title}
                  </h3>
                  <p className="text-xs text-slate-600">{section.subtitle}</p>
                </div>

                <div className="space-y-3">
                  {section.bullets.map((b) => (
                    <div key={b.heading} className="space-y-1">
                      <h4 className="text-xs sm:text-sm font-bold text-slate-900 flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-teal-700 shrink-0" />
                        <span>{b.heading}</span>
                      </h4>
                      <p className="text-xs sm:text-sm text-slate-700 leading-relaxed pl-5">
                        {b.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
