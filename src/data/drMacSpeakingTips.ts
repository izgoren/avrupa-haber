import type { DrMacDeckVariant } from '../utils/drMacVectorStore';

export interface SpeakingTipItem {
  id: string;
  tag: string;
  title: string;
  summary: string;
  exampleTarget: string;
  exampleTurkish: string;
}

export interface VoiceStarterPrompt {
  id: string;
  label: string;
  promptText: string;
  hintTurkish: string;
}

export interface DrMacSpeakingGuide {
  title: string;
  subtitle: string;
  langCode: 'EN' | 'AR';
  langName: string;
  isRtl: boolean;
  tips: SpeakingTipItem[];
  starters: VoiceStarterPrompt[];
}

export const DR_MAC_SPEAKING_GUIDES: Record<DrMacDeckVariant, DrMacSpeakingGuide> = {
  'dr-mac': {
    title: 'İngilizce Konuşma İpuçları & Sesli Pratik',
    subtitle:
      'Mikrofona basıp İngilizce veya Türkçe sesli sorun, anında İngilizce sesli cevap ve pratik konuşma ipucu alın.',
    langCode: 'EN',
    langName: 'İngilizce',
    isRtl: false,
    tips: [
      {
        id: 'en-tip-shadowing',
        tag: 'Altın Teknik',
        title: '1. Gölgeleme Tekniği (Shadowing)',
        summary:
          'Duyduğunuz cümleyi bitmesini beklemeden yarım saniye geriden aynı vurgu ve ritimle tekrar edin. Ağız kasları ve kulak birlikte eğitilir; aksan hızla doğallaşır.',
        exampleTarget: 'I would like a cup of tea, please.',
        exampleTurkish: 'Bir fincan çay rica edebilir miyim, lütfen.',
      },
      {
        id: 'en-tip-chunks',
        tag: 'Akıcılık',
        title: '2. Tek Kelime Değil, Hazır Kalıp (Chunk) Ezberleyin',
        summary:
          'Konuşurken cümleyi sıfırdan kurmaya çalışmak duraksama yaratır. “Could you…”, “I think that…”, “What do you mean by…” gibi kalıpları tek parça gibi ezberleyin.',
        exampleTarget: 'Could you say that again more slowly?',
        exampleTurkish: 'Bunu biraz daha yavaş tekrar söyleyebilir misiniz?',
      },
      {
        id: 'en-tip-3sec',
        tag: 'Özgüven',
        title: '3. 3 Saniye Kuralı: Hata Korkusunu Bırakın',
        summary:
          'Mükemmel gramer kurmak için susmak yerine 3 saniye içinde en sade cümleyle yanıt verin. İletişim kusursuzluktan değil, akışın devam etmesinden doğar.',
        exampleTarget: 'I am learning English step by step every day.',
        exampleTurkish: 'Her gün adım adım İngilizce öğreniyorum.',
      },
      {
        id: 'en-tip-extend',
        tag: 'Diyalog',
        title: '4. “Evet / Hayır” Yerine +1 Sebep Ekleyin',
        summary:
          'Tek kelimelik cevaplar sohbeti keser. Yanıtınızın sonuna mutlaka “because…” (çünkü) veya “and…” (ve) ekleyerek cümleyi bir adım uzatın.',
        exampleTarget: 'Yes, I like morning walks because the air is fresh.',
        exampleTurkish: 'Evet, sabah yürüyüşlerini severim çünkü hava taze olur.',
      },
      {
        id: 'en-tip-self-talk',
        tag: 'Alışkanlık',
        title: '5. Günde 5 Dakika Sesli Kendi Kendine Anlatım',
        summary:
          'Sabah kahvaltı hazırlarken veya yürürken o an yaptığınız 3 şeyi yüksek sesle İngilizce söyleyin. Beyin Türkçeden çeviri yapmayı bırakıp doğrudan İngilizce düşünmeye başlar.',
        exampleTarget: 'Now I am opening my book to review ten new words.',
        exampleTurkish: 'Şimdi on yeni kelimeyi tekrar etmek için kitabımı açıyorum.',
      },
      {
        id: 'en-tip-linking',
        tag: 'Telaffuz',
        title: '6. Kelimeleri Bağlayın ve Vurguyu Yakalayın',
        summary:
          'Ana dili İngilizce olanlar ünsüzle biten kelimeyi ünlüyle başlayan sonraki kelimeye bağlar (ör. “check it out” → “che-ki-taut”). Yavaş ve normal hızı peş peşe dinleyip taklit edin.',
        exampleTarget: 'Can I have a glass of water?',
        exampleTurkish: 'Bir bardak su alabilir miyim?',
      },
    ],
    starters: [
      {
        id: 'en-st-1',
        label: 'Kendimi nasıl tanıtırım?',
        promptText: 'İngilizce kendimi kısa ve doğal nasıl tanıtabilirim?',
        hintTurkish: 'Tanışma kalıbı sor',
      },
      {
        id: 'en-st-2',
        label: 'How are you today?',
        promptText: 'Hello! How are you today? Let us practice a short English conversation.',
        hintTurkish: 'İngilizce sohbet başlat',
      },
      {
        id: 'en-st-3',
        label: 'Sipariş verme pratiği',
        promptText: 'İngilizce bir kafede çay ve kahvaltı nasıl sipariş edilir?',
        hintTurkish: 'Kafe diyaloğu',
      },
      {
        id: 'en-st-4',
        label: 'Yol tarifi sorma',
        promptText: 'How do I politely ask for directions to the train station?',
        hintTurkish: 'Yol tarifi kalıbı',
      },
    ],
  },
  'dr-mac-2': {
    title: 'Arapça Konuşma İpuçları & Sesli Pratik',
    subtitle:
      'Mikrofona basıp Arapça veya Türkçe sesli sorun, anında Fasih Arapça sesli cevap ve pratik konuşma ipucu alın.',
    langCode: 'AR',
    langName: 'Arapça',
    isRtl: true,
    tips: [
      {
        id: 'ar-tip-shadowing',
        tag: 'Altın Teknik',
        title: '1. Sesli Gölgeleme ve Mahreç Odaklı Tekrar',
        summary:
          'Arapça ses kaydını dinlerken yarım saniye geriden yüksek sesle tekrar edin. Özellikle ع (ayn), ح (ha), خ (hı) ve ق (kaf) seslerini boğaz çıkış yerinden net çıkarmaya özen gösterin.',
        exampleTarget: 'السَّلَامُ عَلَيْكُمْ، كَيْفَ حَالُكَ الْيَوْمَ؟',
        exampleTurkish: 'Selamünaleyküm, bugün nasılsın?',
      },
      {
        id: 'ar-tip-chunks',
        tag: 'Akıcılık',
        title: '2. Günlük Fasih Kalıpları Blok Halinde Kullanın',
        summary:
          'Tek tek sözlük kelimesi dizmek yerine “أُرِيدُ أَنْ...” (istiyorum ki), “مِنْ فَضْلِكَ” (lütfen), “مَا مَعْنَى...” (anlamı nedir) gibi hazır kalıpları doğrudan konuşmaya yerleştirin.',
        exampleTarget: 'مِنْ فَضْلِكَ، هَلْ يُمْكِنُكَ أَنْ تَتَكَلَّمَ بِبُطْءٍ؟',
        exampleTurkish: 'Lütfen biraz yavaş konuşabilir misiniz?',
      },
      {
        id: 'ar-tip-vowel-length',
        tag: 'Telaffuz',
        title: '3. Kısa Hareke ile Uzun Med (ا، و، ي) Farkına Dikkat Edin',
        summary:
          'Arapçada bir sesi uzatmak anlamı tamamen değiştirebilir (ör. كَتَبَ “yazdı” / كَاتِب “yazar”). Konuşurken uzun ünlüleri mutlaka iki ses süresi kadar çekin.',
        exampleTarget: 'أَنَا طَالِبٌ مُجْتَهِدٌ وَأُحِبُّ اللُّغَةَ الْعَرَبِيَّةَ.',
        exampleTurkish: 'Ben çalışkan bir öğrenciyim ve Arapçayı seviyorum.',
      },
      {
        id: 'ar-tip-gender',
        tag: 'Uyum',
        title: '4. Müzekker–Müennes (Eril–Dişil) Uyumunu Alışkanlık Yapın',
        summary:
          'Konuşurken sıfatı isme ve fiili özneye uyumlu kurmayı küçük cümlelerle pekiştirin (هَذَا كِتَابٌ جَمِيلٌ / هَذِهِ مَدِينَةٌ جَمِيلَةٌ).',
        exampleTarget: 'هَذِهِ الْمَدِينَةُ جَمِيلَةٌ وَهَادِئَةٌ جِدًّا.',
        exampleTurkish: 'Bu şehir çok güzel ve sakin.',
      },
      {
        id: 'ar-tip-3sec',
        tag: 'Özgüven',
        title: '5. İrab Hatasından Korkup Susmayın: 3 Saniyede Yanıt Verin',
        summary:
          'Konuşma başlangıcında son harekeleri (irab) kusursuz tutturmaya çalışırken duraksamayın. Önce anlaşılır ve akıcı cümle kurun, hareke hassasiyeti pratikle oturur.',
        exampleTarget: 'أَتَعَلَّمُ اللُّغَةَ الْعَرَبِيَّةَ كُلَّ يَوْمٍ بِشَغَفٍ.',
        exampleTurkish: 'Her gün şevkle Arapça öğreniyorum.',
      },
      {
        id: 'ar-tip-extend',
        tag: 'Diyalog',
        title: '6. Cevabınızı “لِأَنَّ...” (Çünkü) ile Bir Adım Uzatın',
        summary:
          '“نَعَمْ” veya “لَا” deyip durmak yerine kısa bir sebep ekleyin. Bu alışkanlık zihnin Arapça cümle bağlama hızını katlar.',
        exampleTarget: 'نَعَمْ، أُحِبُّ الْقِرَاءَةَ لِأَنَّهَا مُفِيدَةٌ جِدًّا.',
        exampleTurkish: 'Evet, okumayı seviyorum çünkü çok faydalı.',
      },
    ],
    starters: [
      {
        id: 'ar-st-1',
        label: 'Arapça nasıl tanışırım?',
        promptText: 'Arapça kendimi kısa ve doğal nasıl tanıtabilirim?',
        hintTurkish: 'Tanışma kalıbı sor',
      },
      {
        id: 'ar-st-2',
        label: 'مَرْحَبًا، كَيْفَ حَالُكَ؟',
        promptText: 'مَرْحَبًا، كَيْفَ حَالُكَ الْيَوْمَ؟ نُرِيدُ أَنْ نَتَدَرَّبَ عَلَى الْمُحَادَثَةِ.',
        hintTurkish: 'Arapça sohbet başlat',
      },
      {
        id: 'ar-st-3',
        label: 'Çay / su isteme kalıbı',
        promptText: 'Arapça kibarca bir bardak çay veya su nasıl istenir?',
        hintTurkish: 'Günlük ifade sor',
      },
      {
        id: 'ar-st-4',
        label: 'Yol tarifi sorma',
        promptText: 'Arapça cami veya istasyon nerede diye nasıl sorulur?',
        hintTurkish: 'Yön sorma kalıbı',
      },
    ],
  },
};
