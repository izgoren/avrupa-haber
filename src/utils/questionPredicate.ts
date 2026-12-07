export interface QuestionPredicateAnalysis {
  before: string;
  predicate: string;
  after: string;
  predicateClean: string;
  polarity: 'negative' | 'positive';
  polarityLabel: string;
}

const PREDICATE_PATTERNS: RegExp[] = [
  // Multi-word negative predicates
  /(?:aşağıdakilerden\s+)?(?:hangisi|hangileri)\s+(?:doğru\s+)?(?:değildir|yanlıştır|söylenemez|ulaşılamaz|beklenmez|beklenemez|istenmez|kapsamaz|bulunmaz|verilmez|sayılmaz|gösterilemez|yapılamaz|kullanılamaz|olamaz|yoktur)\s*\??$/i,
  /(?:sorunun\s+cevabı|bir\s+öneri)\s+olamaz\s*\??$/i,
  /(?:arasında|içinde|kapsamında)\s+yer\s+almaz\s*\??$/i,
  /(?:biri|birisi)\s+değildir\s*\??$/i,
  /(?:söz\s+konusu|mümkün|doğru|geçerli)\s+değildir\s*\??$/i,
  /(?:olarak\s+)?(?:nitelendirilemez|kabul\s+edilemez|değerlendirilemez|tanımlanamaz|sayılamaz|görülemez|düşünülemez|adlandırılamaz)\s*\??$/i,
  /(?:ile\s+)?(?:açıklanamaz|ilişkilendirilemez|bağdaşmaz|örtüşmez|uyuşmaz)\s*\??$/i,
  /(?:yanlış\s+(?:olarak|biçimde|şekilde)\s+(?:verilmiştir|sıralanmıştır|tanımlanmıştır|ifade\s+edilmiştir))\s*\??$/i,
  // Multi-word positive predicates
  /(?:aşağıdakilerden\s+)?(?:hangisi|hangileri)\s+(?:doğrudur|en\s+etkindir|en\s+önemlidir|doğru\s+şekilde\s+tamamlar|tamamlar|oluşturulabilir|söylenebilir)\s*\??$/i,
  /(?:arasında|içinde|kapsamında)\s+yer\s+alır\s*\??$/i,
  /(?:biri|birisi)dir\s*\??$/i,
  /ne\s+ad\s+verilir\s*\??$/i,
  /(?:kaçı\s+gösteriyor|kaç\s+yaşındadır|hangi\s+ülkedendir|almak\s+istiyor)\s*\??$/i,
  /doğru\s+(?:olarak|biçimde|şekilde)\s+(?:verilmiştir|sıralanmıştır|tanımlanmıştır|ifade\s+edilmiştir|tamamlar)\s*\??$/i,
  /(?:olarak\s+)?(?:nitelendirilir|kabul\s+edilir|değerlendirilir|tanımlanır|sayılır|adlandırılır|ifade\s+edilir)\s*\??$/i,
  /(?:aşağıdakilerden\s+)?hangisiyle\s+(?:ifade\s+edilir|açıklanır|ilgilidir|tamamlanır)\s*\??$/i,
  /(?:aşağıdakilerden\s+)?hangisidir\s*\??$/i,
  /(?:aşağıdakilerden\s+)?hangileridir\s*\??$/i,
  /kaç\s+tanedir\s*\??$/i,
  // Single-word negative verb endings
  /\b(?:değildir|yanlıştır|yoktur|olamaz|olmaz|etmez|yapmaz|almaz|vermez|kalmaz|taşımaz|içermez|sağlamaz|oluşturmaz|göstermez|uygulanmaz|aranmaz|istenmez|beklenmez|sayılmaz|bulunmaz|kapsamaz|söylenemez|ulaşılamaz|görülemez|edilemez|çıkarılamaz|kullanılmaz|gerekmez|gösterilmez|verilmemiştir|yapılmamıştır|edilmemiştir|olmamıştır|bulunmamaktadır|sayılmamaktadır|yer\s+almamaktadır)\s*\??$/i,
  // Common question endings
  /\b(?:hangisidir|hangileridir|nedir|kimdir|nerededir|hangisindedir|hangisine|hangisinden|doğrudur|amaçlanır|hedeflenir|tamamlar|oluşturulabilir|söylenebilir|sağlar|oluşturur|gösterir|belirler|ortaya\s+çıkar|gerçekleşir)\s*\??$/i,
];

const NEGATIVE_HINT_RE =
  /(?:değildir|yanlıştır|yanlış\s+(?:olarak|biçimde|şekilde)|yoktur|olamaz|olmaz|almaz|vermez|etmez|kalmaz|taşımaz|içermez|sağlamaz|oluşturmaz|göstermez|uygulanmaz|aranmaz|istenmez|beklenmez|sayılmaz|bulunmaz|kapsamaz|söylenemez|ulaşılamaz|görülemez|edilemez|çıkarılamaz|kullanılmaz|gerekmez|gösterilmez|verilmemiştir|yapılmamıştır|edilmemiştir|olmamıştır|bulunmamaktadır|sayılmamaktadır|almamaktadır|nitelendirilemez|tanımlanamaz|adlandırılamaz|açıklanamaz|bağdaşmaz|örtüşmez|uyuşmaz|dışındadır|hariç)/i;

export function analyzeQuestionPredicate(questionText: string): QuestionPredicateAnalysis {
  const trimmed = questionText.trim();
  if (!trimmed) {
    return {
      before: '',
      predicate: '',
      after: '',
      predicateClean: '',
      polarity: 'positive',
      polarityLabel: 'Olumlu soru kökü',
    };
  }

  let matchIndex = -1;
  let matchLength = 0;

  for (const pattern of PREDICATE_PATTERNS) {
    const m = trimmed.match(pattern);
    if (m && typeof m.index === 'number') {
      matchIndex = m.index;
      matchLength = m[0].length;
      break;
    }
  }

  // Fallback: pick last 1-2 words at the end of the question
  if (matchIndex < 0) {
    const fallbackMatch = trimmed.match(/(\S+(?:\s+\S+)?\s*\??)$/);
    if (fallbackMatch && typeof fallbackMatch.index === 'number') {
      matchIndex = fallbackMatch.index;
      matchLength = fallbackMatch[0].length;
    }
  }

  if (matchIndex < 0 || matchLength === 0) {
    return {
      before: trimmed,
      predicate: '',
      after: '',
      predicateClean: '',
      polarity: 'positive',
      polarityLabel: 'Olumlu soru kökü',
    };
  }

  const before = trimmed.slice(0, matchIndex);
  const predicate = trimmed.slice(matchIndex, matchIndex + matchLength);
  const after = trimmed.slice(matchIndex + matchLength);
  const predicateClean = predicate.replace(/[?.,;:!]+$/g, '').trim();
  const isNegative = NEGATIVE_HINT_RE.test(predicate);

  return {
    before,
    predicate,
    after,
    predicateClean,
    polarity: isNegative ? 'negative' : 'positive',
    polarityLabel: isNegative ? 'Olumsuz yüklem' : 'Olumlu yüklem',
  };
}
