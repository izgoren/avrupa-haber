export type StatementCardId =
  | 'vakif-7012'
  | 'vakif-1404'
  | 'enpara-8275'
  | 'isbank-4181'
  | 'kuveyt-1555';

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
  rewardEarnedThisCycle: number;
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
];

export const SPECIFIC_INSIGHTS: SpecificInsight[] = [
  {
    id: 'ins-interest-leak',
    severity: 'kritik',
    severityLabel: 'Faiz Sızıntısı',
    title: 'VakıfBank 1404 kartında 410,20 TL önlenebilir faiz oluştu',
    metric: '410,20 TL',
    detail:
      'Önceki dönem 25.061,73 TL borç tek seferde son ödeme gününde değil 3 parçada (07.12, 15.12 ve 18.12) kapatıldığı için 315,54 TL alışveriş faizi + 47,33 TL BSMV + 47,33 TL KKDF tahakkuk etti.',
    action:
      '1404 kartı yalnızca sigorta taksitleri için kullanılıyor; 04.01.2027 son ödeme tarihine otomatik tam ödeme talimatı verilmesi yıllık ~4.900 TL olası faiz kaybını sıfırlar.',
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
      'Enpara borcunun 14.761,40 TL’si Bursa Veraset Vergi Dairesi ödemesinden geliyor. Gecikmesi halinde aylık %4,38 (yıllık %52,56) ile 5 kart arasındaki en ağır faiz uygulanır.',
    action:
      '31 Aralık gün sonundan önce tam tutar ödenmeli; aksi halde 1 aylık gecikmede ~800 TL üzeri maliyet doğar.',
    filterCardId: 'enpara-8275',
  },
  {
    id: 'ins-points-treasure',
    severity: 'firsat',
    severityLabel: 'Hazır Puan',
    title: '3.896,53 TL nakit değerinde puan kullanılmayı bekliyor',
    metric: '3.896,53 TL',
    detail:
      'VakıfBank 7012’de 3.026,34 TL Worldpuan, İş Bankası Maximum’da 800,00 TL MaxiPuan ve VakıfBank 1404’te 70,19 TL Worldpuan birikmiş durumda.',
    action:
      'BİM, CarrefourSA veya akaryakıt harcamalarında puanların kullanılması Ocak ayı nakit çıkışını doğrudan 3.896 TL azaltır.',
    filterCardId: 'vakif-7012',
  },
  {
    id: 'ins-installment-cliff',
    severity: 'firsat',
    severityLabel: 'Büyük Rahatlama',
    title: 'Şubat 2027’de aylık taksit yükü %67,5 düşerek 28.667 TL’ye, Nisan’da 0 TL’ye iniyor',
    metric: '-59.454 TL / ay',
    detail:
      'Aralıkta 88.120,94 TL olan 19 taksitin 7.966,85 TL’lik 3 kalemi bu ay bitti; Ocak sonunda Özel Doruk Nilüfer (29.250 TL), Çiftçiler Birlik (6.666,50 TL), Setbaşı VD (4.867,75 TL) ve 7 taksit daha (toplam 51.486,82 TL) kapanıyor. Mart 2027 sonunda mevcut tüm taksitler sıfırlanıyor.',
    action:
      'Ocak 2027 sonuna kadar yeni yüksek taksitli harcama yapılmazsa Şubat itibarıyla aylık nakit akışında 59.454 TL, Nisan’da ise tam 88.121 TL kalıcı rahatlama sağlanır.',
  },
  {
    id: 'ins-isbank-fee',
    severity: 'uyari',
    severityLabel: 'Aidat Uyarısı',
    title: 'İş Bankası Maximum yıllık kart ücreti 04.01.2027’de 1.471 TL oluyor',
    metric: '1.471,00 TL / yıl',
    detail:
      'Kartta bu dönem sadece tek bir Amazon taksiti (1.561,40 TL) var. Ekstre 2. sayfasındaki bildirimle yıllık ücret 1.471 TL’ye yükseliyor.',
    action:
      'Mevcut 800 TL MaxiPuan kullanıldıktan sonra aidatsız karta geçiş veya müşteri hizmetlerinden aidat iade/muafiyet talebi değerlendirilmeli.',
    filterCardId: 'isbank-4181',
  },
  {
    id: 'ins-insurance-spread',
    severity: 'bilgi',
    severityLabel: 'Sigorta Yoğunluğu',
    title: '7 farklı sigorta/BES ödemesi 3 ayrı karta yayılmış durumda',
    metric: '22.995,94 TL',
    detail:
      'Mapfre (11.973,33), HDİ (2.700,62), Sompo (2.325,67), Axa (1.789,50), Allianz BES+YE (1.662,50), Türkiye Sigorta (1.619,04) ve Neova (925,28) toplam borcun %16,9’unu oluşturuyor.',
    action:
      'Türkiye Sigorta bu ay bitti; Axa, HDİ, Sompo, Neova ve Allianz taksitleri Ocak sonunda kapanınca sigorta yükü sadece Mapfre (11.973 TL) + düzenli BES (1.330 TL)’e inecek.',
    filterCategory: 'Sigorta & BES',
  },
  {
    id: 'ins-daily-core',
    severity: 'bilgi',
    severityLabel: 'Çekirdek Yaşam Gideri',
    title: 'Saf günlük yaşam harcamaları 28.592 TL seviyesinde kontrollü',
    metric: '28.592,28 TL / ay',
    detail:
      'Toplam 135.702 TL borcun 78.108 TL’si (%57,6) sağlık, vergi ve sigorta; 28.591 TL’si (%21,1) e-ticaret ve araç bakım kaynaklı. Günlük market (BİM 5.630 TL + Payfour CarrefourSA 5.420 TL = 11.050 TL), giyim (5.400 TL), akaryakıt (3×1.500 = 4.500 TL), faturalar (3.645 TL, Uludağ Elektrik aynı aboneye 3 fatura), yeme-içme/sosyal (3.478 TL) ve dijital abonelikler (519 TL) toplam 28.592 TL tutuyor.',
    action:
      'Payfour CarrefourSA’daki yuvarlak 1.000–2.000 TL (toplam 5.420 TL) yüklemeleri ve Uludağ Elektrik 30 Kasım çift fatura (702,42 + 621,70 TL) kayıtları incelenerek aylık gerçek mutfak/enerji bütçesi netleştirilebilir.',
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

export function buildInstallmentProjection(): MonthlyInstallmentProjection[] {
  const cardMap = new Map(STATEMENT_CARDS.map((c) => [c.id, c.bank]));
  const installmentTxs = STATEMENT_TRANSACTIONS.filter((t) => t.type === 'taksit');

  const months = [
    { offset: 0, label: 'Aralık 2026 (Bu Ay)' },
    { offset: 1, label: 'Ocak 2027' },
    { offset: 2, label: 'Şubat 2027' },
    { offset: 3, label: 'Mart 2027' },
  ];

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

export function computeStatementAggregates() {
  const totalCurrentDebt = STATEMENT_CARDS.reduce((s, c) => s + c.currentDebt, 0);
  const totalPreviousBalance = STATEMENT_CARDS.reduce((s, c) => s + c.previousBalance, 0);
  const totalMinPayment = STATEMENT_CARDS.reduce((s, c) => s + c.minPayment, 0);
  const totalInterestAndFees = STATEMENT_CARDS.reduce((s, c) => s + c.interestAndFees, 0);
  const totalRewards = STATEMENT_CARDS.reduce((s, c) => s + c.rewardBalance, 0);
  // Deduplicate VakifBank shared 400.000 TL limit
  const totalUniqueLimit = 400000 + 461400 + 50000 + 140000;

  const installmentTotal = STATEMENT_TRANSACTIONS.filter((t) => t.type === 'taksit').reduce(
    (s, t) => s + t.amount,
    0
  );
  const cashTotal = STATEMENT_TRANSACTIONS.filter((t) => t.type === 'pesin').reduce(
    (s, t) => s + t.amount,
    0
  );
  const futureInstallmentDebt = STATEMENT_TRANSACTIONS.filter((t) => t.type === 'taksit').reduce(
    (s, t) => s + (t.remainingInstallments ?? 0) * (t.remainingUnitAmount ?? 0),
    0
  );

  // Category totals (excluding zero-net refund pairs)
  const catMap = new Map<ExpenseCategory, { total: number; count: number }>();
  for (const tx of STATEMENT_TRANSACTIONS) {
    if (tx.category === 'İade & Düzeltme') continue;
    const prev = catMap.get(tx.category) || { total: 0, count: 0 };
    catMap.set(tx.category, { total: prev.total + tx.amount, count: prev.count + 1 });
  }
  const categories = Array.from(catMap.entries())
    .map(([category, info]) => ({
      category,
      total: info.total,
      count: info.count,
      sharePct: totalCurrentDebt > 0 ? (info.total / totalCurrentDebt) * 100 : 0,
    }))
    .sort((a, b) => b.total - a.total);

  // Top merchant groups
  const merchMap = new Map<string, { total: number; count: number; category: ExpenseCategory }>();
  for (const tx of STATEMENT_TRANSACTIONS) {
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

  return {
    totalCurrentDebt,
    totalPreviousBalance,
    deltaFromPrev,
    deltaPct,
    totalMinPayment,
    totalInterestAndFees,
    totalRewards,
    totalUniqueLimit,
    limitUtilizationPct: (totalCurrentDebt / totalUniqueLimit) * 100,
    installmentTotal,
    cashTotal,
    futureInstallmentDebt,
    categories,
    topMerchants,
  };
}
