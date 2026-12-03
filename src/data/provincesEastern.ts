import type { ProvinceCuisine } from '../types';
import { buildProvinceCuisine } from './cuisineHelpers';

export const EASTERN_PROVINCES: ProvinceCuisine[] = [
  buildProvinceCuisine({
    plate: '02',
    province: 'Adıyaman',
    region: 'Güneydoğu Anadolu',
    weight: 4,
    sofraTitle: 'Adıyaman Nemrut & Besni Sofrası',
    anaYemek: {
      name: 'Besni Tava',
      visualKey: 'tepsi_tava',
      description: 'Kuşbaşı ve zırh kuzu eti, kapya biber, sarımsak ve domatesin bakır fırın tepsisinde kendi suyunda ağır ağır pişmesiyle hazırlanan yöresel tava.',
      prepMinutes: 55,
      servings: '4-6 Kişilik',
      ingredients: ['700 g orta yağlı kuzu eti', '4 adet olgun domates', '4 adet yeşil sivri biber', '2 adet kapya biber', '1 baş sarımsak', '2 yemek kaşığı tereyağı', '1 tatlı kaşığı pul biber, tuz, karabiber', 'Tırnak pide'],
      steps: [
        'Biberleri iri doğrayın, domatesleri elma dilimi şeklinde kesin ve sarımsak dişlerini ayıklayın.',
        'Bakır tepsinin tabanına tereyağı sürün; kuzu etini ve sebzeleri baharatlarla harmanlayarak tepsiye yayın.',
        'Önceden ısıtılmış 200°C fırında üzeri kızarana dek yaklaşık 45 dakika pişirin.',
        'Sıcak tırnak pide eşliğinde servis edin.'
      ],
      tip: 'Etin kurumasını önlemek için ilk 25 dakika tepsinin üzerini yağlı kağıtla kapatabilirsiniz.',
      history: 'Kommagene uygarlığından Osmanlı dönemine uzanan Adıyaman bakırcılık geleneğinin ürünü el dövmesi bakır tepsilerde, yörenin kuzu eti ve yaz mahsullerinin birlikte fırınlanmasıyla doğmuş tarihi Besni yemeğidir.',
    },
    araYemek: {
      name: 'Adıyaman Usulü Etsiz Çiğ Köfte & Humus',
      visualKey: 'cigkofte_humus',
      description: 'İnce esmer bulgur, Adıyaman isotu, nar ekşisi ve taze yeşilliklerle yoğrulan çiğ köfte ile tahinli humus tepsisi.',
      prepMinutes: 35,
      servings: '6 Kişilik',
      ingredients: ['3 su bardağı esmer ince bulgur', '3 yemek kaşığı Adıyaman isotu', '2 yemek kaşığı domates-biber salçası', '1 adet rendelenmiş kuru soğan', '3 diş sarımsak', '1/2 çay bardağı nar ekşisi', '1 kase tahinli humus', 'Marul, taze soğan, limon'],
      steps: [
        'İsotu 3 yemek kaşığı sıcak suyla ıslatıp renginin çıkmasını bekleyin.',
        'Bulguru rendelenmiş soğan, sarımsak ve salçalarla birlikte bulgur yumuşayana kadar 20 dakika yoğurun.',
        'Zeytinyağı ve nar ekşisini ekleyip parlak kıvam alana dek yoğurmaya devam edin.',
        'Bakır tepside marul, limon, taze soğan ve tahinli humus eşliğinde sunun.'
      ],
      tip: 'Yoğurma sırasında buz küpleri kullanmak bulgurun dağılmadan özleşmesini sağlar.',
      history: 'Güneydoğu Anadolu’da bulgur ve isot yoğurma geleneğinin önemli temsilcilerinden Adıyaman usulü çiğ köfte, Fırat havzasının köklü nohutlu tahinli humusuyla aynı sini üzerinde paylaşılır.',
    },
    salata: {
      name: 'Sumaklı Mor Soğan & Domates Salatası',
      visualKey: 'sumak_sogan_coban',
      description: 'Sumaklı piyazlık mor soğan, tarla domatesi, salatalık ve taze yeşil biberle hazırlanan ferahlatıcı sofra salatası.',
      prepMinutes: 10,
      servings: '4 Kişilik',
      ingredients: ['4 adet tarla domatesi', '2 adet salatalık', '1 adet mor soğan', '2 adet yeşil biber', '1 tatlı kaşığı sumak', '2 yemek kaşığı sızma zeytinyağı', '1/2 limon'],
      steps: [
        'Mor soğanları piyazlık ince doğrayıp sumak ve tuzla hafifçe ovun.',
        'Domates ve salatalıkları iri küp doğrayın, biberleri halka kesin.',
        'Tüm malzemeyi zeytinyağı ve limon suyuyla harmanlayıp bekletmeden servis edin.'
      ],
      tip: 'Sumaklı mor soğan tepsi kebabının yanında dengeleyici bir tazelik katar.',
      history: 'Anadolu sofralarında kebabın ve ızgaranın yanında hazmı kolaylaştırması için mor soğanın doğal sumakla ovulup taze tarla sebzeleriyle sunulması yüzlerce yıllık bir gelenektir.',
    },
    tatli: {
      name: 'Adıyaman Fıstıklı Künefe',
      visualKey: 'kunefe_tepsi',
      description: 'Tel kadayıf arasında eriyen tuzsuz künefe peyniri, üzerinde taze kaymak ve bol Antep fıstığıyla bakır tavada sıcak şerbetlenen lezzet.',
      prepMinutes: 30,
      servings: '4-6 Kişilik',
      ingredients: ['350 g taze tel kadayıf', '200 g tuzsuz künefe peyniri', '120 g tereyağı', '100 g taze kaymak', '1/2 su bardağı çekilmiş Antep fıstığı', 'Şerbet: 1,5 su bardağı şeker, 1,5 su bardağı su'],
      steps: [
        'Şeker ve suyu 10 dakika kaynatıp ılık hale getirin.',
        'Kadayıfı eritilmiş tereyağıyla harmanlayıp yarısını tavaya bastırın, ortasına peynir yerleştirip kalan kadayıfla kapatın.',
        'Altı üstü nar gibi kızarınca sıcak künefenin üzerine ılık şerbet döküp kaymak ve fıstıkla servis edin.'
      ],
      tip: 'Bakır tavayı hafifçe yağlayıp bir çay kaşığı pekmez sürmek altının çıtır kızarmasını sağlar.',
      history: 'Doğu Akdeniz ve Levant şehirlerinin bakır tepsi ve tel kadayıf ustalığından doğan künefe, tuzsuz taze peynirin şerbetle buluştuğu yüzlerce yıllık bir tatlı mirasıdır.',
    },
  }),
  buildProvinceCuisine({
    plate: '04',
    province: 'Ağrı',
    region: 'Doğu Anadolu',
    weight: 4,
    sofraTitle: 'Ağrı Dağı Eteği Dadaş Sofrası',
    anaYemek: {
      name: 'Ağrı Doğubayazıt Şiş & Tandır Kebabı',
      visualKey: 'cag_tandir_sis',
      description: 'Soğan suyu ve dağ kekiğiyle marine edilip közde pişirilen kuzu şiş ve tandır etinin sıcak lavaş üzerinde sunumu.',
      prepMinutes: 60,
      servings: '4 Kişilik',
      ingredients: ['800 g kuzu kuşbaşı ve kol eti', '2 adet rendelenmiş soğan', '1 yemek kaşığı süzme yoğurt', '1 tatlı kaşığı dağ kekiği, karabiber, tuz', 'Lavaş ekmeği, köz domates ve biber', 'Sumaklı mor soğan'],
      steps: [
        'Etleri soğan suyu, yoğurt, kekik ve tuzla harmanlayıp 3 saat dinlendirin.',
        'Şişlere geçirip yüksek ısıda mühürleyerek kızartın.',
        'Sıcak lavaş üzerine etleri alıp közlenmiş domates, biber ve sumaklı soğanla servis edin.'
      ],
      tip: 'Lavaşın bir yüzünü etin yağına bastırarak ısıtmak lezzetini artırır.',
      history: 'Tarihi İpek Yolu geçişindeki Doğubayazıt ve Ağrı yaylalarında, yüksek rakımda yetişen koyunların kekiği bol etinin sac ve köz ateşinde şişlenip lavaşla sarılması geleneğine dayanır.',
    },
    araYemek: {
      name: 'Ağrı Sulu Nohutlu Bulgur Köftesi',
      visualKey: 'sulu_kofte',
      description: 'Nohutlu, salçalı ve tereyağlı et suyunda haşlanan ince bulgurlu Doğu köftesi.',
      prepMinutes: 40,
      servings: '4-6 Kişilik',
      ingredients: ['1,5 su bardağı köftelik bulgur', '250 g yağsız dana kıyma', '1 su bardağı haşlanmış nohut', '2 yemek kaşığı domates-biber salçası', '2 yemek kaşığı tereyağı', 'Kuru nane, limon'],
      steps: [
        'Bulgur ve kıymayı baharatlarla sakız kıvamında yoğurup yuvarlak köfteler yapın.',
        'Tencerede tereyağı ve salçayı kavurup sıcak su ve nohut ekleyin.',
        'Kaynayan suya köfteleri bırakıp 20 dakika pişirin; kuru nane ve limonla sunun.'
      ],
      tip: 'Etin tamamen yağsız olması köftelerin haşlanırken dağılmasını önler.',
      history: 'Serhat illerinin sert kışlarında besleyici olması için ince bulgur, et ve nohutun sıcak tencerede buluşturulduğu asırlık Doğu Anadolu mutfağı klasiğidir.',
    },
    salata: {
      name: 'Dağ Kekiği & Sumaklı Söğüş Salata',
      visualKey: 'sumak_sogan_coban',
      description: 'Küp domates, salatalık, yeşil biber ve sumaklı mor soğanla hazırlanan sade Ağrı sofrası eşlikçisi.',
      prepMinutes: 10,
      servings: '4 Kişilik',
      ingredients: ['3 adet domates', '2 adet salatalık', '1 adet mor soğan', '1 adet yeşil biber', '1 tatlı kaşığı sumak ve dağ kekiği', '2 yemek kaşığı zeytinyağı, limon'],
      steps: [
        'Domates, salatalık ve biberleri doğrayın, mor soğanı halka kesip sumakla ovun.',
        'Dağ kekiği, tuz ve zeytinyağı ile harmanlayıp bakır kasede sunun.'
      ],
      tip: 'Tuz ve yağı servisten hemen önce eklerseniz sebzeler diriliğini korur.',
      history: 'Anadolu sofralarında kebabın ve ızgaranın yanında hazmı kolaylaştırması için mor soğanın doğal sumakla ovulup taze tarla sebzeleriyle sunulması yüzlerce yıllık bir gelenektir.',
    },
    tatli: {
      name: 'Ağrı Kaymaklı İrmik Helvası & Kayısı Tatlısı',
      visualKey: 'irmik_kayisi',
      description: 'Tereyağında kavrulmuş fıstıklı irmik helvasının yanında kaymak ve ceviz dolgulu gün kurusu/sarı kayısı tatlısı.',
      prepMinutes: 30,
      servings: '4-6 Kişilik',
      ingredients: ['1,5 su bardağı irmik', '100 g tereyağı', '1,5 su bardağı süt', '1,5 su bardağı şeker', '10 adet kuru kayısı', '100 g kaymak', 'Ceviz ve Antep fıstığı'],
      steps: [
        'Kayısıları şekerli az suda 15 dakika yumuşatıp soğutun ve ortalarını kaymak ve cevizle doldurun.',
        'Ayrı tencerede tereyağında irmiği altın rengi alana dek kavurup sıcak sütlü şerbeti ekleyerek demlendirin.',
        'İrmik helvasını fıstıkla, kayısıları cevizle aynı tabakta servis edin.'
      ],
      tip: 'İrmiği kısık ateşte sabırla kavurmak pürüzsüz bir doku verir.',
      history: 'Osmanlı’da hem sevinç hem anma günlerinin ortak tatlısı olan tereyağlı irmik helvası ile Anadolu’nun güneş kurusu kayısılarının kaymakla sunulduğu köklü bir tatlı geleneğidir.',
    },
  }),
  buildProvinceCuisine({
    plate: '08',
    province: 'Artvin',
    region: 'Karadeniz',
    weight: 2,
    sofraTitle: 'Artvin Kaçkar & Çoruh Sofrası',
    anaYemek: {
      name: 'Artvin Kuzu Güveci & Bademli Pilav',
      visualKey: 'guvec_pilav',
      description: 'Toprak güveçte sebzelerle ağır ağır pişen kemiksiz kuzu eti ve yanında tereyağlı bademli iç pilav.',
      prepMinutes: 65,
      servings: '4-6 Kişilik',
      ingredients: ['600 g kuzu kuşbaşı', '2 adet patates', '2 adet domates, 2 yeşil biber', '1,5 su bardağı pirinç', '50 g kabuksuz badem, kuş üzümü', '3 yemek kaşığı tereyağı'],
      steps: [
        'Güveçte tereyağıyla etleri mühürleyin, doğranmış sebzeleri ekleyip kısık ateşte 45 dakika pişirin.',
        'Ayrı tavada badem ve kuş üzümünü kavurup pirinci et suyuyla demleyin.',
        'Güveç ve pilavı sıcak olarak yan yana servis edin.'
      ],
      tip: 'Güvecin kapağını kapalı tutmak sebze ve et sularının buharla özleşmesini sağlar.',
      history: 'Çoruh Vadisi ve Kaçkar eteklerindeki yayla hayvancılığı kültüründen beslenen Artvin mutfağında, toprak güveçte ağır pişirilen et ile bademli pilav misafir sofralarının baş tacıdır.',
    },
    araYemek: {
      name: 'Artvin Tereyağlı Kuymak & Kabak Mücveri',
      visualKey: 'kuymak_mucver',
      description: 'Bakır sahanda erimiş yayla peynirli mısır unu kuymağı ile taze otlu çıtır kabak mücveri.',
      prepMinutes: 25,
      servings: '4 Kişilik',
      ingredients: ['2 yemek kaşığı tereyağı', '2 yemek kaşığı mısır unu', '150 g eriyen yayla peyniri', '2 adet kabak', '1 yumurta, dereotu, un', 'Köy ekmeği ve yoğurt'],
      steps: [
        'Bakır sahanda tereyağı ile mısır ununu kavurup sıcak su ve peynir ekleyerek yağı üste çıkana dek pişirin.',
        'Rendelenmiş suyu sıkılmış kabakları yumurta, dereotu ve unla karıştırıp az yağda kızartın.',
        'Kuymak, mücver ve köy ekmeğini sıcak sunun.'
      ],
      tip: 'Mücver için kabakların suyunu iyice sıkmak çıtır dokuyu garantiler.',
      history: 'Doğu Karadeniz yaylalarında mısır tarımının yaygınlaşmasıyla doğan bakır sahanda erimiş peynirli kuymak ile yaz sebzelerinden yapılan mücver, yörede çay ve köy ekmeği eşliğinde sunulur.',
    },
    salata: {
      name: 'Turplu, Peynirli & Cevizli Yeşil Salata',
      visualKey: 'semizotu_otlu_peynir',
      description: 'Taze yeşillikler, ince dilimlenmiş kırmızı turp, Artvin cevizi, beyaz peynir ve nar taneleriyle hazırlanan canlı salata.',
      prepMinutes: 12,
      servings: '4 Kişilik',
      ingredients: ['1 bağ semizotu ve körpe yeşillik', '1 adet kırmızı turp', '80 g ufalanmış beyaz peynir', '1/2 su bardağı ceviz içi', '2 yemek kaşığı nar tanesi', '2 yemek kaşığı zeytinyağı, limon'],
      steps: [
        'Yeşillikleri yıkayıp iri doğrayın, kırmızı turpu ince yuvarlak dilimleyin.',
        'Peynir, ceviz içi ve nar tanelerini ekleyip zeytinyağı-limon sosuyla sunun.'
      ],
      tip: 'Cevizleri hafifçe tavada çevirmek kokusunu ortaya çıkarır.',
      history: 'Anadolu kırlarında kendiliğinden yetişen semizotunun ("pirpirim"), yöresel peynirler, ceviz ve nar taneleriyle harmanlandığı mevsimsel ve şifalı sofra geleneğine dayanır.',
    },
    tatli: {
      name: 'Artvin Fındıklı Fırın Sütlaç',
      visualKey: 'firin_sutlac',
      description: 'Toprak güveçlerde üzeri nar gibi kızartılıp kavrulmuş Karadeniz fındığıyla sunulan kıvamlı sütlaç.',
      prepMinutes: 45,
      servings: '6 Kişilik',
      ingredients: ['1 litre tam yağlı süt', '1 çay bardağı pirinç', '1 su bardağı toz şeker', '1 yemek kaşığı nişasta', '1/2 su bardağı kırılmış kavrulmuş fındık'],
      steps: [
        'Pirinçleri az suyla haşlayıp süt ve şekeri ekleyerek koyulaşana dek kaynatın.',
        'Nişastayla bağlayıp güveçlere bölün, 220°C fırının üst rafında üzeri karamelize olana kadar kızartın.',
        'Soğuduktan sonra üzerine bol kavrulmuş fındık serperek servis edin.'
      ],
      tip: 'Fırın tepsisinin tabanına su koymak sütlacın kıvamının krema gibi kalmasını sağlar.',
      history: 'Tarihi Zigana ve Kaçkar geçitlerindeki han kültüründen günümüze ulaşan Karadeniz fırın sütlacı, yayla sütünün yoğun kıvamı ve kavrulmuş fındıkla taçlandırılır.',
    },
  }),
  buildProvinceCuisine({
    plate: '12',
    province: 'Bingöl',
    region: 'Doğu Anadolu',
    weight: 4,
    sofraTitle: 'Bingöl Yayla & Yüzen Ada Sofrası',
    anaYemek: {
      name: 'Mastuvalı Patlıcan & Yoğurtlu Kuzu Kavurma',
      visualKey: 'patlican_kebap',
      description: 'Köz patlıcan ve sarımsaklı süzme yoğurt yatağı üzerinde tereyağında ağır kavrulmuş Bingöl usulü kuzu eti.',
      prepMinutes: 45,
      servings: '4 Kişilik',
      ingredients: ['600 g kuzu kavurmalık et', '3 adet közlenmiş kemer patlıcan', '1 kase süzme yoğurt', '2 diş sarımsak', '3 yemek kaşığı tereyağı', 'Pul biber, tuz, kekik'],
      steps: [
        'Közlenmiş patlıcanları doğrayıp sarımsaklı süzme yoğurtla karıştırarak bakır tabağa yayın.',
        'Kuzu etini kısık ateşte kendi suyunu salıp çekene kadar pişirdikten sonra tereyağı ve pul biberle kavurun.',
        'Yoğurtlu patlıcan yatağının üzerine sıcak kavurmayı yerleştirip ayranla sunun.'
      ],
      tip: 'Kavurmanın yağına yarım çay kaşığı dağ kekiği eklerseniz aroması ikiye katlanır.',
      history: 'Bingöl yaylalarının doğal kekikle beslenen kuzularının kendi yağında ağır ağır kavrulup köz patlıcanlı yoğurt yatağı üzerinde sunulduğu köklü Doğu Anadolu geleneğidir.',
    },
    araYemek: {
      name: 'Bingöl Yoğurtlu Mantı (Keldoş)',
      visualKey: 'manti_yogurt',
      description: 'El açması hamur parçalarının sarımsaklı yoğurt, kızgın pul biberli tereyağı ve kuru naneyle buluştuğu klasik Doğu yemeği.',
      prepMinutes: 45,
      servings: '4 Kişilik',
      ingredients: ['2,5 su bardağı un', '1 yumurta, 1 su bardağı su', '200 g kıyma', '1 kase süzme yoğurt', '2 diş sarımsak', '2 yemek kaşığı tereyağı, pul biber, kuru nane'],
      steps: [
        'Un, yumurta ve sudan sertçe hamur yoğurup ince açın ve kareler keserek kıymalı mantılar kapatın.',
        'Tuzlu kaynar suda haşlayıp kaseye alın.',
        'Üzerine sarımsaklı yoğurt, kızgın biberli tereyağı ve kuru nane gezdirip sıcak servis edin.'
      ],
      tip: 'Hamur haşlama suyundan bir kaşık yoğurda eklemek sosu ipeksi hale getirir.',
      history: 'Anadolu ve Kafkasya bozkır mutfaklarından Bingöl’e uzanan el açması mantı geleneği, kış aylarında sarımsaklı yoğurt ve kızgın tereyağı sosuyla sofralara sıcaklık katar.',
    },
    salata: {
      name: 'Çökelekli Semizotu, Turp & Nar Salatası',
      visualKey: 'semizotu_otlu_peynir',
      description: 'Taze köy çökeleği, semizotu, kırmızı turp dilimleri, ceviz ve nar taneleriyle hazırlanan Bingöl yayla salatası.',
      prepMinutes: 10,
      servings: '4 Kişilik',
      ingredients: ['100 g taze köy çökeleği', '1 bağ semizotu', '1 adet kırmızı turp', '1/2 su bardağı ceviz', '2 yemek kaşığı nar tanesi', '2 yemek kaşığı zeytinyağı'],
      steps: [
        'Semizotu yapraklarını ayıklayın, turpları ince dilimleyin.',
        'Çökelek, ceviz ve nar tanelerini ekleyip zeytinyağı eşliğinde sunun.'
      ],
      tip: 'Çökeleği irice parçalar halinde bırakmak dokusunu öne çıkarır.',
      history: 'Anadolu kırlarında kendiliğinden yetişen semizotunun ("pirpirim"), yöresel peynirler, ceviz ve nar taneleriyle harmanlandığı mevsimsel ve şifalı sofra geleneğine dayanır.',
    },
    tatli: {
      name: 'Bingöl Fıstıklı İrmik Helvası & Kayısı',
      visualKey: 'irmik_kayisi',
      description: 'Tereyağlı fıstıklı irmik helvası ve yanında kaymak dolgulu cevizli kayısı tatlısı.',
      prepMinutes: 30,
      servings: '6 Kişilik',
      ingredients: ['1,5 su bardağı irmik', '100 g tereyağı', '1,5 su bardağı süt', '1,5 su bardağı şeker', '8 adet kuru kayısı', '80 g kaymak, ceviz ve Antep fıstığı'],
      steps: [
        'Kayısıları hafif şerbetli suda yumuşatıp aralarına kaymak ve ceviz yerleştirin.',
        'Tereyağında irmiği sabırla kavurup süt şerbetiyle demlendirin ve Antep fıstığıyla tabağa alın.'
      ],
      tip: 'Helvayı ılık servis etmek lezzetini belirginleştirir.',
      history: 'Osmanlı’da hem sevinç hem anma günlerinin ortak tatlısı olan tereyağlı irmik helvası ile Anadolu’nun güneş kurusu kayısılarının kaymakla sunulduğu köklü bir tatlı geleneğidir.',
    },
  }),
  buildProvinceCuisine({
    plate: '13',
    province: 'Bitlis',
    region: 'Doğu Anadolu',
    weight: 4,
    sofraTitle: 'Bitlis Kuyu Büryan & Ahlat Sofrası',
    anaYemek: {
      name: 'Bitlis Usulü Büryan Kebabı',
      visualKey: 'cag_tandir_sis',
      description: 'Kuzunun kaburga ve kol etinin tandır/fırın buharında ağır ağır pişip lavaş ve sumaklı soğanla sunulduğu meşhur ana yemek.',
      prepMinutes: 90,
      servings: '4-6 Kişilik',
      ingredients: ['1 kg kuzu kaburga veya kol eti', '1 yemek kaşığı tuz', '1 tatlı kaşığı kekik', '2 adet sıcak lavaş veya pide', 'Sumaklı mor soğan, köz domates ve biber'],
      steps: [
        'Eti tuzlayıp 1 saat dinlendirin. Derin tepsinin dibine az su koyup tel ızgaranın üzerine etleri yerleştirin.',
        'Üzerini yağlı kağıtla kapatıp 170°C’de 75 dakika buharlı pişirin, son 15 dakika 220°C’de kızartın.',
        'Sıcak lavaş üzerinde köz biber, domates ve sumaklı mor soğanla servis edin.'
      ],
      tip: 'Tepsi tabanındaki suya düşen et suyunu lavaşları yumuşatmak için mutlaka kullanın.',
      history: '17. yüzyılda Evliya Çelebi’nin Seyahatname’sinde de övgüyle söz ettiği Bitlis büryanı; kökeni Göktürk ve Selçuklu döneminin taş kuyu pişirme tekniğine dayanan kadim bir kebaptır.',
    },
    araYemek: {
      name: 'Glorik (Bitlis Nohutlu Sulu Bulgur Köftesi)',
      visualKey: 'sulu_kofte',
      description: 'İnce bulgur ve kıymayla yoğrulan köftelerin nohut ve salçalı et suyunda haşlanmasıyla hazırlanan yöresel lezzet.',
      prepMinutes: 35,
      servings: '4 Kişilik',
      ingredients: ['1,5 su bardağı ince bulgur', '200 g yağsız kıyma', '1 su bardağı haşlanmış nohut', '1 yemek kaşığı domates salçası', '4 su bardağı et suyu', '2 yemek kaşığı tereyağı, reyhan, nane, limon'],
      steps: [
        'Bulgur, kıyma, tuz ve reyhanı yoğurup yuvarlak köfteler yapın.',
        'Tencerede tereyağı ve salçayı kavurup et suyu ile nohutu ekleyin.',
        'Kaynayan suya köfteleri bırakıp 15 dakika pişirin, nane ve limon dilimiyle sunun.'
      ],
      tip: 'İçine bir tutam kuru reyhan eklemek Bitlis usulünün vazgeçilmezidir.',
      history: 'Bitlis’in tarihi taş konak mutfaklarında reyhan ve ince bulgurla yoğrulan Glorik köftesi, nohutlu salçalı suyuyla asırlardır kış sofralarının vazgeçilmezidir.',
    },
    salata: {
      name: 'Nemrut Sumaklı Soğan & Çoban Salata',
      visualKey: 'sumak_sogan_coban',
      description: 'Kırmızı soğan, domates, salatalık, sivri biber ve sumak ile hazırlanan büryan kebabı eşlikçisi.',
      prepMinutes: 10,
      servings: '4 Kişilik',
      ingredients: ['2 adet domates', '2 adet salatalık', '1 adet kırmızı soğan', '2 adet yeşil biber', '1 tatlı kaşığı sumak', '2 yemek kaşığı zeytinyağı, limon'],
      steps: [
        'Soğanı ince piyazlık doğrayıp sumakla ovun.',
        'Domates, salatalık ve biberleri doğrayıp zeytinyağı ve limonla karıştırın.'
      ],
      tip: 'Büryan etinin yanında sumaklı soğan sindirimi kolaylaştırır.',
      history: 'Anadolu sofralarında kebabın ve ızgaranın yanında hazmı kolaylaştırması için mor soğanın doğal sumakla ovulup taze tarla sebzeleriyle sunulması yüzlerce yıllık bir gelenektir.',
    },
    tatli: {
      name: 'Bitlis Kaymaklı İrmik Helvası & Kayısı',
      visualKey: 'irmik_kayisi',
      description: 'Fıstıklı tereyağlı irmik helvasının yanında kaymak ve cevizli kayısı sunumu.',
      prepMinutes: 25,
      servings: '4 Kişilik',
      ingredients: ['1,5 su bardağı irmik', '100 g tereyağı', '1,5 su bardağı süt', '1,5 su bardağı toz şeker', '8 adet kuru kayısı, kaymak', 'Ceviz ve Antep fıstığı'],
      steps: [
        'Tereyağında irmiği kısık ateşte kehribar rengi alana kadar kavurun.',
        'Sütlü şerbeti yavaşça dökerek çektirin; kaymaklı cevizli kayısılarla birlikte tabağa alın.'
      ],
      tip: 'Ocağı mutlaka en kısıkta tutun; sabırlı kavurma helvanın pürüzsüz olmasını sağlar.',
      history: 'Osmanlı’da hem sevinç hem anma günlerinin ortak tatlısı olan tereyağlı irmik helvası ile Anadolu’nun güneş kurusu kayısılarının kaymakla sunulduğu köklü bir tatlı geleneğidir.',
    },
  }),
  buildProvinceCuisine({
    plate: '21',
    province: 'Diyarbakır',
    region: 'Güneydoğu Anadolu',
    weight: 4,
    sofraTitle: 'Diyarbakır Sur İçi Ziyafet Sofrası',
    anaYemek: {
      name: 'Diyarbakır Güveç & Bademli İç Pilav',
      visualKey: 'guvec_pilav',
      description: 'Toprak güveçte ağır ateşte pişen sebzeli kuzu eti ve yanında kuşüzümlü, bademli saray mutfağı iç pilavı.',
      prepMinutes: 85,
      servings: '6 Kişilik',
      ingredients: ['600 g kuzu kuşbaşı', '2 adet patates, 2 domates, 2 biber', '1,5 su bardağı pirinç', '50 g kabuksuz badem, kuş üzümü', '2 yemek kaşığı tereyağı', '1 çay kaşığı yenibahar, tarçın, karabiber'],
      steps: [
        'Toprak güveçte etleri tereyağıyla mühürleyip doğranmış sebzelerle kısık ateşte 60 dakika pişirin.',
        'Ayrı tavada bademleri ve kuş üzümünü kavurup pirinci et suyu ve yenibaharla demleyin.',
        'Güveç ve bademli pilavı birlikte servis edin.'
      ],
      tip: 'Bademleri tereyağında hafif pembeleşene kadar çevirmek pilava çıtır bir koku verir.',
      history: 'Diyarbakır Sur içindeki tarihi konaklarda özel davetler için toprak güveçte ağır pişirilen kuzu eti ile Osmanlı saray baharatlarını taşıyan bademli iç pilavın birleşimidir.',
    },
    araYemek: {
      name: 'Diyarbakır Usulü İçli Köfte & Su Böreği',
      visualKey: 'icli_kofte_borek',
      description: 'İnce bulgur kabuğu içinde cevizli kıymalı içli köfte ile peynirli maydanozlu su böreği tabağı.',
      prepMinutes: 60,
      servings: '6 Kişilik',
      ingredients: ['2 su bardağı ince bulgur', '1 çay bardağı irmik', '350 g kıyma', '2 adet soğan, 1/2 su bardağı ceviz', '3 adet yufka, 150 g beyaz peynir, maydanoz', 'Yoğurt ve limon'],
      steps: [
        'Soğanlı kıymalı cevizli iç harcı kavurup soğutun; bulgur ve irmiği yoğurarak ince oyun, harcı doldurup kızartın.',
        'Haşlanmış yufkalar arasına peynir-maydanoz koyarak tereyağlı su böreğini fırınlayın.',
        'Limon dilimleri ve yoğurt eşliğinde sıcak servis edin.'
      ],
      tip: 'İçli köftenin iç harcının tamamen soğuk olması kızartırken dağılmasını önler.',
      history: 'Mezopotamya’nın köklü bulgur ve hamur işçiliğini yansıtan kızarmış içli köfte ile tereyağlı peynirli su böreği, Diyarbakır misafirperverliğinin simge ara sıcaklarıdır.',
    },
    salata: {
      name: 'Diyarbakır Gavurdağı & Cevizli Bostana',
      visualKey: 'gavurdagi_bostana',
      description: 'İnce küp doğranmış domates, salatalık, biber, ceviz ve hakiki nar ekşisiyle hazırlanan geleneksel Güneydoğu salatası.',
      prepMinutes: 12,
      servings: '4 Kişilik',
      ingredients: ['4 adet domates', '2 adet salatalık', '2 adet yeşil biber', '1 adet kırmızı soğan', '1/2 su bardağı kırılmış ceviz', '3 yemek kaşığı nar ekşisi, zeytinyağı, sumak'],
      steps: [
        'Domates, salatalık, biber ve soğanı minik tavla zarı büyüklüğünde doğrayın.',
        'Sumak, zeytinyağı ve nar ekşisi ile harmanlayıp üzerine bol ceviz ve taze nane ekleyin.'
      ],
      tip: 'Tüm sebzelerin eşit ve küçük doğranması sosun her lokmaya ulaşmasını sağlar.',
      history: 'Toroslar ve Güneydoğu bahçelerinin taze sebzelerinin bıçakla minik küplere doğranıp odun ateşinde kaynatılan hakiki nar ekşisi ve cevizle harmanlandığı asırlık kebap eşlikçisidir.',
    },
    tatli: {
      name: 'Diyarbakır Burmalı Kadayıf & Baklava',
      visualKey: 'baklava_kadayif',
      description: 'Tel kadayıfın bol Antep fıstığıyla burularak tereyağında kızartıldığı burma kadayıf ve fıstıklı baklava tepsisi.',
      prepMinutes: 45,
      servings: '8 Kişilik',
      ingredients: ['350 g taze tel kadayıf', '12 yaprak baklavalık yufka', '250 g iç Antep fıstığı', '200 g sade yağ veya tereyağı', '100 g taze kaymak', 'Şerbet: 3 su bardağı şeker, 2,5 su bardağı su, birkaç damla limon'],
      steps: [
        'Şerbeti kaynatıp soğumaya bırakın.',
        'Kadayıf tellerini fıstıkla sıkıca burup tepsiye dizin; baklava yufkalarını da yağlayıp fıstık serperek katlayın ve dilimleyin.',
        '180°C fırında nar gibi kızartıp soğuk şerbeti dökün, kaymak ve çay eşliğinde sunun.'
      ],
      tip: 'Sıcak tatlıya soğuk şerbet dökülmesi burmalı kadayıfın gün boyu çıtır kalmasını sağlar.',
      history: 'Osmanlı döneminden bu yana Diyarbakır çarşılarındaki taş ocaklarda sade yağ ve fıstıkla kızartılan burma kadayıf ile ince katlı baklava, usta çırak geleneğiyle yaşatılır.',
    },
  }),
  buildProvinceCuisine({
    plate: '23',
    province: 'Elazığ',
    region: 'Doğu Anadolu',
    weight: 4,
    sofraTitle: 'Elazığ Harput & Gakgoş Sofrası',
    anaYemek: {
      name: 'Elazığ Fırın Tandır & Şiş Kebabı',
      visualKey: 'cag_tandir_sis',
      description: 'Ağır ateşte pamuk gibi pişen Elazığ usulü kuzu tandır ve şiş kebabının sıcak lavaş üzerinde sunumu.',
      prepMinutes: 80,
      servings: '4-6 Kişilik',
      ingredients: ['800 g kuzu kol-kaburga eti', '2 adet soğan', '1 tatlı kaşığı tuz, kekik, karabiber', 'Lavaş ekmeği, köz domates, yeşil biber, sumaklı soğan'],
      steps: [
        'Etleri tuz ve kekikle harmanlayıp 175°C fırında kendi suyunda yumuşayana kadar pişirin.',
        'Şiş parçalarını yüksek ateşte mühürleyip sıcak lavaş üzerinde köz sebzelerle servis edin.'
      ],
      tip: 'Kendi yağıyla pişen tandır etini dinlendirmeden sıcak lavaşla sunun.',
      history: 'Tarihi Harput Kalesi çevresinde şekillenen Elazığ mutfağında, kuzu etinin kendi buharında ve taş fırınlarda ağır ağır pişirilip lavaşla sunulması asırlık bir ziyafet geleneğidir.',
    },
    araYemek: {
      name: 'Harput Köftesi (Reyhanlı Sulu Köfte)',
      visualKey: 'sulu_kofte',
      description: 'Reyhan kokulu ince bulgur ve yağsız kıymanın nohutlu salçalı suda pişmesiyle hazırlanan Harput’un simge yemeği.',
      prepMinutes: 45,
      servings: '4-6 Kişilik',
      ingredients: ['2 su bardağı köftelik bulgur', '300 g yağsız dana kıyma', '1 su bardağı haşlanmış nohut', '1 yemek kaşığı kuru reyhan', '2 yemek kaşığı domates-biber salçası', '2 yemek kaşığı tereyağı, limon'],
      steps: [
        'Kıyma, bulgur, tuz ve reyhanı su serperek sakız gibi olana dek yoğurup yuvarlak köfteler yapın.',
        'Tencerede tereyağı ve salçayı kavurup sıcak su ve nohut ekleyin.',
        'Kaynayınca köfteleri atıp 20 dakika pişirin; limon dilimiyle servis edin.'
      ],
      tip: 'Elazığ usulünde kuru reyhan köftenin imza kokusudur, bol kullanmaktan çekinmeyin.',
      history: 'Harput’ta yaz aylarında kurutulan dağ reyhanının dövme bulgur ve yağsız kıymayla imece usulü yoğrulduğu coğrafi işaretli Harput köftesi, kentin en köklü yemeklerinden biridir.',
    },
    salata: {
      name: 'Ekşili Pirpirim (Semizotu) & Peynir Salatası',
      visualKey: 'semizotu_otlu_peynir',
      description: 'Elazığ’da pirpirim adı verilen semizotunun köy peyniri, ceviz, kırmızı turp ve nar taneleriyle harmanlanmış hali.',
      prepMinutes: 10,
      servings: '4 Kişilik',
      ingredients: ['1 bağ taze semizotu (pirpirim)', '80 g beyaz köy peyniri', '1 adet kırmızı turp', '1/2 su bardağı ceviz', '2 yemek kaşığı nar tanesi, zeytinyağı, nar ekşisi'],
      steps: [
        'Semizotunu yıkayıp yapraklarını ayıklayın, turpları ince dilimleyin.',
        'Peynir, ceviz ve nar tanelerini ekleyip zeytinyağı ve nar ekşisi ile soslayın.'
      ],
      tip: 'Semizotunun körpe yapraklarını kırmadan harmanlamak tazeliğini korur.',
      history: 'Anadolu kırlarında kendiliğinden yetişen semizotunun ("pirpirim"), yöresel peynirler, ceviz ve nar taneleriyle harmanlandığı mevsimsel ve şifalı sofra geleneğine dayanır.',
    },
    tatli: {
      name: 'Elazığ Fıstıklı Dolanger & Baklava',
      visualKey: 'baklava_kadayif',
      description: 'İnce açılmış baklavalık yufkanın fıstık ve tereyağıyla kat kat sarıldığı çıtır şerbetli Harput tatlısı.',
      prepMinutes: 50,
      servings: '8 Kişilik',
      ingredients: ['16 adet baklavalık yufka', '250 g taze tel kadayıf', '2 su bardağı çekilmiş Antep fıstığı', '200 g eritilmiş tereyağı', '100 g kaymak', 'Şerbet: 2,5 su bardağı şeker, 2,5 su bardağı su, 4 damla limon'],
      steps: [
        'Şerbeti kaynatıp ılınmaya bırakın.',
        'Yufkaları yağlayıp fıstıkla katlayarak dilimleyin; tel kadayıfları da fıstıkla rulo sarın.',
        '180°C’de çıtırlaşana kadar pişirin ve şerbetle buluşturup kaymak ve çayla sunun.'
      ],
      tip: 'Tereyağının köpüğünü alıp altındaki tortuyu süzdürerek dökmek tatlının yanmasını önler.',
      history: 'Harput’un eski bayram sofralarından günümüze uzanan dolanger baklava ve tel kadayıf geleneği, ince açılmış yufka ve bol fıstıkla sade yağda hazırlanır.',
    },
  }),
  buildProvinceCuisine({
    plate: '24',
    province: 'Erzincan',
    region: 'Doğu Anadolu',
    weight: 4,
    sofraTitle: 'Erzincan Munzur & Tulum Sofrası',
    anaYemek: {
      name: 'Erzincan Kemah Kuzu Güveci & Bademli Pilav',
      visualKey: 'guvec_pilav',
      description: 'Kemah kuzu etinin sebzelerle toprak güveçte ağır ağır piştiği ve bademli pilavla sunulduğu Erzincan ana yemeği.',
      prepMinutes: 70,
      servings: '6 Kişilik',
      ingredients: ['600 g kuzu kuşbaşı', '2 adet patates, 2 domates, 2 biber', '1,5 su bardağı pirinç', '50 g badem, kuş üzümü', '2 yemek kaşığı tereyağı', 'Reyhan, karabiber'],
      steps: [
        'Toprak güveçte et ve sebzeleri tereyağıyla kısık ateşte 50 dakika pişirin.',
        'Ayrı tavada tereyağında badem, kuş üzümü ve pirinci kavurup et suyuyla demleyin.',
        'Güveç ve bademli pilavı sıcak servis edin.'
      ],
      tip: 'Kuzu kemikli parça eklemek güvece derin bir lezzet verir.',
      history: 'Kemah ve Munzur yaylalarının doğal meralarında yetişen kuzu etinin toprak güveçte sebzelerle özleşip bademli iç pilavla sunulduğu köklü Erzincan sofrası geleneğidir.',
    },
    araYemek: {
      name: 'Erzincan Tulum Peynirli Su Böreği & İçli Köfte',
      visualKey: 'icli_kofte_borek',
      description: 'Erzincan tulum peynirli çıtır su böreği ile cevizli içli köfte ikilisi.',
      prepMinutes: 45,
      servings: '4-6 Kişilik',
      ingredients: ['4 adet yufka', '200 g Erzincan tulum peyniri ve maydanoz', '1,5 su bardağı ince bulgur, 200 g kıyma', '2 yemek kaşığı tereyağı, yoğurt, limon'],
      steps: [
        'Haşlanmış yufkaları tereyağlayıp arasına maydanozlu tulum peyniri yerleştirerek fırınlayın.',
        'Bulgur kabuklu içli köfteleri kızartıp börek ve yoğurt eşliğinde sunun.'
      ],
      tip: 'Tulum peyniri tuzlu olduğu için börek harcına ekstra tuz eklemeyin.',
      history: '2000 metre rakımlı yaylalarda koyun sütünden yapılıp deri tulumlarda olgunlaştırılan coğrafi işaretli Erzincan tulum peyniri, su böreği ve içli köfteyle eşsiz bir lezzet sunar.',
    },
    salata: {
      name: 'Tulum Peynirli Semizotu & Ceviz Salatası',
      visualKey: 'semizotu_otlu_peynir',
      description: 'Coğrafi işaretli Erzincan tulum peyniri, Kemah cevizi, semizotu, kırmızı turp ve nar taneli mevsim salatası.',
      prepMinutes: 10,
      servings: '4 Kişilik',
      ingredients: ['80 g Erzincan tulum peyniri', '1 bağ semizotu', '1 adet kırmızı turp', '1/2 su bardağı Kemah cevizi', '2 yemek kaşığı nar tanesi', '2 yemek kaşığı zeytinyağı, limon'],
      steps: [
        'Semizotunu yıkayıp servis kasesine alın, turp dilimlerini ekleyin.',
        'Üzerine tulum peyniri, ceviz ve nar taneleri serpip zeytinyağı-limon sosuyla sunun.'
      ],
      tip: 'Erzincan tulum peynirinin aroması ceviz ve narla mükemmel uyum yakalar.',
      history: 'Erzincan’ın tescilli tulum peyniri ve Kemah cevizinin taze semizotuyla birleştiği bu salata, yöre yaylalarının mevsimsel bereketini sofraya taşır.',
    },
    tatli: {
      name: 'Erzincan Kaymaklı İrmik Helvası & Kayısı',
      visualKey: 'irmik_kayisi',
      description: 'Tereyağında kavrulmuş Antep fıstıklı irmik helvası ve yanında kaymaklı cevizli kayısı tatlısı.',
      prepMinutes: 30,
      servings: '6 Kişilik',
      ingredients: ['1,5 su bardağı irmik', '100 g tereyağı', '1,5 su bardağı süt', '1,5 su bardağı şeker', '8 adet kayısı, 80 g kaymak', 'Ceviz ve Antep fıstığı'],
      steps: [
        'Kayısıları hafif şerbette yumuşatıp kaymak ve cevizle doldurun.',
        'Tereyağında irmiği kavurup süt şerbetiyle demlendirin ve fıstık serperek servis edin.'
      ],
      tip: 'Şerbeti sıcakken azar azar eklemek topaklanmayı önler.',
      history: 'Osmanlı’da hem sevinç hem anma günlerinin ortak tatlısı olan tereyağlı irmik helvası ile Anadolu’nun güneş kurusu kayısılarının kaymakla sunulduğu köklü bir tatlı geleneğidir.',
    },
  }),
  buildProvinceCuisine({
    plate: '25',
    province: 'Erzurum',
    region: 'Doğu Anadolu',
    weight: 4,
    sofraTitle: 'Erzurum Dadaş & Cağ Sofrası',
    anaYemek: {
      name: 'Erzurum Cağ Kebabı',
      visualKey: 'cag_tandir_sis',
      description: 'Soğan suyu, karabiber ve yoğurtla marine edilmiş kuzu budunun şişte nar gibi kızartılıp lavaşla sunulduğu Erzurum efsanesi.',
      prepMinutes: 60,
      servings: '4 Kişilik',
      ingredients: ['800 g yağlı kuzu but (yaprak dilimlenmiş)', '2 adet rendelenmiş soğan', '1 yemek kaşığı süzme yoğurt', '1 tatlı kaşığı taze çekilmiş karabiber', '1 tatlı kaşığı tuz', 'Lavaş ekmeği, sumaklı soğan, köz domates ve biber'],
      steps: [
        'Et dilimlerini soğan suyu, yoğurt, tuz ve karabiberle harmanlayıp en az 4 saat buzdolabında marine edin.',
        'Etleri şişlere sıkıca dizip yüksek ısıdaki ızgarada her yüzünü 4-5 dakika mühürleyerek kızartın.',
        'Sıcak lavaş üzerinde közlenmiş domates, yeşil biber ve sumaklı mor soğanla servis edin.'
      ],
      tip: 'Eti marine ederken soğanı rendeleyip sadece suyunu kullanmak pişerken yanmasını önler.',
      history: '18. yüzyıldan itibaren Erzurum’un Oltu ve Tortum çevresinde yayla kuzularının odun ateşinde yatay şişte ağır ağır çevrilerek pişirilmesiyle doğmuş tescilli Dadaş mutfağı mirasıdır.',
    },
    araYemek: {
      name: 'Erzurum Peynirli Su Böreği & İçli Köfte',
      visualKey: 'icli_kofte_borek',
      description: 'Civil peyniri ve maydanozla kat kat açılan geleneksel Erzurum su böreği ile çıtır içli köfte.',
      prepMinutes: 50,
      servings: '4-6 Kişilik',
      ingredients: ['5 adet günlük yufka', '250 g Erzurum civil veya beyaz peynir', '1/2 demet maydanoz', '125 g tereyağı', '200 g bulgurlu içli köfte harcı', 'Yoğurt ve limon'],
      steps: [
        'Yufkaları kaynar suda 20 saniye haşlayıp tereyağlı tepsiye kat kat serin ve arasına peynir-maydanoz koyun.',
        '185°C fırında nar gibi kızartın; yanında kızartılmış içli köfteler, limon ve yoğurtla servis edin.'
      ],
      tip: 'Peynir harcına ince kıyılmış taze maydanoz eklemek böreğe ferahlık verir.',
      history: 'Erzurum’un meşhur civil peyniriyle kat kat hazırlanan su böreği ve içli köfte, Dadaşların bayram ve misafir ağırlama kültürünün en özenli ara sıcaklarıdır.',
    },
    salata: {
      name: 'Sumaklı Kırmızı Soğan & Çoban Salatası',
      visualKey: 'sumak_sogan_coban',
      description: 'Cağ kebabının vazgeçilmez eşlikçisi: sumaklı mor soğan, olgun domates, salatalık ve yeşil biber.',
      prepMinutes: 10,
      servings: '4 Kişilik',
      ingredients: ['2 adet kırmızı soğan', '3 adet olgun domates', '2 adet salatalık', '2 adet yeşil biber', '1 tatlı kaşığı sumak', '2 yemek kaşığı zeytinyağı, limon'],
      steps: [
        'Soğanları ince halka doğrayıp tuz ve sumakla diriliğini kaybetmeden ovun.',
        'Domates, salatalık ve biberlerle karıştırıp zeytinyağı ve limon gezdirin.'
      ],
      tip: 'Soğanları doğradıktan sonra 2 dakika soğuk suda bekletmek acılığını alır.',
      history: 'Anadolu sofralarında kebabın ve ızgaranın yanında hazmı kolaylaştırması için mor soğanın doğal sumakla ovulup taze tarla sebzeleriyle sunulması yüzlerce yıllık bir gelenektir.',
    },
    tatli: {
      name: 'Erzurum Fıstıklı Kadayıf Dolması & Baklava',
      visualKey: 'baklava_kadayif',
      description: 'Fıstık dolgulu çıtır tel kadayıf ruloları ve baklava dilimlerinin kaymak ve çay eşliğinde sunulduğu Dadaş tatlısı.',
      prepMinutes: 40,
      servings: '6 Kişilik',
      ingredients: ['300 g taze tel kadayıf', '12 yaprak baklavalık yufka', '200 g Antep fıstığı içi', '180 g tereyağı', '100 g taze kaymak', 'Şerbet: 2,5 su bardağı şeker, 2 su bardağı su'],
      steps: [
        'Şeker ve suyu 12 dakika kaynatıp tamamen soğutun.',
        'Kadayıfları fıstıkla rulo sarıp yufkalı baklava dilimleriyle birlikte tereyağlı tepside altın rengini alana dek kızartın ve soğuk şerbetle buluşturun.',
        'Kaymak ve demli çay eşliğinde servis edin.'
      ],
      tip: 'Sıcak kadayıfa soğuk şerbet vermek çıtırlığını korur.',
      history: 'Erzurum’da özellikle Ramazan akşamları ve davet sofralarıyla özdeşleşmiş kadayıf dolması geleneği, fıstıklı baklavayla birlikte asırlık bir şerbetli tatlı kültürü oluşturur.',
    },
  }),
  buildProvinceCuisine({
    plate: '27',
    province: 'Gaziantep',
    region: 'Güneydoğu Anadolu',
    weight: 4,
    sofraTitle: 'Gaziantep Bakır Sini Ziyafeti',
    anaYemek: {
      name: 'Ali Nazik Kebabı',
      visualKey: 'patlican_kebap',
      description: 'Köz patlıcan ve sarımsaklı süzme yoğurt yatağı üzerinde tereyağlı baharatlı kuzu eti.',
      prepMinutes: 45,
      servings: '4 Kişilik',
      ingredients: ['500 g kuzu kuşbaşı', '4 adet iri kemer patlıcan', '1 kase süzme yoğurt', '2 diş sarımsak', '2 yemek kaşığı tereyağı', '1 tatlı kaşığı pul biber, tuz'],
      steps: [
        'Patlıcanları közleyip kabuklarını soyun ve bıçakla incecik kıyın.',
        'Ilık patlıcanları sarımsaklı süzme yoğurt ve tuzla karıştırıp bakır tabağa yayın.',
        'Tavada kuzu etini yüksek ateşte suyunu salmadan kavurun; tereyağı ve pul biber ekleyip patlıcan yatağının ortasına yerleştirin.'
      ],
      tip: 'Patlıcanı robotta çekmek yerine keskin bıçakla kıymak köz kokusunu ve dokusunu korur.',
      history: '16. yüzyılda Yavuz Sultan Selim’in Antep ziyareti sırasında köz patlıcanlı yoğurt ve kuzu etiyle hazırlanıp padişahın "Hangi eli nazik yaptı bunu?" iltifatından adını aldığı anlatılır.',
    },
    araYemek: {
      name: 'Gaziantep Usulü İçli Köfte (Oruk) & Su Böreği',
      visualKey: 'icli_kofte_borek',
      description: 'İncecik bulgur kabuğu içinde cevizli kavrulmuş kıymalı içli köfte ve tereyağlı peynirli börek tabağı.',
      prepMinutes: 65,
      servings: '6 Kişilik',
      ingredients: ['2 su bardağı ince bulgur', '1 çay bardağı irmik', '400 g orta yağlı kıyma', '3 adet kuru soğan', '1 su bardağı ceviz içi', '2 yemek kaşığı biber salçası, yenibahar, kimyon', '3 adet yufka, 150 g beyaz peynir, maydanoz', '1 kase süzme yoğurt ve limon dilimleri'],
      steps: [
        'İç harç için soğan ve kıymayı kavurup salça, baharatlar ve cevizi ekleyin; tamamen soğutun. Bulgur ve irmiği yoğurup incecik oyarak doldurun ve kızartın.',
        'Haşlanmış yufka katları arasına peynir-maydanoz koyarak tereyağlı su böreğini fırınlayın.',
        'İçli köfte ve sıcak su böreğini yoğurt kasesi ile limon dilimleri eşliğinde aynı tabakta servis edin.'
      ],
      tip: 'İç harç mutlaka buzdolabında donmuş olmalı ki bulgur kabuğu sararken yırtılmasın.',
      history: 'Gaziantep’te "oruk" adıyla bilinen ince kabuklu cevizli içli köfte ve peynirli su böreği, kentin UNESCO tescilli mutfak ustalığını gösteren başlıca ara sıcaklardır.',
    },
    salata: {
      name: 'Gavurdağı Salatası',
      visualKey: 'gavurdagi_bostana',
      description: 'Zarifçe küçük küpler halinde doğranmış domates, salatalık, biber, ceviz ve Antep nar ekşisi şöleni.',
      prepMinutes: 15,
      servings: '4 Kişilik',
      ingredients: ['4 adet sert tarla domatesi', '2 adet salatalık', '2 adet yeşil biber', '1 adet kuru soğan', '1 su bardağı iri kırılmış ceviz', '3 yemek kaşığı zeytinyağı', '3 yemek kaşığı hakiki nar ekşisi', '1 tatlı kaşığı sumak'],
      steps: [
        'Tüm sebzeleri olabildiğince eşit ve küçük tavla zarı boyutunda doğrayın.',
        'Sumak, zeytinyağı ve hakiki nar ekşisini çırpıp salatayla karıştırın.',
        'Üzerine bol ceviz ve taze nane yaprakları serpip sunun.'
      ],
      tip: 'Sebzelerin ince ve eşit doğranması nar ekşisinin her kaşıkta hissedilmesini sağlar.',
      history: 'Adını Amanos (Gavur) Dağları çevresindeki bahçelerin bereketli sebzeleri, ceviz ve odun ateşinde kaynatılan hakiki nar ekşisinden alan köklü Antep sofrası eşlikçisidir.',
    },
    tatli: {
      name: 'Fıstıklı Gaziantep Baklavası & Burma Kadayıf',
      visualKey: 'baklava_kadayif',
      description: 'Kırk kat incecik yufka arasında zümrüt yeşili Antep boz fıstığı ve burma kadayıfın kaymakla sunumu.',
      prepMinutes: 80,
      servings: '10 Kişilik',
      ingredients: ['25 adet baklavalık ince yufka', '200 g taze tel kadayıf', '300 g boz iç Antep fıstığı', '250 g sade yağ (eritilmiş)', '100 g taze kaymak', 'Şerbet: 3,5 su bardağı şeker, 3 su bardağı su, çeyrek limon'],
      steps: [
        'Yufka katlarını sade yağ ve bol boz fıstıkla tepsiye döşeyip dilimleyin; kadayıfları da fıstıkla rulo sararak burma kadayıf hazırlayın.',
        '175°C fırında altın rengini alana dek kızartıp şerbetle buluşturun.',
        'Kaymak kasesi ve demli Türk çayı eşliğinde bakır tepside servis edin.'
      ],
      tip: 'Tereyağının suyunu ve süt tortusunu ayırıp sade yağ kullanmak baklavanın hışırtısını garantiler.',
      history: 'Topkapı Sarayı’ndaki "Baklava Alayı" geleneğiyle Osmanlı’da taçlanan ince yufka sanatı, 19. yüzyıldan itibaren Gaziantep’in boz fıstığı ve sade yağıyla klasikleşmiştir.',
    },
  }),
  buildProvinceCuisine({
    plate: '29',
    province: 'Gümüşhane',
    region: 'Karadeniz',
    weight: 2,
    sofraTitle: 'Gümüşhane Yayla & Sütlaç Sofrası',
    anaYemek: {
      name: 'Gümüşhane Güveçte Kuzu Kavurma & Bademli Pilav',
      visualKey: 'guvec_pilav',
      description: 'Toprak güveçte sebzelerle ağır pişmiş tereyağlı kuzu kavurma ve bademli iç pilav.',
      prepMinutes: 55,
      servings: '4 Kişilik',
      ingredients: ['600 g kuzu kuşbaşı', '2 adet domates, 2 patates, 2 biber', '1,5 su bardağı pirinç', '50 g badem', '2 yemek kaşığı tereyağı', 'Kekik, karabiber, tuz'],
      steps: [
        'Kuzu etini güveçte sebzeler ve tereyağıyla kısık ateşte 45 dakika pişirin.',
        'Bademli tereyağlı pilavı ayrı tencerede demleyip sıcak servis edin.'
      ],
      tip: 'Pilava bir tutam yenibahar eklemek etle uyumu artırır.',
      history: 'Tarihi İpek Yolu üzerindeki Gümüşhane konaklarında, yörenin etinin toprak kaplarda ağır ateşte sebzelerle pişirilip iç pilavla sunulması köklü bir yolcu ağırlama geleneğidir.',
    },
    araYemek: {
      name: 'Gümüşhane Usulü Yoğurtlu Mantı',
      visualKey: 'manti_yogurt',
      description: 'Sarımsaklı süzme yoğurt, kızgın pul biberli tereyağı ve kuru nane ile sunulan geleneksel hamur işi.',
      prepMinutes: 35,
      servings: '4 Kişilik',
      ingredients: ['3 su bardağı un', '1 yumurta', '200 g kıyma', '1 kase süzme yoğurt', '2 diş sarımsak', '2 yemek kaşığı tereyağı, pul biber, kuru nane'],
      steps: [
        'Mantı hamurunu açıp küçük kareler kesin ve kıymalı harçla kapatın.',
        'Haşlayıp kaseye alın; sarımsaklı yoğurt, kızgın tereyağı ve kuru nane gezdirip hemen servis edin.'
      ],
      tip: 'Sıcakken servis etmek yoğurt ve tereyağı sosunun lezzetini korur.',
      history: 'Gümüşhane köylerinde kışlık hazırlanan el açması hamurun sarımsaklı yoğurt ve tereyağıyla buluşturulmasıyla doğmuş geleneksel Doğu Karadeniz hamur işidir.',
    },
    salata: {
      name: 'Cevizli, Turplu & Narlı Yeşil Salata',
      visualKey: 'semizotu_otlu_peynir',
      description: 'Gümüşhane cevizi, kırmızı turp, semizotu, beyaz peynir ve nar taneleriyle hazırlanan renkli salata.',
      prepMinutes: 12,
      servings: '4 Kişilik',
      ingredients: ['1 bağ semizotu', '1 adet kırmızı turp', '80 g beyaz peynir', '1/2 su bardağı ceviz içi', '2 yemek kaşığı nar tanesi', '2 yemek kaşığı zeytinyağı, limon'],
      steps: [
        'Semizotunu yıkayıp kaseye alın, turpları ince dilimleyin.',
        'Peynir, ceviz ve nar tanelerini ekleyip zeytinyağıyla harmanlayın.'
      ],
      tip: 'Cevizleri iri bırakmak salataya kıtırlık kazandırır.',
      history: 'Anadolu kırlarında kendiliğinden yetişen semizotunun ("pirpirim"), yöresel peynirler, ceviz ve nar taneleriyle harmanlandığı mevsimsel ve şifalı sofra geleneğine dayanır.',
    },
    tatli: {
      name: 'Gümüşhane Fındıklı Fırın Sütlaç',
      visualKey: 'firin_sutlac',
      description: 'Toprak güveçlerde üzeri karamelize edilip kavrulmuş fındıkla süslenen geleneksel fırın sütlaç.',
      prepMinutes: 45,
      servings: '6 Kişilik',
      ingredients: ['1 litre tam yağlı süt', '1 çay bardağı pirinç', '1 su bardağı toz şeker', '1 yemek kaşığı nişasta', '1/2 su bardağı kırılmış fındık'],
      steps: [
        'Pirinçleri haşlayıp süt ve şekerle koyulaşana kadar pişirin, nişastayla bağlayın.',
        'Güveçlere bölüp 220°C fırında üzeri kızarana dek pişirin ve fındık serpin.'
      ],
      tip: 'Soğuduktan sonra fındıkları serpmek çıtırlığını korur.',
      history: 'Doğu Karadeniz ve Zigana geçidi geleneğinin parçası olan fırın sütlaç, yayla ineklerinin yoğun sütü ve bölge fındığıyla toprak güveçte karamelize edilir.',
    },
  }),
  buildProvinceCuisine({
    plate: '30',
    province: 'Hakkari',
    region: 'Doğu Anadolu',
    weight: 4,
    sofraTitle: 'Hakkari Zap Suyu & Dağ Sofrası',
    anaYemek: {
      name: 'Hakkari Kuzu Tandır & Şiş Kebabı',
      visualKey: 'cag_tandir_sis',
      description: 'Dağ kekiğiyle terbiye edilmiş kuzu etinin tandırda yumuşacık pişirilip lavaş ve sumaklı soğanla sunulduğu Hakkari sofrası.',
      prepMinutes: 75,
      servings: '6 Kişilik',
      ingredients: ['800 g kuzu kol-kaburga eti', '1 yemek kaşığı dağ kekiği, tuz, karabiber', 'Lavaş ekmeği', 'Sumaklı mor soğan, köz domates ve biber'],
      steps: [
        'Kuzu etini baharatlarla harmanlayıp kapalı fırın kabında 175°C’de 65 dakika pişirin.',
        'Sıcak lavaş üzerinde közlenmiş biber, domates ve sumaklı soğanla sunun.'
      ],
      tip: 'Son 10 dakika fırının ızgara ayarında üstünü hafifçe kızartabilirsiniz.',
      history: 'Hakkari’nin sarp dağ yaylalarında kekikle beslenen kuzuların tandır ateşinde ağır pişirilip lavaşla sarıldığı köklü dağ mutfağı mirasıdır.',
    },
    araYemek: {
      name: 'Hakkari Sulu Nohutlu Bulgur Köftesi',
      visualKey: 'sulu_kofte',
      description: 'İnce dövme bulgurlu köftelerin nohut ve salçalı et suyunda haşlanıp nane ile sunulduğu doyurucu ara sıcak.',
      prepMinutes: 45,
      servings: '4-6 Kişilik',
      ingredients: ['1,5 su bardağı ince bulgur', '250 g kıyma', '1 su bardağı haşlanmış nohut', '2 yemek kaşığı domates-biber salçası', '2 yemek kaşığı tereyağı', '1 tatlı kaşığı kuru nane, limon'],
      steps: [
        'Kıyma ve bulguru tuzla yoğurup yuvarlak köfteler yapın.',
        'Tereyağlı salçalı suda nohutlarla birlikte köfteleri 20 dakika pişirin.',
        'Üzerine kuru nane serpip limon dilimiyle servis edin.'
      ],
      tip: 'Et suyu kullanmak çorba kıvamındaki suyunu çok lezzetli kılar.',
      history: 'Zap Suyu havzasının kış aylarına özgü doyurucu mutfağında bulgur ve etin nohutla kaynatılmasıyla hazırlanan geleneksel sıcak sulu köftedir.',
    },
    salata: {
      name: 'Dağ Sumaklı Soğan & Çoban Salata',
      visualKey: 'sumak_sogan_coban',
      description: 'Sumaklı mor soğan, domates, salatalık ve yeşil biberle hazırlanan diri salata.',
      prepMinutes: 10,
      servings: '4 Kişilik',
      ingredients: ['3 adet domates', '2 adet salatalık', '1 adet mor soğan', '2 adet yeşil biber', '1 tatlı kaşığı sumak', '2 yemek kaşığı zeytinyağı, limon'],
      steps: [
        'Domatesleri ve salatalıkları iri doğrayıp sumaklı mor soğan ve zeytinyağıyla harmanlayın.'
      ],
      tip: 'Taze limon suyu kebabın ağırlığını alır.',
      history: 'Anadolu sofralarında kebabın ve ızgaranın yanında hazmı kolaylaştırması için mor soğanın doğal sumakla ovulup taze tarla sebzeleriyle sunulması yüzlerce yıllık bir gelenektir.',
    },
    tatli: {
      name: 'Hakkari Fıstıklı İrmik Helvası & Kayısı',
      visualKey: 'irmik_kayisi',
      description: 'Tereyağlı fıstıklı irmik helvasının yanında kaymaklı cevizli kayısı tatlısı.',
      prepMinutes: 25,
      servings: '4 Kişilik',
      ingredients: ['1,5 su bardağı irmik', '100 g tereyağı', '1,5 su bardağı süt', '1,5 su bardağı şeker', '8 adet kuru kayısı, kaymak, ceviz ve Antep fıstığı'],
      steps: [
        'Tereyağında irmiği altın rengi alana kadar kavurup sütlü şerbeti dökerek demlendirin.',
        'Kaymak ve ceviz doldurulmuş yumuşak kayısılarla aynı tabakta fıstık serperek servis edin.'
      ],
      tip: 'Ilık servis edildiğinde irmik helvası ağızda dağılır.',
      history: 'Osmanlı’da hem sevinç hem anma günlerinin ortak tatlısı olan tereyağlı irmik helvası ile Anadolu’nun güneş kurusu kayısılarının kaymakla sunulduğu köklü bir tatlı geleneğidir.',
    },
  }),
  buildProvinceCuisine({
    plate: '31',
    province: 'Hatay',
    region: 'Akdeniz',
    weight: 3,
    sofraTitle: 'Antakya Medeniyetler Sofrası',
    anaYemek: {
      name: 'Hatay Tepsi Kebabı',
      visualKey: 'tepsi_tava',
      description: 'Zırhtan çekilmiş kuzu-dana eti, kapya biber ve maydanozla bakır tepsiye basılıp salçalı sosla fırınlanan Antakya klasiği.',
      prepMinutes: 45,
      servings: '4-6 Kişilik',
      ingredients: ['700 g zırh kıyması', '2 adet kapya biber', '1/2 demet maydanoz', '4 diş sarımsak', '1 yemek kaşığı biber salçası', '2 adet domates, 3 yeşil biber', 'Tırnak pide, tuz, karabiber, kimyon'],
      steps: [
        'Biber, maydanoz ve sarımsağı incecik kıyıp kıymayla baharatlar eşliğinde 10 dakika yoğurun.',
        'Bakır tepsiye elinizle eşit kalınlıkta yayın, üzerini domates dilimleri, yeşil biber ve sarımsakla süsleyin.',
        'Biber salçasını yarım su bardağı suda açıp kenarlardan dökün; 210°C fırında 30 dakika pişirin ve tırnak pideyle sunun.'
      ],
      tip: 'Etin tepsiye yapışmaması ve dağılmaması için et harcını en az 10 dakika yoğurmak gerekir.',
      history: 'Antakya’nın kadim taş fırın kültürü ve zırh kıyma ustalığının simgesi olan tepsi kebabı, mahalle fırınlarında bakır tepsilerle pişirilme geleneğinden gelir.',
    },
    araYemek: {
      name: 'Antakya Usulü Tahinli Humus & Çiğ Köfte',
      visualKey: 'cigkofte_humus',
      description: 'Zeytinyağlı, sumaklı tahinli Antakya humusu ile bakır tepside isotlu çiğ köfte sunumu.',
      prepMinutes: 25,
      servings: '4-6 Kişilik',
      ingredients: ['2 su bardağı haşlanmış nohut', '4 yemek kaşığı tahin', '2 diş sarımsak', '1 limon suyu, kimyon, zeytinyağı', '1,5 su bardağı ince bulgur, biber salçası, isot', 'Marul, taze soğan'],
      steps: [
        'Kabukları soyulmuş nohutu tahin, sarımsak, limon, kimyon ve ılık suyla pürüzsüz olana kadar çekin; zeytinyağı ve sumakla kaseye alın.',
        'Bulguru salça, sarımsak ve isotla yoğurup sıkım yaparak marul, taze soğan ve limonla bakır tepside sunun.'
      ],
      tip: 'Nohut kabuklarını soymak humusun ipeksi dokusunun sırrıdır.',
      history: 'Levant ve Anadolu mutfağının buluştuğu Antakya’da tahinli humus ve isotlu çiğ köfte, sofraların yüzlerce yıllık mezeler geleneğini temsil eder.',
    },
    salata: {
      name: 'Hatay Gavurdağı & Nar Ekşili Salata',
      visualKey: 'gavurdagi_bostana',
      description: 'Küçük küp domates, salatalık, yeşil biber, ceviz ve hakiki nar ekşisiyle hazırlanan iştah açıcı Antakya salatası.',
      prepMinutes: 12,
      servings: '4 Kişilik',
      ingredients: ['4 adet domates', '2 adet salatalık', '2 adet yeşil biber', '1/2 su bardağı ceviz', '3 yemek kaşığı zeytinyağı', '2 yemek kaşığı nar ekşisi, sumak'],
      steps: [
        'Sebzeleri eşit küçük küpler halinde doğrayıp taze nane yapraklarıyla karıştırın.',
        'Zeytinyağı, sumak ve nar ekşisini ekleyip üzerine ceviz serperek sunun.'
      ],
      tip: 'Nar ekşisinin hakiki olması Antakya salatasına imza tadını verir.',
      history: 'Toroslar ve Güneydoğu bahçelerinin taze sebzelerinin bıçakla minik küplere doğranıp odun ateşinde kaynatılan hakiki nar ekşisi ve cevizle harmanlandığı asırlık kebap eşlikçisidir.',
    },
    tatli: {
      name: 'Antakya Künefesi',
      visualKey: 'kunefe_tepsi',
      description: 'Bakır tavada tereyağlı çıtır tel kadayıf arasında uzayan künefe peyniri, üzerinde taze kaymak ve Antep fıstığı.',
      prepMinutes: 30,
      servings: '4 Kişilik',
      ingredients: ['350 g tel kadayıf', '200 g tuzsuz künefe peyniri', '120 g tereyağı', '100 g taze kaymak', '1/2 su bardağı Antep fıstığı', 'Şerbet: 1,5 su bardağı şeker, 1,5 su bardağı su'],
      steps: [
        'Şeker ve suyu kaynatıp ılık bırakın.',
        'Tereyağlı kadayıf arasına peynir koyup bakır tavada iki yüzünü altın rengi olana dek pişirin.',
        'Ilık şerbeti sıcak tatlının üzerine döküp kaymak ve bol fıstıkla servis edin.'
      ],
      tip: 'Tepsi tabanına sürülen yarım kaşık pekmez künefenin nar gibi karamelize olmasını sağlar.',
      history: 'Kökleri Memlük ve Osmanlı dönemine uzanan Antakya künefesi, 19. yüzyılda Antakyalı kadayıf ustalarının taze tuzsuz peyniri bakır tepside pişirmesiyle tescillenmiştir.',
    },
  }),
  buildProvinceCuisine({
    plate: '36',
    province: 'Kars',
    region: 'Doğu Anadolu',
    weight: 4,
    sofraTitle: 'Kars Ani & Sarıkamış Kış Sofrası',
    anaYemek: {
      name: 'Kars Tandır & Şiş Kebabı',
      visualKey: 'cag_tandir_sis',
      description: 'Fırın tandırda ağır ağır pişmiş kuzu etinin şiş kebap, sıcak lavaş ve sumaklı soğanla sunulduğu görkemli Kars sofrası.',
      prepMinutes: 90,
      servings: '6 Kişilik',
      ingredients: ['900 g kuzu kol-kaburga eti', '1 yemek kaşığı tuz, karabiber, kekik', '2 adet lavaş ekmeği', 'Sumaklı mor soğan, köz domates, yeşil biber'],
      steps: [
        'Kuzu etini baharatlayıp yağlı kağıtla kaplı tepside 175°C’de 75 dakika ağır pişirin.',
        'Son 10 dakika açıkta kızartıp şiş etlerle birlikte sıcak lavaş ve sumaklı soğan eşliğinde sunun.'
      ],
      tip: 'Etin kendi suyundan lavaş üzerine bir kaşık gezdirmek lezzetini ikiye katlar.',
      history: 'Orta Çağ’dan Osmanlı’ya uzanan Kars mutfak tarihinde, uzun ve karlı kış akşamlarında büyük tandırlarda ağır ağır pişirilen kuzu eti sofraların baş tacı olmuştur.',
    },
    araYemek: {
      name: 'Kars Hangel (Yoğurtlu Mantı)',
      visualKey: 'manti_yogurt',
      description: 'El açması hamurun haşlanıp sarımsaklı yoğurt, kızgın pul biberli tereyağı ve kuru nane sosuyla taçlandırıldığı klasik yemek.',
      prepMinutes: 40,
      servings: '4 Kişilik',
      ingredients: ['3 su bardağı un', '1 adet yumurta', '1 su bardağı su', '200 g kıyma', '3 yemek kaşığı tereyağı', '1 kase sarımsaklı yoğurt', 'Pul biber, kuru nane'],
      steps: [
        'Un, yumurta, su ve tuzdan sertçe hamur yoğurup açın, kareler kesip kıymalı kapatarak tuzlu suda haşlayın.',
        'Üzerine sarımsaklı yoğurt, tereyağında kızdırılmış pul biber ve kuru nane gezdirip sıcak servis edin.'
      ],
      tip: 'Tereyağını yakmadan köpürttüğünüz anda pul biberi ekleyip ocaktan alın.',
      history: 'Kafkasya ve Kuzeydoğu Anadolu kültürlerinin buluştuğu Kars’ta "hangel" adı verilen hamur işi, sarımsaklı yoğurt ve tereyağıyla kuşaktan kuşağa aktarılır.',
    },
    salata: {
      name: 'Sumaklı Soğan & Söğüş Salata',
      visualKey: 'sumak_sogan_coban',
      description: 'Sumaklı mor soğan, iri doğranmış domates, salatalık ve yeşil biberle ferahlık katan salata.',
      prepMinutes: 10,
      servings: '4 Kişilik',
      ingredients: ['3 adet domates', '2 adet salatalık', '1 adet mor soğan', '2 adet yeşil biber', '1 tatlı kaşığı sumak', '2 yemek kaşığı zeytinyağı, limon'],
      steps: [
        'Domates ve salatalıkları iri dilimleyin, soğanı halka kesip sumakla ovun.',
        'Biber ve zeytinyağı-limon sosuyla harmanlayıp bakır kasede sunun.'
      ],
      tip: 'Tandır etinin yoğunluğunu sumaklı mor soğan çok iyi dengeler.',
      history: 'Anadolu sofralarında kebabın ve ızgaranın yanında hazmı kolaylaştırması için mor soğanın doğal sumakla ovulup taze tarla sebzeleriyle sunulması yüzlerce yıllık bir gelenektir.',
    },
    tatli: {
      name: 'Kars Fıstıklı İrmik Helvası & Kayısı',
      visualKey: 'irmik_kayisi',
      description: 'Tereyağında kavrulmuş fıstıklı irmik helvası ve yanında kaymaklı cevizli kayısı tatlısı.',
      prepMinutes: 30,
      servings: '6 Kişilik',
      ingredients: ['1,5 su bardağı irmik', '100 g tereyağı', '1,5 su bardağı süt', '1,5 su bardağı şeker', '8 adet kayısı, kaymak, ceviz ve Antep fıstığı'],
      steps: [
        'Tereyağında irmiği altın kahverengi olana kadar sabırla kavurup süt şerbetini dökerek demlendirin.',
        'Kaymak ve ceviz dolgulu yumuşak kayısılarla birlikte fıstık serperek servis edin.'
      ],
      tip: 'Kavurma aşamasında sürekli tahta kaşıkla çevirmek yanmasını önler.',
      history: 'Osmanlı’da hem sevinç hem anma günlerinin ortak tatlısı olan tereyağlı irmik helvası ile Anadolu’nun güneş kurusu kayısılarının kaymakla sunulduğu köklü bir tatlı geleneğidir.',
    },
  }),
  buildProvinceCuisine({
    plate: '44',
    province: 'Malatya',
    region: 'Doğu Anadolu',
    weight: 4,
    sofraTitle: 'Malatya Kayısı & Battalgazi Sofrası',
    anaYemek: {
      name: 'Malatya Kağıt Kebabı & Tandır',
      visualKey: 'cag_tandir_sis',
      description: 'Kuzu kol etinin tereyağı ve kekikle kendi buharında lokum gibi pişip sıcak lavaşla sunulduğu Malatya efsanesi.',
      prepMinutes: 85,
      servings: '4 Kişilik',
      ingredients: ['800 g kemiksiz kuzu kol', '2 yemek kaşığı tereyağı', '2 adet domates, 3 yeşil biber', '1 tatlı kaşığı kekik, tuz, karabiber', 'Lavaş ekmeği ve sumaklı soğan'],
      steps: [
        'Etleri tuz, karabiber, kekik ve tereyağıyla harmanlayın.',
        'Yağlı kağıt bohçasında 180°C fırında 70 dakika pişirin, son 10 dakika üstünü açıp kızartın.',
        'Lavaş üzerinde köz biber, domates ve sumaklı soğanla sıcak servis edin.'
      ],
      tip: 'Fırından çıkmadan önce üzerini açmak etin dışının nar gibi kızarmasını sağlar.',
      history: 'Battalgazi döneminden bu yana Malatya’nın tarihi fırınlarında kuzu kol etinin yağlı kağıda sarılarak kendi buharında pişirilmesiyle ortaya çıkmış tescilli bir kebaptır.',
    },
    araYemek: {
      name: 'Analı Kızlı (Sulu Bulgur Köftesi)',
      visualKey: 'sulu_kofte',
      description: 'Kıymalı içli köfte (analı) ve minik bulgur köftelerinin (kızlı) nohutlu salçalı suda piştiği Malatya klasiği.',
      prepMinutes: 55,
      servings: '6 Kişilik',
      ingredients: ['2 su bardağı ince bulgur', '300 g kıyma', '1 su bardağı haşlanmış nohut', '2 yemek kaşığı domates-biber salçası', '2 yemek kaşığı tereyağı', '1 limon, kuru nane'],
      steps: [
        'Kıymalı soğanlı iç harcı kavurup soğutun; bulgur ve yağsız kıymayla yoğurduğunuz hamurdan büyük içli köfteler (analı) ve küçük köfteler (kızlı) hazırlayın.',
        'Tencerede tereyağı ve salçayı kavurup sıcak su ve nohut ekleyin.',
        'Köfteleri ekleyip 20 dakika pişirin; limon dilimi ve kuru naneyle servis edin.'
      ],
      tip: 'Haşlama sırasında köftelerin dağılmaması için tencerenin altını orta kısıkta tutun.',
      history: 'Orta Asya’dan Anadolu’ya taşınan bulgur yoğurma geleneğinin Malatya’da düğün sofraları için büyük (analı) ve küçük (kızlı) köftelerle yorumlanmasıyla doğmuştur.',
    },
    salata: {
      name: 'Semizotlu, Turplu & Cevizli Malatya Salatası',
      visualKey: 'semizotu_otlu_peynir',
      description: 'Taze semizotu, beyaz peynir, ceviz, kırmızı turp dilimleri ve nar taneleriyle hazırlanan ferah salata.',
      prepMinutes: 10,
      servings: '4 Kişilik',
      ingredients: ['1 bağ semizotu', '80 g beyaz peynir', '1 adet kırmızı turp', '1/2 su bardağı ceviz', '2 yemek kaşığı nar tanesi, zeytinyağı, limon'],
      steps: [
        'Semizotu yapraklarını ayıklayın, turpları ince dilimleyin.',
        'Peynir, ceviz ve nar tanelerini ekleyip zeytinyağıyla harmanlayarak sunun.'
      ],
      tip: 'Peynir ve nar ekşiliği salataya dengeli bir tat verir.',
      history: 'Anadolu kırlarında kendiliğinden yetişen semizotunun ("pirpirim"), yöresel peynirler, ceviz ve nar taneleriyle harmanlandığı mevsimsel ve şifalı sofra geleneğine dayanır.',
    },
    tatli: {
      name: 'Cevizli Malatya Kayısı Tatlısı & İrmik Helvası',
      visualKey: 'irmik_kayisi',
      description: 'Şerbette yumuşatılıp kaymak ve cevizle doldurulan Malatya kayısılarının yanında fıstıklı irmik helvası.',
      prepMinutes: 30,
      servings: '6 Kişilik',
      ingredients: ['15 adet iri Malatya kayısısı', '1,5 su bardağı su, 3/4 su bardağı şeker', '100 g kaymak, 15 adet yarım ceviz', '1 su bardağı irmik, 60 g tereyağı, 1 su bardağı süt', 'Toz Antep fıstığı'],
      steps: [
        'Kayısıları şeker ve suda kısık ateşte 15 dakika yumuşatıp soğutun; ortalarını kaymak ve yarım cevizle doldurun.',
        'Ayrı tencerede tereyağında kavurduğunuz irmiği sütlü şerbetle demleyip fıstık serperek aynı tabakta sunun.'
      ],
      tip: 'Kayısıları dağıtmadan sadece yumuşayana kadar pişirmek şeklinin korunmasını sağlar.',
      history: 'Fırat havzasında antik çağlardan beri yetiştirilen Malatya kayısısının kaymak ve cevizle taçlandırılıp irmik helvasıyla sunulduğu coğrafi işaretli tatlıdır.',
    },
  }),
  buildProvinceCuisine({
    plate: '46',
    province: 'Kahramanmaraş',
    region: 'Akdeniz',
    weight: 3,
    sofraTitle: 'Kahramanmaraş Eli Böğründe & İrmik Sofrası',
    anaYemek: {
      name: 'Eli Böğründe (Fırın Tepsi Kebabı)',
      visualKey: 'tepsi_tava',
      description: 'Kuzu eti, domates, yeşil biber, sarımsak ve tereyağının bakır tepside yan yana dizilip fırınlandığı Maraş klasiği.',
      prepMinutes: 55,
      servings: '4-6 Kişilik',
      ingredients: ['700 g kuzu eti', '4 adet domates', '6 adet yeşil biber', '1 baş sarımsak', '2 yemek kaşığı tereyağı', '1 tatlı kaşığı Maraş pul biberi, kekik, tuz', 'Tırnak pide'],
      steps: [
        'Bakır tepsinin ortasına baharatlanmış etleri, etrafına iri domates dilimleri, yeşil biber ve sarımsakları yerleştirin.',
        'Üzerlerine tereyağı parçaları ve pul biber serpin.',
        '200°C fırında yaklaşık 45 dakika etler yumuşayana dek pişirip tırnak pideyle sunun.'
      ],
      tip: 'Malzemelerin yan yana pişip lezzetlerinin tepsi tabanında birleşmesi yemeğin sırrıdır.',
      history: 'Eski Maraş mahalle fırınlarında esnafın öğle yemeği için et, biber ve domatesi bakır tepsiye "yan yana / böğür böğüre" dizip pişirmesiyle adını almış asırlık yemektir.',
    },
    araYemek: {
      name: 'Maraş Ekşili Sulu Bulgur Köftesi',
      visualKey: 'sulu_kofte',
      description: 'Nohut ve salçalı et suyunda haşlanan bulgurlu Maraş köftesinin nane ve limonla sunumu.',
      prepMinutes: 40,
      servings: '4 Kişilik',
      ingredients: ['1,5 su bardağı ince bulgur', '200 g yağsız kıyma', '1 su bardağı haşlanmış nohut', '1 yemek kaşığı domates-biber salçası', '2 yemek kaşığı tereyağı', 'Kuru nane, limon'],
      steps: [
        'Bulgur ve kıymayı baharatlarla yoğurup yuvarlak köfteler yapın.',
        'Salçalı tereyağlı suda nohutları kaynatın, köfteleri bırakıp 15 dakika pişirerek nane ve limonla sunun.'
      ],
      tip: 'Suyuna yarım limon sıkmak Maraş usulü ekşiliği yakalar.',
      history: 'Kahramanmaraş’ın ekşi ve baharat dengesiyle öne çıkan köklü ev mutfağında, bulgur köftesinin limon ve naneli et suyunda pişirilmesiyle yaşatılır.',
    },
    salata: {
      name: 'Maraş Sumaklı Mor Soğan & Çoban Salata',
      visualKey: 'sumak_sogan_coban',
      description: 'Taze yeşil biber, salatalık, domates ve Maraş sumağıyla hazırlanan mor soğanlı salata.',
      prepMinutes: 10,
      servings: '4 Kişilik',
      ingredients: ['3 adet domates', '2 adet salatalık', '1 adet mor soğan', '2 adet sivri biber', '1 tatlı kaşığı sumak', '2 yemek kaşığı zeytinyağı, limon'],
      steps: [
        'Sebzeleri iri küpler halinde doğrayıp sumaklı mor soğan, zeytinyağı ve limon suyuyla karıştırın.'
      ],
      tip: 'Taze maydanoz yaprakları eklemek ferahlığı artırır.',
      history: 'Anadolu sofralarında kebabın ve ızgaranın yanında hazmı kolaylaştırması için mor soğanın doğal sumakla ovulup taze tarla sebzeleriyle sunulması yüzlerce yıllık bir gelenektir.',
    },
    tatli: {
      name: 'Fıstıklı İrmik Helvası & Kaymaklı Kayısı',
      visualKey: 'irmik_kayisi',
      description: 'Kavrulmuş tereyağlı Antep fıstıklı irmik helvası ve yanında kaymaklı cevizli kayısı tatlısı.',
      prepMinutes: 25,
      servings: '4 Kişilik',
      ingredients: ['1,5 su bardağı irmik', '100 g tereyağı', '1,5 su bardağı süt', '1,5 su bardağı şeker', '8 adet kayısı, kaymak, ceviz', 'Antep fıstığı'],
      steps: [
        'Süt ve şekeri ısıtıp eritin; tereyağında irmiği altın rengine dönene kadar kavurun.',
        'Sıcak süt şerbetini döküp demlendirin; fıstık serperek kaymaklı cevizli kayısılarla servis edin.'
      ],
      tip: 'Helvayı 5 dakika dinlendirip kaşıkla form verirseniz sunumu kusursuz olur.',
      history: 'Osmanlı’da hem sevinç hem anma günlerinin ortak tatlısı olan tereyağlı irmik helvası ile Anadolu’nun güneş kurusu kayısılarının kaymakla sunulduğu köklü bir tatlı geleneğidir.',
    },
  }),
  buildProvinceCuisine({
    plate: '47',
    province: 'Mardin',
    region: 'Güneydoğu Anadolu',
    weight: 4,
    sofraTitle: 'Mardin Taş Konak & Mezopotamya Sofrası',
    anaYemek: {
      name: 'Mardin Kuzu Güveci & Bademli İç Pilav',
      visualKey: 'guvec_pilav',
      description: 'Kuzu kuşbaşı ve sebzelerin toprak güveçte ağır ağır pişip bademli kuşüzümlü iç pilavla sunulduğu Mardin sofrası.',
      prepMinutes: 65,
      servings: '4-6 Kişilik',
      ingredients: ['600 g kuzu kuşbaşı', '2 adet patates, 2 domates, 2 biber', '1,5 su bardağı pirinç', '50 g badem, kuş üzümü', '2 yemek kaşığı tereyağı', 'Yenibahar, tarçın, karabiber'],
      steps: [
        'Toprak güveçte tereyağıyla etleri mühürleyin, doğranmış sebzeleri ekleyip kısık ateşte 45 dakika pişirin.',
        'Ayrı tavada badem ve kuş üzümünü kavurup pirinci et suyu ve yenibaharla demleyerek yan yana sunun.'
      ],
      tip: 'Yenibahar ve tarçın Mardin mutfağının imza baharat dengesidir.',
      history: 'Süryani, Arap ve Türk mutfaklarının Mezopotamya’daki binlerce yıllık etkileşiminden doğan; tarçın ve yenibaharın İpek Yolu ticaretiyle harmanlandığı konak yemeğidir.',
    },
    araYemek: {
      name: 'Mardin İkbebet (İçli Köfte) & Börek',
      visualKey: 'icli_kofte_borek',
      description: 'Mardin’in baharatlı cevizli içli köftesi (ikbebet) ve peynirli börek eşlikli ara sıcak tabağı.',
      prepMinutes: 55,
      servings: '4 Kişilik',
      ingredients: ['2 su bardağı ince bulgur', '1/2 su bardağı irmik', '350 g kıyma', '2 adet kuru soğan, ceviz', '1 yemek kaşığı kişniş ve yenibahar', 'Peynirli yufka böreği, yoğurt, limon'],
      steps: [
        'Soğan, ceviz ve kıymayı baharatlarla kavurup harcı soğutun.',
        'Bulguru ıslatıp irmikle yoğurun, incecik oyup içini doldurun ve kızartıp börek, limon ve yoğurtla sunun.'
      ],
      tip: 'Kişniş ve yenibahar Mardin içli köftesine benzersiz bir koku verir.',
      history: 'Mardin’in taş avlulu konaklarında "ikbebet" adıyla anılan kişnişli içli köfte ve börek, bayram ve düğün ikramlarının asırlık sembolüdür.',
    },
    salata: {
      name: 'Mardin Gavurdağı & Cevizli Bostana',
      visualKey: 'gavurdagi_bostana',
      description: 'Küp domates, salatalık, biber, taze nane, ceviz ve hakiki nar ekşisiyle hazırlanan Mezopotamya salatası.',
      prepMinutes: 10,
      servings: '4 Kişilik',
      ingredients: ['3 adet domates', '2 adet salatalık', '2 adet yeşil biber', '1/2 demet taze nane', '1/2 su bardağı ceviz', '2 yemek kaşığı nar ekşisi, zeytinyağı'],
      steps: [
        'Sebzeleri küçük küpler halinde doğrayın, naneyi ince kıyın.',
        'Nar ekşisi, zeytinyağı ve cevizle karıştırıp servis edin.'
      ],
      tip: 'İçine bir tutam kuru sumak serpmek lezzeti derinleştirir.',
      history: 'Toroslar ve Güneydoğu bahçelerinin taze sebzelerinin bıçakla minik küplere doğranıp odun ateşinde kaynatılan hakiki nar ekşisi ve cevizle harmanlandığı asırlık kebap eşlikçisidir.',
    },
    tatli: {
      name: 'Mardin Fıstıklı Burma Kadayıf & Baklava',
      visualKey: 'baklava_kadayif',
      description: 'Bol Antep fıstıklı çıtır burma kadayıf ve fıstıklı baklavanın taze kaymakla sunumu.',
      prepMinutes: 45,
      servings: '6-8 Kişilik',
      ingredients: ['400 g tel kadayıf ve baklavalık yufka', '250 g iç Antep fıstığı', '200 g tereyağı', '100 g kaymak', 'Şerbet: 2,5 su bardağı şeker, 2,5 su bardağı su'],
      steps: [
        'Kadayıfı fıstıkla burup tereyağlı bakır tepsiye dizin, 180°C fırında kızartıp soğuk şerbeti dökün.',
        'Kaymak ve demli çay eşliğinde servis edin.'
      ],
      tip: 'Taze boz fıstık kullanmak rengi ve aromayı öne çıkarır.',
      history: 'Osmanlı saray mutfağında şekillenen kırk kat ince yufkalı baklava ile tel kadayıf burma sanatı, Anadolu şehirlerinin bayram ve düğün ikramlarının asırlık simgesidir.',
    },
  }),
  buildProvinceCuisine({
    plate: '49',
    province: 'Muş',
    region: 'Doğu Anadolu',
    weight: 4,
    sofraTitle: 'Muş Ovası & Lale Sofrası',
    anaYemek: {
      name: 'Muş Kuzu Tandır & Şiş Kebabı',
      visualKey: 'cag_tandir_sis',
      description: 'Fırın tandırda ağır ağır pişmiş kuzu eti ve şiş kebabının sıcak lavaş ve sumaklı soğanla sunumu.',
      prepMinutes: 80,
      servings: '6 Kişilik',
      ingredients: ['800 g kuzu kol-kaburga eti', '1 yemek kaşığı tuz, kekik, karabiber', '2 adet lavaş ekmeği', 'Sumaklı mor soğan, köz domates ve yeşil biber'],
      steps: [
        'Kuzu etini baharatlayıp kapalı kapta 175°C fırında 65 dakika pişirin.',
        'Lavaş üzerinde köz sebzeler ve sumaklı soğan eşliğinde servis edin.'
      ],
      tip: 'Eti dinlendirerek dilimlemek suyunun içinde kalmasını sağlar.',
      history: 'Muş Ovası’nın bereketli yayla hayvancılığından beslenen tandır kebabı, taş ve toprak tandırlarda ağır ateşle yumuşatılan köklü bir Doğu Anadolu lezzetidir.',
    },
    araYemek: {
      name: 'Muş Nohutlu Sulu Bulgur Köftesi',
      visualKey: 'sulu_kofte',
      description: 'İnce bulgur ve yağsız kıymadan yapılan köftelerin nohutlu salçalı et suyunda piştiği meşhur Muş yemeği.',
      prepMinutes: 50,
      servings: '6 Kişilik',
      ingredients: ['400 g yağsız dana kıyma', '1,5 su bardağı ince bulgur', '1 su bardağı haşlanmış nohut', '2 yemek kaşığı tereyağı', '2 yemek kaşığı salça, kuru nane, limon'],
      steps: [
        'Kıyma ve bulguru tuz ve baharatlarla yoğurup ceviz büyüklüğünde yuvarlak köfteler yapın.',
        'Salçalı tereyağlı suda nohutlarla birlikte köfteleri yaklaşık 20 dakika pişirip limonla sunun.'
      ],
      tip: 'Köfteleri elinizi ıslatarak yuvarlamak çatlamasını önler.',
      history: 'Muş mutfağının imece usulü yoğrulan bulgurlu nohutlu sulu köftesi, uzun kış aylarında sıcak ve besleyici bir ana geçiş yemeği olarak geliştirilmiştir.',
    },
    salata: {
      name: 'Sumaklı Mor Soğan & Domates Salatası',
      visualKey: 'sumak_sogan_coban',
      description: 'Muş ovasının taze domatesi, salatalık, sumaklı mor soğan ve biberiyle yapılan sade salata.',
      prepMinutes: 10,
      servings: '4 Kişilik',
      ingredients: ['3 adet domates', '2 adet salatalık', '1 adet mor soğan', '2 adet yeşil biber', '1 tatlı kaşığı sumak', '2 yemek kaşığı zeytinyağı, limon'],
      steps: [
        'Domates, salatalık ve biberleri doğrayıp sumaklı mor soğan ve zeytinyağıyla harmanlayın.'
      ],
      tip: 'Soğanları sumakla hafifçe ovmak acılığını alır.',
      history: 'Anadolu sofralarında kebabın ve ızgaranın yanında hazmı kolaylaştırması için mor soğanın doğal sumakla ovulup taze tarla sebzeleriyle sunulması yüzlerce yıllık bir gelenektir.',
    },
    tatli: {
      name: 'Muş Kaymaklı İrmik Helvası & Kayısı',
      visualKey: 'irmik_kayisi',
      description: 'Fıstıklı tereyağlı irmik helvasının yanında kaymak ve ceviz dolgulu kayısı tatlısı.',
      prepMinutes: 25,
      servings: '6 Kişilik',
      ingredients: ['1,5 su bardağı irmik', '100 g tereyağı', '1,5 su bardağı süt', '1,5 su bardağı toz şeker', '8 adet kayısı, kaymak, ceviz ve Antep fıstığı'],
      steps: [
        'Tereyağında irmiği altın rengi alana dek kavurup sütlü şerbeti ekleyin.',
        'Kaymaklı cevizli kayısılarla aynı tabakta fıstık serperek servis edin.'
      ],
      tip: 'Ilık servis edildiğinde kıvamı tam olur.',
      history: 'Osmanlı’da hem sevinç hem anma günlerinin ortak tatlısı olan tereyağlı irmik helvası ile Anadolu’nun güneş kurusu kayısılarının kaymakla sunulduğu köklü bir tatlı geleneğidir.',
    },
  }),
  buildProvinceCuisine({
    plate: '56',
    province: 'Siirt',
    region: 'Güneydoğu Anadolu',
    weight: 4,
    sofraTitle: 'Siirt Bademli Pilav & Botan Sofrası',
    anaYemek: {
      name: 'Siirt Bademli Kuşüzümlü İç Pilav & Et Güveç',
      visualKey: 'guvec_pilav',
      description: 'Badem ve kuş üzümüyle harmanlanmış baharatlı Siirt iç pilavı ve toprak güveçte ağır pişmiş etli sebze yemeği.',
      prepMinutes: 75,
      servings: '6 Kişilik',
      ingredients: ['500 g kuzu kuşbaşı', '2 su bardağı baldo pirinç', '100 g kabuksuz badem', '2 yemek kaşığı kuş üzümü', '2 adet patates, domates, biber', '2 yemek kaşığı tereyağı', 'Yenibahar, tarçın, karabiber'],
      steps: [
        'Toprak güveçte etleri tereyağıyla mühürleyip doğranmış sebzelerle kısık ateşte 50 dakika pişirin.',
        'Ayrı tencerede tereyağında badem, kuş üzümü, pirinç ve yenibaharı kavurup et suyuyla demleyin.',
        'Bademli pilav ve sıcak güveci birlikte servis edin.'
      ],
      tip: 'Kabuksuz bademleri hafifçe pembeleştirmek pilavın kokusunu belirginleştirir.',
      history: 'Botan Vadisi’nin antik yerleşimlerinden beri düğün ve misafir sofralarının baş tacı olan; yenibaharlı bademli iç pilav ile güveç etini buluşturan Siirt geleneğidir.',
    },
    araYemek: {
      name: 'Siirt Kitel (İçli Köfte) & Peynirli Börek',
      visualKey: 'icli_kofte_borek',
      description: 'Kişnişli kıymalı bulgur köftesi (kitel) ve çıtır peynirli su böreği eşlikli ara sıcak.',
      prepMinutes: 50,
      servings: '4 Kişilik',
      ingredients: ['2 su bardağı köftelik bulgur', '300 g kıyma', '2 adet soğan', '1/2 demet maydanoz', '1 tatlı kaşığı kişniş ve karabiber', '3 adet yufka, 150 g beyaz peynir, yoğurt ve limon'],
      steps: [
        'Soğanlı kıymayı kavurup soğutun; bulguru yoğurarak harçla doldurup kızartın.',
        'Haşlanmış yufka arasına peynir ve maydanoz yerleştirerek tereyağlı su böreğini fırınlayın.',
        'Kitel ve sıcak peynirli böreği limon dilimleri ve yoğurt eşliğinde servis edin.'
      ],
      tip: 'İç harca ince kıyılmış maydanozu ocaktan aldıktan sonra ekleyin.',
      history: 'Siirt mutfağında "kitel" adıyla bilinen kişnişli bulgur köftesi ve peynirli börek, Dicle havzasının yüzlerce yıllık ev ustalığını yansıtır.',
    },
    salata: {
      name: 'Siirt Gavurdağı & Nar Ekşili Bostana',
      visualKey: 'gavurdagi_bostana',
      description: 'Siirt usulü küçük küp doğranmış domates, salatalık, biber, ceviz ve nar ekşisinin serinletici uyumu.',
      prepMinutes: 10,
      servings: '4 Kişilik',
      ingredients: ['3 adet domates', '2 adet salatalık', '2 adet yeşil biber', '1/2 su bardağı ceviz', '2 yemek kaşığı nar ekşisi ve zeytinyağı, sumak'],
      steps: [
        'Tüm sebzeleri ince küp doğrayıp sumak, zeytinyağı, ceviz ve nar ekşisiyle harmanlayın.'
      ],
      tip: 'Taze nane yaprakları bademli pilavın yanında ekstra ferahlık verir.',
      history: 'Toroslar ve Güneydoğu bahçelerinin taze sebzelerinin bıçakla minik küplere doğranıp odun ateşinde kaynatılan hakiki nar ekşisi ve cevizle harmanlandığı asırlık kebap eşlikçisidir.',
    },
    tatli: {
      name: 'Siirt Fıstıklı Burma Kadayıf & Baklava',
      visualKey: 'baklava_kadayif',
      description: 'Siirt ve Antep fıstığıyla sarılmış çıtır burma kadayıf ve baklava tepsisi.',
      prepMinutes: 40,
      servings: '6 Kişilik',
      ingredients: ['300 g tel kadayıf', '12 yaprak baklavalık yufka', '250 g iç fıstık', '180 g tereyağı', '100 g kaymak', 'Şerbet: 2,5 su bardağı şeker, 2 su bardağı su'],
      steps: [
        'Kadayıfları fıstıkla sıkı rulo sarıp fıstıklı baklava dilimleriyle birlikte tereyağlı fırında kızartın.',
        'Soğuk şerbeti döküp kaymak ve çay eşliğinde servis edin.'
      ],
      tip: 'Sıcak tatlıya soğuk şerbet dökmek çıtırlığı korur.',
      history: 'Siirt fıstığının bereketiyle öne çıkan yöre tatlıcılığı, tel kadayıf burmaları ve baklava dilimlerini kaymak eşliğinde bayram ikramına dönüştürmüştür.',
    },
  }),
  buildProvinceCuisine({
    plate: '58',
    province: 'Sivas',
    region: 'İç Anadolu',
    weight: 2,
    sofraTitle: 'Sivas Divriği & Köfte Sofrası',
    anaYemek: {
      name: 'Sivas Izgara Köftesi & Lavaş',
      visualKey: 'izgara_kofte',
      description: 'Sadece et ve tuzla yoğrulup dinlendirildikten sonra ızgarada pişirilen Sivas köftesinin köz biber ve sumaklı soğanla sunumu.',
      prepMinutes: 40,
      servings: '4 Kişilik',
      ingredients: ['650 g dana döş ve kuzu kaburga karışımı kıyma', '1 tatlı kaşığı tuz', '2 adet lavaş veya pide', 'Közlenmiş domates, yeşil biber, sumaklı mor soğan'],
      steps: [
        'Kıymayı sadece tuzla 10 dakika yoğurup 2 saat dinlendirin ve yassı köfteler şekillendirin.',
        'Döküm veya ızgarada her yüzünü sulu kalacak şekilde kızartın.',
        'Sıcak pide dilimleri, közlenmiş biber-domates ve sumaklı mor soğanla servis edin.'
      ],
      tip: 'Gerçek Sivas köftesine ekmek, soğan veya baharat girmez; etin kendi lezzeti konuşur.',
      history: 'Selçuklu’dan Osmanlı’ya önemli bir hayvancılık merkezi olan Sivas’ta, sadece et ve tuzla dinlendirilerek yapılan Sivas köftesi esnaf lokantalarıyla ün kazanmıştır.',
    },
    araYemek: {
      name: 'Sivas Hingeli (Yoğurtlu Büyük Mantı)',
      visualKey: 'manti_yogurt',
      description: 'El açması hamurların haşlanıp üzerine sarımsaklı yoğurt ve pul biberli tereyağı gezdirilen Sivas klasiği.',
      prepMinutes: 45,
      servings: '4 Kişilik',
      ingredients: ['3 su bardağı un', '1 adet yumurta', '1 su bardağı su', '200 g kıyma ve ince doğranmış soğan harcı', '2 yemek kaşığı tereyağı', '1 kase sarımsaklı yoğurt, pul biber, kuru nane'],
      steps: [
        'Hamuru açıp kareler kesin, harç koyup kapatarak tuzlu suda haşlayın.',
        'Sarımsaklı yoğurt, kızgın biberli tereyağı ve kuru nane sosuyla sıcak sunun.'
      ],
      tip: 'Kenarlarını iyi bastırın ki haşlarken açılmasın.',
      history: 'Orta Asya ve Kafkasya göçleriyle Sivas’a yerleşen el açması "hingel" geleneği, kıymalı hamurun sarımsaklı yoğurt ve tereyağıyla sunulmasına dayanır.',
    },
    salata: {
      name: 'Sivas Sumaklı Mor Soğan & Çoban Salata',
      visualKey: 'sumak_sogan_coban',
      description: 'Sumaklı piyazlık mor soğan, domates, salatalık ve yeşil biberle hazırlanan köfte eşlikçisi.',
      prepMinutes: 10,
      servings: '4 Kişilik',
      ingredients: ['3 adet domates', '2 adet salatalık', '1 adet mor soğan', '2 adet yeşil biber', '1 tatlı kaşığı sumak', '2 yemek kaşığı zeytinyağı, limon'],
      steps: [
        'Sebzeleri iri küp doğrayın, mor soğanı sumakla ovup zeytinyağı ve limonla karıştırın.'
      ],
      tip: 'Izgara köftenin yanında sumaklı mor soğan klasik tamamlayıcıdır.',
      history: 'Anadolu sofralarında kebabın ve ızgaranın yanında hazmı kolaylaştırması için mor soğanın doğal sumakla ovulup taze tarla sebzeleriyle sunulması yüzlerce yıllık bir gelenektir.',
    },
    tatli: {
      name: 'Sivas Fıstıklı İrmik Helvası & Kayısı',
      visualKey: 'irmik_kayisi',
      description: 'Tereyağında kavrulmuş Antep fıstıklı irmik helvası ve yanında kaymaklı cevizli kayısı tatlısı.',
      prepMinutes: 30,
      servings: '6 Kişilik',
      ingredients: ['1,5 su bardağı irmik', '100 g tereyağı', '1,5 su bardağı süt', '1,5 su bardağı şeker', '8 adet kayısı, kaymak, ceviz ve Antep fıstığı'],
      steps: [
        'Tereyağında irmiği altın rengi olana kadar kavurup süt şerbetiyle demlendirin.',
        'Kaymaklı cevizli kayısılarla birlikte fıstık serperek sunun.'
      ],
      tip: 'Kısık ateşte kavurmak helvanın rengini eşit tutar.',
      history: 'Osmanlı’da hem sevinç hem anma günlerinin ortak tatlısı olan tereyağlı irmik helvası ile Anadolu’nun güneş kurusu kayısılarının kaymakla sunulduğu köklü bir tatlı geleneğidir.',
    },
  }),
  buildProvinceCuisine({
    plate: '62',
    province: 'Tunceli',
    region: 'Doğu Anadolu',
    weight: 4,
    sofraTitle: 'Tunceli Munzur Vadisi Sofrası',
    anaYemek: {
      name: 'Tunceli Munzur Kuzu Güveci & Bademli Pilav',
      visualKey: 'guvec_pilav',
      description: 'Toprak güveçte sebzelerle ağır ateşte pişen kuzu eti ve yanında tereyağlı bademli iç pilav.',
      prepMinutes: 65,
      servings: '4-6 Kişilik',
      ingredients: ['600 g kuzu kuşbaşı', '2 adet patates, 2 domates, 2 yeşil biber', '1,5 su bardağı pirinç', '50 g badem, kuş üzümü', '3 yemek kaşığı tereyağı'],
      steps: [
        'Güveçte tereyağıyla etleri mühürleyin, sebzeleri ekleyip kısık ateşte 45 dakika pişirin.',
        'Bademli ve kuş üzümlü tereyağlı pilavı ayrı demleyip birlikte sıcak servis edin.'
      ],
      tip: 'Güveç pişerken içine bir dal taze kekik eklemek hoş bir aroma verir.',
      history: 'Munzur Dağları’nın berrak vadilerinde yetişen dağ kekiğiyle beslenen kuzu etinin toprak güveçte bademli pilavla ağır pişirildiği köklü Anadolu geleneğidir.',
    },
    araYemek: {
      name: 'Tunceli Yoğurtlu & Tereyağlı Hangel Mantı',
      visualKey: 'manti_yogurt',
      description: 'El açması mantının sarımsaklı yoğurt, kızgın pul biberli tereyağı ve kuru naneyle sunulduğu yumuşak ve doyurucu ara yemek.',
      prepMinutes: 35,
      servings: '4 Kişilik',
      ingredients: ['2,5 su bardağı un', '1 yumurta', '200 g kıyma', '1 kase sarımsaklı süzme yoğurt', '2 yemek kaşığı tereyağı, pul biber, kuru nane'],
      steps: [
        'Hamuru ince açıp kareler kesin ve kıymalı mantıları tuzlu suda haşlayın.',
        'Üzerine sarımsaklı yoğurt, kızdırılmış biberli tereyağı ve kuru nane gezdirip servis edin.'
      ],
      tip: 'Dağ sarımsağı kullanmak yoğurt sosunun kokusunu güçlendirir.',
      history: 'Tunceli mutfağında dağ sarımsağı ve yayla yoğurdunun el açması hamurla buluştuğu hangel mantısı, soğuk dağ kışlarının asırlık yemeğidir.',
    },
    salata: {
      name: 'Munzur Semizotu, Peynir & Ceviz Salatası',
      visualKey: 'semizotu_otlu_peynir',
      description: 'Tunceli’nin taze semizotu, köy peyniri, kırmızı turp, ceviz ve nar taneli ferah salatası.',
      prepMinutes: 10,
      servings: '4 Kişilik',
      ingredients: ['1 bağ semizotu', '80 g beyaz peynir', '1 adet kırmızı turp', '1/2 su bardağı ceviz', '2 yemek kaşığı nar tanesi, zeytinyağı, limon'],
      steps: [
        'Semizotunu yıkayıp turp dilimleri, ufalanmış peynir, ceviz ve nar taneleriyle harmanlayın.'
      ],
      tip: 'Zeytinyağı ve limonu servis anında gezdirin.',
      history: 'Anadolu kırlarında kendiliğinden yetişen semizotunun ("pirpirim"), yöresel peynirler, ceviz ve nar taneleriyle harmanlandığı mevsimsel ve şifalı sofra geleneğine dayanır.',
    },
    tatli: {
      name: 'Tunceli Fıstıklı İrmik Helvası & Kayısı',
      visualKey: 'irmik_kayisi',
      description: 'Tereyağlı fıstıklı irmik helvasının yanında kaymaklı cevizli kayısı sunumu.',
      prepMinutes: 25,
      servings: '4 Kişilik',
      ingredients: ['1,5 su bardağı irmik', '100 g tereyağı', '1,5 su bardağı süt', '1,5 su bardağı şeker', '8 adet kayısı, kaymak, ceviz ve Antep fıstığı'],
      steps: [
        'Tereyağında irmiği kokusu çıkana dek kavurup sütlü şerbeti dökerek demlendirin.',
        'Kaymaklı cevizli kayısılarla birlikte fıstık serperek servis edin.'
      ],
      tip: 'Sütlü şerbet helvanın yumuşak ve hafif olmasını sağlar.',
      history: 'Osmanlı’da hem sevinç hem anma günlerinin ortak tatlısı olan tereyağlı irmik helvası ile Anadolu’nun güneş kurusu kayısılarının kaymakla sunulduğu köklü bir tatlı geleneğidir.',
    },
  }),
  buildProvinceCuisine({
    plate: '63',
    province: 'Şanlıurfa',
    region: 'Güneydoğu Anadolu',
    weight: 4,
    sofraTitle: 'Şanlıurfa Balıklıgöl & Sıra Gecesi Sofrası',
    anaYemek: {
      name: 'Urfa Şiş & Tandır Kebabı',
      visualKey: 'cag_tandir_sis',
      description: 'Sıcak lavaş üzerinde Urfa usulü zırh şiş kebabı ve tandır etinin közlenmiş biber, domates ve sumaklı soğanla sunumu.',
      prepMinutes: 55,
      servings: '4-6 Kişilik',
      ingredients: ['700 g kuzu eti ve zırh kıyma', '1 yemek kaşığı Urfa isotu, tuz', '2 adet sıcak lavaş', 'Köz domates, yeşil biber, sumaklı mor soğan'],
      steps: [
        'Eti ve kıymayı tuz-isotla dinlendirip şişlere geçirin ve harlı ısıda nar gibi pişirin.',
        'Sıcak lavaş üzerine etleri alıp közlenmiş domates, biber ve sumaklı mor soğanla servis edin.'
      ],
      tip: 'Hakiki siyah Urfa isotu acıdan çok tütsülü tatlı bir aroma verir.',
      history: 'Şanlıurfa’nın taş ocaklarında zırh kıyma ve şiş etinin siyah Urfa isotuyla buluşup sıcak lavaşla sunulduğu köklü Mezopotamya kebap geleneğidir.',
    },
    araYemek: {
      name: 'Şanlıurfa Usulü Çiğ Köfte & Tahinli Humus',
      visualKey: 'cigkofte_humus',
      description: 'İnce bulgur, siyah Urfa isotu ve buz ile yoğrulan çiğ köfte ile tahinli humusun bakır tepsi sunumu.',
      prepMinutes: 40,
      servings: '6 Kişilik',
      ingredients: ['3 su bardağı ince bulgur', '4 yemek kaşığı siyah Urfa isotu', '2 yemek kaşığı biber salçası', '1 adet kuru soğan, 3 diş sarımsak', '1 kase tahinli humus', 'Taze marul, taze soğan, limon'],
      steps: [
        'İsotu az sıcak suyla demleyin; bulgur, rendelenmiş soğan, sarımsak ve salçayı tepside 25 dakika yoğurun.',
        'El sıkımı şekil verip bakır tepside tahinli humus, marul, taze soğan ve limonla sunun.'
      ],
      tip: 'Yoğurma tepsisinin tırtıklı olması bulgurun daha hızlı ezilmesini sağlar.',
      history: 'Rivayete göre Hz. İbrahim döneminde yakacak odunun yasaklanmasıyla bulgur ve isotun taş dibekte dövülüp pişirilmeden yoğrulmasıyla doğan Urfa sıra gecesi klasiğidir.',
    },
    salata: {
      name: 'Urfa Bostana & Gavurdağı Salatası',
      visualKey: 'gavurdagi_bostana',
      description: 'İncecik doğranmış domates, salatalık, yeşil biber, ceviz ve nar ekşisiyle kaşık kaşık yenilen Urfa klasiği.',
      prepMinutes: 12,
      servings: '4 Kişilik',
      ingredients: ['4 adet domates', '2 adet salatalık', '2 adet yeşil biber', '1/2 su bardağı ceviz', '3 yemek kaşığı nar ekşisi', '2 yemek kaşığı zeytinyağı, sumak, isot'],
      steps: [
        'Tüm sebzeleri çok ince küp doğrayıp derin kaseye alın.',
        'Nar ekşisi, zeytinyağı, sumak ve bir tutam isotla karıştırıp üzerine ceviz serperek sunun.'
      ],
      tip: 'Bostanayı kaşıkla suyuna banarak yemek Urfa geleneğidir.',
      history: 'Urfa sofralarında kebabın yanında kaşıkla yenilen ince doğranmış nar ekşili bostana, kentin yaz sıcağını dengelemek için geliştirdiği tarihi salatasıdır.',
    },
    tatli: {
      name: 'Şanlıurfa Kaymaklı Fıstıklı Künefe',
      visualKey: 'kunefe_tepsi',
      description: 'Bakır tavada çıtır tel kadayıf ve uzayan künefe peyniri üzerinde bol Antep fıstığı ve taze kaymak.',
      prepMinutes: 30,
      servings: '6 Kişilik',
      ingredients: ['350 g tel kadayıf', '200 g tuzsuz künefe peyniri', '120 g tereyağı', '100 g taze kaymak', '1/2 su bardağı Antep fıstığı', 'Şerbet: 2 su bardağı şeker, 1,5 su bardağı su'],
      steps: [
        'Şerbeti kaynatıp ılık tutun.',
        'Tereyağlı kadayıf arasına peynir koyup bakır tavada kızartın ve ılık şerbeti döküp kaymak ile fıstıkla servis edin.'
      ],
      tip: 'Sıcak künefeye taze kaymak eklemek şerbetin tatlılığını dengeler.',
      history: 'Doğu Akdeniz ve Levant şehirlerinin bakır tepsi ve tel kadayıf ustalığından doğan künefe, tuzsuz taze peynirin şerbetle buluştuğu yüzlerce yıllık bir tatlı mirasıdır.',
    },
  }),
  buildProvinceCuisine({
    plate: '65',
    province: 'Van',
    region: 'Doğu Anadolu',
    weight: 4,
    sofraTitle: 'Van Gölü & Akdamar Sofrası',
    anaYemek: {
      name: 'Van Kuzu Tandır & Şiş Kebabı',
      visualKey: 'cag_tandir_sis',
      description: 'Tandırda ağır ağır pişirilip tel tel ayrılan Van usulü kuzu tandır ve şiş kebabının lavaşla sunumu.',
      prepMinutes: 85,
      servings: '6 Kişilik',
      ingredients: ['900 g kuzu kol-kaburga eti', '1 yemek kaşığı tuz, dağ kekiği, karabiber', '2 adet lavaş ekmeği', 'Sumaklı mor soğan, köz domates ve biber'],
      steps: [
        'Eti tuz ve kekikle ovup kapalı güveç veya tepside 175°C fırında 75 dakika pişirin.',
        'Lavaş üzerinde köz biber, domates ve sumaklı soğan eşliğinde servis edin.'
      ],
      tip: 'Pişen etin kendi suyunu lavaşın üzerine gezdirmek tandır aromasını artırır.',
      history: 'Urartulardan bu yana Van Gölü çevresinde kurulan tandır kültürünün devamı olarak kuzu etinin toprak tandırlarda ağır pişirilmesiyle günümüze ulaşmıştır.',
    },
    araYemek: {
      name: 'Van Yoğurtlu Mantı (Hangel)',
      visualKey: 'manti_yogurt',
      description: 'El açması mantının sarımsaklı süzme yoğurt, kızgın tereyağı ve kuru naneyle sunulduğu efsane Van lezzeti.',
      prepMinutes: 40,
      servings: '4 Kişilik',
      ingredients: ['3 su bardağı un', '1 yumurta', '200 g kıyma', '1 kase sarımsaklı süzme yoğurt', '2 yemek kaşığı tereyağı, pul biber, kuru nane'],
      steps: [
        'Mantı hamurunu ince açıp kıymalı kapatarak tuzlu suda haşlayın.',
        'Sıcak kasede üzerine sarımsaklı yoğurt, pul biberli tereyağı ve kuru nane gezdirip servis edin.'
      ],
      tip: 'Kuru naneyi hafifçe elinizde ufalayarak serpmek kokusunu açar.',
      history: 'Orta Asya Türk mutfağının "mantu" hamurunun Anadolu’da küçülüp bohçalanarak sarımsaklı yoğurt ve biberli tereyağıyla taçlandırıldığı bin yıllık ortak mutfak mirasıdır.',
    },
    salata: {
      name: 'Van Otlu Peynirli Semizotu & Nar Salatası',
      visualKey: 'semizotu_otlu_peynir',
      description: 'Meşhur Van otlu peyniri, semizotu, kırmızı turp dilimleri, ceviz ve nar taneleriyle yapılan özgün salata.',
      prepMinutes: 10,
      servings: '4 Kişilik',
      ingredients: ['80 g Van otlu peyniri', '1 bağ semizotu', '1 adet kırmızı turp', '1/2 su bardağı ceviz', '2 yemek kaşığı nar tanesi, zeytinyağı'],
      steps: [
        'Semizotu ve ince dilimlenmiş kırmızı turpu kaseye alın.',
        'Üzerine ufalanmış Van otlu peyniri, ceviz ve nar taneleri ekleyip zeytinyağıyla sunun.'
      ],
      tip: 'Otlu peynir yeterince tuzlu olduğu için ekstra tuz kullanmayın.',
      history: 'Van yaylalarından toplanan 20’yi aşkın şifalı dağ otunun toprak küplerde olgunlaştırılmasıyla elde edilen asırlık Van otlu peyniri geleneğine dayanır.',
    },
    tatli: {
      name: 'Van Kaymaklı İrmik Helvası & Kayısı',
      visualKey: 'irmik_kayisi',
      description: 'Fıstıklı tereyağlı irmik helvası ve yanında kaymak dolgulu cevizli kayısı tatlısı.',
      prepMinutes: 30,
      servings: '6 Kişilik',
      ingredients: ['1,5 su bardağı irmik', '100 g tereyağı', '1,5 su bardağı süt', '1,5 su bardağı şeker', '8 adet kayısı, kaymak, ceviz ve Antep fıstığı'],
      steps: [
        'Tereyağında irmiği altın sarısı olana dek kavurup süt şerbetiyle demlendirin.',
        'Kaymak ve ceviz dolgulu yumuşak kayısılarla aynı tabakta fıstık serperek sunun.'
      ],
      tip: 'Sütlü şerbeti sıcakken azar azar ekleyin.',
      history: 'Osmanlı’da hem sevinç hem anma günlerinin ortak tatlısı olan tereyağlı irmik helvası ile Anadolu’nun güneş kurusu kayısılarının kaymakla sunulduğu köklü bir tatlı geleneğidir.',
    },
  }),
  buildProvinceCuisine({
    plate: '69',
    province: 'Bayburt',
    region: 'Karadeniz',
    weight: 3,
    sofraTitle: 'Bayburt Çoruh & Baksı Sofrası',
    anaYemek: {
      name: 'Bayburt Güveçte Et & Bademli Pilav',
      visualKey: 'guvec_pilav',
      description: 'Toprak güveçte sebzelerle ağır pişmiş kuzu kavurma ve yanında tereyağlı bademli iç pilav.',
      prepMinutes: 65,
      servings: '4-6 Kişilik',
      ingredients: ['600 g kuzu kavurma', '2 adet patates, 2 domates, 2 biber', '1,5 su bardağı pirinç', '50 g badem, kuş üzümü', '2 yemek kaşığı tereyağı'],
      steps: [
        'Güveçte et ve sebzeleri tereyağıyla kısık ateşte 45 dakika pişirin.',
        'Bademli ve kuş üzümlü tereyağlı pilavı demleyip güveçle birlikte servis edin.'
      ],
      tip: 'Güveçte sebze suları eti pamuk gibi yumuşatır.',
      history: 'Çoruh boylarındaki tarihi Bayburt konaklarında güveçte ağır pişirilen kuzu eti ve bademli pilav, Dede Korkut coğrafyasının köklü misafir sofrası geleneğidir.',
    },
    araYemek: {
      name: 'Bayburt Usulü Yoğurtlu Mantı',
      visualKey: 'manti_yogurt',
      description: 'Sarımsaklı yoğurt ve pul biberli tereyağı sosuyla hazırlanan geleneksel Bayburt hamur yemeği.',
      prepMinutes: 40,
      servings: '4 Kişilik',
      ingredients: ['2,5 su bardağı un', '1 yumurta', '200 g kıyma', '1 kase sarımsaklı süzme yoğurt', '2 yemek kaşığı tereyağı, pul biber, kuru nane'],
      steps: [
        'Kıymalı mantıları haşlayıp kaseye alın.',
        'Üzerine sarımsaklı yoğurt, kızgın tereyağı ve kuru nane gezdirip sıcak sunun.'
      ],
      tip: 'Mantıyı haşladıktan sonra süzüp sıcak tutun.',
      history: 'Bayburt köylerinde kış hazırlığı olarak açılan hamurların haşlanıp sarımsaklı yayla yoğurdu ve tereyağıyla buluştuğu geleneksel lezzettir.',
    },
    salata: {
      name: 'Çökelekli Semizotu, Turp & Ceviz Salatası',
      visualKey: 'semizotu_otlu_peynir',
      description: 'Taze semizotu, Bayburt çökeleği, kırmızı turp, ceviz ve nar taneli pratik salata.',
      prepMinutes: 10,
      servings: '4 Kişilik',
      ingredients: ['1 bağ semizotu', '80 g çökelek veya beyaz peynir', '1 adet kırmızı turp', '1/2 su bardağı ceviz', '2 yemek kaşığı nar tanesi, zeytinyağı'],
      steps: [
        'Semizotu ve ince dilimlenmiş turpu peynir, ceviz ve nar taneleriyle harmanlayın.'
      ],
      tip: 'Zeytinyağı ve limonu servis öncesi ekleyin.',
      history: 'Anadolu kırlarında kendiliğinden yetişen semizotunun ("pirpirim"), yöresel peynirler, ceviz ve nar taneleriyle harmanlandığı mevsimsel ve şifalı sofra geleneğine dayanır.',
    },
    tatli: {
      name: 'Bayburt Fındıklı Fırın Sütlaç',
      visualKey: 'firin_sutlac',
      description: 'Toprak güveçlerde üzeri kızartılmış fındıklı geleneksel sütlaç.',
      prepMinutes: 40,
      servings: '6 Kişilik',
      ingredients: ['1 litre tam yağlı süt', '1 çay bardağı pirinç', '1 su bardağı toz şeker', '1 yemek kaşığı nişasta', '1/2 su bardağı kavrulmuş fındık'],
      steps: [
        'Pirinçleri haşlayıp süt ve şekerle koyulaştırın, nişastayla bağlayın.',
        'Güveçlere paylaştırıp 220°C fırında üzerini kızartarak fındıkla servis edin.'
      ],
      tip: 'Güveçleri su dolu tepside fırınlamak kıvamını korur.',
      history: 'Osmanlı mutfak defterlerinde "sütlü aş" olarak geçen pirinçli süt tatlısının, Karadeniz yayla sütü ve kavrulmuş fındıkla toprak güveçte fırınlanarak günümüze ulaşmış halidir.',
    },
  }),
  buildProvinceCuisine({
    plate: '72',
    province: 'Batman',
    region: 'Güneydoğu Anadolu',
    weight: 4,
    sofraTitle: 'Batman Hasankeyf & Dicle Sofrası',
    anaYemek: {
      name: 'Batman Güveçte Kuzu & Bademli İç Pilav',
      visualKey: 'guvec_pilav',
      description: 'Toprak güveçte ağır pişmiş sebzeli kuzu eti ve yanında baharatlı bademli iç pilav.',
      prepMinutes: 85,
      servings: '6 Kişilik',
      ingredients: ['700 g kuzu kuşbaşı', '2 adet patates, 2 domates, 2 biber', '1,5 su bardağı pirinç', '50 g badem, kuş üzümü', '2 yemek kaşığı tereyağı', 'Yenibahar, karabiber, tuz'],
      steps: [
        'Güveçte et ve sebzeleri tereyağıyla 60 dakika pişirin.',
        'Badem ve kuş üzümlü pilavı et suyuyla demleyip güveçle yan yana sunun.'
      ],
      tip: 'İç pilavdaki yenibahar et yemeğine çok yakışır.',
      history: 'Hasankeyf ve Dicle kıyısındaki binlerce yıllık yerleşim geleneğinden süzülen toprak güveçte kuzu ve yenibaharlı iç pilav, bölgenin en özel davet yemeğidir.',
    },
    araYemek: {
      name: 'Batman İçli Köfte & Peynirli Börek',
      visualKey: 'icli_kofte_borek',
      description: 'Sumaklı kıymalı içli köfte ile peynirli böreğin yoğurt ve limon eşliğinde ara sıcak sunumu.',
      prepMinutes: 45,
      servings: '4 Kişilik',
      ingredients: ['2 su bardağı ince bulgur', '250 g kıyma, 2 soğan', '1 tatlı kaşığı sumak, pul biber', '3 adet yufka, 150 g beyaz peynir, maydanoz, yoğurt ve limon'],
      steps: [
        'Soğanlı kıymalı harcı bulgur kabuğuna doldurup kızartın.',
        'Fırınlanmış peynirli börek, limon ve yoğurtla birlikte sıcak servis edin.'
      ],
      tip: 'Sıcakken üzerine birkaç damla limon sıkmak lezzetini açar.',
      history: 'Batman ve çevresindeki baharatlı bulgur köftesi ile fırınlanmış peynirli börek, Güneydoğu sofralarının köklü ikram kültürünü yansıtır.',
    },
    salata: {
      name: 'Sumaklı Dicle Bostanası & Gavurdağı',
      visualKey: 'gavurdagi_bostana',
      description: 'İnce kıyılmış domates, salatalık, biber, ceviz ve nar ekşisiyle ferahlatan Güneydoğu salatası.',
      prepMinutes: 10,
      servings: '4 Kişilik',
      ingredients: ['3 adet domates', '2 adet salatalık', '2 adet yeşil biber', '1/2 su bardağı ceviz', '2 yemek kaşığı nar ekşisi, zeytinyağı, sumak'],
      steps: [
        'Tüm malzemeyi ince küp doğrayıp nar ekşisi, ceviz ve zeytinyağıyla harmanlayın.'
      ],
      tip: 'Soğuk servis edildiğinde daha ferah olur.',
      history: 'Toroslar ve Güneydoğu bahçelerinin taze sebzelerinin bıçakla minik küplere doğranıp odun ateşinde kaynatılan hakiki nar ekşisi ve cevizle harmanlandığı asırlık kebap eşlikçisidir.',
    },
    tatli: {
      name: 'Hasankeyf Fıstıklı Baklava & Burma Kadayıf',
      visualKey: 'baklava_kadayif',
      description: 'Antep fıstıklı çıtır burma kadayıf ve baklava dilimlerinin kaymak ve çay eşliğinde sunumu.',
      prepMinutes: 40,
      servings: '6 Kişilik',
      ingredients: ['400 g tel kadayıf ve baklavalık yufka', '250 g Antep fıstığı', '150 g tereyağı', '100 g kaymak', 'Şerbet: 2,5 su bardağı şeker, 2 su bardağı su'],
      steps: [
        'Tereyağlı tepside fıstıklı kadayıf ve baklavayı 180°C’de kızartıp soğuk şerbeti dökün.',
        'Kaymak eşliğinde servis edin.'
      ],
      tip: 'Ilık servis etmek tadını zirveye taşır.',
      history: 'Osmanlı saray mutfağında şekillenen kırk kat ince yufkalı baklava ile tel kadayıf burma sanatı, Anadolu şehirlerinin bayram ve düğün ikramlarının asırlık simgesidir.',
    },
  }),
  buildProvinceCuisine({
    plate: '73',
    province: 'Şırnak',
    region: 'Güneydoğu Anadolu',
    weight: 4,
    sofraTitle: 'Şırnak Cudi & Botan Sofrası',
    anaYemek: {
      name: 'Şırnak Fırın Tepsi Kebabı',
      visualKey: 'tepsi_tava',
      description: 'Baharatlı kuzu kıyması, domates, yeşil biber ve sarımsağın bakır tepside fırınlanıp tırnak pideyle sunulduğu yemek.',
      prepMinutes: 50,
      servings: '4-6 Kişilik',
      ingredients: ['700 g zırh kuzu kıyma', '3 adet domates, 4 yeşil biber', '4 diş sarımsak', '1 yemek kaşığı biber salçası', '2 yemek kaşığı tereyağı', 'Tırnak pide, sumak, karabiber'],
      steps: [
        'Kıymayı baharatlarla yoğurup bakır tepsiye yayın; üzerini domates, biber ve sarımsakla süsleyin.',
        '200°C fırında 35 dakika pişirip sıcak tırnak pideyle servis edin.'
      ],
      tip: 'Salçalı az su gezdirmek tepsinin dibinin yumuşak soslu olmasını sağlar.',
      history: 'Cudi ve Botan vadilerinin kadim taş fırınlarında zırh kıyma ve yaz sebzelerinin bakır tepside pişirilmesiyle gelişmiş geleneksel Şırnak yemeğidir.',
    },
    araYemek: {
      name: 'Şırnak Kutlık (İçli Köfte) & Su Böreği',
      visualKey: 'icli_kofte_borek',
      description: 'İnce bulgur harcının içine cevizli ve baharatlı kıyma yerleştirilip kızartılan kutlık ile peynirli su böreği.',
      prepMinutes: 60,
      servings: '4-6 Kişilik',
      ingredients: ['2 su bardağı ince bulgur', '350 g kıyma', '2 adet soğan, 1/2 su bardağı ceviz', '1 yemek kaşığı biber salçası, sumak', '3 adet yufka, 150 g beyaz peynir, maydanoz, yoğurt ve limon'],
      steps: [
        'Soğanlı kıymayı kavurup ceviz ve baharatlarla soğutun; bulguru yoğurup oyarak harcı doldurun ve kızartın.',
        'Peynirli su böreği, limon ve yoğurtla birlikte servis edin.'
      ],
      tip: 'İç harca sumak eklemek Şırnak usulünün imza dokunuşudur.',
      history: 'Şırnak’ta "kutlık" olarak adlandırılan sumaklı cevizli içli köfte, Mezopotamya’nın asırlık bulgur işleme sanatının bir parçasıdır.',
    },
    salata: {
      name: 'Cudi Sumaklı Mor Soğan & Çoban Salata',
      visualKey: 'sumak_sogan_coban',
      description: 'Sumaklı mor soğan, domates, salatalık ve yeşil biberle hazırlanan canlı sofra salatası.',
      prepMinutes: 10,
      servings: '4 Kişilik',
      ingredients: ['3 adet domates', '2 adet salatalık', '1 adet mor soğan', '2 adet yeşil biber', '1 tatlı kaşığı sumak', '2 yemek kaşığı zeytinyağı, limon'],
      steps: [
        'Sebzeleri doğrayıp sumaklı mor soğan, zeytinyağı ve limonla karıştırın.'
      ],
      tip: 'Taze maydanoz yaprakları aromayı artırır.',
      history: 'Anadolu sofralarında kebabın ve ızgaranın yanında hazmı kolaylaştırması için mor soğanın doğal sumakla ovulup taze tarla sebzeleriyle sunulması yüzlerce yıllık bir gelenektir.',
    },
    tatli: {
      name: 'Şırnak Fıstıklı İrmik Helvası & Kayısı',
      visualKey: 'irmik_kayisi',
      description: 'Fıstıklı tereyağlı irmik helvasının yanında kaymaklı cevizli kayısı tatlısı.',
      prepMinutes: 25,
      servings: '4 Kişilik',
      ingredients: ['1,5 su bardağı irmik', '100 g tereyağı', '1,5 su bardağı süt', '1,5 su bardağı şeker', '8 adet kayısı, kaymak, ceviz ve Antep fıstığı'],
      steps: [
        'Tereyağında irmiği altın rengi olana kadar kavurup süt şerbetini dökün.',
        'Kaymaklı cevizli kayısılarla aynı tabakta fıstık serperek sunun.'
      ],
      tip: 'Ilık servis edildiğinde irmik helvası ağızda dağılır.',
      history: 'Osmanlı’da hem sevinç hem anma günlerinin ortak tatlısı olan tereyağlı irmik helvası ile Anadolu’nun güneş kurusu kayısılarının kaymakla sunulduğu köklü bir tatlı geleneğidir.',
    },
  }),
  buildProvinceCuisine({
    plate: '75',
    province: 'Ardahan',
    region: 'Doğu Anadolu',
    weight: 4,
    sofraTitle: 'Ardahan Çıldır & Yayla Sofrası',
    anaYemek: {
      name: 'Ardahan Lavaşta Tandır & Şiş Kebabı',
      visualKey: 'cag_tandir_sis',
      description: 'Tandırda ağır ağır pişmiş kuzu etinin sıcak lavaş üzerinde sumaklı soğan ve köz sebzelerle sunulduğu yöresel şölen.',
      prepMinutes: 75,
      servings: '4-6 Kişilik',
      ingredients: ['800 g kuzu kol-kaburga eti', '1 yemek kaşığı tuz, kekik, karabiber', '2 adet lavaş ekmeği', 'Sumaklı mor soğan, köz domates ve biber'],
      steps: [
        'Kuzu etini baharatlayıp 175°C fırında kendi suyunda 65 dakika pişirin.',
        'Sıcak lavaş üzerinde köz biber, domates ve sumaklı soğanla servis edin.'
      ],
      tip: 'Pişirme suyunu lavaşı yumuşatmak için değerlendirin.',
      history: 'Çıldır ve Ardahan yaylalarının yüksek rakımlı meralarında yetişen etlerin tandır ateşinde ağır pişirilip sıcak lavaşla sunulduğu Serhat mutfağı mirasıdır.',
    },
    araYemek: {
      name: 'Ardahan Yoğurtlu Hangel (Mantı)',
      visualKey: 'manti_yogurt',
      description: 'El açması hamurların haşlanıp sarımsaklı yoğurt, pul biberli tereyağı ve kuru naneyle sunulduğu geleneksel lezzet.',
      prepMinutes: 40,
      servings: '4 Kişilik',
      ingredients: ['3 su bardağı un', '1 adet yumurta', '200 g kıyma', '1 kase sarımsaklı süzme yoğurt', '3 yemek kaşığı tereyağı, pul biber, kuru nane'],
      steps: [
        'Hamuru açıp kareler kesin ve kıymalı mantıları tuzlu suda haşlayın.',
        'Üzerine sarımsaklı yoğurt, biberli tereyağı ve kuru nane gezdirip sıcak sunun.'
      ],
      tip: 'Tereyağını kızdırıp hemen ocaktan alın ki pul biber yanmasın.',
      history: 'Ardahan’ın sert kış aylarında sofraları ısıtan el açması hangel mantısı, Kafkas ve Anadolu mutfak kültürlerinin ortak mirasıdır.',
    },
    salata: {
      name: 'Yayla Peynirli Semizotu, Turp & Ceviz Salatası',
      visualKey: 'semizotu_otlu_peynir',
      description: 'Taze semizotu, Ardahan peyniri, kırmızı turp dilimleri, ceviz ve nar taneli yayla salatası.',
      prepMinutes: 10,
      servings: '4 Kişilik',
      ingredients: ['80 g beyaz yayla peyniri', '1 bağ semizotu', '1 adet kırmızı turp', '1/2 su bardağı ceviz', '2 yemek kaşığı nar tanesi, zeytinyağı'],
      steps: [
        'Semizotu ve ince dilimlenmiş kırmızı turpu peynir, ceviz ve nar taneleriyle harmanlayın.'
      ],
      tip: 'İçine iri kırılmış ceviz çok yakışır.',
      history: 'Anadolu kırlarında kendiliğinden yetişen semizotunun ("pirpirim"), yöresel peynirler, ceviz ve nar taneleriyle harmanlandığı mevsimsel ve şifalı sofra geleneğine dayanır.',
    },
    tatli: {
      name: 'Ardahan Kaymaklı İrmik Helvası & Kayısı',
      visualKey: 'irmik_kayisi',
      description: 'Tereyağında kavrulmuş Antep fıstıklı irmik helvasının yanında kaymaklı cevizli kayısı tatlısı.',
      prepMinutes: 25,
      servings: '4 Kişilik',
      ingredients: ['1,5 su bardağı irmik', '100 g tereyağı', '1,5 su bardağı süt', '1,5 su bardağı şeker', '8 adet kayısı, kaymak, ceviz ve Antep fıstığı'],
      steps: [
        'Tereyağında irmiği kavurup sütlü şerbetle demlendirin; kaymaklı cevizli kayısılarla fıstık serperek sunun.'
      ],
      tip: 'Sütlü şerbet helvanın dokusunu yumuşatır.',
      history: 'Osmanlı’da hem sevinç hem anma günlerinin ortak tatlısı olan tereyağlı irmik helvası ile Anadolu’nun güneş kurusu kayısılarının kaymakla sunulduğu köklü bir tatlı geleneğidir.',
    },
  }),
  buildProvinceCuisine({
    plate: '76',
    province: 'Iğdır',
    region: 'Doğu Anadolu',
    weight: 4,
    sofraTitle: 'Iğdır Aras Vadisi & Kayısı Sofrası',
    anaYemek: {
      name: 'Iğdır Patlıcan Beğendili Kuzu Kebabı',
      visualKey: 'patlican_kebap',
      description: 'Köz patlıcan ve sarımsaklı süzme yoğurt yatağı üzerinde tereyağlı baharatlı kuzu kuşbaşı sunumu.',
      prepMinutes: 50,
      servings: '4-6 Kişilik',
      ingredients: ['600 g kuzu kuşbaşı', '4 adet kemer patlıcan', '1 kase süzme yoğurt', '2 diş sarımsak', '2 yemek kaşığı tereyağı', 'Pul biber, tuz, maydanoz'],
      steps: [
        'Patlıcanları közleyip kabuklarını soyun, ince kıyıp sarımsaklı süzme yoğurtla bakır tabağa yayın.',
        'Kuzu etini tereyağı ve pul biberle kavurup patlıcan yatağının üzerine yerleştirin.'
      ],
      tip: 'Ayran eşliğinde sıcak servis edilmesi gelenektir.',
      history: 'Aras Vadisi’nin verimli topraklarında yetişen sebzelerle harmanlanan köz patlıcan ve kuzu eti, Iğdır’ın köklü konukseverlik mutfağını temsil eder.',
    },
    araYemek: {
      name: 'Iğdır Bozbaş (Nohutlu Sulu Taş Köfte)',
      visualKey: 'sulu_kofte',
      description: 'Nohutlu, salçalı ve tereyağlı et suyunda haşlanan yumuşacık Iğdır köftesi.',
      prepMinutes: 45,
      servings: '4-6 Kişilik',
      ingredients: ['400 g yağsız dana kıyma', '1/2 su bardağı ince bulgur veya pirinç', '1 su bardağı haşlanmış nohut', '1,5 yemek kaşığı domates salçası', '2 yemek kaşığı tereyağı', 'Kuru nane, limon'],
      steps: [
        'Kıyma, bulgur ve tuzu iyice yoğurup yuvarlak köfteler yapın.',
        'Salçalı soğanlı et suyunda nohutlarla birlikte köfteleri 25 dakika pişirin; nane ve limonla sunun.'
      ],
      tip: 'Et suyunun kısık ateşte kaynaması köftelerin dağılmasını önler.',
      history: 'Aras Havzası ve Azerbaycan Türk mutfağının ortak mirası olan Iğdır bozbaşı, nohut ve etin şifa niyetine suyuyla birlikte tüketildiği tarihi bir köftedir.',
    },
    salata: {
      name: 'Iğdır Sumaklı Mor Soğan & Domates Salatası',
      visualKey: 'sumak_sogan_coban',
      description: 'Sumaklı mor soğan, olgun Iğdır domatesi, salatalık ve yeşil biberle hazırlanan ferah salata.',
      prepMinutes: 10,
      servings: '4 Kişilik',
      ingredients: ['4 adet domates', '2 adet salatalık', '1 adet mor soğan', '2 adet yeşil biber', '1 tatlı kaşığı sumak', '2 yemek kaşığı zeytinyağı, limon'],
      steps: [
        'Domates, salatalık ve biberleri doğrayıp sumaklı mor soğan ve zeytinyağıyla karıştırın.'
      ],
      tip: 'Limon suyunu servis öncesi ekleyin.',
      history: 'Anadolu sofralarında kebabın ve ızgaranın yanında hazmı kolaylaştırması için mor soğanın doğal sumakla ovulup taze tarla sebzeleriyle sunulması yüzlerce yıllık bir gelenektir.',
    },
    tatli: {
      name: 'Kaymaklı Iğdır Kayısı Tatlısı & İrmik Helvası',
      visualKey: 'irmik_kayisi',
      description: 'Iğdır’ın iri kayısılarının kaymak ve cevizle doldurulup fıstıklı irmik helvasıyla birlikte sunulduğu tatlı.',
      prepMinutes: 25,
      servings: '4 Kişilik',
      ingredients: ['15 adet iri kuru kayısı', '100 g kaymak, 1/2 su bardağı ceviz', '1 su bardağı irmik, 60 g tereyağı, 1 su bardağı süt', '1 su bardağı şeker, Antep fıstığı'],
      steps: [
        'Kayısıları hafif şerbetli suda 15 dakika yumuşatıp aralarına kaymak ve ceviz yerleştirin.',
        'Tereyağında kavrulmuş sütlü irmik helvasıyla birlikte Antep fıstığı serperek sunun.'
      ],
      tip: 'Ilıkken servis edildiğinde kaymak ve irmik helvası harika bir uyum oluşturur.',
      history: 'Ağrı Dağı eteğindeki mikroklimada yetişen Iğdır kayısısının kaymak ve cevizle doldurulup irmik helvasıyla sunulması yörenin asırlık geleneğidir.',
    },
  }),
  buildProvinceCuisine({
    plate: '79',
    province: 'Kilis',
    region: 'Güneydoğu Anadolu',
    weight: 4,
    sofraTitle: 'Kilis Tava & Oruk Sofrası',
    anaYemek: {
      name: 'Kilis Tava',
      visualKey: 'tepsi_tava',
      description: 'Zırh kıyması, kapya biber, sarımsak ve domatesin bakır tepside nar gibi kızartılıp tırnak pideyle sunulduğu Kilis efsanesi.',
      prepMinutes: 45,
      servings: '4-6 Kişilik',
      ingredients: ['700 g zırh kuzu kıyma', '2 adet kapya biber', '3 adet yeşil biber', '4 diş sarımsak', '3 adet domates', '1 yemek kaşığı biber salçası', 'Tırnak pide, karabiber, tuz'],
      steps: [
        'Biberleri ve sarımsağı incecik kıyıp kıymayla harmanlayın ve bakır tepsinin tabanına yayın.',
        'Üzerine iri domates dilimleri, yeşil biber ve sarımsak dizin.',
        '210°C fırında 35 dakika pişirip sıcak tırnak pide eşliğinde servis edin.'
      ],
      tip: 'Etin yağlı kuzu kıyması olması tepsinin yumuşak ve sulu kalmasını sağlar.',
      history: 'Halep-Antep ticaret hattı üzerindeki Kilis’in zırh kıyma ve taş fırın kültürünün simgesi; kapya biberli kıymanın mahalle fırınlarında bakır tepside pişirilmesiyle doğmuştur.',
    },
    araYemek: {
      name: 'Kilis Oruğu (İçli Köfte) & Börek',
      visualKey: 'icli_kofte_borek',
      description: 'Cevizli, yenibaharlı ve nar ekşili kıymalı Kilis içli köftesi ile peynirli börek sunumu.',
      prepMinutes: 55,
      servings: '4-6 Kişilik',
      ingredients: ['2 su bardağı ince bulgur', '300 g kıyma', '2 adet kuru soğan, 1 su bardağı ceviz içi', '1 yemek kaşığı biber salçası, yenibahar', '3 adet yufka, 150 g beyaz peynir, maydanoz, yoğurt ve limon'],
      steps: [
        'Soğanlı kıymayı kavurup ceviz ve baharatlarla soğutun; bulguru yoğurarak harçla doldurup kızartın.',
        'Peynirli börek, limon dilimleri ve yoğurtla birlikte sunun.'
      ],
      tip: 'Harca bir çay kaşığı tarçın eklemek özgün Kilis kokusunu yakalar.',
      history: 'Kilis mutfağında "oruk" adıyla bilinen tarçınlı ve yenibaharlı içli köfte, kentin tarihi konak mutfaklarının en özenli ara sıcağıdır.',
    },
    salata: {
      name: 'Nar Ekşili & Cevizli Kilis Gavurdağı Salatası',
      visualKey: 'gavurdagi_bostana',
      description: 'Küp doğranmış domates, salatalık, biber, ceviz ve Kilis nar ekşisiyle hazırlanan nefis salata.',
      prepMinutes: 10,
      servings: '4 Kişilik',
      ingredients: ['3 adet domates', '2 adet salatalık', '2 adet yeşil biber', '1/2 su bardağı ceviz', '2 yemek kaşığı nar ekşisi, zeytinyağı, sumak'],
      steps: [
        'Tüm sebzeleri küçük küp doğrayıp nar ekşisi, zeytinyağı ve cevizle harmanlayın.'
      ],
      tip: 'Taze nane yaprakları eklemek ferahlık verir.',
      history: 'Toroslar ve Güneydoğu bahçelerinin taze sebzelerinin bıçakla minik küplere doğranıp odun ateşinde kaynatılan hakiki nar ekşisi ve cevizle harmanlandığı asırlık kebap eşlikçisidir.',
    },
    tatli: {
      name: 'Kilis Kaymaklı Fıstıklı Künefe',
      visualKey: 'kunefe_tepsi',
      description: 'Çıtır tel kadayıf, uzayan peynir, bol taze kaymak ve zümrüt yeşil Antep fıstığıyla bakır tavada sunulan Kilis tatlısı.',
      prepMinutes: 25,
      servings: '6 Kişilik',
      ingredients: ['350 g taze tel kadayıf', '200 g tuzsuz künefe peyniri', '150 g tereyağı', '100 g taze kaymak', '1 su bardağı Antep fıstığı', 'Şerbet: 2 su bardağı şeker, 1,5 su bardağı su'],
      steps: [
        'Şerbeti kaynatıp ılıtın.',
        'Kadayıfı tereyağıyla harmanlayıp arasına peynir koyarak bakır tavada kızartın; ılık şerbet döküp kaymak ve bol fıstıkla servis edin.'
      ],
      tip: 'Künefeyi sıcak servis etmek peynirin uzayan kıvamını korur.',
      history: 'Doğu Akdeniz ve Levant şehirlerinin bakır tepsi ve tel kadayıf ustalığından doğan künefe, tuzsuz taze peynirin şerbetle buluştuğu yüzlerce yıllık bir tatlı mirasıdır.',
    },
  }),
];
