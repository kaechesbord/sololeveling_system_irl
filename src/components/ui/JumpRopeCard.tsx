import React, { useEffect, useState } from 'react';
import {
  Activity,
  Check,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Zap,
} from 'lucide-react';
import {
  ExerciseCatalogItem,
  ExerciseSlot,
  ExerciseVariantId,
  Language,
  SlotProgress,
} from '@/src/types/system';
import { getTranslations } from '@/src/i18n/translations';
import { useJumpRope } from '@/src/hooks/useJumpRope';
import { SystemCard } from '@/src/components/ui/SystemCard';
import { ActionButton } from '@/src/components/ui/ActionButton';
import { ProgressRing } from '@/src/components/ui/ProgressRing';
import { TappableName } from '@/src/components/ui/TappableName';

interface JumpRopeCardProps {
  slotProgress: SlotProgress;
  catalogItem: ExerciseCatalogItem;
  defaultTargetValue: number;
  language?: Language;
  locked?: boolean;
  onLog: (slot: ExerciseSlot, delta: number) => void;
  onSetSlotValue: (slot: ExerciseSlot, exactValue: number) => void;
  onUpdateTarget: (slot: ExerciseSlot, nextTarget: number | null) => void;
  onSwapVariant: (slot: ExerciseSlot, variantId: ExerciseVariantId) => void;
}

export function JumpRopeCard({
  slotProgress,
  catalogItem,
  defaultTargetValue,
  language = 'en',
  locked = false,
  onLog,
  onSetSlotValue,
  onUpdateTarget,
  onSwapVariant,
}: JumpRopeCardProps) {
  const t = getTranslations(language);
  const exText = t.exercises.jump_rope;
  const [adjustOpen, setAdjustOpen] = useState(false);
  const [customOpen, setCustomOpen] = useState(false);
  const [customValue, setCustomValue] = useState('');
  const [targetInput, setTargetInput] = useState(String(slotProgress.targetValue));
  const [loggedInput, setLoggedInput] = useState(String(slotProgress.completedValue));

  useEffect(() => {
    setTargetInput(String(slotProgress.targetValue));
  }, [slotProgress.targetValue]);

  useEffect(() => {
    setLoggedInput(String(slotProgress.completedValue));
  }, [slotProgress.completedValue]);

  const jumpRope = useJumpRope({
    disabled: locked,
    completedValue: slotProgress.completedValue,
    onJumpsRecorded: (jumps) => onLog(slotProgress.slot, jumps),
  });

  const isComplete = slotProgress.completedValue >= slotProgress.targetValue;
  const isCustomTarget = slotProgress.targetValue !== defaultTargetValue;
  const pct = Math.min(
    100,
    Math.round(
      (slotProgress.completedValue / Math.max(1, slotProgress.targetValue)) * 100
    )
  );

  const mins = String(Math.floor(jumpRope.elapsedSeconds / 60)).padStart(2, '0');
  const secs = String(jumpRope.elapsedSeconds % 60).padStart(2, '0');

  const impulsePct = Math.min(100, Math.round((jumpRope.peakSignal / 24) * 100));

  const statusText = (() => {
    if (jumpRope.sensorStatus === 'denied') {
      return t.jumpRope.status.denied;
    }
    if (jumpRope.sensorStatus === 'unsupported') {
      return t.jumpRope.status.unsupported;
    }
    if (jumpRope.isNativeBackgroundSupported) {
      if (jumpRope.isActive) {
        return t.jumpRope.status.nativeActive;
      }
      return t.jumpRope.status.nativeIdle;
    }
    if (jumpRope.isActive) {
      return t.jumpRope.status.webActive;
    }
    return jumpRope.sensorConfirmed ? t.pedometer.status.webConfirmed : t.jumpRope.status.webReady;
  })();

  const handleModeSwitch = async (nextVariant: ExerciseVariantId) => {
    if (nextVariant === slotProgress.variantId || locked) return;
    if (jumpRope.isActive || jumpRope.sessionJumps > 0) {
      await jumpRope.resetSession();
    }
    onSwapVariant(slotProgress.slot, nextVariant);
  };

  const handleTargetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(targetInput);
    if (!Number.isFinite(parsed) || parsed < 25) return;
    onUpdateTarget(slotProgress.slot, parsed);
  };

  const handleLoggedExactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(loggedInput);
    if (!Number.isFinite(parsed) || parsed < 0) return;
    onSetSlotValue(slotProgress.slot, parsed);
  };

  const handleCustomDelta = (sign: 1 | -1) => {
    const parsed = Number(customValue);
    if (!Number.isFinite(parsed) || parsed <= 0) return;
    onLog(slotProgress.slot, sign * parsed);
    setCustomValue('');
    setCustomOpen(false);
  };

  return (
    <SystemCard tone={isComplete ? 'accent' : 'default'} padding="md">
      {/* Cardio Mode Selector (Preserves each exercise's own progress) */}
      {!locked && (
        <div className="mb-3 grid grid-cols-3 gap-1.5 p-1 rounded-[4px] bg-slate-100 dark:bg-[#040B1A] border border-slate-300/80 dark:border-[rgba(var(--sys-accent-rgb),0.22)]">
          <button
            type="button"
            onClick={() => handleModeSwitch('running')}
            className="min-h-[34px] px-2 rounded-[3px] text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap"
          >
            {t.quest.cardioModes.running}
          </button>
          <button
            type="button"
            aria-current="true"
            className="min-h-[34px] px-2 rounded-[3px] text-[11px] font-semibold bg-[var(--sys-accent-strong)] text-white whitespace-nowrap"
          >
            {t.quest.cardioModes.jump_rope}
          </button>
          <button
            type="button"
            onClick={() => handleModeSwitch('plank')}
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
              isComplete
                ? 'bg-[var(--sys-accent-strong)] border-[var(--sys-accent)] text-[#FFFFFF]'
                : 'bg-slate-50 dark:bg-[var(--sys-surface-elevated-dark)] border-slate-300/90 dark:border-[rgba(var(--sys-accent-rgb),0.3)] text-[var(--sys-accent-text)]'
            }`}
          >
            {isComplete ? (
              <Check size={18} strokeWidth={2} />
            ) : (
              <Zap size={18} strokeWidth={1.75} />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <TappableName
              text={t.jumpRope.subtitle}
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
          {!locked && (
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

      {/* Adjust Panel (Custom Target + Lower Logged Jumps) */}
      {adjustOpen && !locked && (
        <div className="mb-3.5 p-3 rounded-[4px] bg-slate-50 dark:bg-[#040B1A]/90 border border-slate-300/80 dark:border-[rgba(var(--sys-accent-rgb),0.25)] space-y-3">
          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="text-[11px] font-semibold text-slate-600 dark:text-[var(--sys-accent-text)]">
                {t.jumpRope.goalLabel}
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
                disabled={slotProgress.targetValue <= 25}
                onClick={() =>
                  onUpdateTarget(
                    slotProgress.slot,
                    Math.max(25, slotProgress.targetValue - 100)
                  )
                }
                className="px-2.5 tabular-nums"
              >
                -100
              </ActionButton>
              <ActionButton
                size="sm"
                variant="secondary"
                disabled={slotProgress.targetValue <= 25}
                onClick={() =>
                  onUpdateTarget(
                    slotProgress.slot,
                    Math.max(25, slotProgress.targetValue - 25)
                  )
                }
                className="px-2.5 tabular-nums"
              >
                -25
              </ActionButton>
              <form onSubmit={handleTargetSubmit} className="flex-1 flex items-center gap-1.5 min-w-0">
                <input
                  type="number"
                  inputMode="numeric"
                  min="25"
                  max="5000"
                  value={targetInput}
                  onChange={(e) => setTargetInput(e.target.value)}
                  aria-label={t.jumpRope.goalLabel}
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
                {t.jumpRope.lowerLoggedLabel}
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
                onClick={() => onLog(slotProgress.slot, -100)}
                className="px-2.5 tabular-nums"
              >
                -100
              </ActionButton>
              <ActionButton
                size="sm"
                variant="secondary"
                disabled={slotProgress.completedValue <= 0}
                onClick={() => onLog(slotProgress.slot, -25)}
                className="px-2.5 tabular-nums"
              >
                -25
              </ActionButton>
              <form onSubmit={handleLoggedExactSubmit} className="flex-1 flex items-center gap-1.5 min-w-0">
                <input
                  type="number"
                  inputMode="numeric"
                  min="0"
                  max="20000"
                  value={loggedInput}
                  onChange={(e) => setLoggedInput(e.target.value)}
                  aria-label={t.jumpRope.lowerLoggedLabel}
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

      {/* Telemetry & Pocket Jump Counter Box */}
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
              {t.jumpRope.ringLabel}
            </span>
          </ProgressRing>

          <div className="flex-1 min-w-0">
            <div className="text-[19px] sm:text-[21px] font-bold tabular-nums text-slate-900 dark:text-white leading-tight">
              {slotProgress.completedValue.toLocaleString()}
              <span className="text-[12px] font-medium text-slate-400 dark:text-slate-500 ml-1 whitespace-nowrap">
                / {slotProgress.targetValue.toLocaleString()} {t.common.units.jumps}
              </span>
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
              {t.jumpRope.pocketGuide}
            </div>

            {jumpRope.isActive && (
              <div className="mt-2">
                <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400 mb-1 tabular-nums">
                  <span>{t.jumpRope.impulseSignal}</span>
                  <span>{jumpRope.peakSignal.toFixed(1)} m/s²</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-[#131B2E] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[var(--sys-accent)] transition-[width] duration-100"
                    style={{ width: `${impulsePct}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 3-Column Live Session Stats */}
        <div className="grid grid-cols-3 gap-2 mt-3.5 pt-3 border-t border-slate-200/80 dark:border-white/[0.06] text-[11px] tabular-nums">
          <div>
            <div className="text-slate-400 dark:text-slate-500">{t.jumpRope.session}</div>
            <div className="font-semibold text-slate-900 dark:text-white text-[13px]">
              +{jumpRope.sessionJumps.toLocaleString()}
            </div>
          </div>
          <div>
            <div className="text-slate-400 dark:text-slate-500">{t.jumpRope.time}</div>
            <div className="font-mono-tabular font-semibold text-slate-900 dark:text-white text-[13px]">
              {mins}:{secs}
            </div>
          </div>
          <div>
            <div className="text-slate-400 dark:text-slate-500">{t.jumpRope.cadence}</div>
            <div className="font-semibold text-slate-900 dark:text-white text-[13px]">
              {jumpRope.liveJpm} {t.jumpRope.jpmUnit}
            </div>
          </div>
        </div>

        {/* Status & Controls */}
        <div className="mt-3.5 pt-3 border-t border-slate-200/80 dark:border-[rgba(var(--sys-accent-rgb),0.15)] space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <span className="font-medium text-[var(--sys-accent-text)]">
              {statusText}
            </span>
            <span className="text-slate-500 dark:text-slate-400">
              {t.jumpRope.vibrateRule}
            </span>
          </div>

          <div className="grid grid-cols-[1fr_auto_auto] gap-2">
            <ActionButton
              size="md"
              variant={jumpRope.isActive ? 'secondary' : 'primary'}
              disabled={locked}
              onClick={jumpRope.isActive ? jumpRope.pause : jumpRope.start}
              className="w-full"
            >
              {jumpRope.isActive ? (
                <>
                  <Pause size={16} strokeWidth={1.75} />
                  <span>{t.common.pause}</span>
                </>
              ) : (
                <>
                  <Play size={16} strokeWidth={1.75} />
                  <span>{t.jumpRope.startBtn}</span>
                </>
              )}
            </ActionButton>

            <ActionButton
              size="md"
              variant="secondary"
              disabled={locked}
              onClick={jumpRope.tapManualJump}
              title="+1"
              className="px-3"
            >
              <Activity size={16} strokeWidth={1.75} />
              <span>+1</span>
            </ActionButton>

            <button
              type="button"
              onClick={jumpRope.resetSession}
              aria-label={t.common.reset}
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-[5px] border border-slate-300/90 dark:border-[rgba(var(--sys-accent-rgb),0.3)] bg-white dark:bg-[var(--sys-surface-elevated-dark)] text-slate-500 dark:text-[var(--sys-accent-text)] hover:text-slate-900 dark:hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sys-accent)]"
            >
              <RotateCcw size={16} strokeWidth={1.75} />
            </button>
          </div>
        </div>
      </div>

      {/* Manual Quick Controls & -Lower / Custom Adjust */}
      <div className="flex items-center gap-2">
        {catalogItem.increments.map((amt) => (
          <ActionButton
            key={amt}
            size="sm"
            variant="secondary"
            disabled={locked}
            onClick={() => onLog(slotProgress.slot, amt)}
            className="flex-1 tabular-nums px-2"
          >
            +{amt}
          </ActionButton>
        ))}

        <button
          type="button"
          disabled={locked || slotProgress.completedValue <= 0}
          onClick={() => onLog(slotProgress.slot, -catalogItem.stepUndo)}
          aria-label={`-${catalogItem.stepUndo}`}
          className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-[5px] border border-slate-300/90 dark:border-[rgba(var(--sys-accent-rgb),0.3)] bg-slate-50 dark:bg-[var(--sys-surface-elevated-dark)] text-slate-600 dark:text-[var(--sys-accent-text)] hover:text-slate-900 dark:hover:text-white active:scale-[0.98] transition-all disabled:opacity-35 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sys-accent)]"
        >
          <Minus size={18} strokeWidth={1.75} />
        </button>

        <button
          type="button"
          disabled={locked}
          onClick={() => setCustomOpen((o) => !o)}
          aria-label="+"
          className={`min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-[5px] border transition-all active:scale-[0.98] disabled:opacity-35 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sys-accent)] ${
            customOpen
              ? 'border-[var(--sys-accent)] bg-[rgba(var(--sys-accent-rgb),0.15)] text-[var(--sys-accent-text)]'
              : 'border-slate-300/90 dark:border-[rgba(var(--sys-accent-rgb),0.3)] bg-slate-50 dark:bg-[var(--sys-surface-elevated-dark)] text-slate-600 dark:text-[var(--sys-accent-text)] hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Plus size={18} strokeWidth={1.75} />
        </button>
      </div>

      {customOpen && !locked && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleCustomDelta(1);
          }}
          className="mt-2.5 flex items-center gap-2"
        >
          <input
            type="number"
            inputMode="numeric"
            min="1"
            max="5000"
            value={customValue}
            onChange={(e) => setCustomValue(e.target.value)}
            placeholder={t.quest.amountPlaceholder(t.common.units.jumps)}
            className="flex-1 min-h-[40px] px-3 rounded-[4px] border border-slate-300 dark:border-[rgba(var(--sys-accent-rgb),0.3)] bg-slate-50 dark:bg-[#040B1A] text-[14px] text-slate-900 dark:text-white placeholder:text-slate-400 tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sys-accent)]"
          />
          <ActionButton
            type="button"
            size="sm"
            variant="secondary"
            disabled={slotProgress.completedValue <= 0}
            onClick={() => handleCustomDelta(-1)}
          >
            {t.quest.lowerBtn}
          </ActionButton>
          <ActionButton type="submit" size="sm" variant="primary">
            {t.quest.addBtn}
          </ActionButton>
        </form>
      )}
    </SystemCard>
  );
}
