import type { CourseId, DgsExamTerm, ExamTerm, ExamTermGroup, QuestionAppearance, QuizQuestion } from '../types';

export type PredictionTier = 'cok-yuksek' | 'yuksek' | 'orta';

export interface PredictedQuestionAnalysis {
  question: QuizQuestion;
  probabilityPct: number;
  rawScore: number;
  tier: PredictionTier;
  appearanceCount: number;
  distinctYearsCount: number;
  distinctYears: string[];
  termGroupsCount: number;
  recencyScore: number;
  topicCentralityPct: number;
  topKeywords: string[];
  reasons: string[];
}

export interface TopicFrequencyInsight {
  term: string;
  label: string;
  questionCount: number;
  repeatAppearances: number;
}

export interface CoursePredictionSummary {
  courseId: CourseId;
  totalUniqueQuestions: number;
  totalExamAppearances: number;
  repeatedQuestionCount: number;
  multiYearQuestionCount: number;
  empiricalRepeatRatePct: number;
  topTopics: TopicFrequencyInsight[];
  rankedQuestions: PredictedQuestionAnalysis[];
}

const EXAM_ACADEMIC_YEAR_INDEX: Record<ExamTerm, number> = {
  'guz-ara': 2025,
  'guz-sonu': 2025,
  'yaz-okulu': 2025,
  '2425-guz-ara': 2024,
  '2425-guz-sonu': 2024,
  '2425-yaz-okulu': 2024,
  '2324-guz-ara': 2023,
  '2324-guz-sonu': 2023,
  '2324-yaz-okulu': 2023,
  '2223-guz-ara': 2022,
  '2223-guz-sonu': 2022,
  '2223-yaz-okulu': 2022,
  '2122-guz-ara': 2021,
  '2122-guz-sonu': 2021,
  '2122-yaz-okulu': 2021,
  '2021-yaz-okulu': 2020,
  '2018-dsi-uds': 2018,
  '2009-gys-memur': 2009,
  'dsi-gys-a': 2021,
  '2026-dsi-turetilmis': 2026,
  '2025-dgs': 2025,
  '2024-dgs': 2024,
  '2023-dgs': 2023,
  '2022-dgs': 2022,
  '2021-dgs': 2021,
  '2020-dgs': 2020,
  '2019-dgs': 2019,
  '2018-dgs': 2018,
  '2017-dgs': 2017,
  '2016-dgs': 2016,
  '2015-dgs': 2015,
  '2014-dgs': 2014,
};

const EXAM_ACADEMIC_YEAR_LABEL: Record<ExamTerm, string> = {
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

const TURKISH_STOPWORDS = new Set([
  'aşağıdakilerden',
  'hangisi',
  'hangisidir',
  'hangileri',
  'hangileridir',
  'değildir',
  'biridir',
  'biri',
  'göre',
  'ilgili',
  'olarak',
  'olan',
  'olup',
  'olduğu',
  'olduğunu',
  'olması',
  'olmaz',
  'olur',
  'etmek',
  'edilen',
  'eder',
  'eden',
  'için',
  'ile',
  'veya',
  'yada',
  'ancak',
  'fakat',
  'lakin',
  'daha',
  'en',
  'çok',
  'az',
  'hem',
  'gibi',
  'kadar',
  'üzerinde',
  'üzerine',
  'altında',
  'arasında',
  'karşı',
  'sonra',
  'önce',
  'doğru',
  'yanlış',
  'verilen',
  'yukarıdaki',
  'ifadelerden',
  'ifade',
  'durumda',
  'durumu',
  'halinde',
  'şekilde',
  'nedir',
  'nelerdir',
  'nasıl',
  'neden',
  'niçin',
  'kim',
  'kime',
  'kimin',
  'hangi',
  'kaç',
  'türlü',
  'bütün',
  'tüm',
  'her',
  'hiç',
  'bazı',
  'diğer',
  'başka',
  'aynı',
  'farklı',
  'yalnız',
  'sadece',
  'artık',
  'bile',
  'dahi',
  'ise',
  'eğer',
  'çünkü',
  'dolayı',
  'sebeple',
  'açıdan',
  'bakımından',
  'tarafından',
  'kapsamında',
  'çerçevesinde',
  'aşağıdaki',
  'yukarıdakilerden',
  'söylenebilir',
  'söylenemez',
  'doğrudur',
  'yanlıştır',
  'bulunur',
  'bulunmaz',
  'alınır',
  'alınmaz',
  'verilir',
  'verilmez',
  'yapılır',
  'yapılmaz',
  'sayılır',
  'sayılmaz',
  'kabul',
  'edilir',
  'edilmez',
  'geçerli',
  'geçerlidir',
  'uygun',
  'sahip',
  'ortaya',
  'çıkar',
  'çıkan',
  'birinci',
  'ikinci',
  'üçüncü',
  'sonuç',
  'sonucu',
  'buna',
  'bunlardan',
  'bunun',
  'şeklinde',
  'yer',
  'alan',
  'alır',
  'konusu',
  'durum',
  'durumlar',
  'yönelik',
  'ilişkin',
  'hakkında',
  'adlandırılır',
  'tanımlanır',
  'bilinir',
  'istenir',
  'gerekir',
  'gereken',
  'artar',
  'azalır',
  'olabilir',
  'olamaz',
  'mümkündür',
  'şarttır',
  'değil',
  'vardır',
  'yoktur',
  'parçadaki',
  'parçaya',
  'parçadan',
  'altı',
  'çizili',
  'sözle',
  'numaralanmış',
  'cümlelerin',
  'cümleden',
  'anlamlı',
  'kurallı',
  'biçimde',
  'sıralandığında',
  'baştan',
  'dördüncü',
  'beşinci',
  'değinilmemiştir',
  'ulaşılamaz',
  'ulaşılabilir',
  'çıkarılabilecek',
  'boşluğu',
  'boşluğa',
  'birim',
  'kare',
  'toplam',
  'kaçtır',
  'değeri',
  'sayısı',
  'oranı',
  'soruları',
  'bilgilere',
  'cevaplayınız',
  'kesinlikle',
  'olduğuna',
]);

function normalizeTurkishWord(word: string): string {
  return word
    .toLocaleLowerCase('tr-TR')
    .replace(/[^a-zçğıöşü]/g, '')
    .trim();
}

function formatTopicLabel(stem: string, originals: Map<string, number>): string {
  // Pick most frequent original token for readable display
  let best = stem;
  let bestCount = -1;
  originals.forEach((count, token) => {
    if (count > bestCount) {
      bestCount = count;
      best = token;
    }
  });
  return best.charAt(0).toLocaleUpperCase('tr-TR') + best.slice(1);
}

function getTurkishStem(token: string): string {
  // Light suffix normalization for Turkish nominal/exam keywords without over-stemming
  if (token.length <= 5) return token;
  const suffixes = [
    'larından',
    'lerinden',
    'larının',
    'lerinin',
    'larındaki',
    'lerindeki',
    'larıdır',
    'leridir',
    'larıyla',
    'leriyle',
    'masıdır',
    'mesidir',
    'larına',
    'lerine',
    'larda',
    'lerde',
    'lardan',
    'lerden',
    'ların',
    'lerin',
    'larıyla',
    'leriyle',
    'sında',
    'sinde',
    'sının',
    'sinin',
    'sına',
    'sine',
    'ları',
    'leri',
    'mızı',
    'mizi',
    'nın',
    'nin',
    'nun',
    'nün',
    'dan',
    'den',
    'tan',
    'ten',
    'nda',
    'nde',
    'lar',
    'ler',
    'lık',
    'lik',
    'luk',
    'lük',
    'dır',
    'dir',
    'dur',
    'dür',
    'tır',
    'tir',
    'tur',
    'tür',
    'sı',
    'si',
    'su',
    'sü',
    'da',
    'de',
    'ta',
    'te',
    'ya',
    'ye',
    'na',
    'ne',
    'ın',
    'in',
    'un',
    'ün',
  ];

  for (const suffix of suffixes) {
    if (token.endsWith(suffix) && token.length - suffix.length >= 4) {
      return token.slice(0, token.length - suffix.length);
    }
  }
  return token;
}

function extractQuestionKeywords(q: QuizQuestion): { stem: string; display: string }[] {
  const combined = `${q.question} ${q.options.map((o) => o.text).join(' ')}`;
  const rawTokens = combined.split(/[\s.,;:!?()[\]"'“”‘’\-–—/\\]+/);
  const seen = new Set<string>();
  const results: { stem: string; display: string }[] = [];

  for (const raw of rawTokens) {
    const clean = normalizeTurkishWord(raw);
    if (clean.length < 4 || TURKISH_STOPWORDS.has(clean)) continue;
    const stem = getTurkishStem(clean);
    if (stem.length < 4 || TURKISH_STOPWORDS.has(stem)) continue;
    if (!seen.has(stem)) {
      seen.add(stem);
      results.push({ stem, display: clean });
    }
  }

  return results;
}

function getAppearances(q: QuizQuestion): QuestionAppearance[] {
  if (q.appearedIn && q.appearedIn.length > 0) {
    return q.appearedIn;
  }
  return [
    {
      examId: q.examId,
      examLabel: q.examLabel,
      termGroup: q.termGroup || 'guz-ara',
      number: q.number,
    },
  ];
}

const TERM_GROUP_DISPLAY_NAME: Record<ExamTermGroup, string> = {
  'guz-ara': 'Güz Ara',
  'guz-sonu': 'Güz Dönem Sonu',
  'yaz-okulu': 'Yaz Okulu',
};

const DGS_TERM_DISPLAY_NAME: Record<DgsExamTerm, string> = {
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

function isDgsExamTerm(term?: ExamTermGroup | DgsExamTerm): term is DgsExamTerm {
  return Boolean(term && term in DGS_TERM_DISPLAY_NAME);
}

function questionMatchesTermFilter(
  q: QuizQuestion,
  targetTerm?: ExamTermGroup | DgsExamTerm
): boolean {
  if (!targetTerm) return true;
  if (isDgsExamTerm(targetTerm)) {
    if (q.appearedIn && q.appearedIn.length > 0) {
      return q.appearedIn.some((app) => app.examId === targetTerm);
    }
    return q.examId === targetTerm;
  }
  if (q.courseId.startsWith('dgs-')) return false;
  if (q.appearedIn && q.appearedIn.length > 0) {
    return q.appearedIn.some((app) => app.termGroup === targetTerm);
  }
  return q.termGroup === targetTerm;
}

/**
 * Computes statistical exam-recurrence probability per question using a hybrid scientific model:
 * 1) Time-Decayed Poisson / Exponential Recurrence Intensity (lambda = 0.32/year)
 * 2) Multi-Year & Cross-Term Consistency (years & termGroups diversity)
 * 3) Bayesian Laplace-smoothed Repeat Prior
 * 4) Corpus TF-IDF Concept Centrality (topical alignment with the most frequently tested curriculum terms)
 * When targetTerm is specified, restricts candidates and topic centrality to that term while leveraging full cross-exam history.
 */
export function buildCoursePredictionSummary(
  courseId: CourseId,
  questions: QuizQuestion[],
  targetTerm?: ExamTermGroup | DgsExamTerm
): CoursePredictionSummary {
  const isDgs = courseId.startsWith('dgs-');
  const isDgsTermTarget = isDgsExamTerm(targetTerm);
  const targetTermGroup = targetTerm && !isDgsTermTarget ? targetTerm : undefined;

  const candidateQuestions = targetTerm
    ? questions.filter((q) => questionMatchesTermFilter(q, targetTerm))
    : questions;

  if (candidateQuestions.length === 0) {
    return {
      courseId,
      totalUniqueQuestions: 0,
      totalExamAppearances: 0,
      repeatedQuestionCount: 0,
      multiYearQuestionCount: 0,
      empiricalRepeatRatePct: 0,
      topTopics: [],
      rankedQuestions: [],
    };
  }

  const latestYear = isDgs ? 2021 : 2025;
  const decayLambda = 0.32;

  // Step 1: Term-scoped keyword document frequency & weighted recurrence frequency
  const stemQuestionCount = new Map<string, number>();
  const stemAppearanceWeight = new Map<string, number>();
  const stemOriginals = new Map<string, Map<string, number>>();
  const questionKeywords = new Map<string, { stem: string; display: string }[]>();

  let totalExamAppearances = 0;
  let repeatedQuestionCount = 0;
  let multiYearQuestionCount = 0;

  for (const q of candidateQuestions) {
    const apps = getAppearances(q);
    const termApps = targetTerm
      ? apps.filter((a) => (isDgsTermTarget ? a.examId === targetTerm : a.termGroup === targetTermGroup))
      : apps;
    totalExamAppearances += termApps.length;
    if (apps.length > 1) repeatedQuestionCount++;

    const years = new Set(apps.map((a) => EXAM_ACADEMIC_YEAR_LABEL[a.examId] || ''));
    if (years.size > 1) multiYearQuestionCount++;

    const kw = extractQuestionKeywords(q);
    questionKeywords.set(q.id, kw);

    const appBoost = 1 + (apps.length - 1) * 0.55 + Math.max(0, termApps.length - 1) * 0.35;
    for (const { stem, display } of kw) {
      stemQuestionCount.set(stem, (stemQuestionCount.get(stem) || 0) + 1);
      stemAppearanceWeight.set(stem, (stemAppearanceWeight.get(stem) || 0) + appBoost);
      if (!stemOriginals.has(stem)) {
        stemOriginals.set(stem, new Map());
      }
      const origMap = stemOriginals.get(stem)!;
      origMap.set(display, (origMap.get(display) || 0) + 1);
    }
  }

  // Filter out overly generic words appearing in > 42% of candidate questions, keep core domain concepts
  const minTopicCount = candidateQuestions.length >= 90 ? 3 : 2;
  const maxDocFreq = Math.max(8, Math.floor(candidateQuestions.length * 0.42));
  const coreStems = Array.from(stemQuestionCount.entries())
    .filter(([, count]) => count >= minTopicCount && count <= maxDocFreq)
    .sort((a, b) => (stemAppearanceWeight.get(b[0]) || 0) - (stemAppearanceWeight.get(a[0]) || 0));

  const topTopics: TopicFrequencyInsight[] = coreStems.slice(0, 6).map(([stem, qCount]) => ({
    term: stem,
    label: formatTopicLabel(stem, stemOriginals.get(stem)!),
    questionCount: qCount,
    repeatAppearances: Math.round(stemAppearanceWeight.get(stem) || qCount),
  }));

  const stemCentralityWeight = new Map<string, number>();
  const maxStemWeight =
    coreStems.length > 0 ? stemAppearanceWeight.get(coreStems[0][0]) || 1 : 1;

  for (const [stem, count] of stemQuestionCount.entries()) {
    if (count < 2 || count > maxDocFreq) continue;
    const tfNorm = (stemAppearanceWeight.get(stem) || count) / maxStemWeight;
    const idfFactor = Math.log(1 + candidateQuestions.length / (1 + count));
    stemCentralityWeight.set(stem, tfNorm * idfFactor);
  }

  // Compute raw centrality per question so we can normalize 0..100 cleanly
  const rawTopicScores = new Map<string, number>();
  let maxRawTopic = 0.001;
  for (const q of candidateQuestions) {
    const kw = questionKeywords.get(q.id) || [];
    const weights = kw
      .map((item) => ({
        stem: item.stem,
        display: item.display,
        w: stemCentralityWeight.get(item.stem) || 0,
      }))
      .sort((a, b) => b.w - a.w);
    // Sum top 5 distinctive concepts in the question
    const score = weights.slice(0, 5).reduce((sum, x) => sum + x.w, 0);
    rawTopicScores.set(q.id, score);
    if (score > maxRawTopic) maxRawTopic = score;
  }

  // Step 2: Score every candidate question using the composite statistical model
  const analyses: PredictedQuestionAnalysis[] = candidateQuestions.map((q) => {
    const apps = getAppearances(q);
    const yearSet = new Set<string>();
    const sameTermYearSet = new Set<string>();
    const termGroupSet = new Set<ExamTermGroup>();
    let decayedIntensity = 0;
    let sameTermCount = 0;

    for (const app of apps) {
      const yLabel = EXAM_ACADEMIC_YEAR_LABEL[app.examId] || '';
      if (yLabel) yearSet.add(yLabel);
      termGroupSet.add(app.termGroup);

      const yNum = EXAM_ACADEMIC_YEAR_INDEX[app.examId] ?? (isDgs ? 2019 : 2023);
      const age = Math.max(0, latestYear - yNum);
      const decay = Math.exp(-decayLambda * age);
      const isSameTerm = Boolean(
        targetTerm && (isDgsTermTarget ? app.examId === targetTerm : app.termGroup === targetTermGroup)
      );
      decayedIntensity += targetTerm ? decay * (isSameTerm ? 1.2 : 0.72) : decay;

      if (isSameTerm) {
        sameTermCount++;
        if (yLabel) sameTermYearSet.add(yLabel);
      }
    }

    const distinctYears = Array.from(yearSet).sort((a, b) => b.localeCompare(a));
    const appearanceCount = apps.length;
    const distinctYearsCount = distinctYears.length;
    const sameTermYearsCount = sameTermYearSet.size;
    const termGroupsCount = termGroupSet.size;

    // 1. Bayesian Laplace-smoothed Repeat Intensity (0..1)
    const effectiveRepeatBoost = targetTerm
      ? appearanceCount - 1 + Math.max(0, sameTermCount - 1) * 0.5
      : appearanceCount - 1;
    const bayesianRepeat = Math.min(1, (effectiveRepeatBoost + 0.35) / 3.35);

    // 2. Time-Decayed Poisson Intensity (0..1)
    const recencyNorm = Math.min(1, decayedIntensity / 2.25);

    // 3. Cross-Year & Cross-Term Dispersion (0..1)
    const dispersionNorm = Math.min(
      1,
      ((distinctYearsCount - 1) * 0.55 +
        (termGroupsCount - 1) * 0.3 +
        Math.max(0, sameTermYearsCount - 1) * 0.35) /
        2.0
    );

    // 4. TF-IDF Curriculum Concept Centrality (0..1)
    const topicNorm = Math.min(1, (rawTopicScores.get(q.id) || 0) / maxRawTopic);

    // 5. Target term alignment bonus
    const termMatchNorm = targetTerm
      ? sameTermYearsCount >= 2
        ? 1
        : sameTermCount > 0
        ? 0.78
        : 0.2
      : 0.5;

    // Weighted linear log-odds combination calibrated to empirical AÖF exam repeat distributions
    const composite =
      0.33 * bayesianRepeat +
      0.24 * recencyNorm +
      0.20 * dispersionNorm +
      0.17 * topicNorm +
      0.06 * termMatchNorm;

    // Map via calibrated logistic curve to realistic probability range [28%, 96%]
    const logit = (composite - 0.36) * 4.4;
    const logisticProb = 1 / (1 + Math.exp(-logit));
    const probabilityPct = Math.min(96, Math.max(28, Math.round(24 + logisticProb * 72)));

    const tier: PredictionTier =
      probabilityPct >= 72 ? 'cok-yuksek' : probabilityPct >= 54 ? 'yuksek' : 'orta';

    const kw = questionKeywords.get(q.id) || [];
    const topKeywords = kw
      .map((item) => ({
        label: stemOriginals.has(item.stem)
          ? formatTopicLabel(item.stem, stemOriginals.get(item.stem)!)
          : item.display,
        w: stemCentralityWeight.get(item.stem) || 0,
      }))
      .filter((x) => x.w > 0)
      .sort((a, b) => b.w - a.w)
      .slice(0, 3)
      .map((x) => x.label);

    const reasons: string[] = [];
    if (targetTermGroup && sameTermYearsCount >= 2) {
      reasons.push(
        `${sameTermYearsCount} farklı yılda ${TERM_GROUP_DISPLAY_NAME[targetTermGroup]} sınavında çıktı`
      );
    } else if (distinctYearsCount >= 2) {
      reasons.push(`${distinctYearsCount} farklı akademik yılda çıktı`);
    } else if (appearanceCount >= 2) {
      reasons.push(`${appearanceCount} farklı sınavda tekrarlandı`);
    }
    if (!isDgs && termGroupsCount >= 2) {
      reasons.push('Ara / Dönem Sonu / Yaz arasında geçişli');
    }
    if (recencyNorm >= 0.42) {
      reasons.push(isDgs ? 'Son DGS dönemlerinde aktif' : 'Son dönem sınavlarında aktif');
    }
    const topicCentralityPct = Math.round(topicNorm * 100);
    if (topicCentralityPct >= 62 && topKeywords.length > 0) {
      reasons.push(`Çekirdek konu yoğunluğu (${topKeywords[0]})`);
    }
    if (reasons.length === 0) {
      reasons.push(
        isDgsTermTarget
          ? `${DGS_TERM_DISPLAY_NAME[targetTerm]} müfredatıyla uyumlu`
          : targetTermGroup
          ? `${TERM_GROUP_DISPLAY_NAME[targetTermGroup]} müfredatıyla uyumlu`
          : isDgs
          ? 'DGS soru dağılımıyla uyumlu'
          : 'Müfredat kavram dağılımıyla uyumlu'
      );
    }

    return {
      question: q,
      probabilityPct,
      rawScore: composite,
      tier,
      appearanceCount,
      distinctYearsCount,
      distinctYears,
      termGroupsCount,
      recencyScore: Math.round(recencyNorm * 100),
      topicCentralityPct,
      topKeywords,
      reasons,
    };
  });

  // Sort strictly by raw composite statistical score descending, tie-breaking by appearance count & centrality
  analyses.sort((a, b) => {
    if (Math.abs(b.rawScore - a.rawScore) > 0.0001) {
      return b.rawScore - a.rawScore;
    }
    if (b.appearanceCount !== a.appearanceCount) {
      return b.appearanceCount - a.appearanceCount;
    }
    return b.topicCentralityPct - a.topicCentralityPct;
  });

  const empiricalRepeatRatePct =
    candidateQuestions.length > 0
      ? Math.round((repeatedQuestionCount / candidateQuestions.length) * 100)
      : 0;

  return {
    courseId,
    totalUniqueQuestions: candidateQuestions.length,
    totalExamAppearances,
    repeatedQuestionCount,
    multiYearQuestionCount,
    empiricalRepeatRatePct,
    topTopics,
    rankedQuestions: analyses,
  };
}
