import { useEffect, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Heart,
  RotateCcw,
  X,
} from 'lucide-react';
import { toEasternArabicDigits, UI_TEXT } from '../data/i18n';
import type { AppLanguage, DuaaItem } from '../types';

interface DuaaReaderModalProps {
  duaa: DuaaItem | null;
  lang: AppLanguage;
  index: number;
  total: number;
  count: number;
  isFavorite: boolean;
  arabicScale: 'sm' | 'md' | 'lg';
  onChangeArabicScale: (scale: 'sm' | 'md' | 'lg') => void;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onToggleFavorite: (id: string) => void;
  onTapCount: (duaa: DuaaItem) => void;
  onResetCount: (id: string) => void;
  onCopy: (duaa: DuaaItem) => void;
  copied: boolean;
}

export function DuaaReaderModal({
  duaa,
  lang,
  index,
  total,
  count,
  isFavorite,
  arabicScale,
  onChangeArabicScale,
  onClose,
  onPrev,
  onNext,
  onToggleFavorite,
  onTapCount,
  onResetCount,
  onCopy,
  copied,
}: DuaaReaderModalProps) {
  const t = UI_TEXT[lang];
  const isAr = lang === 'ar';
  const [showMeaning, setShowMeaning] = useState(true);

  useEffect(() => {
    if (!duaa) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') {
        if (isAr) onPrev();
        else onNext();
      }
      if (e.key === 'ArrowLeft') {
        if (isAr) onNext();
        else onPrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [duaa, isAr, onClose, onNext, onPrev]);

  if (!duaa) return null;

  const target = duaa.recommendedCount;
  const done = count >= target;
  const progress = Math.min(1, count / target);
  const ringRadius = 30;
  const ringCirc = 2 * Math.PI * ringRadius;
  const fmtNum = (n: number) => (isAr ? toEasternArabicDigits(n) : String(n));

  const arabicSizeClass =
    arabicScale === 'sm'
      ? 'text-2xl sm:text-[26px] leading-[2.25]'
      : arabicScale === 'lg'
      ? 'text-3xl sm:text-[38px] leading-[2.45]'
      : 'text-[28px] sm:text-[32px] leading-[2.35]';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={isAr ? duaa.titleAr : duaa.title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full sm:max-w-2xl max-h-[92vh] sm:max-h-[88vh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-[var(--bg-mushaf)] border border-[var(--border-subtle)] overflow-hidden shadow-2xl animate-reader-in">
        {/* Top Quiet Reader Bar */}
        <div className="px-5 sm:px-6 py-4 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="font-display text-xl sm:text-2xl font-semibold text-[var(--text-primary)] truncate leading-tight">
              {isAr ? duaa.titleAr : duaa.title}
            </h2>
            <p className="text-xs text-[var(--brass)] truncate mt-0.5">
              {isAr ? duaa.referenceAr : duaa.reference}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.duaaCloseReader}
            className="w-10 h-10 shrink-0 rounded-xl flex items-center justify-center text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Utility Controls Strip */}
        <div className="px-5 sm:px-6 py-2.5 border-b border-[var(--border-subtle)] flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-1 p-0.5 rounded-lg bg-[var(--bg-muted)]" role="group" aria-label={t.duaaArabicSize}>
            {(['sm', 'md', 'lg'] as const).map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => onChangeArabicScale(sz)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  arabicScale === sz
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {sz === 'sm' ? 'A−' : sz === 'md' ? 'A' : 'A+'}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1">
            {!isAr && (
              <button
                type="button"
                onClick={() => setShowMeaning((v) => !v)}
                className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-muted)] transition-colors cursor-pointer whitespace-nowrap"
              >
                {showMeaning ? t.duaaHideTranslation : t.duaaShowTranslation}
              </button>
            )}
            <button
              type="button"
              onClick={() => onToggleFavorite(duaa.id)}
              aria-label={t.savedCount}
              className={`w-9 h-9 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
                isFavorite
                  ? 'text-[var(--accent)] bg-[var(--bg-accent-soft)]'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]'
              }`}
            >
              <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() => onCopy(duaa)}
              aria-label={t.copyAyah}
              className="w-9 h-9 rounded-lg flex items-center justify-center text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] transition-colors cursor-pointer"
            >
              {copied ? (
                <Check className="w-4 h-4 text-[var(--accent)]" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {/* Serene Reading Body */}
        <div className="flex-1 overflow-y-auto px-6 sm:px-10 py-8 sm:py-10 space-y-7">
          <p
            className={`font-quran-hafs text-[var(--text-primary)] text-center whitespace-pre-line ${arabicSizeClass}`}
            dir="rtl"
            lang="ar"
          >
            {duaa.arabic}
          </p>

          {!isAr && showMeaning && (
            <div className="space-y-3 pt-6 border-t border-[var(--border-subtle)] max-w-xl mx-auto text-center">
              <p className="text-sm italic text-[var(--text-secondary)] leading-relaxed">
                {duaa.transliteration}
              </p>
              <p className="text-[15px] text-[var(--text-primary)] leading-relaxed">
                {duaa.translation}
              </p>
            </div>
          )}

          {/* Tactile Circular Repetition Counter */}
          <div className="pt-4 flex flex-col items-center gap-2.5">
            <button
              type="button"
              onClick={() => onTapCount(duaa)}
              aria-label={t.tapToCount}
              className="relative w-[72px] h-[72px] rounded-full flex items-center justify-center active:scale-95 transition-transform duration-150 cursor-pointer select-none focus:outline-none focus-visible:ring-4 focus-visible:ring-[var(--accent)]/35"
            >
              <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 72 72">
                <circle
                  cx="36"
                  cy="36"
                  r={ringRadius}
                  fill={done ? 'var(--bg-accent-soft)' : 'var(--bg-surface)'}
                  stroke="var(--border-subtle)"
                  strokeWidth="4"
                />
                <circle
                  cx="36"
                  cy="36"
                  r={ringRadius}
                  fill="none"
                  stroke={done ? 'var(--brass)' : 'var(--accent)'}
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeDasharray={ringCirc}
                  strokeDashoffset={ringCirc * (1 - progress)}
                  className="transition-[stroke-dashoffset,stroke] duration-150"
                />
              </svg>
              <span className="relative z-10 text-sm font-semibold tabular-nums text-[var(--text-primary)]">
                {done ? (
                  <Check className="w-5 h-5 text-[var(--accent)]" />
                ) : (
                  `${fmtNum(count)}/${fmtNum(target)}`
                )}
              </span>
            </button>

            <div className="flex items-center gap-3 text-xs text-[var(--text-muted)]">
              <span className={done ? 'text-[var(--brass)] font-medium' : ''}>
                {done
                  ? t.duaaRoundComplete
                  : `${t.recommendedCount}: ${fmtNum(target)} ${t.timesWord}`}
              </span>
              {count > 0 && (
                <button
                  type="button"
                  onClick={() => onResetCount(duaa.id)}
                  className="inline-flex items-center gap-1 hover:text-[var(--text-primary)] cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>{t.reset}</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Prev / Next Reader Navigation */}
        <div className="px-5 sm:px-6 py-3.5 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onPrev}
            disabled={total <= 1}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-muted)] disabled:opacity-40 transition-colors cursor-pointer whitespace-nowrap"
          >
            {isAr ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            <span>{t.duaaPrev}</span>
          </button>

          <span className="text-xs text-[var(--text-muted)] tabular-nums">
            {fmtNum(index + 1)} / {fmtNum(total)}
          </span>

          <button
            type="button"
            onClick={onNext}
            disabled={total <= 1}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-muted)] disabled:opacity-40 transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>{t.duaaNext}</span>
            {isAr ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </div>
  );
}
