import type { DrMacWeeklyLessonNote } from './drMac50WeekNotes';

export const DR_MAC_ARABIC_1KUR_NOTES: Record<string, DrMacWeeklyLessonNote> = {
  'ar-week-01': {
    summary:
      'Arapçada fiilsiz cümleler "İsim Cümlesi" (Mübteda + Haber) olarak kurulur: Mübteda (özne) genellikle elif-lam (الـ) ile marife, haber (yüklem) ise elif-lam takısız (nekre) gelir. Sıfat tamlamasında ise önce mevsuf (isim), sonra sıfat gelir ve her ikisi de belirlilik (marife/nekre) bakımından birbirine uyar.',
    rule: 'İsim Cümlesi: الـ + Mübteda + Haber (nekre)  •  Sıfat Tamlaması: Mevsuf + Sıfat (ikisi de marife veya ikisi de nekre)',
    rules: [
      {
        code: '101',
        title: 'İsim Cümlesinin İki Öğesi',
        detail:
          'İsim cümlelerinde iki öğe vardır: Özne (mübteda) ile yüklem (haber). Özne (mübteda) belirli (الـ), yüklem (haber) belirsiz (tenvinli) gelir: "اَلْبَيْتُ كَبِيرٌ" (Ev büyüktür).',
      },
      {
        code: '102',
        title: 'Sıfat Tamlaması (Mevsuf – Sıfat)',
        detail:
          'Türkçenin tersine önce isim (mevsuf), sonra sıfat gelir ve belirlilikte uyuşurlar: "بَيْتٌ كَبِيرٌ" (büyük bir ev) • "اَلْبَيْتُ الْكَبِيرُ" (büyük ev).',
      },
      {
        code: '103',
        title: 'Özne (Mübteda) ve Yüklem (Haber) Örneği',
        detail:
          '"Adam büyüktür" (اَلرَّجُلُ كَبِيرٌ) cümlesinde "adam" kelimesi özne (mübteda), "büyüktür" kelimesi ise yüklemdir (haber).',
      },
    ],
    examples: [
      { en: 'اَلرَّجُلُ كَبِيرٌ (er-raculu kebîrun)', tr: 'Adam büyüktür. (103: adam = mübteda, büyüktür = haber)' },
      { en: 'اَلْبَيْتُ كَبِيرٌ (el-beytu kebîrun)', tr: 'Ev büyüktür. (İsim cümlesi: mübteda marife, haber nekre)' },
      { en: 'بَيْتٌ كَبِيرٌ / اَلْبَيْتُ الْكَبِيرُ', tr: 'Büyük bir ev / Büyük ev (Sıfat tamlaması: ikisi uyumlu)' },
      { en: 'اَلْحَرَكَةُ بَرَكَةٌ (el-hareketu bereke)', tr: 'Hareket berekettir. (1. Hafta deyimi)' },
    ],
  },
  'ar-week-02': {
    summary:
      'Arapçada isim tamlaması (İzafet) iki unsurdan oluşur: tamlanan (Muzaf) başa, tamlayan (Muzafun İleyh) sona gelir. Muzaf asla elif-lam (الـ) ve tenvin almaz; Muzafun İleyh ise son harekesi esreli (mecrur) olur ve tamlamaya belirlilik kazandırır.',
    rule: 'Muzaf (الـ ve tenvinsiz) + Muzafun İleyh (الـ + esre/mecrur)  •  حَبْلُ الْكَذِبِ قَصِيرٌ (Yalanın ipi kısadır)',
    rules: [
      {
        code: '201',
        title: 'Muzaf Kuralı',
        detail:
          'İlk kelime (Muzaf) ne elif-lam (الـ) ne de tenvin alır: "قَلَمُ الطِّفْلِ" (çocuğun kalemi), "حَدِيقَةُ الْمَدْرَسَةِ" (okulun bahçesi).',
      },
      {
        code: '202',
        title: 'İsim Tamlaması Özne Olursa',
        detail:
          'Muzafun İleyh marife olduğu için tüm tamlama belirli (marife) sayılır ve isim cümlesinde mübteda olabilir: "حَبْلُ الْكَذِبِ قَصِيرٌ" (Yalanın ipi kısadır) • "حَدِيقَةُ الْجَامِعَةِ جَمِيلَةٌ" (Üniversitenin bahçesi güzeldir).',
      },
    ],
    examples: [
      { en: 'حَبْلُ الْكَذِبِ قَصِيرٌ (hablü’l-kezibi kasîr)', tr: 'Yalanın ipi kısadır. (2. Hafta deyimi — isim tamlaması özne)' },
      { en: 'حَدِيقَةُ الْمَدْرَسَةِ جَمِيلَةٌ', tr: 'Okulun bahçesi güzeldir.' },
      { en: 'شَجَرَةُ الْحَدِيقَةِ طَوِيلَةٌ', tr: 'Bahçenin ağacı uzundur.' },
      { en: 'مُعَلِّمُ الْكُلِّيَّةِ وَ مُهَنْدِسُ الْجَامِعَةِ', tr: 'Fakültenin öğretmeni ve üniversitenin mühendisi' },
    ],
    exercises: [
      { tr: 'Yalanın ipi kısadır.', en: 'حَبْلُ الْكَذِبِ قَصِيرٌ (hablü’l-kezibi kasîr)', note: '2. Hafta deyimi · Muzaf (حَبْلُ) elif-lamsız' },
      { tr: 'Okulun bahçesi güzeldir.', en: 'حَدِيقَةُ الْمَدْرَسَةِ جَمِيلَةٌ', note: '201–202 · İsim tamlaması özne + haber' },
      { tr: 'Bahçenin ağacı uzundur.', en: 'شَجَرَةُ الْحَدِيقَةِ طَوِيلَةٌ', note: '2. Hafta kelimeleri: شَجَرَة + حَدِيقَة + طَوِيل' },
      { tr: 'Fakültenin öğretmeni', en: 'مُعَلِّمُ الْكُلِّيَّةِ', note: 'Muzaf (مُعَلِّمُ) + Muzafun İleyh (الْكُلِّيَّةِ)' },
    ],
  },
  'ar-week-03': {
    summary:
      'Soru edatları (أدوات الاستفهام) mümkün mertebe cümlenin başına yerleştirilir. Yüklem olan ("dır/dir" alabilen) kelime elif-lam almaz, özne olan kelime elif-lam alır. "كَمْ" (kaç) edatından sonra gelen isim belirsiz (nekre) gelir. "أَيُّ" (hangi) elif-lamsız kelimeyle "hangi", elif-lamlı tekille "hangi kısmı/türü", elif-lamlı çoğulla "-in hangisi" anlamı verir. "لَيْسَ" (değil) özneden önce de yüklemden önce de gelebilir.',
    rule: 'Soru: Edat + Cümle  •  كَمْ + belirsiz isim  •  أَيُّ + nekre (hangi) / الـ (kısmı-hangisi)  •  لَيْسَ (başta veya özneden sonra)',
    rules: [
      {
        code: '301',
        title: 'Soru Edatları ve Elif-Lam Kuralı',
        detail:
          'Soru edatlarını cümlenin başına yerleştirin. Yüklemler ("dır, dir..." eki alan/alabilen kelimeler) elif-lam takısı almaz, özne olan kelimeler alır: "مَنْ كَبِيرٌ؟" (Kim büyüktür? — "büyük" yüklem) ↔ "مَنِ الْكَبِيرُ؟" (Büyük kimdir? — "büyük" özne).',
      },
      {
        code: '302',
        title: 'Soru Kurma Tüyosu',
        detail:
          'Soru cümlesini kurmadan önce cümlenin soru edatsız halini kurun, sonra başına soru edatını getirin: "اَلسَّمَكُ الْأَحْمَرُ" → "أَيْنَ السَّمَكُ الْأَحْمَرُ؟" (Kırmızı balık nerededir?) • "قَلَمُ الطِّفْلِ أَبْيَضُ" → "هَلْ قَلَمُ الطِّفْلِ أَبْيَضُ؟" (Çocuğun kalemi beyaz mıdır?).',
      },
      {
        code: '303',
        title: 'كَمْ (Kaç) Soru Edatının İstisnası',
        detail:
          'Arapçada "كَمْ" sıfat sayılmaz; önce "كَمْ" sonra sorulan kelime gelir ve sıfat tamlaması şeklindeki terkip her zaman belirsiz (nekre) olur: "كَمْ كِتَاب؟" (kaç kitap?), "كَمْ طَالِبٌ بَعِيدٌ؟" (kaç öğrenci uzaktır?), "كَمْ سَاعَة؟" (kaç adet saat?) ↔ "كَمِ السَّاعَةُ؟" (saat kaçtır?), "كَمْ دُولَار؟" (kaç dolar?) ↔ "كَمِ الدُّولَارُ؟" (dolar kaçtır?).',
      },
      {
        code: '304–305',
        title: 'أَيُّ (Hangi) — Elif-Lam Takısız',
        detail:
          '"أَيُّ" edatından sonraki kelime elif-lam takısız gelirse sıfat tamlaması olur ve sadece "hangi" anlamı verir: "أَيُّ كِتَاب؟" (hangi kitap?), "أَيُّ طُلَّاب؟" (hangi öğrenciler?), "أَيُّ سَمَك؟" (hangi balık?), "أَيُّ كُتُب؟" (hangi kitaplar?).',
      },
      {
        code: '306',
        title: 'أَيُّ (Hangi) — Elif-Lam Takılı',
        detail:
          '"أَيُّ"dan sonraki kelime tekil ve elif-lamlı gelirse "hangi kısmı / bölümü / türü" ("أَيُّ الْكِتَابِ؟" = kitabın hangi kısmı?, "أَيُّ السَّمَكِ؟" = balığın hangi kısmı?); çoğul ve elif-lamlı gelirse "...-in hangisi" ("أَيُّ الطُّلَّابِ؟" = öğrencilerin hangisi?, "أَيُّ الْكُتُبِ؟" = kitapların hangisi?) anlamına gelir.',
      },
      {
        code: '307',
        title: 'لَيْسَ (Leyse — Değil) Kullanımı',
        detail:
          '"لَيْسَ" bir fiildir ve çekimlenir (لَيْسَ، لَيْسَا، لَيْسُوا، لَيْسَتْ). Hem özneden önce hem de yüklemden önce gelebilir: "لَيْسَ الطَّالِبُ سَرِيعًا" = "الطَّالِبُ لَيْسَ سَرِيعًا" (Öğrenci hızlı değildir) • "لَيْسَتِ الْمُعَلِّمَةُ طَوِيلَةً" = "الْمُعَلِّمَةُ لَيْسَتْ طَوِيلَةً" (Bayan öğretmen uzun değildir).',
      },
      {
        code: '308',
        title: '"mı" Soru Eki (هَلْ / أَ)',
        detail:
          '"هَلْ" ayrı, "أَ" kendisinden sonraki kelimeyle bitişik yazılır: "هَلْ ذَهَبْتَ؟" = "أَذَهَبْتَ؟" (Gittin mi?) • "هَلْ أَنْتَ جَدِيدٌ؟" = "أَأَنْتَ جَدِيدٌ؟" (Sen yeni misin?). Ayrıca "مَا هُوَ" isimler için, "مَاذَا" fiiller için "ne?" anlamında kullanılır.',
      },
    ],
    examples: [
      { en: 'اَلْمُهَنْدِسُ كَبِيرٌ • مَنْ كَبِيرٌ؟ • مَنِ الْكَبِيرُ؟', tr: 'Mühendis büyüktür • Kim büyüktür? (yüklem) • Büyük kimdir? (özne)' },
      { en: 'هَلِ الْبَيْتُ كَبِيرٌ؟ — نَعَمْ، الْبَيْتُ كَبِيرٌ / لَا، الْبَيْتُ لَيْسَ كَبِيرًا', tr: 'Ev büyük müdür? — Evet, ev büyüktür / Hayır, ev büyük değildir.' },
      { en: 'أَيْنَ السَّمَكُ الْأَحْمَرُ؟ • هَلْ قَلَمُ الطِّفْلِ أَبْيَضُ؟', tr: 'Kırmızı balık nerededir? • Çocuğun kalemi beyaz mıdır?' },
      { en: 'كَمْ سَاعَةً؟ / كَمِ السَّاعَةُ؟ • كَمْ دُولَارًا؟ / كَمِ الدُّولَارُ؟', tr: 'Kaç adet saat? / Saat kaçtır? • Kaç dolar? / Dolar kaçtır?' },
      { en: 'أَيُّ كِتَابٍ؟ / أَيُّ الْكِتَابِ؟ / أَيُّ الْكُتُبِ؟', tr: 'Hangi kitap? / Kitabın hangi kısmı? / Kitapların hangisi?' },
      { en: 'لَيْسَ الطَّالِبُ سَرِيعًا / الطَّالِبُ لَيْسَ سَرِيعًا', tr: 'Öğrenci hızlı değildir (leyse başta ve özneden sonra).' },
    ],
    exercises: [
      { tr: 'Kim büyük?', en: 'مَنْ كَبِيرٌ؟ (men kebîrun?)', note: '301 · "büyük" yüklem olduğu için elif-lamsız' },
      { tr: 'Su soğuk mu?', en: 'هَلِ الْمَاءُ بَارِدٌ؟ (heli’l-mâu bâridun?)', note: '301–308 · "هَلْ" cümle başında' },
      { tr: 'Balık nasıldır?', en: 'كَيْفَ السَّمَكُ؟ (keyfe’s-semeku?)', note: '301 · "السَّمَكُ" özne olduğu için elif-lamlı' },
      { tr: 'Küçük çocuk nerededir?', en: 'أَيْنَ الطِّفْلُ الصَّغِيرُ؟ (eyne’t-tıflu’s-sagîru?)', note: '302 · Özne sıfat tamlaması elif-lamlı' },
      { tr: 'Kaç ekmek? / Kaç çorba?', en: 'كَمْ خُبْزًا؟ / كَمْ حَسَاءً؟', note: '303 · "كَمْ" sonrası belirsiz (nekre)' },
      { tr: 'Hangi deniz? / Denizin hangi kısmı?', en: 'أَيُّ بَحْرٍ؟ / أَيُّ الْبَحْرِ؟', note: '305–306 · Elif-lamsız "hangi", elif-lamlı "hangi kısmı"' },
      { tr: 'Hangi ekmek? / Ekmeğin hangi türü?', en: 'أَيُّ خُبْزٍ؟ / أَيُّ الْخُبْزِ؟', note: '305–306 · Tekil + الـ → "türü / kısmı"' },
      { tr: 'Ekmek soğuk değildir (başta / sonra)', en: 'لَيْسَ الْخُبْزُ بَارِدًا / الْخُبْزُ لَيْسَ بَارِدًا', note: '307 · Leyse her iki konumda da kullanılabilir' },
      { tr: 'Araba güzel değildir (başta / sonra)', en: 'لَيْسَتِ السَّيَّارَةُ جَمِيلَةً / السَّيَّارَةُ لَيْسَتْ جَمِيلَةً', note: '307 · Müennes özne için "لَيْسَتْ"' },
    ],
  },
  'ar-week-04': {
    summary:
      'Mazi (geçmiş zaman) fiil çekiminde zamir ekleri fiilin sonuna bitişir (سَأَلَ، فَتَحَ، ذَهَبَ، سَمِعَ، كَتَبَ، سَقَطَ، شَرِبَ، سَمَحَ، كَتَمَ، رَأَى). Harf-i cerler ("فِي" içinde, "مِنْ" maddi -den/-dan, "عَنْ" manevi -den/-dan, "إِلَى" -e/-a) ve yer-yön edatları ("تَحْتَ" alt, "عَلَى/فَوْقَ" üst, "أَمَامَ" ön, "خَلْفَ" arka) kendisinden sonraki ismi esreli (mecrur) yapar.',
    rule: 'Mazi: Kök + Zamir Eki  •  مِنْ (maddi -den) vs عَنْ (manevi -den)  •  409: عَلَى / فَوْقَ  •  410: سَأَلْتُ الْأُسْتَاذَ',
    rules: [
      {
        code: '409',
        title: 'فَوْقَ ile عَلَى Kullanımı',
        detail:
          '"فَوْقَ" ile "عَلَى" üstünde, üzerinde demektir. Birbirinin yerine şimdilik kullanabilirsiniz; ileride ince farklar ortaya çıkacaktır.',
      },
      {
        code: '410',
        title: 'سَأَلَ (Sormak) Fiilinin Özel Kullanımı',
        detail:
          '"سَأَلَ" fiilinin nesne ve dolaylı tümleç kullanımı Türkçeye terstir: Türkçedeki "öğretmene sordum" dolaylı tümleci Arapçada doğrudan nesne (mef’ul) olarak gelir → "سَأَلْتُ الْأُسْتَاذَ" (öğretmeni sordum). Araplar "سَأَلْتُ إِلَى الْأُسْتَاذِ" DEMEZ!',
      },
      {
        code: '411',
        title: 'مِنْ (Maddi) ve عَنْ (Manevi) Ayrımı',
        detail:
          'Her iki edat da "-den, -dan" anlamı verir: "مِنْ" maddi şeyler/mekânlar için ("مِنَ الْبَيْتِ" — evden), "عَنْ" ise manevi şeyler/konular için ("عَنِ الْعِلْمِ" — ilimden/ilim hakkında) kullanılır. "سَمَحَ" (izin verdi) geçişli fiildir.',
      },
    ],
    examples: [
      { en: 'سَأَلْتُ الْأُسْتَاذَ (se’eltu’l-ustâze)', tr: 'Öğretmene sordum. (410: إِلَى gelmez!)' },
      { en: 'ذَهَبَ الطِّفْلُ إِلَى الْمَدْرَسَةِ', tr: 'Çocuk okula gitti.' },
      { en: 'شَرِبَ الرَّجُلُ الْمَاءَ الْبَارِدَ', tr: 'Adam soğuk suyu içti.' },
      { en: 'اَلْكِتَابُ عَلَى الطَّاوِلَةِ / فَوْقَ الطَّاوِلَةِ', tr: 'Kitap masanın üzerindedir. (409)' },
      { en: 'اَلشَّجَرَةُ أَمَامَ الْبَيْتِ وَ الْحَدِيقَةُ خَلْفَ الْمَدْرَسَةِ', tr: 'Ağaç evin önündedir ve bahçe okulun arkasındadır.' },
    ],
    exercises: [
      { tr: 'Öğretmene sordum.', en: 'سَأَلْتُ الْأُسْتَاذَ (se’eltu’l-ustâze)', note: '410 · "إِلَى" kullanılmaz, doğrudan nesne alır' },
      { tr: 'Evden okula gittim.', en: 'ذَهَبْتُ مِنَ الْبَيْتِ إِلَى الْمَدْرَسَةِ', note: 'مِنْ (maddi -den) + إِلَى (-e/-a)' },
      { tr: 'Çocuk kapıyı açtı.', en: 'فَتَحَ الطِّفْلُ الْبَابَ', note: '4. Hafta mazi fiil: فَتَحَ (açtı)' },
      { tr: 'Adam suyu içti.', en: 'شَرِبَ الرَّجُلُ الْمَاءَ', note: '4. Hafta mazi fiil: شَرِبَ (içti)' },
      { tr: 'Çocuk ağacın altındadır.', en: 'اَلطِّفْلُ تَحْتَ الشَّجَرَةِ', note: 'Yer-yön edatı: تَحْتَ (alt)' },
      { tr: 'Okul evin önündedir.', en: 'اَلْمَدْرَسَةُ أَمَامَ الْبَيْتِ', note: 'Yer-yön edatı: أَمَامَ (ön) ↔ خَلْفَ (arka)' },
    ],
  },
  'ar-week-05': {
    summary:
      'Sülasi mücerret muzari (şimdiki ve geniş zaman) fiillerin başına "أَ، نَ، يَ، تَ" (Eneyte) muzaraat harfleri gelir. Kök harfler sabit kalırken baş ve son ekler özneye göre değişir.',
    rule: 'Muzari: أَ (ben) / نَ (biz) / يَ (o-eril) / تَ (sen/o-dişil) + Kök',
    examples: [
      { en: 'أَكْتُبُ الدَّرْسَ', tr: 'Dersi yazıyorum / yazarım.' },
      { en: 'يَذْهَبُ الطَّالِبُ إِلَى الْمَدْرَسَةِ', tr: 'Öğrenci okula gidiyor.' },
      { en: 'نَقْرَأُ الْكِتَابَ كُلَّ يَوْمٍ', tr: 'Her gün kitap okuruz.' },
    ],
  },
  'ar-week-06': {
    summary:
      'Geçişli (Müteaddi) fiiller doğrudan nesne (mef’ulun bih — üstünlü/mansub) alırken, geçişsiz (Lazım) fiiller nesneyi doğrudan alamaz; anlamı tamamlamak için harf-i cer (إِلَى، فِي، بِـ...) kullanır.',
    rule: 'Müteaddi: Fiil + Fail + Mef’ul (üstün)  •  Lazım: Fiil + Fail + Harf-i Cer + İsim',
    examples: [
      { en: 'قَرَأَ الطَّالِبُ الْكِتَابَ', tr: 'Öğrenci kitabı okudu. (Müteaddi)' },
      { en: 'ذَهَبَ الرَّجُلُ إِلَى الْبَيْتِ', tr: 'Adam eve gitti. (Lazım + إِلَى)' },
      { en: 'جَلَسَ الطِّفْلُ عَلَى الْكُرْسِيِّ', tr: 'Çocuk sandalyeye oturdu.' },
    ],
  },
  'ar-week-07': {
    summary:
      'Arapçada kelimeler müzekker (eril) ve müennes (dişil) olarak ikiye ayrılır. Kapalı te (ة) en yaygın müenneslik alametidir; sıfat, zamir ve fiiller isimle cinsiyet bakımından uyumlu olmak zorundadır.',
    rule: 'Müzekker + ة → Müennes (طَالِبٌ → طَالِبَةٌ، كَبِيرٌ → كَبِيرَةٌ)',
    examples: [
      { en: 'اَلْمُعَلِّمَةُ جَدِيدَةٌ', tr: '(Bayan) öğretmen yenidir.' },
      { en: 'هٰذِهِ سَيَّارَةٌ سَرِيعَةٌ', tr: 'Bu hızlı bir arabadır.' },
      { en: 'كَتَبَتِ الطَّالِبَةُ الدَّرْسَ', tr: 'Kız öğrenci dersi yazdı.' },
    ],
  },
  'ar-week-08': {
    summary:
      'Harf-i cerler (فِي، إِلَى، مِنْ، عَلَى، عَنْ، بِـ، لِـ) isimlerin başına gelerek mekan, yön, araç veya sahiplik anlamı katar ve sonlarındaki harekeyi esre (mecrur) yapar.',
    rule: 'Harf-i Cer (فِي / مِنْ / إِلَى / عَلَى / بِـ / لِـ) + İsim (esre)',
    examples: [
      { en: 'أَنَا فِي الْبَيْتِ', tr: 'Ben evdeyim.' },
      { en: 'أَنَا مِنْ إِسْطَنْبُولَ', tr: 'Ben İstanbul’danım.' },
      { en: 'أَكْتُبُ بِالْقَلَمِ', tr: 'Kalemle yazıyorum.' },
    ],
  },
  'ar-week-09': {
    summary:
      'Marife (elif-lamlı) bir ismi niteleyen yan cümle kurarken "اَلَّذِي" (eril tekil), "اَلَّتِي" (dişil tekil), "اَلَّذِينَ" (eril çoğul) ism-i mevsulleri kullanılır ve Türkçedeki "-en / -an" anlamını verir.',
    rule: 'Marife İsim + اَلَّذِي / اَلَّتِي + Sıla Cümlesi',
    examples: [
      { en: 'اَلرَّجُلُ الَّذِي يَقْرَأُ طَبِيبٌ', tr: 'Okuyan adam doktordur.' },
      { en: 'اَلطَّالِبَةُ الَّتِي تَكْتُبُ مُجْتَهِدَةٌ', tr: 'Yazan kız öğrenci çalışkandır.' },
      { en: 'اَلْكِتَابُ الَّذِي عَلَى الطَّاوِلَةِ جَدِيدٌ', tr: 'Masanın üzerindeki kitap yenidir.' },
    ],
  },
  'ar-week-10': {
    summary:
      'Muttasıl (bitişik) zamirler (ـهُ، ـهَا، ـكَ، ـكِ، ـي، ـنَا) isme bitiştiğinde sahiplik ("benim, senin, onun"), fiile bitiştiğinde nesne ("beni, seni, onu") anlamı verir.',
    rule: 'İsim + Zamir = Sahiplik (كِتَابِي: kitabım)  •  Fiil + Zamir = Nesne (سَمِعَنِي: beni duydu)',
    examples: [
      { en: 'اِسْمِي أَحْمَدُ، مَا اسْمُكَ؟', tr: 'Benim adım Ahmed, senin adın ne?' },
      { en: 'بَيْتُهُ كَبِيرٌ وَجَمِيلٌ', tr: 'Onun evi büyük ve güzeldir.' },
      { en: 'عَرَفْتُهُ فِي الْمَدْرَسَةِ', tr: 'Onu okulda tanıdım.' },
    ],
  },
  'ar-week-11': {
    summary:
      'Nekre (belirsiz, elif-lamsız) bir ismi niteleyen yan cümlede "اَلَّذِي / اَلَّتِي" kullanılmaz; doğrudan sıfat cümlesi gelir ("Nekrelerden sonra gelen cümleler sıfattır").',
    rule: 'Nekre İsim + (اَلَّذِي OLMADAN) Fiil/İsim Cümlesi = Sıfat Cümlesi',
    examples: [
      { en: 'رَأَيْتُ رَجُلًا يَقْرَأُ', tr: 'Okuyan bir adam gördüm.' },
      { en: 'هٰذَا طَالِبٌ يَسْكُنُ هُنَا', tr: 'Bu, burada oturan bir öğrencidir.' },
      { en: 'قَرَأْتُ كِتَابًا يُفِيدُ النَّاسَ', tr: 'İnsanlara fayda veren bir kitap okudum.' },
    ],
  },
  'ar-week-12': {
    summary:
      'Arapçada tekil yanında ikil (Tesniye) ve çoğul (Cemi) yapıları harf ile iraplanır. Tesniye merfu halde "ـَانِ", mansub/mecrur halde "ـَيْنِ"; düzenli eril çoğul merfu halde "ـُونَ", mansub/mecrur halde "ـِينَ" alır.',
    rule: 'Tesniye: ـَانِ / ـَيْنِ  •  Cemi Müzekker Salim: ـُونَ / ـِينَ  •  Cemi Müennes: ـَاتٌ / ـَاتٍ',
    examples: [
      { en: 'اَلطَّالِبَانِ مُجْتَهِدَانِ', tr: 'İki öğrenci çalışkandır.' },
      { en: 'رَأَيْتُ الطَّالِبَيْنِ', tr: 'İki öğrenciyi gördüm.' },
      { en: 'اَلْمُعَلِّمُونَ فِي الصَّفِّ', tr: 'Öğretmenler sınıftadır.' },
    ],
  },
  'ar-week-13': {
    summary:
      'Muzaaf fiillerde ikinci ve üçüncü kök harfi aynıdır (مَدَّ، مَرَّ، حَبَّ). Mazi çekiminde ilk beş şahısta idgam (şedde) korunur; harekeli özne zamirleri (ـتَ، ـتُ، ـنَا) gelince idgam açılır (مَدَدْتُ، مَرَرْتُ).',
    rule: 'مَدَّ / مَدَّتْ (şeddeli)  →  مَدَدْتَ / مَدَدْتُ / مَدَدْنَا (idgam açılır)',
    examples: [
      { en: 'مَرَّ الرَّجُلُ بِالْبَيْتِ', tr: 'Adam evin yanından geçti.' },
      { en: 'مَرَرْتُ بِالْمَدْرَسَةِ', tr: 'Okulun yanından geçtim.' },
      { en: 'ظَنَنْتُ أَنَّهُ قَرِيبٌ', tr: 'Onun yakın olduğunu sandım.' },
    ],
  },
  'ar-week-14': {
    summary:
      'Muzaaf fiilin muzari çekiminde (يَمُدُّ، يَمُرُّ، يَظُنُّ) şedde çoğunlukla korunur; yalnızca "ن" (nun-u nisve: kadınlar) zamirleri geldiğinde idgam açılır (يَمْدُدْنَ، تَمْدُدْنَ).',
    rule: 'يَمُدُّ / تَمُدُّ / أَمُدُّ / نَمُدُّ (şeddeli)  •  يَمْدُدْنَ / تَمْدُدْنَ (açılır)',
    examples: [
      { en: 'يَمُرُّ الْوَقْتُ سَرِيعًا', tr: 'Vakit hızlı geçiyor.' },
      { en: 'أَظُنُّ أَنَّ الدَّرْسَ سَهْلٌ', tr: 'Dersin kolay olduğunu sanıyorum.' },
      { en: 'نَحُبُّ اللُّغَةَ الْعَرَبِيَّةَ', tr: 'Arapçayı seviyoruz.' },
    ],
  },
  'ar-week-15': {
    summary:
      '"أَنْ" (en) edatı muzari fiilin başına gelerek onu mastar ("-mek / -mak") anlamına çevirir ve sonunu nasb (üstün veya nun düşmesi) yapar. Mazi fiilin olumsuzu ise başına "مَا" getirilerek yapılır.',
    rule: 'أَنْ + Muzari (üstün / nun düşer) = -mek/-mak  •  Mazi Olumsuz: مَا + Mazi Fiil',
    examples: [
      { en: 'أُرِيدُ أَنْ أَقْرَأَ الْكِتَابَ', tr: 'Kitabı okumak istiyorum.' },
      { en: 'أُرِيدُ أَنْ أَذْهَبَ إِلَى السُّوقِ', tr: 'Çarşıya gitmek istiyorum.' },
      { en: 'مَا كَتَبْتُ الرِّسَالَةَ', tr: 'Mektubu yazmadım.' },
    ],
  },
  'ar-week-16': {
    summary:
      'Sülasi fiillerden "فَاعِلٌ" kalıbıyla işi yapan (İsm-i Fail: كَاتِبٌ = yazan), "مَفْعُولٌ" kalıbıyla işten etkilenen (İsm-i Mef’ul: مَكْتُوبٌ = yazılmış) türetilir.',
    rule: 'İsm-i Fail: فَاعِلٌ (yapan)  •  İsm-i Mef’ul: مَفْعُولٌ (yapılmış)',
    examples: [
      { en: 'كَتَبَ → كَاتِبٌ (yazan) / مَكْتُوبٌ (yazılmış)', tr: 'Yazmak → Yazar / Mektup (yazılı)' },
      { en: 'فَتَحَ → فَاتِحٌ (açan) / مَفْتُوحٌ (açık)', tr: 'Açmak → Fatih / Açık' },
      { en: 'اَلْبَابُ مَفْتُوحٌ', tr: 'Kapı açıktır.' },
    ],
  },
  'ar-week-17': {
    summary:
      'İlk kök harfi illetli (genellikle و) olan fiillere Misal Fiil denir (وَصَلَ، وَجَدَ، وَقَفَ). Mazi çekimi sağlam fiil gibidir; muzaride başındaki "و" çoğunlukla düşer (يَصِلُ، يَجِدُ، يَقِفُ). Fiilin başına gelen "سَـ / سَوْفَ" gelecek zaman, "قَدْ" pekiştirme/olasılık katar.',
    rule: 'وَصَلَ → يَصِلُ (و düşer)  •  سَـ / سَوْفَ + Muzari (gelecek)  •  قَدْ + Mazi (kesinlik)',
    examples: [
      { en: 'وَصَلَ الْقِطَارُ / يَصِلُ الْقِطَارُ', tr: 'Tren ulaştı / Tren ulaşıyor.' },
      { en: 'سَأَجِدُ الْكِتَابَ غَدًا', tr: 'Yarın kitabı bulacağım.' },
      { en: 'قَدْ وَقَفَ الطَّالِبُ', tr: 'Öğrenci gerçekten durdu.' },
    ],
  },
  'ar-week-18': {
    summary:
      'Orta kök harfi illetli olan fiillere Ecvef Fiil denir (قَالَ، كَانَ، بَاعَ). Mazi çekiminde harekeli zamir gelince ortadaki illet harfi düşer (قُلْتُ، كُنْتُ، بِعْتُ). "أَنَّ" (enne) isim cümlesinin başına gelip "-dığını / -diğini" bağlacı kurar.',
    rule: 'قَالَ → يَقُولُ / قُلْتُ  •  بَاعَ → يَبِيعُ / بِعْتُ  •  أَنَّ + İsim (üstün) + Haber',
    examples: [
      { en: 'قُلْتُ الْحَقَّ', tr: 'Doğruyu söyledim.' },
      { en: 'أَعْلَمُ أَنَّ الْعِلْمَ نُورٌ', tr: 'İlmin nur olduğunu biliyorum.' },
      { en: 'كَانَ الْبَيْتُ كَبِيرًا', tr: 'Ev büyüktü.' },
    ],
  },
  'ar-week-19': {
    summary:
      '"إِنَّ" ve kardeşleri (إِنَّ، أَنَّ، لٰكِنَّ، كَأَنَّ، لَيْتَ، لَعَلَّ) isim cümlesinin başına gelip mübtedayı nasb (üstün), haberi merfu (ötre) yapar. Son harfi ي olan Nakıs Yâî fiillerde (رَمَى / يَرْمِي، مَشَى / يَمْشِي) son illet harfi çekime göre değişir.',
    rule: 'إِنَّ + İsim (üstün) + Haber (ötre)  •  مَشَى → يَمْشِي / مَشَيْتُ',
    examples: [
      { en: 'إِنَّ اللَّهَ غَفُورٌ رَحِيمٌ', tr: 'Şüphesiz Allah çok bağışlayan ve merhamet edendir.' },
      { en: 'لَعَلَّ الْاِمْتِحَانَ سَهْلٌ', tr: 'Umulur ki sınav kolaydır.' },
      { en: 'مَشَيْتُ فِي الْحَدِيقَةِ', tr: 'Bahçede yürüdüm.' },
    ],
  },
  'ar-week-20': {
    summary:
      'Arapçada 1–2 sayıları sıfat gibi uyum sağlar; 3–10 sayıları sayılanla (temyiz) cinsiyetçe zıt gelir ve sayılan çoğul-mecrur olur. Emir kalıbı muzari fiilin başındaki muzaraat harfinin atılıp sonunun cezm edilmesiyle türetilir.',
    rule: '3–10: Zıt Cinsiyet + Çoğul Mecrur  •  Emir: تَكْتُبُ → اُكْتُبْ / تَفْتَحُ → اِفْتَحْ',
    examples: [
      { en: 'ثَلَاثَةُ كُتُبٍ / خَمْسُ سَيَّارَاتٍ', tr: 'Üç kitap / Beş araba' },
      { en: 'اُكْتُبْ دَرْسَكَ', tr: 'Dersini yaz!' },
      { en: 'اِقْرَأْ بِاسْمِ رَبِّكَ', tr: 'Rabbinin adıyla oku!' },
    ],
  },
  'ar-week-21': {
    summary:
      'Edilgen (Meçhul) çatıda fail gizlenir, nesne naib-i fail olur. Mazi meçhul "فُعِلَ" (ilk harf ötre, sondan bir önceki esre), muzari meçhul "يُفْعَلُ" (ilk harf ötre, sondan bir önceki üstün) kalıbındadır.',
    rule: 'Mazi Meçhul: كُتِبَ (yazıldı)  •  Muzari Meçhul: يُكْتَبُ (yazılır / yazılıyor)',
    examples: [
      { en: 'كُتِبَ الدَّرْسُ', tr: 'Ders yazıldı.' },
      { en: 'فُتِحَ الْبَابُ', tr: 'Kapı açıldı.' },
      { en: 'يُقْرَأُ الْكِتَابُ فِي الصَّفِّ', tr: 'Kitap sınıfta okunuyor.' },
    ],
  },
  'ar-week-22': {
    summary:
      'Hal, fiil gerçekleşirken öznenin veya nesnenin durumunu ("-erek / -arak", "halde") anlatır; daima nekre ve mansub (üstünlü) gelir. Misal fiilin emir sigasında başındaki و düştüğü için hemzeye gerek kalmaz (قِفْ، صِلْ، جِدْ).',
    rule: 'Hal: Nekre + Üstün (مَسْرُورًا: sevinçli olarak)  •  Misal Emir: يَقِفُ → قِفْ',
    examples: [
      { en: 'جَاءَ الطَّالِبُ مَسْرُورًا', tr: 'Öğrenci sevinçli bir şekilde geldi.' },
      { en: 'قِفْ هُنَا مِنْ فَضْلِكَ', tr: 'Lütfen burada dur!' },
      { en: 'ضَعِ الْكِتَابَ عَلَى الطَّاوِلَةِ', tr: 'Kitabı masanın üzerine koy!' },
    ],
  },
  'ar-week-23': {
    summary:
      'Esma-i Hamse (Beş İsim: أَبٌ، أَخٌ، حَمٌ، فُو، ذُو) tekil ve muzaf olduklarında hareke yerine harf ile iraplanır: merfu و (أَبُوكَ), mansub ا (أَبَاكَ), mecrur ي (أَبِيكَ). Ecvef fiilin emrinde tekilde ortadaki illet harfi düşer (قُلْ، كُنْ، بِعْ).',
    rule: 'Esma-i Hamse: أَبُوكَ / أَبَاكَ / أَبِيكَ  •  Ecvef Emir: قُلْ (söyle), كُنْ (ol), بِعْ (sat)',
    examples: [
      { en: 'جَاءَ أَبُوكَ / رَأَيْتُ أَبَاكَ / سَلَّمْتُ عَلَى أَبِيكَ', tr: 'Baban geldi / Babanı gördüm / Babana selam verdim.' },
      { en: 'قُلِ الْحَقَّ دَائِمًا', tr: 'Her zaman doğruyu söyle!' },
      { en: 'كُنْ صَادِقًا', tr: 'Dürüst ol!' },
    ],
  },
  'ar-week-24': {
    summary:
      'İstisna edatı "إِلَّا" (-den başka / hariç) olumlu tam cümlede müstesnayı nasb eder. Nakıs fiillerin emir sigasında tekil müzekkerde sondaki illet harfi düşer (اِرْمِ، اِمْشِ، اُدْعُ).',
    rule: 'İstisna: إِلَّا + Müstesna (üstün)  •  Nakıs Emir: يَمْشِي → اِمْشِ / يَدْعُو → اُدْعُ',
    examples: [
      { en: 'حَضَرَ الطُّلَّابُ إِلَّا طَالِبًا', tr: 'Bir öğrenci hariç tüm öğrenciler geldi.' },
      { en: 'اِمْشِ بِبُطْءٍ', tr: 'Yavaş yürü!' },
      { en: 'اُدْعُ اللَّهَ كَثِيرًا', tr: 'Allah’a çok dua et!' },
    ],
  },
  'ar-week-25': {
    summary:
      'Şart edatları (إِنْ، إِذَا، لَوْ، مَنْ، مَا) koşul ve sonuç cümlesi kurar; cezm eden şart edatları (إِنْ، مَنْ) hem şart hem cevap muzari fiilini cezm eder. Muzaaf fiilin emrinde hem şeddeli hem açık biçim kullanılabilir (مُدَّ / اُمْدُدْ).',
    rule: 'إِنْ + Şart Fiili (cezm) + Cevap Fiili (cezm)  •  Muzaaf Emir: مُدَّ veya اُمْدُدْ',
    examples: [
      { en: 'إِنْ تَدْرُسْ تَنْجَحْ', tr: 'Eğer çalışırsan başarırsın.' },
      { en: 'مَنْ يَجْتَهِدْ يَفُزْ', tr: 'Kim gayret ederse kazanır.' },
      { en: 'مُدَّ يَدَكَ / اُمْدُدْ يَدَكَ', tr: 'Elini uzat!' },
    ],
  },
  'ar-week-26': {
    summary:
      'İsm-i tasğîr (küçültme ismi) üç harfli kelimelerde "فُعَيْلٌ" kalıbıyla (كُتَيِّبٌ: kitapçık), ism-i tafdîl (karşılaştırma / üstünlük sıfatı) ise "أَفْعَلُ" kalıbıyla (أَكْبَرُ: daha büyük / en büyük) yapılır.',
    rule: 'Tasğîr: فُعَيْلٌ (كُتَيِّبٌ)  •  Tafdîl: أَفْعَلُ مِنْ (daha ...) / أَفْعَلُ + marife (en ...)',
    examples: [
      { en: 'هٰذَا الْبَيْتُ أَكْبَرُ مِنْ ذٰلِكَ', tr: 'Bu ev şundan daha büyüktür.' },
      { en: 'اَلْعِلْمُ أَفْضَلُ مِنَ الْمَالِ', tr: 'İlim maldan daha üstündür.' },
      { en: 'كُتَيِّبٌ صَغِيرٌ', tr: 'Küçük bir kitapçık.' },
    ],
  },
  'ar-week-27': {
    summary:
      'Aidiyet eki (nispet yâ’sı), ismin sonuna şeddeli "ـِيٌّ / ـِيَّةٌ" getirilerek mensubiyet bildirir (تُرْكِيٌّ، عَرَبِيٌّ). Mübalağa kalıpları (فَعَّالٌ، فَعُولٌ، فَعِيلٌ) bir eylemi çokça veya meslek olarak yapanı ifade eder.',
    rule: 'Nispet: İsim + ـِيٌّ (تُرْكِيٌّ)  •  Mübalağa: فَعَّالٌ (خَبَّازٌ: fırıncı / غَفَّارٌ: çok bağışlayan)',
    examples: [
      { en: 'أَنَا تُرْكِيٌّ وَصَدِيقِي عَرَبِيٌّ', tr: 'Ben Türk’üm, arkadaşım Arap’tır.' },
      { en: 'اللَّهُ غَفَّارٌ رَحِيمٌ', tr: 'Allah çok bağışlayan, çok merhametlidir.' },
    ],
  },
  'ar-week-28': {
    summary:
      'Nehy Lâ’sı (لَا النَّاهِيَةُ) muzari fiilin başına gelip sonunu cezm ederek yasaklama bildirir (لَا تَذْهَبْ: gitme). İf‘âl babı (أَفْعَلَ – يُفْعِلُ – إِفْعَالٌ) sülasi fiili genellikle geçişli (ettirgen) yapar.',
    rule: 'Nehy: لَا + Muzari (cezm)  •  İf‘âl Babı: أَفْعَلَ / يُفْعِلُ (أَخْرَجَ: çıkardı)',
    examples: [
      { en: 'لَا تَتَأَخَّرْ عَنِ الدَّرْسِ', tr: 'Derse geç kalma!' },
      { en: 'أَخْرَجَ الطَّالِبُ الْكِتَابَ', tr: 'Öğrenci kitabı çıkardı.' },
    ],
  },
  'ar-week-29': {
    summary:
      'Harf-i cerler (فِي، عَلَى، إِلَى، مِنْ، عَنْ، بِـ، لِـ) fiillerle birleşerek farklı anlam incelikleri kazandırır. Tef‘îl babı (فَعَّلَ – يُفَعِّلُ – تَفْعِيلٌ) ortadaki harfin şeddelenmesiyle geçişlilik veya çokluk/yoğunluk bildirir.',
    rule: 'Tef‘îl Babı: فَعَّلَ / يُفَعِّلُ / تَفْعِيلٌ (عَلَّمَ: öğretti, دَرَّسَ: ders verdi)',
    examples: [
      { en: 'عَلَّمَ الْمُعَلِّمُ الطُّلَّابَ', tr: 'Öğretmen öğrencilere öğretti.' },
      { en: 'دَرَّسَ الْأُسْتَاذُ اللُّغَةَ الْعَرَبِيَّةَ', tr: 'Hoca Arapça dersi verdi.' },
    ],
  },
  'ar-week-30': {
    summary:
      'Mufâ‘ale babı (فَاعَلَ – يُفَاعِلُ – مُفَاعَلَةٌ) iki taraf arasında karşılıklı yapılan eylemleri (işteşlik) ifade eder. Arapçada dua ve beddua cümleleri çoğu kez mazi fiil kalıbıyla kurulur (بَارَكَ اللَّهُ فِيكَ).',
    rule: 'Mufâ‘ale Babı: فَاعَلَ / يُفَاعِلُ (سَاعَدَ: yardım etti, شَاهَدَ: izledi)',
    examples: [
      { en: 'سَاعَدَ الطَّالِبُ صَدِيقَهُ', tr: 'Öğrenci arkadaşına yardım etti.' },
      { en: 'جَزَاكَ اللَّهُ خَيْرًا', tr: 'Allah seni hayırla mükâfatlandırsın.' },
    ],
  },
  'ar-week-31': {
    summary:
      'İfti‘âl babı (اِفْتَعَلَ – يَفْتَعِلُ – اِفْتِعَالٌ) sülasi köke başta hemze ve ilk harften sonra ت eklenerek oluşur; dönüşlülük, özen gösterme veya karşılıklılık anlamı taşır (اِجْتَمَعَ: toplandı, اِجْتَهَدَ: gayret etti).',
    rule: 'İfti‘âl Babı: اِفْتَعَلَ / يَفْتَعِلُ / اِفْتِعَالٌ (اِسْتَمَعَ: dinledi)',
    examples: [
      { en: 'اِجْتَمَعَ الطُّلَّابُ فِي الصَّفِّ', tr: 'Öğrenciler sınıfta toplandı.' },
      { en: 'اِجْتَهَدَ التِّلْمِيذُ فِي دُرُوسِهِ', tr: 'Öğrenci derslerinde gayret gösterdi.' },
    ],
  },
  'ar-week-32': {
    summary:
      'İsm-i fâil (eylemi yapan) sülasi mücerret fiillerde "فَاعِلٌ" kalıbıyla (كَاتِبٌ: yazan), mezid (üçten fazla harfli) fiillerde ise muzari harfi ötreli "مُـ" yapılıp sondan bir önceki harf esrelenerek (مُعَلِّمٌ، مُسَاعِدٌ) türetilir.',
    rule: 'Sülasi: فَاعِلٌ (كَاتِبٌ)  •  Mezid: مُـ + sondan önceki esre (مُعَلِّمٌ، مُجْتَهِدٌ)',
    examples: [
      { en: 'اَلطَّالِبُ مُجْتَهِدٌ', tr: 'Öğrenci çalışkandır.' },
      { en: 'اَلْمُعَلِّمُ شَارِحٌ لِلدَّرْسِ', tr: 'Öğretmen dersi açıklayandır.' },
    ],
  },
  'ar-week-33': {
    summary:
      'Taaccüb (şaşırma) kalıbı "مَا أَفْعَلَ...!" (Ne kadar da ...!) yapısıyla kurulur (مَا أَجْمَلَ السَّمَاءَ!). İnfi‘âl babı (اِنْفَعَلَ – يَنْفَعِلُ) dönüşlü/edilgen anlam kazandırır (اِنْكَسَرَ: kırıldı, اِنْفَتَحَ: açıldı).',
    rule: 'Taaccüb: مَا أَفْعَلَ + Mansub İsim  •  İnfi‘âl: اِنْفَعَلَ / يَنْفَعِلُ',
    examples: [
      { en: 'مَا أَجْمَلَ هٰذَا الْبَيْتَ!', tr: 'Bu ev ne kadar da güzel!' },
      { en: 'اِنْفَتَحَ الْبَابُ', tr: 'Kapı açıldı.' },
    ],
  },
  'ar-week-34': {
    summary:
      '"لَمْ" cezm edatı muzari fiilin başına gelir, sonunu cezm eder ve anlamı kesin olumsuz geçmiş zamana ("-madı / -medi") çevirir. Tefâ‘ul babı (تَفَاعَلَ – يَتَفَاعَلُ) karşılıklı yapılan veya ortaklaşa gerçekleşen eylemleri anlatır.',
    rule: 'لَمْ + Muzari (cezm) = Olumsuz Mazi  •  Tefâ‘ul: تَفَاعَلَ / يَتَفَاعَلُ (تَعَاوَنَ: yardımlaştı)',
    examples: [
      { en: 'لَمْ يَذْهَبْ إِلَى الْمَدْرَسَةِ', tr: 'Okula gitmedi.' },
      { en: 'تَعَاوَنَ الطُّلَّابُ فِي الْعَمَلِ', tr: 'Öğrenciler işte yardımlaştılar.' },
    ],
  },
  'ar-week-35': {
    summary:
      '2026 WhatsArapp güncel müfredatının 35. hafta konu anlatımı videosudur. Dersi izlerken yeni kalıpları not alıp örnek cümleleri sesli tekrar edin.',
    rule: '2. Kur · 35. Hafta Güncel Video Dersi (21:07)',
    examples: [],
  },
  'ar-week-36': {
    summary:
      '2026 WhatsArapp güncel müfredatının 36. hafta konu anlatımı videosudur. Kısa odak dersiyle haftanın temel kuralını pekiştirin.',
    rule: '2. Kur · 36. Hafta Güncel Video Dersi (8:28)',
    examples: [],
  },
  'ar-week-37': {
    summary:
      '2026 WhatsArapp güncel müfredatının 37. hafta konu anlatımı videosudur. Haftalık gramer özetini dinleyip örneklerle tekrar edin.',
    rule: '2. Kur · 37. Hafta Güncel Video Dersi (5:50)',
    examples: [],
  },
  'ar-week-38': {
    summary:
      '2026 WhatsArapp güncel müfredatının 38. hafta konu anlatımı videosudur. Dersi tamamladıktan sonra “İzlendi İşaretle” ile ilerlemenizi kaydedin.',
    rule: '2. Kur · 38. Hafta Güncel Video Dersi (12:48)',
    examples: [],
  },
  'ar-week-39': {
    summary:
      '2026 WhatsArapp güncel müfredatının 39. hafta konu anlatımı videosudur. Cümle kurulum örneklerini videoyu durdurarak yüksek sesle tekrarlayın.',
    rule: '2. Kur · 39. Hafta Güncel Video Dersi (19:32)',
    examples: [],
  },
  'ar-week-40': {
    summary:
      '2026 WhatsArapp güncel müfredatının 40. hafta konu anlatımı videosudur. Anlatılan kalıpları önceki haftalarla karşılaştırarak pekiştirin.',
    rule: '2. Kur · 40. Hafta Güncel Video Dersi (17:38)',
    examples: [],
  },
  'ar-week-41': {
    summary:
      '2026 WhatsArapp güncel müfredatının 41. hafta konu anlatımı videosudur. Haftalık konuyu dinleyip temel örnekleri defterinize özetleyin.',
    rule: '2. Kur · 41. Hafta Güncel Video Dersi (10:56)',
    examples: [],
  },
  'ar-week-42': {
    summary:
      '2026 WhatsArapp güncel müfredatının 42. hafta konu anlatımı videosudur. Detaylı ders anlatımı boyunca örnek cümleleri tercüme ederek ilerleyin.',
    rule: '2. Kur · 42. Hafta Güncel Video Dersi (31:32)',
    examples: [],
  },
  'ar-week-43': {
    summary:
      '2026 WhatsArapp güncel müfredatının 43. hafta konu anlatımı videosudur. 2. Kur ilerlemenizi bu haftayla birlikte tamamlayıp genel tekrar yapın.',
    rule: '2. Kur · 43. Hafta Güncel Video Dersi (18:40)',
    examples: [],
  },
};
