import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  Copy,
  Heart,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import { AUTHENTIC_DUAAS, DUAA_CATEGORIES, loadAllDuaas } from '../data/duaas';
import { DUAA_CATEGORY_LABELS, toEasternArabicDigits, UI_TEXT } from '../data/i18n';
import {
  playBeadTapSound,
  playRoundCompleteSound,
  triggerHaptic,
} from '../services/tasbihFeedback';
import type { AppLanguage, DuaaCategory, DuaaItem } from '../types';
import { DuaaReaderModal } from './DuaaReaderModal';
import { TasbihCounter } from './TasbihCounter';

interface DuaaViewProps {
  lang: AppLanguage;
  favorites: string[];
  customDuaas?: DuaaItem[];
  onToggleFavorite: (id: string) => void;
}

interface PersistedDuaaProgress {
  dateKey: string;
  counts: Record<string, number>;
}

const PROGRESS_STORAGE_KEY = 'sakinah_duaa_progress_v2';
const SCALE_STORAGE_KEY = 'sakinah_duaa_scale_v1';

function getTodayKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;
}

function loadDuaaCounts(): Record<string, number> {
  const today = getTodayKey();
  try {
    const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as PersistedDuaaProgress;
    if (parsed.dateKey !== today || !parsed.counts) return {};
    return parsed.counts;
  } catch {
    return {};
  }
}

function loadArabicScale(): 'sm' | 'md' | 'lg' {
  try {
    const raw = localStorage.getItem(SCALE_STORAGE_KEY);
    if (raw === 'sm' || raw === 'md' || raw === 'lg') return raw;
  } catch {
    // Ignore
  }
  return 'md';
}

export function DuaaView({ lang, favorites, customDuaas = [], onToggleFavorite }: DuaaViewProps) {
  const t = UI_TEXT[lang];
  const isAr = lang === 'ar';

  const [baseDuaas, setBaseDuaas] = useState<DuaaItem[]>(AUTHENTIC_DUAAS);
  const allDuaas = useMemo(() => [...customDuaas, ...baseDuaas], [customDuaas, baseDuaas]);
  const [visibleLimit, setVisibleLimit] = useState(18);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const [mode, setMode] = useState<'duaa' | 'tasbih'>('duaa');
  const [category, setCategory] = useState<DuaaCategory>('all');
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [query, setQuery] = useState('');
  const [duaaCounts, setDuaaCounts] = useState<Record<string, number>>(() => loadDuaaCounts());
  const duaaCountsRef = useRef(duaaCounts);
  useEffect(() => {
    duaaCountsRef.current = duaaCounts;
  }, [duaaCounts]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [activeDuaaId, setActiveDuaaId] = useState<string | null>(null);
  const [arabicScale, setArabicScale] = useState<'sm' | 'md' | 'lg'>(() => loadArabicScale());

  useEffect(() => {
    let active = true;
    void loadAllDuaas().then((items) => {
      if (active) setBaseDuaas(items);
    });
    return () => {
      active = false;
    };
  }, []);

  // Reset pagination smoothly whenever filter/search changes
  useEffect(() => {
    setVisibleLimit(18);
  }, [category, showFavoritesOnly, query]);

  useEffect(() => {
    try {
      const payload: PersistedDuaaProgress = { dateKey: getTodayKey(), counts: duaaCounts };
      localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore quota errors
    }
  }, [duaaCounts]);

  useEffect(() => {
    try {
      localStorage.setItem(SCALE_STORAGE_KEY, arabicScale);
    } catch {
      // Ignore
    }
  }, [arabicScale]);

  const fmtNum = (n: number) => (isAr ? toEasternArabicDigits(n) : String(n));

  const filteredDuaas = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allDuaas.filter((d) => {
      if (showFavoritesOnly && !favorites.includes(d.id)) return false;
      if (category !== 'all' && d.category !== category) return false;
      if (!q) return true;
      return (
        d.title.toLowerCase().includes(q) ||
        d.titleAr.includes(q) ||
        d.arabic.includes(q) ||
        d.translation.toLowerCase().includes(q) ||
        d.transliteration.toLowerCase().includes(q) ||
        d.reference.toLowerCase().includes(q) ||
        d.referenceAr.includes(q)
      );
    });
  }, [allDuaas, category, favorites, query, showFavoritesOnly]);

  const visibleDuaas = useMemo(
    () => filteredDuaas.slice(0, visibleLimit),
    [filteredDuaas, visibleLimit]
  );

  const hasMoreDuaas = visibleLimit < filteredDuaas.length;

  // Smooth infinite scrolling when approaching the end of loaded cards
  useEffect(() => {
    if (mode !== 'duaa' || !hasMoreDuaas) return;
    const node = sentinelRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisibleLimit((prev) => Math.min(filteredDuaas.length, prev + 18));
        }
      },
      { rootMargin: '280px 0px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [mode, hasMoreDuaas, filteredDuaas.length]);

  const completedTodayCount = useMemo(
    () =>
      allDuaas.filter((d) => (duaaCounts[d.id] || 0) >= d.recommendedCount).length,
    [allDuaas, duaaCounts]
  );

  const hasAnyCount = useMemo(
    () => Object.values(duaaCounts).some((v) => v > 0),
    [duaaCounts]
  );

  const activeDuaaIndex = useMemo(() => {
    if (!activeDuaaId) return -1;
    const idx = filteredDuaas.findIndex((d) => d.id === activeDuaaId);
    if (idx >= 0) return idx;
    return -1;
  }, [activeDuaaId, filteredDuaas]);

  const activeDuaa = activeDuaaIndex >= 0 ? filteredDuaas[activeDuaaIndex] : null;

  const handleCopy = useCallback(
    async (duaa: DuaaItem) => {
      const text = isAr
        ? `${duaa.titleAr}\n\n${duaa.arabic}\n\n— ${duaa.referenceAr}`
        : `${duaa.title}\n\n${duaa.arabic}\n\n${duaa.transliteration}\n\n"${duaa.translation}"\n— ${duaa.reference}`;
      try {
        await navigator.clipboard.writeText(text);
        setCopiedId(duaa.id);
        window.setTimeout(() => setCopiedId((c) => (c === duaa.id ? null : c)), 1800);
      } catch {
        // Clipboard unavailable
      }
    },
    [isAr]
  );

  const handleTapDuaaCount = useCallback((duaa: DuaaItem) => {
    const prev = duaaCountsRef.current;
    const current = prev[duaa.id] || 0;
    const next = current >= duaa.recommendedCount ? 0 : current + 1;
    if (next === duaa.recommendedCount) {
      triggerHaptic([24, 40, 24]);
      playRoundCompleteSound();
    } else if (next > 0) {
      triggerHaptic(12);
      playBeadTapSound();
    }
    const updated = { ...prev, [duaa.id]: next };
    duaaCountsRef.current = updated;
    setDuaaCounts(updated);
  }, []);

  const handleResetSingleCount = useCallback((id: string) => {
    setDuaaCounts((prev) => ({ ...prev, [id]: 0 }));
  }, []);

  const handleReaderPrev = useCallback(() => {
    if (filteredDuaas.length === 0 || activeDuaaIndex < 0) return;
    const nextIdx = (activeDuaaIndex - 1 + filteredDuaas.length) % filteredDuaas.length;
    setActiveDuaaId(filteredDuaas[nextIdx].id);
  }, [activeDuaaIndex, filteredDuaas]);

  const handleReaderNext = useCallback(() => {
    if (filteredDuaas.length === 0 || activeDuaaIndex < 0) return;
    const nextIdx = (activeDuaaIndex + 1) % filteredDuaas.length;
    setActiveDuaaId(filteredDuaas[nextIdx].id);
  }, [activeDuaaIndex, filteredDuaas]);

  const clearFilters = () => {
    setQuery('');
    setCategory('all');
    setShowFavoritesOnly(false);
  };

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-4xl font-semibold text-[var(--text-primary)] leading-tight">
            {t.duaaTitle}
          </h1>
          <p className="text-sm text-[var(--text-secondary)] max-w-xl leading-relaxed">
            {t.duaaSubtitle}
          </p>
        </div>

        <div
          className="inline-flex items-center p-1 rounded-xl bg-[var(--bg-muted)] self-start sm:self-auto shrink-0"
          role="tablist"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'duaa'}
            onClick={() => setMode('duaa')}
            className={`px-4 py-2 min-h-[38px] rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              mode === 'duaa'
                ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {t.authenticDuaasTab}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'tasbih'}
            onClick={() => setMode('tasbih')}
            className={`px-4 py-2 min-h-[38px] rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              mode === 'tasbih'
                ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {t.tasbihTab}
          </button>
        </div>
      </div>

      {mode === 'tasbih' ? (
        <TasbihCounter lang={lang} />
      ) : (
        <div className="space-y-5 animate-gentle-in">
          {/* Search + Saved + Quiet Progress */}
          <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search
                className={`w-4 h-4 text-[var(--text-muted)] absolute top-1/2 -translate-y-1/2 pointer-events-none ${
                  isAr ? 'right-3.5' : 'left-3.5'
                }`}
              />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.searchDuaaPlaceholder}
                className={`w-full py-2.5 min-h-[42px] rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)] ${
                  isAr ? 'pr-10 pl-9' : 'pl-10 pr-9'
                }`}
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label={t.duaaClearSearch}
                  className={`absolute top-1/2 -translate-y-1/2 w-7 h-7 rounded-lg flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer ${
                    isAr ? 'left-2' : 'right-2'
                  }`}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between md:justify-end gap-3">
              <p className="text-xs text-[var(--text-muted)] tabular-nums">
                {t.duaaCollectionCount.replace('{n}', fmtNum(filteredDuaas.length))}
                {completedTodayCount > 0 && (
                  <>
                    <span aria-hidden="true"> · </span>
                    <span className="text-[var(--accent)] font-medium">
                      {fmtNum(completedTodayCount)} {t.duaaCompletedToday}
                    </span>
                  </>
                )}
              </p>

              <div className="flex items-center gap-2">
                {hasAnyCount && (
                  <button
                    type="button"
                    onClick={() => setDuaaCounts({})}
                    className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-xl text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-muted)] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{t.duaaResetCounts}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setShowFavoritesOnly((v) => !v)}
                  className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-xl text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                    showFavoritesOnly
                      ? 'bg-[var(--bg-accent-soft)] text-[var(--accent)] border-[var(--accent)]/35'
                      : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <Heart className={`w-3.5 h-3.5 ${showFavoritesOnly ? 'fill-current' : ''}`} />
                  <span className="tabular-nums">
                    {t.savedCount} ({fmtNum(favorites.length)})
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* Clean Hairline Underline Category Tabs */}
          <div className="border-b border-[var(--border-subtle)] overflow-x-auto no-scrollbar">
            <div className="flex items-center gap-5 sm:gap-6 min-w-max">
              {DUAA_CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`pb-3 pt-1 text-xs sm:text-[13px] font-medium border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'text-[var(--accent)] border-[var(--accent)] font-semibold'
                        : 'text-[var(--text-secondary)] border-transparent hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {DUAA_CATEGORY_LABELS[cat][lang]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Calm 2-Column Duaa Grid */}
          {filteredDuaas.length === 0 ? (
            <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] py-16 px-6 text-center space-y-3">
              <p className="text-sm text-[var(--text-muted)]">{t.noDuaaFound}</p>
              <button
                type="button"
                onClick={clearFilters}
                className="text-xs font-medium text-[var(--accent)] hover:underline cursor-pointer"
              >
                {t.duaaClearSearch}
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
              {visibleDuaas.map((duaa) => {
                const count = duaaCounts[duaa.id] || 0;
                const done = count >= duaa.recommendedCount;
                const progress = Math.min(1, count / duaa.recommendedCount);
                const isFav = favorites.includes(duaa.id);
                const copied = copiedId === duaa.id;
                const shortRef = (isAr ? duaa.referenceAr : duaa.reference).split(' · ')[0];

                return (
                  <article
                    key={duaa.id}
                    className={`relative rounded-2xl border overflow-hidden flex flex-col justify-between transition-colors duration-150 ${
                      done
                        ? 'bg-[var(--bg-accent-soft)]/55 border-[var(--accent)]/30'
                        : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] hover:border-[var(--border-mushaf)]/60'
                    }`}
                  >
                    <div className="p-5 sm:p-6 flex-1 flex flex-col gap-4">
                      {/* Card Top Row: Quiet Metadata + Actions */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-xs text-[var(--brass)] truncate tabular-nums">
                            {shortRef}
                            {duaa.recommendedCount > 1 && (
                              <>
                                <span aria-hidden="true"> · </span>
                                <span>×{fmtNum(duaa.recommendedCount)}</span>
                              </>
                            )}
                          </p>
                          <h2 className="font-display text-xl sm:text-[22px] font-semibold text-[var(--text-primary)] leading-snug mt-0.5">
                            {isAr ? duaa.titleAr : duaa.title}
                          </h2>
                        </div>

                        <div className="flex items-center gap-0.5 shrink-0 -mt-1">
                          <button
                            type="button"
                            onClick={() => onToggleFavorite(duaa.id)}
                            aria-label={t.savedCount}
                            className={`w-9 h-9 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
                              isFav
                                ? 'text-[var(--accent)] bg-[var(--bg-accent-soft)]'
                                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-muted)]'
                            }`}
                          >
                            <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCopy(duaa)}
                            aria-label={t.copyAyah}
                            className="w-9 h-9 rounded-lg flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-muted)] transition-colors cursor-pointer"
                          >
                            {copied ? (
                              <Check className="w-4 h-4 text-[var(--accent)]" />
                            ) : (
                              <Copy className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </div>

                      {/* Arabic Text Preview (clickable to open calm Focus Reader) */}
                      <button
                        type="button"
                        onClick={() => setActiveDuaaId(duaa.id)}
                        className="text-right space-y-3 cursor-pointer group flex-1 flex flex-col justify-start"
                      >
                        <p
                          className="font-quran-hafs text-[22px] sm:text-2xl text-[var(--text-primary)] leading-[2.25] line-clamp-3 group-hover:text-[var(--accent)] transition-colors w-full whitespace-pre-line"
                          dir="rtl"
                          lang="ar"
                        >
                          {duaa.arabic}
                        </p>

                        {!isAr && (
                          <p
                            className="text-xs sm:text-[13px] text-[var(--text-secondary)] leading-relaxed line-clamp-2 text-left w-full"
                            dir="ltr"
                          >
                            {duaa.translation}
                          </p>
                        )}
                      </button>

                      {/* Calm Bottom Action Bar */}
                      <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => setActiveDuaaId(duaa.id)}
                          className="inline-flex items-center gap-1.5 min-h-[36px] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--accent)] transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <BookOpen className="w-3.5 h-3.5" />
                          <span>{t.duaaOpenReader}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleTapDuaaCount(duaa)}
                          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 min-h-[36px] rounded-xl text-xs font-semibold tabular-nums transition-colors cursor-pointer whitespace-nowrap ${
                            done
                              ? 'bg-[var(--accent)] text-white'
                              : 'bg-[var(--bg-accent-soft)] text-[var(--accent)] hover:opacity-90'
                          }`}
                        >
                          {done && <Check className="w-3.5 h-3.5" />}
                          <span>
                            {duaa.recommendedCount === 1
                              ? done
                                ? t.doneWord
                                : t.tapWord
                              : `${fmtNum(count)}/${fmtNum(duaa.recommendedCount)}`}
                          </span>
                        </button>
                      </div>
                    </div>

                    {/* Subtle Hairline Progress Bar along card bottom */}
                    {progress > 0 && (
                      <div
                        aria-hidden="true"
                        className="h-[2.5px] w-full bg-[var(--border-subtle)]/50 overflow-hidden"
                      >
                        <div
                          className={`h-full w-full transition-transform duration-200 ${
                            isAr ? 'origin-right' : 'origin-left'
                          } ${done ? 'bg-[var(--brass)]' : 'bg-[var(--accent)]'}`}
                          style={{ transform: `scaleX(${progress})` }}
                        />
                      </div>
                    )}
                  </article>
                );
              })}
            </div>

            {hasMoreDuaas && (
              <div ref={sentinelRef} className="pt-4 flex flex-col items-center gap-2">
                <p className="text-xs text-[var(--text-muted)] tabular-nums">
                  {t.duaaShowingCount
                    .replace('{shown}', fmtNum(visibleDuaas.length))
                    .replace('{total}', fmtNum(filteredDuaas.length))}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    setVisibleLimit((prev) => Math.min(filteredDuaas.length, prev + 24))
                  }
                  className="px-5 py-2.5 min-h-[40px] rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-muted)] transition-colors cursor-pointer"
                >
                  {t.duaaLoadMore}
                </button>
              </div>
            )}
            </>
          )}
        </div>
      )}

      {/* Distraction-Free Duaa Reader Modal */}
      <DuaaReaderModal
        duaa={activeDuaa}
        lang={lang}
        index={activeDuaaIndex}
        total={filteredDuaas.length}
        count={activeDuaa ? duaaCounts[activeDuaa.id] || 0 : 0}
        isFavorite={activeDuaa ? favorites.includes(activeDuaa.id) : false}
        arabicScale={arabicScale}
        onChangeArabicScale={setArabicScale}
        onClose={() => setActiveDuaaId(null)}
        onPrev={handleReaderPrev}
        onNext={handleReaderNext}
        onToggleFavorite={onToggleFavorite}
        onTapCount={handleTapDuaaCount}
        onResetCount={handleResetSingleCount}
        onCopy={handleCopy}
        copied={activeDuaa ? copiedId === activeDuaa.id : false}
      />
    </div>
  );
}
