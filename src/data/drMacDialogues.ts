export interface DrMacDialogueLine {
  speaker: 'A' | 'B';
  en: string;
  tr: string;
}

export interface DrMacDialogue {
  id: string;
  week: number; // 0 = cumulative
  group: 'haftalik' | 'kumulatif' | 'ozel';
  badge: string;
  title: string;
  subtitle: string;
  note?: string;
  lines: DrMacDialogueLine[];
  isCustom?: boolean;
}

export const DR_MAC_BUILTIN_DIALOGUES: DrMacDialogue[] = [
  {
    id: 'dialogue-week-03',
    week: 3,
    group: 'haftalik',
    badge: '3. Hafta · PDF Diyalogu',
    title: 'Tanışma ve Yaş Sorma (Telefon Görüşmesi)',
    subtitle: '3. Hafta ezberlenecek telefon görüşmesi diyalogu',
    note: 'Kırmızı işaretli ad alanlarına kendi adınızı ve arkadaşınızın adını yazarak telefon görüşmesinde diyalogun tamamını kullanın.',
    lines: [
      { speaker: 'A', en: 'How are you?', tr: 'Nasılsın?' },
      { speaker: 'B', en: 'Fine thank you. And you?', tr: 'İyiyim, teşekkürler. Ya sen?' },
      { speaker: 'A', en: 'Fine, thanks.', tr: 'Teşekkürler.' },
      { speaker: 'A', en: "What's your name?", tr: 'Adın ne?' },
      {
        speaker: 'A',
        en: "My name is {A}. And what's your name?",
        tr: 'Adım {A}. Peki senin adın ne?',
      },
      { speaker: 'B', en: 'My name is {B}.', tr: 'Adım {B}.' },
      { speaker: 'A', en: 'How old are you?', tr: 'Kaç yaşındasın?' },
      {
        speaker: 'B',
        en: "I'm twenty years old. And you?",
        tr: 'Ben yirmi yaşındayım. Peki sen?',
      },
      { speaker: 'A', en: "I'm twenty one.", tr: 'Ben yirmi birim.' },
    ],
  },
  {
    id: 'dialogue-week-01',
    week: 1,
    group: 'haftalik',
    badge: '1. Hafta · İsim Cümlesi',
    title: 'Selamlaşma, Ev ve Şehir Sohbeti',
    subtitle: 'am / is / are, "the" ve 1. hafta kelimeleriyle kısa konuşma',
    note: '1. Hafta konularındaki olumlu isim cümleleri ve zıt sıfatlarla (near/far, happy/angry, clean/dirty, old/young) günlük pratik.',
    lines: [
      { speaker: 'A', en: 'Hello {B}! How are you?', tr: 'Merhaba {B}! Nasılsın?' },
      { speaker: 'B', en: 'Hello {A}! I am happy, thank you. And you?', tr: 'Merhaba {A}! Mutluyum, teşekkürler. Ya sen?' },
      { speaker: 'A', en: 'I am happy too. The garden is very clean today.', tr: 'Ben de mutluyum. Bahçe bugün çok temiz.' },
      { speaker: 'B', en: 'Yes, the flower is very nice. The school is near.', tr: 'Evet, çiçek çok güzel. Okul yakın.' },
      { speaker: 'A', en: 'The city is big, and the village is far.', tr: 'Şehir büyük ve köy uzak.' },
      { speaker: 'B', en: 'My brother is young and my sister is happy.', tr: 'Kardeşim genç ve kız kardeşim mutlu.' },
      { speaker: 'A', en: 'You are young and happy. See you!', tr: 'Sen genç ve mutlusun. Görüşürüz!' },
      { speaker: 'B', en: 'Goodbye {A}!', tr: 'Hoşça kal {A}!' },
    ],
  },
  {
    id: 'dialogue-week-02',
    week: 2,
    group: 'haftalik',
    badge: '2. Hafta · Ders Diyalogu',
    title: 'Selamlaşma ve Tanışma (Telefon Görüşmesi)',
    subtitle: '2. Hafta ezberlenecek telefon görüşmesi diyalogu',
    note: 'Kırmızı işaretli yerlerde kendi adınızı kullanınız. Arkadaşınızla telefon görüşmesinde konuşmanın tamamını kullanınız.',
    lines: [
      { speaker: 'A', en: 'How are you?', tr: 'Nasılsın?' },
      { speaker: 'B', en: 'Fine thank you. And you?', tr: 'İyiyim, teşekkürler. Ya sen?' },
      { speaker: 'A', en: 'Fine, thanks.', tr: 'Teşekkürler.' },
      { speaker: 'A', en: "What's your name?", tr: 'Adın ne?' },
      {
        speaker: 'A',
        en: "My name is {A}. And what's your name?",
        tr: 'Adım {A}. Peki senin adın ne?',
      },
      { speaker: 'B', en: 'My name is {B}.', tr: 'Adım {B}.' },
    ],
  },
  {
    id: 'dialogue-week-02-extra',
    week: 2,
    group: 'haftalik',
    badge: '2. Hafta · a/an ve Soru Pratiği',
    title: 'Meslek Sorma ve Tanışma',
    subtitle: 'a / an ve Is / Are soru cümleleriyle 2. hafta ek pratiği',
    note: '2. Haftadaki "a / an" ayrımı (a teacher / an engineer / an apple) ve isim soru cümleleri ("Is he an engineer?") üzerine kurulu ek diyalog.',
    lines: [
      { speaker: 'A', en: 'Hello! What is your name?', tr: 'Merhaba! Adın ne?' },
      { speaker: 'B', en: 'My name is {B}. What is your name?', tr: 'Adım {B}. Senin adın ne?' },
      { speaker: 'A', en: 'My name is {A}. Are you a teacher?', tr: 'Adım {A}. Sen öğretmen misin?' },
      { speaker: 'B', en: 'Yes, I am a teacher. Are you an engineer?', tr: 'Evet, ben bir öğretmenim. Sen mühendis misin?' },
      { speaker: 'A', en: 'No, I am a doctor at the hospital.', tr: 'Hayır, hastanede doktorum.' },
      { speaker: 'B', en: 'Is your brother an engineer?', tr: 'Kardeşin mühendis mi?' },
      { speaker: 'A', en: 'Yes, he is an engineer. He is tall and intelligent.', tr: 'Evet, o bir mühendis. O uzun boylu ve zeki.' },
      { speaker: 'B', en: 'Is your sister a nurse?', tr: 'Kız kardeşin hemşire mi?' },
      { speaker: 'A', en: 'No, she is a housewife. She is very good.', tr: 'Hayır, o bir ev hanımı. O çok iyi.' },
    ],
  },
  {
    id: 'dialogue-week-03-extra',
    week: 3,
    group: 'haftalik',
    badge: '3. Hafta · Olumsuz & Soru',
    title: 'Olumsuz Cümle ve Olumsuz Soru Pratiği',
    subtitle: "isn't / aren't, Aren't you ready? ve 3. hafta kelimeleri",
    note: '301–305 kurallarındaki olumsuz isim cümlesi, olumsuz soru (Are you not...? / Aren’t you...?) ve Yes/No başlangıç kalıpları.',
    lines: [
      { speaker: 'A', en: "Hi {B}! Aren't you ready?", tr: 'Selam {B}! Hazır değil misin?' },
      { speaker: 'B', en: "Yes, I am ready. I'm not late.", tr: 'Evet, hazırım. Geç değilim.' },
      { speaker: 'A', en: 'Are you tired today?', tr: 'Bugün yorgun musun?' },
      { speaker: 'B', en: "No, I'm not tired and I'm not sad.", tr: 'Hayır, yorgun değilim ve üzgün değilim.' },
      { speaker: 'A', en: 'Is he a dentist?', tr: 'O dişçi mi?' },
      { speaker: 'B', en: "No, he isn't a dentist. He is a fireman.", tr: 'Hayır, o dişçi değil. O bir itfaiyeci.' },
      { speaker: 'A', en: "Isn't he serious and creative?", tr: 'O ciddi ve yaratıcı değil mi?' },
      { speaker: 'B', en: "Yes, he is very creative and generous. He isn't shy.", tr: 'Evet, o çok yaratıcı ve cömert. O utangaç değil.' },
      { speaker: 'A', en: 'Is the bus at home? No, the bus is near the school.', tr: 'Otobüs evde mi? Hayır, otobüs okulun yanında.' },
    ],
  },
  {
    id: 'dialogue-week-01-pdf',
    week: 1,
    group: 'haftalik',
    badge: '1. Hafta · Ders Diyalogu',
    title: 'İlk Selamlaşma (Telefon Görüşmesi)',
    subtitle: '1. Hafta ezberlenecek temel selamlaşma diyalogu',
    note: '1. Hafta kitapçığındaki başlangıç telefon görüşmesi diyalogu: her gün sesli tekrar edin.',
    lines: [
      { speaker: 'A', en: 'How are you?', tr: 'Nasılsın?' },
      { speaker: 'B', en: 'Fine thank you. And you?', tr: 'İyiyim, teşekkürler. Ya sen?' },
      { speaker: 'A', en: 'Fine, thanks.', tr: 'İyiyim, teşekkürler.' },
    ],
  },
  {
    id: 'dialogue-week-04',
    week: 4,
    group: 'haftalik',
    badge: '4. Hafta · Ders Diyalogu',
    title: 'Memleket Sorma (Telefon Görüşmesi)',
    subtitle: '4. Hafta ezberlenecek telefon görüşmesi (+ Where are you from?)',
    note: 'Ad ve yaş diyaloguna "Where are you from?" (Nerelisin?) kalıbı eklenir. Kendi şehrinizle uyarlayıp arkadaşınızla telefonda konuşun.',
    lines: [
      { speaker: 'A', en: 'How are you?', tr: 'Nasılsın?' },
      { speaker: 'B', en: 'Fine thank you. And you?', tr: 'İyiyim, teşekkürler. Ya sen?' },
      { speaker: 'A', en: 'Fine, thanks.', tr: 'Teşekkürler.' },
      { speaker: 'A', en: "What's your name?", tr: 'Adın ne?' },
      {
        speaker: 'A',
        en: "My name is {A}. And what's your name?",
        tr: 'Adım {A}. Peki senin adın ne?',
      },
      { speaker: 'B', en: 'My name is {B}.', tr: 'Adım {B}.' },
      { speaker: 'A', en: 'How old are you?', tr: 'Kaç yaşındasın?' },
      {
        speaker: 'B',
        en: "I'm twenty years old. And you?",
        tr: 'Ben yirmi yaşındayım. Peki sen?',
      },
      { speaker: 'A', en: "I'm twenty one.", tr: 'Ben yirmi birim.' },
      { speaker: 'A', en: 'Where are you from?', tr: 'Nerelisin?' },
      { speaker: 'B', en: 'I am from Karabük. And you?', tr: 'Karabüklüyüm. Ya sen?' },
      { speaker: 'A', en: 'I am from İstanbul.', tr: 'İstanbulluyum.' },
    ],
  },
  {
    id: 'dialogue-week-05',
    week: 5,
    group: 'haftalik',
    badge: '5. Hafta · Ders Diyalogu',
    title: 'Bölüm / Eğitim Sorma (Tam Telefon Görüşmesi)',
    subtitle: '5. Hafta ezberlenecek tam telefon görüşmesi (+ What do you study?)',
    note: '5. Haftada "What do you study?" (Ne okuyorsun?) eklenir. İlahiyat (theology) veya mühendislik (engineering) yerine kendi bölümünüzü koyarak konuşabilirsiniz.',
    lines: [
      { speaker: 'A', en: 'How are you?', tr: 'Nasılsın?' },
      { speaker: 'B', en: 'Fine thank you. And you?', tr: 'İyiyim, teşekkürler. Ya sen?' },
      { speaker: 'A', en: 'Fine, thanks.', tr: 'Teşekkürler.' },
      { speaker: 'A', en: "What's your name?", tr: 'Adın ne?' },
      {
        speaker: 'A',
        en: "My name is {A}. And what's your name?",
        tr: 'Adım {A}. Peki senin adın ne?',
      },
      { speaker: 'B', en: 'My name is {B}.', tr: 'Adım {B}.' },
      { speaker: 'A', en: 'How old are you?', tr: 'Kaç yaşındasın?' },
      {
        speaker: 'B',
        en: "I'm twenty years old. And you?",
        tr: 'Ben yirmi yaşındayım. Peki sen?',
      },
      { speaker: 'A', en: "I'm twenty one.", tr: 'Ben yirmi birim.' },
      { speaker: 'A', en: 'Where are you from?', tr: 'Nerelisin?' },
      { speaker: 'B', en: 'I am from Karabük. And you?', tr: 'Karabüklüyüm. Ya sen?' },
      { speaker: 'A', en: 'I am from İstanbul.', tr: 'İstanbulluyum.' },
      { speaker: 'A', en: 'What do you study?', tr: 'Ne okuyorsun?' },
      { speaker: 'B', en: "I'm studying theology. And you?", tr: 'İlahiyat okuyorum. Ya sen?' },
      { speaker: 'A', en: "I'm studying engineering.", tr: 'Ben mühendislik okuyorum.' },
    ],
  },
  {
    id: 'dialogue-cumulative-1-5',
    week: 0,
    group: 'kumulatif',
    badge: 'Kümülatif · 1–5. Hafta',
    title: 'Tam Telefon Görüşmesi (1–5. Hafta Tekrar)',
    subtitle: 'Selamlaşma, ad, yaş, memleket, eğitim, yer edatları ve geniş zaman fiilleri',
    note: '1–5. haftanın tüm telefon kalıplarını ve geniş zaman (like / want / work / study) cümlelerini tek akışta birleştirir.',
    lines: [
      { speaker: 'A', en: 'How are you?', tr: 'Nasılsın?' },
      { speaker: 'B', en: 'Fine thank you. And you?', tr: 'İyiyim, teşekkürler. Ya sen?' },
      { speaker: 'A', en: "Fine, thanks. What's your name?", tr: 'Teşekkürler. Adın ne?' },
      { speaker: 'B', en: "My name is {B}. And what's your name?", tr: 'Adım {B}. Peki senin adın ne?' },
      { speaker: 'A', en: 'My name is {A}. How old are you?', tr: 'Adım {A}. Kaç yaşındasın?' },
      { speaker: 'B', en: "I'm twenty years old. And you?", tr: 'Ben yirmi yaşındayım. Peki sen?' },
      { speaker: 'A', en: "I'm twenty one. Where are you from?", tr: 'Ben yirmi birim. Nerelisin?' },
      { speaker: 'B', en: 'I am from Karabük. And you?', tr: 'Karabüklüyüm. Ya sen?' },
      { speaker: 'A', en: 'I am from İstanbul. What do you study?', tr: 'İstanbulluyum. Ne okuyorsun?' },
      { speaker: 'B', en: "I'm studying theology. And you?", tr: 'İlahiyat okuyorum. Ya sen?' },
      { speaker: 'A', en: "I'm studying engineering. Do you like coffee?", tr: 'Mühendislik okuyorum. Kahve sever misin?' },
      { speaker: 'B', en: "Yes, I like coffee. Don't you sit?", tr: 'Evet, kahve severim. Oturmaz mısın?' },
    ],
  },
  {
    id: 'dialogue-cumulative-1-3',
    week: 0,
    group: 'kumulatif',
    badge: 'Kümülatif · 1–3. Hafta',
    title: 'Tam Telefon Görüşmesi (1–3. Hafta Tekrar)',
    subtitle: 'Selamlaşma, ad, yaş, meslek ve olumsuz soruları tek konuşmada birleştirir',
    note: 'Her gün 18:00–18:10 arası eşinizle yapacağınız sesli arama diyaloğu için 1., 2. ve 3. haftanın tüm kalıplarını içeren kümülatif konuşma.',
    lines: [
      { speaker: 'A', en: 'Hello {B}! How are you?', tr: 'Merhaba {B}! Nasılsın?' },
      { speaker: 'B', en: 'Fine thank you. And you?', tr: 'İyiyim, teşekkürler. Ya sen?' },
      { speaker: 'A', en: "Fine, thanks. What's your name?", tr: 'Teşekkürler. Adın ne?' },
      { speaker: 'B', en: "My name is {B}. And what's your name?", tr: 'Adım {B}. Peki senin adın ne?' },
      { speaker: 'A', en: 'My name is {A}. How old are you?', tr: 'Adım {A}. Kaç yaşındasın?' },
      { speaker: 'B', en: "I'm twenty years old. And you?", tr: 'Ben yirmi yaşındayım. Peki sen?' },
      { speaker: 'A', en: "I'm twenty one. Are you a teacher?", tr: 'Ben yirmi birim. Sen öğretmen misin?' },
      { speaker: 'B', en: "No, I'm not a teacher. I am a worker. Aren't you an engineer?", tr: 'Hayır, öğretmen değilim. İşçiyim. Sen mühendis değil misin?' },
      { speaker: 'A', en: 'Yes, I am an engineer. Are you tired today?', tr: 'Evet, ben bir mühendisim. Bugün yorgun musun?' },
      { speaker: 'B', en: "No, I'm not tired. I am happy and ready!", tr: 'Hayır, yorgun değilim. Mutluyum ve hazırım!' },
      { speaker: 'A', en: 'Great! The lesson is very interesting. Goodbye {B}!', tr: 'Harika! Ders çok ilginç. Hoşça kal {B}!' },
      { speaker: 'B', en: 'Goodbye {A}! See you tomorrow.', tr: 'Hoşça kal {A}! Yarın görüşürüz.' },
    ],
  },
];

const CUSTOM_DIALOGUES_KEY = 'pusula_drmac1_custom_dialogues_v1';
const DONE_DIALOGUES_KEY = 'pusula_drmac1_dialogues_done_v1';
const DIALOGUE_NAMES_KEY = 'pusula_drmac1_dialogue_names_v1';

export function formatDialogueText(template: string, nameA: string, nameB: string): string {
  const a = nameA.trim() || 'Fatma';
  const b = nameB.trim() || 'Seher';
  return template.replace(/\{A\}/g, a).replace(/\{B\}/g, b);
}

export function loadCustomDialogues(): DrMacDialogue[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(CUSTOM_DIALOGUES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as DrMacDialogue[]) : [];
  } catch {
    return [];
  }
}

export function saveCustomDialogues(dialogues: DrMacDialogue[]): void {
  try {
    localStorage.setItem(CUSTOM_DIALOGUES_KEY, JSON.stringify(dialogues));
  } catch {
    // ignore storage errors
  }
}

export function loadDoneDialogues(): Record<string, boolean> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(DONE_DIALOGUES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, boolean>) : {};
  } catch {
    return {};
  }
}

export function saveDoneDialogues(done: Record<string, boolean>): void {
  try {
    localStorage.setItem(DONE_DIALOGUES_KEY, JSON.stringify(done));
  } catch {
    // ignore storage errors
  }
}

export function loadDialogueNames(): { nameA: string; nameB: string } {
  const fallback = { nameA: 'Fatma', nameB: 'Seher' };
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(DIALOGUE_NAMES_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as { nameA?: string; nameB?: string };
    return {
      nameA: typeof parsed?.nameA === 'string' && parsed.nameA.trim() ? parsed.nameA : fallback.nameA,
      nameB: typeof parsed?.nameB === 'string' && parsed.nameB.trim() ? parsed.nameB : fallback.nameB,
    };
  } catch {
    return fallback;
  }
}

export function saveDialogueNames(nameA: string, nameB: string): void {
  try {
    localStorage.setItem(DIALOGUE_NAMES_KEY, JSON.stringify({ nameA, nameB }));
  } catch {
    // ignore storage errors
  }
}
