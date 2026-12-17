export type CommunityRuleCategoryId =
  | 'tumu'
  | 'dikkat'
  | 'tanim-uyelik'
  | 'gunluk-akis'
  | 'ihlaller'
  | 'gorevler'
  | 'genel'
  | 'gorme-engelli';

export interface CommunityRuleCategory {
  id: CommunityRuleCategoryId;
  label: string;
}

export interface CommunityRuleQA {
  id: string;
  category: Exclude<CommunityRuleCategoryId, 'tumu' | 'dikkat'>;
  articleRef: string;
  question: string;
  answer: string;
  attentionNote?: string;
  importance?: 'kritik' | 'onemli' | 'bilgi';
}

export interface StudentAttentionPoint {
  id: string;
  title: string;
  detail: string;
  articleRef: string;
  severity: 'ban' | 'cikarilma' | 'pekistirme' | 'gunluk';
}

export const COMMUNITY_RULE_CATEGORIES: CommunityRuleCategory[] = [
  { id: 'tumu', label: 'Tümü' },
  { id: 'dikkat', label: 'Önce Dikkat' },
  { id: 'tanim-uyelik', label: 'Tanım & Üyelik' },
  { id: 'gunluk-akis', label: 'Günlük Akış' },
  { id: 'ihlaller', label: 'İhlal & Pekiştirme' },
  { id: 'gorevler', label: 'Başkan & Denetmen' },
  { id: 'genel', label: 'Genel & Afiş' },
  { id: 'gorme-engelli', label: 'Görme Engelli' },
];

export const STUDENT_ATTENTION_CHECKLIST: StudentAttentionPoint[] = [
  {
    id: 'att-deadline',
    title: 'Her gün 23:59 Türkiye saati sınırı ve yarım saat kuralı',
    detail:
      'Tüm günlük ödevler, kontroller, ses kayıtları ve etiketli bildirimler 23:59’a kadar ve denetim kolaylığı için yarım saat içinde topluca gruba atılmalıdır. Yurt dışında yaşayanlar da Türkiye saatini esas alır.',
    articleRef: 'Madde 3e, 9l, 9o',
    severity: 'gunluk',
  },
  {
    id: 'att-no-warning',
    title: 'Sistemde uyarı ve mazeret istisnası yoktur',
    detail:
      'Düğün, hastalık, cenaze, seyahat veya sınav dahil hiçbir mazeretle istisna tanınmaz; sistemde ön uyarı yapılmaz. Her kural ihlali doğrudan pekiştirme ödevini gerektirir.',
    articleRef: 'Madde 9d, 9k, 9m',
    severity: 'pekistirme',
  },
  {
    id: 'att-limit',
    title: 'Aylık en fazla 3 kural ihlali hakkı (4. ihlalde çıkarılma)',
    detail:
      'Normal öğrencilerin ayda 3 pekiştirme hakkı vardır; 4. ihlalde gruptan tamamen çıkarılır. Kur başındaki ilk 7 gün alınan pekiştirmeler bu 3’lük sınıra dahil edilmez.',
    articleRef: 'Madde 4d, 9p',
    severity: 'cikarilma',
  },
  {
    id: 'att-saturday',
    title: 'Cumartesi kelime ezberi yapılmazsa ağır telafi veya çıkarılma',
    detail:
      'Cumartesi görüntülü ve gözü kapalı ezber vermezseniz ertesi gün devam edemezsiniz: Pazar günü gözü kapalı tüm kelimeleri İngilizce+Türkçe video okuyup başkana atmanız ve Pazardan Cumaya her gün farklı renkle 5’er kez yazmanız gerekir.',
    articleRef: 'Madde 3a, 4g',
    severity: 'cikarilma',
  },
  {
    id: 'att-error-check',
    title: '4+ hatası varken “hata yoktur” yazmak gruptan çıkarılma sebebidir',
    detail:
      'Ödev kontrolünde orijinal yazı silinmez, farklı renk kalemle hatalar işaretlenir. 4 veya daha fazla hatası olup “hata yoktur” yazan öğrenci gruplardan tamamen çıkarılır ve geri alınmaz.',
    articleRef: 'Madde 3a',
    severity: 'cikarilma',
  },
  {
    id: 'att-ban',
    title: 'Kesin banlanma sebeplerinden uzak durun',
    detail:
      'Kopya, yapay zekâya/başkasına yazdırma, yalan beyan veya teklif etme, hile, hakaret/alay/emir kipi, özelden peş peşe rahatsız edici arama ve dönüşümlü başkanlık/denetmenlik görevini reddetme kesin ban sebebidir.',
    articleRef: 'Madde 2e, 4f, 6j',
    severity: 'ban',
  },
  {
    id: 'att-pen-audio',
    title: 'Doğru kalem rengi, okunaklı fotoğraf, soru kodu ve tam seslendirme',
    detail:
      'Ödevler günün kalem rengiyle (siyah/kurşun, mavi, kırmızı — pembe vb. değil) el yazısıyla yazılır; soru kodları, sorular ve cevaplar eksiksiz olur. Kitapta “gerek yok” yazsa bile hem İngilizcesi hem Türkçesi yazılıp seslendirilir.',
    articleRef: 'Madde 3b, 9y',
    severity: 'gunluk',
  },
  {
    id: 'att-dialogue-afis',
    title: 'Diyalog 10 dakikalık pencere ve aylık WhatsApp durum afişi',
    detail:
      'Diyalog ve ezber için ya 18:00–18:10 arası ya da yazılı anlaşılan saatten itibaren 10 dakika içinde arama yapılır. Ayrıca ayda 1 kez afiş+kayıt linki 24 saatlik WhatsApp durumunda paylaşılıp ertesi gün 17:00 sonrası ekran görüntüsü atılır.',
    articleRef: 'Madde 3a, 3b, 9h',
    severity: 'gunluk',
  },
];

export const DR_MAC1_COMMUNITY_RULES_QA: CommunityRuleQA[] = [
  // 1. TANIM VE ÜYELİK
  {
    id: 'qa-1a',
    category: 'tanim-uyelik',
    articleRef: 'Madde 1a',
    importance: 'bilgi',
    question: 'WhatsEnglish nedir ve ücretli midir? Bağış yapılabilir mi?',
    answer:
      'WhatsEnglish, Dr. Muhammet Ali Can ve gönüllü ekibi tarafından uzaktan öğretim yoluyla verilen tamamen ücretsiz bir İngilizce eğitimidir. Sistemde bağış yapmak kesinlikle yasaktır.',
  },
  {
    id: 'qa-1b-1c',
    category: 'tanim-uyelik',
    articleRef: 'Madde 1b, 1c',
    importance: 'kritik',
    question: 'Topluluk Kurallarını okumak ve uymak zorunlu mu? Kurallarda açıkça yazan bir şeyi sorarsam ne olur?',
    answer:
      'Her üye Topluluk Kurallarını ve Toplantı Kurallarını okumak, kabul ederek sisteme girmek ve eksiksiz uymakla mükelleftir. Kuralları beğenmeyip değiştirilmesini talep ederek yönetimi meşgul etmek yasaktır. Kurallarda çok açıkça yazan bir bilgiyi (belirsiz durumlar hariç) yeniden yönetime soran üyeler ilgili maddeyi 24 saat içinde yöneticiye yazmak zorundadır; dipnot [1] gereği açık kuralları tekrar soranlar ilgili maddeyi 3 kez el yazısıyla yazıp başkana/denetmene/yönetime gönderir.',
    attentionNote:
      'Kuralları kendi görüşüne göre yorumlamak veya değiştirmek (içtihat) yasaktır. İçtihat yasağını delenler, mevcut pekiştirmelerinin üzerine bir pekiştirme daha alır (Madde 2b).',
  },
  {
    id: 'qa-2a-2g',
    category: 'tanim-uyelik',
    articleRef: 'Madde 2a, 2f, 2g',
    importance: 'onemli',
    question: 'WhatsEnglish’e kimler, nasıl üye olabilir? Sahte bilgi verirsem ne olur?',
    answer:
      'Katılım için en az liseye başlamış olmak gerekir. Kayıt, www.whatsenglish.site adresindeki formun eksiksiz ve doğru bilgilerle doldurulmasıyla yapılır; kurs zamanı yaklaşınca gruplar yönetim tarafından kurulup numaralar eklenir. Öğrenci WhatsApp kanalını takip etmekle yükümlüdür; duyurulardan haberdar olmamak kendi sorumluluğundadır.',
    attentionNote:
      'İsim-soyisim veya üniversite gibi bilgileri sahte yazanlar, aylar sonra tespit edilseler bile tüm gruplardan çıkarılır (Dipnot [3]).',
  },
  {
    id: 'qa-2c',
    category: 'tanim-uyelik',
    articleRef: 'Madde 2c',
    importance: 'kritik',
    question: 'Grup başkanlığı veya denetmenlik yapmak isteğe bağlı mıdır?',
    answer:
      'Hayır, zorunludur. Sistem tamamen ücretsiz ve karşılıklı gönüllü hizmet esasına dayandığı için görevli personel bulunmaz. Her üye sırası geldiğinde birer ay dönüşümlü grup başkanlığı veya denetmenlik yapmak zorundadır.',
    attentionNote:
      'Sırası geldiğinde başkanlık veya denetmenliği reddetmek ya da ertelenmesini istemek banlanma sebebidir (Madde 4f, 6j).',
  },
  {
    id: 'qa-2d',
    category: 'tanim-uyelik',
    articleRef: 'Madde 2d',
    importance: 'onemli',
    question: 'Öğrencinin hangi araç-gereçlere sahip olması gerekir? Güncel kitap yoksa veya telefon bozulursa ne yapılır?',
    answer:
      'Öğrencinin internet bağlantılı kameralı telefonu, WhatsApp uygulaması, güncel WhatsEnglish kitabı ve 3 renk kalemi (siyah/kurşun, mavi, kırmızı) olmalıdır. Güncel kitabı olmayanlar bir arkadaşından fotokopi veya fotoğraf alarak o sayfanın tamamını (Türkçe ve İngilizce cümleler, soru kodları, sorular ve cevapların tamamı) o günün tek rengiyle kağıda yazar; sorular ve cevaplar farklı renkte olamaz. Telefon arızalanırsa hemcinsine ait bir telefonla geçici olarak gruba girilip ödev atılabilir.',
  },
  {
    id: 'qa-2e',
    category: 'tanim-uyelik',
    articleRef: 'Madde 2e',
    importance: 'kritik',
    question: 'Grup içi iletişim ve nezaket kuralları nelerdir?',
    answer:
      'Temel ilke “Edep, ilimden önce gelir.” sözüdür. Tüm üyeler birbirleriyle nezaket kuralları çerçevesinde konuşmak zorundadır. Emir kipi veya aşağılayıcı/alaycı ifade kullananların programla ilişiği kesilir ve diğer tüm Dr. Mac hizmetlerinden mahrum kalırlar.',
  },
  {
    id: 'qa-2h',
    category: 'tanim-uyelik',
    articleRef: 'Madde 2h',
    importance: 'bilgi',
    question: 'Bir kur kaç hafta sürer ve üst kura geçiş takvimi nasıldır?',
    answer:
      'Her kur 25 hafta sürer. Sınav grupları dersler bitmeden 1 hafta önce kurulur. Kur bitiminden 1 hafta sonra üst kura geçiş için kabul sınavı yapılır; sınavdan 2 hafta sonra ise bir üst kurun dersleri başlar.',
  },

  // 2. GÜNLÜK ÖDEV AKIŞI
  {
    id: 'qa-3a-check',
    category: 'gunluk-akis',
    articleRef: 'Madde 3a, 3c',
    importance: 'kritik',
    question: 'Önceki günün ödev kontrolü nasıl yapılır? Kaç hata gözden kaçarsa pekiştirme veya çıkarılma olur?',
    answer:
      'Önceki gün atılan ödev cevap anahtarına bakılarak kontrol edilir. Orijinal yazı kesinlikle silinmez ve üstü karalanmaz; ödevdeki renkten farklı bir kalemle hatalı veya eksik yerler işaretlenir (altı çizilebilir, daire içine alınabilir, yanına not alınabilir). Hiç hata yoksa sayfaya “hata yoktur” yazılıp fotoğrafı gruba tekrar atılır.\n• 4 veya daha fazla hatası olmasına rağmen “hata yoktur” yazan öğrenci gruplardan tamamen çıkarılır ve geri alınmaz (banlanmaz, sonraki kurlara başvurabilir).\n• 1–3 hatası olup “hata yoktur” yazana sadece pekiştirme verilir.\n• Kontrolünü yapıp hatalarını işaretleyen ancak 1–3 hatayı gözden kaçıran pekiştirme almaz; 4 ve üzeri hata işaretlenmemişse pekiştirme alır.\n• Aynı soru kodunda (ör. 11c) birden fazla gözden kaçan hata varsa, o kod tek hata sayılır.',
    attentionNote:
      'İngilizceden Türkçeye çevirilerde eş anlamlı ifadeler (ör. red = “al”/“kırmızı”) hata sayılmaz; ancak Türkçeden İngilizceye çevirilerdeki farklılıklar doğru olsa bile hatalı kabul edilir.',
  },
  {
    id: 'qa-3a-saturday',
    category: 'gunluk-akis',
    articleRef: 'Madde 3a',
    importance: 'kritik',
    question: 'Cumartesi günü (Sıfırıncı gün) öğrencinin yapması gereken tüm görevler nelerdir?',
    answer:
      '1) Önceki günün ödev kontrolünü yapıp gruba tekrar atmak.\n2) Konu anlatımına çalışmak (YouTube videosu izlenebilir) ve yeni kelimeleri (tablodaki cümle ve parantez içi yazılar dahil) eksiksiz ezberlemek.\n3) Ezberlenen kelimelerin yalnızca İngilizcelerini düzgün telaffuzla eksiksiz ses kaydı olarak gruba atmak (Türkçe, parantez içi ve açıklamalar seslendirilmez).\n4) Yazılı anlaşılan saatte (10 dakikalık aralıkta) eşleşilen kişiyle görüntülü görüşme yaparak gözü kapalı tüm kelimelerin ezberini vermek (Türkçesi söylenir, İngilizcesi istenir).\n5) Görüşme süresinin makul düzeyde göründüğü ekran görüntüsünü gruba atıp arkadaşını etiketleyerek ezber durumunu bildirmek (“@… ezberini düzgün verdi / veremedi / kendisine ulaşılamadı”).\n6) Eşleştiği kişiyle diyalog yapıp etiketli bildirim atmak (“@… ile diyalog yaptık / yapmadık / kendisine ulaşılamadı”).\n7) Haftalık şarkıyı ritimli ve kelime atlamadan eksiksiz ses kaydı olarak gruba atmak (önceden atılmış olsa bile Cumartesi tekrar atılır).\n8) İsteğe bağlı olarak Quizlet ile kelime antrenmanı yapmak.',
    attentionNote:
      'Görüntülü görüşme ekran görüntüsünde görüşme süresi mutlaka görünmeli ve makul düzeyde olmalıdır.',
  },
  {
    id: 'qa-3a-trio',
    category: 'gunluk-akis',
    articleRef: 'Madde 3a, 3b',
    importance: 'onemli',
    question: '3’lü eşleşmede (A, B, C) ezber ve diyalog bildirimleri kimler arasında nasıl yapılır?',
    answer:
      '3’lü eşleşmede A ile B, B ile C görüşür (B kişisi ortadaki köprüdür). Ezber bildiriminde A kişisi B hakkında, B kişisi hem A hem C hakkında bildirim yapar; C kişisi sadece B ile diyalog bildirimi yapar:\n• A: “arkadaşım @B ezberini düzgün verdi / diyalog yaptık”\n• B: “arkadaşım @A ezberini düzgün verdi / diyalog yaptık” ve “arkadaşım @C ezberini düzgün verdi / diyalog yaptık”\n• C: “arkadaşım @B ile diyalog yaptık”\nİki kişiyle görüşme yapmak zorunda olan B öğrencisi, ikinci kişinin bildirimini atarken yarım saat kuralına takılmaz.',
  },
  {
    id: 'qa-3b-sunday',
    category: 'gunluk-akis',
    articleRef: 'Madde 3b',
    importance: 'onemli',
    question: 'Pazar günü (Birinci gün) telaffuz, şarkı ve günlük ödev görevleri nelerdir?',
    answer:
      '• Telaffuz kontrolü: Eşleşilen arkadaşın Cumartesi attığı kelime ses kaydı dinlenir ve gruba etiketli bildirilir (“@Ahmet kelime ses kaydını düzgün verdi / veremedi / ulaşılamadı”). 4 ve üzeri bozuk telaffuz olmasına rağmen düzgün denirse her iki taraf da pekiştirme alır.\n• Şarkı kontrolü: Cumartesi yeni eşleşen arkadaş, önceki gün atılan şarkıyı dinleyip Pazar günü “arkadaşım şarkıyı düzgün bir şekilde verdi / veremedi” yazar. En fazla 3 telaffuz hatası göz ardı edilir; 4+ hata bozuk sayılır.\n• Ödev fotoğrafı: Günün ödevi yayın linkindeki renkle el yazısıyla tamamı (soru kodları, sorular ve cevaplar bir arada) yazılıp okunaklı, aydınlık ve düz çekilmiş fotoğrafla 23:59’a kadar atılır.\n• Ödev ses kaydı ve ses dosyaları: Yazılan metnin hem İngilizcesi hem Türkçesi ses kaydı olarak atılır; günlük sesli dosya dinlenip İngilizcesi ve Türkçesi yazılır.\n• Diyalog: Eşle günlük sesli arama diyaloğu yapılır ve iki taraf da etiketli bildirim yazar.',
  },
  {
    id: 'qa-3b-colors',
    category: 'gunluk-akis',
    articleRef: 'Madde 3b',
    importance: 'onemli',
    question: 'Kalem renkleri kuralı nedir? Pekiştirme ödevinde hangi kalem kullanılır?',
    answer:
      'Günlük ödev kalem renkleri siyah/kurşun kalem, mavi ve kırmızıdır (kırmızı yerine pembe gibi ara renkler kullanılmamalıdır). Ödevin yarısı farklı renkle yazılamaz ve daha önce yazılmış bir ödevin üzerinden başka renkle geçilemez; ödevler gün be gün yeniden yazılır. Bilgisayar yazısı kabul edilmez. Pekiştirme ödevinde ise kalem rengi önemli değildir ancak kurşun kalem gibi silinebilen kalem kullanılmaz; tükenmez kalemle yazılır.',
  },
  {
    id: 'qa-3b-dialogue',
    category: 'gunluk-akis',
    articleRef: 'Madde 3b',
    importance: 'kritik',
    question: 'Günlük diyalog hangi saatte ve nasıl yapılır? Eşime ulaşamazsam ne yapmalıyım?',
    answer:
      'Diyaloglar her gün sesli arama ile yapılır (görüntülü aramaya veya ses kaydı atmaya gerek yoktur). Varsayılan arama vakti 18:00–18:10 arasıdır. Eşler yazılı mesajlaşarak başka bir saatte anlaşabilir; örneğin 15:30 için anlaşıldıysa sadece 15:30–15:40 arasındaki 10 dakikada arama yapılır (sözlü anlaşma geçersizdir). Anlaşma sağlanamazsa 18:00–18:10 geçerlidir.\n10 dakikalık sürede telefonu açmayan taraf pekiştirmeye kalır. Eşine ulaşamayan üye, arama kaydının ekran görüntüsünü gruba atıp “Eşleştiğim kişiye ulaşamadım.” yazar; bunu bildiren üyeye pekiştirme verilmez ve başkasıyla diyalog yapamaz. Ulaşılamayan kişiye başkan pekiştirme verir; iki taraf da sessiz kalırsa ikisi de pekiştirme alır.',
    attentionNote:
      'Ulaşılamayıp pekiştirmeye kalan öğrenci, gruptaki eşleşmediği başka bir kişiyle diyalog yapamaz.',
  },
  {
    id: 'qa-3c-3d-9y',
    category: 'gunluk-akis',
    articleRef: 'Madde 3c, 3d, 9y',
    importance: 'onemli',
    question: 'Pazartesi–Cuma günleri neler yapılır? Kitapta “gerek yok” yazan kısımlar atlanabilir mi?',
    answer:
      'Pazartesi’den Cuma’ya her gün: (1) Önceki günün ödev kontrolü ve fotoğrafı, (2) Günün ödev fotoğrafı, (3) Günün ödev ses kaydı, (4) Günlük diyalog ve bildirimi yapılır. Ödevler eksik bırakılmaz; hatalı da olsa tüm tercümeler yapılır. Kitapta “gerek yok” yazsa dahi tüm ödevlerin hem İngilizcesi hem Türkçesi yazılıp seslendirilir ve gruba gönderilir.',
  },
  {
    id: 'qa-3e',
    category: 'gunluk-akis',
    articleRef: 'Madde 3e',
    importance: 'kritik',
    question: 'Yarım saat kuralı nedir? Ödevleri gün içine yayarak parça parça atabilir miyim?',
    answer:
      'Hayır. Başkan, denetmen ve yönetimin kolayca kontrol edebilmesi için bir güne ait tüm görevler (ödev kontrol fotoğrafı, günün çeviri fotoğrafı, ödev ses kaydı, kelime ses kaydı, diyalog/ezber bildirimleri, Pazar günkü eş değerlendirmeleri vb.) eğitim grubuna yarım saat içinde topluca atılmalıdır.',
    attentionNote:
      'İki istisna yarım saat kuralına takılmaz: (1) 3’lü eşleşmede iki kişiyle görüşen B kişisinin ikinci bildirimi (Madde 3a), (2) Aylık afiş ekran görüntüsünün ertesi gün 17:00–23:59 arası gönderimi (Madde 9h).',
  },
  {
    id: 'qa-3f',
    category: 'gunluk-akis',
    articleRef: 'Madde 3f',
    importance: 'kritik',
    question: 'Cuma günkü Konu Anlama Testi nasıl gönderilir? 60’ın altında alırsam ne olur?',
    answer:
      'Her üye Cuma günü konu anlama testini doldurup isim-soyisim, test hafta no ve puanı açıkça görünecek şekilde ekran görüntüsünü gruba atar (tek ekrana sığmazsa 2 fotoğraf atılır). Testten 60’ın altında puan alan veya testi hiç yapmayan üye, ilgili testin tamamını el yazısıyla yazıp gruba gönderir (kalem rengi önemli değildir). Diğer ödevler nedeniyle pekiştirme alındıysa bu ödev ayrıca yapılır; ancak test kaynaklı bu ek çalışma aylık pekiştirme sınırını etkilemez.',
  },

  // 3. KURAL İHLALLERİ VE PEKİŞTİRME
  {
    id: 'qa-4a-4b',
    category: 'ihlaller',
    articleRef: 'Madde 4a, 4b',
    importance: 'kritik',
    question: 'Bir kural ihlal edildiğinde ne olur? Pekiştirme Ödevi nasıl yazılır?',
    answer:
      'Herhangi bir kuralı ihlal eden üye grup başkanı tarafından gruptan çıkarılır; devam etmek istiyorsa Pekiştirme Ödevi verir. Grup açıklama linkindeki “Pekiştirme Ödevi” sayfasındaki her madde peş peşe yazılır:\n• Normal öğrenciler: 3 kez\n• Başkanlar ve gönüllü hizmet verenler: 2 kez\n• Denetmenler: 1 kez\nSayfanın üstüne ödevin yapıldığı tarih büyük rakamlarla yazılır. Renk önemsizdir ama silinebilir kalem (kurşun kalem vb.) kullanılamaz; tükenmez kalem kullanılır. Aynı gün içinde birden fazla eksik (ör. hem ses kaydı hem diyalog) varsa yine tek bir pekiştirme ödevi verilir.',
  },
  {
    id: 'qa-4c-4h',
    category: 'ihlaller',
    articleRef: 'Madde 4c, 4h',
    importance: 'kritik',
    question: 'Pekiştirme ödevi ne kadar sürede teslim edilmelidir? Gecikirse ne olur?',
    answer:
      'Pekiştirmeye kalındığının bildirilmesinden itibaren 24 saat içinde pekiştirme ödevi (ve varsa o günün günlük ödevi) başkana gönderilmelidir. 24 saat içinde gönderilmezse ikinci gün pekiştirmeye kalınır; ertesi gün de yapılmazsa pekiştirme ikiye katlanır, üçüncü gün de yapılmazsa üçe katlanır. Ayrıca ödev kontrolünü ertesi gün yapmayan öğrenci de pekiştirme alıp gruptan çıkarılır ve ertesi güne kadar göndermezse bir pekiştirme daha alır.',
  },
  {
    id: 'qa-4d-4e-9p',
    category: 'ihlaller',
    articleRef: 'Madde 4d, 4e, 5c, 6k, 9p',
    importance: 'kritik',
    question: 'Aylık en fazla kaç pekiştirme hakkı vardır? İlk 7 gün kuralı nedir?',
    answer:
      '• Normal öğrenci: Ayda en fazla 3 kural ihlali hakkı (4. ihlalde gruptan tamamen çıkarılır; o kura geri alınmaz ama sonraki kura yeniden başvurabilir).\n• Başkanlar ve Dr. Mac gönüllü hizmet verenler: Ayda 6 hak (7. ihlalde çıkarılır), pekiştirmeyi 2 kez yazarlar.\n• Denetmenler: Ayda 9 hak (10. ihlalde çıkarılır), pekiştirmeyi 1 kez yazarlar.\n• Görme engelli öğrenciler: Ayda 6 hak.\n• İlk 7 gün muafiyeti: Her kur başlangıcında kuralların anlaşılması için ilk 7 gün içinde alınan pekiştirmeler aylık 3’lük sınıra dahil edilmez.',
  },
  {
    id: 'qa-4f',
    category: 'ihlaller',
    articleRef: 'Madde 4f',
    importance: 'kritik',
    question: 'Hangi davranışlar kesin banlanma (tüm sistemden uzaklaştırma) sebebidir?',
    answer:
      'Aşağıdaki ihlallerde öğrenci banlanır ve Dr. Mac hizmetlerinden mahrum kalır:\n1) Topluluktaki herhangi birine veya sisteme yönelik alaycı, aşağılayıcı ifadeler veya emir kipi kullanmak.\n2) Dönüşümlü başkanlık veya denetmenlik sırası geldiğinde reddetmek ya da ertelenmesini istemek.\n3) Ödevlerde kopya çekmek, yapay zekâya/bilgisayara veya başkasına yazdırmak.\n4) Yalan beyanda bulunmak veya yalan beyanda bulunmayı teklif etmek.\n5) Hile yapmak.\n6) Rahatsızlık verecek derecede özelden peş peşe sürekli arama yapmak.',
  },
  {
    id: 'qa-4g',
    category: 'ihlaller',
    articleRef: 'Madde 4g',
    importance: 'kritik',
    question: 'Cumartesi günü kelime ezberi vermeyen veya hiç ödev yapmayan öğrenci nasıl devam edebilir?',
    answer:
      'Cumartesi (0. gün) hiç ödev yapmayan veya eşine görüntülü kelime ezberi vermeyen öğrenci ertesi gün doğrudan devam edemez. Devam edebilmek için:\n1) Pazar günü gözü kapalı şekilde tüm kelimeleri İngilizce ve Türkçesiyle ezberden okuyarak video çekip başkana gönderir.\n2) Cumartesi gününün yeni kelimelerini Pazar’dan Cuma’ya kadar her gün farklı renk kalemle 5’er defa yazıp gruba gönderir.\nPazar günü ezber videosunu atmayanlar veya her gün 5’er kez yazmayanlar nihai olarak gruptan çıkarılır ve kesinlikle geri alınmaz. (Ezber dışındaki eksikliklerde normal pekiştirme uygulanır.)',
  },
  {
    id: 'qa-4i-4j',
    category: 'ihlaller',
    articleRef: 'Madde 4i, 4j',
    importance: 'onemli',
    question: 'Kural ihlalini tespit edilmeden itiraf etmek veya ayet-hadis istismarı yapmak nasıl değerlendirilir?',
    answer:
      '• İtiraf durumu (4i): Kendisinin veya arkadaşının yaptığı kural ihlalini tespit edilmeden önce itiraf eden öğrenci sadece pekiştirme ödevi alır. İtiraf etmeyip yalan söyleyen karşı taraf ise banlanır.\n• Ayet-Hadis istismarı (4j): Kurallara uymamak için kendi menfaati uğruna ayet veya hadis kullanmak (ör. “Kolaylaştırınız, zorlaştırmayınız” demek) yasaktır. Yapan kişi pekiştirme alır; o gün zaten pekiştirme aldıysa bir önceki günün ödevini de pekiştirme olarak yazar. Bu nedenle alınan pekiştirme aylık 3 sınırına dahil edilmez.',
  },

  // 4. BAŞKANLIK, DENETMENLİK VE YÖNETİM
  {
    id: 'qa-5a-order',
    category: 'gorevler',
    articleRef: 'Madde 5a',
    importance: 'onemli',
    question: 'Grup başkanlığı sırası nasıl belirlenir ve ne kadar sürer? Sıra takası veya ders bırakma durumunda ne olur?',
    answer:
      'Her üye dönüşümlü olarak 1 ay grup başkanlığı yapar. Grup ilk kurulduğunda ilk başkanın görevi 2 haftadır (1 hafta ders öncesi + 1 hafta ilk ders haftası). Gönüllü çıkmazsa WhatsApp katılımcı listesindeki gerçek isim-soyisim alfabetik sırasına göre ilerler:\n• Genel A (1. Kur): En alttan üste (Z’den A’ya).\n• Genel B (2. Kur): En üstten alta (A’dan Z’ye).\nSırası gelen öğrenci, gönüllü başka bir öğrenciyle sıra takası yapabilir. Başkanlık süresinde dersleri bırakmak isteyen kişi ödev atmayı bırakabilir ancak başkanlık görevini süresi dolana kadar tamamlarsa banlanmaz.',
    attentionNote:
      'Rehberde kayıtlı takma ad değil, gerçek isim-soyisim sırası esastır (Dipnot [19]).',
  },
  {
    id: 'qa-5a-duties',
    category: 'gorevler',
    articleRef: 'Madde 5a, 5b, 5d, 5e',
    importance: 'onemli',
    question: 'Grup başkanının günlük ve haftalık görevleri nelerdir? Hangi şablon mesajları kullanır?',
    answer:
      '• Soru ve duyuru gruplarına girip duyuruları grubuna aktarır, soruları iletir (kurallarda açıkça yazan bir hükmü soru grubunda sorarsa ilgili maddeyi 3 kez kağıda yazıp atar).\n• Cuma günü gelecek haftanın ikili eşleştirmelerini (kişi sayısı tekse son 3 kişiyi A-B-C şeklinde, B’yi belirterek ve her hafta farklı kişilerle) yapar. Görev devri olan Cuma günü kontrolleri ve yeni eşleştirmeyi yapıp Cumartesi başlayacak yeni başkana devreder.\n• Ödevleri ertesi gün kontrol edip şu mesajı değiştirmeden atar: “Grubumu denetledim, herkes görevini yapmış” veya “Grubumu denetledim, … adlı kişi/kişiler kural ihlalinden dolayı pekiştirmeye kaldı.”\n• Eksik/ihmal yapanı gruptan çıkarır; pekiştirmeyi yapınca geri alıp pekiştirme ve ödevlerini şeffaflık için gruba iletir.\n• Gruptaki yazışmaları silemez, delilleri ortadan kaldıramaz; silerse iddiaları kabul etmiş sayılır.',
  },
  {
    id: 'qa-6-inspector',
    category: 'gorevler',
    articleRef: 'Madde 6a–6n',
    importance: 'bilgi',
    question: 'Denetmenlerin görevleri ve yetkileri nelerdir? Grup ne zaman birleştirilir veya kapatılır?',
    answer:
      'Denetmenler, yönetim tarafından 1 aylığına atanan ve 10 grubun üst denetimini (başkanların kuralları uygulayıp uygulamadığını) yapan kişilerdir; denetmenlik yapanlar zorunlu başkanlık görevini yapmış sayılır.\n• Gruptaki öğrenci sayısı 8’in altına düşerse üyeleri en düşük mevcutlu gruba aktarır (toplam 20’yi aşmayacak şekilde).\n• Bağlı grupları haftada 1 kez seçtiği 1 gün için denetler ve durum raporu atar. Ödev süresinden 24 saat geçmesine rağmen başkan ihmale pekiştirme vermemişse hem üyeye hem başkana pekiştirme verir.\n• Bir denetimde geçmişe dönük kaç ihmal görürse görsün bir öğrenciye tek seferde yalnızca 1 pekiştirme verir; birden fazla gün denetlese de sadece 1 gün için işlem uygular.\n• Bir grupta herhangi bir kural maddesinin hiç uygulanmadığını tespit ederse grubu kapatıp tüm üyeleri çıkarır (önceden yönetime şikayet eden üye hariç, o başka gruba aktarılır).\n• Dilediği zaman kelime ezberi görüşmesine dahil olabilir; saat sorduğunda üyeler 24 saat içinde cevap vermek zorundadır.',
  },
  {
    id: 'qa-7-8',
    category: 'gorevler',
    articleRef: 'Madde 7.1–7.4, 8.1–8.5',
    importance: 'bilgi',
    question: 'Başdenetmenler ve Yönetim Kurulu üyelerinin görevleri ve hakları nelerdir?',
    answer:
      '• Başdenetmenler: Daha önce başarılı denetmenlik yapanlardan seçilir; her kurun denetmenlerinden sorumludur, denetmen atama/görevden alma yetkisine sahiptir. Her türlü pekiştirme ödevinden muaftırlar; yalnızca hakaret, aşağılama veya tehdit durumlarında banlanırlar.\n• Yönetim Kurulu: Dr. Muhammet Ali Can tarafından belirlenir; platformdaki her faaliyet alanını (WhatsArapp, WhatsEnglish, WhatsHafız, İlahiyat-İhtisas, AYP, kitap yazımı) yürütür, haftalık istişare toplantılarına katılır, başdenetmen ve denetmenleri belirler.',
  },
  {
    id: 'qa-9q-9r-9t',
    category: 'gorevler',
    articleRef: 'Madde 9q, 9r, 9t',
    importance: 'onemli',
    question: 'Birden fazla Dr. Mac eğitimine veya üst kura katılanların başkanlık durumu nasıl olur?',
    answer:
      '• Aynı anda iki eğitimde (ör. WhatsArapp + WhatsEnglish) birden görevlendirilirseniz ikisinde birden başkanlık yapmazsınız; denetmene bildirip teyit ettirerek ikinci gruptaki sıranızı bir sonraki aya tehir ettirebilirsiniz (9q).\n• Ancak her eğitim için başkanlık/denetmenlik görevi ayrı ayrı yerine getirilir; İngilizcede başkanlık yapan Arapçada muaf sayılmaz (9r).\n• Her kurun grubu bağımsız kurulur; önceki kurlarda yapılan başkanlıklar yeni kurda saydırılamaz (9t).',
  },

  // 5. GENEL HÜKÜMLER VE AFİŞ PAYLAŞIMI
  {
    id: 'qa-9a',
    category: 'genel',
    articleRef: 'Madde 9a',
    importance: 'kritik',
    question: 'Soru, istek veya şikayet nereye bildirilir? Kuralları uygulamayan başkan/denetmene sessiz kalınırsa ne olur?',
    answer:
      'Tüm soru, istek ve şikayetler Instagram üzerinden https://www.instagram.com/dr.mac_whatsenglish hesabına yazılır. Başkan veya denetmen kuralları uygulamıyorsa ve üyeler sessiz kalıyorsa, durum fark edildiğinde gruptaki herkes çıkarılır ve grup feshedilir. Durumu şikayet eden üye ise çıkarılmaz, başka bir gruba aktarılır.',
    attentionNote:
      'Grup içinde Türk Ceza Kanunu’na aykırı bir eylem olursa derhal Instagram’dan bildirmek zorunludur; bildiren başka gruba aktarılır, bildirmeyen gruptan çıkarılır (Madde 9w).',
  },
  {
    id: 'qa-9b-9c-9e-9u',
    category: 'genel',
    articleRef: 'Madde 9b, 9c, 9e, 9n, 9u',
    importance: 'kritik',
    question: 'Paylaşım, özel mesaj, PDF ve telif yasakları nelerdir?',
    answer:
      '• Grup içinde ödev dışı yabancı belge, duyuru veya reklam paylaşmak yasaktır. Ödev ve kitap fotoğrafları yalnızca kendi ders grubu içinde paylaşılabilir; başka yerlerde (soru grubu dahil) paylaşılamaz.\n• WhatsEnglish dosyaları gruplar dışında hiçbir gerekçeyle paylaşılamaz.\n• Özelden kimseye mesaj atılmaz, arama yapılmaz ve rahatsız edilmez.\n• Yazarlardan kitabın PDF’sini istemek saygı dışıdır; kitap fotoğraflarını telif ihlali oluşturacak şekilde toplu paylaşanlar hakkında 5846 sayılı Fikir ve Sanat Eserleri Kanunu uyarınca yasal işlem yapılır.',
  },
  {
    id: 'qa-9d-9k-9m',
    category: 'genel',
    articleRef: 'Madde 9d, 9k, 9m',
    importance: 'kritik',
    question: 'Hastalık, sınav, düğün, cenaze veya seyahat gibi haklı mazeretlerde izin/istisna veriliyor mu?',
    answer:
      'Hayır. Eğitim sistemi “6 gün + 6 hafta tekrar” prensibine dayandığı ve binlerce öğrenci için kişiye özel takip kadrosu bulunmadığı için hiçbir mazerette (hastane raporu dahil) istisna veya ara verip kaldığı yerden devam hakkı tanınmaz. Ayrıca sistemde uyarı yapma uygulaması yoktur; herkes kuralları okuyup kendisi uygular.',
  },
  {
    id: 'qa-9f-9g',
    category: 'genel',
    articleRef: 'Madde 9f, 9g',
    importance: 'bilgi',
    question: '“Bu cümle şöyle de kurulabilir mi?” soruları ve yönetim ekibine yaklaşım nasıl olmalıdır?',
    answer:
      'Yoğunluk nedeniyle “cümle şu şekilde de kurulabilir mi?” tarzı sorular sorulmaması rica edilir. Yönetim ekibi tamamen gönüllü ve ücretsiz hizmet vermektedir; hizmeti yetersiz veya hatalı bulanlar gruptan ayrılabilir ancak ekibi üzücü, hakaret veya aşağılama içeren ifadeler kullanamaz.',
  },
  {
    id: 'qa-9h-afis',
    category: 'genel',
    articleRef: 'Madde 9h',
    importance: 'kritik',
    question: 'Aylık afiş paylaşımı zorunlu mudur? Nasıl ve ne zaman yapılır?',
    answer:
      'Evet, karşılıklı hizmet esasına göre her üye ayda 1 kez Dr. MAC eğitim afişini ve kayıt form linkini WhatsApp Durum’da paylaşır. Paylaşım belirlenen günde 20:00–23:59 arasında başlar ve 24 saat boyunca kalır. Ertesi gün 17:00–23:59 arasında (yarım saat kuralına takılmadan) paylaşma saati ve görüntüleme sayısının net göründüğü ekran görüntüsü gruba atılır.\nDurum atmayan veya geç atan öğrenci gruptan çıkarılıp pekiştirme alır ve ertesi gün yeniden 24 saatlik durum paylaşması istenir. 100’ün altında görüntüleme almak herhangi bir pekiştirme sebebi değildir.',
  },
  {
    id: 'qa-9h-muafiyet',
    category: 'genel',
    articleRef: 'Madde 9h',
    importance: 'onemli',
    question: 'Afiş paylaşımı ile pekiştirme muafiyeti nasıl kazanılır?',
    answer:
      'Afiş paylaşım gününde yapılan paylaşımlar 100 ve üzeri görüntüleme alırsa (ispatıyla birlikte) o ay içinde geçerli pekiştirme muafiyeti kazanılır ve aylık sınıra dahil edilmez (kelime ezberi pekiştirmesi hariç).\n• Kabul edilen platformlar: WhatsApp, Instagram, Facebook, Twitter (X), TikTok ve Next Sosyal (yalnızca bu 6 platform).\n• Her platformdan en fazla 1 muafiyet alınır; farklı platformlardan ayrı ayrı muafiyet kazanılabilir (ör. WhatsApp + TikTok + Next Sosyal = 3 muafiyet).\n• Çevredeki kişilerin (kardeş, çocuk, arkadaş) sosyal medya hesaplarından yaptırılan ve ispatlanan paylaşımlar da muafiyet kazandırır.\n• Muafiyet yalnızca afiş gününde yapılan paylaşımlar için geçerlidir ve bir sonraki afiş dönemine kadar kullanılabilir.',
  },
  {
    id: 'qa-9i-9v-9x',
    category: 'genel',
    articleRef: 'Madde 9i, 9v, 9x',
    importance: 'onemli',
    question: 'Kurallarla çelişen sözler, yanlış verilen pekiştirme veya eşler arası ihtilaf durumunda ne yapılır?',
    answer:
      '• Çelişki durumu (9i): Topluluk Kuralları ile başkan, denetmen veya Muhammet Ali Can Hoca’nın sözü çelişirse Topluluk Kuralları esas alınır. Başka grupta kuralın uygulanmadığını iddia eden kişi bunu ispatla mükelleftir; edemezse itham nedeniyle pekiştirme alır.\n• Yanlış pekiştirme telafisi (9v): Kurallara uyduğu halde yanlışlıkla pekiştirme alıp bunu yapan öğrenci, sonraki ilk gerçek ihlalinde pekiştirmeden muaf sayılır.\n• Eşler arası ihtilaf (9x): Ezber/diyalog konusunda taraflardan biri iddiada bulunup diğeri inkar ederse yeniden görüşme yapılır; kaydın başında “bu görüşmenin kayıt altına alınıp Muhammet Ali Can Hoca’ya gönderilmesine rızam vardır.” denerek görüntülü-sesli kayıt alınır ve ihtilaf sürerse hocaya gönderilir.',
  },
  {
    id: 'qa-9j-9z-9aa',
    category: 'genel',
    articleRef: 'Madde 9j, 9z, 9.aa, 9.ab, 9.ac',
    importance: 'bilgi',
    question: 'Sertifika veriliyor mu? Bildirim kalıpları harfiyen aynı olmak zorunda mı? Grup düzeni kuralları nelerdir?',
    answer:
      '• Belge (9j): Katılım sertifikası verilmez; bitirme sınavından 70 üstü alanlara resmi geçerliliği olmayan (e-Devlet’te görünmeyen) takdir belgesi verilir.\n• Bildirim esnekliği (9z): Bildirim cümleleri kelime kelimesine tutmak zorunda değildir ancak anlam değişmemelidir (ör. “kelime ses kaydı” yerine “kelime ezberi” yazmak kabul edilmez).\n• Sorumluluk sınırı (9.aa): Öğrenciler bu Topluluk Kurallarında yazmayan hiçbir şeyden sorumlu değildir.\n• Grup düzeni (9.ab, 9.ac): Tartışmalar uzatılmaz, aynı fikirler tekrar tekrar yazılıp grup meşgul edilmez; grup denetimini engelleyen üyeler pekiştirme alır.',
  },

  // 6. GÖRME ENGELLİ ÖĞRENCİLER
  {
    id: 'qa-10',
    category: 'gorme-engelli',
    articleRef: 'Madde 10a–10h',
    importance: 'onemli',
    question: 'Görme engelli öğrenciler için geçerli özel kolaylıklar ve kurallar nelerdir?',
    answer:
      '• Başkanlık ve denetmenlik görevlerinden muaftırlar (10a).\n• Ödevleri kağıda değil sanal ortamda yazılı olarak hazırlayabilirler; günlük kalem renginin önemi yoktur (10b, 10c).\n• Ödev kontrollerinde hatalı cümlelerin kendisini değil, yalnızca hata yaptıkları soru kodlarını yazıp okurlar (ör. “23a, 23d ve 23g maddelerinde hata yaptım”) (10d).\n• Aylık pekiştirme hakları 6’dır; pekiştirme ödevlerini ve 60 altı alınan konu anlama testinin sorularını (cevap şıklarıyla) üçer kez seslendirip gönderirler (10e).\n• 3 kişilik eşleştirmelere 3. kişi olarak eklenirler: karşı tarafa kelime ezberi verirler ancak karşı tarafın ezberini dinlemezler (10g).\n• Aylık afiş paylaşımını hem normal resim hem de verilen metin olarak yaparlar (10h).\n• Bu maddeler dışındaki tüm genel kurallardan sorumludurlar (10f).',
  },
];
