import imgEnWeek1 from '../assets/images/story_en_week1_village_1798403857333.jpg';
import imgEnWeek2 from '../assets/images/story_en_week2_hospital_1798403858501.jpg';
import imgEnWeek3 from '../assets/images/story_en_week3_city_1798403859134.jpg';
import imgArWeek1 from '../assets/images/story_ar_week1_sea_1798403858946.jpg';
import imgArWeek2 from '../assets/images/story_ar_week2_garden_1798403860318.jpg';
import imgArWeek4 from '../assets/images/story_ar_week4_university_1798403859696.jpg';

export interface DrMacStorySentence {
  id: string;
  target: string;
  reading: string;
  tr: string;
  grammarHint: string;
}

export interface DrMacStoryVocab {
  word: string;
  tr: string;
}

export interface DrMacStory {
  id: string;
  variant: 'dr-mac' | 'dr-mac-2';
  weekScopeLabel: string;
  chapterNo: number;
  titleTarget: string;
  titleTr: string;
  subtitle: string;
  grammarSummary: string;
  imageSrc: string;
  imageAlt: string;
  imageObjectPosition?: string;
  sceneCaption: string;
  vocab: DrMacStoryVocab[];
  sentences: DrMacStorySentence[];
}

export const DR_MAC1_STORIES: DrMacStory[] = [
  {
    id: 'en-story-w1',
    variant: 'dr-mac',
    weekScopeLabel: '1. Hafta',
    chapterNo: 1,
    titleTarget: 'The Happy Village and the Clean Garden',
    titleTr: 'Mutlu Köy ve Temiz Bahçe',
    subtitle: '1. Hafta · İsim Cümlesi (the · is / are · and)',
    grammarSummary:
      'Belirti eki (the), tekil ve çoğul isim cümleleri (is / are), iki sıfatı veya iki özneyi “and” ile bağlama.',
    imageSrc: imgEnWeek1,
    imageAlt:
      'Güneşli yeşil bir köy, temiz bahçeli taş bir ev, yakında bir okul ve bahçede gülümseyen çocuklar',
    sceneCaption: 'Köyde güneşli bir sabah: temiz bahçe, yakın okul ve mutlu çocuklar.',
    vocab: [
      { word: 'village', tr: 'köy' },
      { word: 'garden', tr: 'bahçe' },
      { word: 'house', tr: 'ev' },
      { word: 'school', tr: 'okul' },
      { word: 'child', tr: 'çocuk' },
      { word: 'brother', tr: 'erkek kardeş' },
      { word: 'sister', tr: 'kız kardeş' },
      { word: 'clean', tr: 'temiz' },
      { word: 'near', tr: 'yakın' },
      { word: 'far', tr: 'uzak' },
      { word: 'happy', tr: 'mutlu' },
      { word: 'young', tr: 'genç' },
    ],
    sentences: [
      {
        id: 'en-s1-01',
        target: 'The village is clean and happy.',
        reading: 'Dı vilic iz kliin end hepi.',
        tr: 'Köy temiz ve mutludur.',
        grammarHint: 'The + tekil isim + is + iki sıfat (and)',
      },
      {
        id: 'en-s1-02',
        target: 'The house is near and the garden is clean.',
        reading: 'Dı haus iz niır end dı gardın iz kliin.',
        tr: 'Ev yakındır ve bahçe temizdir.',
        grammarHint: 'İki ayrı isim cümlesinin “and” ile birleştirilmesi',
      },
      {
        id: 'en-s1-03',
        target: 'The school is near, and the city is far.',
        reading: 'Dı skuul iz niır, end dı siti iz far.',
        tr: 'Okul yakındır ve şehir uzaktır.',
        grammarHint: 'near (yakın) – far (uzak) zıt anlamlı sıfatlar',
      },
      {
        id: 'en-s1-04',
        target: 'The child is young and happy.',
        reading: 'Dı çayld iz yang end hepi.',
        tr: 'Çocuk genç ve mutludur.',
        grammarHint: 'Tekil özne (the child) + is',
      },
      {
        id: 'en-s1-05',
        target: 'The brother and the sister are happy.',
        reading: 'Dı bradır end dı sistır ar hepi.',
        tr: 'Erkek kardeş ile kız kardeş mutludurlar.',
        grammarHint: 'İki özne “and” ile birleşince yüklem “are” olur',
      },
      {
        id: 'en-s1-06',
        target: 'The city is rich and big.',
        reading: 'Dı siti iz riç end big.',
        tr: 'Şehir zengin ve büyüktür.',
        grammarHint: 'The city + is + sıfat',
      },
      {
        id: 'en-s1-07',
        target: 'You are young and happy.',
        reading: 'Yu ar yang end hepi.',
        tr: 'Sen genç ve mutlusun.',
        grammarHint: '“You” zamiri her zaman “are” alır',
      },
    ],
  },
  {
    id: 'en-story-w1-2',
    variant: 'dr-mac',
    weekScopeLabel: '1–2. Hafta (Kümülatif)',
    chapterNo: 2,
    titleTarget: 'The Doctor, the Teacher, and the Hospital',
    titleTr: 'Doktor, Öğretmen ve Hastane',
    subtitle: '1–2. Hafta Kümülatif · the + a / an + Soru Cümlesi',
    grammarSummary:
      '1. hafta isim cümlelerine ek olarak belirtisizlik eki (a / an) ve yardımcı fiili başa alarak soru sorma (Is / Are ...?).',
    imageSrc: imgEnWeek2,
    imageAlt:
      'Temiz bir hastane ve yakınındaki okul önünde gülümseyen doktor, öğretmen ve mühendis',
    sceneCaption: 'Köyden kasabaya yolculuk: doktor, öğretmen, mühendis ve yeni hastane.',
    vocab: [
      { word: 'hospital', tr: 'hastane' },
      { word: 'doctor', tr: 'doktor' },
      { word: 'teacher', tr: 'öğretmen' },
      { word: 'engineer', tr: 'mühendis' },
      { word: 'dentist', tr: 'dişçi' },
      { word: 'intelligent', tr: 'zeki' },
      { word: 'easy', tr: 'kolay' },
      { word: 'difficult', tr: 'zor' },
      { word: 'cold', tr: 'soğuk' },
      { word: 'hot', tr: 'sıcak' },
    ],
    sentences: [
      {
        id: 'en-s2-01',
        target: 'The hospital is clean and near the school.',
        reading: 'Dı hospitıl iz kliin end niır dı skuul.',
        tr: 'Hastane temizdir ve okula yakındır.',
        grammarHint: '1. Hafta tekrarı: The + isim + is',
      },
      {
        id: 'en-s2-02',
        target: 'The brother is a doctor, and the sister is a teacher.',
        reading: 'Dı bradır iz e daktır, end dı sistır iz e tiiçır.',
        tr: 'Erkek kardeş bir doktordur ve kız kardeş bir öğretmendir.',
        grammarHint: 'Sessiz harf sesiyle başlayan mesleklerden önce “a” gelir',
      },
      {
        id: 'en-s2-03',
        target: 'Is the friend an engineer?',
        reading: 'İz dı frend en enciniır?',
        tr: 'Arkadaş bir mühendis midir?',
        grammarHint: 'Sesli harf sesiyle başlayan “engineer” önünde “an” + soru için “Is” başta',
      },
      {
        id: 'en-s2-04',
        target: 'Yes, the engineer is intelligent and young.',
        reading: 'Yes, di enciniır iz intelicınt end yang.',
        tr: 'Evet, mühendis zeki ve gençtir.',
        grammarHint: 'Sesli harf önünde “the” → “di” diye okunur',
      },
      {
        id: 'en-s2-05',
        target: 'Is the school difficult?',
        reading: 'İz dı skuul difikılt?',
        tr: 'Okul zor mudur?',
        grammarHint: 'Is + the + isim + sıfat? soru kalıbı',
      },
      {
        id: 'en-s2-06',
        target: 'No, the school is easy and the teacher is happy.',
        reading: 'Nou, dı skuul iz iizi end dı tiiçır iz hepi.',
        tr: 'Hayır, okul kolaydır ve öğretmen mutludur.',
        grammarHint: 'easy (kolay) – difficult (zor) zıt kavramları',
      },
      {
        id: 'en-s2-07',
        target: 'Is the water cold or hot?',
        reading: 'İz dı votır kould or hat?',
        tr: 'Su soğuk mudur, sıcak mıdır?',
        grammarHint: 'Soru cümlesinde “Is” başa gelir',
      },
      {
        id: 'en-s2-08',
        target: 'You are a good doctor and a happy friend.',
        reading: 'Yu ar e gud daktır end e hepi frend.',
        tr: 'Sen iyi bir doktor ve mutlu bir arkadaşsın.',
        grammarHint: 'You are + a + sıfat + isim',
      },
    ],
  },
  {
    id: 'en-story-w1-3',
    variant: 'dr-mac',
    weekScopeLabel: '1–3. Hafta (Kümülatif)',
    chapterNo: 3,
    titleTarget: 'The Fireman, the Worker, and Peace in the City',
    titleTr: 'İtfaiyeci, İşçi ve Şehirde Barış',
    subtitle: '1–3. Hafta Kümülatif · Olumlu, Soru ve Olumsuz Cümleler',
    grammarSummary:
      '1–2. hafta konularına ek olarak olumsuz isim cümlesi (is not / isn’t / aren’t) ve olumsuz soru (Isn’t / Aren’t ...?) kalıpları.',
    imageSrc: imgEnWeek3,
    imageAlt:
      'Yaratıcı ve huzurlu bir şehir meydanında itfaiyeci, işçi, kırmızı otobüs, çiçekler ve gülümseyen çocuklar',
    sceneCaption: 'Yaratıcı ve huzurlu şehir: itfaiyeci, işçi, temiz bahçe ve mutlu insanlar.',
    vocab: [
      { word: 'worker', tr: 'işçi' },
      { word: 'fireman', tr: 'itfaiyeci' },
      { word: 'home', tr: 'yuva / ev' },
      { word: 'peace', tr: 'barış / huzur' },
      { word: 'flower', tr: 'çiçek' },
      { word: 'brush', tr: 'fırça' },
      { word: 'box', tr: 'kutu' },
      { word: 'bus', tr: 'otobüs' },
      { word: 'fish', tr: 'balık' },
      { word: 'creative', tr: 'yaratıcı' },
      { word: 'interesting', tr: 'ilginç' },
      { word: 'serious', tr: 'ciddi' },
      { word: 'tired', tr: 'yorgun' },
      { word: 'ready', tr: 'hazır' },
    ],
    sentences: [
      {
        id: 'en-s3-01',
        target: 'The city is creative, and the village is not poor.',
        reading: 'Dı siti iz krieytiv, end dı vilic iz nat puır.',
        tr: 'Şehir yaratıcıdır ve köy fakir değildir.',
        grammarHint: '3. Hafta: “is not” ile ayrı yazılış olumsuz cümle',
      },
      {
        id: 'en-s3-02',
        target: 'The worker is not sad, and the fireman is not a dentist.',
        reading: 'Dı vörkır iz nat sed, end dı fayırmen iz nat e dentist.',
        tr: 'İşçi üzgün değildir ve itfaiyeci dişçi değildir.',
        grammarHint: '31a–31b kalıbı: is not + sıfat / is not + a + meslek',
      },
      {
        id: 'en-s3-03',
        target: "The house and the garden aren't far from the school.",
        reading: 'Dı haus end dı gardın arınt far from dı skuul.',
        tr: 'Ev ve bahçe okuldan uzak değillerdir.',
        grammarHint: 'Çoğul öznede bitişik olumsuz: “aren’t”',
      },
      {
        id: 'en-s3-04',
        target: 'The brush and the box are not dirty.',
        reading: 'Dı braş end dı baks ar nat dörti.',
        tr: 'Fırça ile kutu kirli değillerdir.',
        grammarHint: '31g kalıbı: İki özne + are not + sıfat',
      },
      {
        id: 'en-s3-05',
        target: "Isn't the flower thin and beautiful?",
        reading: 'İzınt dı flauır tin end byutiful?',
        tr: 'Çiçek ince ve güzel değil mi?',
        grammarHint: '31e kalıbı: Olumsuz soru (Isn’t ...?)',
      },
      {
        id: 'en-s3-06',
        target: "Aren't the brother and the sister serious and ready?",
        reading: 'Arınt dı bradır end dı sistır siıriıs end redi?',
        tr: 'Erkek kardeş ile kız kardeş ciddi ve hazır değiller mi?',
        grammarHint: '31m + 31j kalıbı: Çoğul olumsuz soru (Aren’t ...?)',
      },
      {
        id: 'en-s3-07',
        target: 'Yes, they are ready, and the child is not tired.',
        reading: 'Yes, dey ar redi, end dı çayld iz nat tayrd.',
        tr: 'Evet, onlar hazırdırlar ve çocuk yorgun değildir.',
        grammarHint: 'Olumlu cevap + tekil olumsuz cümle',
      },
      {
        id: 'en-s3-08',
        target: 'Yes, home and peace are interesting and beautiful.',
        reading: 'Yes, houm end piis ar intresting end byutiful.',
        tr: 'Evet, yuva ve barış ilginç ve güzeldir.',
        grammarHint: '31h & 3. hafta özeti: home (yuva), peace (barış)',
      },
    ],
  },
];

export const DR_MAC2_STORIES: DrMacStory[] = [
  {
    id: 'ar-story-w1',
    variant: 'dr-mac-2',
    weekScopeLabel: '1. Hafta',
    chapterNo: 1,
    titleTarget: 'الْبَيْتُ الْكَبِيرُ وَالْبَحْرُ الْجَمِيلُ',
    titleTr: 'Büyük Ev ve Güzel Deniz',
    subtitle: '1. Hafta · İsim Cümlesi ve Sıfat Tamlaması',
    grammarSummary:
      'Mübteda–Haber (İsim cümlesi: özne “الـ” alır, yüklem almaz) ve Mevsuf–Sıfat (Sıfat tamlaması: her ikisi de “الـ” ve cinsiyette uyar).',
    imageSrc: imgArWeek1,
    imageAlt:
      'Mavi deniz kıyısında büyük beyaz bir Akdeniz evi, serin sular, küçük bir çocuk ve kırmızı balık',
    sceneCaption: 'Deniz kenarındaki büyük ev, soğuk su ve mutlu çocuk.',
    vocab: [
      { word: 'الْبَيْت', tr: 'ev' },
      { word: 'الْبَحْر', tr: 'deniz' },
      { word: 'الْمَاء', tr: 'su' },
      { word: 'السَّمَك', tr: 'balık' },
      { word: 'الطِّفْل', tr: 'çocuk' },
      { word: 'كَبِير', tr: 'büyük' },
      { word: 'صَغِير', tr: 'küçük' },
      { word: 'جَمِيل', tr: 'güzel' },
      { word: 'بَارِد', tr: 'soğuk' },
      { word: 'جَدِيد', tr: 'yeni' },
    ],
    sentences: [
      {
        id: 'ar-s1-01',
        target: 'الْبَيْتُ كَبِيرٌ وَجَدِيدٌ.',
        reading: 'el-beytu kebîrun ve cedîdun.',
        tr: 'Ev büyük ve yenidir.',
        grammarHint: 'İsim cümlesi: Mübteda “الْبَيْتُ” marife, haberler “كَبِيرٌ وَجَدِيدٌ” nekre',
      },
      {
        id: 'ar-s1-02',
        target: 'الْبَحْرُ قَرِيبٌ وَجَمِيلٌ.',
        reading: 'el-bahru karîbun ve cemîlun.',
        tr: 'Deniz yakın ve güzeldir.',
        grammarHint: 'Müzekker özne + müzekker sıfatlar',
      },
      {
        id: 'ar-s1-03',
        target: 'الْمَاءُ بَارِدٌ وَنَظِيفٌ.',
        reading: 'el-mâu bâridun ve nazîfun.',
        tr: 'Su soğuk ve temizdir.',
        grammarHint: 'İsim cümlesinde “وَ” ile iki haber bağlanır',
      },
      {
        id: 'ar-s1-04',
        target: 'الطِّفْلُ الصَّغِيرُ سَعِيدٌ.',
        reading: 'et-tıflu’s-sağîru saîdun.',
        tr: 'Küçük çocuk mutludur.',
        grammarHint: 'Sıfat tamlaması özne oldu: الطِّفْلُ الصَّغِيرُ (her ikisi “الـ” takılı)',
      },
      {
        id: 'ar-s1-05',
        target: 'السَّمَكُ الْأَحْمَرُ سَرِيعٌ.',
        reading: 'es-semeku’l-ahmeru serîun.',
        tr: 'Kırmızı balık hızlıdır.',
        grammarHint: 'Sıfat tamlaması (السَّمَكُ الْأَحْمَرُ) + yüklem (سَرِيعٌ)',
      },
      {
        id: 'ar-s1-06',
        target: 'الْحَدِيقَةُ جَمِيلَةٌ وَكَبِيرَةٌ.',
        reading: 'el-hadîkatu cemîletun ve kebîratun.',
        tr: 'Bahçe güzel ve büyüktür.',
        grammarHint: 'Müennes özne (ة) → müennes yüklemler (جَمِيلَةٌ وَكَبِيرَةٌ)',
      },
    ],
  },
  {
    id: 'ar-story-w1-2',
    variant: 'dr-mac-2',
    weekScopeLabel: '1–2. Hafta (Kümülatif)',
    chapterNo: 2,
    titleTarget: 'حَدِيقَةُ الْمَدْرَسَةِ وَقَلَمُ الطِّفْلِ',
    titleTr: 'Okulun Bahçesi ve Çocuğun Kalemi',
    subtitle: '1–2. Hafta Kümülatif · İsim Cümlesi + İsim Tamlaması (İzafet)',
    grammarSummary:
      '1. hafta isim/sıfat yapılarına ek olarak 2. hafta isim tamlaması: muzaf “الـ” almaz, muzafun ileyh kesralı (i) okunur.',
    imageSrc: imgArWeek2,
    imageAlt:
      'Güneşli bir okul bahçesinde ağaç altında defter ve beyaz kalemiyle çalışan öğrenci ve öğretmen',
    sceneCaption: 'Okulun bahçesinde öğrencinin kitabı, çocuğun beyaz kalemi ve güzel bir öğüt.',
    vocab: [
      { word: 'الْمَدْرَسَة', tr: 'okul' },
      { word: 'الْحَدِيقَة', tr: 'bahçe' },
      { word: 'الْقَلَم', tr: 'kalem' },
      { word: 'الْكِتَاب', tr: 'kitap' },
      { word: 'الطَّالِب', tr: 'öğrenci' },
      { word: 'الْمُعَلِّم', tr: 'öğretmen' },
      { word: 'حَبْلُ الْكَذِبِ', tr: 'yalanın ipi' },
      { word: 'قَصِير', tr: 'kısa' },
      { word: 'أَبْيَض', tr: 'beyaz' },
    ],
    sentences: [
      {
        id: 'ar-s2-01',
        target: 'حَدِيقَةُ الْمَدْرَسَةِ كَبِيرَةٌ وَنَظِيفَةٌ.',
        reading: 'hadîkatu’l-medreseti kebîratun ve nazîfetun.',
        tr: 'Okulun bahçesi büyük ve temizdir.',
        grammarHint: 'İsim tamlaması: حَدِيقَةُ (muzaf, الـ yok) + الْمَدْرَسَةِ (muzafun ileyh)',
      },
      {
        id: 'ar-s2-02',
        target: 'بَابُ الْمَدْرَسَةِ كَبِيرٌ وَجَدِيدٌ.',
        reading: 'bâbu’l-medreseti kebîrun ve cedîdun.',
        tr: 'Okulun kapısı büyük ve yenidir.',
        grammarHint: 'Muzaf “بَابُ” müzekker olduğu için yüklemler müzekker gelir',
      },
      {
        id: 'ar-s2-03',
        target: 'قَلَمُ الطِّفْلِ أَبْيَضُ وَجَمِيلٌ.',
        reading: 'kalemu’t-tıfli ebyadu ve cemîlun.',
        tr: 'Çocuğun kalemi beyaz ve güzeldir.',
        grammarHint: 'İzafet tamlaması özne: قَلَمُ الطِّفْلِ',
      },
      {
        id: 'ar-s2-04',
        target: 'كِتَابُ الطَّالِبِ جَدِيدٌ وَمُفِيدٌ.',
        reading: 'kitâbu’t-tâlibi cedîdun ve mufîdun.',
        tr: 'Öğrencinin kitabı yeni ve faydalıdır.',
        grammarHint: 'كِتَابُ الطَّالِبِ = öğrencinin kitabı',
      },
      {
        id: 'ar-s2-05',
        target: 'مُعَلِّمُ الْمَدْرَسَةِ ذَكِيٌّ وَسَعِيدٌ.',
        reading: 'muallimu’l-medreseti zekiyyun ve saîdun.',
        tr: 'Okulun öğretmeni zeki ve mutludur.',
        grammarHint: 'Muzaf–Muzafun ileyh + iki sıfatlı haber',
      },
      {
        id: 'ar-s2-06',
        target: 'حَبْلُ الْكَذِبِ قَصِيرٌ.',
        reading: 'hablu’l-kezibi kasîrun.',
        tr: 'Yalanın ipi kısadır (Yalancının mumu yatsıya kadar yanar).',
        grammarHint: '2. Hafta meşhur atasözü: حَبْلُ الْكَذِبِ (isim tamlaması) + قَصِيرٌ',
      },
    ],
  },
  {
    id: 'ar-story-w1-3',
    variant: 'dr-mac-2',
    weekScopeLabel: '1–3. Hafta (Kümülatif)',
    chapterNo: 3,
    titleTarget: 'أَيْنَ السَّمَكُ الْأَحْمَرُ؟',
    titleTr: 'Kırmızı Balık Nerede?',
    subtitle: '1–3. Hafta Kümülatif · Soru Edatları ve لَيْسَ (Değildir)',
    grammarSummary:
      '1–2. hafta konularına ek olarak 3. hafta soru edatları (هَلْ، أَيْنَ، مَنْ، كَيْفَ، كَمْ، أَيُّ) ve olumsuzluk fiili (لَيْسَ / لَيْسَتْ).',
    imageSrc: imgArWeek1,
    imageAlt: 'Berrak deniz kıyısında kırmızı balık, serin su ve sahilde sohbet eden çocuk',
    imageObjectPosition: 'center 75%',
    sceneCaption: 'Sahilde soru-cevap: kırmızı balık nerede, su soğuk mu, ev büyük mü?',
    vocab: [
      { word: 'هَلْ', tr: '... mı / mi?' },
      { word: 'أَيْنَ', tr: 'nerede?' },
      { word: 'مَنْ', tr: 'kim?' },
      { word: 'كَيْفَ', tr: 'nasıl?' },
      { word: 'كَمْ', tr: 'kaç?' },
      { word: 'أَيُّ', tr: 'hangi?' },
      { word: 'لَيْسَ', tr: 'değildir' },
      { word: 'نَعَمْ / لَا', tr: 'evet / hayır' },
      { word: 'بَطِيء', tr: 'yavaş' },
      { word: 'سَرِيع', tr: 'hızlı' },
    ],
    sentences: [
      {
        id: 'ar-s3-01',
        target: 'هَلِ الْبَيْتُ كَبِيرٌ؟ نَعَمْ، الْبَيْتُ كَبِيرٌ.',
        reading: 'heli’l-beytu kebîrun? neam, el-beytu kebîrun.',
        tr: 'Ev büyük müdür? Evet, ev büyüktür.',
        grammarHint: '3. Hafta 301: Cümlenin başına “هَلْ” gelerek soru yapılır',
      },
      {
        id: 'ar-s3-02',
        target: 'هَلِ الْمَاءُ بَارِدٌ؟ لَا، الْمَاءُ لَيْسَ بَارِدًا.',
        reading: 'heli’l-mâu bâridun? lâ, el-mâu leyse bâridan.',
        tr: 'Su soğuk mudur? Hayır, su soğuk değildir.',
        grammarHint: '307: “لَيْسَ” özneden sonra gelip cümleyi olumsuz yapar',
      },
      {
        id: 'ar-s3-03',
        target: 'أَيْنَ السَّمَكُ الْأَحْمَرُ؟ السَّمَكُ الْأَحْمَرُ قَرِيبٌ.',
        reading: 'eyne’s-semeku’l-ahmeru? es-semeku’l-ahmeru karîbun.',
        tr: 'Kırmızı balık nerededir? Kırmızı balık yakındadır.',
        grammarHint: '302: “أَيْنَ” + sıfat tamlaması özne (الـ takılı)',
      },
      {
        id: 'ar-s3-04',
        target: 'مَنْ صَغِيرٌ؟ الطِّفْلُ صَغِيرٌ.',
        reading: 'men sağîrun? et-tıflu sağîrun.',
        tr: 'Kim küçüktür? Çocuk küçüktür.',
        grammarHint: '301: “مَنْ” + yüklem (الـ takısı almaz)',
      },
      {
        id: 'ar-s3-05',
        target: 'هَلْ قَلَمُ الطِّفْلِ أَبْيَضُ؟ نَعَمْ، قَلَمُ الطِّفْلِ أَبْيَضُ.',
        reading: 'hel kalemu’t-tıfli ebyadu? neam, kalemu’t-tıfli ebyadu.',
        tr: 'Çocuğun kalemi beyaz mıdır? Evet, çocuğun kalemi beyazdır.',
        grammarHint: '2. ve 3. hafta birleşimi: هَلْ + isim tamlaması',
      },
      {
        id: 'ar-s3-06',
        target: 'لَيْسَ الطَّالِبُ بَطِيئًا، أَيُّ طَالِبٍ سَرِيعٌ؟',
        reading: 'leyse’t-tâlibu batîan, eyyu tâlibin serîun?',
        tr: 'Öğrenci yavaş değildir, hangi öğrenci hızlıdır?',
        grammarHint: '305 & 307: لَيْسَ başta + “أَيُّ” belirsiz isimle “hangi” anlamı verir',
      },
      {
        id: 'ar-s3-07',
        target: 'كَمْ كِتَابًا هُنَا؟ كِتَابُ الطَّالِبِ جَدِيدٌ.',
        reading: 'kem kitâben hunâ? kitâbu’t-tâlibi cedîdun.',
        tr: 'Burada kaç kitap var? Öğrencinin kitabı yenidir.',
        grammarHint: '303: “كَمْ” (kaç) edatından sonra gelen isim belirsiz olur',
      },
    ],
  },
  {
    id: 'ar-story-w1-4',
    variant: 'dr-mac-2',
    weekScopeLabel: '1–4. Hafta (Kümülatif)',
    chapterNo: 4,
    titleTarget: 'يَوْمٌ فِي الْجَامِعَةِ وَالْمَدْرَسَةِ',
    titleTr: 'Üniversite ve Okulda Bir Gün',
    subtitle: '1–4. Hafta Kümülatif · Mazi Fiiller ve Yer-Yön İfadeleri',
    grammarSummary:
      '1–3. hafta tüm yapılarına ek olarak 4. hafta mazi (geçmiş zaman) fiiller (ذَهَبَ، سَأَلَ، فَتَحَ، كَتَبَ، شَرِبَ، رَأَى) ve yer-yön edatları (مِنْ، إِلَى، فِي، تَحْتَ، عَلَى، أَمَامَ، خَلْفَ).',
    imageSrc: imgArWeek4,
    imageAlt:
      'Güneşli bir üniversite avlusunda profesöre soru soran öğrenci, açık kapı ve masada kitaplar ile ekmek',
    sceneCaption: 'Evden üniversiteye: mazi fiiller ve yer-yön zarflarıyla tam bir günün hikayesi.',
    vocab: [
      { word: 'ذَهَبَ / ذَهَبْتُ', tr: 'gitti / gittim' },
      { word: 'سَأَلَ / سَأَلْتُ', tr: 'sordu / sordum' },
      { word: 'فَتَحَ', tr: 'açtı' },
      { word: 'كَتَبَ', tr: 'yazdı' },
      { word: 'شَرِبَ', tr: 'içti' },
      { word: 'رَأَى', tr: 'gördü' },
      { word: 'مِنْ / إِلَى', tr: '-den / -e doğru' },
      { word: 'فِي / عَلَى', tr: 'içinde / üzerinde' },
      { word: 'تَحْتَ / أَمَامَ / خَلْفَ', tr: 'altında / önünde / arkasında' },
    ],
    sentences: [
      {
        id: 'ar-s4-01',
        target: 'ذَهَبْتُ مِنَ الْبَيْتِ إِلَى الْجَامِعَةِ.',
        reading: 'zehebtu mine’l-beyti ile’l-câmiati.',
        tr: 'Evden üniversiteye gittim.',
        grammarHint: '4. Hafta: ذَهَبْتُ (gittim) + مِنْ (-den) + إِلَى (-e)',
      },
      {
        id: 'ar-s4-02',
        target: 'الْحَدِيقَةُ أَمَامَ الْمَدْرَسَةِ وَالْبَحْرُ خَلْفَ الْبَيْتِ.',
        reading: 'el-hadîkatu emâme’l-medreseti ve’l-bahru halfe’l-beyti.',
        tr: 'Bahçe okulun önündedir ve deniz evin arkasındadır.',
        grammarHint: 'Yer-yön zarfları: أَمَامَ (önünde) ve خَلْفَ (arkasında)',
      },
      {
        id: 'ar-s4-03',
        target: 'فَتَحَ الرَّجُلُ الْبَابَ الْكَبِيرَ.',
        reading: 'feteha’r-raculu’l-bâbe’l-kebîra.',
        tr: 'Adam büyük kapıyı açtı.',
        grammarHint: 'Fiil (فَتَحَ) + fail (الرَّجُلُ) + sıfatlı meful (الْبَابَ الْكَبِيرَ)',
      },
      {
        id: 'ar-s4-04',
        target: 'سَأَلْتُ الْأُسْتَاذَ وَكَتَبَ الطَّالِبُ الدَّرْسَ.',
        reading: 'se’eltu’l-ustâze ve ketebe’t-tâlibu’d-derse.',
        tr: 'Öğretmene sordum ve öğrenci dersi yazdı.',
        grammarHint: '4. Hafta fiilleri: سَأَلْتُ (sordum) ve كَتَبَ (yazdı)',
      },
      {
        id: 'ar-s4-05',
        target: 'الطِّفْلُ الصَّغِيرُ تَحْتَ الشَّجَرَةِ فِي الْحَدِيقَةِ.',
        reading: 'et-tıflu’s-sağîru tahte’ş-şecerati fi’l-hadîkati.',
        tr: 'Küçük çocuk bahçede ağacın altındadır.',
        grammarHint: 'تَحْتَ (altında) + فِي (içinde) harfi cer kullanımı',
      },
      {
        id: 'ar-s4-06',
        target: 'الْخُبْزُ عَلَى الطَّاوِلَةِ، وَشَرِبَ الرَّجُلُ الْمَاءَ الْبَارِدَ.',
        reading: 'el-hubzu ale’t-tâvileti, ve şeribe’r-raculu’l-mâe’l-bâride.',
        tr: 'Ekmek masanın üzerindedir ve adam soğuk suyu içti.',
        grammarHint: 'عَلَى (üzerinde) + شَرِبَ (içti) + sıfat tamlaması (الْمَاءَ الْبَارِدَ)',
      },
      {
        id: 'ar-s4-07',
        target: 'رَأَى الْمُهَنْدِسُ الشَّجَرَةَ الْجَمِيلَةَ.',
        reading: 'raâ’l-muhendisu’ş-şecerate’l-cemîlete.',
        tr: 'Mühendis güzel ağacı gördü.',
        grammarHint: 'رَأَى (gördü) + fail + müennes sıfat tamlaması',
      },
      {
        id: 'ar-s4-08',
        target: 'هَلْ ذَهَبْتَ إِلَى الْمَدْرَسَةِ؟ نَعَمْ، الدَّرْسُ لَيْسَ صَعْبًا.',
        reading: 'hel zehebte ile’l-medreseti? neam, ed-dersu leyse sa’ben.',
        tr: 'Okula gittin mi? Evet, ders zor değildir.',
        grammarHint: '3. ve 4. hafta birleşimi: هَلْ + ذَهَبْتَ + لَيْسَ',
      },
    ],
  },
];

export function getStoriesForVariant(variant: 'dr-mac' | 'dr-mac-2'): DrMacStory[] {
  return variant === 'dr-mac-2' ? DR_MAC2_STORIES : DR_MAC1_STORIES;
}
