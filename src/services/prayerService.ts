import {
  CalculationMethod,
  Coordinates,
  HighLatitudeRule,
  Madhab,
  PrayerTimes,
  Qibla,
} from 'adhan';
import { PRAYER_LABELS } from '../data/i18n';
import type {
  AppLanguage,
  CalcMethodKey,
  CityLocation,
  MadhabKey,
  PrayerName,
  PrayerScheduleItem,
} from '../types';

export const KAABA_COORDS = {
  latitude: 21.422487,
  longitude: 39.826206,
};

function getCalculationParameters(methodKey: CalcMethodKey, madhabKey: MadhabKey, latitude: number) {
  let params;
  switch (methodKey) {
    case 'UmmAlQura':
      params = CalculationMethod.UmmAlQura();
      break;
    case 'Egyptian':
      params = CalculationMethod.Egyptian();
      break;
    case 'NorthAmerica':
      params = CalculationMethod.NorthAmerica();
      break;
    case 'Karachi':
      params = CalculationMethod.Karachi();
      break;
    case 'Dubai':
      params = CalculationMethod.Dubai();
      break;
    case 'Qatar':
      params = CalculationMethod.Qatar();
      break;
    case 'Kuwait':
      params = CalculationMethod.Kuwait();
      break;
    case 'Singapore':
      params = CalculationMethod.Singapore();
      break;
    case 'Turkey':
      params = CalculationMethod.Turkey();
      break;
    case 'Tehran':
      params = CalculationMethod.Tehran();
      break;
    case 'MoonsightingCommittee':
      params = CalculationMethod.MoonsightingCommittee();
      break;
    case 'MuslimWorldLeague':
    default:
      params = CalculationMethod.MuslimWorldLeague();
      break;
  }

  params.madhab = madhabKey === 'Hanafi' ? Madhab.Hanafi : Madhab.Shafi;

  if (Math.abs(latitude) >= 48) {
    params.highLatitudeRule = HighLatitudeRule.TwilightAngle;
  }

  return params;
}

export function formatTimeInZone(date: Date, timezone: string, lang: AppLanguage = 'en'): string {
  const locale = lang === 'ar' ? 'ar-SA-u-nu-latn' : 'en-US';
  try {
    return new Intl.DateTimeFormat(locale, {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
      timeZone: timezone,
    }).format(date);
  } catch {
    return new Intl.DateTimeFormat(locale, {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(date);
  }
}

export function formatCityClock(date: Date, timezone: string, lang: AppLanguage = 'en'): string {
  const locale = lang === 'ar' ? 'ar-SA-u-nu-latn' : 'en-US';
  try {
    return new Intl.DateTimeFormat(locale, {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
      timeZone: timezone,
    }).format(date);
  } catch {
    return new Intl.DateTimeFormat(locale, {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    }).format(date);
  }
}

export function formatGregorianDate(date: Date, timezone: string, lang: AppLanguage = 'en'): string {
  const locale = lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-US';
  try {
    return new Intl.DateTimeFormat(locale, {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: timezone,
    }).format(date);
  } catch {
    return date.toDateString();
  }
}

export function formatHijriDate(date: Date, timezone: string, lang: AppLanguage = 'en'): string {
  const locale =
    lang === 'ar'
      ? 'ar-SA-u-ca-islamic-umalqura-nu-latn'
      : 'en-US-u-ca-islamic-umalqura';
  try {
    return new Intl.DateTimeFormat(locale, {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: timezone,
    }).format(date);
  } catch {
    return '';
  }
}

export interface SunnahReminder {
  id: string;
  titleEn: string;
  titleAr: string;
  noteEn: string;
  noteAr: string;
}

export function getLocalDateKey(date: Date, timezone: string): string {
  const { year, month, day } = getLocalDateParts(date, timezone);
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function getTodaySunnahReminder(date: Date, timezone: string): SunnahReminder | null {
  try {
    const weekday = new Intl.DateTimeFormat('en-US', {
      weekday: 'short',
      timeZone: timezone,
    }).format(date);

    let hijriDay = 0;
    try {
      const parts = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', {
        day: 'numeric',
        timeZone: timezone,
      }).formatToParts(date);
      hijriDay = Number(parts.find((p) => p.type === 'day')?.value || 0);
    } catch {
      hijriDay = 0;
    }

    if (weekday === 'Fri') {
      return {
        id: 'jumuah',
        titleEn: 'Blessed Jumu‘ah (Friday)',
        titleAr: 'يوم الجمعة المبارك',
        noteEn: 'Recite Surah Al-Kahf, send abundant salawat upon the Prophet ﷺ, and make duaa before Maghrib.',
        noteAr: 'يُستحب قراءة سورة الكهف، والإكثار من الصلاة على النبي ﷺ، وتحري ساعة الاستجابة قبل المغرب.',
      };
    }

    if (hijriDay >= 13 && hijriDay <= 15) {
      return {
        id: 'white-days',
        titleEn: `Ayyam al-Bid (Day ${hijriDay} Hijri)`,
        titleAr: `الأيام البيض (${hijriDay} من الشهر الهجري)`,
        noteEn: 'Sunnah fasting is recommended on the 13th, 14th, and 15th of each lunar month.',
        noteAr: 'يُسنّ صيام الأيام البيض: الثالث عشر والرابع عشر والخامس عشر من كل شهر هجري.',
      };
    }

    if (weekday === 'Mon' || weekday === 'Thu') {
      return {
        id: 'mon-thu',
        titleEn: weekday === 'Mon' ? 'Sunnah Fasting: Monday' : 'Sunnah Fasting: Thursday',
        titleAr: weekday === 'Mon' ? 'سنة الصيام: يوم الاثنين' : 'سنة الصيام: يوم الخميس',
        noteEn: 'The Prophet ﷺ used to fast Mondays and Thursdays, when deeds are presented to Allah.',
        noteAr: 'كان النبي ﷺ يتحرى صيام الاثنين والخميس؛ يومان تُعرض فيهما الأعمال على الله.',
      };
    }

    return null;
  } catch {
    return null;
  }
}

export interface ComputedPrayerDay {
  items: PrayerScheduleItem[];
  nextPrayer: PrayerScheduleItem;
  nextPrayerTime: Date;
  currentPrayerKey: PrayerName | null;
  countdown: string;
  isTomorrowFajr: boolean;
}

const PRAYER_META: Array<{ key: PrayerName; hasAdhan: boolean }> = [
  { key: 'fajr', hasAdhan: true },
  { key: 'sunrise', hasAdhan: false },
  { key: 'dhuhr', hasAdhan: true },
  { key: 'asr', hasAdhan: true },
  { key: 'maghrib', hasAdhan: true },
  { key: 'isha', hasAdhan: true },
];

export function formatCountdown(ms: number): string {
  if (!Number.isFinite(ms) || ms <= 0) return '00:00:00';
  const totalSeconds = Math.floor(ms / 1000);
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function getLocalDateParts(now: Date, timezone: string): { year: number; month: number; day: number } {
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      timeZone: timezone,
    }).formatToParts(now);
    const year = Number(parts.find((p) => p.type === 'year')?.value || now.getFullYear());
    const month = Number(parts.find((p) => p.type === 'month')?.value || now.getMonth() + 1);
    const day = Number(parts.find((p) => p.type === 'day')?.value || now.getDate());
    return { year, month, day };
  } catch {
    return { year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() };
  }
}

export function computePrayerSchedule(
  location: CityLocation,
  method: CalcMethodKey,
  madhab: MadhabKey,
  now: Date,
  lang: AppLanguage = 'en'
): ComputedPrayerDay {
  const coordinates = new Coordinates(location.latitude, location.longitude);
  const params = getCalculationParameters(method, madhab, location.latitude);

  const { year, month, day } = getLocalDateParts(now, location.timezone);
  const todayDate = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
  const tomorrowDate = new Date(Date.UTC(year, month - 1, day + 1, 12, 0, 0));

  const pt = new PrayerTimes(coordinates, todayDate, params);
  const ptTomorrow = new PrayerTimes(coordinates, tomorrowDate, params);

  const timeMap: Record<PrayerName, Date> = {
    fajr: pt.fajr,
    sunrise: pt.sunrise,
    dhuhr: pt.dhuhr,
    asr: pt.asr,
    maghrib: pt.maghrib,
    isha: pt.isha,
  };

  const upcomingPrayer = PRAYER_META.find(
    (p) => p.hasAdhan && timeMap[p.key].getTime() > now.getTime()
  );

  let nextPrayerTime: Date;
  let nextPrayerKey: PrayerName;
  let isTomorrowFajr = false;

  if (upcomingPrayer) {
    nextPrayerKey = upcomingPrayer.key;
    nextPrayerTime = timeMap[upcomingPrayer.key];
  } else {
    nextPrayerKey = 'fajr';
    nextPrayerTime = ptTomorrow.fajr;
    isTomorrowFajr = true;
  }

  let currentPrayerKey: PrayerName | null = null;
  for (const p of PRAYER_META) {
    if (timeMap[p.key].getTime() <= now.getTime()) {
      currentPrayerKey = p.key;
    }
  }

  const items: PrayerScheduleItem[] = PRAYER_META.map((p) => {
    const t = timeMap[p.key];
    return {
      key: p.key,
      label: PRAYER_LABELS[p.key][lang],
      arabicLabel: PRAYER_LABELS[p.key].ar,
      hasAdhan: p.hasAdhan,
      time: t,
      formattedTime: formatTimeInZone(t, location.timezone, lang),
      isNext: Boolean(upcomingPrayer && upcomingPrayer.key === p.key),
      isPassed: t.getTime() < now.getTime(),
    };
  });

  const nextPrayerItem: PrayerScheduleItem = isTomorrowFajr
    ? {
        key: 'fajr',
        label: PRAYER_LABELS.fajr[lang],
        arabicLabel: PRAYER_LABELS.fajr.ar,
        hasAdhan: true,
        time: nextPrayerTime,
        formattedTime: formatTimeInZone(nextPrayerTime, location.timezone, lang),
        isNext: true,
        isPassed: false,
      }
    : items.find((i) => i.key === nextPrayerKey) || items[0];

  return {
    items,
    nextPrayer: nextPrayerItem,
    nextPrayerTime,
    currentPrayerKey,
    countdown: formatCountdown(nextPrayerTime.getTime() - now.getTime()),
    isTomorrowFajr,
  };
}

export function computeQiblaBearing(latitude: number, longitude: number): number {
  const coords = new Coordinates(latitude, longitude);
  const bearing = Qibla(coords);
  return ((bearing % 360) + 360) % 360;
}

export function formatCompassCardinal(degrees: number, lang: AppLanguage = 'en'): string {
  const en = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const ar = ['شمال', 'شمال شمال شرق', 'شمال شرق', 'شرق شمال شرق', 'شرق', 'شرق جنوب شرق', 'جنوب شرق', 'جنوب جنوب شرق', 'جنوب', 'جنوب جنوب غرب', 'جنوب غرب', 'غرب جنوب غرب', 'غرب', 'غرب شمال غرب', 'شمال غرب', 'شمال شمال غرب'];
  const idx = Math.round((((degrees % 360) + 360) % 360) / 22.5) % 16;
  return lang === 'ar' ? ar[idx] : en[idx];
}

export function computeDistanceToKaabaKm(latitude: number, longitude: number): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(KAABA_COORDS.latitude - latitude);
  const dLon = toRad(KAABA_COORDS.longitude - longitude);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(latitude)) *
      Math.cos(toRad(KAABA_COORDS.latitude)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}
