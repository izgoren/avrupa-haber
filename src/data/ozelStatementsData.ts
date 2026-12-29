export type StatementCardId = string;

export type ExpenseCategory =
  | 'Sağlık'
  | 'Vergi & Resmi'
  | 'Sigorta & BES'
  | 'Market'
  | 'E-Ticaret & Mağaza'
  | 'Araç & Bakım'
  | 'Giyim'
  | 'Akaryakıt'
  | 'Fatura & İletişim'
  | 'Yeme-İçme & Sosyal'
  | 'Dijital Abonelik'
  | 'Faiz & Vergi'
  | 'İade & Düzeltme';

export type TxType = 'taksit' | 'pesin' | 'faiz' | 'iade';

export interface StatementCardSummary {
  id: StatementCardId;
  bank: string;
  cardName: string;
  cardHolder?: string;
  maskedNo: string;
  statementDate: string; // DD.MM.YYYY
  dueDate: string; // DD.MM.YYYY
  dueDateIso: string; // YYYY-MM-DD
  nextStatementDate: string;
  nextDueDate: string;
  previousBalance: number;
  paymentsMade: number;
  currentDebt: number;
  minPayment: number;
  minPaymentRatePct: number;
  cardLimit: number;
  sharedLimitNote?: string;
  availableLimit?: number;
  interestAndFees: number;
  monthlyInterestRate: number;
  monthlyDelayRate: number;
  rewardName: string;
  rewardBalance: number;
  rewardMiles?: number;
  rewardEarnedThisCycle: number;
  annualFeeNote?: string;
  annualFeeAmount?: number;
  sourceFileName?: string;
  updatedAtIso?: string;
  statusNote: string;
}

export interface StatementTransaction {
  id: string;
  cardId: StatementCardId;
  subCard?: string;
  date: string; // DD.MM.YYYY
  dateIso: string; // YYYY-MM-DD
  merchant: string;
  merchantGroup: string;
  category: ExpenseCategory;
  amount: number; // positive = charge, negative = refund
  type: TxType;
  installmentLabel?: string; // e.g. "3. Taksit", "Son Taksit", "1/4"
  remainingInstallments?: number; // how many future installments remain AFTER this statement
  remainingUnitAmount?: number; // monthly amount for each remaining installment
  note?: string;
}

export interface SpecificInsight {
  id: string;
  severity: 'kritik' | 'uyari' | 'firsat' | 'bilgi';
  severityLabel: string;
  title: string;
  metric: string;
  detail: string;
  action: string;
  filterCardId?: StatementCardId;
  filterCategory?: ExpenseCategory;
}

export const STATEMENT_CARDS: StatementCardSummary[] = [
  {
    id: 'vakif-7012',
    bank: 'VakıfBank',
    cardName: 'World (Ana Kart · 7012)',
    maskedNo: '4799 **** **** 7012',
    statementDate: '05.12.2026',
    dueDate: '15.12.2026',
    dueDateIso: '2026-12-15',
    nextStatementDate: '05.01.2027',
    nextDueDate: '15.01.2027',
    previousBalance: 119918.22,
    paymentsMade: 119918.22,
    currentDebt: 93821.45,
    minPayment: 37529.0,
    minPaymentRatePct: 40,
    cardLimit: 400000.0,
    sharedLimitNote: 'VakıfBank 1404 ile ortak 400.000 TL limit',
    interestAndFees: 0,
    monthlyInterestRate: 3.58,
    monthlyDelayRate: 3.88,
    rewardName: 'Worldpuan',
    rewardBalance: 3026.34,
    rewardEarnedThisCycle: 293.07,
    statusNote: 'Önceki borç tam ödendi · 0 TL faiz · 3.026,34 TL birikmiş puan',
  },
  {
    id: 'vakif-1404',
    bank: 'VakıfBank',
    cardName: 'World (Sigorta Kartı · 1404)',
    maskedNo: '4119 **** **** 1404',
    statementDate: '25.12.2026',
    dueDate: '04.01.2027',
    dueDateIso: '2027-01-04',
    nextStatementDate: '25.01.2027',
    nextDueDate: '04.02.2027',
    previousBalance: 25061.73,
    paymentsMade: 25061.73,
    currentDebt: 18492.69,
    minPayment: 7398.0,
    minPaymentRatePct: 40,
    cardLimit: 400000.0,
    sharedLimitNote: 'VakıfBank 7012 ile ortak 400.000 TL limit',
    interestAndFees: 410.2,
    monthlyInterestRate: 3.08,
    monthlyDelayRate: 3.38,
    rewardName: 'Worldpuan',
    rewardBalance: 70.19,
    rewardEarnedThisCycle: 0,
    statusNote: 'Parçalı/geç ödeme kaynaklı 410,20 TL faiz + vergi oluştu',
  },
  {
    id: 'enpara-8275',
    bank: 'Enpara Bank',
    cardName: 'Şirketim Kredi Kartı (8275)',
    maskedNo: '5478 00** **** 8275',
    statementDate: '26.12.2026',
    dueDate: '31.12.2026',
    dueDateIso: '2026-12-31',
    nextStatementDate: '26.01.2027',
    nextDueDate: '01.02.2027',
    previousBalance: 159.99,
    paymentsMade: 159.99,
    currentDebt: 17809.5,
    minPayment: 1781.0,
    minPaymentRatePct: 10,
    cardLimit: 461400.0,
    availableLimit: 443590.5,
    interestAndFees: 0,
    monthlyInterestRate: 4.08,
    monthlyDelayRate: 4.38,
    rewardName: 'Puan Yok',
    rewardBalance: 0,
    rewardEarnedThisCycle: 0,
    statusNote: 'En yüksek faizli kart (%4,08) · 31.12.2026 son ödeme',
  },
  {
    id: 'garanti-5012',
    bank: 'Garanti BBVA',
    cardName: 'Shop&Fly Platinum (5012)',
    cardHolder: 'Gamze Kocabay',
    maskedNo: '5499 97** **** 5012',
    statementDate: '14.12.2026',
    dueDate: '24.12.2026',
    dueDateIso: '2026-12-24',
    nextStatementDate: '12.01.2027',
    nextDueDate: '22.01.2027',
    previousBalance: 20967.34,
    paymentsMade: 23050.0,
    currentDebt: 6621.43,
    minPayment: 2649.0,
    minPaymentRatePct: 40,
    cardLimit: 275000.0,
    availableLimit: 256446.0,
    interestAndFees: 29.71,
    monthlyInterestRate: 3.08,
    monthlyDelayRate: 3.38,
    rewardName: 'Shop&Fly Mil',
    rewardBalance: 0,
    rewardMiles: 31509,
    rewardEarnedThisCycle: 13352,
    annualFeeAmount: 3269,
    annualFeeNote: 'Shop&Fly Platinum MC 2.136 TL + Amex 1.133 TL',
    statusNote: 'Gamze Kocabay · 2.082,66 TL fazla ödeme mahsup · 29,71 TL faiz · 31.509 Mil',
  },
  {
    id: 'kuveyt-1555',
    bank: 'Kuveyt Türk',
    cardName: 'Sağlam Kart (1555)',
    maskedNo: '5188 96** **** 1555',
    statementDate: '23.12.2026',
    dueDate: '04.01.2027',
    dueDateIso: '2027-01-04',
    nextStatementDate: '23.01.2027',
    nextDueDate: '02.02.2027',
    previousBalance: 104641.92,
    paymentsMade: 104641.92,
    currentDebt: 4017.18,
    minPayment: 4017.18,
    minPaymentRatePct: 100,
    cardLimit: 140000.0,
    availableLimit: 132428.54,
    interestAndFees: 0,
    monthlyInterestRate: 3.08,
    monthlyDelayRate: 3.38,
    rewardName: 'Altın Puan',
    rewardBalance: 0,
    rewardEarnedThisCycle: 0,
    statusNote: 'Asgari ödeme %100 · Hong Kong Chatbotgpt.app (139 TL) kontrol edilmeli',
  },
  {
    id: 'isbank-4181',
    bank: 'İş Bankası',
    cardName: 'Maximum TROY Klasik (4181)',
    maskedNo: '6501 **** **** 4181',
    statementDate: '04.12.2026',
    dueDate: '14.12.2026',
    dueDateIso: '2026-12-14',
    nextStatementDate: '04.01.2027',
    nextDueDate: '14.01.2027',
    previousBalance: -0.01,
    paymentsMade: 0,
    currentDebt: 1561.39,
    minPayment: 312.28,
    minPaymentRatePct: 20,
    cardLimit: 50000.0,
    availableLimit: 43754.4,
    interestAndFees: 0,
    monthlyInterestRate: 3.08,
    monthlyDelayRate: 3.38,
    rewardName: 'MaxiPuan',
    rewardBalance: 800.0,
    rewardEarnedThisCycle: 0,
    annualFeeAmount: 1471,
    annualFeeNote: '04.01.2027 itibarıyla 1.471 TL yıllık ücret',
    statusNote: '800 TL MaxiPuan hazır · 04.01.2027 sonrası 1.471 TL yıllık aidat uyarısı',
  },
];

export const STATEMENT_TRANSACTIONS: StatementTransaction[] = [
  // ==================== VAKIFBANK 7012 ====================
  {
    id: 'v7012-01',
    cardId: 'vakif-7012',
    date: '31.08.2026',
    dateIso: '2026-08-31',
    merchant: 'HEPSIBURADA (4. Taksit — İadeyle Sıfırlandı)',
    merchantGroup: 'Hepsiburada',
    category: 'İade & Düzeltme',
    amount: 8333.0,
    type: 'iade',
    installmentLabel: '4. Taksit',
    note: '01.09.2026 tarihli +8.333,00 TL iade ile birebir mahsuplaştı (net 0 TL).',
  },
  {
    id: 'v7012-02',
    cardId: 'vakif-7012',
    date: '01.09.2026',
    dateIso: '2026-09-01',
    merchant: 'HEPSIBURADA (4. İade)',
    merchantGroup: 'Hepsiburada',
    category: 'İade & Düzeltme',
    amount: -8333.0,
    type: 'iade',
    installmentLabel: '4. İade',
  },
  {
    id: 'v7012-03',
    cardId: 'vakif-7012',
    date: '02.09.2026',
    dateIso: '2026-09-02',
    merchant: 'HEPSIPAY / HEPSIBURADA (4. Taksit — İadeyle Sıfırlandı)',
    merchantGroup: 'Hepsiburada',
    category: 'İade & Düzeltme',
    amount: 1153.5,
    type: 'iade',
    installmentLabel: '4. Taksit',
    note: '11.09.2026 tarihli +1.153,50 TL iade ile birebir mahsuplaştı (net 0 TL).',
  },
  {
    id: 'v7012-04',
    cardId: 'vakif-7012',
    date: '03.09.2026',
    dateIso: '2026-09-03',
    merchant: 'HEPSIBURADA',
    merchantGroup: 'Hepsiburada',
    category: 'E-Ticaret & Mağaza',
    amount: 8416.5,
    type: 'taksit',
    installmentLabel: '4/6 Taksit',
    remainingInstallments: 2,
    remainingUnitAmount: 8416.5,
  },
  {
    id: 'v7012-05',
    cardId: 'vakif-7012',
    date: '11.09.2026',
    dateIso: '2026-09-11',
    merchant: 'HEPSIPAY / HEPSIBURADA (4. İade)',
    merchantGroup: 'Hepsiburada',
    category: 'İade & Düzeltme',
    amount: -1153.5,
    type: 'iade',
    installmentLabel: '4. İade',
  },
  {
    id: 'v7012-06',
    cardId: 'vakif-7012',
    date: '29.09.2026',
    dateIso: '2026-09-29',
    merchant: 'ALLIANZ YE',
    merchantGroup: 'Allianz',
    category: 'Sigorta & BES',
    amount: 332.5,
    type: 'taksit',
    installmentLabel: '3/4 Taksit',
    remainingInstallments: 1,
    remainingUnitAmount: 332.5,
  },
  {
    id: 'v7012-07',
    cardId: 'vakif-7012',
    date: '23.10.2026',
    dateIso: '2026-10-23',
    merchant: 'DAVET OTOMOTİV TİCARET',
    merchantGroup: 'Davet Otomotiv',
    category: 'Araç & Bakım',
    amount: 4975.0,
    type: 'taksit',
    installmentLabel: 'Son Taksit (2/2)',
    remainingInstallments: 0,
    remainingUnitAmount: 0,
  },
  {
    id: 'v7012-08',
    cardId: 'vakif-7012',
    date: '24.10.2026',
    dateIso: '2026-10-24',
    merchant: 'ÇİFTÇİLER BİRLİK KAĞIT / TİC.',
    merchantGroup: 'Çiftçiler Birlik',
    category: 'E-Ticaret & Mağaza',
    amount: 6666.5,
    type: 'taksit',
    installmentLabel: '2/3 Taksit',
    remainingInstallments: 1,
    remainingUnitAmount: 6666.5,
  },
  {
    id: 'v7012-09',
    cardId: 'vakif-7012',
    date: '24.10.2026',
    dateIso: '2026-10-24',
    merchant: 'AKO ÇANKAYA (Oto / Lastik)',
    merchantGroup: 'AKO Çankaya',
    category: 'Araç & Bakım',
    amount: 3000.0,
    type: 'taksit',
    installmentLabel: '2/5 Taksit',
    remainingInstallments: 3,
    remainingUnitAmount: 3000.0,
  },
  {
    id: 'v7012-10',
    cardId: 'vakif-7012',
    date: '07.11.2026',
    dateIso: '2026-11-07',
    merchant: 'PAYFOUR CARREFOURSA / DENİZLİ',
    merchantGroup: 'Payfour CarrefourSA',
    category: 'Market',
    amount: 420.0,
    type: 'pesin',
  },
  {
    id: 'v7012-11',
    cardId: 'vakif-7012',
    date: '16.11.2026',
    dateIso: '2026-11-16',
    merchant: 'BURSA SU (BUSKİ)',
    merchantGroup: 'Bursa Su',
    category: 'Fatura & İletişim',
    amount: 485.0,
    type: 'pesin',
  },
  {
    id: 'v7012-12',
    cardId: 'vakif-7012',
    date: '16.11.2026',
    dateIso: '2026-11-16',
    merchant: 'TTNET ÖDEME (Ev İnterneti)',
    merchantGroup: 'TTNET',
    category: 'Fatura & İletişim',
    amount: 784.0,
    type: 'pesin',
  },
  {
    id: 'v7012-13',
    cardId: 'vakif-7012',
    date: '16.11.2026',
    dateIso: '2026-11-16',
    merchant: 'PAYFOUR CARREFOURSA / DENİZLİ',
    merchantGroup: 'Payfour CarrefourSA',
    category: 'Market',
    amount: 2000.0,
    type: 'pesin',
  },
  {
    id: 'v7012-14',
    cardId: 'vakif-7012',
    date: '19.11.2026',
    dateIso: '2026-11-19',
    merchant: 'BİM J291 DAVUTDEDE',
    merchantGroup: 'BİM',
    category: 'Market',
    amount: 1272.5,
    type: 'pesin',
  },
  {
    id: 'v7012-15',
    cardId: 'vakif-7012',
    date: '19.11.2026',
    dateIso: '2026-11-19',
    merchant: 'BİM J291 DAVUTDEDE',
    merchantGroup: 'BİM',
    category: 'Market',
    amount: 424.0,
    type: 'pesin',
  },
  {
    id: 'v7012-16',
    cardId: 'vakif-7012',
    date: '20.11.2026',
    dateIso: '2026-11-20',
    merchant: 'BİM A.Ş. DUAÇINARI / BURSA',
    merchantGroup: 'BİM',
    category: 'Market',
    amount: 661.0,
    type: 'pesin',
  },
  {
    id: 'v7012-17',
    cardId: 'vakif-7012',
    date: '21.11.2026',
    dateIso: '2026-11-21',
    merchant: 'BİM A.Ş. NENE / BURSA',
    merchantGroup: 'BİM',
    category: 'Market',
    amount: 175.0,
    type: 'pesin',
  },
  {
    id: 'v7012-18',
    cardId: 'vakif-7012',
    date: '22.11.2026',
    dateIso: '2026-11-22',
    merchant: 'BURSA NİLÜFER ATA BULVARI',
    merchantGroup: 'Bursa Nilüfer Ata',
    category: 'Yeme-İçme & Sosyal',
    amount: 684.33,
    type: 'pesin',
  },
  {
    id: 'v7012-19',
    cardId: 'vakif-7012',
    date: '24.11.2026',
    dateIso: '2026-11-24',
    merchant: 'BİM J291 DAVUTDEDE / BURSA',
    merchantGroup: 'BİM',
    category: 'Market',
    amount: 541.5,
    type: 'pesin',
  },
  {
    id: 'v7012-20',
    cardId: 'vakif-7012',
    date: '24.11.2026',
    dateIso: '2026-11-24',
    merchant: 'PAYFOUR CARREFOURSA / DENİZLİ',
    merchantGroup: 'Payfour CarrefourSA',
    category: 'Market',
    amount: 1000.0,
    type: 'pesin',
  },
  {
    id: 'v7012-21',
    cardId: 'vakif-7012',
    date: '25.11.2026',
    dateIso: '2026-11-25',
    merchant: 'ÖZEL DORUK NİLÜFER HASTANESİ',
    merchantGroup: 'Özel Doruk Nilüfer Hastanesi',
    category: 'Sağlık',
    amount: 29250.0,
    type: 'taksit',
    installmentLabel: '3/4 Taksit',
    remainingInstallments: 1,
    remainingUnitAmount: 29250.0,
    note: 'Ekstrenin en yüksek tek kalemi — Ocak 2027 sonunda tamamen bitiyor!',
  },
  {
    id: 'v7012-22',
    cardId: 'vakif-7012',
    date: '25.11.2026',
    dateIso: '2026-11-25',
    merchant: 'BİM J291 DAVUTDEDE / BURSA',
    merchantGroup: 'BİM',
    category: 'Market',
    amount: 170.19,
    type: 'pesin',
  },
  {
    id: 'v7012-23',
    cardId: 'vakif-7012',
    date: '28.11.2026',
    dateIso: '2026-11-28',
    merchant: 'SETBAŞI VERGİ DAİRESİ',
    merchantGroup: 'Setbaşı Vergi Dairesi',
    category: 'Vergi & Resmi',
    amount: 4867.75,
    type: 'taksit',
    installmentLabel: '3/4 Taksit',
    remainingInstallments: 1,
    remainingUnitAmount: 4867.75,
  },
  {
    id: 'v7012-24',
    cardId: 'vakif-7012',
    date: '29.11.2026',
    dateIso: '2026-11-29',
    merchant: 'BİM J291 DAVUTDEDE',
    merchantGroup: 'BİM',
    category: 'Market',
    amount: 1490.0,
    type: 'pesin',
  },
  {
    id: 'v7012-25',
    cardId: 'vakif-7012',
    date: '30.11.2026',
    dateIso: '2026-11-30',
    merchant: 'ALLIANZ YE BES KATKI',
    merchantGroup: 'Allianz',
    category: 'Sigorta & BES',
    amount: 1330.0,
    type: 'pesin',
    note: 'Aylık düzenli BES birikim katkısı',
  },
  {
    id: 'v7012-26',
    cardId: 'vakif-7012',
    date: '30.11.2026',
    dateIso: '2026-11-30',
    merchant: 'TOTAL SİMPET OSMANGAZİ / BURSA',
    merchantGroup: 'Total Simpet',
    category: 'Akaryakıt',
    amount: 1500.0,
    type: 'pesin',
  },
  {
    id: 'v7012-27',
    cardId: 'vakif-7012',
    date: '30.11.2026',
    dateIso: '2026-11-30',
    merchant: 'PAYFOUR CARREFOURSA / DENİZLİ',
    merchantGroup: 'Payfour CarrefourSA',
    category: 'Market',
    amount: 1000.0,
    type: 'pesin',
  },
  {
    id: 'v7012-28',
    cardId: 'vakif-7012',
    date: '30.11.2026',
    dateIso: '2026-11-30',
    merchant: 'TERCİH NAKLİYAT AKARYAKIT / BURSA',
    merchantGroup: 'Tercih Nakliyat Akaryakıt',
    category: 'Akaryakıt',
    amount: 1500.0,
    type: 'pesin',
  },
  {
    id: 'v7012-29',
    cardId: 'vakif-7012',
    date: '30.11.2026',
    dateIso: '2026-11-30',
    merchant: 'AQUA MERİNOS / BURSA',
    merchantGroup: 'Aqua Merinos',
    category: 'Yeme-İçme & Sosyal',
    amount: 320.0,
    type: 'pesin',
  },
  {
    id: 'v7012-30',
    cardId: 'vakif-7012',
    date: '01.12.2026',
    dateIso: '2026-12-01',
    merchant: 'SETBAŞI VERGİ DAİRESİ',
    merchantGroup: 'Setbaşı Vergi Dairesi',
    category: 'Vergi & Resmi',
    amount: 1372.81,
    type: 'taksit',
    installmentLabel: 'Son Taksit (4/4)',
    remainingInstallments: 0,
    remainingUnitAmount: 0,
  },
  {
    id: 'v7012-31',
    cardId: 'vakif-7012',
    date: '02.12.2026',
    dateIso: '2026-12-02',
    merchant: 'BİM J291 DAVUTDEDE (İade Edilen İşlem)',
    merchantGroup: 'BİM',
    category: 'İade & Düzeltme',
    amount: 959.0,
    type: 'iade',
    note: '04.12.2026 tarihinde +959,00 TL olarak iade alındı (net 0 TL).',
  },
  {
    id: 'v7012-32',
    cardId: 'vakif-7012',
    date: '02.12.2026',
    dateIso: '2026-12-02',
    merchant: 'PAYFOUR CARREFOURSA / DENİZLİ',
    merchantGroup: 'Payfour CarrefourSA',
    category: 'Market',
    amount: 1000.0,
    type: 'pesin',
  },
  {
    id: 'v7012-33',
    cardId: 'vakif-7012',
    date: '03.12.2026',
    dateIso: '2026-12-03',
    merchant: 'ÖDEAL // YILDIRIM TİCARET / BURSA',
    merchantGroup: 'Yıldırım Ticaret',
    category: 'E-Ticaret & Mağaza',
    amount: 1480.0,
    type: 'pesin',
  },
  {
    id: 'v7012-34',
    cardId: 'vakif-7012',
    date: '03.12.2026',
    dateIso: '2026-12-03',
    merchant: 'BİM J291 DAVUTDEDE / BURSA',
    merchantGroup: 'BİM',
    category: 'Market',
    amount: 355.16,
    type: 'pesin',
  },
  {
    id: 'v7012-35',
    cardId: 'vakif-7012',
    date: '04.12.2026',
    dateIso: '2026-12-04',
    merchant: 'KÖFTECİ YUSUF A.Ş. / YALOVA',
    merchantGroup: 'Köfteci Yusuf',
    category: 'Yeme-İçme & Sosyal',
    amount: 940.0,
    type: 'pesin',
  },
  {
    id: 'v7012-36',
    cardId: 'vakif-7012',
    date: '04.12.2026',
    dateIso: '2026-12-04',
    merchant: 'İADE / BİM J291 DAVUTDEDE',
    merchantGroup: 'BİM',
    category: 'İade & Düzeltme',
    amount: -959.0,
    type: 'iade',
  },
  // Sanal/Ek Kart 6501***3839
  {
    id: 'v7012-37',
    cardId: 'vakif-7012',
    subCard: '6501***3839',
    date: '23.11.2026',
    dateIso: '2026-11-23',
    merchant: 'SETBAŞI VERGİ DAİRESİ',
    merchantGroup: 'Setbaşı Vergi Dairesi',
    category: 'Vergi & Resmi',
    amount: 3316.54,
    type: 'taksit',
    installmentLabel: '1/4 Taksit',
    remainingInstallments: 3,
    remainingUnitAmount: 3316.53,
  },
  {
    id: 'v7012-38',
    cardId: 'vakif-7012',
    subCard: '6501***3839',
    date: '27.11.2026',
    dateIso: '2026-11-27',
    merchant: 'BİLETİNİAL (Etkinlik / Bilet)',
    merchantGroup: 'Biletinial',
    category: 'Yeme-İçme & Sosyal',
    amount: 1534.0,
    type: 'pesin',
  },
  {
    id: 'v7012-39',
    cardId: 'vakif-7012',
    subCard: '6501***3839',
    date: '28.11.2026',
    dateIso: '2026-11-28',
    merchant: 'SETBAŞI VERGİ DAİRESİ',
    merchantGroup: 'Setbaşı Vergi Dairesi',
    category: 'Vergi & Resmi',
    amount: 791.0,
    type: 'pesin',
  },
  // Sanal/Ek Kart 6501***5470
  {
    id: 'v7012-40',
    cardId: 'vakif-7012',
    subCard: '6501***5470',
    date: '26.09.2026',
    dateIso: '2026-09-26',
    merchant: 'SOMPO SİGORTA',
    merchantGroup: 'Sompo Sigorta',
    category: 'Sigorta & BES',
    amount: 2325.67,
    type: 'taksit',
    installmentLabel: '3/4 Taksit',
    remainingInstallments: 1,
    remainingUnitAmount: 2325.67,
  },
  // Mobil Ödeme
  {
    id: 'v7012-41',
    cardId: 'vakif-7012',
    subCard: 'Mobil Ödeme',
    date: '13.09.2026',
    dateIso: '2026-09-13',
    merchant: 'LC WAIKIKI BURSA ANATOLİUM',
    merchantGroup: 'LC Waikiki',
    category: 'Giyim',
    amount: 399.5,
    type: 'taksit',
    installmentLabel: '3/6 Taksit',
    remainingInstallments: 3,
    remainingUnitAmount: 399.5,
  },
  {
    id: 'v7012-42',
    cardId: 'vakif-7012',
    subCard: 'Mobil Ödeme',
    date: '27.11.2026',
    dateIso: '2026-11-27',
    merchant: 'TOTAL SİMPET OSMANGAZİ / BURSA',
    merchantGroup: 'Total Simpet',
    category: 'Akaryakıt',
    amount: 1500.0,
    type: 'pesin',
  },
  {
    id: 'v7012-43',
    cardId: 'vakif-7012',
    subCard: 'Mobil Ödeme',
    date: '28.11.2026',
    dateIso: '2026-11-28',
    merchant: 'BİM C130 SPOR SALONU',
    merchantGroup: 'BİM',
    category: 'Market',
    amount: 541.0,
    type: 'pesin',
  },
  {
    id: 'v7012-44',
    cardId: 'vakif-7012',
    subCard: 'Mobil Ödeme',
    date: '28.11.2026',
    dateIso: '2026-11-28',
    merchant: 'LC WAIKIKI ADAPAZARI',
    merchantGroup: 'LC Waikiki',
    category: 'Giyim',
    amount: 5000.0,
    type: 'pesin',
  },

  // ==================== VAKIFBANK 1404 ====================
  {
    id: 'v1404-01',
    cardId: 'vakif-1404',
    date: '05.12.2026',
    dateIso: '2026-12-05',
    merchant: 'MAPFRE SİGORTA / 312 SİGORTA',
    merchantGroup: 'Mapfre Sigorta',
    category: 'Sigorta & BES',
    amount: 11973.33,
    type: 'taksit',
    installmentLabel: '8/11 Taksit',
    remainingInstallments: 3,
    remainingUnitAmount: 11973.33,
  },
  {
    id: 'v1404-02',
    cardId: 'vakif-1404',
    date: '25.12.2026',
    dateIso: '2026-12-25',
    merchant: 'ALIŞVERİŞ FAİZİ (%3,08)',
    merchantGroup: 'VakıfBank Faiz',
    category: 'Faiz & Vergi',
    amount: 315.54,
    type: 'faiz',
    note: 'Önceki bakiye 3 parçada (07/15/18 Aralık) ödendiği için oluşan faiz',
  },
  {
    id: 'v1404-03',
    cardId: 'vakif-1404',
    date: '25.12.2026',
    dateIso: '2026-12-25',
    merchant: 'BSMV (Faiz Vergisi)',
    merchantGroup: 'VakıfBank Faiz',
    category: 'Faiz & Vergi',
    amount: 47.33,
    type: 'faiz',
  },
  {
    id: 'v1404-04',
    cardId: 'vakif-1404',
    date: '25.12.2026',
    dateIso: '2026-12-25',
    merchant: 'KKDF (Faiz Fonu)',
    merchantGroup: 'VakıfBank Faiz',
    category: 'Faiz & Vergi',
    amount: 47.33,
    type: 'faiz',
  },
  {
    id: 'v1404-05',
    cardId: 'vakif-1404',
    subCard: '6501***9267',
    date: '19.06.2026',
    dateIso: '2026-06-19',
    merchant: 'AXA SİGORTA',
    merchantGroup: 'Axa Sigorta',
    category: 'Sigorta & BES',
    amount: 1789.5,
    type: 'taksit',
    installmentLabel: '7/8 Taksit',
    remainingInstallments: 1,
    remainingUnitAmount: 1789.5,
  },
  {
    id: 'v1404-06',
    cardId: 'vakif-1404',
    subCard: '6501***9267',
    date: '03.12.2026',
    dateIso: '2026-12-03',
    merchant: 'HDİ SİGORTA',
    merchantGroup: 'HDİ Sigorta',
    category: 'Sigorta & BES',
    amount: 2700.62,
    type: 'taksit',
    installmentLabel: '7/8 Taksit',
    remainingInstallments: 1,
    remainingUnitAmount: 2700.62,
  },
  {
    id: 'v1404-07',
    cardId: 'vakif-1404',
    subCard: '6501***9267',
    date: '08.12.2026',
    dateIso: '2026-12-08',
    merchant: 'TÜRKİYE SİGORTA PEŞİ',
    merchantGroup: 'Türkiye Sigorta',
    category: 'Sigorta & BES',
    amount: 1619.04,
    type: 'taksit',
    installmentLabel: 'Son Taksit (12/12)',
    remainingInstallments: 0,
    remainingUnitAmount: 0,
  },

  // ==================== ENPARA 8275 ====================
  {
    id: 'enp-01',
    cardId: 'enpara-8275',
    subCard: '5478***8320',
    date: '30.11.2026',
    dateIso: '2026-11-30',
    merchant: 'ULUDAĞ ELEKTRİK - ÖDEME (Abone 18868451)',
    merchantGroup: 'Uludağ Elektrik',
    category: 'Fatura & İletişim',
    amount: 702.42,
    type: 'pesin',
  },
  {
    id: 'enp-02',
    cardId: 'enpara-8275',
    subCard: '5478***8320',
    date: '30.11.2026',
    dateIso: '2026-11-30',
    merchant: 'ULUDAĞ ELEKTRİK - ÖDEME (Abone 18868451)',
    merchantGroup: 'Uludağ Elektrik',
    category: 'Fatura & İletişim',
    amount: 621.7,
    type: 'pesin',
    note: 'Aynı gün (30.11) aynı abone numarası için ikinci elektrik ödemesi',
  },
  {
    id: 'enp-03',
    cardId: 'enpara-8275',
    subCard: '5478***8320',
    date: '17.12.2026',
    dateIso: '2026-12-17',
    merchant: 'ULUDAĞ ELEKTRİK - ÖDEME (Abone 18868451)',
    merchantGroup: 'Uludağ Elektrik',
    category: 'Fatura & İletişim',
    amount: 552.0,
    type: 'pesin',
  },
  {
    id: 'enp-04',
    cardId: 'enpara-8275',
    subCard: 'Sanal 2405',
    date: '28.11.2026',
    dateIso: '2026-11-28',
    merchant: 'APPLE.COM/BILL',
    merchantGroup: 'Apple',
    category: 'Dijital Abonelik',
    amount: 159.99,
    type: 'pesin',
  },
  {
    id: 'enp-05',
    cardId: 'enpara-8275',
    subCard: 'Sanal 2405',
    date: '08.12.2026',
    dateIso: '2026-12-08',
    merchant: 'Google One',
    merchantGroup: 'Google One',
    category: 'Dijital Abonelik',
    amount: 219.99,
    type: 'pesin',
  },
  {
    id: 'enp-06',
    cardId: 'enpara-8275',
    subCard: 'Sanal 2405',
    date: '16.12.2026',
    dateIso: '2026-12-16',
    merchant: 'BURSA VERASET VERGİ DAİRESİ',
    merchantGroup: 'Bursa Veraset VD',
    category: 'Vergi & Resmi',
    amount: 1351.0,
    type: 'pesin',
  },
  {
    id: 'enp-07',
    cardId: 'enpara-8275',
    subCard: 'Sanal 2405',
    date: '16.12.2026',
    dateIso: '2026-12-16',
    merchant: 'BURSA VERASET VERGİ DAİRESİ',
    merchantGroup: 'Bursa Veraset VD',
    category: 'Vergi & Resmi',
    amount: 13410.4,
    type: 'pesin',
    note: 'Tek seferlik yüksek veraset / harç vergi ödemesi',
  },
  {
    id: 'enp-08',
    cardId: 'enpara-8275',
    subCard: 'Sanal 2405',
    date: '17.12.2026',
    dateIso: '2026-12-17',
    merchant: 'TURKCELL UYGULAMA',
    merchantGroup: 'Turkcell',
    category: 'Fatura & İletişim',
    amount: 500.0,
    type: 'pesin',
  },
  {
    id: 'enp-09',
    cardId: 'enpara-8275',
    subCard: 'Sanal 2405',
    date: '24.12.2026',
    dateIso: '2026-12-24',
    merchant: 'KARAYOLLARI OGS / HGS',
    merchantGroup: 'Karayolları HGS',
    category: 'Araç & Bakım',
    amount: 292.0,
    type: 'pesin',
  },

  // ==================== İŞ BANKASI 4181 ====================
  {
    id: 'isb-01',
    cardId: 'isbank-4181',
    subCard: 'Sanal 2707',
    date: '11.11.2026',
    dateIso: '2026-11-11',
    merchant: 'IYZICO / AMAZON TURKEY',
    merchantGroup: 'Amazon Türkiye',
    category: 'E-Ticaret & Mağaza',
    amount: 1561.4,
    type: 'taksit',
    installmentLabel: '1/4 Taksit',
    remainingInstallments: 3,
    remainingUnitAmount: 1561.4,
    note: 'Toplam 6.245,61 TL işlemin 1. taksiti (Önceki +0,01 TL alacakla net borç 1.561,39 TL)',
  },

  // ==================== KUVEYT TÜRK 1555 ====================
  {
    id: 'kt-01',
    cardId: 'kuveyt-1555',
    date: '08.09.2026',
    dateIso: '2026-09-08',
    merchant: 'FEYZA VURAT AKTAŞ / BURSA',
    merchantGroup: 'Feyza Vurat Aktaş',
    category: 'Sağlık',
    amount: 429.0,
    type: 'taksit',
    installmentLabel: '4/5 Taksit',
    remainingInstallments: 1,
    remainingUnitAmount: 429.0,
  },
  {
    id: 'kt-02',
    cardId: 'kuveyt-1555',
    date: '17.09.2026',
    dateIso: '2026-09-17',
    merchant: 'GAMA MAĞAZACILIK / BURSA',
    merchantGroup: 'Gama Mağazacılık',
    category: 'E-Ticaret & Mağaza',
    amount: 2200.0,
    type: 'taksit',
    installmentLabel: '4/5 Taksit',
    remainingInstallments: 1,
    remainingUnitAmount: 2200.0,
  },
  {
    id: 'kt-03',
    cardId: 'kuveyt-1555',
    date: '10.11.2026',
    dateIso: '2026-11-10',
    merchant: 'NEOVA SİGORTA A.Ş.',
    merchantGroup: 'Neova Sigorta',
    category: 'Sigorta & BES',
    amount: 925.28,
    type: 'taksit',
    installmentLabel: '2/3 Taksit',
    remainingInstallments: 1,
    remainingUnitAmount: 925.28,
  },
  {
    id: 'kt-04',
    cardId: 'kuveyt-1555',
    date: '30.11.2026',
    dateIso: '2026-11-30',
    merchant: 'SIHHAT ECZANESİ / BURSA',
    merchantGroup: 'Sıhhat Eczanesi',
    category: 'Sağlık',
    amount: 323.9,
    type: 'pesin',
  },
  {
    id: 'kt-05',
    cardId: 'kuveyt-1555',
    subCard: 'Sanal 6378',
    date: '01.12.2026',
    dateIso: '2026-12-01',
    merchant: 'CT *Chatbotgpt.app (HONG KONG)',
    merchantGroup: 'Chatbotgpt.app',
    category: 'Dijital Abonelik',
    amount: 139.0,
    type: 'pesin',
    note: 'Resmi OpenAI değildir — Hong Kong kaynaklı abonelik, aktif kullanılmıyorsa iptal edilmeli',
  },

  // ==================== GARANTİ BBVA 5012 (GAMZE KOCABAY) ====================
  {
    id: 'gar-01',
    cardId: 'garanti-5012',
    date: '14.12.2026',
    dateIso: '2026-12-14',
    merchant: 'DÖNEM FAİZİ (Garanti BBVA)',
    merchantGroup: 'Garanti BBVA Faiz',
    category: 'Faiz & Vergi',
    amount: 22.85,
    type: 'faiz',
    note: 'Önceki dönem kapanış hareketinden doğan dönem faizi',
  },
  {
    id: 'gar-02',
    cardId: 'garanti-5012',
    date: '14.12.2026',
    dateIso: '2026-12-14',
    merchant: 'KKDF + BSMV (Garanti BBVA)',
    merchantGroup: 'Garanti BBVA Faiz',
    category: 'Faiz & Vergi',
    amount: 6.86,
    type: 'faiz',
  },
  {
    id: 'gar-03',
    cardId: 'garanti-5012',
    subCard: 'MC ***5012',
    date: '14.11.2026',
    dateIso: '2026-11-14',
    merchant: 'BİM A.Ş. R402 GÜÇ',
    merchantGroup: 'BİM',
    category: 'Market',
    amount: 188.0,
    type: 'pesin',
  },
  {
    id: 'gar-04',
    cardId: 'garanti-5012',
    subCard: 'MC ***5012',
    date: '14.11.2026',
    dateIso: '2026-11-14',
    merchant: 'BİM R351 HÜRRİYET / BURSA',
    merchantGroup: 'BİM',
    category: 'Market',
    amount: 387.0,
    type: 'pesin',
  },
  {
    id: 'gar-05',
    cardId: 'garanti-5012',
    subCard: 'MC ***5012',
    date: '14.11.2026',
    dateIso: '2026-11-14',
    merchant: 'BİM A.Ş. R336 KARAMAN / BURSA',
    merchantGroup: 'BİM',
    category: 'Market',
    amount: 198.0,
    type: 'pesin',
  },
  {
    id: 'gar-06',
    cardId: 'garanti-5012',
    subCard: 'MC ***5012',
    date: '15.11.2026',
    dateIso: '2026-11-15',
    merchant: 'KOMAGENE ETSİZ ÇİĞKÖFTE',
    merchantGroup: 'Komagene',
    category: 'Yeme-İçme & Sosyal',
    amount: 575.0,
    type: 'pesin',
  },
  {
    id: 'gar-07',
    cardId: 'garanti-5012',
    subCard: 'MC ***5012',
    date: '23.11.2026',
    dateIso: '2026-11-23',
    merchant: 'YUNUSEMRE MARKET',
    merchantGroup: 'Yunusemre Market',
    category: 'Market',
    amount: 240.0,
    type: 'pesin',
  },
  {
    id: 'gar-08',
    cardId: 'garanti-5012',
    subCard: 'MC ***5012',
    date: '27.11.2026',
    dateIso: '2026-11-27',
    merchant: 'A101 2. ZÜMRÜT (9938-B524)',
    merchantGroup: 'A101',
    category: 'Market',
    amount: 120.0,
    type: 'pesin',
  },
  {
    id: 'gar-09',
    cardId: 'garanti-5012',
    subCard: 'MC ***5012',
    date: '27.11.2026',
    dateIso: '2026-11-27',
    merchant: 'BİM J291 DAVUTDEDE / BURSA',
    merchantGroup: 'BİM',
    category: 'Market',
    amount: 1021.0,
    type: 'pesin',
  },
  {
    id: 'gar-10',
    cardId: 'garanti-5012',
    subCard: 'MC ***5012',
    date: '29.11.2026',
    dateIso: '2026-11-29',
    merchant: 'ŞUBADAP',
    merchantGroup: 'Şubadap',
    category: 'Yeme-İçme & Sosyal',
    amount: 200.0,
    type: 'pesin',
  },
  {
    id: 'gar-11',
    cardId: 'garanti-5012',
    subCard: 'MC ***5012',
    date: '04.12.2026',
    dateIso: '2026-12-04',
    merchant: 'ERKAN KENAR',
    merchantGroup: 'Erkan Kenar',
    category: 'E-Ticaret & Mağaza',
    amount: 120.0,
    type: 'pesin',
  },
  {
    id: 'gar-12',
    cardId: 'garanti-5012',
    subCard: 'MC ***5012',
    date: '06.12.2026',
    dateIso: '2026-12-06',
    merchant: 'SUSAM SOKAĞI',
    merchantGroup: 'Susam Sokağı',
    category: 'Yeme-İçme & Sosyal',
    amount: 285.0,
    type: 'pesin',
  },
  {
    id: 'gar-13',
    cardId: 'garanti-5012',
    subCard: 'MC ***5012',
    date: '08.12.2026',
    dateIso: '2026-12-08',
    merchant: 'OPET YILDIRIM',
    merchantGroup: 'Opet Yıldırım',
    category: 'Akaryakıt',
    amount: 120.0,
    type: 'pesin',
  },
  {
    id: 'gar-14',
    cardId: 'garanti-5012',
    subCard: 'MC ***5012',
    date: '08.12.2026',
    dateIso: '2026-12-08',
    merchant: 'BİM J291 DAVUTDEDE / BURSA',
    merchantGroup: 'BİM',
    category: 'Market',
    amount: 157.31,
    type: 'pesin',
  },
  {
    id: 'gar-15',
    cardId: 'garanti-5012',
    subCard: 'MC ***5012',
    date: '11.12.2026',
    dateIso: '2026-12-11',
    merchant: 'ZEPLINX OYUN',
    merchantGroup: 'Zeplinx Oyun',
    category: 'Yeme-İçme & Sosyal',
    amount: 100.0,
    type: 'pesin',
  },
  {
    id: 'gar-16',
    cardId: 'garanti-5012',
    subCard: 'MC ***5012',
    date: '12.12.2026',
    dateIso: '2026-12-12',
    merchant: 'ONUR MARKET',
    merchantGroup: 'Onur Market',
    category: 'Market',
    amount: 412.5,
    type: 'pesin',
  },
  {
    id: 'gar-17',
    cardId: 'garanti-5012',
    subCard: 'MC ***5012',
    date: '12.12.2026',
    dateIso: '2026-12-12',
    merchant: 'SUPERSTEP KORUPARK',
    merchantGroup: 'SuperStep',
    category: 'Giyim',
    amount: 1649.75,
    type: 'taksit',
    installmentLabel: '1/4 Taksit',
    remainingInstallments: 3,
    remainingUnitAmount: 1649.75,
    note: 'Toplam 6.599,00 TL spor ayakkabı/giyim işleminin 1. taksiti (2.647 mil kazandırdı)',
  },
  {
    id: 'gar-18',
    cardId: 'garanti-5012',
    subCard: 'MC ***5012',
    date: '12.12.2026',
    dateIso: '2026-12-12',
    merchant: 'NIKE KORAY SPOR MALZ.',
    merchantGroup: 'Nike Koray Spor',
    category: 'Giyim',
    amount: 2337.5,
    type: 'taksit',
    installmentLabel: '1/4 Taksit',
    remainingInstallments: 3,
    remainingUnitAmount: 2337.5,
    note: 'Toplam 9.349,91 TL işlemin 1. taksiti (3.740 mil kazandırdı)',
  },
  {
    id: 'gar-19',
    cardId: 'garanti-5012',
    subCard: 'Amex ***017',
    date: '14.11.2026',
    dateIso: '2026-11-14',
    merchant: 'BİM 6773 DUAÇINARI / BURSA',
    merchantGroup: 'BİM',
    category: 'Market',
    amount: 230.0,
    type: 'pesin',
  },
  {
    id: 'gar-20',
    cardId: 'garanti-5012',
    subCard: 'Amex ***017',
    date: '10.12.2026',
    dateIso: '2026-12-10',
    merchant: 'U.S. POLO',
    merchantGroup: 'U.S. Polo',
    category: 'Giyim',
    amount: 333.32,
    type: 'taksit',
    installmentLabel: 'Son Taksit (6/6)',
    remainingInstallments: 0,
    remainingUnitAmount: 0,
    note: 'Toplam 1.999,95 TL işlemin son taksiti — bu ay tamamen bitti',
  },
];

export const SPECIFIC_INSIGHTS: SpecificInsight[] = [
  {
    id: 'ins-interest-leak',
    severity: 'kritik',
    severityLabel: 'Faiz Sızıntısı',
    title: 'İki kartta toplam 439,91 TL önlenebilir faiz + vergi oluştu',
    metric: '439,91 TL',
    detail:
      'VakıfBank 1404’te 25.061,73 TL önceki borç 3 parçada (07/15/18 Aralık) kapatıldığı için 410,20 TL (315,54 faiz + 94,66 BSMV/KKDF); Garanti Shop&Fly 5012’de ise 29,71 TL (22,85 faiz + 6,86 KKDF/BSMV) tahakkuk etti.',
    action:
      'VakıfBank 1404 (04.01.2027) ve Garanti 5012 (24.12.2026 — ödenmediyse hemen!) için tam bakiye otomatik ödeme talimatı verilmesi yıllık ~5.200 TL faiz sızıntısını sıfırlar.',
    filterCardId: 'vakif-1404',
    filterCategory: 'Faiz & Vergi',
  },
  {
    id: 'ins-hk-sub',
    severity: 'kritik',
    severityLabel: 'Şüpheli Abonelik',
    title: 'Kuveyt Türk sanal kartta Hong Kong kaynaklı “Chatbotgpt.app” çekimi',
    metric: '139,00 TL / ay',
    detail:
      '01.12.2026 tarihinde 5188***6378 sanal kartından "CT *Chatbotgpt.app HONG KONG HKG" açıklamasıyla 139 TL çekilmiş. Bu hizmet resmi OpenAI ChatGPT aboneliği değil, üçüncü parti bir web/uygulama aboneliğidir.',
    action:
      'Bilinçli kullanılmıyorsa hemen iptal edilip 6378 sanal kartının yurt dışı/e-ticaret limiti kapatılmalı (yıllık 1.668 TL tasarruf).',
    filterCardId: 'kuveyt-1555',
    filterCategory: 'Dijital Abonelik',
  },
  {
    id: 'ins-enpara-due',
    severity: 'kritik',
    severityLabel: 'Acil Ödeme',
    title: 'Enpara Şirketim (31.12.2026) en yüksek faizli kart (%4,08/ay)',
    metric: '17.809,50 TL',
    detail:
      'Enpara borcunun 14.761,40 TL’si Bursa Veraset Vergi Dairesi ödemesinden geliyor. Gecikmesi halinde aylık %4,38 (yıllık %52,56) ile 6 kart arasındaki en ağır faiz uygulanır. Ayrıca Garanti 5012’nin 24.12.2026 son ödemesi (6.621,43 TL) teyit edilmeli.',
    action:
      '31 Aralık gün sonundan önce Enpara tam tutarı ödenmeli; Garanti 5012 (6.621,43 TL) henüz ödenmediyse gecikme faizi birikmeden bugün kapatılmalı.',
    filterCardId: 'enpara-8275',
  },
  {
    id: 'ins-garanti-sport-spike',
    severity: 'uyari',
    severityLabel: 'Yeni Taksit + Fazla Ödeme',
    title: 'Garanti 5012’de 12 Aralık’ta 15.949 TL spor/giyim taksiti + 2.083 TL fazla ödeme',
    metric: '15.948,91 TL',
    detail:
      '12.12.2026’da aynı gün SuperStep Korupark (6.599 TL / 4 taksit) ve Nike Koray Spor (9.349,91 TL / 4 taksit) harcaması yapıldı (aylık 3.987,25 TL × 4 ay). Önceki dönem 20.967,34 TL yerine 23.050 TL ödendiği için 2.082,66 TL artı bakiye bu ayın 8.704,09 TL harcamasını 6.621,43 TL borca düşürdü.',
    action:
      'Bu iki 4 taksitli alım Ocak–Mart 2027’ye toplam 11.961,75 TL ek yük bindirdi (ancak Mart 2027 sonunda diğer tüm taksitlerle birlikte tamamen bitiyor).',
    filterCardId: 'garanti-5012',
    filterCategory: 'Giyim',
  },
  {
    id: 'ins-points-treasure',
    severity: 'firsat',
    severityLabel: 'Hazır Puan & Mil',
    title: '3.896,53 TL nakit puan + 31.509 Shop&Fly Mil kullanılmayı bekliyor',
    metric: '3.897 TL + 31,5K Mil',
    detail:
      'VakıfBank 7012’de 3.026,34 TL Worldpuan, İş Bankası’nda 800,00 TL MaxiPuan, VakıfBank 1404’te 70,19 TL Worldpuan ve Garanti Shop&Fly’da 31.509 kullanılabilir mil (bu ay +5.000 QR kampanya mili dahil 13.352 mil) birikmiş durumda.',
    action:
      '3.896,53 TL puan Ocak market/yakıt ödemesinde nakit çıkışı azaltır; Garanti’de 2024 ve öncesi kalan mil varsa 31 Aralık 2026’da silinmeden BonusFlaş’tan kontrol edilmeli (mevcut 31.509 milin son tarihi 31.12.2028).',
    filterCardId: 'garanti-5012',
  },
  {
    id: 'ins-installment-cliff',
    severity: 'firsat',
    severityLabel: 'Büyük Rahatlama',
    title: 'Şubat 2027’de aylık taksit yükü %64,7 düşerek 32.655 TL’ye, Nisan’da 0 TL’ye iniyor',
    metric: '-59.787 TL / ay',
    detail:
      'Aralıkta 92.441,51 TL olan 22 taksitin 8.300,17 TL’lik 4 kalemi (Davet Oto, Türkiye Sigorta, Setbaşı VD, U.S. Polo) bu ay bitti; Ocak sonunda Özel Doruk Nilüfer (29.250 TL), Çiftçiler Birlik (6.666,50 TL), Setbaşı VD (4.867,75 TL) ve 7 taksit daha (toplam 51.486,82 TL) kapanıyor. Mart 2027 sonunda Garanti SuperStep+Nike dahil tüm taksitler sıfırlanıyor.',
    action:
      'Ocak sonuna kadar yeni yüksek taksitli harcama yapılmazsa Şubat itibarıyla aylık 59.787 TL, Nisan’da ise tam 92.442 TL kalıcı nakit rahatlaması sağlanır.',
  },
  {
    id: 'ins-card-fees',
    severity: 'uyari',
    severityLabel: 'Yıllık Aidat Riski',
    title: 'Garanti Shop&Fly (3.269 TL) + İş Bankası (1.471 TL) = 4.740 TL/yıl aidat riski',
    metric: '4.740,00 TL / yıl',
    detail:
      'İş Bankası Maximum yıllık ücreti 04.01.2027’de 1.471 TL’ye çıkıyor (kartta tek 1.561 TL Amazon taksiti var). Garanti Shop&Fly Platinum Mastercard 2.136 TL + Amex 1.133 TL yıllık ücret tarifesinde (toplam 3.269 TL).',
    action:
      'İş Bankası’nda 800 TL MaxiPuan kullanılıp aidat muafiyeti/aidatsız kart geçişi istenmeli; Garanti’de düşük hacimli Amex ek/yan kartı (563 TL harcama) aidat gelmeden gözden geçirilmeli.',
    filterCardId: 'isbank-4181',
  },
  {
    id: 'ins-insurance-spread',
    severity: 'bilgi',
    severityLabel: 'Sigorta Yoğunluğu',
    title: '7 farklı sigorta/BES ödemesi 3 ayrı karta yayılmış durumda',
    metric: '22.995,94 TL',
    detail:
      'Mapfre (11.973,33), HDİ (2.700,62), Sompo (2.325,67), Axa (1.789,50), Allianz BES+YE (1.662,50), Türkiye Sigorta (1.619,04) ve Neova (925,28) toplam brüt harcamanın %15,9’unu oluşturuyor.',
    action:
      'Türkiye Sigorta bu ay bitti; Axa, HDİ, Sompo, Neova ve Allianz taksitleri Ocak sonunda kapanınca sigorta yükü sadece Mapfre (11.973 TL) + düzenli BES (1.330 TL)’e inecek.',
    filterCategory: 'Sigorta & BES',
  },
  {
    id: 'ins-daily-core',
    severity: 'bilgi',
    severityLabel: 'Çekirdek Yaşam Gideri',
    title: '6 kart dahil hanenin saf günlük yaşam harcaması 37.147 TL (%25,7)',
    metric: '37.146,66 TL / ay',
    detail:
      '144.406 TL brüt harcamanın 78.108 TL’si (%54,1) sağlık, vergi ve sigorta; 28.711 TL’si (%19,9) e-ticaret ve araç bakım kaynaklı. Hanenin tüm marketi (BİM 15 net işlem 7.812 TL + Payfour CarrefourSA 5.420 TL + Onur/Yunusemre/A101 773 TL = 14.004 TL), giyim (9.720 TL), yeme-içme/sosyal (4.638 TL), akaryakıt (4.620 TL), faturalar (3.645 TL) ve dijital abonelikler (519 TL) toplam 37.147 TL tutuyor.',
    action:
      '14 Kasım günü tek günde 4 ayrı BİM şubesinde (Güç, Hürriyet, Karaman, Duaçınarı = 1.003 TL) ve ay boyunca 15 kez BİM’e gidilmiş; Payfour CarrefourSA (5.420 TL) + BİM (7.812 TL) toplam 13.232 TL mutfak bütçesi net takip edilebilir.',
    filterCategory: 'Market',
  },
];

export interface MonthlyInstallmentProjection {
  monthLabel: string;
  total: number;
  activeCount: number;
  finishingItems: { merchant: string; amount: number }[];
  items: { merchant: string; cardBank: string; amount: number }[];
}

const TR_MONTHS = [
  'Ocak',
  'Şubat',
  'Mart',
  'Nisan',
  'Mayıs',
  'Haziran',
  'Temmuz',
  'Ağustos',
  'Eylül',
  'Ekim',
  'Kasım',
  'Aralık',
];

function getAnchorYearMonth(cards: StatementCardSummary[]): { year: number; monthIdx: number } {
  let latestIso = '2026-12-01';
  for (const c of cards) {
    const parts = c.statementDate.split('.');
    if (parts.length === 3) {
      const iso = `${parts[2]}-${parts[1]}-${parts[0]}`;
      if (iso > latestIso) latestIso = iso;
    }
  }
  const [y, m] = latestIso.split('-').map(Number);
  return {
    year: Number.isFinite(y) && y > 2000 ? y : 2026,
    monthIdx: Number.isFinite(m) && m >= 1 && m <= 12 ? m - 1 : 11,
  };
}

function formatMonthOffset(anchor: { year: number; monthIdx: number }, offset: number): string {
  const totalMonths = anchor.year * 12 + anchor.monthIdx + offset;
  const y = Math.floor(totalMonths / 12);
  const m = ((totalMonths % 12) + 12) % 12;
  return `${TR_MONTHS[m]} ${y}`;
}

export function buildInstallmentProjection(
  cards: StatementCardSummary[] = STATEMENT_CARDS,
  transactions: StatementTransaction[] = STATEMENT_TRANSACTIONS
): MonthlyInstallmentProjection[] {
  const cardMap = new Map(cards.map((c) => [c.id, c.bank]));
  const installmentTxs = transactions.filter((t) => t.type === 'taksit');
  const maxRem = Math.min(
    11,
    Math.max(3, ...installmentTxs.map((t) => t.remainingInstallments ?? 0))
  );
  const anchor = getAnchorYearMonth(cards);

  const months = Array.from({ length: maxRem + 1 }, (_, offset) => ({
    offset,
    label:
      offset === 0
        ? `${formatMonthOffset(anchor, 0)} (Bu Ay)`
        : formatMonthOffset(anchor, offset),
  }));

  return months.map(({ offset, label }) => {
    const items: { merchant: string; cardBank: string; amount: number }[] = [];
    const finishingItems: { merchant: string; amount: number }[] = [];

    for (const tx of installmentTxs) {
      const rem = tx.remainingInstallments ?? 0;
      const unit = tx.remainingUnitAmount ?? tx.amount;
      if (offset === 0) {
        items.push({
          merchant: tx.merchant,
          cardBank: cardMap.get(tx.cardId) || '',
          amount: tx.amount,
        });
        if (rem === 0) {
          finishingItems.push({ merchant: tx.merchant, amount: tx.amount });
        }
      } else if (offset <= rem) {
        items.push({
          merchant: tx.merchant,
          cardBank: cardMap.get(tx.cardId) || '',
          amount: unit,
        });
        if (offset === rem) {
          finishingItems.push({ merchant: tx.merchant, amount: unit });
        }
      }
    }

    const total = items.reduce((s, x) => s + x.amount, 0);
    items.sort((a, b) => b.amount - a.amount);
    finishingItems.sort((a, b) => b.amount - a.amount);

    return {
      monthLabel: label,
      total,
      activeCount: items.length,
      finishingItems,
      items,
    };
  });
}

export interface ActualMonthStatementSnapshot {
  cardId: StatementCardId;
  monthKey: string; // 'YYYY-MM'
  statementDate: string; // DD.MM.YYYY
  dueDate: string; // DD.MM.YYYY
  currentDebt: number;
  minPayment: number;
  installmentTotal: number;
  cashTotal: number;
  sourceFileName?: string;
  updatedAtIso?: string;
}

export type ActualStatementsByMonth = Record<
  string,
  Record<StatementCardId, ActualMonthStatementSnapshot>
>;

export interface FutureMonthCardForecast {
  cardId: StatementCardId;
  bank: string;
  cardName: string;
  maskedLast4: string;
  isActual: boolean;
  amount: number;
  committedInstallments: number;
  estimatedRoutineCash: number;
  activeInstallmentCount: number;
  statementDate?: string;
  dueDate?: string;
  sourceFileName?: string;
}

export interface FutureMonthForecast {
  offset: 1 | 2;
  monthKey: string; // 'YYYY-MM'
  monthLabel: string; // e.g. 'Ocak 2027'
  status: 'estimated' | 'partial' | 'actual';
  totalAmount: number;
  actualTotal: number;
  estimatedTotal: number;
  committedInstallmentsTotal: number;
  estimatedRoutineCashTotal: number;
  actualCardCount: number;
  estimatedCardCount: number;
  totalCardCount: number;
  deltaFromCurrent: number;
  deltaPctFromCurrent: number;
  cards: FutureMonthCardForecast[];
}

const ROUTINE_CASH_CATEGORIES = new Set<ExpenseCategory>([
  'Market',
  'Fatura & İletişim',
  'Akaryakıt',
  'Dijital Abonelik',
  'Yeme-İçme & Sosyal',
  'Araç & Bakım',
  'Sigorta & BES',
]);

function round2Money(n: number): number {
  return Math.round(n * 100) / 100;
}

export function getStatementMonthKey(statementDate: string): string {
  const parts = statementDate.trim().split(/[./-]/);
  if (parts.length === 3) {
    if (parts[0].length === 4) {
      return `${parts[0]}-${parts[1].padStart(2, '0')}`;
    }
    return `${parts[2]}-${parts[1].padStart(2, '0')}`;
  }
  return '2026-12';
}

export function shiftMonthKey(monthKey: string, offset: number): string {
  const [yStr, mStr] = monthKey.split('-');
  const y = Number(yStr);
  const m = Number(mStr);
  if (!Number.isFinite(y) || !Number.isFinite(m)) return monthKey;
  const totalMonths = y * 12 + (m - 1) + offset;
  const ny = Math.floor(totalMonths / 12);
  const nm = ((totalMonths % 12) + 12) % 12;
  return `${ny}-${String(nm + 1).padStart(2, '0')}`;
}

export function monthKeyDiff(targetMonthKey: string, sourceMonthKey: string): number {
  const [ty, tm] = targetMonthKey.split('-').map(Number);
  const [sy, sm] = sourceMonthKey.split('-').map(Number);
  if (!Number.isFinite(ty) || !Number.isFinite(tm) || !Number.isFinite(sy) || !Number.isFinite(sm)) {
    return 1;
  }
  return ty * 12 + (tm - 1) - (sy * 12 + (sm - 1));
}

export function formatMonthKeyLabel(monthKey: string): string {
  const [yStr, mStr] = monthKey.split('-');
  const y = Number(yStr);
  const m = Number(mStr);
  if (!Number.isFinite(y) || !Number.isFinite(m) || m < 1 || m > 12) return monthKey;
  return `${TR_MONTHS[m - 1]} ${y}`;
}

export function createStatementSnapshot(
  card: StatementCardSummary,
  cardTransactions: StatementTransaction[]
): ActualMonthStatementSnapshot {
  const installmentTotal = round2Money(
    cardTransactions.filter((t) => t.type === 'taksit').reduce((s, t) => s + t.amount, 0)
  );
  const cashTotal = round2Money(
    cardTransactions.filter((t) => t.type === 'pesin').reduce((s, t) => s + t.amount, 0)
  );
  return {
    cardId: card.id,
    monthKey: getStatementMonthKey(card.statementDate),
    statementDate: card.statementDate,
    dueDate: card.dueDate,
    currentDebt: card.currentDebt,
    minPayment: card.minPayment,
    installmentTotal,
    cashTotal,
    sourceFileName: card.sourceFileName,
    updatedAtIso: card.updatedAtIso,
  };
}

function parseTrDateParts(raw?: string): { y: number; m: number; d: number } | null {
  if (!raw) return null;
  const parts = raw.trim().split(/[./-]/);
  if (parts.length !== 3) return null;
  if (parts[0].length === 4) {
    const y = Number(parts[0]);
    const m = Number(parts[1]);
    const d = Number(parts[2]);
    if (Number.isFinite(y) && Number.isFinite(m) && Number.isFinite(d)) return { y, m, d };
    return null;
  }
  const d = Number(parts[0]);
  const m = Number(parts[1]);
  const y = Number(parts[2]);
  if (Number.isFinite(y) && Number.isFinite(m) && Number.isFinite(d)) return { y, m, d };
  return null;
}

function formatTrDateUtc(utcMs: number): string {
  const dt = new Date(utcMs);
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const yyyy = dt.getUTCFullYear();
  return `${dd}.${mm}.${yyyy}`;
}

function projectCardCycleDates(
  card: StatementCardSummary,
  targetMonthKey: string,
  relOffset: number
): { statementDate: string; dueDate: string } {
  if (relOffset === 1 && card.nextStatementDate && card.nextDueDate) {
    const nextStmtMk = getStatementMonthKey(card.nextStatementDate);
    if (nextStmtMk === targetMonthKey) {
      return {
        statementDate: card.nextStatementDate,
        dueDate: card.nextDueDate,
      };
    }
  }

  const [ty, tm] = targetMonthKey.split('-').map(Number);
  const baseStmt = parseTrDateParts(card.statementDate);
  const baseDue = parseTrDateParts(card.dueDate);
  const nextStmt = parseTrDateParts(card.nextStatementDate);
  const nextDue = parseTrDateParts(card.nextDueDate);

  const stmtDayRaw = baseStmt?.d ?? nextStmt?.d ?? 15;
  const daysInTargetMonth = new Date(Date.UTC(ty, tm, 0)).getUTCDate();
  const stmtDay = Math.min(stmtDayRaw, daysInTargetMonth);
  const projStmtMs = Date.UTC(ty, tm - 1, stmtDay);

  const gaps: number[] = [];
  if (baseStmt && baseDue) {
    const diff = Math.round(
      (Date.UTC(baseDue.y, baseDue.m - 1, baseDue.d) -
        Date.UTC(baseStmt.y, baseStmt.m - 1, baseStmt.d)) /
        86_400_000
    );
    if (diff >= 3 && diff <= 20) gaps.push(diff);
  }
  if (nextStmt && nextDue) {
    const diff = Math.round(
      (Date.UTC(nextDue.y, nextDue.m - 1, nextDue.d) -
        Date.UTC(nextStmt.y, nextStmt.m - 1, nextStmt.d)) /
        86_400_000
    );
    if (diff >= 3 && diff <= 20) gaps.push(diff);
  }
  const gapDays = gaps.length > 0 ? Math.min(...gaps) : 10;

  let projDueMs = projStmtMs + gapDays * 86_400_000;
  const dueDow = new Date(projDueMs).getUTCDay();
  if (dueDow === 6) projDueMs += 2 * 86_400_000;
  else if (dueDow === 0) projDueMs += 1 * 86_400_000;

  return {
    statementDate: formatTrDateUtc(projStmtMs),
    dueDate: formatTrDateUtc(projDueMs),
  };
}

export function buildNextTwoMonthsForecast(
  cards: StatementCardSummary[] = STATEMENT_CARDS,
  transactions: StatementTransaction[] = STATEMENT_TRANSACTIONS,
  actualSnapshots: ActualStatementsByMonth = {},
  todayMonthKey?: string
): FutureMonthForecast[] {
  if (cards.length === 0) return [];

  // Use the earliest active statement month across cards as baseline, and automatically
  // advance whenever the calendar rolls into a new month so the next 2 upcoming months stay fresh.
  let baseMonthKey = getStatementMonthKey(cards[0].statementDate);
  for (const c of cards) {
    const mk = getStatementMonthKey(c.statementDate);
    if (mk < baseMonthKey) baseMonthKey = mk;
  }
  if (todayMonthKey && todayMonthKey > baseMonthKey) {
    baseMonthKey = todayMonthKey;
  }

  const currentTotalDebt = cards.reduce((s, c) => s + c.currentDebt, 0);

  // Pre-group transactions by cardId
  const txsByCard = new Map<StatementCardId, StatementTransaction[]>();
  for (const tx of transactions) {
    const arr = txsByCard.get(tx.cardId);
    if (arr) arr.push(tx);
    else txsByCard.set(tx.cardId, [tx]);
  }

  const offsets: (1 | 2)[] = [1, 2];

  return offsets.map((offset) => {
    const targetMonthKey = shiftMonthKey(baseMonthKey, offset);
    const monthSnapshots = actualSnapshots[targetMonthKey] || {};

    const cardRows: FutureMonthCardForecast[] = cards.map((card) => {
      const cardMonthKey = getStatementMonthKey(card.statementDate);
      const cardTxs = txsByCard.get(card.id) || [];
      const snap = monthSnapshots[card.id];
      const maskedLast4 = card.maskedNo.replace(/\D/g, '').slice(-4) || card.id.slice(-4);

      if (snap) {
        return {
          cardId: card.id,
          bank: card.bank,
          cardName: card.cardName,
          maskedLast4,
          isActual: true,
          amount: round2Money(snap.currentDebt),
          committedInstallments: round2Money(snap.installmentTotal),
          estimatedRoutineCash: round2Money(snap.cashTotal),
          activeInstallmentCount: 0,
          statementDate: snap.statementDate,
          dueDate: snap.dueDate,
          sourceFileName: snap.sourceFileName,
        };
      }

      if (cardMonthKey === targetMonthKey) {
        const instSum = round2Money(
          cardTxs.filter((t) => t.type === 'taksit').reduce((s, t) => s + t.amount, 0)
        );
        const cashSum = round2Money(
          cardTxs.filter((t) => t.type === 'pesin').reduce((s, t) => s + t.amount, 0)
        );
        return {
          cardId: card.id,
          bank: card.bank,
          cardName: card.cardName,
          maskedLast4,
          isActual: true,
          amount: round2Money(card.currentDebt),
          committedInstallments: instSum,
          estimatedRoutineCash: cashSum,
          activeInstallmentCount: cardTxs.filter((t) => t.type === 'taksit').length,
          statementDate: card.statementDate,
          dueDate: card.dueDate,
          sourceFileName: card.sourceFileName,
        };
      }

      const relOffset = Math.max(1, monthKeyDiff(targetMonthKey, cardMonthKey));
      const projectedDates = projectCardCycleDates(card, targetMonthKey, relOffset);
      let committedInstallments = 0;
      let activeInstallmentCount = 0;
      let estimatedRoutineCash = 0;

      for (const tx of cardTxs) {
        if (tx.type === 'taksit') {
          const rem = tx.remainingInstallments ?? 0;
          if (relOffset <= rem) {
            committedInstallments += tx.remainingUnitAmount ?? tx.amount;
            activeInstallmentCount += 1;
          }
        } else if (
          tx.type === 'pesin' &&
          tx.amount > 0 &&
          ROUTINE_CASH_CATEGORIES.has(tx.category)
        ) {
          estimatedRoutineCash += tx.amount;
        }
      }

      committedInstallments = round2Money(committedInstallments);
      estimatedRoutineCash = round2Money(estimatedRoutineCash);

      return {
        cardId: card.id,
        bank: card.bank,
        cardName: card.cardName,
        maskedLast4,
        isActual: false,
        amount: round2Money(committedInstallments + estimatedRoutineCash),
        committedInstallments,
        estimatedRoutineCash,
        activeInstallmentCount,
        statementDate: projectedDates.statementDate,
        dueDate: projectedDates.dueDate,
      };
    });

    cardRows.sort((a, b) => b.amount - a.amount);

    const actualRows = cardRows.filter((r) => r.isActual);
    const estimatedRows = cardRows.filter((r) => !r.isActual);

    const actualTotal = round2Money(actualRows.reduce((s, r) => s + r.amount, 0));
    const estimatedTotal = round2Money(estimatedRows.reduce((s, r) => s + r.amount, 0));
    const totalAmount = round2Money(actualTotal + estimatedTotal);
    const committedInstallmentsTotal = round2Money(
      estimatedRows.reduce((s, r) => s + r.committedInstallments, 0)
    );
    const estimatedRoutineCashTotal = round2Money(
      estimatedRows.reduce((s, r) => s + r.estimatedRoutineCash, 0)
    );

    const status: FutureMonthForecast['status'] =
      actualRows.length === cardRows.length
        ? 'actual'
        : actualRows.length > 0
        ? 'partial'
        : 'estimated';

    const deltaFromCurrent = round2Money(totalAmount - currentTotalDebt);
    const deltaPctFromCurrent =
      currentTotalDebt > 0 ? (deltaFromCurrent / currentTotalDebt) * 100 : 0;

    return {
      offset,
      monthKey: targetMonthKey,
      monthLabel: formatMonthKeyLabel(targetMonthKey),
      status,
      totalAmount,
      actualTotal,
      estimatedTotal,
      committedInstallmentsTotal,
      estimatedRoutineCashTotal,
      actualCardCount: actualRows.length,
      estimatedCardCount: estimatedRows.length,
      totalCardCount: cardRows.length,
      deltaFromCurrent,
      deltaPctFromCurrent,
      cards: cardRows,
    };
  });
}

function fmtShortTRY(n: number): string {
  return `${new Intl.NumberFormat('tr-TR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Math.abs(n))} TL`;
}

export function computeStatementAggregates(
  cards: StatementCardSummary[] = STATEMENT_CARDS,
  transactions: StatementTransaction[] = STATEMENT_TRANSACTIONS
) {
  const totalCurrentDebt = cards.reduce((s, c) => s + c.currentDebt, 0);
  const totalPreviousBalance = cards.reduce((s, c) => s + c.previousBalance, 0);
  const totalMinPayment = cards.reduce((s, c) => s + c.minPayment, 0);
  const totalInterestAndFees = cards.reduce((s, c) => s + c.interestAndFees, 0);
  const totalRewards = cards.reduce((s, c) => s + c.rewardBalance, 0);
  const totalMiles = cards.reduce((s, c) => s + (c.rewardMiles ?? 0), 0);

  // Deduplicate shared limits per bank (e.g. VakıfBank cards sharing 400.000 TL limit)
  const bankLimitBucket = new Map<string, number>();
  let totalUniqueLimit = 0;
  for (const card of cards) {
    if (card.sharedLimitNote || card.bank === 'VakıfBank') {
      const prev = bankLimitBucket.get(card.bank) ?? 0;
      if (card.cardLimit > prev) bankLimitBucket.set(card.bank, card.cardLimit);
    } else {
      totalUniqueLimit += card.cardLimit;
    }
  }
  for (const v of bankLimitBucket.values()) totalUniqueLimit += v;

  const installmentTxs = transactions.filter((t) => t.type === 'taksit');
  const installmentCount = installmentTxs.length;
  const installmentFinishingThisMonthCount = installmentTxs.filter(
    (t) => (t.remainingInstallments ?? 0) === 0
  ).length;
  const installmentTotal = installmentTxs.reduce((s, t) => s + t.amount, 0);
  const cashTotal = transactions
    .filter((t) => t.type === 'pesin')
    .reduce((s, t) => s + t.amount, 0);
  const futureInstallmentDebt = installmentTxs.reduce(
    (s, t) => s + (t.remainingInstallments ?? 0) * (t.remainingUnitAmount ?? 0),
    0
  );

  // Category totals (excluding zero-net refund pairs)
  const catMap = new Map<ExpenseCategory, { total: number; count: number }>();
  let totalGrossSpending = 0;
  for (const tx of transactions) {
    if (tx.category === 'İade & Düzeltme') continue;
    totalGrossSpending += tx.amount;
    const prev = catMap.get(tx.category) || { total: 0, count: 0 };
    catMap.set(tx.category, { total: prev.total + tx.amount, count: prev.count + 1 });
  }
  const overpaymentCredit = Math.max(0, totalGrossSpending - totalCurrentDebt);

  const categories = Array.from(catMap.entries())
    .map(([category, info]) => ({
      category,
      total: info.total,
      count: info.count,
      sharePct: totalGrossSpending > 0 ? (info.total / totalGrossSpending) * 100 : 0,
    }))
    .sort((a, b) => b.total - a.total);

  const catTotal = (c: ExpenseCategory) => catMap.get(c)?.total ?? 0;
  const dnaMandatory =
    catTotal('Sağlık') + catTotal('Vergi & Resmi') + catTotal('Sigorta & BES');
  const dnaSeasonal = catTotal('E-Ticaret & Mağaza') + catTotal('Araç & Bakım');
  const dnaDailyCore =
    catTotal('Market') +
    catTotal('Giyim') +
    catTotal('Yeme-İçme & Sosyal') +
    catTotal('Akaryakıt') +
    catTotal('Fatura & İletişim') +
    catTotal('Dijital Abonelik');

  // Top merchant groups
  const merchMap = new Map<string, { total: number; count: number; category: ExpenseCategory }>();
  for (const tx of transactions) {
    if (tx.category === 'İade & Düzeltme') continue;
    const prev = merchMap.get(tx.merchantGroup);
    if (prev) {
      prev.total += tx.amount;
      prev.count += 1;
    } else {
      merchMap.set(tx.merchantGroup, {
        total: tx.amount,
        count: 1,
        category: tx.category,
      });
    }
  }
  const topMerchants = Array.from(merchMap.entries())
    .map(([merchant, info]) => ({ merchant, ...info }))
    .sort((a, b) => b.total - a.total);

  const deltaFromPrev = totalCurrentDebt - totalPreviousBalance;
  const deltaPct =
    totalPreviousBalance > 0 ? (deltaFromPrev / totalPreviousBalance) * 100 : 0;

  // Dynamic micro-patterns for habit table
  const sumGroup = (predicate: (tx: StatementTransaction) => boolean) => {
    const matched = transactions.filter(
      (tx) => tx.category !== 'İade & Düzeltme' && predicate(tx)
    );
    return {
      count: matched.length,
      total: matched.reduce((s, t) => s + t.amount, 0),
      items: matched,
    };
  };

  const bimStats = sumGroup((t) => t.merchantGroup === 'BİM');
  const carrefourStats = sumGroup((t) => t.merchantGroup === 'Payfour CarrefourSA');
  const giyimStats = sumGroup((t) => t.category === 'Giyim');
  const fuelStats = sumGroup((t) => t.category === 'Akaryakıt');
  const elektrikStats = sumGroup((t) => t.merchantGroup === 'Uludağ Elektrik');
  const digitalStats = sumGroup((t) => t.category === 'Dijital Abonelik');

  const anchor = getAnchorYearMonth(cards);
  const zeroMonthLabel = formatMonthOffset(anchor, buildInstallmentProjection(cards, transactions).length);

  return {
    totalCurrentDebt,
    totalGrossSpending,
    overpaymentCredit,
    totalPreviousBalance,
    deltaFromPrev,
    deltaPct,
    totalMinPayment,
    totalInterestAndFees,
    totalRewards,
    totalMiles,
    totalUniqueLimit,
    limitUtilizationPct: totalUniqueLimit > 0 ? (totalCurrentDebt / totalUniqueLimit) * 100 : 0,
    installmentTotal,
    installmentCount,
    installmentFinishingThisMonthCount,
    cashTotal,
    futureInstallmentDebt,
    categories,
    topMerchants,
    dna: {
      mandatory: dnaMandatory,
      mandatoryPct: totalGrossSpending > 0 ? (dnaMandatory / totalGrossSpending) * 100 : 0,
      seasonal: dnaSeasonal,
      seasonalPct: totalGrossSpending > 0 ? (dnaSeasonal / totalGrossSpending) * 100 : 0,
      dailyCore: dnaDailyCore,
      dailyCorePct: totalGrossSpending > 0 ? (dnaDailyCore / totalGrossSpending) * 100 : 0,
      catTotal,
    },
    habits: {
      bimStats,
      carrefourStats,
      giyimStats,
      fuelStats,
      elektrikStats,
      digitalStats,
    },
    periodLabel: formatMonthOffset(anchor, 0),
    zeroInstallmentMonthLabel: zeroMonthLabel,
  };
}

export function buildSpecificInsights(
  cards: StatementCardSummary[] = STATEMENT_CARDS,
  transactions: StatementTransaction[] = STATEMENT_TRANSACTIONS
): SpecificInsight[] {
  const agg = computeStatementAggregates(cards, transactions);
  const projection = buildInstallmentProjection(cards, transactions);
  const insights: SpecificInsight[] = [];

  // 1. Interest & Tax Leaks
  const interestCards = cards.filter((c) => c.interestAndFees > 0);
  if (interestCards.length > 0) {
    const totalInt = interestCards.reduce((s, c) => s + c.interestAndFees, 0);
    const breakdown = interestCards
      .map((c) => `${c.bank} ${c.cardName} (${fmtShortTRY(c.interestAndFees)})`)
      .join(' ve ');
    insights.push({
      id: 'ins-interest-leak',
      severity: 'kritik',
      severityLabel: 'Faiz Sızıntısı',
      title: `${interestCards.length} kartta toplam ${fmtShortTRY(totalInt)} önlenebilir faiz + vergi oluştu`,
      metric: fmtShortTRY(totalInt),
      detail: `${breakdown} ekstrelerinde dönem/alışveriş faizi ile KKDF+BSMV tahakkuk etmiş. Önceki dönem borcunun tek seferde son ödeme gününde kapatılmaması doğrudan ek finansman maliyeti üretiyor.`,
      action:
        'Faiz oluşan kartlar için vadesiz hesaptan otomatik tam ödeme talimatı tanımlanması yıllık olası faiz kaybını sıfırlar.',
      filterCardId: interestCards[0].id,
      filterCategory: 'Faiz & Vergi',
    });
  }

  // 2. Suspicious / Foreign Digital Subscriptions
  const suspiciousTxs = transactions.filter(
    (t) =>
      /chatbotgpt|hong kong|hkg|paddle|lemonsqueezy/i.test(t.merchant) ||
      (t.category === 'Dijital Abonelik' && /hong kong|usd|eur|gbp|app\b/i.test(t.merchant))
  );
  if (suspiciousTxs.length > 0) {
    const first = suspiciousTxs[0];
    const totalSus = suspiciousTxs.reduce((s, t) => s + t.amount, 0);
    const card = cards.find((c) => c.id === first.cardId);
    insights.push({
      id: 'ins-hk-sub',
      severity: 'kritik',
      severityLabel: 'Şüpheli Abonelik',
      title: `${card?.bank || 'Kart'} ekstresinde yurt dışı / üçüncü parti abonelik (${first.merchantGroup})`,
      metric: `${fmtShortTRY(totalSus)} / ay`,
      detail: `${first.date} tarihinde ${first.subCard || card?.maskedNo || ''} üzerinden "${first.merchant}" açıklamasıyla ${fmtShortTRY(first.amount)} çekilmiş. Resmi platform aboneliği değilse sessizce her ay yenilenebilir.`,
      action: `Bilinçli kullanılmıyorsa aboneliği iptal edip ilgili sanal kartın yurt dışı/e-ticaret limitini kapatın (yıllık ${fmtShortTRY(totalSus * 12)} tasarruf).`,
      filterCardId: first.cardId,
      filterCategory: 'Dijital Abonelik',
    });
  }

  // 3. Highest Interest Rate & Urgent Due Date Card
  const highestRateCard = [...cards].sort(
    (a, b) => b.monthlyInterestRate - a.monthlyInterestRate || b.currentDebt - a.currentDebt
  )[0];
  if (highestRateCard && highestRateCard.currentDebt > 0) {
    insights.push({
      id: 'ins-highest-rate',
      severity: 'kritik',
      severityLabel: 'Acil / Yüksek Faiz',
      title: `${highestRateCard.bank} ${highestRateCard.cardName} (${highestRateCard.dueDate}) en yüksek faizli kart (%${highestRateCard.monthlyInterestRate.toFixed(2).replace('.', ',')}/ay)`,
      metric: fmtShortTRY(highestRateCard.currentDebt),
      detail: `${cards.length} kart arasında en yüksek aylık akdi faiz (%${highestRateCard.monthlyInterestRate.toFixed(2).replace('.', ',')}) ve gecikme faizi (%${highestRateCard.monthlyDelayRate.toFixed(2).replace('.', ',')}) bu karta ait. Son ödeme tarihi ${highestRateCard.dueDate}.`,
      action: `Gecikme maliyeti doğmaması için ${highestRateCard.dueDate} tarihinden önce tam tutarı (${fmtShortTRY(highestRateCard.currentDebt)}) öncelikli ödeyin.`,
      filterCardId: highestRateCard.id,
    });
  }

  // 4. New High-Value Installment Purchases (1/N installments started this cycle)
  const newInstTxs = transactions.filter(
    (t) =>
      t.type === 'taksit' &&
      t.installmentLabel &&
      /^1\s*[/.\-]/.test(t.installmentLabel.trim()) &&
      (t.remainingInstallments ?? 0) >= 2
  );
  if (newInstTxs.length > 0) {
    const monthlySum = newInstTxs.reduce((s, t) => s + t.amount, 0);
    const totalCommitment = newInstTxs.reduce(
      (s, t) => s + t.amount + (t.remainingInstallments ?? 0) * (t.remainingUnitAmount ?? t.amount),
      0
    );
    const names = newInstTxs
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 4)
      .map((t) => `${t.merchantGroup} (${fmtShortTRY(t.amount)}/ay)`)
      .join(', ');
    insights.push({
      id: 'ins-new-installments',
      severity: 'uyari',
      severityLabel: 'Yeni Başlayan Taksitler',
      title: `Bu dönem ${newInstTxs.length} yeni taksitli harcama başladı (toplam ${fmtShortTRY(totalCommitment)})`,
      metric: `${fmtShortTRY(monthlySum)} / ay`,
      detail: `Yeni başlayan taksitler: ${names}. Bu işlemler gelecek aylara toplam ${fmtShortTRY(totalCommitment - monthlySum)} ek taksit taahhüdü bindirdi.`,
      action:
        'Yeni taksit eklemeyi durdurarak mevcut taksitlerin takvimde planlandığı gibi kapanmasını koruyun.',
      filterCardId: newInstTxs.sort((a, b) => b.amount - a.amount)[0].cardId,
    });
  }

  // 5. Available Rewards & Miles Treasure
  if (agg.totalRewards > 0 || agg.totalMiles > 0) {
    const rewardParts = cards
      .filter((c) => c.rewardBalance > 0 || (c.rewardMiles ?? 0) > 0)
      .map((c) =>
        c.rewardBalance > 0
          ? `${c.bank} (${fmtShortTRY(c.rewardBalance)} ${c.rewardName})`
          : `${c.bank} (${(c.rewardMiles ?? 0).toLocaleString('tr-TR')} ${c.rewardName})`
      )
      .join(', ');
    insights.push({
      id: 'ins-points-treasure',
      severity: 'firsat',
      severityLabel: 'Hazır Puan & Mil',
      title: `${fmtShortTRY(agg.totalRewards)} nakit puan${agg.totalMiles > 0 ? ` + ${agg.totalMiles.toLocaleString('tr-TR')} Mil` : ''} kullanılmayı bekliyor`,
      metric:
        agg.totalMiles > 0
          ? `${fmtShortTRY(agg.totalRewards)} + ${(agg.totalMiles / 1000).toFixed(1)}K Mil`
          : fmtShortTRY(agg.totalRewards),
      detail: `Kartlarınızda biriken ödüller: ${rewardParts}.`,
      action:
        'Nakit değerindeki puanları bir sonraki ay market/akaryakıt harcamalarında kullanmak doğrudan nakit çıkışınızı azaltır; son kullanım tarihi yaklaşan milleri uygulama üzerinden kontrol edin.',
      filterCardId: cards.find((c) => c.rewardBalance > 0 || (c.rewardMiles ?? 0) > 0)?.id,
    });
  }

  // 6. Installment Cliff Relief
  if (projection.length >= 3 && projection[0].total > 0) {
    const drop2 = projection[0].total - projection[2].total;
    const dropPct = (drop2 / projection[0].total) * 100;
    const nextMonthFinishing = projection[1]?.finishingItems ?? [];
    const topFinishStr = nextMonthFinishing
      .slice(0, 3)
      .map((f) => `${f.merchant} (${fmtShortTRY(f.amount)})`)
      .join(', ');
    insights.push({
      id: 'ins-installment-cliff',
      severity: 'firsat',
      severityLabel: 'Taksit Rahatlaması',
      title: `${projection[2].monthLabel}’ta aylık taksit yükü %${dropPct.toFixed(1)} düşerek ${fmtShortTRY(projection[2].total)}’ye, ${agg.zeroInstallmentMonthLabel}’ta 0 TL’ye iniyor`,
      metric: `-${fmtShortTRY(drop2)} / ay`,
      detail: `Bu ay ${fmtShortTRY(projection[0].total)} olan ${agg.installmentCount} taksitin ${agg.installmentFinishingThisMonthCount} kalemi bu ay bitti${nextMonthFinishing.length > 0 ? `; ${projection[1].monthLabel} sonunda ${topFinishStr}${nextMonthFinishing.length > 3 ? ` ve ${nextMonthFinishing.length - 3} taksit daha` : ''} kapanıyor` : ''}.`,
      action: `Yeni yüksek taksitli harcama yapılmazsa ${projection[2].monthLabel} itibarıyla aylık ${fmtShortTRY(drop2)}, ${agg.zeroInstallmentMonthLabel}’ta ise tam ${fmtShortTRY(projection[0].total)} nakit rahatlaması sağlanır.`,
    });
  }

  // 7. Annual Card Fee Warnings
  const feeCards = cards.filter((c) => (c.annualFeeAmount ?? 0) > 0);
  if (feeCards.length > 0) {
    const totalFee = feeCards.reduce((s, c) => s + (c.annualFeeAmount ?? 0), 0);
    const feeDesc = feeCards
      .map((c) => `${c.bank} (${c.annualFeeNote || fmtShortTRY(c.annualFeeAmount ?? 0)})`)
      .join(' · ');
    insights.push({
      id: 'ins-card-fees',
      severity: 'uyari',
      severityLabel: 'Yıllık Aidat Riski',
      title: `${feeCards.length} kartta toplam ${fmtShortTRY(totalFee)}/yıl kart aidatı riski`,
      metric: `${fmtShortTRY(totalFee)} / yıl`,
      detail: `Ekstre bildirimleri/tarifelerinde yer alan yıllık kart ücretleri: ${feeDesc}.`,
      action:
        'Düşük hacimli kartlarda puanları kullandıktan sonra aidatsız karta geçiş veya müşteri hizmetlerinden aidat iade/muafiyet talebi oluşturun.',
      filterCardId: feeCards[0].id,
    });
  }

  // 8. Insurance & BES Spread
  const insTxs = transactions.filter((t) => t.category === 'Sigorta & BES');
  if (insTxs.length > 0) {
    const insTotal = insTxs.reduce((s, t) => s + t.amount, 0);
    const insCardsCount = new Set(insTxs.map((t) => t.cardId)).size;
    insights.push({
      id: 'ins-insurance-spread',
      severity: 'bilgi',
      severityLabel: 'Sigorta Yoğunluğu',
      title: `${insTxs.length} sigorta/BES ödemesi ${insCardsCount} farklı karta yayılmış durumda`,
      metric: fmtShortTRY(insTotal),
      detail: `Toplam brüt harcamanın %${agg.totalGrossSpending > 0 ? ((insTotal / agg.totalGrossSpending) * 100).toFixed(1) : '0.0'}’ini oluşturan sigorta/BES kalemleri: ${insTxs
        .slice(0, 5)
        .map((t) => `${t.merchantGroup} (${fmtShortTRY(t.amount)})`)
        .join(', ')}${insTxs.length > 5 ? '…' : ''}.`,
      action:
        'Taksitleri biten poliçeleri yenilerken tek kartta ve otomatik tam ödeme tanımlı kartta toplamak hem takibi kolaylaştırır hem faiz riskini önler.',
      filterCategory: 'Sigorta & BES',
    });
  }

  // 9. Core Daily Living Cost
  insights.push({
    id: 'ins-daily-core',
    severity: 'bilgi',
    severityLabel: 'Çekirdek Yaşam Gideri',
    title: `${cards.length} kart toplamında saf günlük yaşam gideri ${fmtShortTRY(agg.dna.dailyCore)} (%${agg.dna.dailyCorePct.toFixed(1)})`,
    metric: `${fmtShortTRY(agg.dna.dailyCore)} / ay`,
    detail: `${fmtShortTRY(agg.totalGrossSpending)} brüt harcamanın ${fmtShortTRY(agg.dna.mandatory)}’si (%${agg.dna.mandatoryPct.toFixed(1)}) sağlık, vergi ve sigorta; ${fmtShortTRY(agg.dna.seasonal)}’si (%${agg.dna.seasonalPct.toFixed(1)}) e-ticaret ve araç bakım kaynaklı. Market (${fmtShortTRY(agg.dna.catTotal('Market'))}), Giyim (${fmtShortTRY(agg.dna.catTotal('Giyim'))}), Yeme-İçme (${fmtShortTRY(agg.dna.catTotal('Yeme-İçme & Sosyal'))}), Akaryakıt (${fmtShortTRY(agg.dna.catTotal('Akaryakıt'))}) ve Faturalar (${fmtShortTRY(agg.dna.catTotal('Fatura & İletişim'))}) toplamı ${fmtShortTRY(agg.dna.dailyCore)}.`,
    action:
      'Market, giyim ve akaryakıt harcamalarını aylık sabit bütçe tavanıyla takip edip tek seferlik vergi/sağlık harcamalarından ayrı değerlendirin.',
    filterCategory: 'Market',
  });

  return insights;
}
