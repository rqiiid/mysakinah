import type { AdhanVoice } from '../types';

/**
 * Curated studio-clear & iconic Adhan voices only.
 * Every URL below was verified live to return HTTP 200 OK with audio/mpeg and CORS *.
 * Removed echoey/slow live crowd recordings in favor of crisp, fast-loading voices.
 */
export const ADHAN_VOICES: AdhanVoice[] = [
  {
    id: 'nasser-qatami',
    name: 'Sheikh Nasser Al-Qatami',
    nameAr: 'الشيخ ناصر القطامي',
    muezzin: 'Sheikh Nasser Al-Qatami',
    location: 'Riyadh, Saudi Arabia',
    locationAr: 'الرياض، السعودية',
    type: 'Standard',
    durationHint: '2:25',
    url: 'https://archive.org/download/adhan.notifications/Nasser_al_Qatami_Adhan.mp3',
    description: 'Ultra-clear studio recording — heartfelt, crisp, and fast to load.',
    descriptionAr: 'تسجيل استوديو فائق النقاء والوضوح بصوت خاشع ومؤثر وسريع التحميل.',
  },
  {
    id: 'mokhtar-hadj-slimane',
    name: 'Mokhtar Hadj Slimane',
    nameAr: 'مختار حاج سليمان',
    muezzin: 'Mokhtar Hadj Slimane',
    location: 'Algeria',
    locationAr: 'الجزائر',
    type: 'Standard',
    durationHint: '3:15',
    url: 'https://archive.org/download/adhan.notifications/Mokhtar_Hadj_Slimane_Adhan.mp3',
    description: 'Pure, melodic Algerian studio recitation of the Adhan with crystal clarity.',
    descriptionAr: 'أذان جزائري أصيل بصوت صافٍ ونقي وتلاوة متقنة عالية الوضوح.',
  },
  {
    id: 'makkah-full',
    name: 'Makkah — Al-Masjid al-Haram',
    nameAr: 'مكة المكرمة — المسجد الحرام',
    muezzin: 'Haram al-Makki',
    location: 'Makkah, Saudi Arabia',
    locationAr: 'مكة المكرمة، السعودية',
    type: 'Standard',
    durationHint: '3:30',
    url: 'https://archive.org/download/full-madinah.mp3/full-makkah.mp3.mp3',
    description: 'The iconic reverberating call to prayer from the Grand Mosque in Makkah.',
    descriptionAr: 'الأذان المهيب بصوته المميز من رحاب المسجد الحرام بمكة المكرمة.',
  },
  {
    id: 'madinah-full',
    name: 'Madinah — Al-Masjid an-Nabawi',
    nameAr: 'المدينة المنورة — المسجد النبوي',
    muezzin: 'Haram al-Madani',
    location: 'Madinah, Saudi Arabia',
    locationAr: 'المدينة المنورة، السعودية',
    type: 'Standard',
    durationHint: '4:00',
    url: 'https://archive.org/download/full-madinah.mp3/full-madinah.mp3.mp3',
    description: 'Serene, measured call to prayer from the Prophet’s Mosque in Madinah.',
    descriptionAr: 'أذان هادئ وخاشع من رحاب المسجد النبوي الشريف بالمدينة المنورة.',
  },
  {
    id: 'alafasy-fajr',
    name: 'Mishary Rashid Alafasy (Fajr)',
    nameAr: 'مشاري راشد العفاسي (الفجر)',
    muezzin: 'Sheikh Mishary Rashid Alafasy',
    location: 'Kuwait',
    locationAr: 'الكويت',
    type: 'Fajr',
    durationHint: '3:08',
    url: 'https://archive.org/download/adhan.notifications/Mishary_Rashid_al_Afasy_Fajr_Adhan.mp3',
    description: 'Studio-clear Fajr Adhan with "Aṣ-ṣalātu khayrun min an-nawm" (Prayer is better than sleep).',
    descriptionAr: 'تسجيل نقي لصلاة الفجر يتضمن التثويب الصحيح: «الصلاة خير من النوم».',
  },
  {
    id: 'ahmed-imadi',
    name: 'Sheikh Ahmed Al-Imadi',
    nameAr: 'الشيخ أحمد العمادي',
    muezzin: 'Sheikh Ahmed Al-Imadi',
    location: 'Qatar',
    locationAr: 'قطر',
    type: 'Standard',
    durationHint: '2:59',
    url: 'https://archive.org/download/adhan.notifications/Ahmed_al_Imadi_Adhan.mp3',
    description: 'Warm, studio-clean Adhan with crisp classical pronunciation.',
    descriptionAr: 'أذان وقور ونقي بمخارج حروف واضحة وصوت متوازن.',
  },
  {
    id: 'majed-hamathani',
    name: 'Sheikh Majed Al-Hamathani',
    nameAr: 'الشيخ ماجد الهمذاني',
    muezzin: 'Sheikh Majed Al-Hamathani',
    location: 'Saudi Arabia',
    locationAr: 'السعودية',
    type: 'Standard',
    durationHint: '3:39',
    url: 'https://archive.org/download/adhan.notifications/Majed_al_Hamathani_Adhan.mp3',
    description: 'Gentle, clear, and resonant studio Adhan for daily prayer reminders.',
    descriptionAr: 'صوت لطيف وصافٍ ورخيم للتنبيه اليومي بأوقات الصلاة.',
  },
  {
    id: 'dua-after-adhan',
    name: 'Dua After the Adhan',
    nameAr: 'الدعاء بعد الأذان',
    muezzin: 'Prophetic Supplication Audio',
    location: 'Audio Companion',
    locationAr: 'تسجيل صوتي',
    type: 'Dua',
    durationHint: '0:30',
    url: 'https://archive.org/download/adhan.notifications/Dua_after_Adhan.mp3',
    description: 'Authentic supplication recited clearly right after hearing the Adhan.',
    descriptionAr: 'الدعاء النبوي الصحيح المأثور عقب سماع الأذان مباشرة.',
  },
];

export interface AdhanLine {
  arabic: string;
  transliteration: string;
  translation: string;
  repeat: string;
  repeatAr: string;
}

export const ADHAN_LINES: AdhanLine[] = [
  {
    arabic: 'اللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ',
    transliteration: 'Allāhu Akbar, Allāhu Akbar',
    translation: 'Allah is the Greatest, Allah is the Greatest',
    repeat: '×2',
    repeatAr: 'مرتان (أربع تكبيرات)',
  },
  {
    arabic: 'أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا اللَّهُ',
    transliteration: 'Ashhadu an lā ilāha illallāh',
    translation: 'I bear witness that there is no deity worthy of worship except Allah',
    repeat: '×2',
    repeatAr: 'مرتان',
  },
  {
    arabic: 'أَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ',
    transliteration: 'Ashhadu anna Muḥammadan Rasūlullāh',
    translation: 'I bear witness that Muhammad is the Messenger of Allah',
    repeat: '×2',
    repeatAr: 'مرتان',
  },
  {
    arabic: 'حَيَّ عَلَى الصَّلَاةِ',
    transliteration: 'Ḥayya ʿalaṣ-ṣalāh',
    translation: 'Come to prayer',
    repeat: '×2',
    repeatAr: 'مرتان',
  },
  {
    arabic: 'حَيَّ عَلَى الْفَلَاحِ',
    transliteration: 'Ḥayya ʿalal-falāḥ',
    translation: 'Come to success',
    repeat: '×2',
    repeatAr: 'مرتان',
  },
  {
    arabic: 'الصَّلَاةُ خَيْرٌ مِنَ النَّوْمِ',
    transliteration: 'Aṣ-ṣalātu khayrun min an-nawm',
    translation: 'Prayer is better than sleep',
    repeat: '×2 · Fajr only',
    repeatAr: 'مرتان · في الفجر فقط',
  },
  {
    arabic: 'اللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ',
    transliteration: 'Allāhu Akbar, Allāhu Akbar',
    translation: 'Allah is the Greatest, Allah is the Greatest',
    repeat: '×1',
    repeatAr: 'مرة واحدة (تكبيرتان)',
  },
  {
    arabic: 'لَا إِلَٰهَ إِلَّا اللَّهُ',
    transliteration: 'Lā ilāha illallāh',
    translation: 'There is no deity worthy of worship except Allah',
    repeat: '×1',
    repeatAr: 'مرة واحدة',
  },
];

export const DUA_AFTER_ADHAN = {
  arabic:
    'اللَّهُمَّ رَبَّ هَٰذِهِ الدَّعْوَةِ التَّامَّةِ، وَالصَّلَاةِ الْقَائِمَةِ، آتِ مُحَمَّدًا الْوَسِيلَةَ وَالْفَضِيلَةَ، وَابْعَثْهُ مَقَامًا مَحْمُودًا الَّذِي وَعَدْتَهُ',
  transliteration:
    'Allāhumma Rabba hādhihid-daʿwatit-tāmmah, waṣ-ṣalātil-qāʾimah, āti Muḥammadanil-wasīlata wal-faḍīlah, wabʿath-hu maqāman maḥmūdanil-ladhī waʿadtah.',
  translation:
    'O Allah, Lord of this perfect call and established prayer, grant Muhammad the intercession and favor, and raise him to the praised station that You have promised him.',
  reference: 'Sahih al-Bukhari 614',
  referenceAr: 'صحيح البخاري ٦١٤',
};
