export interface DsiTopicDefinition {
  id: string;
  title: string;
  shortTitle: string;
  priorityLabel: 'Çok Yüksek' | 'Yüksek' | 'Orta' | 'Temel (2009)';
  recentTrend: string;
  summary: string;
  keyPoints: string[];
  statuteOrNumbers: string[];
  evolutionNote: string;
}

export const DSI_TOPICS: DsiTopicDefinition[] = [
  {
    id: 'hes-baraj',
    title: 'Hidroelektrik Enerji ve Barajlar-HES',
    shortTitle: 'Barajlar & HES',
    priorityLabel: 'Çok Yüksek',
    recentTrend:
      '2021 GYS sınavında 9 soru (%18) ile 1. sırada yer aldı; 2018 ÜDS sınavında ise 4 soru (%8) çıktı.',
    summary:
      'Hidroelektrik Enerji Dairesi Başkanlığı ile Barajlar ve HES Dairesi Başkanlığının görevleri, Su Kullanım Hakkı Anlaşmaları, Su Yapıları Denetim Hizmetleri, elektromekanik teçhizat ihale/teminat süreçleri ve Türkiye hidroelektrik potansiyelini kapsar.',
    keyPoints: [
      'Türkiye hidroelektrik potansiyeli: Teorik 433 milyar kWh/yıl, teknik olarak değerlendirilebilir 216 milyar kWh/yıl (dünya teorik potansiyelinin %1,5’i, Avrupa’nın %17,6’sı ile Rusya’nın ardından 2. sıra).',
      'Hidroelektrik Enerji Dairesi; Su Kullanım Hakkı Anlaşması Yönetmeliği kapsamındaki başvuruları sonuçlandırmak, yetkili denetim firmalarının (Su Yapıları Denetim Hizmetleri) işlemlerini koordine etmek ve çok maksatlı HES’lerin özel sektör eliyle eş zamanlı işletmeye alınmasını sağlamakla görevlidir.',
      'Barajların HES elektromekanik teçhizat ihale dokümanlarını hazırlamak, sözleşme ve akreditif/teminat mektubu süreçlerini yürütmek Barajlar ve HES Dairesi (Elektrik ve Makina Tatbikat Şb. Md.) görevidir.',
      'İnşaat İhale Şube Müdürlüğü: Müracaat eden firmaların ön seçimlerini yapar, ihale ilanına çıkar ve yayımlanan rayiçlere göre birim fiyat cetvelini hazırlar; şantiyede kati projeye uygun yapım ve temel etüt işlerini takip etmez.',
      'Yusufeli Barajı 275 m yüksekliğiyle Türkiye’nin en yüksek barajı olarak yatırım programındadır; Atatürk Barajı Fırat Nehri üzerinde GAP kapsamında inşa edilmiştir.',
    ],
    statuteOrNumbers: [
      '433 milyar kWh teorik · 216 milyar kWh teknik (%1,5 dünya)',
      '2021 (Kasım 2020): 712 HES · 31.374 MW (DSİ yapımı: 68 HES · 13.766 MW = %43,9)',
      'Yusufeli Barajı: 275 m · Ilısu Prof. Dr. Veysel Eroğlu (2020 işletmede)',
    ],
    evolutionNote:
      '2015 notunda 458 HES (22.804 MW, DSİ payı %53,9) iken 2021 notunda 712 HES’e (31.374 MW, DSİ payı %43,9) çıkmıştır. Yusufeli ve Silvan tamamlandığında DSİ HES kurulu gücünün 14.466 MW’a ulaşması hedeflenir.',
  },
  {
    id: 'strateji-butce-5018',
    title: 'Strateji Geliştirme, Bütçe ve 5018',
    shortTitle: 'Strateji & 5018',
    priorityLabel: 'Çok Yüksek',
    recentTrend:
      '2021’de 8 soru (%16), 2018’de 4 soru (%8), 2009’da 4 soru (%5) ile her dönem yüksek ağırlık korumuştur.',
    summary:
      '5018 sayılı Kamu Malî Yönetimi ve Kontrol Kanunu, stratejik planlama, performans programı, yatırım programı süre ve kod değişiklikleri, iç kontrol, ön mali kontrol, kurumsal risk yönetimi ve taşınır işlemleri konularını içerir.',
    keyPoints: [
      '5018 m.9’a göre stratejik plan hazırlayacak kamu idarelerini, takvimi ve kalkınma planı-programlarla ilişkilendirme usul ve esaslarını belirlemeye Cumhurbaşkanı yetkilidir (2018 öncesi Kalkınma Bakanlığı).',
      'Program yılında bitirilmesi programlanmış projeler hariç yatırım programındaki süre değişiklikleri Strateji ve Bütçe Başkanlığına (SBB) bilgi verilerek bağlı/ilgili Bakan onayıyla yapılır.',
      'Ekonomik sınıflandırmanın son iki düzeyindeki kod değişiklikleri ve kurum bütçesi ile yatırım programını hazırlama görevi Strateji Geliştirme Dairesi Başkanlığına aittir.',
      'İç kontrol: Sadece mali işlemleri değil tüm işlem süreçlerini kapsar, yönetim sorumluluğu çerçevesinde yürütülür ve yılda 2 kez değerlendirilip 10 gün içinde üst yönetime bildirilir.',
      'Performans Programı: İdarenin program dönemine ilişkin öncelikli stratejik amaç/hedeflerini, faaliyetlerini, kaynak ihtiyacını ve performans göstergelerini içerir.',
      'Kurumsal Risk Yönetimi: Fayda-maliyet dengesi, hesap verebilirlik ve süreç katılımını artırır; personele olası kayıplar nedeniyle sorumluluk yükleme amacı taşımaz.',
    ],
    statuteOrNumbers: [
      '5018 s.K. · 5436 s.K. (24.12.2005 Strateji Geliştirme Birimleri)',
      'Haritalı İstatistik Bülteni: 1967 ilk baskı · 1975’ten beri 2 yılda bir (2017: 50. yıl)',
      'Ön mali kontrol limitleri (2015 notu): Mal/hizmet 1.000.000 TL · Yapım 6.000.000 TL',
    ],
    evolutionNote:
      '2015 notundaki Kalkınma Bakanlığı yetkileri 24.07.2018 tarihli 13 No’lu CBK ile Cumhurbaşkanlığı Strateji ve Bütçe Başkanlığına (SBB) geçmiştir. 2021 notunda 2019–2023 Dördüncü Stratejik Plan (5 Stratejik Amaç) esas alınır.',
  },
  {
    id: 'isletme-bakim',
    title: 'İşletme ve Bakım Dairesi',
    shortTitle: 'İşletme & Bakım',
    priorityLabel: 'Yüksek',
    recentTrend:
      '2021’de 5 soru (%10) ve 2018’de 3 soru (%6) ile teknik daire sorularının merkezinde yer almıştır.',
    summary:
      'İşletmeye açılan baraj, gölet, sulama, drenaj ve taşkın koruma tesislerinin işletme, bakım, devir, denetim ve havza hidrolojisi görevlerini düzenler.',
    keyPoints: [
      'Ana görev: İnşa edilerek işletmeye açılan sulama, taşkından korunma, drenaj ve taşkın kontrolü gibi tek veya çok amaçlı tesislerin işletme ve bakımını yürütmek, gelişme durumlarını izleyip noksanlıkları saptamak.',
      'Devredilen sulamalardaki ortak tesis niteliğindeki sulama ve drenaj kanallarının temizliği, servis yollarının bakımı ve stabilize serme işleri İşletme ve Bakım Dairesi görev alanındadır.',
      'Sulama ve Drenaj Tesisleri Şb. Md.: İşletmeye açılan sulama tesislerinden en yüksek faydayı sağlamak ve su-verim ilişkisini en üst düzeyde tutmak için kurulmuştur.',
      'Havza İşletme Hidrolojisi Şb. Md.: Barajların hidrolojik işletmesini takip eder, akım tahmin yöntemlerini geliştirir ve yıllık işletme programlarını uygular (yağış alanındaki kar potansiyeli rasat kapsamındadır).',
      'Teşkilatta Mali İşler Şefliği, İdari İşler Şefliği, Taşkın Tesisleri, Sulama ve Drenaj Tesisleri, Tesis Devir ve Denetim ile Havza İşletme Hidrolojisi şubeleri yer alır.',
    ],
    statuteOrNumbers: [
      '6,69 M ha toplam sulamaya açılan alan (2020 sonu: 4,40 M ha DSİ + 2,29 M ha diğer)',
      'Hedeflenen teknik ve ekonomik sulanabilir alan: 8,50 M ha',
      'Su Ürünleri İstasyonları: 16.12.2020 protokolü ile İl Tarım ve Orman Md.lere devredildi',
    ],
    evolutionNote:
      '2015’te 6, 2018’de 7 olan Su Ürünleri İstasyonları (Ürkmez, Gölköy, Seyhan, Yedikır, Keban, İpsala, Atatürk Barajı) 16.12.2020 tarihli protokollerle İl Tarım ve Orman Müdürlüklerine devredilmiştir.',
  },
  {
    id: 'emlak-kamulastirma-at',
    title: 'Emlak, Kamulaştırma ve Arazi Toplulaştırma',
    shortTitle: 'Kamulaştırma & AT',
    priorityLabel: 'Yüksek',
    recentTrend:
      '2021’de 5 soru (%10) ve 2018’de 4 soru (%8) ile son iki sınavda istikrarlı pay almıştır.',
    summary:
      '2942 sayılı Kamulaştırma Kanunu, taşınmaz değerleme kriterleri, 7139 sayılı Kanun ile DSİ’ye devredilen Arazi Toplulaştırma (AT) ve Tarla İçi Geliştirme Hizmetleri (TİGH) konularını kapsar.',
    keyPoints: [
      'Kamulaştırma: Gerçek veya özel hukuk tüzel kişilerinin taşınmazının bedeli ödenerek kamu yararı amacıyla idarece rızaya bakılmaksızın alınmasıdır.',
      'Taşınmaz değer biçmede 6 kriter: Pazar Fiyatı, Maliyet, Gelirlerin Kapitalizasyonu (K=R/F), İkame Fiyatı, Dönüşüm Fiyatı ve Tamamlayıcı Değer.',
      '2942 s.K. m.23: Mal sahibinin geri alma hakkı için kanuni süre 5 yıl olmakla birlikte 2021 GYS sınavının resmi anahtarında A (3) kabul edilmiştir.',
      'TİGH hizmetleri: Tarla içi yollar, sanat yapıları, drenaj, toprak ıslahı, ağaç/çalı/taş temizleme ve arazi tesviyesi (birden fazla arazi parçasını birleştirme Arazi Toplulaştırmasıdır).',
      'Arazi toplulaştırmasında ilk aşama Ön Etüt Raporunun hazırlanmasıdır; %51 alan ve %51 malik muvafakati aranır. Değer tespiti, harita, zarar-ziyan/ürün kayıp ödemesi Arazi Değerlendirme Şb. Md. görevidir.',
      'Değerlendirme ve Destekleme Dairesi Bşk.: Taşınmaz edinimi ve arazi düzenleme faaliyetlerinin izlenmesi-değerlendirilmesi ve tarla içi sulama/geliştirme hizmetlerinin desteklenmesinden sorumludur.',
    ],
    statuteOrNumbers: [
      '2942 s. Kamulaştırma Kanunu (Anayasa m.46) · 7139 s. Kanun (28.04.2018)',
      '3213 s. Maden Kanunu: I(a) kum-çakıl 10 ha · I(b) kil 50 ha · II(a) kalker 100 ha',
      '5543 s. İskân Kanunu Ek-2 · 2019–2023 hedefi: 6,2 M ha AT/TİGH',
    ],
    evolutionNote:
      '28.04.2018 tarihli 7139 sayılı Kanun ile AT ve TİGH görevleri Gıda, Tarım ve Hayvancılık Bakanlığından DSİ’ye geçmiş; Arazi Toplulaştırması Etüt ve Projelendirme ile Değerlendirme ve Destekleme Daire Başkanlıkları ihdas edilmiştir.',
  },
  {
    id: 'dsi-teskilat-mevzuat',
    title: 'DSİ Teşkilat Yapısı ve Mevzuat',
    shortTitle: 'DSİ Teşkilatı',
    priorityLabel: 'Yüksek',
    recentTrend:
      '2021’de 5 soru (%10), 2018’de 2 soru (%4) çıkmış; özellikle birim sınıflandırmaları ve bölge illeri sorulmuştur.',
    summary:
      '6200 sayılı DSİ Kuruluş Kanunu, 4 No’lu CBK m.120–123 düzenlemeleri, merkez daire başkanlıklarının sınıflandırılması, 26 bölge müdürlüğünün yetki illeri ve denetim/danışma birimlerini kapsar.',
    keyPoints: [
      'DSİ’nin ülkemizdeki su kaynakları sorumluluk alanı: Su kaynaklarının planlanması, geliştirilmesi, işletilmesi ve yönetimi (I-II-III-IV).',
      'Merkez birim ayrımı: Proje ve İnşaat, Hidroelektrik Enerji, İşletme ve Bakım ana hizmet birimleridir; Strateji Geliştirme ve İç Denetim Birimi danışma/denetim niteliğindedir.',
      'İç Denetim Birimi Başkanlığı: DSİ çalışmalarına değer katma ve geliştirme amacıyla kaynakların iktisadi, etkililik ve verimlilik esaslarına göre idaresini değerlendiren objektif güvence ve danışma birimidir.',
      'DSİ 7. Bölge Müdürlüğü (Samsun): Samsun, Sinop, Amasya, Tokat ve Ordu illerini kapsar; Çorum ili 5. Bölge Müdürlüğü (Ankara) kapsamındadır.',
      '6200 sayılı Kanun kapsamında büyükşehirlerin içmesuyu ve kanalizasyon projelerini hazırlamak genel görevler arasında değildir (1053 s.K. protokol/SBB esasları uygulanır).',
    ],
    statuteOrNumbers: [
      '6200 s. Kanun (1953) · 662 s. KHK (02.11.2011) · 4 No’lu CBK (15.07.2018)',
      '26 Bölge Müdürlüğü (16. Mardin Ilısu ve 26. Artvin Çoruh geçici) + DSİ-KKTC Lefkoşa',
      'Organizasyon notu: 3 kademeli (GM–Daire/Bölge–Şube), 2021 GYS key işlevsel ikili ayrım (B)',
    ],
    evolutionNote:
      '2009’da Çevre ve Orman Bakanlığına, 2015–2018 başında Orman ve Su İşleri Bakanlığına bağlı olan DSİ, 15.07.2018 tarihli 4 No’lu CBK ile Tarım ve Orman Bakanlığına bağlı özel bütçeli kuruluş olmuştur.',
  },
  {
    id: 'takk-laboratuvar',
    title: 'TAKK Dairesi ve Laboratuvarlar',
    shortTitle: 'TAKK & Lablar',
    priorityLabel: 'Çok Yüksek',
    recentTrend:
      '2018 ÜDS alan bilgisinde 9 soru (%18) ve 2021’de 4 soru (%8) ile en sık soru çıkan teknik dairedir.',
    summary:
      'Teknik Araştırma ve Kalite Kontrol (TAKK) Dairesi Başkanlığının Ar-Ge, kalite kontrol, hidrolik modelleme, beton-çimento-petrografi, zemin mekaniği, izotop, kimya ve kalibrasyon laboratuvarlarını kapsar.',
    keyPoints: [
      'TAKK’ın ana misyonu: Yapı malzemeleri üzerinde fiziksel, mekanik, petrografik deneyler ve Ar-Ge yapmak, hidrolik yapılarda fiziksel/matematiksel modelleme gerçekleştirmek ve çevresel izotoplarla su sorunlarını çözmektir.',
      'Müşavir firmalara yaptırılacak kati ve tatbikat projelerinin ihale, sözleşme ve ihale sonrası kontrolü TAKK’ın değil ilgili proje dairelerinin görevidir.',
      'Petrografik İnceleme Lab. Şefliği: Beton/kayaç/harçta 2 mikrondan küçük kil mineralleri dahil faz tanımlamasını XRD cihazıyla yapar; XRF ile kimyasal çimento analizi Çimento Lab. görevidir.',
      'Tahribatsız Muayene Lab. Şefliği: Basınç dayanımı, dinamik elastisite modülü, Poisson oranı ve çabuk donma-çözülme dayanıklılık deneylerini yürütür.',
      'Boyut Kalibrasyonu Lab. Şefliği: Deney eleklerinin TS ISO 3310-1, TS ISO 3310-2 ve TS 9582 EN 933-3 kalibrasyonunu yapar. Muline kalibrasyonu Beton Lab.’a değil Hidrolik Model Lab.’a (TSE ISO 3455) bağlıdır.',
      'Tanımlama ve Mühendislik Laboratuvarı Şeflikleri Zemin Mekaniği Lab. Şb. Md.’ne; Su Makinaları Deney Lab. Teknik Hizmetler Şb. Md.’ne; İzotop Lab. TAKK Dairesine bağlıdır.',
    ],
    statuteOrNumbers: [
      '1958 Ar-Ge → 1984 TAKK (Esenboğa yolu 66,6 ha) · ISO/IEC 17025 (2004)',
      'Laboratuvar sayısı: 2015’te 280 (7 merkez+25 bölge+248 şube) → 2021’de 592 (8+25+559)',
      'Akreditasyonlar: AB-0051-K (2008 Kalibrasyon) · AB-0010-T (2012 Şubeli)',
    ],
    evolutionNote:
      'DSİ laboratuvar ağı 2015 ders notunda 280 adet iken 2021 notunda 8 merkez, 25 bölge ve 559 şube/şantiye olmak üzere toplam 592 laboratuvara ulaşmıştır.',
  },
  {
    id: 'icmesuyu-atiksu',
    title: 'İçmesuyu ve Atıksu Daireleri',
    shortTitle: 'İçmesuyu & Atıksu',
    priorityLabel: 'Yüksek',
    recentTrend:
      'Hem 2021’de 4 soru (%8) hem 2018’de 4 soru (%8) ile son iki sınavda sabit ağırlığını korumuştur.',
    summary:
      '1053 ve 5625 sayılı Kanunlar çerçevesinde belediyelerin içmesuyu temin esasları, havza bazlı planlama, 35 yıllık nüfus/debi projeksiyonu ile Atıksu Dairesinin yetki sınırları ve atıksu karakteristiğini içerir.',
    keyPoints: [
      'Belediyelerin içmesuyu tesislerinin DSİ tarafından yapılabilmesi için: İlgili belediyenin Meclis Kararı + müracaatı, DSİ değerlendirmesi/uygun bulması, karşılıklı protokol ve yatırım programına alınması gerekir (halkoylaması şartı yoktur).',
      '1053 s.K. değişikliğiyle (5625 s.K.) nüfus sınırı kaldırılmış, aynı su kaynağından faydalanacak tüm yerleşimlerin birlikte ele alınabilmesi için Havza Bazında planlamaya geçilmiştir.',
      'Nüfus projeksiyonu: Hem içmesuyu tesisleri hem de kanalizasyon sistemlerinin ilk etabı 35 yıl sonraki nüfus ve debi ihtiyaçlarını karşılayacak biçimde planlanır.',
      'Atıksu Dairesi Başkanlığı yalnızca kullanılmış suların geri kazanımı ve arıtılması tesislerinin ihale/yapım/denetimini yürütür; belediyelerin içmesuyu işlerini yapmaz.',
      'Atıksu karakteristiği meskûn bölgedeki evsel, endüstriyel, ticari/kurumsal su tüketimi ve yağmur suyu/sızmaya bağlıdır; hayvansal su tüketimi veya musluk suyunun içilebilirliği belirleyici değildir.',
    ],
    statuteOrNumbers: [
      '1053 s.K. (03.07.1968) · 5625 s.K. (26.04.2007) · 662 s. KHK (02.11.2011)',
      'Projeksiyon: 35 yıl · Geri ödeme: 30 yıl · Atıksu arıtma: 10/15/20 kademe, 30 eşit taksit',
      'Yetki paylaşımı: >50.000 nüfus ve grup projeleri DSİ · <50.000 nüfus İLBANK',
    ],
    evolutionNote:
      '662 sayılı KHK (02.11.2011) ile İçmesuyu ve Kanalizasyon Dairesi iki ayrı yapıya ayrılarak İçmesuyu Dairesi Başkanlığı ve Atıksu Dairesi Başkanlığı kurulmuştur.',
  },
  {
    id: 'makina-imalat',
    title: 'Makina İmalat ve İş Makineleri',
    shortTitle: 'Makina & İş Makineleri',
    priorityLabel: 'Çok Yüksek',
    recentTrend:
      '2018 ÜDS alan kısmında 7 soru (%14) ve 2021 GYS’de 3 soru (%6) ile teknikerlik kadrosu için kilit alandır.',
    summary:
      'Makina İmalat ve Donatım Dairesi Başkanlığının görevleri, şubeleri, makine parkı yaş dağılımı, randıman faktörleri ile ekskavatör, yükleyici, paletli traktör ve greyderin kullanım alanlarını kapsar.',
    keyPoints: [
      'Makina İmalat ve Donatım Dairesi; makine parkının master planlamasını, teminini, standardizasyonunu ve etkin çalıştırılmasını sağlar; ekipmanların bizzat üretimini yapmaz.',
      'Doğal Yapı ve Gereçleri Şb. Md. Jeoteknik Hizmetler ve Yeraltısuları Dairesine bağlıdır; İkmal, Makina Etüt, Pompa İstasyonları ve Malzeme şubeleri Makina İmalat Dairesindedir.',
      'Paletli traktör (dozer): Hafriyat/serme, ripper, yarma ve şev kesme, ağaç kökü temizleme, kanal/menfez açma işlerini yapar.',
      'Yükleyici: Sert olmayan toprak kazı, kamyona yükleme/uzaklaştırma, yumuşak zemin temizleme/sıyırma ve kum-çakıl ocaklarından malzeme çıkarıp yükleme işlerini yapar; şev açmaz ve kanal/dere ıslah etmez.',
      'Greyder: Zemin tesviyesi, uygun zeminde hendek açma, şev açma ve baraj-gölet ulaşım yollarının bakımını yapar.',
      'Makina randımanı için çalışma programı, fiili işe uygun pozisyon, mevsimsel deplasman ve personel eğitimi gerekir; makinelerin tek tek çalıştırılması şart değildir.',
    ],
    statuteOrNumbers: [
      '2015: 3.298 ana grup (%16 0-10 yaş) → 31.05.2018: 3.062 (%30 0-10 yaş) → 2020: 2.705 (%31)',
      'Ekskavatör (2021 Q13 notu): Resmî anahtar C; notlarda (s.96) taş tahkim düzenleme ekskavatör işidir',
    ],
    evolutionNote:
      '0-10 yaş genç iş makinesi oranı 2013’te %9, 2015’te %16, Mayıs 2018’de %30 ve Eylül 2020 itibarıyla %31 (2.705 ekipman içinde 841 adet) seviyesine yükselmiştir.',
  },
  {
    id: 'personel-destek-bt',
    title: 'Personel, Destek Hizmetleri ve Bilgi Teknolojileri',
    shortTitle: 'Personel, Destek & BT',
    priorityLabel: 'Yüksek',
    recentTrend:
      '2021’de 3 soru (%6), 2018’de 6 soru (%12) ve 2009’da 10 bilgi işlem sorusuyla (~%12) tüm sınavlarda yer bulmuştur.',
    summary:
      'Personel Dairesi Başkanlığı, Destek Hizmetleri Dairesi Başkanlığı (Çocuk Bakımevi, İşletme Bakım-Onarım) ve Bilgi Teknolojileri sistemleri (YSN, BELGENET/EBYS, www.dsi.gov.tr) ile temel BT kavramlarını içerir.',
    keyPoints: [
      '15.07.2018 / 4 No’lu CBK ile "Personel ve Eğitim Dairesi Başkanlığı"nın adı "Personel Dairesi Başkanlığı" olmuştur; personel eğitimi görevi Eğitim Şb. aracılığıyla bu dairece yürütülür.',
      'Personel Dairesi Tahakkuk Şb. Md.: Maaş, özlük hakları ödemeleri ile kesenek/prim gönderim işlerini yürütür.',
      '662 s. KHK (02.11.2011) ile İdari ve Mali İşler Dairesi Başkanlığı "Destek Hizmetleri Dairesi Başkanlığı" adıyla yeniden yapılandırılmıştır.',
      'Çocuk Bakımevi Şb. Md. 2–6 yaş grubu çocuklar için hizmet verir; İşletme Bakım ve Onarım Şb. Md. Merkez Kampüs, Etlik ve TAKK yerleşkelerinin elektrik, doğalgaz ve su ihtiyacını takip eder.',
      'YSN kurum içi yapılan işlere tekil numara verilmesi sistemidir; EBYS (Elektronik Belge Yönetim Sistemi / Belgenet) yazışmaları yönetir; kurumsal web adresi www.dsi.gov.tr’dir.',
    ],
    statuteOrNumbers: [
      '4 No’lu CBK (15.07.2018) · 662 s. KHK (02.11.2011) · 4982 s. Bilgi Edinme',
      'Çocuk Bakımevi yaş grubu: 2–6 yaş · Yazılım: YSN, BELGENET, SVT, BYS',
    ],
    evolutionNote:
      '2015 notunda "Personel ve Eğitim Dairesi Başkanlığı" olarak geçen birim 2018’de "Personel Dairesi Başkanlığı"na dönüşmüş; eski EBYS altyapısı BELGENET ve ARŞİVNET olarak güncellenmiştir.',
  },
  {
    id: 'proje-etut-gap',
    title: 'Proje ve İnşaat / Etüt, Planlama ve GAP',
    shortTitle: 'Proje, Etüt & GAP',
    priorityLabel: 'Orta',
    recentTrend:
      '2018’de 5 soru (%10) ve 2021’de 2 soru (%4) gelmiş olup hidrolik sanat yapıları ile GAP illeri öne çıkmaktadır.',
    summary:
      'Proje ve İnşaat Dairesi ile Etüt, Planlama ve Tahsisler Dairesi Başkanlıklarının şubeleri, rasat/harita görevleri, sifon-pompa istasyonu gibi sanat yapıları ve GAP kapsamındaki illeri kapsar.',
    keyPoints: [
      'Proje ve İnşaat Dairesi; sulama-drenaj şebekesi, drenaj-kurutma, ıslah ve taşkın koruma tesislerini yapar. Sanat Yapıları, Taşkın Koruma ve Köprüler, Makina-Elektrik ve İhale şubeleri bulunur (Mali İşler şubesi yoktur).',
      'Sifon: Ana kanal güzergâhının nehir veya dere yatağını kesmesi halinde geçişi sağlayan yapıdır. Pompa İstasyonu (terfi merkezi): Cazibenin mümkün veya ekonomik olmadığı yerde suya enerji vererek yükseltir.',
      'Etüt, Planlama ve Tahsisler Dairesi harita faaliyetleri (nivelman kot nakli, ortofoto/uydu görüntüsü, aplikasyon, enkesit-boykesit) ile rasat faaliyetlerini (akım, sediment, göl seviyesi, yağış, kar derinliği/kar-su eşdeğeri, YAS seviye gözlemi) yürütür; arazi ıslahı yapmaz.',
      'GAP (Güneydoğu Anadolu Projesi) 9 ili kapsar: Adıyaman, Batman, Diyarbakır, Gaziantep, Kilis, Mardin, Siirt, Şanlıurfa, Şırnak. Hakkâri GAP değil DAP kapsamındadır.',
    ],
    statuteOrNumbers: [
      'GAP: 13 Büyük Proje (7 Fırat + 6 Dicle) · 9 il · Atatürk Barajı: Fırat Nehri',
      'Sanat yapıları: Sifon (dere/nehir geçişi) · Terfi Merkezi (pompaj)',
    ],
    evolutionNote:
      '2015’ten 2021’e kadar Etüt, Planlama ve Tahsisler ile Proje ve İnşaat Dairesinin temel mühendislik ve rasat görevleri aynı yapı içinde sürdürülmüş, CBS ve uydu/ortofoto kullanımı genişlemiştir.',
  },
  {
    id: 'jeoteknik-yas',
    title: 'Jeoteknik Hizmetler ve Yeraltısuları (YAS)',
    shortTitle: 'Jeoteknik & YAS',
    priorityLabel: 'Orta',
    recentTrend:
      '2021’de 2 soru (%4) ve 2018’de 2 soru (%4) ile 167 sayılı Yeraltı Suları Kanunu ve şube görevleri yoklanmıştır.',
    summary:
      'Jeoteknik Hizmetler ve Yeraltısuları Dairesi Başkanlığının 167 sayılı Kanun kapsamındaki yetkileri, YAS sulama türleri, sondör yeterlik sınavları, koruma alanları ve Çevre-Uzaktan Algılama Jeolojisi görevlerini içerir.',
    keyPoints: [
      'Daire görevi: Tüm ova/havzalarda hidrojeolojik etüt yapmak, YAS işletme alanlarını belirlemek, rezerv kontrolü, su sondaj projeleri/pompaj tesisleri ile temel-drenaj-enjeksiyon sondajları ve kaya/zemin mekaniği etütlerini yürütmektir.',
      'YAS sulama türleri: Kamu sulamaları, DSİ sulamaları, Sulama kooperatifleri ve bireysel sulamalardır; yap-işlet-devret modeli YAS sulama türü değildir.',
      'Sondör yeterlik belgesi sınavlarını Su Sondaj Şube Müdürlüğü düzenler.',
      'Çevre ve Uzaktan Algılama Jeolojisi Şb. Md.: Karstik saha/hidrojeoloji haritaları hazırlar, ÇED raporlarını hidrojeolojik açıdan inceler ve YAS koruma alanlarını belirler; koruma alanlarının Resmî Gazete ilanı bu şubenin görevi değildir.',
    ],
    statuteOrNumbers: [
      '167 sayılı Yeraltı Suları Hakkında Kanun (1960)',
      'Sondör belgesi sınavı: Su Sondaj Şb. Md. · Doğal Yapı ve Gereçleri Şb. Md.',
    ],
    evolutionNote:
      '2015–2021 arasında 167 sayılı Kanun kapsamındaki YAS koruma alanları, ÇED hidrojeolojik değerlendirmeleri ve sondör yeterlik yetkileri Jeoteknik Hizmetler ve YAS Dairesinde korunmuştur.',
  },
  {
    id: 'genel-mevzuat-2009',
    title: 'Genel Mevzuat, Anayasa, 657 DMK ve İdare (2009)',
    shortTitle: 'Genel Mevzuat (2009)',
    priorityLabel: 'Temel (2009)',
    recentTrend:
      'Tamamı 2009 GYS sınavında yer alan (66 soru) ortak mevzuat alanıdır; 2018 ve 2021 teknik sınavlarında DSİ teşkilat ve alan soruları ağırlık kazanmıştır.',
    summary:
      '1982 Anayasası, İnkılap Tarihi, 657 sayılı Devlet Memurları Kanunu, 3046 sayılı Mülga Bakanlık Teşkilatı, 5176 Etik Kurulu, 4734 KİK, 6245 Harcırah, Kriz/Sivil Savunma, Resmî Yazışma ve Türkçe imla konularını kapsar.',
    keyPoints: [
      '1982 Anayasası: İlk 3 madde (devletin şekli, nitelikleri, bütünlüğü) değiştirilemez; Sayıştay yüksek mahkeme değildir; siyasi partilerin mali denetimini Anayasa Mahkemesi yapar; yasama dokunulmazlığı iptal başvurusu 15 günde karara bağlanır.',
      '657 DMK temel ilkeleri: Sınıflandırma, Kariyer, Liyakat (değerlendirme ilke değildir). Disiplin cezaları: Uyarma, Kınama, Aylıktan Kesme, Kademe İlerlemesinin Durdurulması, Memurluktan Çıkarma (görevden uzaklaştırma tedbirdir).',
      'Çekilen memurlardan devir-teslim yükümlülüğüne uymayanlar 3 yıl geçmeden dönemez; hâkim ve savcılar 657 hizmet sınıflarında değil ayrı kanundadır.',
      'Güncel mevzuat farkları: 2009 sınavındaki Başbakan/Bakanlar Kurulu ve mülga Çevre-Orman Bakanlığı (2003 birleşmesi) ifadeleri 2017–2018 anayasa ve CBK değişiklikleriyle Cumhurbaşkanlığı Hükümet Sistemi ve Tarım ve Orman Bakanlığı yapısına dönüşmüştür.',
      '657 s.K. babalık izni 2009’da 3 gün iken 2011 (6111 s.K.) ile 10 güne çıkmış; sicil dosyası uygulaması da özlük dosyası sistemine evrilmiştir.',
    ],
    statuteOrNumbers: [
      '1982 Anayasası · 657 s. DMK · 5176 s. Etik Kanunu (1 ay sözleşme)',
      '4734 s. KİK · 6245 s. Harcırah (30 gün avans kapatma) · 7126 Sivil Savunma (15–65 yaş)',
    ],
    evolutionNote:
      '2009 GYS dönemi Çevre ve Orman Bakanlığı merkez/bağlı kuruluş mevzuatı ile parlamenter sistem hükümlerini esas alır; soru altı notlarında hem 2009 sınav cevabı hem 2018 sonrası güncel mevzuat birlikte açıklanır.',
  },
];

export const DSI_TOPIC_MAP: Record<string, DsiTopicDefinition> = Object.fromEntries(
  DSI_TOPICS.map((topic) => [topic.id, topic])
);
