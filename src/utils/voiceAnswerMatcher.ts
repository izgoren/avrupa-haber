import {
  searchDrMacVectors,
  stripArabicDiacritics,
  type DrMacVectorStore,
} from './drMacVectorStore';
import type { DrMacSpeakingGuide } from '../data/drMacSpeakingTips';

export type LocalCheckVerdict = 'correct' | 'close' | 'incorrect';

export interface LocalVoiceCheckResult {
  heard: string;
  verdict: LocalCheckVerdict;
  score: number;
  feedbackTurkish: string;
  pronunciationNote: string;
}

export interface LocalVoiceQaReply {
  transcript: string;
  replyTarget: string;
  replyTurkish: string;
  tip: string;
  followUpQuestion: string;
}

const TURKISH_CHAR_MAP: Record<string, string> = {
  ç: 'c',
  Ç: 'c',
  ğ: 'g',
  Ğ: 'g',
  ı: 'i',
  İ: 'i',
  I: 'i',
  ö: 'o',
  Ö: 'o',
  ş: 's',
  Ş: 's',
  ü: 'u',
  Ü: 'u',
};

function foldTurkish(raw: string): string {
  return raw
    .replace(/[çÇğĞıİIöÖşŞüÜ]/g, (ch) => TURKISH_CHAR_MAP[ch] || ch)
    .toLowerCase();
}

export function normalizeForVoiceMatch(raw: string, lang: 'en' | 'ar' | 'tr'): string {
  let s = raw.trim();
  if (!s) return '';

  // Remove parenthetical hints like "(fiil)" or "(çoğul)"
  s = s.replace(/\([^)]*\)/g, ' ');

  if (lang === 'ar') {
    s = stripArabicDiacritics(s)
      .replace(/[^\u0600-\u06FFa-zA-Z0-9\s]/g, ' ')
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .trim();
    // Optional Arabic definite article "ال" normalization
    return s;
  }

  if (lang === 'tr') {
    s = foldTurkish(s)
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    return s;
  }

  // English
  s = s
    .toLowerCase()
    .replace(/['’`]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return s;
}

function stripOptionalPrefixes(norm: string, lang: 'en' | 'ar' | 'tr'): string {
  if (lang === 'en') {
    return norm.replace(/^(to|a|an|the)\s+/i, '').trim();
  }
  if (lang === 'ar') {
    return norm.replace(/^ال/, '').trim();
  }
  if (lang === 'tr') {
    // Strip common infinitive endings for soft stem comparison (e.g. "gitmek" vs "git")
    return norm.replace(/(mak|mek)$/i, '').trim();
  }
  return norm;
}

function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;

  const prev = new Array<number>(b.length + 1);
  const curr = new Array<number>(b.length + 1);
  for (let j = 0; j <= b.length; j++) prev[j] = j;

  for (let i = 1; i <= a.length; i++) {
    curr[0] = i;
    const ca = a.charCodeAt(i - 1);
    for (let j = 1; j <= b.length; j++) {
      const cost = ca === b.charCodeAt(j - 1) ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= b.length; j++) prev[j] = curr[j];
  }
  return prev[b.length];
}

function computeSimilarity(a: string, b: string): number {
  if (!a || !b) return 0;
  if (a === b) return 1;

  // Substring containment bonus when speaker said a short phrase containing the exact answer
  const aTokens = a.split(' ').filter(Boolean);
  const bTokens = b.split(' ').filter(Boolean);
  if (bTokens.length > 0 && bTokens.every((t) => aTokens.includes(t))) {
    return 0.96;
  }

  const maxLen = Math.max(a.length, b.length);
  const dist = levenshtein(a, b);
  const charSim = Math.max(0, 1 - dist / maxLen);

  // Token overlap similarity
  if (aTokens.length > 1 || bTokens.length > 1) {
    let matched = 0;
    for (const bt of bTokens) {
      const bestTokenSim = aTokens.reduce((best, at) => {
        const l = Math.max(at.length, bt.length);
        const sim = l > 0 ? 1 - levenshtein(at, bt) / l : 0;
        return Math.max(best, sim);
      }, 0);
      if (bestTokenSim >= 0.78) matched++;
    }
    const tokenSim = bTokens.length > 0 ? matched / bTokens.length : 0;
    return Math.max(charSim, tokenSim * 0.92);
  }

  return charSim;
}

function extractAcceptedVariants(
  expectedAnswer: string,
  lang: 'en' | 'ar' | 'tr',
  translit?: string
): string[] {
  const rawParts = expectedAnswer
    .split(/[,;/|]+|\s+-\s+|\s+veya\s+/i)
    .map((p) => p.trim())
    .filter(Boolean);

  const variants = new Set<string>();
  const addVariant = (text: string, variantLang: 'en' | 'ar' | 'tr') => {
    const norm = normalizeForVoiceMatch(text, variantLang);
    if (!norm) return;
    variants.add(norm);
    const stripped = stripOptionalPrefixes(norm, variantLang);
    if (stripped && stripped.length >= 2) {
      variants.add(stripped);
    }
  };

  addVariant(expectedAnswer, lang);
  for (const part of rawParts) {
    addVariant(part, lang);
  }

  if (lang === 'ar' && translit) {
    for (const part of translit.split(/[,;/]+/)) {
      const tNorm = foldTurkish(part)
        .replace(/[^a-z0-9\s]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      if (tNorm) variants.add(tNorm);
    }
  }

  return Array.from(variants);
}

/**
 * Pure client-side voice answer evaluator (100% GitHub Pages & offline compatible).
 */
export function evaluateSpokenAnswer(params: {
  alternatives: string[];
  expectedAnswer: string;
  direction: 'target-tr' | 'tr-target';
  targetLang: 'en' | 'ar';
  translit?: string;
}): LocalVoiceCheckResult {
  const { alternatives, expectedAnswer, direction, targetLang, translit } = params;
  const expectedLang: 'en' | 'ar' | 'tr' = direction === 'target-tr' ? 'tr' : targetLang;
  const cleanAlts = alternatives.map((a) => a.trim()).filter(Boolean);

  if (cleanAlts.length === 0) {
    return {
      heard: '(Ses algılanamadı)',
      verdict: 'incorrect',
      score: 0,
      feedbackTurkish: `Ses algılanamadı. Doğru cevap: "${expectedAnswer}".`,
      pronunciationNote: 'Mikrofona yaklaşıp kelimeyi tek seferde net söyleyin.',
    };
  }

  const accepted = extractAcceptedVariants(expectedAnswer, expectedLang, translit);
  let bestScore = 0;
  let bestHeard = cleanAlts[0];

  for (const alt of cleanAlts) {
    const normAlt = normalizeForVoiceMatch(alt, expectedLang);
    const strippedAlt = stripOptionalPrefixes(normAlt, expectedLang);
    const foldedAlt =
      expectedLang === 'ar'
        ? foldTurkish(alt)
            .replace(/[^a-z0-9\s]/g, ' ')
            .replace(/\s+/g, ' ')
            .trim()
        : '';

    for (const target of accepted) {
      const s1 = computeSimilarity(normAlt, target);
      const s2 = strippedAlt ? computeSimilarity(strippedAlt, target) : 0;
      const s3 = foldedAlt ? computeSimilarity(foldedAlt, target) : 0;
      const bestLocal = Math.max(s1, s2, s3);
      if (bestLocal > bestScore) {
        bestScore = bestLocal;
        bestHeard = alt;
      }
    }
  }

  const scorePct = Math.max(0, Math.min(100, Math.round(bestScore * 100)));
  const targetName = targetLang === 'ar' ? 'Arapça' : 'İngilizce';

  if (scorePct >= 82) {
    return {
      heard: bestHeard,
      verdict: 'correct',
      score: Math.max(scorePct, 90),
      feedbackTurkish: 'Harika! Doğru ve net söylediniz.',
      pronunciationNote:
        direction === 'tr-target'
          ? `${targetName} telaffuzunuz gayet anlaşılır.`
          : 'Anlam eşleşmesi tam doğru.',
    };
  }

  if (scorePct >= 58) {
    return {
      heard: bestHeard,
      verdict: 'close',
      score: scorePct,
      feedbackTurkish: `Çok yaklaştınız! Tam karşılığı: "${expectedAnswer}".`,
      pronunciationNote:
        direction === 'tr-target'
          ? 'Doğru sesi bir kez dinleyip aynı vurguyla tekrar edin.'
          : 'Kısa bir tekrarla kelime tam oturacaktır.',
    };
  }

  return {
    heard: bestHeard,
    verdict: 'incorrect',
    score: scorePct,
    feedbackTurkish: `Doğru cevap: "${expectedAnswer}".`,
    pronunciationNote:
      direction === 'tr-target'
        ? `Doğru ${targetName} telaffuzu dinleyip yüksek sesle bir kez tekrarlayın.`
        : 'Kelimeyi doğru karşılığıyla birlikte sesli tekrar edin.',
  };
}

/**
 * Pure client-side Q&A fallback for GitHub Pages (when /api/drmac/voice-qa is unavailable).
 */
export function buildLocalVoiceQaReply(
  rawQuestion: string,
  lang: 'en' | 'ar',
  store: DrMacVectorStore,
  guide: DrMacSpeakingGuide
): LocalVoiceQaReply {
  const question = rawQuestion.trim();
  const qLower = foldTurkish(question);

  // 1. Check for greeting / intro / daily phrases first
  if (
    qLower.includes('tanit') ||
    qLower.includes('kendimi') ||
    qLower.includes('introduce') ||
    qLower.includes('merhaba') ||
    qLower.includes('selam') ||
    qLower.includes('hello')
  ) {
    if (lang === 'ar') {
      return {
        transcript: question,
        replyTarget: 'أَهْلًا وَسَهْلًا! اِسْمِي ... وَأَنَا أَتَعَلَّمُ اللُّغَةَ الْعَرَبِيَّةَ.',
        replyTurkish: 'Hoş geldiniz! Adım ... ve Arapça öğreniyorum.',
        tip: 'Kendinizi tanıtırken kısa ve net cümlelerle başlayıp son harekelere dikkat edin.',
        followUpQuestion: 'مَا اسْمُكَ وَمِنْ أَيْنَ أَنْتَ؟',
      };
    }
    return {
      transcript: question,
      replyTarget: "Hello! You can say: Hi, I'm learning English and I practice every day.",
      replyTurkish: "Merhaba! Şöyle diyebilirsiniz: Merhaba, İngilizce öğreniyorum ve her gün pratik yapıyorum.",
      tip: '"I am" yerine "I\'m" kısaltmasını kullanmak konuşmanızı çok daha doğal yapar.',
      followUpQuestion: 'Where are you from and what do you like doing?',
    };
  }

  if (qLower.includes('nasil') || qLower.includes('how are') || qLower.includes('hal')) {
    if (lang === 'ar') {
      return {
        transcript: question,
        replyTarget: 'كَيْفَ حَالُكَ؟ — أَنَا بِخَيْرٍ، الْحَمْدُ لِلّٰهِ.',
        replyTurkish: 'Nasılsın? — İyiyim, elhamdülillah.',
        tip: 'Erkeğe "Keyfe haluke?", kadına "Keyfe haluki?" şeklinde söylenir.',
        followUpQuestion: 'وَأَنْتَ، كَيْفَ حَالُكَ الْيَوْمَ؟',
      };
    }
    return {
      transcript: question,
      replyTarget: "I'm doing great, thanks! How is your day going?",
      replyTurkish: 'Harikayım, teşekkürler! Günün nasıl geçiyor?',
      tip: 'Cevap verdikten sonra kısa bir karşı soru sormak sohbeti canlı tutar.',
      followUpQuestion: 'What are you planning to do today?',
    };
  }

  if (
    qLower.includes('kahve') ||
    qLower.includes('siparis') ||
    qLower.includes('order') ||
    qLower.includes('coffee') ||
    qLower.includes('kafe') ||
    qLower.includes('restoran')
  ) {
    if (lang === 'ar') {
      return {
        transcript: question,
        replyTarget: 'أُرِيدُ قَهْوَةً مِنْ فَضْلِكَ.',
        replyTurkish: 'Lütfen bir kahve istiyorum.',
        tip: '"Min fadlike" (lütfen) ifadesini cümle sonuna eklemek kibar bir üslup kazandırır.',
        followUpQuestion: 'هَلْ تُرِيدُ شَايًا أَوْ مَاءً أَيْضًا؟',
      };
    }
    return {
      transcript: question,
      replyTarget: "Could I have a coffee, please? Thank you very much!",
      replyTurkish: 'Bir kahve alabilir miyim, lütfen? Çok teşekkür ederim!',
      tip: 'Sipariş verirken "I want" yerine "Could I have..." veya "I\'d like..." çok daha kibardır.',
      followUpQuestion: 'Would you like anything to eat with your coffee?',
    };
  }

  // 2. Search local Dr.Mac vector store for matching words in the question
  const hits = searchDrMacVectors(store, question, 3);
  if (hits.length > 0) {
    const top = hits[0].word;
    const extras = hits
      .slice(1)
      .map((h) => `${h.word.en} (${h.word.tr})`)
      .join(', ');

    if (lang === 'ar') {
      return {
        transcript: question,
        replyTarget: `${top.en}`,
        replyTurkish: `"${top.en}" (${top.translit || ''}) Türkçe anlamı: ${top.tr}.${
          extras ? ` İlgili kelimeler: ${extras}.` : ''
        }`,
        tip: 'Bu kelimeyi yüksek sesle 2 kez tekrar edip kısa bir cümle içinde kullanın.',
        followUpQuestion: `هَلْ يُمْكِنُكَ أَنْ تَقُولَ "${top.en}" بِصَوْتٍ عَالٍ؟`,
      };
    }

    return {
      transcript: question,
      replyTarget: `${top.en} — I use the word "${top.en}" when I practice English.`,
      replyTurkish: `"${top.en}" kelimesinin karşılığı: ${top.tr}.${
        extras ? ` İlgili kelimeler: ${extras}.` : ''
      }`,
      tip: `"${top.en}" kelimesini dinleyip aynı ritimle 2 kez sesli tekrar edin.`,
      followUpQuestion: `Can you make a short sentence with "${top.en}"?`,
    };
  }

  // 3. Fallback to a helpful speaking tip from the active guide
  const pickTip = guide.tips[Math.abs(question.length) % guide.tips.length];
  return {
    transcript: question,
    replyTarget: pickTip.exampleTarget,
    replyTurkish: pickTip.exampleTurkish,
    tip: pickTip.summary,
    followUpQuestion:
      lang === 'ar'
        ? 'هَلْ تُرِيدُ أَنْ نَتَدَرَّبَ عَلَى جُمْلَةٍ أُخْرَى؟'
        : 'Would you like to repeat this sentence out loud now?',
  };
}
