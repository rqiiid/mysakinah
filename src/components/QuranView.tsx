import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Eye,
  Loader2,
  Pause,
  Play,
  RefreshCw,
  Search,
  Volume2,
  X,
} from 'lucide-react';
import { toEasternArabicDigits, UI_TEXT } from '../data/i18n';
import {
  fetchHafsMushafPage,
  fetchMushafSurah,
  fetchSurahList,
  getAyahAudioUrl,
  getRecitersForRiwayah,
  HAFS_BASMALAH,
  WARSH_BASMALAH,
} from '../services/quranService';
import type {
  AppLanguage,
  AudioTrack,
  AyahItem,
  LastReadState,
  MushafPageDetail,
  QuranBookmark,
  QuranReciter,
  QuranRiwayah,
  SurahDetail,
  SurahSummary,
} from '../types';

interface QuranViewProps {
  lang: AppLanguage;
  riwayah: QuranRiwayah;
  reciter: QuranReciter;
  bookmarks: QuranBookmark[];
  lastRead: LastReadState | null;
  currentTrack: AudioTrack | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  onSeekAudio: (seconds: number) => void;
  onChangeRiwayah: (r: QuranRiwayah) => void;
  onChangeReciter: (r: QuranReciter) => void;
  onToggleBookmark: (b: QuranBookmark) => void;
  onUpdateLastRead: (lr: LastReadState) => void;
  onPlayAyahList: (ayahs: AyahItem[], startIndex: number, meta: { surahName: string; surahArabicName?: string; riwayah: QuranRiwayah }) => void;
  onPlayFullSurah: (surahNumber: number, allSurahs: SurahSummary[], riwayah: QuranRiwayah) => void;
  onTogglePlayPause: () => void;
}

type MushafThemeKey = 'classic' | 'sepia' | 'comfort' | 'night';

const MUSHAF_THEMES: Array<{
  key: MushafThemeKey;
  labelEn: string;
  labelAr: string;
  swatch: string;
  className: string;
}> = [
  { key: 'classic', labelEn: 'Classic', labelAr: 'كلاسيكي', swatch: '#fcfaf2', className: '' },
  { key: 'sepia', labelEn: 'Eye-Care', labelAr: 'مريح للعين', swatch: '#f4e8ce', className: 'mushaf-theme-sepia' },
  { key: 'comfort', labelEn: 'Easy Read', labelAr: 'قراءة واضحة', swatch: '#fffef8', className: 'mushaf-theme-comfort' },
  { key: 'night', labelEn: 'Night', labelAr: 'ليلي هادئ', swatch: '#121a16', className: 'mushaf-theme-night' },
];

const FONT_SIZES = [
  { key: 'sm', label: 'A−', className: 'text-[26px] md:text-[30px]' },
  { key: 'md', label: 'A', className: 'text-[31px] md:text-[36px]' },
  { key: 'lg', label: 'A+', className: 'text-[36px] md:text-[42px]' },
  { key: 'xl', label: 'A++', className: 'text-[42px] md:text-[48px]' },
  { key: 'xxl', label: 'A+++', className: 'text-[48px] md:text-[56px]' },
] as const;

type FontSizeKey = (typeof FONT_SIZES)[number]['key'];

function formatSyncTime(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return '0:00';
  const total = Math.floor(sec);
  const mins = Math.floor(total / 60);
  const rem = total % 60;
  return `${mins}:${String(rem).padStart(2, '0')}`;
}

export function QuranView({
  lang,
  riwayah,
  reciter,
  bookmarks,
  lastRead,
  currentTrack,
  isPlaying,
  currentTime,
  duration,
  onSeekAudio,
  onChangeRiwayah,
  onChangeReciter,
  onToggleBookmark,
  onUpdateLastRead,
  onPlayAyahList,
  onPlayFullSurah,
  onTogglePlayPause,
}: QuranViewProps) {
  const t = UI_TEXT[lang];
  const isAr = lang === 'ar';
  const BackIcon = isAr ? ArrowRight : ArrowLeft;

  const [surahs, setSurahs] = useState<SurahSummary[]>([]);
  const [listLoading, setListLoading] = useState(true);
  const [listError, setListError] = useState<string | null>(null);

  const [browseMode, setBrowseMode] = useState<'surah' | 'page'>('surah');
  const [selectedSurahNum, setSelectedSurahNum] = useState<number | null>(null);
  const [selectedPageNum, setSelectedPageNum] = useState<number>(1);
  const [pageJumpInput, setPageJumpInput] = useState<string>('1');

  const [surahDetail, setSurahDetail] = useState<SurahDetail | null>(null);
  const [pageDetail, setPageDetail] = useState<MushafPageDetail | null>(null);
  const [readerLoading, setReaderLoading] = useState(false);
  const [readerError, setReaderError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [revFilter, setRevFilter] = useState<'all' | 'Meccan' | 'Medinan' | 'bookmarks'>('all');
  const [fontSize, setFontSize] = useState<FontSizeKey>('md');
  const [mushafTheme, setMushafTheme] = useState<MushafThemeKey>(() => {
    try {
      const saved = localStorage.getItem('sakinah_mushaf_theme_v1');
      if (saved === 'classic' || saved === 'sepia' || saved === 'comfort' || saved === 'night') {
        return saved;
      }
    } catch {
      // Ignore storage errors
    }
    return 'classic';
  });
  const [autoSyncScroll, setAutoSyncScroll] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('sakinah_mushaf_sync_v1');
      if (saved === 'false') return false;
    } catch {
      // Ignore
    }
    return true;
  });

  useEffect(() => {
    try {
      localStorage.setItem('sakinah_mushaf_theme_v1', mushafTheme);
    } catch {
      // Ignore
    }
  }, [mushafTheme]);

  useEffect(() => {
    try {
      localStorage.setItem('sakinah_mushaf_sync_v1', String(autoSyncScroll));
    } catch {
      // Ignore
    }
  }, [autoSyncScroll]);

  // Quiet inline action bar when tapping any verse in the pure Mushaf
  const [activeAyah, setActiveAyah] = useState<AyahItem | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const pendingScrollRef = useRef<string | null>(null);
  const lastAutoScrolledRef = useRef<string>('');
  const lastTrackedSurahRef = useRef<number | null>(null);

  const riwayahReciters = useMemo(() => getRecitersForRiwayah(riwayah), [riwayah]);
  const basmalah = riwayah === 'warsh' ? WARSH_BASMALAH : HAFS_BASMALAH;
  const quranFontClass = riwayah === 'warsh' ? 'font-quran-warsh' : 'font-quran-hafs';
  const activeFontClass = FONT_SIZES.find((f) => f.key === fontSize)?.className || FONT_SIZES[1].className;
  const activeThemeClass = MUSHAF_THEMES.find((m) => m.key === mushafTheme)?.className || '';

  const loadList = async () => {
    setListLoading(true);
    setListError(null);
    try {
      const data = await fetchSurahList();
      setSurahs(data);
    } catch {
      setListError(t.listError);
    } finally {
      setListLoading(false);
    }
  };

  useEffect(() => {
    loadList();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openSurah = async (num: number, targetRiwayah: QuranRiwayah = riwayah, scrollToAyah?: number) => {
    setBrowseMode('surah');
    setSelectedSurahNum(num);
    setPageDetail(null);
    setActiveAyah(null);
    setReaderLoading(true);
    setReaderError(null);
    pendingScrollRef.current = scrollToAyah ? `mushaf-v-${num}-${scrollToAyah}` : null;
    try {
      const meta = surahs.find((s) => s.number === num);
      const activeRec = getRecitersForRiwayah(targetRiwayah).find((r) => r.id === reciter.id)
        || getRecitersForRiwayah(targetRiwayah)[0];
      const detail = await fetchMushafSurah(num, targetRiwayah, activeRec, meta);
      setSurahDetail(detail);
      onUpdateLastRead({
        surahNumber: detail.number,
        surahName: detail.englishName,
        surahArabicName: detail.name,
        ayahNumberInSurah: scrollToAyah || 1,
        riwayah: targetRiwayah,
        updatedAt: Date.now(),
      });
    } catch {
      setReaderError(t.surahLoadError);
      setSurahDetail(null);
    } finally {
      setReaderLoading(false);
    }
  };

  const openPage = async (pageNum: number) => {
    const safePage = Math.max(1, Math.min(604, Math.floor(pageNum)));
    setBrowseMode('page');
    setSelectedSurahNum(null);
    setSurahDetail(null);
    setSelectedPageNum(safePage);
    setPageJumpInput(String(safePage));
    setActiveAyah(null);
    setReaderLoading(true);
    setReaderError(null);
    try {
      const activeRec = getRecitersForRiwayah('hafs').find((r) => r.id === reciter.id)
        || getRecitersForRiwayah('hafs')[0];
      const detail = await fetchHafsMushafPage(safePage, activeRec);
      setPageDetail(detail);
      const first = detail.ayahs[0];
      if (first) {
        onUpdateLastRead({
          surahNumber: first.surahNumber,
          surahName: first.surahEnglishName || `Surah ${first.surahNumber}`,
          surahArabicName: first.surahName,
          ayahNumberInSurah: first.numberInSurah,
          pageNumber: safePage,
          riwayah: 'hafs',
          updatedAt: Date.now(),
        });
      }
    } catch {
      setReaderError(t.pageLoadError);
      setPageDetail(null);
    } finally {
      setReaderLoading(false);
    }
  };

  // Switch riwayah cleanly while reading
  const handleSwitchRiwayah = (next: QuranRiwayah) => {
    if (next === riwayah) return;
    onChangeRiwayah(next);
    if (next === 'warsh' && browseMode === 'page') {
      // Warsh text edition is Surah-structured; seamlessly switch to the current Surah in Warsh!
      const sNum = pageDetail?.ayahs[0]?.surahNumber || 1;
      void openSurah(sNum, 'warsh');
    } else if (selectedSurahNum !== null) {
      void openSurah(selectedSurahNum, next);
    }
  };

  // Update audio URLs when reciter changes without re-fetching text
  useEffect(() => {
    setSurahDetail((prev) =>
      prev
        ? {
            ...prev,
            ayahs: prev.ayahs.map((a) => ({
              ...a,
              audioUrl: getAyahAudioUrl(a.number, a.surahNumber, a.numberInSurah, reciter),
            })),
          }
        : prev
    );
    setPageDetail((prev) =>
      prev
        ? {
            ...prev,
            ayahs: prev.ayahs.map((a) => ({
              ...a,
              audioUrl: getAyahAudioUrl(a.number, a.surahNumber, a.numberInSurah, reciter),
            })),
          }
        : prev
    );
  }, [reciter]);

  useEffect(() => {
    if (!surahDetail || !pendingScrollRef.current) return;
    const id = pendingScrollRef.current;
    pendingScrollRef.current = null;
    setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 100);
  }, [surahDetail]);

  // Weighted character-length map so full-Surah MP3 syncs smoothly with every ayah
  const ayahTimingRanges = useMemo(() => {
    if (!surahDetail || surahDetail.ayahs.length === 0) return [];
    const weights = surahDetail.ayahs.map((a) => Math.max(8, a.text.length) + 10);
    const total = weights.reduce((acc, w) => acc + w, 0);
    let running = 0;
    return surahDetail.ayahs.map((a, idx) => {
      const start = running / total;
      running += weights[idx];
      const end = running / total;
      return { surahNumber: a.surahNumber, ayahNumber: a.numberInSurah, start, end };
    });
  }, [surahDetail]);

  const isPlayingCurrentSurahAudio =
    currentTrack?.kind === 'quran' &&
    browseMode === 'surah' &&
    surahDetail !== null &&
    currentTrack.surahNumber === surahDetail.number;

  const isFullSurahTrack = Boolean(
    currentTrack?.kind === 'quran' && currentTrack.id.startsWith('full-surah-')
  );

  // Determine the currently active synced verse (exact for per-ayah, guided for full-Surah MP3)
  const syncedVerse = useMemo<{ surahNumber: number; ayahNumber: number; mode: 'exact' | 'guided' } | null>(() => {
    if (!currentTrack || currentTrack.kind !== 'quran') return null;
    if (currentTrack.ayahNumberInSurah && currentTrack.surahNumber) {
      return {
        surahNumber: currentTrack.surahNumber,
        ayahNumber: currentTrack.ayahNumberInSurah,
        mode: 'exact',
      };
    }
    if (
      isFullSurahTrack &&
      isPlayingCurrentSurahAudio &&
      duration > 0 &&
      ayahTimingRanges.length > 0
    ) {
      const ratio = Math.max(0, Math.min(0.9999, currentTime / duration));
      const match =
        ayahTimingRanges.find((r) => ratio >= r.start && ratio < r.end) ||
        ayahTimingRanges[ayahTimingRanges.length - 1];
      return {
        surahNumber: match.surahNumber,
        ayahNumber: match.ayahNumber,
        mode: 'guided',
      };
    }
    return null;
  }, [currentTrack, isFullSurahTrack, isPlayingCurrentSurahAudio, duration, currentTime, ayahTimingRanges]);

  // Smoothly auto-scroll Mushaf to follow the active synced verse
  useEffect(() => {
    if (!autoSyncScroll || !isPlaying || !syncedVerse) return;
    const key = `${syncedVerse.surahNumber}-${syncedVerse.ayahNumber}`;
    if (lastAutoScrolledRef.current === key) return;
    lastAutoScrolledRef.current = key;
    const el = document.getElementById(`mushaf-v-${key}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [autoSyncScroll, isPlaying, syncedVerse]);

  // Auto-open the next Surah when continuous audio queue advances to a new Surah
  useEffect(() => {
    if (!currentTrack || currentTrack.kind !== 'quran' || !currentTrack.surahNumber) {
      lastTrackedSurahRef.current = null;
      return;
    }
    const prev = lastTrackedSurahRef.current;
    lastTrackedSurahRef.current = currentTrack.surahNumber;
    if (
      autoSyncScroll &&
      prev !== null &&
      prev !== currentTrack.surahNumber &&
      selectedSurahNum === prev
    ) {
      void openSurah(currentTrack.surahNumber, riwayah);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentTrack?.surahNumber, currentTrack?.kind, autoSyncScroll]);

  const filteredSurahs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return surahs.filter((s) => {
      if (revFilter === 'Meccan' && s.revelationType !== 'Meccan') return false;
      if (revFilter === 'Medinan' && s.revelationType !== 'Medinan') return false;
      if (!q) return true;
      return (
        String(s.number) === q ||
        s.englishName.toLowerCase().includes(q) ||
        s.englishNameTranslation.toLowerCase().includes(q) ||
        s.name.includes(q)
      );
    });
  }, [surahs, searchQuery, revFilter]);

  const isBookmarked = (surahNum: number, ayahNum: number, r: QuranRiwayah) =>
    bookmarks.some(
      (b) => b.surahNumber === surahNum && b.ayahNumberInSurah === ayahNum && b.riwayah === r
    );

  const handleCopyVerse = async (ayah: AyahItem) => {
    const surahLabel =
      surahs.find((s) => s.number === ayah.surahNumber)?.[isAr ? 'name' : 'englishName'] ||
      `${ayah.surahNumber}`;
    const text = `${ayah.text} ﴿${toEasternArabicDigits(ayah.numberInSurah)}﴾\n— ${surahLabel} (${ayah.surahNumber}:${ayah.numberInSurah}) · ${riwayah === 'warsh' ? t.riwayahWarshFull : t.riwayahHafsFull}`;
    try {
      await navigator.clipboard.writeText(text);
      const key = `${ayah.surahNumber}:${ayah.numberInSurah}`;
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((c) => (c === key ? null : c)), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  const renderMushafHeaderBanner = (nameArabic: string, subtitle: string) => (
    <div className="my-5 first:mt-0 rounded-xl border border-[var(--border-mushaf)] bg-[var(--bg-accent-soft)]/70 px-4 py-3 text-center">
      <p className="font-arabic text-2xl md:text-3xl font-bold text-[var(--accent)] leading-snug" dir="rtl" lang="ar">
        {nameArabic}
      </p>
      {subtitle && (
        <p className="text-[11px] text-[var(--text-muted)] mt-0.5">{subtitle}</p>
      )}
    </div>
  );

  const renderPureMushafFlow = (
    ayahs: AyahItem[],
    isPageMode: boolean,
    pageMeta?: { pageNumber: number; juz: number }
  ) => {
    const blocks: Array<{ type: 'surah-header'; surahNumber: number; nameArabic: string; englishName: string } | { type: 'verses'; items: AyahItem[]; startIndex: number }> = [];

    if (isPageMode) {
      let currentGroup: AyahItem[] = [];
      let groupStart = 0;
      ayahs.forEach((a, idx) => {
        if (a.numberInSurah === 1) {
          if (currentGroup.length > 0) {
            blocks.push({ type: 'verses', items: currentGroup, startIndex: groupStart });
            currentGroup = [];
          }
          blocks.push({
            type: 'surah-header',
            surahNumber: a.surahNumber,
            nameArabic: a.surahName || `سورة ${a.surahNumber}`,
            englishName: a.surahEnglishName || `Surah ${a.surahNumber}`,
          });
          groupStart = idx;
        }
        currentGroup.push(a);
      });
      if (currentGroup.length > 0) {
        blocks.push({ type: 'verses', items: currentGroup, startIndex: groupStart });
      }
    } else {
      blocks.push({ type: 'verses', items: ayahs, startIndex: 0 });
    }

    return (
      <div className={`mushaf-frame ${activeThemeClass} rounded-2xl px-5 py-7 sm:px-8 sm:py-9 md:px-14 md:py-12 space-y-6 transition-colors duration-200`}>
        {/* Live Mushaf Audio Sync Bar when reading the active Surah */}
        {!isPageMode && isPlayingCurrentSurahAudio && currentTrack && (
          <div className="rounded-xl bg-[var(--bg-accent-soft)] border border-[var(--accent)]/25 px-3.5 py-2.5 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onTogglePlayPause}
              aria-label={isPlaying ? t.pauseRecitation : t.playSurah}
              className="w-9 h-9 rounded-lg bg-[var(--accent)] text-white flex items-center justify-center shrink-0 cursor-pointer"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>

            <div className="flex-1 min-w-[140px] space-y-1">
              <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-[var(--accent)]">
                <span className="truncate">
                  {syncedVerse
                    ? isAr
                      ? `متزامن مع الآية ${toEasternArabicDigits(syncedVerse.ayahNumber)}${syncedVerse.mode === 'guided' ? ' (تقريبي)' : ''}`
                      : `Synced · Ayah ${syncedVerse.ayahNumber}${syncedVerse.mode === 'guided' ? ' (guided)' : ''}`
                    : isAr
                    ? 'جاري مزامنة السورة…'
                    : 'Syncing Surah…'}
                </span>
                <span className="tabular-nums shrink-0 text-[var(--text-secondary)]" dir="ltr">
                  {formatSyncTime(currentTime)} / {formatSyncTime(duration)}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={Math.max(1, duration || 1)}
                step={0.5}
                value={Math.min(currentTime, duration || 1)}
                onChange={(e) => onSeekAudio(Number(e.target.value))}
                aria-label="Seek Surah audio"
                className="w-full h-1.5 accent-[var(--accent)] cursor-pointer"
              />
            </div>

            <button
              type="button"
              onClick={() => setAutoSyncScroll((prev) => !prev)}
              className={`px-3 py-1.5 min-h-[34px] rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                autoSyncScroll
                  ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                  : 'bg-[var(--bg-mushaf)] text-[var(--text-secondary)] border-[var(--border-mushaf)]/60'
              }`}
            >
              {isAr
                ? autoSyncScroll ? 'تتبّع تلقائي' : 'التتبّع متوقف'
                : autoSyncScroll ? 'Auto-Follow' : 'Follow Off'}
            </button>
          </div>
        )}

        {/* Top running line like a real Mushaf */}
        <div className="flex items-center justify-between gap-4 text-xs text-[var(--brass)] font-medium border-b border-[var(--border-mushaf)]/40 pb-3">
          <span>
            {riwayah === 'warsh' ? t.riwayahWarshFull : t.riwayahHafsFull}
          </span>
          {pageMeta ? (
            <span className="tabular-nums">
              {t.juzLabel} {isAr ? toEasternArabicDigits(pageMeta.juz) : pageMeta.juz} · {t.pageLabel}{' '}
              {isAr ? toEasternArabicDigits(pageMeta.pageNumber) : pageMeta.pageNumber}
            </span>
          ) : surahDetail ? (
            <span className="tabular-nums">
              {isAr
                ? `${toEasternArabicDigits(surahDetail.numberOfAyahs)} آية · ${surahDetail.revelationType === 'Meccan' ? t.meccan : t.medinan}`
                : `${surahDetail.numberOfAyahs} ${t.ayahsLabel} · ${surahDetail.revelationType === 'Meccan' ? t.meccan : t.medinan}`}
            </span>
          ) : null}
        </div>

        {/* Single-Surah Ornate Banner & Basmalah */}
        {!isPageMode && surahDetail && (
          <>
            {renderMushafHeaderBanner(
              surahDetail.name,
              isAr
                ? `${surahDetail.revelationType === 'Meccan' ? t.meccan : t.medinan} · ${toEasternArabicDigits(surahDetail.numberOfAyahs)} آية`
                : `Surah ${surahDetail.number}: ${surahDetail.englishName} · ${surahDetail.numberOfAyahs} ${t.ayahsLabel}`
            )}
            {/* Surah 1 already has Basmalah as ayah 1; Surah 9 (At-Tawbah) MUST NEVER have Basmalah! */}
            {surahDetail.number !== 1 && surahDetail.number !== 9 && (
              <p
                className={`${quranFontClass} text-3xl md:text-4xl text-center text-[var(--text-primary)] py-2`}
                dir="rtl"
                lang="ar"
              >
                {basmalah}
              </p>
            )}
          </>
        )}

        {/* Flowing Continuous Mushaf Script — ZERO translation clutter */}
        <div className="space-y-6">
          {blocks.map((block, bIdx) => {
            if (block.type === 'surah-header') {
              return (
                <div key={`sh-${block.surahNumber}-${bIdx}`}>
                  {renderMushafHeaderBanner(
                    block.nameArabic,
                    isAr ? '' : `Surah ${block.surahNumber}: ${block.englishName}`
                  )}
                  {block.surahNumber !== 1 && block.surahNumber !== 9 && (
                    <p
                      className={`${quranFontClass} text-3xl md:text-4xl text-center text-[var(--text-primary)] pt-2 pb-1`}
                      dir="rtl"
                      lang="ar"
                    >
                      {basmalah}
                    </p>
                  )}
                </div>
              );
            }

            return (
              <div
                key={`vg-${bIdx}`}
                className={`${quranFontClass} ${activeFontClass} mushaf-flow text-[var(--text-primary)]`}
                dir="rtl"
                lang="ar"
              >
                {block.items.map((ayah) => {
                  const isPlayingThis =
                    syncedVerse !== null &&
                    syncedVerse.surahNumber === ayah.surahNumber &&
                    syncedVerse.ayahNumber === ayah.numberInSurah;
                  const isSelected =
                    activeAyah?.surahNumber === ayah.surahNumber &&
                    activeAyah?.numberInSurah === ayah.numberInSurah;
                  const saved = isBookmarked(ayah.surahNumber, ayah.numberInSurah, riwayah);

                  return (
                    <span
                      key={`${riwayah}-${ayah.surahNumber}-${ayah.numberInSurah}`}
                      id={`mushaf-v-${ayah.surahNumber}-${ayah.numberInSurah}`}
                      role="button"
                      tabIndex={0}
                      onClick={() => setActiveAyah(isSelected ? null : ayah)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setActiveAyah(isSelected ? null : ayah);
                        }
                      }}
                      className={`inline cursor-pointer rounded-md px-0.5 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
                        isPlayingThis
                          ? 'bg-[var(--accent-soft-mushaf,rgba(13,92,64,0.16))] text-[var(--accent)]'
                          : isSelected
                          ? 'bg-[var(--brass-soft)]'
                          : 'hover:bg-[var(--bg-accent-soft)]/70'
                      }`}
                    >
                      {ayah.text}{' '}
                      <span
                        className={`inline-block text-[0.72em] mx-0.5 font-arabic select-none ${
                          saved ? 'text-[var(--accent)] font-bold' : 'text-[var(--brass)]'
                        }`}
                        aria-label={`Verse ${ayah.numberInSurah}`}
                      >
                        ﴿{toEasternArabicDigits(ayah.numberInSurah)}﴾
                      </span>{' '}
                    </span>
                  );
                })}
              </div>
            );
          })}
        </div>

        {/* Subtle bottom Mushaf hint */}
        <p className="text-center text-xs text-[var(--text-muted)] pt-4 border-t border-[var(--border-mushaf)]/35">
          {t.mushafTip}
          {riwayah === 'warsh' ? ` · ${t.warshAudioNote}` : ''}
        </p>
      </div>
    );
  };

  const isReading = selectedSurahNum !== null || (browseMode === 'page' && pageDetail !== null);

  return (
    <div className="space-y-6">
      {/* Quiet Verse Action Bar when a verse is tapped */}
      {activeAyah && (
        <div
          className={`fixed left-1/2 -translate-x-1/2 z-40 max-w-[94vw] rounded-2xl bg-[var(--bg-surface)] border border-[var(--accent)]/30 shadow-xl px-3 sm:px-4 py-2 flex items-center gap-1.5 sm:gap-2.5 overflow-x-auto no-scrollbar ${
            currentTrack
              ? 'bottom-[calc(8.75rem+env(safe-area-inset-bottom))] md:bottom-24'
              : 'bottom-[calc(4.25rem+env(safe-area-inset-bottom))] md:bottom-5'
          }`}
        >
          <span className="text-xs font-semibold text-[var(--accent)] tabular-nums whitespace-nowrap shrink-0">
            {activeAyah.surahNumber}:{activeAyah.numberInSurah}
          </span>
          {isFullSurahTrack &&
            isPlayingCurrentSurahAudio &&
            duration > 0 &&
            (() => {
              const range = ayahTimingRanges.find(
                (r) =>
                  r.surahNumber === activeAyah.surahNumber &&
                  r.ayahNumber === activeAyah.numberInSurah
              );
              if (!range) return null;
              return (
                <button
                  type="button"
                  onClick={() => {
                    onSeekAudio(range.start * duration);
                    setActiveAyah(null);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--accent)] text-white text-xs font-medium cursor-pointer whitespace-nowrap"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>{isAr ? 'انتقال هنا' : 'Jump here'}</span>
                </button>
              );
            })()}
          <button
            type="button"
            onClick={() => {
              const list = browseMode === 'page' && pageDetail ? pageDetail.ayahs : surahDetail?.ayahs || [];
              const startIdx = list.findIndex(
                (a) =>
                  a.surahNumber === activeAyah.surahNumber &&
                  a.numberInSurah === activeAyah.numberInSurah
              );
              const metaSurah = surahs.find((s) => s.number === activeAyah.surahNumber);
              if (startIdx >= 0) {
                onPlayAyahList(list, startIdx, {
                  surahName: metaSurah?.englishName || activeAyah.surahEnglishName || `Surah ${activeAyah.surahNumber}`,
                  surahArabicName: metaSurah?.name || activeAyah.surahName,
                  riwayah,
                });
              }
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--bg-muted)] text-[var(--text-primary)] text-xs font-medium cursor-pointer whitespace-nowrap"
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>{t.playFromAyah}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              const metaSurah = surahs.find((s) => s.number === activeAyah.surahNumber);
              onToggleBookmark({
                surahNumber: activeAyah.surahNumber,
                surahName: metaSurah?.englishName || activeAyah.surahEnglishName || `Surah ${activeAyah.surahNumber}`,
                surahArabicName: metaSurah?.name || activeAyah.surahName,
                ayahNumberInSurah: activeAyah.numberInSurah,
                riwayah,
                arabicSnippet: activeAyah.text.slice(0, 90),
                savedAt: Date.now(),
              });
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--bg-muted)] text-[var(--text-primary)] text-xs font-medium cursor-pointer whitespace-nowrap"
          >
            {isBookmarked(activeAyah.surahNumber, activeAyah.numberInSurah, riwayah) ? (
              <BookmarkCheck className="w-3.5 h-3.5 text-[var(--brass)]" />
            ) : (
              <Bookmark className="w-3.5 h-3.5" />
            )}
            <span>
              {isBookmarked(activeAyah.surahNumber, activeAyah.numberInSurah, riwayah)
                ? t.removeBookmark
                : t.bookmarkAyah}
            </span>
          </button>
          <button
            type="button"
            onClick={() => handleCopyVerse(activeAyah)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--bg-muted)] text-[var(--text-primary)] text-xs font-medium cursor-pointer whitespace-nowrap"
          >
            {copiedKey === `${activeAyah.surahNumber}:${activeAyah.numberInSurah}` ? (
              <Check className="w-3.5 h-3.5 text-[var(--accent)]" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            <span>
              {copiedKey === `${activeAyah.surahNumber}:${activeAyah.numberInSurah}`
                ? t.copied
                : t.copyAyah}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setActiveAyah(null)}
            aria-label="Close"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--text-muted)] hover:bg-[var(--bg-muted)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* READER VIEW */}
      {isReading || readerLoading || readerError ? (
        <div className="space-y-5">
          {/* Reader Toolbar */}
          <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setSelectedSurahNum(null);
                  setSurahDetail(null);
                  setPageDetail(null);
                  setReaderError(null);
                  setActiveAyah(null);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[var(--bg-muted)] text-[var(--text-primary)] text-sm font-medium hover:opacity-85 transition-opacity shrink-0 cursor-pointer"
              >
                <BackIcon className="w-4 h-4" />
                <span>{t.surahsBtn}</span>
              </button>

              {/* Prominent Hafs / Warsh Toggle inside Reader */}
              <div className="inline-flex items-center p-0.5 rounded-xl bg-[var(--bg-muted)] border border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={() => handleSwitchRiwayah('hafs')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    riwayah === 'hafs'
                      ? 'bg-[var(--accent)] text-white'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {t.riwayahHafs}
                </button>
                <button
                  type="button"
                  onClick={() => handleSwitchRiwayah('warsh')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    riwayah === 'warsh'
                      ? 'bg-[var(--accent)] text-white'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {t.riwayahWarsh}
                </button>
              </div>

              {(() => {
                const targetSurahNum =
                  browseMode === 'page'
                    ? pageDetail?.ayahs[0]?.surahNumber || null
                    : surahDetail?.number || selectedSurahNum;
                const isPlayingThisFullSurah =
                  currentTrack?.kind === 'quran' &&
                  currentTrack.id.startsWith('full-surah-') &&
                  currentTrack.surahNumber === targetSurahNum &&
                  currentTrack.riwayah === riwayah &&
                  isPlaying;

                return (
                  <button
                    type="button"
                    onClick={() => {
                      if (!targetSurahNum) return;
                      if (
                        currentTrack?.kind === 'quran' &&
                        currentTrack.id.startsWith('full-surah-') &&
                        currentTrack.surahNumber === targetSurahNum &&
                        currentTrack.riwayah === riwayah
                      ) {
                        onTogglePlayPause();
                        return;
                      }
                      if (reciter.fullSurahServer) {
                        onPlayFullSurah(targetSurahNum, surahs, riwayah);
                      } else {
                        const list =
                          browseMode === 'page' && pageDetail
                            ? pageDetail.ayahs
                            : surahDetail?.ayahs || [];
                        if (list.length === 0) return;
                        const first = list[0];
                        const meta = surahs.find((s) => s.number === first.surahNumber);
                        onPlayAyahList(list, 0, {
                          surahName:
                            meta?.englishName ||
                            first.surahEnglishName ||
                            `Surah ${first.surahNumber}`,
                          surahArabicName: meta?.name || first.surahName,
                          riwayah,
                        });
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--accent)] text-white text-xs font-medium hover:bg-[var(--accent-hover)] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {isPlayingThisFullSurah ? (
                      <Pause className="w-3.5 h-3.5" />
                    ) : (
                      <Play className="w-3.5 h-3.5" />
                    )}
                    <span>{isPlayingThisFullSurah ? t.pauseRecitation : t.playSurah}</span>
                  </button>
                );
              })()}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label={t.reciterLabel}
                value={reciter.id}
                onChange={(e) => {
                  const found = riwayahReciters.find((r) => r.id === e.target.value);
                  if (found) onChangeReciter(found);
                }}
                className="px-3 py-2 rounded-xl bg-[var(--bg-muted)] border border-[var(--border-subtle)] text-xs font-medium text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)] cursor-pointer max-w-[210px]"
              >
                {riwayahReciters.map((r) => (
                  <option key={r.id} value={r.id}>
                    {isAr ? r.arabicName : r.name}
                  </option>
                ))}
              </select>

              <div className="inline-flex items-center p-0.5 rounded-xl bg-[var(--bg-muted)] border border-[var(--border-subtle)] overflow-x-auto max-w-full">
                {FONT_SIZES.map((fs) => (
                  <button
                    key={fs.key}
                    type="button"
                    onClick={() => setFontSize(fs.key)}
                    className={`px-2 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      fontSize === fs.key
                        ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {fs.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Eye-Care & Low-Vision Mushaf Theme Bar */}
            <div className="w-full pt-3 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)]">
                <Eye className="w-3.5 h-3.5 text-[var(--accent)]" />
                <span>{isAr ? 'مظهر المصحف لراحة العين' : 'Reading Theme'}</span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {MUSHAF_THEMES.map((theme) => {
                  const active = mushafTheme === theme.key;
                  return (
                    <button
                      key={theme.key}
                      type="button"
                      onClick={() => setMushafTheme(theme.key)}
                      aria-pressed={active}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[34px] rounded-xl text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                          : 'bg-[var(--bg-muted)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className="w-3 h-3 rounded-full border border-black/20 shrink-0"
                        style={{ backgroundColor: theme.swatch }}
                      />
                      <span>{isAr ? theme.labelAr : theme.labelEn}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {readerLoading && (
            <div className="mushaf-frame rounded-2xl py-24 flex flex-col items-center justify-center gap-3 text-[var(--text-muted)]">
              <Loader2 className="w-6 h-6 animate-spin text-[var(--accent)]" />
              <p className="text-sm">{t.loadingMushaf}</p>
            </div>
          )}

          {readerError && !readerLoading && (
            <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] py-16 px-6 text-center space-y-4">
              <p className="text-sm text-[var(--text-secondary)]">{readerError}</p>
              <button
                type="button"
                onClick={() => {
                  if (browseMode === 'page') void openPage(selectedPageNum);
                  else if (selectedSurahNum) void openSurah(selectedSurahNum);
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--accent)] text-white text-sm font-medium cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                {t.retry}
              </button>
            </div>
          )}

          {!readerLoading && !readerError && browseMode === 'surah' && surahDetail && (
            <>
              {renderPureMushafFlow(surahDetail.ayahs, false)}
              <div className="flex items-center justify-between gap-4 pt-1">
                <button
                  type="button"
                  disabled={surahDetail.number <= 1}
                  onClick={() => {
                    void openSurah(surahDetail.number - 1);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-sm font-medium text-[var(--text-primary)] disabled:opacity-40 cursor-pointer"
                >
                  {isAr ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
                  <span>{t.previous}</span>
                </button>
                <span className="text-xs text-[var(--text-muted)] tabular-nums">
                  {t.surahOf.replace('{n}', isAr ? toEasternArabicDigits(surahDetail.number) : String(surahDetail.number))}
                </span>
                <button
                  type="button"
                  disabled={surahDetail.number >= 114}
                  onClick={() => {
                    void openSurah(surahDetail.number + 1);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-sm font-medium text-[var(--text-primary)] disabled:opacity-40 cursor-pointer"
                >
                  <span>{t.next}</span>
                  {isAr ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                </button>
              </div>
            </>
          )}

          {!readerLoading && !readerError && browseMode === 'page' && pageDetail && (
            <>
              {renderPureMushafFlow(pageDetail.ayahs, true, {
                pageNumber: pageDetail.pageNumber,
                juz: pageDetail.juz,
              })}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  disabled={pageDetail.pageNumber <= 1}
                  onClick={() => {
                    void openPage(pageDetail.pageNumber - 1);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-sm font-medium text-[var(--text-primary)] disabled:opacity-40 cursor-pointer"
                >
                  {isAr ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
                  <span>{t.previous}</span>
                </button>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const p = Number(pageJumpInput);
                    if (Number.isFinite(p) && p >= 1 && p <= 604) {
                      void openPage(p);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }
                  }}
                  className="inline-flex items-center gap-2 text-xs text-[var(--text-muted)]"
                >
                  <span>{t.pageOf.replace('{n}', isAr ? toEasternArabicDigits(pageDetail.pageNumber) : String(pageDetail.pageNumber))}</span>
                  <input
                    type="number"
                    min={1}
                    max={604}
                    value={pageJumpInput}
                    onChange={(e) => setPageJumpInput(e.target.value)}
                    aria-label={t.goToPage}
                    className="w-16 px-2 py-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-center text-xs text-[var(--text-primary)] tabular-nums"
                  />
                </form>

                <button
                  type="button"
                  disabled={pageDetail.pageNumber >= 604}
                  onClick={() => {
                    void openPage(pageDetail.pageNumber + 1);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-sm font-medium text-[var(--text-primary)] disabled:opacity-40 cursor-pointer"
                >
                  <span>{t.next}</span>
                  {isAr ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                </button>
              </div>
            </>
          )}
        </div>
      ) : (
        /* MUSHAF INDEX VIEW */
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h1 className="font-display text-4xl font-semibold text-[var(--text-primary)] leading-tight">
                {t.quranTitle}
              </h1>
              <p className="text-sm text-[var(--text-secondary)] mt-1">{t.quranSubtitle}</p>
            </div>

            {/* Riwayah Switcher: Hafs vs Warsh */}
            <div className="inline-flex items-center p-1 rounded-xl bg-[var(--bg-muted)] border border-[var(--border-subtle)] self-start md:self-auto">
              <button
                type="button"
                onClick={() => onChangeRiwayah('hafs')}
                className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  riwayah === 'hafs'
                    ? 'bg-[var(--accent)] text-white shadow-xs'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {t.riwayahHafsFull}
              </button>
              <button
                type="button"
                onClick={() => onChangeRiwayah('warsh')}
                className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  riwayah === 'warsh'
                    ? 'bg-[var(--accent)] text-white shadow-xs'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {t.riwayahWarshFull}
              </button>
            </div>
          </div>

          {/* Open by Madinah Page (1-604) quick card for Hafs */}
          {riwayah === 'hafs' && (
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-5 py-4">
              <div className="text-sm text-[var(--text-secondary)]">
                <strong className="text-[var(--text-primary)]">{t.browsePages}</strong>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={1}
                  max={604}
                  value={pageJumpInput}
                  onChange={(e) => setPageJumpInput(e.target.value)}
                  aria-label={t.goToPage}
                  className="w-20 px-3 py-2 rounded-xl bg-[var(--bg-muted)] border border-[var(--border-subtle)] text-center text-sm text-[var(--text-primary)] tabular-nums"
                />
                <button
                  type="button"
                  onClick={() => {
                    const p = Number(pageJumpInput) || 1;
                    void openPage(p);
                  }}
                  className="px-4 py-2 rounded-xl bg-[var(--accent)] text-white text-xs font-medium hover:bg-[var(--accent-hover)] transition-colors cursor-pointer whitespace-nowrap"
                >
                  {t.goToPage}
                </button>
              </div>
            </div>
          )}

          {/* Last Read Resume */}
          {lastRead && (
            <button
              type="button"
              onClick={() => {
                if (lastRead.pageNumber && lastRead.riwayah === 'hafs') {
                  onChangeRiwayah('hafs');
                  void openPage(lastRead.pageNumber);
                } else {
                  onChangeRiwayah(lastRead.riwayah);
                  void openSurah(lastRead.surahNumber, lastRead.riwayah, lastRead.ayahNumberInSurah);
                }
              }}
              className={`w-full rounded-2xl bg-[var(--bg-accent-soft)] border border-[var(--accent)]/25 p-5 flex items-center justify-between gap-4 hover:opacity-95 transition-opacity cursor-pointer ${
                isAr ? 'text-right' : 'text-left'
              }`}
            >
              <div>
                <p className="text-xs font-medium text-[var(--accent)]">
                  {t.continueReading} · {lastRead.riwayah === 'warsh' ? t.riwayahWarsh : t.riwayahHafs}
                </p>
                <p className="font-display text-2xl font-semibold text-[var(--text-primary)] mt-0.5">
                  {isAr ? lastRead.surahArabicName || lastRead.surahName : `Surah ${lastRead.surahName}`}
                </p>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5 tabular-nums">
                  {lastRead.pageNumber
                    ? t.pageOf.replace('{n}', isAr ? toEasternArabicDigits(lastRead.pageNumber) : String(lastRead.pageNumber))
                    : `${lastRead.surahNumber}:${lastRead.ayahNumberInSurah}`}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--accent)] text-white text-xs font-medium shrink-0">
                <span>{t.resume}</span>
                {isAr ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
              </span>
            </button>
          )}

          {/* Search & Filter */}
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search
                className={`w-4 h-4 text-[var(--text-muted)] absolute top-1/2 -translate-y-1/2 pointer-events-none ${
                  isAr ? 'right-3.5' : 'left-3.5'
                }`}
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.searchSurahPlaceholder}
                className={`w-full py-2.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)] ${
                  isAr ? 'pr-10 pl-4' : 'pl-10 pr-4'
                }`}
              />
            </div>

            <div className="inline-flex items-center p-1 rounded-xl bg-[var(--bg-muted)] self-start sm:self-auto overflow-x-auto max-w-full">
              {([
                ['all', t.all114],
                ['Meccan', t.meccan],
                ['Medinan', t.medinan],
                ['bookmarks', `${t.bookmarks} (${bookmarks.length})`],
              ] as const).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setRevFilter(key)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    revFilter === key
                      ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {revFilter === 'bookmarks' ? (
            bookmarks.length === 0 ? (
              <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] py-16 px-6 text-center text-sm text-[var(--text-muted)]">
                {t.noBookmarks}
              </div>
            ) : (
              <div className="divide-y divide-[var(--border-subtle)] rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] overflow-hidden">
                {bookmarks.map((b) => (
                  <div
                    key={`${b.riwayah}-${b.surahNumber}:${b.ayahNumberInSurah}`}
                    className="p-5 flex items-start justify-between gap-4 hover:bg-[var(--bg-muted)]/40 transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onChangeRiwayah(b.riwayah);
                        void openSurah(b.surahNumber, b.riwayah, b.ayahNumberInSurah);
                      }}
                      className={`flex-1 space-y-2 cursor-pointer ${isAr ? 'text-right' : 'text-left'}`}
                    >
                      <p className="text-xs font-semibold text-[var(--accent)] tabular-nums">
                        {isAr ? b.surahArabicName || b.surahName : b.surahName} ({b.surahNumber}:{b.ayahNumberInSurah}) ·{' '}
                        {b.riwayah === 'warsh' ? t.riwayahWarsh : t.riwayahHafs}
                      </p>
                      <p
                        className={`${b.riwayah === 'warsh' ? 'font-quran-warsh' : 'font-quran-hafs'} text-2xl text-[var(--text-primary)] text-right`}
                        dir="rtl"
                        lang="ar"
                      >
                        {b.arabicSnippet}…
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleBookmark(b)}
                      aria-label={t.removeBookmark}
                      className="w-9 h-9 rounded-lg flex items-center justify-center text-[var(--brass)] hover:bg-[var(--bg-muted)] shrink-0 cursor-pointer"
                    >
                      <BookmarkCheck className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )
          ) : listLoading ? (
            <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] py-16 flex flex-col items-center justify-center gap-3 text-[var(--text-muted)]">
              <Loader2 className="w-6 h-6 animate-spin text-[var(--accent)]" />
              <p className="text-sm">{t.loadingSurahs}</p>
            </div>
          ) : listError ? (
            <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] py-14 px-6 text-center space-y-4">
              <p className="text-sm text-[var(--text-secondary)]">{listError}</p>
              <button
                type="button"
                onClick={loadList}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--accent)] text-white text-sm font-medium cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                {t.retry}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {filteredSurahs.map((s) => (
                <button
                  key={s.number}
                  type="button"
                  onClick={() => void openSurah(s.number)}
                  className={`rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 flex items-center justify-between gap-4 hover:border-[var(--accent)]/40 hover:bg-[var(--bg-accent-soft)]/50 transition-colors cursor-pointer ${
                    isAr ? 'text-right' : 'text-left'
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="w-9 h-9 rounded-xl bg-[var(--bg-muted)] text-[var(--accent)] text-xs font-semibold flex items-center justify-center shrink-0 tabular-nums">
                      {isAr ? toEasternArabicDigits(s.number) : s.number}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[var(--text-primary)] truncate">
                        {isAr ? s.name.replace(/^سُورَةُ\s+/, '') : s.englishName}
                      </p>
                      <p className="text-xs text-[var(--text-muted)] truncate">
                        {isAr
                          ? `${s.revelationType === 'Meccan' ? t.meccan : t.medinan} · ${toEasternArabicDigits(s.numberOfAyahs)} ${t.ayahsLabel}`
                          : `${s.englishNameTranslation} · ${s.numberOfAyahs} ${t.ayahsLabel}`}
                      </p>
                    </div>
                  </div>
                  <span
                    className="font-arabic text-2xl text-[var(--text-primary)] shrink-0"
                    dir="rtl"
                    lang="ar"
                  >
                    {s.name.replace(/^سُورَةُ\s+/, '')}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
