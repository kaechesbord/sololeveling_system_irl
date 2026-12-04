import React, { useEffect, useState } from 'react';
import {
  Activity,
  Check,
  Footprints,
  Pause,
  Play,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import {
  ExerciseCatalogItem,
  ExerciseSlot,
  ExerciseVariantId,
  SlotProgress,
} from '@/src/types/system';
import { stepsToKm } from '@/src/utils/systemMath';
import {
  PacePreset,
  SensitivityLevel,
  usePedometer,
} from '@/src/hooks/usePedometer';
import { SystemCard } from '@/src/components/ui/SystemCard';
import { ActionButton } from '@/src/components/ui/ActionButton';
import { ProgressRing } from '@/src/components/ui/ProgressRing';

interface RunningPedometerCardProps {
  slotProgress: SlotProgress;
  catalogItem: ExerciseCatalogItem;
  defaultTargetValue: number;
  locked?: boolean;
  onLog: (slot: ExerciseSlot, delta: number) => void;
  onSetSlotValue: (slot: ExerciseSlot, exactValue: number) => void;
  onUpdateTarget: (slot: ExerciseSlot, nextTarget: number | null) => void;
  onSwapVariant: (slot: ExerciseSlot, variantId: ExerciseVariantId) => void;
}

export function RunningPedometerCard({
  slotProgress,
  catalogItem,
  defaultTargetValue,
  locked = false,
  onLog,
  onSetSlotValue,
  onUpdateTarget,
  onSwapVariant,
}: RunningPedometerCardProps) {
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
    disabled: locked,
    onStepsRecorded: (steps) => onLog(slotProgress.slot, steps),
  });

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

  const mins = String(Math.floor(pedometer.elapsedSeconds / 60)).padStart(2, '0');
  const secs = String(pedometer.elapsedSeconds % 60).padStart(2, '0');

  const paceOptions: { label: string; spm: PacePreset }[] = [
    { label: 'Walk 110', spm: 110 },
    { label: 'Jog 150', spm: 150 },
    { label: 'Run 175', spm: 175 },
  ];

  const sensitivityOptions: { label: string; value: SensitivityLevel }[] = [
    { label: 'Walk', value: 'walk' },
    { label: 'Balanced', value: 'balanced' },
    { label: 'Run', value: 'run' },
  ];

  const motionBarPct = Math.min(100, Math.round((pedometer.motionImpulse / 3) * 100));

  const statusText = (() => {
    if (pedometer.mode === 'cadence') {
      return `${pedometer.pacePreset} spm`;
    }
    if (pedometer.sensorStatus === 'denied') {
      return 'Allow Physical Activity';
    }
    if (pedometer.sensorStatus === 'unsupported') {
      return 'No sensor · Use Cadence';
    }
    if (pedometer.isNativeBackgroundSupported) {
      if (pedometer.isActive) return 'Tracking · Safe to lock screen';
      return 'Counts even with screen off';
    }
    return pedometer.sensorConfirmed ? 'Sensor active' : 'Ready for movement';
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

  const handleModeSwitch = (nextVariant: ExerciseVariantId) => {
    if (nextVariant === slotProgress.variantId || locked) return;
    if (pedometer.isActive || pedometer.sessionSteps > 0) {
      pedometer.resetSession();
    }
    onSwapVariant(slotProgress.slot, nextVariant);
  };

  return (
    <SystemCard tone={isComplete ? 'accent' : 'default'} padding="md">
      {/* Cardio Mode Selector (Preserves each exercise's own progress) */}
      {!locked && (
        <div className="mb-3 grid grid-cols-3 gap-1.5 p-1 rounded-[4px] bg-slate-100 dark:bg-[#040B1A] border border-slate-300/80 dark:border-[rgba(var(--sys-accent-rgb),0.22)]">
          <button
            type="button"
            aria-current="true"
            className="min-h-[34px] px-2 rounded-[3px] text-[11px] font-semibold bg-[var(--sys-accent-strong)] text-white whitespace-nowrap"
          >
            Running
          </button>
          <button
            type="button"
            onClick={() => handleModeSwitch('jump_rope')}
            className="min-h-[34px] px-2 rounded-[3px] text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap"
          >
            Jump Rope
          </button>
          <button
            type="button"
            onClick={() => handleModeSwitch('plank')}
            className="min-h-[34px] px-2 rounded-[3px] text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap"
          >
            Plank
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
              <Footprints size={18} strokeWidth={1.75} />
            )}
          </div>

          <div className="min-w-0">
            <div className="text-[11px] font-medium text-slate-500 dark:text-[var(--sys-accent-muted)] truncate">
              Running &amp; Cardio · {catalogItem.muscleGroup}
            </div>
            <h3 className="text-[16px] font-bold tracking-tight text-slate-900 dark:text-[#F0F7FF] truncate mt-0.5">
              {catalogItem.name}
            </h3>
            {slotProgress.manaReduced && (
              <div className="text-[11px] font-semibold text-[var(--sys-accent-text)] mt-0.5">
                Mana Potion (-25% Target)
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
              <span>{adjustOpen ? 'Done' : 'Adjust'}</span>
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

      {adjustOpen && !locked && (
        <div className="mb-3.5 p-3 rounded-[4px] bg-slate-50 dark:bg-[#040B1A]/90 border border-slate-300/80 dark:border-[rgba(var(--sys-accent-rgb),0.25)] space-y-3">
          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="text-[11px] font-semibold text-slate-600 dark:text-[var(--sys-accent-text)]">
                Daily Step Goal
                {isCustomTarget && <span className="ml-1.5 text-[var(--sys-accent)]">· Custom</span>}
              </span>
              {isCustomTarget && (
                <button
                  type="button"
                  onClick={() => onUpdateTarget(slotProgress.slot, null)}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--sys-accent-text)] hover:underline"
                >
                  <RotateCcw size={12} strokeWidth={1.75} />
                  <span>Reset ({defaultTargetValue.toLocaleString()})</span>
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
                  aria-label="Set daily step target"
                  className="w-full min-w-[60px] min-h-[36px] px-2 rounded-[4px] border border-slate-300 dark:border-[rgba(var(--sys-accent-rgb),0.3)] bg-white dark:bg-[var(--sys-surface-elevated-dark)] text-[13px] font-semibold text-center text-slate-900 dark:text-white tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sys-accent)]"
                />
                <ActionButton type="submit" size="sm" variant="primary" className="px-2.5">
                  Set
                </ActionButton>
              </form>
            </div>
          </div>

          <div className="pt-2.5 border-t border-slate-200/80 dark:border-[rgba(var(--sys-accent-rgb),0.15)]">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="text-[11px] font-semibold text-slate-600 dark:text-[var(--sys-accent-text)]">
                Lower or Edit Logged Steps
              </span>
              {slotProgress.completedValue > 0 && (
                <button
                  type="button"
                  onClick={() => onSetSlotValue(slotProgress.slot, 0)}
                  className="text-[11px] font-semibold text-slate-500 hover:text-[#EF4444]"
                >
                  Clear to 0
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
                  aria-label="Set logged step count"
                  className="w-full min-w-[60px] min-h-[36px] px-2 rounded-[4px] border border-slate-300 dark:border-[rgba(var(--sys-accent-rgb),0.3)] bg-white dark:bg-[var(--sys-surface-elevated-dark)] text-[13px] font-semibold text-center text-slate-900 dark:text-white tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sys-accent)]"
                />
                <ActionButton type="submit" size="sm" variant="secondary" className="px-2.5">
                  Save
                </ActionButton>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Responsive Pedometer Telemetry Box */}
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
              Steps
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
              {totalKm.toFixed(2)} / {targetKm.toFixed(2)} km estimated
            </div>

            {pedometer.isActive && pedometer.mode === 'sensor' && (
              <div className="mt-2">
                <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400 mb-1 tabular-nums">
                  <span>Motion Signal</span>
                  <span>{pedometer.motionImpulse.toFixed(1)} m/s²</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-[#131B2E] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[var(--sys-accent)] transition-[width] duration-100"
                    style={{ width: `${motionBarPct}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 3-Column Live Session Stats */}
        <div className="grid grid-cols-3 gap-2 mt-3.5 pt-3 border-t border-slate-200/80 dark:border-white/[0.06] text-[11px] tabular-nums">
          <div>
            <div className="text-slate-400 dark:text-slate-500">Session</div>
            <div className="font-semibold text-slate-900 dark:text-white text-[13px]">
              +{pedometer.sessionSteps.toLocaleString()}
            </div>
          </div>
          <div>
            <div className="text-slate-400 dark:text-slate-500">Time</div>
            <div className="font-mono-tabular font-semibold text-slate-900 dark:text-white text-[13px]">
              {mins}:{secs}
            </div>
          </div>
          <div>
            <div className="text-slate-400 dark:text-slate-500">Cadence</div>
            <div className="font-semibold text-slate-900 dark:text-white text-[13px]">
              {pedometer.liveCadence} spm
            </div>
          </div>
        </div>

        {/* Pedometer Mode & Sensitivity Controls */}
        <div className="mt-3.5 pt-3.5 border-t border-slate-200/80 dark:border-[rgba(var(--sys-accent-rgb),0.15)] space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center p-0.5 rounded-[4px] bg-white dark:bg-[var(--sys-surface-elevated-dark)] border border-slate-300 dark:border-[rgba(var(--sys-accent-rgb),0.25)]">
              <button
                type="button"
                onClick={() => pedometer.setMode('sensor')}
                className={`px-2.5 py-1 text-[11px] font-semibold rounded-[3px] transition-colors ${
                  pedometer.mode === 'sensor'
                    ? 'bg-[var(--sys-accent-strong)] text-white'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Motion Sensor
              </button>
              <button
                type="button"
                onClick={() => pedometer.setMode('cadence')}
                className={`px-2.5 py-1 text-[11px] font-semibold rounded-[3px] transition-colors ${
                  pedometer.mode === 'cadence'
                    ? 'bg-[var(--sys-accent-strong)] text-white'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Cadence Pace
              </button>
            </div>

            <span className="text-[11px] text-slate-500 dark:text-[var(--sys-accent-muted)]">
              {statusText}
            </span>
          </div>

          {pedometer.mode === 'sensor' ? (
            <div className="grid grid-cols-3 gap-1.5">
              {sensitivityOptions.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => pedometer.setSensitivity(opt.value)}
                  className={`min-h-[34px] py-1 px-2 rounded-[4px] border text-[11px] font-semibold transition-colors ${
                    pedometer.sensitivity === opt.value
                      ? 'border-[var(--sys-accent)] bg-[rgba(var(--sys-accent-rgb),0.15)] text-[var(--sys-accent-text)]'
                      : 'border-slate-300/80 dark:border-[rgba(var(--sys-accent-rgb),0.2)] bg-white dark:bg-[var(--sys-surface-elevated-dark)] text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {opt.label} Mode
                </button>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-1.5">
              {paceOptions.map((opt) => (
                <button
                  key={opt.spm}
                  type="button"
                  onClick={() => pedometer.setPacePreset(opt.spm)}
                  className={`min-h-[34px] py-1 px-2 rounded-[4px] border text-[11px] font-semibold tabular-nums transition-colors ${
                    pedometer.pacePreset === opt.spm
                      ? 'border-[var(--sys-accent)] bg-[rgba(var(--sys-accent-rgb),0.15)] text-[var(--sys-accent-text)]'
                      : 'border-slate-300/80 dark:border-[rgba(var(--sys-accent-rgb),0.2)] bg-white dark:bg-[var(--sys-surface-elevated-dark)] text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}

          {/* Responsive Action Controls */}
          <div className="grid grid-cols-[1fr_auto_auto] gap-2">
            <ActionButton
              size="md"
              variant={pedometer.isActive ? 'secondary' : 'primary'}
              disabled={locked}
              onClick={pedometer.isActive ? pedometer.pause : pedometer.start}
              className="w-full"
            >
              {pedometer.isActive ? (
                <>
                  <Pause size={16} strokeWidth={1.75} />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play size={16} strokeWidth={1.75} />
                  <span>Start Pedometer</span>
                </>
              )}
            </ActionButton>

            <ActionButton
              size="md"
              variant="secondary"
              disabled={locked}
              onClick={pedometer.tapManualStep}
              title="Record single stride manually"
              className="px-3"
            >
              <Activity size={16} strokeWidth={1.75} />
              <span>+1</span>
            </ActionButton>

            <button
              type="button"
              onClick={pedometer.resetSession}
              aria-label="Reset pedometer session timer"
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-[5px] border border-slate-300/90 dark:border-[rgba(var(--sys-accent-rgb),0.3)] bg-white dark:bg-[var(--sys-surface-elevated-dark)] text-slate-500 dark:text-[var(--sys-accent-text)] hover:text-slate-900 dark:hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sys-accent)]"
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
            +{amt >= 1000 ? `${amt / 1000}k` : amt} steps
          </ActionButton>
        ))}
      </div>
    </SystemCard>
  );
}
