import type { DrMacDeckVariant, DrMacWordEntry } from '../utils/drMacVectorStore';

export type SentenceWeekScope =
  | 'hafta-1'
  | 'hafta-2'
  | 'hafta-3'
  | 'hafta-4'
  | 'kumulatif-1-2'
  | 'kumulatif-1-3'
  | 'kumulatif-1-4'
  | 'sozluk';

export interface SentenceToken {
  text: string;
  translit?: string;
}

export interface Lesson1SentenceExercise {
  id: string;
  week: 1 | 2 | 3 | 4;
  tr: string;
  target: string;
  translit?: string;
  tokens: SentenceToken[];
  grammarNote: string;
  category:
    | 'isim-cumlesi'
    | 'belirtisizlik-eki'
    | 'soru-cumlesi'
    | 'olumsuz-cumle'
    | 'olumsuz-soru'
    | 'baglacli'
    | 'sifat-tamlamasi';
}

export interface EnglishNounItem {
  id: string;
  week: 1 | 2 | 3 | 4;
  word: string;
  tr: string;
  trPredicateSubject: string;
  trPredicateNoun: string; // e.g. "mühendistir", "elmadır"
  trQuestionSuffix: string; // e.g. "mühendis midir", "elma mıdır"
  isPerson?: boolean;
  pronoun?: 'he' | 'she';
}

export interface EnglishAdjItem {
  id: string;
  week: 1 | 2 | 3;
  word: string;
  tr: string;
  trPredicate: string;
  trQuestionPredicate: string;
  trYouPredicate: string;
}

export interface ArabicNounItem {
  id: string;
  indefinite: string;
  indefiniteTranslit: string;
  definite: string;
  definiteTranslit: string;
  tr: string;
  trDefinite: string;
}

export interface ArabicAdjItem {
  id: string;
  word: string;
  translit: string;
  tr: string;
  trPredicate: string;
}

/** Returns "an" for vowel-starting English words, otherwise "a" */
export function pickEnglishIndefiniteArticle(word: string, capitalize = false): string {
  const first = word.trim().toLowerCase().charAt(0);
  const useAn = ['a', 'e', 'i', 'o', 'u'].includes(first);
  if (capitalize) return useAn ? 'An' : 'A';
  return useAn ? 'an' : 'a';
}

// =============================================================================
// DR.MAC 1 (İNGİLİZCE) — 1. KUR 1. HAFTA KELİMELERİ (22 KELİME)
// 1. Video Konusu: İsim Cümlesi + Belirti Eki (the)
// =============================================================================

export const DR_MAC1_WEEK1_NOUNS: EnglishNounItem[] = [
  { id: 'flower', week: 1, word: 'flower', tr: 'çiçek', trPredicateSubject: 'Çiçek', trPredicateNoun: 'çiçektir', trQuestionSuffix: 'çiçek midir' },
  { id: 'garden', week: 1, word: 'garden', tr: 'bahçe', trPredicateSubject: 'Bahçe', trPredicateNoun: 'bahçedir', trQuestionSuffix: 'bahçe midir' },
  { id: 'child', week: 1, word: 'child', tr: 'çocuk', trPredicateSubject: 'Çocuk', trPredicateNoun: 'çocuktur', trQuestionSuffix: 'çocuk mudur', isPerson: true, pronoun: 'he' },
  { id: 'brother', week: 1, word: 'brother', tr: 'kardeş', trPredicateSubject: 'Kardeş', trPredicateNoun: 'kardeştir', trQuestionSuffix: 'kardeş midir', isPerson: true, pronoun: 'he' },
  { id: 'sister', week: 1, word: 'sister', tr: 'kız kardeş', trPredicateSubject: 'Kız kardeş', trPredicateNoun: 'kız kardeştir', trQuestionSuffix: 'kız kardeş midir', isPerson: true, pronoun: 'she' },
  { id: 'house', week: 1, word: 'house', tr: 'ev', trPredicateSubject: 'Ev', trPredicateNoun: 'evdir', trQuestionSuffix: 'ev midir' },
  { id: 'school', week: 1, word: 'school', tr: 'okul', trPredicateSubject: 'Okul', trPredicateNoun: 'okuldur', trQuestionSuffix: 'okul mudur' },
  { id: 'city', week: 1, word: 'city', tr: 'şehir', trPredicateSubject: 'Şehir', trPredicateNoun: 'şehirdir', trQuestionSuffix: 'şehir midir' },
  { id: 'village', week: 1, word: 'village', tr: 'köy', trPredicateSubject: 'Köy', trPredicateNoun: 'köydür', trQuestionSuffix: 'köy müdür' },
  { id: 'country', week: 1, word: 'country', tr: 'ülke', trPredicateSubject: 'Ülke', trPredicateNoun: 'ülkedir', trQuestionSuffix: 'ülke midir' },
];

export const DR_MAC1_WEEK1_ADJS: EnglishAdjItem[] = [
  { id: 'near', week: 1, word: 'near', tr: 'yakın', trPredicate: 'yakındır', trQuestionPredicate: 'yakın mıdır', trYouPredicate: 'yakınsın' },
  { id: 'far', week: 1, word: 'far', tr: 'uzak', trPredicate: 'uzaktır', trQuestionPredicate: 'uzak mıdır', trYouPredicate: 'uzaksın' },
  { id: 'happy', week: 1, word: 'happy', tr: 'mutlu', trPredicate: 'mutludur', trQuestionPredicate: 'mutlu mudur', trYouPredicate: 'mutlusun' },
  { id: 'angry', week: 1, word: 'angry', tr: 'kızgın', trPredicate: 'kızgındır', trQuestionPredicate: 'kızgın mıdır', trYouPredicate: 'kızgınsın' },
  { id: 'clean', week: 1, word: 'clean', tr: 'temiz', trPredicate: 'temizdir', trQuestionPredicate: 'temiz midir', trYouPredicate: 'temizsin' },
  { id: 'dirty', week: 1, word: 'dirty', tr: 'kirli', trPredicate: 'kirlidir', trQuestionPredicate: 'kirli midir', trYouPredicate: 'kirlisin' },
  { id: 'old', week: 1, word: 'old', tr: 'eski / yaşlı', trPredicate: 'eskidir', trQuestionPredicate: 'eski midir', trYouPredicate: 'yaşlısın' },
  { id: 'young', week: 1, word: 'young', tr: 'genç', trPredicate: 'gençtir', trQuestionPredicate: 'genç midir', trYouPredicate: 'gençsin' },
  { id: 'rich', week: 1, word: 'rich', tr: 'zengin', trPredicate: 'zengindir', trQuestionPredicate: 'zengin midir', trYouPredicate: 'zenginsin' },
  { id: 'poor', week: 1, word: 'poor', tr: 'fakir', trPredicate: 'fakirdir', trQuestionPredicate: 'fakir midir', trYouPredicate: 'fakirsin' },
];

// =============================================================================
// DR.MAC 1 (İNGİLİZCE) — 1. KUR 2. HAFTA KELİMELERİ (22 KELİME)
// 2. Video Konusu: Belirtisizlik Eki (a / an) ve Soru Cümlesi
// =============================================================================

export const DR_MAC1_WEEK2_NOUNS: EnglishNounItem[] = [
  { id: 'class', week: 2, word: 'class', tr: 'sınıf', trPredicateSubject: 'Sınıf', trPredicateNoun: 'sınıftır', trQuestionSuffix: 'sınıf mıdır' },
  { id: 'teacher', week: 2, word: 'teacher', tr: 'öğretmen', trPredicateSubject: 'Öğretmen', trPredicateNoun: 'öğretmendir', trQuestionSuffix: 'öğretmen midir', isPerson: true, pronoun: 'she' },
  { id: 'doctor', week: 2, word: 'doctor', tr: 'doktor', trPredicateSubject: 'Doktor', trPredicateNoun: 'doktordur', trQuestionSuffix: 'doktor mudur', isPerson: true, pronoun: 'he' },
  { id: 'engineer', week: 2, word: 'engineer', tr: 'mühendis', trPredicateSubject: 'Mühendis', trPredicateNoun: 'mühendistir', trQuestionSuffix: 'mühendis midir', isPerson: true, pronoun: 'he' },
  { id: 'housewife', week: 2, word: 'housewife', tr: 'ev hanımı', trPredicateSubject: 'Ev hanımı', trPredicateNoun: 'ev hanımıdır', trQuestionSuffix: 'ev hanımı mıdır', isPerson: true, pronoun: 'she' },
  { id: 'nurse', week: 2, word: 'nurse', tr: 'hemşire', trPredicateSubject: 'Hemşire', trPredicateNoun: 'hemşiredir', trQuestionSuffix: 'hemşire midir', isPerson: true, pronoun: 'she' },
  { id: 'hospital', week: 2, word: 'hospital', tr: 'hastane', trPredicateSubject: 'Hastane', trPredicateNoun: 'hastanedir', trQuestionSuffix: 'hastane midir' },
  { id: 'apple', week: 2, word: 'apple', tr: 'elma', trPredicateSubject: 'Elma', trPredicateNoun: 'elmadır', trQuestionSuffix: 'elma mıdır' },
  { id: 'orange', week: 2, word: 'orange', tr: 'portakal', trPredicateSubject: 'Portakal', trPredicateNoun: 'portakaldır', trQuestionSuffix: 'portakal mıdır' },
  { id: 'egg', week: 2, word: 'egg', tr: 'yumurta', trPredicateSubject: 'Yumurta', trPredicateNoun: 'yumurtadır', trQuestionSuffix: 'yumurta mıdır' },
];

export const DR_MAC1_WEEK2_ADJS: EnglishAdjItem[] = [
  { id: 'cold', week: 2, word: 'cold', tr: 'soğuk', trPredicate: 'soğuktur', trQuestionPredicate: 'soğuk mudur', trYouPredicate: 'soğuksun' },
  { id: 'beautiful', week: 2, word: 'beautiful', tr: 'güzel', trPredicate: 'güzeldir', trQuestionPredicate: 'güzel midir', trYouPredicate: 'güzelsin' },
  { id: 'handsome', week: 2, word: 'handsome', tr: 'yakışıklı', trPredicate: 'yakışıklıdır', trQuestionPredicate: 'yakışıklı mıdır', trYouPredicate: 'yakışıklısın' },
  { id: 'lazy', week: 2, word: 'lazy', tr: 'tembel', trPredicate: 'tembeldir', trQuestionPredicate: 'tembel midir', trYouPredicate: 'tembelsin' },
  { id: 'tall', week: 2, word: 'tall', tr: 'uzun (dikey uzunluk)', trPredicate: 'uzundur', trQuestionPredicate: 'uzun mudur', trYouPredicate: 'uzunsun' },
  { id: 'long', week: 2, word: 'long', tr: 'uzun (genel şekilde)', trPredicate: 'uzundur', trQuestionPredicate: 'uzun mudur', trYouPredicate: 'uzunsun' },
  { id: 'short', week: 2, word: 'short', tr: 'kısa', trPredicate: 'kısadır', trQuestionPredicate: 'kısa mıdır', trYouPredicate: 'kısasın' },
  { id: 'ill', week: 2, word: 'ill', tr: 'hasta', trPredicate: 'hastadır', trQuestionPredicate: 'hasta mıdır', trYouPredicate: 'hastasın' },
  { id: 'bad', week: 2, word: 'bad', tr: 'kötü', trPredicate: 'kötüdür', trQuestionPredicate: 'kötü müdür', trYouPredicate: 'kötüsün' },
  { id: 'good', week: 2, word: 'good', tr: 'iyi', trPredicate: 'iyidir', trQuestionPredicate: 'iyi midir', trYouPredicate: 'iyisin' },
  { id: 'intelligent', week: 2, word: 'intelligent', tr: 'zeki', trPredicate: 'zekidir', trQuestionPredicate: 'zeki midir', trYouPredicate: 'zekisin' },
];

// =============================================================================
// DR.MAC 1 (İNGİLİZCE) — 1. KUR 3. HAFTA KELİMELERİ (22 KELİME)
// 3. Video Konusu: Olumsuz Cümle & Olumsuz Soru (PDF 301–305)
// =============================================================================

export const DR_MAC1_WEEK3_NOUNS: EnglishNounItem[] = [
  { id: 'worker', week: 3, word: 'worker', tr: 'işçi', trPredicateSubject: 'İşçi', trPredicateNoun: 'işçidir', trQuestionSuffix: 'işçi midir', isPerson: true, pronoun: 'he' },
  { id: 'fireman', week: 3, word: 'fireman', tr: 'itfaiyeci', trPredicateSubject: 'İtfaiyeci', trPredicateNoun: 'itfaiyecidir', trQuestionSuffix: 'itfaiyeci midir', isPerson: true, pronoun: 'he' },
  { id: 'dentist', week: 3, word: 'dentist', tr: 'dişçi', trPredicateSubject: 'Dişçi', trPredicateNoun: 'dişçidir', trQuestionSuffix: 'dişçi midir', isPerson: true, pronoun: 'she' },
  { id: 'brush', week: 3, word: 'brush', tr: 'fırça', trPredicateSubject: 'Fırça', trPredicateNoun: 'fırçadır', trQuestionSuffix: 'fırça mıdır' },
  { id: 'peace', week: 3, word: 'peace', tr: 'barış', trPredicateSubject: 'Barış', trPredicateNoun: 'barıştır', trQuestionSuffix: 'barış mıdır' },
  { id: 'box', week: 3, word: 'box', tr: 'kutu', trPredicateSubject: 'Kutu', trPredicateNoun: 'kutudur', trQuestionSuffix: 'kutu mudur' },
  { id: 'fly', week: 3, word: 'fly', tr: 'sinek', trPredicateSubject: 'Sinek', trPredicateNoun: 'sinektir', trQuestionSuffix: 'sinek midir' },
  { id: 'fish', week: 3, word: 'fish', tr: 'balık', trPredicateSubject: 'Balık', trPredicateNoun: 'balıktır', trQuestionSuffix: 'balık mıdır' },
  { id: 'bus', week: 3, word: 'bus', tr: 'otobüs', trPredicateSubject: 'Otobüs', trPredicateNoun: 'otobüstür', trQuestionSuffix: 'otobüs müdür' },
  { id: 'home', week: 3, word: 'home', tr: 'ev (yuva)', trPredicateSubject: 'Ev', trPredicateNoun: 'evdir', trQuestionSuffix: 'ev midir' },
];

export const DR_MAC1_WEEK3_ADJS: EnglishAdjItem[] = [
  { id: 'serious', week: 3, word: 'serious', tr: 'ciddî', trPredicate: 'ciddîdir', trQuestionPredicate: 'ciddî midir', trYouPredicate: 'ciddîsin' },
  { id: 'interesting', week: 3, word: 'interesting', tr: 'ilginç', trPredicate: 'ilginçtir', trQuestionPredicate: 'ilginç midir', trYouPredicate: 'ilginçsin' },
  { id: 'tired', week: 3, word: 'tired', tr: 'yorgun', trPredicate: 'yorgundur', trQuestionPredicate: 'yorgun mudur', trYouPredicate: 'yorgunsun' },
  { id: 'sad', week: 3, word: 'sad', tr: 'üzgün', trPredicate: 'üzgündür', trQuestionPredicate: 'üzgün müdür', trYouPredicate: 'üzgünsün' },
  { id: 'thin', week: 3, word: 'thin', tr: 'ince', trPredicate: 'incedir', trQuestionPredicate: 'ince midir', trYouPredicate: 'incesin' },
  { id: 'thick', week: 3, word: 'thick', tr: 'kalın', trPredicate: 'kalındır', trQuestionPredicate: 'kalın mıdır', trYouPredicate: 'kalınsın' },
  { id: 'generous', week: 3, word: 'generous', tr: 'cömert', trPredicate: 'cömerttir', trQuestionPredicate: 'cömert midir', trYouPredicate: 'cömertsin' },
  { id: 'shy', week: 3, word: 'shy', tr: 'utangaç', trPredicate: 'utangaçtır', trQuestionPredicate: 'utangaç mıdır', trYouPredicate: 'utangaçsın' },
  { id: 'creative', week: 3, word: 'creative', tr: 'yaratıcı', trPredicate: 'yaratıcıdır', trQuestionPredicate: 'yaratıcı mıdır', trYouPredicate: 'yaratıcısın' },
];

// =============================================================================
// DR.MAC 1 (İNGİLİZCE) — 1. KUR 4. HAFTA KELİMELERİ (Çoğul Eki -s & Yer Edatları)
// 4. Video Konusu: Çoğul Eki (-s), Düzensiz Çoğullar ve Dolaylı Tümleç Edatları (401–409)
// =============================================================================

export const DR_MAC1_WEEK4_NOUNS: EnglishNounItem[] = [
  { id: 'coffee', week: 4, word: 'coffee', tr: 'kahve', trPredicateSubject: 'Kahve', trPredicateNoun: 'kahvedir', trQuestionSuffix: 'kahve midir' },
  { id: 'button', week: 4, word: 'button', tr: 'düğme, tuş', trPredicateSubject: 'Düğme', trPredicateNoun: 'düğmedir', trQuestionSuffix: 'düğme midir' },
  { id: 'screen', week: 4, word: 'screen', tr: 'ekran', trPredicateSubject: 'Ekran', trPredicateNoun: 'ekrandır', trQuestionSuffix: 'ekran mıdır' },
  { id: 'file', week: 4, word: 'file', tr: 'dosya', trPredicateSubject: 'Dosya', trPredicateNoun: 'dosyadır', trQuestionSuffix: 'dosya mıdır' },
  { id: 'university', week: 4, word: 'university', tr: 'üniversite', trPredicateSubject: 'Üniversite', trPredicateNoun: 'üniversitedir', trQuestionSuffix: 'üniversite midir' },
  { id: 'cat', week: 4, word: 'cat', tr: 'kedi', trPredicateSubject: 'Kedi', trPredicateNoun: 'kedidir', trQuestionSuffix: 'kedi midir' },
  { id: 'dog', week: 4, word: 'dog', tr: 'köpek', trPredicateSubject: 'Köpek', trPredicateNoun: 'köpektir', trQuestionSuffix: 'köpek midir' },
  { id: 'horse', week: 4, word: 'horse', tr: 'at', trPredicateSubject: 'At', trPredicateNoun: 'attır', trQuestionSuffix: 'at mıdır' },
  { id: 'bird', week: 4, word: 'bird', tr: 'kuş', trPredicateSubject: 'Kuş', trPredicateNoun: 'kuştur', trQuestionSuffix: 'kuş mudur' },
  { id: 'pen', week: 4, word: 'pen', tr: 'kalem', trPredicateSubject: 'Kalem', trPredicateNoun: 'kalemdir', trQuestionSuffix: 'kalem midir' },
  { id: 'paper', week: 4, word: 'paper', tr: 'kağıt', trPredicateSubject: 'Kağıt', trPredicateNoun: 'kağıttır', trQuestionSuffix: 'kağıt mıdır' },
  { id: 'book', week: 4, word: 'book', tr: 'kitap', trPredicateSubject: 'Kitap', trPredicateNoun: 'kitaptır', trQuestionSuffix: 'kitap mıdır' },
  { id: 'car', week: 4, word: 'car', tr: 'araba', trPredicateSubject: 'Araba', trPredicateNoun: 'arabadır', trQuestionSuffix: 'araba mıdır' },
];

export const DR_MAC1_NOUNS: EnglishNounItem[] = [...DR_MAC1_WEEK1_NOUNS];
export const DR_MAC1_ADJS: EnglishAdjItem[] = [...DR_MAC1_WEEK1_ADJS];

export function getEnglishNounsForScope(scope: SentenceWeekScope): EnglishNounItem[] {
  if (scope === 'hafta-1') return DR_MAC1_WEEK1_NOUNS;
  if (scope === 'hafta-2') return DR_MAC1_WEEK2_NOUNS;
  if (scope === 'hafta-3') return DR_MAC1_WEEK3_NOUNS;
  if (scope === 'hafta-4') return DR_MAC1_WEEK4_NOUNS;
  if (scope === 'kumulatif-1-2') return [...DR_MAC1_WEEK1_NOUNS, ...DR_MAC1_WEEK2_NOUNS];
  if (scope === 'kumulatif-1-3') {
    return [...DR_MAC1_WEEK1_NOUNS, ...DR_MAC1_WEEK2_NOUNS, ...DR_MAC1_WEEK3_NOUNS];
  }
  return [
    ...DR_MAC1_WEEK1_NOUNS,
    ...DR_MAC1_WEEK2_NOUNS,
    ...DR_MAC1_WEEK3_NOUNS,
    ...DR_MAC1_WEEK4_NOUNS,
  ];
}

export function getEnglishAdjsForScope(scope: SentenceWeekScope): EnglishAdjItem[] {
  if (scope === 'hafta-1') return DR_MAC1_WEEK1_ADJS;
  if (scope === 'hafta-2') return DR_MAC1_WEEK2_ADJS;
  if (scope === 'hafta-3') return DR_MAC1_WEEK3_ADJS;
  if (scope === 'kumulatif-1-2') return [...DR_MAC1_WEEK1_ADJS, ...DR_MAC1_WEEK2_ADJS];
  return [...DR_MAC1_WEEK1_ADJS, ...DR_MAC1_WEEK2_ADJS, ...DR_MAC1_WEEK3_ADJS];
}

export type EnglishBuilderPattern =
  | 'single'
  | 'two-adj'
  | 'two-noun'
  | 'you-are'
  | 'indefinite-sentence'
  | 'question-article'
  | 'question-adj'
  | 'negative-sentence'
  | 'negative-article'
  | 'negative-question';

export function buildEnglishLesson1Sentence(params: {
  pattern: EnglishBuilderPattern;
  noun1: EnglishNounItem;
  noun2: EnglishNounItem;
  adj1: EnglishAdjItem;
  adj2: EnglishAdjItem;
  availableNouns?: EnglishNounItem[];
  availableAdjs?: EnglishAdjItem[];
}): { target: string; tr: string; grammarNote: string } {
  const { pattern, noun1, noun2, adj1, adj2 } = params;
  const adjPool = params.availableAdjs?.length ? params.availableAdjs : DR_MAC1_ADJS;
  const nounPool = params.availableNouns?.length ? params.availableNouns : DR_MAC1_NOUNS;

  const effectiveAdj2 =
    adj2.id === adj1.id ? adjPool.find((a) => a.id !== adj1.id) || adj2 : adj2;
  const effectiveNoun2 =
    noun2.id === noun1.id ? nounPool.find((n) => n.id !== noun1.id) || noun2 : noun2;

  // 1. Kur 3. Video: Olumsuz İsim Cümlesi (The + İsim + is not / isn't + Sıfat)
  if (pattern === 'negative-sentence') {
    const adjClean = adj1.tr.replace(/\s*\([^)]*\)/g, '');
    return {
      target: `The ${noun1.word} is not ${adj1.word}.`,
      tr: `${noun1.trPredicateSubject} ${adjClean} değildir.`,
      grammarNote: '1. Kur 3. Video (Olumsuz Cümle — 302): Yardımcı fiilden ("is") hemen sonra "not" eklenir ("isn’t" kısaltması da olur).',
    };
  }

  // 1. Kur 3. Video: Olumsuz Meslek/Varlık Cümlesi (He/She/It isn't a/an ...)
  if (pattern === 'negative-article') {
    const art = pickEnglishIndefiniteArticle(noun1.word, false);
    const pronCap = noun1.isPerson ? (noun1.pronoun === 'she' ? 'She' : 'He') : 'It';
    const nounClean = noun1.tr.replace(/\s*\([^)]*\)/g, '');
    return {
      target: `${pronCap} isn’t ${art} ${noun1.word}.`,
      tr: `O bir ${nounClean} değildir.`,
      grammarNote: `1. Kur 3. Video (Olumsuz Cümle — 301): "is not" kısaltılarak "isn’t" yazılır; "${noun1.word}" önünde "${art}" alır.`,
    };
  }

  // 1. Kur 3. Video: Olumsuz Soru (Isn't the ...? / Is the ... not ...?)
  if (pattern === 'negative-question') {
    const adjClean = adj1.tr.replace(/\s*\([^)]*\)/g, '');
    return {
      target: `Isn’t the ${noun1.word} ${adj1.word}?`,
      tr: `${noun1.trPredicateSubject} ${adjClean} değil mi?`,
      grammarNote: '1. Kur 3. Video (Olumsuz Soru — 304): Bitişik "isn’t" özneden önce gelir; ayrı yazıldığında "Is the ... not ...?" olur.',
    };
  }

  // 1. Kur 2. Video: Belirtisizlik Eki (a / an) ile İsim Cümlesi
  if (pattern === 'indefinite-sentence') {
    const art = pickEnglishIndefiniteArticle(noun1.word, false);
    const pronCap = noun1.isPerson ? (noun1.pronoun === 'she' ? 'She' : 'He') : 'It';
    return {
      target: `${pronCap} is ${art} ${noun1.word}.`,
      tr: `O bir ${noun1.trPredicateNoun}.`,
      grammarNote: `1. Kur 2. Video (Belirtisizlik Eki): Tekil belirsiz isim önünde "${art}" kullanılır.`,
    };
  }

  // 1. Kur 2. Video: Belirtisizlik Eki (a / an) + Soru Cümlesi
  if (pattern === 'question-article') {
    const art = pickEnglishIndefiniteArticle(noun1.word, false);
    const pron = noun1.isPerson ? (noun1.pronoun === 'she' ? 'she' : 'he') : 'it';
    return {
      target: `Is ${pron} ${art} ${noun1.word}?`,
      tr: `O bir ${noun1.trQuestionSuffix}?`,
      grammarNote: `1. Kur 2. Video (Soru + a/an): Soru yapmak için "Is" başa alınır; "${noun1.word}" önünde "${art}" alır.`,
    };
  }

  // 1. Kur 2. Video: Belirti Eki (the) + Soru Cümlesi
  if (pattern === 'question-adj') {
    return {
      target: `Is the ${noun1.word} ${adj1.word}?`,
      tr: `${noun1.trPredicateSubject} ${adj1.trQuestionPredicate}?`,
      grammarNote: '1. Kur 2. Video (Soru Cümlesi): Yardımcı fiil "Is" öznenin (the + isim) önüne gelir.',
    };
  }

  // 1. Kur 1. Video: You are ...
  if (pattern === 'you-are') {
    const adj1Clean = adj1.tr.replace(/\s*\([^)]*\)/g, '');
    return {
      target: `You are ${adj1.word} and ${effectiveAdj2.word}.`,
      tr: `Sen ${adj1Clean} ve ${effectiveAdj2.trYouPredicate}.`,
      grammarNote: '1. Kur 1. Video (İsim Cümlesi): "You" öznesiyle her zaman "are" kullanılır.',
    };
  }

  // 1. Kur 1. Video: The + İsim + is + 2 Sıfat
  if (pattern === 'two-adj') {
    const adj1Clean = adj1.tr.replace(/\s*\([^)]*\)/g, '');
    return {
      target: `The ${noun1.word} is ${adj1.word} and ${effectiveAdj2.word}.`,
      tr: `${noun1.trPredicateSubject} ${adj1Clean} ve ${effectiveAdj2.trPredicate}.`,
      grammarNote: '1. Kur 1. Video (İsim Cümlesi + the): Tekil özne "is" alır; iki sıfat "and" ile bağlanır.',
    };
  }

  // 1. Kur 1. Video: The + İsim1 + and + the + İsim2 + are + Sıfat
  if (pattern === 'two-noun') {
    return {
      target: `The ${noun1.word} and the ${effectiveNoun2.word} are ${adj1.word}.`,
      tr: `${noun1.trPredicateSubject} ve ${effectiveNoun2.tr} ${adj1.trPredicate}.`,
      grammarNote: '1. Kur 1. Video (Belirti Eki + Çoğul Özne): İki belirli isim "and" ile birleşince "are" alır.',
    };
  }

  // 1. Kur 1. Video: The + İsim + is + Sıfat
  return {
    target: `The ${noun1.word} is ${adj1.word}.`,
    tr: `${noun1.trPredicateSubject} ${adj1.trPredicate}.`,
    grammarNote: '1. Kur 1. Video (İsim Cümlesi + Belirti Eki): The + İsim + is + Sıfat.',
  };
}

// =============================================================================
// 1. KUR · 1. HAFTA (1. VİDEO KONUSU): İSİM CÜMLESİ + BELİRTİ EKİ (the)
// 1. Haftanın tüm 22 kelimesiyle, YALNIZCA 1. Video grameri (a/an ve sıfat tamlaması YOK)
// =============================================================================

export const DR_MAC1_WEEK1_EXERCISES: Lesson1SentenceExercise[] = [
  {
    id: 'en-l1-01',
    week: 1,
    tr: 'Sen gençsin.',
    target: 'You are young.',
    tokens: [{ text: 'You' }, { text: 'are' }, { text: 'young' }],
    grammarNote: '1. Video (İsim Cümlesi): "You" öznesi her zaman "are" alır.',
    category: 'isim-cumlesi',
  },
  {
    id: 'en-l1-02',
    week: 1,
    tr: 'Bahçe temizdir.',
    target: 'The garden is clean.',
    tokens: [{ text: 'The' }, { text: 'garden' }, { text: 'is' }, { text: 'clean' }],
    grammarNote: '1. Video (İsim Cümlesi + the): Belirli tekil isim + is + sıfat.',
    category: 'isim-cumlesi',
  },
  {
    id: 'en-l1-03',
    week: 1,
    tr: 'Okul yakındır.',
    target: 'The school is near.',
    tokens: [{ text: 'The' }, { text: 'school' }, { text: 'is' }, { text: 'near' }],
    grammarNote: 'Belirti eki "The" bilinen bir okulu gösterir: The school is near.',
    category: 'isim-cumlesi',
  },
  {
    id: 'en-l1-04',
    week: 1,
    tr: 'Köy uzaktır.',
    target: 'The village is far.',
    tokens: [{ text: 'The' }, { text: 'village' }, { text: 'is' }, { text: 'far' }],
    grammarNote: 'Tekil belirli özne ("The village") + is + sıfat.',
    category: 'isim-cumlesi',
  },
  {
    id: 'en-l1-05',
    week: 1,
    tr: 'Çocuk mutludur.',
    target: 'The child is happy.',
    tokens: [{ text: 'The' }, { text: 'child' }, { text: 'is' }, { text: 'happy' }],
    grammarNote: '"happy" (mutlu) zıttı "angry" (kızgın).',
    category: 'isim-cumlesi',
  },
  {
    id: 'en-l1-06',
    week: 1,
    tr: 'Sen mutlu ve gençsin.',
    target: 'You are happy and young.',
    tokens: [{ text: 'You' }, { text: 'are' }, { text: 'happy' }, { text: 'and' }, { text: 'young' }],
    grammarNote: 'İsim cümlesinde iki sıfat "and" (ve) ile bağlanır.',
    category: 'baglacli',
  },
  {
    id: 'en-l1-07',
    week: 1,
    tr: 'Ev temiz ve yakındır.',
    target: 'The house is clean and near.',
    tokens: [
      { text: 'The' },
      { text: 'house' },
      { text: 'is' },
      { text: 'clean' },
      { text: 'and' },
      { text: 'near' },
    ],
    grammarNote: 'Tekil belirli özne "is" alır; iki sıfat "and" ile bağlanır.',
    category: 'baglacli',
  },
  {
    id: 'en-l1-08',
    week: 1,
    tr: 'Şehir zengin ve temizdir.',
    target: 'The city is rich and clean.',
    tokens: [
      { text: 'The' },
      { text: 'city' },
      { text: 'is' },
      { text: 'rich' },
      { text: 'and' },
      { text: 'clean' },
    ],
    grammarNote: '"rich" (zengin) zıttı "poor" (fakir).',
    category: 'baglacli',
  },
  {
    id: 'en-l1-09',
    week: 1,
    tr: 'Kardeş genç ve mutludur.',
    target: 'The brother is young and happy.',
    tokens: [
      { text: 'The' },
      { text: 'brother' },
      { text: 'is' },
      { text: 'young' },
      { text: 'and' },
      { text: 'happy' },
    ],
    grammarNote: '"The brother" (erkek kardeş) + is + iki sıfat.',
    category: 'baglacli',
  },
  {
    id: 'en-l1-10',
    week: 1,
    tr: 'Kız kardeş kızgındır.',
    target: 'The sister is angry.',
    tokens: [{ text: 'The' }, { text: 'sister' }, { text: 'is' }, { text: 'angry' }],
    grammarNote: 'Tekil özne ("The sister") + is + sıfat.',
    category: 'isim-cumlesi',
  },
  {
    id: 'en-l1-11',
    week: 1,
    tr: 'Ülke eski ve zengindir.',
    target: 'The country is old and rich.',
    tokens: [
      { text: 'The' },
      { text: 'country' },
      { text: 'is' },
      { text: 'old' },
      { text: 'and' },
      { text: 'rich' },
    ],
    grammarNote: '"old" hem eski hem yaşlı anlamında kullanılır.',
    category: 'baglacli',
  },
  {
    id: 'en-l1-12',
    week: 1,
    tr: 'Çiçek temiz ve yakındır.',
    target: 'The flower is clean and near.',
    tokens: [
      { text: 'The' },
      { text: 'flower' },
      { text: 'is' },
      { text: 'clean' },
      { text: 'and' },
      { text: 'near' },
    ],
    grammarNote: '1. Video yapısı: The + İsim + is + Sıfat + and + Sıfat.',
    category: 'baglacli',
  },
  {
    id: 'en-l1-13',
    week: 1,
    tr: 'Bahçe ve ev temizdir.',
    target: 'The garden and the house are clean.',
    tokens: [
      { text: 'The' },
      { text: 'garden' },
      { text: 'and' },
      { text: 'the' },
      { text: 'house' },
      { text: 'are' },
      { text: 'clean' },
    ],
    grammarNote: 'İki belirli isim "and" ile birleştiği için çoğul olur ve "are" alır.',
    category: 'baglacli',
  },
  {
    id: 'en-l1-14',
    week: 1,
    tr: 'Kardeş ve kız kardeş mutludur.',
    target: 'The brother and the sister are happy.',
    tokens: [
      { text: 'The' },
      { text: 'brother' },
      { text: 'and' },
      { text: 'the' },
      { text: 'sister' },
      { text: 'are' },
      { text: 'happy' },
    ],
    grammarNote: 'Çoğul özne → "are".',
    category: 'baglacli',
  },
  {
    id: 'en-l1-15',
    week: 1,
    tr: 'Şehir ve köy uzaktır.',
    target: 'The city and the village are far.',
    tokens: [
      { text: 'The' },
      { text: 'city' },
      { text: 'and' },
      { text: 'the' },
      { text: 'village' },
      { text: 'are' },
      { text: 'far' },
    ],
    grammarNote: 'İki belirli yer ismi birlikte özne olduğunda "are" kullanılır.',
    category: 'baglacli',
  },
  {
    id: 'en-l1-19',
    week: 1,
    tr: 'Ev eski ve kirlidir.',
    target: 'The house is old and dirty.',
    tokens: [
      { text: 'The' },
      { text: 'house' },
      { text: 'is' },
      { text: 'old' },
      { text: 'and' },
      { text: 'dirty' },
    ],
    grammarNote: '"dirty" (kirli) zıttı "clean" (temiz).',
    category: 'baglacli',
  },
  {
    id: 'en-l1-20',
    week: 1,
    tr: 'Köy fakir ve uzaktır.',
    target: 'The village is poor and far.',
    tokens: [
      { text: 'The' },
      { text: 'village' },
      { text: 'is' },
      { text: 'poor' },
      { text: 'and' },
      { text: 'far' },
    ],
    grammarNote: '"poor" (fakir) zıttı "rich" (zengin).',
    category: 'baglacli',
  },
  {
    id: 'en-w1-18',
    week: 1,
    tr: 'Okul eski ve kirlidir.',
    target: 'The school is old and dirty.',
    tokens: [
      { text: 'The' },
      { text: 'school' },
      { text: 'is' },
      { text: 'old' },
      { text: 'and' },
      { text: 'dirty' },
    ],
    grammarNote: '1. Video: The + tekil isim + is + iki sıfat.',
    category: 'baglacli',
  },
];

// =============================================================================
// 1. KUR · 2. HAFTA (2. VİDEO KONUSU): BELİRTİSİZLİK EKİ (a / an), "the" ÖZNE DÖNÜŞÜMÜ,
// SES UYUMU, SORU CÜMLESİ (201–206) VE tall / long FARKI
// =============================================================================

export const DR_MAC1_WEEK2_EXERCISES: Lesson1SentenceExercise[] = [
  // 201: Belirtisizlik eki (a) — sıfat vs isim yüklem + alıştırmalar
  {
    id: 'en-l2-201-1',
    week: 2,
    tr: 'Ben yaşlıyım.',
    target: 'I am old.',
    tokens: [{ text: 'I' }, { text: 'am' }, { text: 'old' }],
    grammarNote: '201: "old" (yaşlı) sıfat olarak yüklem olduğu için önüne "a" eklenmez.',
    category: 'isim-cumlesi',
  },
  {
    id: 'en-l2-201-2',
    week: 2,
    tr: 'Ben öğretmenim.',
    target: 'I am a teacher.',
    tokens: [{ text: 'I' }, { text: 'am' }, { text: 'a' }, { text: 'teacher' }],
    grammarNote: '201: "teacher" (öğretmen) isim olarak yüklem olduğu için önüne "a" eklenmiştir.',
    category: 'belirtisizlik-eki',
  },
  {
    id: 'en-l2-201-3',
    week: 2,
    tr: 'Ben gencim.',
    target: 'I am young.',
    tokens: [{ text: 'I' }, { text: 'am' }, { text: 'young' }],
    grammarNote: '201 Alıştırma: "young" (genç) sıfat olduğu için "a" almaz.',
    category: 'isim-cumlesi',
  },
  {
    id: 'en-l2-201-4',
    week: 2,
    tr: 'Ben çocuğum.',
    target: 'I am a child.',
    tokens: [{ text: 'I' }, { text: 'am' }, { text: 'a' }, { text: 'child' }],
    grammarNote: '201 Alıştırma: "child" (çocuk) isim olduğu için "a" belirtisizlik ekini alır.',
    category: 'belirtisizlik-eki',
  },
  // 202: "the" belirlilik eki ile özne dönüşümü + alıştırmalar
  {
    id: 'en-l2-202-1',
    week: 2,
    tr: 'Öğretmen benim.',
    target: 'I am the teacher.',
    tokens: [{ text: 'I' }, { text: 'am' }, { text: 'the' }, { text: 'teacher' }],
    grammarNote: '202: "teacher" kelimesi "the" belirlilik eki aldığı için özneye dönüşmüştür ("I am a teacher" = Ben öğretmenim).',
    category: 'isim-cumlesi',
  },
  {
    id: 'en-l2-202-2',
    week: 2,
    tr: 'Sen çocuksun.',
    target: 'You are a child.',
    tokens: [{ text: 'You' }, { text: 'are' }, { text: 'a' }, { text: 'child' }],
    grammarNote: '202: "child" kelimesi "a" aldığı için yüklemdir.',
    category: 'belirtisizlik-eki',
  },
  {
    id: 'en-l2-202-3',
    week: 2,
    tr: 'Çocuk sensin.',
    target: 'You are the child.',
    tokens: [{ text: 'You' }, { text: 'are' }, { text: 'the' }, { text: 'child' }],
    grammarNote: '202: "child" kelimesi "the" belirlilik ekini aldığı için özneye dönüşmüştür.',
    category: 'isim-cumlesi',
  },
  {
    id: 'en-l2-202-4',
    week: 2,
    tr: 'O öğretmendir.',
    target: 'He is a teacher.',
    tokens: [{ text: 'He' }, { text: 'is' }, { text: 'a' }, { text: 'teacher' }],
    grammarNote: '202 Alıştırma: "teacher" yüklem görevindedir ("a" alır).',
    category: 'belirtisizlik-eki',
  },
  {
    id: 'en-l2-202-5',
    week: 2,
    tr: 'Öğretmen odur.',
    target: 'He is the teacher.',
    tokens: [{ text: 'He' }, { text: 'is' }, { text: 'the' }, { text: 'teacher' }],
    grammarNote: '202 Alıştırma: Yükleme "the" getirilince özneye dönüşür ("Öğretmen odur").',
    category: 'isim-cumlesi',
  },
  // 205: Başka Örnekler
  {
    id: 'en-l2-205-1',
    week: 2,
    tr: 'Kızgın kardeş yorgundur.',
    target: 'The angry brother is tired.',
    tokens: [
      { text: 'The' },
      { text: 'angry' },
      { text: 'brother' },
      { text: 'is' },
      { text: 'tired' },
    ],
    grammarNote: '205 Başka Örnekler: Belirli isim ("The angry brother") + is + sıfat ("tired").',
    category: 'isim-cumlesi',
  },
  {
    id: 'en-l2-205-2',
    week: 2,
    tr: 'Zengin bir çocuk geldi.',
    target: 'A rich child came.',
    tokens: [{ text: 'A' }, { text: 'rich' }, { text: 'child' }, { text: 'came' }],
    grammarNote: '205 Başka Örnekler: Belirsiz isim ("A rich child") — isim tek başına ("Child came") kalamaz.',
    category: 'belirtisizlik-eki',
  },
  // 206: İsim Cümlesinde Sorular + alıştırmalar
  {
    id: 'en-l2-206-1',
    week: 2,
    tr: 'Ben öğretmen miyim?',
    target: 'Am I a teacher?',
    tokens: [{ text: 'Am' }, { text: 'I' }, { text: 'a' }, { text: 'teacher?' }],
    grammarNote: '206: İsim cümlesinde soru için "am" öznenin ("I") başına getirilir.',
    category: 'soru-cumlesi',
  },
  {
    id: 'en-l2-206-2',
    week: 2,
    tr: 'O uzak mı?',
    target: 'Is it far?',
    tokens: [{ text: 'Is' }, { text: 'it' }, { text: 'far?' }],
    grammarNote: '206: "It is far." → Soru cümlesinde "Is" başa gelir.',
    category: 'soru-cumlesi',
  },
  {
    id: 'en-l2-206-3',
    week: 2,
    tr: 'Sen hasta mısın?',
    target: 'Are you ill?',
    tokens: [{ text: 'Are' }, { text: 'you' }, { text: 'ill?' }],
    grammarNote: '206: "You are ill." → Soru cümlesinde "Are" başa gelir.',
    category: 'soru-cumlesi',
  },
  {
    id: 'en-l2-206-4',
    week: 2,
    tr: 'Biz genç miyiz?',
    target: 'Are we young?',
    tokens: [{ text: 'Are' }, { text: 'we' }, { text: 'young?' }],
    grammarNote: '206: "We are young." → Soru cümlesinde "Are" başa gelir.',
    category: 'soru-cumlesi',
  },
  {
    id: 'en-l2-206-5',
    week: 2,
    tr: 'Çiçek temiz midir?',
    target: 'Is the flower clean?',
    tokens: [{ text: 'Is' }, { text: 'the' }, { text: 'flower' }, { text: 'clean?' }],
    grammarNote: '206 Alıştırma: "The flower is clean." cümlesinde "Is" başa alınarak soru yapılır.',
    category: 'soru-cumlesi',
  },
  {
    id: 'en-l2-206-6',
    week: 2,
    tr: 'Ev uzak mıdır?',
    target: 'Is the house far?',
    tokens: [{ text: 'Is' }, { text: 'the' }, { text: 'house' }, { text: 'far?' }],
    grammarNote: '206 Alıştırma: "The house is far." cümlesinde "Is" başa alınarak soru yapılır.',
    category: 'soru-cumlesi',
  },
  // Tall ile long farkı
  {
    id: 'en-l2-tall-1',
    week: 2,
    tr: 'Adam uzundur.',
    target: 'The man is tall.',
    tokens: [{ text: 'The' }, { text: 'man' }, { text: 'is' }, { text: 'tall' }],
    grammarNote: 'tall / long farkı: Dikey uzunluklar için "tall" kelimesi kullanılır.',
    category: 'isim-cumlesi',
  },
  {
    id: 'en-l2-long-1',
    week: 2,
    tr: 'Araba uzundur.',
    target: 'The car is long.',
    tokens: [{ text: 'The' }, { text: 'car' }, { text: 'is' }, { text: 'long' }],
    grammarNote: 'tall / long farkı: Dikey harici uzunluklar için "long" kelimesi kullanılır.',
    category: 'isim-cumlesi',
  },
  {
    id: 'en-l2-long-2',
    week: 2,
    tr: 'Müzik uzundur.',
    target: 'The music is long.',
    tokens: [{ text: 'The' }, { text: 'music' }, { text: 'is' }, { text: 'long' }],
    grammarNote: 'tall / long farkı: Süre/genel uzunluklar için de "long" kullanılır.',
    category: 'isim-cumlesi',
  },
  {
    id: 'en-l2-01',
    week: 2,
    tr: 'O mühendis midir?',
    target: 'Is he an engineer?',
    tokens: [{ text: 'Is' }, { text: 'he' }, { text: 'an' }, { text: 'engineer?' }],
    grammarNote: '2. Video ana cümlesi: Sesliyle başlayan "engineer" önünde "an", soruda "Is" başta.',
    category: 'soru-cumlesi',
  },
  {
    id: 'en-l2-02',
    week: 2,
    tr: 'O bir öğretmen midir?',
    target: 'Is she a teacher?',
    tokens: [{ text: 'Is' }, { text: 'she' }, { text: 'a' }, { text: 'teacher?' }],
    grammarNote: '2. Video (a + Soru): Ünsüzle başlayan "teacher" önünde "a" kullanılır.',
    category: 'soru-cumlesi',
  },
  {
    id: 'en-l2-03',
    week: 2,
    tr: 'O bir doktor mudur?',
    target: 'Is he a doctor?',
    tokens: [{ text: 'Is' }, { text: 'he' }, { text: 'a' }, { text: 'doctor?' }],
    grammarNote: 'Soru yapmak için yardımcı fiil "Is" cümle başına gelir.',
    category: 'soru-cumlesi',
  },
  {
    id: 'en-l2-04',
    week: 2,
    tr: 'O bir hemşire midir?',
    target: 'Is she a nurse?',
    tokens: [{ text: 'Is' }, { text: 'she' }, { text: 'a' }, { text: 'nurse?' }],
    grammarNote: 'Kadınlar için "she" zamiri + "a nurse".',
    category: 'soru-cumlesi',
  },
  {
    id: 'en-l2-05',
    week: 2,
    tr: 'O bir ev hanımı mıdır?',
    target: 'Is she a housewife?',
    tokens: [{ text: 'Is' }, { text: 'she' }, { text: 'a' }, { text: 'housewife?' }],
    grammarNote: '"housewife" (ev hanımı) önünde "a" belirtisizlik eki alır.',
    category: 'soru-cumlesi',
  },
  {
    id: 'en-v2-06',
    week: 2,
    tr: 'O bir elmadır.',
    target: 'It is an apple.',
    tokens: [{ text: 'It' }, { text: 'is' }, { text: 'an' }, { text: 'apple' }],
    grammarNote: '2. Video (Belirtisizlik Eki): Sesli harfle başlayan "apple" önünde "an" alır.',
    category: 'belirtisizlik-eki',
  },
  {
    id: 'en-v2-07',
    week: 2,
    tr: 'O bir portakaldır.',
    target: 'It is an orange.',
    tokens: [{ text: 'It' }, { text: 'is' }, { text: 'an' }, { text: 'orange' }],
    grammarNote: '2. Video (Belirtisizlik Eki): Sesliyle başlayan "orange" önünde "an" kullanılır.',
    category: 'belirtisizlik-eki',
  },
  {
    id: 'en-v2-08',
    week: 2,
    tr: 'O bir yumurtadır.',
    target: 'It is an egg.',
    tokens: [{ text: 'It' }, { text: 'is' }, { text: 'an' }, { text: 'egg' }],
    grammarNote: '2. Video (Belirtisizlik Eki): "egg" sesliyle başladığı için "an egg" olur.',
    category: 'belirtisizlik-eki',
  },
  {
    id: 'en-v2-09',
    week: 2,
    tr: 'O bir hastanedir.',
    target: 'It is a hospital.',
    tokens: [{ text: 'It' }, { text: 'is' }, { text: 'a' }, { text: 'hospital' }],
    grammarNote: '2. Video (Belirtisizlik Eki): Ünsüzle başlayan "hospital" önünde "a" alır.',
    category: 'belirtisizlik-eki',
  },
  {
    id: 'en-v2-10',
    week: 2,
    tr: 'O bir sınıftır.',
    target: 'It is a class.',
    tokens: [{ text: 'It' }, { text: 'is' }, { text: 'a' }, { text: 'class' }],
    grammarNote: '2. Video (Belirtisizlik Eki): "a class" = bir sınıf.',
    category: 'belirtisizlik-eki',
  },
  {
    id: 'en-l2-06',
    week: 2,
    tr: 'Sınıf soğuk mudur?',
    target: 'Is the class cold?',
    tokens: [{ text: 'Is' }, { text: 'the' }, { text: 'class' }, { text: 'cold?' }],
    grammarNote: '2. Video (Soru Cümlesi): Is + the + isim + sıfat?',
    category: 'soru-cumlesi',
  },
  {
    id: 'en-l2-07',
    week: 2,
    tr: 'Hastane uzun mudur?',
    target: 'Is the hospital long?',
    tokens: [{ text: 'Is' }, { text: 'the' }, { text: 'hospital' }, { text: 'long?' }],
    grammarNote: '"long" genel uzunluk için kullanılır.',
    category: 'soru-cumlesi',
  },
  {
    id: 'en-l2-08',
    week: 2,
    tr: 'Doktor uzun boylu mudur?',
    target: 'Is the doctor tall?',
    tokens: [{ text: 'Is' }, { text: 'the' }, { text: 'doctor' }, { text: 'tall?' }],
    grammarNote: '"tall" dikey uzunluk (boy) için kullanılır.',
    category: 'soru-cumlesi',
  },
  {
    id: 'en-l2-09',
    week: 2,
    tr: 'Öğretmen zeki ve iyi midir?',
    target: 'Is the teacher intelligent and good?',
    tokens: [
      { text: 'Is' },
      { text: 'the' },
      { text: 'teacher' },
      { text: 'intelligent' },
      { text: 'and' },
      { text: 'good?' },
    ],
    grammarNote: 'Soru cümlesinde iki sıfat "and" ile bağlanabilir.',
    category: 'soru-cumlesi',
  },
  {
    id: 'en-l2-10',
    week: 2,
    tr: 'Hemşire güzel midir?',
    target: 'Is the nurse beautiful?',
    tokens: [{ text: 'Is' }, { text: 'the' }, { text: 'nurse' }, { text: 'beautiful?' }],
    grammarNote: '"beautiful" güzel anlamındadır.',
    category: 'soru-cumlesi',
  },
  {
    id: 'en-l2-11',
    week: 2,
    tr: 'Mühendis yakışıklı mıdır?',
    target: 'Is the engineer handsome?',
    tokens: [{ text: 'Is' }, { text: 'the' }, { text: 'engineer' }, { text: 'handsome?' }],
    grammarNote: '"handsome" yakışıklı anlamındadır.',
    category: 'soru-cumlesi',
  },
  {
    id: 'en-l2-12',
    week: 2,
    tr: 'Elma iyi midir?',
    target: 'Is the apple good?',
    tokens: [{ text: 'Is' }, { text: 'the' }, { text: 'apple' }, { text: 'good?' }],
    grammarNote: '"good" (iyi) zıttı "bad" (kötü).',
    category: 'soru-cumlesi',
  },
  {
    id: 'en-l2-13',
    week: 2,
    tr: 'Portakal kötü müdür?',
    target: 'Is the orange bad?',
    tokens: [{ text: 'Is' }, { text: 'the' }, { text: 'orange' }, { text: 'bad?' }],
    grammarNote: 'Belirli nesne sorusu: Is the orange bad?',
    category: 'soru-cumlesi',
  },
  {
    id: 'en-l2-14',
    week: 2,
    tr: 'Yumurta soğuk mudur?',
    target: 'Is the egg cold?',
    tokens: [{ text: 'Is' }, { text: 'the' }, { text: 'egg' }, { text: 'cold?' }],
    grammarNote: '2. Video soru cümlesi: Is the egg cold?',
    category: 'soru-cumlesi',
  },
  {
    id: 'en-v2-20',
    week: 2,
    tr: 'Doktor kısa mıdır?',
    target: 'Is the doctor short?',
    tokens: [{ text: 'Is' }, { text: 'the' }, { text: 'doctor' }, { text: 'short?' }],
    grammarNote: '"short" (kısa) hem "tall" hem "long" sıfatlarının zıttıdır.',
    category: 'soru-cumlesi',
  },
  {
    id: 'en-v2-21',
    week: 2,
    tr: 'Ev hanımı hasta mıdır?',
    target: 'Is the housewife ill?',
    tokens: [{ text: 'Is' }, { text: 'the' }, { text: 'housewife' }, { text: 'ill?' }],
    grammarNote: '2. Video soru cümlesi: "ill" (hasta).',
    category: 'soru-cumlesi',
  },
  {
    id: 'en-v2-22',
    week: 2,
    tr: 'Mühendis tembel midir?',
    target: 'Is the engineer lazy?',
    tokens: [{ text: 'Is' }, { text: 'the' }, { text: 'engineer' }, { text: 'lazy?' }],
    grammarNote: '2. Video soru cümlesi: "lazy" (tembel).',
    category: 'soru-cumlesi',
  },
];

// =============================================================================
// 1. + 2. HAFTA KARMA ALIŞTIRMALAR (1. ve 2. Video Konularının Birleşimi)
// =============================================================================

export const DR_MAC1_COMBINED_EXTRA_EXERCISES: Lesson1SentenceExercise[] = [
  {
    id: 'en-mix-01',
    week: 2,
    tr: 'Kardeş bir doktordur.',
    target: 'The brother is a doctor.',
    tokens: [{ text: 'The' }, { text: 'brother' }, { text: 'is' }, { text: 'a' }, { text: 'doctor' }],
    grammarNote: '1. + 2. Video birleşimi: Belirti eki ("The brother") + Belirtisizlik eki ("a doctor").',
    category: 'belirtisizlik-eki',
  },
  {
    id: 'en-mix-02',
    week: 2,
    tr: 'Kız kardeş bir hemşiredir.',
    target: 'The sister is a nurse.',
    tokens: [{ text: 'The' }, { text: 'sister' }, { text: 'is' }, { text: 'a' }, { text: 'nurse' }],
    grammarNote: '1. Hafta ismi ("sister") + 2. Hafta mesleği ("a nurse").',
    category: 'belirtisizlik-eki',
  },
  {
    id: 'en-mix-03',
    week: 2,
    tr: 'Kardeş bir mühendis midir?',
    target: 'Is the brother an engineer?',
    tokens: [
      { text: 'Is' },
      { text: 'the' },
      { text: 'brother' },
      { text: 'an' },
      { text: 'engineer?' },
    ],
    grammarNote: '1. + 2. Video: Soru ("Is") + "the brother" + "an engineer".',
    category: 'soru-cumlesi',
  },
  {
    id: 'en-mix-04',
    week: 2,
    tr: 'Çiçek güzel midir?',
    target: 'Is the flower beautiful?',
    tokens: [{ text: 'Is' }, { text: 'the' }, { text: 'flower' }, { text: 'beautiful?' }],
    grammarNote: '1. Hafta ismi ("flower") + 2. Hafta sıfatı ("beautiful") ile soru cümlesi.',
    category: 'soru-cumlesi',
  },
  {
    id: 'en-mix-05',
    week: 2,
    tr: 'Okul ve hastane yakındır.',
    target: 'The school and the hospital are near.',
    tokens: [
      { text: 'The' },
      { text: 'school' },
      { text: 'and' },
      { text: 'the' },
      { text: 'hospital' },
      { text: 'are' },
      { text: 'near' },
    ],
    grammarNote: '1. Hafta ("school, near") + 2. Hafta ("hospital") çoğul isim cümlesi.',
    category: 'baglacli',
  },
  {
    id: 'en-mix-06',
    week: 2,
    tr: 'Çocuk hasta ve tembel midir?',
    target: 'Is the child ill and lazy?',
    tokens: [
      { text: 'Is' },
      { text: 'the' },
      { text: 'child' },
      { text: 'ill' },
      { text: 'and' },
      { text: 'lazy?' },
    ],
    grammarNote: '1. Hafta ("child, and") + 2. Hafta ("ill, lazy") ile soru cümlesi.',
    category: 'soru-cumlesi',
  },
];

// =============================================================================
// 1. KUR · 3. HAFTA (3. VİDEO KONUSU): OLUMSUZ CÜMLE & OLUMSUZ SORU (PDF 301–305)
// =============================================================================

export const DR_MAC1_WEEK3_EXERCISES: Lesson1SentenceExercise[] = [
  // 3. Hafta Tercüme Alıştırmaları (31a–31o)
  {
    id: 'en-l3-31a',
    week: 3,
    tr: 'İşçi üzgün değildir.',
    target: 'The worker is not sad.',
    tokens: [{ text: 'The' }, { text: 'worker' }, { text: 'is' }, { text: 'not' }, { text: 'sad' }],
    grammarNote: '31a (Olumsuz Cümle): Belirli tekil özne ("The worker") + is not (isn’t) + sıfat ("sad").',
    category: 'olumsuz-cumle',
  },
  {
    id: 'en-l3-31b',
    week: 3,
    tr: 'İtfaiyeci dişçi değildir.',
    target: 'The fireman is not a dentist.',
    tokens: [
      { text: 'The' },
      { text: 'fireman' },
      { text: 'is' },
      { text: 'not' },
      { text: 'a' },
      { text: 'dentist' },
    ],
    grammarNote: '31b (Olumsuz Meslek Cümlesi): Yüklem tekil meslek ismi ("dentist") olduğu için önüne "a" alır.',
    category: 'olumsuz-cumle',
  },
  {
    id: 'en-l3-31c',
    week: 3,
    tr: 'Evet, köy fakirdir.',
    target: 'Yes, the village is poor.',
    tokens: [{ text: 'Yes,' }, { text: 'the' }, { text: 'village' }, { text: 'is' }, { text: 'poor' }],
    grammarNote: '31c (305): "Yes" cümle başında yer alır; ardından olumlu isim cümlesi gelir.',
    category: 'isim-cumlesi',
  },
  {
    id: 'en-l3-31d',
    week: 3,
    tr: 'Hayır, okul yakın değildir.',
    target: 'No, the school is not near.',
    tokens: [
      { text: 'No,' },
      { text: 'the' },
      { text: 'school' },
      { text: 'is' },
      { text: 'not' },
      { text: 'near' },
    ],
    grammarNote: '31d (305): "No" cümle başında yer alır; yardımcı fiil "is" + "not" ile olumsuz yapılır.',
    category: 'olumsuz-cumle',
  },
  {
    id: 'en-l3-31e',
    week: 3,
    tr: 'Çiçek ince değil mi?',
    target: 'Isn’t the flower thin?',
    tokens: [{ text: 'Isn’t' }, { text: 'the' }, { text: 'flower' }, { text: 'thin?' }],
    grammarNote: '31e (Olumsuz Soru): Bitişik "Isn’t" özneden önce gelir ("Is the flower not thin?" de doğrudur).',
    category: 'olumsuz-soru',
  },
  {
    id: 'en-l3-31f',
    week: 3,
    tr: 'Ev ile bahçe uzak değildirler.',
    target: 'The house and the garden aren’t far.',
    tokens: [
      { text: 'The' },
      { text: 'house' },
      { text: 'and' },
      { text: 'the' },
      { text: 'garden' },
      { text: 'aren’t' },
      { text: 'far' },
    ],
    grammarNote: '31f (Çoğul Olumsuz): İki özne "and" ile birleştiği için çoğul olur ve "aren’t / are not" alır.',
    category: 'olumsuz-cumle',
  },
  {
    id: 'en-l3-31g',
    week: 3,
    tr: 'Fırça ile kutu kirli değildirler.',
    target: 'The brush and the box aren’t dirty.',
    tokens: [
      { text: 'The' },
      { text: 'brush' },
      { text: 'and' },
      { text: 'the' },
      { text: 'box' },
      { text: 'aren’t' },
      { text: 'dirty' },
    ],
    grammarNote: '31g (Çoğul Olumsuz): "The brush and the box" çoğul özne olduğu için "aren’t" (are not) alır.',
    category: 'olumsuz-cumle',
  },
  {
    id: 'en-l3-31h',
    week: 3,
    tr: 'Evet, barış ilginçtir.',
    target: 'Yes, peace is interesting.',
    tokens: [{ text: 'Yes,' }, { text: 'peace' }, { text: 'is' }, { text: 'interesting' }],
    grammarNote: '31h: "Yes" cümle başında gelir; "peace" (barış) soyut isimdir (alıştırmalarda "the peace" de görülebilir).',
    category: 'isim-cumlesi',
  },
  {
    id: 'en-l3-31i',
    week: 3,
    tr: 'Hayır, çocuk mutlu değildir.',
    target: 'No, the child is not happy.',
    tokens: [
      { text: 'No,' },
      { text: 'the' },
      { text: 'child' },
      { text: 'is' },
      { text: 'not' },
      { text: 'happy' },
    ],
    grammarNote: '31i (Olumsuz Cümle): "No" başa gelir; "the child is not / isn’t happy".',
    category: 'olumsuz-cumle',
  },
  {
    id: 'en-l3-12',
    week: 3,
    tr: 'Hazır değil misin?',
    target: 'Aren’t you ready?',
    tokens: [{ text: 'Aren’t' }, { text: 'you' }, { text: 'ready?' }],
    grammarNote: '31j / 32k / 33k / 34k / 35k / 36k (Olumsuz Soru): "You" öznesiyle bitişik olumsuz soru "Aren’t you ready?" şeklinde kurulur.',
    category: 'olumsuz-soru',
  },
  {
    id: 'en-l3-31k',
    week: 3,
    tr: 'Sen gençsin.',
    target: 'You are young.',
    tokens: [{ text: 'You' }, { text: 'are' }, { text: 'young' }],
    grammarNote: '31k / 33l / 35m (Olumlu Tekrar): "You" öznesiyle her zaman "are" kullanılır.',
    category: 'isim-cumlesi',
  },
  {
    id: 'en-l3-31l',
    week: 3,
    tr: 'Sinek yorgun değil mi?',
    target: 'Isn’t the fly tired?',
    tokens: [{ text: 'Isn’t' }, { text: 'the' }, { text: 'fly' }, { text: 'tired?' }],
    grammarNote: '31l (Olumsuz Soru): Tekil özne ("the fly") ile bitişik olumsuz soru "Isn’t" ile başlar.',
    category: 'olumsuz-soru',
  },
  {
    id: 'en-l3-31m',
    week: 3,
    tr: 'Erkek kardeş ile kız kardeş ciddi değiller mi?',
    target: 'Aren’t the brother and the sister serious?',
    tokens: [
      { text: 'Aren’t' },
      { text: 'the' },
      { text: 'brother' },
      { text: 'and' },
      { text: 'the' },
      { text: 'sister' },
      { text: 'serious?' },
    ],
    grammarNote: '31m (Çoğul Olumsuz Soru): İki özne "and" ile bağlandığından çoğul olur ve soru "Aren’t" ile başlar.',
    category: 'olumsuz-soru',
  },
  {
    id: 'en-l3-31n',
    week: 3,
    tr: 'Balık otobüs değildir.',
    target: 'The fish is not a bus.',
    tokens: [
      { text: 'The' },
      { text: 'fish' },
      { text: 'is' },
      { text: 'not' },
      { text: 'a' },
      { text: 'bus' },
    ],
    grammarNote: '31n (Olumsuz İsim Yüklemi): "bus" sayılabilir tekil isim olduğu için önüne "a" belirtisizlik eki alır.',
    category: 'olumsuz-cumle',
  },
  {
    id: 'en-l3-31o',
    week: 3,
    tr: 'Şehir yaratıcıdır.',
    target: 'The city is creative.',
    tokens: [{ text: 'The' }, { text: 'city' }, { text: 'is' }, { text: 'creative' }],
    grammarNote: '31o (Olumlu Tekrar): 1. Hafta ismi ("city") + 3. Hafta sıfatı ("creative" = yaratıcı).',
    category: 'isim-cumlesi',
  },
  // 3. Hafta · 2. Gün Tercüme Alıştırmaları (32a–32o)
  {
    id: 'en-l3-32a',
    week: 3,
    tr: 'Dişçi öğretmen değil midir?',
    target: 'Isn’t the dentist a teacher?',
    tokens: [
      { text: 'Isn’t' },
      { text: 'the' },
      { text: 'dentist' },
      { text: 'a' },
      { text: 'teacher?' },
    ],
    grammarNote: '32a (Olumsuz Soru): Tekil özne ("the dentist") ile "Isn’t" başa gelir; tekil meslek ismi ("teacher") önüne "a" alır.',
    category: 'olumsuz-soru',
  },
  {
    id: 'en-l3-32b',
    week: 3,
    tr: 'İtfaiyeci yakışıklı ve uzun değildir.',
    target: 'The fireman is not handsome and tall.',
    tokens: [
      { text: 'The' },
      { text: 'fireman' },
      { text: 'is' },
      { text: 'not' },
      { text: 'handsome' },
      { text: 'and' },
      { text: 'tall' },
    ],
    grammarNote: '32b (Olumsuz Cümle): İnsan boyu (dikey uzunluk) için "tall" kullanılır ("The fireman isn’t handsome and tall." da doğrudur).',
    category: 'olumsuz-cumle',
  },
  {
    id: 'en-l3-32c',
    week: 3,
    tr: 'Evet, hastane kötü ve soğuktur.',
    target: 'Yes, the hospital is bad and cold.',
    tokens: [
      { text: 'Yes,' },
      { text: 'the' },
      { text: 'hospital' },
      { text: 'is' },
      { text: 'bad' },
      { text: 'and' },
      { text: 'cold' },
    ],
    grammarNote: '32c (305): "Yes" cümle başında yer alır; ardından olumlu isim cümlesi ve "and" ile iki sıfat gelir.',
    category: 'isim-cumlesi',
  },
  {
    id: 'en-l3-32d',
    week: 3,
    tr: 'Hayır, ev hanımı kısa ve güzel değildir.',
    target: 'No, the housewife is not short and beautiful.',
    tokens: [
      { text: 'No,' },
      { text: 'the' },
      { text: 'housewife' },
      { text: 'is' },
      { text: 'not' },
      { text: 'short' },
      { text: 'and' },
      { text: 'beautiful' },
    ],
    grammarNote: '32d (305): "No" başa gelir; "housewife" (ev hanımı) + "is not / isn’t" + "short and beautiful".',
    category: 'olumsuz-cumle',
  },
  {
    id: 'en-l3-32e',
    week: 3,
    tr: 'Hemşire ince ve utangaç değil midir?',
    target: 'Isn’t the nurse thin and shy?',
    tokens: [
      { text: 'Isn’t' },
      { text: 'the' },
      { text: 'nurse' },
      { text: 'thin' },
      { text: 'and' },
      { text: 'shy?' },
    ],
    grammarNote: '32e (Olumsuz Soru): Bitişik "Isn’t" özneden önce gelir; "thin" (ince) ve "shy" (utangaç) sıfatları "and" ile bağlanır.',
    category: 'olumsuz-soru',
  },
  {
    id: 'en-l3-32f',
    week: 3,
    tr: 'Kutu kalın ve uzun değildir.',
    target: 'The box is not thick and long.',
    tokens: [
      { text: 'The' },
      { text: 'box' },
      { text: 'is' },
      { text: 'not' },
      { text: 'thick' },
      { text: 'and' },
      { text: 'long' },
    ],
    grammarNote: '32f (Olumsuz Cümle): Kutu gibi yatay/genel uzunluklar için "tall" değil "long" kullanılır; "thick" = kalın.',
    category: 'olumsuz-cumle',
  },
  {
    id: 'en-l3-32g',
    week: 3,
    tr: 'Fırça iyi değil mi?',
    target: 'Isn’t the brush good?',
    tokens: [{ text: 'Isn’t' }, { text: 'the' }, { text: 'brush' }, { text: 'good?' }],
    grammarNote: '32g (Olumsuz Soru): Tekil özne ("the brush") ile bitişik olumsuz soru "Isn’t" ile başlar.',
    category: 'olumsuz-soru',
  },
  {
    id: 'en-l3-32h',
    week: 3,
    tr: 'Doktor zeki ve cömert değil midir?',
    target: 'Isn’t the doctor intelligent and generous?',
    tokens: [
      { text: 'Isn’t' },
      { text: 'the' },
      { text: 'doctor' },
      { text: 'intelligent' },
      { text: 'and' },
      { text: 'generous?' },
    ],
    grammarNote: '32h (Olumsuz Soru): "intelligent" (zeki) ve "generous" (cömert) sıfatlarıyla olumsuz soru.',
    category: 'olumsuz-soru',
  },
  {
    id: 'en-l3-32i',
    week: 3,
    tr: 'Barış ilginç değildir.',
    target: 'The peace isn’t interesting.',
    tokens: [{ text: 'The' }, { text: 'peace' }, { text: 'isn’t' }, { text: 'interesting' }],
    grammarNote: '32i (Olumsuz Cümle): Çalışma kağıdındaki biçimiyle "The peace isn’t interesting." (bitişik olumsuz "isn’t").',
    category: 'olumsuz-cumle',
  },
  {
    id: 'en-l3-32j',
    week: 3,
    tr: 'Otobüs balık değildir.',
    target: 'The bus isn’t a fish.',
    tokens: [
      { text: 'The' },
      { text: 'bus' },
      { text: 'isn’t' },
      { text: 'a' },
      { text: 'fish' },
    ],
    grammarNote: '32j (Olumsuz İsim Yüklemi): Tekil sayılabilir yüklem ("fish") önüne "a" belirtisizlik eki alır.',
    category: 'olumsuz-cumle',
  },
  {
    id: 'en-l3-32l',
    week: 3,
    tr: 'O mühendis mi?',
    target: 'Is he an engineer?',
    tokens: [{ text: 'Is' }, { text: 'he' }, { text: 'an' }, { text: 'engineer?' }],
    grammarNote: '32l (Soru Tekrarı): "engineer" sesli harf sesiyle başladığı için önüne "an" alır ("Is she an engineer?" de doğrudur).',
    category: 'soru-cumlesi',
  },
  {
    id: 'en-l3-32m',
    week: 3,
    tr: 'Mühendis ciddi ve yaratıcı değildir.',
    target: 'The engineer isn’t serious and creative.',
    tokens: [
      { text: 'The' },
      { text: 'engineer' },
      { text: 'isn’t' },
      { text: 'serious' },
      { text: 'and' },
      { text: 'creative' },
    ],
    grammarNote: '32m (Olumsuz Cümle): 3. Hafta sıfatları "serious" (ciddi) ve "creative" (yaratıcı) ile bitişik olumsuz "isn’t".',
    category: 'olumsuz-cumle',
  },
  {
    id: 'en-l3-32n',
    week: 3,
    tr: 'Sinek yorgun ve hasta mıdır?',
    target: 'Is the fly tired and ill?',
    tokens: [
      { text: 'Is' },
      { text: 'the' },
      { text: 'fly' },
      { text: 'tired' },
      { text: 'and' },
      { text: 'ill?' },
    ],
    grammarNote: '32n (Soru Cümlesi): Olumlu soruda "Is" başa gelir; "tired" (yorgun) ve "ill" (hasta).',
    category: 'soru-cumlesi',
  },
  {
    id: 'en-l3-32o',
    week: 3,
    tr: 'Sınıf üzgün ve tembel değil midir?',
    target: 'Isn’t the class sad and lazy?',
    tokens: [
      { text: 'Isn’t' },
      { text: 'the' },
      { text: 'class' },
      { text: 'sad' },
      { text: 'and' },
      { text: 'lazy?' },
    ],
    grammarNote: '32o (Olumsuz Soru): "class" (sınıf) tekil özne olduğu için bitişik olumsuz soru "Isn’t" ile başlar.',
    category: 'olumsuz-soru',
  },
  // 3. Hafta · 3. Gün Tercüme Alıştırmaları (33a–33m)
  {
    id: 'en-l3-33a',
    week: 3,
    tr: 'İşçi ile çocuk temiz ve ciddi değildir.',
    target: 'The worker and the child aren’t clean and serious.',
    tokens: [
      { text: 'The' },
      { text: 'worker' },
      { text: 'and' },
      { text: 'the' },
      { text: 'child' },
      { text: 'aren’t' },
      { text: 'clean' },
      { text: 'and' },
      { text: 'serious' },
    ],
    grammarNote: '33a (Çoğul Olumsuz): İki özne "and" ile bağlandığı için çoğul olur ve "aren’t / are not" alır.',
    category: 'olumsuz-cumle',
  },
  {
    id: 'en-l3-33b',
    week: 3,
    tr: 'İtfaiyeci ile dişçi, mutlu ve genç değil midir?',
    target: 'Aren’t the fireman and the dentist happy and young?',
    tokens: [
      { text: 'Aren’t' },
      { text: 'the' },
      { text: 'fireman' },
      { text: 'and' },
      { text: 'the' },
      { text: 'dentist' },
      { text: 'happy' },
      { text: 'and' },
      { text: 'young?' },
    ],
    grammarNote: '33b (Çoğul Olumsuz Soru): İki özne ("the fireman and the dentist") çoğul olduğu için olumsuz soru "Aren’t" ile başlar.',
    category: 'olumsuz-soru',
  },
  {
    id: 'en-l3-33c',
    week: 3,
    tr: 'Evet, erkek kardeş ile kız kardeş kızgın ve yorgundur.',
    target: 'Yes, the brother and the sister are angry and tired.',
    tokens: [
      { text: 'Yes,' },
      { text: 'the' },
      { text: 'brother' },
      { text: 'and' },
      { text: 'the' },
      { text: 'sister' },
      { text: 'are' },
      { text: 'angry' },
      { text: 'and' },
      { text: 'tired' },
    ],
    grammarNote: '33c (305 Olumlu Çoğul): "Yes" cümle başında yer alır; iki özne "and" ile birleştiği için "are" alır.',
    category: 'isim-cumlesi',
  },
  {
    id: 'en-l3-33d',
    week: 3,
    tr: 'Hayır, köy ile şehir zengin ve ilginç değildir.',
    target: 'No, the village and the city aren’t rich and interesting.',
    tokens: [
      { text: 'No,' },
      { text: 'the' },
      { text: 'village' },
      { text: 'and' },
      { text: 'the' },
      { text: 'city' },
      { text: 'aren’t' },
      { text: 'rich' },
      { text: 'and' },
      { text: 'interesting' },
    ],
    grammarNote: '33d (305 Çoğul Olumsuz): "No" başa gelir; "the village and the city" çoğul özne olduğu için "aren’t" alır.',
    category: 'olumsuz-cumle',
  },
  {
    id: 'en-l3-33e',
    week: 3,
    tr: 'Çiçek ile bahçe kirli ve uzak değil midir?',
    target: 'Aren’t the flower and the garden dirty and far?',
    tokens: [
      { text: 'Aren’t' },
      { text: 'the' },
      { text: 'flower' },
      { text: 'and' },
      { text: 'the' },
      { text: 'garden' },
      { text: 'dirty' },
      { text: 'and' },
      { text: 'far?' },
    ],
    grammarNote: '33e (Çoğul Olumsuz Soru): İki isim ("the flower and the garden") çoğul özne olduğundan "Aren’t" başa gelir.',
    category: 'olumsuz-soru',
  },
  {
    id: 'en-l3-33f',
    week: 3,
    tr: 'Ev ile okul ince ve yakın değildir.',
    target: 'The house and the school aren’t thin and near.',
    tokens: [
      { text: 'The' },
      { text: 'house' },
      { text: 'and' },
      { text: 'the' },
      { text: 'school' },
      { text: 'aren’t' },
      { text: 'thin' },
      { text: 'and' },
      { text: 'near' },
    ],
    grammarNote: '33f (Çoğul Olumsuz): "The house and the school" çoğul özne olduğu için "aren’t / are not" kullanılır.',
    category: 'olumsuz-cumle',
  },
  {
    id: 'en-l3-33g',
    week: 3,
    tr: 'Barış ilginçtir.',
    target: 'The peace is interesting.',
    tokens: [{ text: 'The' }, { text: 'peace' }, { text: 'is' }, { text: 'interesting' }],
    grammarNote: '33g (Olumlu Tekrar): Çalışma kağıdı kalıbıyla "The peace is interesting." (soyut isim olarak "Peace is interesting." de kullanılır).',
    category: 'isim-cumlesi',
  },
  {
    id: 'en-l3-33h',
    week: 3,
    tr: 'Ülke fakir ve cömert değildir.',
    target: 'The country isn’t poor and generous.',
    tokens: [
      { text: 'The' },
      { text: 'country' },
      { text: 'isn’t' },
      { text: 'poor' },
      { text: 'and' },
      { text: 'generous' },
    ],
    grammarNote: '33h (Olumsuz Cümle): Tekil özne ("The country") + "isn’t" (is not) + "poor and generous".',
    category: 'olumsuz-cumle',
  },
  {
    id: 'en-l3-33i',
    week: 3,
    tr: 'Balık utangaç ve üzgün değil midir?',
    target: 'Isn’t the fish shy and sad?',
    tokens: [
      { text: 'Isn’t' },
      { text: 'the' },
      { text: 'fish' },
      { text: 'shy' },
      { text: 'and' },
      { text: 'sad?' },
    ],
    grammarNote: '33i (Olumsuz Soru): Tekil özne ("the fish") ile bitişik olumsuz soru "Isn’t" ile başlar.',
    category: 'olumsuz-soru',
  },
  {
    id: 'en-l3-33j',
    week: 3,
    tr: 'Otobüs sinek değildir.',
    target: 'The bus isn’t a fly.',
    tokens: [
      { text: 'The' },
      { text: 'bus' },
      { text: 'isn’t' },
      { text: 'a' },
      { text: 'fly' },
    ],
    grammarNote: '33j (Olumsuz İsim Yüklemi): Tekil sayılabilir yüklem ("fly" = sinek) önüne "a" belirtisizlik eki alır ("The bus is not a fly." da doğrudur).',
    category: 'olumsuz-cumle',
  },
  {
    id: 'en-l3-33m',
    week: 3,
    tr: 'Fırça ile kutu kalın ve eski değil midir?',
    target: 'Aren’t the brush and the box thick and old?',
    tokens: [
      { text: 'Aren’t' },
      { text: 'the' },
      { text: 'brush' },
      { text: 'and' },
      { text: 'the' },
      { text: 'box' },
      { text: 'thick' },
      { text: 'and' },
      { text: 'old?' },
    ],
    grammarNote: '33m (Çoğul Olumsuz Soru): "The brush and the box" çoğul özne olduğundan olumsuz soru "Aren’t" ile başlar; "thick" = kalın.',
    category: 'olumsuz-soru',
  },
  // 3. Hafta · 4. Gün Tercüme Alıştırmaları (34a–34p)
  {
    id: 'en-l3-34a',
    week: 3,
    tr: 'İşçi ile doktor tembel ve utangaç değil mi?',
    target: 'Aren’t the worker and the doctor lazy and shy?',
    tokens: [
      { text: 'Aren’t' },
      { text: 'the' },
      { text: 'worker' },
      { text: 'and' },
      { text: 'the' },
      { text: 'doctor' },
      { text: 'lazy' },
      { text: 'and' },
      { text: 'shy?' },
    ],
    grammarNote: '34a (Çoğul Olumsuz Soru): İki özne ("the worker and the doctor") "and" ile bağlandığından çoğul olur ve olumsuz soru "Aren’t" ile başlar.',
    category: 'olumsuz-soru',
  },
  {
    id: 'en-l3-34b',
    week: 3,
    tr: 'İtfaiyeci ile öğretmen yakışıklı ve uzun değil mi?',
    target: 'Aren’t the fireman and the teacher handsome and tall?',
    tokens: [
      { text: 'Aren’t' },
      { text: 'the' },
      { text: 'fireman' },
      { text: 'and' },
      { text: 'the' },
      { text: 'teacher' },
      { text: 'handsome' },
      { text: 'and' },
      { text: 'tall?' },
    ],
    grammarNote: '34b (Çoğul Olumsuz Soru): İnsan boyu (dikey uzunluk) için "tall" kullanılır; iki özne çoğul olduğundan soru "Aren’t" ile başlar.',
    category: 'olumsuz-soru',
  },
  {
    id: 'en-l3-34c',
    week: 3,
    tr: 'Dişçi ile ev hanımı hasta ve yorgun değil midir?',
    target: 'Aren’t the dentist and the housewife ill and tired?',
    tokens: [
      { text: 'Aren’t' },
      { text: 'the' },
      { text: 'dentist' },
      { text: 'and' },
      { text: 'the' },
      { text: 'housewife' },
      { text: 'ill' },
      { text: 'and' },
      { text: 'tired?' },
    ],
    grammarNote: '34c (Çoğul Olumsuz Soru): "the dentist and the housewife" çoğul özne olduğu için "Aren’t" başa gelir ("ill" = hasta, "tired" = yorgun).',
    category: 'olumsuz-soru',
  },
  {
    id: 'en-l3-34d',
    week: 3,
    tr: 'Evet, sinek ile balık güzel ve incedir.',
    target: 'Yes, the fly and the fish are beautiful and thin.',
    tokens: [
      { text: 'Yes,' },
      { text: 'the' },
      { text: 'fly' },
      { text: 'and' },
      { text: 'the' },
      { text: 'fish' },
      { text: 'are' },
      { text: 'beautiful' },
      { text: 'and' },
      { text: 'thin' },
    ],
    grammarNote: '34d (305 Olumlu Çoğul): "Yes" cümle başında yer alır; iki özne ("the fly and the fish") "and" ile birleştiği için "are" alır.',
    category: 'isim-cumlesi',
  },
  {
    id: 'en-l3-34e',
    week: 3,
    tr: 'Hayır, otobüs uzun ve soğuk değildir.',
    target: 'No, the bus isn’t long and cold.',
    tokens: [
      { text: 'No,' },
      { text: 'the' },
      { text: 'bus' },
      { text: 'isn’t' },
      { text: 'long' },
      { text: 'and' },
      { text: 'cold' },
    ],
    grammarNote: '34e (305 Olumsuz Cümle): "No" başa gelir; otobüs gibi yatay/genel uzunluklar için "tall" değil "long" kullanılır ("No, the bus is not long and cold." da doğrudur).',
    category: 'olumsuz-cumle',
  },
  {
    id: 'en-l3-34f',
    week: 3,
    tr: 'Portakal ile elma kalın ve kötü değildir.',
    target: 'The orange and the apple aren’t thick and bad.',
    tokens: [
      { text: 'The' },
      { text: 'orange' },
      { text: 'and' },
      { text: 'the' },
      { text: 'apple' },
      { text: 'aren’t' },
      { text: 'thick' },
      { text: 'and' },
      { text: 'bad' },
    ],
    grammarNote: '34f (Çoğul Olumsuz): "The orange and the apple" çoğul özne olduğundan "aren’t / are not" alır; sesli harf önünde "the" [zî] okunur.',
    category: 'olumsuz-cumle',
  },
  {
    id: 'en-l3-34g',
    week: 3,
    tr: 'Fırça ile kutu kısa değil mi?',
    target: 'Aren’t the brush and the box short?',
    tokens: [
      { text: 'Aren’t' },
      { text: 'the' },
      { text: 'brush' },
      { text: 'and' },
      { text: 'the' },
      { text: 'box' },
      { text: 'short?' },
    ],
    grammarNote: '34g (Çoğul Olumsuz Soru): "The brush and the box" çoğul özne olduğu için bitişik olumsuz soru "Aren’t" ile başlar.',
    category: 'olumsuz-soru',
  },
  {
    id: 'en-l3-34h',
    week: 3,
    tr: 'Barış iyidir.',
    target: 'The peace is good.',
    tokens: [{ text: 'The' }, { text: 'peace' }, { text: 'is' }, { text: 'good' }],
    grammarNote: '34h (Olumlu Tekrar): Çalışma kağıdı kalıbıyla "The peace is good." (soyut isim olarak "Peace is good." da kullanılır).',
    category: 'isim-cumlesi',
  },
  {
    id: 'en-l3-34i',
    week: 3,
    tr: 'Mühendis ile hemşire ciddi ve üzgün değil midir?',
    target: 'Aren’t the engineer and the nurse serious and sad?',
    tokens: [
      { text: 'Aren’t' },
      { text: 'the' },
      { text: 'engineer' },
      { text: 'and' },
      { text: 'the' },
      { text: 'nurse' },
      { text: 'serious' },
      { text: 'and' },
      { text: 'sad?' },
    ],
    grammarNote: '34i (Çoğul Olumsuz Soru): İki özne ("the engineer and the nurse") çoğul olduğu için olumsuz soru "Aren’t" ile başlar.',
    category: 'olumsuz-soru',
  },
  {
    id: 'en-l3-34j',
    week: 3,
    tr: 'Sınıf hastane değildir.',
    target: 'The class isn’t a hospital.',
    tokens: [
      { text: 'The' },
      { text: 'class' },
      { text: 'isn’t' },
      { text: 'a' },
      { text: 'hospital' },
    ],
    grammarNote: '34j (Olumsuz İsim Yüklemi): Tekil sayılabilir yüklem ("hospital") önüne "a" belirtisizlik eki alır ("The class is not a hospital." da doğrudur).',
    category: 'olumsuz-cumle',
  },
  {
    id: 'en-l3-34l',
    week: 3,
    tr: 'Yumurta ilginç değildir.',
    target: 'The egg isn’t interesting.',
    tokens: [
      { text: 'The' },
      { text: 'egg' },
      { text: 'isn’t' },
      { text: 'interesting' },
    ],
    grammarNote: '34l (Olumsuz Cümle): Sesli harfle başlayan "egg" önünde "the" [zî] okunur; tekil özne "isn’t / is not" alır.',
    category: 'olumsuz-cumle',
  },
  {
    id: 'en-l3-34m',
    week: 3,
    tr: 'Biz yaratıcı değiliz.',
    target: 'We aren’t creative.',
    tokens: [{ text: 'We' }, { text: 'aren’t' }, { text: 'creative' }],
    grammarNote: '34m (Olumsuz Cümle): "We" öznesiyle olumsuz isim cümlesi "We aren’t creative." veya "We are not creative." şeklinde kurulur.',
    category: 'olumsuz-cumle',
  },
  {
    id: 'en-l3-34n',
    week: 3,
    tr: 'Onlar ilginç ve zekidir.',
    target: 'They are interesting and intelligent.',
    tokens: [
      { text: 'They' },
      { text: 'are' },
      { text: 'interesting' },
      { text: 'and' },
      { text: 'intelligent' },
    ],
    grammarNote: '34n (Olumlu Tekrar): "They" çoğul zamiri "are" alır; "interesting" (ilginç) ve "intelligent" (zeki) sıfatları önüne "a" almaz.',
    category: 'isim-cumlesi',
  },
  {
    id: 'en-l3-34o',
    week: 3,
    tr: 'O mühendis mi?',
    target: 'Is he an engineer?',
    tokens: [{ text: 'Is' }, { text: 'he' }, { text: 'an' }, { text: 'engineer?' }],
    grammarNote: '34o (2. Hafta Tekrar — Soru): "engineer" sesli harfle başladığı için önüne "an" alır ("Is she an engineer?" de doğrudur).',
    category: 'soru-cumlesi',
  },
  {
    id: 'en-l3-34p',
    week: 3,
    tr: 'Ben cömert değil miyim?',
    target: 'Am I not generous?',
    tokens: [{ text: 'Am' }, { text: 'I' }, { text: 'not' }, { text: 'generous?' }],
    grammarNote: '34p (Olumsuz Soru — "I" İstisnası): "am + not" için "amn’t" kısaltması yoktur; ayrı yazılışta "Am I not generous?", günlük bitişik konuşmada "Aren’t I generous?" kullanılır.',
    category: 'olumsuz-soru',
  },
  // 3. Hafta · 5. Gün Tercüme Alıştırmaları (35a–35o)
  {
    id: 'en-l3-35a',
    week: 3,
    tr: 'İşçi uzak değil mi?',
    target: 'Isn’t the worker far?',
    tokens: [
      { text: 'Isn’t' },
      { text: 'the' },
      { text: 'worker' },
      { text: 'far?' },
    ],
    grammarNote: '35a (Olumsuz Soru): Tekil özne ("the worker") ile bitişik olumsuz soru "Isn’t" ile başlar ("Is the worker not far?" de doğrudur).',
    category: 'olumsuz-soru',
  },
  {
    id: 'en-l3-35b',
    week: 3,
    tr: 'İtfaiyeci ile dişçi kızgın ve üzgün müdür?',
    target: 'Are the fireman and the dentist angry and sad?',
    tokens: [
      { text: 'Are' },
      { text: 'the' },
      { text: 'fireman' },
      { text: 'and' },
      { text: 'the' },
      { text: 'dentist' },
      { text: 'angry' },
      { text: 'and' },
      { text: 'sad?' },
    ],
    grammarNote: '35b (2. Hafta Tekrar — Çoğul Soru): İki özne ("the fireman and the dentist") "and" ile bağlandığı için soru "Are" ile başlar.',
    category: 'soru-cumlesi',
  },
  {
    id: 'en-l3-35c',
    week: 3,
    tr: 'Evet, sinek ince ve ilginçtir.',
    target: 'Yes, the fly is thin and interesting.',
    tokens: [
      { text: 'Yes,' },
      { text: 'the' },
      { text: 'fly' },
      { text: 'is' },
      { text: 'thin' },
      { text: 'and' },
      { text: 'interesting' },
    ],
    grammarNote: '35c (305 Olumlu Cümle): "Yes" cümle başında yer alır; tekil özne "the fly" yardımcı fiil olarak "is" alır.',
    category: 'isim-cumlesi',
  },
  {
    id: 'en-l3-35d',
    week: 3,
    tr: 'Hayır, şehir temiz ve yakın değildir.',
    target: 'No, the city isn’t clean and near.',
    tokens: [
      { text: 'No,' },
      { text: 'the' },
      { text: 'city' },
      { text: 'isn’t' },
      { text: 'clean' },
      { text: 'and' },
      { text: 'near' },
    ],
    grammarNote: '35d (305 Olumsuz Cümle): "No" başa gelir; tekil özne "the city" olumsuzda "isn’t / is not" alır.',
    category: 'olumsuz-cumle',
  },
  {
    id: 'en-l3-35e',
    week: 3,
    tr: '(Erkek) Kardeş ile (kız) kardeş zengin ve mutlu değildir.',
    target: 'The brother and the sister aren’t rich and happy.',
    tokens: [
      { text: 'The' },
      { text: 'brother' },
      { text: 'and' },
      { text: 'the' },
      { text: 'sister' },
      { text: 'aren’t' },
      { text: 'rich' },
      { text: 'and' },
      { text: 'happy' },
    ],
    grammarNote: '35e (Çoğul Olumsuz): "The brother and the sister" iki özne olduğundan çoğul sayılır ve "aren’t / are not" alır.',
    category: 'olumsuz-cumle',
  },
  {
    id: 'en-l3-35f',
    week: 3,
    tr: 'Sinek ile çiçek kirli değildir.',
    target: 'The fly and the flower aren’t dirty.',
    tokens: [
      { text: 'The' },
      { text: 'fly' },
      { text: 'and' },
      { text: 'the' },
      { text: 'flower' },
      { text: 'aren’t' },
      { text: 'dirty' },
    ],
    grammarNote: '35f (Çoğul Olumsuz): İki özne ("the fly and the flower") çoğul olduğu için olumsuzda "aren’t" kullanılır.',
    category: 'olumsuz-cumle',
  },
  {
    id: 'en-l3-35g',
    week: 3,
    tr: 'Balık kalın ve yaşlı değil midir?',
    target: 'Isn’t the fish thick and old?',
    tokens: [
      { text: 'Isn’t' },
      { text: 'the' },
      { text: 'fish' },
      { text: 'thick' },
      { text: 'and' },
      { text: 'old?' },
    ],
    grammarNote: '35g (Olumsuz Soru): Tekil özne "the fish" ile bitişik olumsuz soru "Isn’t" ile başlar ("thick" = kalın, "old" = yaşlı / eski).',
    category: 'olumsuz-soru',
  },
  {
    id: 'en-l3-35h',
    week: 3,
    tr: 'Kutu, fırça değildir.',
    target: 'The box isn’t a brush.',
    tokens: [
      { text: 'The' },
      { text: 'box' },
      { text: 'isn’t' },
      { text: 'a' },
      { text: 'brush' },
    ],
    grammarNote: '35h (Olumsuz İsim Yüklemi): Sayılabilir tekil isim yüklemi ("brush") önüne belirtisizlik eki "a" alır ("The box is not a brush." da doğrudur).',
    category: 'olumsuz-cumle',
  },
  {
    id: 'en-l3-35i',
    week: 3,
    tr: 'Barış yaratıcıdır.',
    target: 'The peace is creative.',
    tokens: [{ text: 'The' }, { text: 'peace' }, { text: 'is' }, { text: 'creative' }],
    grammarNote: '35i (Olumlu Tekrar): Çalışma kağıdı kalıbıyla "The peace is creative." (soyut isim olarak "Peace is creative." de kullanılır).',
    category: 'isim-cumlesi',
  },
  {
    id: 'en-l3-35j',
    week: 3,
    tr: 'Çocuk ciddi ve utangaçtır.',
    target: 'The child is serious and shy.',
    tokens: [
      { text: 'The' },
      { text: 'child' },
      { text: 'is' },
      { text: 'serious' },
      { text: 'and' },
      { text: 'shy' },
    ],
    grammarNote: '35j (Olumlu Tekrar): Tekil özne "The child" ile "is" kullanılır; sıfatlar ("serious", "shy") önüne "a" almaz.',
    category: 'isim-cumlesi',
  },
  {
    id: 'en-l3-35l',
    week: 3,
    tr: 'Köy fakir ve cömert değil mi?',
    target: 'Isn’t the village poor and generous?',
    tokens: [
      { text: 'Isn’t' },
      { text: 'the' },
      { text: 'village' },
      { text: 'poor' },
      { text: 'and' },
      { text: 'generous?' },
    ],
    grammarNote: '35l (Olumsuz Soru): Tekil özne "the village" ile bitişik olumsuz soru "Isn’t" ile başlar ("generous" = cömert).',
    category: 'olumsuz-soru',
  },
  {
    id: 'en-l3-35n',
    week: 3,
    tr: 'Bahçe ev değildir.',
    target: 'The garden isn’t a house.',
    tokens: [
      { text: 'The' },
      { text: 'garden' },
      { text: 'isn’t' },
      { text: 'a' },
      { text: 'house' },
    ],
    grammarNote: '35n (Olumsuz İsim Yüklemi): Tekil sayılabilir yüklem ("house") önüne "a" alır ("The garden is not a house." da doğrudur).',
    category: 'olumsuz-cumle',
  },
  {
    id: 'en-l3-35o',
    week: 3,
    tr: 'Otobüs ilginç değildir.',
    target: 'The bus isn’t interesting.',
    tokens: [
      { text: 'The' },
      { text: 'bus' },
      { text: 'isn’t' },
      { text: 'interesting' },
    ],
    grammarNote: '35o (Olumsuz Cümle): Tekil özne "The bus" + "isn’t" + sıfat ("interesting" = ilginç; sıfat önüne "an" gelmez).',
    category: 'olumsuz-cumle',
  },
  // 3. Hafta · 6. Gün Tercüme Alıştırmaları (36a–36o)
  {
    id: 'en-l3-36a',
    week: 3,
    tr: 'İşçi, öğretmen değil mi?',
    target: 'Isn’t the worker a teacher?',
    tokens: [
      { text: 'Isn’t' },
      { text: 'the' },
      { text: 'worker' },
      { text: 'a' },
      { text: 'teacher?' },
    ],
    grammarNote: '36a (Olumsuz Soru — Meslek): Tekil özne ("the worker") ile bitişik olumsuz soru "Isn’t" ile başlar; tekil meslek yüklemi ("teacher") önüne "a" alır.',
    category: 'olumsuz-soru',
  },
  {
    id: 'en-l3-36b',
    week: 3,
    tr: 'Balık ile sinek, hasta ve kötü değil mi?',
    target: 'Aren’t the fish and the fly ill and bad?',
    tokens: [
      { text: 'Aren’t' },
      { text: 'the' },
      { text: 'fish' },
      { text: 'and' },
      { text: 'the' },
      { text: 'fly' },
      { text: 'ill' },
      { text: 'and' },
      { text: 'bad?' },
    ],
    grammarNote: '36b (Çoğul Olumsuz Soru): "the fish and the fly" iki özne olduğundan çoğuldur ve olumsuz soru "Aren’t" ile başlar ("ill" = hasta).',
    category: 'olumsuz-soru',
  },
  {
    id: 'en-l3-36c',
    week: 3,
    tr: 'Dişçi ile mühendis, zeki ve utangaç değil mi?',
    target: 'Aren’t the dentist and the engineer intelligent and shy?',
    tokens: [
      { text: 'Aren’t' },
      { text: 'the' },
      { text: 'dentist' },
      { text: 'and' },
      { text: 'the' },
      { text: 'engineer' },
      { text: 'intelligent' },
      { text: 'and' },
      { text: 'shy?' },
    ],
    grammarNote: '36c (Çoğul Olumsuz Soru): İki özne ("the dentist and the engineer") "and" ile bağlandığı için olumsuz soru "Aren’t" ile başlar ("intelligent" = zeki).',
    category: 'olumsuz-soru',
  },
  {
    id: 'en-l3-36d',
    week: 3,
    tr: 'Evet, otobüs soğuk ve uzun.',
    target: 'Yes, the bus is cold and long.',
    tokens: [
      { text: 'Yes,' },
      { text: 'the' },
      { text: 'bus' },
      { text: 'is' },
      { text: 'cold' },
      { text: 'and' },
      { text: 'long' },
    ],
    grammarNote: '36d (305 Olumlu Cümle): "Yes" cümle başında yer alır; otobüs yatay/genel uzunluk olduğu için "tall" yerine "long" kullanılır.',
    category: 'isim-cumlesi',
  },
  {
    id: 'en-l3-36e',
    week: 3,
    tr: 'Hayır, kutu ile fırça iyi değil.',
    target: 'No, the box and the brush aren’t good.',
    tokens: [
      { text: 'No,' },
      { text: 'the' },
      { text: 'box' },
      { text: 'and' },
      { text: 'the' },
      { text: 'brush' },
      { text: 'aren’t' },
      { text: 'good' },
    ],
    grammarNote: '36e (305 Çoğul Olumsuz): "No" başa gelir; iki özne ("the box and the brush") çoğul olduğu için "aren’t / are not" alır.',
    category: 'olumsuz-cumle',
  },
  {
    id: 'en-l3-36f',
    week: 3,
    tr: 'Doktor ile hemşire ince ve kısa değil mi?',
    target: 'Aren’t the doctor and the nurse thin and short?',
    tokens: [
      { text: 'Aren’t' },
      { text: 'the' },
      { text: 'doctor' },
      { text: 'and' },
      { text: 'the' },
      { text: 'nurse' },
      { text: 'thin' },
      { text: 'and' },
      { text: 'short?' },
    ],
    grammarNote: '36f (Çoğul Olumsuz Soru): İki özne ("the doctor and the nurse") çoğuldur; olumsuz soru "Aren’t" ile kurulur.',
    category: 'olumsuz-soru',
  },
  {
    id: 'en-l3-36g',
    week: 3,
    tr: 'Yumurta kalın ve ilginç değil mi?',
    target: 'Isn’t the egg thick and interesting?',
    tokens: [
      { text: 'Isn’t' },
      { text: 'the' },
      { text: 'egg' },
      { text: 'thick' },
      { text: 'and' },
      { text: 'interesting?' },
    ],
    grammarNote: '36g (Olumsuz Soru): Tekil özne "the egg" ile bitişik olumsuz soru "Isn’t" ile başlar ("thick" = kalın, "interesting" = ilginç).',
    category: 'olumsuz-soru',
  },
  {
    id: 'en-l3-36h',
    week: 3,
    tr: 'Barış güzel değil mi?',
    target: 'Isn’t the peace beautiful?',
    tokens: [
      { text: 'Isn’t' },
      { text: 'the' },
      { text: 'peace' },
      { text: 'beautiful?' },
    ],
    grammarNote: '36h (Olumsuz Soru): Çalışma kağıdı kalıbıyla "Isn’t the peace beautiful?" (soyut isim olarak "Isn’t peace beautiful?" de kullanılır).',
    category: 'olumsuz-soru',
  },
  {
    id: 'en-l3-36i',
    week: 3,
    tr: 'Hastane bir sınıf mıdır?',
    target: 'Is the hospital a class?',
    tokens: [
      { text: 'Is' },
      { text: 'the' },
      { text: 'hospital' },
      { text: 'a' },
      { text: 'class?' },
    ],
    grammarNote: '36i (2. Hafta Tekrar — Soru Cümlesi): Tekil özne "the hospital" ile soru "Is" ile başlar; tekil isim yüklemi "class" önüne "a" alır.',
    category: 'soru-cumlesi',
  },
  {
    id: 'en-l3-36j',
    week: 3,
    tr: 'Ev hanımı ciddi ve üzgün değildir.',
    target: 'The housewife isn’t serious and sad.',
    tokens: [
      { text: 'The' },
      { text: 'housewife' },
      { text: 'isn’t' },
      { text: 'serious' },
      { text: 'and' },
      { text: 'sad' },
    ],
    grammarNote: '36j (Olumsuz Cümle): Tekil özne "The housewife" olumsuzda "isn’t / is not" alır; sıfatlar önüne "a" almaz.',
    category: 'olumsuz-cumle',
  },
  {
    id: 'en-l3-36l',
    week: 3,
    tr: 'O mühendis mi?',
    target: 'Is he an engineer?',
    tokens: [
      { text: 'Is' },
      { text: 'he' },
      { text: 'an' },
      { text: 'engineer?' },
    ],
    grammarNote: '36l (2. Hafta Tekrar — Meslek Sorusu): Sesliyle başlayan "engineer" önünde "an" alır ("Is she an engineer?" de doğrudur).',
    category: 'soru-cumlesi',
  },
  {
    id: 'en-l3-36m',
    week: 3,
    tr: 'Öğretmen cömert ve yakışıklı değil mi?',
    target: 'Isn’t the teacher generous and handsome?',
    tokens: [
      { text: 'Isn’t' },
      { text: 'the' },
      { text: 'teacher' },
      { text: 'generous' },
      { text: 'and' },
      { text: 'handsome?' },
    ],
    grammarNote: '36m (Olumsuz Soru): Tekil özne "the teacher" ile bitişik olumsuz soru "Isn’t" ile başlar ("generous" = cömert, "handsome" = yakışıklı).',
    category: 'olumsuz-soru',
  },
  {
    id: 'en-l3-36n',
    week: 3,
    tr: 'Elma ile portakal iyidir.',
    target: 'The apple and the orange are good.',
    tokens: [
      { text: 'The' },
      { text: 'apple' },
      { text: 'and' },
      { text: 'the' },
      { text: 'orange' },
      { text: 'are' },
      { text: 'good' },
    ],
    grammarNote: '36n (Olumlu Tekrar — Çoğul): İki özne ("The apple and the orange") "and" ile bağlandığında çoğul olur ve "are" alır.',
    category: 'isim-cumlesi',
  },
  {
    id: 'en-l3-36o',
    week: 3,
    tr: 'Hemşire yorgun ve yaratıcıdır.',
    target: 'The nurse is tired and creative.',
    tokens: [
      { text: 'The' },
      { text: 'nurse' },
      { text: 'is' },
      { text: 'tired' },
      { text: 'and' },
      { text: 'creative' },
    ],
    grammarNote: '36o (Olumlu Tekrar): Tekil özne "The nurse" ile "is" kullanılır; sıfatlar ("tired" = yorgun, "creative" = yaratıcı) önüne "a" almaz.',
    category: 'isim-cumlesi',
  },
  {
    id: 'en-l3-01',
    week: 3,
    tr: 'Ben tembel değilim.',
    target: 'I am not lazy.',
    tokens: [{ text: 'I' }, { text: 'am' }, { text: 'not' }, { text: 'lazy' }],
    grammarNote: '301–302: Olumsuz isim cümlesinde yardımcı fiilden ("am") hemen sonra "not" gelir.',
    category: 'olumsuz-cumle',
  },
  {
    id: 'en-l3-02',
    week: 3,
    tr: 'Sen genç değilsin.',
    target: 'You are not young.',
    tokens: [{ text: 'You' }, { text: 'are' }, { text: 'not' }, { text: 'young' }],
    grammarNote: '303: "You are" yardımcı fiilinden sonra "not" eklenir ("You aren’t young." da doğrudur).',
    category: 'olumsuz-cumle',
  },
  {
    id: 'en-l3-03',
    week: 3,
    tr: 'O yorgun değildir.',
    target: 'He is not tired.',
    tokens: [{ text: 'He' }, { text: 'is' }, { text: 'not' }, { text: 'tired' }],
    grammarNote: '3. Hafta ("tired" = yorgun): "is not" yerine "isn’t" kısaltması da kullanılır.',
    category: 'olumsuz-cumle',
  },
  {
    id: 'en-l3-04',
    week: 3,
    tr: 'Biz üzgün değiliz.',
    target: 'We are not sad.',
    tokens: [{ text: 'We' }, { text: 'are' }, { text: 'not' }, { text: 'sad' }],
    grammarNote: '3. Hafta ("sad" = üzgün): "We are not / We aren’t".',
    category: 'olumsuz-cumle',
  },
  {
    id: 'en-l3-05',
    week: 3,
    tr: 'Onlar tembel değiller.',
    target: 'They are not lazy.',
    tokens: [{ text: 'They' }, { text: 'are' }, { text: 'not' }, { text: 'lazy' }],
    grammarNote: '301: "They are not / They aren’t lazy."',
    category: 'olumsuz-cumle',
  },
  {
    id: 'en-l3-06',
    week: 3,
    tr: 'Sen genç değil misin? (Ayrı yazılış)',
    target: 'Are you not young?',
    tokens: [{ text: 'Are' }, { text: 'you' }, { text: 'not' }, { text: 'young?' }],
    grammarNote: '304: Soru cümlesinde ayrı yazılırsa "not" özneden sonra gelir ("Are you not ...?").',
    category: 'olumsuz-soru',
  },
  {
    id: 'en-l3-07',
    week: 3,
    tr: 'Sen genç değil misin? (Bitişik yazılış)',
    target: 'Aren’t you young?',
    tokens: [{ text: 'Aren’t' }, { text: 'you' }, { text: 'young?' }],
    grammarNote: '304: "are + not" bitişik yazılırsa ("Aren’t") özneden önce gelir.',
    category: 'olumsuz-soru',
  },
  {
    id: 'en-l3-08',
    week: 3,
    tr: 'O genç değil mi? (Ayrı yazılış)',
    target: 'Is he not young?',
    tokens: [{ text: 'Is' }, { text: 'he' }, { text: 'not' }, { text: 'young?' }],
    grammarNote: '304: Ayrı yazılışta "not" özneden sonra yer alır: "Is he not ...?"',
    category: 'olumsuz-soru',
  },
  {
    id: 'en-l3-09',
    week: 3,
    tr: 'O genç değil mi? (Bitişik yazılış)',
    target: 'Isn’t he young?',
    tokens: [{ text: 'Isn’t' }, { text: 'he' }, { text: 'young?' }],
    grammarNote: '304: Bitişik yazılışta "Isn’t" özneden önce gelir.',
    category: 'olumsuz-soru',
  },
  {
    id: 'en-l3-10',
    week: 3,
    tr: 'O çocuk değil mi?',
    target: 'Isn’t he a child?',
    tokens: [{ text: 'Isn’t' }, { text: 'he' }, { text: 'a' }, { text: 'child?' }],
    grammarNote: '304 alıştırması: "O çocuk değil mi?" → "Isn’t he a child?" / "Is he not a child?"',
    category: 'olumsuz-soru',
  },
  {
    id: 'en-l3-11',
    week: 3,
    tr: 'Sen çocuk değil misin?',
    target: 'Aren’t you a child?',
    tokens: [{ text: 'Aren’t' }, { text: 'you' }, { text: 'a' }, { text: 'child?' }],
    grammarNote: '304 alıştırması: "Sen çocuk değil misin?" → "Aren’t you a child?" / "Are you not a child?"',
    category: 'olumsuz-soru',
  },
  {
    id: 'en-l3-13',
    week: 3,
    tr: 'Evet, ben bir öğretmenim.',
    target: 'Yes, I am a teacher.',
    tokens: [{ text: 'Yes,' }, { text: 'I' }, { text: 'am' }, { text: 'a' }, { text: 'teacher' }],
    grammarNote: '305: "yes" ile "no" kelimeleri cümlelerin başında kullanılır.',
    category: 'isim-cumlesi',
  },
  {
    id: 'en-l3-14',
    week: 3,
    tr: 'Hayır, o bir dişçi değildir.',
    target: 'No, she is not a dentist.',
    tokens: [{ text: 'No,' }, { text: 'she' }, { text: 'is' }, { text: 'not' }, { text: 'a' }, { text: 'dentist' }],
    grammarNote: '3. Hafta ("no, dentist"): "No" cümle başında yer alır.',
    category: 'olumsuz-cumle',
  },
  {
    id: 'en-l3-15',
    week: 3,
    tr: 'İşçi ciddî ve yaratıcıdır.',
    target: 'The worker is serious and creative.',
    tokens: [{ text: 'The' }, { text: 'worker' }, { text: 'is' }, { text: 'serious' }, { text: 'and' }, { text: 'creative' }],
    grammarNote: '3. Hafta kelimeleri: worker (işçi), serious (ciddî), creative (yaratıcı).',
    category: 'baglacli',
  },
  {
    id: 'en-l3-16',
    week: 3,
    tr: 'İtfaiyeci utangaç değildir; o cömerttir.',
    target: 'The fireman is not shy; he is generous.',
    tokens: [{ text: 'The' }, { text: 'fireman' }, { text: 'is' }, { text: 'not' }, { text: 'shy;' }, { text: 'he' }, { text: 'is' }, { text: 'generous' }],
    grammarNote: '3. Hafta kelimeleri: fireman (itfaiyeci), shy (utangaç), generous (cömert).',
    category: 'olumsuz-cumle',
  },
  {
    id: 'en-l3-17',
    week: 3,
    tr: 'Fırça kalın değildir; o incedir.',
    target: 'The brush is not thick; it is thin.',
    tokens: [{ text: 'The' }, { text: 'brush' }, { text: 'is' }, { text: 'not' }, { text: 'thick;' }, { text: 'it' }, { text: 'is' }, { text: 'thin' }],
    grammarNote: '3. Hafta zıt sıfatlar: thick (kalın) ↔ thin (ince); brush (fırça).',
    category: 'olumsuz-cumle',
  },
  {
    id: 'en-l3-18',
    week: 3,
    tr: 'Kutu ve otobüs ilginç değil mi?',
    target: 'Aren’t the box and the bus interesting?',
    tokens: [{ text: 'Aren’t' }, { text: 'the' }, { text: 'box' }, { text: 'and' }, { text: 'the' }, { text: 'bus' }, { text: 'interesting?' }],
    grammarNote: '3. Hafta ("box, bus, interesting"): Çoğul öznede olumsuz soru "Aren’t" ile başlar.',
    category: 'olumsuz-soru',
  },
  {
    id: 'en-l3-19',
    week: 3,
    tr: 'Sinek bir balık değildir.',
    target: 'The fly is not a fish.',
    tokens: [{ text: 'The' }, { text: 'fly' }, { text: 'is' }, { text: 'not' }, { text: 'a' }, { text: 'fish' }],
    grammarNote: '3. Hafta kelimeleri: fly (sinek), fish (balık).',
    category: 'olumsuz-cumle',
  },
  {
    id: 'en-l3-20',
    week: 3,
    tr: 'Yuva (ev) ve barış güzeldir.',
    target: 'Home and peace are beautiful.',
    tokens: [{ text: 'Home' }, { text: 'and' }, { text: 'peace' }, { text: 'are' }, { text: 'beautiful' }],
    grammarNote: '3. Hafta ("home" = yuva anlamında ev, "peace" = barış) + 2. Hafta ("beautiful").',
    category: 'baglacli',
  },
];

export const DR_MAC1_WEEK4_EXERCISES: Lesson1SentenceExercise[] = [
  // Kurallar 401–404: Çoğul eki (-s / -es / -ies) ve İsim vs Sıfat Yüklem
  {
    id: 'en-l4-01',
    week: 4,
    tr: 'Biz öğretmenleriz.',
    target: 'We are teachers.',
    tokens: [{ text: 'We' }, { text: 'are' }, { text: 'teachers' }],
    grammarNote: 'Kural 401: Özne çoğul ("We") olduğunda isim yüklem de "-s" alarak çoğul olur ve "a" düşer.',
    category: 'isim-cumlesi',
  },
  {
    id: 'en-l4-02',
    week: 4,
    tr: 'Kız kardeş öğrencidir.',
    target: 'The sister is a student.',
    tokens: [{ text: 'The' }, { text: 'sister' }, { text: 'is' }, { text: 'a' }, { text: 'student' }],
    grammarNote: 'Kural 404 (Tekil karşılaştırma): Tekil özne + "is" + "a student".',
    category: 'belirtisizlik-eki',
  },
  {
    id: 'en-l4-03',
    week: 4,
    tr: 'Kız kardeşler öğrencidir.',
    target: 'The sisters are students.',
    tokens: [{ text: 'The' }, { text: 'sisters' }, { text: 'are' }, { text: 'students' }],
    grammarNote: 'Kural 404: "öğrenci" isim olduğu için özne çoğulken İngilizcede çoğul ("students") kullanılır.',
    category: 'isim-cumlesi',
  },
  {
    id: 'en-l4-04',
    week: 4,
    tr: 'Kız kardeşler uzundur.',
    target: 'The sisters are tall.',
    tokens: [{ text: 'The' }, { text: 'sisters' }, { text: 'are' }, { text: 'tall' }],
    grammarNote: 'Kural 404: "tall" sıfat olduğu için özne çoğul olsa da tekil kalır ("talls" olmaz).',
    category: 'isim-cumlesi',
  },
  {
    id: 'en-l4-05',
    week: 4,
    tr: 'Erkek kardeşler öğretmendir.',
    target: 'The brothers are teachers.',
    tokens: [{ text: 'The' }, { text: 'brothers' }, { text: 'are' }, { text: 'teachers' }],
    grammarNote: 'Kural 404 Alıştırma: Özne çoğul ("The brothers") → isim yüklem de çoğul ("teachers").',
    category: 'isim-cumlesi',
  },
  {
    id: 'en-l4-06',
    week: 4,
    tr: 'Erkek kardeşler uzaktır.',
    target: 'The brothers are far.',
    tokens: [{ text: 'The' }, { text: 'brothers' }, { text: 'are' }, { text: 'far' }],
    grammarNote: 'Kural 404 Alıştırma: "far" sıfattır; çoğul öznede asla "-s" almaz.',
    category: 'isim-cumlesi',
  },
  {
    id: 'en-l4-07',
    week: 4,
    tr: 'Fırçalar ve kutular temizdir.',
    target: 'The brushes and the boxes are clean.',
    tokens: [
      { text: 'The' },
      { text: 'brushes' },
      { text: 'and' },
      { text: 'the' },
      { text: 'boxes' },
      { text: 'are' },
      { text: 'clean' },
    ],
    grammarNote: 'Kural 402: Sonu sh, x, s, z ile biten kelimeler çoğulda "-es" alır (brush→brushes, box→boxes).',
    category: 'baglacli',
  },
  {
    id: 'en-l4-08',
    week: 4,
    tr: 'Otobüsler yakındır.',
    target: 'The buses are near.',
    tokens: [{ text: 'The' }, { text: 'buses' }, { text: 'are' }, { text: 'near' }],
    grammarNote: 'Kural 402: "bus" sonu "s" ile bittiği için çoğulu "buses" olur.',
    category: 'isim-cumlesi',
  },
  {
    id: 'en-l4-09',
    week: 4,
    tr: 'Şehirler ve ülkeler eskidir.',
    target: 'The cities and the countries are old.',
    tokens: [
      { text: 'The' },
      { text: 'cities' },
      { text: 'and' },
      { text: 'the' },
      { text: 'countries' },
      { text: 'are' },
      { text: 'old' },
    ],
    grammarNote: 'Kural 403: Ünsüz + "y" ile biten kelimelerde "y" → "ie" + "s" olur (city→cities, country→countries).',
    category: 'baglacli',
  },
  {
    id: 'en-l4-10',
    week: 4,
    tr: 'Hikayeler ilginçtir.',
    target: 'The stories are interesting.',
    tokens: [{ text: 'The' }, { text: 'stories' }, { text: 'are' }, { text: 'interesting' }],
    grammarNote: 'Kural 403: "story" → "stories"; "interesting" sıfattır, tekil kalır.',
    category: 'isim-cumlesi',
  },
  // Kurallar 405–408: Belirli/Belirsiz Çoğul, -fe ve Düzensiz Çoğullar
  {
    id: 'en-l4-11',
    week: 4,
    tr: '(Belirli) Çiçekler temizdir.',
    target: 'The flowers are clean.',
    tokens: [{ text: 'The' }, { text: 'flowers' }, { text: 'are' }, { text: 'clean' }],
    grammarNote: 'Kural 406: Çoğul özne belirli ise başına "the" eklenir.',
    category: 'isim-cumlesi',
  },
  {
    id: 'en-l4-12',
    week: 4,
    tr: '(Genel olarak) Çiçekler temizdir.',
    target: 'Flowers are clean.',
    tokens: [{ text: 'Flowers' }, { text: 'are' }, { text: 'clean' }],
    grammarNote: 'Kural 406: Belirsiz/genel çoğul öznede "the" de "a" da kullanılmaz; çoğullar asla "a" almaz.',
    category: 'isim-cumlesi',
  },
  {
    id: 'en-l4-13',
    week: 4,
    tr: '(Belirli) Öğretmenler zekidir.',
    target: 'The teachers are intelligent.',
    tokens: [{ text: 'The' }, { text: 'teachers' }, { text: 'are' }, { text: 'intelligent' }],
    grammarNote: 'Kural 406: Belirli çoğul özne ("The teachers") + "are" + sıfat ("intelligent").',
    category: 'isim-cumlesi',
  },
  {
    id: 'en-l4-14',
    week: 4,
    tr: '(Genel olarak) Öğretmenler zekidir.',
    target: 'Teachers are intelligent.',
    tokens: [{ text: 'Teachers' }, { text: 'are' }, { text: 'intelligent' }],
    grammarNote: 'Kural 406: Genel/belirsiz çoğul özne eksiz ("Teachers") başlar.',
    category: 'isim-cumlesi',
  },
  {
    id: 'en-l4-15',
    week: 4,
    tr: '(Belirli) Çocuklar uzaktır.',
    target: 'The children are far.',
    tokens: [{ text: 'The' }, { text: 'children' }, { text: 'are' }, { text: 'far' }],
    grammarNote: 'Kural 406 & 408: Belirli çoğul ("the") + düzensiz çoğul ("child → children").',
    category: 'isim-cumlesi',
  },
  {
    id: 'en-l4-16',
    week: 4,
    tr: '(Genel olarak) Çocuklar uzaktır.',
    target: 'Children are far.',
    tokens: [{ text: 'Children' }, { text: 'are' }, { text: 'far' }],
    grammarNote: 'Kural 406 & 408: Genel çoğul öznede "the" yok, "a" yok: "Children are far."',
    category: 'isim-cumlesi',
  },
  {
    id: 'en-l4-17',
    week: 4,
    tr: 'Bıçaklar temizdir.',
    target: 'The knives are clean.',
    tokens: [{ text: 'The' }, { text: 'knives' }, { text: 'are' }, { text: 'clean' }],
    grammarNote: 'Kural 407: Sonu "-fe" ile biten kelimelerde "f" harfi "v"ye dönüşür (knife → knives, wife → wives).',
    category: 'isim-cumlesi',
  },
  {
    id: 'en-l4-18',
    week: 4,
    tr: 'Adamlar ve kadınlar doktordur.',
    target: 'The men and the women are doctors.',
    tokens: [
      { text: 'The' },
      { text: 'men' },
      { text: 'and' },
      { text: 'the' },
      { text: 'women' },
      { text: 'are' },
      { text: 'doctors' },
    ],
    grammarNote: 'Kural 408 & 404: Düzensiz çoğullar (man→men, woman→women) + çoğul isim yüklem ("doctors").',
    category: 'baglacli',
  },
  // Kural 409: Dolaylı Tümleç Edatları & 4. Hafta Yeni Kelimeler
  {
    id: 'en-l4-19',
    week: 4,
    tr: 'Kitap arabanın üstünde.',
    target: 'The book is on the car.',
    tokens: [{ text: 'The' }, { text: 'book' }, { text: 'is' }, { text: 'on' }, { text: 'the' }, { text: 'car' }],
    grammarNote: 'Kural 409 Ders Örneği: "on the car" Türkçeye isim tamlamasıyla "arabanın üstünde" diye çevrilir.',
    category: 'isim-cumlesi',
  },
  {
    id: 'en-l4-20',
    week: 4,
    tr: 'Kedi evin içinde. (Kedi evde.)',
    target: 'The cat is in the house.',
    tokens: [{ text: 'The' }, { text: 'cat' }, { text: 'is' }, { text: 'in' }, { text: 'the' }, { text: 'house' }],
    grammarNote: 'Kural 409 Ders Örneği: "in" edatı hem "evin içinde" hem "evde" şeklinde tercüme edilebilir.',
    category: 'isim-cumlesi',
  },
  {
    id: 'en-l4-21',
    week: 4,
    tr: 'Doktor hastanede.',
    target: 'The doctor is in the hospital.',
    tokens: [{ text: 'The' }, { text: 'doctor' }, { text: 'is' }, { text: 'in' }, { text: 'the' }, { text: 'hospital' }],
    grammarNote: 'Kural 409 Alıştırma: "in the hospital" = hastanede / hastanenin içinde.',
    category: 'isim-cumlesi',
  },
  {
    id: 'en-l4-22',
    week: 4,
    tr: 'Kuş arabanın üstünde.',
    target: 'The bird is on the car.',
    tokens: [{ text: 'The' }, { text: 'bird' }, { text: 'is' }, { text: 'on' }, { text: 'the' }, { text: 'car' }],
    grammarNote: 'Kural 409 Alıştırma: bird (kuş) + is + on the car (arabanın üstünde).',
    category: 'isim-cumlesi',
  },
  {
    id: 'en-l4-23',
    week: 4,
    tr: 'Köpek kedinin yanında.',
    target: 'The dog is next to the cat.',
    tokens: [
      { text: 'The' },
      { text: 'dog' },
      { text: 'is' },
      { text: 'next' },
      { text: 'to' },
      { text: 'the' },
      { text: 'cat' },
    ],
    grammarNote: 'Kural 409: "next to" = yanında ("next to the cat" = kedinin yanında).',
    category: 'isim-cumlesi',
  },
  {
    id: 'en-l4-24',
    week: 4,
    tr: 'At evin dışında.',
    target: 'The horse is out of the house.',
    tokens: [
      { text: 'The' },
      { text: 'horse' },
      { text: 'is' },
      { text: 'out' },
      { text: 'of' },
      { text: 'the' },
      { text: 'house' },
    ],
    grammarNote: '4. Hafta Kelimeleri: horse (at), out of the house (evin dışında).',
    category: 'isim-cumlesi',
  },
  {
    id: 'en-l4-25',
    week: 4,
    tr: 'Kalem kitabın altında.',
    target: 'The pen is under the book.',
    tokens: [{ text: 'The' }, { text: 'pen' }, { text: 'is' }, { text: 'under' }, { text: 'the' }, { text: 'book' }],
    grammarNote: '4. Hafta Kelimeleri: pen/pencil (kalem), under the book (kitabın altında).',
    category: 'isim-cumlesi',
  },
  {
    id: 'en-l4-26',
    week: 4,
    tr: 'Kahve kağıdın üzerinde.',
    target: 'The coffee is on the paper.',
    tokens: [{ text: 'The' }, { text: 'coffee' }, { text: 'is' }, { text: 'on' }, { text: 'the' }, { text: 'paper' }],
    grammarNote: '4. Hafta Kelimeleri: coffee (kahve), paper (kağıt), on (üzerinde).',
    category: 'isim-cumlesi',
  },
  {
    id: 'en-l4-27',
    week: 4,
    tr: 'Dosyalar ekranın üzerinde.',
    target: 'The files are on the screen.',
    tokens: [{ text: 'The' }, { text: 'files' }, { text: 'are' }, { text: 'on' }, { text: 'the' }, { text: 'screen' }],
    grammarNote: '4. Hafta Kelimeleri: file → files (dosyalar), screen (ekran).',
    category: 'isim-cumlesi',
  },
  {
    id: 'en-l4-28',
    week: 4,
    tr: 'Öğrenciler üniversitede.',
    target: 'The students are in the university.',
    tokens: [
      { text: 'The' },
      { text: 'students' },
      { text: 'are' },
      { text: 'in' },
      { text: 'the' },
      { text: 'university' },
    ],
    grammarNote: '4. Hafta Kelimeleri: university (üniversite), in (-de / içinde).',
    category: 'isim-cumlesi',
  },
];

export const DR_MAC1_EXERCISES: Lesson1SentenceExercise[] = [
  ...DR_MAC1_WEEK1_EXERCISES,
  ...DR_MAC1_WEEK2_EXERCISES,
  ...DR_MAC1_COMBINED_EXTRA_EXERCISES,
  ...DR_MAC1_WEEK3_EXERCISES,
  ...DR_MAC1_WEEK4_EXERCISES,
];

// =============================================================================
// DR.MAC 2 (ARAPÇA) — 1. DERS KELİMELERİYLE CÜMLE VERİSİ (21/21 TAM KAPSAMA)
// =============================================================================

export const DR_MAC2_NOUNS: ArabicNounItem[] = [
  {
    id: 'beyt',
    indefinite: 'بَيْتٌ',
    indefiniteTranslit: 'beytun',
    definite: 'اَلْبَيْتُ',
    definiteTranslit: 'el-beytu',
    tr: 'ev',
    trDefinite: 'Ev',
  },
  {
    id: 'racul',
    indefinite: 'رَجُلٌ',
    indefiniteTranslit: 'raculun',
    definite: 'اَلرَّجُلُ',
    definiteTranslit: 'er-raculu',
    tr: 'adam',
    trDefinite: 'Adam',
  },
  {
    id: 'tifl',
    indefinite: 'طِفْلٌ',
    indefiniteTranslit: 'tıflun',
    definite: 'اَلطِّفْلُ',
    definiteTranslit: 'et-tıflu',
    tr: 'çocuk',
    trDefinite: 'Çocuk',
  },
  {
    id: 'hubz',
    indefinite: 'خُبْزٌ',
    indefiniteTranslit: 'hubzun',
    definite: 'اَلْخُبْزُ',
    definiteTranslit: 'el-hubzu',
    tr: 'ekmek',
    trDefinite: 'Ekmek',
  },
  {
    id: 'ma',
    indefinite: 'مَاءٌ',
    indefiniteTranslit: "mâ'un",
    definite: 'اَلْمَاءُ',
    definiteTranslit: "el-mâ'u",
    tr: 'su',
    trDefinite: 'Su',
  },
  {
    id: 'hasa',
    indefinite: 'حَسَاءٌ',
    indefiniteTranslit: 'hasâun',
    definite: 'اَلْحَسَاءُ',
    definiteTranslit: 'el-hasâu',
    tr: 'çorba',
    trDefinite: 'Çorba',
  },
  {
    id: 'bahr',
    indefinite: 'بَحْرٌ',
    indefiniteTranslit: 'bahrun',
    definite: 'اَلْبَحْرُ',
    definiteTranslit: 'el-bahru',
    tr: 'deniz',
    trDefinite: 'Deniz',
  },
  {
    id: 'semek',
    indefinite: 'سَمَكٌ',
    indefiniteTranslit: 'semekun',
    definite: 'اَلسَّمَكُ',
    definiteTranslit: 'es-semeku',
    tr: 'balık',
    trDefinite: 'Balık',
  },
  {
    id: 'res',
    indefinite: 'رَأْسٌ',
    indefiniteTranslit: "re'sun",
    definite: 'اَلرَّأْسُ',
    definiteTranslit: "er-re'su",
    tr: 'kafa',
    trDefinite: 'Kafa',
  },
];

export const DR_MAC2_ADJS: ArabicAdjItem[] = [
  { id: 'kebir', word: 'كَبِيرٌ', translit: 'kebîrun', tr: 'büyük', trPredicate: 'büyüktür' },
  { id: 'sagir', word: 'صَغِيرٌ', translit: 'sagîrun', tr: 'küçük', trPredicate: 'küçüktür' },
  { id: 'baid', word: 'بَعِيدٌ', translit: 'baîdun', tr: 'uzak', trPredicate: 'uzaktır' },
  { id: 'seri', word: 'سَرِيعٌ', translit: "serî'un", tr: 'hızlı', trPredicate: 'hızlıdır' },
  { id: 'barid', word: 'بَارِدٌ', translit: 'bâridun', tr: 'soğuk', trPredicate: 'soğuktur' },
  { id: 'harr', word: 'حَارٌّ', translit: 'hârrun', tr: 'sıcak', trPredicate: 'sıcaktır' },
  { id: 'rahis', word: 'رَخِيصٌ', translit: 'rahîsun', tr: 'ucuz', trPredicate: 'ucuzdur' },
  { id: 'gali', word: 'غَالٍ', translit: 'gâlin', tr: 'pahalı', trPredicate: 'pahalıdır' },
  { id: 'kalil', word: 'قَلِيلٌ', translit: 'kalîlun', tr: 'az', trPredicate: 'azdır' },
  { id: 'ebyad', word: 'أَبْيَضُ', translit: 'ebyadu', tr: 'beyaz', trPredicate: 'beyazdır' },
  { id: 'ahmer', word: 'أَحْمَرُ', translit: 'ahmeru', tr: 'kırmızı', trPredicate: 'kırmızıdır' },
];

export type ArabicBuilderPattern = 'isim-cumlesi' | 'iki-sifat' | 'sifat-tamlamasi';

export function buildArabicLesson1Sentence(params: {
  pattern: ArabicBuilderPattern;
  noun: ArabicNounItem;
  adj1: ArabicAdjItem;
  adj2: ArabicAdjItem;
}): { target: string; translit: string; tr: string; grammarNote: string } {
  const { pattern, noun, adj1, adj2 } = params;
  const effectiveAdj2 =
    adj2.id === adj1.id ? DR_MAC2_ADJS.find((a) => a.id !== adj1.id) || adj2 : adj2;

  if (pattern === 'sifat-tamlamasi') {
    const capitalizedAdj = adj1.tr.charAt(0).toLocaleUpperCase('tr-TR') + adj1.tr.slice(1);
    return {
      target: `${noun.indefinite} ${adj1.word}`,
      translit: `${noun.indefiniteTranslit} ${adj1.translit}`,
      tr: `${capitalizedAdj} bir ${noun.tr}`,
      grammarNote:
        'Sıfat Tamlaması: Mevsuf (isim) önce, sıfat sonra gelir ve ikisi de nekre (belirsiz) olur.',
    };
  }
  if (pattern === 'iki-sifat') {
    return {
      target: `${noun.definite} ${adj1.word} وَ${effectiveAdj2.word}`,
      translit: `${noun.definiteTranslit} ${adj1.translit} ve ${effectiveAdj2.translit}`,
      tr: `${noun.trDefinite} ${adj1.tr} ve ${effectiveAdj2.trPredicate}.`,
      grammarNote:
        'İsim Cümlesi: Müpteda marife (الـ), haberler nekre gelir ve "وَ" (ve) ile bağlanır.',
    };
  }
  return {
    target: `${noun.definite} ${adj1.word}`,
    translit: `${noun.definiteTranslit} ${adj1.translit}`,
    tr: `${noun.trDefinite} ${adj1.trPredicate}.`,
    grammarNote:
      'İsim Cümlesi: Müpteda marife (الـ) + Haber nekre → "...-dır / -dir" anlamı verir.',
  };
}

export const DR_MAC2_EXERCISES: Lesson1SentenceExercise[] = [
  {
    id: 'ar-l1-01',
    week: 1,
    tr: 'Ev büyüktür.',
    target: 'اَلْبَيْتُ كَبِيرٌ',
    translit: 'el-beytu kebîrun',
    tokens: [
      { text: 'اَلْبَيْتُ', translit: 'el-beytu' },
      { text: 'كَبِيرٌ', translit: 'kebîrun' },
    ],
    grammarNote: 'İsim Cümlesi: Müpteda marife (الـ), haber nekre gelir.',
    category: 'isim-cumlesi',
  },
  {
    id: 'ar-l1-02',
    week: 1,
    tr: 'Su soğuktur.',
    target: 'اَلْمَاءُ بَارِدٌ',
    translit: "el-mâ'u bâridun",
    tokens: [
      { text: 'اَلْمَاءُ', translit: "el-mâ'u" },
      { text: 'بَارِدٌ', translit: 'bâridun' },
    ],
    grammarNote: '"اَلْمَاءُ" (su) marife müpteda + "بَارِدٌ" (soğuktur) haber.',
    category: 'isim-cumlesi',
  },
  {
    id: 'ar-l1-03',
    week: 1,
    tr: 'Çorba sıcaktır.',
    target: 'اَلْحَسَاءُ حَارٌّ',
    translit: 'el-hasâu hârrun',
    tokens: [
      { text: 'اَلْحَسَاءُ', translit: 'el-hasâu' },
      { text: 'حَارٌّ', translit: 'hârrun' },
    ],
    grammarNote: '"حَارٌّ" (sıcak) zıttı "بَارِدٌ" (soğuk).',
    category: 'isim-cumlesi',
  },
  {
    id: 'ar-l1-04',
    week: 1,
    tr: 'Ekmek ucuzdur.',
    target: 'اَلْخُبْزُ رَخِيصٌ',
    translit: 'el-hubzu rahîsun',
    tokens: [
      { text: 'اَلْخُبْزُ', translit: 'el-hubzu' },
      { text: 'رَخِيصٌ', translit: 'rahîsun' },
    ],
    grammarNote: '"رَخِيصٌ" (ucuz) zıttı "غَالٍ" (pahalı).',
    category: 'isim-cumlesi',
  },
  {
    id: 'ar-l1-05',
    week: 1,
    tr: 'Balık pahalıdır.',
    target: 'اَلسَّمَكُ غَالٍ',
    translit: 'es-semeku gâlin',
    tokens: [
      { text: 'اَلسَّمَكُ', translit: 'es-semeku' },
      { text: 'غَالٍ', translit: 'gâlin' },
    ],
    grammarNote: 'Şemsi harf: "اَلسَّمَكُ" okunurken "es-semeku" şeklinde şeddelenir.',
    category: 'isim-cumlesi',
  },
  {
    id: 'ar-l1-06',
    week: 1,
    tr: 'Çocuk küçüktür.',
    target: 'اَلطِّفْلُ صَغِيرٌ',
    translit: 'et-tıflu sagîrun',
    tokens: [
      { text: 'اَلطِّفْلُ', translit: 'et-tıflu' },
      { text: 'صَغِيرٌ', translit: 'sagîrun' },
    ],
    grammarNote: 'Şemsi harf: "اَلطِّفْلُ" → et-tıflu.',
    category: 'isim-cumlesi',
  },
  {
    id: 'ar-l1-07',
    week: 1,
    tr: 'Adam hızlıdır.',
    target: 'اَلرَّجُلُ سَرِيعٌ',
    translit: "er-raculu serî'un",
    tokens: [
      { text: 'اَلرَّجُلُ', translit: 'er-raculu' },
      { text: 'سَرِيعٌ', translit: "serî'un" },
    ],
    grammarNote: 'Müpteda marife ("اَلرَّجُلُ"), haber nekre ("سَرِيعٌ").',
    category: 'isim-cumlesi',
  },
  {
    id: 'ar-l1-08',
    week: 1,
    tr: 'Deniz uzaktır.',
    target: 'اَلْبَحْرُ بَعِيدٌ',
    translit: 'el-bahru baîdun',
    tokens: [
      { text: 'اَلْبَحْرُ', translit: 'el-bahru' },
      { text: 'بَعِيدٌ', translit: 'baîdun' },
    ],
    grammarNote: 'İsim cümlesi: El-bahru baîdun (Deniz uzaktır).',
    category: 'isim-cumlesi',
  },
  {
    id: 'ar-l1-09',
    week: 1,
    tr: 'Büyük bir ev.',
    target: 'بَيْتٌ كَبِيرٌ',
    translit: 'beytun kebîrun',
    tokens: [
      { text: 'بَيْتٌ', translit: 'beytun' },
      { text: 'كَبِيرٌ', translit: 'kebîrun' },
    ],
    grammarNote: 'Arapçada sıfat tamlamasında önce isim (بَيْتٌ), sonra sıfat (كَبِيرٌ) gelir.',
    category: 'sifat-tamlamasi',
  },
  {
    id: 'ar-l1-10',
    week: 1,
    tr: 'Soğuk bir su.',
    target: 'مَاءٌ بَارِدٌ',
    translit: "mâ'un bâridun",
    tokens: [
      { text: 'مَاءٌ', translit: "mâ'un" },
      { text: 'بَارِدٌ', translit: 'bâridun' },
    ],
    grammarNote: 'İki kelime de tenvinli (nekre) olunca sıfat tamlaması olur.',
    category: 'sifat-tamlamasi',
  },
  {
    id: 'ar-l1-11',
    week: 1,
    tr: 'Sıcak bir çorba.',
    target: 'حَسَاءٌ حَارٌّ',
    translit: 'hasâun hârrun',
    tokens: [
      { text: 'حَسَاءٌ', translit: 'hasâun' },
      { text: 'حَارٌّ', translit: 'hârrun' },
    ],
    grammarNote: 'Mevsuf (حَسَاءٌ) + Sıfat (حَارٌّ).',
    category: 'sifat-tamlamasi',
  },
  {
    id: 'ar-l1-12',
    week: 1,
    tr: 'Kırmızı bir balık.',
    target: 'سَمَكٌ أَحْمَرُ',
    translit: 'semekun ahmeru',
    tokens: [
      { text: 'سَمَكٌ', translit: 'semekun' },
      { text: 'أَحْمَرُ', translit: 'ahmeru' },
    ],
    grammarNote: 'Renk sıfatları (أَحْمَرُ, أَبْيَضُ) gayri munsarif olduğu için tenvin almaz.',
    category: 'sifat-tamlamasi',
  },
  {
    id: 'ar-l1-13',
    week: 1,
    tr: 'Ev beyaz ve büyüktür.',
    target: 'اَلْبَيْتُ أَبْيَضُ وَ كَبِيرٌ',
    translit: 'el-beytu ebyadu ve kebîrun',
    tokens: [
      { text: 'اَلْبَيْتُ', translit: 'el-beytu' },
      { text: 'أَبْيَضُ', translit: 'ebyadu' },
      { text: 'وَ', translit: 've' },
      { text: 'كَبِيرٌ', translit: 'kebîrun' },
    ],
    grammarNote: 'İki haber "وَ" (ve) bağlacıyla birleşir.',
    category: 'baglacli',
  },
  {
    id: 'ar-l1-14',
    week: 1,
    tr: 'Çorba sıcak ve ucuzdur.',
    target: 'اَلْحَسَاءُ حَارٌّ وَ رَخِيصٌ',
    translit: 'el-hasâu hârrun ve rahîsun',
    tokens: [
      { text: 'اَلْحَسَاءُ', translit: 'el-hasâu' },
      { text: 'حَارٌّ', translit: 'hârrun' },
      { text: 'وَ', translit: 've' },
      { text: 'رَخِيصٌ', translit: 'rahîsun' },
    ],
    grammarNote: 'Marife müpteda + iki nekre haber.',
    category: 'baglacli',
  },
  {
    id: 'ar-l1-15',
    week: 1,
    tr: 'Su soğuk ve azdır.',
    target: 'اَلْمَاءُ بَارِدٌ وَ قَلِيلٌ',
    translit: "el-mâ'u bâridun ve kalîlun",
    tokens: [
      { text: 'اَلْمَاءُ', translit: "el-mâ'u" },
      { text: 'بَارِدٌ', translit: 'bâridun' },
      { text: 'وَ', translit: 've' },
      { text: 'قَلِيلٌ', translit: 'kalîlun' },
    ],
    grammarNote: '1. Ders kelimeleriyle günlük doğal cümle.',
    category: 'baglacli',
  },
  {
    id: 'ar-l1-16',
    week: 1,
    tr: 'Deniz büyük ve uzaktır.',
    target: 'اَلْبَحْرُ كَبِيرٌ وَ بَعِيدٌ',
    translit: 'el-bahru kebîrun ve baîdun',
    tokens: [
      { text: 'اَلْبَحْرُ', translit: 'el-bahru' },
      { text: 'كَبِيرٌ', translit: 'kebîrun' },
      { text: 'وَ', translit: 've' },
      { text: 'بَعِيدٌ', translit: 'baîdun' },
    ],
    grammarNote: 'Müpteda marife + iki sıfat haber.',
    category: 'baglacli',
  },
  {
    id: 'ar-l1-17',
    week: 1,
    tr: 'Ekmek sıcak ve ucuzdur.',
    target: 'اَلْخُبْزُ حَارٌّ وَ رَخِيصٌ',
    translit: 'el-hubzu hârrun ve rahîsun',
    tokens: [
      { text: 'اَلْخُبْزُ', translit: 'el-hubzu' },
      { text: 'حَارٌّ', translit: 'hârrun' },
      { text: 'وَ', translit: 've' },
      { text: 'رَخِيصٌ', translit: 'rahîsun' },
    ],
    grammarNote: 'İsim cümlesinde bağlaçlı çift haber.',
    category: 'baglacli',
  },
  {
    id: 'ar-l1-18',
    week: 1,
    tr: 'Hareket berekettir.',
    target: 'أَلْحَرَكَةُ بَرَكَةٌ',
    translit: 'el-hareketu bereke',
    tokens: [
      { text: 'أَلْحَرَكَةُ', translit: 'el-hareketu' },
      { text: 'بَرَكَةٌ', translit: 'bereke' },
    ],
    grammarNote: 'Dr.Mac2 1. Ders kapanış deyimi.',
    category: 'isim-cumlesi',
  },
  {
    id: 'ar-l1-19',
    week: 1,
    tr: 'Kafa büyüktür.',
    target: 'اَلرَّأْسُ كَبِيرٌ',
    translit: "er-re'su kebîrun",
    tokens: [
      { text: 'اَلرَّأْسُ', translit: "er-re'su" },
      { text: 'كَبِيرٌ', translit: 'kebîrun' },
    ],
    grammarNote: '"اَلرَّأْسُ" (kafa) şemsi harfle okunur: er-re\'su.',
    category: 'isim-cumlesi',
  },
];

// =============================================================================
// DR.MAC 2 (ARAPÇA) — 3. HAFTA: SORU EDATLARI (أدوات الاستفهام) VE LEYSE (301–308)
// =============================================================================

export const DR_MAC2_WEEK3_EXERCISES: Lesson1SentenceExercise[] = [
  {
    id: 'ar-l3-01',
    week: 3,
    tr: 'Kim büyüktür?',
    target: 'مَنْ كَبِيرٌ؟',
    translit: 'men kebîrun?',
    tokens: [
      { text: 'مَنْ', translit: 'men' },
      { text: 'كَبِيرٌ؟', translit: 'kebîrun?' },
    ],
    grammarNote: '301: "büyük" kelimesi yüklem olduğu için elif-lam takısı almaz.',
    category: 'soru-cumlesi',
  },
  {
    id: 'ar-l3-02',
    week: 3,
    tr: 'Büyük kimdir?',
    target: 'مَنِ الْكَبِيرُ؟',
    translit: 'meni’l-kebîru?',
    tokens: [
      { text: 'مَنِ', translit: 'meni' },
      { text: 'الْكَبِيرُ؟', translit: 'el-kebîru?' },
    ],
    grammarNote: '301: "Büyük" kelimesi özne olduğu için elif-lam takısı alır.',
    category: 'soru-cumlesi',
  },
  {
    id: 'ar-l3-03',
    week: 3,
    tr: 'Ev büyük müdür?',
    target: 'هَلِ الْبَيْتُ كَبِيرٌ؟',
    translit: 'heli’l-beytu kebîrun?',
    tokens: [
      { text: 'هَلِ', translit: 'heli' },
      { text: 'الْبَيْتُ', translit: 'el-beytu' },
      { text: 'كَبِيرٌ؟', translit: 'kebîrun?' },
    ],
    grammarNote: '301–308: Düz isim cümlesinin başına "هَلْ" getirilerek soru yapılır.',
    category: 'soru-cumlesi',
  },
  {
    id: 'ar-l3-04',
    week: 3,
    tr: 'Evet, ev büyüktür.',
    target: 'نَعَمْ، الْبَيْتُ كَبِيرٌ',
    translit: 'neam, el-beytu kebîrun',
    tokens: [
      { text: 'نَعَمْ،', translit: 'neam,' },
      { text: 'الْبَيْتُ', translit: 'el-beytu' },
      { text: 'كَبِيرٌ', translit: 'kebîrun' },
    ],
    grammarNote: '3. Hafta olumlu cevap: "نَعَمْ" (evet) cümle başında gelir.',
    category: 'isim-cumlesi',
  },
  {
    id: 'ar-l3-05',
    week: 3,
    tr: 'Hayır, ev büyük değildir.',
    target: 'لَا، الْبَيْتُ لَيْسَ كَبِيرًا',
    translit: 'lâ, el-beytu leyse kebîran',
    tokens: [
      { text: 'لَا،', translit: 'lâ,' },
      { text: 'الْبَيْتُ', translit: 'el-beytu' },
      { text: 'لَيْسَ', translit: 'leyse' },
      { text: 'كَبِيرًا', translit: 'kebîran' },
    ],
    grammarNote: '307: "لَا" (hayır) ve "لَيْسَ" (değil) ile olumsuz isim cümlesi.',
    category: 'olumsuz-cumle',
  },
  {
    id: 'ar-l3-06',
    week: 3,
    tr: 'Kim küçüktür?',
    target: 'مَنْ صَغِيرٌ؟',
    translit: 'men sagîrun?',
    tokens: [
      { text: 'مَنْ', translit: 'men' },
      { text: 'صَغِيرٌ؟', translit: 'sagîrun?' },
    ],
    grammarNote: '301: "küçük" yüklem olduğu için elif-lamsız gelir.',
    category: 'soru-cumlesi',
  },
  {
    id: 'ar-l3-07',
    week: 3,
    tr: 'Su soğuk mu?',
    target: 'هَلِ الْمَاءُ بَارِدٌ؟',
    translit: 'heli’l-mâu bâridun?',
    tokens: [
      { text: 'هَلِ', translit: 'heli' },
      { text: 'الْمَاءُ', translit: 'el-mâu' },
      { text: 'بَارِدٌ؟', translit: 'bâridun?' },
    ],
    grammarNote: '301 Alıştırma: "اَلْمَاءُ بَارِدٌ" başına "هَلْ" getirilerek soru olur.',
    category: 'soru-cumlesi',
  },
  {
    id: 'ar-l3-08',
    week: 3,
    tr: 'Balık nasıldır?',
    target: 'كَيْفَ السَّمَكُ؟',
    translit: 'keyfe’s-semeku?',
    tokens: [
      { text: 'كَيْفَ', translit: 'keyfe' },
      { text: 'السَّمَكُ؟', translit: 'es-semeku?' },
    ],
    grammarNote: '301 Alıştırma: "السَّمَكُ" özne olduğu için elif-lamlı gelir.',
    category: 'soru-cumlesi',
  },
  {
    id: 'ar-l3-09',
    week: 3,
    tr: 'Küçük çocuk nerededir?',
    target: 'أَيْنَ الطِّفْلُ الصَّغِيرُ؟',
    translit: 'eyne’t-tıflu’s-sagîru?',
    tokens: [
      { text: 'أَيْنَ', translit: 'eyne' },
      { text: 'الطِّفْلُ', translit: 'et-tıflu' },
      { text: 'الصَّغِيرُ؟', translit: 'es-sagîru?' },
    ],
    grammarNote: '302 Alıştırma: Özne olan sıfat tamlaması elif-lamlı gelir.',
    category: 'soru-cumlesi',
  },
  {
    id: 'ar-l3-10',
    week: 3,
    tr: 'Kırmızı balık nerededir?',
    target: 'أَيْنَ السَّمَكُ الْأَحْمَرُ؟',
    translit: 'eyne’s-semeku’l-ahmeru?',
    tokens: [
      { text: 'أَيْنَ', translit: 'eyne' },
      { text: 'السَّمَكُ', translit: 'es-semeku' },
      { text: 'الْأَحْمَرُ؟', translit: 'el-ahmeru?' },
    ],
    grammarNote: '302: "kırmızı balık" özne olduğu için elif-lam takılı gelir.',
    category: 'soru-cumlesi',
  },
  {
    id: 'ar-l3-11',
    week: 3,
    tr: 'Çocuğun kalemi beyaz mıdır?',
    target: 'هَلْ قَلَمُ الطِّفْلِ أَبْيَضُ؟',
    translit: 'hel kalemu’t-tıfli ebyadu?',
    tokens: [
      { text: 'هَلْ', translit: 'hel' },
      { text: 'قَلَمُ', translit: 'kalemu' },
      { text: 'الطِّفْلِ', translit: 'et-tıfli' },
      { text: 'أَبْيَضُ؟', translit: 'ebyadu?' },
    ],
    grammarNote: '302: İsim tamlamalı cümlenin başına "هَلْ" getirilir.',
    category: 'soru-cumlesi',
  },
  {
    id: 'ar-l3-12',
    week: 3,
    tr: 'Kaç öğrenci uzaktır?',
    target: 'كَمْ طَالِبٌ بَعِيدٌ؟',
    translit: 'kem tâlibun baîdun?',
    tokens: [
      { text: 'كَمْ', translit: 'kem' },
      { text: 'طَالِبٌ', translit: 'tâlibun' },
      { text: 'بَعِيدٌ؟', translit: 'baîdun?' },
    ],
    grammarNote: '303: "كَمْ" edatından sonra mübteda bile olsa kelime belirsiz (nekre) gelir.',
    category: 'soru-cumlesi',
  },
  {
    id: 'ar-l3-13',
    week: 3,
    tr: 'Saat kaçtır?',
    target: 'كَمِ السَّاعَةُ؟',
    translit: 'kemi’s-sâatu?',
    tokens: [
      { text: 'كَمِ', translit: 'kemi' },
      { text: 'السَّاعَةُ؟', translit: 'es-sâatu?' },
    ],
    grammarNote: '303: "كَمْ سَاعَةً؟" (kaç adet saat?) ↔ "كَمِ السَّاعَةُ؟" (saat kaçtır?).',
    category: 'soru-cumlesi',
  },
  {
    id: 'ar-l3-14',
    week: 3,
    tr: 'Hangi öğrenci hızlıdır?',
    target: 'أَيُّ تِلْمِيذٍ سَرِيعٌ؟',
    translit: 'eyyu tilmîzin serîun?',
    tokens: [
      { text: 'أَيُّ', translit: 'eyyu' },
      { text: 'تِلْمِيذٍ', translit: 'tilmîzin' },
      { text: 'سَرِيعٌ؟', translit: 'serîun?' },
    ],
    grammarNote: '305: "أَيُّ" sonrası elif-lamsız gelirse "hangi" anlamı verir.',
    category: 'soru-cumlesi',
  },
  {
    id: 'ar-l3-15',
    week: 3,
    tr: 'Denizin hangi kısmı?',
    target: 'أَيُّ الْبَحْرِ؟',
    translit: 'eyyu’l-bahri?',
    tokens: [
      { text: 'أَيُّ', translit: 'eyyu' },
      { text: 'الْبَحْرِ؟', translit: 'el-bahri?' },
    ],
    grammarNote: '306: "أَيُّ" sonrası tekil + elif-lamlı gelirse "hangi kısmı / bölümü / türü" anlamı verir.',
    category: 'soru-cumlesi',
  },
  {
    id: 'ar-l3-16',
    week: 3,
    tr: 'Öğrenci hızlı değildir (leyse başta).',
    target: 'لَيْسَ الطَّالِبُ سَرِيعًا',
    translit: 'leyse’t-tâlibu serîan',
    tokens: [
      { text: 'لَيْسَ', translit: 'leyse' },
      { text: 'الطَّالِبُ', translit: 'et-tâlibu' },
      { text: 'سَرِيعًا', translit: 'serîan' },
    ],
    grammarNote: '307: "لَيْسَ" özneden önce gelebilir.',
    category: 'olumsuz-cumle',
  },
  {
    id: 'ar-l3-17',
    week: 3,
    tr: 'Öğrenci hızlı değildir (leyse özneden sonra).',
    target: 'الطَّالِبُ لَيْسَ سَرِيعًا',
    translit: 'et-tâlibu leyse serîan',
    tokens: [
      { text: 'الطَّالِبُ', translit: 'et-tâlibu' },
      { text: 'لَيْسَ', translit: 'leyse' },
      { text: 'سَرِيعًا', translit: 'serîan' },
    ],
    grammarNote: '307: "لَيْسَ" özneden sonra (yüklemden önce) de gelebilir.',
    category: 'olumsuz-cumle',
  },
  {
    id: 'ar-l3-18',
    week: 3,
    tr: 'Ekmek soğuk değildir.',
    target: 'لَيْسَ الْخُبْزُ بَارِدًا',
    translit: 'leyse’l-hubzu bâridan',
    tokens: [
      { text: 'لَيْسَ', translit: 'leyse' },
      { text: 'الْخُبْزُ', translit: 'el-hubzu' },
      { text: 'بَارِدًا', translit: 'bâridan' },
    ],
    grammarNote: '307 Alıştırma: "الْخُبْزُ لَيْسَ بَارِدًا" şeklinde de kurulabilir.',
    category: 'olumsuz-cumle',
  },
  {
    id: 'ar-l3-19',
    week: 3,
    tr: 'Sen yeni misin?',
    target: 'هَلْ أَنْتَ جَدِيدٌ؟',
    translit: 'hel ente cedîdun?',
    tokens: [
      { text: 'هَلْ', translit: 'hel' },
      { text: 'أَنْتَ', translit: 'ente' },
      { text: 'جَدِيدٌ؟', translit: 'cedîdun?' },
    ],
    grammarNote: '308: "أَأَنْتَ جَدِيدٌ؟" biçiminde "أَ" bitişik yazılarak da sorulabilir.',
    category: 'soru-cumlesi',
  },
];

// =============================================================================
// DR.MAC 2 (ARAPÇA) — 2. HAFTA: İSİM TAMLAMASI & 2. DERS KELİMELERİ
// =============================================================================

export const DR_MAC2_WEEK2_EXERCISES: Lesson1SentenceExercise[] = [
  {
    id: 'ar-l2-01',
    week: 2,
    tr: 'Yalanın ipi kısadır.',
    target: 'حَبْلُ الْكَذِبِ قَصِيرٌ',
    translit: "hablü'l-kezibi kasîrun",
    tokens: [
      { text: 'حَبْلُ', translit: 'hablü' },
      { text: 'الْكَذِبِ', translit: 'el-kezibi' },
      { text: 'قَصِيرٌ', translit: 'kasîrun' },
    ],
    grammarNote: '2. Hafta deyimi: Muzaf ("حَبْلُ") elif-lamsız, Muzafun İleyh ("الْكَذِبِ") esreli gelir.',
    category: 'isim-cumlesi',
  },
  {
    id: 'ar-l2-02',
    week: 2,
    tr: 'Okulun bahçesi güzeldir.',
    target: 'حَدِيقَةُ الْمَدْرَسَةِ جَمِيلَةٌ',
    translit: "hadîkatu'l-medreseti cemîletun",
    tokens: [
      { text: 'حَدِيقَةُ', translit: 'hadîkatu' },
      { text: 'الْمَدْرَسَةِ', translit: 'el-medreseti' },
      { text: 'جَمِيلَةٌ', translit: 'cemîletun' },
    ],
    grammarNote: '201–202: İsim tamlaması özne olduğunda tüm terkip belirli sayılır; haber nekre gelir.',
    category: 'isim-cumlesi',
  },
  {
    id: 'ar-l2-03',
    week: 2,
    tr: 'Bahçenin ağacı uzundur.',
    target: 'شَجَرَةُ الْحَدِيقَةِ طَوِيلَةٌ',
    translit: "şeceratu'l-hadîkati tavîletun",
    tokens: [
      { text: 'شَجَرَةُ', translit: 'şeceratu' },
      { text: 'الْحَدِيقَةِ', translit: 'el-hadîkati' },
      { text: 'طَوِيلَةٌ', translit: 'tavîletun' },
    ],
    grammarNote: '2. Hafta kelimeleri: شَجَرَة (ağaç) + حَدِيقَة (bahçe) + طَوِيل (uzun).',
    category: 'isim-cumlesi',
  },
  {
    id: 'ar-l2-04',
    week: 2,
    tr: 'Üniversitenin öğretmeni uzundur.',
    target: 'مُعَلِّمُ الْجَامِعَةِ طَوِيلٌ',
    translit: "mu'allimu'l-câmiati tavîlun",
    tokens: [
      { text: 'مُعَلِّمُ', translit: "mu'allimu" },
      { text: 'الْجَامِعَةِ', translit: 'el-câmiati' },
      { text: 'طَوِيلٌ', translit: 'tavîlun' },
    ],
    grammarNote: 'Muzaf ("مُعَلِّمُ") elif-lam ve tenvin almaz; Muzafun İleyh ("الْجَامِعَةِ") mecrurdur.',
    category: 'isim-cumlesi',
  },
  {
    id: 'ar-l2-05',
    week: 2,
    tr: 'Fakültenin mühendisi',
    target: 'مُهَنْدِسُ الْكُلِّيَّةِ',
    translit: "mühendisu'l-külliyyeti",
    tokens: [
      { text: 'مُهَنْدِسُ', translit: 'mühendisu' },
      { text: 'الْكُلِّيَّةِ', translit: 'el-külliyyeti' },
    ],
    grammarNote: '201: İsim tamlamasında önce tamlanan (Muzaf), sonra tamlayan (Muzafun İleyh) gelir.',
    category: 'sifat-tamlamasi',
  },
  {
    id: 'ar-l2-06',
    week: 2,
    tr: 'Bahçenin çiçeği güzeldir.',
    target: 'زَهْرَةُ الْحَدِيقَةِ جَمِيلَةٌ',
    translit: "zehratu'l-hadîkati cemîletun",
    tokens: [
      { text: 'زَهْرَةُ', translit: 'zehratu' },
      { text: 'الْحَدِيقَةِ', translit: 'el-hadîkati' },
      { text: 'جَمِيلَةٌ', translit: 'cemîletun' },
    ],
    grammarNote: '2. Hafta kelimeleri: زَهْرَة (çiçek), حَدِيقَة (bahçe, park), جَمِيل (güzel).',
    category: 'isim-cumlesi',
  },
  {
    id: 'ar-l2-07',
    week: 2,
    tr: 'Okul güzel ve büyüktür.',
    target: 'اَلْمَدْرَسَةُ جَمِيلَةٌ وَ كَبِيرَةٌ',
    translit: 'el-medresetu cemîletun ve kebîratun',
    tokens: [
      { text: 'اَلْمَدْرَسَةُ', translit: 'el-medresetu' },
      { text: 'جَمِيلَةٌ', translit: 'cemîletun' },
      { text: 'وَ', translit: 've' },
      { text: 'كَبِيرَةٌ', translit: 'kebîratun' },
    ],
    grammarNote: '"مَدْرَسَة" müennes (ة) olduğu için sıfatları da müennes gelir.',
    category: 'baglacli',
  },
  {
    id: 'ar-l2-08',
    week: 2,
    tr: 'Adam kötü değildir, adam güzeldir.',
    target: 'اَلرَّجُلُ لَيْسَ سَيِّئًا',
    translit: "er-raculu leyse seyyi'en",
    tokens: [
      { text: 'اَلرَّجُلُ', translit: 'er-raculu' },
      { text: 'لَيْسَ', translit: 'leyse' },
      { text: 'سَيِّئًا', translit: "seyyi'en" },
    ],
    grammarNote: '2. Hafta zıt çifti: جَمِيل (güzel) ↔ سَيِّئ (kötü).',
    category: 'olumsuz-cumle',
  },
];

// =============================================================================
// DR.MAC 2 (ARAPÇA) — 4. HAFTA: MAZİ FİİL ÇEKİMİ VE YER-YÖN EDATLARI (409–410)
// =============================================================================

export const DR_MAC2_WEEK4_EXERCISES: Lesson1SentenceExercise[] = [
  {
    id: 'ar-l4-01',
    week: 4,
    tr: 'Öğretmene sordum.',
    target: 'سَأَلْتُ الْأُسْتَاذَ',
    translit: "se'eltu'l-ustâze",
    tokens: [
      { text: 'سَأَلْتُ', translit: "se'eltu" },
      { text: 'الْأُسْتَاذَ', translit: 'el-ustâze' },
    ],
    grammarNote: '410: "سَأَلَ" fiili doğrudan nesne alır; "سَأَلْتُ إِلَى الْأُسْتَاذِ" DENMEZ!',
    category: 'isim-cumlesi',
  },
  {
    id: 'ar-l4-02',
    week: 4,
    tr: 'Çocuk okula gitti.',
    target: 'ذَهَبَ الطِّفْلُ إِلَى الْمَدْرَسَةِ',
    translit: "zehebe't-tıflu ile'l-medreseti",
    tokens: [
      { text: 'ذَهَبَ', translit: 'zehebe' },
      { text: 'الطِّفْلُ', translit: 'et-tıflu' },
      { text: 'إِلَى', translit: 'ilâ' },
      { text: 'الْمَدْرَسَةِ', translit: 'el-medreseti' },
    ],
    grammarNote: '4. Hafta: ذَهَبَ (gitti) + إِلَى (-e, -a) kendisinden sonraki ismi esreler.',
    category: 'isim-cumlesi',
  },
  {
    id: 'ar-l4-03',
    week: 4,
    tr: 'Adam kapıyı açtı.',
    target: 'فَتَحَ الرَّجُلُ الْبَابَ',
    translit: "feteha'r-raculu'l-bâbe",
    tokens: [
      { text: 'فَتَحَ', translit: 'feteha' },
      { text: 'الرَّجُلُ', translit: 'er-raculu' },
      { text: 'الْبَابَ', translit: 'el-bâbe' },
    ],
    grammarNote: '4. Hafta mazi fiil: فَتَحَ (açtı) + özne + nesne.',
    category: 'isim-cumlesi',
  },
  {
    id: 'ar-l4-04',
    week: 4,
    tr: 'Öğrenci dersi yazdı.',
    target: 'كَتَبَ الطَّالِبُ الدَّرْسَ',
    translit: "ketebe't-tâlibu'd-derse",
    tokens: [
      { text: 'كَتَبَ', translit: 'ketebe' },
      { text: 'الطَّالِبُ', translit: 'et-tâlibu' },
      { text: 'الدَّرْسَ', translit: 'ed-derse' },
    ],
    grammarNote: '4. Hafta mazi fiil: كَتَبَ (yazdı).',
    category: 'isim-cumlesi',
  },
  {
    id: 'ar-l4-05',
    week: 4,
    tr: 'Adam soğuk suyu içti.',
    target: 'شَرِبَ الرَّجُلُ الْمَاءَ الْبَارِدَ',
    translit: "şeribe'r-raculu'l-mâe'l-bâride",
    tokens: [
      { text: 'شَرِبَ', translit: 'şeribe' },
      { text: 'الرَّجُلُ', translit: 'er-raculu' },
      { text: 'الْمَاءَ', translit: 'el-mâe' },
      { text: 'الْبَارِدَ', translit: 'el-bâride' },
    ],
    grammarNote: '4. Hafta mazi fiil: شَرِبَ (içti) + sıfat tamlaması nesne.',
    category: 'isim-cumlesi',
  },
  {
    id: 'ar-l4-06',
    week: 4,
    tr: 'Çocuk evin içindedir.',
    target: 'اَلطِّفْلُ فِي الْبَيْتِ',
    translit: "et-tıflu fi'l-beyti",
    tokens: [
      { text: 'اَلطِّفْلُ', translit: 'et-tıflu' },
      { text: 'فِي', translit: 'fî' },
      { text: 'الْبَيْتِ', translit: 'el-beyti' },
    ],
    grammarNote: '4. Hafta harf-i cer: فِي = (için)de; sonraki isim mecrur (esreli) olur.',
    category: 'isim-cumlesi',
  },
  {
    id: 'ar-l4-07',
    week: 4,
    tr: 'Evden okula gittim.',
    target: 'ذَهَبْتُ مِنَ الْبَيْتِ إِلَى الْمَدْرَسَةِ',
    translit: "zehebtu mine'l-beyti ile'l-medreseti",
    tokens: [
      { text: 'ذَهَبْتُ', translit: 'zehebtu' },
      { text: 'مِنَ', translit: 'mine' },
      { text: 'الْبَيْتِ', translit: 'el-beyti' },
      { text: 'إِلَى', translit: 'ilâ' },
      { text: 'الْمَدْرَسَةِ', translit: 'el-medreseti' },
    ],
    grammarNote: 'مِنْ maddi şeyler/mekânlar için "-den, -dan"; إِلَى "-e, -a".',
    category: 'isim-cumlesi',
  },
  {
    id: 'ar-l4-08',
    week: 4,
    tr: 'Çocuk ağacın altındadır.',
    target: 'اَلطِّفْلُ تَحْتَ الشَّجَرَةِ',
    translit: "et-tıflu tahte'ş-şecerati",
    tokens: [
      { text: 'اَلطِّفْلُ', translit: 'et-tıflu' },
      { text: 'تَحْتَ', translit: 'tahte' },
      { text: 'الشَّجَرَةِ', translit: 'eş-şecerati' },
    ],
    grammarNote: 'Yer-yön edatı: تَحْتَ (alt) ↔ عَلَى / فَوْقَ (üst, üzeri).',
    category: 'isim-cumlesi',
  },
  {
    id: 'ar-l4-09',
    week: 4,
    tr: 'Ekmek masanın üzerindedir.',
    target: 'اَلْخُبْزُ عَلَى الطَّاوِلَةِ',
    translit: "el-hubzu ale't-tâvileti",
    tokens: [
      { text: 'اَلْخُبْزُ', translit: 'el-hubzu' },
      { text: 'عَلَى', translit: 'alâ' },
      { text: 'الطَّاوِلَةِ', translit: 'et-tâvileti' },
    ],
    grammarNote: '409: "عَلَى" ile "فَوْقَ" üstünde, üzerinde demektir; şimdilik birbirinin yerine kullanılabilir.',
    category: 'isim-cumlesi',
  },
  {
    id: 'ar-l4-10',
    week: 4,
    tr: 'Bahçe okulun önündedir.',
    target: 'اَلْحَدِيقَةُ أَمَامَ الْمَدْرَسَةِ',
    translit: "el-hadîkatu emâme'l-medreseti",
    tokens: [
      { text: 'اَلْحَدِيقَةُ', translit: 'el-hadîkatu' },
      { text: 'أَمَامَ', translit: 'emâme' },
      { text: 'الْمَدْرَسَةِ', translit: 'el-medreseti' },
    ],
    grammarNote: 'Yer-yön edatı: أَمَامَ (ön) ↔ خَلْفَ (arka).',
    category: 'isim-cumlesi',
  },
  {
    id: 'ar-l4-11',
    week: 4,
    tr: 'Deniz evin arkasındadır.',
    target: 'اَلْبَحْرُ خَلْفَ الْبَيْتِ',
    translit: "el-bahru halfe'l-beyti",
    tokens: [
      { text: 'اَلْبَحْرُ', translit: 'el-bahru' },
      { text: 'خَلْفَ', translit: 'halfe' },
      { text: 'الْبَيْتِ', translit: 'el-beyti' },
    ],
    grammarNote: 'Yer-yön edatı: خَلْفَ (arka) kendisinden sonraki ismi esreler.',
    category: 'isim-cumlesi',
  },
  {
    id: 'ar-l4-12',
    week: 4,
    tr: 'Mühendis ağacı gördü.',
    target: 'رَأَى الْمُهَنْدِسُ الشَّجَرَةَ',
    translit: "raâ'l-mühendisu'ş-şecerate",
    tokens: [
      { text: 'رَأَى', translit: 'raâ' },
      { text: 'الْمُهَنْدِسُ', translit: 'el-mühendisu' },
      { text: 'الشَّجَرَةَ', translit: 'eş-şecerate' },
    ],
    grammarNote: '4. Hafta mazi fiiller: رَأَى (gördü), سَمِعَ (duydu), سَقَطَ (düştü), سَمَحَ (izin verdi), كَتَمَ (gizledi).',
    category: 'isim-cumlesi',
  },
];

export const DR_MAC2_ALL_EXERCISES: Lesson1SentenceExercise[] = [
  ...DR_MAC2_EXERCISES,
  ...DR_MAC2_WEEK2_EXERCISES,
  ...DR_MAC2_WEEK3_EXERCISES,
  ...DR_MAC2_WEEK4_EXERCISES,
];

export function getLessonExercises(
  variant: DrMacDeckVariant,
  scope: SentenceWeekScope = 'hafta-1'
): Lesson1SentenceExercise[] {
  if (variant === 'dr-mac-2') {
    if (scope === 'hafta-1') return DR_MAC2_EXERCISES;
    if (scope === 'hafta-2') return DR_MAC2_WEEK2_EXERCISES;
    if (scope === 'hafta-3') return DR_MAC2_WEEK3_EXERCISES;
    if (scope === 'hafta-4') return DR_MAC2_WEEK4_EXERCISES;
    if (scope === 'kumulatif-1-2') {
      return [...DR_MAC2_EXERCISES, ...DR_MAC2_WEEK2_EXERCISES];
    }
    if (scope === 'kumulatif-1-3') {
      return [
        ...DR_MAC2_EXERCISES,
        ...DR_MAC2_WEEK2_EXERCISES,
        ...DR_MAC2_WEEK3_EXERCISES,
      ];
    }
    return DR_MAC2_ALL_EXERCISES;
  }
  if (scope === 'hafta-1') return DR_MAC1_WEEK1_EXERCISES;
  if (scope === 'hafta-2') return DR_MAC1_WEEK2_EXERCISES;
  if (scope === 'hafta-3') return DR_MAC1_WEEK3_EXERCISES;
  if (scope === 'hafta-4') return DR_MAC1_WEEK4_EXERCISES;
  if (scope === 'kumulatif-1-2') {
    return [
      ...DR_MAC1_WEEK1_EXERCISES,
      ...DR_MAC1_WEEK2_EXERCISES,
      ...DR_MAC1_COMBINED_EXTRA_EXERCISES,
    ];
  }
  if (scope === 'kumulatif-1-3') {
    return [
      ...DR_MAC1_WEEK1_EXERCISES,
      ...DR_MAC1_WEEK2_EXERCISES,
      ...DR_MAC1_COMBINED_EXTRA_EXERCISES,
      ...DR_MAC1_WEEK3_EXERCISES,
    ];
  }
  return DR_MAC1_EXERCISES;
}

export function getLesson1Exercises(variant: DrMacDeckVariant): Lesson1SentenceExercise[] {
  return getLessonExercises(variant, 'hafta-1');
}

export interface SentenceDayGroup {
  id: string;
  label: string;
  shortLabel: string;
  exercises: Lesson1SentenceExercise[];
}

function splitIntoEqualDays(items: Lesson1SentenceExercise[], dayCount: number): SentenceDayGroup[] {
  if (items.length === 0) return [];
  const count = Math.max(1, Math.min(dayCount, items.length));
  const chunkSize = Math.ceil(items.length / count);
  const groups: SentenceDayGroup[] = [];
  for (let i = 0; i < count; i++) {
    const slice = items.slice(i * chunkSize, (i + 1) * chunkSize);
    if (slice.length > 0) {
      groups.push({
        id: `gun-${i + 1}`,
        label: `${i + 1}. Gün`,
        shortLabel: `${i + 1}. Gün`,
        exercises: slice,
      });
    }
  }
  return groups;
}

/**
 * Splits a single week's exercises into day-by-day groups (1. Gün, 2. Gün, ...).
 * For 3. Hafta (English), preserves exact official homework sheets (31a–31o, 32a–32o, 33a–33m, 34a–34p, 35a–35o, 36a–36o)
 * including shared items (e.g., 31j/32k/33k/34k/35k/36k and 31k/33l/35m) in their exact letter order.
 */
export function getWeekDayGroups(
  variant: DrMacDeckVariant,
  scope: SentenceWeekScope
): SentenceDayGroup[] {
  if (
    scope === 'kumulatif-1-2' ||
    scope === 'kumulatif-1-3' ||
    scope === 'kumulatif-1-4' ||
    scope === 'sozluk'
  ) {
    return [];
  }

  const raw = getLessonExercises(variant, scope);
  if (raw.length === 0) return [];

  if (variant === 'dr-mac-2') {
    if (scope === 'hafta-2') return splitIntoEqualDays(raw, 2);
    if (scope === 'hafta-4') return splitIntoEqualDays(raw, 2);
    return splitIntoEqualDays(raw, 3);
  }

  if (scope === 'hafta-1') {
    return splitIntoEqualDays(raw, 3);
  }

  if (scope === 'hafta-2') {
    const day1 = raw.filter(
      (ex) =>
        ex.id.startsWith('en-l2-201-') ||
        ex.id.startsWith('en-l2-202-') ||
        ex.id.startsWith('en-l2-205-')
    );
    const day2 = raw.filter(
      (ex) =>
        ex.id.startsWith('en-l2-206-') ||
        ex.id.startsWith('en-l2-tall-') ||
        ex.id.startsWith('en-l2-long-')
    );
    const day3 = raw.filter(
      (ex) =>
        /^en-l2-0[1-5]$/.test(ex.id) || /^en-v2-(0[6-9]|10)$/.test(ex.id)
    );
    const usedIds = new Set([...day1, ...day2, ...day3].map((ex) => ex.id));
    const day4 = raw.filter((ex) => !usedIds.has(ex.id));

    return [
      { id: 'gun-1', label: '1. Gün · 201–205', shortLabel: '1. Gün', exercises: day1 },
      { id: 'gun-2', label: '2. Gün · 206 & tall/long', shortLabel: '2. Gün', exercises: day2 },
      { id: 'gun-3', label: '3. Gün · Meslek & a/an', shortLabel: '3. Gün', exercises: day3 },
      { id: 'gun-4', label: '4. Gün · Soru & Sıfatlar', shortLabel: '4. Gün', exercises: day4 },
    ].filter((g) => g.exercises.length > 0);
  }

  if (scope === 'hafta-3') {
    const byId = new Map(raw.map((ex) => [ex.id, ex]));
    const sharedReady = byId.get('en-l3-12'); // 31j / 32k / 33k / 34k / 35k / 36k
    const sharedYoung = byId.get('en-l3-31k'); // 31k / 33l / 35m

    const buildDay = (
      dayNum: number,
      extras: { letter: string; ex: Lesson1SentenceExercise | undefined }[]
    ): Lesson1SentenceExercise[] => {
      const prefix = `en-l3-3${dayNum}`;
      const tagged: { letter: string; ex: Lesson1SentenceExercise }[] = [];
      for (const ex of raw) {
        if (ex.id.startsWith(prefix)) {
          const letter = ex.id.slice(prefix.length);
          tagged.push({ letter, ex });
        }
      }
      for (const extra of extras) {
        if (extra.ex && !tagged.some((t) => t.ex.id === extra.ex!.id)) {
          tagged.push({ letter: extra.letter, ex: extra.ex });
        }
      }
      tagged.sort((a, b) => a.letter.localeCompare(b.letter));
      return tagged.map((t) => t.ex);
    };

    const day1 = buildDay(1, [{ letter: 'j', ex: sharedReady }]);
    const day2 = buildDay(2, [{ letter: 'k', ex: sharedReady }]);
    const day3 = buildDay(3, [
      { letter: 'k', ex: sharedReady },
      { letter: 'l', ex: sharedYoung },
    ]);
    const day4 = buildDay(4, [{ letter: 'k', ex: sharedReady }]);
    const day5 = buildDay(5, [
      { letter: 'k', ex: sharedReady },
      { letter: 'm', ex: sharedYoung },
    ]);
    const day6 = buildDay(6, [{ letter: 'k', ex: sharedReady }]);
    const dersExamples = raw.filter((ex) => /^en-l3-\d{2}$/.test(ex.id));

    return [
      { id: 'gun-1', label: '1. Gün · 31a–31o', shortLabel: '1. Gün', exercises: day1 },
      { id: 'gun-2', label: '2. Gün · 32a–32o', shortLabel: '2. Gün', exercises: day2 },
      { id: 'gun-3', label: '3. Gün · 33a–33m', shortLabel: '3. Gün', exercises: day3 },
      { id: 'gun-4', label: '4. Gün · 34a–34p', shortLabel: '4. Gün', exercises: day4 },
      { id: 'gun-5', label: '5. Gün · 35a–35o', shortLabel: '5. Gün', exercises: day5 },
      { id: 'gun-6', label: '6. Gün · 36a–36o', shortLabel: '6. Gün', exercises: day6 },
      { id: 'ders', label: 'Ders Örnekleri · 301–305', shortLabel: 'Ders', exercises: dersExamples },
    ].filter((g) => g.exercises.length > 0);
  }

  if (scope === 'hafta-4') {
    return [
      { id: 'gun-1', label: '1. Gün · 401–404 Çoğullar', shortLabel: '1. Gün', exercises: raw.slice(0, 10) },
      { id: 'gun-2', label: '2. Gün · 405–408 Belirli & Düzensiz', shortLabel: '2. Gün', exercises: raw.slice(10, 18) },
      { id: 'gun-3', label: '3. Gün · 409 Edatlar & Kelimeler', shortLabel: '3. Gün', exercises: raw.slice(18) },
    ].filter((g) => g.exercises.length > 0);
  }

  return splitIntoEqualDays(raw, 2);
}

/** Deterministic token shuffle that never returns the exact original order when length >= 2 */
export function shuffleSentenceTokens(
  tokens: SentenceToken[],
  seed: number
): { idx: number; token: SentenceToken }[] {
  const indexed = tokens.map((token, idx) => ({ idx, token }));
  if (indexed.length <= 1) return indexed;

  let s = (seed + 17) >>> 0;
  const out = [...indexed];
  for (let i = out.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const j = s % (i + 1);
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }

  const sameOrder = out.every((item, i) => item.idx === i);
  if (sameOrder && out.length >= 2) {
    const tmp = out[0];
    out[0] = out[out.length - 1];
    out[out.length - 1] = tmp;
  }
  return out;
}

// =============================================================================
// FULL DICTIONARY ('sozluk') DYNAMIC SENTENCE & EXERCISE BUILDERS
// =============================================================================

function primaryTurkishGloss(raw: string): string {
  const first = raw.split(/[\/,;]/)[0]?.replace(/\s*\([^)]*\)/g, '').trim() || raw.trim();
  return first.toLocaleLowerCase('tr-TR');
}

function capitalizeTr(word: string): string {
  if (!word) return '';
  return word.charAt(0).toLocaleUpperCase('tr-TR') + word.slice(1);
}

function lastTurkishVowel(word: string): string {
  const vowels = word.toLocaleLowerCase('tr-TR').match(/[aeıioöuü]/g);
  return vowels ? vowels[vowels.length - 1] : 'e';
}

function isVoicelessEnding(word: string): boolean {
  const last = word.toLocaleLowerCase('tr-TR').slice(-1);
  return 'fstkçşhp'.includes(last);
}

function makeTurkishPredicate(raw: string): string {
  const base = primaryTurkishGloss(raw);
  const v = lastTurkishVowel(base);
  const hard = isVoicelessEnding(base);
  const d = hard ? 't' : 'd';
  if (v === 'a' || v === 'ı') return `${base}${d}ır`;
  if (v === 'e' || v === 'i') return `${base}${d}ir`;
  if (v === 'o' || v === 'u') return `${base}${d}ur`;
  return `${base}${d}ür`;
}

function makeTurkishQuestion(raw: string): string {
  const base = primaryTurkishGloss(raw);
  const v = lastTurkishVowel(base);
  if (v === 'a' || v === 'ı') return `${base} mıdır`;
  if (v === 'e' || v === 'i') return `${base} midir`;
  if (v === 'o' || v === 'u') return `${base} mudur`;
  return `${base} müdür`;
}

function makeTurkishYou(raw: string): string {
  const base = primaryTurkishGloss(raw);
  const v = lastTurkishVowel(base);
  if (v === 'a' || v === 'ı') return `${base}sın`;
  if (v === 'e' || v === 'i') return `${base}sin`;
  if (v === 'o' || v === 'u') return `${base}sun`;
  return `${base}sün`;
}

const PERSON_NOUN_HINTS = new Set([
  'adult', 'aunt', 'baby', 'boy', 'brother', 'child', 'cousin', 'customer',
  'daughter', 'doctor', 'driver', 'engineer', 'father', 'friend', 'girl',
  'grandfather', 'grandmother', 'guest', 'housewife', 'husband', 'kid', 'king',
  'lawyer', 'man', 'manager', 'mother', 'neighbor', 'neighbour', 'nurse',
  'officer', 'parent', 'partner', 'patient', 'person', 'pilot', 'police',
  'president', 'professor', 'queen', 'relative', 'sister', 'son', 'student',
  'teacher', 'uncle', 'waiter', 'wife', 'woman', 'worker', 'writer',
]);

const FEMALE_NOUN_HINTS = new Set([
  'aunt', 'daughter', 'girl', 'grandmother', 'housewife', 'mother', 'nurse',
  'queen', 'sister', 'wife', 'woman',
]);

function isCleanEnglishSingleWord(raw: string): boolean {
  const w = raw.trim();
  return /^[a-zA-Z]+(?:-[a-zA-Z]+)?$/.test(w) && w.length >= 2 && w.length <= 24;
}

export function buildDictionaryEnglishNouns(words: DrMacWordEntry[]): EnglishNounItem[] {
  const curated = [...DR_MAC1_WEEK1_NOUNS, ...DR_MAC1_WEEK2_NOUNS, ...DR_MAC1_WEEK3_NOUNS];
  const seen = new Set<string>(curated.map((n) => n.word.toLowerCase()));
  const out: EnglishNounItem[] = [...curated];

  for (const w of words) {
    if (w.category !== 'isim') continue;
    const en = w.en.trim().toLowerCase();
    if (!isCleanEnglishSingleWord(en) || seen.has(en)) continue;
    seen.add(en);
    const tr = primaryTurkishGloss(w.tr);
    const isPerson = PERSON_NOUN_HINTS.has(en);
    out.push({
      id: `dict-n-${w.id}`,
      week: 3,
      word: en,
      tr,
      trPredicateSubject: capitalizeTr(tr),
      trPredicateNoun: makeTurkishPredicate(tr),
      trQuestionSuffix: makeTurkishQuestion(tr),
      isPerson,
      pronoun: isPerson ? (FEMALE_NOUN_HINTS.has(en) ? 'she' : 'he') : undefined,
    });
  }
  return out;
}

export function buildDictionaryEnglishAdjs(words: DrMacWordEntry[]): EnglishAdjItem[] {
  const curated = [...DR_MAC1_WEEK1_ADJS, ...DR_MAC1_WEEK2_ADJS, ...DR_MAC1_WEEK3_ADJS];
  const seen = new Set<string>(curated.map((a) => a.word.toLowerCase()));
  const out: EnglishAdjItem[] = [...curated];

  for (const w of words) {
    if (w.category !== 'sifat') continue;
    const en = w.en.trim().toLowerCase();
    if (!isCleanEnglishSingleWord(en) || seen.has(en)) continue;
    seen.add(en);
    const tr = primaryTurkishGloss(w.tr);
    out.push({
      id: `dict-a-${w.id}`,
      week: 2,
      word: en,
      tr,
      trPredicate: makeTurkishPredicate(tr),
      trQuestionPredicate: makeTurkishQuestion(tr),
      trYouPredicate: makeTurkishYou(tr),
    });
  }
  return out;
}

export function buildDictionaryArabicNouns(words: DrMacWordEntry[]): ArabicNounItem[] {
  const seen = new Set<string>(DR_MAC2_NOUNS.map((n) => n.indefinite.trim()));
  const out: ArabicNounItem[] = [...DR_MAC2_NOUNS];
  for (const w of words) {
    if (w.category !== 'isim') continue;
    const raw = w.en.trim();
    if (!raw || seen.has(raw)) continue;
    seen.add(raw);
    const tr = primaryTurkishGloss(w.tr);
    const isDefinite = raw.startsWith('ال') || raw.startsWith('اَل');
    const definite = isDefinite ? raw : `اَلْ${raw}`;
    const baseTranslit = (w.translit || raw).trim();
    out.push({
      id: `dict-ar-n-${w.id}`,
      indefinite: raw,
      indefiniteTranslit: baseTranslit,
      definite,
      definiteTranslit: baseTranslit.toLowerCase().startsWith('el-')
        ? baseTranslit
        : `el-${baseTranslit}`,
      tr,
      trDefinite: capitalizeTr(tr),
    });
  }
  return out;
}

export function buildDictionaryArabicAdjs(words: DrMacWordEntry[]): ArabicAdjItem[] {
  const seen = new Set<string>(DR_MAC2_ADJS.map((a) => a.word.trim()));
  const out: ArabicAdjItem[] = [...DR_MAC2_ADJS];
  for (const w of words) {
    if (w.category !== 'sifat') continue;
    const raw = w.en.trim();
    if (!raw || seen.has(raw)) continue;
    seen.add(raw);
    const tr = primaryTurkishGloss(w.tr);
    out.push({
      id: `dict-ar-a-${w.id}`,
      word: raw,
      translit: (w.translit || raw).trim(),
      tr,
      trPredicate: makeTurkishPredicate(tr),
    });
  }
  return out;
}

function seededShuffleArray<T>(items: T[], seed: number): T[] {
  const arr = [...items];
  let s = (seed + 53) >>> 0;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const j = s % (i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

function tokenizeSentenceText(sentence: string): SentenceToken[] {
  const clean = sentence.replace(/[.!?]+$/g, '').trim();
  return clean
    .split(/\s+/)
    .filter(Boolean)
    .map((text) => ({ text }));
}

export function buildDictionaryExercises(
  variant: DrMacDeckVariant,
  words: DrMacWordEntry[],
  seed: number
): Lesson1SentenceExercise[] {
  if (variant === 'dr-mac-2') {
    const nouns = seededShuffleArray(buildDictionaryArabicNouns(words), seed);
    const adjs = seededShuffleArray(buildDictionaryArabicAdjs(words), seed + 17);
    if (nouns.length === 0 || adjs.length === 0) return DR_MAC2_EXERCISES;
    const patterns: ArabicBuilderPattern[] = [
      'isim-cumlesi',
      'sifat-tamlamasi',
      'iki-sifat',
    ];
    return nouns.map((noun, i) => {
      const adj1 = adjs[i % adjs.length];
      const adj2 = adjs[(i + 1) % adjs.length];
      const pattern = patterns[i % patterns.length];
      const built = buildArabicLesson1Sentence({ pattern, noun, adj1, adj2 });
      const targetWords = built.target.replace(/[.!?]+$/g, '').trim().split(/\s+/).filter(Boolean);
      const translitWords = (built.translit || '').trim().split(/\s+/).filter(Boolean);
      const tokens: SentenceToken[] = targetWords.map((text, idx) => ({
        text,
        translit: translitWords[idx],
      }));
      return {
        id: `dict-ar-ex-${noun.id}-${adj1.id}-${i}`,
        week: 1,
        tr: built.tr,
        target: built.target,
        translit: built.translit,
        tokens,
        grammarNote: built.grammarNote,
        category:
          pattern === 'sifat-tamlamasi'
            ? 'sifat-tamlamasi'
            : pattern === 'iki-sifat'
            ? 'baglacli'
            : 'isim-cumlesi',
      };
    });
  }

  const nouns = seededShuffleArray(buildDictionaryEnglishNouns(words), seed);
  const adjs = seededShuffleArray(buildDictionaryEnglishAdjs(words), seed + 19);
  if (nouns.length === 0 || adjs.length === 0) return DR_MAC1_EXERCISES;

  const patterns: EnglishBuilderPattern[] = [
    'single',
    'question-adj',
    'indefinite-sentence',
    'question-article',
    'two-adj',
  ];

  return nouns.map((noun1, i) => {
    const noun2 = nouns[(i + 1) % nouns.length];
    const adj1 = adjs[i % adjs.length];
    const adj2 = adjs[(i + 3) % adjs.length];
    const pattern = patterns[i % patterns.length];
    const built = buildEnglishLesson1Sentence({
      pattern,
      noun1,
      noun2,
      adj1,
      adj2,
      availableNouns: nouns,
      availableAdjs: adjs,
    });
    const category: Lesson1SentenceExercise['category'] =
      pattern === 'indefinite-sentence'
        ? 'belirtisizlik-eki'
        : pattern === 'question-article' || pattern === 'question-adj'
        ? 'soru-cumlesi'
        : pattern === 'two-adj'
        ? 'baglacli'
        : 'isim-cumlesi';
    return {
      id: `dict-en-ex-${noun1.id}-${adj1.id}-${i}`,
      week: 2,
      tr: built.tr,
      target: built.target,
      tokens: tokenizeSentenceText(built.target),
      grammarNote: built.grammarNote,
      category,
    };
  });
}
