import {
  getDistrictCoefficient,
  getProvinceData,
} from './hkmoRegionalCoefficients';

export type CalculatorMode = 'lihkab' | 'oda';
export type OdaPeriod = '2026/2' | '2027/1';
export type LihkabPeriod = '2026-guncel' | '2026-ilk' | '2025';
export type FractionalRule = 'proportional' | 'ceil';

export const HKMO_2027_1_PDF_URL =
  '/assets/aistudio/e29c6d86217c1ba64964e9b26b6a345d_63f2e3bf.pdf';
export const HKMO_2027_1_PDF_TITLE =
  'HKMO Mühendislik Hizmetleri Ücret Cetveli & Yöresel Katsayılar 2027/1 (01.01.2027–30.06.2027)';

export interface LihkabPeriodDoc {
  id: LihkabPeriod;
  shortLabel: string;
  title: string;
  subtitle: string;
  pdfUrl: string;
  downloadName: string;
}

export const LIHKAB_PERIOD_DOCS: Record<LihkabPeriod, LihkabPeriodDoc> = {
  '2026-guncel': {
    id: '2026-guncel',
    shortLabel: '2026 Güncel',
    title: 'Lisanslı Büro Hizmet Ücretleri — 2026 Güncel',
    subtitle: '2026 Güncel Tarife · 4 sayfa (KDV dâhil)',
    pdfUrl: '/assets/aistudio/2790ee17c36f47da9bad065662b018f5_eaf35176.pdf',
    downloadName: 'TKGM-LIHKAB-2026-Guncel-Hizmet-Ucretleri.pdf',
  },
  '2026-ilk': {
    id: '2026-ilk',
    shortLabel: '2026/1',
    title: 'Lisanslı Büro Hizmet Ücretleri — 2026/1',
    subtitle: '2026 İlk Tarife · 4 sayfa (KDV dâhil)',
    pdfUrl: '/assets/aistudio/3ab61fb3e3474a63bdb5e09147fdd9d5_60f369c5.pdf',
    downloadName: 'TKGM-LIHKAB-2026-1-Hizmet-Ucretleri.pdf',
  },
  '2025': {
    id: '2025',
    shortLabel: '2025',
    title: 'Lisanslı Büro Hizmet Ücretleri — 2025',
    subtitle: '2025 Tarifesi · 4 sayfa (KDV dâhil)',
    pdfUrl: '/assets/aistudio/4cb27bd08e804b599f67807132f9a50e_589791f6.pdf',
    downloadName: 'TKGM-LIHKAB-2025-Hizmet-Ucretleri.pdf',
  },
};

export const LIHKAB_PERIOD_ORDER: LihkabPeriod[] = ['2025', '2026-ilk', '2026-guncel'];

interface LihkabTariffTable {
  aplikasyonTiers: [number, number][]; // [maxM2, feeTL]
  aplikasyonOver500kPer100k: number;
  aplikasyonExtraSketchMaktu: number;
  roperliPerBuildingMaktu: number;
  kadastralYolBase10PtsMaktu: number;
  kadastralYolPerExtraPtMaktu: number;
  cinsYapiliBase500: number;
  cinsYapiliPerM2: number;
  cinsYapiliExtraBuildingMaktu: number;
  cinsKatIlavesiMaktu: number;
  cinsYapiliYapisizMaktu: number;
  vasifBaseMaktu: number;
  vasifFieldVisitExtraMaktu: number;
  cinsTarimsalMaktu: number;
  birlestirmeBase2: number;
  arziIrtifakBase2: number;
  arziIrtifakExtraParcelMaktu: number;
  yerGostermeMaktu: number;
  yerGostermeSameOwnerExtraMaktu: number;
  hataliBagimsizBase2Maktu: number;
  hataliBagimsizExtraMaktu: number;
  imarBarisiBase100: number;
  imarBarisiPerM2: number;
  planOrnegiMaktu: number;
  minFloor: number; // Açıklamalar Madde 5 (maktu ücretler hariç)
}

export const LIHKAB_TARIFFS: Record<LihkabPeriod, LihkabTariffTable> = {
  '2026-guncel': {
    aplikasyonTiers: [
      [1000, 10000],
      [3000, 14966],
      [5000, 21322],
      [10000, 25895],
      [20000, 28143],
      [50000, 32251],
      [100000, 38572],
      [200000, 47679],
      [500000, 77179],
    ],
    aplikasyonOver500kPer100k: 13609,
    aplikasyonExtraSketchMaktu: 465,
    roperliPerBuildingMaktu: 4791,
    kadastralYolBase10PtsMaktu: 10000,
    kadastralYolPerExtraPtMaktu: 428,
    cinsYapiliBase500: 12922,
    cinsYapiliPerM2: 1.79,
    cinsYapiliExtraBuildingMaktu: 4546,
    cinsKatIlavesiMaktu: 4546,
    cinsYapiliYapisizMaktu: 8517,
    vasifBaseMaktu: 4546,
    vasifFieldVisitExtraMaktu: 3966,
    cinsTarimsalMaktu: 28672,
    birlestirmeBase2: 14706,
    arziIrtifakBase2: 8510,
    arziIrtifakExtraParcelMaktu: 4546,
    yerGostermeMaktu: 3179,
    yerGostermeSameOwnerExtraMaktu: 680,
    hataliBagimsizBase2Maktu: 6062,
    hataliBagimsizExtraMaktu: 768,
    imarBarisiBase100: 13054,
    imarBarisiPerM2: 26.1,
    planOrnegiMaktu: 1000,
    minFloor: 7206,
  },
  '2026-ilk': {
    aplikasyonTiers: [
      [1000, 7471],
      [3000, 11181],
      [5000, 15930],
      [10000, 19346],
      [20000, 21026],
      [50000, 24095],
      [100000, 28817],
      [200000, 35621],
      [500000, 57661],
    ],
    aplikasyonOver500kPer100k: 10167,
    aplikasyonExtraSketchMaktu: 347,
    roperliPerBuildingMaktu: 3579,
    kadastralYolBase10PtsMaktu: 7471,
    kadastralYolPerExtraPtMaktu: 320,
    cinsYapiliBase500: 7738,
    cinsYapiliPerM2: 1.07,
    cinsYapiliExtraBuildingMaktu: 2722,
    cinsKatIlavesiMaktu: 2722,
    cinsYapiliYapisizMaktu: 5100,
    vasifBaseMaktu: 2722,
    vasifFieldVisitExtraMaktu: 2375,
    cinsTarimsalMaktu: 17169,
    birlestirmeBase2: 8806,
    arziIrtifakBase2: 5096,
    arziIrtifakExtraParcelMaktu: 2722,
    yerGostermeMaktu: 2375,
    yerGostermeSameOwnerExtraMaktu: 508,
    hataliBagimsizBase2Maktu: 3630,
    hataliBagimsizExtraMaktu: 460,
    imarBarisiBase100: 7817,
    imarBarisiPerM2: 15.63,
    planOrnegiMaktu: 540,
    minFloor: 4315,
  },
  '2025': {
    aplikasyonTiers: [
      [1000, 5534],
      [3000, 8282],
      [5000, 11800],
      [10000, 14330],
      [20000, 15575],
      [50000, 17848],
      [100000, 21346],
      [200000, 26386],
      [500000, 42712],
    ],
    aplikasyonOver500kPer100k: 7531,
    aplikasyonExtraSketchMaktu: 257,
    roperliPerBuildingMaktu: 2651,
    kadastralYolBase10PtsMaktu: 5534,
    kadastralYolPerExtraPtMaktu: 237,
    cinsYapiliBase500: 5732,
    cinsYapiliPerM2: 0.79,
    cinsYapiliExtraBuildingMaktu: 2016,
    cinsKatIlavesiMaktu: 2016,
    cinsYapiliYapisizMaktu: 3778,
    vasifBaseMaktu: 2016,
    vasifFieldVisitExtraMaktu: 1759,
    cinsTarimsalMaktu: 12718,
    birlestirmeBase2: 6523,
    arziIrtifakBase2: 3775,
    arziIrtifakExtraParcelMaktu: 2016,
    yerGostermeMaktu: 1759,
    yerGostermeSameOwnerExtraMaktu: 376,
    hataliBagimsizBase2Maktu: 2689,
    hataliBagimsizExtraMaktu: 341,
    imarBarisiBase100: 5790,
    imarBarisiPerM2: 11.58,
    planOrnegiMaktu: 400,
    minFloor: 3196,
  },
};

export interface FeeBreakdownItem {
  label: string;
  detail?: string;
  amount: number;
}

export interface FeeCalculationResult {
  isZero: boolean;
  title: string;
  locationLabel: string;
  tariffItems: FeeBreakdownItem[];
  subtotalExclVat: number; // KDV hariç (or net/brüt for LİHKAB)
  vatRate: number;
  vatAmount: number;
  subtotalInclVat: number; // KDV dâhil
  otherItems: FeeBreakdownItem[];
  otherTotal: number;
  grandTotal: number;
  notes: string[];
  contractType?: 'Tip 1' | 'Tip 2' | 'Tip 3' | 'Tip 4';
  regionalK?: number;
  vatIncludedInTariff: boolean;
}

export interface LihkabOperationDef {
  id: string;
  title: string;
  shortLabel: string;
  primaryField:
    | 'areaM2'
    | 'pointCount'
    | 'parcelCount'
    | 'unitCount'
    | 'buildingAreaM2';
  primaryLabel: string;
  primaryUnit: string;
  primaryHelper?: string;
  showExtraSketch?: boolean;
  showCadastreToggle?: boolean;
  showBuildingCount?: boolean;
  buildingCountLabel?: string;
  buildingCountHelper?: string;
  showFieldVisitToggle?: boolean;
  showSameOwnerToggle?: boolean;
  sameOwnerLabel?: string;
  sameOwnerDesc?: string;
  isMaktu?: boolean; // İl katsayısı uygulanmayan maktu / muaf ücretler
  noTravelFee?: boolean; // Plan örneği (Madde 9: yol ücreti alınmaz)
  pdfPage: number; // 1..4 inside the official LİHKAB PDF
}

export const LIHKAB_OPERATIONS: LihkabOperationDef[] = [
  {
    id: 'aplikasyon',
    title: 'Aplikasyon',
    shortLabel: 'Aplikasyon',
    primaryField: 'areaM2',
    primaryLabel: 'Parsel alanı (m²)',
    primaryUnit: 'm²',
    showExtraSketch: true,
    showCadastreToggle: true,
    pdfPage: 1,
  },
  {
    id: 'roperli-kroki',
    title: 'Röperli kroki',
    shortLabel: 'Röperli kroki',
    primaryField: 'areaM2',
    primaryLabel: 'Parsel alanı (m²)',
    primaryUnit: 'm²',
    showBuildingCount: true,
    buildingCountLabel: 'Parsel üzerindeki bina sayısı (adet)',
    buildingCountHelper: 'Aplikasyon bedeline ek olarak her bina için maktu ilave ücret eklenir (Madde 8).',
    showCadastreToggle: true,
    pdfPage: 4,
  },
  {
    id: 'kadastral-yol',
    title: 'Kadastral yol sınırlarının belirlenmesi',
    shortLabel: 'Kadastral yol sınırları',
    primaryField: 'pointCount',
    primaryLabel: 'Nokta sayısı (adet)',
    primaryUnit: 'nokta',
    primaryHelper: '1–10 nokta maktu baz ücret; 10 noktadan sonra her bir nokta için ilave maktu eklenir.',
    isMaktu: true,
    pdfPage: 1,
  },
  {
    id: 'cins-yapisiz-yapili',
    title: 'Cins değişikliği — yapısız iken yapılı (İmar K. 27. md)',
    shortLabel: 'Cins değ. (yapısız → yapılı)',
    primaryField: 'buildingAreaM2',
    primaryLabel: 'En büyük bina inşaat taban alanı (m²)',
    primaryUnit: 'm²',
    primaryHelper: '0–500 m² taban ücret + sonraki her 1 m² için ilave (il katsayılı).',
    showBuildingCount: true,
    buildingCountLabel: 'Parseldeki toplam bina sayısı (adet)',
    buildingCountHelper: 'Birden fazla bina varsa 1. bina taban alanından, diğer binalar maktu hesaplanır (Madde 7).',
    showCadastreToggle: true,
    pdfPage: 1,
  },
  {
    id: 'cins-ges',
    title: 'Cins değişikliği — güneş enerjisi tesisi (GES)',
    shortLabel: 'Cins değ. (GES)',
    primaryField: 'buildingAreaM2',
    primaryLabel: 'İnşaat / tesis taban alanı (m²)',
    primaryUnit: 'm²',
    primaryHelper: '0–500 m² taban ücret + sonraki her 1 m² için ilave (il katsayılı).',
    showBuildingCount: true,
    buildingCountLabel: 'Parseldeki toplam yapı / bina sayısı (adet)',
    buildingCountHelper: 'İlave her bina için maktu ücret eklenir.',
    showCadastreToggle: true,
    pdfPage: 1,
  },
  {
    id: 'cins-kat-ilavesi',
    title: 'Cins değişikliği — aynı yapı üzerinde kat ilavesi',
    shortLabel: 'Cins değ. (kat ilavesi)',
    primaryField: 'parcelCount',
    primaryLabel: 'İşlem / yapı adedi',
    primaryUnit: 'adet',
    primaryHelper: 'Maktu ücret (il katsayısı uygulanmaz). Tek işlem için 1 girin.',
    isMaktu: true,
    pdfPage: 1,
  },
  {
    id: 'cins-yapili-yapisiz',
    title: 'Cins değişikliği — yapılı iken yapısız',
    shortLabel: 'Cins değ. (yapılı → yapısız)',
    primaryField: 'parcelCount',
    primaryLabel: 'İşlem / parsel adedi',
    primaryUnit: 'adet',
    primaryHelper: 'Maktu ücret (il katsayısı uygulanmaz). Tek işlem için 1 girin.',
    isMaktu: true,
    pdfPage: 2,
  },
  {
    id: 'vasif-degisikligi',
    title: 'Vasıf değişikliği (bina yapımı/yıkımı ile ilgisiz)',
    shortLabel: 'Vasıf değişikliği',
    primaryField: 'parcelCount',
    primaryLabel: 'Parsel / işlem adedi',
    primaryUnit: 'adet',
    primaryHelper: 'Bağ, bahçe, tarla ↔ arsa vb. maktu ücret (il katsayısı uygulanmaz). Tek parsel için 1 girin.',
    showFieldVisitToggle: true,
    isMaktu: true,
    pdfPage: 2,
  },
  {
    id: 'cins-tarimsal',
    title: 'Cins değişikliği — tarımsal amaçlı yapı (sera vb.)',
    shortLabel: 'Cins değ. (tarımsal yapı)',
    primaryField: 'parcelCount',
    primaryLabel: 'İşlem / parsel adedi',
    primaryUnit: 'adet',
    primaryHelper: 'Entegre tesis niteliğinde olmayan ruhsata tabi olmayan tarımsal yapılar (maktu). Tek işlem için 1 girin.',
    isMaktu: true,
    pdfPage: 2,
  },
  {
    id: 'birlestirme',
    title: 'Birleştirme',
    shortLabel: 'Birleştirme',
    primaryField: 'parcelCount',
    primaryLabel: 'Birleştirilecek parsel sayısı (adet)',
    primaryUnit: 'parsel',
    primaryHelper: '2 parsel baz ücret (il katsayılı); ilave her bir parsel için %10 artış uygulanır.',
    showCadastreToggle: true,
    pdfPage: 2,
  },
  {
    id: 'arzi-irtifak',
    title: 'Arzi irtifak hakkı',
    shortLabel: 'Arzi irtifak hakkı',
    primaryField: 'parcelCount',
    primaryLabel: 'Parsel sayısı (adet)',
    primaryUnit: 'parsel',
    primaryHelper: '2 parsel baz ücret (il katsayılı); ilave her bir parsel için maktu ücret eklenir.',
    showCadastreToggle: true,
    pdfPage: 2,
  },
  {
    id: 'parsel-yerinde-gosterme',
    title: 'Parselin yerinde gösterilmesi',
    shortLabel: 'Parselin yerinde gösterilmesi',
    primaryField: 'parcelCount',
    primaryLabel: 'Parsel sayısı (adet)',
    primaryUnit: 'parsel',
    primaryHelper: 'Ada/parsel, adres ile kuyu, direk vb. tesis tespiti (maktu).',
    showSameOwnerToggle: true,
    sameOwnerLabel: 'Aynı malike ait birbirine bitişik parseller',
    sameOwnerDesc: 'İlk parsel tam maktu; ilave her bitişik parsel için indirimli maktu uygulanır.',
    isMaktu: true,
    pdfPage: 2,
  },
  {
    id: 'bagimsiz-bolum-tespit',
    title: 'Bağımsız bölümün yerinde tespiti',
    shortLabel: 'Bağımsız bölüm tespiti',
    primaryField: 'unitCount',
    primaryLabel: 'Bağımsız bölüm sayısı (adet)',
    primaryUnit: 'adet',
    showSameOwnerToggle: true,
    sameOwnerLabel: 'Aynı malike ait aynı parseldeki bağımsız bölümler',
    sameOwnerDesc: 'İlk bağımsız bölüm tam maktu; ilave her bağımsız bölüm için indirimli maktu uygulanır.',
    isMaktu: true,
    pdfPage: 2,
  },
  {
    id: 'hatali-bagimsiz-bolum',
    title: 'Hatalı bağımsız bölüm düzeltme — teknik rapor',
    shortLabel: 'Hatalı bağ. bölüm teknik rapor',
    primaryField: 'unitCount',
    primaryLabel: 'Düzeltmeye konu bağımsız bölüm sayısı (adet)',
    primaryUnit: 'adet',
    primaryHelper: '2 bağımsız bölüm için maktu baz ücret + 2’den fazla her bağımsız bölüm için ilave maktu (Madde 6).',
    isMaktu: true,
    pdfPage: 3,
  },
  {
    id: 'imar-barisi-ztt',
    title: 'İmar barışı — zemin tespit tutanağı',
    shortLabel: 'İmar barışı ZTT',
    primaryField: 'buildingAreaM2',
    primaryLabel: 'Bina inşaat taban alanı (m²)',
    primaryUnit: 'm²',
    primaryHelper: '0–100 m² baz + sonraki her 1 m² için ilave. İl katsayısı ve kadastro katsayısı uygulanmaz.',
    showBuildingCount: true,
    buildingCountLabel: 'Bina sayısı (adet)',
    buildingCountHelper: 'Birden fazla bina varsa 1’den fazla girin (yoksa boş bırakın).',
    isMaktu: true,
    pdfPage: 3,
  },
  {
    id: 'plan-ornegi',
    title: 'Plan örneği',
    shortLabel: 'Plan örneği',
    primaryField: 'parcelCount',
    primaryLabel: 'Parsel sayısı (adet)',
    primaryUnit: 'parsel',
    primaryHelper: 'Her bir parsel için maktu ücret. Harçlar hariç olup ayrıca yol ücreti alınmaz (Madde 9).',
    isMaktu: true,
    noTravelFee: true,
    pdfPage: 3,
  },
];

export interface LihkabInputs {
  period: LihkabPeriod;
  operationId: string;
  province: string;
  primaryValue: number; // areaM2 | pointCount | parcelCount | unitCount | buildingAreaM2
  extraSketchCount: number;
  isCadastreParcel: boolean;
  buildingCount: number;
  needsFieldVisit: boolean;
  sameOwnerAdjacent: boolean;
  travelKm: number;
  fuelPricePerLiter: number;
  fractionalRule: FractionalRule;
  applyMinFloor: boolean;
}

export interface OdaPozDef {
  id: string;
  code: string;
  title: string;
  contractType: 'Tip 1' | 'Tip 2' | 'Tip 3' | 'Tip 4';
  appliesRegionalK: boolean;
  pdfPage: number; // 1-indexed page inside the uploaded PDF (pages 4-12)
}

export const ODA_POZ_LIST: OdaPozDef[] = [
  { id: 'I', code: 'I', title: 'İmar planı uygulaması (arazi ve arsa düzenlemeleri)', contractType: 'Tip 1', appliesRegionalK: true, pdfPage: 4 },
  { id: 'IIa', code: 'II a', title: 'İmar planı dışında ifraz', contractType: 'Tip 1', appliesRegionalK: true, pdfPage: 4 },
  { id: 'IIc', code: 'II c', title: 'İmar planı dışında Hazine taşınmazından ifraz', contractType: 'Tip 1', appliesRegionalK: true, pdfPage: 4 },
  { id: 'IIIa', code: 'III a', title: 'Birleştirme — imar planı içinde', contractType: 'Tip 1', appliesRegionalK: true, pdfPage: 5 },
  { id: 'IIIb', code: 'III b', title: 'Birleştirme — imar alanı dışında', contractType: 'Tip 1', appliesRegionalK: true, pdfPage: 5 },
  { id: 'IV', code: 'IV', title: 'İhdas yoluyla parsel oluşturma', contractType: 'Tip 1', appliesRegionalK: true, pdfPage: 5 },
  { id: 'Va', code: 'V a', title: 'Yapı aplikasyon projesi', contractType: 'Tip 2', appliesRegionalK: true, pdfPage: 6 },
  { id: 'Vb', code: 'V b', title: '3 boyutlu sayısal yapı modeli', contractType: 'Tip 2', appliesRegionalK: true, pdfPage: 6 },
  { id: 'VI', code: 'VI', title: 'Fenni mesuliyet', contractType: 'Tip 3', appliesRegionalK: true, pdfPage: 7 },
  { id: 'VIIa', code: 'VII a', title: 'Sayısal hâlihazır harita (yersel)', contractType: 'Tip 1', appliesRegionalK: true, pdfPage: 7 },
  { id: 'VIIb', code: 'VII b', title: 'Güzergâh hâlihazır haritaları', contractType: 'Tip 1', appliesRegionalK: true, pdfPage: 7 },
  { id: 'VIIc', code: 'VII c', title: 'Maden / taşocağı ruhsata esas hâlihazır harita', contractType: 'Tip 1', appliesRegionalK: true, pdfPage: 7 },
  { id: 'VIId', code: 'VII d', title: 'Maden / taşocağı imalat haritaları', contractType: 'Tip 1', appliesRegionalK: true, pdfPage: 7 },
  { id: 'VIII', code: 'VIII', title: 'Hafriyat yönetim projesi', contractType: 'Tip 1', appliesRegionalK: true, pdfPage: 7 },
  { id: 'IX', code: 'IX', title: 'Plankote ve kübaj hesabı', contractType: 'Tip 1', appliesRegionalK: true, pdfPage: 8 },
  { id: 'Xa', code: 'X a', title: 'Kamulaştırma / irtifak haritası — güzergâh', contractType: 'Tip 1', appliesRegionalK: true, pdfPage: 8 },
  { id: 'Xb', code: 'X b', title: 'Kamulaştırma / irtifak haritası — parsel bazında', contractType: 'Tip 1', appliesRegionalK: true, pdfPage: 8 },
  { id: 'XI', code: 'XI', title: 'Sınırlandırma haritası', contractType: 'Tip 1', appliesRegionalK: true, pdfPage: 8 },
  { id: 'XIIa', code: 'XII a', title: 'Rölöve ölçüsü, nokta aplikasyonu, detay alımı', contractType: 'Tip 1', appliesRegionalK: true, pdfPage: 8 },
  { id: 'XIIb', code: 'XII b', title: 'İşletmelerin tabela tespiti', contractType: 'Tip 1', appliesRegionalK: true, pdfPage: 8 },
  { id: 'XIIc', code: 'XII c', title: 'Sayısal ortamda hazırlanan yerleşim planı', contractType: 'Tip 1', appliesRegionalK: true, pdfPage: 8 },
  { id: 'XIII', code: 'XIII', title: 'Vaziyet planı + bağımsız bölüm planı', contractType: 'Tip 1', appliesRegionalK: true, pdfPage: 9 },
  { id: 'XIV', code: 'XIV', title: 'Röperli kroki', contractType: 'Tip 1', appliesRegionalK: true, pdfPage: 9 },
  { id: 'XV', code: 'XV', title: 'Yol profili belirlenmesi', contractType: 'Tip 1', appliesRegionalK: true, pdfPage: 9 },
  { id: 'XVIa', code: 'XVI a', title: 'Yapı kayıt belgesine esas ölçüm ve danışmanlık', contractType: 'Tip 4', appliesRegionalK: false, pdfPage: 9 },
  { id: 'XVIb', code: 'XVI b', title: 'Zemin tespit tutanağı', contractType: 'Tip 4', appliesRegionalK: false, pdfPage: 9 },
  { id: 'XVIIa', code: 'XVII a', title: 'Büroda sözlü danışma', contractType: 'Tip 1', appliesRegionalK: true, pdfPage: 10 },
  { id: 'XVIIb', code: 'XVII b', title: 'SHKMMH kontrolü ya da müşavirliği', contractType: 'Tip 1', appliesRegionalK: false, pdfPage: 10 },
  { id: 'XVIII', code: 'XVIII', title: 'İHA ile fotogrametrik hizmetler', contractType: 'Tip 1', appliesRegionalK: true, pdfPage: 10 },
  { id: 'XIX', code: 'XIX', title: 'Otopark kullanım planı', contractType: 'Tip 1', appliesRegionalK: true, pdfPage: 10 },
  { id: 'XX', code: 'XX', title: 'Hidrografik ölçmeler (batimetrik harita)', contractType: 'Tip 1', appliesRegionalK: true, pdfPage: 11 },
  { id: 'XXI', code: 'XXI', title: 'LİDAR ile büyük ölçekli harita üretimi', contractType: 'Tip 1', appliesRegionalK: true, pdfPage: 12 },
];

export type PozISubType = 'a' | 'b' | 'c' | 'd' | 'ei' | 'eii';
export type IhaStage = 'a' | 'b' | 'c' | 'd';
export type LidarKind = 'hava' | 'yersel' | 'mobil';

export interface OdaInputs {
  period: OdaPeriod;
  pozId: string;
  province: string;
  district: string;
  // Common measurements (all default to 0!)
  areaM2: number;
  lengthM: number; // meters or km depending on poz (stored in poz's unit)
  parcelCount: number;
  resultingParcelCount: number;
  mergedParcelCount: number;
  buildingCount: number;
  floorCount: number;
  independentUnitCount: number;
  poolAreaM2: number;
  retainingWallAreaM2: number;
  pointCount: number;
  hours: number;
  referenceProjectAmount: number;
  // Poz-specific options
  pozISubType: PozISubType;
  pozIRenewable: boolean;
  pozIArea2001to5000: number;
  pozIAreaOver5000: number;
  katIlavesiRuhsat: boolean;
  kanalKotu: boolean;
  includeKubaj: boolean;
  // XVIII İHA
  ihaStage: IhaStage;
  ihaMeskunHa: number;
  ihaGayrimeskunHa: number;
  ihaSpecialPurpose: boolean; // TrueOrto / Termal / Multispektral (×1.20)
  // XX Hidrografik
  includeVectorMap: boolean;
  // XXI LİDAR
  lidarKind: LidarKind;
  lidarIncludeDtm: boolean; // aii
  lidarIncludeVector: boolean; // aiii / bii / cii
  lidarHighAccuracy: boolean; // ×1.20 for yersel/mobil
  // Settings
  fractionalRule: FractionalRule;
  applyMinFloor: boolean;
  vatRate: number; // default 20
}

export function createZeroLihkabInputs(
  operationId = 'aplikasyon',
  province = 'Bursa',
  period: LihkabPeriod = '2026-guncel',
  fractionalRule: FractionalRule = 'ceil',
  applyMinFloor = true
): LihkabInputs {
  return {
    period,
    operationId,
    province,
    primaryValue: 0,
    extraSketchCount: 0,
    isCadastreParcel: false,
    buildingCount: 0,
    needsFieldVisit: false,
    sameOwnerAdjacent: false,
    travelKm: 0,
    fuelPricePerLiter: 0,
    fractionalRule,
    applyMinFloor,
  };
}

export function createZeroOdaInputs(
  pozId = 'Va',
  province = 'Bursa',
  district = 'Mustafakemalpaşa',
  period: OdaPeriod = '2027/1',
  fractionalRule: FractionalRule = 'proportional',
  vatRate = 20
): OdaInputs {
  return {
    period,
    pozId,
    province,
    district,
    areaM2: 0,
    lengthM: 0,
    parcelCount: 0,
    resultingParcelCount: 0,
    mergedParcelCount: 0,
    buildingCount: 0,
    floorCount: 0,
    independentUnitCount: 0,
    poolAreaM2: 0,
    retainingWallAreaM2: 0,
    pointCount: 0,
    hours: 0,
    referenceProjectAmount: 0,
    pozISubType: 'a',
    pozIRenewable: false,
    pozIArea2001to5000: 0,
    pozIAreaOver5000: 0,
    katIlavesiRuhsat: false,
    kanalKotu: false,
    includeKubaj: false,
    ihaStage: 'a',
    ihaMeskunHa: 0,
    ihaGayrimeskunHa: 0,
    ihaSpecialPurpose: false,
    includeVectorMap: false,
    lidarKind: 'hava',
    lidarIncludeDtm: false,
    lidarIncludeVector: false,
    lidarHighAccuracy: false,
    fractionalRule,
    applyMinFloor: true,
    vatRate,
  };
}

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function stepUnits(amount: number, step: number, rule: FractionalRule): number {
  if (amount <= 0) return 0;
  const raw = amount / step;
  return rule === 'ceil' ? Math.ceil(raw) : raw;
}

export function formatTL(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return (
    new Intl.NumberFormat('tr-TR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(safe) + ' TL'
  );
}

export function formatNumTr(val: number, maxDecimals = 2): string {
  const safe = Number.isFinite(val) ? val : 0;
  return new Intl.NumberFormat('tr-TR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: maxDecimals,
  }).format(safe);
}

// =============================================================================
// 1. LİSANSLI BÜRO (LİHKAB — TKGM 2026 Güncel / 2026/1 / 2025 RESMİ PDF)
// =============================================================================

function calcLihkabAplikasyonBase(
  areaM2: number,
  tariff: LihkabTariffTable,
  rule: FractionalRule
): number {
  if (areaM2 <= 0) return 0;
  for (const [maxM2, fee] of tariff.aplikasyonTiers) {
    if (areaM2 <= maxM2) return fee;
  }
  const lastFee = tariff.aplikasyonTiers[tariff.aplikasyonTiers.length - 1][1];
  const extra100k = stepUnits(areaM2 - 500000, 100000, rule);
  return lastFee + extra100k * tariff.aplikasyonOver500kPer100k;
}

export function calculateLihkabFee(inputs: LihkabInputs): FeeCalculationResult {
  const op =
    LIHKAB_OPERATIONS.find((o) => o.id === inputs.operationId) || LIHKAB_OPERATIONS[0];
  const tariff = LIHKAB_TARIFFS[inputs.period] || LIHKAB_TARIFFS['2026-guncel'];
  const periodDoc = LIHKAB_PERIOD_DOCS[inputs.period] || LIHKAB_PERIOD_DOCS['2026-guncel'];
  const provinceData = getProvinceData(inputs.province);
  const provK = op.isMaktu ? 1.0 : provinceData.lihkabK;
  const provKStr = provK.toFixed(2).replace('.', ',');
  const val = Math.max(0, Number(inputs.primaryValue) || 0);
  const travelKm = Math.max(0, Number(inputs.travelKm) || 0);
  const fuelPrice = Math.max(0, Number(inputs.fuelPricePerLiter) || 0);
  // PDF Sayfa 4 Diğer Hususlar (**): "0,15 × km × yakıt Lt fiyatı" (Plan Örneği muaf)
  const travelFee =
    !op.noTravelFee && travelKm > 0 && fuelPrice > 0
      ? round2(0.15 * travelKm * fuelPrice)
      : 0;

  if (val <= 0) {
    return {
      isZero: true,
      title: op.title,
      locationLabel: `${provinceData.name} · ${periodDoc.shortLabel}`,
      tariffItems: [],
      subtotalExclVat: 0,
      vatRate: 20,
      vatAmount: 0,
      subtotalInclVat: 0,
      otherItems: [],
      otherTotal: 0,
      grandTotal: 0,
      notes: [
        'Hesaplama için yukarıdan ölçü / adet değerlerini girin.',
        `Aktif tarife: ${periodDoc.title}. Ücretlere KDV dâhildir; maktu ücretlere il katsayısı uygulanmaz.`,
      ],
      regionalK: provK,
      vatIncludedInTariff: true,
    };
  }

  const tariffItems: FeeBreakdownItem[] = [];
  const notes: string[] = [];
  let nonMaktuInclVat = 0;
  let maktuInclVat = 0;

  const applyNonMaktuWithCadastre = (
    raw: number,
    label: string,
    extraDetail?: string
  ) => {
    let applied = round2(raw * provK);
    let detail = `${extraDetail ? `${extraDetail} · ` : ''}${formatTL(raw)} × ${provKStr} il katsayısı`;
    if (op.showCadastreToggle && inputs.isCadastreParcel) {
      applied = round2(applied * (2 / 3));
      detail += ' × 2/3 (kadastro parseli)';
    }
    if (inputs.applyMinFloor && applied > 0 && applied < tariff.minFloor) {
      detail += ` → alt sınır ${formatTL(tariff.minFloor)} (Madde 5)`;
      applied = tariff.minFloor;
    }
    tariffItems.push({ label, detail, amount: applied });
    nonMaktuInclVat += applied;
  };

  switch (op.id) {
    case 'aplikasyon': {
      const raw = calcLihkabAplikasyonBase(val, tariff, inputs.fractionalRule);
      applyNonMaktuWithCadastre(raw, 'Aplikasyon', `${formatNumTr(val)} m²`);

      const extraSketches = Math.max(0, Math.floor(inputs.extraSketchCount || 0));
      if (extraSketches > 0) {
        const sketchFee = round2(extraSketches * tariff.aplikasyonExtraSketchMaktu);
        tariffItems.push({
          label: `İlave aplikasyon krokisi (${extraSketches} adet)`,
          detail: `${extraSketches} × ${formatTL(tariff.aplikasyonExtraSketchMaktu)} (maktu*)`,
          amount: sketchFee,
        });
        maktuInclVat += sketchFee;
      }
      notes.push(
        'Birbirine bitişik ve aynı malike ait parseller tek aplikasyon krokisinde gösterilecekse toplam yüzölçümü girin (Madde 4).'
      );
      break;
    }

    case 'roperli-kroki': {
      const raw = calcLihkabAplikasyonBase(val, tariff, inputs.fractionalRule);
      applyNonMaktuWithCadastre(raw, 'Aplikasyon bedeli', `${formatNumTr(val)} m²`);

      const buildings = Math.max(0, Math.floor(inputs.buildingCount || 0));
      if (buildings > 0) {
        const bFee = round2(buildings * tariff.roperliPerBuildingMaktu);
        tariffItems.push({
          label: `Parsel üzerindeki binalar (${buildings} bina)`,
          detail: `${buildings} × ${formatTL(tariff.roperliPerBuildingMaktu)} (maktu*, Madde 8)`,
          amount: bFee,
        });
        maktuInclVat += bFee;
      }
      notes.push(
        `Röperli kroki: aplikasyon bedeline ek olarak parsel üzerindeki her bina için maktu ${formatTL(tariff.roperliPerBuildingMaktu)} ilave edilir (Madde 8).`
      );
      break;
    }

    case 'kadastral-yol': {
      const pts = Math.max(1, Math.floor(val));
      const base = tariff.kadastralYolBase10PtsMaktu;
      const extraPts = Math.max(0, pts - 10);
      const extraFee = round2(extraPts * tariff.kadastralYolPerExtraPtMaktu);
      tariffItems.push({
        label: 'Kadastral yol sınırları (1–10 nokta)',
        detail: 'Maktu* (il katsayısız)',
        amount: base,
      });
      maktuInclVat += base;
      if (extraPts > 0) {
        tariffItems.push({
          label: `10 noktadan sonraki ilave noktalar (${extraPts} nokta)`,
          detail: `${extraPts} × ${formatTL(tariff.kadastralYolPerExtraPtMaktu)} (maktu*)`,
          amount: extraFee,
        });
        maktuInclVat += extraFee;
      }
      break;
    }

    case 'cins-yapisiz-yapili':
    case 'cins-ges': {
      const extraM2 = Math.max(0, val - 500);
      const raw = round2(tariff.cinsYapiliBase500 + extraM2 * tariff.cinsYapiliPerM2);
      const extraDetail =
        extraM2 > 0
          ? `0–500 m² (${formatTL(tariff.cinsYapiliBase500)}) + ${formatNumTr(extraM2)} m² × ${formatTL(tariff.cinsYapiliPerM2)}`
          : `0–500 m² taban`;
      applyNonMaktuWithCadastre(
        raw,
        op.id === 'cins-ges'
          ? 'Cins değişikliği — GES (1. yapı/tesis)'
          : 'Cins değişikliği — yapısızdan yapılıya (en büyük bina)',
        extraDetail
      );

      const totalBuildings = Math.max(0, Math.floor(inputs.buildingCount || 0));
      const extraBuildings = totalBuildings > 1 ? totalBuildings - 1 : 0;
      if (extraBuildings > 0) {
        const extraBFee = round2(extraBuildings * tariff.cinsYapiliExtraBuildingMaktu);
        tariffItems.push({
          label: `İlave binalar (${extraBuildings} bina)`,
          detail: `${extraBuildings} × ${formatTL(tariff.cinsYapiliExtraBuildingMaktu)} (maktu*, Madde 7)`,
          amount: extraBFee,
        });
        maktuInclVat += extraBFee;
      }
      notes.push(
        'Parselde birden fazla bina varsa en büyük taban alanına sahip bina için ücret hesaplanır, diğer binalardan maktu ücret alınır (Madde 7).'
      );
      break;
    }

    case 'cins-kat-ilavesi': {
      const count = Math.max(1, Math.floor(val));
      const fee = round2(count * tariff.cinsKatIlavesiMaktu);
      tariffItems.push({
        label: `Aynı yapı üzerinde kat ilavesi (${count} adet)`,
        detail: `${count} × ${formatTL(tariff.cinsKatIlavesiMaktu)} (maktu*)`,
        amount: fee,
      });
      maktuInclVat += fee;
      break;
    }

    case 'cins-yapili-yapisiz': {
      const count = Math.max(1, Math.floor(val));
      const fee = round2(count * tariff.cinsYapiliYapisizMaktu);
      tariffItems.push({
        label: `Yapılı iken yapısız hale gelme (${count} adet)`,
        detail: `${count} × ${formatTL(tariff.cinsYapiliYapisizMaktu)} (maktu*)`,
        amount: fee,
      });
      maktuInclVat += fee;
      break;
    }

    case 'vasif-degisikligi': {
      const count = Math.max(1, Math.floor(val));
      const baseFee = round2(count * tariff.vasifBaseMaktu);
      tariffItems.push({
        label: `Vasıf değişikliği (${count} parsel)`,
        detail: `${count} × ${formatTL(tariff.vasifBaseMaktu)} (maktu*)`,
        amount: baseFee,
      });
      maktuInclVat += baseFee;
      if (inputs.needsFieldVisit) {
        const visitFee = round2(count * tariff.vasifFieldVisitExtraMaktu);
        tariffItems.push({
          label: `Araziye gidilmesi ilavesi (${count} parsel)`,
          detail: `${count} × ${formatTL(tariff.vasifFieldVisitExtraMaktu)} (maktu*)`,
          amount: visitFee,
        });
        maktuInclVat += visitFee;
      }
      notes.push(
        'İlgili kamu kuruluşundan verilmiş yazı/rapora dayanılarak yapılır; araziye gidilmesi gerekli ise ilave maktu ücret uygulanır (***).'
      );
      break;
    }

    case 'cins-tarimsal': {
      const count = Math.max(1, Math.floor(val));
      const fee = round2(count * tariff.cinsTarimsalMaktu);
      tariffItems.push({
        label: `Tarımsal amaçlı yapı — sera vb. (${count} adet)`,
        detail: `${count} × ${formatTL(tariff.cinsTarimsalMaktu)} (maktu*)`,
        amount: fee,
      });
      maktuInclVat += fee;
      break;
    }

    case 'birlestirme': {
      const count = Math.max(2, Math.floor(val));
      const extraCount = count - 2;
      const mult = 1 + extraCount * 0.1;
      const raw = round2(tariff.birlestirmeBase2 * mult);
      const extraDetail =
        extraCount > 0
          ? `2 parsel baz (${formatTL(tariff.birlestirmeBase2)}) + ${extraCount} ilave parsel (+%${extraCount * 10})`
          : '2 parsel baz';
      applyNonMaktuWithCadastre(raw, `Birleştirme (${count} parsel)`, extraDetail);
      break;
    }

    case 'arzi-irtifak': {
      const count = Math.max(2, Math.floor(val));
      applyNonMaktuWithCadastre(
        tariff.arziIrtifakBase2,
        'Arzi irtifak hakkı (2 parsel)',
        '2 parsel baz'
      );
      const extraCount = count - 2;
      if (extraCount > 0) {
        const extraFee = round2(extraCount * tariff.arziIrtifakExtraParcelMaktu);
        tariffItems.push({
          label: `İlave parseller (${extraCount} parsel)`,
          detail: `${extraCount} × ${formatTL(tariff.arziIrtifakExtraParcelMaktu)} (maktu*)`,
          amount: extraFee,
        });
        maktuInclVat += extraFee;
      }
      break;
    }

    case 'parsel-yerinde-gosterme': {
      const count = Math.max(1, Math.floor(val));
      if (inputs.sameOwnerAdjacent && count >= 2) {
        const firstFee = tariff.yerGostermeMaktu;
        const extraCount = count - 1;
        const extraFee = round2(extraCount * tariff.yerGostermeSameOwnerExtraMaktu);
        tariffItems.push({
          label: 'İlk parsel yerinde gösterme',
          detail: `${formatTL(firstFee)} (maktu*)`,
          amount: firstFee,
        });
        tariffItems.push({
          label: `Aynı malike ait bitişik ilave parseller (${extraCount} parsel)`,
          detail: `${extraCount} × ${formatTL(tariff.yerGostermeSameOwnerExtraMaktu)} (maktu*)`,
          amount: extraFee,
        });
        maktuInclVat += firstFee + extraFee;
      } else {
        const fee = round2(count * tariff.yerGostermeMaktu);
        tariffItems.push({
          label: `Parselin yerinde gösterilmesi (${count} parsel)`,
          detail: `${count} × ${formatTL(tariff.yerGostermeMaktu)} (maktu*)`,
          amount: fee,
        });
        maktuInclVat += fee;
      }
      break;
    }

    case 'bagimsiz-bolum-tespit': {
      const count = Math.max(1, Math.floor(val));
      if (inputs.sameOwnerAdjacent && count >= 2) {
        const firstFee = tariff.yerGostermeMaktu;
        const extraCount = count - 1;
        const extraFee = round2(extraCount * tariff.yerGostermeSameOwnerExtraMaktu);
        tariffItems.push({
          label: 'İlk bağımsız bölüm tespiti',
          detail: `${formatTL(firstFee)} (maktu*)`,
          amount: firstFee,
        });
        tariffItems.push({
          label: `Aynı malike ait ilave bağımsız bölümler (${extraCount} adet)`,
          detail: `${extraCount} × ${formatTL(tariff.yerGostermeSameOwnerExtraMaktu)} (maktu*)`,
          amount: extraFee,
        });
        maktuInclVat += firstFee + extraFee;
      } else {
        const fee = round2(count * tariff.yerGostermeMaktu);
        tariffItems.push({
          label: `Bağımsız bölümün yerinde tespiti (${count} adet)`,
          detail: `${count} × ${formatTL(tariff.yerGostermeMaktu)} (maktu*)`,
          amount: fee,
        });
        maktuInclVat += fee;
      }
      break;
    }

    case 'hatali-bagimsiz-bolum': {
      const count = Math.max(1, Math.floor(val));
      const baseFee = tariff.hataliBagimsizBase2Maktu;
      const extraCount = Math.max(0, count - 2);
      const extraFee = round2(extraCount * tariff.hataliBagimsizExtraMaktu);
      tariffItems.push({
        label: 'Teknik rapor (2 bağımsız bölüm baz)',
        detail: 'Maktu* (il katsayısız)',
        amount: baseFee,
      });
      maktuInclVat += baseFee;
      if (extraCount > 0) {
        tariffItems.push({
          label: `İlave bağımsız bölümler (${extraCount} adet)`,
          detail: `${extraCount} × ${formatTL(tariff.hataliBagimsizExtraMaktu)} (maktu*)`,
          amount: extraFee,
        });
        maktuInclVat += extraFee;
      }
      notes.push(
        'Teknik rapor düzeltmeye konu blok veya ana taşınmazın tamamı için bir defaya mahsus hazırlanır (Madde 6).'
      );
      break;
    }

    case 'imar-barisi-ztt': {
      const bCount = Math.max(1, Math.floor(inputs.buildingCount || 1));
      const extraM2 = Math.max(0, val - 100);
      const perBuilding = round2(tariff.imarBarisiBase100 + extraM2 * tariff.imarBarisiPerM2);
      const totalFee = round2(perBuilding * bCount);
      tariffItems.push({
        label: bCount > 1 ? `Zemin tespit tutanağı (${bCount} bina)` : 'Zemin tespit tutanağı',
        detail:
          extraM2 > 0
            ? `${bCount > 1 ? `${bCount} × (` : ''}${formatTL(tariff.imarBarisiBase100)} + ${formatNumTr(extraM2)} m² × ${formatTL(tariff.imarBarisiPerM2)}${bCount > 1 ? ')' : ''}`
            : `${bCount > 1 ? `${bCount} × ` : ''}0–100 m² baz`,
        amount: totalFee,
      });
      maktuInclVat += totalFee;
      notes.push(
        'İmar Barışı ZTT işlemlerinde il katsayısı ve kadastro parseli katsayısı uygulanmaz (****).'
      );
      break;
    }

    case 'plan-ornegi': {
      const count = Math.max(1, Math.floor(val));
      const fee = round2(count * tariff.planOrnegiMaktu);
      tariffItems.push({
        label: `Plan örneği (${count} parsel)`,
        detail: `${count} × ${formatTL(tariff.planOrnegiMaktu)} (maktu*, Madde 9)`,
        amount: fee,
      });
      maktuInclVat += fee;
      notes.push(
        'Plan örneği ücretine harçlar dâhil olmamakla birlikte işlemden ayrıca yol ücreti alınmaz (Madde 9).'
      );
      break;
    }
  }

  const baseInclVat = round2(nonMaktuInclVat + maktuInclVat);

  // LİHKAB ücretleri KDV (%20) dâhildir → KDV hariç brüt tutar = KDV dâhil / 1.20
  const brutExclVat = round2(baseInclVat / 1.2);
  const vatAmount = round2(baseInclVat - brutExclVat);
  const denetimFee = 100.0;
  const damgaVergisi = round2(brutExclVat * 0.00948);
  const bilgiBelgeFee = round2(brutExclVat * 0.06);

  const otherItems: FeeBreakdownItem[] = [
    { label: 'Denetim ücreti', amount: denetimFee },
    {
      label: 'Damga vergisi',
      detail: `brüt ${formatNumTr(brutExclVat, 2)} × binde 9,48`,
      amount: damgaVergisi,
    },
    {
      label: 'Bilgi ve belge ücreti',
      detail: `brüt ${formatNumTr(brutExclVat, 2)} × %6`,
      amount: bilgiBelgeFee,
    },
  ];

  if (travelFee > 0) {
    otherItems.push({
      label: 'Ulaşım gideri',
      detail: `0,15 × ${formatNumTr(travelKm)} km × ${formatTL(fuelPrice)}`,
      amount: travelFee,
    });
  }

  const otherTotal = round2(otherItems.reduce((s, x) => s + x.amount, 0));
  const grandTotal = round2(baseInclVat + otherTotal);

  notes.push(
    `Tarife: ${periodDoc.title}. Ücretlere KDV dâhildir; maktu ücretlere il katsayısı uygulanmaz. Maktu hariç alt sınır: ${formatTL(tariff.minFloor)}.`
  );
  notes.push(
    'Denetim ücreti (100 TL), damga vergisi (binde 9,48) ve bilgi-belge ücreti (%6) KDV hariç brüt bedel üzerinden hesaplanır.'
  );

  return {
    isZero: false,
    title: op.title,
    locationLabel: `${provinceData.name} · ${periodDoc.shortLabel}`,
    tariffItems,
    subtotalExclVat: brutExclVat,
    vatRate: 20,
    vatAmount,
    subtotalInclVat: baseInclVat,
    otherItems,
    otherTotal,
    grandTotal,
    notes,
    regionalK: provK,
    vatIncludedInTariff: true,
  };
}

// =============================================================================
// 2. ODA CETVELİ (HKMO 2027/1 RESMİ PDF & 2026/2) HESAPLAMA MOTORU
// =============================================================================

function getContractFee(contractType: 'Tip 1' | 'Tip 2' | 'Tip 3' | 'Tip 4', periodFactor: number): number {
  // PDF Sayfa 20 Genel Hükümler Madde 3 (2027/1):
  // Tip-1: 960,00 TL | Tip-2 & Tip-3: 960,00 TL | Tip-4: 660,00 TL | Denetim: 40,00 TL
  if (periodFactor === 1) {
    return contractType === 'Tip 4' ? 660 : 960;
  }
  return contractType === 'Tip 4' ? 585 : 850;
}

// Helper for piecewise linear bracket fees (like V a, VI, XIII, XIV)
function addTieredStep(
  total: number,
  start: number,
  end: number,
  step: number,
  unitPrice: number,
  rule: FractionalRule
): number {
  if (total <= start) return 0;
  const slice = Math.min(total, end) - start;
  return stepUnits(slice, step, rule) * unitPrice;
}

export function calculateOdaFee(inputs: OdaInputs): FeeCalculationResult {
  const poz = ODA_POZ_LIST.find((p) => p.id === inputs.pozId) || ODA_POZ_LIST[6]; // V a
  const provinceData = getProvinceData(inputs.province);
  const districtK = getDistrictCoefficient(inputs.province, inputs.district);
  const k = poz.appliesRegionalK ? districtK : 1.0;
  // 2027/1 PDF Sunuş: "%13 genel ücret artışı yapılmıştır" → 2026/2 ≈ 2027/1 / 1.13
  const pf = inputs.period === '2027/1' ? 1.0 : 1 / 1.13;
  const p = (v: number) => round2(v * pf);
  const rule = inputs.fractionalRule;
  const vatRate = Math.max(0, Math.min(100, Number(inputs.vatRate) || 0));

  const tariffItems: FeeBreakdownItem[] = [];
  const notes: string[] = [];

  const zeroResult = (): FeeCalculationResult => ({
    isZero: true,
    title: `${poz.code} — ${poz.title}`,
    locationLabel: `${inputs.district} / ${provinceData.name}`,
    tariffItems: [],
    subtotalExclVat: 0,
    vatRate,
    vatAmount: 0,
    subtotalInclVat: 0,
    otherItems: [],
    otherTotal: 0,
    grandTotal: 0,
    notes: [
      'Hesaplama için yukarıdaki ölçü ve adet alanlarına değer girin.',
      poz.appliesRegionalK
        ? `Yöresel katsayı (${inputs.district}): ${k.toFixed(2).replace('.', ',')}.`
        : 'Bu mühendislik hizmet kaleminde yöresel katsayı uygulanmaz.',
    ],
    contractType: poz.contractType,
    regionalK: k,
    vatIncludedInTariff: false,
  });

  let rawSubtotal = 0;

  switch (poz.id) {
    case 'I': {
      const m2 = Math.max(0, inputs.areaM2 || 0);
      if (m2 <= 0) return zeroResult();
      const A = p(provinceData.aConstant);
      const unitRate = 21.52 * pf;
      const calcUnder500k = (area: number) =>
        ((2_500_000 - area) / 2_500_000) * (area * unitRate + A);

      let base = 0;
      if (m2 <= 500_000) {
        base = calcUnder500k(m2);
      } else {
        base = calcUnder500k(500_000);
        base += Math.max(0, Math.min(m2, 750_000) - 500_000) * (16.86 * pf);
        base += Math.max(0, Math.min(m2, 1_000_000) - 750_000) * (8.35 * pf);
        base += Math.max(0, Math.min(m2, 1_500_000) - 1_000_000) * (4.59 * pf);
        base += Math.max(0, m2 - 1_500_000) * (2.48 * pf);
      }

      const minFloor = p(67500);
      let floorApplied = false;
      if (inputs.applyMinFloor && base < minFloor) {
        base = minFloor;
        floorApplied = true;
      }

      const subMap: Record<PozISubType, { label: string; mult: number }> = {
        a: { label: 'a) 1 parsel 18. madde (×1,00)', mult: 1.0 },
        b: { label: 'b) Birden fazla parsel 18. madde (×1,25)', mult: 1.25 },
        c: { label: 'c) Oluşmuş imar adasında ayırma/birleştirme (×0,60)', mult: 0.6 },
        d: { label: 'd) 15. ve 16. madde uygulamaları (×0,75)', mult: 0.75 },
        ei: { label: 'e-i) Sadece geri dönüşüm (×0,25)', mult: 0.25 },
        eii: { label: 'e-ii) İmar uygulaması + geri dönüşüm (×1,25)', mult: 1.25 },
      };
      const sub = subMap[inputs.pozISubType] || subMap.a;

      let amount = base * sub.mult;
      tariffItems.push({
        label: 'İmar planı uygulaması baz bedel',
        detail: `${formatNumTr(m2)} m² · A sabiti: ${formatTL(A)}${floorApplied ? ` (alt sınır ${formatTL(minFloor)})` : ''} · ${sub.label}`,
        amount: round2(amount),
      });

      // f) Yenilenebilir enerji (HES/RES/GES)
      if (
        inputs.pozIRenewable &&
        (inputs.pozISubType === 'a' || inputs.pozISubType === 'b' || inputs.pozISubType === 'd') &&
        m2 >= 100_000
      ) {
        const renMult = m2 >= 500_000 ? 0.5 : 0.35;
        const delta = round2(amount * (renMult - 1));
        amount = round2(amount * renMult);
        tariffItems.push({
          label: `Yenilenebilir enerji alanı indirimi (×${renMult.toFixed(2).replace('.', ',')})`,
          detail: m2 >= 500_000 ? '500.000 m² ve üzeri (×0,50)' : '100.000–500.000 m² arası (×0,35)',
          amount: delta,
        });
      }

      // Büyük parsel indirimi (geri dönüşüm hariç)
      if (inputs.pozISubType !== 'ei' && inputs.pozISubType !== 'eii') {
        const a1 = Math.max(0, Math.min(m2, inputs.pozIArea2001to5000 || 0));
        const a2 = Math.max(0, Math.min(m2 - a1, inputs.pozIAreaOver5000 || 0));
        if (a1 > 0 || a2 > 0) {
          const disc1 = amount * (a1 / m2) * 0.25; // pay × 0.75 → %25 indirim
          const disc2 = amount * (a2 / m2) * 0.5; // pay × 0.50 → %50 indirim
          const totalDisc = round2(disc1 + disc2);
          if (totalDisc > 0) {
            amount = round2(amount - totalDisc);
            tariffItems.push({
              label: 'Büyük parsel yüzölçümü indirimi',
              detail: '2001–5000 m² (×0,75) · 5001+ m² (×0,50)',
              amount: -totalDisc,
            });
          }
        }
      }

      rawSubtotal = amount;
      notes.push(`A sabiti (${provinceData.name}): ${formatTL(A)}.`);
      notes.push('18. madde uygulamalarında düzenleme sınırı alanı; 15. ve 16. maddelerde uygulamaya giren alan toplamı esas alınır.');
      break;
    }

    case 'IIa': {
      const m2 = Math.max(0, inputs.areaM2 || 0);
      if (m2 <= 0) return zeroResult();
      const ha = m2 / 10000;
      let base = 0;
      let extraArea = 0;
      if (ha <= 1) {
        base = p(67500);
      } else if (ha <= 2) {
        base = p(90000);
      } else {
        base = p(90000);
        extraArea += addTieredStep(ha, 2, 10, 1, p(6725), rule);
        extraArea += addTieredStep(ha, 10, 50, 1, p(4785), rule);
        extraArea += addTieredStep(ha, 50, 100, 1, p(2295), rule);
        extraArea += addTieredStep(ha, 100, Infinity, 1, p(1480), rule);
      }
      tariffItems.push({
        label: 'İmar planı dışında ifraz (taban)',
        detail: ha <= 1 ? '0–1 ha arası' : '1–2 ha taban ücreti',
        amount: round2(base),
      });
      if (extraArea > 0) {
        tariffItems.push({
          label: '2 ha sonrası alan artışı',
          detail: `${formatNumTr(ha, 2)} ha için kademeli hektar bedeli`,
          amount: round2(extraArea),
        });
      }
      const resulting = Math.max(0, Math.floor(inputs.resultingParcelCount || 0));
      const extraParcels = resulting > 2 ? (resulting - 2) * p(13040) : 0;
      if (extraParcels > 0) {
        tariffItems.push({
          label: `İkiden fazla oluşan parsel (${resulting - 2} adet)`,
          detail: `Her parsel için ${formatTL(p(13040))}`,
          amount: round2(extraParcels),
        });
      }
      const merged = Math.max(0, Math.floor(inputs.mergedParcelCount || 0));
      let mergeFee = 0;
      if (merged >= 2) {
        mergeFee = p(18690) + (merged - 2) * p(2015);
        tariffItems.push({
          label: `İfraz öncesi birleştirme — II b (${merged} parsel)`,
          detail: `İlk 2 parsel ${formatTL(p(18690))}, fazla her parsel ${formatTL(p(2015))}`,
          amount: round2(mergeFee),
        });
      }
      rawSubtotal = base + extraArea + extraParcels + mergeFee;
      break;
    }

    case 'IIc': {
      const m2 = Math.max(0, inputs.areaM2 || 0);
      if (m2 <= 0) return zeroResult();
      const ha = m2 / 10000;
      const base = p(90000);
      const extraHa = ha > 2 ? stepUnits(ha - 2, 1, rule) * p(6725) : 0;
      tariffItems.push({ label: 'Hazine taşınmazından ifraz (0–2 ha)', amount: round2(base) });
      if (extraHa > 0) {
        tariffItems.push({
          label: '2 ha sonrası her hektar için',
          detail: `${formatNumTr(ha - 2, 2)} ha × ${formatTL(p(6725))}`,
          amount: round2(extraHa),
        });
      }
      const resulting = Math.max(0, Math.floor(inputs.resultingParcelCount || 0));
      const extraParcels = resulting > 2 ? (resulting - 2) * p(13040) : 0;
      if (extraParcels > 0) {
        tariffItems.push({
          label: `İkiden fazla oluşan parsel (${resulting - 2} adet)`,
          detail: `Her parsel için ${formatTL(p(13040))}`,
          amount: round2(extraParcels),
        });
      }
      rawSubtotal = base + extraHa + extraParcels;
      notes.push('Hazinenin devredeceği yüz ölçümü üzerinden hesaplama yapılır.');
      break;
    }

    case 'IIIa':
    case 'IIIb': {
      const count = Math.max(0, Math.floor(inputs.parcelCount || 0));
      if (count <= 0) return zeroResult();
      const base2 = poz.id === 'IIIa' ? p(22170) : p(19085);
      const extraEach = poz.id === 'IIIa' ? p(2960) : p(2015);
      const extraCount = Math.max(0, count - 2);
      const extraFee = extraCount * extraEach;
      tariffItems.push({
        label: poz.id === 'IIIa' ? 'İmar planı içinde birleştirme (2 parsel)' : 'İmar alanı dışında birleştirme (2 parsel)',
        amount: round2(base2),
      });
      if (extraFee > 0) {
        tariffItems.push({
          label: `Fazla parsel (${extraCount} adet)`,
          detail: `${extraCount} × ${formatTL(extraEach)}`,
          amount: round2(extraFee),
        });
      }
      rawSubtotal = base2 + extraFee;
      break;
    }

    case 'IV': {
      const count = Math.max(0, Math.floor(inputs.parcelCount || 0));
      if (count <= 0) return zeroResult();
      const base1 = p(59015);
      const extraCount = Math.max(0, count - 1);
      const extraFee = extraCount * p(3500);
      tariffItems.push({ label: 'İhdas yoluyla parsel oluşturma (1 parsel)', amount: round2(base1) });
      if (extraFee > 0) {
        tariffItems.push({
          label: `Aynı adada fazla parsel (${extraCount} adet)`,
          detail: `${extraCount} × ${formatTL(p(3500))}`,
          amount: round2(extraFee),
        });
      }
      rawSubtotal = base1 + extraFee;
      break;
    }

    case 'Va': {
      const area = Math.max(0, inputs.areaM2 || 0);
      if (area <= 0) return zeroResult();
      let base = 0;
      let extraArea = 0;
      if (area <= 100) base = p(33900);
      else if (area <= 150) base = p(39550);
      else if (area <= 250) base = p(49040);
      else {
        base = p(49040);
        extraArea += addTieredStep(area, 250, 1000, 100, p(5315), rule);
        extraArea += addTieredStep(area, 1000, 2000, 100, p(3330), rule);
        extraArea += addTieredStep(area, 2000, 5000, 100, p(1530), rule);
        extraArea += addTieredStep(area, 5000, Infinity, 100, p(390), rule);
      }

      tariffItems.push({
        label: 'Yapı aplikasyon projesi (taban alanı)',
        amount: round2(base),
      });
      if (extraArea > 0) {
        tariffItems.push({
          label: "250 m²'den sonraki taban alanı",
          detail: 'her 100 m² için kademeli artış',
          amount: round2(extraArea),
        });
      }

      const floors = Math.max(0, Math.floor(inputs.floorCount || 0));
      const floorFee = floors * p(3160);
      if (floorFee > 0) {
        tariffItems.push({
          label: `Kat bedeli (${floors} kat, bodrum dâhil)`,
          detail: `${floors} × ${formatTL(p(3160))}`,
          amount: round2(floorFee),
        });
      }

      const bCount = Math.max(0, Math.floor(inputs.buildingCount || 0));
      let multiBuildingFee = 0;
      if (bCount >= 2) {
        const tier1 = Math.min(bCount, 10) - 1; // 2..10
        const tier2 = Math.max(0, Math.min(bCount, 20) - 10); // 11..20
        const tier3 = Math.max(0, Math.min(bCount, 30) - 20); // 21..30
        const tier4 = Math.max(0, bCount - 30); // 31+
        multiBuildingFee =
          tier1 * p(11015) + tier2 * p(7225) + tier3 * p(5560) + tier4 * p(4545);
        tariffItems.push({
          label: `Aynı parselde birden fazla yapı (${bCount} yapı)`,
          detail: 'Kademeli yapı başına ek bedel',
          amount: round2(multiBuildingFee),
        });
      }

      const poolArea = Math.max(0, inputs.poolAreaM2 || 0);
      let poolFee = 0;
      if (poolArea > 0) {
        poolFee =
          addTieredStep(poolArea, 0, 1000, 100, p(1265), rule) +
          addTieredStep(poolArea, 1000, Infinity, 100, p(360), rule);
        tariffItems.push({
          label: `Havuz taban alanı (${formatNumTr(poolArea)} m²)`,
          detail: '0–1000 m² her 100 m² · 1000 m² sonrası',
          amount: round2(poolFee),
        });
      }

      const wallArea = Math.max(0, inputs.retainingWallAreaM2 || 0);
      let wallFee = 0;
      if (wallArea > 0) {
        wallFee =
          addTieredStep(wallArea, 0, 1000, 100, p(1265), rule) +
          addTieredStep(wallArea, 1000, Infinity, 100, p(360), rule);
        tariffItems.push({
          label: `İstinat duvarı yüzey alanı (${formatNumTr(wallArea)} m²)`,
          detail: '0–1000 m² her 100 m² · 1000 m² sonrası',
          amount: round2(wallFee),
        });
      }

      rawSubtotal = base + extraArea + floorFee + multiBuildingFee + poolFee + wallFee;
      if (inputs.katIlavesiRuhsat) {
        const discount = round2(rawSubtotal * -0.3);
        tariffItems.push({
          label: 'Kat ilavesiyle ruhsat indirimi (%70 uygulanır)',
          detail: 'Genel Hükümler Madde 10',
          amount: discount,
        });
        rawSubtotal = round2(rawSubtotal * 0.7);
      }
      notes.push(
        'Aynı parselde birden fazla yapı varsa taban alanı olarak yapıların taban alanlarının ortalamasını, kat sayısı olarak katların toplamını girin.'
      );
      break;
    }

    case 'Vb': {
      const area = Math.max(0, inputs.areaM2 || 0);
      if (area <= 0) return zeroResult();
      let base = 0;
      if (area <= 500) base = p(9480);
      else if (area <= 1500) base = p(10430);
      else if (area <= 2500) base = p(11380);
      else if (area <= 3500) base = p(12320);
      else if (area <= 5000) base = p(13275);
      else base = p(14225);

      tariffItems.push({
        label: '3B sayısal yapı modeli (toplam inşaat alanı)',
        detail: `${formatNumTr(area)} m²`,
        amount: round2(base),
      });

      const units = Math.max(0, Math.floor(inputs.independentUnitCount || 0));
      let unitsFee = 0;
      if (units >= 2) {
        const t1 = Math.min(units, 10) - 1; // 2..10
        const t2 = Math.max(0, Math.min(units, 25) - 10); // 11..25
        const t3 = Math.max(0, Math.min(units, 40) - 25); // 26..40
        const t4 = Math.max(0, Math.min(units, 60) - 40); // 41..60
        const t5 = Math.max(0, units - 60); // 61+
        unitsFee = t1 * p(625) + t2 * p(550) + t3 * p(465) + t4 * p(390) + t5 * p(310);
        tariffItems.push({
          label: `Bağımsız bölüm bedeli (${units} bağımsız bölüm)`,
          detail: '2. bağımsız bölümden itibaren kademeli',
          amount: round2(unitsFee),
        });
      }
      rawSubtotal = base + unitsFee;
      if (inputs.katIlavesiRuhsat) {
        const discount = round2(rawSubtotal * -0.3);
        tariffItems.push({ label: 'Kat ilavesiyle ruhsat (%70)', amount: discount });
        rawSubtotal = round2(rawSubtotal * 0.7);
      }
      break;
    }

    case 'VI': {
      const area = Math.max(0, inputs.areaM2 || 0);
      if (area <= 0) return zeroResult();
      let base = 0;
      let extraArea = 0;
      if (area <= 100) base = p(12305);
      else if (area <= 200) base = p(14790);
      else if (area <= 300) base = p(17065);
      else {
        base = p(17065);
        extraArea += addTieredStep(area, 300, 750, 100, p(2010), rule);
        extraArea += addTieredStep(area, 750, 1500, 100, p(1310), rule);
        extraArea += addTieredStep(area, 1500, 3000, 100, p(700), rule);
        extraArea += addTieredStep(area, 3000, 5000, 100, p(375), rule);
        extraArea += addTieredStep(area, 5000, Infinity, 100, p(235), rule);
      }
      tariffItems.push({ label: 'Fenni mesuliyet (yapı taban alanı)', amount: round2(base) });
      if (extraArea > 0) {
        tariffItems.push({
          label: "300 m²'den sonraki taban alanı",
          detail: 'her 100 m² için kademeli artış',
          amount: round2(extraArea),
        });
      }
      const floors = Math.max(0, Math.floor(inputs.floorCount || 0));
      const floorFee = floors * p(1475);
      if (floorFee > 0) {
        tariffItems.push({
          label: `Kat bedeli (${floors} kat, bodrum dâhil)`,
          detail: `${floors} × ${formatTL(p(1475))}`,
          amount: round2(floorFee),
        });
      }
      const kanalFee = inputs.kanalKotu ? p(7135) : 0;
      if (kanalFee > 0) {
        tariffItems.push({ label: 'Kanal kotu ilavesi', amount: round2(kanalFee) });
      }
      rawSubtotal = base + extraArea + floorFee + kanalFee;
      if (inputs.katIlavesiRuhsat) {
        const discount = round2(rawSubtotal * -0.3);
        tariffItems.push({ label: 'Kat ilavesiyle ruhsat (%70)', amount: discount });
        rawSubtotal = round2(rawSubtotal * 0.7);
      }
      notes.push('Aynı parselde birden fazla yapı var ise yapıların taban alanlarının toplamı ve katlarının toplamı girilir.');
      break;
    }

    case 'VIIa':
    case 'VIIc':
    case 'VIId': {
      const m2 = Math.max(0, inputs.areaM2 || 0);
      if (m2 <= 0) return zeroResult();
      const ha = m2 / 10000;
      const base = poz.id === 'VIIa' ? p(212680) : poz.id === 'VIIc' ? p(188190) : p(107205);
      const perHa = poz.id === 'VIIa' ? p(28250) : p(19310);
      const extraHa = ha > 1 ? stepUnits(ha - 1, 1, rule) * perHa : 0;
      tariffItems.push({ label: `${poz.title} (0–1 ha)`, amount: round2(base) });
      if (extraHa > 0) {
        tariffItems.push({
          label: '1 ha sonrası fazla alan',
          detail: `${formatNumTr(ha - 1, 2)} ha × ${formatTL(perHa)}`,
          amount: round2(extraHa),
        });
      }
      rawSubtotal = base + extraHa;
      if (poz.id === 'VIIa') {
        notes.push('Bu pozdaki ücretler az dalgalı ve ağaçsız gayrimeskûn arazi koşullarına göre belirlenmiştir.');
      }
      break;
    }

    case 'VIIb': {
      const km = Math.max(0, inputs.lengthM || 0);
      if (km <= 0) return zeroResult();
      const base = p(295060);
      const extraKm = km > 1 ? stepUnits(km - 1, 1, rule) * p(196695) : 0;
      tariffItems.push({ label: 'Güzergâh hâlihazır haritası (0–1 km)', amount: round2(base) });
      if (extraKm > 0) {
        tariffItems.push({
          label: '1 km sonrası güzergâh',
          detail: `${formatNumTr(km - 1, 2)} km × ${formatTL(p(196695))}`,
          amount: round2(extraKm),
        });
      }
      rawSubtotal = base + extraKm;
      notes.push('Sağa 100 m, sola 100 m olacak şekilde 200 m genişlikli güzergâh için belirlenmiştir.');
      break;
    }

    case 'VIII': {
      const area = Math.max(0, inputs.areaM2 || 0);
      if (area <= 0) return zeroResult();
      let base = 0;
      let extra = 0;
      if (area <= 500) base = p(18970);
      else if (area <= 1000) base = p(22125);
      else if (area <= 2000) base = p(25290);
      else {
        base = p(25290);
        extra = stepUnits(area - 2000, 500, rule) * p(635);
      }
      tariffItems.push({ label: 'Hafriyat yönetim projesi (çalışma alanı)', amount: round2(base) });
      if (extra > 0) {
        tariffItems.push({
          label: "2000 m²'den sonraki alan (her 500 m²)",
          amount: round2(extra),
        });
      }
      const extraBuildings = Math.max(0, Math.floor((inputs.buildingCount || 1) - 1));
      const bFee = extraBuildings * p(6270);
      if (bFee > 0) {
        tariffItems.push({
          label: `Birden fazla yapı (${extraBuildings} ilave yapı)`,
          detail: `${extraBuildings} × ${formatTL(p(6270))}`,
          amount: round2(bFee),
        });
      }
      rawSubtotal = base + extra + bFee;
      break;
    }

    case 'IX': {
      const area = Math.max(0, inputs.areaM2 || 0);
      if (area <= 0) return zeroResult();
      let base = 0;
      let extra = 0;
      if (area <= 1000) base = p(25290);
      else if (area <= 2000) base = p(27815);
      else {
        base = p(27815);
        extra = stepUnits(area - 2000, 500, rule) * p(725);
      }
      const plankoteTotal = base + extra;
      tariffItems.push({ label: 'Plankote yapımı (taban)', amount: round2(base) });
      if (extra > 0) {
        tariffItems.push({ label: "2000 m²'den sonraki alan (her 500 m²)", amount: round2(extra) });
      }
      let kubaj = 0;
      if (inputs.includeKubaj) {
        kubaj = round2(plankoteTotal * 0.25);
        tariffItems.push({ label: 'Kübaj hesabı (+%25)', amount: kubaj });
      }
      rawSubtotal = plankoteTotal + kubaj;
      break;
    }

    case 'Xa': {
      const km = Math.max(0, inputs.lengthM || 0);
      if (km <= 0) return zeroResult();
      const base = p(279675);
      const extraKm = km > 1 ? stepUnits(km - 1, 1, rule) * p(107165) : 0;
      tariffItems.push({ label: 'Kamulaştırma / irtifak — güzergâh (0–1 km)', amount: round2(base) });
      if (extraKm > 0) {
        tariffItems.push({
          label: '1 km sonrası güzergâh',
          detail: `${formatNumTr(km - 1, 2)} km × ${formatTL(p(107165))}`,
          amount: round2(extraKm),
        });
      }
      rawSubtotal = base + extraKm;
      break;
    }

    case 'Xb': {
      const m2 = Math.max(0, inputs.areaM2 || 0);
      if (m2 <= 0) return zeroResult();
      const ha = m2 / 10000;
      const base = p(91490);
      const extraHa = ha > 1 ? stepUnits(ha - 1, 1, rule) * p(15255) : 0;
      const extraParcels = Math.max(0, Math.floor((inputs.parcelCount || 1) - 1));
      const pFee = extraParcels * p(10170);
      tariffItems.push({ label: 'Kamulaştırma / irtifak — parsel bazında (0–1 ha)', amount: round2(base) });
      if (extraHa > 0) {
        tariffItems.push({
          label: '1 ha sonrası fazla alan',
          detail: `${formatNumTr(ha - 1, 2)} ha × ${formatTL(p(15255))}`,
          amount: round2(extraHa),
        });
      }
      if (pFee > 0) {
        tariffItems.push({
          label: `Fazla parsel (${extraParcels} adet)`,
          detail: `${extraParcels} × ${formatTL(p(10170))}`,
          amount: round2(pFee),
        });
      }
      rawSubtotal = base + extraHa + pFee;
      break;
    }

    case 'XI': {
      const m2 = Math.max(0, inputs.areaM2 || 0);
      if (m2 <= 0) return zeroResult();
      const ha = m2 / 10000;
      const basePart = p(25360) + Math.min(m2, 20000) * (3.15 * pf);
      tariffItems.push({
        label: 'Sınırlandırma haritası (0–2 ha)',
        detail: `${formatTL(p(25360))} + ${formatNumTr(Math.min(m2, 20000))} m² × ${(3.15 * pf).toFixed(2).replace('.', ',')} TL`,
        amount: round2(basePart),
      });
      let extraHa = 0;
      if (ha > 2) {
        extraHa += addTieredStep(ha, 2, 10, 1, p(11290), rule);
        extraHa += addTieredStep(ha, 10, Infinity, 1, p(6320), rule);
        tariffItems.push({
          label: '2 ha sonrası fazla alan',
          detail: '2–10 ha · 10 ha sonrası kademeli',
          amount: round2(extraHa),
        });
      }
      rawSubtotal = basePart + extraHa;
      break;
    }

    case 'XIIa': {
      const pts = Math.max(0, Math.floor(inputs.pointCount || 0));
      if (pts <= 0) return zeroResult();
      const base = p(17425);
      let extra = 0;
      if (pts > 10) {
        extra += Math.min(pts - 10, 40) * p(615);
        if (pts > 50) extra += Math.min(pts - 50, 50) * p(345);
        if (pts > 100) extra += (pts - 100) * p(195);
      }
      tariffItems.push({ label: 'Konum belirleme (1–10 nokta)', amount: round2(base) });
      if (extra > 0) {
        tariffItems.push({
          label: `10 noktadan sonraki noktalar (${pts - 10} nokta)`,
          detail: 'Kademeli nokta bedeli',
          amount: round2(extra),
        });
      }
      rawSubtotal = base + extra;
      break;
    }

    case 'XIIb': {
      const count = Math.max(0, Math.floor(inputs.parcelCount || 0));
      if (count <= 0) return zeroResult();
      const total = count * p(62910);
      tariffItems.push({
        label: `İşletmelerin tabela tespiti (${count} parsel)`,
        detail: `${count} × ${formatTL(p(62910))}`,
        amount: round2(total),
      });
      rawSubtotal = total;
      break;
    }

    case 'XIIc': {
      const count = Math.max(0, Math.floor(inputs.parcelCount || 0));
      if (count <= 0) return zeroResult();
      const base = p(14940);
      const extraCount = Math.max(0, count - 1);
      const extra = extraCount * p(5985);
      tariffItems.push({ label: 'Sayısal ortamda yerleşim planı (1 parsel)', amount: round2(base) });
      if (extra > 0) {
        tariffItems.push({
          label: `Fazla parsel (${extraCount} adet)`,
          detail: `${extraCount} × ${formatTL(p(5985))}`,
          amount: round2(extra),
        });
      }
      rawSubtotal = base + extra;
      notes.push('Yalnızca büro çalışması içeren, arazide aplikasyon içermeyen uydu görüntüsü ve çıktı hazırlanması işidir.');
      break;
    }

    case 'XIII': {
      const area = Math.max(0, inputs.areaM2 || 0);
      if (area <= 0) return zeroResult();
      const base = p(17345);
      let extraArea = 0;
      if (area > 500) {
        extraArea += addTieredStep(area, 500, 1000, 100, p(1130), rule);
        extraArea += addTieredStep(area, 1000, 2500, 100, p(755), rule);
        extraArea += addTieredStep(area, 2500, 10000, 100, p(305), rule);
        extraArea += addTieredStep(area, 10000, Infinity, 1000, p(165), rule);
      }
      tariffItems.push({ label: 'Vaziyet + bağımsız bölüm planı (0–500 m²)', amount: round2(base) });
      if (extraArea > 0) {
        tariffItems.push({ label: "500 m²'den sonraki parsel alanı", amount: round2(extraArea) });
      }
      const extraB = Math.max(0, Math.floor((inputs.buildingCount || 1) - 1));
      const bFee = extraB * p(5645);
      if (bFee > 0) {
        tariffItems.push({ label: `Aynı parselde fazla yapı (${extraB} adet)`, amount: round2(bFee) });
      }
      const floors = Math.max(0, Math.floor(inputs.floorCount || 0));
      const fFee = floors * p(855);
      if (fFee > 0) {
        tariffItems.push({ label: `Yapı kat bedeli (${floors} kat)`, amount: round2(fFee) });
      }
      const units = Math.max(0, Math.floor(inputs.independentUnitCount || 0));
      const uFee = units * p(525);
      if (uFee > 0) {
        tariffItems.push({ label: `Bağımsız bölüm bedeli (${units} adet)`, amount: round2(uFee) });
      }
      rawSubtotal = base + extraArea + bFee + fFee + uFee;
      break;
    }

    case 'XIV': {
      const area = Math.max(0, inputs.areaM2 || 0);
      if (area <= 0) return zeroResult();
      const base = p(13985);
      let extraArea = 0;
      if (area > 500) {
        extraArea += addTieredStep(area, 500, 1000, 100, p(800), rule);
        extraArea += addTieredStep(area, 1000, 2500, 100, p(545), rule);
        extraArea += addTieredStep(area, 2500, Infinity, 1000, p(205), rule);
      }
      tariffItems.push({ label: 'Röperli kroki (0–500 m²)', amount: round2(base) });
      if (extraArea > 0) {
        tariffItems.push({ label: "500 m²'den sonraki parsel alanı", amount: round2(extraArea) });
      }
      const extraB = Math.max(0, Math.floor((inputs.buildingCount || 1) - 1));
      const bFee = extraB * p(3765);
      if (bFee > 0) {
        tariffItems.push({ label: `Aynı parselde fazla yapı (${extraB} adet)`, amount: round2(bFee) });
      }
      rawSubtotal = base + extraArea + bFee;
      break;
    }

    case 'XV': {
      const dist = Math.max(0, inputs.lengthM || 0);
      if (dist <= 0) return zeroResult();
      let base = 0;
      let extra = 0;
      if (dist <= 200) base = p(21525);
      else if (dist <= 1000) base = p(32465);
      else {
        base = p(32465);
        extra = stepUnits(dist - 1000, 100, rule) * p(2145);
      }
      tariffItems.push({ label: 'Yol profili belirlenmesi (taban)', amount: round2(base) });
      if (extra > 0) {
        tariffItems.push({ label: '1000 m üzeri mesafe (her 100 m)', amount: round2(extra) });
      }
      rawSubtotal = base + extra;
      break;
    }

    case 'XVIa': {
      const bCount = Math.max(0, Math.floor(inputs.buildingCount || 0));
      if (bCount <= 0) return zeroResult();
      const total = bCount * p(5890);
      tariffItems.push({
        label: `Yapı kayıt belgesi ölçüm ve danışmanlık (${bCount} bina)`,
        detail: `${bCount} × ${formatTL(p(5890))}`,
        amount: round2(total),
      });
      rawSubtotal = total;
      notes.push('Bu mühendislik hizmet kaleminde yöresel katsayılar uygulanmaz. Tip 4 sözleşme kullanılır.');
      break;
    }

    case 'XVIb': {
      const area = Math.max(0, inputs.areaM2 || 0);
      if (area <= 0) return zeroResult();
      const bCount = Math.max(1, Math.floor(inputs.buildingCount || 1));
      const base = p(13905);
      const extraM2 = Math.max(0, area - 100) * (27.8 * pf);
      const perBuilding = base + extraM2;
      const total = perBuilding * bCount;
      tariffItems.push({
        label: bCount > 1 ? `Zemin tespit tutanağı (${bCount} bina)` : 'Zemin tespit tutanağı (0–100 m²)',
        amount: round2(base * bCount),
      });
      if (extraM2 > 0) {
        tariffItems.push({
          label: "100 m²'den sonraki her 1 m²",
          detail: `${formatNumTr(area - 100)} m² × ${(27.8 * pf).toFixed(2).replace('.', ',')} TL${bCount > 1 ? ` × ${bCount} bina` : ''}`,
          amount: round2(extraM2 * bCount),
        });
      }
      rawSubtotal = total;
      notes.push('Bu kalemde yöresel katsayılar uygulanmaz. Birden fazla bina halinde her bina ayrı hesaplanarak toplanır.');
      break;
    }

    case 'XVIIa': {
      const hrs = Math.max(0, inputs.hours || 0);
      if (hrs <= 0) return zeroResult();
      const base = p(10825);
      const extraHrs = hrs > 1 ? stepUnits(hrs - 1, 1, rule) * p(5375) : 0;
      tariffItems.push({ label: 'Büroda sözlü danışma (ilk 1 saat)', amount: round2(base) });
      if (extraHrs > 0) {
        tariffItems.push({
          label: 'Takip eden saatler',
          detail: `${formatNumTr(hrs - 1, 2)} saat × ${formatTL(p(5375))}`,
          amount: round2(extraHrs),
        });
      }
      rawSubtotal = base + extraHrs;
      break;
    }

    case 'XVIIb': {
      const refAmount = Math.max(0, inputs.referenceProjectAmount || 0);
      if (refAmount <= 0) return zeroResult();
      const total = round2(refAmount * 0.3);
      tariffItems.push({
        label: 'SHKMMH kontrolü / müşavirliği (%30)',
        detail: `${formatTL(refAmount)} × %30`,
        amount: total,
      });
      rawSubtotal = total;
      notes.push('Tip sözleşme proje bedelinin %30\'u olarak uygulanır. Yöresel katsayı uygulanmaz.');
      break;
    }

    case 'XVIII': {
      const meskun = Math.max(0, inputs.ihaMeskunHa || 0);
      const gayri = Math.max(0, inputs.ihaGayrimeskunHa || 0);
      const totalHa = meskun + gayri;
      if (totalHa <= 0) return zeroResult();
      const extraHa = totalHa > 2 ? stepUnits(totalHa - 2, 1, rule) : 0;
      const meskunRatio = meskun / totalHa;
      const meskunMultiplier = 1 - meskunRatio + meskunRatio * 1.5; // (gayri/tot)*1 + (meskun/tot)*1.5

      const stages: IhaStage[] = ['a'];
      if (inputs.ihaStage === 'b' || inputs.ihaStage === 'c' || inputs.ihaStage === 'd') stages.push('b');
      if (inputs.ihaStage === 'c' || inputs.ihaStage === 'd') stages.push('c');
      if (inputs.ihaStage === 'd') stages.push('d');

      const stageDefs: Record<IhaStage, { label: string; base: number; perHa: number; canSpecial: boolean }> = {
        a: { label: 'a) Hava fotoğrafı alımı', base: p(45155), perHa: p(735), canSpecial: true },
        b: { label: 'b) Ortofoto, DSM ve Nokta Bulutu', base: p(56445), perHa: p(735), canSpecial: true },
        c: { label: 'c) Sayısal Arazi Modeli (DTM)', base: p(67735), perHa: p(735), canSpecial: false },
        d: { label: 'd) Fotogrametrik Sayısal Hâlihazır Harita', base: p(67735), perHa: p(1075), canSpecial: false },
      };

      let sum = 0;
      for (const st of stages) {
        const def = stageDefs[st];
        let val = (def.base + extraHa * def.perHa) * meskunMultiplier;
        if (inputs.ihaSpecialPurpose && def.canSpecial) {
          val *= 1.2;
        }
        const rounded = round2(val);
        sum += rounded;
        tariffItems.push({
          label: def.label,
          detail:
            (meskun > 0 ? `Meskûn payı ×1,50` : 'Tamamı gayrimeskûn') +
            (inputs.ihaSpecialPurpose && def.canSpecial ? ' · TrueOrto/Termal ×1,20' : ''),
          amount: rounded,
        });
      }
      rawSubtotal = sum;
      notes.push('İHA iş kalemleri ardışıktır; üst aşama seçildiğinde önceki zorunlu alt pozlar toplama eklenir.');
      break;
    }

    case 'XIX': {
      const area = Math.max(0, inputs.areaM2 || 0);
      if (area <= 0) return zeroResult();
      let base = 0;
      let extra = 0;
      if (area <= 250) base = p(9065);
      else if (area <= 500) base = p(13410);
      else if (area <= 1000) base = p(18130);
      else {
        base = p(18130);
        extra = stepUnits(area - 1000, 250, rule) * p(3545);
      }
      tariffItems.push({ label: 'Otopark kullanım irtifak planı (taban)', amount: round2(base) });
      if (extra > 0) {
        tariffItems.push({ label: "1000 m²'den büyük alan (her 250 m²)", amount: round2(extra) });
      }
      rawSubtotal = base + extra;
      break;
    }

    case 'XX': {
      const m2 = Math.max(0, inputs.areaM2 || 0);
      if (m2 <= 0) return zeroResult();
      const ha = m2 / 10000;
      const aFee = p(282215) + (ha > 1 ? stepUnits(ha - 1, 1, rule) * p(56445) : 0);
      tariffItems.push({
        label: 'a) Batimetrik ölçme, nokta bulutu ve yüzey modeli',
        detail: `${formatNumTr(ha, 2)} ha`,
        amount: round2(aFee),
      });
      let bFee = 0;
      if (inputs.includeVectorMap) {
        bFee = round2(aFee * 0.2);
        tariffItems.push({ label: 'b) Vektör hâlihazır harita (a × 0,20)', amount: bFee });
      }
      rawSubtotal = aFee + bFee;
      notes.push('0–30 m derinliğe sahip sular için geçerli en az ücretlerdir.');
      break;
    }

    case 'XXI': {
      const val = Math.max(0, inputs.areaM2 || 0);
      if (val <= 0) return zeroResult();
      if (inputs.lidarKind === 'hava') {
        const ha = val / 10000;
        const ai =
          p(226000) +
          addTieredStep(ha, 2, 100, 1, p(5650), rule) +
          addTieredStep(ha, 100, Infinity, 1, p(1695), rule);
        tariffItems.push({
          label: 'a-i) Hava LİDAR nokta bulutu ve DSM',
          detail: `${formatNumTr(ha, 2)} ha`,
          amount: round2(ai),
        });
        let total = ai;
        if (inputs.lidarIncludeDtm || inputs.lidarIncludeVector) {
          const aii = round2(ai * 0.2);
          tariffItems.push({ label: 'a-ii) Sınıflandırılmış DTM (ai × 0,20)', amount: aii });
          total += aii;
          if (inputs.lidarIncludeVector) {
            const aiii = round2(aii * 0.2);
            tariffItems.push({ label: 'a-iii) Vektör hâlihazır harita (aii × 0,20)', amount: aiii });
            total += aiii;
          }
        }
        rawSubtotal = total;
      } else {
        const isYersel = inputs.lidarKind === 'yersel';
        const base = isYersel ? p(112890) : p(62715);
        const per100 = isYersel ? p(12545) : p(6270);
        const part1 = base + (val > 200 ? stepUnits(val - 200, 100, rule) * per100 : 0);
        const mult = inputs.lidarHighAccuracy ? 1.2 : 1.0;
        const p1Final = round2(part1 * mult);
        tariffItems.push({
          label: isYersel ? 'b-i) Yersel LİDAR nokta bulutu ve mesh' : 'c-i) Mobil LİDAR nokta bulutu ve mesh',
          detail: `${formatNumTr(val)} m²${inputs.lidarHighAccuracy ? ' · Mutlak doğruluk ×1,20' : ''}`,
          amount: p1Final,
        });
        let total = p1Final;
        if (inputs.lidarIncludeVector) {
          const p2 = round2(p1Final * 0.2);
          tariffItems.push({ label: 'Vektör veri formatında harita (× 0,20)', amount: p2 });
          total += p2;
        }
        rawSubtotal = total;
      }
      break;
    }
  }

  // Apply Yöresel Katsayı
  const subtotalExclVat = round2(rawSubtotal * k);
  if (poz.appliesRegionalK && k !== 1.0) {
    const kDelta = round2(subtotalExclVat - rawSubtotal);
    tariffItems.push({
      label: `Yöresel katsayı farkı (${inputs.district}: ${k.toFixed(2).replace('.', ',')})`,
      detail: `${formatTL(rawSubtotal)} × ${k.toFixed(2).replace('.', ',')}`,
      amount: kDelta,
    });
  }

  const vatAmount = round2(subtotalExclVat * (vatRate / 100));
  const subtotalInclVat = round2(subtotalExclVat + vatAmount);

  // Diğer ücretler (harç ve giderler) — Video 00:26–00:27 & PDF sayfa 20 Madde 3
  const damgaVergisi = round2(subtotalExclVat * 0.00948);
  const contractFee = getContractFee(poz.contractType, pf);
  const denetimFee = 40.0;

  const otherItems: FeeBreakdownItem[] = [
    {
      label: 'Damga vergisi',
      detail: `${formatNumTr(subtotalExclVat, 2)} × binde 9,48`,
      amount: damgaVergisi,
    },
    {
      label: `${poz.contractType} sözleşme bedeli`,
      amount: contractFee,
    },
    {
      label: 'Mesleki faaliyet denetim bedeli',
      amount: denetimFee,
    },
  ];
  const otherTotal = round2(otherItems.reduce((s, x) => s + x.amount, 0));
  const grandTotal = round2(subtotalInclVat + otherTotal);

  if (poz.appliesRegionalK) {
    notes.push(`Yöresel katsayı (${inputs.district}): ${k.toFixed(2).replace('.', ',')}.`);
  }
  notes.push(
    rule === 'proportional'
      ? '"Her ... için eklenir" artışları orantılı hesaplandı.'
      : '"Her ... için eklenir" artışlarında başlanan birim tam sayıldı.'
  );
  notes.push('Ücrete KDV, harçlar, damga vergisi ve onay giderleri dâhil değildir.');
  notes.push(
    'Sözleşme ve denetim bedelleri Oda cetveli metninden (Tip 1/2/3: 960 TL, Tip 4: 660 TL, denetim: 40 TL), damga vergisi binde 9,48 olarak eklenmiştir. KDV bu kalemlere eklenmez.'
  );

  return {
    isZero: false,
    title: `${poz.code} — ${poz.title}`,
    locationLabel: `${inputs.district} / ${provinceData.name}`,
    tariffItems,
    subtotalExclVat,
    vatRate,
    vatAmount,
    subtotalInclVat,
    otherItems,
    otherTotal,
    grandTotal,
    notes,
    contractType: poz.contractType,
    regionalK: k,
    vatIncludedInTariff: false,
  };
}
