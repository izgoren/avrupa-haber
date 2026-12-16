export type NameSourceType = 'kuran' | 'islami';

export type NameThemeId =
  | 'tumu'
  | 'cennet'
  | 'nur'
  | 'sahabiye'
  | 'rahmet'
  | 'ahlak';

export type NameRole = 'both' | 'first' | 'second';

export interface IslamicGirlName {
  id: string;
  name: string;
  source: NameSourceType;
  reference: string;
  theme: Exclude<NameThemeId, 'tumu'>;
  shortMeaning: string;
  meaning: string;
  syllables: number;
  role: NameRole;
  semanticGroup: string;
}

export interface NameSourceOption {
  id: 'tumu' | NameSourceType;
  label: string;
}

export interface NameThemeOption {
  id: NameThemeId;
  label: string;
}

export const NAME_SOURCE_OPTIONS: NameSourceOption[] = [
  { id: 'tumu', label: 'Tümü' },
  { id: 'kuran', label: "Kur'an'da Geçen" },
  { id: 'islami', label: 'İslami & Sahabiye' },
];

export const NAME_THEME_OPTIONS: NameThemeOption[] = [
  { id: 'tumu', label: 'Tüm Anlamlar' },
  { id: 'cennet', label: 'Cennet & Bereket' },
  { id: 'nur', label: 'Nur & Hikmet' },
  { id: 'sahabiye', label: 'Peygamber Ailesi & Sahabiye' },
  { id: 'rahmet', label: 'Rahmet & Huzur' },
  { id: 'ahlak', label: 'Güzel Ahlak & Zarafet' },
];

export const THEME_SHORT_LABELS: Record<Exclude<NameThemeId, 'tumu'>, string> = {
  cennet: 'Cennet & Bereket',
  nur: 'Nur & Hikmet',
  sahabiye: 'Sahabiye & Ehl-i Beyt',
  rahmet: 'Rahmet & Huzur',
  ahlak: 'Ahlak & Zarafet',
};

export const ISLAMIC_GIRL_NAMES: IslamicGirlName[] = [
  // Kur'an'da doğrudan geçen isimler ve kavramlar (doğrulanmış sure/ayet kaynaklarıyla)
  {
    id: 'meryem',
    name: 'Meryem',
    source: 'kuran',
    reference: 'Meryem Suresi, 16-34 · Âl-i İmrân, 42',
    theme: 'sahabiye',
    shortMeaning: 'İffetli, Allah’a adanmış ve seçkin',
    meaning:
      'Kur’an’da adına sure indirilen ve övülen Hz. İsa’nın annesi; iffet, ihlas ve ibadete adanmışlığın timsali.',
    syllables: 2,
    role: 'both',
    semanticGroup: 'devotion',
  },
  {
    id: 'kevser',
    name: 'Kevser',
    source: 'kuran',
    reference: 'Kevser Suresi, 1',
    theme: 'cennet',
    shortMeaning: 'Cennet nehri, bolluk ve bitmeyen bereket',
    meaning:
      'Cennette Peygamber Efendimize (s.a.v.) ihsan edilen mübarek nehir; tükenmeyen hayır, bolluk ve bereket.',
    syllables: 2,
    role: 'both',
    semanticGroup: 'water-paradise',
  },
  {
    id: 'nur',
    name: 'Nur',
    source: 'kuran',
    reference: 'Nûr Suresi, 35',
    theme: 'nur',
    shortMeaning: 'İlahi ışık, aydınlık ve gönül ferahlığı',
    meaning:
      'Göklerin ve yerin nuruna işaret eden ilahi aydınlık; gönlü ve yolu ışıtıp berraklaştıran güzellik.',
    syllables: 1,
    role: 'second',
    semanticGroup: 'light',
  },
  {
    id: 'duha',
    name: 'Duha',
    source: 'kuran',
    reference: 'Duhâ Suresi, 1',
    theme: 'nur',
    shortMeaning: 'Kuşluk vakti, aydınlık ve umutlu sabah',
    meaning:
      'Güneşin yükselip dünyayı yumuşakça aydınlattığı kuşluk vakti; ferahlık ve yeni başlangıç müjdesi.',
    syllables: 2,
    role: 'both',
    semanticGroup: 'dawn',
  },
  {
    id: 'fecr',
    name: 'Fecr',
    source: 'kuran',
    reference: 'Fecr Suresi, 1',
    theme: 'nur',
    shortMeaning: 'Şafak vakti, tan yerinin ağarması',
    meaning:
      'Karanlığın yerini aydınlığa bıraktığı şafak vakti; tazelik, arınma ve yeni bir günün bereketi.',
    syllables: 1,
    role: 'second',
    semanticGroup: 'dawn',
  },
  {
    id: 'safa',
    name: 'Safa',
    source: 'kuran',
    reference: 'Bakara Suresi, 158',
    theme: 'rahmet',
    shortMeaning: 'Saflık, duruluk ve gönül huzuru',
    meaning:
      'Kâbe yakınındaki mübarek tepe; bulanıklıktan uzak saf gönül, iç dinginliği ve berraklık.',
    syllables: 2,
    role: 'both',
    semanticGroup: 'purity',
  },
  {
    id: 'merve',
    name: 'Merve',
    source: 'kuran',
    reference: 'Bakara Suresi, 158',
    theme: 'rahmet',
    shortMeaning: 'Mübarek tepe, vefa ve gayret',
    meaning:
      'Hz. Hacer’in tevekkül ve gayretinin hatırasını taşıyan, haccın sembollerinden mübarek tepe.',
    syllables: 2,
    role: 'both',
    semanticGroup: 'sacred-place',
  },
  {
    id: 'selsebil',
    name: 'Selsebil',
    source: 'kuran',
    reference: 'İnsân Suresi, 18',
    theme: 'cennet',
    shortMeaning: 'Cennette tatlı ve serin akan pınar',
    meaning:
      'Cennette içimi kolay, tatlı, berrak ve serin akan mübarek su kaynağı.',
    syllables: 3,
    role: 'second',
    semanticGroup: 'water-paradise',
  },
  {
    id: 'tesnim',
    name: 'Tesnim',
    source: 'kuran',
    reference: 'Mutaffifîn Suresi, 27',
    theme: 'cennet',
    shortMeaning: 'Cennette en yüce yerden akan pınar',
    meaning:
      'Allah’a yakın kulların içeceği, cennetin en yüksek makamından süzülen mübarek çeşme.',
    syllables: 2,
    role: 'both',
    semanticGroup: 'water-paradise',
  },
  {
    id: 'asel',
    name: 'Asel',
    source: 'kuran',
    reference: 'Muhammed Suresi, 15',
    theme: 'cennet',
    shortMeaning: 'Cennet ırmaklarından süzme bal, şifa',
    meaning:
      'Cennette akan saf ve süzme bal ırmağı; tatlı dil, gönül yumuşaklığı ve şifa vesilesi.',
    syllables: 2,
    role: 'both',
    semanticGroup: 'sweetness',
  },
  {
    id: 'ravza',
    name: 'Ravza',
    source: 'kuran',
    reference: 'Şûrâ Suresi, 22 · Rûm, 15',
    theme: 'cennet',
    shortMeaning: 'Cennet bahçesi, yemyeşil gül bahçesi',
    meaning:
      'Suyu bol, çiçeklerle bezenmiş huzurlu cennet bahçesi; aynı zamanda Ravza-i Mutahhara’nın zarif hatırası.',
    syllables: 2,
    role: 'both',
    semanticGroup: 'garden',
  },
  {
    id: 'eslem',
    name: 'Eslem',
    source: 'kuran',
    reference: 'Bakara Suresi, 112 · Sâffât, 103',
    theme: 'rahmet',
    shortMeaning: 'Allah’a teslim olan, esenlikte olan',
    meaning:
      'Gönülden Allah’a teslim olan, her türlü kötülükten korunmuş, selamet ve güven içinde bulunan.',
    syllables: 2,
    role: 'both',
    semanticGroup: 'peace',
  },
  {
    id: 'ebrar',
    name: 'Ebrar',
    source: 'kuran',
    reference: 'İnsân Suresi, 5 · Mutaffifîn, 22',
    theme: 'ahlak',
    shortMeaning: 'İyiler, sadıklar ve hayır sahipleri',
    meaning:
      'Özü sözü doğru, anne babasına ve insanlara karşı iyilikle davranan, hayırda yarışan seçkin kullar.',
    syllables: 2,
    role: 'both',
    semanticGroup: 'virtue',
  },
  {
    id: 'ahsen',
    name: 'Ahsen',
    source: 'kuran',
    reference: 'Tîn Suresi, 4 · Mülk, 2',
    theme: 'ahlak',
    shortMeaning: 'En güzel, en kusursuz ve zarif',
    meaning:
      'Yaratılışta ve davranışta en güzel olan; iyiliği ve estetiği en zarif biçimde taşıyan.',
    syllables: 2,
    role: 'both',
    semanticGroup: 'beauty',
  },
  {
    id: 'yusra',
    name: 'Yüsra',
    source: 'kuran',
    reference: 'Leyl Suresi, 7 · İnşirâh, 5-6',
    theme: 'rahmet',
    shortMeaning: 'Kolaylık, ferahlık ve hayra yöneliş',
    meaning:
      'Her zorluğun ardından gelen ilahi kolaylık, bereketli rahatlık ve gönül ferahlığı.',
    syllables: 2,
    role: 'both',
    semanticGroup: 'ease',
  },
  {
    id: 'ikra',
    name: 'İkra',
    source: 'kuran',
    reference: 'Alak Suresi, 1',
    theme: 'nur',
    shortMeaning: 'Oku; ilim, hikmet ve ilk vahiy',
    meaning:
      'Kur’an-ı Kerim’in inen ilk emri; öğrenmeye, tefekküre, ilme ve aydınlığa açılan kapı.',
    syllables: 2,
    role: 'first',
    semanticGroup: 'wisdom',
  },
  {
    id: 'firdevs',
    name: 'Firdevs',
    source: 'kuran',
    reference: 'Kehf Suresi, 107 · Mü’minûn, 11',
    theme: 'cennet',
    shortMeaning: 'Cennetin en yüce ve bereketli makamı',
    meaning:
      'Her türlü güzelliği ve nimeti içinde barındıran, cennetin en yüksek bahçesi.',
    syllables: 2,
    role: 'second',
    semanticGroup: 'garden',
  },
  {
    id: 'meva',
    name: 'Meva',
    source: 'kuran',
    reference: 'Necm Suresi, 15 · Secde, 19',
    theme: 'cennet',
    shortMeaning: 'Huzurlu yurt, cennet sığınağı',
    meaning:
      'Güvenle sığınılan huzurlu yuva; Kur’an’da müminler için müjdelenen Me’vâ cenneti.',
    syllables: 2,
    role: 'both',
    semanticGroup: 'garden',
  },
  {
    id: 'sidra',
    name: 'Sidra',
    source: 'kuran',
    reference: 'Necm Suresi, 14',
    theme: 'nur',
    shortMeaning: 'Göklerin en yüce sınırı, manevi yükseklik',
    meaning:
      'Sidretü’l-Müntehâ’dan ilham alan; ulviyet, derinlik ve manevi yüceliği simgeleyen isim.',
    syllables: 2,
    role: 'both',
    semanticGroup: 'elevation',
  },
  {
    id: 'afnan',
    name: 'Afnan',
    source: 'kuran',
    reference: 'Rahmân Suresi, 48',
    theme: 'cennet',
    shortMeaning: 'Cennet ağaçlarının taze ve zarif dalları',
    meaning:
      'Rahmân Suresi’nde cennet bahçelerinin bereketli, taze ve gölgeli dallarını anlatan güzel kelime.',
    syllables: 2,
    role: 'second',
    semanticGroup: 'nature-paradise',
  },
  {
    id: 'lina',
    name: 'Lina',
    source: 'kuran',
    reference: 'Haşr Suresi, 5',
    theme: 'cennet',
    shortMeaning: 'Taze hurma fidanı, incelik ve yumuşaklık',
    meaning:
      'Yumuşak huyluluk, tazelik ve bereketi simgeleyen; Kur’an’da geçen zarif hurma fidanı.',
    syllables: 2,
    role: 'both',
    semanticGroup: 'nature-paradise',
  },
  {
    id: 'tuba',
    name: 'Tuba',
    source: 'kuran',
    reference: 'Ra’d Suresi, 29',
    theme: 'cennet',
    shortMeaning: 'Müjde, hoşluk ve cennet ağacı',
    meaning:
      'İman edip güzel işler yapanlara müjdelenen ebedi mutluluk, güzellik ve cennet ağacı.',
    syllables: 2,
    role: 'both',
    semanticGroup: 'blessing',
  },
  {
    id: 'sena',
    name: 'Sena',
    source: 'kuran',
    reference: 'Nûr Suresi, 43',
    theme: 'nur',
    shortMeaning: 'Parıltı, ışık, övgü ve yücelik',
    meaning:
      'Göz kamaştıran aydınlık ve parıltı; aynı zamanda şükür, övgü ve gönülden takdir.',
    syllables: 2,
    role: 'both',
    semanticGroup: 'light',
  },
  {
    id: 'sema',
    name: 'Sema',
    source: 'kuran',
    reference: 'Bakara Suresi, 22 · Mülk, 3',
    theme: 'nur',
    shortMeaning: 'Gökyüzü, enginlik ve yücelik',
    meaning:
      'Sonsuz gök kubbe; ferahlık, yüksek ideal ve berrak bakış açısının simgesi.',
    syllables: 2,
    role: 'both',
    semanticGroup: 'elevation',
  },
  {
    id: 'busra',
    name: 'Büşra',
    source: 'kuran',
    reference: 'Bakara Suresi, 97 · Yûnus, 64',
    theme: 'rahmet',
    shortMeaning: 'Sevindirici haber, hayırlı müjde',
    meaning:
      'Gönüllere sevinç ve umut getiren güzel haber; dünya ve ahirette müjdelenen hayır.',
    syllables: 2,
    role: 'both',
    semanticGroup: 'blessing',
  },
  {
    id: 'husna',
    name: 'Hüsna',
    source: 'kuran',
    reference: 'A’râf Suresi, 180 · Leyl, 6',
    theme: 'ahlak',
    shortMeaning: 'En güzel, en hayırlı ve zarif',
    meaning:
      'Güzelliğin en seçkin ve en hayırlı hali; Esmaü’l-Hüsna’nın zarafetini hatırlatan isim.',
    syllables: 2,
    role: 'both',
    semanticGroup: 'beauty',
  },
  {
    id: 'beyza',
    name: 'Beyza',
    source: 'kuran',
    reference: 'A’râf Suresi, 108 · Tâhâ, 22',
    theme: 'nur',
    shortMeaning: 'Lekesiz, bembeyaz ve berrak aydınlık',
    meaning:
      'Tertemiz, günahsız ve aydınlık; gönül berraklığını ve duruluğu simgeleyen isim.',
    syllables: 2,
    role: 'both',
    semanticGroup: 'purity',
  },
  {
    id: 'sifa',
    name: 'Şifa',
    source: 'kuran',
    reference: 'İsrâ Suresi, 82 · Yûnus, 57',
    theme: 'rahmet',
    shortMeaning: 'Gönüllere deva, iyileşme ve ferahlık',
    meaning:
      'Kur’an’ın müminler için şifa ve rahmet oluşuna işaret eden; kalplere dinginlik veren isim.',
    syllables: 2,
    role: 'second',
    semanticGroup: 'healing',
  },
  {
    id: 'rahmet',
    name: 'Rahmet',
    source: 'kuran',
    reference: 'A’râf Suresi, 156 · Enbiyâ, 107',
    theme: 'rahmet',
    shortMeaning: 'İlahi merhamet, şefkat ve bereket',
    meaning:
      'Her şeyi kuşatan ilahi şefkat, esirgeme ve kalplere sıcaklık veren bereket.',
    syllables: 2,
    role: 'second',
    semanticGroup: 'mercy',
  },
  {
    id: 'insirah',
    name: 'İnşirah',
    source: 'kuran',
    reference: 'İnşirâh Suresi, 1',
    theme: 'rahmet',
    shortMeaning: 'Gönül ferahlığı, iç huzuru ve açılma',
    meaning:
      'Göğsün ferahlaması, darlıktan genişliğe kavuşma ve içten gelen derin dinginlik.',
    syllables: 3,
    role: 'second',
    semanticGroup: 'ease',
  },
  {
    id: 'reyhan',
    name: 'Reyhan',
    source: 'kuran',
    reference: 'Rahmân Suresi, 12 · Vâkıa, 89',
    theme: 'cennet',
    shortMeaning: 'Güzel kokulu fesleğen, cennet nimeti',
    meaning:
      'Hoş kokulu çiçek, bereketli rızık ve Kur’an’da cennet ehli için zikredilen ferahlık.',
    syllables: 2,
    role: 'both',
    semanticGroup: 'fragrance',
  },
  {
    id: 'zulal',
    name: 'Zülal',
    source: 'kuran',
    reference: 'Mürselât Suresi, 27',
    theme: 'cennet',
    shortMeaning: 'Saf, berrak, serin ve tatlı su',
    meaning:
      'İçene ferahlık veren, saf, berrak ve hafif tatlı su; duru ve dingin mizaç.',
    syllables: 2,
    role: 'both',
    semanticGroup: 'water-paradise',
  },
  {
    id: 'isra',
    name: 'İsra',
    source: 'kuran',
    reference: 'İsrâ Suresi, 1',
    theme: 'nur',
    shortMeaning: 'Mübarek gece yolculuğu, manevi yükseliş',
    meaning:
      'Peygamber Efendimizin (s.a.v.) Mescid-i Haram’dan Mescid-i Aksa’ya uzanan mübarek yolculuğu.',
    syllables: 2,
    role: 'both',
    semanticGroup: 'elevation',
  },
  {
    id: 'nisa',
    name: 'Nisa',
    source: 'kuran',
    reference: 'Nisâ Suresi, 1',
    theme: 'ahlak',
    shortMeaning: 'Zarafet, merhamet ve kadın onuru',
    meaning:
      'Kur’an-ı Kerim’de kadınların haklarına ve değerine ışık tutan surenin adı.',
    syllables: 2,
    role: 'both',
    semanticGroup: 'grace',
  },
  {
    id: 'irem',
    name: 'İrem',
    source: 'kuran',
    reference: 'Fecr Suresi, 7',
    theme: 'cennet',
    shortMeaning: 'Cennet bahçesine benzetilen güzellik',
    meaning:
      'Göz alıcı güzelliği ve zarafeti çağrıştıran, Fecr Suresi’nde zikredilen kadim isim.',
    syllables: 2,
    role: 'first',
    semanticGroup: 'garden',
  },
  {
    id: 'nida',
    name: 'Nida',
    source: 'kuran',
    reference: 'Meryem Suresi, 3',
    theme: 'rahmet',
    shortMeaning: 'İçten yakarış, gönülden sesleniş',
    meaning:
      'Hz. Zekeriyya’nın Rabbine gizlice ve içtenlikle yaptığı dua gibi samimi gönül sesi.',
    syllables: 2,
    role: 'both',
    semanticGroup: 'prayer',
  },
  {
    id: 'huda',
    name: 'Hüda',
    source: 'kuran',
    reference: 'Bakara Suresi, 2',
    theme: 'nur',
    shortMeaning: 'Doğru yol, hidayet ve rehberlik',
    meaning:
      'Hakikate ve hayra ulaştıran doğru yol; karanlıkta yön gösteren manevi rehberlik.',
    syllables: 2,
    role: 'second',
    semanticGroup: 'guidance',
  },
  {
    id: 'berra',
    name: 'Berra',
    source: 'kuran',
    reference: 'Abese Suresi, 16 (Berere kökü)',
    theme: 'ahlak',
    shortMeaning: 'Hayırsever, doğru sözlü ve tertemiz',
    meaning:
      'İyilikle anılan, sözüne sadık, merhametli ve gönlü tertemiz olan hanım.',
    syllables: 2,
    role: 'both',
    semanticGroup: 'virtue',
  },
  {
    id: 'ecrin',
    name: 'Ecrin',
    source: 'kuran',
    reference: 'Kehf Suresi, 2 · Mülk, 12 (Ecr kökü)',
    theme: 'rahmet',
    shortMeaning: 'Allah’ın hediyesi, güzel mükâfat',
    meaning:
      'İyiliğin ve sabrın karşılığı olarak ihsan edilen değerli hediye ve güzel ödül.',
    syllables: 2,
    role: 'first',
    semanticGroup: 'blessing',
  },
  {
    id: 'selva',
    name: 'Selva',
    source: 'kuran',
    reference: 'Bakara Suresi, 57 · Tâhâ, 80',
    theme: 'rahmet',
    shortMeaning: 'Gönlü teselli eden bereketli nimet',
    meaning:
      'Zorlukta gönle ferahlık ve teselli veren ilahi ikram; yumuşak ve huzurlu mizaç.',
    syllables: 2,
    role: 'both',
    semanticGroup: 'ease',
  },
  {
    id: 'ikram',
    name: 'İkram',
    source: 'kuran',
    reference: 'Rahmân Suresi, 27 · 78',
    theme: 'ahlak',
    shortMeaning: 'Cömertlik, lütuf ve gönül zenginliği',
    meaning:
      'Değer verme, ağırlama ve paylaşma güzelliği; Rahmân Suresi’nde yüce sıfatlarla anılan kavram.',
    syllables: 2,
    role: 'second',
    semanticGroup: 'generosity',
  },
  {
    id: 'ihsan',
    name: 'İhsan',
    source: 'kuran',
    reference: 'Rahmân Suresi, 60 · Nahl, 90',
    theme: 'ahlak',
    shortMeaning: 'İyilik, güzellik ve kalbi uyanıklık',
    meaning:
      'Her işi en güzel biçimde yapma; Allah’ı görüyormuşçasına bilinçle ve iyilikle yaşama.',
    syllables: 2,
    role: 'second',
    semanticGroup: 'virtue',
  },
  {
    id: 'saliha',
    name: 'Saliha',
    source: 'kuran',
    reference: 'Tahrîm Suresi, 5 · Nahl, 97',
    theme: 'ahlak',
    shortMeaning: 'İyi, dürüst ve güzel amelli',
    meaning:
      'Doğruluktan ayrılmayan, hayırlı işlere yönelen, güvenilir ve huzur yayan hanım.',
    syllables: 3,
    role: 'both',
    semanticGroup: 'virtue',
  },
  {
    id: 'kerime',
    name: 'Kerime',
    source: 'kuran',
    reference: 'Neml Suresi, 29',
    theme: 'ahlak',
    shortMeaning: 'Cömert, soylu ve yüksek gönüllü',
    meaning:
      'Eli ve gönlü açık, ağırbaşlı, saygın ve iyilikte öncü olan değerli kız evlat.',
    syllables: 3,
    role: 'both',
    semanticGroup: 'generosity',
  },
  {
    id: 'melek',
    name: 'Melek',
    source: 'kuran',
    reference: 'Bakara Suresi, 30',
    theme: 'nur',
    shortMeaning: 'Nurani, masum ve iyilik timsali',
    meaning:
      'Saf, yumuşak huylu, kırıcı olmayan ve çevresine huzur yayan masum güzellik.',
    syllables: 2,
    role: 'both',
    semanticGroup: 'purity',
  },
  {
    id: 'nehir',
    name: 'Nehir',
    source: 'kuran',
    reference: 'Bakara Suresi, 25 (Enhâr kökü)',
    theme: 'cennet',
    shortMeaning: 'Bereketli akan su, berraklık ve hayat',
    meaning:
      'Cennet tasvirlerinde sıkça geçen berrak akarsular gibi hayat, bereket ve akıcılık.',
    syllables: 2,
    role: 'both',
    semanticGroup: 'water-paradise',
  },
  {
    id: 'kamer',
    name: 'Kamer',
    source: 'kuran',
    reference: 'Kamer Suresi, 1',
    theme: 'nur',
    shortMeaning: 'Ay ışığı, zarafet ve dingin aydınlık',
    meaning:
      'Geceyi yumuşakça aydınlatan dolunay gibi duru, sakin ve zarif güzellik.',
    syllables: 2,
    role: 'second',
    semanticGroup: 'light',
  },
  {
    id: 'cennet',
    name: 'Cennet',
    source: 'kuran',
    reference: 'Bakara Suresi, 25 · Âl-i İmrân, 133',
    theme: 'cennet',
    shortMeaning: 'Huzur, mutluluk ve sonsuz güzellik yurdu',
    meaning:
      'Gönlün aradığı mutlak huzur, bereketli bahçe ve ebedi saadet yurdu.',
    syllables: 2,
    role: 'both',
    semanticGroup: 'garden',
  },
  {
    id: 'ihlas',
    name: 'İhlas',
    source: 'kuran',
    reference: 'İhlâs Suresi · Beyyine, 5',
    theme: 'ahlak',
    shortMeaning: 'Samimiyet, içtenlik ve saf bağlılık',
    meaning:
      'Gösterişten uzak, kalpten gelen duru niyet, sadakat ve sarsılmaz içtenlik.',
    syllables: 2,
    role: 'second',
    semanticGroup: 'devotion',
  },

  // İslami gelenek, Peygamber ailesi ve Sahabiye hanımların isimleri
  {
    id: 'elif',
    name: 'Elif',
    source: 'islami',
    reference: 'Kur’an Harflerinin İlki · İslami Gelenek',
    theme: 'ahlak',
    shortMeaning: 'Doğruluk, zarafet, ülfet ve dostluk',
    meaning:
      'Kur’an alfabesinin ilk ve dik harfi; doğruluğu, inceliği, sıcak dostluğu ve birliği simgeler.',
    syllables: 2,
    role: 'first',
    semanticGroup: 'grace',
  },
  {
    id: 'zeyneb',
    name: 'Zeyneb',
    source: 'islami',
    reference: 'Hz. Peygamber’in (s.a.v.) Kızı · Sahabiye',
    theme: 'sahabiye',
    shortMeaning: 'Babasının süsü, kıymetli ve zarif',
    meaning:
      'Peygamber Efendimizin (s.a.v.) büyük kızı ve değerli sahabiye hanımların ismi; güzel kokulu ve kıymetli.',
    syllables: 2,
    role: 'both',
    semanticGroup: 'noble-lineage',
  },
  {
    id: 'fatima',
    name: 'Fatıma',
    source: 'islami',
    reference: 'Hz. Peygamber’in (s.a.v.) Kızı · Ehl-i Beyt',
    theme: 'sahabiye',
    shortMeaning: 'Kötülüklerden korunmuş, arınmış',
    meaning:
      'Peygamber Efendimizin (s.a.v.) sevgili kızı Hz. Fatıma; iffet, sabır, merhamet ve hanımefendiliğin örneği.',
    syllables: 3,
    role: 'first',
    semanticGroup: 'noble-lineage',
  },
  {
    id: 'hatice',
    name: 'Hatice',
    source: 'islami',
    reference: 'Müminlerin Annesi Hz. Hatice (r.a.)',
    theme: 'sahabiye',
    shortMeaning: 'Sadakat, vakar ve öncü mümin',
    meaning:
      'Peygamber Efendimizin (s.a.v.) ilk eşi ve İslam’ı ilk kabul eden mübarek hanım; vefa ve asalet sembolü.',
    syllables: 3,
    role: 'first',
    semanticGroup: 'noble-lineage',
  },
  {
    id: 'aise',
    name: 'Aişe',
    source: 'islami',
    reference: 'Müminlerin Annesi Hz. Aişe (r.a.)',
    theme: 'sahabiye',
    shortMeaning: 'Diri, bereketli ömür ve ilim sahibi',
    meaning:
      'İlim, zekâ ve hadis rivayetiyle İslam tarihine ışık tutan müminlerin annesi Hz. Aişe’nin ismi.',
    syllables: 3,
    role: 'first',
    semanticGroup: 'wisdom',
  },
  {
    id: 'hafsa',
    name: 'Hafsa',
    source: 'islami',
    reference: 'Müminlerin Annesi Hz. Hafsa (r.a.)',
    theme: 'sahabiye',
    shortMeaning: 'Koruyan, emanet bilinci ve vakar',
    meaning:
      'Kur’an-ı Kerim mushafının emanet edildiği müminlerin annesi Hz. Hafsa; güvenilirlik ve sağlam duruş.',
    syllables: 2,
    role: 'both',
    semanticGroup: 'trust',
  },
  {
    id: 'amine',
    name: 'Amine',
    source: 'islami',
    reference: 'Hz. Peygamber’in (s.a.v.) Annesi',
    theme: 'sahabiye',
    shortMeaning: 'Güven veren, huzurlu ve emin',
    meaning:
      'Peygamber Efendimizin (s.a.v.) annesi; gönlü emin, şefkatli, korkudan uzak ve güven veren.',
    syllables: 3,
    role: 'first',
    semanticGroup: 'peace',
  },
  {
    id: 'asiye',
    name: 'Asiye',
    source: 'islami',
    reference: 'Tahrîm Suresi, 11 (Rivayetlerdeki İsmi)',
    theme: 'sahabiye',
    shortMeaning: 'Teselli eden, şefkatli ve dirençli',
    meaning:
      'Kur’an’da imanı ve duasıyla örnek gösterilen mübarek hanım; gönülleri onaran şefkat ve sarsılmaz iman.',
    syllables: 3,
    role: 'first',
    semanticGroup: 'devotion',
  },
  {
    id: 'hanne',
    name: 'Hanne',
    source: 'islami',
    reference: 'Âl-i İmrân, 35 · Hz. Meryem’in Annesi',
    theme: 'sahabiye',
    shortMeaning: 'Merhametli, şefkatli ve gönülden dua eden',
    meaning:
      'Hz. Meryem’i Allah yoluna adayan mübarek anne; incelik, şefkat ve adanmış annelik.',
    syllables: 2,
    role: 'both',
    semanticGroup: 'mercy',
  },
  {
    id: 'sare',
    name: 'Sare',
    source: 'islami',
    reference: 'Hz. İbrahim’in (a.s.) Eşi · İslami Tarih',
    theme: 'sahabiye',
    shortMeaning: 'Saf, seçkin, hanımefendi ve neşe kaynağı',
    meaning:
      'Hz. İbrahim’in (a.s.) eşi Hz. Sare; duru asalet, zarafet ve evine sevinç getiren hanım.',
    syllables: 2,
    role: 'both',
    semanticGroup: 'grace',
  },
  {
    id: 'hacer',
    name: 'Hacer',
    source: 'islami',
    reference: 'Hz. İsmail’in (a.s.) Annesi · Zemzem Hatırası',
    theme: 'sahabiye',
    shortMeaning: 'Tevekkül, sabır ve azimli anne',
    meaning:
      'Safa ile Merve arasındaki gayretiyle Zemzem’e vesile olan Hz. Hacer; güven ve teslimiyet örneği.',
    syllables: 2,
    role: 'both',
    semanticGroup: 'trust',
  },
  {
    id: 'sumeyye',
    name: 'Sümeyye',
    source: 'islami',
    reference: 'İslam’ın İlk Şehidesi Hz. Sümeyye (r.a.)',
    theme: 'sahabiye',
    shortMeaning: 'Yüce, yüksek mertebeli ve cesur',
    meaning:
      'İmanı uğruna sarsılmaz bir duruş sergileyen İslam’ın ilk şehidesi; yücelik ve onur timsali.',
    syllables: 3,
    role: 'first',
    semanticGroup: 'elevation',
  },
  {
    id: 'rumeysa',
    name: 'Rümeysa',
    source: 'islami',
    reference: 'Sahabiye Ümmü Süleym (r.a.)',
    theme: 'sahabiye',
    shortMeaning: 'Sabırlı, vefalı ve parlak yıldız',
    meaning:
      'Hikmeti ve sabrıyla tanınan değerli sahabiye hanımın ismi; gökyüzünde ışıldayan zarif yıldız.',
    syllables: 3,
    role: 'first',
    semanticGroup: 'light',
  },
  {
    id: 'esma',
    name: 'Esma',
    source: 'islami',
    reference: 'Hz. Esma bint Ebî Bekir (r.a.) · Sahabiye',
    theme: 'sahabiye',
    shortMeaning: 'Yüce isimler, yüksek ahlak ve cesaret',
    meaning:
      'Hicret yolunda gösterdiği cesaret ve fedakârlıkla anılan sahabiye hanım; yüksek mertebe ve asalet.',
    syllables: 2,
    role: 'both',
    semanticGroup: 'elevation',
  },
  {
    id: 'rukiyye',
    name: 'Rukiyye',
    source: 'islami',
    reference: 'Hz. Peygamber’in (s.a.v.) Kızı · Ehl-i Beyt',
    theme: 'sahabiye',
    shortMeaning: 'Zarif, ince ruhlu ve gönlü yükselten',
    meaning:
      'Peygamber Efendimizin (s.a.v.) kızı Hz. Rukiyye; nezaket, yumuşaklık ve asil duruş.',
    syllables: 3,
    role: 'first',
    semanticGroup: 'grace',
  },
  {
    id: 'safiyye',
    name: 'Safiyye',
    source: 'islami',
    reference: 'Müminlerin Annesi Hz. Safiyye (r.a.)',
    theme: 'sahabiye',
    shortMeaning: 'Saf, seçkin, temiz ve halim huylu',
    meaning:
      'Müminlerin annesi Hz. Safiyye; gönül duruluğu, seçkinlik ve yumuşak mizaç.',
    syllables: 3,
    role: 'first',
    semanticGroup: 'purity',
  },
  {
    id: 'halime',
    name: 'Halime',
    source: 'islami',
    reference: 'Hz. Peygamber’in (s.a.v.) Sütannesi',
    theme: 'sahabiye',
    shortMeaning: 'Yumuşak huylu, sabırlı ve şefkatli',
    meaning:
      'Peygamber Efendimizin (s.a.v.) sütannesi Hz. Halime; hilim, sabır, bereket ve ana şefkati.',
    syllables: 3,
    role: 'first',
    semanticGroup: 'mercy',
  },
  {
    id: 'nesibe',
    name: 'Nesibe',
    source: 'islami',
    reference: 'Sahabiye Hz. Nesibe bint Kâ‘b (r.a.)',
    theme: 'sahabiye',
    shortMeaning: 'Soylu, cesur ve vefalı',
    meaning:
      'Uhud’da Peygamber Efendimizi (s.a.v.) koruyan kahraman sahabiye; asalet ve gönül yüceliği.',
    syllables: 3,
    role: 'first',
    semanticGroup: 'trust',
  },
  {
    id: 'zehra',
    name: 'Zehra',
    source: 'islami',
    reference: 'Hz. Fatıma’nın (r.a.) Lakabı',
    theme: 'nur',
    shortMeaning: 'Parlak yüzlü, aydınlık ve çiçek gibi zarif',
    meaning:
      'Hz. Fatıma’nın (r.a.) nurlu yüzüne ve gönül güzelliğine verilen mübarek lakap.',
    syllables: 2,
    role: 'both',
    semanticGroup: 'light',
  },
  {
    id: 'betul',
    name: 'Betül',
    source: 'islami',
    reference: 'Hz. Meryem ve Hz. Fatıma’nın Lakabı',
    theme: 'ahlak',
    shortMeaning: 'İffetli, tertemiz ve Allah’a adanmış',
    meaning:
      'Dünyevi kirlerden uzak duran, ibadet ve iffetiyle seçkinleşen tertemiz hanım.',
    syllables: 2,
    role: 'both',
    semanticGroup: 'devotion',
  },
  {
    id: 'humeyra',
    name: 'Hümeyra',
    source: 'islami',
    reference: 'Hz. Aişe’nin (r.a.) Lakabı',
    theme: 'sahabiye',
    shortMeaning: 'Gül yanaklı, zarif ve seçkin',
    meaning:
      'Peygamber Efendimizin (s.a.v.) Hz. Aişe’ye sevgiyle hitap ettiği zarif ve sıcak lakap.',
    syllables: 3,
    role: 'both',
    semanticGroup: 'beauty',
  },
  {
    id: 'kubra',
    name: 'Kübra',
    source: 'islami',
    reference: 'Hz. Hatice’nin (r.a.) Lakabı',
    theme: 'sahabiye',
    shortMeaning: 'En büyük, yüce ve üstün vakar',
    meaning:
      'Hz. Hatice’nin (r.a.) yüce mertebesini ifade eden; büyük gönüllülük ve asalet anlamındaki isim.',
    syllables: 2,
    role: 'second',
    semanticGroup: 'elevation',
  },
  {
    id: 'zumra',
    name: 'Zümra',
    source: 'islami',
    reference: 'Zümer Kökü · İslami Kültür',
    theme: 'ahlak',
    shortMeaning: 'Güzel ahlaklı, zeki ve seçkin',
    meaning:
      'İnce anlayışlı, güzel huylu, zarif ve iyilikle anılan seçkin hanım.',
    syllables: 2,
    role: 'both',
    semanticGroup: 'wisdom',
  },
  {
    id: 'erva',
    name: 'Erva',
    source: 'islami',
    reference: 'Sahabiye Hanımların İsmi · İslami Tarih',
    theme: 'ahlak',
    shortMeaning: 'Çok güzel, zarif ve gönlü doyuran',
    meaning:
      'İslam tarihinde pek çok sahabiye hanımın taşıdığı; zarafet, incelik ve güzellik anlamındaki isim.',
    syllables: 2,
    role: 'both',
    semanticGroup: 'beauty',
  },
  {
    id: 'azra',
    name: 'Azra',
    source: 'islami',
    reference: 'Hz. Meryem’in Lakaplarından · İslami Gelenek',
    theme: 'ahlak',
    shortMeaning: 'Tertemiz, duru ve el değmemiş güzellik',
    meaning:
      'Saflığı, iffeti ve berraklığı simgeleyen, İslam edebiyatında Hz. Meryem için kullanılan zarif sıfat.',
    syllables: 2,
    role: 'both',
    semanticGroup: 'purity',
  },
  {
    id: 'hira',
    name: 'Hira',
    source: 'islami',
    reference: 'İlk Vahyin İndiği Nur Dağı · Hira',
    theme: 'nur',
    shortMeaning: 'Arayış, tefekkür ve vahiy ışığı',
    meaning:
      'İlk vahyin indiği mübarek mağaranın adı; derin tefekkür, dinginlik ve hakikat arayışı.',
    syllables: 2,
    role: 'first',
    semanticGroup: 'sacred-place',
  },
  {
    id: 'reyyan',
    name: 'Reyyan',
    source: 'islami',
    reference: 'Hadis-i Şerif (Buhârî, Savm, 4)',
    theme: 'cennet',
    shortMeaning: 'Oruçluların cennet kapısı, ferahlık',
    meaning:
      'Cennette oruç tutanların çağrılacağı mübarek kapı; suya kanmış, taze ve huzurlu.',
    syllables: 2,
    role: 'both',
    semanticGroup: 'water-paradise',
  },
  {
    id: 'vera',
    name: 'Vera',
    source: 'islami',
    reference: 'İslam Ahlakı ve Tasavvuf Geleneği',
    theme: 'ahlak',
    shortMeaning: 'İnce hassasiyet, takva ve gönül temizliği',
    meaning:
      'Şüpheli şeylerden sakınma, haramdan uzak durma ve kalpte ince bir sorumluluk bilinci taşıma.',
    syllables: 2,
    role: 'both',
    semanticGroup: 'devotion',
  },
  {
    id: 'afra',
    name: 'Afra',
    source: 'islami',
    reference: 'Sahabiye Hz. Afra (r.a.) · Medineli Hanım',
    theme: 'sahabiye',
    shortMeaning: 'Aydınlık, bembeyaz ve bereketli',
    meaning:
      'Ayın on üçüncü gecesi gibi parlak, lekesiz ve bereketli; fedakâr sahabiye annelerden birinin ismi.',
    syllables: 2,
    role: 'both',
    semanticGroup: 'light',
  },
  {
    id: 'mina',
    name: 'Mina',
    source: 'islami',
    reference: 'Hac Menasikinden Mübarek Belde · Mina',
    theme: 'rahmet',
    shortMeaning: 'İbadet ve teslimiyet beldesi, berraklık',
    meaning:
      'Mekke yakınlarında hac ibadetinin eda edildiği mübarek vadi; teslimiyet ve gönül ferahlığı.',
    syllables: 2,
    role: 'both',
    semanticGroup: 'sacred-place',
  },
  {
    id: 'selma',
    name: 'Selma',
    source: 'islami',
    reference: 'Sahabiye Hanımların İsmi · Selamet Kökü',
    theme: 'rahmet',
    shortMeaning: 'Barış, esenlik ve huzurlu kalp',
    meaning:
      'Her türlü tasadan uzak, huzurlu, barışçıl ve gönlü selamette olan hanım.',
    syllables: 2,
    role: 'both',
    semanticGroup: 'peace',
  },
  {
    id: 'medine',
    name: 'Medine',
    source: 'islami',
    reference: 'Medine-i Münevvere · Peygamber Şehri',
    theme: 'rahmet',
    shortMeaning: 'Aydınlanmış şehir, huzur ve muhabbet',
    meaning:
      'Peygamber Efendimizin (s.a.v.) hicret yurdu; sevgi, medeniyet, kardeşlik ve huzur iklimi.',
    syllables: 3,
    role: 'first',
    semanticGroup: 'sacred-place',
  },
  {
    id: 'muberra',
    name: 'Müberra',
    source: 'islami',
    reference: 'İslami Kültür · Berâet Kökü',
    theme: 'ahlak',
    shortMeaning: 'Aklanmış, tertemiz ve kusurdan uzak',
    meaning:
      'Her türlü şaibeden ve kötülükten arınmış, gönlü berrak ve güvenilir hanım.',
    syllables: 3,
    role: 'second',
    semanticGroup: 'purity',
  },
  {
    id: 'liva',
    name: 'Liva',
    source: 'islami',
    reference: 'Livâü’l-Hamd · İslami Gelenek',
    theme: 'nur',
    shortMeaning: 'Şükür sancağı, önderlik ve vakar',
    meaning:
      'Peygamber Efendimizin (s.a.v.) hamd sancağından ilham alan; dik duruş ve yücelik anlamındaki isim.',
    syllables: 2,
    role: 'both',
    semanticGroup: 'elevation',
  },
];

export type GenerationMode = 'cift' | 'tek';

export interface GeneratedNameSuggestion {
  key: string;
  mode: GenerationMode;
  displayName: string;
  parts: IslamicGirlName[];
  harmonyNote: string;
  combinedMeaning: string;
  harmonyScore: number;
  harmonyPercent: number;
}

export interface GeneratorFilterOptions {
  mode: GenerationMode;
  source: 'tumu' | NameSourceType;
  theme: NameThemeId;
  startsWith: string;
  surname: string;
  anchorNameId?: string | null;
}

export interface CustomHarmonyMetric {
  id: 'ses' | 'unlu' | 'ritim' | 'anlam' | 'soyadi';
  label: string;
  percent: number;
  note: string;
}

export interface CustomDoubleNameAnalysis {
  key: string;
  firstName: string;
  secondName: string;
  displayName: string;
  surname: string;
  firstMatch: IslamicGirlName | null;
  secondMatch: IslamicGirlName | null;
  firstSyllables: number;
  secondSyllables: number;
  totalSyllables: number;
  harmonyPercent: number;
  verdict: string;
  summaryNote: string;
  combinedMeaning: string;
  metrics: CustomHarmonyMetric[];
  reverseDisplayName: string;
  reversePercent: number;
}

const VOWELS = new Set(['a', 'e', 'ı', 'i', 'o', 'ö', 'u', 'ü']);
const FRONT_VOWELS = new Set(['e', 'i', 'ö', 'ü']);
const BACK_VOWELS = new Set(['a', 'ı', 'o', 'u']);

const COMMON_SPELLING_ALIASES: Record<string, string> = {
  zeynep: 'zeyneb',
  ayse: 'aise',
  fatma: 'fatima',
  emine: 'amine',
  sara: 'sare',
  rukiye: 'rukiyye',
  safiye: 'safiyye',
  sumeyye: 'sumeyye',
  rumeysa: 'rumeysa',
  zulal: 'zulal',
  betul: 'betul',
  kubra: 'kubra',
  zumra: 'zumra',
  humeyra: 'humeyra',
  muberra: 'muberra',
  huda: 'huda',
  yusra: 'yusra',
  busra: 'busra',
  husna: 'husna',
  sifa: 'sifa',
  insirah: 'insirah',
  ikra: 'ikra',
  irem: 'irem',
  isra: 'isra',
  ikram: 'ikram',
  ihsan: 'ihsan',
  ihlas: 'ihlas',
};

export function normalizeTurkish(text: string): string {
  return text.trim().toLocaleLowerCase('tr-TR');
}

function stripTurkishDiacritics(text: string): string {
  return normalizeTurkish(text)
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/â/g, 'a')
    .replace(/î/g, 'i')
    .replace(/û/g, 'u')
    .replace(/['’`]/g, '');
}

export function formatTurkishName(raw: string): string {
  return raw
    .trim()
    .replace(/\s+/g, ' ')
    .split(' ')
    .filter(Boolean)
    .map((word) => {
      const lower = word.toLocaleLowerCase('tr-TR');
      return lower.charAt(0).toLocaleUpperCase('tr-TR') + lower.slice(1);
    })
    .join(' ');
}

function countTurkishSyllables(name: string): number {
  const n = normalizeTurkish(name);
  let count = 0;
  for (let i = 0; i < n.length; i++) {
    if (VOWELS.has(n[i])) count++;
  }
  return Math.max(1, count);
}

export function findIslamicGirlNameByText(rawName: string): IslamicGirlName | null {
  const clean = normalizeTurkish(rawName);
  if (!clean) return null;

  const exact = ISLAMIC_GIRL_NAMES.find((n) => normalizeTurkish(n.name) === clean);
  if (exact) return exact;

  const ascii = stripTurkishDiacritics(clean);
  const aliasId = COMMON_SPELLING_ALIASES[ascii];
  if (aliasId) {
    const aliased = ISLAMIC_GIRL_NAMES.find((n) => n.id === aliasId);
    if (aliased) return aliased;
  }

  return (
    ISLAMIC_GIRL_NAMES.find(
      (n) => stripTurkishDiacritics(n.name) === ascii || n.id === ascii
    ) || null
  );
}

function getFirstLetter(name: string): string {
  const n = normalizeTurkish(name);
  return n.charAt(0) || '';
}

function getLastLetter(name: string): string {
  const n = normalizeTurkish(name);
  return n.charAt(n.length - 1) || '';
}

function getLastVowel(name: string): string {
  const n = normalizeTurkish(name);
  for (let i = n.length - 1; i >= 0; i--) {
    if (VOWELS.has(n[i])) return n[i];
  }
  return '';
}

function getFirstVowel(name: string): string {
  const n = normalizeTurkish(name);
  for (let i = 0; i < n.length; i++) {
    if (VOWELS.has(n[i])) return n[i];
  }
  return '';
}

function sharesVowelHarmony(a: string, b: string): boolean {
  const lastV = getLastVowel(a);
  const firstV = getFirstVowel(b);
  if (!lastV || !firstV) return false;
  return (
    (FRONT_VOWELS.has(lastV) && FRONT_VOWELS.has(firstV)) ||
    (BACK_VOWELS.has(lastV) && BACK_VOWELS.has(firstV))
  );
}

function hasInternalVowelHarmony(word: string): boolean {
  const n = normalizeTurkish(word);
  let hasFront = false;
  let hasBack = false;
  for (let i = 0; i < n.length; i++) {
    if (FRONT_VOWELS.has(n[i])) hasFront = true;
    if (BACK_VOWELS.has(n[i])) hasBack = true;
  }
  return !(hasFront && hasBack);
}

function clampPercent(value: number): number {
  return Math.max(25, Math.min(99, Math.round(value)));
}

export function getHarmonyVerdict(percent: number): string {
  if (percent >= 92) return 'Mükemmel Uyum';
  if (percent >= 84) return 'Çok Uyumlu';
  if (percent >= 74) return 'İyi Uyum';
  if (percent >= 62) return 'Dengeli Uyum';
  return 'Geliştirilebilir Uyum';
}

function scoreToPairPercent(score: number, hasSurname: boolean): number {
  const minScore = hasSurname ? 58 : 65;
  const maxScore = hasSurname ? 136 : 122;
  const normalized = (score - minScore) / (maxScore - minScore);
  return clampPercent(68 + normalized * 31);
}

function scoreToSinglePercent(score: number, hasSurname: boolean): number {
  const minScore = hasSurname ? 55 : 78;
  const maxScore = hasSurname ? 101 : 86;
  const normalized = (score - minScore) / (maxScore - minScore);
  return clampPercent(76 + normalized * 22);
}

function scoreSurnameFit(lastWord: string, surname: string): number {
  const cleanSurname = normalizeTurkish(surname);
  if (!cleanSurname) return 0;

  let bonus = 0;
  const wordEnd = getLastLetter(lastWord);
  const surStart = cleanSurname.charAt(0);
  if (wordEnd === surStart) {
    bonus -= 18;
  } else if (VOWELS.has(wordEnd) !== VOWELS.has(surStart)) {
    bonus += 10;
  }

  if (sharesVowelHarmony(lastWord, cleanSurname)) {
    bonus += 6;
  }
  if (normalizeTurkish(lastWord) === cleanSurname) {
    bonus -= 50;
  }
  return bonus;
}

export function scorePairHarmony(
  first: IslamicGirlName,
  second: IslamicGirlName,
  surname = ''
): { score: number; reason: string } | null {
  if (first.id === second.id) return null;
  if (first.role === 'second') return null;
  if (second.role === 'first') return null;

  const totalSyllables = first.syllables + second.syllables;
  if (totalSyllables < 3 || totalSyllables > 5) return null;

  const n1 = normalizeTurkish(first.name);
  const n2 = normalizeTurkish(second.name);
  const end1 = getLastLetter(first.name);
  const start2 = getFirstLetter(second.name);

  // Reject awkward clashing double letters at boundary (e.g. Eslem Merve, Hafsa Asel)
  if (end1 === start2) return null;

  // Reject overly rhyming/repetitive endings (e.g. Sena Sema, Mina Lina, Hüsna Büşra)
  if (n1.slice(-2) === n2.slice(-2)) return null;

  // Avoid duplicate identical semantic group so meaning feels layered and rich
  if (first.semanticGroup === second.semanticGroup) return null;

  let score = 60;
  const reasons: string[] = [];

  // Smooth consonant-vowel or vowel-consonant transition
  if (VOWELS.has(end1) !== VOWELS.has(start2)) {
    score += 18;
    reasons.push('akıcı ses geçişi');
  } else if (!VOWELS.has(end1) && !VOWELS.has(start2)) {
    score += 4;
  } else {
    score -= 10;
  }

  // Turkish vowel harmony
  if (sharesVowelHarmony(first.name, second.name)) {
    score += 14;
    reasons.push('ünlü uyumu');
  }

  // Ideal rhythmic balance (2+2, 2+1, 2+3, 3+2)
  if (totalSyllables === 4 || totalSyllables === 3) {
    score += 14;
    reasons.push('dengeli hece ritmi');
  } else if (totalSyllables === 5 && first.syllables <= 3 && second.syllables <= 2) {
    score += 9;
  }

  // Complementary spiritual pairing (e.g. Quranic + Sahabiye or complementary themes)
  if (first.theme !== second.theme) {
    score += 10;
    reasons.push('birbirini tamamlayan anlam');
  }

  // Bonus when at least one name is directly in the Qur'an
  if (first.source === 'kuran' || second.source === 'kuran') {
    score += 6;
  }

  score += scoreSurnameFit(second.name, surname);

  const reason =
    reasons.length > 0
      ? reasons
          .slice(0, 2)
          .map((r, i) => (i === 0 ? r.charAt(0).toLocaleUpperCase('tr-TR') + r.slice(1) : r))
          .join(' ve ')
      : 'Anlam ve tını uyumu';

  return { score, reason };
}

function buildCombinedMeaning(first: IslamicGirlName, second: IslamicGirlName): string {
  const m1 = first.shortMeaning.charAt(0).toLocaleLowerCase('tr-TR') + first.shortMeaning.slice(1);
  const m2 = second.shortMeaning.charAt(0).toLocaleLowerCase('tr-TR') + second.shortMeaning.slice(1);
  return `${first.name} (${m1}) ile ${second.name} (${m2}) anlamlarının uyumlu birleşimi.`;
}

function matchesBaseFilters(
  item: IslamicGirlName,
  source: 'tumu' | NameSourceType,
  theme: NameThemeId
): boolean {
  if (source !== 'tumu' && item.source !== source) return false;
  if (theme !== 'tumu' && item.theme !== theme) return false;
  return true;
}

export const MAX_SAYAC_NAME_LIMIT = 3000;

function deterministicTieBreak(key: string): number {
  let hash = 2166136261;
  for (let i = 0; i < key.length; i++) {
    hash ^= key.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function buildCandidateSuggestions(
  options: GeneratorFilterOptions
): GeneratedNameSuggestion[] {
  const cleanStartsWith = normalizeTurkish(options.startsWith);
  const cleanSurname = options.surname.trim();

  if (options.mode === 'tek') {
    const filtered = ISLAMIC_GIRL_NAMES.filter((item) => {
      if (!matchesBaseFilters(item, options.source, options.theme)) return false;
      if (cleanStartsWith && !normalizeTurkish(item.name).startsWith(cleanStartsWith)) {
        return false;
      }
      return true;
    });

    return filtered
      .map((item) => {
        const surnameBonus = scoreSurnameFit(item.name, cleanSurname);
        const harmonyScore = 80 + surnameBonus + (item.source === 'kuran' ? 5 : 0);
        return {
          key: `tek:${item.id}`,
          mode: 'tek' as const,
          displayName: item.name,
          parts: [item],
          harmonyNote: cleanSurname
            ? surnameBonus >= 8
              ? `${cleanSurname} soyadıyla akıcı ses uyumu`
              : `${cleanSurname} soyadıyla sade ve dengeli tını`
            : item.source === 'kuran'
              ? "Kur'an'da doğrudan geçen anlamlı isim"
              : 'İslami gelenekte köklü ve zarif isim',
          combinedMeaning: item.meaning,
          harmonyScore,
          harmonyPercent: scoreToSinglePercent(harmonyScore, Boolean(cleanSurname)),
        };
      })
      .sort((a, b) => b.harmonyScore - a.harmonyScore)
      .slice(0, MAX_SAYAC_NAME_LIMIT);
  }

  // Çift isim modu
  const anchor = options.anchorNameId
    ? ISLAMIC_GIRL_NAMES.find((n) => n.id === options.anchorNameId) || null
    : null;

  const firstPool = anchor
    ? [anchor]
    : ISLAMIC_GIRL_NAMES.filter((item) => {
        if (options.source !== 'tumu' && item.source !== options.source) return false;
        if (cleanStartsWith && !normalizeTurkish(item.name).startsWith(cleanStartsWith)) {
          return false;
        }
        return true;
      });

  const secondPool = ISLAMIC_GIRL_NAMES.filter((item) => {
    if (options.source === 'kuran' && item.source !== 'kuran') return false;
    if (options.source === 'islami' && item.source !== 'islami') return false;
    return true;
  });

  const candidates: GeneratedNameSuggestion[] = [];

  for (const first of firstPool) {
    for (const second of secondPool) {
      if (
        options.theme !== 'tumu' &&
        first.theme !== options.theme &&
        second.theme !== options.theme
      ) {
        continue;
      }

      const evaluated = scorePairHarmony(first, second, cleanSurname);
      if (!evaluated || evaluated.score < 82) continue;

      candidates.push({
        key: `cift:${first.id}-${second.id}`,
        mode: 'cift',
        displayName: `${first.name} ${second.name}`,
        parts: [first, second],
        harmonyNote: cleanSurname
          ? `${evaluated.reason} · ${cleanSurname} ile uyumlu`
          : evaluated.reason,
        combinedMeaning: buildCombinedMeaning(first, second),
        harmonyScore: evaluated.score,
        harmonyPercent: scoreToPairPercent(evaluated.score, Boolean(cleanSurname)),
      });
    }
  }

  // Fallback: if strict threshold returned too few under narrow filters, relax score slightly
  if (candidates.length === 0 && !anchor) {
    for (const first of firstPool) {
      for (const second of ISLAMIC_GIRL_NAMES) {
        if (
          options.theme !== 'tumu' &&
          first.theme !== options.theme &&
          second.theme !== options.theme
        ) {
          continue;
        }
        const evaluated = scorePairHarmony(first, second, cleanSurname);
        if (!evaluated || evaluated.score < 65) continue;
        candidates.push({
          key: `cift:${first.id}-${second.id}`,
          mode: 'cift',
          displayName: `${first.name} ${second.name}`,
          parts: [first, second],
          harmonyNote: evaluated.reason,
          combinedMeaning: buildCombinedMeaning(first, second),
          harmonyScore: evaluated.score,
          harmonyPercent: scoreToPairPercent(evaluated.score, Boolean(cleanSurname)),
        });
      }
    }
  }

  return candidates
    .sort(
      (a, b) =>
        b.harmonyScore - a.harmonyScore ||
        deterministicTieBreak(a.key) - deterministicTieBreak(b.key)
    )
    .slice(0, MAX_SAYAC_NAME_LIMIT);
}

function evaluateCustomDirection(
  firstName: string,
  secondName: string,
  surname: string,
  firstMatch: IslamicGirlName | null,
  secondMatch: IslamicGirlName | null
): {
  harmonyPercent: number;
  metrics: CustomHarmonyMetric[];
  summaryNote: string;
} {
  const n1 = normalizeTurkish(firstName);
  const n2 = normalizeTurkish(secondName);
  const sameWord = stripTurkishDiacritics(n1) === stripTurkishDiacritics(n2);

  const end1 = getLastLetter(firstName);
  const start2 = getFirstLetter(secondName);
  const s1 = firstMatch ? firstMatch.syllables : countTurkishSyllables(firstName);
  const s2 = secondMatch ? secondMatch.syllables : countTurkishSyllables(secondName);
  const totalSyllables = s1 + s2;

  // 1. Ses geçişi (fonolojik akıcılık)
  let sesPercent = 82;
  let sesNote = 'Dengeli ses geçişi';
  if (sameWord) {
    sesPercent = 32;
    sesNote = 'Aynı isim iki kez girildi; farklı iki isim daha uyumlu olur.';
  } else if (end1 === start2) {
    sesPercent = 54;
    sesNote = `İlk isim "${end1.toLocaleUpperCase('tr-TR')}" ile bitip ikincisi aynı harfle başlıyor; duraksama yapabilir.`;
  } else if (n1.length >= 2 && n2.length >= 2 && n1.slice(-2) === n2.slice(-2)) {
    sesPercent = 66;
    sesNote = 'Benzer son ek tekrarı var; söylerken kafiyeli durabilir.';
  } else if (VOWELS.has(end1) !== VOWELS.has(start2)) {
    sesPercent = 96;
    sesNote = 'Ünlü-ünsüz geçişi son derece akıcı ve doğal okunuyor.';
  } else if (!VOWELS.has(end1) && !VOWELS.has(start2)) {
    sesPercent = 82;
    sesNote = 'İki ünsüz yan yana geliyor; net telaffuzla dengeli duruyor.';
  } else {
    sesPercent = 70;
    sesNote = 'İki ünlü harf yan yana geliyor; hafif duraklamalı geçiş oluşuyor.';
  }

  // 2. Ünlü uyumu (tını)
  const boundaryHarmony = sharesVowelHarmony(firstName, secondName);
  const internal1 = hasInternalVowelHarmony(firstName);
  const internal2 = hasInternalVowelHarmony(secondName);
  let unluPercent = 74;
  let unluNote = 'İnce-kalın ünlü geçişi dengeli.';
  if (boundaryHarmony && internal1 && internal2) {
    unluPercent = 97;
    unluNote = 'İki isim arasında güçlü Türkçe ünlü uyumu ve yumuşak tını var.';
  } else if (boundaryHarmony) {
    unluPercent = 91;
    unluNote = 'Birleşim noktasında ince/kalın ünlü uyumu akıcılığı artırıyor.';
  } else if (internal1 && internal2) {
    unluPercent = 78;
    unluNote = 'Her isim kendi içinde uyumlu; birlikte belirgin bir kontrast oluşturuyor.';
  } else {
    unluPercent = 70;
    unluNote = 'İnce ve kalın ünlüler karışık; telaffuzda orta düzey tını dengesi var.';
  }

  // 3. Hece ritmi
  let ritimPercent = 84;
  let ritimNote = `${s1}+${s2} hece (${totalSyllables} hece) ritmik denge.`;
  if (totalSyllables === 3 || totalSyllables === 4) {
    ritimPercent = 96;
    ritimNote = `${s1}+${s2} hece (${totalSyllables} hece) günlük söylem için ideal ritim.`;
  } else if (totalSyllables === 5 && s1 <= 3 && s2 <= 2) {
    ritimPercent = 90;
    ritimNote = `${s1}+${s2} hece akıcı ve ağırbaşlı bir ritim oluşturuyor.`;
  } else if (totalSyllables === 5) {
    ritimPercent = 84;
    ritimNote = `${s1}+${s2} hece dengeli; ikinci isim biraz uzun tınlıyor.`;
  } else if (totalSyllables === 2) {
    ritimPercent = 78;
    ritimNote = 'Kısa ve net birleşim (2 hece); hızlı söyleniş sağlar.';
  } else {
    ritimPercent = 66;
    ritimNote = `${totalSyllables} hece biraz uzun; günlük kullanımda tek isim öne çıkabilir.`;
  }
  if (firstMatch?.role === 'second') {
    ritimPercent = Math.max(58, ritimPercent - 8);
    ritimNote = `${firstMatch.name} genelde ikinci isim olarak daha akıcı tınlar.`;
  } else if (secondMatch?.role === 'first') {
    ritimPercent = Math.max(62, ritimPercent - 6);
  }

  // 4. Anlam & köken uyumu
  let anlamPercent = 82;
  let anlamNote = 'Özel isim birleşimi; ses, tını ve hece dengesine göre değerlendirildi.';
  if (sameWord) {
    anlamPercent = 35;
    anlamNote = 'İki isim aynı olduğu için anlam tekrarı oluşuyor.';
  } else if (firstMatch && secondMatch) {
    if (firstMatch.semanticGroup === secondMatch.semanticGroup) {
      anlamPercent = 76;
      anlamNote = 'İki isim benzer anlam alanından; anlam tekrarı hafif yüksek.';
    } else if (firstMatch.theme !== secondMatch.theme) {
      anlamPercent =
        firstMatch.source === 'kuran' || secondMatch.source === 'kuran' ? 97 : 93;
      anlamNote = 'Farklı ve birbirini tamamlayan köklü anlam katmanları oluşturuyor.';
    } else {
      anlamPercent =
        firstMatch.source === 'kuran' || secondMatch.source === 'kuran' ? 91 : 87;
      anlamNote = 'Aynı manevi iklimde uyumlu ve derin bir anlam bütünlüğü taşıyor.';
    }
  } else if (firstMatch || secondMatch) {
    const matched = firstMatch || secondMatch;
    anlamPercent = matched?.source === 'kuran' ? 88 : 85;
    anlamNote = `${matched?.name} rehberde kayıtlı (${matched?.source === 'kuran' ? "Kur'an" : 'İslami'}); diğer isim ses dengesiyle birleştirildi.`;
  }

  const metrics: CustomHarmonyMetric[] = [
    { id: 'ses', label: 'Ses Geçişi', percent: clampPercent(sesPercent), note: sesNote },
    { id: 'unlu', label: 'Ünlü Uyumu', percent: clampPercent(unluPercent), note: unluNote },
    { id: 'ritim', label: 'Hece Ritmi', percent: clampPercent(ritimPercent), note: ritimNote },
    { id: 'anlam', label: 'Anlam & Köken', percent: clampPercent(anlamPercent), note: anlamNote },
  ];

  let weighted =
    sesPercent * 0.34 +
    unluPercent * 0.24 +
    ritimPercent * 0.22 +
    anlamPercent * 0.20;

  const cleanSurname = surname.trim();
  if (cleanSurname) {
    const surFit = scoreSurnameFit(secondName, cleanSurname);
    const soyadiPercent = clampPercent(78 + surFit * 1.15);
    let soyadiNote = `${cleanSurname} soyadıyla dengeli geçiş.`;
    if (surFit >= 12) {
      soyadiNote = `${secondName} ${cleanSurname} geçişi ses ve ünlü uyumu açısından çok akıcı.`;
    } else if (surFit >= 6) {
      soyadiNote = `${cleanSurname} soyadıyla uyumlu ve yumuşak söyleniş.`;
    } else if (surFit <= -12) {
      soyadiNote = `${secondName} ile ${cleanSurname} aynı harfle buluşuyor; hafif duraklama olabilir.`;
    }
    metrics.push({
      id: 'soyadi',
      label: 'Soyadı Uyumu',
      percent: soyadiPercent,
      note: soyadiNote,
    });
    weighted = weighted * 0.85 + soyadiPercent * 0.15;
  }

  const harmonyPercent = clampPercent(sameWord ? Math.min(weighted, 42) : weighted);

  const strongest = [...metrics].sort((a, b) => b.percent - a.percent)[0];
  const summaryNote = sameWord
    ? 'İki farklı isim girerek gerçek uyumu ölçebilirsiniz.'
    : `${getHarmonyVerdict(harmonyPercent)} · En güçlü yön: ${strongest.label} (%${strongest.percent})`;

  return { harmonyPercent, metrics, summaryNote };
}

export function analyzeCustomDoubleName(
  firstRaw: string,
  secondRaw: string,
  surnameRaw = ''
): CustomDoubleNameAnalysis | null {
  const firstName = formatTurkishName(firstRaw);
  const secondName = formatTurkishName(secondRaw);
  if (!firstName || !secondName) return null;

  const surname = formatTurkishName(surnameRaw);
  const firstMatch = findIslamicGirlNameByText(firstName);
  const secondMatch = findIslamicGirlNameByText(secondName);

  const forward = evaluateCustomDirection(
    firstName,
    secondName,
    surname,
    firstMatch,
    secondMatch
  );
  const reverse = evaluateCustomDirection(
    secondName,
    firstName,
    surname,
    secondMatch,
    firstMatch
  );

  const firstSyllables = firstMatch ? firstMatch.syllables : countTurkishSyllables(firstName);
  const secondSyllables = secondMatch ? secondMatch.syllables : countTurkishSyllables(secondName);

  let combinedMeaning: string;
  if (firstMatch && secondMatch) {
    combinedMeaning = buildCombinedMeaning(firstMatch, secondMatch);
  } else if (firstMatch) {
    combinedMeaning = `${firstName} (${firstMatch.shortMeaning.charAt(0).toLocaleLowerCase('tr-TR') + firstMatch.shortMeaning.slice(1)}) ile ${secondName} birleşimi.`;
  } else if (secondMatch) {
    combinedMeaning = `${firstName} ile ${secondName} (${secondMatch.shortMeaning.charAt(0).toLocaleLowerCase('tr-TR') + secondMatch.shortMeaning.slice(1)}) birleşimi.`;
  } else {
    combinedMeaning = `${firstName} ${secondName} çift ismi için fonetik akıcılık, ünlü uyumu ve hece ritmi analizi.`;
  }

  const key = `elle:${stripTurkishDiacritics(firstName)}-${stripTurkishDiacritics(secondName)}`;

  return {
    key,
    firstName,
    secondName,
    displayName: `${firstName} ${secondName}`,
    surname,
    firstMatch,
    secondMatch,
    firstSyllables,
    secondSyllables,
    totalSyllables: firstSyllables + secondSyllables,
    harmonyPercent: forward.harmonyPercent,
    verdict: getHarmonyVerdict(forward.harmonyPercent),
    summaryNote: forward.summaryNote,
    combinedMeaning,
    metrics: forward.metrics,
    reverseDisplayName: `${secondName} ${firstName}`,
    reversePercent: reverse.harmonyPercent,
  };
}

export function pickNextHarmoniousSuggestion(
  candidates: GeneratedNameSuggestion[],
  recentKeys: string[]
): GeneratedNameSuggestion | null {
  if (candidates.length === 0) return null;

  const recentSet = new Set(recentKeys);
  const unseen = candidates.filter((c) => !recentSet.has(c.key));
  const pool = unseen.length > 0 ? unseen : candidates;

  // Pick from top-scoring harmonious tier with slight variety so top pairs shine first
  const topSliceSize = Math.min(pool.length, Math.max(12, Math.ceil(pool.length * 0.45)));
  const randomIdx = Math.floor(Math.random() * topSliceSize);
  return pool[randomIdx] || pool[0];
}

export const TURKISH_ALPHABET_FILTERS = [
  'A',
  'B',
  'C',
  'D',
  'E',
  'F',
  'H',
  'İ',
  'K',
  'L',
  'M',
  'N',
  'R',
  'S',
  'Ş',
  'T',
  'V',
  'Y',
  'Z',
];
