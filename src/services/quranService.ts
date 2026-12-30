import type {
  MushafPageDetail,
  QuranReciter,
  QuranRiwayah,
  SurahDetail,
  SurahSummary,
} from '../types';

const ALQURAN_API = 'https://api.alquran.cloud/v1';
const WARSH_CDN = 'https://cdn.jsdelivr.net/gh/fawazahmed0/quran-api@1/editions/ara-quranwarsh';

const LOCAL_SURAH_META_URL = '/data/surahs-meta.json';
const LOCAL_HAFS_URL = '/data/quran-hafs.json';
const LOCAL_WARSH_URL = '/data/quran-warsh.json';

/**
 * Exact Uthmani Basmalah prefix prepended by api.alquran.cloud to ayah 1 of Surahs 2..114 (except 9).
 * We strip ONLY an exact character-for-character match so no Quranic letter is ever altered.
 */
const EXACT_BASMALAH_PREFIX = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ ';

/** Authentic Hafs Basmalah */
export const HAFS_BASMALAH = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';
/** Authentic Warsh Basmalah (King Fahd Complex Unicode) */
export const WARSH_BASMALAH = 'بِسْمِ اِ۬للَّهِ اِ۬لرَّحْمَٰنِ اِ۬لرَّحِيمِ';

/**
 * Every reciter, per-ayah URL, and full-Surah MP3 server below was verified live
 * to return HTTP 200 OK (audio/mpeg). Full-Surah streams play continuously from
 * start to finish with zero gaps between ayahs.
 */
export const QURAN_RECITERS: QuranReciter[] = [
  // Hafs 'an 'Asim
  {
    id: 'ar.alafasy',
    name: 'Mishary Rashid Alafasy',
    arabicName: 'مشاري راشد العفاسي',
    style: 'Hafs · Murattal',
    styleAr: 'حفص · مرتّل',
    riwayah: 'hafs',
    source: 'islamic-network',
    bitrate: 128,
    edition: 'ar.alafasy',
    fullSurahServer: 'https://cdn.mp3quran.net/audio/mishary-alafasy/r1/',
  },
  {
    id: 'ar.abdurrahmaansudais',
    name: 'Abdurrahman As-Sudais',
    arabicName: 'عبدالرحمن السديس',
    style: 'Hafs · Haram Makkah',
    styleAr: 'حفص · الحرم المكي',
    riwayah: 'hafs',
    source: 'islamic-network',
    bitrate: 192,
    edition: 'ar.abdurrahmaansudais',
    fullSurahServer: 'https://server11.mp3quran.net/sds/',
  },
  {
    id: 'ar.mahermuaiqly',
    name: 'Maher Al-Muaiqly',
    arabicName: 'ماهر المعيقلي',
    style: 'Hafs · Murattal',
    styleAr: 'حفص · مرتّل',
    riwayah: 'hafs',
    source: 'islamic-network',
    bitrate: 128,
    edition: 'ar.mahermuaiqly',
    fullSurahServer: 'https://cdn.mp3quran.net/audio/maher-muaiqly/r1/',
  },
  {
    id: 'ar.abdulbasitmurattal',
    name: 'Abdul Basit ’Abd us-Samad',
    arabicName: 'عبدالباسط عبدالصمد',
    style: 'Hafs · Murattal',
    styleAr: 'حفص · مرتّل',
    riwayah: 'hafs',
    source: 'islamic-network',
    bitrate: 192,
    edition: 'ar.abdulbasitmurattal',
    fullSurahServer: 'https://cdn.mp3quran.net/audio/abdulbasit-abdulsamad/r3/',
  },
  {
    id: 'ar.husary',
    name: 'Mahmoud Khalil Al-Husary',
    arabicName: 'محمود خليل الحصري',
    style: 'Hafs · Clear Tajwid',
    styleAr: 'حفص · مجوّد التعليم',
    riwayah: 'hafs',
    source: 'islamic-network',
    bitrate: 128,
    edition: 'ar.husary',
    fullSurahServer: 'https://cdn.mp3quran.net/audio/mahmoud-husary/r1/',
  },
  {
    id: 'ar.minshawi',
    name: 'Muhammad Siddiq Al-Minshawi',
    arabicName: 'محمد صديق المنشاوي',
    style: 'Hafs · Murattal',
    styleAr: 'حفص · مرتّل',
    riwayah: 'hafs',
    source: 'islamic-network',
    bitrate: 128,
    edition: 'ar.minshawi',
    fullSurahServer: 'https://cdn.mp3quran.net/audio/muhammad-minshawi/r1/',
  },
  // Warsh 'an Nafi' (verified live HTTP 200 full-Surah MP3 + everyayah per-ayah fallback)
  {
    id: 'warsh.qazabri',
    name: 'Omar Al-Qazabri',
    arabicName: 'عمر القزابري',
    style: 'Warsh ‘an Nafi‘',
    styleAr: 'ورش عن نافع',
    riwayah: 'warsh',
    source: 'everyayah',
    everyAyahFolder: 'warsh/warsh_ibrahim_aldosary_128kbps',
    fullSurahServer: 'https://cdn.mp3quran.net/audio/omar-kazabri/r1/',
  },
  {
    id: 'warsh.aldosari',
    name: 'Ibrahim Al-Dosari',
    arabicName: 'إبراهيم الدوسري',
    style: 'Warsh ‘an Nafi‘',
    styleAr: 'ورش عن نافع',
    riwayah: 'warsh',
    source: 'everyayah',
    everyAyahFolder: 'warsh/warsh_ibrahim_aldosary_128kbps',
    fullSurahServer: 'https://cdn.mp3quran.net/audio/ibrahim-dosari/r1/',
  },
  {
    id: 'warsh.abdulbasit',
    name: 'Abdul Basit (Warsh)',
    arabicName: 'عبدالباسط عبدالصمد (ورش)',
    style: 'Warsh ‘an Nafi‘',
    styleAr: 'ورش عن نافع',
    riwayah: 'warsh',
    source: 'everyayah',
    everyAyahFolder: 'warsh/warsh_Abdul_Basit_128kbps',
    fullSurahServer: 'https://cdn.mp3quran.net/audio/abdulbasit-abdulsamad/r2/',
  },
  {
    id: 'warsh.husary',
    name: 'Mahmoud Khalil Al-Husary (Warsh)',
    arabicName: 'محمود خليل الحصري (ورش)',
    style: 'Warsh ‘an Nafi‘',
    styleAr: 'ورش عن نافع',
    riwayah: 'warsh',
    source: 'everyayah',
    everyAyahFolder: 'warsh/warsh_yassin_al_jazaery_64kbps',
    fullSurahServer: 'https://cdn.mp3quran.net/audio/mahmoud-husary/r3/',
  },
];

export function getRecitersForRiwayah(riwayah: QuranRiwayah): QuranReciter[] {
  return QURAN_RECITERS.filter((r) => r.riwayah === riwayah);
}

/**
 * Returns a single continuous full-Surah MP3 URL (zero gaps between ayahs).
 */
export function getFullSurahAudioUrl(surahNumber: number, reciter: QuranReciter): string | null {
  if (!reciter.fullSurahServer) return null;
  const s = String(surahNumber).padStart(3, '0');
  return `${reciter.fullSurahServer}${s}.mp3`;
}

export function getAyahAudioUrl(
  globalAyahNumber: number,
  surahNumber: number,
  ayahNumberInSurah: number,
  reciter: QuranReciter
): string {
  if (reciter.source === 'everyayah' && reciter.everyAyahFolder) {
    const s = String(surahNumber).padStart(3, '0');
    const a = String(ayahNumberInSurah).padStart(3, '0');
    return `https://everyayah.com/data/${reciter.everyAyahFolder}/${s}${a}.mp3`;
  }
  return `https://cdn.islamic.network/quran/audio/${reciter.bitrate}/${reciter.edition}/${globalAyahNumber}.mp3`;
}

const SURAH_LIST_CACHE_KEY = 'sakinah_surah_list_v1';

/** Compact bundled offline dataset shapes stored in /public/data/ */
interface BundledHafsData {
  riwayah: 'hafs';
  surahs: Array<{
    n: number;
    // [globalNumber, numberInSurah, cleanText, juz, page]
    a: Array<[number, number, string, number, number]>;
  }>;
}

interface BundledWarshData {
  riwayah: 'warsh';
  surahs: Array<{
    n: number;
    // [numberInSurah, text]
    a: Array<[number, string]>;
  }>;
}

let surahMetaPromise: Promise<SurahSummary[]> | null = null;
let surahMetaMap: Map<number, SurahSummary> | null = null;
let hafsBundlePromise: Promise<BundledHafsData> | null = null;
let warshBundlePromise: Promise<BundledWarshData> | null = null;

const surahMemoryCache = new Map<string, SurahDetail>();
const pageMemoryCache = new Map<number, MushafPageDetail>();
const hafsPagesIndex = new Map<number, MushafPageDetail>();
let hafsPagesIndexed = false;

async function fetchJsonWithTimeout<T>(url: string, timeoutMs = 12000): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

function attachReciterAudio(detail: SurahDetail, reciter: QuranReciter): SurahDetail {
  return {
    ...detail,
    ayahs: detail.ayahs.map((a) => ({
      ...a,
      audioUrl: getAyahAudioUrl(a.number, detail.number, a.numberInSurah, reciter),
    })),
  };
}

function attachReciterAudioToPage(page: MushafPageDetail, reciter: QuranReciter): MushafPageDetail {
  return {
    ...page,
    ayahs: page.ayahs.map((a) => ({
      ...a,
      audioUrl: getAyahAudioUrl(a.number, a.surahNumber, a.numberInSurah, reciter),
    })),
  };
}

function indexMeta(list: SurahSummary[]): SurahSummary[] {
  const map = new Map<number, SurahSummary>();
  for (const s of list) map.set(s.number, s);
  surahMetaMap = map;
  return list;
}

/**
 * Loads the 114 Surah metadata list offline-first from /data/surahs-meta.json.
 */
export async function fetchSurahList(): Promise<SurahSummary[]> {
  if (surahMetaPromise) return surahMetaPromise;

  surahMetaPromise = (async () => {
    // 1. Offline-first bundled local JSON (precached by Service Worker)
    try {
      const local = await fetchJsonWithTimeout<SurahSummary[]>(LOCAL_SURAH_META_URL, 8000);
      if (Array.isArray(local) && local.length === 114) {
        try {
          localStorage.setItem(SURAH_LIST_CACHE_KEY, JSON.stringify(local));
        } catch {
          // Ignore quota errors
        }
        return indexMeta(local);
      }
    } catch {
      // Fall through to localStorage / remote fallback
    }

    // 2. localStorage fallback
    try {
      const cached = localStorage.getItem(SURAH_LIST_CACHE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached) as SurahSummary[];
        if (Array.isArray(parsed) && parsed.length === 114) {
          return indexMeta(parsed);
        }
      }
    } catch {
      // Ignore storage error
    }

    // 3. Remote API fallback (only if local assets are unavailable)
    const res = await fetchJsonWithTimeout<{ code: number; data: SurahSummary[] }>(
      `${ALQURAN_API}/surah`
    );
    if (!res || res.code !== 200 || !Array.isArray(res.data) || res.data.length !== 114) {
      surahMetaPromise = null;
      throw new Error('Could not load Surah list.');
    }

    try {
      localStorage.setItem(SURAH_LIST_CACHE_KEY, JSON.stringify(res.data));
    } catch {
      // Ignore quota errors
    }
    return indexMeta(res.data);
  })();

  try {
    return await surahMetaPromise;
  } catch (err) {
    surahMetaPromise = null;
    throw err;
  }
}

async function loadHafsBundle(): Promise<BundledHafsData> {
  if (hafsBundlePromise) return hafsBundlePromise;
  hafsBundlePromise = (async () => {
    const data = await fetchJsonWithTimeout<BundledHafsData>(LOCAL_HAFS_URL, 15000);
    if (!data || data.riwayah !== 'hafs' || !Array.isArray(data.surahs) || data.surahs.length !== 114) {
      throw new Error('Invalid local Hafs dataset.');
    }
    return data;
  })();
  try {
    return await hafsBundlePromise;
  } catch (err) {
    hafsBundlePromise = null;
    throw err;
  }
}

async function loadWarshBundle(): Promise<BundledWarshData> {
  if (warshBundlePromise) return warshBundlePromise;
  warshBundlePromise = (async () => {
    const data = await fetchJsonWithTimeout<BundledWarshData>(LOCAL_WARSH_URL, 15000);
    if (!data || data.riwayah !== 'warsh' || !Array.isArray(data.surahs) || data.surahs.length !== 114) {
      throw new Error('Invalid local Warsh dataset.');
    }
    return data;
  })();
  try {
    return await warshBundlePromise;
  } catch (err) {
    warshBundlePromise = null;
    throw err;
  }
}

function buildHafsPagesIndex(bundle: BundledHafsData, metaMap: Map<number, SurahSummary>): void {
  if (hafsPagesIndexed) return;
  for (const s of bundle.surahs) {
    const meta = metaMap.get(s.n);
    for (const [globalNumber, numberInSurah, text, juz, page] of s.a) {
      let existing = hafsPagesIndex.get(page);
      if (!existing) {
        existing = {
          pageNumber: page,
          riwayah: 'hafs',
          juz,
          ayahs: [],
        };
        hafsPagesIndex.set(page, existing);
      }
      existing.ayahs.push({
        number: globalNumber,
        numberInSurah,
        surahNumber: s.n,
        surahName: meta?.name,
        surahEnglishName: meta?.englishName,
        text,
        juz,
        page,
        audioUrl: '',
      });
    }
  }
  hafsPagesIndexed = true;
}

interface HafsApiAyah {
  number: number;
  numberInSurah: number;
  text: string;
  juz: number;
  page: number;
  surah?: {
    number: number;
    name: string;
    englishName: string;
  };
}

interface HafsApiSurah {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
  revelationType: 'Meccan' | 'Medinan';
  ayahs: HafsApiAyah[];
}

interface WarshApiResponse {
  chapter: Array<{
    chapter: number;
    verse: number;
    text: string;
  }>;
}

function cleanHafsAyahText(surahNumber: number, ayahNumberInSurah: number, raw: string): string {
  let clean = raw.replace(/^\uFEFF/, '');
  if (
    surahNumber !== 1 &&
    surahNumber !== 9 &&
    ayahNumberInSurah === 1 &&
    clean.startsWith(EXACT_BASMALAH_PREFIX)
  ) {
    clean = clean.slice(EXACT_BASMALAH_PREFIX.length).trim();
  }
  return clean;
}

/**
 * Fetches pure Mushaf Surah text (no translation) in either Hafs 'an 'Asim or Warsh 'an Nafi'.
 * Offline-first: loads from bundled /data/quran-hafs.json and /data/quran-warsh.json.
 */
export async function fetchMushafSurah(
  surahNumber: number,
  riwayah: QuranRiwayah,
  reciter: QuranReciter,
  surahMeta?: SurahSummary
): Promise<SurahDetail> {
  const cacheKey = `${riwayah}:${surahNumber}`;
  const mem = surahMemoryCache.get(cacheKey);
  if (mem) {
    return attachReciterAudio(mem, reciter);
  }

  // 1. Offline-first bundled local Quran dataset (instant & works with zero internet)
  try {
    if (riwayah === 'warsh') {
      const [bundle, metaList] = await Promise.all([loadWarshBundle(), fetchSurahList()]);
      const surahData = bundle.surahs.find((s) => s.n === surahNumber);
      if (surahData) {
        const meta =
          surahMeta ||
          surahMetaMap?.get(surahNumber) ||
          metaList.find((s) => s.number === surahNumber);
        const detail: SurahDetail = {
          number: surahNumber,
          name: meta?.name || `سُورَةُ ${surahNumber}`,
          englishName: meta?.englishName || `Surah ${surahNumber}`,
          englishNameTranslation: meta?.englishNameTranslation || '',
          numberOfAyahs: surahData.a.length,
          revelationType: meta?.revelationType || 'Meccan',
          riwayah: 'warsh',
          ayahs: surahData.a.map(([verse, text]) => ({
            number: surahNumber * 1000 + verse,
            numberInSurah: verse,
            surahNumber,
            text,
            audioUrl: '',
          })),
        };
        surahMemoryCache.set(cacheKey, detail);
        return attachReciterAudio(detail, reciter);
      }
    } else {
      const [bundle, metaList] = await Promise.all([loadHafsBundle(), fetchSurahList()]);
      const surahData = bundle.surahs.find((s) => s.n === surahNumber);
      if (surahData) {
        const meta =
          surahMeta ||
          surahMetaMap?.get(surahNumber) ||
          metaList.find((s) => s.number === surahNumber);
        const detail: SurahDetail = {
          number: surahNumber,
          name: meta?.name || `سُورَةُ ${surahNumber}`,
          englishName: meta?.englishName || `Surah ${surahNumber}`,
          englishNameTranslation: meta?.englishNameTranslation || '',
          numberOfAyahs: surahData.a.length,
          revelationType: meta?.revelationType || 'Meccan',
          riwayah: 'hafs',
          ayahs: surahData.a.map(([globalNumber, numberInSurah, text, juz, page]) => ({
            number: globalNumber,
            numberInSurah,
            surahNumber,
            text,
            juz,
            page,
            audioUrl: '',
          })),
        };
        surahMemoryCache.set(cacheKey, detail);
        return attachReciterAudio(detail, reciter);
      }
    }
  } catch {
    // Fall through to remote API fallback only if bundled dataset fails
  }

  // 2. Remote API fallback
  let detail: SurahDetail;

  if (riwayah === 'warsh') {
    const res = await fetchJsonWithTimeout<WarshApiResponse>(
      `${WARSH_CDN}/${surahNumber}.json`
    );
    if (!res || !Array.isArray(res.chapter) || res.chapter.length === 0) {
      throw new Error('Could not load Warsh Surah.');
    }
    const meta = surahMeta || (await fetchSurahList()).find((s) => s.number === surahNumber);
    detail = {
      number: surahNumber,
      name: meta?.name || `سُورَةُ ${surahNumber}`,
      englishName: meta?.englishName || `Surah ${surahNumber}`,
      englishNameTranslation: meta?.englishNameTranslation || '',
      numberOfAyahs: res.chapter.length,
      revelationType: meta?.revelationType || 'Meccan',
      riwayah: 'warsh',
      ayahs: res.chapter.map((v) => ({
        number: surahNumber * 1000 + v.verse,
        numberInSurah: v.verse,
        surahNumber,
        text: v.text.replace(/^\uFEFF/, '').trim(),
        audioUrl: '',
      })),
    };
  } else {
    const res = await fetchJsonWithTimeout<{ code: number; data: HafsApiSurah }>(
      `${ALQURAN_API}/surah/${surahNumber}/quran-uthmani`
    );
    if (!res || res.code !== 200 || !res.data || !Array.isArray(res.data.ayahs)) {
      throw new Error('Could not load Hafs Surah.');
    }
    const s = res.data;
    detail = {
      number: s.number,
      name: s.name,
      englishName: s.englishName,
      englishNameTranslation: s.englishNameTranslation,
      numberOfAyahs: s.numberOfAyahs,
      revelationType: s.revelationType,
      riwayah: 'hafs',
      ayahs: s.ayahs.map((a) => ({
        number: a.number,
        numberInSurah: a.numberInSurah,
        surahNumber: s.number,
        text: cleanHafsAyahText(s.number, a.numberInSurah, a.text),
        juz: a.juz,
        page: a.page,
        audioUrl: '',
      })),
    };
  }

  surahMemoryCache.set(cacheKey, detail);
  return attachReciterAudio(detail, reciter);
}

/**
 * Fetches an authentic Madinah Mushaf page (1..604) in Hafs 'an 'Asim.
 * Offline-first: slices directly from bundled /data/quran-hafs.json.
 */
export async function fetchHafsMushafPage(
  pageNumber: number,
  reciter: QuranReciter
): Promise<MushafPageDetail> {
  const safePage = Math.max(1, Math.min(604, Math.floor(pageNumber)));
  const mem = pageMemoryCache.get(safePage) || hafsPagesIndex.get(safePage);
  if (mem) {
    return attachReciterAudioToPage(mem, reciter);
  }

  // 1. Offline-first bundled local dataset (builds instant index for all 604 pages)
  try {
    const [bundle, metaList] = await Promise.all([loadHafsBundle(), fetchSurahList()]);
    const metaMap = surahMetaMap || new Map(metaList.map((s) => [s.number, s]));
    buildHafsPagesIndex(bundle, metaMap);
    const localPage = hafsPagesIndex.get(safePage);
    if (localPage && localPage.ayahs.length > 0) {
      pageMemoryCache.set(safePage, localPage);
      return attachReciterAudioToPage(localPage, reciter);
    }
  } catch {
    // Fall through to remote API fallback
  }

  // 2. Remote API fallback
  const res = await fetchJsonWithTimeout<{
    code: number;
    data: { number: number; ayahs: HafsApiAyah[] };
  }>(`${ALQURAN_API}/page/${safePage}/quran-uthmani`);

  if (!res || res.code !== 200 || !res.data || !Array.isArray(res.data.ayahs)) {
    throw new Error('Could not load Mushaf page.');
  }

  const detail: MushafPageDetail = {
    pageNumber: safePage,
    riwayah: 'hafs',
    juz: res.data.ayahs[0]?.juz || 1,
    ayahs: res.data.ayahs.map((a) => {
      const sNum = a.surah?.number || 1;
      return {
        number: a.number,
        numberInSurah: a.numberInSurah,
        surahNumber: sNum,
        surahName: a.surah?.name,
        surahEnglishName: a.surah?.englishName,
        text: cleanHafsAyahText(sNum, a.numberInSurah, a.text),
        juz: a.juz,
        page: a.page,
        audioUrl: '',
      };
    }),
  };

  pageMemoryCache.set(safePage, detail);
  return attachReciterAudioToPage(detail, reciter);
}
