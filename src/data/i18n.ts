import type { AppLanguage, CalcMethodKey, DuaaCategory, PrayerName } from '../types';

export function toEasternArabicDigits(num: number | string): string {
  const digits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return String(num).replace(/\d/g, (d) => digits[Number(d)]);
}

export const PRAYER_LABELS: Record<PrayerName, { en: string; ar: string }> = {
  fajr: { en: 'Fajr', ar: 'الفجر' },
  sunrise: { en: 'Sunrise', ar: 'الشروق' },
  dhuhr: { en: 'Dhuhr', ar: 'الظهر' },
  asr: { en: 'Asr', ar: 'العصر' },
  maghrib: { en: 'Maghrib', ar: 'المغرب' },
  isha: { en: 'Isha', ar: 'العشاء' },
};

export const CALC_METHOD_LABELS: Record<CalcMethodKey, { labelAr: string; regionAr: string }> = {
  UmmAlQura: { labelAr: 'جامعة أم القرى، مكة المكرمة', regionAr: 'السعودية والخليج' },
  MuslimWorldLeague: { labelAr: 'رابطة العالم الإسلامي', regionAr: 'أوروبا، الافتراضي العالمي' },
  Egyptian: { labelAr: 'الهيئة المصرية العامة للمساحة', regionAr: 'مصر وأفريقيا' },
  NorthAmerica: { labelAr: 'الجمعية الإسلامية لأمريكا الشمالية (ISNA)', regionAr: 'أمريكا وكندا' },
  Karachi: { labelAr: 'جامعة العلوم الإسلامية، كراتشي', regionAr: 'باكستان، الهند، بنغلاديش' },
  Turkey: { labelAr: 'رئاسة الشؤون الدينية التركية', regionAr: 'تركيا والبلقان' },
  Dubai: { labelAr: 'إمارة دبي / الإمارات', regionAr: 'الإمارات العربية المتحدة' },
  Qatar: { labelAr: 'دار التقويم القطري', regionAr: 'قطر' },
  Kuwait: { labelAr: 'وزارة الأوقاف، الكويت', regionAr: 'الكويت' },
  Singapore: { labelAr: 'المجلس الإسلامي السنغافوري (MUIS)', regionAr: 'سنغافورة، ماليزيا، إندونيسيا' },
  Tehran: { labelAr: 'معهد الجيوفيزياء، طهران', regionAr: 'إيران' },
  MoonsightingCommittee: { labelAr: 'لجنة رؤية الهلال العالمية', regionAr: 'عالمي' },
};

export const DUAA_CATEGORY_LABELS: Record<DuaaCategory, { en: string; ar: string }> = {
  all: { en: 'All', ar: 'الكل' },
  'morning-evening': { en: 'Morning & Evening', ar: 'الصباح والمساء' },
  quranic: { en: 'Quranic', ar: 'أدعية قرآنية' },
  prayer: { en: 'Prayer & Adhan', ar: 'الصلاة والأذان' },
  sleep: { en: 'Sleep & Waking', ar: 'النوم والاستيقاظ' },
  daily: { en: 'Daily Life', ar: 'الحياة اليومية' },
  mercy: { en: 'Mercy & Peace', ar: 'المغفرة والسكينة' },
  family: { en: 'Parents & Family', ar: 'الوالدان والأهل' },
  travel: { en: 'Travel & Weather', ar: 'السفر والمطر' },
  hajj: { en: 'Hajj & Dhikr', ar: 'الحج والذكر' },
};

export const UI_TEXT: Record<
  AppLanguage,
  {
    brand: string;
    navPrayers: string;
    navQuran: string;
    navDuaa: string;
    navQibla: string;
    navPrayersShort: string;
    navQuranShort: string;
    navDuaaShort: string;
    navQiblaShort: string;
    langSwitchLabel: string;
    inWord: string;
    tomorrow: string;
    localTime: string;
    listenAdhan: string;
    pauseAdhan: string;
    adhanReady: string;
    cachingAdhan: string;
    enableInstantSound: string;
    instantSoundEnabled: string;
    dailyPrayerTimes: string;
    prayerSubtitle: string;
    changeCity: string;
    upcoming: string;
    completed: string;
    laterToday: string;
    timeMark: string;
    calcSettings: string;
    calcSubtitle: string;
    convention: string;
    asrSchool: string;
    shafiGroup: string;
    hanafi: string;
    activeAdhanVoice: string;
    readAdhanWords: string;
    hideAdhanWords: string;
    wordsOfAdhan: string;
    wordsOfAdhanNote: string;
    duaAfterAdhan: string;
    authenticAdhanVoices: string;
    authenticAdhanSubtitle: string;
    play: string;
    pause: string;
    defaultLabel: string;
    setDefault: string;
    lightTheme: string;
    darkTheme: string;
    // Quran
    quranTitle: string;
    quranSubtitle: string;
    riwayahHafs: string;
    riwayahWarsh: string;
    riwayahHafsFull: string;
    riwayahWarshFull: string;
    browseSurahs: string;
    browsePages: string;
    searchSurahPlaceholder: string;
    all114: string;
    meccan: string;
    medinan: string;
    bookmarks: string;
    continueReading: string;
    resume: string;
    ayahsLabel: string;
    surahsBtn: string;
    playSurah: string;
    pauseRecitation: string;
    playFromAyah: string;
    bookmarkAyah: string;
    removeBookmark: string;
    copyAyah: string;
    copied: string;
    previous: string;
    next: string;
    pageLabel: string;
    juzLabel: string;
    surahOf: string;
    pageOf: string;
    loadingMushaf: string;
    loadingSurahs: string;
    noBookmarks: string;
    retry: string;
    mushafTip: string;
    goToPage: string;
    reciterLabel: string;
    warshAudioNote: string;
    // Duaa & Tasbih
    duaaTitle: string;
    duaaSubtitle: string;
    authenticDuaasTab: string;
    tasbihTab: string;
    searchDuaaPlaceholder: string;
    savedCount: string;
    noDuaaFound: string;
    recommendedCount: string;
    timesWord: string;
    doneWord: string;
    tapWord: string;
    ofWord: string;
    tapToCount: string;
    sessionTotal: string;
    reset: string;
    adhkarPresets: string;
    targetWord: string;
    duaaReadMode: string;
    duaaOpenReader: string;
    duaaCloseReader: string;
    duaaCountLabel: string;
    duaaCompletedToday: string;
    duaaResetCounts: string;
    duaaShowTranslation: string;
    duaaHideTranslation: string;
    duaaArabicSize: string;
    duaaCollectionCount: string;
    duaaPrev: string;
    duaaNext: string;
    duaaRoundComplete: string;
    tasbihUndo: string;
    tasbihRounds: string;
    tasbihTodayTotal: string;
    tasbihSound: string;
    tasbihVibrate: string;
    tasbihAutoNext: string;
    tasbihOpenTarget: string;
    tasbihSpaceHint: string;
    tasbihAddCustom: string;
    tasbihCustomPlaceholder: string;
    tasbihCustomMeaningPlaceholder: string;
    tasbihSaveCustom: string;
    tasbihCancel: string;
    tasbihDeleteCustom: string;
    tasbihTapCenterHint: string;
    tasbihResetRound: string;
    tasbihResetAll: string;
    tasbihCompletedBanner: string;
    duaaClearSearch: string;
    duaaLoadMore: string;
    duaaShowingCount: string;
    // Qibla
    qiblaTitle: string;
    qiblaSubtitle: string;
    alignedKaaba: string;
    clockwiseNorth: string;
    enableLiveCompass: string;
    pauseLiveCompass: string;
    manualNorthRotation: string;
    distanceToKaaba: string;
    miles: string;
    km: string;
    yourCoordinates: string;
    howToVerify: string;
    howToVerifyBody: string;
    qiblaVerse: string;
    makkahLabel: string;
    noSensorMsg: string;
    permissionDeniedMsg: string;
    // Location Modal
    chooseLocation: string;
    chooseLocationSub: string;
    searchCityPlaceholder: string;
    useCurrentLocation: string;
    detectingLocation: string;
    searchingWorldwide: string;
    noCityFound: string;
    activeLabel: string;
    gpsNotSupported: string;
    gpsDenied: string;
    gpsUnavailable: string;
    // Audio & Errors
    autoplayPaused: string;
    audioError: string;
    errorTitle: string;
    errorBody: string;
    reloadApp: string;
    footerLine1: string;
    footerLine2: string;
    listError: string;
    surahLoadError: string;
    pageLoadError: string;
    // Adhan type labels
    typeStandard: string;
    typeFajr: string;
    typeLiveHaram: string;
    typeDua: string;
    // Offline support
    offlineBanner: string;
    saveAdhansOffline: string;
    savingAdhansOffline: string;
    savedOffline: string;
    allAdhansSavedOffline: string;
    offlineAudioUnavailable: string;
    offlineCityNote: string;
  }
> = {
  en: {
    brand: 'Sakinah',
    navPrayers: 'Prayer & Adhan',
    navQuran: 'Mushaf',
    navDuaa: 'Duaa & Tasbih',
    navQibla: 'Qibla',
    navPrayersShort: 'Adhan',
    navQuranShort: 'Mushaf',
    navDuaaShort: 'Duaa',
    navQiblaShort: 'Qibla',
    langSwitchLabel: 'العربية',
    inWord: 'in',
    tomorrow: 'Tomorrow',
    localTime: 'Local time',
    listenAdhan: 'Listen to Adhan',
    pauseAdhan: 'Pause Adhan',
    adhanReady: 'Instant playback ready',
    cachingAdhan: 'Buffering Adhan…',
    enableInstantSound: 'Enable Auto-Adhan Sound',
    instantSoundEnabled: 'Auto-Adhan Sound Ready',
    dailyPrayerTimes: 'Daily Prayer Times',
    prayerSubtitle: 'Pre-buffered Adhan plays instantly while this page is open',
    changeCity: 'Change City',
    upcoming: 'Upcoming',
    completed: 'Completed',
    laterToday: 'Later today',
    timeMark: 'Time mark',
    calcSettings: 'Calculation Settings',
    calcSubtitle: 'Calculated locally with astronomical precision for every country',
    convention: 'Convention / Authority',
    asrSchool: 'Asr Juristic School',
    shafiGroup: 'Shafi‘i / Maliki / Hanbali',
    hanafi: 'Hanafi',
    activeAdhanVoice: 'Active Adhan Voice',
    readAdhanWords: 'Read Authentic Adhan Words & Dua',
    hideAdhanWords: 'Hide Adhan Words & Dua',
    wordsOfAdhan: 'Words of the Adhan',
    wordsOfAdhanNote:
      'Repeat softly after the muezzin (say “Lā ḥawla wa lā quwwata illā billāh” after “Ḥayya ʿalaṣ-ṣalāh” and “Ḥayya ʿalal-falāḥ”).',
    duaAfterAdhan: 'Dua After the Adhan',
    authenticAdhanVoices: 'Authentic Adhan Voices',
    authenticAdhanSubtitle:
      'Preloaded for zero delay — choose your favorite muezzin from Makkah, Madinah, Kuwait, Riyadh, and Qatar.',
    play: 'Play',
    pause: 'Pause',
    defaultLabel: 'Default',
    setDefault: 'Set Default',
    lightTheme: 'Light theme',
    darkTheme: 'Night theme',
    quranTitle: 'The Holy Quran Mushaf',
    quranSubtitle:
      'Clear, pure Arabic Mushaf without translation — choose between Hafs ‘an ‘Asim and Warsh ‘an Nafi‘.',
    riwayahHafs: 'Hafs',
    riwayahWarsh: 'Warsh',
    riwayahHafsFull: 'Hafs ‘an ‘Asim',
    riwayahWarshFull: 'Warsh ‘an Nafi‘',
    browseSurahs: 'By Surah',
    browsePages: 'Mushaf Pages (1–604)',
    searchSurahPlaceholder: 'Search by surah name, meaning, or number…',
    all114: 'All (114)',
    meccan: 'Meccan',
    medinan: 'Medinan',
    bookmarks: 'Bookmarks',
    continueReading: 'Continue Reading',
    resume: 'Resume',
    ayahsLabel: 'ayahs',
    surahsBtn: 'Surahs',
    playSurah: 'Play Surah',
    pauseRecitation: 'Pause Recitation',
    playFromAyah: 'Play from here',
    bookmarkAyah: 'Bookmark',
    removeBookmark: 'Saved',
    copyAyah: 'Copy verse',
    copied: 'Copied',
    previous: 'Previous',
    next: 'Next',
    pageLabel: 'Page',
    juzLabel: 'Juz',
    surahOf: 'Surah {n} of 114',
    pageOf: 'Page {n} of 604',
    loadingMushaf: 'Opening verified Mushaf page…',
    loadingSurahs: 'Loading the 114 Surahs…',
    noBookmarks: 'No saved verses yet. Tap any verse inside the Mushaf to bookmark it here.',
    retry: 'Retry',
    mushafTip: 'Tap any verse to play recitation, bookmark, or copy it.',
    goToPage: 'Go to page',
    reciterLabel: 'Reciter',
    warshAudioNote: 'Warsh text: King Fahd Complex (ara-quranwarsh) · Audio: Warsh reciters',
    duaaTitle: 'Duaa & Remembrance',
    duaaSubtitle:
      'Authentic supplications from the Holy Quran and Sahih traditions, with a calm digital Tasbih.',
    authenticDuaasTab: 'Authentic Duaas',
    tasbihTab: 'Tasbih Counter',
    searchDuaaPlaceholder: 'Search duaa by topic, word, or reference…',
    savedCount: 'Saved',
    noDuaaFound: 'No matching supplications found.',
    recommendedCount: 'Recommended recitation',
    timesWord: 'times',
    doneWord: 'Done',
    tapWord: 'Tap',
    ofWord: 'of',
    tapToCount: 'Tap to count',
    sessionTotal: 'Session total',
    reset: 'Reset',
    adhkarPresets: 'Adhkar Presets',
    targetWord: 'Target',
    duaaReadMode: 'Focus Reading',
    duaaOpenReader: 'Read',
    duaaCloseReader: 'Close',
    duaaCountLabel: 'Recitations',
    duaaCompletedToday: 'completed today',
    duaaResetCounts: 'Reset counts',
    duaaShowTranslation: 'Meaning',
    duaaHideTranslation: 'Arabic only',
    duaaArabicSize: 'Text size',
    duaaCollectionCount: '{n} supplications',
    duaaPrev: 'Previous',
    duaaNext: 'Next',
    duaaRoundComplete: 'Mā shāʾ Allāh — round complete',
    tasbihUndo: 'Undo',
    tasbihRounds: 'Rounds',
    tasbihTodayTotal: 'Today',
    tasbihSound: 'Sound',
    tasbihVibrate: 'Vibrate',
    tasbihAutoNext: 'Auto-next (33-33-34)',
    tasbihOpenTarget: 'Open',
    tasbihSpaceHint: 'Tip: Press Space to count on desktop',
    tasbihAddCustom: 'Add custom dhikr',
    tasbihCustomPlaceholder: 'Arabic or English phrase…',
    tasbihCustomMeaningPlaceholder: 'Short meaning or note (optional)',
    tasbihSaveCustom: 'Add',
    tasbihCancel: 'Cancel',
    tasbihDeleteCustom: 'Remove custom dhikr',
    tasbihTapCenterHint: 'Tap anywhere on the dial',
    tasbihResetRound: 'Reset count',
    tasbihResetAll: 'Reset today',
    tasbihCompletedBanner: 'Round completed · Next dhikr ready',
    duaaClearSearch: 'Clear filters',
    duaaLoadMore: 'Show more supplications',
    duaaShowingCount: 'Showing {shown} of {total}',
    qiblaTitle: 'Qibla Direction',
    qiblaSubtitle: 'Exact great-circle bearing to the Holy Kaaba in Makkah.',
    alignedKaaba: 'Aligned toward the Holy Kaaba',
    clockwiseNorth: 'Clockwise from True North',
    enableLiveCompass: 'Enable Live Compass',
    pauseLiveCompass: 'Pause Live Compass',
    manualNorthRotation: 'Manual North rotation',
    distanceToKaaba: 'Distance to Kaaba',
    miles: 'miles',
    km: 'km',
    yourCoordinates: 'Your Coordinates',
    howToVerify: 'How to verify your direction accurately',
    howToVerifyBody:
      'Keep your phone flat and away from magnets, laptops, or metal frames. On a desktop, point True North (N) directly north and face the bearing angle shown above toward Makkah (21.4225° N, 39.8262° E).',
    qiblaVerse: '“So turn your face toward al-Masjid al-Haram.” — Surah Al-Baqarah 2:144',
    makkahLabel: 'Makkah',
    noSensorMsg: 'No live compass sensor detected. Use the manual North rotation slider.',
    permissionDeniedMsg: 'Compass permission was denied. You can still use the exact bearing angle above.',
    chooseLocation: 'Choose Location',
    chooseLocationSub: 'Search any city or country worldwide for exact Adhan & Qibla',
    searchCityPlaceholder: 'Search city or country (e.g. Algiers, London, Jakarta, Chicago)...',
    useCurrentLocation: 'Use My Current Location',
    detectingLocation: 'Detecting location…',
    searchingWorldwide: 'Searching worldwide cities…',
    noCityFound: 'No matching city found. Try searching by country or a nearby city.',
    activeLabel: 'Active',
    gpsNotSupported: 'Location services are not supported on this device. Search your city instead.',
    gpsDenied: 'Location access was denied. Please search and pick your city below.',
    gpsUnavailable: 'Unable to detect your location right now. Please search your city below.',
    autoplayPaused: 'Tap Play to start audio (browser paused autoplay).',
    audioError: 'Could not load audio stream. Please check connection.',
    errorTitle: 'Something interrupted the view',
    errorBody: 'Your saved city, bookmarks, and preferences are safe. Reload to continue calmly.',
    reloadApp: 'Reload App',
    footerLine1: 'Sakinah · Full Offline Hafs & Warsh Mushaf · Offline Adhan astronomical math',
    footerLine2: 'All supplications sourced from the Quran & canonical Sahih collections',
    listError: 'Unable to load the list of 114 Surahs. Please reload the app.',
    surahLoadError: 'Could not load this Surah right now. Please try again.',
    pageLoadError: 'Could not load this Mushaf page right now. Please try again.',
    typeStandard: 'Standard',
    typeFajr: 'Fajr',
    typeLiveHaram: 'Live Haram',
    typeDua: 'Dua',
    offlineBanner:
      'You are offline — the full Hafs & Warsh Mushaf, prayer times, Qibla, Duaas, and saved Adhan audio continue working normally.',
    saveAdhansOffline: 'Save All Adhans Offline',
    savingAdhansOffline: 'Saving ({done}/{total})…',
    savedOffline: 'Saved offline',
    allAdhansSavedOffline: 'All Adhans saved offline',
    offlineAudioUnavailable:
      'Offline: this audio was not cached yet. Connect once to save it offline.',
    offlineCityNote: 'Offline mode — showing built-in global cities.',
  },
  ar: {
    brand: 'سكينة',
    navPrayers: 'الصلاة والأذان',
    navQuran: 'المصحف',
    navDuaa: 'الأدعية والتسبيح',
    navQibla: 'القبلة',
    navPrayersShort: 'الأذان',
    navQuranShort: 'المصحف',
    navDuaaShort: 'الأدعية',
    navQiblaShort: 'القبلة',
    langSwitchLabel: 'English',
    inWord: 'بعد',
    tomorrow: 'غداً',
    localTime: 'الوقت المحلي',
    listenAdhan: 'استمع للأذان',
    pauseAdhan: 'إيقاف الأذان',
    adhanReady: 'جاهز للتشغيل الفوري',
    cachingAdhan: 'جاري تجهيز الأذان…',
    enableInstantSound: 'تفعيل الأذان التلقائي',
    instantSoundEnabled: 'الأذان التلقائي جاهز',
    dailyPrayerTimes: 'مواقيت الصلاة اليومية',
    prayerSubtitle: 'يُشغَّل الأذان فوراً دون تأخير عند دخول الوقت طالما الصفحة مفتوحة',
    changeCity: 'تغيير المدينة',
    upcoming: 'القادمة',
    completed: 'مضت',
    laterToday: 'اليوم',
    timeMark: 'توقيت',
    calcSettings: 'إعدادات الحساب',
    calcSubtitle: 'حساب فلكي دقيق ومحلي لجميع دول العالم',
    convention: 'طريقة الحساب',
    asrSchool: 'مذهب صلاة العصر',
    shafiGroup: 'الشافعي / المالكي / الحنبلي',
    hanafi: 'الحنفي',
    activeAdhanVoice: 'صوت الأذان المختار',
    readAdhanWords: 'عرض ألفاظ الأذان والدعاء بعده',
    hideAdhanWords: 'إخفاء ألفاظ الأذان والدعاء',
    wordsOfAdhan: 'ألفاظ الأذان الصحيحة',
    wordsOfAdhanNote:
      'يُسنّ ترديد الأذان خلف المؤذن، وعند «حي على الصلاة» و«حي على الفلاح» يقول المستمع: «لا حول ولا قوة إلا بالله».',
    duaAfterAdhan: 'الدعاء بعد الأذان',
    authenticAdhanVoices: 'أصوات الأذان المختارة',
    authenticAdhanSubtitle:
      'مُحمّلة مسبقاً للتشغيل الفوري دون تأخير — اختر مؤذنك المفضل من مكة والمدينة والكويت والرياض وقطر.',
    play: 'تشغيل',
    pause: 'إيقاف',
    defaultLabel: 'الافتراضي',
    setDefault: 'تعيين كافتراضي',
    lightTheme: 'الوضع النهاري',
    darkTheme: 'الوضع الليلي',
    quranTitle: 'المصحف الشريف',
    quranSubtitle:
      'مصحف عربي صافٍ وواضح بدون ترجمة — اختر بين رواية حفص عن عاصم ورواية ورش عن نافع.',
    riwayahHafs: 'حفص',
    riwayahWarsh: 'ورش',
    riwayahHafsFull: 'حفص عن عاصم',
    riwayahWarshFull: 'ورش عن نافع',
    browseSurahs: 'حسب السورة',
    browsePages: 'صفحات المصحف (١–٦٠٤)',
    searchSurahPlaceholder: 'ابحث باسم السورة أو رقمها…',
    all114: 'الكل (١١٤)',
    meccan: 'مكية',
    medinan: 'مدنية',
    bookmarks: 'العلامات',
    continueReading: 'متابعة القراءة',
    resume: 'استئناف',
    ayahsLabel: 'آية',
    surahsBtn: 'الفهرس',
    playSurah: 'تشغيل السورة',
    pauseRecitation: 'إيقاف التلاوة',
    playFromAyah: 'تشغيل من هنا',
    bookmarkAyah: 'حفظ علامة',
    removeBookmark: 'محفوظة',
    copyAyah: 'نسخ الآية',
    copied: 'تم النسخ',
    previous: 'السابق',
    next: 'التالي',
    pageLabel: 'صفحة',
    juzLabel: 'جزء',
    surahOf: 'سورة {n} من ١١٤',
    pageOf: 'صفحة {n} من ٦٠٤',
    loadingMushaf: 'جاري فتح صفحة المصحف الموثّقة…',
    loadingSurahs: 'جاري تحميل سور القرآن الكريم…',
    noBookmarks: 'لا توجد آيات محفوظة بعد. اضغط على أي آية داخل المصحف لحفظها هنا.',
    retry: 'إعادة المحاولة',
    mushafTip: 'اضغط على أي آية لتشغيل التلاوة أو حفظ العلامة أو نسخها.',
    goToPage: 'انتقال لصفحة',
    reciterLabel: 'القارئ',
    warshAudioNote: 'نص ورش: مجمع الملك فهد (مصحف ورش) · التلاوة: قراء رواية ورش',
    duaaTitle: 'الأدعية والأذكار',
    duaaSubtitle:
      'أدعية موثّقة من القرآن الكريم والسنة الصحيحة، مع مسبحة رقمية هادئة.',
    authenticDuaasTab: 'الأدعية الصحيحة',
    tasbihTab: 'المسبحة',
    searchDuaaPlaceholder: 'ابحث في الأدعية أو المراجع…',
    savedCount: 'المحفوظة',
    noDuaaFound: 'لم يتم العثور على أدعية مطابقة.',
    recommendedCount: 'العدد المستحب',
    timesWord: 'مرات',
    doneWord: 'تم',
    tapWord: 'اضغط',
    ofWord: 'من',
    tapToCount: 'اضغط للتسبيح',
    sessionTotal: 'المجموع',
    reset: 'إعادة التصفير',
    adhkarPresets: 'أذكار مختارة',
    targetWord: 'العدد',
    duaaReadMode: 'قراءة هادئة',
    duaaOpenReader: 'قراءة',
    duaaCloseReader: 'إغلاق',
    duaaCountLabel: 'التكرار',
    duaaCompletedToday: 'مكتمل اليوم',
    duaaResetCounts: 'تصفير العدادات',
    duaaShowTranslation: 'إظهار المعنى',
    duaaHideTranslation: 'النص فقط',
    duaaArabicSize: 'حجم الخط',
    duaaCollectionCount: '{n} دعاءً',
    duaaPrev: 'السابق',
    duaaNext: 'التالي',
    duaaRoundComplete: 'ما شاء الله — اكتملت الدورة',
    tasbihUndo: 'تراجع',
    tasbihRounds: 'الدورات',
    tasbihTodayTotal: 'مجموع اليوم',
    tasbihSound: 'الصوت',
    tasbihVibrate: 'الاهتزاز',
    tasbihAutoNext: 'الانتقال التلقائي (٣٣-٣٣-٣٤)',
    tasbihOpenTarget: 'مفتوح',
    tasbihSpaceHint: 'يمكنك الضغط على زر المسافة للتسبيح على الحاسوب',
    tasbihAddCustom: 'إضافة ذكر خاص',
    tasbihCustomPlaceholder: 'اكتب الذكر هنا…',
    tasbihCustomMeaningPlaceholder: 'ملاحظة قصيرة (اختياري)',
    tasbihSaveCustom: 'إضافة',
    tasbihCancel: 'إلغاء',
    tasbihDeleteCustom: 'حذف الذكر المخصص',
    tasbihTapCenterHint: 'اضغط على الدائرة للتسبيح',
    tasbihResetRound: 'تصفير الجولة',
    tasbihResetAll: 'تصفير اليوم',
    tasbihCompletedBanner: 'اكتملت الدورة · الذكر التالي جاهز',
    duaaClearSearch: 'مسح البحث',
    duaaLoadMore: 'عرض المزيد من الأدعية',
    duaaShowingCount: 'عرض {shown} من {total}',
    qiblaTitle: 'اتجاه القبلة',
    qiblaSubtitle: 'الاتجاه الجغرافي الدقيق نحو الكعبة المشرفة في مكة المكرمة.',
    alignedKaaba: 'أنت تتجه الآن نحو الكعبة المشرفة',
    clockwiseNorth: 'باتجاه عقارب الساعة من الشمال الحقيقي',
    enableLiveCompass: 'تشغيل البوصلة الحية',
    pauseLiveCompass: 'إيقاف البوصلة',
    manualNorthRotation: 'تدوير الشمال يدوياً',
    distanceToKaaba: 'المسافة إلى الكعبة',
    miles: 'ميل',
    km: 'كم',
    yourCoordinates: 'إحداثيات موقعك',
    howToVerify: 'كيف تتحقق من دقة الاتجاه',
    howToVerifyBody:
      'ضع الهاتف بشكل مستوٍ وأبعده عن المعادن والأجهزة المغناطيسية. على الحاسوب، وجّه علامة الشمال (N) نحو الشمال الحقيقي ثم اتجه بالزاوية الموضحة أعلاه نحو مكة المكرمة.',
    qiblaVerse: '﴿فَوَلِّ وَجْهَكَ شَطْرَ ٱلْمَسْجِدِ ٱلْحَرَامِ﴾ — سورة البقرة ٢:١٤٤',
    makkahLabel: 'مكة',
    noSensorMsg: 'لم يتم اكتشاف مستشعر بوصلة حي. استخدم شريط التدوير اليدوي أعلاه.',
    permissionDeniedMsg: 'تم رفض إذن البوصلة. يمكنك استخدام زاوية الاتجاه الدقيقة أعلاه.',
    chooseLocation: 'اختيار الموقع',
    chooseLocationSub: 'ابحث عن أي مدينة أو دولة في العالم لمواقيت الأذان والقبلة الدقيقة',
    searchCityPlaceholder: 'ابحث عن مدينة أو دولة (مثال: الجزائر، مكة، القاهرة، لندن)…',
    useCurrentLocation: 'استخدام موقعي الحالي',
    detectingLocation: 'جاري تحديد الموقع…',
    searchingWorldwide: 'جاري البحث في مدن العالم…',
    noCityFound: 'لم يتم العثور على المدينة. جرّب البحث باسم الدولة أو مدينة مجاورة.',
    activeLabel: 'الحالي',
    gpsNotSupported: 'تحديد الموقع غير مدعوم على هذا الجهاز. ابحث عن مدينتك يدوياً.',
    gpsDenied: 'تم رفض إذن الموقع. اختر مدينتك من القائمة أدناه.',
    gpsUnavailable: 'تعذّر تحديد الموقع حالياً. ابحث عن مدينتك من القائمة.',
    autoplayPaused: 'اضغط تشغيل لبدء الصوت (المتصفح أوقف التشغيل التلقائي).',
    audioError: 'تعذّر تحميل الصوت. تأكد من الاتصال بالإنترنت.',
    errorTitle: 'حدث خلل بسيط في العرض',
    errorBody: 'مدينتك وعلاماتك وإعداداتك محفوظة بأمان. أعد تحميل الصفحة للمتابعة.',
    reloadApp: 'إعادة التحميل',
    footerLine1: 'سكينة · مصحف حفص وورش الكامل دون إنترنت · حساب فلكي دقيق لمواقيت الأذان',
    footerLine2: 'جميع الأدعية مأخوذة نصاً من القرآن الكريم والصحاح المعتمدة',
    listError: 'تعذّر تحميل قائمة السور. أعد تحميل التطبيق.',
    surahLoadError: 'تعذّر تحميل هذه السورة حالياً. حاول مرة أخرى.',
    pageLoadError: 'تعذّر تحميل صفحة المصحف حالياً. حاول مرة أخرى.',
    typeStandard: 'قياسي',
    typeFajr: 'الفجر',
    typeLiveHaram: 'بث الحرم',
    typeDua: 'دعاء',
    offlineBanner:
      'أنت دون إنترنت — المصحف الكامل (حفص وورش)، المواقيت، القبلة، الأدعية، والأذان المحفوظ تعمل جميعها بشكل طبيعي.',
    saveAdhansOffline: 'حفظ جميع أصوات الأذان دون إنترنت',
    savingAdhansOffline: 'جاري الحفظ ({done}/{total})…',
    savedOffline: 'محفوظ دون إنترنت',
    allAdhansSavedOffline: 'تم حفظ الأذان دون إنترنت',
    offlineAudioUnavailable: 'دون إنترنت: هذا الصوت غير محفوظ بعد. اتصل مرة واحدة لحفظه.',
    offlineCityNote: 'وضع دون إنترنت — عرض قائمة المدن العالمية المدمجة.',
  },
};
