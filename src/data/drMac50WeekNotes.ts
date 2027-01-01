export interface DrMacWeeklyLessonExample {
  en: string;
  tr: string;
}

export interface DrMacWeeklyLessonRuleItem {
  code: string;
  title: string;
  detail: string;
}

export interface DrMacWeeklyLessonExercise {
  tr: string;
  en: string;
  note?: string;
}

export interface DrMacWeeklyLessonNote {
  summary: string;
  rule: string;
  rules?: DrMacWeeklyLessonRuleItem[];
  examples: DrMacWeeklyLessonExample[];
  exercises?: DrMacWeeklyLessonExercise[];
  sourcePdfUrl?: string;
  sourcePdfLabel?: string;
}

export const DR_MAC_50_WEEK_NOTES: Record<string, DrMacWeeklyLessonNote> = {
  'week-00': {
    summary:
      'WhatsEnglish 50 haftalık sistemin yol haritasını, İngilizce cümle mantığını ezbersiz kavrama yöntemini ve 1. Kur ile 2. Kur konularının nasıl ilerlediğini tanıtır.',
    rule: 'Düzenli tekrar + kısa cümle kurma pratiği = kalıcı İngilizce mantığı',
    examples: [
      { en: 'The book is new.', tr: 'Kitap yenidir.' },
      { en: 'I learn English every week.', tr: 'Her hafta İngilizce öğreniyorum.' },
      { en: 'This method is clear and simple.', tr: 'Bu yöntem açık ve basittir.' },
    ],
  },
  'week-01': {
    summary:
      'İngilizcede fiil bulunmayan isim cümleleri 3 öğeden oluşur: Özne + am / is / are + Yüklem. Özneler belirlidir (özel isim veya zamir değilse başına "the" eklenir), yüklemler belirsiz olur. "Ben" zamiri olan "I" her zaman büyük ve noktasız yazılır; günlük dilde I’m, You’re, He’s, She’s, It’s, We’re, They’re şeklinde kısaltılır.',
    rule: 'Özne (the + İsim / Zamir / Özel İsim) + am / is / are + Yüklem',
    rules: [
      {
        code: '101',
        title: 'Belirti Eki (the)',
        detail:
          'Özel isimler dışındaki kelimeleri belirli hale getirmek için başına "the" eklenir (The flower = Çiçek). Özel isimler (Peter) ve şahıs zamirleri (I, you, he, she, it, we, they) zaten belirli olduğundan "the" almaz.',
      },
      {
        code: '102',
        title: 'İsim Cümlesinin 3 Öğesi',
        detail:
          'İngilizcede isim cümlelerinde 3 temel öğe vardır: Özne + am / is / are + Yüklem. I → am, He / She / It / tekil özne → is, You / We / They / iki özneden oluşan çoğul özne (Peter and Thomas) → are alır.',
      },
      {
        code: '103',
        title: 'Belirli Özne + Belirsiz Yüklem',
        detail:
          'İsim cümlelerinde özneler belirli olur (the eklenir veya özel isim / zamir olur), ardından am / is / are gelir, yüklemler belirsiz olur. Örnek: The flower | is | dirty — Peter | is | old.',
      },
      {
        code: 'Dikkat',
        title: 'Kısaltmalar ve Büyük "I" Kuralı',
        detail:
          '"Ben" zamiri olan "I" cümle ortasında bile her zaman büyük ve noktasız yazılır (i veya İ değil). Kısaltmalar: I am → I’m, You are → You’re, He/She/It is → He’s/She’s/It’s, We are → We’re, They are → They’re.',
      },
    ],
    examples: [
      { en: 'I am old. (I’m old.)', tr: 'Ben yaşlıyım.' },
      { en: 'You are old. (You’re old.)', tr: 'Sen yaşlısın. / Siz yaşlısınız.' },
      { en: 'He / She / It is old. (He’s / She’s / It’s old.)', tr: 'O (erkek / kız / insan harici varlık) yaşlıdır.' },
      { en: 'We are old. / They are old.', tr: 'Biz yaşlıyız. / Onlar yaşlıdır.' },
      { en: 'Peter is old. / Peter and Thomas are old.', tr: 'Peter yaşlıdır. / Peter ile Thomas yaşlıdırlar.' },
      { en: 'The flower is dirty. / The garden is dirty.', tr: 'Çiçek kirlidir. / Bahçe kirlidir.' },
      { en: 'The garden and the house are dirty.', tr: 'Bahçe ve ev kirlidir.' },
    ],
    exercises: [
      { tr: 'Sen gençsin. (genç = young)', en: 'You are young. / You’re young.', note: '102 · You + are' },
      { tr: 'Ben gencim. (genç = young)', en: 'I am young. / I’m young.', note: '102 · Büyük noktasız "I" + am' },
      { tr: 'Öğretmen yaşlıdır. (öğretmen = teacher)', en: 'The teacher is old.', note: '101–103 · Belirli özne "The teacher" + is + sıfat' },
      { tr: 'Çocuk yaşlıdır. (çocuk = child)', en: 'The child is old.', note: '101–103 · Belirli özne "The child" + is + sıfat' },
    ],
  },
  'week-02': {
    summary:
      'Yüklem sıfat değil isim olduğunda "a / an" belirtisizlik eki alır (I am old → sıfat, ek yok; I am a teacher → isim, "a" var). İsim cümlesinde yükleme "the" getirilirse yüklem özneye dönüşür (I am the teacher = Öğretmen benim). Sesli harften önce "a → an", "the (ze) → the (zî)" okunur. Özel isimler ve zamirler "a / the" almaz. İsim cümlesinde soru için "am / is / are" öznenin başına gelir. Dikey uzunlukta "tall", genel uzunlukta "long" kullanılır.',
    rule: 'Belirsiz: a / an + tekil isim  •  Özne dönüşümü: I am the teacher (Öğretmen benim)  •  Soru: Am / Is / Are + Özne + ...?',
    rules: [
      {
        code: '201',
        title: 'Belirtisizlik Eki (a)',
        detail:
          'Yüklemler sıfat yerine isim olduğunda "a" ekini alırlar. "I am old." ("yaşlı" sıfat olduğu için "a" eklenmez) — "I am a teacher." ("öğretmen" isim olduğu için "a" eklenir).',
      },
      {
        code: '202',
        title: '"the" ile Özne Dönüşümü',
        detail:
          'İsim cümlesinde yükleme "the" belirlilik eki getirilirse özneye dönüşür: "I am a teacher" (Ben öğretmenim) ↔ "I am the teacher" (Öğretmen benim) • "You are a child" (Sen çocuksun) ↔ "You are the child" (Çocuk sensin).',
      },
      {
        code: '203',
        title: 'Ses Uyumu (a/an • the: ze/zî)',
        detail:
          '"a" ya da "the"dan sonra sesli harf ile başlayan bir kelime geldiğinde okunuşu kolaylaştırmak için "a" yerine "an" ("An apple"), "the" (ze) yerine "the" (zî) okunur ("The apple" [zî epl], yazımı aynı okunuşu farklı). Sessiz harfte değişim olmaz ("A class", "The class" [ze klas]).',
      },
      {
        code: '204',
        title: 'Belirlilik–Belirsizlik Zorunluluğu',
        detail:
          'İngilizcede tekil isimler (sıfatlar değil) ya belirli ("the") ya da belirsiz ("a / an") olmak zorundadır. "The child came" ve "A child came" doğrudur; "The A child came" (hem belirli hem belirsiz olamaz) ve "Child came" (eksik) bozuk cümledir.',
      },
      {
        code: '205',
        title: 'Özel İsimler ve Zamirler',
        detail:
          'Özel isimler zaten belirli olduğu için "a" ya da "the" ekini almaz ("The Tom" olamaz). Zamirler de (I, you, he, she...) kendiliğinden belirlidir ve "a / the" almaz.',
      },
      {
        code: '206',
        title: 'İsim Cümlesinde Sorular',
        detail:
          'Soru yapılarında "be" fiilinin çekimleri (am, is, are) öznenin başına getirilir. Türkçedeki "mi" soru ekini İngilizcede aramayınız.',
      },
      {
        code: 'Fark',
        title: 'tall ile long Farkı',
        detail:
          'Dikey uzunluklar için "tall" ("The man is tall." = Adam uzundur), dikey harici uzunluklar için "long" ("The car is long." = Araba uzundur, "The music is long." = Müzik uzundur) kullanılır.',
      },
    ],
    examples: [
      { en: 'I am old. / I am a teacher.', tr: 'Ben yaşlıyım (sıfat, ek yok). / Ben öğretmenim (isim, "a" var).' },
      { en: 'I am the teacher. / You are the child.', tr: 'Öğretmen benim. / Çocuk sensin ("the" ile özne dönüşümü).' },
      { en: 'An apple / A class • The apple (zî) / The class (ze)', tr: 'Elma / Sınıf (ses uyumu: sesli önünde "an" ve "zî").' },
      { en: 'The angry brother is tired. / A rich child came.', tr: 'Kızgın kardeş yorgundur. / (Belirsiz bir) Zengin çocuk geldi.' },
      { en: 'Am I a teacher? / Is it far? / Are you ill? / Are we young?', tr: 'Ben öğretmen miyim? / O uzak mı? / Sen hasta mısın? / Biz genç miyiz?' },
      { en: 'The man is tall. / The car is long. / The music is long.', tr: 'Adam uzundur (dikey). / Araba uzundur (genel). / Müzik uzundur.' },
    ],
    exercises: [
      { tr: 'Ben gencim.', en: 'I am young.', note: '201 · "young" sıfat olduğu için "a" almaz' },
      { tr: 'Ben çocuğum.', en: 'I am a child.', note: '201 · "child" isim olduğu için "a" alır' },
      { tr: 'O öğretmendir.', en: 'He is a teacher. / She is a teacher.', note: '202 · "teacher" yüklem' },
      { tr: 'Öğretmen odur.', en: 'He is the teacher. / She is the teacher.', note: '202 · "the" ile özneye dönüştü' },
      { tr: 'Çiçek temizdir.', en: 'The flower is clean.', note: '206 · Olumlu isim cümlesi' },
      { tr: 'Çiçek temiz midir?', en: 'Is the flower clean?', note: '206 · "Is" başa gelir' },
      { tr: 'Ev uzaktır.', en: 'The house is far.', note: '206 · Olumlu isim cümlesi' },
      { tr: 'Ev uzak mıdır?', en: 'Is the house far?', note: '206 · "Is" başa gelir' },
    ],
  },
  'week-03': {
    summary:
      'İsim cümlelerini olumsuz yapmak için yardımcı fiilden (am / is / are) hemen sonra "not" eklenir (I’m not, isn’t, aren’t). Olumsuz sorularda "is / are" sonuna "n’t" eklenir (Isn’t he...?, Aren’t you...?), ancak "ben" çekiminde "not" özneden sonra gelir (Am I not young?). "Yes" ve "No" cümle başında kullanılır.',
    rule: 'Olumsuz: Özne + am/is/are + not  •  Olumsuz Soru: Isn’t / Aren’t + Özne...?  •  Am I not...?',
    rules: [
      {
        code: '301',
        title: 'am / is / are + not ile Olumsuz Yapma',
        detail:
          'İsim cümleleri "am, is, are" yardımcı fiillerinden sonra "not" getirilerek olumsuz yapılır. I am not (I’m not), You/We/They are not (aren’t), He/She/It is not (isn’t).',
      },
      {
        code: '302',
        title: '"not" Ekinin Konumu',
        detail:
          'Olumsuz cümlelerde yardımcı fiilden hemen sonra "not" eki gelir ("He is not lazy", asla "He not is lazy" değildir).',
      },
      {
        code: '303',
        title: 'Türkçe Ek – İngilizce Yardımcı Fiil Eşleşmesi',
        detail:
          'Türkçedeki "Benim, sensin, odur, biziz, sizsiniz, onlardırlar" belirtme eklerinin İngilizce karşılığı olan am / is / are yardımcı fiillerinden hemen sonra "not" eklenir.',
      },
      {
        code: '304',
        title: 'Soru Cümlelerinde Olumsuzluk (Am I not istisnası!)',
        detail:
          'Olumsuz soru yaparken is / are arkasına "n’t" eklenir (Isn’t he young?, Aren’t you young?). Ancak "ben" çekiminde "amn’t" yoktur; "not" özneden sonra gelir: "Am I not young?" (Ben genç değil miyim?). Ayrı yazılışta tüm öznelerde "not" özneden sonra gelebilir (Are you not young?).',
      },
      {
        code: '305',
        title: '"Yes" ve "No" Kullanımı',
        detail:
          '"Yes" (evet) ile "no" (hayır) kelimeleri cümlelerin başında kullanılır ve virgülden sonra tam cümle gelir. Örnek: "Yes, I am a teacher." (Evet, ben öğretmenim.)',
      },
    ],
    examples: [
      { en: 'I am not lazy. (I’m not lazy.)', tr: 'Ben tembel değilim.' },
      { en: 'You aren’t lazy. / He isn’t lazy.', tr: 'Sen tembel değilsin. / O tembel değildir.' },
      { en: 'Am I not young? / Aren’t you young? / Isn’t he young?', tr: 'Ben genç değil miyim? / Sen genç değil misin? / O genç değil mi?' },
      { en: 'Yes, I am a teacher. / No, the school is not near.', tr: 'Evet, ben öğretmenim. / Hayır, okul yakın değildir.' },
      { en: 'The worker is not sad. / The fireman is not a dentist.', tr: 'İşçi üzgün değildir. / İtfaiyeci dişçi değildir.' },
      { en: 'The house and the garden aren’t far.', tr: 'Ev ile bahçe uzak değildirler.' },
      { en: 'Aren’t you ready? / Am I not generous?', tr: 'Hazır değil misin? / Ben cömert değil miyim?' },
    ],
    exercises: [
      { tr: 'Ben gencim.', en: 'I am young.', note: '301 · Olumlu isim cümlesi' },
      { tr: 'Ben genç değilim.', en: 'I am not young. / I’m not young.', note: '301–302 · am + not' },
      { tr: 'Siz gençsiniz.', en: 'You are young.', note: '301 · Olumlu isim cümlesi' },
      { tr: 'Siz genç değilsiniz.', en: 'You are not young. / You aren’t young.', note: '301–302 · are + not' },
      { tr: 'Ben çocuk muyum?', en: 'Am I a child?', note: '304 · Olumlu soru + isim yüklemde "a"' },
      { tr: 'Ben çocuk değil miyim?', en: 'Am I not a child?', note: '304 · "ben" çekiminde "not" özneden sonra!' },
      { tr: 'Sen çocuk musun?', en: 'Are you a child?', note: '304 · Olumlu soru' },
      { tr: 'Sen çocuk değil misin?', en: 'Aren’t you a child?', note: '304 · Bitişik olumsuz soru (veya Are you not a child?)' },
    ],
  },
  'week-04': {
    summary:
      'İngilizcede çoğullar genel olarak "-s" (z, s, sh, x bitişlerinde "-es"; ünsüz+y bitişlerinde "-ies"; -fe bitişlerinde "-ves") ile yapılır; ayrıca man→men, child→children gibi düzensiz çoğullar vardır. Özne çoğul olunca isim yüklem de çoğul olur ama sıfat yüklem her zaman tekil kalır. Çoğul kelimeler asla "a" almaz. Yer edatları (in, on, under, next to, out of) Türkçeye genelde isim tamlamasıyla çevrilir.',
    rule: 'Çoğul: -s / -es / -ies / -ves  •  İsim yüklem çoğul, Sıfat yüklem tekil  •  Edat: in / on / under + the + İsim',
    rules: [
      {
        code: '401',
        title: 'Temel Çoğul Eki (-s)',
        detail:
          'İngilizcede kelimelerin çoğulları sonuna "-s" eklenerek yapılır: book → books, teacher → teachers ("I am a teacher" → "We are teachers").',
      },
      {
        code: '402',
        title: 'z, s, sh, x Bitişlerinde "-es"',
        detail:
          'Sonu z, s, sh, x (ve ch) harfleriyle biten kelimelere okunuşu kolaylaştırmak için "-es" eklenir: brush → brushes, box → boxes, bus → buses, class → classes.',
      },
      {
        code: '403',
        title: 'Ünsüz + "y" Bitişlerinde "-ies"',
        detail:
          'Sonu "y" ile biten ve "y"den önce ünsüz harf bulunan kelimelerde "y" harfi "ie"ye dönüşür ve "-s" alır: city → cities, story → stories, baby → babies, country → countries.',
      },
      {
        code: '404',
        title: 'Çoğul Öznede İsim vs Sıfat Yüklem',
        detail:
          'Özneler çoğul olduğunda İSİM yüklemler de çoğul yapılır ("The sisters are students"), ancak SIFAT yüklemler her zaman tekil kalır ("The sisters are tall", asla "talls" olmaz!).',
      },
      {
        code: '405',
        title: 'Tekil Öznede "the"',
        detail:
          'Tekil kelimeler özne olduklarında belirli hale gelmek için başlarına "the" alırlar: "The man is tall." (Adam uzundur.)',
      },
      {
        code: '406',
        title: 'Çoğul Öznede Belirlilik ve Belirsizlik',
        detail:
          'Çoğul özneler belirli ise başına "the" alır ("The flowers are clean" = Belirli çiçekler temizdir), belirsiz/genel ise ne "the" ne "a" alır ("Flowers are clean" = Çiçekler temizdir). Çoğul kelimeler ASLA "a" almaz.',
      },
      {
        code: '407',
        title: 'Sonu "-fe" ile Biten Kelimeler (-ves)',
        detail:
          'Sonu "fe" ile biten kelimelerde "f" harfi "v"ye dönüşür ve "-s" eklenir: knife → knives (bıçaklar), wife → wives (eşler).',
      },
      {
        code: '408',
        title: 'Düzensiz Çoğullar (Ezber Listesi)',
        detail:
          'Kurala uymayan düzensiz çoğullar: man → men, woman → women, person → people, foot → feet, fish → fish, louse → lice, mouse → mice, child → children, tooth → teeth.',
      },
      {
        code: '409',
        title: 'Dolaylı Tümleç Edatları (in, on, under, next to, out of, with)',
        detail:
          'Dolaylı tümleç edatları Türkçeye genelde isim tamlaması şeklinde çevrilir: on the car (arabanın üstünde), under the car (arabanın altında), next to the cat (kedinin yanında), out of the house (evin dışında/dışına), with Tom (Tom ile beraber). "in" edatı hem tamlamayla hem "-de/-da" ile çevrilebilir: in the car (arabada / arabanın içinde).',
      },
    ],
    sourcePdfUrl: '/assets/aistudio/when_40_konu_df1af462.pdf',
    sourcePdfLabel: '4. Hafta Orijinal Konu PDF',
    examples: [
      { en: 'The sister is a student. → The sisters are students.', tr: 'Kız kardeş öğrencidir. → Kız kardeşler öğrencidir (isim yüklem çoğul).' },
      { en: 'The sisters are tall.', tr: 'Kız kardeşler uzundur (sıfat yüklem tekil kalır).' },
      { en: 'The flowers are clean. / Flowers are clean.', tr: '(Belirli) Çiçekler temizdir. / (Genel) Çiçekler temizdir.' },
      { en: 'The teachers are intelligent. / Teachers are intelligent.', tr: '(Belirli) Öğretmenler zekidir. / (Genel) Öğretmenler zekidir.' },
      { en: 'knife → knives • man → men • child → children • tooth → teeth', tr: 'Düzensiz ve -fe çoğul dönüşümleri.' },
      { en: 'The book is on the car. / The cat is in the house.', tr: 'Kitap arabanın üstünde. / Kedi evde (evin içinde).' },
      { en: 'Lies have short legs.', tr: 'Yalanların kısa bacakları vardır. (4. Hafta Atasözü)' },
    ],
    exercises: [
      { tr: 'çiçekler / bahçeler / okullar / hastaneler', en: 'flowers / gardens / schools / hospitals', note: '401 · Temel -s kuralı' },
      { tr: 'sınıflar', en: 'classes', note: '402 · -s ile bittiği için -es eklenir' },
      { tr: 'ülkeler / tembeller', en: 'countries / lazies', note: '403 · y → ie + s yazım pratiği' },
      { tr: 'Erkek kardeşler öğretmendir.', en: 'The brothers are teachers.', note: '404 · İsim yüklem de çoğul olur' },
      { tr: 'Erkek kardeşler uzaktır.', en: 'The brothers are far.', note: '404 · Sıfat yüklem tekil kalır' },
      { tr: '(Belirli) çocuklar uzaktır.', en: 'The children are far.', note: '406 & 408 · Belirli çoğul + düzensiz "children"' },
      { tr: 'Çocuklar uzaktır. (genel)', en: 'Children are far.', note: '406 · Belirsiz çoğulda "the" ve "a" yok' },
      { tr: 'elmanın üstünde / elmanın altında / köpeğin yanında / elmada', en: 'on the apple / under the apple / next to the dog / in the apple', note: '409 · Dolaylı tümleç edatları' },
      { tr: 'Doktor hastanede.', en: 'The doctor is in the hospital.', note: '409 · "in" = -de / içinde' },
      { tr: 'Kuş arabanın üstünde.', en: 'The bird is on the car.', note: '409 · "on" = üstünde' },
    ],
  },
  'week-05': {
    summary:
      'Fiilin en yalın hali emir kipidir (work = çalış / çalışınız); başına "don’t" konursa yasaklama olur (Don’t work). Geniş zamanda I/You/We/They yalın fiil, He/She/It ise -s / -es / -ies alır. Olumsuzda don’t/doesn’t, soruda Do/Does, olumsuz soruda Don’t/Doesn’t kullanılır ve does/doesn’t gelince fiildeki -s kalkar! Fiil cümlesinde öğe sırası Özne + Fiil + Nesne + Dolaylı Tümleç + Zarf Tümleci şeklindedir. "want" ve "like" geniş zamanla kurulup hem geniş hem şimdiki zaman anlamı verir.',
    rule: 'Emir: (Don’t) + V1  •  Geniş Zaman: Özne + Fiil(-s) + Nesne + Dolaylı Tümleç + Zarf  •  Soru/Olumsuz: Do/Does + V1',
    rules: [
      {
        code: '501–502',
        title: 'Emir Kipi ve Yasaklama Kipi',
        detail:
          'Fiilin en yalın hali emir kipidir (work, sit, eat, do) ve tekil/çoğul aynıdır (work = çalış / çalışınız). Yasaklama için başına "Don’t" eklenir: Don’t work (Çalışma/Çalışmayınız), Don’t sit, Don’t eat, Don’t do.',
      },
      {
        code: '503–504',
        title: 'Geniş Zaman ve 3. Tekil Şahısta "-s"',
        detail:
          'Geniş zaman (-er/-ar) için ayrı ek yoktur; I/You/We/They öznelerinde fiil yalın kalır (I work, I go). 3. tekil şahısta (He / She / It) fiilin sonuna "-s" eklenir: He works, She works.',
      },
      {
        code: '505–506',
        title: 'Fiillerde "-es" ve "-ies" Yazım Kuralları',
        detail:
          'Sesli harfle biten (do → does, go → goes) veya "s" gelince okunuşu zorlaşan (ch, sh, s, x, z) fiillere "-es" eklenir (teach → He teaches). Ünsüz + "y" ile bitenlerde "y" düşer, "-ies" gelir: cry → he cries, try → she tries, study → he studies.',
      },
      {
        code: '507',
        title: 'Geniş Zamanda Olumsuz (don’t / doesn’t)',
        detail:
          'Fiilin başına I/You/We/They için "don’t", He/She/It için "doesn’t" gelir. DİKKAT: "doesn’t" gelince fiilin sonundaki "-s" takısı kalkar! (He doesn’t work — asla "He doesn’t works" değil!)',
      },
      {
        code: '508–509',
        title: 'Geniş Zamanda Olumlu ve Olumsuz Soru',
        detail:
          'Olumlu soru için cümlenin başına "Do / Does" gelir (Do you go?, Does he work?). Olumsuz soru için başa "Don’t / Doesn’t" gelir: Don’t you work?, Don’t you sit? (Oturmaz mısın?), Doesn’t he play?',
      },
      {
        code: '510',
        title: 'Fiil Cümlelerinde Öğe Sıralaması',
        detail:
          'İngilizce fiil cümlelerinde sabit sıra: Özne + Fiil + Nesne + Dolaylı Tümleç + Zarf Tümleci. Örnek: The teacher (Özne) + writes (Fiil) + the book (Nesne) + in the office (Dolaylı Tümleç) + today (Zarf Tümleci).',
      },
      {
        code: '511–512',
        title: 'Fiil Cümlelerinde "a" ile "the" (Tekil ve Çoğul)',
        detail:
          '"The" belirli isimlerde (sıfatlarda değil), "a" belirsiz/herhangi bir tekil isimde kullanılır: The teacher walks (Öğretmen yürür) vs A teacher walks ((Herhangi) bir öğretmen yürür). Çoğul isimler belirli ise "the" alır (The doctors write), belirsiz ise asla "a" almaz (Doctors write).',
      },
      {
        code: '513–514',
        title: 'Nesnede, Öznede ve Dolaylı Tümleçte Belirlilik',
        detail:
          'Türkçede belirtisiz nesne ("Bir kitap yazarım") → "a" (I write a book); belirtili nesne (-ı/-i/-u/-ü almış: "Kitabı yazarım") → "the" (I write the book). Özne, dolaylı tümleç ve zarf tümlecinde Türkçede ayrım olmadığı için varsayılan "the" eklenir (The dentist sleeps in the house); özellikle "herhangi/belirsiz" denmişse "a" kullanılır (A dentist sleeps in a house).',
      },
      {
        code: '515',
        title: '"want" ve "like" Fiillerinin İkili Anlamı',
        detail:
          '"want" (istemek) ve "like" (sevmek) fiilleri sadece geniş zaman kipiyle kullanılır ama Türkçede hem geniş hem şimdiki zaman anlamı taşır: "I want a book" = Kitap isterim / Kitap istiyorum. "I like football" = Futbol severim / Futbol seviyorum.',
      },
    ],
    examples: [
      { en: 'Work! / Don’t work! • Sit! / Don’t sit!', tr: 'Çalış(ınız)! / Çalışma(yınız)! • Otur(unuz)! / Oturma(yınız)!' },
      { en: 'She works. / He teaches. / She goes. / He cries.', tr: 'O çalışır. / O öğretir. / O gider. / O ağlar.' },
      { en: 'I don’t go. / He doesn’t go. / Does she work?', tr: 'Ben gitmem. / O gitmez. / O çalışır mı?' },
      { en: 'Don’t you sit? / Don’t they like tennis? / Doesn’t he play?', tr: 'Oturmaz mısın? / Onlar tenis sevmez mi? / O oynamaz mı?' },
      { en: 'The teacher writes the book in the office today.', tr: 'Öğretmen kitabı bugün ofiste yazar.' },
      { en: 'The dentist sleeps in the house. / A dentist sleeps in a house.', tr: 'Dişçi evde uyur. / (Belirsiz) bir dişçi (herhangi) bir evde uyur.' },
      { en: 'I want a book. / I like the flowers.', tr: 'Kitap isterim (istiyorum). / Çiçekleri severim (seviyorum).' },
    ],
    exercises: [
      { tr: 'Siz çalışırsınız. / O (bayan) çalışır.', en: 'You work. / She works.', note: '503–504 · 3. tekil şahısta -s' },
      { tr: 'O (bayan) ağlar. / O (erkek) dener.', en: 'She cries. / He tries.', note: '506 · ünsüz + y → -ies' },
      { tr: 'Ben gitmem. / Sen gitmezsin. / O gitmez.', en: 'I don’t go. / You don’t go. / He doesn’t go.', note: '507 · doesn’t gelince -es kalkar' },
      { tr: 'Ben gider miyim? / Sen gider misin? / O gider mi?', en: 'Do I go? / Do you go? / Does he go?', note: '508 · Do / Does + yalın fiil' },
      { tr: 'O çalışmaz mı? / Onlar tenis sevmez mi? / Sen oturmaz mısın?', en: 'Doesn’t he work? / Don’t they like tennis? / Don’t you sit?', note: '509 · Olumsuz soru' },
      { tr: 'Hemşire hastanede çalışır.', en: 'The nurse works in the hospital.', note: '510 · Özne + Fiil + Dolaylı Tümleç' },
      { tr: 'Uzun hemşire uzak hastanede çalışır.', en: 'The tall nurse works in the far hospital.', note: '510 · Sıfatlar ismin önüne gelir' },
      { tr: 'Doktor kitabı yazar. / (Belirsiz) bir doktor (herhangi) bir kitap yazar.', en: 'The doctor writes the book. / A doctor writes a book.', note: '511–513 · a vs the' },
      { tr: 'Dişçiler uyur. / (Belirsiz) Dişçiler uyur.', en: 'The dentists sleep. / Dentists sleep.', note: '512 · Çoğul belirsizde "a" yok' },
      { tr: 'Çiçekleri seviyorum. / Çiçek istiyorum.', en: 'I like the flowers. / I want a flower.', note: '515 · want/like geniş zamanla şimdiki anlam verir' },
    ],
  },
  'week-06': {
    summary:
      'Sıklık zarfları (always, usually, often, sometimes, never) bir eylemin ne sıklıkla yapıldığını gösterir ve genelde ana fiilden önce gelir. Sıfat tamlamasında ise sıfat daima ismin önünde yer alır.',
    rule: 'Özne + Sıklık Zarfı + Fiil  •  Sıfat + İsim',
    examples: [
      { en: 'I always wake up early.', tr: 'Ben her zaman erken uyanırım.' },
      { en: 'He never drinks coffee.', tr: 'O asla kahve içmez.' },
      { en: 'She has a red car.', tr: 'Onun kırmızı bir arabası var.' },
    ],
  },
  'week-07': {
    summary:
      'Yeterlik fiilleri (can, may, must gibi modal fiiller) eyleme yetenek, izin veya gereklilik anlamı katar. Bu fiillerden sonra gelen ana fiil her zaman yalın halde kullanılır ve "-s" almaz.',
    rule: 'Özne + can / must / may + Yalın Fiil',
    examples: [
      { en: 'I can speak English.', tr: 'İngilizce konuşabiliyorum.' },
      { en: 'Can you help me?', tr: 'Bana yardım edebilir misin?' },
      { en: 'You must study today.', tr: 'Bugün ders çalışmalısın.' },
    ],
  },
  'week-08': {
    summary:
      '"-ing" eki fiile eklendiğinde "am / is / are" ile birlikte şimdiki zamanı (şu an devam eden eylemi) oluşturur. Ayrıca bazı kullanımlarda fiili isimleştirerek "-mek / -mak" anlamı verir.',
    rule: 'Özne + am / is / are + Fiil-ing',
    examples: [
      { en: 'I am reading a book now.', tr: 'Şu an bir kitap okuyorum.' },
      { en: 'They are playing football.', tr: 'Onlar futbol oynuyorlar.' },
      { en: 'Swimming is good for health.', tr: 'Yüzmek sağlık için iyidir.' },
    ],
  },
  'week-09': {
    summary:
      'Gelecek zaman anlık karar ve tahminlerde "will + yalın fiil" ile, önceden planlanmış niyetlerde ise "am / is / are going to + yalın fiil" kalıbıyla ifade edilir.',
    rule: 'Özne + will + Fiil  •  Özne + am/is/are going to + Fiil',
    examples: [
      { en: 'I will call you tomorrow.', tr: 'Seni yarın arayacağım.' },
      { en: 'She is going to visit Ankara.', tr: 'O Ankara’yı ziyaret edecek.' },
      { en: 'It will rain tonight.', tr: 'Bu gece yağmur yağacak.' },
    ],
  },
  'week-10': {
    summary:
      'Dı’lı geçmiş zaman (Simple Past), geçmişte başlayıp bitmiş eylemleri anlatır. Düzenli fiillere "-ed" eklenir; soru ve olumsuz cümlelerde "did / didn’t" kullanılır ve ana fiil yalın hale döner.',
    rule: 'Olumlu: Özne + V2 (-ed)  •  Soru/Olumsuz: did / didn’t + V1',
    examples: [
      { en: 'I watched a great film yesterday.', tr: 'Dün harika bir film izledim.' },
      { en: 'She didn’t finish the homework.', tr: 'O ödevi bitirmedi.' },
      { en: 'Did you arrive on time?', tr: 'Zamanında vardın mı?' },
    ],
  },
  'week-11': {
    summary:
      'Present Perfect Tense (have / has + V3), geçmişte gerçekleşip etkisi veya sonucu bugüne uzanan durumları ve zamanı belirtilmemiş deneyimleri anlatır.',
    rule: 'Özne + have / has + Fiil (3. Hal / V3)',
    examples: [
      { en: 'I have lost my keys.', tr: 'Anahtarlarımı kaybettim (hâlâ yok).' },
      { en: 'She has visited Istanbul twice.', tr: 'O İstanbul’u iki kez ziyaret etti.' },
      { en: 'We have finished the project.', tr: 'Projeyi bitirdik.' },
    ],
  },
  'week-12': {
    summary:
      'Düzensiz fiiller (Irregular Verbs) geçmiş zamanda "-ed" almaz; 2. halleri (V2) Simple Past, 3. halleri (V3) ise Perfect zamanlar ve edilgen yapılar için ayrı biçimlerde kullanılır.',
    rule: 'V1 (yalın) → V2 (geçmiş) → V3 (perfect / edilgen)',
    examples: [
      { en: 'I went to school early. (go → went)', tr: 'Okula erken gittim.' },
      { en: 'He wrote a long letter. (write → wrote)', tr: 'Uzun bir mektup yazdı.' },
      { en: 'They have seen this movie. (see → seen)', tr: 'Bu filmi gördüler.' },
    ],
  },
  'week-13': {
    summary:
      'Masdar eki (Infinitive: to + fiil), bir fiile "-mek / -mak" anlamı verir ve genellikle "want, need, decide, try, hope" gibi fiillerden sonra amaç veya hedef belirtmek için kullanılır.',
    rule: 'Fiil + to + Yalın Fiil (Infinitive)',
    examples: [
      { en: 'I want to learn English.', tr: 'İngilizce öğrenmek istiyorum.' },
      { en: 'She decided to stay at home.', tr: 'Evde kalmaya karar verdi.' },
      { en: 'We need to leave now.', tr: 'Şimdi ayrılmamız gerekiyor.' },
    ],
  },
  'week-14': {
    summary:
      'Sürekli geçmiş zaman (Past Continuous), geçmişte belirli bir anda devam etmekte olan eylemi ("-yordu") anlatır. Genellikle başka bir geçmiş olayla ("when / while") birlikte kullanılır.',
    rule: 'Özne + was / were + Fiil-ing',
    examples: [
      { en: 'I was sleeping at 10 o’clock.', tr: 'Saat 10’da uyuyordum.' },
      { en: 'They were talking when I entered.', tr: 'Ben girdiğimde konuşuyorlardı.' },
      { en: 'She was cooking dinner.', tr: 'O akşam yemeği pişiriyordu.' },
    ],
  },
  'week-15': {
    summary:
      'Aidiyet (sahiplik) üç temel yolla kurulur: iyelik sıfatları (my, your, his, her), iyelik zamirleri (mine, yours, hers) ve canlı isimlere getirilen "\'s" takısı ile "of" edatı.',
    rule: 'my / his / her + İsim  •  İsim + ’s + İsim  •  A of B',
    examples: [
      { en: 'This is Ali’s notebook.', tr: 'Bu Ali’nin defteridir.' },
      { en: 'Her bag is heavier than mine.', tr: 'Onun çantası benimkinden daha ağır.' },
      { en: 'The roof of the house is red.', tr: 'Evin çatısı kırmızıdır.' },
    ],
  },
  'week-16': {
    summary:
      '"Before" (-den önce) ve "after" (-den sonra) bağlaçları iki olay arasındaki zaman sırasını kurar. Arkalarından tam bir cümle, bir isim ya da "-ing" alan bir fiil gelebilir.',
    rule: 'before / after + Cümle  veya  before / after + Fiil-ing',
    examples: [
      { en: 'Wash your hands before dinner.', tr: 'Yemekten önce ellerini yıka.' },
      { en: 'I drank tea after I came home.', tr: 'Eve geldikten sonra çay içtim.' },
      { en: 'Before leaving, close the door.', tr: 'Çıkmadan önce kapıyı kapat.' },
    ],
  },
  'week-17': {
    summary:
      'Birleşik fiiller (Phrasal Verbs), bir fiilin "up, out, on, off, down" gibi bir edatla birleşip yeni bir anlam kazanmasıyla oluşur. Edat değiştiğinde fiilin anlamı da tamamen değişebilir.',
    rule: 'Ana Fiil + Edat (up / out / on / off / back) = Yeni Anlam',
    examples: [
      { en: 'Please turn off the lights.', tr: 'Lütfen ışıkları kapat.' },
      { en: 'Never give up on your goals.', tr: 'Hedeflerinden asla vazgeçme.' },
      { en: 'I wake up at seven every day.', tr: 'Her gün yedide uyanırım.' },
    ],
  },
  'week-18': {
    summary:
      'Sıfatlar (Adjectives) isimleri niteler ("quick car"), zarflar (Adverbs) ise fiillerin nasıl yapıldığını anlatır ("drive quickly"). Çoğu zarf sıfatın sonuna "-ly" eklenerek türetilir.',
    rule: 'Sıfat + İsim  •  Fiil + Zarf (Sıfat + -ly)',
    examples: [
      { en: 'He is a careful driver.', tr: 'O dikkatli bir sürücüdür.' },
      { en: 'He drives carefully.', tr: 'O dikkatli sürer.' },
      { en: 'She speaks English fluently.', tr: 'O akıcı bir şekilde İngilizce konuşur.' },
    ],
  },
  'week-19': {
    summary:
      'Zamanların doğru seçimi cümledeki zaman ipuçlarına bağlıdır: alışkanlıklar Simple Present, şu anki eylem Present Continuous, bitmiş zamanlı geçmiş Simple Past, etkisi süren eylem Present Perfect ister.',
    rule: 'every day (Geniş) • now (Şimdiki) • yesterday (V2) • since/already (have+V3)',
    examples: [
      { en: 'I work here every day.', tr: 'Her gün burada çalışırım.' },
      { en: 'I am working on a report right now.', tr: 'Şu an bir rapor üzerinde çalışıyorum.' },
      { en: 'I worked late yesterday.', tr: 'Dün geç saate kadar çalıştım.' },
    ],
  },
  'week-20': {
    summary:
      'Özne sıfat cümleleri (Subject Relative Clauses), bir ismi niteleyen yan cümlede "who" (insanlar için), "which" (nesneler için) veya "that" bağlaçlarının özne görevinde kullanılmasıyla kurulur.',
    rule: 'İsim + who / which / that + Fiil ...',
    examples: [
      { en: 'The man who lives next door is a doctor.', tr: 'Yan dairede yaşayan adam doktordur.' },
      { en: 'The book which explains grammar is useful.', tr: 'Grameri açıklayan kitap faydalıdır.' },
      { en: 'Students that study regularly succeed.', tr: 'Düzenli çalışan öğrenciler başarılı olur.' },
    ],
  },
  'week-21': {
    summary:
      'Nesne sıfat cümlelerinde (Object Relative Clauses) "who / which / that" bağlacından sonra yeni bir özne ve fiil gelir. Bağlaç nesne konumunda olduğu için günlük dilde düşürülebilir.',
    rule: 'İsim + (who / which / that) + Özne + Fiil',
    examples: [
      { en: 'The book (that) I bought is very good.', tr: 'Satın aldığım kitap çok iyi.' },
      { en: 'The friend (who) we met was kind.', tr: 'Tanıştığımız arkadaş nazikti.' },
      { en: 'This is the song (which) I like most.', tr: 'Bu en çok sevdiğim şarkıdır.' },
    ],
  },
  'week-22': {
    summary:
      'İsim cümlesi ve sıfat cümlesi bir araya geldiğinde, niteleyen yan cümle ismin hemen arkasına yerleşerek Türkçedeki "-en / -an / -dığı" eklerinin görevini üstlenir.',
    rule: 'Ana İsim + [who / which / that + Niteleyen Cümle] + Ana Fiil',
    examples: [
      { en: 'The tea that is on the desk is cold.', tr: 'Masanın üstünde olan çay soğuktur.' },
      { en: 'The city where I was born is quiet.', tr: 'Doğduğum şehir sakindir.' },
      { en: 'The girl who is smiling is my sister.', tr: 'Gülümseyen kız benim kardeşimdir.' },
    ],
  },
  'week-23': {
    summary:
      '"When, as soon as, until" gibi zaman bağlaçlarından sonra gelecek anlamı olsa bile geniş zaman kullanılır; ana cümlede ise olasılık ve gelecek için "will / may / might" yer alır.',
    rule: 'When / Until + Geniş Zaman, Özne + will / may / might + V1',
    examples: [
      { en: 'I will text you when I arrive.', tr: 'Vardığımda sana mesaj atacağım.' },
      { en: 'It may rain when we go out.', tr: 'Dışarı çıktığımızda yağmur yağabilir.' },
      { en: 'Wait here until the bus comes.', tr: 'Otobüs gelene kadar burada bekle.' },
    ],
  },
  'week-24': {
    summary:
      '"Can" şimdiki, "could" geçmiş yetenek; "be able to" ise tüm zamanlarda "-ebilmek" verir. İsm-i tafdil (Karşılaştırma / Üstünlük) kısa sıfatlarda "-er / the -est", uzunlarda "more / the most" ile kurulur.',
    rule: 'can / could / will be able to  •  taller than / the tallest',
    examples: [
      { en: 'You will be able to speak fluently.', tr: 'Akıcı konuşabileceksin.' },
      { en: 'Ankara is colder than Izmir.', tr: 'Ankara İzmir’den daha soğuktur.' },
      { en: 'This is the most important lesson.', tr: 'Bu en önemli derstir.' },
    ],
  },
  'week-25': {
    summary:
      'Şart cümleleri (Conditionals) "if" (eğer) ile kurulur. Type 1 gerçek ve mümkün geleceği (If + geniş zaman, will + V1), Type 2 ise şimdiki hayali durumları (If + V2, would + V1) anlatır.',
    rule: 'Type 1: If + V1, will + V1  •  Type 2: If + V2, would + V1',
    examples: [
      { en: 'If it rains, we will stay inside.', tr: 'Yağmur yağarsa içeride kalacağız.' },
      { en: 'If you study hard, you will pass.', tr: 'Sıkı çalışırsan geçersin.' },
      { en: 'If I had more time, I would travel.', tr: 'Daha fazla zamanım olsaydı seyahat ederdim.' },
    ],
  },
  'week-26': {
    summary:
      '"As" kelimesi bağlama göre birden fazla görev üstlenir: "-iken" (zaman), "çünkü / -dığı için" (sebep), "-olarak" (görev) ve "as ... as" kalıbıyla "... kadar" (eşitlik karşılaştırması).',
    rule: 'as + Cümle (-iken / çünkü)  •  as + İsim (-olarak)  •  as + Sıfat + as',
    examples: [
      { en: 'He works as a teacher.', tr: 'O öğretmen olarak çalışır.' },
      { en: 'As it was late, we took a taxi.', tr: 'Geç olduğu için taksiye bindik.' },
      { en: 'This bag is as light as a feather.', tr: 'Bu çanta tüy kadar hafiftir.' },
    ],
  },
  'week-27': {
    summary:
      'Türkçedeki "-meli / -malı" anlamı dereceye göre ayrılır: tavsiye için "should", güçlü kişisel zorunluluk için "must", dış kaynaklı kural veya mecburiyet için "have to" kullanılır.',
    rule: 'should (tavsiye)  •  must (güçlü gereklilik)  •  have to (zorunluluk)',
    examples: [
      { en: 'You should drink more water.', tr: 'Daha fazla su içmelisin.' },
      { en: 'We must respect each other.', tr: 'Birbirimize saygı göstermeliyiz.' },
      { en: 'I have to wear a uniform at work.', tr: 'İşte üniforma giymek zorundayım.' },
    ],
  },
  'week-28': {
    summary:
      'Present Perfect Continuous (have / has been + V-ing), geçmişte başlayıp hâlâ süren eylemlerin sürekliliğini vurgular. "Ever" ise sorularda "hiç ... yaptın mı?" anlamıyla deneyim sorar.',
    rule: 'Özne + have/has been + V-ing  •  Have you ever + V3?',
    examples: [
      { en: 'I have been studying for two hours.', tr: 'İki saattir ders çalışıyorum.' },
      { en: 'It has been raining since morning.', tr: 'Sabahtan beri yağmur yağıyor.' },
      { en: 'Have you ever been to Bursa?', tr: 'Hiç Bursa’ya gittin mi?' },
    ],
  },
  'week-29': {
    summary:
      'Edilgen yapı (Passive Voice), eylemi yapan değil eylemden etkilenen nesne önemli olduğunda kullanılır. Tüm zamanlarda temel formül "be" fiilinin uygun zaman çekimi + fiilin 3. halidir (V3).',
    rule: 'Nesne + be (am/is/are/was/were/will be) + V3 (+ by ...)',
    examples: [
      { en: 'English is spoken all over the world.', tr: 'İngilizce tüm dünyada konuşulur.' },
      { en: 'The bridge was built in 1995.', tr: 'Köprü 1995’te inşa edildi.' },
      { en: 'The email will be sent today.', tr: 'E-posta bugün gönderilecek.' },
    ],
  },
  'week-30': {
    summary:
      'Fiillere eklenen "-er" eki o işi yapan kişiyi veya aracı türetir (teach → teacher). "-ing" eki ise fiilden isim (reading) veya etken sıfat (interesting) oluşturur.',
    rule: 'Fiil + -er = Yapan kişi/alet  •  Fiil + -ing = Eylem ismi / Etken sıfat',
    examples: [
      { en: 'A good writer reads every day.', tr: 'İyi bir yazar her gün okur.' },
      { en: 'This documentary is very interesting.', tr: 'Bu belgesel çok ilginç.' },
      { en: 'Reading improves your vocabulary.', tr: 'Okumak kelime hazineni geliştirir.' },
    ],
  },
  'week-31': {
    summary:
      '"-ing" eki cümle başında veya içinde "-erek / -arak" şeklinde zarf-fiil görevi görerek aynı anda gerçekleşen ikinci eylemi bağlar. Sayılar ise nicelik, sıra (first, second) ve tarih ifadelerinde kullanılır.',
    rule: 'Fiil-ing + ... (-erek / -arak)  •  1st (first), 2nd (second), 3rd (third)',
    examples: [
      { en: 'She walked out smiling.', tr: 'Gülümseyerek dışarı çıktı.' },
      { en: 'Listening carefully, he took notes.', tr: 'Dikkatlice dinleyerek not aldı.' },
      { en: 'He finished in third place.', tr: 'Üçüncü sırada bitirdi.' },
    ],
  },
  'week-32': {
    summary:
      '"Used to + V1" geçmişte düzenli yapılan ama artık bırakılmış alışkanlıkları ("-erdi") anlatır. Past Perfect Continuous (had been + V-ing) ise geçmişteki bir olaydan önce ne kadar süredir devam eden bir eylem olduğunu gösterir.',
    rule: 'Özne + used to + V1  •  Özne + had been + V-ing',
    examples: [
      { en: 'I used to live in a small town.', tr: 'Eskiden küçük bir kasabada yaşardım.' },
      { en: 'She didn’t use to drink coffee.', tr: 'Eskiden kahve içmezdi.' },
      { en: 'They had been waiting for an hour before the train came.', tr: 'Tren gelmeden önce bir saattir bekliyorlardı.' },
    ],
  },
  'week-33': {
    summary:
      'Rivayet anlatımı (Reported Speech), başkasının sözünü doğrudan tırnak içine almadan aktarmaktır. Aktaran fiil geçmiş zamandaysa (said / told), aktarılan cümlenin zamanı genellikle bir derece geçmişe kayar.',
    rule: 'Özne + said (that) / told + Kişi + (Bir derece geçmiş zaman)',
    examples: [
      { en: 'He said (that) he was tired.', tr: 'Yorgun olduğunu söyledi.' },
      { en: 'She told me she would come later.', tr: 'Bana daha sonra geleceğini söyledi.' },
      { en: 'They said they had finished the work.', tr: 'İşi bitirdiklerini söylediler.' },
    ],
  },
  'week-34': {
    summary:
      'Ettirgenlik kalıpları (Causative Verbs) bir işi kendi yapmayıp başkasına yaptırdığımızı anlatır. "Have / get + nesne + V3" bir şeyi yaptırmak, "make + kişi + V1" ise birine zorla/sebep olarak yaptırmaktır.',
    rule: 'have / get + Nesne + V3  •  make / let + Kişi + V1',
    examples: [
      { en: 'I had my car repaired yesterday.', tr: 'Dün arabamı tamir ettirdim.' },
      { en: 'She got her hair cut.', tr: 'Saçını kestirdi.' },
      { en: 'The teacher made us repeat the sentence.', tr: 'Öğretmen bize cümleyi tekrar ettirdi.' },
    ],
  },
  'week-35': {
    summary:
      'Question Tag (Eklenti Soru), cümlenin sonuna "değil mi?" anlamı katarak onay ister. Ana cümle olumluysa eklenti olumsuz, ana cümle olumsuzsa eklenti olumlu kurulur ve aynı yardımcı fiil kullanılır.',
    rule: 'Olumlu Cümle, olumsuz yardımcı + zamir?  •  Olumsuz Cümle, olumlu yardımcı + zamir?',
    examples: [
      { en: 'You are a student, aren’t you?', tr: 'Sen öğrencisin, değil mi?' },
      { en: 'She doesn’t live here, does she?', tr: 'O burada yaşamıyor, değil mi?' },
      { en: 'They came early, didn’t they?', tr: 'Erken geldiler, değil mi?' },
    ],
  },
  'week-36': {
    summary:
      'Kısa cevaplarda tüm cümleyi tekrar etmek yerine "Yes / No + zamir + yardımcı fiil" kullanılır. Ayrıca "So do I" (Ben de) ve "Neither do I" (Ben de değil) kalıplarıyla hızlı katılım sağlanır.',
    rule: 'Yes, I do / No, I don’t  •  So / Neither + Yardımcı Fiil + Özne',
    examples: [
      { en: 'Do you like tea? — Yes, I do.', tr: 'Çay sever misin? — Evet, severim.' },
      { en: 'I love traveling. — So do I.', tr: 'Seyahat etmeyi severim. — Ben de.' },
      { en: 'I can’t swim. — Neither can I.', tr: 'Yüzemem. — Ben de yüzemem.' },
    ],
  },
  'week-37': {
    summary:
      'Sayılamayan isimler (water, information, advice, money, bread) çoğul "-s" ve "a / an" almaz, daima tekil fiille kullanılır. Miktar belirtmek için "some, much, a little, a piece of" gibi ifadeler seçilir.',
    rule: 'Sayılamayan İsim + Tekil Fiil (is)  •  a piece of / a cup of / much',
    examples: [
      { en: 'This information is very helpful.', tr: 'Bu bilgi çok faydalıdır.' },
      { en: 'Can you give me a piece of advice?', tr: 'Bana bir tavsiye verebilir misin?' },
      { en: 'There isn’t much milk left.', tr: 'Çok fazla süt kalmadı.' },
    ],
  },
  'week-38': {
    summary:
      'Saatleri söylerken tam saatlerde "o’clock", geçelerde "past", kalalarda "to" kullanılır. Çeyrek için "a quarter", buçuk için "half past" ifadeleri tercih edilir; dijital okunuşta önce saat sonra dakika söylenir.',
    rule: 'Dakika + past / to + Saat  •  half past / a quarter to',
    examples: [
      { en: 'It is seven o’clock.', tr: 'Saat yedi.' },
      { en: 'It is half past eight.', tr: 'Saat sekiz buçuk.' },
      { en: 'It is a quarter to ten.', tr: 'Saat ona çeyrek var.' },
    ],
  },
  'week-39': {
    summary:
      '"-ing" eki üç ana rolde karşımıza çıkar: sürekli zamanlar, fiil-isim (Gerund) ve sıfat/zarf-fiil. Şaşırma kalıpları ise "What a + sıfat + isim!" veya "How + sıfat!" yapılarıyla duygusal vurgu yapar.',
    rule: 'What (a/an) + Sıfat + İsim!  •  How + Sıfat / Zarf!',
    examples: [
      { en: 'What a beautiful day!', tr: 'Ne güzel bir gün!' },
      { en: 'How fast he runs!', tr: 'Ne kadar hızlı koşuyor!' },
      { en: 'Thank you for helping me.', tr: 'Bana yardım ettiğin için teşekkür ederim.' },
    ],
  },
  'week-40': {
    summary:
      'Ara cümleler (Non-defining Relative Clauses & Parentheticals), cümle içinde iki virgül arasında ek bilgi verir. Bu kısım cümleden çıkarılsa bile ana cümlenin temel anlamı eksiksiz kalır.',
    rule: 'Özne, [ek bilgi / who / which], Ana Fiil ...',
    examples: [
      { en: 'My uncle, who lives in Bursa, is visiting us.', tr: 'Bursa’da yaşayan amcam bizi ziyaret ediyor.' },
      { en: 'This book, which I read last year, changed my view.', tr: 'Geçen yıl okuduğum bu kitap bakış açımı değiştirdi.' },
      { en: 'The exam, to be honest, was easier than expected.', tr: 'Sınav, dürüst olmak gerekirse, beklenenden kolaydı.' },
    ],
  },
  'week-41': {
    summary:
      'Bir eylemin kendisi özne yapıldığında "To + V1" (masdar) veya "V-ing" başa gelebilir. Modern İngilizcede masdar özne çoğu zaman "It is + sıfat + to + V1" kalıbıyla daha akıcı ifade edilir.',
    rule: 'To + V1 + is + Sıfat ...  ≈  It is + Sıfat + to + V1',
    examples: [
      { en: 'To learn a new language takes patience.', tr: 'Yeni bir dil öğrenmek sabır ister.' },
      { en: 'It is easy to understand this rule.', tr: 'Bu kuralı anlamak kolaydır.' },
      { en: 'It is important to practice daily.', tr: 'Her gün pratik yapmak önemlidir.' },
    ],
  },
  'week-42': {
    summary:
      '"How, why, when, what, where" soru sözcükleri cümle içinde bağlaç görevi gördüğünde artık soru devrikliği yapılmaz; arkalarından düz cümle sırasıyla (Özne + Fiil) devam edilir.',
    rule: 'Ana Cümle + how / why / when / what + Özne + Fiil',
    examples: [
      { en: 'I don’t know why he left early.', tr: 'Neden erken ayrıldığını bilmiyorum.' },
      { en: 'Tell me what you need.', tr: 'Bana neye ihtiyacın olduğunu söyle.' },
      { en: 'Do you remember when the class starts?', tr: 'Dersin ne zaman başladığını hatırlıyor musun?' },
    ],
  },
  'week-43': {
    summary:
      '"Give, send, show, tell, buy, offer" gibi fiiller hem dolaylı (kişi) hem dolaysız (nesne) iki nesne alabilir. Kişi başa gelirse edat gerekmez; nesne başa alınırsa kişinin önüne "to" veya "for" konur.',
    rule: 'Fiil + Kişi + Nesne  ≈  Fiil + Nesne + to / for + Kişi',
    examples: [
      { en: 'She gave me a gift. / She gave a gift to me.', tr: 'Bana bir hediye verdi.' },
      { en: 'I sent him an email.', tr: 'Ona bir e-posta gönderdim.' },
      { en: 'He bought a jacket for his son.', tr: 'Oğlu için bir ceket aldı.' },
    ],
  },
  'week-44': {
    summary:
      'İngilizcede öznesi belirli bir kişi olmayan veya zikredilmeyen genel ifadelerde "There is / There are", genel "you / one / they" özneleri ya da edilgen yapılar kullanılır.',
    rule: 'There is/are (Var)  •  It is said that... (Söylenir ki...)',
    examples: [
      { en: 'There is a pharmacy near here.', tr: 'Buralarda bir eczane var.' },
      { en: 'It is believed that sleep improves memory.', tr: 'Uykunun hafızayı güçlendirdiğine inanılır.' },
      { en: 'You never know what might happen.', tr: 'Ne olacağını asla bilemezsin.' },
    ],
  },
  'week-45': {
    summary:
      'Dolaylı evet/hayır sorularında "-ip -mediği" anlamı için "whether" veya "if" kullanılır. "Or not" hemen bitişik geldiğinde veya cümle başında/edat sonrasında yalnızca "whether" tercih edilir.',
    rule: 'wonder / ask / know + whether / if + Özne + Fiil',
    examples: [
      { en: 'I wonder if she will join us.', tr: 'Bize katılıp katılmayacağını merak ediyorum.' },
      { en: 'We don’t know whether it is true or not.', tr: 'Bunun doğru olup olmadığını bilmiyoruz.' },
      { en: 'Whether we go depends on the weather.', tr: 'Gidip gitmeyeceğimiz havaya bağlı.' },
    ],
  },
  'week-46': {
    summary:
      'Yapım ekleri (Prefixes & Suffixes) kelimenin anlamını veya türünü değiştirir: "un-, dis-, im-" olumsuzluk verirken; "-tion, -ment, -ness" isim, "-ful, -less, -able" ise sıfat türetir.',
    rule: 'Ön Ek (un-/re-/dis-) + Kök + Son Ek (-ness/-ful/-tion/-able)',
    examples: [
      { en: 'happy → unhappy → happiness', tr: 'mutlu → mutsuz → mutluluk' },
      { en: 'care → careful / careless', tr: 'dikkat → dikkatli / dikkatsiz' },
      { en: 'develop → development', tr: 'geliştirmek → gelişim' },
    ],
  },
  'week-47': {
    summary:
      'Bir eylemin amacını ("-mek için") belirtmek için "to + yalın fiil" (veya daha vurgulu olarak "in order to / so as to") kullanılır. Türkçedeki "için" kelimesinden dolayı fiil önüne "for" konmaz.',
    rule: 'Ana Cümle + (in order) to + Yalın Fiil (-mek için)',
    examples: [
      { en: 'I went to the market to buy fruit.', tr: 'Meyve almak için markete gittim.' },
      { en: 'She studies hard to pass the exam.', tr: 'Sınavı geçmek için sıkı çalışıyor.' },
      { en: 'He left early in order to catch the train.', tr: 'Treni yakalamak için erken çıktı.' },
    ],
  },
  'week-48': {
    summary:
      '"Whose" sahiplik ilgisi kurar ("kimin / -in ...sı") ve arkasından doğrudan isim gelir. "Whom" ise "who"nun nesne halidir; özellikle edatlardan sonra (to whom, with whom) resmi dilde kullanılır.',
    rule: 'İsim + whose + İsim  •  Edat + whom + Özne + Fiil',
    examples: [
      { en: 'The student whose phone rang apologized.', tr: 'Telefonu çalan öğrenci özür diledi.' },
      { en: 'This is the author whose books I admire.', tr: 'Kitaplarına hayran olduğum yazar budur.' },
      { en: 'The person with whom I spoke was helpful.', tr: 'Konuştuğum kişi çok yardımcıydı.' },
    ],
  },
  'week-49': {
    summary:
      '"Had better + yalın fiil" güçlü tavsiye veya uyarı verir ("-sen iyi olur, yoksa olumsuz sonuç doğar"). İçinde "had" geçmesine rağmen geçmiş zaman değil, şimdiki veya gelecek zaman bildirir.',
    rule: 'Özne + had better (’d better) + (not) + Yalın Fiil',
    examples: [
      { en: 'You had better take an umbrella.', tr: 'Yanına şemsiye alsan iyi olur.' },
      { en: 'We’d better hurry or we will miss the bus.', tr: 'Acele etsek iyi olur yoksa otobüsü kaçıracağız.' },
      { en: 'You’d better not forget this deadline.', tr: 'Bu son teslim tarihini unutmaman iyi olur.' },
    ],
  },
  'week-50': {
    summary:
      'Soru sözcüğü (Who, What, Which) cümlenin nesnesini soruyorsa "do / does / did" yardımcı fiili kullanılır. Ancak soru sözcüğü doğrudan eylemi yapan özneyi soruyorsa "do / did" kullanılmaz, fiil doğrudan çekimlenir.',
    rule: 'Nesne Sorusu: Who did you call?  •  Özne Sorusu: Who called you?',
    examples: [
      { en: 'Who called you last night? (Özne sorusu)', tr: 'Dün gece seni kim aradı?' },
      { en: 'Who did you call last night? (Nesne sorusu)', tr: 'Dün gece kimi aradın?' },
      { en: 'What happened here? / What did you see?', tr: 'Burada ne oldu? / Ne gördün?' },
    ],
  },
};
