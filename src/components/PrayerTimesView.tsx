import { useMemo, useRef, useState } from 'react';
import {
  Bell,
  BellOff,
  BellRing,
  Check,
  CheckCircle2,
  ChevronDown,
  Circle,
  Compass,
  Download,
  HeartHandshake,
  Loader2,
  MapPin,
  Moon,
  Pause,
  Play,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Sunrise,
  Volume2,
} from 'lucide-react';
import { ADHAN_LINES, DUA_AFTER_ADHAN } from '../data/adhanVoices';
import { AUTHENTIC_DUAAS } from '../data/duaas';
import { InstallAppButton } from './InstallAppButton';
import { CALC_METHOD_LABELS, UI_TEXT } from '../data/i18n';
import { CALC_METHODS } from '../data/locations';
import type { ComputedPrayerDay } from '../services/prayerService';
import {
  formatCityClock,
  formatGregorianDate,
  formatHijriDate,
  getTodaySunnahReminder,
} from '../services/prayerService';
import type { NotificationStatus } from '../services/adhanNotification';
import type {
  AdhanVoice,
  AppLanguage,
  AudioTrack,
  CalcMethodKey,
  CityLocation,
  MadhabKey,
  PrayerCompletionMap,
  PrayerName,
} from '../types';

interface PrayerTimesViewProps {
  lang: AppLanguage;
  location: CityLocation;
  schedule: ComputedPrayerDay;
  now: Date;
  method: CalcMethodKey;
  madhab: MadhabKey;
  adhanVoices: AdhanVoice[];
  selectedAdhanVoice: AdhanVoice;
  selectedFajrAdhanVoice: AdhanVoice;
  adhanPreloaded: boolean;
  cachedAdhanIds: string[];
  isSavingAdhans: boolean;
  savingAdhanProgress: { done: number; total: number };
  isOnline: boolean;
  soundUnlocked: boolean;
  notificationStatus: NotificationStatus;
  adhanBoost: number;
  adhanAlerts: Record<PrayerName, boolean>;
  prayerLog: PrayerCompletionMap;
  currentTrack: AudioTrack | null;
  isPlaying: boolean;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onUnlockSound: () => void;
  onEnableNotifications: () => void;
  onChangeAdhanBoost: (value: number) => void;
  onTestAdhanAlert: (which?: 'daily' | 'fajr') => void;
  onSaveAllAdhans: () => void;
  onOpenLocation: () => void;
  onChangeMethod: (m: CalcMethodKey) => void;
  onChangeMadhab: (m: MadhabKey) => void;
  onSelectAdhanVoice: (voice: AdhanVoice) => void;
  onSelectFajrAdhanVoice: (voice: AdhanVoice) => void;
  onPlayAdhanVoice: (voice: AdhanVoice) => void;
  onToggleAdhanAlert: (key: PrayerName) => void;
  duaaRemindersEnabled: boolean;
  onToggleDuaaReminders: () => void;
  onTestDuaaNotification: () => void;
  onTogglePrayerDone: (key: Exclude<PrayerName, 'sunrise'>) => void;
  onOpenQibla: () => void;
  onOpenDuaa: () => void;
}

type UtilityPanel = 'none' | 'adhan' | 'alerts' | 'settings';

export function PrayerTimesView({
  lang,
  location,
  schedule,
  now,
  method,
  madhab,
  adhanVoices,
  selectedAdhanVoice,
  selectedFajrAdhanVoice,
  adhanPreloaded,
  cachedAdhanIds,
  isSavingAdhans,
  savingAdhanProgress,
  isOnline,
  soundUnlocked,
  notificationStatus,
  adhanBoost,
  adhanAlerts,
  prayerLog,
  currentTrack,
  isPlaying,
  darkMode,
  onToggleDarkMode,
  onUnlockSound,
  onEnableNotifications,
  onChangeAdhanBoost,
  onTestAdhanAlert,
  onSaveAllAdhans,
  onOpenLocation,
  onChangeMethod,
  onChangeMadhab,
  onSelectAdhanVoice,
  onSelectFajrAdhanVoice,
  onPlayAdhanVoice,
  onToggleAdhanAlert,
  duaaRemindersEnabled,
  onToggleDuaaReminders,
  onTestDuaaNotification,
  onTogglePrayerDone,
  onOpenQibla,
  onOpenDuaa,
}: PrayerTimesViewProps) {
  const t = UI_TEXT[lang];
  const isAr = lang === 'ar';
  const [openPanel, setOpenPanel] = useState<UtilityPanel>('none');
  const [showAdhanText, setShowAdhanText] = useState(false);
  const panelAnchorRef = useRef<HTMLDivElement>(null);

  const localClock = formatCityClock(now, location.timezone, lang);
  const gregorianDate = formatGregorianDate(now, location.timezone, lang);
  const hijriDate = formatHijriDate(now, location.timezone, lang);
  const sunnahNote = useMemo(
    () => getTodaySunnahReminder(now, location.timezone),
    [now, location.timezone]
  );

  // Calm daily authentic Duaa matched to the current day of year
  const dailyDuaa = useMemo(() => {
    const start = new Date(now.getFullYear(), 0, 0);
    const dayOfYear = Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return AUTHENTIC_DUAAS[dayOfYear % AUTHENTIC_DUAAS.length];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [now.toDateString()]);

  // Upcoming prayer decides which Adhan the hero button plays
  const heroAdhanVoice =
    schedule.nextPrayer.key === 'fajr' ? selectedFajrAdhanVoice : selectedAdhanVoice;

  const completedCount = (['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'] as const).filter(
    (k) => Boolean(prayerLog[k])
  ).length;

  const isVoiceActive = (voice: AdhanVoice) =>
    currentTrack?.id === `adhan-${voice.id}` && isPlaying;

  const togglePanel = (panel: Exclude<UtilityPanel, 'none'>) => {
    setOpenPanel((curr) => (curr === panel ? 'none' : panel));
  };

  const openAdhanManager = () => {
    setOpenPanel('adhan');
    window.setTimeout(() => {
      panelAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 60);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5 md:space-y-6 animate-gentle-in">
      {/* 1. SERENE, SPACIOUS EMERALD HERO */}
      <section className="relative rounded-3xl overflow-hidden border border-[var(--accent)]/25 bg-[#0b3f2c] min-h-[225px] md:min-h-[265px] flex items-end shadow-sm">
        <img
          src="/src/assets/images/hero_mosque_courtyard_1798583402250.jpg"
          alt="Sunlit white marble mosque courtyard archway at dawn"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-50"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#06291c]/95 via-[#0a432f]/78 to-[#0c4f37]/42" />

        <div className="relative z-10 w-full p-5 sm:p-7 md:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-5 text-white">
          <div className="space-y-2 max-w-lg">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-emerald-100/90">
              <button
                type="button"
                onClick={onOpenLocation}
                className="inline-flex items-center gap-1.5 hover:text-white underline-offset-4 hover:underline cursor-pointer"
              >
                <MapPin className="w-3.5 h-3.5 shrink-0" />
                <span>{location.city}</span>
              </button>
              {hijriDate && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{hijriDate}</span>
                </>
              )}
            </div>

            <div className="space-y-1">
              <p className="text-xs sm:text-sm font-medium text-emerald-200/95">
                {schedule.nextPrayer.label}
                {schedule.isTomorrowFajr ? ` (${t.tomorrow})` : ''} ·{' '}
                <span className="tabular-nums" dir="ltr">
                  {schedule.nextPrayer.formattedTime}
                </span>
              </p>
              <h1
                className="font-display text-5xl sm:text-6xl font-semibold tracking-tight leading-none text-white tabular-nums"
                dir="ltr"
              >
                {schedule.countdown}
              </h1>
            </div>

            <p className="text-xs text-emerald-50/80">
              {gregorianDate} ·{' '}
              <span className="tabular-nums font-medium text-white/95" dir="ltr">
                {localClock}
              </span>
            </p>
          </div>

          {/* Clean, calm action buttons */}
          <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => onPlayAdhanVoice(heroAdhanVoice)}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-white text-[#0b3f2c] text-sm font-semibold hover:bg-emerald-50 transition-colors cursor-pointer whitespace-nowrap"
            >
              {isVoiceActive(heroAdhanVoice) ? (
                <Pause className="w-4 h-4 shrink-0" />
              ) : (
                <Play className="w-4 h-4 shrink-0" />
              )}
              <span>
                {isVoiceActive(heroAdhanVoice) ? t.pauseAdhan : t.listenAdhan}
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenQibla}
              aria-label={t.navQiblaShort}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 min-h-[44px] rounded-xl bg-white/15 backdrop-blur-sm text-white border border-white/25 text-xs sm:text-sm font-medium hover:bg-white/25 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Compass className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">{t.navQiblaShort}</span>
            </button>

            <button
              type="button"
              onClick={onToggleDarkMode}
              aria-label={darkMode ? t.lightTheme : t.darkTheme}
              className="inline-flex items-center justify-center w-11 min-h-[44px] rounded-xl bg-white/15 backdrop-blur-sm text-white border border-white/25 hover:bg-white/25 transition-colors cursor-pointer shrink-0"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </section>

      {/* 2. ONE SPACIOUS, CRYSTAL-CLEAR DAILY PRAYER SCHEDULE CARD */}
      <section className="rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] overflow-hidden shadow-[0_2px_16px_rgba(13,92,64,0.04)]">
        <div className="px-5 sm:px-7 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[var(--text-primary)] leading-tight">
              {t.dailyPrayerTimes}
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5 tabular-nums">
              {completedCount}/5 {isAr ? 'مكتملة اليوم' : 'prayed today'}
              {' · '}
              {adhanPreloaded
                ? t.adhanReady
                : isOnline
                ? t.cachingAdhan
                : t.savedOffline}
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenLocation}
            className="text-xs font-semibold text-[var(--accent)] hover:underline whitespace-nowrap shrink-0 cursor-pointer min-h-[36px] inline-flex items-center"
          >
            {t.changeCity}
          </button>
        </div>

        <div className="divide-y divide-[var(--border-subtle)]">
          {schedule.items.map((item) => {
            const isPrayer = item.key !== 'sunrise';
            const isChecked =
              isPrayer && Boolean(prayerLog[item.key as Exclude<PrayerName, 'sunrise'>]);

            return (
              <div
                key={item.key}
                className={`px-5 sm:px-7 py-3.5 sm:py-4 flex items-center justify-between gap-3 transition-colors ${
                  item.isNext ? 'bg-[var(--bg-accent-soft)]' : ''
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  {isPrayer ? (
                    <button
                      type="button"
                      onClick={() =>
                        onTogglePrayerDone(item.key as Exclude<PrayerName, 'sunrise'>)
                      }
                      aria-label={
                        isAr ? `تحديد ${item.label}` : `Mark ${item.label} prayed`
                      }
                      className="shrink-0 text-[var(--accent)] cursor-pointer hover:scale-105 transition-transform"
                    >
                      {isChecked ? (
                        <CheckCircle2 className="w-5 h-5" />
                      ) : (
                        <Circle className="w-5 h-5 text-[var(--border-mushaf)]" />
                      )}
                    </button>
                  ) : (
                    <div className="w-5 h-5 shrink-0 flex items-center justify-center text-[var(--text-muted)]">
                      <Sunrise className="w-4 h-4" />
                    </div>
                  )}

                  <div className="min-w-0">
                    <p
                      className={`text-base font-semibold leading-tight ${
                        item.isNext
                          ? 'text-[var(--accent)]'
                          : isChecked
                          ? 'text-[var(--text-secondary)]'
                          : 'text-[var(--text-primary)]'
                      }`}
                    >
                      {item.label}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                      {item.isNext
                        ? t.upcoming
                        : item.hasAdhan
                        ? isChecked
                          ? isAr
                            ? 'تم الأداء'
                            : 'Prayed'
                          : item.isPassed
                          ? t.completed
                          : t.laterToday
                        : t.timeMark}
                    </p>
                  </div>

                  {!isAr && (
                    <span
                      className="font-arabic text-xl text-[var(--text-secondary)]/85 hidden sm:inline"
                      dir="rtl"
                      lang="ar"
                    >
                      {item.arabicLabel}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3 sm:gap-4 shrink-0">
                  <span
                    dir="ltr"
                    className={`text-base sm:text-lg font-semibold tabular-nums ${
                      item.isNext
                        ? 'text-[var(--accent)]'
                        : 'text-[var(--text-primary)]'
                    }`}
                  >
                    {item.formattedTime}
                  </span>

                  {item.hasAdhan ? (
                    <button
                      type="button"
                      onClick={() => onToggleAdhanAlert(item.key)}
                      aria-label={item.label}
                      className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                        adhanAlerts[item.key]
                          ? 'bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)]'
                          : 'bg-[var(--bg-muted)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {adhanAlerts[item.key] ? (
                        <Bell className="w-4 h-4" />
                      ) : (
                        <BellOff className="w-4 h-4" />
                      )}
                    </button>
                  ) : (
                    <div className="w-10 h-10" aria-hidden="true" />
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Quiet Footer Summary: Shows Fajr Adhan & Daily Adhan at a glance */}
        <div className="px-5 sm:px-7 py-3.5 bg-[var(--bg-muted)]/55 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[var(--text-secondary)] min-w-0">
            <span className="truncate max-w-[240px]">
              <strong className="text-[var(--text-primary)]">
                {isAr ? 'الفجر:' : 'Fajr:'}
              </strong>{' '}
              {isAr ? selectedFajrAdhanVoice.nameAr : selectedFajrAdhanVoice.name}
            </span>
            <span className="truncate max-w-[240px]">
              <strong className="text-[var(--text-primary)]">
                {isAr ? 'الصلوات الأربع:' : 'Dhuhr–Isha:'}
              </strong>{' '}
              {isAr ? selectedAdhanVoice.nameAr : selectedAdhanVoice.name}
            </span>
          </div>

          <button
            type="button"
            onClick={openAdhanManager}
            className="text-xs font-semibold text-[var(--accent)] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isAr ? 'تغيير الأذان' : 'Change Adhan'}
          </button>
        </div>
      </section>

      {/* Optional single-line Sunnah reminder on blessed days (Friday / Mon–Thu / White Days) */}
      {sunnahNote && (
        <div className="rounded-2xl bg-[var(--bg-accent-soft)] border border-[var(--accent)]/25 px-5 py-3.5 flex items-start gap-3">
          <Sparkles className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[var(--accent)]">
              {isAr ? sunnahNote.titleAr : sunnahNote.titleEn}
            </p>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5 leading-relaxed">
              {isAr ? sunnahNote.noteAr : sunnahNote.noteEn}
            </p>
          </div>
        </div>
      )}

      {/* Calm Daily Authentic Duaa Card */}
      <section className="rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 sm:p-6 space-y-3 shadow-[0_2px_12px_rgba(13,92,64,0.03)]">
        <div className="flex items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--brass)] min-w-0">
            <HeartHandshake className="w-4 h-4 shrink-0" />
            <span className="truncate">
              {isAr ? 'دعاء اليوم الموثّق' : 'Daily Authentic Duaa'} ·{' '}
              {(isAr ? dailyDuaa.referenceAr : dailyDuaa.reference).split(' · ')[0]}
            </span>
          </div>
          <button
            type="button"
            onClick={onOpenDuaa}
            className="text-xs font-semibold text-[var(--accent)] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isAr ? 'المزيد' : 'All Duaas'}
          </button>
        </div>

        <p
          className="font-quran-hafs text-xl sm:text-2xl text-[var(--text-primary)] leading-[2.25] text-right"
          dir="rtl"
          lang="ar"
        >
          {dailyDuaa.arabic}
        </p>

        {!isAr && (
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
            {dailyDuaa.translation}
          </p>
        )}
      </section>

      {/* 3. CLEAN COLLAPSIBLE UTILITY TABS (Zero Visual Clutter on Home!) */}
      <div ref={panelAnchorRef} className="space-y-4">
        <div className="grid grid-cols-3 gap-2">
          {([
            {
              key: 'adhan' as const,
              icon: Volume2,
              label: isAr ? 'أصوات الأذان' : 'Adhan Voices',
            },
            {
              key: 'alerts' as const,
              icon: BellRing,
              label: isAr ? 'التنبيه والصوت' : 'Alerts & Sound',
            },
            {
              key: 'settings' as const,
              icon: SlidersHorizontal,
              label: isAr ? 'الإعدادات' : 'Settings',
            },
          ]).map((tab) => {
            const Icon = tab.icon;
            const active = openPanel === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => togglePanel(tab.key)}
                aria-expanded={active}
                className={`flex items-center justify-center gap-2 px-2.5 sm:px-4 py-3 min-h-[48px] rounded-2xl border text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[var(--accent)] text-white border-[var(--accent)] shadow-xs'
                    : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:bg-[var(--bg-accent-soft)] hover:border-[var(--accent)]/35'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{tab.label}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 shrink-0 hidden sm:inline transition-transform ${
                    active ? 'rotate-180' : ''
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* PANEL A: ADHAN VOICES (Separate Fajr slot + Daily 4-prayers slot) */}
        {openPanel === 'adhan' && (
          <section className="rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 sm:p-6 space-y-5 animate-gentle-in">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--text-primary)] leading-tight">
                  {t.authenticAdhanVoices}
                </h2>
                <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
                  {isAr
                    ? 'اختر أذاناً خاصاً لصلاة الفجر وأذاناً آخر لبقية الصلوات (الظهر، العصر، المغرب، العشاء).'
                    : 'Assign a dedicated Adhan for Fajr and a separate Adhan for Dhuhr, Asr, Maghrib, and Isha.'}
                </p>
              </div>

              <button
                type="button"
                onClick={onSaveAllAdhans}
                disabled={
                  isSavingAdhans || !isOnline || cachedAdhanIds.length >= adhanVoices.length
                }
                className={`inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                  cachedAdhanIds.length >= adhanVoices.length
                    ? 'bg-[var(--bg-accent-soft)] text-[var(--accent)] border-[var(--accent)]/30 cursor-default'
                    : 'bg-[var(--bg-muted)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:bg-[var(--bg-accent-soft)] disabled:opacity-55 cursor-pointer'
                }`}
              >
                {isSavingAdhans ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : cachedAdhanIds.length >= adhanVoices.length ? (
                  <Check className="w-3.5 h-3.5" />
                ) : (
                  <Download className="w-3.5 h-3.5" />
                )}
                <span>
                  {isSavingAdhans
                    ? t.savingAdhansOffline
                        .replace('{done}', String(savingAdhanProgress.done))
                        .replace('{total}', String(savingAdhanProgress.total))
                    : cachedAdhanIds.length >= adhanVoices.length
                    ? t.allAdhansSavedOffline
                    : t.saveAdhansOffline}
                </span>
              </button>
            </div>

            {/* Two Clear Assigned Slots */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-2xl bg-[var(--bg-accent-soft)] border border-[var(--accent)]/30 p-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-[var(--accent)]">
                    {isAr ? 'أذان الفجر المعتمد' : 'Active Fajr Adhan'}
                  </p>
                  <p className="text-sm font-semibold text-[var(--text-primary)] truncate mt-0.5">
                    {isAr ? selectedFajrAdhanVoice.nameAr : selectedFajrAdhanVoice.name}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onPlayAdhanVoice(selectedFajrAdhanVoice)}
                  aria-label={isAr ? 'تشغيل أذان الفجر' : 'Play Fajr Adhan'}
                  className="w-10 h-10 rounded-xl bg-[var(--accent)] text-white flex items-center justify-center hover:bg-[var(--accent-hover)] shrink-0 cursor-pointer"
                >
                  {isVoiceActive(selectedFajrAdhanVoice) ? (
                    <Pause className="w-4 h-4" />
                  ) : (
                    <Play className="w-4 h-4" />
                  )}
                </button>
              </div>

              <div className="rounded-2xl bg-[var(--bg-muted)]/75 border border-[var(--border-subtle)] p-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-[var(--text-secondary)]">
                    {isAr
                      ? 'أذان الظهر والعصر والمغرب والعشاء'
                      : 'Active Dhuhr–Isha Adhan'}
                  </p>
                  <p className="text-sm font-semibold text-[var(--text-primary)] truncate mt-0.5">
                    {isAr ? selectedAdhanVoice.nameAr : selectedAdhanVoice.name}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onPlayAdhanVoice(selectedAdhanVoice)}
                  aria-label={isAr ? 'تشغيل الأذان اليومي' : 'Play daily Adhan'}
                  className="w-10 h-10 rounded-xl bg-[var(--bg-surface)] text-[var(--accent)] border border-[var(--border-subtle)] flex items-center justify-center hover:bg-[var(--bg-accent-soft)] shrink-0 cursor-pointer"
                >
                  {isVoiceActive(selectedAdhanVoice) ? (
                    <Pause className="w-4 h-4" />
                  ) : (
                    <Play className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Studio Voices Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {adhanVoices.map((voice) => {
                const playingThis = isVoiceActive(voice);
                const isFajrAssigned = selectedFajrAdhanVoice.id === voice.id;
                const isDailyAssigned = selectedAdhanVoice.id === voice.id;
                const isSaved = cachedAdhanIds.includes(voice.id);

                return (
                  <article
                    key={voice.id}
                    className={`rounded-2xl p-4 border flex flex-col justify-between gap-3 transition-colors ${
                      isFajrAssigned || isDailyAssigned
                        ? 'bg-[var(--bg-accent-soft)]/50 border-[var(--accent)]/40'
                        : 'bg-[var(--bg-canvas)]/60 border-[var(--border-subtle)]'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
                        <span className="truncate">
                          {isAr ? voice.locationAr : voice.location}
                          {voice.type === 'Fajr'
                            ? isAr
                              ? ' · خاص بالفجر'
                              : ' · Fajr Recording'
                            : ''}
                        </span>
                        <span className="tabular-nums shrink-0" dir="ltr">
                          {voice.durationHint}
                        </span>
                      </div>
                      <h3 className="text-sm font-semibold text-[var(--text-primary)] leading-snug">
                        {isAr ? voice.nameAr : voice.name}
                      </h3>
                      <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                        {isAr ? voice.descriptionAr : voice.description}
                      </p>
                      {isSaved && (
                        <p className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--accent)]">
                          <Check className="w-3 h-3" />
                          <span>{t.savedOffline}</span>
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[var(--border-subtle)]">
                      <button
                        type="button"
                        onClick={() => onPlayAdhanVoice(voice)}
                        className="inline-flex items-center justify-center gap-1.5 py-2 px-3 min-h-[38px] rounded-xl bg-[var(--accent)] text-white text-xs font-semibold hover:bg-[var(--accent-hover)] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        {playingThis ? (
                          <Pause className="w-3.5 h-3.5" />
                        ) : (
                          <Play className="w-3.5 h-3.5" />
                        )}
                        <span>{playingThis ? t.pause : t.play}</span>
                      </button>

                      {voice.type !== 'Dua' && (
                        <>
                          <button
                            type="button"
                            onClick={() => onSelectFajrAdhanVoice(voice)}
                            className={`flex-1 inline-flex items-center justify-center gap-1 py-2 px-2.5 min-h-[38px] rounded-xl text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                              isFajrAssigned
                                ? 'bg-[var(--bg-surface)] text-[var(--accent)] border-[var(--accent)]'
                                : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:text-[var(--text-primary)]'
                            }`}
                          >
                            {isFajrAssigned && <Check className="w-3 h-3 shrink-0" />}
                            <span>{isAr ? 'الفجر' : 'Fajr'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => onSelectAdhanVoice(voice)}
                            className={`flex-1 inline-flex items-center justify-center gap-1 py-2 px-2.5 min-h-[38px] rounded-xl text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                              isDailyAssigned
                                ? 'bg-[var(--bg-surface)] text-[var(--accent)] border-[var(--accent)]'
                                : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:text-[var(--text-primary)]'
                            }`}
                          >
                            {isDailyAssigned && <Check className="w-3 h-3 shrink-0" />}
                            <span>{isAr ? 'الباقي' : 'Daily'}</span>
                          </button>
                        </>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* PANEL B: PHONE ALERTS & CLARITY BOOST */}
        {openPanel === 'alerts' && (
          <section className="rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 sm:p-6 space-y-5 animate-gentle-in">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[var(--text-primary)] leading-tight">
                  {isAr ? 'إشعارات الأذان ووضوح الصوت' : 'Phone Alerts & Loudness'}
                </h2>
                <p className="text-xs text-[var(--text-muted)] mt-0.5 leading-relaxed">
                  {isAr
                    ? 'فعّل إشعار الهاتف والاهتزاز وتضخيم الصوت الواضح ليُسمع الأذان بسهولة.'
                    : 'Enable vibrating phone notifications and clear loudness boost for Adhan.'}
                </p>
              </div>
              <BellRing className="w-5 h-5 text-[var(--accent)] shrink-0 mt-1" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={onEnableNotifications}
                className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  notificationStatus === 'granted'
                    ? 'bg-[var(--bg-accent-soft)] text-[var(--accent)] border border-[var(--accent)]/30'
                    : 'bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)]'
                }`}
              >
                {notificationStatus === 'granted' ? (
                  <Check className="w-4 h-4 shrink-0" />
                ) : (
                  <Bell className="w-4 h-4 shrink-0" />
                )}
                <span>
                  {notificationStatus === 'granted'
                    ? isAr
                      ? 'الإشعارات مفعّلة'
                      : 'Alerts Enabled'
                    : isAr
                    ? 'تفعيل إشعار الهاتف'
                    : 'Enable Phone Alerts'}
                </span>
              </button>

              <button
                type="button"
                onClick={onUnlockSound}
                className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  soundUnlocked
                    ? 'bg-[var(--bg-accent-soft)] text-[var(--accent)] border border-[var(--accent)]/30'
                    : 'bg-[var(--bg-muted)] text-[var(--text-primary)] border border-[var(--border-subtle)] hover:bg-[var(--bg-accent-soft)]'
                }`}
              >
                {soundUnlocked ? (
                  <Check className="w-4 h-4 shrink-0" />
                ) : (
                  <Volume2 className="w-4 h-4 shrink-0" />
                )}
                <span>
                  {soundUnlocked
                    ? isAr
                      ? 'الصوت جاهز'
                      : 'Sound Ready'
                    : isAr
                    ? 'تفعيل الصوت'
                    : 'Unlock Sound'}
                </span>
              </button>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[var(--text-secondary)]">
                  {isAr ? 'تضخيم ووضوح صوت الأذان' : 'Adhan Clarity Boost'}
                </span>
                <span className="font-semibold text-[var(--accent)] tabular-nums" dir="ltr">
                  {Math.round(adhanBoost * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={1.8}
                step={0.1}
                value={adhanBoost}
                onChange={(e) => onChangeAdhanBoost(Number(e.target.value))}
                aria-label="Adhan volume boost"
                className="w-full accent-[var(--accent)] cursor-pointer"
              />
              <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                {isAr
                  ? 'ملاحظة: ارفع مستوى صوت الوسائط في هاتفك للحصول على أعلى صوت (المتصفح لا يتحكم بأزرار الصوت الخارجية).'
                  : 'Tip: Keep your phone media volume turned up (browsers cannot override hardware volume sliders).'}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => onTestAdhanAlert('fajr')}
                className="inline-flex items-center justify-center gap-2 py-2.5 px-3 min-h-[42px] rounded-xl bg-[var(--bg-muted)] border border-[var(--border-subtle)] text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-accent-soft)] hover:text-[var(--accent)] transition-colors cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                <span>{isAr ? 'تجربة أذان الفجر والإشعار' : 'Test Fajr Adhan & Alert'}</span>
              </button>

              <button
                type="button"
                onClick={() => onTestAdhanAlert('daily')}
                className="inline-flex items-center justify-center gap-2 py-2.5 px-3 min-h-[42px] rounded-xl bg-[var(--bg-muted)] border border-[var(--border-subtle)] text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-accent-soft)] hover:text-[var(--accent)] transition-colors cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                <span>
                  {isAr ? 'تجربة الأذان اليومي والإشعار' : 'Test Daily Adhan & Alert'}
                </span>
              </button>
            </div>

            {/* Gentle Daily Duaa Reminders (08:00 · 13:00 · 22:00) */}
            <div className="pt-4 border-t border-[var(--border-subtle)] space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-0.5">
                  <p className="text-sm font-semibold text-[var(--text-primary)]">
                    {isAr
                      ? 'إشعار الدعاء اليومي الهادئ'
                      : 'Gentle Daily Duaa Reminders'}
                  </p>
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                    {isAr
                      ? '٣ مرات فقط يومياً بدون إزعاج: ٨:٠٠ صباحاً · ١:٠٠ ظهراً · ١٠:٠٠ ليلاً (يعمل أثناء فتح التطبيق أو عمله بالخلفية).'
                      : 'Just 3 calm reminders a day: 8:00 AM · 1:00 PM · 10:00 PM (delivered while the app is open or running in the background).'}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={onToggleDuaaReminders}
                  aria-pressed={duaaRemindersEnabled}
                  className={`px-3.5 py-2 min-h-[38px] rounded-xl text-xs font-semibold border transition-colors shrink-0 cursor-pointer whitespace-nowrap ${
                    duaaRemindersEnabled
                      ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                      : 'bg-[var(--bg-muted)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                  }`}
                >
                  {duaaRemindersEnabled
                    ? isAr
                      ? 'مفعّل'
                      : 'On'
                    : isAr
                    ? 'متوقف'
                    : 'Off'}
                </button>
              </div>

              <button
                type="button"
                onClick={onTestDuaaNotification}
                className="inline-flex items-center justify-center gap-2 py-2.5 px-4 min-h-[40px] rounded-xl bg-[var(--bg-accent-soft)] text-[var(--accent)] border border-[var(--accent)]/25 text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
              >
                <HeartHandshake className="w-3.5 h-3.5" />
                <span>
                  {isAr ? 'تجربة إشعار الدعاء اليومي' : 'Test Daily Duaa Notification'}
                </span>
              </button>
            </div>
          </section>
        )}

        {/* PANEL C: CALCULATION SETTINGS & ADHAN WORDS */}
        {openPanel === 'settings' && (
          <section className="rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 sm:p-6 space-y-5 animate-gentle-in">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[var(--text-primary)] leading-tight">
                {t.calcSettings}
              </h2>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">{t.calcSubtitle}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="calc-method"
                  className="block text-xs font-medium text-[var(--text-secondary)]"
                >
                  {t.convention}
                </label>
                <select
                  id="calc-method"
                  value={method}
                  onChange={(e) => onChangeMethod(e.target.value as CalcMethodKey)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-muted)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)] cursor-pointer"
                >
                  {CALC_METHODS.map((m) => (
                    <option key={m.key} value={m.key}>
                      {isAr
                        ? `${CALC_METHOD_LABELS[m.key].labelAr} (${CALC_METHOD_LABELS[m.key].regionAr})`
                        : `${m.label} (${m.region})`}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <span className="block text-xs font-medium text-[var(--text-secondary)]">
                  {t.asrSchool}
                </span>
                <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[var(--bg-muted)]">
                  <button
                    type="button"
                    onClick={() => onChangeMadhab('Shafi')}
                    className={`py-2 px-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap truncate ${
                      madhab === 'Shafi'
                        ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {t.shafiGroup}
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeMadhab('Hanafi')}
                    className={`py-2 px-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      madhab === 'Hanafi'
                        ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {t.hanafi}
                  </button>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-[var(--border-subtle)]">
              <button
                type="button"
                onClick={() => setShowAdhanText((prev) => !prev)}
                className="text-xs font-semibold text-[var(--accent)] hover:underline cursor-pointer"
              >
                {showAdhanText ? t.hideAdhanWords : t.readAdhanWords}
              </button>

              {showAdhanText && (
                <div className="mt-5 space-y-5">
                  <div className="divide-y divide-[var(--border-subtle)]">
                    {ADHAN_LINES.map((line, i) => (
                      <div
                        key={i}
                        className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                      >
                        {isAr ? (
                          <>
                            <p
                              className="font-arabic text-2xl text-[var(--text-primary)]"
                              dir="rtl"
                              lang="ar"
                            >
                              {line.arabic}
                            </p>
                            <span className="text-xs text-[var(--text-muted)] shrink-0">
                              {line.repeatAr}
                            </span>
                          </>
                        ) : (
                          <>
                            <div className="space-y-0.5">
                              <p className="text-sm font-medium text-[var(--text-primary)]">
                                {line.transliteration}{' '}
                                <span className="text-xs font-normal text-[var(--text-muted)]">
                                  · {line.repeat}
                                </span>
                              </p>
                              <p className="text-xs text-[var(--text-secondary)]">
                                {line.translation}
                              </p>
                            </div>
                            <p
                              className="font-arabic text-2xl text-[var(--text-primary)] sm:text-right shrink-0"
                              dir="rtl"
                              lang="ar"
                            >
                              {line.arabic}
                            </p>
                          </>
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="pt-4 border-t border-[var(--border-subtle)] space-y-2.5">
                    <p className="text-xs font-medium text-[var(--brass)]">
                      {t.duaAfterAdhan} ·{' '}
                      {isAr ? DUA_AFTER_ADHAN.referenceAr : DUA_AFTER_ADHAN.reference}
                    </p>
                    <p
                      className="font-arabic text-2xl text-[var(--text-primary)] leading-loose text-right"
                      dir="rtl"
                      lang="ar"
                    >
                      {DUA_AFTER_ADHAN.arabic}
                    </p>
                    {!isAr && (
                      <>
                        <p className="text-xs italic text-[var(--text-secondary)] leading-relaxed">
                          {DUA_AFTER_ADHAN.transliteration}
                        </p>
                        <p className="text-xs text-[var(--text-primary)] leading-relaxed">
                          {DUA_AFTER_ADHAN.translation}
                        </p>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          </section>
        )}
      </div>

      {/* Compact install prompt only if not yet installed */}
      <InstallAppButton lang={lang} variant="banner" />
    </div>
  );
}
