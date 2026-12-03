import type { ProvinceCuisine, TurkishRegion } from '../types';
import { buildProvinceCuisine, type DishInput } from './cuisineHelpers';

interface CompactProvinceDef {
  plate: string;
  province: string;
  region: TurkishRegion;
  sofraTitle: string;
  anaYemek: DishInput;
  araYemek?: DishInput;
  salata?: DishInput;
  tatli?: DishInput;
}

const REGIONAL_DEFAULTS: Record<
  Exclude<TurkishRegion, 'Doğu Anadolu' | 'Güneydoğu Anadolu'>,
  { araYemek: DishInput; salata: DishInput; tatli: DishInput }
> = {
  'İç Anadolu': {
    araYemek: {
      name: 'Tereyağlı Su Böreği & İçli Köfte',
      visualKey: 'icli_kofte_borek',
      description: 'Haşlanmış ince yufka katmanları arasında beyaz peynir ve maydanozla fırınlanan su böreği ile çıtır içli köfte tabağı.',
      prepMinutes: 45,
      servings: '6 Kişilik',
      ingredients: ['5 adet günlük yufka', '250 g beyaz peynir', '1/2 demet maydanoz', '125 g tereyağı', '1 su bardağı ince bulgur, 150 g kıyma', 'Limon ve yoğurt'],
      steps: [
        'Yufkaları kaynar suda 20 saniye haşlayıp soğuk sudan geçirerek süzün; yağlanmış tepsiye kat kat serip ortasına peynir-maydanoz yayın.',
        '185°C fırında üstü nar gibi kızarana dek 35 dakika pişirin.',
        'Kızartılmış içli köfteler, limon dilimleri ve yoğurtla birlikte sıcak sunun.'
      ],
      tip: 'Pişmeye yakın üzerine soda-süt karışımı gezdirmek katların kabarmasını sağlar.',
      history: 'İnce bulgur kabuğunu elde oyma sanatı ile el açması yufkayı suda haşlayarak katlama ustalığı, Anadolu davet ve bayram sofralarının en özenli iki geleneğini aynı tabakta buluşturur.',
    },
    salata: {
      name: 'Sumaklı Mor Soğan & Çoban Salatası',
      visualKey: 'sumak_sogan_coban',
      description: 'Tarla domatesi, körpe salatalık, sivri biber ve sumaklı mor soğan ile harmanlanan taze sofra salatası.',
      prepMinutes: 10,
      servings: '4 Kişilik',
      ingredients: ['3 adet domates', '2 adet salatalık', '2 adet yeşil biber', '1 adet mor soğan', '2 yemek kaşığı zeytinyağı, limon, sumak'],
      steps: [
        'Sebzeleri iri küp doğrayıp mor soğanı piyazlık ince halkalar halinde ekleyin.',
        'Zeytinyağı, limon suyu ve sumakla harmanlayıp bakır kasede servis edin.'
      ],
      tip: 'Sumaklı mor soğanı hafifçe ovmak acılığını alır.',
      history: 'Anadolu sofralarında kebabın ve ızgaranın yanında hazmı kolaylaştırması için mor soğanın doğal sumakla ovulup taze tarla sebzeleriyle sunulması yüzlerce yıllık bir gelenektir.',
    },
    tatli: {
      name: 'Fıstıklı İrmik Helvası & Kaymaklı Kayısı',
      visualKey: 'irmik_kayisi',
      description: 'Tereyağında kavrulmuş Antep fıstıklı irmik helvası ve yanında kaymak dolgulu cevizli kayısı tatlısı.',
      prepMinutes: 25,
      servings: '6 Kişilik',
      ingredients: ['1,5 su bardağı irmik', '100 g tereyağı', '1,5 su bardağı süt', '1,5 su bardağı şeker', '8 adet kayısı, 80 g kaymak', 'Ceviz ve Antep fıstığı'],
      steps: [
        'Tereyağında irmiği pembeleşene dek kavurup ılık sütlü şerbeti ekleyerek demlendirin.',
        'Kaymak ve cevizle doldurulmuş yumuşak kayısılarla aynı tabakta fıstık serperek ılık servis edin.'
      ],
      tip: 'Kısık ateşte sabırlı kavurma topaklanmayı önler.',
      history: 'Osmanlı’da hem sevinç hem anma günlerinin ortak tatlısı olan tereyağlı irmik helvası ile Anadolu’nun güneş kurusu kayısılarının kaymakla sunulduğu köklü bir tatlı geleneğidir.',
    },
  },
  Karadeniz: {
    araYemek: {
      name: 'Karadeniz Tereyağlı Kuymak & Kabak Mücveri',
      visualKey: 'kuymak_mucver',
      description: 'Bakır sahanda erimiş yayla peynirli mısır unu kuymağı ile taze otlu çıtır kabak mücveri.',
      prepMinutes: 25,
      servings: '4 Kişilik',
      ingredients: ['2 yemek kaşığı tereyağı', '2 yemek kaşığı mısır unu', '150 g kolot veya kaşar peyniri', '2 adet kabak', '1 yumurta, dereotu, un', 'Köy ekmeği ve yoğurt'],
      steps: [
        'Bakır sahanda tereyağıyla mısır ununu kavurup sıcak su ve peynir ekleyerek yağı üste çıkana kadar pişirin.',
        'Rendelenmiş suyu sıkılmış kabakları yumurta ve dereotuyla karıştırıp tavada kızartın; köy ekmeği ve yoğurtla sunun.'
      ],
      tip: 'Bakır sahanda yapılıp sıcak köy ekmeğiyle servis edildiğinde tadı tam olur.',
      history: 'Karadeniz yayla mutfağının erimiş peynirli mısır unu kuymağı ile Osmanlı mutfak yazmalarında da yer alan sebze kızartması mücveri aynı kahvaltı ve ara sıcak geleneğinde buluşturur.',
    },
    salata: {
      name: 'Kırmızı Turplu, Cevizli & Narlı Yeşil Salata',
      visualKey: 'semizotu_otlu_peynir',
      description: 'Körpe yeşillikler, ince dilimlenmiş kırmızı turp, beyaz peynir, ceviz ve nar taneleriyle hazırlanan diri salata.',
      prepMinutes: 12,
      servings: '4 Kişilik',
      ingredients: ['1 bağ semizotu ve yeşillik', '1 adet kırmızı turp', '80 g beyaz peynir', '1/2 su bardağı ceviz içi', '2 yemek kaşığı nar tanesi', '2 yemek kaşığı zeytinyağı, limon'],
      steps: [
        'Yeşillikleri yıkayıp kaseye alın, kırmızı turpu ince yuvarlak dilimleyin.',
        'Ufalanmış peynir, ceviz ve nar tanelerini ekleyip zeytinyağıyla harmanlayın.'
      ],
      tip: 'Cevizleri iri bırakmak salataya doğal bir kıtırlık verir.',
      history: 'Anadolu kırlarında kendiliğinden yetişen semizotunun ("pirpirim"), yöresel peynirler, ceviz ve nar taneleriyle harmanlandığı mevsimsel ve şifalı sofra geleneğine dayanır.',
    },
    tatli: {
      name: 'Fırınlanmış Fındıklı Hamsiköy Sütlacı',
      visualKey: 'firin_sutlac',
      description: 'Kıvamlı köy sütü, pirinç ve toprak güveçte üzeri nar gibi kızarmış, kavrulmuş fındıklı Karadeniz sütlacı.',
      prepMinutes: 45,
      servings: '6 Kişilik',
      ingredients: ['1 litre tam yağlı süt', '1 çay bardağı pirinç', '1 su bardağı toz şeker', '1 yemek kaşığı nişasta', '1/2 su bardağı kırılmış kavrulmuş fındık'],
      steps: [
        'Pirinçleri az suyla haşlayıp süt ve şekeri ekleyerek koyulaşana dek kaynatın.',
        'Nişastayla bağlayıp güveçlere bölün, 220°C fırının üst rafında üzerini kızartıp fındık serpin.'
      ],
      tip: 'Güveçleri tepsiye su koyarak fırınlamak dibinin tutmasını önler.',
      history: 'Osmanlı mutfak defterlerinde "sütlü aş" olarak geçen pirinçli süt tatlısının, Karadeniz yayla sütü ve kavrulmuş fındıkla toprak güveçte fırınlanarak günümüze ulaşmış halidir.',
    },
  },
  Akdeniz: {
    araYemek: {
      name: 'Tahinli Humus & Çiğ Köfte Tepsisi',
      visualKey: 'cigkofte_humus',
      description: 'Sarımsak, kimyon ve zeytinyağlı tahinle hazırlanan Akdeniz humusu ile marullu çiğ köfte sunumu.',
      prepMinutes: 25,
      servings: '4-6 Kişilik',
      ingredients: ['2 su bardağı haşlanmış nohut', '3 yemek kaşığı tahin', '1 limon suyu, kimyon, zeytinyağı', '1,5 su bardağı ince bulgur, biber salçası, isot', 'Marul, taze soğan, limon'],
      steps: [
        'Nohutu tahin, limon, sarımsak ve kimyonla pürüzsüz olana dek çekip zeytinyağıyla kaseye alın.',
        'Bulguru salça ve isotla yoğurup sıkım yaparak marul, taze soğan ve limonla bakır tepside sunun.'
      ],
      tip: 'Nohutları ılık kullanırsanız daha kadifemsi kıvam alırsınız.',
      history: 'Mezopotamya ve Levant havzasının binlerce yıllık nohutlu tahin ezmesi humusu ile bulgurun baharatla sabırla yoğrulduğu çiğ köfte geleneğini aynı sinide bir araya getirir.',
    },
    salata: {
      name: 'Semizotlu, Peynirli & Narlı Akdeniz Salatası',
      visualKey: 'semizotu_otlu_peynir',
      description: 'Semizotu, beyaz peynir, kırmızı turp, ceviz ve nar taneleriyle ferahlık veren Akdeniz salatası.',
      prepMinutes: 10,
      servings: '4 Kişilik',
      ingredients: ['1 bağ semizotu', '80 g beyaz peynir', '1 adet kırmızı turp', '1/2 su bardağı ceviz', '2 yemek kaşığı nar tanesi, zeytinyağı, limon'],
      steps: [
        'Semizotu ve ince dilimlenmiş turpları kaseye alıp peynir, ceviz, nar ve zeytinyağıyla harmanlayın.'
      ],
      tip: 'Kebap sofralarına mükemmel eşlik eder.',
      history: 'Anadolu kırlarında kendiliğinden yetişen semizotunun ("pirpirim"), yöresel peynirler, ceviz ve nar taneleriyle harmanlandığı mevsimsel ve şifalı sofra geleneğine dayanır.',
    },
    tatli: {
      name: 'Tahinli Cevizli Fırın Kabak Tatlısı',
      visualKey: 'kabak_tahin_ceviz',
      description: 'Fırında karamelize edilmiş balkabağının kremamsı tahin ve iri cevizlerle taçlandırıldığı hafif tatlı.',
      prepMinutes: 45,
      servings: '6 Kişilik',
      ingredients: ['800 g temizlenmiş balkabağı', '1,5 su bardağı toz şeker', '4 yemek kaşığı tahin', '1/2 su bardağı yarım ceviz içi'],
      steps: [
        'Kabakları şekerle bekletip suyunu salınca kısık ateşte pişirin, ardından 200°C fırında 15 dakika karamelize edin.',
        'Ilıyınca üzerine bol tahin ve yarım cevizler yerleştirip çayla sunun.'
      ],
      tip: 'Fırında son 15 dakika karamelize etmek kabakların şekerini yoğunlaştırır.',
      history: 'Marmara ve Ege ovalarında yetiştirilen beyaz kestane kabağının Osmanlı mutfaklarından beri kendi suyunda ağdalaştırılıp tahin ve cevizle sunulduğu geleneksel sonbahar tatlısıdır.',
    },
  },
  Ege: {
    araYemek: {
      name: 'Ege Otlu Kabak Mücveri & Peynirli Sahan',
      visualKey: 'kuymak_mucver',
      description: 'Dereotlu, taze soğanlı çıtır kabak mücveri ve yanında erimiş peynirli sıcak sahan ile köy ekmeği.',
      prepMinutes: 25,
      servings: '4 Kişilik',
      ingredients: ['3 adet kabak', '2 adet yumurta', '1/2 demet dereotu', '150 g eriyen yöresel peynir', '4 yemek kaşığı un', 'Tereyağı, zeytinyağı, yoğurt, köy ekmeği'],
      steps: [
        'Kabakları rendeleyip suyunu sıkın, yumurta, dereotu ve unla karıştırıp az zeytinyağında iki yüzünü kızartın.',
        'Bakır sahanda eritilmiş peynirli mısır sosu ve köy ekmeği eşliğinde servis edin.'
      ],
      tip: 'Kabakların suyunu iyice sıkmak mücverin çıtır kalmasını sağlar.',
      history: 'Karadeniz yayla mutfağının erimiş peynirli mısır unu kuymağı ile Osmanlı mutfak yazmalarında da yer alan sebze kızartması mücveri aynı kahvaltı ve ara sıcak geleneğinde buluşturur.',
    },
    salata: {
      name: 'Ege Semizotu, Peynir, Turp & Nar Salatası',
      visualKey: 'semizotu_otlu_peynir',
      description: 'Taze semizotu, beyaz peynir, kırmızı turp dilimleri, ceviz ve sızma zeytinyağıyla hazırlanan hafif Ege salatası.',
      prepMinutes: 10,
      servings: '4 Kişilik',
      ingredients: ['1 bağ semizotu', '80 g beyaz peynir', '1 adet kırmızı turp', '1/2 su bardağı ceviz', '2 yemek kaşığı nar tanesi, sızma zeytinyağı, limon'],
      steps: [
        'Semizotu ve ince turp dilimlerini peynir, ceviz, nar ve zeytinyağı-limon sosuyla harmanlayın.'
      ],
      tip: 'Servis öncesi birkaç kristal deniz tuzu serpin.',
      history: 'Anadolu kırlarında kendiliğinden yetişen semizotunun ("pirpirim"), yöresel peynirler, ceviz ve nar taneleriyle harmanlandığı mevsimsel ve şifalı sofra geleneğine dayanır.',
    },
    tatli: {
      name: 'Ege Usulü Tahinli Cevizli Kabak Tatlısı',
      visualKey: 'kabak_tahin_ceviz',
      description: 'Fırında karamelize edilmiş balkabağı dilimleri üzerine tahin ve bol ceviz ile hazırlanan klasik tatlı.',
      prepMinutes: 45,
      servings: '6 Kişilik',
      ingredients: ['800 g balkabağı', '1,5 su bardağı toz şeker', '4 yemek kaşığı tahin', '1/2 su bardağı ceviz içi'],
      steps: [
        'Kabakları kendi suyunda pişirip fırında karamelize edin.',
        'Tabağa alıp üzerine tahin gezdirin ve yarım cevizlerle süsleyerek servis edin.'
      ],
      tip: 'Kabakları geniş tabana tek sıra dizmek suyunun daha iyi ağdalaşmasını sağlar.',
      history: 'Marmara ve Ege ovalarında yetiştirilen beyaz kestane kabağının Osmanlı mutfaklarından beri kendi suyunda ağdalaştırılıp tahin ve cevizle sunulduğu geleneksel sonbahar tatlısıdır.',
    },
  },
  Marmara: {
    araYemek: {
      name: 'Peynirli Çıtır Su Böreği & İçli Köfte',
      visualKey: 'icli_kofte_borek',
      description: 'Tereyağlı peynirli su böreği dilimleri ile çıtır içli köftenin yoğurt ve limonla sunumu.',
      prepMinutes: 35,
      servings: '4-6 Kişilik',
      ingredients: ['4 adet yufka', '200 g beyaz peynir, maydanoz', '100 g tereyağı', '1 su bardağı ince bulgur, 150 g kıyma', 'Limon ve yoğurt'],
      steps: [
        'Haşlanmış yufka katları arasına peynirli harç koyarak 185°C fırında kızartın.',
        'Kızartılmış içli köfteler, limon ve yoğurtla birlikte sıcak servis edin.'
      ],
      tip: 'Yufkaları haşladıktan sonra soğuk sudan geçirmek yırtılmasını önler.',
      history: 'İnce bulgur kabuğunu elde oyma sanatı ile el açması yufkayı suda haşlayarak katlama ustalığı, Anadolu davet ve bayram sofralarının en özenli iki geleneğini aynı tabakta buluşturur.',
    },
    salata: {
      name: 'Peynirli, Cevizli & Narlı Semizotu Salatası',
      visualKey: 'semizotu_otlu_peynir',
      description: 'Taze semizotu, beyaz peynir, kırmızı turp, ceviz ve nar taneleriyle dengeli Marmara salatası.',
      prepMinutes: 10,
      servings: '4 Kişilik',
      ingredients: ['1 bağ semizotu', '80 g beyaz peynir', '1 adet kırmızı turp', '1/2 su bardağı ceviz', '2 yemek kaşığı nar tanesi, zeytinyağı, limon'],
      steps: [
        'Semizotu ve ince doğranmış turpu peynir, ceviz ve nar taneleriyle harmanlayıp zeytinyağıyla sunun.'
      ],
      tip: 'Limon sosunu servis anında ekleyin.',
      history: 'Anadolu kırlarında kendiliğinden yetişen semizotunun ("pirpirim"), yöresel peynirler, ceviz ve nar taneleriyle harmanlandığı mevsimsel ve şifalı sofra geleneğine dayanır.',
    },
    tatli: {
      name: 'Fındıklı Fırın Sütlaç',
      visualKey: 'firin_sutlac',
      description: 'Toprak güveçlerde üzeri nar gibi kızartılmış, kavrulmuş fındık serpilmiş kıvamlı fırın sütlaç.',
      prepMinutes: 45,
      servings: '6 Kişilik',
      ingredients: ['1 litre süt', '1 çay bardağı pirinç', '1 su bardağı toz şeker', '1 yemek kaşığı nişasta', '1/2 su bardağı kırılmış fındık'],
      steps: [
        'Pirinç, süt ve şekeri koyulaşana dek pişirip nişastayla bağlayın.',
        'Güveçlere döküp 220°C fırının üst rafında üzeri kızarana dek pişirin ve fındıkla servis edin.'
      ],
      tip: 'Soğuduktan sonra fındık serpmek çıtırlığını korur.',
      history: 'Osmanlı mutfak defterlerinde "sütlü aş" olarak geçen pirinçli süt tatlısının, Karadeniz yayla sütü ve kavrulmuş fındıkla toprak güveçte fırınlanarak günümüze ulaşmış halidir.',
    },
  },
};

function makeCompactProvince(def: CompactProvinceDef): ProvinceCuisine {
  const defaults = REGIONAL_DEFAULTS[def.region as keyof typeof REGIONAL_DEFAULTS];
  return buildProvinceCuisine({
    plate: def.plate,
    province: def.province,
    region: def.region,
    weight: def.province === 'Kayseri' || def.province === 'Adana' || def.province === 'Konya' || def.province === 'Trabzon' ? 2 : 1,
    sofraTitle: def.sofraTitle,
    anaYemek: def.anaYemek,
    araYemek: def.araYemek ?? defaults.araYemek,
    salata: def.salata ?? defaults.salata,
    tatli: def.tatli ?? defaults.tatli,
  });
}

export const ANATOLIA_WEST_PROVINCES: ProvinceCuisine[] = [
  makeCompactProvince({
    plate: '01',
    province: 'Adana',
    region: 'Akdeniz',
    sofraTitle: 'Adana Taşköprü & Kebap Sofrası',
    anaYemek: {
      name: 'Adana Kuzu Şiş & Zırh Kebabı',
      visualKey: 'cag_tandir_sis',
      description: 'Zırhla çekilmiş kuzu etinin kapya biber ve pul biberle harmanlanıp közde pişirilerek sıcak lavaşla sunulduğu Çukurova klasiği.',
      prepMinutes: 40,
      servings: '4 Kişilik',
      ingredients: ['700 g zırh çekimi kuzu kıyma', '1 adet ince kıyılmış kapya biber', '1 yemek kaşığı pul biber', '1 tatlı kaşığı tuz', 'Lavaş, köz domates, yeşil biber ve sumaklı mor soğan'],
      steps: [
        'Zırh kıymayı suyu sıkılmış kapya biber, pul biber ve tuzla 10 dakika yoğurup 1 saat dinlendirin.',
        'Geniş şişlere geçirip harlı közde çevire çevire pişirin.',
        'Lavaş üzerinde sumaklı mor soğan, közlenmiş biber ve domatesle sunun.'
      ],
      tip: 'Kıymayı yoğururken elinizi soğuk suyla ıslatmak şişe tutunmasını kolaylaştırır.',
      history: '19. yüzyıldan itibaren Çukurova’da zırhla çekilen kuzu eti ve şiş etinin harlı meşe közünde pişirilip sıcak lavaşla sunulmasıyla Adana’nın simgesi haline gelmiştir.',
    },
    tatli: {
      name: 'Adana Kaymaklı Fıstıklı Künefe',
      visualKey: 'kunefe_tepsi',
      description: 'Bakır tavada çıtır tel kadayıf ve uzayan künefe peyniri üzerinde taze kaymak ile bol Antep fıstığı.',
      prepMinutes: 30,
      servings: '6 Kişilik',
      ingredients: ['350 g tel kadayıf', '200 g tuzsuz künefe peyniri', '120 g tereyağı', '100 g taze kaymak', '1/2 su bardağı Antep fıstığı', 'Şerbet: 2 su bardağı şeker, 1,5 su bardağı su'],
      steps: [
        'Şeker ve suyu kaynatıp ılık bırakın.',
        'Tereyağlı kadayıf arasına peynir koyup tavada iki yüzünü kızartın; ılık şerbet döküp kaymak ve fıstıkla servis edin.'
      ],
      tip: 'Üzerine taze boz Antep fıstığı serpin.',
      history: 'Çukurova ve Doğu Akdeniz tel kadayıf ustalığının taze peynir, kaymak ve boz Antep fıstığıyla buluştuğu köklü şehir tatlısıdır.',
    },
  }),
  makeCompactProvince({
    plate: '03',
    province: 'Afyonkarahisar',
    region: 'Ege',
    sofraTitle: 'Afyon Sucuk & Kaymak Sofrası',
    anaYemek: {
      name: 'Afyon Güveçte Et & Bademli Pilav',
      visualKey: 'guvec_pilav',
      description: 'Toprak güveçte ağır ateşte sebzelerle pişen dana-kuzu eti ve yanında tereyağlı bademli iç pilav.',
      prepMinutes: 75,
      servings: '6 Kişilik',
      ingredients: ['600 g kemiksiz kuzu veya dana kuşbaşı', '2 adet patates, 2 domates, 2 biber', '1,5 su bardağı pirinç', '50 g badem, kuş üzümü', '3 yemek kaşığı tereyağı'],
      steps: [
        'Güveçte etleri tereyağıyla mühürleyip doğranmış sebzelerle kısık ateşte 55 dakika pişirin.',
        'Tereyağında badem ve kuş üzümlü pirinci et suyuyla demleyip birlikte servis edin.'
      ],
      tip: 'Toprak güveç etin suyunu koruyarak lokum kıvamına getirir.',
      history: 'Afyonkarahisar’ın tarihi geçit yolu üzerindeki kervansaray ve han mutfaklarından bugüne ulaşan toprak güveçte ağır pişmiş et geleneğidir.',
    },
    tatli: {
      name: 'Afyon Kaymaklı Kayısı & İrmik Helvası',
      visualKey: 'irmik_kayisi',
      description: 'Afyon manda kaymağıyla doldurulmuş cevizli kayısılar ve yanında Antep fıstıklı irmik helvası.',
      prepMinutes: 30,
      servings: '6 Kişilik',
      ingredients: ['1,5 su bardağı irmik', '100 g tereyağı', '1,5 su bardağı süt, 1,5 su bardağı şeker', '10 adet kayısı, 150 g Afyon manda kaymağı', 'Ceviz ve Antep fıstığı'],
      steps: [
        'Kayısıları hafif şerbetli suda yumuşatıp aralarına Afyon kaymağı ve ceviz yerleştirin.',
        'Tereyağında kavrulmuş sütlü irmik helvasıyla aynı tabakta fıstık serperek sunun.'
      ],
      tip: 'Hakiki manda kaymağı tatlıya eşsiz bir ipeksilik katar.',
      history: 'Türkiye’de manda kaymağının başkenti sayılan Afyonkarahisar’da, kaymakla doldurulmuş kayısı ve irmik helvası asırlık bayram ikramıdır.',
    },
  }),
  makeCompactProvince({
    plate: '05',
    province: 'Amasya',
    region: 'Karadeniz',
    sofraTitle: 'Amasya Yeşilırmak & Güveç Sofrası',
    anaYemek: {
      name: 'Amasya Etli Güveci & Bademli Pilav',
      visualKey: 'guvec_pilav',
      description: 'Toprak güveçte sebzelerle ağır pişirilen kuzu eti ve yanında tereyağlı bademli pirinç pilavı.',
      prepMinutes: 75,
      servings: '6 Kişilik',
      ingredients: ['600 g kuzu kuşbaşı', '2 adet patates, 2 domates, 2 biber', '1,5 su bardağı pirinç', '50 g badem, kuş üzümü', '2 yemek kaşığı tereyağı'],
      steps: [
        'Güveçte tereyağıyla et ve sebzeleri kısık ateşte 55 dakika pişirin.',
        'Bademli kuş üzümlü pilavı ayrı demleyip yan yana servis edin.'
      ],
      tip: 'Güvecin kapağını pişme süresince açmamak buharını korur.',
      history: 'Osmanlı şehzadeler kenti Amasya’da saray ve konak mutfağı geleneğinin ürünü olarak bakır ve toprak kaplarda demlenen etli güveç ile bademli pilavdır.',
    },
  }),
  makeCompactProvince({
    plate: '06',
    province: 'Ankara',
    region: 'İç Anadolu',
    sofraTitle: 'Ankara Kaleiçi & Tava Sofrası',
    anaYemek: {
      name: 'Ankara Fırın Kuzu Tava',
      visualKey: 'tepsi_tava',
      description: 'Kuzu eti, domates, yeşil biber ve sarımsağın bakır fırın tepsisinde nar gibi kızartılıp tırnak pideyle sunulduğu yemek.',
      prepMinutes: 65,
      servings: '4-6 Kişilik',
      ingredients: ['700 g kuzu eti', '3 adet domates, 4 yeşil biber', '5 diş sarımsak', '2 yemek kaşığı tereyağı', '1 yemek kaşığı biber salçası, tırnak pide'],
      steps: [
        'Etleri tepside domates, biber ve sarımsaklarla harmanlayın; üzerine tereyağı ve salçalı su gezdirin.',
        '200°C fırında 45 dakika kızartıp sıcak tırnak pideyle servis edin.'
      ],
      tip: 'Sıcak tırnak pideyi etin suyuna banarak yemek gelenektir.',
      history: 'Orta Anadolu bozkır hayvancılığı ve Osmanlı dönemi Ankara han mutfaklarında kuzu etinin bakır tepside kendi yağı ve sebzeleriyle fırınlanması geleneğinden gelir.',
    },
  }),
  makeCompactProvince({
    plate: '07',
    province: 'Antalya',
    region: 'Akdeniz',
    sofraTitle: 'Antalya Kaleiçi & Şiş Köfte Sofrası',
    anaYemek: {
      name: 'Antalya Izgara Şiş Köfte',
      visualKey: 'izgara_kofte',
      description: 'Baharatlı ızgara köftelerin közlenmiş biber, domates, sumaklı soğan ve sıcak pide dilimleriyle buluştuğu Akdeniz tabağı.',
      prepMinutes: 40,
      servings: '4 Kişilik',
      ingredients: ['600 g dana-kuzu kıyma', '1 adet rendelenmiş soğan', '1 çay kaşığı kimyon, tuz, karabiber', 'Köz domates, yeşil biber, sumaklı mor soğan, pide'],
      steps: [
        'Kıymayı soğan ve baharatlarla yoğurup dinlendirin ve ızgarada pişirin.',
        'Tabakta köz sebzeler, sumaklı mor soğan ve sıcak pide dilimleriyle sunun.'
      ],
      tip: 'Köfteyi yoğurduktan sonra 2 saat dinlendirmek sulu kalmasını sağlar.',
      history: 'Antalya’da Yörük göçer mutfağı ile şehir esnaf lokantalarının harmanlandığı, kömür ateşinde şiş köfte ve köz sebzelerin sunulduğu köklü Akdeniz lezzetidir.',
    },
  }),
  makeCompactProvince({
    plate: '09',
    province: 'Aydın',
    region: 'Ege',
    sofraTitle: 'Aydın Çine Köftesi & Ege Sofrası',
    anaYemek: {
      name: 'Aydın Çine Izgara Köftesi',
      visualKey: 'izgara_kofte',
      description: 'Özenle yoğrulup dinlendirilen meşhur Çine köftesinin ızgarada pişirilip köz biber, domates ve pideyle sunumu.',
      prepMinutes: 40,
      servings: '4 Kişilik',
      ingredients: ['650 g dana-kuzu kıyma', '1 adet rendelenmiş soğan', '1 çay kaşığı kimyon, tuz, karabiber', 'Köz domates, yeşil biber, sumaklı soğan, pide'],
      steps: [
        'Kıymayı soğan ve kimyonla yoğurup şekillendirin.',
        'Izgarada iki yüzünü kızartıp közlenmiş biber, domates, sumaklı soğan ve pideyle sunun.'
      ],
      tip: 'Köfteleri yüksek ateşte mühürlemek suyunun içinde kalmasını sağlar.',
      history: 'Aydın’ın Çine ilçesinde 20. yüzyıl ortalarından beri çarşı kasaplarının özel dinlendirilmiş etle hazırladığı tescilli Ege ızgara köftesidir.',
    },
    araYemek: {
      name: 'Aydın Yuvarlama (Nohutlu Sulu Köfte)',
      visualKey: 'sulu_kofte',
      description: 'Nohut ve minik bulgurlu köftelerin salçalı tereyağlı et suyunda piştiği Ege klasiği.',
      prepMinutes: 45,
      servings: '6 Kişilik',
      ingredients: ['300 g kıyma', '1 su bardağı ince bulgur', '1 su bardağı haşlanmış nohut', '1,5 yemek kaşığı domates salçası', '2 yemek kaşığı tereyağı, kuru nane, limon'],
      steps: [
        'Kıyma ve bulguru yoğurup yuvarlak köfteler yapın.',
        'Salçalı tereyağlı suda nohutla birlikte 20 dakika pişirip limon ve naneyle servis edin.'
      ],
      tip: 'Suyuna bir kaşık kızgın naneli tereyağı gezdirin.',
      history: 'Ege’de özellikle düğün ve bayram arifelerinde komşuların imeceyle yuvarlayarak hazırladığı asırlık Aydın Yuvarlama geleneğinden doğmuştur.',
    },
  }),
  makeCompactProvince({
    plate: '10',
    province: 'Balıkesir',
    region: 'Marmara',
    sofraTitle: 'Balıkesir Kuzu Güveç & Sütlaç Sofrası',
    anaYemek: {
      name: 'Balıkesir Kuzu Güveç & Bademli Pilav',
      visualKey: 'guvec_pilav',
      description: 'Balıkesir kıvırcık kuzu etinin sebzelerle toprak güveçte ağır pişirilip bademli iç pilavla sunulduğu yöresel şölen.',
      prepMinutes: 80,
      servings: '6 Kişilik',
      ingredients: ['700 g Balıkesir kuzu eti', '2 adet patates, 2 domates, 2 biber', '1,5 su bardağı pirinç', '50 g badem, kuş üzümü', '2 yemek kaşığı tereyağı, yenibahar'],
      steps: [
        'Güveçte et ve sebzeleri kısık ateşte 60 dakika pişirin.',
        'Tereyağında badem ve kuş üzümlü pirinci et suyuyla demleyip güveçle servis edin.'
      ],
      tip: 'Yanında taze kekik çok yakışır.',
      history: 'Marmara ve Ege arasında hayvancılığıyla bilinen Balıkesir kıvırcık kuzusunun toprak güveçte kendi suyuyla ağır pişirildiği köklü bir Yörük-Osmanlı geleneğidir.',
    },
    tatli: {
      name: 'Balıkesir Fındıklı Fırın Sütlaç',
      visualKey: 'firin_sutlac',
      description: 'Tam yağlı köy sütünden toprak güveçte üzeri kızartılarak hazırlanan fındıklı fırın sütlaç.',
      prepMinutes: 45,
      servings: '6 Kişilik',
      ingredients: ['1 litre tam yağlı süt', '1 çay bardağı pirinç', '1 su bardağı toz şeker', '1 yemek kaşığı nişasta', '1/2 su bardağı kavrulmuş fındık'],
      steps: [
        'Pirinçleri haşlayıp süt ve şekerle koyulaşana kadar kaynatın.',
        'Güveçlere döküp 220°C fırında üzerini kızartın ve fındık serperek servis edin.'
      ],
      tip: 'Soğuk servis edildiğinde kıvamı tam oturur.',
      history: 'Osmanlı mutfak defterlerinde "sütlü aş" olarak geçen pirinçli süt tatlısının, Karadeniz yayla sütü ve kavrulmuş fındıkla toprak güveçte fırınlanarak günümüze ulaşmış halidir.',
    },
  }),
  makeCompactProvince({
    plate: '11',
    province: 'Bilecik',
    region: 'Marmara',
    sofraTitle: 'Bilecik Söğüt & Güveç Sofrası',
    anaYemek: {
      name: 'Bilecik Güveci & Bademli Pilav',
      visualKey: 'guvec_pilav',
      description: 'Toprak güveçte kuzu eti ve sebzelerin uzun süre demlenerek piştiği, yanında bademli iç pilavlı doyurucu yemek.',
      prepMinutes: 75,
      servings: '4-6 Kişilik',
      ingredients: ['600 g kuzu kuşbaşı', '2 adet patates, 2 domates, 2 biber', '1,5 su bardağı pirinç', '50 g badem, kuş üzümü', '2 yemek kaşığı tereyağı, kekik'],
      steps: [
        'Güveçte tereyağıyla etleri mühürleyip sebzelerle 180°C fırında 50 dakika pişirin.',
        'Bademli pilavı et suyuyla demleyip yan yana servis edin.'
      ],
      tip: 'Toprak kapta pişirmek lezzetlerin birbirine geçmesini sağlar.',
      history: 'Osmanlı’nın kuruluş toprakları Söğüt ve Bilecik’te beylik döneminden beri misafir ve şölen sofralarında toprak güveçte pişirilen tarihi et yemeğidir.',
    },
  }),
  makeCompactProvince({
    plate: '14',
    province: 'Bolu',
    region: 'Karadeniz',
    sofraTitle: 'Bolu Mengen Aşçılar Sofrası',
    anaYemek: {
      name: 'Mengen Bademli Pilav & Kuzu Güveç',
      visualKey: 'guvec_pilav',
      description: 'Toprak güveçte sebzeli kuzu etinin tereyağlı bademli pirinç pilavıyla bütünleştiği ünlü Mengen klasiği.',
      prepMinutes: 55,
      servings: '4-6 Kişilik',
      ingredients: ['500 g kuzu kuşbaşı', '2 adet patates, 2 domates, 2 biber', '1,5 su bardağı pirinç', '50 g badem, kuş üzümü', '1/2 demet maydanoz', '2 yemek kaşığı tereyağı'],
      steps: [
        'Güveçte kuzu etini sebzelerle kısık ateşte 45 dakika pişirin.',
        'Tereyağında badem, kuş üzümü ve pirinci kavurup et suyuyla demleyin; güveçle birlikte sunun.'
      ],
      tip: 'Bademleri önceden tereyağında çevirmek çıtır doku verir.',
      history: 'Osmanlı saray mutfağına asırlar boyunca başaşçı yetiştiren Bolu Mengen geleneğinin, bakır ve toprak kaplarda ağır ateşte et ile bademli iç pilavı buluşturduğu şölen tabağıdır.',
    },
  }),
  makeCompactProvince({
    plate: '15',
    province: 'Burdur',
    region: 'Akdeniz',
    sofraTitle: 'Burdur Göl & Şiş Köfte Sofrası',
    anaYemek: {
      name: 'Burdur Izgara Şiş Köfte',
      visualKey: 'izgara_kofte',
      description: 'Baharatsız sadece kıyma ve tuzla yoğrulup ızgarada pişirilen, pide, köz biber ve sumaklı soğanla sunulan tescilli lezzet.',
      prepMinutes: 35,
      servings: '4 Kişilik',
      ingredients: ['600 g dana-kuzu kaburga kıyma', '1 tatlı kaşığı tuz', 'Pide dilimleri', 'Köz domates, yeşil biber, sumaklı mor soğan'],
      steps: [
        'Kıymayı tuzla 10 dakika yoğurup şişlere veya parmak formunda şekillendirin.',
        'Yüksek ısıda çevire çevire pişirip sıcak pide, sumaklı soğan ve köz sebzelerle sunun.'
      ],
      tip: 'Yağlı kaburga eti köftenin kuru kalmasını önler.',
      history: '19. yüzyıldan bu yana Burdur çarşısındaki tarihi ocaklarda sadece kaburga kıyma ve tuzla yoğrularak hazırlanan coğrafi işaretli Teke Yöresi lezzetidir.',
    },
  }),
  makeCompactProvince({
    plate: '16',
    province: 'Bursa',
    region: 'Marmara',
    sofraTitle: 'Bursa Uludağ & İnegöl Köfte Sofrası',
    anaYemek: {
      name: 'Bursa İnegöl & Pideli Izgara Köfte',
      visualKey: 'izgara_kofte',
      description: 'Özel kıvamda dinlendirilmiş İnegöl köftelerinin ızgarada pişirilip pide, köz biber, domates ve sumaklı soğanla sunumu.',
      prepMinutes: 40,
      servings: '4 Kişilik',
      ingredients: ['650 g dana-kuzu kıyma', '1 adet rendelenmiş soğan', '1 çay kaşığı karbonat, tuz, karabiber', 'Pide dilimleri, köz domates, yeşil biber, sumaklı soğan'],
      steps: [
        'Kıyma, soğan ve karbonatı 10 dakika yoğurup buzdolabında 2 saat dinlendirin.',
        'Izgarada iki yüzünü kızartıp sıcak pide, közlenmiş biber, domates ve sumaklı soğanla servis edin.'
      ],
      tip: 'Dinlendirme süresi köfteye karakteristik esnek dokusunu verir.',
      history: '1893 yılında Balkanlar’dan İnegöl’e göç eden Mustafa Efendi’nin et ve soğanı dinlendirmeye dayalı tarifiyle doğup Bursa mutfağına mal olmuş tarihi köftedir.',
    },
  }),
  makeCompactProvince({
    plate: '17',
    province: 'Çanakkale',
    region: 'Marmara',
    sofraTitle: 'Çanakkale Boğaz & Biga Köfte Sofrası',
    anaYemek: {
      name: 'Biga Izgara Köftesi & Pide',
      visualKey: 'izgara_kofte',
      description: 'Trakya ve Marmara usulü ızgarada sulu pişmiş Biga köftesinin pide, köz sebze ve sumaklı soğanla sunumu.',
      prepMinutes: 40,
      servings: '4 Kişilik',
      ingredients: ['600 g köftelik kıyma', '1 adet soğan', 'Kimyon, tuz, karabiber', 'Pide dilimleri, köz domates, yeşil biber, sumaklı mor soğan'],
      steps: [
        'Köfteleri yoğurup dinlendirdikten sonra ızgarada pişirin.',
        'Közlenmiş biber, domates, sumaklı soğan ve ılık pideyle tabakta servis edin.'
      ],
      tip: 'Yanında taze Ezine peynirli yeşil salata sofrayı tamamlar.',
      history: 'Çanakkale’nin Biga ovasındaki besi hayvancılığı kültürünün ürünü olan Biga köftesi, nesillerdir çarşı ızgaralarında taze pideyle servis edilir.',
    },
  }),
  makeCompactProvince({
    plate: '18',
    province: 'Çankırı',
    region: 'İç Anadolu',
    sofraTitle: 'Çankırı Yaran & Güveç Sofrası',
    anaYemek: {
      name: 'Çankırı Güveçte Sarımsaklı Et & Pilav',
      visualKey: 'guvec_pilav',
      description: 'Kuşbaşı et ve sebzelerin bol sarımsakla toprak güveçte ağır pişip bademli pilavla sunulduğu Yaran sofrası baş yemeği.',
      prepMinutes: 65,
      servings: '4 Kişilik',
      ingredients: ['600 g kuzu veya dana kuşbaşı', '2 adet patates, 2 domates, 2 biber', '6 diş sarımsak', '1,5 su bardağı pirinç, 50 g badem', '2 yemek kaşığı tereyağı'],
      steps: [
        'Etleri tereyağı, sarımsak ve sebzelerle toprak güveçte 50 dakika pişirin.',
        'Bademli tereyağlı pilavı ayrı demleyip yan yana servis edin.'
      ],
      tip: 'Çankırı kaya tuzu etin lezzetini öne çıkarır.',
      history: 'Anadolu’nun köklü Ahilik ve Çankırı Yaran meclislerinde akşam sohbetleri için toprak güveçte bol sarımsakla ağır pişirilen geleneksel yemektir.',
    },
  }),
  makeCompactProvince({
    plate: '19',
    province: 'Çorum',
    region: 'Karadeniz',
    sofraTitle: 'Çorum Hattuşaş & İskilip Sofrası',
    anaYemek: {
      name: 'Çorum İskilip Bademli Pilav & Et Güveç',
      visualKey: 'guvec_pilav',
      description: 'Et suyuyla demlenmiş özel pirinç pilavı ve yanında toprak güveçte ağır pişirilmiş lokum gibi et yemeği.',
      prepMinutes: 85,
      servings: '6 Kişilik',
      ingredients: ['600 g kuzu kuşbaşı', '2 adet patates, 2 domates, 2 biber', '2 su bardağı pirinç', '50 g badem, kuş üzümü', '3 yemek kaşığı tereyağı, karabiber'],
      steps: [
        'Güveçte eti ve sebzeleri ağır ateşte 55 dakika pişirin.',
        'Tereyağında bademli pirinci kavurup et suyuyla demleyerek güveçle birlikte servis edin.'
      ],
      tip: 'Pilavın tane tane olması için mutlaka sade yağlı tereyağı kullanın.',
      history: 'Osmanlı ordularının ve kervanların uzun yolculukları için özel kazanlarda et buharıyla demlenerek dayanıklı hale getirilen köklü İskilip düğün pilavı kültüründen beslenir.',
    },
  }),
  makeCompactProvince({
    plate: '20',
    province: 'Denizli',
    region: 'Ege',
    sofraTitle: 'Denizli Pamukkale & Tandır Sofrası',
    anaYemek: {
      name: 'Denizli Tandır Kebabı',
      visualKey: 'cag_tandir_sis',
      description: 'Kemikli kuzu etinin sadece tuz ve kendi yağıyla tandırda tel tel ayrılana dek piştiği meşhur kebap.',
      prepMinutes: 95,
      servings: '4-6 Kişilik',
      ingredients: ['1 kg kemikli kuzu kaburga-kol', '1 tatlı kaşığı kaya tuzu', 'Lavaş ekmeği, köz domates, yeşil biber, sumaklı mor soğan'],
      steps: [
        'Eti yağlı kağıtla kaplı tepside 170°C’de 85 dakika ağır pişirin.',
        'Sıcak lavaş üzerinde köz biber, domates ve sumaklı soğanla servis edin.'
      ],
      tip: 'Baharat eklemeyin; sadece kaliteli kuzu eti ve tuz yeterlidir.',
      history: '18. yüzyıldan beri Denizli Kaleiçi çarşısında sakız ağacı odunuyla yakılan çömlek kuyularda çatal kullanılmadan elle yenilen asırlık Ege-Yörük kebabı geleneğidir.',
    },
  }),
  makeCompactProvince({
    plate: '22',
    province: 'Edirne',
    region: 'Marmara',
    sofraTitle: 'Edirne Selimiye & Keşan Sofrası',
    anaYemek: {
      name: 'Edirne Keşan Izgara Köfte & Pide',
      visualKey: 'izgara_kofte',
      description: 'Trakya besi etinden hazırlanan ızgara köftelerin közlenmiş biber, domates, sumaklı soğan ve pideyle sunumu.',
      prepMinutes: 35,
      servings: '4 Kişilik',
      ingredients: ['650 g dana-kuzu kıyma', '1 adet soğan, kimyon, karabiber, tuz', 'Pide dilimleri, köz domates, yeşil biber, sumaklı mor soğan'],
      steps: [
        'Kıymayı yoğurup dinlendirdikten sonra ızgarada iki yüzünü kızartın.',
        'Köz sebzeler, sumaklı mor soğan ve sıcak pideyle tabakta sunun.'
      ],
      tip: 'Köfteleri yüksek ısıda kısa sürede pişirmek suyunun içinde kalmasını sağlar.',
      history: 'Osmanlı’nın eski başkenti Edirne ve Keşan’da Trakya hayvancılığı ile Balkan ızgara ustalığının birleşmesiyle ortaya çıkmış köklü köfte kültürüdür.',
    },
  }),
  makeCompactProvince({
    plate: '26',
    province: 'Eskişehir',
    region: 'İç Anadolu',
    sofraTitle: 'Eskişehir Odunpazarı & Balaban Sofrası',
    anaYemek: {
      name: 'Eskişehir Izgara Balaban Köftesi',
      visualKey: 'izgara_kofte',
      description: 'Kızarmış tırnak pide dilimleri yanında ızgara köfte, közlenmiş biber, domates ve sumaklı soğan şöleni.',
      prepMinutes: 40,
      servings: '4 Kişilik',
      ingredients: ['600 g köftelik kıyma', '1 adet soğan, kimyon, karabiber, tuz', 'Pide dilimleri, köz domates, yeşil biber, sumaklı mor soğan'],
      steps: [
        'Köfteleri yoğurup ızgarada pişirin.',
        'Izgarada ısıtılmış pide dilimleri, közlenmiş biber, domates ve sumaklı soğanla servis edin.'
      ],
      tip: 'Pideyi etin yağına hafifçe batırıp ısıtmak ekstra lezzet katar.',
      history: '19. yüzyıl sonu Balkan ve Kırım göçleriyle zenginleşen Eskişehir mutfağında, ızgara köfte ve kızarmış pide geleneğinin odunpazarı esnaf lokantalarında buluşmuş halidir.',
    },
  }),
  makeCompactProvince({
    plate: '28',
    province: 'Giresun',
    region: 'Karadeniz',
    sofraTitle: 'Giresun Fındık & Yayla Sofrası',
    anaYemek: {
      name: 'Giresun Güveçte Et & Bademli Pilav',
      visualKey: 'guvec_pilav',
      description: 'Toprak güveçte sebzelerle ağır ateşte pişen kuzu kavurma ve yanında tereyağlı bademli iç pilav.',
      prepMinutes: 65,
      servings: '4 Kişilik',
      ingredients: ['500 g kuzu kuşbaşı', '2 adet patates, 2 domates, 2 biber', '1,5 su bardağı pirinç, 50 g badem, kuş üzümü', '2 yemek kaşığı tereyağı'],
      steps: [
        'Güveçte et ve sebzeleri kısık ateşte 45 dakika pişirin.',
        'Tereyağlı bademli pilavı et suyuyla demleyip sıcak servis edin.'
      ],
      tip: 'Pilava kavrulmuş fındık veya badem çok yakışır.',
      history: 'Giresun’un dağ köyleri ve yaylalarında bakır ve toprak kaplarda ağır ateşte pişirilen et yemeğinin pilavla buluştuğu asırlık Karadeniz misafir sofrasıdır.',
    },
  }),
  makeCompactProvince({
    plate: '32',
    province: 'Isparta',
    region: 'Akdeniz',
    sofraTitle: 'Isparta Gül & Fırın Kebabı Sofrası',
    anaYemek: {
      name: 'Isparta Fırın Kebabı',
      visualKey: 'cag_tandir_sis',
      description: 'Kuzunun kaburga ve kol etinin fırında kendi yağıyla pamuk gibi pişip lavaş ve sumaklı soğanla sunulduğu tescilli kebap.',
      prepMinutes: 90,
      servings: '4-6 Kişilik',
      ingredients: ['1 kg kuzu kol-kaburga', '1 tatlı kaşığı tuz', 'Lavaş ekmeği, sumaklı mor soğan, köz domates ve biber'],
      steps: [
        'Eti tuzlayıp yağlı kağıt sarılı tepside 175°C fırında 85 dakika ağır pişirin.',
        'Sıcak lavaş üzerinde köz sebzeler ve sumaklı soğanla servis edin.'
      ],
      tip: 'Pişirme sırasında su eklemeyin, et kendi yağında pişmelidir.',
      history: '19. yüzyıldan bu yana Isparta çarşısındaki taş fırınlarda sadece kaya tuzuyla terbiye edilen kuzu etinin şafak vaktinden öğleye dek kendi yağında pişirilmesiyle ünlenmiştir.',
    },
  }),
  makeCompactProvince({
    plate: '33',
    province: 'Mersin',
    region: 'Akdeniz',
    sofraTitle: 'Mersin Tarsus & Künefe Sofrası',
    anaYemek: {
      name: 'Mersin & Tarsus Şiş Kebap (Lavaşta)',
      visualKey: 'cag_tandir_sis',
      description: 'Baharatla marine edilmiş kuzu şiş etlerinin sıcak lavaş üzerinde közlenmiş domates, biber ve sumaklı soğanla sunumu.',
      prepMinutes: 40,
      servings: '4 Kişilik',
      ingredients: ['700 g kuzu kuşbaşı', '1 tatlı kaşığı toz kırmızı biber, kimyon, tuz', 'Lavaş ekmeği, köz domates, yeşil biber, sumaklı mor soğan'],
      steps: [
        'Etleri baharatlarla dinlendirip şişlere dizerek yüksek ateşte kızartın.',
        'Sıcak lavaş üzerinde köz sebzeler ve sumaklı soğanla servis edin.'
      ],
      tip: 'Lavaşın sıcak servis edilmesi etin kokusunu hapseder.',
      history: 'Kilikya ve Çukurova’nın tarihi liman kenti Mersin-Tarsus hattında baharatla terbiye edilen kuzu şişin taş fırın lavaşıyla sunulduğu köklü Akdeniz lezzetidir.',
    },
    tatli: {
      name: 'Mersin Kaymaklı Fıstıklı Künefe',
      visualKey: 'kunefe_tepsi',
      description: 'Bakır tavada çıtır tel kadayıf arasında uzayan künefe peyniri, üzerinde taze kaymak ve Antep fıstığı.',
      prepMinutes: 30,
      servings: '6 Kişilik',
      ingredients: ['350 g tel kadayıf', '200 g tuzsuz künefe peyniri', '120 g tereyağı', '100 g kaymak, 1/2 su bardağı Antep fıstığı', 'Şerbet: 1,5 su bardağı şeker, 1,5 su bardağı su'],
      steps: [
        'Şeker ve suyu kaynatıp ılıtın.',
        'Tereyağlı kadayıf arasına peynir koyup tavada kızartın; ılık şerbet döküp kaymak ve fıstıkla servis edin.'
      ],
      tip: 'Künefeyi bekletmeden sıcak servis edin.',
      history: 'Doğu Akdeniz ve Levant şehirlerinin bakır tepsi ve tel kadayıf ustalığından doğan künefe, tuzsuz taze peynirin şerbetle buluştuğu yüzlerce yıllık bir tatlı mirasıdır.',
    },
  }),
  makeCompactProvince({
    plate: '34',
    province: 'İstanbul',
    region: 'Marmara',
    sofraTitle: 'İstanbul Boğaziçi & Saray Sofrası',
    anaYemek: {
      name: 'Hünkar Beğendi (Patlıcanlı Kuzu Kebap)',
      visualKey: 'patlican_kebap',
      description: 'Közlenmiş patlıcanlı yoğurtlu beğendi yatağı üzerinde lokum kıvamında baharatlı kuzu kuşbaşı.',
      prepMinutes: 55,
      servings: '4 Kişilik',
      ingredients: ['600 g kuzu kuşbaşı', '4 adet kemer patlıcan', '1 kase süzme yoğurt', '2 yemek kaşığı tereyağı', 'Pul biber, maydanoz, tuz'],
      steps: [
        'Közlenip doğranmış patlıcanları sarımsaklı süzme yoğurt ve tuzla karıştırıp bakır tabağa yayın.',
        'Kuzu etini tereyağı ve pul biberle kavurup beğendinin ortasına yerleştirin.'
      ],
      tip: 'Patlıcan püresinin kararmaması için közledikten hemen sonra limonlu suya batırabilirsiniz.',
      history: '19. yüzyılda Sultan Abdülaziz döneminde Fransız İmparatoriçesi Eugénie’nin İstanbul ziyareti için saray mutfağında köz patlıcan püresiyle geliştirilen klasik Osmanlı saray yemeğidir.',
    },
  }),
  makeCompactProvince({
    plate: '35',
    province: 'İzmir',
    region: 'Ege',
    sofraTitle: 'İzmir Kordon & Tire Köfte Sofrası',
    anaYemek: {
      name: 'İzmir Tire Şiş & Izgara Köfte',
      visualKey: 'izgara_kofte',
      description: 'Izgarada pişmiş Tire şiş köftelerinin közlenmiş yeşil biber, domates, sumaklı soğan ve pideyle sunumu.',
      prepMinutes: 40,
      servings: '4-6 Kişilik',
      ingredients: ['650 g dana-kuzu kıyma', '1 adet soğan, tuz, karabiber', 'Pide dilimleri, köz domates, yeşil biber, sumaklı mor soğan'],
      steps: [
        'Kıymayı soğan ve tuzla yoğurup dinlendirin ve şişlere geçirerek ızgarada kızartın.',
        'Sıcak pide, köz sebzeler ve sumaklı mor soğan eşliğinde servis edin.'
      ],
      tip: 'Yanında tereyağlı veya sade domates sosuyla da sunulabilir.',
      history: 'Kurtuluş Savaşı yılları öncesinden bugüne Tire Salı Pazarı ve tarihi kasap dükkânlarında odun ateşinde hazırlanan köklü Batı Anadolu lezzetidir.',
    },
  }),
  makeCompactProvince({
    plate: '37',
    province: 'Kastamonu',
    region: 'Karadeniz',
    sofraTitle: 'Kastamonu Ilgaz & Kuyu Kebabı Sofrası',
    anaYemek: {
      name: 'Kastamonu Kuyu & Tandır Kebabı',
      visualKey: 'cag_tandir_sis',
      description: 'Kuyuda ve fırın tandırda ağır pişmiş kuzu etinin sıcak lavaş, köz biber ve sumaklı soğanla görkemli sunumu.',
      prepMinutes: 85,
      servings: '6 Kişilik',
      ingredients: ['900 g kuzu kol-kaburga eti', '1 yemek kaşığı tuz, kekik', 'Lavaş ekmeği, köz domates, yeşil biber, sumaklı mor soğan'],
      steps: [
        'Eti baharatlayıp kapalı kapta 175°C fırında 75 dakika ağır pişirin.',
        'Sıcak lavaş üzerinde köz sebzeler ve sumaklı mor soğanla servis edin.'
      ],
      tip: 'Eti kendi suyunda pişirmek tel tel ayrılmasını sağlar.',
      history: 'Kastamonu’nun Taşköprü-Küre dağları ve yaylalarında asırlardır yerin altına açılan tuğla kuyularda çam dalları közünde ağır ağır pişirilen tescilli Batı Karadeniz kebabıdır.',
    },
  }),
  makeCompactProvince({
    plate: '38',
    province: 'Kayseri',
    region: 'İç Anadolu',
    sofraTitle: 'Kayseri Erciyes & Mantı Sofrası',
    anaYemek: {
      name: 'Kayseri Usulü El Açması Mantı',
      visualKey: 'manti_yogurt',
      description: 'Bir kaşığa kırk tane sığacak incelikte açılmış, sarımsaklı yoğurt, pul biberli tereyağı ve kuru nane soslu tescilli mantı.',
      prepMinutes: 75,
      servings: '4-6 Kişilik',
      ingredients: ['3 su bardağı un', '1 yumurta', '250 g kıyma', '1 adet rendelenmiş soğan', '2 yemek kaşığı tereyağı', '1 tatlı kaşığı pul biber, kuru nane', 'Sarımsaklı yoğurt'],
      steps: [
        'Sertçe mantı hamuru yoğurup incecik açın ve minik kareler kesip kıymalı harçla bohça kapatın.',
        'Tuzlu suda haşlayıp kaseye alın; sarımsaklı yoğurt, biberli tereyağı ve kuru naneyle sunun.'
      ],
      tip: 'Üzerine serpilmiş kuru nane mantıya imza aromasını verir.',
      history: 'Orta Asya Türklerinin bohçaladığı "mantu" hamurunun 13. yüzyıl Selçuklu döneminde Kayseri mutfağına yerleşip bir kaşığa kırk tane sığacak inceliğe ulaştığı Anadolu mirasıdır.',
    },
  }),
  makeCompactProvince({
    plate: '39',
    province: 'Kırklareli',
    region: 'Marmara',
    sofraTitle: 'Kırklareli Trakya & Güveç Sofrası',
    anaYemek: {
      name: 'Kırklareli Güveçte Kuzu & Bademli Pilav',
      visualKey: 'guvec_pilav',
      description: 'Kuzu etinin sebzelerle toprak güveçte ağır pişirilip bademli iç pilavla sunulduğu Trakya yemeği.',
      prepMinutes: 65,
      servings: '4 Kişilik',
      ingredients: ['700 g kemiksiz kuzu eti', '2 adet patates, 2 domates, 2 biber', '1,5 su bardağı pirinç, 50 g badem, kuş üzümü', '2 yemek kaşığı tereyağı'],
      steps: [
        'Etleri güveçte tereyağı ve sebzelerle 50 dakika pişirin.',
        'Bademli ve kuş üzümlü pilavı ayrı demleyip birlikte servis edin.'
      ],
      tip: 'Et suyuyla demlenen pilav güvece mükemmel eşlik eder.',
      history: 'Istranca ormanları ve Trakya meralarında yetişen kıvırcık kuzu etinin toprak kaplarda ağır ateşte pişirildiği asırlık Rumeli-Trakya ziyafet yemeğidir.',
    },
  }),
  makeCompactProvince({
    plate: '40',
    province: 'Kırşehir',
    region: 'İç Anadolu',
    sofraTitle: 'Kırşehir Neşet Ertaş & Tava Sofrası',
    anaYemek: {
      name: 'Kırşehir Fırın Tepsi Kebabı',
      visualKey: 'tepsi_tava',
      description: 'Kuzu eti, domates, yeşil biber ve sarımsağın bakır fırın tepsisinde nar gibi kızartılıp tırnak pideyle sunulduğu yemek.',
      prepMinutes: 55,
      servings: '4 Kişilik',
      ingredients: ['650 g kuzu kuşbaşı', '3 adet domates, 4 yeşil biber', '4 diş sarımsak', '2 yemek kaşığı tereyağı, salça, tırnak pide'],
      steps: [
        'Et ve sebzeleri bakır tepside tereyağı ve salçalı sosla harmanlayıp 200°C fırında 45 dakika pişirin.',
        'Sıcak tırnak pide eşliğinde servis edin.'
      ],
      tip: 'Etin kendi suyuyla pişmesi lezzetini artırır.',
      history: 'Bozlak kültürünün beşiği Kırşehir’de Ahilik ve konak sofraları için bakır tepside et ve sebzenin kendi suyunda fırınlanmasıyla hazırlanagelen köklü Orta Anadolu yemeğidir.',
    },
  }),
  makeCompactProvince({
    plate: '41',
    province: 'Kocaeli',
    region: 'Marmara',
    sofraTitle: 'Kocaeli Körfez & Kandıra Sofrası',
    anaYemek: {
      name: 'Kandıra Güveçte Et & Bademli İç Pilav',
      visualKey: 'guvec_pilav',
      description: 'Toprak güveçte sebzeli et yemeği ve yanında tereyağlı, bademli ve kuş üzümlü Kandıra iç pilavı.',
      prepMinutes: 75,
      servings: '6 Kişilik',
      ingredients: ['600 g kuzu veya hindi eti', '2 adet patates, 2 domates, 2 biber', '2 su bardağı pirinç', '50 g badem, 2 yemek kaşığı kuş üzümü', '2 yemek kaşığı tereyağı, yenibahar'],
      steps: [
        'Güveçte eti sebzelerle kısık ateşte 55 dakika pişirin.',
        'Badem ve kuş üzümlü tereyağlı pilavı et suyuyla demleyip güveçle servis edin.'
      ],
      tip: 'Bademleri tereyağında hafifçe kavurmak lezzetini öne çıkarır.',
      history: 'Kocaeli’nin Kandıra bölgesindeki köy şenliklerinde toprak kapta ağır pişirilen etin bademli iç pilavla buluşturulmasıyla yaşatılan tarihi Marmara sofrasıdır.',
    },
  }),
  makeCompactProvince({
    plate: '42',
    province: 'Konya',
    region: 'İç Anadolu',
    sofraTitle: 'Konya Mevlana & Fırın Kebabı Sofrası',
    anaYemek: {
      name: 'Konya Fırın Tandır Kebabı',
      visualKey: 'cag_tandir_sis',
      description: 'Kuzunun kaburga ve kol etinin bakır fırında kendi yağıyla saatlerce lokum gibi piştiği tescilli Konya kebabı.',
      prepMinutes: 95,
      servings: '4-6 Kişilik',
      ingredients: ['1 kg kuzu kol-kaburga', '1 tatlı kaşığı tuz', 'Lavaş veya pide, sumaklı mor soğan, köz domates, yeşil biber'],
      steps: [
        'Etleri tuzlayıp kapalı kapta 170°C fırında 85 dakika ağır pişirin.',
        'Sıcak lavaş üzerinde sumaklı soğan ve köz sebzelerle servis edin.'
      ],
      tip: 'Konya fırın kebabında ekstra baharat kullanılmaz, etin yağı yeterlidir.',
      history: 'Selçuklu başkenti Konya’da Mevlevi dergâhı ve Ahilik sofralarında asırlardır uygulanan, etin bakır leğenlerde kendi yağıyla saatlerce lokumlaştırıldığı tarihi fırın tekniğidir.',
    },
    tatli: {
      name: 'Konya Fıstıklı Baklava & Burma Kadayıf',
      visualKey: 'baklava_kadayif',
      description: 'İnce açılmış baklava dilimleri ve Antep fıstıklı burma kadayıfın kaymakla sunumu.',
      prepMinutes: 50,
      servings: '8 Kişilik',
      ingredients: ['20 yaprak baklavalık yufka', '200 g taze tel kadayıf', '250 g Antep fıstığı', '180 g tereyağı', '100 g kaymak', 'Şerbet: 3 su bardağı şeker, 2,5 su bardağı su'],
      steps: [
        'Fıstıklı baklava ve kadayıfları 180°C fırında kızartıp soğuk şerbetle buluşturun; kaymakla sunun.'
      ],
      tip: 'Taze kaymak şerbetli tatlının tadını dengeler.',
      history: 'Mevlevi ve Osmanlı Konya mutfağında bayram ve düğün ikramlarının baş tacı olan fıstıklı baklava ile burma kadayıf, geleneksel şerbetçilik sanatını yansıtır.',
    },
  }),
  makeCompactProvince({
    plate: '43',
    province: 'Kütahya',
    region: 'Ege',
    sofraTitle: 'Kütahya Çini & Güveç Sofrası',
    anaYemek: {
      name: 'Kütahya Güveçte Et & Bademli Pilav',
      visualKey: 'guvec_pilav',
      description: 'Toprak güveçte ağır ağır pişen kuzu eti ve sebzelerin tereyağlı bademli iç pilavla sunumu.',
      prepMinutes: 65,
      servings: '4-6 Kişilik',
      ingredients: ['600 g kuzu kuşbaşı', '2 adet patates, 2 domates, 2 biber', '1,5 su bardağı pirinç, 50 g badem, kuş üzümü', '2 yemek kaşığı tereyağı'],
      steps: [
        'Güveçte eti ve sebzeleri 50 dakika kısık ateşte pişirin.',
        'Bademli kuş üzümlü pilavı ayrı demleyip yan yana servis edin.'
      ],
      tip: 'Toprak güveç yemeklerin aromasını korur.',
      history: 'Tarihi çini ve seramik merkezi Kütahya’da, el yapımı toprak güveçlerin içinde ağır ateşte pişen et ile pilavın sunulduğu asırlık Germiyan mutfağı mirasıdır.',
    },
    araYemek: {
      name: 'Kütahya Sıkıcık Sulu Bulgur Köftesi',
      visualKey: 'sulu_kofte',
      description: 'Nohut ve bulgurla yoğrulan minik köftelerin salçalı et suyunda piştiği doyurucu yöresel lezzet.',
      prepMinutes: 40,
      servings: '4 Kişilik',
      ingredients: ['1 su bardağı ince bulgur', '200 g kıyma', '1 su bardağı haşlanmış nohut', '1,5 yemek kaşığı salça', '2 yemek kaşığı tereyağı, kuru nane, limon'],
      steps: [
        'Bulgur ve kıymayı yoğurup yuvarlak toplar yapın.',
        'Salçalı tereyağlı et suyunda nohutlarla birlikte 20 dakika pişirip limon ve naneyle sunun.'
      ],
      tip: 'Nane ve tereyağını servis anında gezdirin.',
      history: 'Anadolu’nun kurutulmuş kışlık bulgurları ile bakliyatların salçalı et suyunda kaynatılmasına dayanan köklü ev mutfağı geleneğinin en doyurucu temsilcilerindendir.',
    },
  }),
  makeCompactProvince({
    plate: '45',
    province: 'Manisa',
    region: 'Ege',
    sofraTitle: 'Manisa Spil & Kebabı Sofrası',
    anaYemek: {
      name: 'Manisa Kebabı (Lavaşta Şiş)',
      visualKey: 'cag_tandir_sis',
      description: 'Sıcak pide ve lavaş üzerinde ızgara şiş köftesi, közlenmiş biber, domates ve sumaklı soğanla Manisa klasiği.',
      prepMinutes: 40,
      servings: '4 Kişilik',
      ingredients: ['650 g dana-kuzu kıyma', '1 tatlı kaşığı tuz, karabiber', 'Lavaş veya tırnak pide', 'Köz domates, yeşil biber, sumaklı mor soğan'],
      steps: [
        'Şişe geçirilmiş etleri yüksek ateşte kızartıp sıcak lavaş üzerine alın.',
        'Közlenmiş biber, domates ve sumaklı mor soğan eşliğinde servis edin.'
      ],
      tip: 'Etin yanında közlenmiş yeşil biber mutlaka olmalı.',
      history: 'Şehzadeler şehri Manisa’da Osmanlı döneminden bu yana çarşı ocaklarında şişte pişirilip sıcak pide ve köz sebzelerle sunulan coğrafi işaretli Ege kebabıdır.',
    },
  }),
  makeCompactProvince({
    plate: '48',
    province: 'Muğla',
    region: 'Ege',
    sofraTitle: 'Muğla Gökova & Köfte Sofrası',
    anaYemek: {
      name: 'Muğla Patlıcan Beğendili Kuzu Kebabı',
      visualKey: 'patlican_kebap',
      description: 'Közlenmiş patlıcan ve sarımsaklı süzme yoğurt yatağı üzerinde tereyağlı baharatlı kuzu kuşbaşı.',
      prepMinutes: 45,
      servings: '4 Kişilik',
      ingredients: ['550 g kuzu kuşbaşı', '4 adet kemer patlıcan', '1 kase sarımsaklı süzme yoğurt', '2 yemek kaşığı tereyağı, pul biber, maydanoz'],
      steps: [
        'Patlıcanları közleyip doğrayın ve sarımsaklı yoğurtla karıştırarak tabağa yayın.',
        'Tereyağlı pul biberli kuzu etini yüksek ateşte kavurup patlıcan yatağının üzerine yerleştirin.'
      ],
      tip: 'Ayran eşliğinde servis edilmesi tavsiye edilir.',
      history: 'Muğla’nın Yörük yaylalarından kıyı kasabalarına uzanan mutfak kültüründe, köz patlıcanlı yoğurtla tereyağlı kuzu etinin buluştuğu özenli bir davetiye yemeğidir.',
    },
  }),
  makeCompactProvince({
    plate: '50',
    province: 'Nevşehir',
    region: 'İç Anadolu',
    sofraTitle: 'Kapadokya & Çömlek Kebabı Sofrası',
    anaYemek: {
      name: 'Kapadokya Çömlek Kebabı & Bademli Pilav',
      visualKey: 'guvec_pilav',
      description: 'Kuşbaşı et, patates, domates ve biberin toprak güveçte ağır ağır piştiği ve bademli pilavla sunulduğu şölen.',
      prepMinutes: 85,
      servings: '4-6 Kişilik',
      ingredients: ['700 g dana veya kuzu kuşbaşı', '2 adet patates, 3 domates, 3 yeşil biber', '1,5 su bardağı pirinç, 50 g badem, kuş üzümü', '2 yemek kaşığı tereyağı, kekik'],
      steps: [
        'Et ve sebzeleri baharatlarla toprak güvece doldurup 190°C fırında 65 dakika ağır pişirin.',
        'Ayrı tencerede demlenen bademli pilavla birlikte sıcak servis edin.'
      ],
      tip: 'Pişen güvecin kapağını sofrada açarak buharını koruyun.',
      history: 'Hititlerden beri çömlekçilik merkezi olan Kapadokya-Avanos havzasının toprak güveçlerinde ağır ateşte pişirilen et ve pilav, bölgenin binlerce yıllık mirasıdır.',
    },
  }),
  makeCompactProvince({
    plate: '51',
    province: 'Niğde',
    region: 'İç Anadolu',
    sofraTitle: 'Niğde Aladağlar & Tava Sofrası',
    anaYemek: {
      name: 'Niğde Tava (Fırın Tepsi Kebabı)',
      visualKey: 'tepsi_tava',
      description: 'Kuzu eti, domates, yeşil biber ve sarımsağın bakır tepside kendi suyuyla fırınlanıp tırnak pideyle sunulduğu yemek.',
      prepMinutes: 55,
      servings: '4 Kişilik',
      ingredients: ['650 g kuzu eti', '4 adet domates, 4 sivri biber', '4 diş sarımsak', '2 yemek kaşığı tereyağı, salça, tırnak pide'],
      steps: [
        'Eti ve doğranmış sebzeleri bakır tepsiye yayıp 200°C fırında 45 dakika pişirin; sıcak tırnak pideyle sunun.'
      ],
      tip: 'Eti harmanladıktan sonra 1 saat bekletmek lezzetini artırır.',
      history: 'Aladağlar eteğindeki Niğde mahalle fırınlarında bakır tepside et, domates ve biberin odun ateşinde pişirilmesi geleneğinden doğan tarihi bir tava yemeğidir.',
    },
  }),
  makeCompactProvince({
    plate: '52',
    province: 'Ordu',
    region: 'Karadeniz',
    sofraTitle: 'Ordu Boztepe & Güveç Sofrası',
    anaYemek: {
      name: 'Ordu Güveçte Et & Bademli Pilav',
      visualKey: 'guvec_pilav',
      description: 'Toprak güveçte sebzelerle ağır pişirilen kuzu kavurma ve yanında tereyağlı bademli iç pilav.',
      prepMinutes: 65,
      servings: '4-6 Kişilik',
      ingredients: ['600 g kuzu kuşbaşı', '2 adet patates, 2 domates, 2 biber', '1,5 su bardağı pirinç, 50 g badem, kuş üzümü', '2 yemek kaşığı tereyağı'],
      steps: [
        'Güveçte eti sebzelerle kısık ateşte 45 dakika pişirin.',
        'Bademli ve kuş üzümlü pilavı et suyuyla demleyip birlikte servis edin.'
      ],
      tip: 'Pilava fındık veya badem eklemek Karadeniz sofrasına zenginlik katar.',
      history: 'Ordu’nun Boztepe ve yayla köylerinde fındık hasadı ve bayram buluşmalarında toprak güveçte pişirilen et ile pilav, köklü bir Doğu Karadeniz paylaşım sofrasıdır.',
    },
  }),
  makeCompactProvince({
    plate: '53',
    province: 'Rize',
    region: 'Karadeniz',
    sofraTitle: 'Rize Kaçkar & Güveç Sofrası',
    anaYemek: {
      name: 'Rize Usulü Etli Güveç & Bademli Pilav',
      visualKey: 'guvec_pilav',
      description: 'Toprak güveçte ağır ağır pişmiş kuzu eti sebze yemeğinin tereyağlı bademli pirinç pilavıyla efsane uyumu.',
      prepMinutes: 75,
      servings: '4-6 Kişilik',
      ingredients: ['500 g kuzu kuşbaşı', '2 adet patates, 2 domates, 2 biber', '1,5 su bardağı pirinç, 50 g badem, kuş üzümü', '2 yemek kaşığı tereyağı, salça'],
      steps: [
        'Tereyağında et ve salçayı kavurup sebzelerle birlikte güveçte 45 dakika pişirin.',
        'Ayrı tencerede demlenen bademli tereyağlı pilavla yan yana servis edin.'
      ],
      tip: 'Tereyağını hakiki yayla tereyağından seçin.',
      history: 'Kaçkar yaylalarının tereyağı ve besi etinin toprak güveçte ağır ateşte buluşturulduğu Rize mutfağı geleneği, bademli pilavla düğün sofralarını süsler.',
    },
  }),
  makeCompactProvince({
    plate: '54',
    province: 'Sakarya',
    region: 'Marmara',
    sofraTitle: 'Adapazarı Islama Köfte & Kabak Sofrası',
    anaYemek: {
      name: 'Adapazarı Izgara Köfte & Pide',
      visualKey: 'izgara_kofte',
      description: 'Izgarada pişirilmiş Adapazarı köftelerinin kızarmış pide dilimleri, köz biber, domates ve sumaklı soğanla sunumu.',
      prepMinutes: 40,
      servings: '4 Kişilik',
      ingredients: ['600 g dana kıyma', '1 adet soğan, tuz, karabiber', 'Pide dilimleri, köz domates, yeşil biber, sumaklı mor soğan'],
      steps: [
        'Köfteleri yoğurup ızgarada pişirin.',
        'Izgarada ısıtılmış pide dilimleri, köz sebzeler ve sumaklı mor soğanla servis edin.'
      ],
      tip: 'Pideleri ızgarada hafifçe kızartmak köfteyle uyumunu artırır.',
      history: 'Balkan ve Kafkas göçmenlerinin 19. yüzyıl sonunda Adapazarı çarşısına kazandırdığı köftecilik geleneği, sıcak ızgara pide ve köz sebzelerle yaşatılır.',
    },
    tatli: {
      name: 'Sakarya Tahinli Cevizli Kabak Tatlısı',
      visualKey: 'kabak_tahin_ceviz',
      description: 'Adapazarı balkabağının fırında karamelize edilip bol tahin ve yarım cevizlerle sunulduğu tescilli tatlı.',
      prepMinutes: 45,
      servings: '6 Kişilik',
      ingredients: ['800 g Adapazarı balkabağı', '1,5 su bardağı toz şeker', '4 yemek kaşığı tahin', '1/2 su bardağı yarım ceviz'],
      steps: [
        'Kabakları şekerle bekletip pişirin, ardından 200°C fırında 15 dakika karamelize edin.',
        'Üzerine tahin ve ceviz ekleyip çayla servis edin.'
      ],
      tip: 'Karamelize suyunu üzerine gezdirmeyi unutmayın.',
      history: 'Sakarya Ovası’nın verimli topraklarında yetişen beyaz kestane kabağının Osmanlı’dan bu yana ağdalaştırılıp tahin ve cevizle taçlandırıldığı tescilli tatlıdır.',
    },
  }),
  makeCompactProvince({
    plate: '55',
    province: 'Samsun',
    region: 'Karadeniz',
    sofraTitle: 'Samsun Bafra & Köfte Sofrası',
    anaYemek: {
      name: 'Samsun Izgara Köfte & Pide',
      visualKey: 'izgara_kofte',
      description: 'Izgarada sulu pişmiş Samsun usulü köftelerin sıcak pide dilimleri, köz biber ve sumaklı soğanla sunumu.',
      prepMinutes: 40,
      servings: '4-6 Kişilik',
      ingredients: ['650 g dana-kuzu kıyma', '1 adet soğan, tuz, karabiber', 'Pide dilimleri, köz domates, yeşil biber, sumaklı mor soğan'],
      steps: [
        'Kıymayı soğan ve baharatlarla yoğurup dinlendirin ve ızgarada pişirin.',
        'Sıcak pide, közlenmiş biber, domates ve sumaklı mor soğan eşliğinde sunun.'
      ],
      tip: 'Yanında fındıklı fırın sütlaç sofrayı tamamlar.',
      history: 'Orta Karadeniz’in tarihi ticaret kenti Samsun’da, Bafra ve Çarşamba ovasının besi etlerinden hazırlanan ızgara köfte çarşı fırını pidesiyle sunulur.',
    },
  }),
  makeCompactProvince({
    plate: '57',
    province: 'Sinop',
    region: 'Karadeniz',
    sofraTitle: 'Sinop Hamsilos & Mantı Sofrası',
    anaYemek: {
      name: 'Sinop Yoğurtlu Mantı',
      visualKey: 'manti_yogurt',
      description: 'Kulak şeklinde kapatılan ince mantıların üzerine sarımsaklı yoğurt, pul biberli tereyağı ve kuru nane gezdirilen şölen.',
      prepMinutes: 65,
      servings: '4-6 Kişilik',
      ingredients: ['3 su bardağı un', '1 yumurta', '250 g kıyma', '1 adet soğan', '2 yemek kaşığı tereyağı, pul biber, kuru nane', 'Sarımsaklı yoğurt'],
      steps: [
        'Hamuru açıp kareler kesin ve kıymalı harçla kapatın.',
        'Haşlayıp kaseye alın; sarımsaklı yoğurt, kızgın biberli tereyağı ve kuru naneyle sunun.'
      ],
      tip: 'İnce açılmış hamur mantının lezzetini katlar.',
      history: 'Karadeniz’in tarihi liman kenti Sinop’ta hamurun kulak şeklinde minik bohçalar halinde kapatılıp yoğurt ve tereyağıyla sunulduğu coğrafi işaretli lezzettir.',
    },
  }),
  makeCompactProvince({
    plate: '59',
    province: 'Tekirdağ',
    region: 'Marmara',
    sofraTitle: 'Tekirdağ Trakya Köfte Sofrası',
    anaYemek: {
      name: 'Tekirdağ Izgara Köftesi',
      visualKey: 'izgara_kofte',
      description: 'İrmik ve sarımsakla yoğrulup dinlendirilmiş, ızgarada sulu pişmiş klasik Tekirdağ köftesi ve pide sunumu.',
      prepMinutes: 35,
      servings: '4 Kişilik',
      ingredients: ['600 g dana döş kıyma', '2 yemek kaşığı irmik', '1 adet soğan, 2 diş sarımsak', 'Kimyon, karabiber, tuz', 'Pide dilimleri, köz domates, yeşil biber, sumaklı mor soğan'],
      steps: [
        'Kıymayı tüm malzemelerle iyice yoğurup en az 2 saat buzdolabında dinlendirin.',
        'Parmak şeklinde şekil verip ızgarada pişirin; pide, köz sebzeler ve sumaklı soğanla sunun.'
      ],
      tip: 'Yoğurduktan sonra dinlendirmek köfteye karakteristik esnekliğini verir.',
      history: '1920’li yıllarda Rumeli göçmenlerinin Trakya’daki besi hayvancılığıyla birleştirdiği; irmik ve sarımsağın etle yoğrulup dinlendirilmesine dayalı meşhur Trakya lezzetidir.',
    },
  }),
  makeCompactProvince({
    plate: '60',
    province: 'Tokat',
    region: 'Karadeniz',
    sofraTitle: 'Tokat Niksar & Kebabı Sofrası',
    anaYemek: {
      name: 'Tokat Şiş & Tandır Kebabı',
      visualKey: 'cag_tandir_sis',
      description: 'Körpe kuzu etinin şişte ve fırında nar gibi kızartılıp sıcak lavaş, köz biber ve sumaklı soğanla sunulduğu Tokat şöleni.',
      prepMinutes: 60,
      servings: '4-6 Kişilik',
      ingredients: ['700 g kuzu pirzola-kuşbaşı', 'Tuz, kekik, karabiber', 'Lavaş ekmeği, köz domates, yeşil biber, sumaklı mor soğan'],
      steps: [
        'Etleri baharatlayıp şişte ve 200°C fırında kızartın.',
        'Sıcak lavaş üzerine etleri alıp közlenmiş biber, domates ve sumaklı mor soğanla servis edin.'
      ],
      tip: 'Közlenmiş yeşil biber ve domates kebapla harika uyum sağlar.',
      history: 'Evliya Çelebi döneminden beri bereketli yaylalarıyla övülen Tokat’ta, körpe kuzu etinin şişte ve fırında kızartılıp köz sebzelerle sunulduğu 400 yıllık kebap geleneğidir.',
    },
  }),
  makeCompactProvince({
    plate: '61',
    province: 'Trabzon',
    region: 'Karadeniz',
    sofraTitle: 'Trabzon Sümela & Akçaabat Sofrası',
    anaYemek: {
      name: 'Akçaabat Izgara Köftesi',
      visualKey: 'izgara_kofte',
      description: 'Sarımsak, bayat ekmek içi ve özel dana etinin yoğrulmasıyla ızgarada pişen meşhur Akçaabat köftesi.',
      prepMinutes: 40,
      servings: '4 Kişilik',
      ingredients: ['650 g dana döş kıyma', '4 diş sarımsak', '2 dilim ufalanmış bayat ekmek', '1 çay kaşığı tuz, karabiber', 'Pide dilimleri, köz domates, yeşil biber, sumaklı mor soğan'],
      steps: [
        'Malzemeleri 15 dakika yoğurup dinlendirin ve yassı köfteler yapın.',
        'Yüksek ısıdaki ızgarada suyunu kaybetmeden kızartıp pide, köz sebzeler ve sumaklı soğanla servis edin.'
      ],
      tip: 'Sarımsak oranı ve etin yağ dengesi lezzetini belirler.',
      history: '1930’lu yıllarda Akçaabat lokantalarında yayla sığırlarının döş etinin sarımsak ve bayat köy ekmeğiyle yoğrulup kömür ateşinde pişirilmesiyle ün kazanmış Karadeniz klasiğidir.',
    },
  }),
  makeCompactProvince({
    plate: '64',
    province: 'Uşak',
    region: 'Ege',
    sofraTitle: 'Uşak Tarhana & Güveç Sofrası',
    anaYemek: {
      name: 'Uşak Toprak Güveç & Bademli Pilav',
      visualKey: 'guvec_pilav',
      description: 'Toprak güveçte sebzelerle ağır pişmiş kuzu eti ve yanında tereyağlı bademli iç pilav.',
      prepMinutes: 65,
      servings: '4 Kişilik',
      ingredients: ['600 g kuzu kuşbaşı', '2 adet patates, 2 domates, 2 biber', '1,5 su bardağı pirinç, 50 g badem, kuş üzümü', '2 yemek kaşığı tereyağı'],
      steps: [
        'Güveçte eti ve sebzeleri kısık ateşte 50 dakika pişirin.',
        'Bademli pilavı et suyuyla demleyip birlikte servis edin.'
      ],
      tip: 'Güvece taze kekik eklemek hoş bir koku verir.',
      history: 'Lidya ve Frigya toprakları üzerindeki Uşak’ta topraktan yapılan kaplarda ağır ateşte pişirilen et yemeği, tarhana ve pilav eşliğinde asırlık bir Anadolu sofrası kurar.',
    },
    araYemek: {
      name: 'Uşak Sulu Bulgur Köftesi',
      visualKey: 'sulu_kofte',
      description: 'Nohutlu, salçalı et suyunda haşlanan ince bulgurlu Uşak köftesi.',
      prepMinutes: 35,
      servings: '4 Kişilik',
      ingredients: ['1,5 su bardağı ince bulgur', '200 g kıyma', '1 su bardağı haşlanmış nohut', '1,5 yemek kaşığı salça', '2 yemek kaşığı tereyağı, kuru nane, limon'],
      steps: [
        'Bulgur ve kıymayı yoğurup yuvarlak köfteler yapın; salçalı et suyunda nohutlarla 20 dakika pişirin.'
      ],
      tip: 'Üzerine tereyağında kızdırılmış kuru nane dökün.',
      history: 'Anadolu’nun kurutulmuş kışlık bulgurları ile bakliyatların salçalı et suyunda kaynatılmasına dayanan köklü ev mutfağı geleneğinin en doyurucu temsilcilerindendir.',
    },
  }),
  makeCompactProvince({
    plate: '66',
    province: 'Yozgat',
    region: 'İç Anadolu',
    sofraTitle: 'Yozgat Çamlık & Testi Kebabı Sofrası',
    anaYemek: {
      name: 'Yozgat Çömlek / Testi Kebabı & Pilav',
      visualKey: 'guvec_pilav',
      description: 'Güveçte ağır pişmiş domatesli, sarımsaklı ve biberli Yozgat kuzu testi kebabı ve bademli iç pilav.',
      prepMinutes: 75,
      servings: '4-6 Kişilik',
      ingredients: ['700 g kuzu kuşbaşı', '2 adet patates, 3 domates, 3 yeşil biber', '1,5 su bardağı pirinç, 50 g badem', '2 yemek kaşığı tereyağı, kekik'],
      steps: [
        'Malzemeleri toprak güveçte tereyağıyla harmanlayıp 190°C fırında 60 dakika pişirin.',
        'Bademli tereyağlı pilavla birlikte sıcak servis edin.'
      ],
      tip: 'Güvecin kapağını kapalı tutmak etin suyunu muhafaza eder.',
      history: 'Hititlerden beri çömlekçilik geleneğiyle bilinen Orta Anadolu’da, Yozgat toprak kaplarının tandır közünde ağır ağır pişirilmesiyle doğan tarihi şölen yemeğidir.',
    },
  }),
  makeCompactProvince({
    plate: '67',
    province: 'Zonguldak',
    region: 'Karadeniz',
    sofraTitle: 'Zonguldak Devrek & Güveç Sofrası',
    anaYemek: {
      name: 'Zonguldak Devrek Kuzu Güveci & Pilav',
      visualKey: 'guvec_pilav',
      description: 'Toprak güveçte sebzelerle ağır pişmiş kuzu eti ve yanında tereyağlı bademli iç pilav.',
      prepMinutes: 65,
      servings: '4 Kişilik',
      ingredients: ['600 g kuzu kuşbaşı', '2 adet patates, 2 domates, 2 biber', '1,5 su bardağı pirinç, 50 g badem, kuş üzümü', '2 yemek kaşığı tereyağı'],
      steps: [
        'Güveçte eti ve sebzeleri 45 dakika ağır ateşte pişirin.',
        'Bademli pilavı demleyip sıcak servis edin.'
      ],
      tip: 'Kızarmış köy ekmeği ile servis edilebilir.',
      history: 'Batı Karadeniz’in Devrek ve Çaycuma havzasında taş fırınlarda toprak güveçte demlenen et ve pilav, yörenin asırlık bayram ve misafir sofrası geleneğidir.',
    },
  }),
  makeCompactProvince({
    plate: '68',
    province: 'Aksaray',
    region: 'İç Anadolu',
    sofraTitle: 'Aksaray Ihlara & Tava Sofrası',
    anaYemek: {
      name: 'Aksaray Tava (Fırın Tepsi Kebabı)',
      visualKey: 'tepsi_tava',
      description: 'Kuşbaşı kuzu eti, tereyağı, sarımsak ve domatesin bakır tepside nar gibi piştiği Aksaray tavası.',
      prepMinutes: 55,
      servings: '4-6 Kişilik',
      ingredients: ['650 g kuzu eti', '3 adet domates, 3 yeşil biber', '4 diş sarımsak', '2 yemek kaşığı tereyağı, salça, tırnak pide'],
      steps: [
        'Doğranmış malzemeleri bakır tepside harmanlayıp 200°C fırında 45 dakika pişirin; tırnak pideyle sunun.'
      ],
      tip: 'Sıcak tırnak pideyi etin yağına batırarak servis edin.',
      history: 'Tarihi İpek Yolu üzerindeki Aksaray kervansaraylarında yolcular için bakır tepsilerde kuzu eti ve yaz sebzeleriyle fırınlanan köklü bir İç Anadolu tavasıdır.',
    },
  }),
  makeCompactProvince({
    plate: '70',
    province: 'Karaman',
    region: 'İç Anadolu',
    sofraTitle: 'Karaman Yunus Emre & Calla Sofrası',
    anaYemek: {
      name: 'Karaman Calla (Güveçte Etli Yemek & Pilav)',
      visualKey: 'guvec_pilav',
      description: 'Kuzu eti, patates, domates ve biberin toprak güveçte su eklemeden piştiği yemek ve bademli pilav.',
      prepMinutes: 65,
      servings: '4-6 Kişilik',
      ingredients: ['600 g kuzu eti', '2 adet patates, 3 domates, 3 yeşil biber', '1,5 su bardağı pirinç, 50 g badem', '2 yemek kaşığı tereyağı'],
      steps: [
        'Güvece et, patates, biber ve domatesi dizip kısık ateşte 55 dakika kendi buharında pişirin.',
        'Bademli pilavla birlikte servis edin.'
      ],
      tip: 'Karıştırmadan pişirmek sebzelerin formunu korur.',
      history: 'Karamanoğlu Beyliği döneminden günümüze uzanan Karaman mutfağında "Calla", kuzu eti ve sebzelerin su eklenmeden toprak kapta kendi buharında pişirilmesiyle bilinir.',
    },
  }),
  makeCompactProvince({
    plate: '71',
    province: 'Kırıkkale',
    region: 'İç Anadolu',
    sofraTitle: 'Kırıkkale Keskin Tava Sofrası',
    anaYemek: {
      name: 'Keskin Tava (Fırın Tepsi Kebabı)',
      visualKey: 'tepsi_tava',
      description: 'Kuzu eti, yeşil biber ve sarımsağın bakır tepside domates sosuyla özleştiği ünlü Keskin tavası.',
      prepMinutes: 55,
      servings: '4-6 Kişilik',
      ingredients: ['700 g kuzu eti', '3 adet domates, 4 biber', '4 diş sarımsak', '2 yemek kaşığı tereyağı, salça, tırnak pide'],
      steps: [
        'Tüm malzemeyi bakır tepsiye yerleştirip 200°C fırında 45 dakika pişirin; sıcak tırnak pideyle sunun.'
      ],
      tip: 'Fırından çıkmaya yakın tereyağı parçaları ekleyin.',
      history: 'Kırıkkale’nin Keskin ilçesinde esnaf ve konak mutfaklarının simgesi haline gelen tava yemeği, taş fırınlarda bakır kaplarla pişirilme geleneğinden doğmuştur.',
    },
  }),
  makeCompactProvince({
    plate: '74',
    province: 'Bartın',
    region: 'Karadeniz',
    sofraTitle: 'Bartın Amasra & Köfte Sofrası',
    anaYemek: {
      name: 'Bartın Şapşap Izgara Köfte',
      visualKey: 'izgara_kofte',
      description: 'Izgarada pişirilmiş yassı Bartın köftesinin pide dilimleri, köz biber, domates ve sumaklı soğanla sunumu.',
      prepMinutes: 40,
      servings: '4 Kişilik',
      ingredients: ['600 g kıyma', '1 adet soğan, tuz, karabiber', 'Pide dilimleri, köz domates, yeşil biber, sumaklı mor soğan'],
      steps: [
        'Kıymayı soğan ve baharatlarla yoğurup yassı köfteler yapın ve ızgarada kızartın.',
        'Pide dilimleri, köz sebzeler ve sumaklı soğanla servis edin.'
      ],
      tip: 'Köfteleri harlı ateşte iki yüzünü mühürleyerek pişirin.',
      history: 'Batı Karadeniz’in tarihi kıyı kenti Bartın ve Amasra’da yassı formda yoğrulup kömür ızgarasında pişirilen "şapşap" köftesi asırlık bir çarşı geleneğidir.',
    },
  }),
  makeCompactProvince({
    plate: '77',
    province: 'Yalova',
    region: 'Marmara',
    sofraTitle: 'Yalova Termal & Güveç Sofrası',
    anaYemek: {
      name: 'Yalova Usulü Termal Etli Güveç & Pilav',
      visualKey: 'guvec_pilav',
      description: 'Kuzu kuşbaşı ve sebzelerin toprak güveçte ağır pişmiş hali ve yanında bademli iç pilav.',
      prepMinutes: 55,
      servings: '4 Kişilik',
      ingredients: ['500 g kuzu kuşbaşı', '2 adet patates, 2 domates, 2 biber', '1,5 su bardağı pirinç, 50 g badem, kuş üzümü', '2 yemek kaşığı tereyağı'],
      steps: [
        'Etleri ve sebzeleri toprak güveçte 45 dakika ağır pişirin; bademli pilavla servis edin.'
      ],
      tip: 'Taze kekik ve sarımsak ekleyin.',
      history: 'Osmanlı döneminden beri şifalı kaplıcalarıyla ünlü Yalova’da ziyaretçilere toprak güveçte ağır pişirilmiş et ve iç pilav sunumu köklü bir sayfiye geleneğidir.',
    },
  }),
  makeCompactProvince({
    plate: '78',
    province: 'Karabük',
    region: 'Karadeniz',
    sofraTitle: 'Safranbolu Kuyu Kebabı & Sütlaç Sofrası',
    anaYemek: {
      name: 'Safranbolu Kuyu Kebabı',
      visualKey: 'cag_tandir_sis',
      description: 'Kuyuda ve fırın tandırda ağır pişmiş kuzu etinin sıcak lavaş, köz biber ve sumaklı soğanla sunumu.',
      prepMinutes: 75,
      servings: '4-6 Kişilik',
      ingredients: ['800 g kemikli kuzu eti', '1 tatlı kaşığı tuz, karabiber', 'Lavaş ekmeği, köz domates, yeşil biber, sumaklı mor soğan'],
      steps: [
        'Etleri tuzlayıp kapalı tepside 175°C fırında 65 dakika ağır pişirin.',
        'Lavaş üzerinde köz sebzeler ve sumaklı mor soğanla servis edin.'
      ],
      tip: 'Etin kendi suyunu lavaşı yumuşatmak için kullanın.',
      history: 'UNESCO mirası Safranbolu’nun Yörük köylerinde yerin altına açılan tuğla kuyularda çam odunu közünde ağır pişirilen tescilli Osmanlı-Yörük kuyu kebabıdır.',
    },
  }),
  makeCompactProvince({
    plate: '80',
    province: 'Osmaniye',
    region: 'Akdeniz',
    sofraTitle: 'Osmaniye Fıstık & Tandır Sofrası',
    anaYemek: {
      name: 'Osmaniye Fırın Tepsi Kebabı',
      visualKey: 'tepsi_tava',
      description: 'Zırh kuzu eti, kapya biber, domates ve sarımsağın bakır tepside fırınlanıp tırnak pideyle sunumu.',
      prepMinutes: 55,
      servings: '4 Kişilik',
      ingredients: ['650 g kuzu eti', '3 adet domates, 3 yeşil biber', '4 diş sarımsak', '2 yemek kaşığı tereyağı, salça, tırnak pide'],
      steps: [
        'Eti sebzelerle harmanlayıp bakır tepside 200°C fırında 40 dakika pişirin; tırnak pideyle sunun.'
      ],
      tip: 'Fırından çıkmadan önce biberleri hafifçe közleyin.',
      history: 'Çukurova’nın doğu kapısı Osmaniye’de zırhla çekilen etin kapya biber ve sarımsakla bakır tepside taş fırına sürülmesiyle yaşatılan köklü Akdeniz geleneğidir.',
    },
  }),
  makeCompactProvince({
    plate: '81',
    province: 'Düzce',
    region: 'Karadeniz',
    sofraTitle: 'Düzce Konuralp & Güveç Sofrası',
    anaYemek: {
      name: 'Düzce Etli Güveç & Konuralp Bademli Pilav',
      visualKey: 'guvec_pilav',
      description: 'Toprak güveçte ağır pişmiş etli sebze yemeğinin yanında coğrafi işaretli Konuralp pirincinden bademli pilav.',
      prepMinutes: 60,
      servings: '4-6 Kişilik',
      ingredients: ['600 g kuzu kuşbaşı', '2 adet patates, 2 domates, 2 biber', '1,5 su bardağı Konuralp pirinci', '50 g badem, kuş üzümü', '2 yemek kaşığı tereyağı'],
      steps: [
        'Güveçte eti ve sebzeleri kısık ateşte 45 dakika pişirin.',
        'Tereyağında badem ve kuş üzümüyle Konuralp pirincini kavurup et suyuyla demleyerek sunun.'
      ],
      tip: 'Konuralp pirinci nişastasını salmadan tane tane pişer.',
      history: 'Osmanlı döneminden bu yana Batı Karadeniz’in Melen havzasında yetiştirilen ve saray mutfağına gönderilen coğrafi işaretli Konuralp pirinciyle hazırlanan tarihi sofra yemeğidir.',
    },
  }),
];
