import {
  Loader2,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { UI_TEXT } from '../data/i18n';
import type { AppLanguage, AudioTrack } from '../types';

interface AdhanAudioBarProps {
  lang: AppLanguage;
  track: AudioTrack | null;
  isPlaying: boolean;
  isLoading: boolean;
  currentTime: number;
  duration: number;
  muted: boolean;
  error: string | null;
  canSkipPrev?: boolean;
  canSkipNext?: boolean;
  onPrev?: () => void;
  onNext?: () => void;
  onTogglePlay: () => void;
  onSeek: (time: number) => void;
  onToggleMute: () => void;
  onClose: () => void;
}

function fmtSec(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function AdhanAudioBar({
  lang,
  track,
  isPlaying,
  isLoading,
  currentTime,
  duration,
  muted,
  error,
  canSkipPrev = false,
  canSkipNext = false,
  onPrev,
  onNext,
  onTogglePlay,
  onSeek,
  onToggleMute,
  onClose,
}: AdhanAudioBarProps) {
  if (!track) return null;
  const t = UI_TEXT[lang];
  const isAr = lang === 'ar';

  return (
    <div
      className={`fixed bottom-[calc(3.75rem+env(safe-area-inset-bottom))] md:bottom-4 z-40 rounded-2xl bg-[var(--bg-surface)]/96 backdrop-blur-lg border border-[var(--accent)]/25 shadow-xl px-3.5 py-2.5 ${
        isAr
          ? 'left-2.5 right-2.5 md:right-auto md:left-6 md:w-[430px]'
          : 'left-2.5 right-2.5 md:left-auto md:right-6 md:w-[430px]'
      }`}
    >
      <div className="flex items-center gap-2.5">
        {canSkipPrev && onPrev && (
          <button
            type="button"
            onClick={onPrev}
            aria-label={t.previous}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] transition-colors shrink-0 cursor-pointer"
          >
            <SkipBack className={`w-4 h-4 ${isAr ? 'rotate-180' : ''}`} />
          </button>
        )}

        <button
          type="button"
          onClick={onTogglePlay}
          aria-label={isPlaying ? t.pause : t.play}
          className="w-10 h-10 rounded-xl bg-[var(--accent)] text-white flex items-center justify-center shrink-0 hover:bg-[var(--accent-hover)] transition-colors cursor-pointer"
        >
          {isLoading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : isPlaying ? (
            <Pause className="w-4 h-4" />
          ) : (
            <Play className="w-4 h-4" />
          )}
        </button>

        {canSkipNext && onNext && (
          <button
            type="button"
            onClick={onNext}
            aria-label={t.next}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] transition-colors shrink-0 cursor-pointer"
          >
            <SkipForward className={`w-4 h-4 ${isAr ? 'rotate-180' : ''}`} />
          </button>
        )}

        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-[var(--text-primary)] truncate leading-tight">
            {track.title}
          </p>
          <p className="text-xs text-[var(--text-muted)] truncate mt-0.5">
            {error ? error : track.subtitle}
          </p>

          {duration > 0 && !error && (
            <div className="flex items-center gap-2 mt-1" dir="ltr">
              <span className="text-[11px] tabular-nums text-[var(--text-muted)] w-8 shrink-0">
                {fmtSec(currentTime)}
              </span>
              <input
                type="range"
                min={0}
                max={duration}
                step={0.5}
                value={Math.min(currentTime, duration)}
                onChange={(e) => onSeek(Number(e.target.value))}
                aria-label="Seek audio"
                className="flex-1 h-1 accent-[var(--accent)] cursor-pointer"
              />
              <span className="text-[11px] tabular-nums text-[var(--text-muted)] w-8 text-right shrink-0">
                {fmtSec(duration)}
              </span>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muted ? 'Unmute' : 'Mute'}
          className="w-9 h-9 rounded-lg flex items-center justify-center text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] transition-colors shrink-0 cursor-pointer"
        >
          {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="w-9 h-9 rounded-lg flex items-center justify-center text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] transition-colors shrink-0 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
