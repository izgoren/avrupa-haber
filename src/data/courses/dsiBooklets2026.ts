import { DSI_TOPICS } from './dsiNotes';

export type DsiBookletCategory = 'ortak-mevzuat' | 'dsi-mevzuati' | 'mali-ihale-idari';

export interface DsiBooklet2026 {
  id: string;
  order: number;
  code: string;
  title: string;
  shortTitle: string;
  category: DsiBookletCategory;
  categoryLabel: string;
  dataPath: string;
  sectionCount: number;
  sizeLabel: string;
  summary: string;
}

export const DSI_BOOKLET_CATEGORIES: { id: 'tumu' | DsiBookletCategory; label: string }[] = [
  { id: 'tumu', label: 'Tümü' },
  { id: 'ortak-mevzuat', label: 'Ortak Mevzuat' },
  { id: 'dsi-mevzuati', label: 'DSİ & Su Mevzuatı' },
  { id: 'mali-ihale-idari', label: 'Mali, İhale & İdari' },
];

export const DSI_BOOKLETS_2026: DsiBooklet2026[] = [
  {
    id: 'dsi-2026-01',
    order: 1,
    code: '1982 Anayasası',
    title: 'Türkiye Cumhuriyeti Anayasası',
    shortTitle: 'T.C. Anayasası',
    category: 'ortak-mevzuat',
    categoryLabel: 'Ortak Mevzuat',
    dataPath: '/data/dsi2026/dsi-2026-01.json',
    sectionCount: 205,
    sizeLabel: '216 KB',
    summary: 'Cumhuriyetin temel nitelikleri, temel hak ve ödevler, yasama, yürütme ve yargı organları.',
  },
  {
    id: 'dsi-2026-02',
    order: 2,
    code: '4 Sayılı CBK',
    title: '4 Sayılı Cumhurbaşkanlığı Kararnamesi (DSİ Onuncu Bölüm)',
    shortTitle: '4 Sayılı CBK',
    category: 'dsi-mevzuati',
    categoryLabel: 'DSİ & Su Mevzuatı',
    dataPath: '/data/dsi2026/dsi-2026-02.json',
    sectionCount: 16,
    sizeLabel: '18 KB',
    summary: 'Bakanlıklara bağlı, ilgili, ilişkili kurumlar ile DSİ Genel Müdürlüğü kuruluş, teşkilat ve görev hükümleri.',
  },
  {
    id: 'dsi-2026-03',
    order: 3,
    code: '657 s. DMK',
    title: '657 Sayılı Devlet Memurları Kanunu',
    shortTitle: '657 Devlet Memurları K.',
    category: 'ortak-mevzuat',
    categoryLabel: 'Ortak Mevzuat',
    dataPath: '/data/dsi2026/dsi-2026-03.json',
    sectionCount: 434,
    sizeLabel: '563 KB',
    summary: 'Memurların ödev ve sorumlulukları, hizmet sınıfları, atama, izin, disiplin ve mali hakları.',
  },
  {
    id: 'dsi-2026-04',
    order: 4,
    code: '4982 s. Kanun',
    title: '4982 Sayılı Bilgi Edinme Hakkı Kanunu',
    shortTitle: '4982 Bilgi Edinme K.',
    category: 'ortak-mevzuat',
    categoryLabel: 'Ortak Mevzuat',
    dataPath: '/data/dsi2026/dsi-2026-04.json',
    sectionCount: 34,
    sizeLabel: '21 KB',
    summary: 'Bilgi edinme başvurusu, 15/30 iş günlük cevap süreleri, itiraz ve gizlilik sınırları.',
  },
  {
    id: 'dsi-2026-05',
    order: 5,
    code: 'Resmî Yazışma Yön.',
    title: 'Resmî Yazışmalarda Uygulanacak Usul ve Esaslar Hakkında Yönetmelik',
    shortTitle: 'Resmî Yazışma Yönetmeliği',
    category: 'ortak-mevzuat',
    categoryLabel: 'Ortak Mevzuat',
    dataPath: '/data/dsi2026/dsi-2026-05.json',
    sectionCount: 41,
    sizeLabel: '49 KB',
    summary: 'EBYS, elektronik imza, belge bölümleri, sayı, konu, muhatap, imza, paraf ve gizlilik dereceleri.',
  },
  {
    id: 'dsi-2026-06',
    order: 6,
    code: 'İnkılap Tarihi',
    title: 'Atatürk İlke ve İnkılapları',
    shortTitle: 'Atatürk İlke ve İnkılapları',
    category: 'ortak-mevzuat',
    categoryLabel: 'Ortak Mevzuat',
    dataPath: '/data/dsi2026/dsi-2026-06.json',
    sectionCount: 68,
    sizeLabel: '100 KB',
    summary: 'Millî Mücadele, Cumhuriyetin ilanı, Atatürk ilkeleri ve siyasi, hukuki, toplumsal inkılaplar.',
  },
  {
    id: 'dsi-2026-07',
    order: 7,
    code: 'Mal Bildirimi Yön.',
    title: 'Mal Bildiriminde Bulunulması Hakkında Yönetmelik',
    shortTitle: 'Mal Bildirimi Yönetmeliği',
    category: 'ortak-mevzuat',
    categoryLabel: 'Ortak Mevzuat',
    dataPath: '/data/dsi2026/dsi-2026-07.json',
    sectionCount: 22,
    sizeLabel: '20 KB',
    summary: 'Mal bildirimine tabi kişiler, bildirim zamanı, ek bildirim, yenileme ve gizlilik hükümleri.',
  },
  {
    id: 'dsi-2026-08',
    order: 8,
    code: 'Disiplin Yön.',
    title: 'Devlet Memurları Disiplin Yönetmeliği',
    shortTitle: 'Devlet Memurları Disiplin Yön.',
    category: 'ortak-mevzuat',
    categoryLabel: 'Ortak Mevzuat',
    dataPath: '/data/dsi2026/dsi-2026-08.json',
    sectionCount: 47,
    sizeLabel: '37 KB',
    summary: 'Disiplin amirleri, disiplin kurulları, soruşturma usulü, savunma hakkı ve itiraz süreleri.',
  },
  {
    id: 'dsi-2026-09',
    order: 9,
    code: '6698 s. KVKK',
    title: '6698 Sayılı Kişisel Verilerin Korunması Kanunu',
    shortTitle: '6698 KVKK',
    category: 'ortak-mevzuat',
    categoryLabel: 'Ortak Mevzuat',
    dataPath: '/data/dsi2026/dsi-2026-09.json',
    sectionCount: 37,
    sizeLabel: '53 KB',
    summary: 'Kişisel verilerin işlenme şartları, açık rıza, veri sorumlusunun yükümlülükleri ve Kurul yetkileri.',
  },
  {
    id: 'dsi-2026-10',
    order: 10,
    code: 'Şikayet & Müracaat',
    title: 'Devlet Memurlarının Şikayet ve Müracaatları Hakkında Yönetmelik',
    shortTitle: 'Şikayet ve Müracaat Yön.',
    category: 'ortak-mevzuat',
    categoryLabel: 'Ortak Mevzuat',
    dataPath: '/data/dsi2026/dsi-2026-10.json',
    sectionCount: 18,
    sizeLabel: '9 KB',
    summary: 'Memurların müracaat ve şikayet usulü, silsile yolu, karar ve itiraz süreleri.',
  },
  {
    id: 'dsi-2026-11',
    order: 11,
    code: '6200 s. DSİ K.',
    title: '6200 Sayılı Devlet Su İşleri Genel Müdürlüğünce Yürütülen Hizmetler Hakkında Kanun',
    shortTitle: '6200 Sayılı DSİ Kanunu',
    category: 'dsi-mevzuati',
    categoryLabel: 'DSİ & Su Mevzuatı',
    dataPath: '/data/dsi2026/dsi-2026-11.json',
    sectionCount: 93,
    sizeLabel: '62 KB',
    summary: 'DSİ’nin görev ve yetkileri, arazi toplulaştırma, sulama tesislerinin işletme ve devir esasları.',
  },
  {
    id: 'dsi-2026-12',
    order: 12,
    code: 'Arazi Toplulaştırma',
    title: 'Arazi Toplulaştırması ve Tarla İçi Geliştirme Hizmetleri Uygulama Yönetmeliği',
    shortTitle: 'Arazi Toplulaştırma ve TİGH Yön.',
    category: 'dsi-mevzuati',
    categoryLabel: 'DSİ & Su Mevzuatı',
    dataPath: '/data/dsi2026/dsi-2026-12.json',
    sectionCount: 29,
    sizeLabel: '56 KB',
    summary: 'İsteğe bağlı ve zorunlu toplulaştırma, derecelendirme, askı/itiraz ve TİGH uygulama esasları.',
  },
  {
    id: 'dsi-2026-13',
    order: 13,
    code: '5018 s. KMYKK',
    title: '5018 Sayılı Kamu Mali Yönetimi ve Kontrol Kanunu',
    shortTitle: '5018 Kamu Mali Yönetimi K.',
    category: 'mali-ihale-idari',
    categoryLabel: 'Mali, İhale & İdari',
    dataPath: '/data/dsi2026/dsi-2026-13.json',
    sectionCount: 118,
    sizeLabel: '200 KB',
    summary: 'Kamu bütçesi, stratejik plan, harcama yetkilisi, gerçekleştirme görevlisi, iç kontrol ve iç denetim.',
  },
  {
    id: 'dsi-2026-14',
    order: 14,
    code: '167 s. YAS K.',
    title: '167 Sayılı Yeraltı Suları Hakkında Kanun',
    shortTitle: '167 Yeraltı Suları Kanunu',
    category: 'dsi-mevzuati',
    categoryLabel: 'DSİ & Su Mevzuatı',
    dataPath: '/data/dsi2026/dsi-2026-14.json',
    sectionCount: 26,
    sizeLabel: '18 KB',
    summary: 'Yeraltı sularının devlet mülkiyeti, arama-kullanma-ıslah belgeleri, işletme sahaları ve cezalar.',
  },
  {
    id: 'dsi-2026-15',
    order: 15,
    code: '6172 s. Kanun',
    title: '6172 Sayılı Sulama Birlikleri Kanunu',
    shortTitle: '6172 Sulama Birlikleri K.',
    category: 'dsi-mevzuati',
    categoryLabel: 'DSİ & Su Mevzuatı',
    dataPath: '/data/dsi2026/dsi-2026-15.json',
    sectionCount: 27,
    sizeLabel: '25 KB',
    summary: 'Sulama birliklerinin kuruluşu, organları, görevleri, su kullanım hizmet bedeli ve DSİ denetimi.',
  },
  {
    id: 'dsi-2026-16',
    order: 16,
    code: '4734 s. KİK',
    title: '4734 Sayılı Kamu İhale Kanunu',
    shortTitle: '4734 Kamu İhale Kanunu',
    category: 'mali-ihale-idari',
    categoryLabel: 'Mali, İhale & İdari',
    dataPath: '/data/dsi2026/dsi-2026-16.json',
    sectionCount: 108,
    sizeLabel: '227 KB',
    summary: 'İhale usulleri (açık, belli istekliler, pazarlık, doğrudan temin), komisyon, yasaklar ve şikayet.',
  },
  {
    id: 'dsi-2026-17',
    order: 17,
    code: '2942 s. Kanun',
    title: '2942 Sayılı Kamulaştırma Kanunu',
    shortTitle: '2942 Kamulaştırma Kanunu',
    category: 'dsi-mevzuati',
    categoryLabel: 'DSİ & Su Mevzuatı',
    dataPath: '/data/dsi2026/dsi-2026-17.json',
    sectionCount: 70,
    sizeLabel: '96 KB',
    summary: 'Kamu yararı kararı, satın alma usulü, bedel tespiti ve tescil, acele kamulaştırma ve geri alma hakkı.',
  },
  {
    id: 'dsi-2026-18',
    order: 18,
    code: '7201 s. Kanun',
    title: '7201 Sayılı Tebligat Kanunu',
    shortTitle: '7201 Tebligat Kanunu',
    category: 'mali-ihale-idari',
    categoryLabel: 'Mali, İhale & İdari',
    dataPath: '/data/dsi2026/dsi-2026-18.json',
    sectionCount: 72,
    sizeLabel: '45 KB',
    summary: 'Elektronik tebligat, bilinen adrese tebligat, muhtara teslim, ilanen tebligat ve usulsüz tebliğ.',
  },
  {
    id: 'dsi-2026-19',
    order: 19,
    code: '6245 s. Kanun',
    title: '6245 Sayılı Harcırah Kanunu',
    shortTitle: '6245 Harcırah Kanunu',
    category: 'mali-ihale-idari',
    categoryLabel: 'Mali, İhale & İdari',
    dataPath: '/data/dsi2026/dsi-2026-19.json',
    sectionCount: 76,
    sizeLabel: '97 KB',
    summary: 'Memuriyet mahalli, geçici ve sürekli görev yolluğu, gündelik, yol masrafı ve aile masrafı esasları.',
  },
  {
    id: 'dsi-2026-20',
    order: 20,
    code: 'Taşınır Mal Yön.',
    title: 'Taşınır Mal Yönetmeliği',
    shortTitle: 'Taşınır Mal Yönetmeliği',
    category: 'mali-ihale-idari',
    categoryLabel: 'Mali, İhale & İdari',
    dataPath: '/data/dsi2026/dsi-2026-20.json',
    sectionCount: 45,
    sizeLabel: '71 KB',
    summary: 'Taşınır kayıt ve kontrol yetkilileri, TİF, zimmet, sayım, hurdaya ayırma ve devir işlemleri.',
  },
  {
    id: 'dsi-2026-21',
    order: 21,
    code: 'DSİ 6183 Yetki Yön.',
    title:
      'DSİ Genel Müdürlüğünce 6183 Sayılı Amme Alacaklarının Tahsil Usulü Hakkında Kanuna Göre Kullanılacak Yetkilere İlişkin Yönetmelik',
    shortTitle: 'DSİ 6183 Tahsil Yetkileri Yön.',
    category: 'dsi-mevzuati',
    categoryLabel: 'DSİ & Su Mevzuatı',
    dataPath: '/data/dsi2026/dsi-2026-21.json',
    sectionCount: 32,
    sizeLabel: '20 KB',
    summary: 'DSİ alacaklarında teminat, ihtiyati haciz, ödeme emri, tecil, haciz ve satış komisyonu yetkileri.',
  },
  {
    id: 'dsi-2026-22',
    order: 22,
    code: 'DSİ Taşınmaz Yön.',
    title: 'DSİ Genel Müdürlüğüne Ait Taşınmaz Mal Satışı ve Kiraya Verilmesine Ait Yönetmelik',
    shortTitle: 'DSİ Taşınmaz Satış & Kira Yön.',
    category: 'dsi-mevzuati',
    categoryLabel: 'DSİ & Su Mevzuatı',
    dataPath: '/data/dsi2026/dsi-2026-22.json',
    sectionCount: 100,
    sizeLabel: '53 KB',
    summary: 'DSİ taşınmazlarının satış, kiralama, kıymet takdiri, ihale komisyonu ve sözleşme usulleri.',
  },
  {
    id: 'dsi-2026-23',
    order: 23,
    code: 'Kamu Etik Yön.',
    title: 'Kamu Görevlileri Etik Davranış İlkeleri Hakkında Yönetmelik',
    shortTitle: 'Kamu Görevlileri Etik Yön.',
    category: 'ortak-mevzuat',
    categoryLabel: 'Ortak Mevzuat',
    dataPath: '/data/dsi2026/dsi-2026-23.json',
    sectionCount: 45,
    sizeLabel: '36 KB',
    summary: 'Etik davranış ilkeleri, hediye alma yasağı, çıkar çatışması, etik sözleşme ve başvuru usulü.',
  },
  {
    id: 'dsi-2026-24',
    order: 24,
    code: 'Kamu Konutları Yön.',
    title: 'Kamu Konutları Yönetmeliği',
    shortTitle: 'Kamu Konutları Yönetmeliği',
    category: 'mali-ihale-idari',
    categoryLabel: 'Mali, İhale & İdari',
    dataPath: '/data/dsi2026/dsi-2026-24.json',
    sectionCount: 55,
    sizeLabel: '96 KB',
    summary: 'Görev, sıra, özel tahsisli ve hizmet tahsisli lojmanların tahsis, oturma süresi ve tahliye esasları.',
  },
  {
    id: 'dsi-2026-25',
    order: 25,
    code: 'Mevzuat Hazırlama',
    title: 'Mevzuat Hazırlama Usul ve Esasları Hakkında Yönetmelik',
    shortTitle: 'Mevzuat Hazırlama Yönetmeliği',
    category: 'mali-ihale-idari',
    categoryLabel: 'Mali, İhale & İdari',
    dataPath: '/data/dsi2026/dsi-2026-25.json',
    sectionCount: 151,
    sizeLabel: '71 KB',
    summary: 'Kanun, CBK ve yönetmelik taslaklarının hazırlanması, madde sistematiği ve Resmî Gazete yayımı.',
  },
  {
    id: 'dsi-2026-26',
    order: 26,
    code: 'Su Tahsisleri Yön.',
    title: 'Su Tahsisleri Hakkında Yönetmelik',
    shortTitle: 'Su Tahsisleri Yönetmeliği',
    category: 'dsi-mevzuati',
    categoryLabel: 'DSİ & Su Mevzuatı',
    dataPath: '/data/dsi2026/dsi-2026-26.json',
    sectionCount: 22,
    sizeLabel: '22 KB',
    summary: 'Su kullanım öncelik sırası, tahsis ilkeleri, tahsise konu edilemeyecek sular, denetim ve iptal.',
  },
  {
    id: 'dsi-2026-27',
    order: 27,
    code: 'Su Yapıları Denetim',
    title: 'Su Yapıları Denetim Hizmetleri Yönetmeliği',
    shortTitle: 'Su Yapıları Denetim Yön.',
    category: 'dsi-mevzuati',
    categoryLabel: 'DSİ & Su Mevzuatı',
    dataPath: '/data/dsi2026/dsi-2026-27.json',
    sectionCount: 35,
    sizeLabel: '57 KB',
    summary: 'Yetkili denetim firmaları, su yapılarının proje ve inşaat denetimi, yetki belgesi ve yaptırımlar.',
  },
  {
    id: 'dsi-2026-28',
    order: 28,
    code: '3071 s. Dilekçe K.',
    title: '3071 Sayılı Dilekçe Hakkının Kullanılmasına Dair Kanun',
    shortTitle: '3071 Dilekçe Hakkı Kanunu',
    category: 'ortak-mevzuat',
    categoryLabel: 'Ortak Mevzuat',
    dataPath: '/data/dsi2026/dsi-2026-28.json',
    sectionCount: 13,
    sizeLabel: '5 KB',
    summary: 'Dilekçede bulunması gereken şartlar, incelenemeyecek dilekçeler, 30 günlük cevap süresi ve TBMM komisyonu.',
  },
  {
    id: 'dsi-2026-29',
    order: 29,
    code: '6331 s. İSG K.',
    title: '6331 Sayılı İş Sağlığı ve Güvenliği Kanunu',
    shortTitle: '6331 İş Sağlığı ve Güvenliği K.',
    category: 'mali-ihale-idari',
    categoryLabel: 'Mali, İhale & İdari',
    dataPath: '/data/dsi2026/dsi-2026-29.json',
    sectionCount: 53,
    sizeLabel: '79 KB',
    summary: 'İşverenin yükümlülükleri, risk değerlendirmesi, İSG kurulu, çalışan temsilcisi, iş kazası bildirimi.',
  },
];

export const DSI_BOOKLET_MAP: Record<string, DsiBooklet2026> = Object.fromEntries(
  DSI_BOOKLETS_2026.map((b) => [b.id, b])
);

export type DsiBookletYear = '2026' | '2021' | '2018' | '2015';

export const DSI_BOOKLET_YEARS: { id: 'tumu' | DsiBookletYear; label: string }[] = [
  { id: 'tumu', label: 'Tümü' },
  { id: '2026', label: '2026 (29)' },
  { id: '2021', label: '2021' },
  { id: '2018', label: '2018' },
  { id: '2015', label: '2015' },
];

export interface DsiHistoricalBookletSection {
  ref: string;
  body: string;
}

export interface DsiHistoricalBooklet {
  id: string;
  year: '2021' | '2018' | '2015';
  code: string;
  title: string;
  shortTitle: string;
  categoryLabel: string;
  sectionCount: number;
  summary: string;
  linkedTermScope?: 'yaz-okulu' | 'guz-ara';
  linkedExamLabel?: string;
  sections: DsiHistoricalBookletSection[];
}

function buildHistoricalSections(
  year: '2021' | '2018' | '2015',
  overviewRef: string,
  overviewBody: string
): DsiHistoricalBookletSection[] {
  const topicSections = DSI_TOPICS.filter((topic) => topic.id !== 'genel-mevzuat-2009').map(
    (topic, index) => {
      const lines = [
        topic.summary,
        '',
        'Temel Ders & Mevzuat Maddeleri:',
        ...topic.keyPoints.map((pt) => `• ${pt}`),
        '',
        `Kritik Mevzuat & Sayısal Veriler: ${topic.statuteOrNumbers.join(' · ')}`,
        '',
        year === '2015'
          ? `2015 Dönemi Karşılaştırma Notu: ${topic.evolutionNote}`
          : year === '2018'
          ? `2018 Geçiş & Güncelleme Notu: ${topic.evolutionNote}`
          : `2021 Güncel Durum & Sınav Notu: ${topic.evolutionNote}`,
      ];
      return {
        ref: `Bölüm ${String(index + 1).padStart(2, '0')} · ${topic.title}`,
        body: lines.join('\n'),
      };
    }
  );

  return [{ ref: overviewRef, body: overviewBody }, ...topicSections];
}

export const DSI_HISTORICAL_BOOKLETS: DsiHistoricalBooklet[] = [
  {
    id: 'dsi-2021-kitapcik',
    year: '2021',
    code: '2021 DSİ ÜDS / GYS',
    title: '2021 DSİ Teknikerlik GYS / ÜDS Ders Notları ve Sınav Kitapçığı',
    shortTitle: '2021 DSİ Ders Kitapçığı',
    categoryLabel: '2021 Dönemi · Tarım ve Orman Bakanlığı',
    sectionCount: DSI_TOPICS.length,
    summary:
      '4 No’lu CBK sonrası teşkilat yapısı, 712 HES (31.374 MW), 592 TAKK laboratuvarı, 2019–2023 4. Stratejik Plan ve 2021 GYS 50 soruluk kapsam özeti.',
    linkedTermScope: 'yaz-okulu',
    linkedExamLabel: '2021 GYS Sorularını Çöz (50)',
    sections: buildHistoricalSections(
      '2021',
      'Genel Kapsam · 2021 DSİ GYS / ÜDS Dönem Özeti',
      [
        '2021 DSİ Teknikerlik GYS (A Kitapçığı · 50 soru) döneminde DSİ, 15.07.2018 tarihli 4 No’lu CBK uyarınca Tarım ve Orman Bakanlığına bağlı özel bütçeli kuruluş statüsündedir.',
        'Sayısal Referanslar (2020 Sonu / 2021 Kitapçığı): 712 HES (31.374 MW kurulu güç, DSİ yapımı 68 HES · 13.766 MW = %43,9), 592 laboratuvar (8 merkez + 25 bölge + 559 şube), 2.705 ana grup iş makinesi (%31 genç park), 6,69 M ha sulamaya açılan alan ve 26 Bölge Müdürlüğü.',
        '2021 Sınav Ağırlığı: Barajlar & HES (%18), Strateji & 5018 (%16), İşletme & Bakım (%10), Kamulaştırma & AT (%10), DSİ Teşkilatı (%10), TAKK (%8), İçmesuyu & Atıksu (%8), Makina (%6), Personel/Destek/BT (%6).',
      ].join('\n\n')
    ),
  },
  {
    id: 'dsi-2018-kitapcik',
    year: '2018',
    code: '2018 DSİ ÜDS',
    title: '2018 DSİ Teknikerlik Ünvan Değişikliği Ders Notları ve Sınav Kitapçığı',
    shortTitle: '2018 DSİ Ders Kitapçığı',
    categoryLabel: '2018 Dönemi · 4 No’lu CBK & 7139 Geçişi',
    sectionCount: DSI_TOPICS.length,
    summary:
      '27.10.2018 ÜDS (30 Ortak + 20 Alan), 7139 s.K. ile Arazi Toplulaştırma devri, 3.062 iş makinesi (%30 genç park), TAKK ve Makina ağırlıklı alan kitapçığı.',
    linkedTermScope: 'guz-ara',
    linkedExamLabel: '2018 ÜDS Sorularını Çöz (50)',
    sections: buildHistoricalSections(
      '2018',
      'Genel Kapsam · 2018 DSİ ÜDS Dönem Özeti',
      [
        '27.10.2018 DSİ Teknikerlik Ünvan Değişikliği Sınavı (50 soru · 5 seçenekli) 30 Ortak Alan + 20 Alan Bilgisi yapısıyla uygulanmıştır.',
        '2018 Mevzuat Dönüşümü: 15.07.2018 tarihli 4 No’lu CBK ile DSİ Tarım ve Orman Bakanlığına bağlanmış, "Personel ve Eğitim Dairesi" adı "Personel Dairesi Başkanlığı" olmuş; 28.04.2018 tarihli 7139 sayılı Kanun ile Arazi Toplulaştırması ve TİGH görevleri DSİ’ye devredilmiştir.',
        '2018 Sınav Ağırlığı: TAKK & Laboratuvarlar (%18), Makina & İş Makineleri (%14), Personel/Destek/BT (%12), Proje/Etüt/GAP (%10), Barajlar & HES (%8), Strateji & 5018 (%8), Kamulaştırma & AT (%8), İçmesuyu & Atıksu (%8).',
      ].join('\n\n')
    ),
  },
  {
    id: 'dsi-2015-kitapcik',
    year: '2015',
    code: '2015 DSİ Ders Notu',
    title: '2015 DSİ GYS / ÜDS Temel Ders Kitapçığı ve Mevzuat Karşılaştırması',
    shortTitle: '2015 DSİ Ders Kitapçığı',
    categoryLabel: '2015 Dönemi · Orman ve Su İşleri Bakanlığı',
    sectionCount: DSI_TOPICS.length,
    summary:
      '662 s.KHK sonrası daire teşkilatı, 458 HES (22.804 MW), 280 laboratuvar, 3.298 iş makinesi, 1M/6M TL ön mali kontrol limitleri ve 2015→2021 farkları.',
    sections: buildHistoricalSections(
      '2015',
      'Genel Kapsam · 2015 DSİ Ders Kitapçığı Referans Özeti',
      [
        '2015 DSİ GYS / ÜDS ders kitapçığı Orman ve Su İşleri Bakanlığı dönemine ait olup 2018 ve 2021 sınav sorularının temel mühendislik ve teşkilat omurgasını oluşturur.',
        '2015 Referans Verileri: 458 HES (22.804 MW, DSİ payı %53,9), 280 laboratuvar (7 merkez + 25 bölge + 248 şube), 3.298 ana grup iş makinesi (%16 0–10 yaş), 6 Su Ürünleri İstasyonu, ön mali kontrol limitleri (Mal/Hizmet 1.000.000 TL · Yapım 6.000.000 TL).',
        'Güncelleme Uyarısı: 2015 notundaki Kalkınma Bakanlığı yetkileri 2018 sonrasında Strateji ve Bütçe Başkanlığına (SBB), Personel ve Eğitim Dairesi ise Personel Dairesi Başkanlığına dönüşmüştür. Her bölümün sonunda 2015→2018→2021 güncel farkı belirtilmiştir.',
      ].join('\n\n')
    ),
  },
];

export const DSI_HISTORICAL_BOOKLET_MAP: Record<string, DsiHistoricalBooklet> = Object.fromEntries(
  DSI_HISTORICAL_BOOKLETS.map((b) => [b.id, b])
);

