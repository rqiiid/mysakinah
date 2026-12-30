import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Plus,
  RotateCcw,
  Trash2,
  Undo2,
  Vibrate,
  Volume2,
  VolumeX,
  Repeat,
  X,
} from 'lucide-react';
import { TASBIH_PRESETS, type TasbihPreset } from '../data/duaas';
import { toEasternArabicDigits, UI_TEXT } from '../data/i18n';
import {
  playBeadTapSound,
  playRoundCompleteSound,
  triggerHaptic,
} from '../services/tasbihFeedback';
import type { AppLanguage } from '../types';

interface TasbihCounterProps {
  lang: AppLanguage;
}

interface CustomTasbihPreset extends TasbihPreset {
  isCustom: true;
}

interface PersistedTasbihState {
  dateKey: string;
  presetId: string;
  count: number;
  todayTotal: number;
  rounds: number;
  targetOverride: number | null; // 0 = open/unlimited
  soundEnabled: boolean;
  vibrateEnabled: boolean;
  autoNext: boolean;
  customPresets: CustomTasbihPreset[];
}

const STORAGE_KEY = 'sakinah_tasbih_state_v2';
const TARGET_OPTIONS = [33, 34, 99, 100, 0] as const;

function getTodayKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;
}

function loadTasbihState(): PersistedTasbihState {
  const today = getTodayKey();
  const defaults: PersistedTasbihState = {
    dateKey: today,
    presetId: TASBIH_PRESETS[0].id,
    count: 0,
    todayTotal: 0,
    rounds: 0,
    targetOverride: null,
    soundEnabled: false,
    vibrateEnabled: true,
    autoNext: true,
    customPresets: [],
  };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<PersistedTasbihState>;
    const isSameDay = parsed.dateKey === today;
    return {
      ...defaults,
      ...parsed,
      dateKey: today,
      count: isSameDay && typeof parsed.count === 'number' ? Math.max(0, parsed.count) : 0,
      todayTotal:
        isSameDay && typeof parsed.todayTotal === 'number' ? Math.max(0, parsed.todayTotal) : 0,
      rounds: isSameDay && typeof parsed.rounds === 'number' ? Math.max(0, parsed.rounds) : 0,
      customPresets: Array.isArray(parsed.customPresets) ? parsed.customPresets : [],
    };
  } catch {
    return defaults;
  }
}

export function TasbihCounter({ lang }: TasbihCounterProps) {
  const t = UI_TEXT[lang];
  const isAr = lang === 'ar';

  const [state, setState] = useState<PersistedTasbihState>(() => loadTasbihState());
  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  const [rippleKey, setRippleKey] = useState(0);
  const [justCompleted, setJustCompleted] = useState(false);
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customPhrase, setCustomPhrase] = useState('');
  const [customNote, setCustomNote] = useState('');
  const [customTarget, setCustomTarget] = useState<number>(33);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  const allPresets = useMemo<(TasbihPreset | CustomTasbihPreset)[]>(
    () => [...TASBIH_PRESETS, ...state.customPresets],
    [state.customPresets]
  );

  const activePreset = useMemo(
    () => allPresets.find((p) => p.id === state.presetId) || allPresets[0],
    [allPresets, state.presetId]
  );

  const activeTarget = state.targetOverride !== null ? state.targetOverride : activePreset.target;
  const isUnlimited = activeTarget === 0;
  const fmtNum = (n: number) => (isAr ? toEasternArabicDigits(n) : String(n));

  useEffect(() => {
    if (!justCompleted) return;
    const timer = window.setTimeout(() => setJustCompleted(false), 1800);
    return () => window.clearTimeout(timer);
  }, [justCompleted]);

  const handleTap = useCallback(() => {
    const prev = stateRef.current;
    const currentList = [...TASBIH_PRESETS, ...prev.customPresets];
    const currIdx = Math.max(
      0,
      currentList.findIndex((p) => p.id === prev.presetId)
    );
    const currPreset = currentList[currIdx];
    const target = prev.targetOverride !== null ? prev.targetOverride : currPreset.target;
    const nextCount = prev.count + 1;
    const nextTotal = prev.todayTotal + 1;

    setRippleKey((k) => k + 1);

    if (target > 0 && nextCount >= target) {
      if (prev.soundEnabled) playRoundCompleteSound();
      if (prev.vibrateEnabled) triggerHaptic([28, 45, 28]);
      setJustCompleted(true);

      // Classic Fatimah Tasbih auto-advance flow: Subhanallah (33) -> Alhamdulillah (33) -> Allahu Akbar (34)
      let nextPresetId = prev.presetId;
      let nextTargetOverride = prev.targetOverride;
      if (prev.autoNext && currentList.length > 1) {
        if (currPreset.id === 'subhanallah') {
          nextPresetId = 'alhamdulillah';
          nextTargetOverride = null;
        } else if (currPreset.id === 'alhamdulillah') {
          nextPresetId = 'allahuakbar';
          nextTargetOverride = null;
        } else if (currPreset.id === 'allahuakbar') {
          nextPresetId = 'subhanallah';
          nextTargetOverride = null;
        }
      }

      const nextState: PersistedTasbihState = {
        ...prev,
        presetId: nextPresetId,
        targetOverride: nextTargetOverride,
        count: 0,
        todayTotal: nextTotal,
        rounds: prev.rounds + 1,
      };
      stateRef.current = nextState;
      setState(nextState);
      return;
    }

    if (prev.soundEnabled) playBeadTapSound();
    if (prev.vibrateEnabled) triggerHaptic(12);
    const nextState: PersistedTasbihState = {
      ...prev,
      count: nextCount,
      todayTotal: nextTotal,
    };
    stateRef.current = nextState;
    setState(nextState);
  }, []);

  const handleUndo = useCallback(() => {
    setState((prev) => {
      if (prev.count <= 0) return prev;
      return {
        ...prev,
        count: prev.count - 1,
        todayTotal: Math.max(0, prev.todayTotal - 1),
      };
    });
  }, []);

  // Spacebar keyboard shortcut on desktop for calm eyes-closed counting
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code !== 'Space' && e.key !== ' ') return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON') {
        return;
      }
      e.preventDefault();
      handleTap();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleTap]);

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const phrase = customPhrase.trim();
    if (!phrase) return;
    const newPreset: CustomTasbihPreset = {
      id: `custom-${Date.now()}`,
      arabic: phrase,
      transliteration: phrase,
      meaning: customNote.trim() || (isAr ? 'ذكر مخصص' : 'Custom dhikr'),
      meaningAr: customNote.trim() || 'ذكر مخصص',
      target: customTarget,
      isCustom: true,
    };
    setState((prev) => ({
      ...prev,
      customPresets: [...prev.customPresets, newPreset],
      presetId: newPreset.id,
      targetOverride: null,
      count: 0,
    }));
    setCustomPhrase('');
    setCustomNote('');
    setCustomTarget(33);
    setShowCustomForm(false);
  };

  const handleDeleteCustom = (id: string) => {
    setState((prev) => {
      const remaining = prev.customPresets.filter((p) => p.id !== id);
      const nextPresetId = prev.presetId === id ? TASBIH_PRESETS[0].id : prev.presetId;
      return {
        ...prev,
        customPresets: remaining,
        presetId: nextPresetId,
        targetOverride: prev.presetId === id ? null : prev.targetOverride,
        count: prev.presetId === id ? 0 : prev.count,
      };
    });
  };

  // Ring math
  const size = 296;
  const center = size / 2;
  const ringRadius = 122;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const progress = isUnlimited ? 0 : Math.min(1, state.count / activeTarget);

  // Delicate bead markers around circumference for targets <= 34
  const showBeadMarkers = !isUnlimited && activeTarget <= 34;
  const beads = useMemo(() => {
    if (!showBeadMarkers) return [];
    const arr: Array<{ x: number; y: number; active: boolean; current: boolean }> = [];
    for (let i = 0; i < activeTarget; i++) {
      const angle = (i / activeTarget) * Math.PI * 2 - Math.PI / 2;
      arr.push({
        x: center + Math.cos(angle) * ringRadius,
        y: center + Math.sin(angle) * ringRadius,
        active: i < state.count,
        current: i === state.count,
      });
    }
    return arr;
  }, [showBeadMarkers, activeTarget, state.count, center, ringRadius]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch animate-gentle-in">
      {/* Main Serene Tasbih Dial */}
      <section className="lg:col-span-7 rounded-3xl bg-[var(--bg-mushaf)] border border-[var(--border-subtle)] p-6 sm:p-8 flex flex-col items-center justify-between text-center gap-6">
        {/* Active Dhikr Typography */}
        <div className="space-y-2 max-w-lg min-h-[104px] flex flex-col justify-center">
          <p
            className="font-arabic text-3xl sm:text-4xl text-[var(--text-primary)] leading-[1.85]"
            dir="rtl"
            lang="ar"
          >
            {activePreset.arabic}
          </p>
          {!isAr && activePreset.transliteration !== activePreset.arabic && (
            <p className="text-base font-medium text-[var(--accent)]">
              {activePreset.transliteration}
            </p>
          )}
          <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
            {isAr ? activePreset.meaningAr : activePreset.meaning}
          </p>
        </div>

        {/* Transient round completion message (calm, unboxed) */}
        <div className="h-5 flex items-center justify-center">
          {justCompleted ? (
            <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--brass)] animate-gentle-in">
              <Check className="w-3.5 h-3.5" />
              <span>{t.tasbihCompletedBanner}</span>
            </p>
          ) : (
            <p className="text-xs text-[var(--text-muted)]">{t.tasbihTapCenterHint}</p>
          )}
        </div>

        {/* Tactile Circular Bead Dial */}
        <button
          type="button"
          onClick={handleTap}
          aria-label={t.tapToCount}
          className="relative w-[264px] h-[264px] sm:w-[296px] sm:h-[296px] rounded-full flex items-center justify-center focus:outline-none focus-visible:ring-4 focus-visible:ring-[var(--accent)]/35 active:scale-[0.97] transition-transform duration-150 cursor-pointer select-none touch-manipulation"
        >
          {/* Compositor-only ripple ring on every tap */}
          {rippleKey > 0 && (
            <span
              key={rippleKey}
              aria-hidden="true"
              className={`absolute inset-4 rounded-full border-2 pointer-events-none animate-tasbih-ripple ${
                justCompleted ? 'border-[var(--brass)]' : 'border-[var(--accent)]'
              }`}
            />
          )}

          <svg
            className="absolute inset-0 w-full h-full"
            viewBox={`0 0 ${size} ${size}`}
            aria-hidden="true"
          >
            {/* Calm inner tactile surface */}
            <circle
              cx={center}
              cy={center}
              r={ringRadius - 18}
              fill="var(--bg-surface)"
              stroke="var(--border-subtle)"
              strokeWidth="1"
            />
            {/* Outer subtle halo track */}
            <circle
              cx={center}
              cy={center}
              r={ringRadius}
              fill="none"
              stroke="var(--border-subtle)"
              strokeWidth={showBeadMarkers ? '1.5' : '6'}
            />

            {showBeadMarkers ? (
              beads.map((bead, idx) => (
                <circle
                  key={idx}
                  cx={bead.x}
                  cy={bead.y}
                  r={bead.active ? 5.2 : bead.current ? 4.4 : 3.4}
                  fill={
                    bead.active
                      ? 'var(--accent)'
                      : bead.current
                      ? 'var(--brass)'
                      : 'var(--bg-muted)'
                  }
                  stroke={
                    bead.active
                      ? 'var(--accent)'
                      : bead.current
                      ? 'var(--brass)'
                      : 'var(--border-subtle)'
                  }
                  strokeWidth="1"
                  className="transition-[fill,stroke] duration-150"
                />
              ))
            ) : !isUnlimited ? (
              <>
                <circle
                  cx={center}
                  cy={center}
                  r={ringRadius}
                  fill="none"
                  stroke={justCompleted ? 'var(--brass)' : 'var(--accent)'}
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringCircumference * (1 - progress)}
                  transform={`rotate(-90 ${center} ${center})`}
                  className="transition-[stroke-dashoffset,stroke] duration-150"
                />
                {/* Subtle thirds tick marks for 99/100 */}
                {[33, 66].map((mark) => {
                  const angle = (mark / activeTarget) * Math.PI * 2 - Math.PI / 2;
                  const x1 = center + Math.cos(angle) * (ringRadius - 8);
                  const y1 = center + Math.sin(angle) * (ringRadius - 8);
                  const x2 = center + Math.cos(angle) * (ringRadius + 8);
                  const y2 = center + Math.sin(angle) * (ringRadius + 8);
                  return (
                    <line
                      key={mark}
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      stroke="var(--brass)"
                      strokeWidth="1.5"
                      strokeOpacity="0.65"
                    />
                  );
                })}
              </>
            ) : (
              <circle
                cx={center}
                cy={center}
                r={ringRadius}
                fill="none"
                stroke="var(--accent)"
                strokeWidth="4"
                strokeOpacity="0.45"
                strokeDasharray="6 10"
              />
            )}
          </svg>

          <div className="relative z-10 flex flex-col items-center gap-1.5 px-6">
            <span className="text-6xl sm:text-7xl font-semibold text-[var(--text-primary)] tabular-nums leading-none tracking-tight">
              {fmtNum(state.count)}
            </span>
            <span className="text-xs font-medium text-[var(--text-muted)] tabular-nums">
              {isUnlimited
                ? t.tasbihOpenTarget
                : `${t.ofWord} ${fmtNum(activeTarget)}`}
            </span>
          </div>
        </button>

        {/* Quiet inline stats row (zero boxes/pills) */}
        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-[var(--text-secondary)]">
          <span className="tabular-nums">
            {t.tasbihTodayTotal}:{' '}
            <strong className="font-semibold text-[var(--text-primary)]">
              {fmtNum(state.todayTotal)}
            </strong>
          </span>
          <span aria-hidden="true" className="text-[var(--border-subtle)]">
            ·
          </span>
          <span className="tabular-nums">
            {t.tasbihRounds}:{' '}
            <strong className="font-semibold text-[var(--text-primary)]">
              {fmtNum(state.rounds)}
            </strong>
          </span>
        </div>

        {/* Target Selector & Quick Actions */}
        <div className="w-full max-w-md space-y-4 pt-3 border-t border-[var(--border-subtle)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-[var(--text-muted)] shrink-0">{t.targetWord}</span>
            <div className="flex items-center gap-1 p-1 rounded-xl bg-[var(--bg-muted)]">
              {TARGET_OPTIONS.map((opt) => {
                const selected = activeTarget === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() =>
                      setState((prev) => ({
                        ...prev,
                        targetOverride: opt,
                        count: opt > 0 && prev.count >= opt ? 0 : prev.count,
                      }))
                    }
                    className={`min-w-[40px] py-1.5 px-2.5 rounded-lg text-xs font-medium tabular-nums transition-colors cursor-pointer whitespace-nowrap ${
                      selected
                        ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {opt === 0 ? '∞' : fmtNum(opt)}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={handleUndo}
              disabled={state.count <= 0}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-medium text-[var(--text-secondary)] bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-muted)] disabled:opacity-40 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Undo2 className="w-3.5 h-3.5" />
              <span>{t.tasbihUndo}</span>
            </button>

            <button
              type="button"
              onClick={() => setState((prev) => ({ ...prev, count: 0 }))}
              disabled={state.count <= 0}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-medium text-[var(--text-secondary)] bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-muted)] disabled:opacity-40 transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{t.tasbihResetRound}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                setState((prev) => ({ ...prev, count: 0, todayTotal: 0, rounds: 0 }))
              }
              disabled={state.todayTotal <= 0 && state.rounds <= 0}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] disabled:opacity-40 transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>{t.tasbihResetAll}</span>
            </button>
          </div>

          {/* Feedback Toggles */}
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 pt-1">
            <button
              type="button"
              onClick={() =>
                setState((prev) => {
                  const next = !prev.soundEnabled;
                  if (next) playBeadTapSound();
                  return { ...prev, soundEnabled: next };
                })
              }
              className={`inline-flex items-center gap-1.5 text-xs font-medium py-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                state.soundEnabled
                  ? 'text-[var(--accent)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              {state.soundEnabled ? (
                <Volume2 className="w-3.5 h-3.5" />
              ) : (
                <VolumeX className="w-3.5 h-3.5" />
              )}
              <span>{t.tasbihSound}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                setState((prev) => {
                  const next = !prev.vibrateEnabled;
                  if (next) triggerHaptic(14);
                  return { ...prev, vibrateEnabled: next };
                })
              }
              className={`inline-flex items-center gap-1.5 text-xs font-medium py-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                state.vibrateEnabled
                  ? 'text-[var(--accent)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Vibrate className="w-3.5 h-3.5" />
              <span>{t.tasbihVibrate}</span>
            </button>

            <button
              type="button"
              onClick={() => setState((prev) => ({ ...prev, autoNext: !prev.autoNext }))}
              className={`inline-flex items-center gap-1.5 text-xs font-medium py-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                state.autoNext
                  ? 'text-[var(--accent)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Repeat className="w-3.5 h-3.5" />
              <span>{t.tasbihAutoNext}</span>
            </button>
          </div>

          <p className="hidden md:block text-[11px] text-[var(--text-muted)]">
            {t.tasbihSpaceHint}
          </p>
        </div>
      </section>

      {/* Right Column: Clean Adhkar Presets + Custom Dhikr */}
      <section className="lg:col-span-5 rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] overflow-hidden flex flex-col">
        <div className="px-6 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between gap-3">
          <h2 className="font-display text-2xl font-semibold text-[var(--text-primary)] leading-tight">
            {t.adhkarPresets}
          </h2>
          <button
            type="button"
            onClick={() => setShowCustomForm((s) => !s)}
            className="inline-flex items-center gap-1 px-3 py-1.5 min-h-[36px] rounded-xl text-xs font-medium text-[var(--accent)] bg-[var(--bg-accent-soft)] hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap"
          >
            {showCustomForm ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
            <span>{showCustomForm ? t.tasbihCancel : t.tasbihAddCustom}</span>
          </button>
        </div>

        {showCustomForm && (
          <form
            onSubmit={handleAddCustom}
            className="px-6 py-4 bg-[var(--bg-muted)]/50 border-b border-[var(--border-subtle)] space-y-3 animate-gentle-in"
          >
            <input
              type="text"
              required
              value={customPhrase}
              onChange={(e) => setCustomPhrase(e.target.value)}
              placeholder={t.tasbihCustomPlaceholder}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
            />
            <div className="flex gap-2">
              <input
                type="text"
                value={customNote}
                onChange={(e) => setCustomNote(e.target.value)}
                placeholder={t.tasbihCustomMeaningPlaceholder}
                className="flex-1 min-w-0 px-3.5 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
              />
              <select
                value={customTarget}
                onChange={(e) => setCustomTarget(Number(e.target.value))}
                aria-label={t.targetWord}
                className="px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)] tabular-nums cursor-pointer"
              >
                {TARGET_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt === 0 ? t.tasbihOpenTarget : fmtNum(opt)}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[var(--accent)] text-white text-xs font-semibold hover:bg-[var(--accent-hover)] transition-colors cursor-pointer"
              >
                {t.tasbihSaveCustom}
              </button>
            </div>
          </form>
        )}

        <div className="divide-y divide-[var(--border-subtle)] flex-1 overflow-y-auto">
          {allPresets.map((p) => {
            const isSelected = p.id === activePreset.id;
            const isCustom = 'isCustom' in p && p.isCustom;
            return (
              <div
                key={p.id}
                className={`flex items-center transition-colors ${
                  isSelected ? 'bg-[var(--bg-accent-soft)]' : 'hover:bg-[var(--bg-muted)]/50'
                }`}
              >
                <button
                  type="button"
                  onClick={() =>
                    setState((prev) => ({
                      ...prev,
                      presetId: p.id,
                      targetOverride: null,
                      count: 0,
                    }))
                  }
                  className={`flex-1 min-w-0 px-6 py-4 flex items-center justify-between gap-4 cursor-pointer min-h-[68px] ${
                    isAr ? 'text-right' : 'text-left'
                  }`}
                >
                  <div className="min-w-0 space-y-0.5">
                    <p
                      className={`text-sm font-semibold truncate ${
                        isSelected ? 'text-[var(--accent)]' : 'text-[var(--text-primary)]'
                      }`}
                    >
                      {isAr ? p.arabic : p.transliteration}
                    </p>
                    <p className="text-xs text-[var(--text-muted)] truncate">
                      {isAr ? p.meaningAr : p.meaning} ·{' '}
                      {p.target === 0 ? t.tasbihOpenTarget : fmtNum(p.target)}
                    </p>
                  </div>
                  {!isAr && (
                    <span
                      className="font-arabic text-xl text-[var(--accent)] shrink-0 max-w-[140px] truncate"
                      dir="rtl"
                      lang="ar"
                    >
                      {p.arabic}
                    </span>
                  )}
                </button>
                {isCustom && (
                  <button
                    type="button"
                    onClick={() => handleDeleteCustom(p.id)}
                    aria-label={t.tasbihDeleteCustom}
                    className="w-10 h-10 shrink-0 me-3 rounded-xl flex items-center justify-center text-[var(--text-muted)] hover:text-red-600 hover:bg-[var(--bg-muted)] transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
