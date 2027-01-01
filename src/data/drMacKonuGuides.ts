export interface KonuFormulaSlot {
  label: string;
  value: string;
  accent?: 'primary' | 'muted' | 'highlight';
}

export interface KonuTable {
  caption?: string;
  headers: string[];
  rows: string[][];
}

export interface KonuRuleLesson {
  id: string;
  code: string;
  title: string;
  mantik: string; // Plain-Turkish intuition ("Neden böyle?")
  formula?: string;
  table?: KonuTable;
  examples: { en: string; tr: string; note?: string }[];
  pitfall?: string; // "Dikkat! Sık Yapılan Hata"
}

export interface KonuDrillItem {
  id: string;
  tr: string;
  hint?: string;
  acceptedAnswers: string[]; // First is canonical display answer
  ruleRef: string;
  explanation: string;
}

export interface KonuCheckQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface DrMacWeekKonuGuide {
  week: number;
  weekId: string;
  badge: string;
  title: string;
  subtitle: string;
  bigPicture: string;
  blueprint: KonuFormulaSlot[];
  keyPhrase: { en: string; tr: string; label: string };
  rules: KonuRuleLesson[];
  drills: KonuDrillItem[];
  quickChecks: KonuCheckQuestion[];
  dialogueHint: string;
  songHint: string;
  sourcePdfUrl?: string;
  sourcePdfLabel?: string;
}

export const DR_MAC_KONU_GUIDES: DrMacWeekKonuGuide[] = [
  // =========================================================================
  // HAFTA 1: İSİM CÜMLESİ + BELİRTİ EKİ (THE)
  // =========================================================================
  {
    week: 1,
    weekId: 'week-01',
    badge: '1. Hafta · Kurallar 101–103',
    title: 'İsim Cümlesi ve Belirti Eki (the)',
    subtitle: 'İngilizcenin temel taşı: am / is / are ile 3 parçalı cümle kurma',
    bigPicture:
      'Türkçede "Ben yaşlıyım" derken ekler kelimenin sonuna gelir (-yım, -sın, -dır). İngilizcede ise bu ekler ayrı birer kelime olarak özne ile yüklemin tam ortasına konur: am, is, are. Özne bellidir ("the" alır ya da özel isim/zamirdir), yüklem ise belirsizdir.',
    blueprint: [
      { label: '1. Özne (Belirli)', value: 'The flower / I / Peter', accent: 'primary' },
      { label: '2. Yardımcı Fiil', value: 'am / is / are', accent: 'highlight' },
      { label: '3. Yüklem (Belirsiz)', value: 'dirty / old / young', accent: 'muted' },
    ],
    keyPhrase: {
      en: 'You are young.',
      tr: 'Sen gençsin.',
      label: '1. Hafta Anahtar Kalıbı',
    },
    rules: [
      {
        id: 'r-101-pronouns',
        code: 'Çekim',
        title: 'Şahıs Zamirleri, am / is / are ve Kısaltmalar',
        mantik:
          'Her öznenin kendi yardımcı fiili vardır: "I" daima "am" alır; tekil "He / She / It" ve tek bir kişi ("Peter") daima "is" alır; "You / We / They" ve "and" ile birleşen iki özne ("Peter and Thomas") daima "are" alır.',
        table: {
          caption: 'Tam Yazım ve Günlük Kısaltma Tablosu',
          headers: ['Tam Hali', 'Kısaltma', 'Türkçe Anlamı'],
          rows: [
            ['I am old.', "I'm old.", 'Ben yaşlıyım.'],
            ['You are old.', "You're old.", 'Sen yaşlısın. / Siz yaşlısınız.'],
            ['He is old.', "He's old.", 'O (erkek) yaşlıdır.'],
            ['She is old.', "She's old.", 'O (kız) yaşlıdır.'],
            ['It is old.', "It's old.", 'O (insan harici varlık) yaşlıdır.'],
            ['We are old.', "We're old.", 'Biz yaşlıyız.'],
            ['They are old.', "They're old.", 'Onlar yaşlıdır.'],
            ['Peter is old.', '—', 'Peter yaşlıdır.'],
            ['Peter and Thomas are old.', '—', 'Peter ile Thomas yaşlıdırlar.'],
          ],
        },
        examples: [
          { en: 'I am young.', tr: 'Ben gencim.' },
          { en: 'Peter and Thomas are old.', tr: 'Peter ile Thomas yaşlıdırlar.' },
        ],
        pitfall:
          '"Ben" zamiri olan "I" cümle başında da ortasında da HER ZAMAN büyük ve noktasız yazılır (i veya İ değil, mutlaka "I").',
      },
      {
        id: 'r-101',
        code: '101',
        title: 'Belirti Eki (the)',
        mantik:
          'İngilizcede "Çiçek kirlidir" derken hangi çiçekten bahsettiğimiz bellidir. Bu yüzden özel isimler dışındaki öznelerin başına "the" eklenir. Özel isimler (Peter) ve zamirler (I, you, he...) zaten kendiliğinden belirli olduğu için asla "the" almaz.',
        formula: 'Belirli İsim = the + kelime  •  Özel İsim / Zamir = "the" YOK',
        examples: [
          { en: 'The flower is dirty.', tr: 'Çiçek kirlidir.' },
          { en: 'The garden is dirty.', tr: 'Bahçe kirlidir.' },
          { en: 'The garden and the house are dirty.', tr: 'Bahçe ve ev kirlidir.' },
        ],
        pitfall:
          '"Flower is dirty" (the eksik) veya "The Peter is old" (özel isimde the var) hatalıdır.',
      },
      {
        id: 'r-102-103',
        code: '102–103',
        title: 'İsim Cümlesinin 3 Öğesi: Belirli Özne + am/is/are + Belirsiz Yüklem',
        mantik:
          'İsim cümlesini üç kutu gibi düşün: 1. kutuda belirli özne ("The flower" veya "Peter"), 2. kutuda "am / is / are", 3. kutuda ise belirsiz yüklem ("dirty" veya "old") yer alır. Türkçede yüklem sondadır; İngilizcede yardımcı fiil tam ortadadır.',
        table: {
          caption: '3 Öğeli Cümle Kalıbı',
          headers: ['Özne (Belirli)', 'am / is / are', 'Yüklem (Belirsiz)'],
          rows: [
            ['The flower', 'is', 'dirty'],
            ['Peter', 'is', 'old'],
            ['The garden and the house', 'are', 'dirty'],
          ],
        },
        examples: [
          { en: 'The teacher is old.', tr: 'Öğretmen yaşlıdır.' },
          { en: 'The child is old.', tr: 'Çocuk yaşlıdır.' },
        ],
      },
    ],
    drills: [
      {
        id: 'd1-1',
        tr: 'Sen gençsin.',
        hint: 'genç = young',
        acceptedAnswers: ['You are young.', "You're young."],
        ruleRef: '102',
        explanation: '"You" öznesiyle yardımcı fiil "are" kullanılır: You are young.',
      },
      {
        id: 'd1-2',
        tr: 'Ben gencim.',
        hint: 'genç = young',
        acceptedAnswers: ['I am young.', "I'm young."],
        ruleRef: '102',
        explanation: '"Ben" için büyük ve noktasız "I" + "am" kullanılır: I am young.',
      },
      {
        id: 'd1-3',
        tr: 'Öğretmen yaşlıdır.',
        hint: 'öğretmen = teacher, yaşlı = old',
        acceptedAnswers: ['The teacher is old.'],
        ruleRef: '101–103',
        explanation: 'Özne belirli olduğu için başına "The" gelir: The teacher is old.',
      },
      {
        id: 'd1-4',
        tr: 'Çocuk yaşlıdır.',
        hint: 'çocuk = child, yaşlı = old',
        acceptedAnswers: ['The child is old.'],
        ruleRef: '101–103',
        explanation: 'Tekil belirli özne "The child" + "is" + sıfat "old".',
      },
      {
        id: 'd1-5',
        tr: 'Bahçe ve ev kirlidir.',
        hint: 'bahçe = garden, ev = house, kirli = dirty',
        acceptedAnswers: ['The garden and the house are dirty.'],
        ruleRef: '101–102',
        explanation: 'İki isim "and" ile birleşince özne çoğul olur ve "are" alır.',
      },
    ],
    quickChecks: [
      {
        id: 'qc1-1',
        prompt: '"Peter ile Thomas yaşlıdırlar." cümlesinin doğru İngilizcesi hangisidir?',
        options: [
          'Peter and Thomas are old.',
          'The Peter and the Thomas are old.',
          'Peter and Thomas is old.',
          'Peter and Thomas am old.',
        ],
        correctIndex: 0,
        explanation: 'Özel isimler "the" almaz (101) ve iki kişi çoğul olduğu için "are" alır (102).',
      },
      {
        id: 'qc1-2',
        prompt: 'Aşağıdaki cümlelerden hangisi Kural 101’e göre YANLIŞTIR?',
        options: [
          'Flower is dirty.',
          'The flower is dirty.',
          'I am happy.',
          'The school is near.',
        ],
        correctIndex: 0,
        explanation: 'Özel isim olmayan tekil özne başına "the" almalıdır: "The flower is dirty."',
      },
      {
        id: 'qc1-3',
        prompt: '"Ben" zamirinin doğru yazımı ve kısaltması hangisidir?',
        options: ["I am / I'm", "i am / i'm", "İ am / İ'm", "I is / I's"],
        correctIndex: 0,
        explanation: 'İngilizcede "I" her zaman büyük ve noktasız yazılır; "am" ile çekimlenir.',
      },
      {
        id: 'qc1-4',
        prompt: 'İsim cümlesinin 3 öğesinin doğru sırası hangisidir?',
        options: [
          'Özne + am/is/are + Yüklem',
          'Özne + Yüklem + am/is/are',
          'am/is/are + Yüklem + Özne',
          'Yüklem + Özne + am/is/are',
        ],
        correctIndex: 0,
        explanation: 'Kural 102: İngilizcede isim cümlesi "Özne + am/is/are + Yüklem" düzenindedir.',
      },
      {
        id: 'qc1-5',
        prompt: '"Bahçe ve ev temizdir." cümlesinde hangi yardımcı fiil kullanılır?',
        options: ['are', 'is', 'am', 'do'],
        correctIndex: 0,
        explanation: '"The garden and the house" iki varlıktan oluştuğu için çoğuldur ve "are" alır.',
      },
    ],
    dialogueHint: '1. Hafta Diyalog: How are you? — Fine thank you. And you? — Fine, thanks.',
    songHint: 'Madonna · Like A Prayer (1. Hafta): "Life is a mystery / Everyone must stand alone..."',
  },

  // =========================================================================
  // HAFTA 2: BELİRTİSİZLİK EKİ (A / AN) VE SORU CÜMLESİ
  // =========================================================================
  {
    week: 2,
    weekId: 'week-02',
    badge: '2. Hafta · Kurallar 201–206',
    title: 'Belirtisizlik Eki (a / an) ve Soru Cümlesi',
    subtitle: 'Sıfat ile isim yüklem farkı, ses uyumu ve am / is / are ile soru kurma',
    bigPicture:
      'Yüklem sıfat ise ("old") başına hiçbir şey gelmez; tekil isim ise ("teacher") başına "a / an" gelir. Yükleme "the" koyarsan anlam ters döner ("Öğretmen benim"). Soru yapmak içinse tek hareket yeter: am / is / are’ı en başa al!',
    blueprint: [
      { label: 'Olumlu', value: 'I am a teacher', accent: 'muted' },
      { label: 'Özne Dönüşümü', value: 'I am the teacher (Öğretmen benim)', accent: 'primary' },
      { label: 'Soru (Başa Al!)', value: 'Am I a teacher?', accent: 'highlight' },
    ],
    keyPhrase: {
      en: 'Is he an engineer?',
      tr: 'O mühendis midir?',
      label: '2. Hafta Anahtar Kalıbı',
    },
    rules: [
      {
        id: 'r-201-202',
        code: '201–202',
        title: 'İsim Yüklemde "a" ve "the" ile Özne Dönüşümü',
        mantik:
          'Sıfatlar ("young, old") asla "a" almaz. Tekil isimler ("teacher, child") yüklem olduğunda mutlaka "a / an" alır. Eğer yükleme "a" yerine "the" koyarsan vurgu değişir ve o isim özneye dönüşür.',
        table: {
          caption: 'Sıfat, Belirsiz İsim ve Belirli İsim Farkı',
          headers: ['İngilizce', 'Türkçe', 'Neden?'],
          rows: [
            ['I am old.', 'Ben yaşlıyım.', '"old" sıfat → ek yok'],
            ['I am a teacher.', 'Ben öğretmenim.', '"teacher" isim → "a" alır'],
            ['I am the teacher.', 'Öğretmen benim.', '"the" yüklemi özneye çevirir'],
            ['You are the child.', 'Çocuk sensin.', '"the" ile özne dönüşümü'],
          ],
        },
        examples: [
          { en: 'I am young. / I am a child.', tr: 'Ben gencim. / Ben çocuğum.' },
          { en: 'He is a teacher. / He is the teacher.', tr: 'O öğretmendir. / Öğretmen odur.' },
        ],
      },
      {
        id: 'r-203',
        code: '203',
        title: 'Ses Uyumu (a / an ve the: ze / zî)',
        mantik:
          'Sesli harfle (a, e, i, o, u) başlayan kelimelerin önünde dil takılmasın diye "a" → "an" olur ("an apple", "an engineer"). "the" yazılırken değişmez ama sesli harften önce "ze" yerine "zî" diye okunur ("The apple" [zî epl]).',
        examples: [
          { en: 'An apple / An orange / An egg / An engineer', tr: 'Bir elma / portakal / yumurta / mühendis' },
          { en: 'A class / A teacher / A doctor', tr: 'Bir sınıf / öğretmen / doktor' },
        ],
        pitfall: '"a engineer" veya "a apple" yanlıştır; sesli harften önce mutlaka "an" gelir.',
      },
      {
        id: 'r-204-205',
        code: '204–205',
        title: 'Tekil İsim Zorunluluğu ve Özel İsimler',
        mantik:
          'İngilizcede tekil bir isim ya belirli ("the") ya belirsiz ("a / an") olmak zorundadır; tek başına çıplak kalamaz ("Child came" yanlış) ve ikisini birden alamaz ("The A child" yanlış). Özel isimler (Tom) ve zamirler (I, he) zaten belirli olduğu için ek almaz.',
        examples: [
          { en: 'The child came. / A child came.', tr: 'Çocuk geldi. / (Belirsiz bir) çocuk geldi.' },
          { en: 'Tom is tall.', tr: 'Tom uzundur. ("The Tom" olamaz!)' },
        ],
      },
      {
        id: 'r-206',
        code: '206',
        title: 'İsim Cümlesinde Soru ve tall / long Farkı',
        mantik:
          'Türkçedeki "mi / mı" ekini İngilizcede arama! Soru kurmak için "am / is / are" yardımcı fiilini öznenin en başına taşıman yeterli. Ayrıca insan ve bina gibi dikey boylar için "tall", araba/yol/müzik gibi yatay veya süre uzunlukları için "long" kullanılır.',
        examples: [
          { en: 'Is the flower clean? / Is the house far?', tr: 'Çiçek temiz midir? / Ev uzak mıdır?' },
          { en: 'The man is tall. / The car is long.', tr: 'Adam uzundur (dikey). / Araba uzundur (genel).' },
        ],
      },
    ],
    drills: [
      {
        id: 'd2-1',
        tr: 'Ben çocuğum.',
        hint: 'çocuk = child (isim!)',
        acceptedAnswers: ['I am a child.', "I'm a child."],
        ruleRef: '201',
        explanation: '"child" isim olduğu için başına "a" alır.',
      },
      {
        id: 'd2-2',
        tr: 'Öğretmen odur.',
        hint: 'the ile özne dönüşümü',
        acceptedAnswers: ['He is the teacher.', 'She is the teacher.', "He's the teacher.", "She's the teacher."],
        ruleRef: '202',
        explanation: 'Yükleme "the" gelince anlam "Öğretmen odur" olur.',
      },
      {
        id: 'd2-3',
        tr: 'Çiçek temiz midir?',
        hint: 'Is başa gelir',
        acceptedAnswers: ['Is the flower clean?'],
        ruleRef: '206',
        explanation: '"The flower is clean." cümlesinde "Is" başa alınır.',
      },
      {
        id: 'd2-4',
        tr: 'Ev uzak mıdır?',
        hint: 'uzak = far',
        acceptedAnswers: ['Is the house far?'],
        ruleRef: '206',
        explanation: '"The house is far." → "Is the house far?"',
      },
      {
        id: 'd2-5',
        tr: 'O mühendis midir?',
        hint: 'mühendis = engineer (sesli harfle başlar!)',
        acceptedAnswers: ['Is he an engineer?', 'Is she an engineer?'],
        ruleRef: '203 & 206',
        explanation: '"engineer" sesli harfle başladığı için "an" alır ve "Is" başa gelir.',
      },
    ],
    quickChecks: [
      {
        id: 'qc2-1',
        prompt: '"I am the teacher." cümlesinin tam Türkçe karşılığı nedir?',
        options: ['Öğretmen benim.', 'Ben bir öğretmenim.', 'Ben öğretmen değilim.', 'Öğretmen misin?'],
        correctIndex: 0,
        explanation: 'Kural 202: Yükleme "the" getirilirse özneye dönüşür.',
      },
      {
        id: 'qc2-2',
        prompt: 'Hangisi ses uyumuna (203) göre DOĞRUDUR?',
        options: ['an engineer', 'a engineer', 'a orange', 'an hospital'],
        correctIndex: 0,
        explanation: 'Sesli harfle başlayan "engineer" önünde "an" kullanılır.',
      },
      {
        id: 'qc2-3',
        prompt: '"The car is ___." (Araba uzundur) boşluğuna hangisi gelir?',
        options: ['long', 'tall', 'a long', 'an tall'],
        correctIndex: 0,
        explanation: 'Dikey olmayan uzunluklarda "tall" değil "long" kullanılır.',
      },
      {
        id: 'qc2-4',
        prompt: 'Hangisi Kural 204–205’e göre YANLIŞTIR?',
        options: ['The Tom is tall.', 'Tom is tall.', 'A rich child came.', 'The child came.'],
        correctIndex: 0,
        explanation: 'Özel isimler zaten belirli olduğu için başına "the" konmaz.',
      },
      {
        id: 'qc2-5',
        prompt: '"Sen hasta mısın?" sorusunun doğru İngilizcesi hangisidir?',
        options: ['Are you ill?', 'Do you ill?', 'You are ill?', 'Is you ill?'],
        correctIndex: 0,
        explanation: 'İsim cümlesi sorusunda "Are" öznenin başına alınır.',
      },
    ],
    dialogueHint: '2. Hafta Diyalog: What’s your name? — My name is Fatma. And what’s your name?',
    songHint: 'Madonna · Like A Prayer (2. Hafta): "When you call my name / It’s like a little prayer..."',
  },

  // =========================================================================
  // HAFTA 3: OLUMSUZ İSİM CÜMLESİ VE OLUMSUZ SORU
  // =========================================================================
  {
    week: 3,
    weekId: 'week-03',
    badge: '3. Hafta · Kurallar 301–305',
    title: 'Olumsuz İsim Cümlesi ve Olumsuz Soru',
    subtitle: 'am / is / are + not, Aren’t / Isn’t ve "Am I not?" istisnası',
    bigPicture:
      'Türkçedeki "değil" kelimesinin İngilizcedeki karşılığı "not"tır ve her zaman yardımcı fiilin (am / is / are) hemen arkasına yapışır. Olumsuz soruda "isn’t / aren’t" başa gelir — tek istisna "ben"dir: "amn’t" diye bir kelime yoktur, "Am I not...?" denir!',
    blueprint: [
      { label: 'Olumsuz Düz', value: 'Özne + am/is/are + not', accent: 'primary' },
      { label: 'Olumsuz Soru', value: "Isn't / Aren't + Özne...?", accent: 'highlight' },
      { label: 'Ben İstisnası!', value: 'Am I not + Yüklem?', accent: 'muted' },
    ],
    keyPhrase: {
      en: "Aren't you ready?",
      tr: 'Hazır değil misin?',
      label: '3. Hafta Anahtar Kalıbı',
    },
    rules: [
      {
        id: 'r-301-303',
        code: '301–303',
        title: 'Olumsuz İsim Cümlesi (am / is / are + not)',
        mantik:
          'Türkçedeki "Benim, sensin, odur, biziz, sizsiniz, onlardırlar" belirtme eklerinin İngilizcesi am / is / are’dır. Olumsuz yapmak için tam onların arkasına "not" eklenir.',
        table: {
          caption: 'Olumsuz İsim Cümlesi Çekim Tablosu',
          headers: ['Tam Hali', 'Kısaltma', 'Türkçe'],
          rows: [
            ['I am not lazy.', "I'm not lazy.", 'Ben tembel değilim.'],
            ['You are not lazy.', "You aren't lazy.", 'Sen tembel değilsin.'],
            ['He / She / It is not lazy.', "He / She / It isn't lazy.", 'O tembel değildir.'],
            ['We are not lazy.', "We aren't lazy.", 'Biz tembel değiliz.'],
            ['You are not lazy.', "You aren't lazy.", 'Siz tembel değilsiniz.'],
            ['They are not lazy.', "They aren't lazy.", 'Onlar tembel değildir.'],
          ],
        },
        examples: [
          { en: "I'm not young.", tr: 'Ben genç değilim.' },
          { en: "You aren't young.", tr: 'Siz genç değilsiniz.' },
        ],
        pitfall:
          '"He not is lazy" YANLIŞTIR ("not" mutlaka yardımcı fiilden sonra gelir). Ayrıca "I amn’t" diye bir kısaltma YOKTUR; "I’m not" yazılır.',
      },
      {
        id: 'r-304',
        code: '304',
        title: 'Soru Cümlelerinde Olumsuzluk (Am I not İstisnası)',
        mantik:
          'Olumlu soruyu olumsuz soruya çevirmek için baştaki "is / are" kelimesine "n’t" ekleriz: "Are you young?" → "Aren’t you young?". Ancak "Ben" çekiminde "Am" birleşmediği için "not" özneden sonra gelir: "Am I not young?".',
        table: {
          caption: 'Olumlu Soru → Olumsuz Soru Dönüşümü',
          headers: ['Olumlu Soru', 'Olumsuz Soru', 'Türkçe'],
          rows: [
            ['Am I young?', 'Am I not young?', 'Ben genç değil miyim?'],
            ['Are you young?', "Aren't you young?", 'Sen genç değil misin?'],
            ['Is he / she / it young?', "Isn't he / she / it young?", 'O genç değil mi?'],
            ['Are we young?', "Aren't we young?", 'Biz genç değil miyiz?'],
            ['Are you young?', "Aren't you young?", 'Siz genç değil misiniz?'],
            ['Are they young?', "Aren't they young?", 'Onlar genç değil mi?'],
          ],
        },
        examples: [
          { en: 'Am I not a child?', tr: 'Ben çocuk değil miyim?' },
          { en: "Aren't you a child?", tr: 'Sen çocuk değil misin?' },
        ],
        pitfall:
          '"Are not you young?" veya "Is not he young?" YANLIŞTIR! Ayrı yazacaksan "not" özneden sonra gelir ("Are you not young?"), bitişik yazacaksan başa gelir ("Aren’t you young?").',
      },
      {
        id: 'r-305',
        code: '305',
        title: '"Yes" ve "No" Cümle Başında Kullanılır',
        mantik:
          'Evet (yes) ve hayır (no) kelimeleri her zaman cümlenin en başında yer alır, ardından virgül ve tam cümle gelir.',
        examples: [
          { en: 'Yes, I am a teacher.', tr: 'Evet, ben öğretmenim.' },
          { en: 'No, the school is not near.', tr: 'Hayır, okul yakın değildir.' },
        ],
      },
    ],
    drills: [
      {
        id: 'd3-1',
        tr: 'Ben genç değilim.',
        hint: 'I am not ...',
        acceptedAnswers: ['I am not young.', "I'm not young."],
        ruleRef: '301–302',
        explanation: 'Yardımcı fiilden ("am") hemen sonra "not" eklenir.',
      },
      {
        id: 'd3-2',
        tr: 'Siz genç değilsiniz.',
        hint: 'You are not / aren’t ...',
        acceptedAnswers: ['You are not young.', "You aren't young.", "You're not young."],
        ruleRef: '301–302',
        explanation: '"You are" olumsuzda "You are not" veya "You aren’t" olur.',
      },
      {
        id: 'd3-3',
        tr: 'Ben çocuk muyum?',
        hint: 'child = isim ("a" unutma!)',
        acceptedAnswers: ['Am I a child?'],
        ruleRef: '304',
        explanation: 'Olumlu soruda "Am" başa gelir ve isim yüklem "a" alır.',
      },
      {
        id: 'd3-4',
        tr: 'Ben çocuk değil miyim?',
        hint: 'Dikkat: "not" özneden sonra!',
        acceptedAnswers: ['Am I not a child?'],
        ruleRef: '304',
        explanation: '"Ben" çekiminde "not" özneden sonra gelir: Am I not a child?',
      },
      {
        id: 'd3-5',
        tr: 'Sen çocuk değil misin?',
        hint: "Aren't you ...?",
        acceptedAnswers: ["Aren't you a child?", 'Are you not a child?'],
        ruleRef: '304',
        explanation: 'Bitişik yazılışta "Aren’t" başa gelir; ayrı yazılışta "Are you not a child?" olur.',
      },
      {
        id: 'd3-6',
        tr: 'Evet, ben öğretmenim.',
        hint: 'Yes, ...',
        acceptedAnswers: ['Yes, I am a teacher.', "Yes, I'm a teacher."],
        ruleRef: '305',
        explanation: '"Yes" cümle başında kullanılır ve ardından tam cümle gelir.',
      },
      {
        id: 'd3-7',
        tr: '(Erkek) Kardeş ile (kız) kardeş zengin ve mutlu değildir.',
        hint: 'İki özne = çoğul (aren’t)',
        acceptedAnswers: [
          'The brother and the sister are not rich and happy.',
          "The brother and the sister aren't rich and happy.",
        ],
        ruleRef: '35e',
        explanation: 'İki özne "and" ile bağlandığında çoğul olur ve "aren’t / are not" alır.',
      },
      {
        id: 'd3-8',
        tr: 'Kutu, fırça değildir.',
        hint: 'brush = tekil isim ("a" unutma!)',
        acceptedAnswers: ['The box is not a brush.', "The box isn't a brush."],
        ruleRef: '35h',
        explanation: 'Tekil sayılabilir isim yüklemi ("brush") önüne belirtisizlik eki "a" alır.',
      },
      {
        id: 'd3-9',
        tr: 'İşçi, öğretmen değil mi?',
        hint: 'Isn’t + özne + a + meslek?',
        acceptedAnswers: ["Isn't the worker a teacher?", 'Is the worker not a teacher?'],
        ruleRef: '36a',
        explanation: 'Tekil özne ("the worker") ile bitişik olumsuz soru "Isn’t" ile başlar; tekil meslek ("teacher") önüne "a" alır.',
      },
      {
        id: 'd3-10',
        tr: 'Hayır, kutu ile fırça iyi değil.',
        hint: 'No, ... aren’t ...',
        acceptedAnswers: [
          "No, the box and the brush aren't good.",
          'No, the box and the brush are not good.',
        ],
        ruleRef: '36e',
        explanation: '"No" başa gelir; iki özne "and" ile bağlandığı için çoğuldur ve "aren’t / are not" alır.',
      },
    ],
    quickChecks: [
      {
        id: 'qc3-1',
        prompt: '"Ben çocuk değil miyim?" sorusunun doğru İngilizcesi hangisidir?',
        options: ['Am I not a child?', "Amn't I a child?", 'Am not I a child?', "Isn't I a child?"],
        correctIndex: 0,
        explanation: 'Kural 304: "ben" çekiminde "not" özneden sonra gelir: "Am I not a child?"',
      },
      {
        id: 'qc3-2',
        prompt: 'Aşağıdakilerden hangisi YANLIŞTIR?',
        options: ['Is not he ready?', "Isn't he ready?", 'Is he not ready?', 'He is not ready.'],
        correctIndex: 0,
        explanation: 'Ayrı yazılışta "not" özneden sonra gelmelidir ("Is he not ready?").',
      },
      {
        id: 'qc3-3',
        prompt: '"Otobüs uzun ve soğuk değildir." cümlesinin doğru karşılığı hangisidir?',
        options: [
          'The bus is not long and cold.',
          'The bus not is long and cold.',
          'The bus is not tall and cold.',
          'The bus aren’t long and cold.',
        ],
        correctIndex: 0,
        explanation: 'Yardımcı fiil "is" + "not"; otobüs yatay olduğu için "long" kullanılır.',
      },
      {
        id: 'qc3-4',
        prompt: 'Kural 305’e göre "yes" ve "no" nerede kullanılır?',
        options: ['Cümlenin başında', 'Fiilden hemen sonra', 'Cümlenin en sonunda', 'Sadece sorularda'],
        correctIndex: 0,
        explanation: '"Yes, I am a teacher." / "No, he is not a dentist." — her zaman cümle başındadır.',
      },
      {
        id: 'qc3-5',
        prompt: '"Hazır değil misin?" kalıbının doğru İngilizcesi hangisidir?',
        options: ["Aren't you ready?", "Isn't you ready?", "Don't you ready?", 'Are not you ready?'],
        correctIndex: 0,
        explanation: '3. Hafta anahtar kalıbı: "Aren’t you ready?"',
      },
      {
        id: 'qc3-6',
        prompt: 'Doğru kurulan olumsuz isim cümlesini seçiniz.',
        options: [
          'She is a doctor.',
          'She is not a doctor.',
          'She not is a doctor.',
          'She no is a doctor.',
        ],
        correctIndex: 1,
        explanation: 'Olumsuz isim cümlesi "Özne + am/is/are + not + yüklem" düzeniyle kurulur: "She is not a doctor."',
      },
      {
        id: 'qc3-7',
        prompt: 'Hangi cümle yanlıştır?',
        options: [
          'I am not young.',
          'She is not a nurse.',
          'They are not serious.',
          'We are no generous.',
        ],
        correctIndex: 3,
        explanation: 'Cümle içinde olumsuzluk "no" ile değil "not" ile yapılır: "We are not generous."',
      },
      {
        id: 'qc3-8',
        prompt: 'Verilen cümleyi olumsuz soru cümlesine çeviriniz: "The bus is near."',
        options: [
          'The bus is not near?',
          "Isn't the bus near?",
          'Is the bus near?',
          'Is not the bus near?',
        ],
        correctIndex: 1,
        explanation: 'Kural 304: Bitişik olumsuz soruda "Isn’t" cümle başına gelir: "Isn’t the bus near?"',
      },
      {
        id: 'qc3-9',
        prompt: 'Aşağıdaki cümlelerden hangisi anlam olarak mantıklıdır?',
        options: [
          'The rich sister is poor.',
          'The child is not old.',
          'İkisi de mantıklıdır.',
          'İkisi de mantıksızdır.',
        ],
        correctIndex: 1,
        explanation: '"Zengin kız kardeş fakirdir." çelişkilidir; "Çocuk yaşlı değildir." ("The child is not old.") anlamca mantıklıdır.',
      },
      {
        id: 'qc3-10',
        prompt: 'Bu cümledeki hatayı düzeltmek için ne yapılmalıdır? "The nurse not is intelligent."',
        options: [
          '"not" kelimesi "no" olarak değiştirilmelidir.',
          '"is" ve "not" kelimeleri yer değiştirmelidir.',
          '"is" kelimesi "are" olarak değiştirilmelidir.',
          '"intelligent" ve "is" kelimeleri yer değiştirmelidir.',
        ],
        correctIndex: 1,
        explanation: 'Olumsuz isim cümlesinde "not" yardımcı fiilden ("is") hemen sonra gelmelidir: "The nurse is not intelligent."',
      },
    ],
    dialogueHint: '3. Hafta Diyalog: How old are you? — I’m twenty years old. And you? — I’m twenty one.',
    songHint: 'Madonna · Like A Prayer (3. Hafta): "I hear your voice / It’s like an angel sighing..."',
  },

  // =========================================================================
  // HAFTA 4: ÇOĞUL EKİ (-S), DÜZENSİZ ÇOĞULLAR VE YER EDATLARI
  // =========================================================================
  {
    week: 4,
    weekId: 'week-04',
    badge: '4. Hafta · Kurallar 401–409',
    title: 'Çoğul Eki (-s), Düzensiz Çoğullar ve Yer Edatları',
    subtitle: '4 çoğul yazım kuralı, isim vs sıfat yüklem uyumu, düzensizler ve in / on / under',
    bigPicture:
      'İngilizcede çoğul yapmak için kelimeye "-s" eklenir (bitişe göre -es, -ies, -ves veya düzensiz kök değişimi). Çoğul cümlede iki altın kuralı sakın unutma: (1) İSİM yüklem çoğul olur ama SIFAT yüklem asla -s almaz; (2) Çoğul kelimeler ASLA "a" almaz!',
    blueprint: [
      { label: 'Belirli Çoğul', value: 'The sisters are students', accent: 'primary' },
      { label: 'Sıfat Tekil Kalır!', value: 'The sisters are tall', accent: 'highlight' },
      { label: 'Genel Çoğul (the/a yok)', value: 'Children are far', accent: 'muted' },
    ],
    keyPhrase: {
      en: 'Lies have short legs.',
      tr: 'Yalanların kısa bacakları vardır.',
      label: '4. Hafta Atasözü',
    },
    sourcePdfUrl: '/assets/aistudio/when_40_konu_df1af462.pdf',
    sourcePdfLabel: '4. Hafta Orijinal Konu PDF',
    rules: [
      {
        id: 'r-401-403',
        code: '401–403',
        title: 'Düzenli Çoğul Yazım Kuralları (-s / -es / -ies)',
        mantik:
          'Çoğu kelime doğrudan "-s" alır. Ancak okunuşu kolaylaştırmak için sonu z, s, sh, x (ve ch) ile bitenlere "-es", sonu "y" ile bitenlere ise "y" harfi "ie"ye dönüştürülüp "-s" (-ies) eklenir.',
        table: {
          caption: 'Çoğul Yazım Kuralları Özeti',
          headers: ['Kural', 'Kural Şartı', 'Örnekler'],
          rows: [
            ['401 (-s)', 'Genel kelimeler', 'book → books, flower → flowers, garden → gardens, school → schools, hospital → hospitals'],
            ['402 (-es)', 'Sonu z, s, sh, x (ch) ile bitenler', 'brush → brushes, box → boxes, bus → buses, class → classes'],
            ['403 (-ies)', 'Ünsüz + "y" ile bitenler (y → ie + s)', 'city → cities, story → stories, baby → babies, country → countries'],
            ['407 (-ves)', 'Sonu "-fe" ile bitenler (f → v)', 'knife → knives, wife → wives'],
          ],
        },
        examples: [
          { en: 'I am a teacher. → We are teachers.', tr: 'Ben bir öğretmenim. → Biz öğretmenleriz.' },
          { en: 'box → boxes • city → cities • knife → knives', tr: 'kutular • şehirler • bıçaklar' },
        ],
      },
      {
        id: 'r-404',
        code: '404',
        title: 'Çoğul Öznede İsim Yüklem Çoğul, Sıfat Yüklem Tekil!',
        mantik:
          'Özne çoğul olduğunda yüklem bir İSİM ise ("student, teacher") o da çoğul olur ("students, teachers"). Ama yüklem bir SIFAT ise ("tall, far, clean") İngilizcede sıfatlar asla çoğul eki almaz!',
        table: {
          caption: 'İsim Yüklem vs Sıfat Yüklem Karşılaştırması',
          headers: ['Tekil', 'Çoğul (Doğru)', 'Dikkat'],
          rows: [
            ['The sister is a student.', 'The sisters are students.', 'İsim yüklem → çoğul (-s) ve "a" düşer'],
            ['The sister is tall.', 'The sisters are tall.', 'Sıfat yüklem → tekil kalır ("talls" OLMAZ)'],
            ['The brother is a teacher.', 'The brothers are teachers.', 'İsim yüklem → çoğul'],
            ['The brother is far.', 'The brothers are far.', 'Sıfat yüklem → tekil kalır'],
          ],
        },
        examples: [
          { en: 'The brothers are teachers.', tr: 'Erkek kardeşler öğretmendir.' },
          { en: 'The brothers are far.', tr: 'Erkek kardeşler uzaktır.' },
        ],
        pitfall:
          '"The sisters are talls" veya "The brothers are a teachers" EN SIK yapılan iki hatadır — sıfat -s almaz, çoğul isim "a" almaz!',
      },
      {
        id: 'r-405-406',
        code: '405–406',
        title: 'Çoğullarda Belirlilik ("the") ve Belirsizlik (Eksiz)',
        mantik:
          'Tekil özne belirli olunca "the" alır ("The man is tall"). Çoğul özne belirli ise yine "the" alır ("The flowers are clean"), ama genel/belirsiz bir gruptan bahsediyorsan başına NE "the" NE DE "a" koyarsın ("Flowers are clean").',
        table: {
          caption: 'Belirli Çoğul vs Genel (Belirsiz) Çoğul',
          headers: ['Belirli (the var)', 'Genel / Belirsiz (ek yok)', 'Anlam Farkı'],
          rows: [
            ['The flowers are clean.', 'Flowers are clean.', 'Bu çiçekler temizdir ↔ Genel olarak çiçekler temizdir'],
            ['The teachers are intelligent.', 'Teachers are intelligent.', 'O öğretmenler zekidir ↔ Öğretmenler zekidir'],
            ['The children are far.', 'Children are far.', '(Belirli) çocuklar uzaktır ↔ Çocuklar uzaktır'],
          ],
        },
        examples: [
          { en: 'The children are far.', tr: '(Belirli) çocuklar uzaktır.' },
          { en: 'Children are far.', tr: 'Çocuklar uzaktır. (genel)' },
        ],
      },
      {
        id: 'r-408',
        code: '408',
        title: 'Düzensiz Çoğullar (Mutlaka Ezberle)',
        mantik:
          'İngilizcede günlük hayatta çok sık geçen 9 kelimenin çoğulu "-s" almaz; kökün kendisi değişir (fish ise tekilde de çoğulda da aynı kalır).',
        table: {
          caption: '4. Hafta Düzensiz Çoğullar Listesi',
          headers: ['Tekil', 'Çoğul', 'Türkçe'],
          rows: [
            ['man', 'men', 'adam → adamlar'],
            ['woman', 'women', 'kadın → kadınlar'],
            ['person', 'people', 'kişi → insanlar / kişiler'],
            ['child', 'children', 'çocuk → çocuklar'],
            ['foot', 'feet', 'ayak → ayaklar'],
            ['tooth', 'teeth', 'diş → dişler'],
            ['mouse', 'mice', 'fare → fareler'],
            ['louse', 'lice', 'bit → bitler'],
            ['fish', 'fish', 'balık → balıklar (değişmez!)'],
          ],
        },
        examples: [
          { en: 'The children are happy.', tr: 'Çocuklar mutludur.' },
          { en: 'The mice are under the car.', tr: 'Fareler arabanın altındadır.' },
        ],
      },
      {
        id: 'r-409',
        code: '409',
        title: 'Dolaylı Tümleç Edatları (in, on, under, next to, out of, with)',
        mantik:
          'Dolaylı tümleç edatları İngilizcede ismin ÖNÜNE gelir ("on the car"), Türkçeye ise genelde isim tamlaması şeklinde ("arabanın üstünde") çevrilir. "in" edatında ister isim tamlamasıyla ("evin içinde"), ister normal "-de/-da" ("evde") şeklinde tercüme edebilirsin.',
        table: {
          caption: 'Temel Dolaylı Tümleç Edatları (4. Hafta)',
          headers: ['Edat', 'Örnek', 'Türkçe Çevirisi'],
          rows: [
            ['on', 'on the car / on the book', 'arabanın üstünde / kitabın üzerinde'],
            ['under', 'under the car / under the book', 'arabanın altında / kitabın altında'],
            ['next to', 'next to the cat / next to the book', 'kedinin yanında / kitabın yanında'],
            ['in', 'in the car / in the house', 'arabada (arabanın içinde) / evde (evin içinde)'],
            ['out of', 'out of the house', 'evin dışında, dışına'],
            ['with', 'with Tom', 'Tom ile beraber'],
          ],
        },
        examples: [
          { en: 'The book is on the car.', tr: 'Kitap arabanın üstünde.' },
          { en: 'The cat is in the house.', tr: 'Kedi evin içinde / Kedi evde.' },
          { en: 'next to the cat • under the car', tr: 'kedinin yanında • arabanın altında' },
        ],
        pitfall:
          'İngilizceden tercüme ederken "araba üstü" denmez; isim tamlaması şeklinde "arabanın üstünde" denir. "in" edatı ise hem "arabada" hem "arabanın içinde" diye çevrilebilir.',
      },
    ],
    drills: [
      {
        id: 'd4-0',
        tr: 'çiçekler, bahçeler, okullar, hastaneler',
        hint: '401 kuralı: sonuna "-s" ekle (virgülle ayırarak yaz)',
        acceptedAnswers: [
          'flowers, gardens, schools, hospitals',
          'flowers gardens schools hospitals',
        ],
        ruleRef: '401',
        explanation: 'Kural 401: flower → flowers, garden → gardens, school → schools, hospital → hospitals.',
      },
      {
        id: 'd4-1',
        tr: 'sınıflar',
        hint: 'class → -es kuralı (402)',
        acceptedAnswers: ['classes'],
        ruleRef: '402',
        explanation: 'Sonu "s" ile biten "class" kelimesine "-es" eklenir: classes.',
      },
      {
        id: 'd4-2',
        tr: 'ülkeler',
        hint: 'country → -ies kuralı (403)',
        acceptedAnswers: ['countries'],
        ruleRef: '403',
        explanation: 'Ünsüz + "y" ile biten "country" kelimesinde y → ies olur: countries.',
      },
      {
        id: 'd4-2b',
        tr: 'tembeller (403 -y → -ies yazım alıştırması)',
        hint: 'lazy → y düşer, ie + s eklenir (403)',
        acceptedAnswers: ['lazies', 'lazy people'],
        ruleRef: '403',
        explanation: 'Ders kâğıdı 403 alıştırması: "lazy" sonunda "y" olduğu için yazım pratiği olarak "lazies" verilir (cümlede sıfat yüklem ise Kural 404 gereği tekil kalır: "They are lazy.").',
      },
      {
        id: 'd4-3',
        tr: 'Erkek kardeşler öğretmendir.',
        hint: 'İsim yüklem de çoğul olur!',
        acceptedAnswers: ['The brothers are teachers.', 'Brothers are teachers.'],
        ruleRef: '404',
        explanation: 'Özne çoğul ("The brothers") + "are" + isim yüklem çoğul ("teachers").',
      },
      {
        id: 'd4-4',
        tr: 'Erkek kardeşler uzaktır.',
        hint: 'Sıfat yüklem tekil kalır!',
        acceptedAnswers: ['The brothers are far.', 'Brothers are far.'],
        ruleRef: '404',
        explanation: '"far" sıfat olduğu için çoğul eki almaz.',
      },
      {
        id: 'd4-5',
        tr: '(Belirli) çocuklar uzaktır.',
        hint: 'düzensiz çoğul: children + belirli "the"',
        acceptedAnswers: ['The children are far.'],
        ruleRef: '406 & 408',
        explanation: 'Belirli çoğul özne "the" alır ve "child" düzensiz olarak "children" olur.',
      },
      {
        id: 'd4-6',
        tr: 'Çocuklar uzaktır. (genel / belirsiz)',
        hint: 'Belirsiz çoğulda "the" ve "a" yok',
        acceptedAnswers: ['Children are far.'],
        ruleRef: '406',
        explanation: 'Genel çoğul öznede ne "the" ne de "a" kullanılır.',
      },
      {
        id: 'd4-7',
        tr: 'elmanın üstünde',
        hint: 'on + the + ...',
        acceptedAnswers: ['on the apple'],
        ruleRef: '409',
        explanation: 'Yer edatı ismin önüne gelir: on the apple.',
      },
      {
        id: 'd4-7b',
        tr: 'elmanın altında',
        hint: 'under + the + ...',
        acceptedAnswers: ['under the apple'],
        ruleRef: '409',
        explanation: '"altında" = under → under the apple.',
      },
      {
        id: 'd4-8',
        tr: 'köpeğin yanında',
        hint: 'next to + the + ...',
        acceptedAnswers: ['next to the dog'],
        ruleRef: '409',
        explanation: '"yanında" = next to → next to the dog.',
      },
      {
        id: 'd4-8b',
        tr: 'elmada / elmanın içinde',
        hint: 'in + the + ...',
        acceptedAnswers: ['in the apple'],
        ruleRef: '409',
        explanation: '"in" edatı hem "-de/-da" (elmada) hem "içinde" (elmanın içinde) anlamı verir: in the apple.',
      },
      {
        id: 'd4-9',
        tr: 'Doktor hastanede.',
        hint: 'in = -de / içinde',
        acceptedAnswers: ['The doctor is in the hospital.'],
        ruleRef: '409',
        explanation: 'The doctor (özne) + is + in the hospital (hastanede).',
      },
      {
        id: 'd4-10',
        tr: 'Kuş arabanın üstünde.',
        hint: 'kuş = bird, araba = car',
        acceptedAnswers: ['The bird is on the car.'],
        ruleRef: '409',
        explanation: 'The bird + is + on the car.',
      },
    ],
    quickChecks: [
      {
        id: 'qc4-1',
        prompt: 'Aşağıdaki cümlelerden hangisi DOĞRUDUR?',
        options: [
          'The sisters are tall.',
          'The sisters are talls.',
          'The sisters are a students.',
          'The sisters is students.',
        ],
        correctIndex: 0,
        explanation: 'Kural 404: Sıfat yüklemler ("tall") asla çoğul -s almaz; çoğul isimler "a" almaz.',
      },
      {
        id: 'qc4-2',
        prompt: 'Düzensiz çoğul eşleştirmelerinden hangisi DOĞRUDUR?',
        options: [
          'mouse → mice, tooth → teeth, fish → fish',
          'mouse → mouses, tooth → tooths, fish → fishes',
          'child → childs, person → persons, foot → foots',
          'knife → knifes, wife → wifes, man → mens',
        ],
        correctIndex: 0,
        explanation: 'Kural 408: mouse→mice, tooth→teeth, foot→feet, child→children, person→people, fish→fish.',
      },
      {
        id: 'qc4-3',
        prompt: 'Genel olarak "Çiçekler temizdir." demek için hangisi kullanılır?',
        options: [
          'Flowers are clean.',
          'A flowers are clean.',
          'Flower are clean.',
          'Flowers is clean.',
        ],
        correctIndex: 0,
        explanation: 'Kural 406: Genel/belirsiz çoğul özne ne "the" ne "a" alır.',
      },
      {
        id: 'qc4-4',
        prompt: '"brush", "box", "city" kelimelerinin çoğulları sırasıyla hangisidir?',
        options: [
          'brushes / boxes / cities',
          'brushs / boxs / citys',
          'brushes / boxs / cities',
          'brushs / boxes / cityes',
        ],
        correctIndex: 0,
        explanation: 'Kural 402 (-es) ve Kural 403 (ünsüz + y → -ies).',
      },
      {
        id: 'qc4-5',
        prompt: '"Kedi arabanın altında." cümlesinin doğru İngilizcesi hangisidir?',
        options: [
          'The cat is under the car.',
          'The cat is on the car.',
          'The cat is in the car.',
          'The cat is out of the car.',
        ],
        correctIndex: 0,
        explanation: 'Kural 409: under = altında, on = üstünde, in = içinde/-de, out of = dışında.',
      },
      {
        id: 'qc4-6',
        prompt: '"köpeğin yanında" ve "kedinin yanında" terkiplerinin doğru İngilizcesi hangisidir?',
        options: [
          'next to the dog / next to the cat',
          'under the dog / under the cat',
          'out of the dog / out of the cat',
          'with the dog / on the cat',
        ],
        correctIndex: 0,
        explanation: 'Kural 409: "yanında" anlamı "next to" edatıyla kurulur (next to the dog / next to the cat).',
      },
    ],
    dialogueHint: '4. Hafta Diyalog: Where are you from? — I am from Karabük. And you? — I am from İstanbul.',
    songHint: 'Europe · The Final Countdown (4. Hafta): "We’re headin’ for Venus (Venus) / And still we stand tall..."',
  },

  // =========================================================================
  // HAFTA 5: EMİR KİPİ, GENİŞ ZAMAN, ÖĞE SIRALAMASI VE A / THE FARKI
  // =========================================================================
  {
    week: 5,
    weekId: 'week-05',
    badge: '5. Hafta · Kurallar 501–515',
    title: 'Emir Kipi, Geniş Zaman ve Fiil Cümlesi Mantığı',
    subtitle: 'V1, He/She/It -s/-es/-ies, don’t/doesn’t, öğe sırası, a/the ve want/like',
    bigPicture:
      'İlk 4 hafta "am/is/are" ile İSİM cümlelerini öğrendin. 5. haftada artık EYLEM (fiil) cümlelerine geçiyoruz! Fiil cümlesinde "am/is/are" YOKTUR — onun yerine geniş zamanda tek kural vardır: He/She/It’te fiile "-s" gelir; olumsuz ve soruda ise "do / does" sahneye çıkar ve fiildeki "-s" düşer.',
    blueprint: [
      { label: '1. Özne', value: 'The teacher', accent: 'primary' },
      { label: '2. Fiil (-s)', value: 'writes', accent: 'highlight' },
      { label: '3. Nesne', value: 'the book', accent: 'muted' },
      { label: '4. Yer (Dolaylı T.)', value: 'in the office', accent: 'muted' },
      { label: '5. Zaman (Zarf T.)', value: 'today', accent: 'muted' },
    ],
    keyPhrase: {
      en: "Don't you sit?",
      tr: 'Oturmaz mısın?',
      label: '5. Hafta Anahtar Kalıbı',
    },
    rules: [
      {
        id: 'r-501-502',
        code: '501–502',
        title: 'Emir Kipi ve Yasaklama Kipi',
        mantik:
          'İngilizcede emir vermek dünyanın en kolay işidir: fiili olduğu gibi (yalın) söylersin! Tek kişiye de ("Çalış!") kalabalığa da ("Çalışınız!") aynı kelime kullanılır. Yasaklamak için önüne sadece "Don’t" koyarsın.',
        table: {
          caption: 'Emir ve Yasaklama Kipi',
          headers: ['Olumlu Emir', 'Yasaklama (Don’t + Fiil)', 'Türkçe'],
          rows: [
            ['Work!', "Don't work!", 'Çalış(ınız)! / Çalışma(yınız)!'],
            ['Sit!', "Don't sit!", 'Otur(unuz)! / Oturma(yınız)!'],
            ['Eat!', "Don't eat!", 'Ye(yiniz)! / Yeme(yiniz)!'],
            ['Do!', "Don't do!", 'Yap(ınız)! / Yapma(yınız)!'],
          ],
        },
        examples: [
          { en: 'Sit! / Don’t sit!', tr: 'Otur(unuz)! / Oturma(yınız)!' },
          { en: 'Work! / Don’t work!', tr: 'Çalış(ınız)! / Çalışma(yınız)!' },
        ],
      },
      {
        id: 'r-503-506',
        code: '503–506',
        title: 'Geniş Zaman: I/You/We/They (Yalın) · He/She/It (-s / -es / -ies)',
        mantik:
          'Geniş zaman (-er / -ar) için ayrı ek yoktur: I, You, We, They öznelerinde fiil yalın kalır. Yalnızca 3. tekil şahısta (He, She, It) fiilin sonuna "-s" eklenir. Sesli harf veya ch/sh/s/x/z bitişlerinde "-es", ünsüz + "y" bitişlerinde "-ies" gelir.',
        table: {
          caption: '3. Tekil Şahıs (He / She / It) Yazım Kuralları',
          headers: ['Kural', 'Örnek Dönüşüm', 'Cümle'],
          rows: [
            ['504 (-s)', 'work → works, sleep → sleeps', 'She works. / The dentist sleeps.'],
            ['505 (-es)', 'teach → teaches, do → does, go → goes', 'He teaches. / She goes. / She does.'],
            ['506 (-ies)', 'cry → cries, try → tries, study → studies', 'She cries. / He tries. / He studies.'],
          ],
        },
        examples: [
          { en: 'You work. / She works.', tr: 'Siz çalışırsınız. / O (bayan) çalışır.' },
          { en: 'She cries. / He tries. / She goes.', tr: 'O ağlar. / O dener. / O gider.' },
        ],
      },
      {
        id: 'r-507-509',
        code: '507–509',
        title: 'Geniş Zamanda Olumsuz, Soru ve Olumsuz Soru',
        mantik:
          'Olumsuzda fiilin önüne don’t / doesn’t; soruda cümle başına Do / Does; olumsuz soruda cümle başına Don’t / Doesn’t gelir. ALTIN KURAL: "does / doesn’t" zaten -s görevini üzerine aldığı için fiildeki "-s" takısı ANINDA DÜŞER!',
        table: {
          caption: 'Geniş Zaman 4 Temel Cümle Biçimi',
          headers: ['Tür', 'I / You / We / They', 'He / She / It'],
          rows: [
            ['Olumlu', 'I go. / You work.', 'He goes. / She works.'],
            ['Olumsuz (507)', "I don't go. / You don't work.", "He doesn't go. / She doesn't work."],
            ['Soru (508)', 'Do I go? / Do you work?', 'Does he go? / Does she work?'],
            ['Olumsuz Soru (509)', "Don't you sit? / Don't they like tennis?", "Doesn't he work? / Doesn't he play?"],
          ],
        },
        examples: [
          { en: "He doesn't go. / Does he go?", tr: 'O gitmez. / O gider mi?' },
          { en: "Don't you sit? / Doesn't he work?", tr: 'Sen oturmaz mısın? / O çalışmaz mı?' },
        ],
        pitfall:
          '"He doesn’t goes" veya "Does she works?" YANLIŞTIR! "does / doesn’t" varsa ana fiil her zaman yalın ("go", "work") yazılır.',
      },
      {
        id: 'r-510',
        code: '510',
        title: 'Fiil Cümlelerinde Öğe Sıralaması',
        mantik:
          'Türkçede fiil cümlenin en sonundadır ama İngilizcede fiil ÖZNEDEN HEMEN SONRA gelir. Sonra sırasıyla Nesne (neyi?), Dolaylı Tümleç (nerede?) ve Zarf Tümleci (ne zaman?) dizilir. Sıfatlar ise niteledikleri ismin hemen önündedir.',
        formula: 'Özne + Fiil + Nesne + Dolaylı Tümleç (Yer) + Zarf Tümleci (Zaman)',
        examples: [
          { en: 'The teacher writes the book in the office today.', tr: 'Öğretmen kitabı bugün ofiste yazar.' },
          { en: 'The nurse works in the hospital.', tr: 'Hemşire hastanede çalışır.' },
          { en: 'The tall nurse works in the far hospital.', tr: 'Uzun hemşire uzak hastanede çalışır.' },
        ],
      },
      {
        id: 'r-511-514',
        code: '511–514',
        title: 'Fiil Cümlelerinde "a" ile "the" Nasıl Seçilir?',
        mantik:
          'Çok pratik bir Türkçe pusulan var: Nesne "-ı / -i / -u / -ü" almışsa ("kitabı", "çiçeği") → BELİRTİLİDİR → "the" koy. Nesne eksiz veya "bir ..." ise ("bir kitap", "bir çiçek") → BELİRTİSİZDİR → "a" koy. Özne ve dolaylı tümleçte Türkçede ek farkı olmadığı için varsayılan "the" kullanılır; özellikle "belirsiz / herhangi bir" denirse "a" konur. Çoğul belirsizde asla "a" gelmez!',
        table: {
          caption: 'Tek Bakışta "a" vs "the" Matrisi',
          headers: ['Türkçe Cümle', 'İngilizce', 'Kural'],
          rows: [
            ['Doktor kitabı yazar.', 'The doctor writes the book.', 'Özne belirli (the) + Belirtili nesne (kitabı → the)'],
            ['(Belirsiz) bir doktor kitabı yazar.', 'A doctor writes the book.', 'Belirsiz özne (a) + Belirtili nesne (the)'],
            ['Doktor (herhangi) bir kitap yazar.', 'The doctor writes a book.', 'Belirli özne (the) + Belirtisiz nesne (a)'],
            ['(Belirsiz) bir doktor (herhangi) bir kitap yazar.', 'A doctor writes a book.', 'İkisi de belirsiz (a ... a)'],
            ['Dişçiler uyur. / (Belirsiz) Dişçiler uyur.', 'The dentists sleep. / Dentists sleep.', '512: Çoğul belirsiz asla "a" almaz'],
            ['Dişçi evde uyur.', 'The dentist sleeps in the house.', '514: Özne + dolaylı tümleç varsayılan "the"'],
          ],
        },
        examples: [
          { en: 'I want the flower. / I want a flower.', tr: 'Çiçeği isterim. / (Herhangi) bir çiçek isterim.' },
          { en: 'A dentist sleeps in a house.', tr: '(Belirsiz) bir dişçi (herhangi) bir evde uyur.' },
        ],
      },
      {
        id: 'r-515',
        code: '515',
        title: '"want" ve "like" Fiillerinin Çift Zaman Anlamı',
        mantik:
          'Türkçede "Kitap isterim" de deriz "Kitap istiyorum" da deriz. İngilizcede "want" (istemek) ve "like" (sevmek) fiilleri sadece geniş zamanla kurulur ama Türkçedeki hem geniş (-er/-ar) hem şimdiki (-yor) zaman anlamını tek başına karşılar!',
        examples: [
          { en: 'I want a book.', tr: 'Kitap isterim. / Kitap istiyorum.' },
          { en: 'I like football.', tr: 'Futbol severim. / Futbol seviyorum.' },
          { en: 'I like the flowers.', tr: 'Çiçekleri severim. / Çiçekleri seviyorum.' },
          { en: 'I want a flower.', tr: 'Çiçek isterim. / Çiçek istiyorum.' },
        ],
        pitfall:
          '"I am wanting" veya "I am liking" DEMEYİN! Şu an istiyor/seviyor olsan bile "I want" / "I like" kullanılır.',
      },
    ],
    drills: [
      {
        id: 'd5-1',
        tr: 'O (bayan) çalışır.',
        hint: 'She + work + -s',
        acceptedAnswers: ['She works.'],
        ruleRef: '504',
        explanation: '3. tekil şahısta (She) fiilin sonuna -s eklenir.',
      },
      {
        id: 'd5-2',
        tr: 'O (bayan) ağlar.',
        hint: 'cry → ünsüz + y → -ies',
        acceptedAnswers: ['She cries.'],
        ruleRef: '506',
        explanation: '"cry" fiilinde "y" düşer, "-ies" eklenir: She cries.',
      },
      {
        id: 'd5-3',
        tr: 'O (erkek) dener.',
        hint: 'try → -ies',
        acceptedAnswers: ['He tries.'],
        ruleRef: '506',
        explanation: '"try" → "tries": He tries.',
      },
      {
        id: 'd5-4',
        tr: 'O gitmez.',
        hint: "He/She doesn't + yalın fiil",
        acceptedAnswers: ["He doesn't go.", "She doesn't go.", 'He does not go.', 'She does not go.'],
        ruleRef: '507',
        explanation: '"doesn’t" gelince fiildeki -es kalkar ve "go" yalın kalır.',
      },
      {
        id: 'd5-5',
        tr: 'O gider mi?',
        hint: 'Does + he/she + go?',
        acceptedAnswers: ['Does he go?', 'Does she go?'],
        ruleRef: '508',
        explanation: '3. tekil şahıs sorusunda "Does" başa gelir, fiil yalın kalır.',
      },
      {
        id: 'd5-6',
        tr: 'Sen oturmaz mısın?',
        hint: "Don't you ...?",
        acceptedAnswers: ["Don't you sit?"],
        ruleRef: '509',
        explanation: 'Geniş zamanda olumsuz soru başa "Don’t" getirerek kurulur.',
      },
      {
        id: 'd5-7',
        tr: 'O çalışmaz mı?',
        hint: "Doesn't he/she ...?",
        acceptedAnswers: ["Doesn't he work?", "Doesn't she work?"],
        ruleRef: '509',
        explanation: '"Doesn’t" başa gelir, "work" yalın kalır.',
      },
      {
        id: 'd5-8',
        tr: 'Uzun hemşire uzak hastanede çalışır.',
        hint: 'Özne + Fiil + Dolaylı Tümleç (510)',
        acceptedAnswers: ['The tall nurse works in the far hospital.'],
        ruleRef: '510',
        explanation: 'Sıfatlar ismin önünde: The tall nurse + works + in the far hospital.',
      },
      {
        id: 'd5-9',
        tr: '(Belirsiz) bir doktor (herhangi) bir kitap yazar.',
        hint: 'A ... writes a ...',
        acceptedAnswers: ['A doctor writes a book.'],
        ruleRef: '511 & 513',
        explanation: 'Hem özne hem nesne belirsiz tekil olduğu için ikisi de "a" alır.',
      },
      {
        id: 'd5-10',
        tr: '(Belirsiz) Dişçiler uyur.',
        hint: 'Çoğul belirsizde "the" ve "a" yok!',
        acceptedAnswers: ['Dentists sleep.'],
        ruleRef: '512',
        explanation: 'Belirsiz çoğul özne ek almaz ve çoğul fiil yalın kalır.',
      },
      {
        id: 'd5-11',
        tr: 'Çiçekleri seviyorum.',
        hint: 'like = geniş zamanla şimdiki anlam!',
        acceptedAnswers: ['I like the flowers.'],
        ruleRef: '515',
        explanation: '"like" sadece geniş zamanla kurulup "seviyorum" anlamı da verir; "çiçekleri" belirtili olduğu için "the flowers".',
      },
      {
        id: 'd5-12',
        tr: 'Çiçek istiyorum.',
        hint: 'want + belirsiz tekil çiçek',
        acceptedAnswers: ['I want a flower.'],
        ruleRef: '515',
        explanation: '"want" geniş zamanla "istiyorum" anlamı verir; "çiçek" belirtisiz nesne olduğundan "a flower".',
      },
    ],
    quickChecks: [
      {
        id: 'qc5-1',
        prompt: 'Kural 507’ye göre hangisi DOĞRUDUR?',
        options: ["He doesn't work.", "He doesn't works.", "He don't work.", "He isn't work."],
        correctIndex: 0,
        explanation: '"doesn’t" gelince fiildeki -s takısı mutlaka düşer.',
      },
      {
        id: 'qc5-2',
        prompt: '"teach", "go" ve "study" fiillerinin "She" ile doğru çekimi hangisidir?',
        options: [
          'teaches / goes / studies',
          'teachs / gos / studys',
          'teaches / gos / studies',
          'teach / go / study',
        ],
        correctIndex: 0,
        explanation: 'Kural 505 (-es: teaches, goes) ve Kural 506 (ünsüz + y → -ies: studies).',
      },
      {
        id: 'qc5-3',
        prompt: '"Doktor kitabı yazar." ve "Doktor bir kitap yazar." farkı hangisidir?',
        options: [
          'The doctor writes the book. / The doctor writes a book.',
          'A doctor writes the book. / The doctor writes the book.',
          'The doctor write the book. / The doctor write a book.',
          'Doctor writes book. / Doctor writes a book.',
        ],
        correctIndex: 0,
        explanation: 'Kural 513: Belirtili nesne ("kitabı") → "the", belirtisiz nesne ("bir kitap") → "a".',
      },
      {
        id: 'qc5-4',
        prompt: '"Çiçek istiyorum." cümlesinin doğru İngilizcesi hangisidir?',
        options: ['I want a flower.', 'I am wanting a flower.', 'I wants a flower.', 'I want flower.'],
        correctIndex: 0,
        explanation: 'Kural 515: "want" ve "like" geniş zamanla kurulur ve şimdiki zaman anlamı da taşır.',
      },
      {
        id: 'qc5-5',
        prompt: '"Hemşire hastanede çalışır." cümlesinde doğru öğe sıralaması hangisidir?',
        options: [
          'The nurse works in the hospital.',
          'The nurse in the hospital works.',
          'Works the nurse in the hospital.',
          'The nurse is work in the hospital.',
        ],
        correctIndex: 0,
        explanation: 'Kural 510: Özne + Fiil + (Nesne) + Dolaylı Tümleç + Zarf Tümleci.',
      },
    ],
    dialogueHint: '5. Hafta Tam Diyalog: What do you study? — I’m studying theology. And you? — I’m studying engineering.',
    songHint: 'Madonna · Like A Prayer (5. Hafta): "Just like a prayer / Your voice can take me there..."',
  },
];
