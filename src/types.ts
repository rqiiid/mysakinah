export type AppTab = 'prayers' | 'quran' | 'duaa' | 'qibla' | 'updates' | 'download' | 'admin';

export type AppLanguage = 'en' | 'ar';

export type QuranRiwayah = 'hafs' | 'warsh';

export type CalcMethodKey =
  | 'MuslimWorldLeague'
  | 'UmmAlQura'
  | 'Egyptian'
  | 'NorthAmerica'
  | 'Karachi'
  | 'Dubai'
  | 'Qatar'
  | 'Kuwait'
  | 'Singapore'
  | 'Turkey'
  | 'Tehran'
  | 'MoonsightingCommittee';

export type MadhabKey = 'Shafi' | 'Hanafi';

export type PrayerName = 'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

export interface CityLocation {
  id: string;
  city: string;
  country: string;
  countryCode: string;
  latitude: number;
  longitude: number;
  timezone: string;
  method: CalcMethodKey;
}

export interface PrayerScheduleItem {
  key: PrayerName;
  label: string;
  arabicLabel: string;
  time: Date;
  formattedTime: string;
  isNext: boolean;
  isPassed: boolean;
  hasAdhan: boolean;
}

export interface AdhanVoice {
  id: string;
  name: string;
  nameAr: string;
  muezzin: string;
  location: string;
  locationAr: string;
  type: 'Standard' | 'Fajr' | 'Dua';
  durationHint: string;
  url: string;
  description: string;
  descriptionAr: string;
  isCustom?: boolean;
}

export interface QuranReciter {
  id: string;
  name: string;
  arabicName: string;
  style: string;
  styleAr: string;
  riwayah: QuranRiwayah;
  source: 'islamic-network' | 'everyayah';
  bitrate?: number;
  edition?: string;
  everyAyahFolder?: string;
  fullSurahServer?: string;
}

export interface SurahSummary {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
  revelationType: 'Meccan' | 'Medinan';
}

export interface AyahItem {
  number: number; // global ayah number (1..6236) or synthetic key in Warsh
  numberInSurah: number;
  surahNumber: number;
  surahName?: string;
  surahEnglishName?: string;
  text: string;
  juz?: number;
  page?: number;
  audioUrl: string;
}

export interface SurahDetail extends SurahSummary {
  riwayah: QuranRiwayah;
  ayahs: AyahItem[];
}

export interface MushafPageDetail {
  pageNumber: number;
  riwayah: QuranRiwayah;
  juz: number;
  ayahs: AyahItem[];
}

export interface QuranBookmark {
  surahNumber: number;
  surahName: string;
  surahArabicName?: string;
  ayahNumberInSurah: number;
  riwayah: QuranRiwayah;
  arabicSnippet: string;
  savedAt: number;
}

export interface LastReadState {
  surahNumber: number;
  surahName: string;
  surahArabicName?: string;
  ayahNumberInSurah: number;
  pageNumber?: number;
  riwayah: QuranRiwayah;
  updatedAt: number;
}

export type DuaaCategory =
  | 'all'
  | 'morning-evening'
  | 'quranic'
  | 'prayer'
  | 'sleep'
  | 'daily'
  | 'mercy'
  | 'family'
  | 'travel'
  | 'hajj';

export interface DuaaItem {
  id: string;
  title: string;
  titleAr: string;
  category: Exclude<DuaaCategory, 'all'>;
  arabic: string;
  transliteration: string;
  translation: string;
  reference: string;
  referenceAr: string;
  recommendedCount: number;
  isCustom?: boolean;
}

export interface AudioTrack {
  id: string;
  title: string;
  subtitle: string;
  url: string;
  kind: 'adhan' | 'quran';
  surahNumber?: number;
  ayahNumberInSurah?: number;
  riwayah?: QuranRiwayah;
}

export type UpdateCategory = 'release' | 'feature' | 'content' | 'notice';

export interface SiteUpdate {
  id: string;
  version: string;
  title: string;
  titleAr: string;
  body: string;
  bodyAr: string;
  category: UpdateCategory;
  date: string; // ISO YYYY-MM-DD
  pinned?: boolean;
  linkUrl?: string;
  imageUrl?: string;
}

export type PrayerCompletionMap = Partial<Record<Exclude<PrayerName, 'sunrise'>, boolean>>;
