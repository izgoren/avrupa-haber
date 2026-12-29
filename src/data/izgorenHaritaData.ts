import type { StatementTransaction } from './ozelStatementsData';

export type VehicleSubCategory = 'yakit' | 'hgs' | 'arac-bakim';

export interface VehicleExpenseItem {
  tx: StatementTransaction;
  subCategory: VehicleSubCategory;
  subCategoryLabel: string;
}

export interface AccountingPayment {
  id: string;
  date: string; // DD.MM.YYYY
  dateIso: string; // YYYY-MM-DD
  accountantName: string;
  bank: string;
  movementType: string;
  noticeNo?: string; // e.g. "0237"
  fastQueryNo?: string; // e.g. "5020073084"
  description: string;
  amount: number; // positive TL paid
  balanceAfter?: number;
  sourceFileName?: string;
}

export interface BusinessIncomeEntry {
  id: string;
  date: string; // DD.MM.YYYY
  dateIso: string; // YYYY-MM-DD
  sender: string;
  bank: string;
  description: string;
  amount: number; // positive TL received
  balanceAfter?: number;
  sourceFileName?: string;
  isUninvoiced?: boolean;
  sourceKind?: 'banka' | 'defter' | 'manuel';
}

export type NotebookJobStatus =
  | 'tahsil-edildi'
  | 'kalan-alacak'
  | 'mahkeme'
  | 'bedelsiz'
  | 'is-yapma';

export interface NotebookJobNote {
  id: string;
  lineNo: number; // Notebook row number (e.g. 6, 8, 12, 14, 16, 17, 18, 19, 21)
  title: string;
  deliveryDate?: string; // DD.MM.YYYY
  dateIso: string; // YYYY-MM-DD for year filtering
  collectedAmount: number; // TL received (faturasız/direkt)
  remainingReceivable: number; // TL open balance (kalan alacak)
  status: NotebookJobStatus;
  note: string;
  linkedIncomeId?: string;
}

export type InvoiceProjectCategory = 'kamulastirma' | 'ifraz-tevhid' | 'olcum' | 'diger';

export interface BusinessInvoice {
  id: string;
  invoiceNo: string; // e.g. "DAP2026000000001"
  date: string; // DD.MM.YYYY
  dateIso: string; // YYYY-MM-DD
  ettn?: string;
  customerName: string;
  customerVkn?: string;
  serviceDescription: string;
  projectCategory: InvoiceProjectCategory;
  netAmount: number; // Mal Hizmet Toplam Tutarı (KDV Hariç Matrah)
  vatRatePct: number; // e.g. 20
  vatAmount: number; // Hesaplanan KDV
  grossAmount: number; // Vergiler Dahil Toplam / Ödenecek Tutar
  matchedIncomeIds?: string[];
  sourceFileName?: string;
}

export type InvoicePaymentStatus = 'odendi' | 'kismi' | 'bekliyor';

export interface InvoiceReconciliation {
  invoice: BusinessInvoice;
  paidAmount: number;
  remainingAmount: number;
  status: InvoicePaymentStatus;
  matchedIncomes: BusinessIncomeEntry[];
}

export interface IzgorenHaritaStore {
  accountingPayments: AccountingPayment[];
  incomeEntries: BusinessIncomeEntry[];
  invoices: BusinessInvoice[];
  notebookJobs: NotebookJobNote[];
  hasCustomAccountingUpload: boolean;
  hasCustomIncomeUpload: boolean;
  hasCustomInvoiceUpload: boolean;
  hasCustomNotebookEdit?: boolean;
  notebookHydratedV1?: boolean;
  lastUpdatedIso?: string;
}

export const BUSINESS_PROFILE = {
  brandName: 'İzgören Harita Hizmetleri',
  ownerName: 'Serdar Yılmaz',
  taxOffice: 'Setbaşı Vergi Dairesi Müdürlüğü',
  website: 'www.izgorenharita.com',
  primaryCustomer: 'Gökçe Harita ve Ticaret Ltd. Şti.',
  primaryCustomerVkn: '4000021146',
};

export const ACCOUNTANT_PROFILE = {
  name: 'Murat Alp',
  title: 'Serbest Muhasebeci Mali Müşavir',
  bank: 'Enpara Bank A.Ş.',
  accountType: 'Vadesiz TL',
  iban: 'TR85 0015 7000 0000 0064 0667 97',
  sourceFile: 'Enpara_hesap_hareketleriniz_250ba3c0.pdf',
};

/**
 * Verified accounting payments to Murat Alp extracted from Enpara_hesap_hareketleriniz_250ba3c0.pdf
 * Period: 29.12.2025 – 29.12.2026 (12 transfers, total 66.687,00 TL)
 */
export const DEFAULT_ACCOUNTING_PAYMENTS: AccountingPayment[] = [
  {
    id: 'muh-enpara-5020073084',
    date: '02.12.2026',
    dateIso: '2026-12-02',
    accountantName: 'Murat Alp',
    bank: 'Enpara Bank',
    movementType: 'Giden Transfer',
    noticeNo: '0237',
    fastQueryNo: '5020073084',
    description: 'Murat Alp, 0237 nolu mali müşavir ödeme bildirimi, EFT (FAST) sorgu no: 5020073084',
    amount: 3000.0,
    balanceAfter: 6500.15,
    sourceFileName: 'Enpara_hesap_hareketleriniz_250ba3c0.pdf',
  },
  {
    id: 'muh-enpara-4973064579',
    date: '13.11.2026',
    dateIso: '2026-11-13',
    accountantName: 'Murat Alp',
    bank: 'Enpara Bank',
    movementType: 'Giden Transfer',
    noticeNo: '0233',
    fastQueryNo: '4973064579',
    description: 'Murat Alp, 0233 nolu mali müşavir ödeme bildirimi, EFT (FAST) sorgu no: 4973064579',
    amount: 6011.0,
    balanceAfter: 9995.37,
    sourceFileName: 'Enpara_hesap_hareketleriniz_250ba3c0.pdf',
  },
  {
    id: 'muh-enpara-4847436378',
    date: '24.09.2026',
    dateIso: '2026-09-24',
    accountantName: 'Murat Alp',
    bank: 'Enpara Bank',
    movementType: 'Giden Transfer',
    noticeNo: '0209',
    fastQueryNo: '4847436378',
    description: 'Murat Alp, 0209 nolu mali müşavir ödeme bildirimi, EFT (FAST) sorgu no: 4847436378',
    amount: 3000.0,
    balanceAfter: 63773.0,
    sourceFileName: 'Enpara_hesap_hareketleriniz_250ba3c0.pdf',
  },
  {
    id: 'muh-enpara-4783804413',
    date: '31.08.2026',
    dateIso: '2026-08-31',
    accountantName: 'Murat Alp',
    bank: 'Enpara Bank',
    movementType: 'Giden Transfer',
    noticeNo: '0206',
    fastQueryNo: '4783804413',
    description: 'Murat Alp, 0206 nolu mali müşavir ödeme bildirimi, EFT (FAST) sorgu no: 4783804413',
    amount: 5905.0,
    balanceAfter: 1440.0,
    sourceFileName: 'Enpara_hesap_hareketleriniz_250ba3c0.pdf',
  },
  {
    id: 'muh-enpara-4741116702',
    date: '13.08.2026',
    dateIso: '2026-08-13',
    accountantName: 'Murat Alp',
    bank: 'Enpara Bank',
    movementType: 'Giden Transfer',
    noticeNo: '0384',
    fastQueryNo: '4741116702',
    description: 'Murat Alp, 0384 nolu mali müşavir ödeme bildirimi, EFT (FAST) sorgu no: 4741116702',
    amount: 9966.0,
    balanceAfter: 15317.03,
    sourceFileName: 'Enpara_hesap_hareketleriniz_250ba3c0.pdf',
  },
  {
    id: 'muh-enpara-4632212939',
    date: '29.06.2026',
    dateIso: '2026-06-29',
    accountantName: 'Murat Alp',
    bank: 'Enpara Bank',
    movementType: 'Giden Transfer',
    noticeNo: '0383',
    fastQueryNo: '4632212939',
    description: 'Murat Alp, 0383 nolu mali müşavir ödeme bildirimi, EFT (FAST) sorgu no: 4632212939',
    amount: 4112.0,
    balanceAfter: 16688.03,
    sourceFileName: 'Enpara_hesap_hareketleriniz_250ba3c0.pdf',
  },
  {
    id: 'muh-enpara-4568730121',
    date: '02.06.2026',
    dateIso: '2026-06-02',
    accountantName: 'Murat Alp',
    bank: 'Enpara Bank',
    movementType: 'Giden Transfer',
    noticeNo: '0362',
    fastQueryNo: '4568730121',
    description: 'Murat Alp, 0362 nolu mali müşavir ödeme bildirimi, EFT (FAST) sorgu no: 4568730121',
    amount: 3000.0,
    balanceAfter: 255.03,
    sourceFileName: 'Enpara_hesap_hareketleriniz_250ba3c0.pdf',
  },
  {
    id: 'muh-enpara-4527396130',
    date: '15.05.2026',
    dateIso: '2026-05-15',
    accountantName: 'Murat Alp',
    bank: 'Enpara Bank',
    movementType: 'Giden Transfer',
    noticeNo: '0351',
    fastQueryNo: '4527396130',
    description: 'Murat Alp, 0351 nolu mali müşavir ödeme bildirimi, EFT (FAST) sorgu no: 4527396130',
    amount: 6657.0,
    balanceAfter: 68005.0,
    sourceFileName: 'Enpara_hesap_hareketleriniz_250ba3c0.pdf',
  },
  {
    id: 'muh-enpara-4430774523',
    date: '06.04.2026',
    dateIso: '2026-04-06',
    accountantName: 'Murat Alp',
    bank: 'Enpara Bank',
    movementType: 'Giden Transfer',
    noticeNo: '039',
    fastQueryNo: '4430774523',
    description: 'Murat Alp, 039 nolu mali müşavir ödeme bildirimi, EFT (FAST) sorgu no: 4430774523',
    amount: 7290.0,
    balanceAfter: 367.17,
    sourceFileName: 'Enpara_hesap_hareketleriniz_250ba3c0.pdf',
  },
  {
    id: 'muh-enpara-4349595365',
    date: '04.03.2026',
    dateIso: '2026-03-04',
    accountantName: 'Murat Alp',
    bank: 'Enpara Bank',
    movementType: 'Giden Transfer',
    noticeNo: '032',
    fastQueryNo: '4349595365',
    description: 'Murat Alp, 032 nolu mali müşavir ödeme bildirimi, EFT (FAST) sorgu no: 4349595365',
    amount: 3000.0,
    balanceAfter: 450.0,
    sourceFileName: 'Enpara_hesap_hareketleriniz_250ba3c0.pdf',
  },
  {
    id: 'muh-enpara-4268707571',
    date: '27.01.2026',
    dateIso: '2026-01-27',
    accountantName: 'Murat Alp',
    bank: 'Enpara Bank',
    movementType: 'Giden Transfer',
    noticeNo: '019',
    fastQueryNo: '4268707571',
    description: 'Murat Alp, 019 nolu mali müşavir ödeme bildirimi, EFT (FAST) sorgu no: 4268707571',
    amount: 5990.0,
    balanceAfter: 846.57,
    sourceFileName: 'Enpara_hesap_hareketleriniz_250ba3c0.pdf',
  },
  {
    id: 'muh-enpara-4207438575',
    date: '30.12.2025',
    dateIso: '2025-12-30',
    accountantName: 'Murat Alp',
    bank: 'Enpara Bank',
    movementType: 'Giden Transfer',
    noticeNo: '010',
    fastQueryNo: '4207438575',
    description: 'Murat Alp, 010 nolu mali müşavir ödeme bildirimi, EFT (FAST) sorgu no: 4207438575',
    amount: 8756.0,
    balanceAfter: 3346.63,
    sourceFileName: 'Enpara_hesap_hareketleriniz_250ba3c0.pdf',
  },
];

/**
 * Verified incoming business revenues from Gökçe Harita ve Ticaret Ltd. Şti.
 * Extracted from gelir_a29fcc3a.pdf (Period: 29.12.2025 – 29.12.2026, 16 transfers, total 411.600,00 TL)
 */
const RAW_DEFAULT_INCOME_ENTRIES: BusinessIncomeEntry[] = [
  {
    id: 'gelir-gokce-2026-10-06-01',
    date: '06.10.2026',
    dateIso: '2026-10-06',
    sender: 'GÖKÇE HARİTA VE TİCARET LTD ŞTİ.',
    bank: 'Enpara Bank',
    description: 'LALAŞAHİN 1320 ADA 2,3 PARSEL İFRAZ',
    amount: 30000.0,
    balanceAfter: 35757.37,
    sourceFileName: 'gelir_a29fcc3a.pdf',
  },
  {
    id: 'gelir-gokce-2026-09-29-02',
    date: '29.09.2026',
    dateIso: '2026-09-29',
    sender: 'GÖKÇE HARİTA VE TİCARET LTD ŞTİ.',
    bank: 'Enpara Bank',
    description: 'GÜVEM 119 ADA 8 PARSEL İFRAZ İÇİN',
    amount: 30000.0,
    balanceAfter: 68329.0,
    sourceFileName: 'gelir_a29fcc3a.pdf',
  },
  {
    id: 'gelir-gokce-2026-09-15-03',
    date: '15.09.2026',
    dateIso: '2026-09-15',
    sender: 'GÖKÇE HARİTA VE TİCARET LTD ŞTİ.',
    bank: 'Enpara Bank',
    description: 'KARACABEY KOMP. KAMULAŞ 2 NOLU HAKEDİŞ İÇİN',
    amount: 42000.0,
    balanceAfter: 132900.0,
    sourceFileName: 'gelir_a29fcc3a.pdf',
  },
  {
    id: 'gelir-gokce-2026-08-24-04',
    date: '24.08.2026',
    dateIso: '2026-08-24',
    sender: 'GÖKÇE HARİTA VE TİCARET LTD ŞTİ.',
    bank: 'Enpara Bank',
    description: 'YUMURCAKLI 805 DÜZELTME KDV DAHİL',
    amount: 6000.0,
    balanceAfter: 10050.0,
    sourceFileName: 'gelir_a29fcc3a.pdf',
  },
  {
    id: 'gelir-gokce-2026-08-24-05',
    date: '24.08.2026',
    dateIso: '2026-08-24',
    sender: 'GÖKÇE HARİTA VE TİCARET LTD ŞTİ.',
    bank: 'Enpara Bank',
    description: 'TAŞKÖPRÜ 110 ADA 19-20 PARSEL KDV',
    amount: 5000.0,
    balanceAfter: 15050.0,
    sourceFileName: 'gelir_a29fcc3a.pdf',
  },
  {
    id: 'gelir-gokce-2026-08-24-06',
    date: '24.08.2026',
    dateIso: '2026-08-24',
    sender: 'GÖKÇE HARİTA VE TİCARET LTD ŞTİ.',
    bank: 'Enpara Bank',
    description: 'YUMURCAKLI 716 KDV İÇİN İLAVE',
    amount: 6000.0,
    balanceAfter: 10050.0,
    sourceFileName: 'gelir_a29fcc3a.pdf',
  },
  {
    id: 'gelir-gokce-2026-08-13-07',
    date: '13.08.2026',
    dateIso: '2026-08-13',
    sender: 'GÖKÇE HARİTA VE TİCARET LTD ŞTİ.',
    bank: 'Enpara Bank',
    description: 'YUMURCAKLI 716 İFRAZ BEDELİ',
    amount: 30000.0,
    balanceAfter: 29733.03,
    sourceFileName: 'gelir_a29fcc3a.pdf',
  },
  {
    id: 'gelir-gokce-2026-08-04-08',
    date: '04.08.2026',
    dateIso: '2026-08-04',
    sender: 'GÖKÇE HARİTA VE TİCARET LTD ŞTİ.',
    bank: 'Enpara Bank',
    description: 'TAŞKÖPRÜ 100 ADA 19-20 PARSEL İFRAZ ÜCRETİNE MAHSUBEN',
    amount: 25000.0,
    balanceAfter: 25294.03,
    sourceFileName: 'gelir_a29fcc3a.pdf',
  },
  {
    id: 'gelir-gokce-2026-07-06-09',
    date: '06.07.2026',
    dateIso: '2026-07-06',
    sender: 'GÖKÇE HARİTA VE TİCARET LTD ŞTİ.',
    bank: 'Enpara Bank',
    description: 'ÇİVİLİÇAM 351,352 TEVHİD İFRAZ HİZMET BEDELİ',
    amount: 30000.0,
    balanceAfter: 30388.03,
    sourceFileName: 'gelir_a29fcc3a.pdf',
  },
  {
    id: 'gelir-gokce-2026-06-25-10',
    date: '25.06.2026',
    dateIso: '2026-06-25',
    sender: 'GÖKÇE HARİTA VE TİCARET LTD ŞTİ.',
    bank: 'Enpara Bank',
    description: 'KADİRÇEŞME 583 PARSEL İFRAZ BAKİYE BEDEL',
    amount: 15000.0,
    balanceAfter: 24163.03,
    sourceFileName: 'gelir_a29fcc3a.pdf',
  },
  {
    id: 'gelir-gokce-2026-05-05-11',
    date: '05.05.2026',
    dateIso: '2026-05-05',
    sender: 'GÖKÇE HARİTA VE TİCARET LTD ŞTİ.',
    bank: 'Enpara Bank',
    description: '30.03.2026 TARİH DAP2026000000004 SAYILI KARACABEY KOMPROSÖR İNŞ. KAMULAŞ İŞİNE KESİLEN FATURA BEDELİ',
    amount: 72000.0,
    balanceAfter: 94303.0,
    sourceFileName: 'gelir_a29fcc3a.pdf',
  },
  {
    id: 'gelir-gokce-2026-05-05-12',
    date: '05.05.2026',
    dateIso: '2026-05-05',
    sender: 'GÖKÇE HARİTA VE TİCARET LTD ŞTİ.',
    bank: 'Enpara Bank',
    description: 'KADİRÇEŞME 583 AVANS ÖDEME',
    amount: 15000.0,
    balanceAfter: 17303.0,
    sourceFileName: 'gelir_a29fcc3a.pdf',
  },
  {
    id: 'gelir-gokce-2026-04-27-13',
    date: '27.04.2026',
    dateIso: '2026-04-27',
    sender: 'GÖKÇE HARİTA VE TİCARET LTD ŞTİ.',
    bank: 'Enpara Bank',
    description: 'KADİRÇEŞME 291 PARSEL İFRAZ ÖLÇÜ VE PROJE BEDELİ',
    amount: 30000.0,
    balanceAfter: 38984.57,
    sourceFileName: 'gelir_a29fcc3a.pdf',
  },
  {
    id: 'gelir-gokce-2026-03-10-14',
    date: '10.03.2026',
    dateIso: '2026-03-10',
    sender: 'GÖKÇE HARİTA VE TİCARET LTD ŞTİ.',
    bank: 'Enpara Bank',
    description: 'YALINTAŞ 0 ADA 1795 PARSEL İFRAZ VE RIZAİ TAKSİM İŞİ',
    amount: 21600.0,
    balanceAfter: 22160.0,
    sourceFileName: 'gelir_a29fcc3a.pdf',
  },
  {
    id: 'gelir-gokce-2026-01-02-15',
    date: '02.01.2026',
    dateIso: '2026-01-02',
    sender: 'GÖKÇE HARİTA VE TİCARET LTD ŞTİ.',
    bank: 'Enpara Bank',
    description: 'PAŞALAR 116 ADA 1 PARSEL VE 134 ADA 7 PARSEL İFRAZ ÜCRETİ',
    amount: 36000.0,
    balanceAfter: 36346.63,
    sourceFileName: 'gelir_a29fcc3a.pdf',
  },
  {
    id: 'gelir-gokce-2025-12-30-16',
    date: '30.12.2025',
    dateIso: '2025-12-30',
    sender: 'GÖKÇE HARİTA VE TİCARET LTD ŞTİ.',
    bank: 'Enpara Bank',
    description: 'BAHARİYE 119 ADA 3 PARSEL İFRAZ İÇİN',
    amount: 18000.0,
    balanceAfter: 22559.63,
    sourceFileName: 'gelir_a29fcc3a.pdf',
    sourceKind: 'banka',
  },
  // --- Defter notlarından (IMG_0502) eklenen faturasız / Gökçe dışı tahsilatlar (4 kayıt · 112.595,00 TL) ---
  {
    id: 'gelir-defter-balikesir-esenli-19',
    date: '15.11.2026',
    dateIso: '2026-11-15',
    sender: 'Defter Kaydı · Balıkesir Esenli',
    bank: 'Defter Notu (Faturasız)',
    description: 'BALIKESİR ESENLİ 700 M² ALIM (Defter #19)',
    amount: 25000.0,
    isUninvoiced: true,
    sourceKind: 'defter',
    sourceFileName: 'IMG_0502_546a8b7b.jpeg',
  },
  {
    id: 'gelir-defter-karapinar-yakupboz-17',
    date: '28.09.2026',
    dateIso: '2026-09-28',
    sender: 'Yakup Boz · MKP Karapınar',
    bank: 'Defter Notu (Faturasız)',
    description: 'MKP KARAPINAR 0/674 — YAKUP BOZ (Ödedi · Defter #17)',
    amount: 20000.0,
    isUninvoiced: true,
    sourceKind: 'defter',
    sourceFileName: 'IMG_0502_546a8b7b.jpeg',
  },
  {
    id: 'gelir-defter-erdek-zeytinli-14',
    date: '06.09.2026',
    dateIso: '2026-09-06',
    sender: 'Defter Kaydı · Balıkesir Erdek',
    bank: 'Defter Notu (Faturasız)',
    description: 'B. ERDEK 209/45 (ZEYTİNLİ) (Defter #14)',
    amount: 12000.0,
    isUninvoiced: true,
    sourceKind: 'defter',
    sourceFileName: 'IMG_0502_546a8b7b.jpeg',
  },
  {
    id: 'gelir-defter-eskisehir-06',
    date: '15.06.2026',
    dateIso: '2026-06-15',
    sender: 'Defter Kaydı · Eskişehir',
    bank: 'Defter Notu (Faturasız)',
    description: 'ESKİŞEHİR — FATURASIZ (3 KALEM · Defter #6)',
    amount: 55595.0,
    isUninvoiced: true,
    sourceKind: 'defter',
    sourceFileName: 'IMG_0502_546a8b7b.jpeg',
  },
];

export const DEFAULT_INCOME_ENTRIES: BusinessIncomeEntry[] = [
  ...RAW_DEFAULT_INCOME_ENTRIES,
].sort((a, b) => b.dateIso.localeCompare(a.dateIso));

export const NOTEBOOK_IMAGE_PATH = '/assets/aistudio/IMG_0502_546a8b7b.jpeg';

/**
 * Missing jobs, non-invoiced incomes, pending balances, court cases, and "İş Yapma" warnings
 * transcribed from Serdar Yılmaz's handwritten İzgören Harita notebook (IMG_0502_546a8b7b.jpeg).
 * Items #1-5, #7, #9-11, #13, #15, #20 are already matched with e-Arşiv invoices DAP#03–DAP#14.
 */
export const DEFAULT_NOTEBOOK_JOBS: NotebookJobNote[] = [
  {
    id: 'defter-job-06',
    lineNo: 6,
    title: 'Eskişehir (Faturasız · 3 Kalem)',
    dateIso: '2026-06-15',
    collectedAmount: 55595.0,
    remainingReceivable: 0,
    status: 'tahsil-edildi',
    note: 'Faturasız tahsilat (defterde 3 kalem / 55.595 TL olarak işaretli). Gelirlere eklendi.',
    linkedIncomeId: 'gelir-defter-eskisehir-06',
  },
  {
    id: 'defter-job-08',
    lineNo: 8,
    title: 'MKP Kestelek (Şantiye)',
    dateIso: '2026-08-01',
    collectedAmount: 0,
    remainingReceivable: 0,
    status: 'bedelsiz',
    note: 'Şantiye işi — teslimat/tutar 0 TL (bedelsiz / tahsilat yok).',
  },
  {
    id: 'defter-job-12',
    lineNo: 12,
    title: 'MKP Güvem (5 Parsel)',
    dateIso: '2026-09-29',
    collectedAmount: 0,
    remainingReceivable: 10820.0,
    status: 'kalan-alacak',
    note: 'Defterde kurşun kalemle "Kalan 10.820 TL" bakiye alacak olarak kayıtlı.',
  },
  {
    id: 'defter-job-14',
    lineNo: 14,
    title: 'B. Erdek 209/45 (Zeytinli)',
    deliveryDate: '06.09.2026',
    dateIso: '2026-09-06',
    collectedAmount: 12000.0,
    remainingReceivable: 0,
    status: 'tahsil-edildi',
    note: 'Teslimat 06.09.2026 · 12.000 TL (faturasız/Gökçe dışı). Gelirlere eklendi.',
    linkedIncomeId: 'gelir-defter-erdek-zeytinli-14',
  },
  {
    id: 'defter-job-16',
    lineNo: 16,
    title: 'B. Erdek Ormanlı Otel (105/7, 8, 18)',
    dateIso: '2026-09-20',
    collectedAmount: 0,
    remainingReceivable: 0,
    status: 'mahkeme',
    note: 'Mahkeme sürecinde — mevcut tahsilat 0 TL.',
  },
  {
    id: 'defter-job-17',
    lineNo: 17,
    title: 'MKP Karapınar 0/674 (Yakup Boz)',
    deliveryDate: '28.09.2026',
    dateIso: '2026-09-28',
    collectedAmount: 20000.0,
    remainingReceivable: 0,
    status: 'tahsil-edildi',
    note: 'Teslimat 28.09.2026 · Yakup Boz 20.000 TL ödedi (faturasız). Gelirlere eklendi.',
    linkedIncomeId: 'gelir-defter-karapinar-yakupboz-17',
  },
  {
    id: 'defter-job-18',
    lineNo: 18,
    title: 'İznik Elbeyli (Nova Arsa)',
    dateIso: '2026-10-15',
    collectedAmount: 0,
    remainingReceivable: 0,
    status: 'is-yapma',
    note: 'UYARI: Defterde "iş yapma" olarak işaretli · Tahsilat 0 TL.',
  },
  {
    id: 'defter-job-19',
    lineNo: 19,
    title: 'Balıkesir Esenli 700 m² Alım',
    dateIso: '2026-11-15',
    collectedAmount: 25000.0,
    remainingReceivable: 0,
    status: 'tahsil-edildi',
    note: 'Kırmızı kalemle işlenen 700 m² alım işi · 25.000 TL (faturasız). Gelirlere eklendi.',
    linkedIncomeId: 'gelir-defter-balikesir-esenli-19',
  },
  {
    id: 'defter-job-21',
    lineNo: 21,
    title: 'Çanakkale (Halil Yalın)',
    dateIso: '2026-12-28',
    collectedAmount: 0,
    remainingReceivable: 0,
    status: 'is-yapma',
    note: 'UYARI (!): "Halil Yalın — iş yapma" (defterde silik 25.000 TL notu, tahsilat 0 TL).',
  },
];

/**
 * Verified e-Arşiv sales invoices issued by Serdar Yılmaz (İzgören Harita Hizmetleri)
 * DAP2026000000001 – DAP2026000000014 (14 invoices: 368.000 TL net + 73.600 TL KDV = 441.600 TL gross)
 * 2026 alone (13 invoices): 353.000 TL net + 70.600 TL KDV = 423.600 TL gross
 */
export const DEFAULT_INVOICES: BusinessInvoice[] = [
  {
    id: 'fat-DAP2026000000014',
    invoiceNo: 'DAP2026000000014',
    date: '28.12.2026',
    dateIso: '2026-12-28',
    ettn: '9c74b92a-8a52-4331-81e9-657cc05b1cf3',
    customerName: 'GÖKÇE HARİTA VE TİCARET LİMİTED ŞİRKETİ',
    customerVkn: '4000021146',
    serviceDescription: 'Karacabey Kompresör İstasyonu Bağlantı Hatları Kamulaştırma Planı Hazırlanması Ve Ölçüm İşi',
    projectCategory: 'kamulastirma',
    netAmount: 25000.0,
    vatRatePct: 20,
    vatAmount: 5000.0,
    grossAmount: 30000.0,
    matchedIncomeIds: [],
    sourceFileName: 'DAP2026000000014_SERDARYILMAZ_45406059924_30b1d3f4.pdf',
  },
  {
    id: 'fat-DAP2026000000013',
    invoiceNo: 'DAP2026000000013',
    date: '08.10.2026',
    dateIso: '2026-10-08',
    ettn: '31eb7a9e-c355-47ab-b545-71b492b42309',
    customerName: 'GÖKÇE HARİTA VE TİCARET LİMİTED ŞİRKETİ',
    customerVkn: '4000021146',
    serviceDescription: 'MUSTAFA KEMAL PAŞA LALAŞAHİN 1320/2-3 PARSEL İFRAZ TEVHİD DOSYA VE ARAZİ BEDELİ',
    projectCategory: 'ifraz-tevhid',
    netAmount: 25000.0,
    vatRatePct: 20,
    vatAmount: 5000.0,
    grossAmount: 30000.0,
    matchedIncomeIds: ['gelir-gokce-2026-10-06-01'],
    sourceFileName: 'DAP2026000000013_SERDARYILMAZ_45406059924_1cc94739.pdf',
  },
  {
    id: 'fat-DAP2026000000012',
    invoiceNo: 'DAP2026000000012',
    date: '29.09.2026',
    dateIso: '2026-09-29',
    ettn: 'e4d103e5-3467-405d-986e-eca9f189f933',
    customerName: 'GÖKÇE HARİTA VE TİCARET LİMİTED ŞİRKETİ',
    customerVkn: '4000021146',
    serviceDescription: 'MUSTAFA KEMAL PAŞA GÜVEM 119/8 PARSEL İFRAZ DOSYA VE ARAZİ BEDELİ',
    projectCategory: 'ifraz-tevhid',
    netAmount: 25000.0,
    vatRatePct: 20,
    vatAmount: 5000.0,
    grossAmount: 30000.0,
    matchedIncomeIds: ['gelir-gokce-2026-09-29-02'],
    sourceFileName: 'DAP2026000000012_SERDARYILMAZ_45406059924_f7b933ce.pdf',
  },
  {
    id: 'fat-DAP2026000000008',
    invoiceNo: 'DAP2026000000008',
    date: '24.08.2026',
    dateIso: '2026-08-24',
    ettn: 'e53f5e77-57d8-4e7a-b0a8-e61692fb7710',
    customerName: 'GÖKÇE HARİTA VE TİCARET LİMİTED ŞİRKETİ',
    customerVkn: '4000021146',
    serviceDescription: 'Karacabey Kompresör İstasyonu Bağlantı Hatları Kamulaştırma Planı Hazırlanması Ve Ölçüm İşi',
    projectCategory: 'kamulastirma',
    netAmount: 35000.0,
    vatRatePct: 20,
    vatAmount: 7000.0,
    grossAmount: 42000.0,
    matchedIncomeIds: ['gelir-gokce-2026-09-15-03'],
    sourceFileName: 'DAP2026000000008_SERDARYILMAZ_45406059924_378e08a9.pdf',
  },
  {
    id: 'fat-DAP2026000000009',
    invoiceNo: 'DAP2026000000009',
    date: '23.08.2026',
    dateIso: '2026-08-23',
    ettn: '5c5d7ab4-9ce1-4958-91d3-0efc8f9d9847',
    customerName: 'GÖKÇE HARİTA VE TİCARET LİMİTED ŞİRKETİ',
    customerVkn: '4000021146',
    serviceDescription: 'MUSTAFA KEMAL PAŞA YUMURCAKLI 716 PARSEL İFRAZ DOSYA VE ARAZİ BEDELİ',
    projectCategory: 'ifraz-tevhid',
    netAmount: 30000.0,
    vatRatePct: 20,
    vatAmount: 6000.0,
    grossAmount: 36000.0,
    matchedIncomeIds: ['gelir-gokce-2026-08-13-07', 'gelir-gokce-2026-08-24-06'],
    sourceFileName: 'DAP2026000000009_SERDARYILMAZ_45406059924_293725a2.pdf',
  },
  {
    id: 'fat-DAP2026000000011',
    invoiceNo: 'DAP2026000000011',
    date: '22.08.2026',
    dateIso: '2026-08-22',
    ettn: '9f839ef0-e913-4504-ac65-86d6580c8463',
    customerName: 'GÖKÇE HARİTA VE TİCARET LİMİTED ŞİRKETİ',
    customerVkn: '4000021146',
    serviceDescription: 'MUSTAFA KEMAL PAŞA YUMURCAKLI 805 ARAZİ ÖLÇÜM BEDELİ',
    projectCategory: 'olcum',
    netAmount: 5000.0,
    vatRatePct: 20,
    vatAmount: 1000.0,
    grossAmount: 6000.0,
    matchedIncomeIds: ['gelir-gokce-2026-08-24-04'],
    sourceFileName: 'DAP2026000000011_SERDARYILMAZ_45406059924_462ff663.pdf',
  },
  {
    id: 'fat-DAP2026000000010',
    invoiceNo: 'DAP2026000000010',
    date: '21.08.2026',
    dateIso: '2026-08-21',
    ettn: '47bfb74c-7891-4377-8cbb-e8b37b6348f0',
    customerName: 'GÖKÇE HARİTA VE TİCARET LİMİTED ŞİRKETİ',
    customerVkn: '4000021146',
    serviceDescription: 'MUSTAFA KEMAL PAŞA TAŞKÖPRÜ 110/19,20 PARSEL TEVHİD İFRAZ DOSYASI VE ARAZİ BEDELİ',
    projectCategory: 'ifraz-tevhid',
    netAmount: 25000.0,
    vatRatePct: 20,
    vatAmount: 5000.0,
    grossAmount: 30000.0,
    matchedIncomeIds: ['gelir-gokce-2026-08-04-08', 'gelir-gokce-2026-08-24-05'],
    sourceFileName: 'DAP2026000000010_SERDARYILMAZ_45406059924_c3ed728e.pdf',
  },
  {
    id: 'fat-DAP2026000000007',
    invoiceNo: 'DAP2026000000007',
    date: '07.07.2026',
    dateIso: '2026-07-07',
    ettn: 'e7a7bd93-ebe9-4f1d-b43b-219bca226487',
    customerName: 'GÖKÇE HARİTA VE TİCARET LİMİTED ŞİRKETİ',
    customerVkn: '4000021146',
    serviceDescription: 'MUSTAFA KEMAL PAŞA ÇİVİLİÇAM 351,352 TEVHİD İFRAZ DOSYA BEDELİ',
    projectCategory: 'ifraz-tevhid',
    netAmount: 25000.0,
    vatRatePct: 20,
    vatAmount: 5000.0,
    grossAmount: 30000.0,
    matchedIncomeIds: ['gelir-gokce-2026-07-06-09'],
    sourceFileName: 'DAP2026000000007_SERDARYILMAZ_45406059924_132c0b5a.pdf',
  },
  {
    id: 'fat-DAP2026000000006',
    invoiceNo: 'DAP2026000000006',
    date: '28.06.2026',
    dateIso: '2026-06-28',
    ettn: '787b376a-a9b1-41c1-b9b7-e5ac437e1c9f',
    customerName: 'GÖKÇE HARİTA VE TİCARET LİMİTED ŞİRKETİ',
    customerVkn: '4000021146',
    serviceDescription: 'MUSTAFA KEMAL PAŞA KADİRÇEŞME 583 İFRAZ DOSYA BEDELİ',
    projectCategory: 'ifraz-tevhid',
    netAmount: 25000.0,
    vatRatePct: 20,
    vatAmount: 5000.0,
    grossAmount: 30000.0,
    matchedIncomeIds: ['gelir-gokce-2026-05-05-12', 'gelir-gokce-2026-06-25-10'],
    sourceFileName: 'DAP2026000000006_SERDARYILMAZ_45406059924_4a13e59e.pdf',
  },
  {
    id: 'fat-DAP2026000000005',
    invoiceNo: 'DAP2026000000005',
    date: '30.04.2026',
    dateIso: '2026-04-30',
    ettn: '191e551e-c097-4693-98fe-71cd842a4309',
    customerName: 'GÖKÇE HARİTA VE TİCARET LİMİTED ŞİRKETİ',
    customerVkn: '4000021146',
    serviceDescription: 'MUSTAFA KEMAL PAŞA KADİRÇEŞME 291 İFRAZ-TEVHİD DOSYA BEDELİ',
    projectCategory: 'ifraz-tevhid',
    netAmount: 25000.0,
    vatRatePct: 20,
    vatAmount: 5000.0,
    grossAmount: 30000.0,
    matchedIncomeIds: ['gelir-gokce-2026-04-27-13'],
    sourceFileName: 'DAP2026000000005_SERDARYILMAZ_45406059924_38ac706c.pdf',
  },
  {
    id: 'fat-DAP2026000000004',
    invoiceNo: 'DAP2026000000004',
    date: '30.03.2026',
    dateIso: '2026-03-30',
    ettn: '5c970df8-1494-4249-ad69-db87b2063e4a',
    customerName: 'GÖKÇE HARİTA VE TİCARET LİMİTED ŞİRKETİ',
    customerVkn: '4000021146',
    serviceDescription: 'Karacabey Kompresör İstasyonu Bağlantı Hatları Kamulaştırma Planı Hazırlanması Ve Ölçüm İşi',
    projectCategory: 'kamulastirma',
    netAmount: 60000.0,
    vatRatePct: 20,
    vatAmount: 12000.0,
    grossAmount: 72000.0,
    matchedIncomeIds: ['gelir-gokce-2026-05-05-11'],
    sourceFileName: 'DAP2026000000004_SERDARYILMAZ_45406059924_f2109c98.pdf',
  },
  {
    id: 'fat-DAP2026000000003',
    invoiceNo: 'DAP2026000000003',
    date: '10.03.2026',
    dateIso: '2026-03-10',
    ettn: 'a5201808-ae66-4139-bbe9-b3c5e198d632',
    customerName: 'GÖKÇE HARİTA VE TİCARET LİMİTED ŞİRKETİ',
    customerVkn: '4000021146',
    serviceDescription: 'YALINTAŞ MAH. 0/1795 PARSEL TEVHİD İFRAZ BEDELİ',
    projectCategory: 'ifraz-tevhid',
    netAmount: 18000.0,
    vatRatePct: 20,
    vatAmount: 3600.0,
    grossAmount: 21600.0,
    matchedIncomeIds: ['gelir-gokce-2026-03-10-14'],
    sourceFileName: 'DAP2026000000003_SERDARYILMAZ_45406059924_38cb642b.pdf',
  },
  {
    id: 'fat-DAP2026000000002',
    invoiceNo: 'DAP2026000000002',
    date: '31.01.2026',
    dateIso: '2026-01-31',
    ettn: '686fd430-f1e2-47de-aef3-e3b50277a4b8',
    customerName: 'GÖKÇE HARİTA VE TİCARET LİMİTED ŞİRKETİ',
    customerVkn: '4000021146',
    serviceDescription: 'PAŞALAR 116/1-134/7 PARSELLER TEVHİT İFRAZ BEDELİ',
    projectCategory: 'ifraz-tevhid',
    netAmount: 30000.0,
    vatRatePct: 20,
    vatAmount: 6000.0,
    grossAmount: 36000.0,
    matchedIncomeIds: ['gelir-gokce-2026-01-02-15'],
    sourceFileName: 'DAP2026000000002_SERDARYILMAZ_45406059924_84955537.pdf',
  },
  {
    id: 'fat-DAP2026000000001',
    invoiceNo: 'DAP2026000000001',
    date: '31.12.2025',
    dateIso: '2025-12-31',
    ettn: '162d2e3a-6916-481f-a8a4-af4ddb07f8cd',
    customerName: 'GÖKÇE HARİTA VE TİCARET LİMİTED ŞİRKETİ',
    customerVkn: '4000021146',
    serviceDescription: 'BAHARİYE MAH. 119/3 PARSEL TEVHİT İFRAZ BEDELİ',
    projectCategory: 'ifraz-tevhid',
    netAmount: 15000.0,
    vatRatePct: 20,
    vatAmount: 3000.0,
    grossAmount: 18000.0,
    matchedIncomeIds: ['gelir-gokce-2025-12-30-16'],
    sourceFileName: 'DAP2026000000001_SERDARYILMAZ_45406059924_7142795a.pdf',
  },
];

export function classifyInvoiceProjectCategory(desc: string): InvoiceProjectCategory {
  const lower = desc.toLocaleLowerCase('tr-TR');
  if (lower.includes('kamulaştırma') || lower.includes('kamulastirma') || lower.includes('kompresör')) {
    return 'kamulastirma';
  }
  if (lower.includes('ifraz') || lower.includes('tevhid') || lower.includes('tevhit')) {
    return 'ifraz-tevhid';
  }
  if (lower.includes('ölçüm') || lower.includes('olcum') || lower.includes('arazi') || lower.includes('aplikasyon')) {
    return 'olcum';
  }
  return 'diger';
}

const HGS_PATTERN =
  /\b(HGS|OGS|KARAYOLLARI|OTOYOL|K[ÖO]PR[ÜU]|AVRASYA|OSMANGAZ[İI]\s*K|YAVUZ\s*SULTAN|KGM|GE[ÇC][İI][ŞS]|OTOPARK|İSPARK|ISPARK)\b/i;

const FUEL_PATTERN =
  /\b(AKARYAKIT|PETROL|OPET|SHELL|TOTAL|S[İI]MPET|AYTEM[İI]Z|LUKOIL|BP\s|PETROL\s*OF[İI]S[İI]|GO\s*YAKIT|TP\s*PETROL|TERC[İI]H\s*NAKL[İI]YAT|YAKIT)\b/i;

const VEHICLE_MAINTENANCE_PATTERN =
  /\b(OTOMOT[İI]V|LAST[İI]K|OTO\s*BAKIM|OTO\s*SERV[İI]S|OTO\s*YIKAMA|T[ÜU]VT[ÜU]RK|MUAYENE|KASKO|TRAF[İI]K\s*S[İI]GORTA|AKO\s*[ÇC]ANKAYA|DAVET\s*OTOMOT|YEDEK\s*PAR[ÇC]A|ROT\s*BALANS)\b/i;

export function classifyVehicleTransaction(tx: StatementTransaction): VehicleExpenseItem | null {
  if (tx.type === 'faiz' || tx.type === 'iade') return null;
  const hay = `${tx.merchant} ${tx.merchantGroup} ${tx.note || ''}`;

  if (HGS_PATTERN.test(hay)) {
    return { tx, subCategory: 'hgs', subCategoryLabel: 'HGS / Otoyol' };
  }
  if (tx.category === 'Akaryakıt' || FUEL_PATTERN.test(hay)) {
    return { tx, subCategory: 'yakit', subCategoryLabel: 'Yakıt' };
  }
  if (tx.category === 'Araç & Bakım' || VEHICLE_MAINTENANCE_PATTERN.test(hay)) {
    return { tx, subCategory: 'arac-bakim', subCategoryLabel: 'Araç & Bakım' };
  }
  return null;
}

export function extractVehicleExpenses(transactions: StatementTransaction[]): VehicleExpenseItem[] {
  const out: VehicleExpenseItem[] = [];
  for (const tx of transactions) {
    const classified = classifyVehicleTransaction(tx);
    if (classified) out.push(classified);
  }
  return out.sort((a, b) => b.tx.dateIso.localeCompare(a.tx.dateIso));
}

export function mergeAccountingPayments(
  existing: AccountingPayment[],
  incoming: AccountingPayment[]
): { merged: AccountingPayment[]; addedCount: number; updatedCount: number } {
  const byKey = new Map<string, AccountingPayment>();
  const makeKey = (p: AccountingPayment) =>
    p.fastQueryNo
      ? `fast:${p.fastQueryNo}`
      : `${p.dateIso}|${p.amount.toFixed(2)}|${p.noticeNo || p.description.slice(0, 32).toLocaleLowerCase('tr-TR')}`;

  for (const item of existing) {
    byKey.set(makeKey(item), item);
  }

  let addedCount = 0;
  let updatedCount = 0;
  for (const item of incoming) {
    const key = makeKey(item);
    if (byKey.has(key)) {
      byKey.set(key, { ...byKey.get(key)!, ...item });
      updatedCount++;
    } else {
      byKey.set(key, item);
      addedCount++;
    }
  }

  const merged = Array.from(byKey.values()).sort((a, b) => {
    const dateDiff = b.dateIso.localeCompare(a.dateIso);
    if (dateDiff !== 0) return dateDiff;
    return (b.fastQueryNo || '').localeCompare(a.fastQueryNo || '');
  });

  return { merged, addedCount, updatedCount };
}

export function mergeBusinessIncomes(
  existing: BusinessIncomeEntry[],
  incoming: BusinessIncomeEntry[]
): { merged: BusinessIncomeEntry[]; addedCount: number; updatedCount: number } {
  const byKey = new Map<string, BusinessIncomeEntry>();
  const normalizeText = (s: string) =>
    s
      .toLocaleLowerCase('tr-TR')
      .replace(/[^\p{L}\p{N}]+/gu, '');
  const makeKey = (inc: BusinessIncomeEntry) =>
    `${inc.dateIso}|${inc.amount.toFixed(2)}|${normalizeText(inc.description)}`;

  for (const item of existing) {
    byKey.set(makeKey(item), item);
  }

  let addedCount = 0;
  let updatedCount = 0;
  for (const item of incoming) {
    const key = makeKey(item);
    if (byKey.has(key)) {
      byKey.set(key, { ...byKey.get(key)!, ...item });
      updatedCount++;
    } else {
      byKey.set(key, item);
      addedCount++;
    }
  }

  const merged = Array.from(byKey.values()).sort((a, b) => b.dateIso.localeCompare(a.dateIso));
  return { merged, addedCount, updatedCount };
}

export function mergeBusinessInvoices(
  existing: BusinessInvoice[],
  incoming: BusinessInvoice[]
): { merged: BusinessInvoice[]; addedCount: number; updatedCount: number } {
  const byKey = new Map<string, BusinessInvoice>();
  const makeKey = (inv: BusinessInvoice) =>
    inv.invoiceNo
      ? `no:${inv.invoiceNo.toUpperCase().trim()}`
      : inv.ettn
      ? `ettn:${inv.ettn.toLowerCase().trim()}`
      : `${inv.dateIso}|${inv.grossAmount.toFixed(2)}`;

  for (const item of existing) {
    byKey.set(makeKey(item), item);
  }

  let addedCount = 0;
  let updatedCount = 0;
  for (const item of incoming) {
    const key = makeKey(item);
    const prev = byKey.get(key);
    if (prev) {
      byKey.set(key, {
        ...prev,
        ...item,
        matchedIncomeIds:
          item.matchedIncomeIds && item.matchedIncomeIds.length > 0
            ? item.matchedIncomeIds
            : prev.matchedIncomeIds,
      });
      updatedCount++;
    } else {
      byKey.set(key, item);
      addedCount++;
    }
  }

  const merged = Array.from(byKey.values()).sort((a, b) => {
    const dateDiff = b.dateIso.localeCompare(a.dateIso);
    if (dateDiff !== 0) return dateDiff;
    return b.invoiceNo.localeCompare(a.invoiceNo);
  });

  return { merged, addedCount, updatedCount };
}

export function reconcileInvoicesWithIncomes(
  invoices: BusinessInvoice[],
  incomes: BusinessIncomeEntry[]
): InvoiceReconciliation[] {
  const incomeById = new Map(incomes.map((inc) => [inc.id, inc]));
  const claimedIncomeIds = new Set<string>();
  const directMatches = new Map<string, BusinessIncomeEntry[]>();

  // Pass 1: Explicit verified links
  for (const inv of invoices) {
    const linked: BusinessIncomeEntry[] = [];
    for (const id of inv.matchedIncomeIds || []) {
      const found = incomeById.get(id);
      if (found) {
        linked.push(found);
        claimedIncomeIds.add(found.id);
      }
    }
    directMatches.set(inv.id, linked);
  }

  // Pass 2: Auto-match newly uploaded invoices without explicit links against unclaimed bank transfers
  for (const inv of invoices) {
    const existingLinks = directMatches.get(inv.id) || [];
    if (existingLinks.length > 0) continue;

    // 2a. Explicit invoiceNo mentioned inside bank description
    const byNo = incomes.find(
      (inc) =>
        !inc.isUninvoiced &&
        !claimedIncomeIds.has(inc.id) &&
        inv.invoiceNo &&
        inc.description.toUpperCase().includes(inv.invoiceNo.toUpperCase())
    );
    if (byNo) {
      claimedIncomeIds.add(byNo.id);
      directMatches.set(inv.id, [byNo]);
      continue;
    }

    // 2b. Exact gross amount match within +/- 45 days on unclaimed bank transfer
    const invTime = new Date(inv.dateIso).getTime();
    const byAmountAndDate = incomes.find((inc) => {
      if (inc.isUninvoiced) return false;
      if (claimedIncomeIds.has(inc.id)) return false;
      if (Math.abs(inc.amount - inv.grossAmount) > 0.01) return false;
      const incTime = new Date(inc.dateIso).getTime();
      const diffDays = Math.abs(incTime - invTime) / (1000 * 60 * 60 * 24);
      return diffDays <= 45;
    });
    if (byAmountAndDate) {
      claimedIncomeIds.add(byAmountAndDate.id);
      directMatches.set(inv.id, [byAmountAndDate]);
    }
  }

  return invoices.map((invoice) => {
    const matchedIncomes = directMatches.get(invoice.id) || [];
    const paidAmount = Math.round(matchedIncomes.reduce((s, x) => s + x.amount, 0) * 100) / 100;
    const remainingAmount = Math.max(0, Math.round((invoice.grossAmount - paidAmount) * 100) / 100);
    const status: InvoicePaymentStatus =
      remainingAmount <= 0.01 ? 'odendi' : paidAmount > 0 ? 'kismi' : 'bekliyor';
    return {
      invoice,
      paidAmount,
      remainingAmount,
      status,
      matchedIncomes,
    };
  });
}
