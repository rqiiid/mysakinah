import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Clock,
  Compass,
  HeartHandshake,
  MapPin,
  Megaphone,
  MessageCircle,
  WifiOff,
} from 'lucide-react';
import { AdhanAudioBar } from './components/AdhanAudioBar';
import { AdminAuthGate } from './components/AdminAuthGate';
import { AdminPanelView } from './components/AdminPanelView';
import { DownloadView } from './components/DownloadView';
import { DuaaView } from './components/DuaaView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LocationModal } from './components/LocationModal';
import { PrayerTimesView } from './components/PrayerTimesView';
import { QiblaView } from './components/QiblaView';
import { QuranView } from './components/QuranView';
import { UpdatesView } from './components/UpdatesView';
import { ADHAN_VOICES } from './data/adhanVoices';
import { AUTHENTIC_DUAAS } from './data/duaas';
import { PRAYER_LABELS, UI_TEXT } from './data/i18n';
import { DEFAULT_CITY, inferMethodForCountry } from './data/locations';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import {
  cacheAllAdhanVoices,
  getCachedAdhanIds,
  getCachedAdhanUrl,
  playInstantFallbackChime,
  preloadAdhanAudio,
  unlockBrowserAudio,
} from './services/adhanCache';
import {
  applyAudioClarityBoost,
  getNotificationPermission,
  requestAdhanNotificationPermission,
  showAdhanNotification,
  type NotificationStatus,
} from './services/adhanNotification';
import { computePrayerSchedule, getLocalDateKey } from './services/prayerService';
import {
  getFullSurahAudioUrl,
  getRecitersForRiwayah,
  QURAN_RECITERS,
} from './services/quranService';
import { loadBundledUpdates, mergeUpdates } from './services/updatesService';
import {
  recordAdhanPlay,
  recordAppInstalled,
  recordQuranPlay,
  recordSessionVisit,
} from './services/statsService';
import type {
  AdhanVoice,
  AppLanguage,
  AppTab,
  AudioTrack,
  AyahItem,
  CalcMethodKey,
  CityLocation,
  DuaaItem,
  LastReadState,
  MadhabKey,
  PrayerCompletionMap,
  PrayerName,
  QuranBookmark,
  QuranReciter,
  QuranRiwayah,
  SiteUpdate,
  SurahSummary,
} from './types';

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota errors
  }
}

const DEFAULT_ALERTS: Record<PrayerName, boolean> = {
  fajr: true,
  sunrise: false,
  dhuhr: true,
  asr: true,
  maghrib: true,
  isha: true,
};

interface PersistedPrayerLog {
  dateKey: string;
  done: PrayerCompletionMap;
}

const TAB_PATHS: Record<AppTab, string> = {
  prayers: '/',
  quran: '/quran',
  duaa: '/duaa',
  qibla: '/qibla',
  updates: '/updates',
  download: '/download',
  admin: '/admin',
};

function getTabFromLocation(): AppTab {
  if (typeof window === 'undefined') return 'prayers';
  const rawHash = window.location.hash.replace(/^#\/?/, '').replace(/\/+$/, '').toLowerCase();
  const rawPath = window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
  const segment = rawHash || rawPath;
  if (segment === 'admin' || segment.startsWith('admin/')) return 'admin';
  if (segment === 'download' || segment.startsWith('download/')) return 'download';
  if (segment === 'quran' || segment.startsWith('quran/')) return 'quran';
  if (segment === 'duaa' || segment.startsWith('duaa/')) return 'duaa';
  if (segment === 'qibla' || segment.startsWith('qibla/')) return 'qibla';
  if (segment === 'updates' || segment.startsWith('updates/')) return 'updates';
  return 'prayers';
}

export function App() {
  const [lang, setLang] = useState<AppLanguage>(() =>
    readJson<AppLanguage>('sakinah_lang_v1', 'en')
  );
  const [activeTab, setActiveTab] = useState<AppTab>(() => getTabFromLocation());
  const [locationModalOpen, setLocationModalOpen] = useState(false);
  // Admin Bearer token lives strictly in React memory (never localStorage/sessionStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminEnvManaged, setAdminEnvManaged] = useState<boolean>(false);

  const navigateTab = useCallback((tab: AppTab) => {
    setActiveTab(tab);
    if (typeof window === 'undefined') return;
    const nextPath = TAB_PATHS[tab] || '/';
    if (window.location.pathname !== nextPath || window.location.hash) {
      window.history.pushState({ tab }, '', nextPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const syncFromUrl = () => {
      setActiveTab(getTabFromLocation());
    };
    window.addEventListener('popstate', syncFromUrl);
    window.addEventListener('hashchange', syncFromUrl);
    return () => {
      window.removeEventListener('popstate', syncFromUrl);
      window.removeEventListener('hashchange', syncFromUrl);
    };
  }, []);

  // Track real visits and completed app installs locally (no backend)
  useEffect(() => {
    recordSessionVisit();
    const onInstalled = () => recordAppInstalled();
    window.addEventListener('appinstalled', onInstalled);
    return () => window.removeEventListener('appinstalled', onInstalled);
  }, []);

  // Track if user already explicitly saved a location (if not, default to Algiers & auto-detect phone GPS!)
  const initialHasSaved = useRef<boolean>(
    typeof window !== 'undefined' ? Boolean(localStorage.getItem('sakinah_location_v1')) : false
  );

  const [location, setLocation] = useState<CityLocation>(() =>
    readJson<CityLocation>('sakinah_location_v1', DEFAULT_CITY)
  );
  const [method, setMethod] = useState<CalcMethodKey>(() =>
    readJson<CalcMethodKey>('sakinah_method_v1', DEFAULT_CITY.method)
  );
  const [madhab, setMadhab] = useState<MadhabKey>(() =>
    readJson<MadhabKey>('sakinah_madhab_v1', 'Shafi')
  );
  const [darkMode, setDarkMode] = useState<boolean>(() =>
    readJson<boolean>('sakinah_dark_v1', false)
  );
  // Daily Adhan (Dhuhr, Asr, Maghrib, Isha)
  const [adhanVoiceId, setAdhanVoiceId] = useState<string>(() =>
    readJson<string>('sakinah_adhan_voice_v1', 'nasser-qatami')
  );
  // Dedicated Fajr Adhan (with "Aṣ-ṣalātu khayrun min an-nawm")
  const [fajrAdhanVoiceId, setFajrAdhanVoiceId] = useState<string>(() =>
    readJson<string>('sakinah_fajr_adhan_voice_v1', 'alafasy-fajr')
  );
  const [adhanBoost, setAdhanBoost] = useState<number>(() =>
    readJson<number>('sakinah_adhan_boost_v1', 1.2)
  );
  const [adhanAlerts, setAdhanAlerts] = useState<Record<PrayerName, boolean>>(() =>
    readJson<Record<PrayerName, boolean>>('sakinah_adhan_alerts_v1', DEFAULT_ALERTS)
  );
  // Gentle daily Duaa phone reminders (08:00, 13:00, 22:00 — once per slot per day)
  const [duaaRemindersEnabled, setDuaaRemindersEnabled] = useState<boolean>(() =>
    readJson<boolean>('sakinah_duaa_reminders_v1', true)
  );
  const [riwayah, setRiwayah] = useState<QuranRiwayah>(() =>
    readJson<QuranRiwayah>('sakinah_riwayah_v1', 'hafs')
  );
  const [reciterId, setReciterId] = useState<string>(() =>
    readJson<string>('sakinah_reciter_v1', QURAN_RECITERS[0].id)
  );
  const [bookmarks, setBookmarks] = useState<QuranBookmark[]>(() =>
    readJson<QuranBookmark[]>('sakinah_bookmarks_v2', [])
  );
  const [lastRead, setLastRead] = useState<LastReadState | null>(() =>
    readJson<LastReadState | null>('sakinah_last_read_v2', null)
  );
  const [duaaFavorites, setDuaaFavorites] = useState<string[]>(() =>
    readJson<string[]>('sakinah_duaa_favs_v1', [])
  );

  // Admin & Updates state
  const [bundledUpdates, setBundledUpdates] = useState<SiteUpdate[]>([]);
  const [customUpdates, setCustomUpdates] = useState<SiteUpdate[]>(() =>
    readJson<SiteUpdate[]>('sakinah_custom_updates_v1', [])
  );
  const [deletedUpdateIds, setDeletedUpdateIds] = useState<string[]>(() =>
    readJson<string[]>('sakinah_deleted_updates_v1', [])
  );
  const [customDuaas, setCustomDuaas] = useState<DuaaItem[]>(() =>
    readJson<DuaaItem[]>('sakinah_custom_duaas_v1', [])
  );
  const [customAdhans, setCustomAdhans] = useState<AdhanVoice[]>(() =>
    readJson<AdhanVoice[]>('sakinah_custom_adhans_v1', [])
  );

  const [notificationStatus, setNotificationStatus] = useState<NotificationStatus>(() =>
    getNotificationPermission()
  );

  const [prayerLogState, setPrayerLogState] = useState<PersistedPrayerLog>(() =>
    readJson<PersistedPrayerLog>('sakinah_prayer_log_v1', { dateKey: '', done: {} })
  );

  const t = UI_TEXT[lang];
  const isAr = lang === 'ar';

  const allAdhanVoices = useMemo(
    () => [...customAdhans, ...ADHAN_VOICES],
    [customAdhans]
  );

  const mergedUpdates = useMemo(
    () =>
      mergeUpdates(bundledUpdates, customUpdates).filter(
        (u) => !deletedUpdateIds.includes(u.id)
      ),
    [bundledUpdates, customUpdates, deletedUpdateIds]
  );

  useEffect(() => {
    void loadBundledUpdates().then((items) => setBundledUpdates(items));
  }, []);

  // Silent phone/device geolocation on first visit (fallback stays Algiers, Algeria!)
  useEffect(() => {
    if (initialHasSaved.current) return;
    if (typeof navigator === 'undefined' || !navigator.geolocation) return;

    let cancelled = false;
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        if (cancelled) return;
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        let city = lang === 'ar' ? 'الموقع الحالي' : 'Current Location';
        let country = 'Algeria';
        let countryCode = 'DZ';
        const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Africa/Algiers';

        try {
          const controller = new AbortController();
          const timer = window.setTimeout(() => controller.abort(), 5000);
          const res = await fetch(
            `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=${lang}`,
            { signal: controller.signal }
          );
          window.clearTimeout(timer);
          if (res.ok) {
            const data = (await res.json()) as {
              city?: string;
              locality?: string;
              countryName?: string;
              countryCode?: string;
            };
            city = data.city || data.locality || city;
            country = data.countryName || country;
            countryCode = (data.countryCode || 'DZ').toUpperCase();
          }
        } catch {
          // Offline or blocked reverse geocode — coordinates still calculate prayer times accurately!
        }

        if (cancelled) return;
        const detected: CityLocation = {
          id: `gps-${lat.toFixed(3)}-${lng.toFixed(3)}`,
          city,
          country,
          countryCode,
          latitude: lat,
          longitude: lng,
          timezone,
          method: inferMethodForCountry(countryCode),
        };
        setLocation(detected);
        setMethod(detected.method);
        writeJson('sakinah_location_v1', detected);
        writeJson('sakinah_method_v1', detected.method);
      },
      () => {
        // Permission denied or unavailable — keep Algiers, Algeria cleanly as default
      },
      { timeout: 8000, maximumAge: 600000 }
    );

    return () => {
      cancelled = true;
    };
    // Run once on initial mount only
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync HTML lang + dir cleanly
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    writeJson('sakinah_lang_v1', lang);
  }, [lang]);

  // Sync light/dark class (default is Light Emerald)
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    writeJson('sakinah_dark_v1', darkMode);
  }, [darkMode]);

  // Persist user preferences
  useEffect(() => writeJson('sakinah_method_v1', method), [method]);
  useEffect(() => writeJson('sakinah_madhab_v1', madhab), [madhab]);
  useEffect(() => writeJson('sakinah_adhan_voice_v1', adhanVoiceId), [adhanVoiceId]);
  useEffect(
    () => writeJson('sakinah_fajr_adhan_voice_v1', fajrAdhanVoiceId),
    [fajrAdhanVoiceId]
  );
  useEffect(() => writeJson('sakinah_adhan_boost_v1', adhanBoost), [adhanBoost]);
  useEffect(() => writeJson('sakinah_adhan_alerts_v1', adhanAlerts), [adhanAlerts]);
  useEffect(
    () => writeJson('sakinah_duaa_reminders_v1', duaaRemindersEnabled),
    [duaaRemindersEnabled]
  );
  useEffect(() => writeJson('sakinah_riwayah_v1', riwayah), [riwayah]);
  useEffect(() => writeJson('sakinah_reciter_v1', reciterId), [reciterId]);
  useEffect(() => writeJson('sakinah_bookmarks_v2', bookmarks), [bookmarks]);
  useEffect(() => writeJson('sakinah_last_read_v2', lastRead), [lastRead]);
  useEffect(() => writeJson('sakinah_duaa_favs_v1', duaaFavorites), [duaaFavorites]);
  useEffect(() => writeJson('sakinah_custom_updates_v1', customUpdates), [customUpdates]);
  useEffect(() => writeJson('sakinah_deleted_updates_v1', deletedUpdateIds), [deletedUpdateIds]);
  useEffect(() => writeJson('sakinah_custom_duaas_v1', customDuaas), [customDuaas]);
  useEffect(() => writeJson('sakinah_custom_adhans_v1', customAdhans), [customAdhans]);
  useEffect(() => writeJson('sakinah_prayer_log_v1', prayerLogState), [prayerLogState]);

  // Live clock tick (1s) for exact countdown and zero-delay Adhan trigger
  const [now, setNow] = useState<Date>(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const todayKey = useMemo(
    () => getLocalDateKey(now, location.timezone),
    [now, location.timezone]
  );

  const todayPrayerLog: PrayerCompletionMap = useMemo(
    () => (prayerLogState.dateKey === todayKey ? prayerLogState.done : {}),
    [prayerLogState, todayKey]
  );

  const handleTogglePrayerDone = useCallback(
    (key: Exclude<PrayerName, 'sunrise'>) => {
      setPrayerLogState((prev) => {
        const base = prev.dateKey === todayKey ? prev.done : {};
        return {
          dateKey: todayKey,
          done: { ...base, [key]: !base[key] },
        };
      });
    },
    [todayKey]
  );

  const selectedAdhanVoice: AdhanVoice = useMemo(
    () =>
      allAdhanVoices.find((v) => v.id === adhanVoiceId) ||
      allAdhanVoices.find((v) => v.type === 'Standard') ||
      allAdhanVoices[0],
    [allAdhanVoices, adhanVoiceId]
  );

  const selectedFajrAdhanVoice: AdhanVoice = useMemo(
    () =>
      allAdhanVoices.find((v) => v.id === fajrAdhanVoiceId) ||
      allAdhanVoices.find((v) => v.type === 'Fajr') ||
      allAdhanVoices[0],
    [allAdhanVoices, fajrAdhanVoiceId]
  );

  const selectedReciter: QuranReciter = useMemo(() => {
    const matching = getRecitersForRiwayah(riwayah);
    return matching.find((r) => r.id === reciterId) || matching[0];
  }, [riwayah, reciterId]);

  const schedule = useMemo(
    () => computePrayerSchedule(location, method, madhab, now, lang),
    [location, method, madhab, now, lang]
  );

  // Zero-delay offline Adhan background preloading
  const isOnline = useOnlineStatus();
  const [adhanPreloaded, setAdhanPreloaded] = useState(false);
  const [soundUnlocked, setSoundUnlocked] = useState(false);
  const [cachedAdhanIds, setCachedAdhanIds] = useState<string[]>([]);
  const [isSavingAdhans, setIsSavingAdhans] = useState(false);
  const [savingAdhanProgress, setSavingAdhanProgress] = useState({
    done: 0,
    total: allAdhanVoices.length,
  });

  const refreshCachedAdhanIds = useCallback(() => {
    void getCachedAdhanIds(allAdhanVoices).then((ids) => setCachedAdhanIds(ids));
  }, [allAdhanVoices]);

  useEffect(() => {
    refreshCachedAdhanIds();
  }, [refreshCachedAdhanIds]);

  useEffect(() => {
    let cancelled = false;
    setAdhanPreloaded(Boolean(getCachedAdhanUrl(selectedAdhanVoice.url)));
    preloadAdhanAudio(selectedAdhanVoice.url).then((blobUrl) => {
      if (!cancelled) {
        setAdhanPreloaded(Boolean(blobUrl));
        if (blobUrl) refreshCachedAdhanIds();
      }
    });
    if (selectedFajrAdhanVoice.id !== selectedAdhanVoice.id) {
      void preloadAdhanAudio(selectedFajrAdhanVoice.url).then((blobUrl) => {
        if (!cancelled && blobUrl) refreshCachedAdhanIds();
      });
    }
    return () => {
      cancelled = true;
    };
  }, [selectedAdhanVoice, selectedFajrAdhanVoice, isOnline, refreshCachedAdhanIds]);

  const handleSaveAllAdhans = useCallback(async () => {
    if (isSavingAdhans || !isOnline) return;
    setIsSavingAdhans(true);
    setSavingAdhanProgress({ done: 0, total: allAdhanVoices.length });
    try {
      const saved = await cacheAllAdhanVoices(allAdhanVoices, (done, total) => {
        setSavingAdhanProgress({ done, total });
      });
      setCachedAdhanIds((prev) => Array.from(new Set([...prev, ...saved])));
      if (saved.includes(selectedAdhanVoice.id)) {
        setAdhanPreloaded(true);
      }
    } finally {
      setIsSavingAdhans(false);
    }
  }, [isSavingAdhans, isOnline, allAdhanVoices, selectedAdhanVoice.id]);

  // =========================================================================
  // DUAL-BUFFERED GAPLESS AUDIO ENGINE (0-DELAY BETWEEN QURAN AYAHS!)
  // =========================================================================
  // Quran uses A/B elements WITHOUT crossOrigin so cdn.islamic.network never CORS-blocks.
  // Adhan uses a dedicated CORS-enabled element so Web Audio loudness boost works cleanly.
  const audioARef = useRef<HTMLAudioElement | null>(null);
  const audioBRef = useRef<HTMLAudioElement | null>(null);
  const adhanAudioRef = useRef<HTMLAudioElement | null>(null);
  const activeSlotRef = useRef<0 | 1 | 'adhan'>(0);
  const preloadedUrlRef = useRef<string>('');
  const queueRef = useRef<AudioTrack[]>([]);
  const queueIndexRef = useRef<number>(-1);
  const lastFiredAdhanRef = useRef<string>('');
  const playRequestIdRef = useRef<number>(0);

  const [currentTrack, setCurrentTrack] = useState<AudioTrack | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isAudioLoading, setIsAudioLoading] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [muted, setMuted] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [queueMeta, setQueueMeta] = useState({ idx: -1, length: 0 });

  const getActiveAudio = useCallback(() => {
    if (activeSlotRef.current === 'adhan') return adhanAudioRef.current;
    return activeSlotRef.current === 0 ? audioARef.current : audioBRef.current;
  }, []);
  const getStandbyQuranAudio = useCallback(
    () => (activeSlotRef.current === 0 ? audioBRef.current : audioARef.current),
    []
  );

  // Preload next ayah immediately into standby <audio> element (no CORS needed!)
  const preloadUpcomingQueueTracks = useCallback(
    (fromIndex: number) => {
      const nextTrack = queueRef.current[fromIndex + 1];
      const standby = getStandbyQuranAudio();
      if (nextTrack && standby && isOnline) {
        if (preloadedUrlRef.current !== nextTrack.url) {
          preloadedUrlRef.current = nextTrack.url;
          standby.src = nextTrack.url;
          standby.load();
        }
      }
      // Quietly warm +2 using no-cors fetch so long Surahs buffer seamlessly
      const plusTwo = queueRef.current[fromIndex + 2];
      if (plusTwo && isOnline) {
        void fetch(plusTwo.url, { mode: 'no-cors' }).catch(() => {});
      }
    },
    [getStandbyQuranAudio, isOnline]
  );

  const updateMediaSession = useCallback(
    (track: AudioTrack | null) => {
      if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
      if (!track) {
        navigator.mediaSession.metadata = null;
        return;
      }
      try {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: track.title,
          artist: track.subtitle,
          album: 'Sakinah',
          artwork: [
            { src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' },
            { src: '/pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          ],
        });
      } catch {
        // Ignore on unsupported browsers
      }
    },
    []
  );

  const updateLastReadFromTrack = useCallback(
    (track: AudioTrack) => {
      if (track.kind !== 'quran' || !track.surahNumber || !track.ayahNumberInSurah) return;
      const parsedName = track.title.replace(/^Surah\s+|^سورة\s+/, '').split(' · ')[0];
      setLastRead((prev) => ({
        surahNumber: track.surahNumber!,
        surahName:
          prev && prev.surahNumber === track.surahNumber ? prev.surahName : parsedName,
        surahArabicName:
          prev && prev.surahNumber === track.surahNumber ? prev.surahArabicName : undefined,
        ayahNumberInSurah: track.ayahNumberInSurah!,
        riwayah: track.riwayah || riwayah,
        updatedAt: Date.now(),
      }));
    },
    [riwayah]
  );

  const playTrack = useCallback(
    async (track: AudioTrack, options?: { isAutoAdhan?: boolean; useStandbySwap?: boolean }) => {
      const isAutoAdhan = Boolean(options?.isAutoAdhan);
      const useStandbySwap = Boolean(options?.useStandbySwap);
      const reqId = ++playRequestIdRef.current;

      setAudioError(null);
      setCurrentTrack(track);
      setCurrentTime(0);
      setDuration(0);
      setQueueMeta({ idx: queueIndexRef.current, length: queueRef.current.length });
      updateMediaSession(track);

      // Pause all other audio elements before switching
      const allEls = [audioARef.current, audioBRef.current, adhanAudioRef.current];
      const prevActive = getActiveAudio();
      const standby = getStandbyQuranAudio();

      // Gapless swap path: standby already buffered next Quran ayah!
      if (
        useStandbySwap &&
        standby &&
        preloadedUrlRef.current === track.url &&
        track.kind === 'quran'
      ) {
        if (prevActive && prevActive !== standby) prevActive.pause();
        if (adhanAudioRef.current) adhanAudioRef.current.pause();
        activeSlotRef.current = standby === audioARef.current ? 0 : 1;
        standby.muted = muted;
        standby.volume = 1;
        standby.currentTime = 0;
        setIsAudioLoading(standby.readyState < 2);
        try {
          await standby.play();
          if (playRequestIdRef.current === reqId) {
            setIsPlaying(true);
            setIsAudioLoading(false);
            setSoundUnlocked(true);
            preloadUpcomingQueueTracks(queueIndexRef.current);
          }
          return;
        } catch {
          // Fall back to standard load below
        }
      }

      // Select dedicated element: Adhan uses CORS-enabled element for clarity boost
      let audio: HTMLAudioElement | null;
      if (track.kind === 'adhan') {
        activeSlotRef.current = 'adhan';
        audio = adhanAudioRef.current;
      } else {
        if (activeSlotRef.current === 'adhan') activeSlotRef.current = 0;
        audio = activeSlotRef.current === 0 ? audioARef.current : audioBRef.current;
      }
      if (!audio) return;

      allEls.forEach((el) => {
        if (el && el !== audio) el.pause();
      });

      // Use pre-buffered Blob URL for 0ms instant offline Adhan start when available
      let instantUrl = track.kind === 'adhan' ? getCachedAdhanUrl(track.url) : null;

      if (!instantUrl && track.kind === 'adhan' && !isOnline) {
        instantUrl = await preloadAdhanAudio(track.url);
        if (playRequestIdRef.current !== reqId) return;
      }

      if (!instantUrl && !isOnline) {
        setIsPlaying(false);
        setIsAudioLoading(false);
        if (isAutoAdhan) playInstantFallbackChime();
        setAudioError(t.offlineAudioUnavailable);
        return;
      }

      const finalUrl = instantUrl || track.url;
      setIsAudioLoading(!instantUrl);
      audio.src = finalUrl;
      audio.muted = muted;
      audio.volume = 1;

      if (track.kind === 'adhan') {
        applyAudioClarityBoost(audio, adhanBoost);
      }

      try {
        await audio.play();
        if (playRequestIdRef.current === reqId) {
          setIsPlaying(true);
          setIsAudioLoading(false);
          setSoundUnlocked(true);
          if (track.kind === 'quran') {
            preloadUpcomingQueueTracks(queueIndexRef.current);
          }
        }
      } catch (err) {
        if (playRequestIdRef.current !== reqId) return;
        const name = err instanceof Error ? err.name : '';
        if (name === 'AbortError') return;
        setIsPlaying(false);
        setIsAudioLoading(false);
        if (isAutoAdhan) {
          playInstantFallbackChime();
        }
        setAudioError(t.autoplayPaused);
      }
    },
    [
      getActiveAudio,
      getStandbyQuranAudio,
      isOnline,
      muted,
      adhanBoost,
      preloadUpcomingQueueTracks,
      updateMediaSession,
      t.autoplayPaused,
      t.offlineAudioUnavailable,
    ]
  );

  // Keep live boost gain synced if user moves slider while Adhan is playing
  useEffect(() => {
    if (currentTrack?.kind === 'adhan' && adhanAudioRef.current) {
      applyAudioClarityBoost(adhanAudioRef.current, adhanBoost);
    }
  }, [adhanBoost, currentTrack?.kind]);

  // Attach shared event listeners to ALL audio elements (Quran A/B + Adhan)
  useEffect(() => {
    const elA = audioARef.current;
    const elB = audioBRef.current;
    const elAdhan = adhanAudioRef.current;
    if (!elA || !elB || !elAdhan) return;

    const makeHandlers = (slot: 0 | 1 | 'adhan', el: HTMLAudioElement) => {
      const isCurrent = () => activeSlotRef.current === slot;

      const onPlay = () => {
        if (!isCurrent()) return;
        setIsPlaying(true);
        setIsAudioLoading(false);
        setAudioError(null);
      };
      const onPause = () => {
        if (!isCurrent()) return;
        setIsPlaying(false);
      };
      const onWaiting = () => {
        if (!isCurrent()) return;
        setIsAudioLoading(true);
      };
      const onCanPlay = () => {
        if (!isCurrent()) return;
        setIsAudioLoading(false);
      };
      const onTimeUpdate = () => {
        if (!isCurrent()) return;
        setCurrentTime(el.currentTime || 0);
      };
      const onDurationChange = () => {
        if (!isCurrent()) return;
        setDuration(Number.isFinite(el.duration) ? el.duration : 0);
      };
      const onEnded = () => {
        if (!isCurrent()) return;
        const nextIdx = queueIndexRef.current + 1;
        if (nextIdx >= 0 && nextIdx < queueRef.current.length) {
          queueIndexRef.current = nextIdx;
          const nextTrack = queueRef.current[nextIdx];
          updateLastReadFromTrack(nextTrack);
          void playTrack(nextTrack, { useStandbySwap: true });
        } else {
          setIsPlaying(false);
        }
      };
      const onError = () => {
        if (!isCurrent() || !el.getAttribute('src')) return;
        // Auto-skip one broken ayah URL so recitation keeps flowing smoothly
        const nextIdx = queueIndexRef.current + 1;
        if (queueRef.current[queueIndexRef.current]?.kind === 'quran' && nextIdx < queueRef.current.length) {
          queueIndexRef.current = nextIdx;
          const nextTrack = queueRef.current[nextIdx];
          updateLastReadFromTrack(nextTrack);
          void playTrack(nextTrack, { useStandbySwap: true });
          return;
        }
        setIsPlaying(false);
        setIsAudioLoading(false);
        setAudioError(t.audioError);
      };

      el.addEventListener('play', onPlay);
      el.addEventListener('pause', onPause);
      el.addEventListener('waiting', onWaiting);
      el.addEventListener('canplay', onCanPlay);
      el.addEventListener('timeupdate', onTimeUpdate);
      el.addEventListener('durationchange', onDurationChange);
      el.addEventListener('ended', onEnded);
      el.addEventListener('error', onError);

      return () => {
        el.removeEventListener('play', onPlay);
        el.removeEventListener('pause', onPause);
        el.removeEventListener('waiting', onWaiting);
        el.removeEventListener('canplay', onCanPlay);
        el.removeEventListener('timeupdate', onTimeUpdate);
        el.removeEventListener('durationchange', onDurationChange);
        el.removeEventListener('ended', onEnded);
        el.removeEventListener('error', onError);
      };
    };

    const cleanA = makeHandlers(0, elA);
    const cleanB = makeHandlers(1, elB);
    const cleanAdhan = makeHandlers('adhan', elAdhan);
    return () => {
      cleanA();
      cleanB();
      cleanAdhan();
    };
  }, [playTrack, updateLastReadFromTrack, t.audioError]);

  const handleTogglePlayPause = useCallback(() => {
    const audio = getActiveAudio();
    if (!audio || !currentTrack) return;
    if (audio.paused) {
      audio
        .play()
        .then(() => {
          setAudioError(null);
          setSoundUnlocked(true);
        })
        .catch(() => setAudioError(t.autoplayPaused));
    } else {
      audio.pause();
    }
  }, [getActiveAudio, currentTrack, t.autoplayPaused]);

  const handleSkipPrev = useCallback(() => {
    const prevIdx = queueIndexRef.current - 1;
    if (prevIdx >= 0 && prevIdx < queueRef.current.length) {
      queueIndexRef.current = prevIdx;
      const track = queueRef.current[prevIdx];
      updateLastReadFromTrack(track);
      void playTrack(track);
    }
  }, [playTrack, updateLastReadFromTrack]);

  const handleSkipNext = useCallback(() => {
    const nextIdx = queueIndexRef.current + 1;
    if (nextIdx >= 0 && nextIdx < queueRef.current.length) {
      queueIndexRef.current = nextIdx;
      const track = queueRef.current[nextIdx];
      updateLastReadFromTrack(track);
      void playTrack(track, { useStandbySwap: true });
    }
  }, [playTrack, updateLastReadFromTrack]);

  // Wire lock-screen / phone headset media controls
  useEffect(() => {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
    try {
      navigator.mediaSession.setActionHandler('play', handleTogglePlayPause);
      navigator.mediaSession.setActionHandler('pause', handleTogglePlayPause);
      navigator.mediaSession.setActionHandler('previoustrack', handleSkipPrev);
      navigator.mediaSession.setActionHandler('nexttrack', handleSkipNext);
    } catch {
      // Ignore unsupported actions
    }
  }, [handleTogglePlayPause, handleSkipPrev, handleSkipNext]);

  // One-tap audio unlock for automatic zero-delay Adhan
  const handleUnlockSound = useCallback(() => {
    unlockBrowserAudio();
    const audio = getActiveAudio();
    if (audio && audio.paused && !audio.getAttribute('src')) {
      audio.src =
        'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';
      audio
        .play()
        .then(() => {
          audio.pause();
          audio.removeAttribute('src');
          setSoundUnlocked(true);
        })
        .catch(() => setSoundUnlocked(true));
    } else {
      setSoundUnlocked(true);
    }
    void preloadAdhanAudio(selectedAdhanVoice.url);
  }, [getActiveAudio, selectedAdhanVoice.url]);

  const handleEnableNotifications = useCallback(async () => {
    handleUnlockSound();
    const status = await requestAdhanNotificationPermission();
    setNotificationStatus(status);
    if (status === 'granted') {
      void showAdhanNotification({
        title: isAr ? 'سكينة — تم تفعيل تنبيهات الأذان' : 'Sakinah — Adhan Alerts Enabled',
        body: isAr
          ? 'سيصلك إشعار واضح مع اهتزاز وصوت عالٍ عند كل صلاة.'
          : 'You will receive a vibrating notification and loud Adhan alert at prayer times.',
        tag: 'sakinah-alerts-enabled',
      });
    }
  }, [handleUnlockSound, isAr]);

  const handleTestAdhanAlert = useCallback(
    (which: 'daily' | 'fajr' = 'daily') => {
      const voice = which === 'fajr' ? selectedFajrAdhanVoice : selectedAdhanVoice;
      handleUnlockSound();
      void showAdhanNotification({
        title: isAr
          ? which === 'fajr'
            ? `حان الآن موعد أذان الفجر · ${location.city}`
            : `حان الآن موعد الأذان · ${location.city}`
          : which === 'fajr'
          ? `Fajr Prayer Time · ${location.city}`
          : `Time for Prayer · ${location.city}`,
        body: isAr
          ? `تجربة إشعار الأذان بصوت ${voice.nameAr}`
          : `Testing Adhan notification with ${voice.name}`,
        tag: `sakinah-test-adhan-${which}`,
      });
      queueRef.current = [];
      queueIndexRef.current = -1;
      setQueueMeta({ idx: -1, length: 0 });
      void playTrack({
        id: `adhan-${voice.id}`,
        title: isAr ? voice.nameAr : voice.name,
        subtitle: isAr ? voice.locationAr : voice.location,
        url: voice.url,
        kind: 'adhan',
      });
    },
    [handleUnlockSound, isAr, location.city, selectedAdhanVoice, selectedFajrAdhanVoice, playTrack]
  );

  // Pick an authentic Duaa matched to Morning (08:00), Afternoon (13:00), or Night (22:00)
  const pickDuaaForSlot = useCallback(
    (slot: 'morning' | 'afternoon' | 'night', date: Date) => {
      const start = new Date(date.getFullYear(), 0, 0);
      const dayOfYear = Math.floor((date.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
      const pool =
        slot === 'morning'
          ? AUTHENTIC_DUAAS.filter((d) => d.category === 'morning-evening')
          : slot === 'night'
          ? AUTHENTIC_DUAAS.filter((d) => d.category === 'sleep')
          : AUTHENTIC_DUAAS.filter(
              (d) => d.category === 'daily' || d.category === 'mercy' || d.category === 'quranic'
            );
      const safePool = pool.length > 0 ? pool : AUTHENTIC_DUAAS;
      return safePool[dayOfYear % safePool.length];
    },
    []
  );

  const handleTestDuaaNotification = useCallback(() => {
    const slot: 'morning' | 'afternoon' | 'night' =
      now.getHours() < 12 ? 'morning' : now.getHours() < 19 ? 'afternoon' : 'night';
    const duaa = pickDuaaForSlot(slot, now);
    const slotLabel =
      slot === 'morning'
        ? isAr
          ? 'دعاء الصباح'
          : 'Morning Duaa'
        : slot === 'afternoon'
        ? isAr
          ? 'دعاء الظهيرة'
          : 'Afternoon Duaa'
        : isAr
        ? 'دعاء المساء والنوم'
        : 'Night Duaa';
    void showAdhanNotification({
      title: isAr ? `سكينة · ${slotLabel}` : `Sakinah · ${slotLabel}`,
      body: isAr
        ? duaa.arabic.slice(0, 120)
        : duaa.translation.slice(0, 140),
      tag: 'sakinah-duaa-test',
      gentle: true,
    });
  }, [now, pickDuaaForSlot, isAr]);

  // Gentle Daily Duaa phone reminders — at most 1 per window (08:00, 13:00, 22:00)
  useEffect(() => {
    if (!duaaRemindersEnabled || notificationStatus !== 'granted') return;
    let hour = now.getHours();
    let minute = now.getMinutes();
    try {
      const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: location.timezone,
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }).formatToParts(now);
      const h = Number(parts.find((p) => p.type === 'hour')?.value);
      const m = Number(parts.find((p) => p.type === 'minute')?.value);
      if (Number.isFinite(h) && Number.isFinite(m)) {
        hour = h === 24 ? 0 : h;
        minute = m;
      }
    } catch {
      // Fall back to device local clock
    }

    let slot: 'morning' | 'afternoon' | 'night' | null = null;
    if (hour === 8 && minute >= 0 && minute < 15) slot = 'morning';
    else if (hour === 13 && minute >= 0 && minute < 15) slot = 'afternoon';
    else if (hour === 22 && minute >= 0 && minute < 15) slot = 'night';
    if (!slot) return;

    const log = readJson<{ dateKey: string; sent: string[] }>('sakinah_duaa_notif_log_v1', {
      dateKey: '',
      sent: [],
    });
    const sentToday = log.dateKey === todayKey ? log.sent : [];
    if (sentToday.includes(slot)) return;

    writeJson('sakinah_duaa_notif_log_v1', {
      dateKey: todayKey,
      sent: [...sentToday, slot],
    });

    const duaa = pickDuaaForSlot(slot, now);
    const slotLabel =
      slot === 'morning'
        ? isAr
          ? 'دعاء الصباح'
          : 'Morning Duaa'
        : slot === 'afternoon'
        ? isAr
          ? 'دعاء الظهيرة (١:٠٠ م)'
          : 'Afternoon Duaa (1:00 PM)'
        : isAr
        ? 'دعاء قبل النوم (١٠:٠٠ م)'
        : 'Night Duaa (10:00 PM)';

    void showAdhanNotification({
      title: isAr ? `سكينة · ${slotLabel}` : `Sakinah · ${slotLabel}`,
      body: isAr ? duaa.arabic.slice(0, 120) : duaa.translation.slice(0, 140),
      tag: `sakinah-duaa-${todayKey}-${slot}`,
      gentle: true,
    });
  }, [duaaRemindersEnabled, notificationStatus, now, location.timezone, todayKey, pickDuaaForSlot, isAr]);

  // Exact-second automatic Adhan + Phone Notification trigger
  // Fajr strictly uses selectedFajrAdhanVoice; Dhuhr/Asr/Maghrib/Isha use selectedAdhanVoice.
  useEffect(() => {
    const nowMs = now.getTime();
    for (const item of schedule.items) {
      if (!item.hasAdhan || !adhanAlerts[item.key]) continue;
      const diffMs = nowMs - item.time.getTime();
      if (diffMs >= 0 && diffMs < 10000) {
        const triggerKey = `${location.id}:${item.key}:${item.time.toISOString().slice(0, 16)}`;
        if (lastFiredAdhanRef.current === triggerKey) continue;
        lastFiredAdhanRef.current = triggerKey;

        const chosen = item.key === 'fajr' ? selectedFajrAdhanVoice : selectedAdhanVoice;

        // Fire rich phone notification with vibration
        void showAdhanNotification({
          title: isAr
            ? `حان وقت صلاة ${PRAYER_LABELS[item.key].ar} · ${location.city}`
            : `${PRAYER_LABELS[item.key].en} Prayer Time · ${location.city}`,
          body: isAr ? chosen.nameAr : chosen.name,
          tag: `adhan-${triggerKey}`,
        });

        queueRef.current = [];
        queueIndexRef.current = -1;
        setQueueMeta({ idx: -1, length: 0 });
        void playTrack(
          {
            id: `auto-adhan-${triggerKey}`,
            title: `${PRAYER_LABELS[item.key][lang]} · ${location.city}`,
            subtitle: isAr ? chosen.nameAr : chosen.name,
            url: chosen.url,
            kind: 'adhan',
          },
          { isAutoAdhan: true }
        );
      }
    }
  }, [
    now,
    schedule.items,
    adhanAlerts,
    location,
    selectedFajrAdhanVoice,
    selectedAdhanVoice,
    playTrack,
    lang,
    isAr,
  ]);

  const handlePlayAdhanVoice = useCallback(
    (voice: AdhanVoice) => {
      unlockBrowserAudio();
      const trackId = `adhan-${voice.id}`;
      if (currentTrack?.id === trackId) {
        handleTogglePlayPause();
        return;
      }
      recordAdhanPlay();
      queueRef.current = [];
      queueIndexRef.current = -1;
      setQueueMeta({ idx: -1, length: 0 });
      void playTrack({
        id: trackId,
        title: isAr ? voice.nameAr : voice.name,
        subtitle: isAr ? voice.locationAr : voice.location,
        url: voice.url,
        kind: 'adhan',
      });
    },
    [currentTrack, handleTogglePlayPause, playTrack, isAr]
  );

  const handlePlayAyahList = useCallback(
    (
      ayahs: AyahItem[],
      startIndex: number,
      meta: { surahName: string; surahArabicName?: string; riwayah: QuranRiwayah }
    ) => {
      const queue: AudioTrack[] = ayahs.map((a) => ({
        id: `quran-${meta.riwayah}-${a.surahNumber}-${a.numberInSurah}-${selectedReciter.id}`,
        title: isAr
          ? `${a.surahName || meta.surahArabicName || meta.surahName} · آية ${a.numberInSurah}`
          : `${a.surahEnglishName || meta.surahName} · ${a.surahNumber}:${a.numberInSurah}`,
        subtitle: isAr ? selectedReciter.arabicName : selectedReciter.name,
        url: a.audioUrl,
        kind: 'quran',
        surahNumber: a.surahNumber,
        ayahNumberInSurah: a.numberInSurah,
        riwayah: meta.riwayah,
      }));
      queueRef.current = queue;
      queueIndexRef.current = startIndex;
      preloadedUrlRef.current = '';
      void playTrack(queue[startIndex]);
    },
    [selectedReciter, playTrack, isAr]
  );

  // Full-Surah continuous MP3 playback (zero gaps between ayahs!)
  const handlePlayFullSurah = useCallback(
    (
      startSurahNumber: number,
      allSurahs: SurahSummary[],
      targetRiwayah: QuranRiwayah
    ) => {
      const ordered =
        allSurahs.length > 0
          ? allSurahs.filter((s) => s.number >= startSurahNumber)
          : [];

      const queue: AudioTrack[] = ordered
        .map((s) => {
          const url = getFullSurahAudioUrl(s.number, selectedReciter);
          if (!url) return null;
          return {
            id: `full-surah-${targetRiwayah}-${s.number}-${selectedReciter.id}`,
            title: isAr
              ? `${s.name.replace(/^سُورَةُ\s+/, 'سورة ')} · كاملة`
              : `Surah ${s.englishName} · Complete`,
            subtitle: isAr ? selectedReciter.arabicName : selectedReciter.name,
            url,
            kind: 'quran' as const,
            surahNumber: s.number,
            riwayah: targetRiwayah,
          };
        })
        .filter((t): t is NonNullable<typeof t> => t !== null);

      if (queue.length === 0) {
        const directUrl = getFullSurahAudioUrl(startSurahNumber, selectedReciter);
        if (!directUrl) return;
        queue.push({
          id: `full-surah-${targetRiwayah}-${startSurahNumber}-${selectedReciter.id}`,
          title: isAr ? `سورة ${startSurahNumber} · كاملة` : `Surah ${startSurahNumber} · Complete`,
          subtitle: isAr ? selectedReciter.arabicName : selectedReciter.name,
          url: directUrl,
          kind: 'quran',
          surahNumber: startSurahNumber,
          riwayah: targetRiwayah,
        });
      }

      queueRef.current = queue;
      queueIndexRef.current = 0;
      preloadedUrlRef.current = '';
      recordQuranPlay();
      void playTrack(queue[0]);
    },
    [selectedReciter, playTrack, isAr]
  );

  const handleCloseAudio = useCallback(() => {
    playRequestIdRef.current++;
    [audioARef.current, audioBRef.current, adhanAudioRef.current].forEach((el) => {
      if (el) {
        el.pause();
        el.removeAttribute('src');
      }
    });
    preloadedUrlRef.current = '';
    queueRef.current = [];
    queueIndexRef.current = -1;
    setQueueMeta({ idx: -1, length: 0 });
    setCurrentTrack(null);
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setAudioError(null);
    updateMediaSession(null);
  }, [updateMediaSession]);

  const handleChangeRiwayah = (next: QuranRiwayah) => {
    setRiwayah(next);
    const matching = getRecitersForRiwayah(next);
    if (!matching.some((r) => r.id === reciterId)) {
      setReciterId(matching[0].id);
    }
  };

  const handleSelectLocation = (loc: CityLocation) => {
    setLocation(loc);
    setMethod(loc.method);
    writeJson('sakinah_location_v1', loc);
    writeJson('sakinah_method_v1', loc.method);
  };

  const handleToggleBookmark = (bookmark: QuranBookmark) => {
    setBookmarks((prev) => {
      const exists = prev.some(
        (b) =>
          b.surahNumber === bookmark.surahNumber &&
          b.ayahNumberInSurah === bookmark.ayahNumberInSurah &&
          b.riwayah === bookmark.riwayah
      );
      if (exists) {
        return prev.filter(
          (b) =>
            !(
              b.surahNumber === bookmark.surahNumber &&
              b.ayahNumberInSurah === bookmark.ayahNumberInSurah &&
              b.riwayah === bookmark.riwayah
            )
        );
      }
      return [bookmark, ...prev];
    });
  };

  const handleToggleDuaaFavorite = (id: string) => {
    setDuaaFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Admin handlers
  const handleSaveUpdate = (item: SiteUpdate) => {
    setDeletedUpdateIds((prev) => prev.filter((id) => id !== item.id));
    setCustomUpdates((prev) => [item, ...prev.filter((u) => u.id !== item.id)]);
  };

  const handleDeleteUpdate = (id: string) => {
    setCustomUpdates((prev) => prev.filter((u) => u.id !== id));
    setDeletedUpdateIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const handleImportUpdates = (items: SiteUpdate[]) => {
    setCustomUpdates(items);
    setDeletedUpdateIds([]);
  };

  const navItems: Array<{ key: AppTab; label: string; shortLabel: string; icon: typeof Clock }> = [
    { key: 'prayers', label: t.navPrayers, shortLabel: t.navPrayersShort, icon: Clock },
    { key: 'quran', label: t.navQuran, shortLabel: t.navQuranShort, icon: BookOpen },
    { key: 'duaa', label: t.navDuaa, shortLabel: t.navDuaaShort, icon: HeartHandshake },
    { key: 'qibla', label: t.navQibla, shortLabel: t.navQiblaShort, icon: Compass },
    {
      key: 'updates',
      label: isAr ? 'التحديثات' : 'Updates',
      shortLabel: isAr ? 'الجديد' : 'New',
      icon: Megaphone,
    },
  ];

  const canSkipPrev = queueMeta.length > 1 && queueMeta.idx > 0;
  const canSkipNext = queueMeta.length > 1 && queueMeta.idx < queueMeta.length - 1;

  return (
    <ErrorBoundary lang={lang}>
      <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
        {/* Dual-buffered Quran audio elements (no crossOrigin so cdn.islamic.network plays cleanly) */}
        <audio ref={audioARef} preload="auto" muted={muted} />
        <audio ref={audioBRef} preload="auto" muted={muted} />
        {/* Dedicated CORS-enabled Adhan element for Web Audio clarity/loudness boost */}
        <audio ref={adhanAudioRef} preload="auto" crossOrigin="anonymous" muted={muted} />

        {/* Signature Emerald Top Bar */}
        <header className="sticky top-0 z-30 h-14 md:h-16 bg-[var(--accent-surface)] text-white border-b border-white/10 shadow-sm">
          <div className="max-w-6xl mx-auto h-full px-3.5 sm:px-6 flex items-center justify-between gap-2 sm:gap-6">
            {/* Brand */}
            <button
              type="button"
              onClick={() => navigateTab('prayers')}
              className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <img
                src="/pwa-192x192.png"
                alt="Sakinah logo"
                className="w-8 h-8 rounded-lg shrink-0 object-cover ring-1 ring-white/25"
              />
              <span className="font-display text-2xl font-bold tracking-tight text-white">
                {t.brand}
              </span>
            </button>

            {/* Desktop Single-Line Navigation */}
            <nav
              aria-label="Primary navigation"
              className="hidden md:flex items-center gap-6 text-sm font-medium"
            >
              {navItems.map((item) => {
                const active = activeTab === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => navigateTab(item.key)}
                    className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 ${
                      active
                        ? 'text-white border-emerald-200 font-semibold'
                        : 'text-emerald-100/80 border-transparent hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>

            {/* Language + Active City */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setLang((curr) => (curr === 'en' ? 'ar' : 'en'))}
                className="px-2.5 sm:px-3 py-1.5 min-h-[36px] rounded-xl bg-white/15 border border-white/20 text-xs font-semibold text-white hover:bg-white/25 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.langSwitchLabel}
              </button>

              <button
                type="button"
                onClick={() => setLocationModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 min-h-[36px] rounded-xl bg-white text-[#0c4d35] text-xs font-semibold hover:bg-emerald-50 transition-colors whitespace-nowrap shrink-0 max-w-[125px] sm:max-w-[155px] cursor-pointer"
              >
                <MapPin className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{location.city.split(',')[0]}</span>
              </button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main
          className={`flex-1 w-full max-w-6xl mx-auto px-3.5 sm:px-6 pt-5 md:pt-8 ${
            currentTrack ? 'pb-40 md:pb-24' : 'pb-24 md:pb-14'
          }`}
        >
          {!isOnline && (
            <div
              role="status"
              className="mb-5 rounded-2xl px-4 py-3 bg-[var(--bg-accent-soft)] border border-[var(--accent)]/25 flex items-start sm:items-center gap-2.5 text-xs text-[var(--accent)] leading-relaxed"
            >
              <WifiOff className="w-4 h-4 shrink-0 mt-0.5 sm:mt-0" />
              <span>{t.offlineBanner}</span>
            </div>
          )}

          {activeTab === 'prayers' && (
            <PrayerTimesView
              lang={lang}
              location={location}
              schedule={schedule}
              now={now}
              method={method}
              madhab={madhab}
              adhanVoices={allAdhanVoices}
              selectedAdhanVoice={selectedAdhanVoice}
              selectedFajrAdhanVoice={selectedFajrAdhanVoice}
              adhanPreloaded={adhanPreloaded}
              cachedAdhanIds={cachedAdhanIds}
              isSavingAdhans={isSavingAdhans}
              savingAdhanProgress={savingAdhanProgress}
              isOnline={isOnline}
              soundUnlocked={soundUnlocked}
              notificationStatus={notificationStatus}
              adhanBoost={adhanBoost}
              adhanAlerts={adhanAlerts}
              prayerLog={todayPrayerLog}
              currentTrack={currentTrack}
              isPlaying={isPlaying}
              darkMode={darkMode}
              onToggleDarkMode={() => setDarkMode((d) => !d)}
              onUnlockSound={handleUnlockSound}
              onEnableNotifications={handleEnableNotifications}
              onChangeAdhanBoost={setAdhanBoost}
              onTestAdhanAlert={handleTestAdhanAlert}
              onSaveAllAdhans={handleSaveAllAdhans}
              onOpenLocation={() => setLocationModalOpen(true)}
              onChangeMethod={setMethod}
              onChangeMadhab={setMadhab}
              onSelectAdhanVoice={(voice) => setAdhanVoiceId(voice.id)}
              onSelectFajrAdhanVoice={(voice) => setFajrAdhanVoiceId(voice.id)}
              onPlayAdhanVoice={handlePlayAdhanVoice}
              onToggleAdhanAlert={(key) =>
                setAdhanAlerts((prev) => ({ ...prev, [key]: !prev[key] }))
              }
              duaaRemindersEnabled={duaaRemindersEnabled}
              onToggleDuaaReminders={() => setDuaaRemindersEnabled((prev) => !prev)}
              onTestDuaaNotification={handleTestDuaaNotification}
              onTogglePrayerDone={handleTogglePrayerDone}
              onOpenQibla={() => navigateTab('qibla')}
              onOpenDuaa={() => navigateTab('duaa')}
            />
          )}

          {activeTab === 'quran' && (
            <QuranView
              lang={lang}
              riwayah={riwayah}
              reciter={selectedReciter}
              bookmarks={bookmarks}
              lastRead={lastRead}
              currentTrack={currentTrack}
              isPlaying={isPlaying}
              currentTime={currentTime}
              duration={duration}
              onSeekAudio={(sec) => {
                const active = getActiveAudio();
                if (active) {
                  active.currentTime = sec;
                  setCurrentTime(sec);
                }
              }}
              onChangeRiwayah={handleChangeRiwayah}
              onChangeReciter={(r) => setReciterId(r.id)}
              onToggleBookmark={handleToggleBookmark}
              onUpdateLastRead={setLastRead}
              onPlayAyahList={handlePlayAyahList}
              onPlayFullSurah={handlePlayFullSurah}
              onTogglePlayPause={handleTogglePlayPause}
            />
          )}

          {activeTab === 'duaa' && (
            <DuaaView
              lang={lang}
              favorites={duaaFavorites}
              customDuaas={customDuaas}
              onToggleFavorite={handleToggleDuaaFavorite}
            />
          )}

          {activeTab === 'qibla' && (
            <QiblaView
              lang={lang}
              location={location}
              onOpenLocation={() => setLocationModalOpen(true)}
            />
          )}

          {activeTab === 'updates' && (
            <UpdatesView
              lang={lang}
              updates={mergedUpdates}
              onOpenQuran={() => navigateTab('quran')}
              onOpenDuaa={() => navigateTab('duaa')}
            />
          )}

          {activeTab === 'download' && (
            <DownloadView
              lang={lang}
              onOpenApp={() => navigateTab('prayers')}
            />
          )}

          {activeTab === 'admin' && (
            <AdminAuthGate
              lang={lang}
              token={adminToken}
              onAuthenticated={(tok, managed) => {
                setAdminToken(tok);
                setAdminEnvManaged(managed);
              }}
              onCancel={() => navigateTab('prayers')}
            >
              {adminToken && (
                <AdminPanelView
                  lang={lang}
                  updates={mergedUpdates}
                  customDuaas={customDuaas}
                  customAdhans={customAdhans}
                  adminToken={adminToken}
                  adminEnvManaged={adminEnvManaged}
                  onLogout={() => setAdminToken(null)}
                  onTokenRotated={(tok) => setAdminToken(tok)}
                  adminInfo={{
                    city: `${location.city}, ${location.country}`,
                    timezone: location.timezone,
                    isOnline,
                    notificationStatus,
                    riwayah,
                    activeFajrAdhan: isAr ? selectedFajrAdhanVoice.nameAr : selectedFajrAdhanVoice.name,
                    activeDailyAdhan: isAr ? selectedAdhanVoice.nameAr : selectedAdhanVoice.name,
                    cachedAdhansCount: cachedAdhanIds.length,
                    totalAdhansCount: allAdhanVoices.length,
                    bookmarksCount: bookmarks.length,
                    duaaFavoritesCount: duaaFavorites.length,
                    prayersDoneToday: (['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'] as const).filter(
                      (k) => Boolean(todayPrayerLog[k])
                    ).length,
                    duaaRemindersEnabled,
                    darkMode,
                  }}
                  onSaveUpdate={handleSaveUpdate}
                  onDeleteUpdate={handleDeleteUpdate}
                  onSaveCustomDuaa={(d) => setCustomDuaas((prev) => [d, ...prev])}
                  onDeleteCustomDuaa={(id) =>
                    setCustomDuaas((prev) => prev.filter((d) => d.id !== id))
                  }
                  onSaveCustomAdhan={(v) => setCustomAdhans((prev) => [v, ...prev])}
                  onDeleteCustomAdhan={(id) =>
                    setCustomAdhans((prev) => prev.filter((v) => v.id !== id))
                  }
                  onPlayAdhanVoice={handlePlayAdhanVoice}
                  onImportUpdates={handleImportUpdates}
                  onBackToUpdates={() => navigateTab('updates')}
                />
              )}
            </AdminAuthGate>
          )}
        </main>

        <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 mb-[calc(3.5rem+env(safe-area-inset-bottom))] md:mb-0">
          <div className="max-w-6xl mx-auto px-4 md:px-6 py-5 flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-[var(--text-muted)] text-center md:text-start">
            <div className="space-y-0.5">
              <p>{t.footerLine1}</p>
              <p>{t.footerLine2}</p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-4 shrink-0">
              <a
                href="https://www.facebook.com/rqiiid"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[var(--accent)] font-semibold hover:underline"
              >
                <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{isAr ? 'تواصل' : 'Contact'}</span>
              </a>
              <p className="text-[var(--text-secondary)] font-medium">
                {isAr
                  ? 'إعداد وتطوير: بوخالفة رائد · Boukhalfa Raid'
                  : 'Created by Boukhalfa Raid · بوخالفة رائد'}
              </p>
            </div>
          </div>
        </footer>

        {/* Mobile Fixed Bottom Dock (Safe-Area Aware, 5 Crisp Tabs) */}
        <nav
          aria-label="Mobile navigation"
          className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[var(--bg-surface)]/97 backdrop-blur-lg border-t border-[var(--border-subtle)] grid grid-cols-5 h-[calc(3.5rem+env(safe-area-inset-bottom))] pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_rgba(13,92,64,0.06)]"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => navigateTab(item.key)}
                className={`relative flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
                  active ? 'text-[var(--accent)] font-semibold' : 'text-[var(--text-muted)]'
                }`}
              >
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-[2.5px] rounded-b-full bg-[var(--accent)]"
                  />
                )}
                <Icon className="w-[19px] h-[19px]" strokeWidth={active ? 2.4 : 1.8} />
                <span className="text-[10px] leading-none">{item.shortLabel}</span>
              </button>
            );
          })}
        </nav>

        <AdhanAudioBar
          lang={lang}
          track={currentTrack}
          isPlaying={isPlaying}
          isLoading={isAudioLoading}
          currentTime={currentTime}
          duration={duration}
          muted={muted}
          error={audioError}
          canSkipPrev={canSkipPrev}
          canSkipNext={canSkipNext}
          onPrev={handleSkipPrev}
          onNext={handleSkipNext}
          onTogglePlay={handleTogglePlayPause}
          onSeek={(sec) => {
            const active = getActiveAudio();
            if (active) {
              active.currentTime = sec;
              setCurrentTime(sec);
            }
          }}
          onToggleMute={() => setMuted((m) => !m)}
          onClose={handleCloseAudio}
        />

        <LocationModal
          open={locationModalOpen}
          lang={lang}
          currentLocation={location}
          onClose={() => setLocationModalOpen(false)}
          onSelect={handleSelectLocation}
        />
      </div>
    </ErrorBoundary>
  );
}

export default App;
