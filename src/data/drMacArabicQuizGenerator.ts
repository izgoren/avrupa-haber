import { DR_MAC_ARABIC_1KUR_LESSONS } from './drMacArabic1KurLessons';
import type {
  WeeklyQuizQuestion,
  WeeklyQuizQuestionKind,
  WeeklyQuizScope,
} from './drMacWeeklyQuizGenerator';

interface RawArabicQuestion {
  kind: WeeklyQuizQuestionKind;
  prompt: string;
  quote?: string;
  compareA?: string;
  compareB?: string;
  correct: string;
  distractors: string[];
  explanation: string;
}

function createRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(arr: readonly T[], rng: () => number): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function pick<T>(arr: readonly T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)];
}

function generateArabicWeek1(rng: () => number): RawArabicQuestion[] {
  const pairs = [
    { def: 'اَلْبَيْتُ', indef: 'بَيْتٌ', tr: 'Ev', trLow: 'ev', adj: 'كَبِيرٌ', adjDef: 'الْكَبِيرُ', adjTr: 'büyük', adjPred: 'büyüktür' },
    { def: 'اَلْمَاءُ', indef: 'مَاءٌ', tr: 'Su', trLow: 'su', adj: 'بَارِدٌ', adjDef: 'الْبَارِدُ', adjTr: 'soğuk', adjPred: 'soğuktur' },
    { def: 'اَلطِّفْلُ', indef: 'طِفْلٌ', tr: 'Çocuk', trLow: 'çocuk', adj: 'صَغِيرٌ', adjDef: 'الصَّغِيرُ', adjTr: 'küçük', adjPred: 'küçüktür' },
    { def: 'اَلْبَحْرُ', indef: 'بَحْرٌ', tr: 'Deniz', trLow: 'deniz', adj: 'بَعِيدٌ', adjDef: 'الْبَعِيدُ', adjTr: 'uzak', adjPred: 'uzaktır' },
    { def: 'اَلْخُبْزُ', indef: 'خُبْزٌ', tr: 'Ekmek', trLow: 'ekmek', adj: 'حَارٌّ', adjDef: 'الْحَارُّ', adjTr: 'sıcak', adjPred: 'sıcaktır' },
    { def: 'اَلْحَسَاءُ', indef: 'حَسَاءٌ', tr: 'Çorba', trLow: 'çorba', adj: 'رَخِيصٌ', adjDef: 'الرَّخِيصُ', adjTr: 'ucuz', adjPred: 'ucuzdur' },
  ];
  const p1 = pick(pairs, rng);
  const p2 = pick(pairs.filter((x) => x.def !== p1.def), rng);

  return [
    {
      kind: 'choice',
      prompt: `"${p1.tr} ${p1.adjPred}." isim cümlesinin doğru Arapça karşılığı hangisidir?`,
      correct: `${p1.def} ${p1.adj}`,
      distractors: [
        `${p1.indef} ${p1.adj}`,
        `${p1.def} ${p1.adjDef}`,
        `${p1.adj} ${p1.def}`,
      ],
      explanation: '1. Hafta (İsim Cümlesi): Mübteda (özne) elif-lamlı (marife), haber (yüklem) elif-lamsız (nekre) gelir.',
    },
    {
      kind: 'compare',
      prompt: 'Aşağıdaki (a) ve (b) ifadelerinin farkını en iyi açıklayan seçenek hangisidir?',
      compareA: `a) "${p2.def} ${p2.adj}"`,
      compareB: `b) "${p2.def} ${p2.adjDef}"`,
      correct: `(a) "${p2.tr} ${p2.adjPred}." (isim cümlesi), (b) "${p2.adjTr} ${p2.trLow}" (sıfat tamlaması).`,
      distractors: [
        '(a) ve (b) aynı anlama gelir.',
        '(a) sıfat tamlaması, (b) isim cümlesidir.',
        '(b) yanlıştır çünkü sıfat elif-lam alamaz.',
      ],
      explanation: 'İkisi de elif-lamlı olursa sıfat tamlaması, ilki elif-lamlı ikincisi elif-lamsız olursa isim cümlesi oluşur.',
    },
    {
      kind: 'choice',
      prompt: '"Büyük bir ev" (nekre sıfat tamlaması) nasıl kurulur?',
      correct: 'بَيْتٌ كَبِيرٌ',
      distractors: ['كَبِيرٌ بَيْتٌ', 'اَلْبَيْتُ كَبِيرٌ', 'بَيْتٌ الْكَبِيرُ'],
      explanation: 'Arapçada sıfat tamlamasında önce mevsuf (isim) sonra sıfat gelir ve her ikisi de belirlilikte uyuşur.',
    },
    {
      kind: 'choice',
      prompt: '"اَلسَّمَكُ الْأَحْمَرُ" ifadesinin Türkçe anlamı nedir?',
      correct: 'Kırmızı balık (belirli sıfat tamlaması)',
      distractors: ['Balık kırmızıdır.', 'Kırmızı bir balık', 'Balık nerede?'],
      explanation: 'Her iki kelime de elif-lam (الـ) aldığı için belirli sıfat tamlamasıdır: "Kırmızı balık".',
    },
    {
      kind: 'error',
      prompt: 'İsim cümlesi (Mübteda + Haber) kuralına göre hangisi bir isim cümlesi DEĞİLDİR?',
      correct: 'سَمَكٌ أَحْمَرُ',
      distractors: ['اَلْبَيْتُ كَبِيرٌ', 'اَلطِّفْلُ صَغِيرٌ', 'اَلْمَاءُ بَارِدٌ'],
      explanation: '"سَمَكٌ أَحْمَرُ" her iki kelime de belirsiz (nekre) olduğu için sıfat tamlamasıdır ("kırmızı bir balık").',
    },
    {
      kind: 'choice',
      prompt: '"اَلْحَرَكَةُ بَرَكَةٌ" ifadesinin anlamı nedir?',
      correct: 'Hareket berekettir.',
      distractors: ['Bereketli hareket', 'Hareket yavaştır.', 'Hareket uzaktır.'],
      explanation: '1. Hafta isim cümlesi örneği: Mübteda marife (اَلْحَرَكَةُ), haber nekre (بَرَكَةٌ).',
    },
  ];
}

function generateArabicWeek2(rng: () => number): RawArabicQuestion[] {
  const izafet = pick([
    { ar: 'قَلَمُ الطِّفْلِ', tr: 'Çocuğun kalemi', w1: 'قَلَمُ', w2: 'الطِّفْلِ' },
    { ar: 'بَابُ الْبَيْتِ', tr: 'Evin kapısı', w1: 'بَابُ', w2: 'الْبَيْتِ' },
    { ar: 'كِتَابُ الطَّالِبِ', tr: 'Öğrencinin kitabı', w1: 'كِتَابُ', w2: 'الطَّالِبِ' },
  ], rng);

  return [
    {
      kind: 'choice',
      prompt: `"${izafet.tr}" isim tamlamasının doğru Arapça yazılışı hangisidir?`,
      correct: izafet.ar,
      distractors: [
        `اَلْ${izafet.w1} ${izafet.w2}`,
        `${izafet.w2} ${izafet.w1}`,
        `${izafet.w1}ٌ ${izafet.w2}`,
      ],
      explanation: '2. Hafta (İsim Tamlaması): Muzaf (ilk kelime) ne elif-lam (الـ) ne de tenvin alır.',
    },
    {
      kind: 'choice',
      prompt: '"Çocuğun kalemi beyazdır." cümlesinin doğru karşılığı hangisidir?',
      correct: 'قَلَمُ الطِّفْلِ أَبْيَضُ',
      distractors: [
        'اَلْقَلَمُ الطِّفْلِ أَبْيَضُ',
        'قَلَمُ الطِّفْلِ الْأَبْيَضُ',
        'الطِّفْلُ قَلَمُ أَبْيَضُ',
      ],
      explanation: 'Muzaf ("قَلَمُ") elif-lamsız, Muzafun İleyh ("الطِّفْلِ") marife-esreli, haber ("أَبْيَضُ") nekre gelir.',
    },
    {
      kind: 'error',
      prompt: 'İsim tamlaması (İzafet) kuralına göre hangi tamlama yanlıştır?',
      correct: 'اَلْقَلَمُ الطِّفْلِ',
      distractors: ['قَلَمُ الطِّفْلِ', 'بَابُ الْبَيْتِ', 'كِتَابُ الْمُعَلِّمِ'],
      explanation: 'Muzaf olan ilk kelimenin başına kesinlikle elif-lam (الـ) gelmez.',
    },
    {
      kind: 'choice',
      prompt: 'Arapçada isim tamlamasında Muzafun İleyh (tamlayan) hangi harekeyi/hali alır?',
      correct: 'Mecrur (esre) olur',
      distractors: ['Daima ötre olur', 'Daima tenvinli üstün olur', 'Asla elif-lam almaz'],
      explanation: 'İsim tamlamasında ikinci kelime (Muzafun İleyh) daima mecrur (tekilde esreli) olur.',
    },
    {
      kind: 'choice',
      prompt: '"بَابُ الْبَيْتِ كَبِيرٌ" cümlesinde mübteda (özne) nedir?',
      correct: 'بَابُ الْبَيْتِ (Evin kapısı)',
      distractors: ['كَبِيرٌ (büyüktür)', 'Yalnızca الْبَيْتِ', 'Cümlede mübteda yoktur'],
      explanation: 'Marife bir kelimeye muzaf olan isim tamlaması belirli sayılır ve isim cümlesinin mübtedası olabilir.',
    },
    {
      kind: 'choice',
      prompt: '2. Hafta deyimi "حَبْلُ الْكَذِبِ قَصِيرٌ" ifadesinin Türkçe anlamı nedir?',
      correct: 'Yalanın ipi kısadır.',
      distractors: ['Hareket berekettir.', 'Bahçenin ağacı uzundur.', 'Okulun kapısı büyüktür.'],
      explanation: '2. Hafta deyimi: "حَبْلُ الْكَذِبِ قَصِيرٌ" = Yalanın ipi kısadır.',
    },
    {
      kind: 'choice',
      prompt: '2. Hafta kelimelerinden "حَدِيقَة" ve "كُلِّيَّة" kelimelerinin anlamları sırasıyla hangisidir?',
      correct: 'bahçe, park / fakülte',
      distractors: ['okul / üniversite', 'ağaç / çiçek', 'mühendis / öğretmen'],
      explanation: '2. Hafta Sözlüğü: حَدِيقَة = bahçe, park • كُلِّيَّة = fakülte • جَامِعَة = üniversite • مَدْرَسَة = okul.',
    },
    {
      kind: 'choice',
      prompt: '2. Hafta zıt anlamlı sıfat çiftleri "جَمِيل ↔ سَيِّئ" ve "طَوِيل ↔ قَصِير" hangileridir?',
      correct: 'güzel ↔ kötü  ve  uzun ↔ kısa',
      distractors: ['büyük ↔ küçük  ve  hızlı ↔ yavaş', 'sıcak ↔ soğuk  ve  ucuz ↔ pahalı', 'beyaz ↔ kırmızı  ve  az ↔ çok'],
      explanation: '2. Hafta Sözlüğü: جَمِيل (güzel) ↔ سَيِّئ (kötü), طَوِيل (uzun) ↔ قَصِير (kısa).',
    },
    {
      kind: 'choice',
      prompt: '2. Hafta diyaloğunda "İsmin/iz nedir?" ve "Benim adım Hüseyin. Memnun oldum." cümleleri nasıl söylenir?',
      correct: 'مَا اسْمُكَ؟ / اِسْمِي حُسَيْن، فُرْصَةٌ سَعِيدَةٌ',
      distractors: [
        'كَيْفَ حَالُكَ؟ / أَنَا بِخَيْرٍ',
        'مَا جِنْسِيَّتُكَ؟ / أَنَا تُرْكِيٌّ',
        'مِنْ أَيْنَ أَنْتَ؟ / أَنَا مِنْ إِسْطَنْبُولَ',
      ],
      explanation: '2. Hafta Diyaloğu: "مَا اسْمُكَ؟" (İsmin/iz nedir?) • "اِسْمِي حُسَيْن، فُرْصَةٌ سَعِيدَةٌ" (Benim adım Hüseyin. Memnun oldum.).',
    },
  ];
}

function generateArabicWeek3(rng: () => number): RawArabicQuestion[] {
  const qs: RawArabicQuestion[] = [];

  // 1. 301: مَنْ كَبِيرٌ؟ vs مَنِ الْكَبِيرُ؟
  qs.push({
    kind: 'compare',
    prompt: 'Aşağıdaki (a) ve (b) soru cümlelerinin anlam farkı hangisidir?',
    compareA: 'a) "مَنْ كَبِيرٌ؟"',
    compareB: 'b) "مَنِ الْكَبِيرُ؟"',
    correct: '(a) "Kim büyüktür?" (büyük yüklem, elif-lamsız), (b) "Büyük kimdir?" (büyük özne, elif-lamlı).',
    distractors: [
      '(a) ve (b) tamamen aynı anlama gelir.',
      '(a) "Büyük kimdir?", (b) "Kim büyüktür?" demektir.',
      '(b) yanlıştır çünkü soru edatından sonra elif-lam gelmez.',
    ],
    explanation: '301: Yüklem ("dır/dir" alan) elif-lam takısı almaz ("مَنْ كَبِيرٌ؟"); özne olan kelime elif-lam alır ("مَنِ الْكَبِيرُ؟").',
  });

  // 2. 301: Örnek soru-cevap (هَلِ الْبَيْتُ كَبِيرٌ؟)
  const w3YesNo = pick([
    {
      prompt: '"Ev büyük müdür?" sorusunun doğru Arapçası hangisidir?',
      correct: 'هَلِ الْبَيْتُ كَبِيرٌ؟',
      distractors: ['الْبَيْتُ هَلْ كَبِيرٌ؟', 'هَلْ بَيْتٌ الْكَبِيرُ؟', 'مَا الْبَيْتُ كَبِيرٌ؟'],
      explanation: '301–302: Önce düz cümleyi kur ("الْبَيْتُ كَبِيرٌ"), sonra başına "هَلْ" soru edatını getir.',
    },
    {
      prompt: '"Hayır, ev büyük değildir." cümlesinin doğru Arapçası hangisidir?',
      correct: 'لَا، الْبَيْتُ لَيْسَ كَبِيرًا',
      distractors: ['نَعَمْ، الْبَيْتُ لَيْسَ كَبِيرًا', 'لَا، الْبَيْتُ كَبِيرٌ', 'بَلَى، لَيْسَ الْبَيْتُ كَبِيرٌ'],
      explanation: '301–307: "لَا" (hayır) + "لَيْسَ" (değil) ile olumsuz cevap verilir.',
    },
  ], rng);
  qs.push({
    kind: 'choice',
    prompt: w3YesNo.prompt,
    correct: w3YesNo.correct,
    distractors: w3YesNo.distractors,
    explanation: w3YesNo.explanation,
  });

  // 3. 302: Tüyo (Soru edatsız kur + başa edat getir)
  const w3Tip = pick([
    {
      prompt: '"Kırmızı balık nerededir?" cümlesinin doğru Arapçası hangisidir?',
      correct: 'أَيْنَ السَّمَكُ الْأَحْمَرُ؟',
      distractors: ['أَيْنَ سَمَكٌ أَحْمَرُ؟', 'السَّمَكُ أَيْنَ الْأَحْمَرُ؟', 'مَتَى السَّمَكُ الْأَحْمَرُ؟'],
      explanation: '302: "Kırmızı balık" cümlede özne olduğu için elif-lam takılı ("السَّمَكُ الْأَحْمَرُ") gelir; başına "أَيْنَ" eklenir.',
    },
    {
      prompt: '"Çocuğun kalemi beyaz mıdır?" cümlesinin doğru Arapçası hangisidir?',
      correct: 'هَلْ قَلَمُ الطِّفْلِ أَبْيَضُ؟',
      distractors: ['هَلِ الْقَلَمُ الطِّفْلِ أَبْيَضُ؟', 'قَلَمُ الطِّفْلِ هَلْ أَبْيَضُ؟', 'أَيْنَ قَلَمُ الطِّفْلِ أَبْيَضُ؟'],
      explanation: '302: Önce "قَلَمُ الطِّفْلِ أَبْيَضُ" (Çocuğun kalemi beyazdır) kurulur, sonra başına "هَلْ" getirilir.',
    },
    {
      prompt: '"Küçük çocuk nerededir?" cümlesinin doğru Arapçası hangisidir?',
      correct: 'أَيْنَ الطِّفْلُ الصَّغِيرُ؟',
      distractors: ['أَيْنَ طِفْلٌ صَغِيرٌ؟', 'كَيْفَ الطِّفْلُ الصَّغِيرُ؟', 'مَنْ الطِّفْلُ الصَّغِيرُ؟'],
      explanation: '301–302: Özne olan "الطِّفْلُ الصَّغِيرُ" elif-lamlı gelir, "nerede?" için başa "أَيْنَ" konur.',
    },
  ], rng);
  qs.push({
    kind: 'choice',
    prompt: w3Tip.prompt,
    correct: w3Tip.correct,
    distractors: w3Tip.distractors,
    explanation: w3Tip.explanation,
  });

  // 4. 303: كَمْ (kaç) istisnası — belirsiz vs belirli
  const kemQ = pick([
    {
      compareA: 'a) "كَمْ سَاعَةً؟"',
      compareB: 'b) "كَمِ السَّاعَةُ؟"',
      correct: '(a) "Kaç (adet) saat?" (belirsiz), (b) "Saat kaçtır?" (elif-lamlı).',
      d1: '(a) "Saat kaçtır?", (b) "Kaç adet saat?" demektir.',
      d2: 'İkisi de "Saat kaçtır?" anlamına gelir.',
      d3: '(b) yanlıştır çünkü "كَمْ"dan sonra elif-lam asla gelmez.',
      exp: '303: "كَمْ سَاعَةً؟" kaç adet saat; "كَمِ السَّاعَةُ؟" saat kaçtır anlamındadır.',
    },
    {
      compareA: 'a) "كَمْ دُولَارًا؟"',
      compareB: 'b) "كَمِ الدُّولَارُ؟"',
      correct: '(a) "Kaç dolar?" (belirsiz), (b) "Dolar kaçtır?" (elif-lamlı).',
      d1: '(a) "Dolar kaçtır?", (b) "Kaç dolar?" demektir.',
      d2: 'Her ikisi de aynı anlama gelir.',
      d3: '(a) bozuk cümledir.',
      exp: '303: "كَمْ دُولَارًا؟" (Kaç dolar?) ↔ "كَمِ الدُّولَارُ؟" (Dolar kaçtır?).',
    },
  ], rng);
  qs.push({
    kind: 'compare',
    prompt: 'Aşağıdaki (a) ve (b) sorularının anlam farkı hangisidir?',
    compareA: kemQ.compareA,
    compareB: kemQ.compareB,
    correct: kemQ.correct,
    distractors: [kemQ.d1, kemQ.d2, kemQ.d3],
    explanation: kemQ.exp,
  });

  // 5. 303: كَمْ + belirsiz mübteda
  qs.push({
    kind: 'choice',
    prompt: '"Kaç öğrenci uzaktır?" ve "Kaç ekmek?" ifadelerinin doğru Arapçası hangisidir?',
    correct: 'كَمْ طَالِبٌ بَعِيدٌ؟ / كَمْ خُبْزًا؟',
    distractors: [
      'كَمِ الطَّالِبُ بَعِيدٌ؟ / كَمِ الْخُبْزُ؟',
      'طَالِبٌ كَمْ بَعِيدٌ؟ / خُبْزٌ كَمْ؟',
      'أَيُّ طَالِبٌ بَعِيدٌ؟ / أَيُّ خُبْزٍ؟',
    ],
    explanation: '303: "كَمْ" soru edatından sonra sıfat tamlaması şeklindeki terkip her zaman belirsiz (elif-lamsız) gelir.',
  });

  // 6. 304-305: أَيُّ elif-lamsız (hangi)
  qs.push({
    kind: 'choice',
    prompt: '"أَيُّ" edatından sonra elif-lam takısız kelime gelirse ("أَيُّ كِتَابٍ؟ / أَيُّ سَمَكٍ؟") ne anlam verir?',
    correct: 'Sadece "hangi" anlamı verir ("hangi kitap? / hangi balık?")',
    distractors: [
      '"Kitabın hangi kısmı?" anlamı verir',
      '"Kaç kitap?" anlamı verir',
      '"Kitaplar nerede?" anlamı verir',
    ],
    explanation: '305: "أَيُّ" edatından sonraki kelime elif-lam takısız geldiğinde sıfat tamlaması olur ve "hangi" anlamına gelir.',
  });

  // 7. 306: أَيُّ elif-lamlı tekil vs çoğul
  const eyyuDef = pick([
    {
      compareA: 'a) "أَيُّ الْكِتَابِ؟"',
      compareB: 'b) "أَيُّ الْكُتُبِ؟"',
      correct: '(a) "Kitabın hangi kısmı/bölümü/türü?" (tekil), (b) "Kitapların hangisi?" (çoğul).',
      d1: '(a) "Hangi kitap?", (b) "Hangi kitaplar?" demektir.',
      d2: '(a) "Kitapların hangisi?", (b) "Kitabın hangi kısmı?" demektir.',
      d3: 'İkisi de aynı anlama gelir.',
      exp: '306: "أَيُّ" + elif-lamlı tekil → "hangi kısmı/türü"; "أَيُّ" + elif-lamlı çoğul → "...-in hangisi".',
    },
    {
      compareA: 'a) "أَيُّ بَحْرٍ؟"',
      compareB: 'b) "أَيُّ الْبَحْرِ؟"',
      correct: '(a) "Hangi deniz?" (elif-lamsız), (b) "Denizin hangi kısmı?" (tekil + elif-lamlı).',
      d1: '(a) "Denizin hangi kısmı?", (b) "Hangi deniz?" demektir.',
      d2: 'İkisi de "Hangi deniz?" demektir.',
      d3: '(b) yanlıştır çünkü "أَيُّ" elif-lamlı kelimeyle kullanılmaz.',
      exp: '305–306 Alıştırma: "أَيُّ بَحْرٍ؟" = Hangi deniz? / "أَيُّ الْبَحْرِ؟" = Denizin hangi kısmı?',
    },
  ], rng);
  qs.push({
    kind: 'compare',
    prompt: 'Aşağıdaki (a) ve (b) terkiplerinin farkı hangisidir?',
    compareA: eyyuDef.compareA,
    compareB: eyyuDef.compareB,
    correct: eyyuDef.correct,
    distractors: [eyyuDef.d1, eyyuDef.d2, eyyuDef.d3],
    explanation: eyyuDef.exp,
  });

  // 8. 307: لَيْسَ kullanımı (başta ve özneden sonra + müennes لَيْسَتْ)
  const leyseQ = pick([
    {
      prompt: '"Öğrenci hızlı değildir." cümlesi "لَيْسَ" ile hangi iki şekilde kurulabilir?',
      correct: 'لَيْسَ الطَّالِبُ سَرِيعًا  ve  الطَّالِبُ لَيْسَ سَرِيعًا',
      distractors: [
        'Yalnızca لَيْسَ الطَّالِبُ سَرِيعًا (özneden sonra gelemez)',
        'Yalnızca الطَّالِبُ سَرِيعٌ لَيْسَ (cümlenin sonunda gelir)',
        'لَا الطَّالِبُ سَرِيعٌ (لَيْسَ kullanılmaz)',
      ],
      explanation: '307: "لَيْسَ" hem özneden önce hem de yüklemden önce getirilebilir.',
    },
    {
      prompt: '"(Bayan) Öğretmen uzun değildir." ve "Araba güzel değildir." cümlelerinde "لَيْسَ" nasıl çekimlenir?',
      correct: 'لَيْسَتْ (müennes çekimi: لَيْسَتِ الْمُعَلِّمَةُ طَوِيلَةً / لَيْسَتِ السَّيَّارَةُ جَمِيلَةً)',
      distractors: [
        'لَيْسُوا (çoğul çekimi)',
        'لَيْسَ hiç çekimlenmez',
        'لَيْسَا (ikil çekimi)',
      ],
      explanation: '307: "لَيْسَ" bir fiildir ve çekimlenir (لَيْسَ، لَيْسَا، لَيْسُوا، لَيْسَتْ). Müennes özneyle "لَيْسَتْ" kullanılır.',
    },
    {
      prompt: '"Ekmek soğuk değildir." (leyse başta ve leyse özneden sonra) doğru tercümesi hangisidir?',
      correct: 'لَيْسَ الْخُبْزُ بَارِدًا / الْخُبْزُ لَيْسَ بَارِدًا',
      distractors: [
        'لَيْسَتِ الْخُبْزُ بَارِدًا / الْخُبْزُ بَارِدٌ لَيْسَ',
        'مَا الْخُبْزُ بَارِدٌ / الْخُبْزُ مَا بَارِدٌ',
        'هَلِ الْخُبْزُ بَارِدٌ / الْخُبْزُ هَلْ بَارِدٌ',
      ],
      explanation: '307 Alıştırma: "لَيْسَ" cümle başında da özneden sonra da yer alabilir.',
    },
  ], rng);
  qs.push({
    kind: 'choice',
    prompt: leyseQ.prompt,
    correct: leyseQ.correct,
    distractors: leyseQ.distractors,
    explanation: leyseQ.explanation,
  });

  // 9. 308: هَلْ ve أَ ("mı" soru eki)
  qs.push({
    kind: 'choice',
    prompt: '"Gittin mi?" ve "Sen yeni misin?" sorularında "أَ" soru ekinin doğru yazılışı hangisidir?',
    correct: 'أَذَهَبْتَ؟ / أَأَنْتَ جَدِيدٌ؟ ("أَ" sonraki kelimeyle bitişik yazılır)',
    distractors: [
      'أَ ذَهَبْتَ؟ / أَ أَنْتَ جَدِيدٌ؟ (daima ayrı yazılır)',
      'ذَهَبْتَ أَ؟ / أَنْتَ جَدِيدٌ أَ؟ (sonda yazılır)',
      'هَلْذَهَبْتَ؟ (هَلْ bitişik yazılır)',
    ],
    explanation: '308: "هَلْ" ayrı, "أَ" ise kendisinden sonraki kelimeyle bitişik yazılır ("أَذَهَبْتَ؟", "أَأَنْتَ جَدِيدٌ؟").',
  });

  // 10. مَا هُوَ vs مَاذَا
  qs.push({
    kind: 'choice',
    prompt: '"Ne?" sorusu için "مَا هُوَ" ve "مَاذَا" edatlarının kullanım farkı nedir?',
    correct: '"مَا هُوَ" isimler için, "مَاذَا" fiiller için kullanılır.',
    distractors: [
      '"مَا هُوَ" fiiller için, "مَاذَا" isimler için kullanılır.',
      '"مَا هُوَ" nerede, "مَاذَا" ne zaman demektir.',
      'İkisi de sadece çoğullarla kullanılır.',
    ],
    explanation: '3. Hafta Sözlüğü: "مَا هُوَ" (isimler için ne?), "مَاذَا" (fiiller için ne?).',
  });

  // 11. 3. Hafta Soru Edatları Kelime Testi
  const vocabQ = pick([
    {
      prompt: '"مَتَى" ve "كَيْفَ" soru edatlarının Türkçe anlamları sırasıyla hangisidir?',
      correct: 'ne zaman? / nasıl?',
      distractors: ['nerede? / kim?', 'nasıl? / ne zaman?', 'kaç? / hangi?'],
      explanation: '3. Hafta Sözlüğü: مَتَى = ne zaman?, كَيْفَ = nasıl?, أَيْنَ = nerede?, مَنْ = kim?.',
    },
    {
      prompt: '"بَلَى" ve "بَطِيءٌ" kelimelerinin Türkçe karşılıkları sırasıyla hangisidir?',
      correct: 'bilakis / yavaş',
      distractors: ['evet / hızlı', 'hayır / yavaş', 'bilakis / hızlı'],
      explanation: '3. Hafta Sözlüğü: نَعَمْ = evet, لَا = hayır, بَلَى = bilakis, بَطِيءٌ = yavaş.',
    },
    {
      prompt: '"تِلْمِيذٌ" ve "طَالِبٌ" kelimelerinin çoğulları sırasıyla hangileridir?',
      correct: 'تَلَامِيذُ / طُلَّابٌ',
      distractors: ['طُلَّابٌ / تَلَامِيذُ', 'تِلْمِيذُونَ / طَالِبُونَ', 'كُتُبٌ / سَمَكٌ'],
      explanation: '3. Hafta Sözlüğü: تِلْمِيذٌ (ç. تَلَامِيذُ) ve طَالِبٌ (ç. طُلَّابٌ) = öğrenci (çoğul: öğrenciler).',
    },
    {
      prompt: '"أَيُّ تِلْمِيذٍ سَرِيعٌ؟" cümlesinin Türkçe anlamı nedir?',
      correct: 'Hangi öğrenci hızlıdır?',
      distractors: ['Kaç öğrenci hızlıdır?', 'Öğrenci hızlı mıdır?', 'Hangi öğrenci yavaştır?'],
      explanation: '3. Hafta kalıp cümlesi: "أَيُّ تِلْمِيذٍ سَرِيعٌ؟" = Hangi öğrenci hızlıdır?.',
    },
  ], rng);
  qs.push({
    kind: 'choice',
    prompt: vocabQ.prompt,
    correct: vocabQ.correct,
    distractors: vocabQ.distractors,
    explanation: vocabQ.explanation,
  });

  // 12. 3. Hafta PDF alıştırmaları (Su soğuk mu? / Balık nasıldır?)
  qs.push({
    kind: 'choice',
    prompt: '"Su soğuk mu?" ve "Balık nasıldır?" sorularının doğru Arapça karşılıkları hangisidir?',
    correct: 'هَلِ الْمَاءُ بَارِدٌ؟ / كَيْفَ السَّمَكُ؟',
    distractors: [
      'كَيْفَ الْمَاءُ بَارِدٌ؟ / هَلِ السَّمَكُ؟',
      'هَلْ مَاءٌ بَارِدٌ؟ / كَيْفَ سَمَكٌ؟',
      'أَيْنَ الْمَاءُ بَارِدٌ؟ / مَتَى السَّمَكُ؟',
    ],
    explanation: '301 Alıştırma: Özne olan kelimeler elif-lamlı ("الْمَاءُ", "السَّمَكُ"), soru edatları ("هَلْ", "كَيْفَ") başta gelir.',
  });

  // 13. 3. Hafta Diyalog testi
  qs.push({
    kind: 'choice',
    prompt: '3. Hafta diyaloğunda "Uyruğun ne?" ve "Sen neredensin?" soruları Arapça nasıl sorulur?',
    correct: 'مَا جِنْسِيَّتُكَ؟ / وَمِنْ أَيْنَ أَنْتَ؟',
    distractors: [
      'مَا اسْمُكَ؟ / كَيْفَ حَالُكَ؟',
      'كَمِ السَّاعَةُ؟ / أَيْنَ السَّمَكُ؟',
      'هَلْ أَنْتَ جَدِيدٌ؟ / مَنْ كَبِيرٌ؟',
    ],
    explanation: '3. Hafta Diyaloğu: "مَا جِنْسِيَّتُكَ؟" (Uyruğun ne?) — "أَنَا تُرْكِيٌّ" • "وَمِنْ أَيْنَ أَنْتَ؟" (Sen neredensin?) — "أَنَا مِنْ إِسْطَنْبُولَ".',
  });

  return qs;
}

interface GenericWeekBank {
  week: number;
  questions: RawArabicQuestion[];
}

const GENERIC_1KUR_BANKS: Record<number, GenericWeekBank['questions']> = {
  4: [
    {
      kind: 'choice',
      prompt: '410 kuralına göre "Öğretmene sordum." cümlesinin doğru Arapça kuruluşu hangisidir?',
      correct: 'سَأَلْتُ الْأُسْتَاذَ ("إِلَى" gelmez, doğrudan nesne alır)',
      distractors: [
        'سَأَلْتُ إِلَى الْأُسْتَاذِ',
        'سَأَلْتُ فِي الْأُسْتَاذِ',
        'سَأَلْتُ تَحْتَ الْأُسْتَاذِ',
      ],
      explanation: '410: "سَأَلَ" fiilinin dolaylı tümleci Arapçada nesne olarak kullanılır: "سَأَلْتُ الْأُسْتَاذَ". Araplar "سَأَلْتُ إِلَى الْأُسْتَاذِ" demez.',
    },
    {
      kind: 'compare',
      prompt: '4. Hafta sözlüğüne göre "مِنْ" ve "عَنْ" edatlarının anlam farkı nedir?',
      compareA: 'a) مِنْ',
      compareB: 'b) عَنْ',
      correct: '(a) "-den, -dan" (maddi şeyler için), (b) "-den, -dan" (manevi şeyler için).',
      distractors: [
        '(a) "-e, -a", (b) "(için)de" demektir.',
        '(a) manevi şeyler, (b) maddi şeyler için kullanılır.',
        '(a) ön, (b) arka demektir.',
      ],
      explanation: '4. Hafta Sözlüğü: مِنْ = -den/-dan (maddi şeyler için), عَنْ = -den/-dan (manevi şeyler için), إِلَى = -e/-a, فِي = (için)de.',
    },
    {
      kind: 'choice',
      prompt: '409 kuralına göre "فَوْقَ" ve "عَلَى" edatları ne anlama gelir?',
      correct: 'Her ikisi de "üstünde, üzerinde" demektir ve şimdilik birbirinin yerine kullanılabilir.',
      distractors: [
        'Biri "altında", diğeri "arkasında" demektir.',
        'Biri "önünde", diğeri "içinde" demektir.',
        'Sadece soru cümlelerinde kullanılırlar.',
      ],
      explanation: '409: "فَوْقَ" ile "عَلَى" üstünde, üzerinde demektir; şimdilik birbirinin yerine kullanılabilir.',
    },
    {
      kind: 'choice',
      prompt: 'Mazi (geçmiş zaman) fiil çekiminde "Ben gittim" nasıl ifade edilir?',
      correct: 'ذَهَبْتُ',
      distractors: ['ذَهَبْتَ', 'ذَهَبَ', 'أَذْهَبُ'],
      explanation: '4. Hafta: Mazi fiilde "ben" zamiri sonuna "ـتُ" eki alarak gelir (ذَهَبْتُ).',
    },
    {
      kind: 'choice',
      prompt: '"Kitap masanın üzerindedir." cümlesinde yer-yön zarfı doğru kullanımı hangisidir?',
      correct: 'اَلْكِتَابُ فَوْقَ الطَّاوِلَةِ',
      distractors: ['اَلْكِتَابُ فَوْقَ الطَّاوِلَةُ', 'فَوْقَ اَلْكِتَابُ الطَّاوِلَةِ', 'اَلْكِتَابُ تَحْتَ الطَّاوِلَةَ'],
      explanation: '4. Hafta: Yer-yön zarfları (فَوْقَ، تَحْتَ، أَمَامَ، خَلْفَ) kendisinden sonraki ismi esreli (mecrur) yapar.',
    },
    {
      kind: 'choice',
      prompt: '4. Hafta fiillerinden "سَمَحَ", "كَتَمَ" ve "سَقَطَ" kelimelerinin anlamları sırasıyla hangisidir?',
      correct: 'izin verdi (geçişli fiil) / gizledi / düştü',
      distractors: [
        'sordu / açtı / gitti',
        'duydu / yazdı / içti',
        'gördü / açtı / duydu',
      ],
      explanation: '4. Hafta Sözlüğü: سَمَحَ = izin verdi (geçişli fiil), كَتَمَ = gizledi, سَقَطَ = düştü, رَأَى = gördü.',
    },
    {
      kind: 'choice',
      prompt: '4. Hafta yer-yön edatlarından "أَمَامَ ↔ خَلْفَ" ve "تَحْتَ ↔ فَوْقَ" çiftlerinin anlamı nedir?',
      correct: 'ön ↔ arka  ve  alt ↔ üst, üzeri',
      distractors: [
        'içinde ↔ dışında  ve  uzak ↔ yakın',
        'sağ ↔ sol  ve  hızlı ↔ yavaş',
        'uzun ↔ kısa  ve  büyük ↔ küçük',
      ],
      explanation: '4. Hafta Sözlüğü: أَمَامَ (ön) ↔ خَلْفَ (arka), تَحْتَ (alt) ↔ عَلَى / فَوْقَ (üst, üzeri).',
    },
  ],
  5: [
    {
      kind: 'choice',
      prompt: 'Muzari fiilin başına gelen 4 muzaraat harfi ("Eneyte") hangileridir?',
      correct: 'أَ – نَ – يَ – تَ',
      distractors: ['بَ – تَ – ثَ – جَ', 'مَ – لَ – كَ – نَ', 'فَ – عَ – لَ – هَ'],
      explanation: '5. Hafta: Muzari fiil başında أَ (ben), نَ (biz), يَ (o-eril), تَ (sen / o-dişil) bulunur.',
    },
    {
      kind: 'choice',
      prompt: '"Biz kitap okuruz / okuyoruz." cümlesinin muzari fiili hangisidir?',
      correct: 'نَقْرَأُ',
      distractors: ['أَقْرَأُ', 'يَقْرَأُ', 'قَرَأْنَا'],
      explanation: '"Biz" öznesi muzari fiilde başa "نَ" (نَقْرَأُ) alarak çekimlenir.',
    },
    {
      kind: 'choice',
      prompt: '"أَكْتُبُ الدَّرْسَ" cümlesinin anlamı nedir?',
      correct: 'Dersi yazıyorum / yazarım.',
      distractors: ['Dersi yazdım.', 'Dersi yaz!', 'O dersi yazıyor.'],
      explanation: 'Başındaki "أَ" harfi 1. tekil şahıs (ben) muzari çekimini gösterir.',
    },
  ],
  6: [
    {
      kind: 'choice',
      prompt: 'Geçişli (Müteaddi) ve Geçişsiz (Lazım) fiil farkı nedir?',
      correct: 'Müteaddi doğrudan nesne (mef’ul) alır; Lazım nesne için harf-i cer ister.',
      distractors: [
        'Lazım fiil daima geçmiş zamandır.',
        'Müteaddi fiil harf-i cersiz kullanılamaz.',
        'İkisi arasında fark yoktur.',
      ],
      explanation: '6. Hafta: "قَرَأَ الْكِتَابَ" (Müteaddi) doğrudan nesne alır; "ذَهَبَ إِلَى الْبَيْتِ" (Lazım) harf-i cer ister.',
    },
    {
      kind: 'choice',
      prompt: '"Öğrenci kitabı okudu." cümlesinde nesnenin (mef’ul) harekesi nasıl olur?',
      correct: 'قَرَأَ الطَّالِبُ الْكِتَابَ (üstün / mansub)',
      distractors: ['قَرَأَ الطَّالِبُ الْكِتَابُ', 'قَرَأَ الطَّالِبُ الْكِتَابِ', 'قَرَأَ الْكِتَابَ الطَّالِبِ'],
      explanation: 'Müteaddi fiilin nesnesi (mef’ulun bih) mansub (tekilde üstün) olur.',
    },
  ],
  7: [
    {
      kind: 'choice',
      prompt: '"طَالِبٌ كَبِيرٌ" ifadesinin müennes (dişil) karşılığı hangisidir?',
      correct: 'طَالِبَةٌ كَبِيرَةٌ',
      distractors: ['طَالِبَةٌ كَبِيرٌ', 'طَالِبٌ كَبِيرَةٌ', 'طُلَّابٌ كَبِيرَةٌ'],
      explanation: '7. Hafta: Sıfat tamlamasında mevsuf müennes olursa sıfat da müennes (ة) gelir.',
    },
    {
      kind: 'choice',
      prompt: '"Kız öğrenci dersi yazdı." cümlesinde mazi fiil nasıl çekimlenir?',
      correct: 'كَتَبَتِ الطَّالِبَةُ الدَّرْسَ',
      distractors: ['كَتَبَ الطَّالِبَةُ الدَّرْسَ', 'كَتَبْتَ الطَّالِبَةُ الدَّرْسَ', 'يَكْتُبُ الطَّالِبَةُ الدَّرْسَ'],
      explanation: 'Müennes tekil failde mazi fiilin sonuna sakin müenneslik te’si (ـتْ) eklenir.',
    },
  ],
  8: [
    {
      kind: 'choice',
      prompt: '"أَنَا فِي ___" (Ben evdeyim) boşluğuna harekesi doğru kelime hangisidir?',
      correct: 'الْبَيْتِ',
      distractors: ['الْبَيْتُ', 'الْبَيْتَ', 'بَيْتٌ'],
      explanation: '8. Hafta: Harf-i cerler (فِي، مِنْ، إِلَى، عَلَى، بِـ) sonraki ismi mecrur (esreli) yapar.',
    },
    {
      kind: 'choice',
      prompt: '"Kalemle yazıyorum." cümlesinde "ile" anlamını veren harf-i cer hangisidir?',
      correct: 'بِـ (أَكْتُبُ بِالْقَلَمِ)',
      distractors: ['مِنْ', 'عَنْ', 'إِلَى'],
      explanation: '"بِـ" harf-i ceri araç/vasıta ("ile") anlamı verir: "بِالْقَلَمِ" (kalemle).',
    },
  ],
  9: [
    {
      kind: 'choice',
      prompt: '"Okuyan adam doktordur." cümlesinde marife özneyi nitelemek için hangi ism-i mevsul gelir?',
      correct: 'اَلرَّجُلُ الَّذِي يَقْرَأُ طَبِيبٌ',
      distractors: ['اَلرَّجُلُ الَّتِي يَقْرَأُ طَبِيبٌ', 'اَلرَّجُلُ يَقْرَأُ طَبِيبٌ', 'رَجُلٌ الَّذِي يَقْرَأُ طَبِيبٌ'],
      explanation: '9. Hafta: Marife eril tekil ismi niteleyen yan cümlede "اَلَّذِي" kullanılır.',
    },
    {
      kind: 'choice',
      prompt: 'Dişil tekil marife ismi ("اَلطَّالِبَةُ") niteleyen ism-i mevsul hangisidir?',
      correct: 'اَلَّتِي',
      distractors: ['اَلَّذِي', 'اَلَّذِينَ', 'مَنْ'],
      explanation: 'Müennes tekil için "اَلَّتِي" kullanılır.',
    },
  ],
  10: [
    {
      kind: 'choice',
      prompt: '"Benim kitabım" ve "Onun (eril) evi" muttasıl zamirle nasıl yazılır?',
      correct: 'كِتَابِي / بَيْتُهُ',
      distractors: ['كِتَابُكَ / بَيْتُهَا', 'كِتَابُنَا / بَيْتِي', 'أَنَا كِتَابٌ / هُوَ بَيْتٌ'],
      explanation: '10. Hafta: İsme bitişen "ـي" (benim), "ـهُ" (onun-eril) sahiplik bildirir.',
    },
    {
      kind: 'choice',
      prompt: 'Muttasıl zamir bir fiile bitiştiğinde ("عَرَفْتُهُ" = Onu tanıdım) hangi görevi üstlenir?',
      correct: 'Nesne (Mef’ulun bih)',
      distractors: ['Mübteda', 'Harf-i cer', 'Sıfat'],
      explanation: 'Muttasıl zamir isme bitişince tamlayan (sahiplik), fiile bitişince nesne olur.',
    },
  ],
  11: [
    {
      kind: 'choice',
      prompt: '"Okuyan bir adam gördüm." (Nekre ismi niteleyen yan cümle) hangisidir?',
      correct: 'رَأَيْتُ رَجُلًا يَقْرَأُ',
      distractors: ['رَأَيْتُ رَجُلًا الَّذِي يَقْرَأُ', 'رَأَيْتُ الرَّجُلَ يَقْرَأُ', 'رَأَيْتُ الَّذِي رَجُلًا يَقْرَأُ'],
      explanation: '11. Hafta: Nekre (belirsiz) isimden sonra "الَّذِي / الَّتِي" gelmeden doğrudan sıfat cümlesi gelir.',
    },
  ],
  12: [
    {
      kind: 'choice',
      prompt: 'Tesniye (ikil) isim merfu ve mansub/mecrur hallerde hangi ekleri alır?',
      correct: 'Merfu: ـَانِ  •  Mansub/Mecrur: ـَيْنِ',
      distractors: [
        'Merfu: ـُونَ  •  Mansub/Mecrur: ـِينَ',
        'Merfu: ـَاتٌ  •  Mansub/Mecrur: ـَاتٍ',
        'Sadece hareke ile iraplanır',
      ],
      explanation: '12. Hafta: Tesniye elif (ـَانِ) ile merfu, ya (ـَيْنِ) ile mansub ve mecrur olur.',
    },
    {
      kind: 'choice',
      prompt: '"Öğretmenler sınıftadır." cümlesinde düzenli eril çoğul (Cemi Müzekker Salim) nasıl gelir?',
      correct: 'اَلْمُعَلِّمُونَ فِي الصَّفِّ',
      distractors: ['اَلْمُعَلِّمِينَ فِي الصَّفِّ', 'اَلْمُعَلِّمَانِ فِي الصَّفِّ', 'اَلْمُعَلِّمُ فِي الصَّفِّ'],
      explanation: 'Mübteda merfu olduğu için cemi müzekker salim "ـُونَ" ile gelir.',
    },
  ],
  13: [
    {
      kind: 'choice',
      prompt: 'Muzaaf fiil olan "مَرَّ" (geçti) fiilinin "Ben geçtim" çekimi hangisidir?',
      correct: 'مَرَرْتُ (idgam açılır)',
      distractors: ['مَرَّتُ', 'مَرْتُ', 'أَمُرُّ'],
      explanation: '13. Hafta: Muzaaf fiile harekeli özne zamiri (ـتُ، ـتَ، ـنَا) bitişince şedde (idgam) açılır.',
    },
  ],
  14: [
    {
      kind: 'choice',
      prompt: 'Muzaaf fiilin muzari çekiminde idgam (şedde) hangi durumda açılır?',
      correct: 'Kadınlar (nun-u nisve) zamirlerinde (يَمْدُدْنَ / تَمْدُدْنَ)',
      distractors: ['"Ben" ve "biz" çekimlerinde', 'Her çekimde açılır', 'Hiçbir zaman açılmaz'],
      explanation: '14. Hafta: Muzaride şedde korunur (أَمُدُّ، يَمُدُّ); yalnızca nun-u nisvede açılır (يَمْدُدْنَ).',
    },
  ],
  15: [
    {
      kind: 'choice',
      prompt: '"Kitabı okumak istiyorum." cümlesinde "أَنْ" edatının muzari fiile etkisi nedir?',
      correct: 'أُرِيدُ أَنْ أَقْرَأَ الْكِتَابَ (fiili nasb / üstün yapar)',
      distractors: [
        'أُرِيدُ أَنْ أَقْرَأُ الْكِتَابَ (ötre bırakır)',
        'أُرِيدُ أَنْ أَقْرَأْ الْكِتَابَ (cezm yapar)',
        'أُرِيدُ أَنْ قَرَأْتُ الْكِتَابَ (mazi ister)',
      ],
      explanation: '15. Hafta: "أَنْ" muzari fiili nasb eder ve "-mek / -mak" mastar anlamı verir.',
    },
    {
      kind: 'choice',
      prompt: 'Mazi fiili olumsuz yapmak için ("Yazmadım") başına hangi edat getirilir?',
      correct: 'مَا كَتَبْتُ',
      distractors: ['لَنْ كَتَبْتُ', 'لَيْسَ كَتَبْتُ', 'أَنْ كَتَبْتُ'],
      explanation: 'Mazi fiilin olumsuzu başına "مَا" getirilerek yapılır ("مَا كَتَبْتُ" = yazmadım).',
    },
  ],
  16: [
    {
      kind: 'choice',
      prompt: '"فَتَحَ" (açtı) fiilinin İsm-i Fail (açan) ve İsm-i Mef’ul (açık / açılmış) kalıpları hangisidir?',
      correct: 'فَاتِحٌ / مَفْتُوحٌ',
      distractors: ['مَفْتُوحٌ / فَاتِحٌ', 'فَتْحٌ / يَفْتَحُ', 'اِفْتَحْ / فُتِحَ'],
      explanation: '16. Hafta: İsm-i Fail "فَاعِلٌ" (فَاتِحٌ), İsm-i Mef’ul "مَفْعُولٌ" (مَفْتُوحٌ) kalıbındadır.',
    },
  ],
  17: [
    {
      kind: 'choice',
      prompt: 'Misal fiil olan "وَصَلَ" (ulaştı) fiilinin muzari çekimi hangisidir?',
      correct: 'يَصِلُ (başındaki و düşer)',
      distractors: ['يَوْصُلُ', 'يَصُولُ', 'يُوصَلُ'],
      explanation: '17. Hafta: Vâvî misal fiillerin çoğunda muzaride ilk harf olan "و" düşer (وَصَلَ → يَصِلُ).',
    },
  ],
  18: [
    {
      kind: 'choice',
      prompt: 'Ecvef fiil olan "قَالَ" (söyledi) fiilinin "Ben söyledim" çekimi hangisidir?',
      correct: 'قُلْتُ',
      distractors: ['قَالْتُ', 'قُولْتُ', 'أَقُولُ'],
      explanation: '18. Hafta: Ecvef fiilde harekeli zamir gelince ortadaki illet harfi düşer (قُلْتُ).',
    },
  ],
  19: [
    {
      kind: 'choice',
      prompt: '"إِنَّ" edatı isim cümlesinin başına gelince ögelerin harekesini nasıl değiştirir?',
      correct: 'İsmini nasb (üstün), haberini merfu (ötre) yapar',
      distractors: [
        'İkisini de esre yapar',
        'İsmini ötre, haberini üstün yapar',
        'Hiçbir harekeyi değiştirmez',
      ],
      explanation: '19. Hafta: "إِنَّ" ve kardeşleri mübtedayı üstün, haberi ötre yapar ("إِنَّ الْعِلْمَ نُورٌ").',
    },
  ],
  20: [
    {
      kind: 'choice',
      prompt: '3–10 arası sayılarda ("Üç kitap") sayı ile sayılan arasındaki kural nedir?',
      correct: 'ثَلَاثَةُ كُتُبٍ (sayı zıt cinsiyette, sayılan çoğul-mecrur)',
      distractors: [
        'ثَلَاثُ كِتَابٍ (tekil ve aynı cinsiyet)',
        'ثَلَاثَةُ كِتَابٌ (tekil merfu)',
        'كُتُبٌ ثَلَاثَةٌ (her zaman sonda)',
      ],
      explanation: '20. Hafta: 3–10 sayılarında sayı sayılanın tekiline cinsiyetçe zıt gelir, sayılan çoğul-esreli olur.',
    },
    {
      kind: 'choice',
      prompt: '"تَكْتُبُ" (yazıyorsun) muzari fiilinden emir ("Yaz!") nasıl türetilir?',
      correct: 'اُكْتُبْ',
      distractors: ['اِكْتُبْ', 'كُتِبَ', 'تَكْتُبْ'],
      explanation: 'Orta harfi ötreli olduğu için hemze ötre ile gelir ve sonu cezm olur: "اُكْتُبْ".',
    },
  ],
  21: [
    {
      kind: 'choice',
      prompt: '"Ders yazıldı." (Mazi Meçhul) ve "Kitap okunuyor." (Muzari Meçhul) doğru kalıpları hangisidir?',
      correct: 'كُتِبَ الدَّرْسُ / يُقْرَأُ الْكِتَابُ',
      distractors: [
        'كَتَبَ الدَّرْسُ / يَقْرَأُ الْكِتَابُ',
        'كُتُبَ الدَّرْسُ / يَقْرِئُ الْكِتَابُ',
        'مَكْتُوبٌ الدَّرْسُ / قَارِئٌ الْكِتَابُ',
      ],
      explanation: '21. Hafta: Mazi meçhul "فُعِلَ" (كُتِبَ), muzari meçhul "يُفْعَلُ" (يُقْرَأُ) kalıbındadır.',
    },
  ],
  22: [
    {
      kind: 'choice',
      prompt: '"Öğrenci sevinçli bir şekilde geldi." cümlesinde Hal ögesi nasıl gelir?',
      correct: 'جَاءَ الطَّالِبُ مَسْرُورًا (nekre ve mansub)',
      distractors: ['جَاءَ الطَّالِبُ الْمَسْرُورُ', 'جَاءَ الطَّالِبُ مَسْرُورٌ', 'جَاءَ الطَّالِبُ مَسْرُورٍ'],
      explanation: '22. Hafta: Hal daima nekre (belirsiz) ve mansub (üstünlü) gelir.',
    },
  ],
  23: [
    {
      kind: 'choice',
      prompt: 'Esma-i Hamse’den "أَبُوكَ" (baban) mansub (nesne) olduğunda nasıl yazılır?',
      correct: 'رَأَيْتُ أَبَاكَ (elif ile)',
      distractors: ['رَأَيْتُ أَبُوكَ', 'رَأَيْتُ أَبِيكَ', 'رَأَيْتُ أَبَكَ'],
      explanation: '23. Hafta: Esma-i Hamse و ile merfu (أَبُوكَ), ا ile mansub (أَبَاكَ), ي ile mecrur (أَبِيكَ) olur.',
    },
  ],
  24: [
    {
      kind: 'choice',
      prompt: 'Nakıs fiil "يَمْشِي" (yürüyor) fiilinin tekil müzekker emir sigası ("Yürü!") hangisidir?',
      correct: 'اِمْشِ (sondaki illet harfi düşer)',
      distractors: ['اِمْشِي', 'مَشَى', 'يَمْشِ'],
      explanation: '24. Hafta: Nakıs fiillerin emrinde tekilde sondaki illet harfi düşer ve harekesi kalır (اِمْشِ).',
    },
  ],
  25: [
    {
      kind: 'choice',
      prompt: '"إِنْ تَدْرُسْ تَنْجَحْ" (Eğer çalışırsan başarırsın) cümlesinde "إِنْ" edatı fiilleri nasıl etkiler?',
      correct: 'Hem şart fiilini hem cevap fiilini cezm eder',
      distractors: [
        'İki fiili de üstün (nasb) yapar',
        'Yalnızca ikinci fiili esre yapar',
        'Fiillerde değişiklik yapmaz',
      ],
      explanation: '25. Hafta: "إِنْ" iki muzari fiili birden cezm eden şart edatıdır.',
    },
  ],
};

function getRawArabicQuestionsForWeek(week: number, rng: () => number): RawArabicQuestion[] {
  if (week === 1) return generateArabicWeek1(rng);
  if (week === 2) return generateArabicWeek2(rng);
  if (week === 3) return generateArabicWeek3(rng);
  return GENERIC_1KUR_BANKS[week] || generateArabicWeek3(rng);
}

function finalizeArabicQuestion(
  raw: RawArabicQuestion,
  week: number,
  topic: string,
  index: number,
  seed: number,
  rng: () => number
): WeeklyQuizQuestion {
  const uniqueDistractors = raw.distractors.filter((d) => d !== raw.correct).slice(0, 3);
  const options = shuffle([raw.correct, ...uniqueDistractors], rng);
  const correctIndex = options.indexOf(raw.correct);
  return {
    id: `ar-w${week}-s${seed}-q${index}`,
    week,
    kur: 1,
    topic,
    kind: raw.kind,
    prompt: raw.prompt,
    quote: raw.quote,
    compareA: raw.compareA,
    compareB: raw.compareB,
    options,
    correctIndex,
    explanation: raw.explanation,
  };
}

export function generateArabicWeeklyQuizQuestions(params: {
  scope: WeeklyQuizScope;
  week: number;
  count: number;
  seed: number;
}): WeeklyQuizQuestion[] {
  const { scope, week, count, seed } = params;
  const rng = createRng(seed * 2654435761 + week * 131 + count * 17);
  const kur1Lessons = DR_MAC_ARABIC_1KUR_LESSONS.filter((l) => l.kur === 1);
  const lessonByWeek = new Map(kur1Lessons.map((l) => [l.week, l]));

  if (scope === 'single-week') {
    const lesson = lessonByWeek.get(week) ?? kur1Lessons[0];
    const seenKeys = new Set<string>();
    const pool: RawArabicQuestion[] = [];
    for (let pass = 0; pass < 3; pass++) {
      const batch = getRawArabicQuestionsForWeek(lesson.week, rng);
      for (const q of batch) {
        const key = `${q.prompt}|${q.quote ?? ''}|${q.compareA ?? ''}|${q.correct}`;
        if (!seenKeys.has(key)) {
          seenKeys.add(key);
          pool.push(q);
        }
      }
      if (pool.length >= count + 2) break;
    }

    const picked = shuffle(pool, rng).slice(0, Math.min(count, pool.length));
    return picked.map((raw, idx) =>
      finalizeArabicQuestion(raw, lesson.week, lesson.topic, idx, seed, rng)
    );
  }

  // Mixed across 1. Kur (1–25. Hafta)
  const selectedWeeks = shuffle(kur1Lessons, rng).slice(
    0,
    Math.min(count, kur1Lessons.length)
  );
  const out: WeeklyQuizQuestion[] = [];
  const seenKeys = new Set<string>();

  for (let i = 0; i < selectedWeeks.length; i++) {
    const lesson = selectedWeeks[i];
    const batch = shuffle(getRawArabicQuestionsForWeek(lesson.week, rng), rng);
    const chosen = batch.find((q) => {
      const key = `${q.prompt}|${q.quote ?? ''}|${q.correct}`;
      return !seenKeys.has(key);
    });
    if (chosen) {
      seenKeys.add(`${chosen.prompt}|${chosen.quote ?? ''}|${chosen.correct}`);
      out.push(finalizeArabicQuestion(chosen, lesson.week, lesson.topic, i, seed, rng));
    }
  }

  return out;
}
