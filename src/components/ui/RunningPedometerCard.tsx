import React from 'react';
import {
  Activity,
  ArrowLeftRight,
  Check,
  Footprints,
  Pause,
  Play,
  RotateCcw,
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
  locked?: boolean;
  onLog: (slot: ExerciseSlot, delta: number) => void;
  onSwapVariant: (slot: ExerciseSlot, variantId: ExerciseVariantId) => void;
}

export function RunningPedometerCard({
  slotProgress,
  catalogItem,
  locked = false,
  onLog,
  onSwapVariant,
}: RunningPedometerCardProps) {
  const pedometer = usePedometer({
    disabled: locked,
    onStepsRecorded: (steps) => onLog(slotProgress.slot, steps),
  });

  const isComplete = slotProgress.completedValue >= slotProgress.targetValue;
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

  return (
    <SystemCard tone={isComplete ? 'accent' : 'default'} padding="md">
      {/* Header Row */}
      <div className="flex flex-wrap items-start justify-between gap-2 mb-3.5">
        <div className="flex items-start gap-3 min-w-0 flex-1">
          <div
            className={`mt-0.5 w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 transition-colors ${
              isComplete
                ? 'bg-[#3B82F6] border-[#3B82F6] text-[#FFFFFF]'
                : 'bg-slate-50 dark:bg-[#1B263B] border-slate-200 dark:border-white/[0.08] text-[#3B82F6]'
            }`}
          >
            {isComplete ? (
              <Check size={18} strokeWidth={1.75} />
            ) : (
              <Footprints size={18} strokeWidth={1.75} />
            )}
          </div>

          <div className="min-w-0">
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">
              Running &amp; Cardio · {catalogItem.muscleGroup}
            </div>
            <h3 className="text-[16px] font-bold tracking-tight text-slate-900 dark:text-white truncate mt-0.5">
              {catalogItem.name}
            </h3>
          </div>
        </div>

        {!locked && (
          <button
            type="button"
            onClick={() => onSwapVariant(slotProgress.slot, 'plank')}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#3B82F6] hover:text-[#2563EB] shrink-0 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] rounded"
          >
            <ArrowLeftRight size={14} strokeWidth={1.75} />
            <span>Plank Alt</span>
          </button>
        )}
      </div>

      {/* Responsive Pedometer Telemetry Box */}
      <div className="p-3.5 sm:p-4 rounded-xl bg-slate-50 dark:bg-[#0B101B] border border-slate-200/80 dark:border-white/[0.06] mb-3.5">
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
                    className="h-full rounded-full bg-[#3B82F6] transition-[width] duration-100"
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
        <div className="mt-3.5 pt-3.5 border-t border-slate-200/80 dark:border-white/[0.06] space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center p-0.5 rounded-lg bg-white dark:bg-[#131B2E] border border-slate-200 dark:border-white/[0.08]">
              <button
                type="button"
                onClick={() => pedometer.setMode('sensor')}
                className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors ${
                  pedometer.mode === 'sensor'
                    ? 'bg-[#3B82F6] text-white'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Motion Sensor
              </button>
              <button
                type="button"
                onClick={() => pedometer.setMode('cadence')}
                className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors ${
                  pedometer.mode === 'cadence'
                    ? 'bg-[#3B82F6] text-white'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Cadence Pace
              </button>
            </div>

            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              {pedometer.mode === 'sensor'
                ? pedometer.sensorConfirmed
                  ? 'Sensor active'
                  : pedometer.sensorStatus === 'unsupported'
                    ? 'No sensor · Use Cadence'
                    : 'Ready for movement'
                : `${pedometer.pacePreset} spm`}
            </span>
          </div>

          {pedometer.mode === 'sensor' ? (
            <div className="grid grid-cols-3 gap-1.5">
              {sensitivityOptions.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => pedometer.setSensitivity(opt.value)}
                  className={`min-h-[34px] py-1 px-2 rounded-lg border text-[11px] font-semibold transition-colors ${
                    pedometer.sensitivity === opt.value
                      ? 'border-[#3B82F6] bg-[#3B82F6]/10 text-[#3B82F6]'
                      : 'border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#131B2E] text-slate-600 dark:text-slate-300'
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
                  className={`min-h-[34px] py-1 px-2 rounded-lg border text-[11px] font-semibold tabular-nums transition-colors ${
                    pedometer.pacePreset === opt.spm
                      ? 'border-[#3B82F6] bg-[#3B82F6]/10 text-[#3B82F6]'
                      : 'border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#131B2E] text-slate-600 dark:text-slate-300'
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
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#131B2E] text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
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
