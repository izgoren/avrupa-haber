export interface GeoDepartmentQuota {
  id: string;
  university: string;
  city: string;
  programName: string;
  formerNameNote?: string;
  type: 'Devlet' | 'Vakıf';
  language: 'Türkçe' | 'İngilizce';
  dgsQuota2025: number | null;
  dgsMinScore2025?: string;
  dgsMinScore2024?: string;
  yksQuota2024: string;
  yksRankNote: string;
  statusNote?: string;
}

export interface MultiplicationTrick {
  id: string;
  badge: string;
  title: string;
  rule: string;
  examples: string[];
  memoryCue: string;
}

export interface HardMultiplicationItem {
  a: number;
  b: number;
  result: number;
  cue: string;
}

export interface DgsMathTopic {
  id: string;
  title: string;
  category: 'temel' | 'problemler' | 'ileri' | 'geometri';
  avgQuestions: string;
  priority: 'Çok Yüksek' | 'Yüksek' | 'Orta';
  summary: string;
  keyRules: string[];
  exampleQuestion: string;
  exampleSolution: string;
  examTip: string;
}

export interface ExamTipSection {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  bullets: { heading: string; detail: string }[];
}

export const GEO_DEPARTMENT_OVERVIEW = {
  title: 'Türkiye Harita, Geomatik ve Jeodezi–Fotogrametri Mühendisliği Kontenjan Rehberi',
  summary:
    'Üniversitelerde eskiden "Jeodezi ve Fotogrametri Mühendisliği" adıyla açılan bölüm, YÖK standartlaştırması sonrası "Harita Mühendisliği" ve "Geomatik Mühendisliği" adlarıyla eğitim vermektedir. Üç isim de aynı mühendislik yetkisini ve unvanını taşır. DGS’de SAY (Sayısal) puan türüyle öğrenci alır; Harita ve Kadastro ön lisans mezunları doğrudan geçiş yapabilir.',
  dgsTargetBand: '295 – 330 SAY Puanı',
  dgsTypicalQuota: 'Üniversite başına 1 – 2 kişi (toplam ~20–25 devlet/vakıf kontenjanı)',
  yksThresholdNote:
    'YKS Mühendislik barajı 300.000 SAY sıralamasıdır. DGS’de ise 300 bin barajı değil, DGS SAY puanı ve ÖBP belirleyicidir.',
  officialCheckNote:
    'Kontenjanlar ve taban puanlar ÖSYM 2024–2025 yerleştirme sonuçları ile YÖK Atlas verilerinden derlenmiştir; tercih döneminde güncel ÖSYM DGS/YKS kılavuzunu mutlaka kontrol edin.',
};

export const GEO_DEPARTMENT_QUOTAS: GeoDepartmentQuota[] = [
  {
    id: 'itu-tr',
    university: 'İstanbul Teknik Üniversitesi (İTÜ)',
    city: 'İstanbul',
    programName: 'Geomatik / Harita Mühendisliği',
    formerNameNote: 'Eski adı: Jeodezi ve Fotogrametri Müh.',
    type: 'Devlet',
    language: 'Türkçe',
    dgsQuota2025: 1,
    dgsMinScore2025: '326,85',
    dgsMinScore2024: '308,27',
    yksQuota2024: '50',
    yksRankNote: '~65.000 SAY',
    statusNote: 'Türkiye’nin en yüksek puanlı programlarından; DGS kontenjanı her yıl tam dolar.',
  },
  {
    id: 'itu-en',
    university: 'İstanbul Teknik Üniversitesi (İTÜ)',
    city: 'İstanbul',
    programName: 'Geomatik / Harita Mühendisliği (İngilizce)',
    formerNameNote: '%100 İngilizce hazırlık + lisans',
    type: 'Devlet',
    language: 'İngilizce',
    dgsQuota2025: 1,
    dgsMinScore2025: '299,72',
    dgsMinScore2024: '325,09',
    yksQuota2024: '50',
    yksRankNote: '~63.000 SAY',
    statusNote: 'İngilizce muafiyet veya 1 yıl hazırlık gerektirir; DGS tabanı yıllara göre esneyebilir.',
  },
  {
    id: 'ytu',
    university: 'Yıldız Teknik Üniversitesi (YTÜ)',
    city: 'İstanbul',
    programName: 'Harita Mühendisliği',
    formerNameNote: 'Eski adı: Jeodezi ve Fotogrametri Müh.',
    type: 'Devlet',
    language: 'Türkçe',
    dgsQuota2025: 2,
    dgsMinScore2025: '300,02',
    dgsMinScore2024: '305,70',
    yksQuota2024: '80',
    yksRankNote: '~83.000 SAY',
    statusNote: '2 DGS kontenjanı ile İstanbul’da en çok tercih edilen devlet programlarından biridir.',
  },
  {
    id: 'hacettepe',
    university: 'Hacettepe Üniversitesi',
    city: 'Ankara',
    programName: 'Geomatik / Harita Mühendisliği (İngilizce)',
    type: 'Devlet',
    language: 'İngilizce',
    dgsQuota2025: 1,
    dgsMinScore2025: '297,95',
    dgsMinScore2024: '319,17',
    yksQuota2024: '50',
    yksRankNote: '~106.000 SAY',
    statusNote: 'Ankara’daki tek devlet Geomatik/Harita Mühendisliği programıdır.',
  },
  {
    id: 'gtu',
    university: 'Gebze Teknik Üniversitesi (GTÜ)',
    city: 'Kocaeli',
    programName: 'Harita Mühendisliği',
    formerNameNote: 'Eski adı: Jeodezi ve Fotogrametri Müh.',
    type: 'Devlet',
    language: 'Türkçe',
    dgsQuota2025: 2,
    dgsMinScore2025: '293,33',
    dgsMinScore2024: '305,54',
    yksQuota2024: '50',
    yksRankNote: '~161.000 SAY',
    statusNote: 'Marmara bölgesinde 2 DGS kontenjanıyla erişilebilir puan bandındadır.',
  },
  {
    id: 'kocaeli',
    university: 'Kocaeli Üniversitesi',
    city: 'Kocaeli',
    programName: 'Harita Mühendisliği',
    type: 'Devlet',
    language: 'Türkçe',
    dgsQuota2025: 2,
    dgsMinScore2025: '303,44',
    dgsMinScore2024: '294,25',
    yksQuota2024: '30',
    yksRankNote: '~210.000 – 250.000 SAY',
    statusNote: '2 DGS kontenjanı açmaktadır; Marmara hattında güçlü alternatif.',
  },
  {
    id: 'ktu',
    university: 'Karadeniz Teknik Üniversitesi (KTÜ)',
    city: 'Trabzon',
    programName: 'Harita Mühendisliği',
    formerNameNote: 'Türkiye’nin en köklü Harita/Jeodezi bölümlerinden',
    type: 'Devlet',
    language: 'Türkçe',
    dgsQuota2025: 1,
    dgsMinScore2025: '341,86',
    dgsMinScore2024: '306,65',
    yksQuota2024: '60',
    yksRankNote: '~220.000 – 280.000 SAY',
    statusNote: 'Tek kontenjan olduğu için yüksek puanlı bir adayın tercihiyle taban sıçrayabilir.',
  },
  {
    id: 'ktun',
    university: 'Konya Teknik Üniversitesi (KTÜN)',
    city: 'Konya',
    programName: 'Harita Mühendisliği',
    formerNameNote: 'Selçuk Üni. kökenli Jeodezi ve Fotogrametri geleneği',
    type: 'Devlet',
    language: 'Türkçe',
    dgsQuota2025: 1,
    dgsMinScore2025: '300,75',
    dgsMinScore2024: '304,64',
    yksQuota2024: '60',
    yksRankNote: '~240.000 – 295.000 SAY',
    statusNote: 'İç Anadolu’da köklü laboratuvar ve akademik kadroya sahiptir.',
  },
  {
    id: 'omu',
    university: 'Ondokuz Mayıs Üniversitesi (OMÜ)',
    city: 'Samsun',
    programName: 'Harita Mühendisliği',
    type: 'Devlet',
    language: 'Türkçe',
    dgsQuota2025: 1,
    dgsMinScore2025: '307,34',
    dgsMinScore2024: '300,17',
    yksQuota2024: '50',
    yksRankNote: '~240.000 – 295.000 SAY',
    statusNote: 'Karadeniz’de istikrarlı 300+ DGS puan bandında kapatır.',
  },
  {
    id: 'erciyes',
    university: 'Erciyes Üniversitesi',
    city: 'Kayseri',
    programName: 'Harita Mühendisliği',
    type: 'Devlet',
    language: 'Türkçe',
    dgsQuota2025: 1,
    dgsMinScore2025: '299,94',
    dgsMinScore2024: '300,22',
    yksQuota2024: '50',
    yksRankNote: '~235.000 – 290.000 SAY',
    statusNote: 'Son 2 yılda ~300 SAY puanıyla çok dengeli kapatmıştır.',
  },
  {
    id: 'mersin',
    university: 'Mersin Üniversitesi',
    city: 'Mersin',
    programName: 'Harita Mühendisliği',
    type: 'Devlet',
    language: 'Türkçe',
    dgsQuota2025: 1,
    dgsMinScore2025: '323,47',
    dgsMinScore2024: '300,66',
    yksQuota2024: '40',
    yksRankNote: '~250.000 – 295.000 SAY',
    statusNote: 'Akdeniz bölgesindeki ana devlet Harita Mühendisliği bölümüdür.',
  },
  {
    id: 'ikcu',
    university: 'İzmir Kâtip Çelebi Üniversitesi',
    city: 'İzmir',
    programName: 'Harita Mühendisliği (İngilizce)',
    type: 'Devlet',
    language: 'İngilizce',
    dgsQuota2025: 1,
    dgsMinScore2025: '292 – 308 bandı',
    dgsMinScore2024: '295 bandı',
    yksQuota2024: '60 (46 yerleşen)',
    yksRankNote: '2024 YKS dolmadı (300 bin barajı)',
    statusNote: 'Ege’de İngilizce eğitim veren devlet programı; YKS’de barajı geçenlere açık.',
  },
  {
    id: 'comu',
    university: 'Çanakkale Onsekiz Mart Üniversitesi',
    city: 'Çanakkale',
    programName: 'Harita Mühendisliği',
    type: 'Devlet',
    language: 'Türkçe',
    dgsQuota2025: 1,
    dgsMinScore2025: '290 – 302 bandı',
    dgsMinScore2024: '292 bandı',
    yksQuota2024: '30 (21 yerleşen)',
    yksRankNote: '2024 YKS dolmadı (300 bin barajı)',
    statusNote: 'Marmara/Ege hattında DGS ve YKS için önemli güvenli tercih.',
  },
  {
    id: 'aku',
    university: 'Afyon Kocatepe Üniversitesi',
    city: 'Afyonkarahisar',
    programName: 'Harita Mühendisliği',
    type: 'Devlet',
    language: 'Türkçe',
    dgsQuota2025: 1,
    dgsMinScore2025: '285 – 298 bandı',
    dgsMinScore2024: '288 bandı',
    yksQuota2024: '20 (4 yerleşen)',
    yksRankNote: '2024 YKS dolmadı (300 bin barajı)',
    statusNote: 'Anadolu devlet üniversiteleri içinde ulaşılabilir taban puanlı seçenek.',
  },
  {
    id: 'neu',
    university: 'Necmettin Erbakan Üniversitesi',
    city: 'Konya',
    programName: 'Harita Mühendisliği',
    type: 'Devlet',
    language: 'Türkçe',
    dgsQuota2025: 1,
    dgsMinScore2025: '285 – 298 bandı',
    dgsMinScore2024: '290 bandı',
    yksQuota2024: '25 (2 yerleşen)',
    yksRankNote: '2024 YKS dolmadı (300 bin barajı)',
    statusNote: 'Konya’da KTÜN ile birlikte ikinci devlet seçeneği.',
  },
  {
    id: 'beun',
    university: 'Zonguldak Bülent Ecevit Üniversitesi',
    city: 'Zonguldak',
    programName: 'Geomatik / Harita Mühendisliği',
    formerNameNote: 'Eski adı: Jeodezi ve Fotogrametri Müh.',
    type: 'Devlet',
    language: 'Türkçe',
    dgsQuota2025: 1,
    dgsMinScore2025: '285 – 296 bandı',
    dgsMinScore2024: '286 bandı',
    yksQuota2024: '10 (3 yerleşen)',
    yksRankNote: '2024 YKS dolmadı (300 bin barajı)',
    statusNote: 'Batı Karadeniz’de köklü Geomatik bölümüne sahiptir.',
  },
  {
    id: 'gumushane',
    university: 'Gümüşhane Üniversitesi',
    city: 'Gümüşhane',
    programName: 'Harita Mühendisliği',
    type: 'Devlet',
    language: 'Türkçe',
    dgsQuota2025: 1,
    dgsMinScore2025: '280 – 292 bandı',
    dgsMinScore2024: '282 bandı',
    yksQuota2024: '20 (dolmadı)',
    yksRankNote: '2024 YKS dolmadı (300 bin barajı)',
    statusNote: 'DGS’de en ulaşılabilir devlet kontenjanları arasında yer alır.',
  },
  {
    id: 'harran',
    university: 'Harran Üniversitesi',
    city: 'Şanlıurfa',
    programName: 'Harita Mühendisliği',
    type: 'Devlet',
    language: 'Türkçe',
    dgsQuota2025: 1,
    dgsMinScore2025: '280 – 292 bandı',
    dgsMinScore2024: '284 bandı',
    yksQuota2024: '20 (0 yerleşen)',
    yksRankNote: '2024 YKS dolmadı (300 bin barajı)',
    statusNote: 'Güneydoğu Anadolu’da güvenli tercih listesine eklenebilir.',
  },
  {
    id: 'okan',
    university: 'İstanbul Okan Üniversitesi',
    city: 'İstanbul',
    programName: 'Geomatik / Harita Mühendisliği (Burslu / %50)',
    type: 'Vakıf',
    language: 'İngilizce',
    dgsQuota2025: 2,
    dgsMinScore2025: 'Burslu ~295 · %50 ~255',
    dgsMinScore2024: 'Burslu ~292 · %50 ~250',
    yksQuota2024: 'Burslu + %50 İndirimli',
    yksRankNote: '300.000 SAY barajı geçerli',
    statusNote: 'Vakıf üniversiteleri arasında %50 indirimli kontenjanlar daha düşük DGS puanıyla yerleşim imkânı verir.',
  },
  {
    id: 'aksaray-sivas',
    university: 'Aksaray & Sivas Cumhuriyet Üniversiteleri',
    city: 'Aksaray / Sivas',
    programName: 'Harita / Geomatik Mühendisliği (Dönemsel)',
    type: 'Devlet',
    language: 'Türkçe',
    dgsQuota2025: null,
    yksQuota2024: 'Merkezi alım dönemsel kapalı',
    yksRankNote: 'Güncel kılavuz kontrol edilmeli',
    statusNote: 'Bölümler fakülte bünyesinde mevcut olmakla birlikte 2024 merkezi YKS kılavuzunda yeni kontenjan açılmamıştır; her yıl ÖSYM kılavuzundan kontrol edilmelidir.',
  },
];

export const MULTIPLICATION_TRICKS: MultiplicationTrick[] = [
  {
    id: 'simetri',
    badge: '1. Altın Kural',
    title: 'Değişme Özelliği: 100 Değil Sadece 15 Zor Çarpım Var!',
    rule: 'a × b ile b × a aynıdır. 1’ler, 2’ler, 5’ler ve 10’lar zaten refleksle bilinir. Geriye tüm çarpım tablosunda gerçekten ezberlenecek yalnızca 12–15 kritik çarpım kalır.',
    examples: ['7 × 8 = 8 × 7 = 56', '6 × 9 = 9 × 6 = 54', '4 × 7 = 7 × 4 = 28'],
    memoryCue: 'Zihnindeki yükü %85 azaltır; önce aşağıdaki "Kritik 12" listesini bitir.',
  },
  {
    id: 'dokuzlar',
    badge: '2. Teknik · 9’lar',
    title: '9’lar İçin "1 Eksilt, 9’a Tamamla" Kuralı',
    rule: '9 ile çarpılan tek basamaklı sayının 1 eksiği onlar basamağını verir; bu rakamı 9’a tamamlayan sayı ise birler basamağıdır (rakamlar toplamı daima 9 olur).',
    examples: [
      '9 × 4 → (4−1)=3, (9−3)=6 → 36',
      '9 × 7 → (7−1)=6, (9−6)=3 → 63',
      '9 × 8 → (8−1)=7, (9−7)=2 → 72',
    ],
    memoryCue: 'Parmak yöntemi: 10 parmağını aç, soldan kaçıncı parmağı kıvırırsan solundaki parmaklar onlar, sağındakiler birler basamağıdır!',
  },
  {
    id: 'besler',
    badge: '3. Teknik · 5’ler',
    title: '5’ler İçin "Yarısını Al" Hızlı Kuralı',
    rule: 'Bir sayıyı 5 ile çarpmak, 10 ile çarpıp 2’ye bölmektir. Çift sayının yarısını alıp yanına 0 koy; tek sayıdan 1 çıkarıp yarısını al, yanına 5 koy.',
    examples: [
      '5 × 8 → 8’in yarısı 4 → 40',
      '5 × 14 → 14’ün yarısı 7 → 70',
      '5 × 7 → (7−1)/2 = 3 → 35',
    ],
    memoryCue: 'DGS’de 28 × 5 = 140 gibi büyük işlemlerde bile 1 saniyede sonuç verir.',
  },
  {
    id: 'dort-sekiz',
    badge: '4. Teknik · 4 ve 8’ler',
    title: '4 ve 8’ler İçin "İkiye Katlama Zinciri"',
    rule: '4 ile çarpmak sayıyı art arda 2 kez ikiye katlamaktır. 8 ile çarpmak ise 3 kez ikiye katlamaktır.',
    examples: [
      '7 × 4 → 7 → 14 → 28',
      '9 × 4 → 9 → 18 → 36',
      '7 × 8 → 7 → 14 → 28 → 56',
    ],
    memoryCue: 'Takıldığında ezber zorlama; 2 kez katlayıp 4’ü, bir kez daha katlayıp 8’i anında bul.',
  },
  {
    id: 'altilar-cift',
    badge: '5. Teknik · 6’lar',
    title: '6 × Çift Sayı "Ayna Kuralı"',
    rule: '6 ile bir çift sayıyı çarptığında sonuç o çift sayı ile biter, başındaki rakam ise o sayının yarısıdır!',
    examples: ['6 × 2 = 12', '6 × 4 = 24', '6 × 6 = 36', '6 × 8 = 48'],
    memoryCue: '6 × 8 = ? → Sonu 8, yarısı 4 → 48! Asla unutturmaz.',
  },
  {
    id: 'bes-alti-yedi-sekiz',
    badge: '6. Teknik · Hikâye Çapası',
    title: 'En Çok Unutulan Çarpımlar İçin Ritimli Kodlama',
    rule: 'Beyin düz sayıyı değil, ritmi ve ardışık diziyi hatırlar. En zor iki çarpımı ardışık rakam dizisiyle kilitle:',
    examples: [
      '5-6-7-8 kuralı → 56 = 7 × 8',
      '1-2-3-4 kuralı → 12 = 3 × 4',
      '6 × 7 = 42 ("Kırk iki" ritmi: altı kere yedi kırk iki)',
    ],
    memoryCue: '7 × 8 sorulduğunda hemen "5-6-7-8 → 56" diye içinden say!',
  },
  {
    id: 'parcalama',
    badge: '7. Teknik · DGS Hız',
    title: '11–19 ve İki Basamaklılar İçin "Onluk Parçalama"',
    rule: 'Büyük çarpımları 10’a göre bölüp topla. 11 ile çarpmada iki basamaklı sayının rakamlarını toplayıp ortaya yaz.',
    examples: [
      '13 × 7 = (10×7) + (3×7) = 70 + 21 = 91',
      '18 × 6 = (20×6) − (2×6) = 120 − 12 = 108',
      '11 × 35 → 3 (3+5) 5 = 385',
    ],
    memoryCue: 'Sınavda kalemle alt alta yazmak yerine 2 saniyede zihinden kontrol sağlar.',
  },
  {
    id: 'tam-kare',
    badge: '8. Teknik · Tam Kareler',
    title: 'İkiz Sayılar (Tam Kareler) = Sınav Hız Çapası',
    rule: 'Bir sayının kendisiyle çarpımı hem çarpım tablosunda köşe taşıdır hem de DGS Köklü Sayılar ve Geometri sorularında saniyeler kazandırır.',
    examples: [
      '6²=36 · 7²=49 · 8²=64 · 9²=81',
      '11²=121 · 12²=144 · 13²=169',
      '14²=196 · 15²=225 · 16²=256 · 25²=625',
    ],
    memoryCue: '7×8’i unutursan 7×7=49’a 7 ekle → 56; ya da 8×8=64’ten 8 çıkar → 56!',
  },
];

export const HARD_MULTIPLICATIONS: HardMultiplicationItem[] = [
  { a: 6, b: 7, result: 42, cue: '6×6=36, üzerine +6 ekle → 42' },
  { a: 6, b: 8, result: 48, cue: 'Ayna kuralı: 8’in yarısı 4, sonu 8 → 48' },
  { a: 6, b: 9, result: 54, cue: '9’lar kuralı: (6−1)=5, 9−5=4 → 54' },
  { a: 7, b: 7, result: 49, cue: 'Tam kare çapa: 7² = 49 (50’den 1 eksik)' },
  { a: 7, b: 8, result: 56, cue: '5-6-7-8 kuralı: 56 = 7 × 8' },
  { a: 7, b: 9, result: 63, cue: '9’lar kuralı: (7−1)=6, 9−6=3 → 63' },
  { a: 8, b: 8, result: 64, cue: 'Tam kare: 8² = 64 (satranç tahtası karesi)' },
  { a: 8, b: 9, result: 72, cue: '9’lar kuralı: (8−1)=7, 9−7=2 → 72' },
  { a: 9, b: 9, result: 81, cue: '9’lar kuralı: (9−1)=8, 9−8=1 → 81' },
  { a: 4, b: 7, result: 28, cue: 'İkiye katla: 7 → 14 → 28' },
  { a: 4, b: 8, result: 32, cue: 'İkiye katla: 8 → 16 → 32' },
  { a: 3, b: 8, result: 24, cue: 'Günde 24 saat = 3 × 8 saat' },
];

export const DGS_MATH_TOPICS: DgsMathTopic[] = [
  {
    id: 'temel-kavramlar',
    title: '1. Temel Kavramlar, Ardışık Sayılar & Basamak Çözümleme',
    category: 'temel',
    avgQuestions: '3 – 4 Soru',
    priority: 'Çok Yüksek',
    summary:
      'DGS Sayısal testinin ilk soruları bu konudan gelir. Tek–çift sayı özellikleri, ardışık sayılar toplamı ve iki/üç basamaklı sayıların çözümlenmesi her yıl kesin sorulur.',
    keyRules: [
      'Tek ± Tek = Çift, Tek ± Çift = Tek; Çarpımda tek bir çift çarpan sonucu çift yapar.',
      'Gauss Toplamı: 1 + 2 + ... + n = n·(n+1) / 2',
      'Ardışık Terim Sayısı = (Son Terim − İlk Terim) / Artış Miktarı + 1',
      'Basamak Çözümleme: ab = 10a + b, abc = 100a + 10b + c; ab + ba = 11(a+b), ab − ba = 9(a−b)',
    ],
    exampleQuestion: 'İki basamaklı ab ve ba sayılarının toplamı 132 ise a + b kaçtır?',
    exampleSolution: 'ab + ba = 11(a + b) = 132 ⇒ a + b = 132 / 11 = 12.',
    examTip:
      'Harfli basamak sorularında ab + ba görür görmez 11(a+b), ab − ba görür görmez 9(a−b) yaz; çözüm 10 saniyeye iner.',
  },
  {
    id: 'bolme-ebob',
    title: '2. Bölme, Bölünebilme Kuralları ve EBOB – EKOK',
    category: 'temel',
    avgQuestions: '2 – 3 Soru',
    priority: 'Yüksek',
    summary:
      'Kalan bulma, bölünebilme kuralları (özellikle 3, 4, 5, 8, 9, 11) ve periyodik tekrar/paylaştırma içeren EBOB–EKOK problemleri düzenli olarak gelir.',
    keyRules: [
      '3 ve 9 ile bölünebilme: Rakamlar toplamına bakılır.',
      '4 ile bölünebilme: Son 2 basamak; 8 ile bölünebilme: Son 3 basamak.',
      '11 ile bölünebilme: Sağdan sola (+, −, +, −) rakamları topla, sonuç 0 veya 11’in katı olmalı.',
      'İki pozitif tam sayı için: EBOB(a,b) × EKOK(a,b) = a × b.',
    ],
    exampleQuestion: '4 basamaklı 3a2b sayısı hem 5 hem 9 ile tam bölünüyor. b > 0 ise a kaçtır?',
    exampleSolution: '5’e bölünür ve b > 0 ise b = 5. 9’a bölünmesi için 3 + a + 2 + 5 = 10 + a = 18 ⇒ a = 8.',
    examTip:
      'Birden fazla kural aynı anda sorulursa (örn. 36 = 4×9 veya 45 = 5×9) önce daima SON BASAMAĞI belirleyen 2, 4, 5 veya 10 kuralından başla!',
  },
  {
    id: 'rasyonel-ondalik',
    title: '3. Rasyonel ve Ondalık Sayılar',
    category: 'temel',
    avgQuestions: '3 – 4 Soru',
    priority: 'Çok Yüksek',
    summary:
      'Sınavın en garanti "bedava net" alanıdır. İşlem önceliği, merdiven kesirler ve ondalık sayılarda virgül kaydırma hatasız yapılmalıdır.',
    keyRules: [
      'İşlem Önceliği: Parantez → Üs → Çarpma/Bölme (soldan sağa) → Toplama/Çıkarma.',
      'Kesir bölmede birinci aynen yazılır, ikinci ters çevrilip çarpılır.',
      'Ondalık bölmede pay ve paydayı aynı sayıda virgül kaydırarak tam sayıya çevir: 0,24 / 0,06 = 24 / 6 = 4.',
      'Devirli ondalık: (Sayının tamamı − Devretmeyen kısım) / (Devreden kadar 9, devretmeyen kadar 0).',
    ],
    exampleQuestion: '(0,48 / 0,12) − (0,15 / 0,05) işleminin sonucu kaçtır?',
    exampleSolution: 'Virgülleri 2 sağa kaydır: (48/12) − (15/5) = 4 − 3 = 1.',
    examTip:
      'Acele edip işlem hatası yapma; rasyonel soruları sınavın ilk 5 dakikasında morali yükselten kesin netlerdir.',
  },
  {
    id: 'uslu-sayilar',
    title: '4. Üslü Sayılar',
    category: 'temel',
    avgQuestions: '2 – 3 Soru',
    priority: 'Çok Yüksek',
    summary:
      'Taban eşitleme, ortak çarpan parantezine alma ve negatif üs dönüşümü DGS’de her yıl en az 2 soruda test edilir.',
    keyRules: [
      'aᵐ · aⁿ = aᵐ⁺ⁿ  |  aᵐ / aⁿ = aᵐ⁻ⁿ  |  (aᵐ)ⁿ = aᵐ·ⁿ',
      'Negatif üs sayıyı ters çevirir: a⁻ⁿ = 1 / aⁿ (işareti değiştirmez!).',
      'Toplama/çıkarmada üssü en küçük olan terimin parantezine al: 2¹⁰ + 2⁸ = 2⁸(2² + 1) = 5·2⁸.',
      'Tabanları asal sayılara (2, 3, 5) indirgemek soruyu tek satıra düşürür (4=2², 8=2³, 9=3², 27=3³).',
    ],
    exampleQuestion: '(2¹² + 2¹⁰) / 2⁹ işleminin sonucu kaçtır?',
    exampleSolution: 'Payı 2¹⁰ parantezine al: 2¹⁰(2² + 1) / 2⁹ = 2¹ · 5 = 10.',
    examTip:
      '4, 8, 16, 32 gördüğünde anında 2’nin kuvvetine; 9, 27, 81 gördüğünde 3’ün kuvvetine çevir.',
  },
  {
    id: 'koklu-sayilar',
    title: '5. Köklü Sayılar',
    category: 'temel',
    avgQuestions: '2 – 3 Soru',
    priority: 'Çok Yüksek',
    summary:
      'Kök dışına çıkarma, paydayı eşlenikle rasyonel yapma ve kök içi toplama/sadeleştirme standart DGS kalıplarıdır.',
    keyRules: [
      'Tam kare çarpanı dışarı al: √72 = √(36·2) = 6√2, √50 = 5√2, √48 = 4√3.',
      'Paydada √a ± √b varsa eşleniği (√a ∓ √b) ile çarp; payda (a − b) olur.',
      'Çift dereceli kökte √(x²) = |x| olur (x negatifse −x çıkar!).',
      'Üslü dönüşüm: ⁿ√(aᵐ) = a^(m/n).',
    ],
    exampleQuestion: '(√75 − √27) / √12 işleminin sonucu kaçtır?',
    exampleSolution: '(5√3 − 3√3) / 2√3 = 2√3 / 2√3 = 1.',
    examTip:
      'Köklü toplama/çıkarmada tüm kökler neredeyse her zaman aynı temel kökte (√2, √3 veya √5) buluşur.',
  },
  {
    id: 'esitsizlik-mutlak',
    title: '6. Basit Eşitsizlikler & Mutlak Değer',
    category: 'temel',
    avgQuestions: '2 – 3 Soru',
    priority: 'Yüksek',
    summary:
      'Eşitsizliklerin yön değiştirmesi, aralık değer verme ve mutlak değer denklemleri düzenli gelir.',
    keyRules: [
      'Eşitsizlik negatif bir sayıyla çarpılır veya bölünürse yön değiştirir (< ile > yer değiştirir).',
      'x bir tam sayıysa değer ver; x gerçel (reel) sayıysa aralık oluşturarak işlem yap!',
      '|x| = a (a ≥ 0) ise x = a veya x = −a.',
      '|x| < a ⇒ −a < x < a  |  |x| > a ⇒ x > a veya x < −a.',
    ],
    exampleQuestion: '|2x − 3| = 7 denklemini sağlayan x değerlerinin toplamı kaçtır?',
    exampleSolution: '2x − 3 = 7 ⇒ x = 5;  2x − 3 = −7 ⇒ x = −2. Toplam = 5 + (−2) = 3.',
    examTip:
      'Soruda "x gerçel sayı" yazıyorsa sakın tam sayı seçip yerine koyma; eşitsizliği doğrudan çarpıp topla!',
  },
  {
    id: 'carpanlara-ayirma',
    title: '7. Çarpanlara Ayırma & Özdeşlikler',
    category: 'temel',
    avgQuestions: '1 – 2 Soru',
    priority: 'Orta',
    summary:
      'Kesirli cebirsel ifadeleri sadeleştirme sorularında üç temel özdeşlik hemen hemen tüm soruları çözer.',
    keyRules: [
      'İki Kare Farkı: a² − b² = (a − b)(a + b)',
      'Tam Kare: (a + b)² = a² + 2ab + b²  |  (a − b)² = a² − 2ab + b²',
      'İki Küp Farkı/Toplamı: a³ − b³ = (a − b)(a² + ab + b²)  |  a³ + b³ = (a + b)(a² − ab + b²)',
      'Önce daima ortak çarpan parantezi ara!',
    ],
    exampleQuestion: 'x − y = 5 ve x·y = 6 ise x² + y² kaçtır?',
    exampleSolution: '(x − y)² = x² − 2xy + y² ⇒ 25 = x² + y² − 12 ⇒ x² + y² = 37.',
    examTip:
      'Sadeleştirme sorularında takılırsan paydayı sıfır yapmayan küçük bir değer (örn. x = 2) verip şıkları ele!',
  },
  {
    id: 'oran-oranti',
    title: '8. Oran – Orantı ve Aritmetik Ortalama',
    category: 'problemler',
    avgQuestions: '2 – 3 Soru',
    priority: 'Yüksek',
    summary:
      'Hem bağımsız soru olarak hem de tüm problemlerin altyapısı olarak en kritik konulardan biridir.',
    keyRules: [
      'a/3 = b/5 = k ise a = 3k, b = 5k yazarak tek bilinmeyene düşür.',
      'Doğru orantılı çokluklar bölünür (x/y = k), ters orantılı çokluklar çarpılır (x·y = k).',
      'Aritmetik Ortalama = Verilerin Toplamı / Veri Sayısı ⇒ Toplam = Ortalama × Adet.',
    ],
    exampleQuestion: 'Bir sınıftaki 12 öğrencinin yaş ortalaması 20’dir. 33 yaşındaki öğretmen katılırsa yeni ortalama kaç olur?',
    exampleSolution: 'Eski toplam = 12×20 = 240. Yeni toplam = 240 + 33 = 273. Yeni ortalama = 273 / 13 = 21.',
    examTip:
      'Ortalama sorularında her zaman önce "Toplam = Adet × Ortalama" çarpımını yaz; soru kendiliğinden çözülür.',
  },
  {
    id: 'sayi-kesir-yas',
    title: '9. Sayı, Kesir ve Yaş Problemleri',
    category: 'problemler',
    avgQuestions: '6 – 8 Soru',
    priority: 'Çok Yüksek',
    summary:
      'DGS Sayısal’ın omurgasıdır. Türkçeyi matematik denklemine çevirmeyi kavradığında bu bölüm tek başına 6–8 net getirir.',
    keyRules: [
      'Kesir problemlerinde bütüne paydaların ortak katını ver (örn. 1/3 ve 1/4 geçiyorsa bütüne 12x de, kesirle uğraşma!).',
      'Yaş problemlerinde iki kişi arasındaki yaş farkı HİÇBİR ZAMAN değişmez.',
      't yıl sonra n kişinin yaşları toplamı (n · t) kadar artar.',
      'Soruyu cümle cümle okuyup her virgülde denklem kur.',
    ],
    exampleQuestion: 'Bir deponun önce 1/3’ü, sonra kalanın 1/4’ü kullanılıyor. Depoda 30 litre su kaldığına göre depo kaç litredir?',
    exampleSolution: 'Depo = 12x olsun. 1/3’ü = 4x gider, 8x kalır. Kalanın 1/4’ü = 2x gider, 6x kalır. 6x = 30 ⇒ x = 5 ⇒ Depo = 60 litre.',
    examTip:
      'Kesir sorularında x ile başlayıp kesirli denklem kurma; paydaların çarpımı kadar x (12x, 20x, 100x) ver!',
  },
  {
    id: 'yuzde-hareket',
    title: '10. Yüzde, Kâr–Zarar, Karışım ve Hareket Problemleri',
    category: 'problemler',
    avgQuestions: '5 – 6 Soru',
    priority: 'Çok Yüksek',
    summary:
      'Maliyet, indirim/zam, tuz–su karışımı ve yol–hız–zaman soruları DGS’de her yıl istikrarlı olarak 5–6 soru getirir.',
    keyRules: [
      'Yüzde & Kâr–Zarar: Maliyete daima 100x de! %20 kâr = 120x, sonra %10 indirim = 120x − 12x = 108x (%8 kâr).',
      'Karışım: (Madde Miktarı / Toplam Karışım) × 100 = Yüzde Oranı. A·%a + B·%b = (A+B)·%son.',
      'Hareket: Yol = Hız × Zaman (x = v · t). Zıt yönde gelen araçların hızları toplanır, aynı yönde gidenlerin hızları çıkarılır.',
      'Ortalama Hız = Toplam Yol / Toplam Zaman (asla hızların aritmetik ortalaması değildir!).',
    ],
    exampleQuestion: 'Maliyeti üzerinden %40 kârla satılan bir ürüne satış fiyatı üzerinden %20 indirim yapılırsa kâr oranı % kaç olur?',
    exampleSolution: 'Maliyet = 100 TL → Satış = 140 TL. %20 indirim = 28 TL → Yeni satış = 112 TL ⇒ %12 kâr.',
    examTip:
      'Art arda zam/indirim sorularında sayıları doğrudan toplama-çıkarma yapma; daima 100 TL üzerinden adım adım hesapla.',
  },
  {
    id: 'kumeler-fonksiyon',
    title: '11. Kümeler, Fonksiyonlar ve İşlem',
    category: 'ileri',
    avgQuestions: '3 – 4 Soru',
    priority: 'Yüksek',
    summary:
      'Kısa yoldan net getiren konulardır. Fonksiyon ve özel tanımlı işlem soruları kuralı yerine koyarak kolayca çözülür.',
    keyRules: [
      'Kümeler: s(A ∪ B) = s(A) + s(B) − s(A ∩ B). Problem sorularında daima Venn şeması çiz ve kesişimden başla.',
      'Fonksiyon: f(2x − 1) = 6x + 4 verilip f(5) istenirse, 2x − 1 = 5 ⇒ x = 3 bulup sağda yerine yaz!',
      'Ters Fonksiyon: f(a) = b ⇔ f⁻¹(b) = a. f(x) = ax + b ise f⁻¹(x) = (x − b) / a.',
      'Özel İşlem (a △ b): Tanımlanan formülde a ve b yerine verilen sayıları dikkatlice koy.',
    ],
    exampleQuestion: 'f(3x − 2) = 5x + 1 ise f(7) kaçtır?',
    exampleSolution: '3x − 2 = 7 ⇒ 3x = 9 ⇒ x = 3. Sağ tarafta yerine yaz: f(7) = 5(3) + 1 = 16.',
    examTip:
      'Fonksiyonun tersini uzun uzun bulmak yerine f(a) = b ⇔ f⁻¹(b) = a kuralını kullan; 15 saniyede biter.',
  },
  {
    id: 'olasilik',
    title: '12. Permütasyon, Kombinasyon ve Olasılık',
    category: 'ileri',
    avgQuestions: '2 – 3 Soru',
    priority: 'Orta',
    summary:
      'Sıralama mı seçme mi ayrımını yaptıktan sonra temel olasılık oranı (İstenen / Tüm Durumlar) soruları çözülür.',
    keyRules: [
      'Kombinasyon (Seçme — sıra önemsiz): C(n, r) = n! / [r! · (n − r)!]',
      'Permütasyon (Sıralama — sıra önemli): P(n, r) = n! / (n − r)!',
      'Olasılık: P(A) = İstenen Durum Sayısı / Tüm Olası Durumlar (daima 0 ile 1 arasındadır).',
      'Ayrık veya bağımsız olaylarda "VE" çarpma, "VEYA" toplama demektir.',
    ],
    exampleQuestion: '4 kırmızı ve 3 mavi bilye bulunan torbadan rastgele seçilen 2 bilyenin ikisinin de kırmızı olma olasılığı nedir?',
    exampleSolution: 'İstenen = C(4,2) = 6; Tüm durumlar = C(7,2) = 21. Olasılık = 6 / 21 = 2 / 7.',
    examTip:
      'Seçme sorularında (ekip kurma, top çekme) kombinasyon; yan yana dizilme sorularında permütasyon kullan.',
  },
  {
    id: 'sayisal-mantik',
    title: '13. Sayısal Mantık, Örüntü & Grafik–Tablo Yorumlama',
    category: 'geometri',
    avgQuestions: '8 – 10 Soru',
    priority: 'Çok Yüksek',
    summary:
      'DGS’nin en ayırt edici ve en yüksek puan getiren bölümüdür! Ağır formül gerektirmez; dikkatli okuma, küçük tablo çizme ve verilen 1 ortak öncülden 2–3 soru çözme becerisi ister.',
    keyRules: [
      'Ortak öncüllü 2–3 soruyu çözmeden önce verilen kuralları 20 saniyede küçük bir tablo veya şema hâline getir.',
      'Daire grafikte 360° = %100’dür; her 3,6° = %1, 90° = %25, 72° = %20, 36° = %10 eder.',
      'Sayı/şekil örüntülerinde ilk 3 adımdaki kuralı test edip 4. adımda doğrula.',
      'Uzun görünen sayısal mantık soruları çoğu zaman en kolay aritmetik işlemleri içerir — korkup geçme!',
    ],
    exampleQuestion: 'Bir daire grafiğinde 72° ile gösterilen harcama kalemi 1.800 TL ise toplam bütçe kaç TL’dir?',
    exampleSolution: '72° / 360° = 1/5’tir. Bütçenin 1/5’i 1.800 TL ise toplam bütçe = 1.800 × 5 = 9.000 TL.',
    examTip:
      'Grafik ve tablo soruları neredeyse sadece oran-orantı ve yüzde içerir; sınava girmeden önce son 5 yılın DGS sayısal mantık sorularını mutlaka çöz!',
  },
  {
    id: 'geometri',
    title: '14. DGS Geometri (Üçgen, Çokgen, Çember, Katı Cisim, Analitik)',
    category: 'geometri',
    avgQuestions: '7 Soru',
    priority: 'Yüksek',
    summary:
      'DGS Sayısal’ın son 7 sorusudur. Temel üçgen, alan ve analitik bilgisiyle çoğu adayın boş bıraktığı yerden 3–5 kritik net toplanabilir.',
    keyRules: [
      'Özel Dik Üçgenler: (3-4-5), (5-12-13), (8-15-17), (7-24-25) ve bunların katları.',
      'Özel Açılı Üçgenler: 30°-60°-90° (a, a√3, 2a) ve 45°-45°-90° (a, a, a√2).',
      'Çokgen iç açılar toplamı = (n − 2) · 180°; tüm dış açılar toplamı daima 360°.',
      'Çember çevre = 2πr, alan = πr². Analitikte iki nokta eğimi m = (y₂ − y₁) / (x₂ − x₁).',
    ],
    exampleQuestion: 'Dik kenarları 9 cm ve 12 cm olan dik üçgenin hipotenüsü ve alanı kaçtır?',
    exampleSolution: '3-4-5 üçgeninin 3 katı → 9-12-15. Hipotenüs = 15 cm, Alan = (9 × 12) / 2 = 54 cm².',
    examTip:
      'Geometriyi sıfırlama! Sadece Üçgende Açılar + Özel Üçgenler + Dörtgen Alanı çalışmak bile ortalama 3–4 net kazandırır.',
  },
];

export const EXAM_SUCCESS_TIPS: ExamTipSection[] = [
  {
    id: 'puan-matematigi',
    badge: '1. Strateji · Puan Sistemi',
    title: 'DGS Puan Matematiğini ve 0,5 Barajını Bil',
    subtitle: 'Sınavı kazanmak sadece çok soru bilmek değil, hangi sorunun kaç puan getirdiğini bilmektir.',
    bullets: [
      {
        heading: 'Çift Test 0,5 Ham Puan Barajı',
        detail:
          'DGS SAY puanının hesaplanması için Sayısal testten EN AZ 1 net VE Sözel testten EN AZ 1 net (0,5 ham puan) yapman zorunludur. Sözel testi tamamen boş bırakırsan puanın hesaplanmaz!',
      },
      {
        heading: 'Sayısal Aday İçin Sözelin Gizli Gücü',
        detail:
          'Sayısal adayda 1 Sayısal neti yaklaşık 3,0 puan, 1 Sözel neti yaklaşık 0,6 puan getirir. Sözelden hızlıca yapılan 15–20 paragraf neti fazladan 9–12 puan kazandırır — bu da seni yüzlerce kişinin önüne taşır.',
      },
      {
        heading: 'ÖBP (Ön Lisans Başarı Puanı) Etkisi',
        detail:
          'Mezuniyet notun 40–80 arası ÖBP’ye dönüşür ve 0,6 ile çarpılarak (24–48 puan) sınav puanına doğrudan eklenir. ÖBP’si düşük olan aday bunu sadece 3–5 fazla Sayısal neti ile rahatça kapatabilir.',
      },
    ],
  },
  {
    id: 'zaman-turlama',
    badge: '2. Strateji · Zaman Yönetimi',
    title: '135 Dakikada 100 Soru: Turlama Tekniği',
    subtitle: 'DGS bir bilgi yarışından çok, süre içinde doğru soruyu seçme yarışmasıdır.',
    bullets: [
      {
        heading: '90 Saniye Kuralı (İnatlaşma!)',
        detail:
          'Bir soruyla 90 saniyeden fazla boğuşup çözememek aslında 2 kolay soruyu kaybetmektir. Takıldığın sorunun numarasını yuvarlak içine al, geç; 2. turda zihnin açılmış olarak çok daha hızlı çözersin.',
      },
      {
        heading: 'Altın Sıra: Önce Temel İşlem → Sözel Nefes → Problemler & Mantık',
        detail:
          'Sayısalın ilk 15 temel işlem sorusunu 15–18 dakikada bitirip garanti netleri cebe koy. Ardından problemlere ve sayısal mantığa geç; son 20–25 dakikada Sözelden en az 15–20 netlik kolay paragraf topla.',
      },
      {
        heading: '4 Yanlış 1 Doğruyu Götürür',
        detail:
          'Hiç fikrin olmayan soruyu kesinlikle sallama. Yalnızca en az 2–3 şıkkı eleyebildiğin sorularda işaretleme yap; boş bırakmak yanlış yapmaktan her zaman iyidir.',
      },
    ],
  },
  {
    id: 'doksan-gun',
    badge: '3. Strateji · 90 Günlük Plan',
    title: 'Sıfırdan Harita / Geomatik Kazandıran 3 Aşamalı Çalışma Planı',
    subtitle: 'Az ama her gün düzenli çalışmak, haftada bir 8 saat çalışmaktan 3 kat daha etkilidir.',
    bullets: [
      {
        heading: '1. Ay (Temel Atma · Hedef +15 Net)',
        detail:
          'İlk 10 gün çarpım tablosu + 4 işlem hızı + temel kavramlar, rasyonel, üslü, köklü ve 1. dereceden denklemleri bitir. Bu 6 konu tek başına her sınavda 14–16 soru getirir.',
      },
      {
        heading: '2. Ay (Net Patlaması · Hedef 28–35 Net)',
        detail:
          'Her gün mutlaka 15 problem + 10 sayısal mantık + 15 paragraf sorusu çöz. Yanlış yaptığın soruları kesip "Hata Defteri" oluştur ve 3 gün sonra çözüme bakmadan tekrar çöz.',
      },
      {
        heading: '3. Ay (ÖSYM Provası · Hedef 35+ Net)',
        detail:
          'Bu karttaki 2014–2021 ÖSYM çıkmış DGS sorularını süre tutarak (135 dk) çöz. ÖSYM soru dilini ezberleyen aday sınav sabahı yabancı soru görmez.',
      },
    ],
  },
  {
    id: 'tercih-sinav-gunu',
    badge: '4. Strateji · Tercih & Sınav Psikolojisi',
    title: 'Harita / Geomatik Kazanma ve Tercih Püf Noktaları',
    subtitle: 'Kontenjanı 1–2 kişi olan bölümlerde akıllı tercih listesi puan kadar önemlidir.',
    bullets: [
      {
        heading: '30 Tercihin Tamamını Dengeli Kullan',
        detail:
          'DGS Harita/Geomatik kontenjanları üniversite başına 1–2 kişi olduğu için tek bir adayın tercihi tabanı 15 puan oynatabilir. İlk 6 tercihi hayal/yüksek (İTÜ, YTÜ, Hacettepe), orta 14 tercihi puanına yakın devletler (GTÜ, Kocaeli, KTÜN, Erciyes, OMÜ, Mersin), son 10 tercihi güvenli Anadolu ve vakıf burslu/indirimli programlar yap.',
      },
      {
        heading: 'Geometri & Sayısal Mantık Fark Yaratır',
        detail:
          'Adayların büyük kısmı geometriyi hiç okumadan geçer. Sadece özel üçgenler, açı ve temel alan bilgisiyle 3–4 geometri neti eklemek seni sıralamada doğrudan ilk %5’e çeker.',
      },
      {
        heading: 'Sınav Sabahı Rutini',
        detail:
          'Sınavdan önceki son akşam yeni konu çalışma; sadece formül özetine ve hata defterine 20 dakika göz at. Sınavda ilk 5 soruyu sakin ve kontrollü çözerek ritmini yakala.',
      },
    ],
  },
];
