import React, { useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Footprints,
  Lock,
  PauseCircle,
  Play,
  Radio,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Square,
} from 'lucide-react';
import {
  ExerciseCatalogItem,
  ExerciseSlot,
  ExerciseVariantId,
  Language,
  SlotProgress,
} from '@/src/types/system';
import { getTranslations } from '@/src/i18n/translations';
import { stepsToKm } from '@/src/utils/systemMath';
import { usePedometer } from '@/src/hooks/usePedometer';
import { SystemCard } from '@/src/components/ui/SystemCard';
import { ActionButton } from '@/src/components/ui/ActionButton';
import { ProgressRing } from '@/src/components/ui/ProgressRing';
import { TappableName } from '@/src/components/ui/TappableName';

interface RunningPedometerCardProps {
  slotProgress: SlotProgress;
  catalogItem: ExerciseCatalogItem;
  defaultTargetValue: number;
  language?: Language;
  locked?: boolean;
  disableMetaControls?: boolean;
  onLog: (slot: ExerciseSlot, delta: number) => void;
  onSetSlotValue: (slot: ExerciseSlot, exactValue: number) => void;
  onUpdateTarget: (slot: ExerciseSlot, nextTarget: number | null) => void;
  onSwapVariant: (slot: ExerciseSlot, variantId: ExerciseVariantId) => void;
}

function formatDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const m = String(Math.floor(safe / 60)).padStart(2, '0');
  const s = String(safe % 60).padStart(2, '0');
  return `${m}:${s}`;
}

export function RunningPedometerCard({
  slotProgress,
  catalogItem,
  defaultTargetValue,
  language = 'en',
  locked = false,
  disableMetaControls = false,
  onLog,
  onSetSlotValue,
  onUpdateTarget,
  onSwapVariant,
}: RunningPedometerCardProps) {
  const t = getTranslations(language);
  const exText = t.exercises.running;
  const [adjustOpen, setAdjustOpen] = useState(false);
  const [targetInput, setTargetInput] = useState(String(slotProgress.targetValue));
  const [loggedInput, setLoggedInput] = useState(String(slotProgress.completedValue));

  useEffect(() => {
    setTargetInput(String(slotProgress.targetValue));
  }, [slotProgress.targetValue]);

  useEffect(() => {
    setLoggedInput(String(slotProgress.completedValue));
  }, [slotProgress.completedValue]);

  const pedometer = usePedometer({
    consumerId: 'daily_running',
    disabled: locked,
    completedValue: slotProgress.completedValue,
    targetValue: slotProgress.targetValue,
    onStepsRecorded: (steps) => onLog(slotProgress.slot, steps),
  });

  useEffect(() => {
    if (pedometer.isActive && adjustOpen) {
      setAdjustOpen(false);
    }
  }, [pedometer.isActive, adjustOpen]);

  const isComplete = slotProgress.completedValue >= slotProgress.targetValue;
  const isCustomTarget = slotProgress.targetValue !== defaultTargetValue;
  const totalKm = stepsToKm(slotProgress.completedValue);
  const targetKm = stepsToKm(slotProgress.targetValue);
  const pct = Math.min(
    100,
    Math.round(
      (slotProgress.completedValue / Math.max(1, slotProgress.targetValue)) * 100
    )
  );

  const statusText = (() => {
    if (pedometer.sensorStatus === 'denied') {
      return t.pedometer.status.denied;
    }
    if (pedometer.sensorStatus === 'unsupported') {
      return t.pedometer.status.unsupported;
    }
    if (pedometer.isNativeBackgroundSupported) {
      return pedometer.isActive
        ? t.pedometer.status.nativeActive
        : t.pedometer.status.nativeIdle;
    }
    return pedometer.sensorConfirmed
      ? t.pedometer.status.webConfirmed
      : t.pedometer.status.webReady;
  })();

  const handleTargetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(targetInput);
    if (!Number.isFinite(parsed) || parsed < 100) return;
    onUpdateTarget(slotProgress.slot, parsed);
  };

  const handleLoggedExactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(loggedInput);
    if (!Number.isFinite(parsed) || parsed < 0) return;
    onSetSlotValue(slotProgress.slot, parsed);
  };

  const handleModeSwitch = async (nextVariant: ExerciseVariantId) => {
    if (nextVariant === slotProgress.variantId || locked || disableMetaControls || pedometer.isActive) return;
    await pedometer.resetSession();
    onSwapVariant(slotProgress.slot, nextVariant);
  };

  const quartileSteps = [25, 50, 75, 100] as const;

  return (
    <SystemCard tone={isComplete || pedometer.isActive ? 'accent' : 'default'} padding="md">
      {/* Cardio Mode Selector (Locked during active pocket tracking) */}
      {!locked && !disableMetaControls && !pedometer.isActive && (
        <div className="mb-3 grid grid-cols-3 gap-1.5 p-1 rounded-[4px] bg-slate-100 dark:bg-[#040B1A] border border-slate-300/80 dark:border-[rgba(var(--sys-accent-rgb),0.22)]">
          <button
            type="button"
            aria-current="true"
            className="min-h-[34px] px-2 rounded-[3px] text-[11px] font-semibold bg-[var(--sys-accent-strong)] text-white whitespace-nowrap"
          >
            {t.quest.cardioModes.running}
          </button>
          <button
            type="button"
            onClick={() => void handleModeSwitch('jump_rope')}
            className="min-h-[34px] px-2 rounded-[3px] text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap"
          >
            {t.quest.cardioModes.jump_rope}
          </button>
          <button
            type="button"
            onClick={() => void handleModeSwitch('plank')}
            className="min-h-[34px] px-2 rounded-[3px] text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap"
          >
            {t.quest.cardioModes.plank}
          </button>
        </div>
      )}

      {/* Header Row */}
      <div className="flex flex-wrap items-start justify-between gap-2 mb-3.5">
        <div className="flex items-start gap-3 min-w-0 flex-1">
          <div
            className={`mt-0.5 w-10 h-10 rounded-[4px] border flex items-center justify-center shrink-0 transition-colors ${
              isComplete || pedometer.isActive
                ? 'bg-[var(--sys-accent-strong)] border-[var(--sys-accent)] text-[#FFFFFF]'
                : 'bg-slate-50 dark:bg-[var(--sys-surface-elevated-dark)] border-slate-300/90 dark:border-[rgba(var(--sys-accent-rgb),0.3)] text-[var(--sys-accent-text)]'
            }`}
          >
            {isComplete ? (
              <Check size={18} strokeWidth={2} />
            ) : (
              <Footprints size={18} strokeWidth={1.75} />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <TappableName
              text={`${t.pedometer.subtitle} · ${exText.muscleGroup}`}
              className="text-[11px] font-medium text-slate-500 dark:text-[var(--sys-accent-muted)]"
            />
            <h3 className="mt-0.5 min-w-0">
              <TappableName
                text={exText.name}
                className="text-[16px] font-bold tracking-tight text-slate-900 dark:text-[#F0F7FF]"
              />
            </h3>
            {slotProgress.manaReduced && (
              <div className="text-[11px] font-semibold text-[var(--sys-accent-text)] mt-0.5">
                {t.quest.manaPotionBadge}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 py-1">
          {!locked && !disableMetaControls && !pedometer.isActive && (
            <button
              type="button"
              onClick={() => setAdjustOpen((a) => !a)}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400 hover:text-[var(--sys-accent-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sys-accent)] rounded"
            >
              <SlidersHorizontal size={13} strokeWidth={1.75} />
              <span>{adjustOpen ? t.common.done : t.common.adjust}</span>
            </button>
          )}

          <span
            aria-hidden="true"
            className={`w-6 h-6 rounded-[3px] border flex items-center justify-center shrink-0 transition-colors ${
              isComplete
                ? 'border-[var(--sys-accent)] bg-[rgba(var(--sys-accent-rgb),0.15)] text-[var(--sys-accent-text)]'
                : 'border-slate-300 dark:border-[rgba(var(--sys-accent-rgb),0.3)] text-transparent'
            }`}
          >
            <Check size={14} strokeWidth={2.25} />
          </span>
        </div>
      </div>

      {adjustOpen && !locked && !disableMetaControls && !pedometer.isActive && (
        <div className="mb-3.5 p-3 rounded-[4px] bg-slate-50 dark:bg-[#040B1A]/90 border border-slate-300/80 dark:border-[rgba(var(--sys-accent-rgb),0.25)] space-y-3">
          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="text-[11px] font-semibold text-slate-600 dark:text-[var(--sys-accent-text)]">
                {t.pedometer.goalLabel}
                {isCustomTarget && (
                  <span className="ml-1.5 text-[var(--sys-accent)]">{t.quest.customBadge}</span>
                )}
              </span>
              {isCustomTarget && (
                <button
                  type="button"
                  onClick={() => onUpdateTarget(slotProgress.slot, null)}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--sys-accent-text)] hover:underline"
                >
                  <RotateCcw size={12} strokeWidth={1.75} />
                  <span>
                    {t.common.reset} ({defaultTargetValue.toLocaleString()})
                  </span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <ActionButton
                size="sm"
                variant="secondary"
                disabled={slotProgress.targetValue <= 100}
                onClick={() =>
                  onUpdateTarget(
                    slotProgress.slot,
                    Math.max(100, slotProgress.targetValue - 500)
                  )
                }
                className="px-2.5 tabular-nums"
              >
                -500
              </ActionButton>
              <ActionButton
                size="sm"
                variant="secondary"
                disabled={slotProgress.targetValue <= 100}
                onClick={() =>
                  onUpdateTarget(
                    slotProgress.slot,
                    Math.max(100, slotProgress.targetValue - 100)
                  )
                }
                className="px-2.5 tabular-nums"
              >
                -100
              </ActionButton>
              <form onSubmit={handleTargetSubmit} className="flex-1 flex items-center gap-1.5 min-w-0">
                <input
                  type="number"
                  inputMode="numeric"
                  min="100"
                  max="50000"
                  value={targetInput}
                  onChange={(e) => setTargetInput(e.target.value)}
                  aria-label={t.pedometer.goalLabel}
                  className="w-full min-w-[60px] min-h-[36px] px-2 rounded-[4px] border border-slate-300 dark:border-[rgba(var(--sys-accent-rgb),0.3)] bg-white dark:bg-[var(--sys-surface-elevated-dark)] text-[13px] font-semibold text-center text-slate-900 dark:text-white tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sys-accent)]"
                />
                <ActionButton type="submit" size="sm" variant="primary" className="px-2.5">
                  {t.common.set}
                </ActionButton>
              </form>
            </div>
          </div>

          <div className="pt-2.5 border-t border-slate-200/80 dark:border-[rgba(var(--sys-accent-rgb),0.15)]">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="text-[11px] font-semibold text-slate-600 dark:text-[var(--sys-accent-text)]">
                {t.pedometer.lowerLoggedLabel}
              </span>
              {slotProgress.completedValue > 0 && (
                <button
                  type="button"
                  onClick={() => onSetSlotValue(slotProgress.slot, 0)}
                  className="text-[11px] font-semibold text-slate-500 hover:text-[#EF4444]"
                >
                  {t.common.clearToZero}
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <ActionButton
                size="sm"
                variant="secondary"
                disabled={slotProgress.completedValue <= 0}
                onClick={() => onLog(slotProgress.slot, -500)}
                className="px-2.5 tabular-nums"
              >
                -500
              </ActionButton>
              <ActionButton
                size="sm"
                variant="secondary"
                disabled={slotProgress.completedValue <= 0}
                onClick={() => onLog(slotProgress.slot, -100)}
                className="px-2.5 tabular-nums"
              >
                -100
              </ActionButton>
              <form onSubmit={handleLoggedExactSubmit} className="flex-1 flex items-center gap-1.5 min-w-0">
                <input
                  type="number"
                  inputMode="numeric"
                  min="0"
                  max="100000"
                  value={loggedInput}
                  onChange={(e) => setLoggedInput(e.target.value)}
                  aria-label={t.pedometer.lowerLoggedLabel}
                  className="w-full min-w-[60px] min-h-[36px] px-2 rounded-[4px] border border-slate-300 dark:border-[rgba(var(--sys-accent-rgb),0.3)] bg-white dark:bg-[var(--sys-surface-elevated-dark)] text-[13px] font-semibold text-center text-slate-900 dark:text-white tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sys-accent)]"
                />
                <ActionButton type="submit" size="sm" variant="secondary" className="px-2.5">
                  {t.common.save}
                </ActionButton>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* STATE 1: ACTIVE POCKET SENSOR MODE (Minimal, Zero Rapidly Changing Counters, Touch Locked) */}
      {pedometer.isActive ? (
        <div className="p-4 rounded-[4px] bg-[#040B1A] border border-[var(--sys-accent)] space-y-4">
          <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[rgba(var(--sys-accent-rgb),0.25)]">
            <span className="font-display text-[11px] sm:text-[12px] font-bold tracking-[0.12em] uppercase text-[var(--sys-accent-text)]">
              [ {t.pedometer.activeHeader} ]
            </span>
            <Lock size={14} strokeWidth={1.75} className="text-[var(--sys-accent-text)] shrink-0" />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[3px] border text-[11.5px] font-semibold ${
                pedometer.pocketState === 'resting'
                  ? 'border-amber-400/50 bg-amber-500/10 text-amber-300'
                  : 'border-[rgba(var(--sys-accent-rgb),0.45)] bg-[rgba(var(--sys-accent-rgb),0.14)] text-[var(--sys-accent-text)]'
              }`}
            >
              {pedometer.pocketState === 'resting' ? (
                <PauseCircle size={13} strokeWidth={2} />
              ) : (
                <Radio size={13} strokeWidth={2} />
              )}
              <span>
                {pedometer.pocketState === 'resting'
                  ? t.pedometer.autoResting
                  : t.pedometer.trackingMotion}
              </span>
            </span>

            {(pedometer.wakeLockActive || pedometer.isNativeBackgroundSupported) && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[3px] border border-white/15 bg-white/[0.04] text-[11px] font-medium text-slate-300">
                <ShieldCheck size={13} strokeWidth={1.75} className="text-[var(--sys-accent-text)]" />
                <span>
                  {pedometer.isNativeBackgroundSupported
                    ? t.pedometer.nativeBgActive
                    : t.pedometer.wakeLockOn}
                </span>
              </span>
            )}
          </div>

          {/* Static 25% / 50% / 75% / 100% Milestone Blocks */}
          <div>
            <div className="grid grid-cols-4 gap-1.5 mb-1.5">
              {quartileSteps.map((q) => {
                const reached = pedometer.reachedQuartile >= q;
                return (
                  <div
                    key={q}
                    className={`py-1.5 rounded-[3px] border text-center text-[11px] font-mono-tabular font-bold transition-colors ${
                      reached
                        ? 'border-[var(--sys-accent)] bg-[rgba(var(--sys-accent-rgb),0.22)] text-[#F0F7FF]'
                        : 'border-white/10 bg-white/[0.02] text-slate-500'
                    }`}
                  >
                    {q}%
                  </div>
                );
              })}
            </div>
            <p className="text-[11px] text-slate-400">
              {t.pedometer.milestoneRule}
            </p>
          </div>

          <p className="text-[11px] text-slate-400 leading-snug">
            {t.pedometer.touchLockedHint}
          </p>

          <ActionButton
            size="md"
            variant="danger"
            fullWidth
            onClick={() => void pedometer.finishWorkout()}
          >
            <Square size={15} strokeWidth={2} />
            <span>{t.pedometer.finishWorkoutBtn}</span>
          </ActionButton>
        </div>
      ) : pedometer.summary !== null ? (
        /* STATE 2: POST-WORKOUT SUMMARY */
        <div className="p-4 rounded-[4px] bg-slate-50 dark:bg-[#040B1A]/90 border border-[var(--sys-accent)] space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[13px] font-bold text-[var(--sys-accent-text)]">
              <CheckCircle2 size={16} strokeWidth={2} />
              <span>{t.pedometer.summaryTitle}</span>
            </div>
            <span className="text-[11px] font-mono-tabular text-slate-500 dark:text-slate-400">
              {pedometer.summary.dailyCompleted.toLocaleString()} /{' '}
              {pedometer.summary.targetValue.toLocaleString()}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 tabular-nums">
            <div className="p-2.5 rounded-[4px] bg-white dark:bg-[var(--sys-surface-elevated-dark)] border border-slate-200 dark:border-white/[0.08]">
              <div className="text-[10.5px] text-slate-500 dark:text-slate-400">
                {t.pedometer.totalSteps}
              </div>
              <div className="text-[16px] font-bold text-slate-900 dark:text-white mt-0.5">
                +{pedometer.summary.totalCount.toLocaleString()}
              </div>
            </div>

            <div className="p-2.5 rounded-[4px] bg-white dark:bg-[var(--sys-surface-elevated-dark)] border border-slate-200 dark:border-white/[0.08]">
              <div className="text-[10.5px] text-slate-500 dark:text-slate-400">
                {t.pedometer.estimatedDistance}
              </div>
              <div className="text-[16px] font-bold text-slate-900 dark:text-white mt-0.5">
                {(pedometer.summary.estimatedKm ?? 0).toFixed(2)} km
              </div>
            </div>

            <div className="p-2.5 rounded-[4px] bg-white dark:bg-[var(--sys-surface-elevated-dark)] border border-slate-200 dark:border-white/[0.08]">
              <div className="text-[10.5px] text-slate-500 dark:text-slate-400">
                {t.pedometer.avgPace}
              </div>
              <div className="text-[16px] font-bold text-slate-900 dark:text-white mt-0.5">
                {pedometer.summary.avgPace} {t.pedometer.spmUnit}
              </div>
            </div>

            <div className="p-2.5 rounded-[4px] bg-white dark:bg-[var(--sys-surface-elevated-dark)] border border-slate-200 dark:border-white/[0.08]">
              <div className="text-[10.5px] text-slate-500 dark:text-slate-400">
                {t.pedometer.activeTime}
              </div>
              <div className="text-[15px] font-mono-tabular font-bold text-slate-900 dark:text-white mt-0.5">
                {formatDuration(pedometer.summary.activeSeconds)}
              </div>
            </div>

            <div className="p-2.5 rounded-[4px] bg-white dark:bg-[var(--sys-surface-elevated-dark)] border border-slate-200 dark:border-white/[0.08]">
              <div className="text-[10.5px] text-slate-500 dark:text-slate-400">
                {t.pedometer.restTime}
              </div>
              <div className="text-[15px] font-mono-tabular font-bold text-slate-900 dark:text-white mt-0.5">
                {formatDuration(pedometer.summary.restSeconds)}
              </div>
            </div>

            <div className="p-2.5 rounded-[4px] bg-white dark:bg-[var(--sys-surface-elevated-dark)] border border-slate-200 dark:border-white/[0.08]">
              <div className="text-[10.5px] text-slate-500 dark:text-slate-400">
                {t.pedometer.restPauses}
              </div>
              <div className="text-[15px] font-bold text-slate-900 dark:text-white mt-0.5">
                {pedometer.summary.restPauses}
              </div>
            </div>
          </div>

          <ActionButton
            size="md"
            variant="primary"
            fullWidth
            onClick={pedometer.clearSummary}
          >
            {t.pedometer.summaryDoneBtn}
          </ActionButton>
        </div>
      ) : (
        /* STATE 3: IDLE UNIFIED FUTURISTIC SYSTEM PEDOMETER */
        <>
          <div className="p-3.5 sm:p-4 rounded-[4px] bg-slate-50 dark:bg-[#040B1A]/85 border border-slate-300/80 dark:border-[rgba(var(--sys-accent-rgb),0.25)] mb-3.5">
            <div className="flex items-center gap-3.5 sm:gap-4">
              <ProgressRing
                value={slotProgress.completedValue}
                max={slotProgress.targetValue}
                size={76}
                strokeWidth={6}
              >
                <span className="text-[14px] font-bold tabular-nums text-slate-900 dark:text-white leading-none">
                  {pct}%
                </span>
                <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400 mt-0.5">
                  {t.pedometer.ringLabel}
                </span>
              </ProgressRing>

              <div className="flex-1 min-w-0">
                <div className="text-[19px] sm:text-[21px] font-bold tabular-nums text-slate-900 dark:text-white leading-tight">
                  {slotProgress.completedValue.toLocaleString()}
                  <span className="text-[12px] font-medium text-slate-400 dark:text-slate-500 ml-1 whitespace-nowrap">
                    / {slotProgress.targetValue.toLocaleString()}
                  </span>
                </div>
                <div className="text-[12px] text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                  {t.pedometer.kmEstimated(totalKm.toFixed(2), targetKm.toFixed(2))}
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                  {t.pedometer.pocketGuide}
                </p>
              </div>
            </div>

            <div className="mt-3.5 pt-3 border-t border-slate-200/80 dark:border-[rgba(var(--sys-accent-rgb),0.15)] space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <span className="font-medium text-[var(--sys-accent-text)]">
                  {statusText}
                </span>
                <span className="text-slate-500 dark:text-slate-400">
                  {t.pedometer.milestoneRule}
                </span>
              </div>

              <div className="grid grid-cols-[1fr_auto] gap-2">
                <ActionButton
                  size="md"
                  variant="primary"
                  disabled={locked}
                  onClick={() => void pedometer.start()}
                  className="w-full"
                >
                  <Play size={16} strokeWidth={1.75} />
                  <span>{t.pedometer.startBtn}</span>
                </ActionButton>

                <button
                  type="button"
                  disabled={locked}
                  onClick={() => void pedometer.resetSession()}
                  aria-label={t.common.reset}
                  className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-[5px] border border-slate-300/90 dark:border-[rgba(var(--sys-accent-rgb),0.3)] bg-white dark:bg-[var(--sys-surface-elevated-dark)] text-slate-500 dark:text-[var(--sys-accent-text)] hover:text-slate-900 dark:hover:text-white transition-colors disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sys-accent)]"
                >
                  <RotateCcw size={16} strokeWidth={1.75} />
                </button>
              </div>
            </div>
          </div>

          {/* Quick Step Sync Buttons (Treadmill / Watch) */}
          <div className="grid grid-cols-3 gap-2">
            {catalogItem.increments.map((amt) => (
              <ActionButton
                key={amt}
                size="sm"
                variant="secondary"
                disabled={locked}
                onClick={() => onLog(slotProgress.slot, amt)}
                className="w-full tabular-nums px-2"
              >
                +{amt >= 1000 ? `${amt / 1000}k` : amt} {t.common.unitsShort.steps}
              </ActionButton>
            ))}
          </div>
        </>
      )}
    </SystemCard>
  );
}
