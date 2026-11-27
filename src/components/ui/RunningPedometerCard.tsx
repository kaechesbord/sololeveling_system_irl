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
import { PacePreset, usePedometer } from '@/src/hooks/usePedometer';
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

  const mins = String(Math.floor(pedometer.elapsedSeconds / 60)).padStart(2, '0');
  const secs = String(pedometer.elapsedSeconds % 60).padStart(2, '0');

  const paceOptions: { label: string; spm: PacePreset }[] = [
    { label: 'Walk 110', spm: 110 },
    { label: 'Jog 150', spm: 150 },
    { label: 'Run 175', spm: 175 },
  ];

  return (
    <SystemCard tone={isComplete ? 'accent' : 'default'} padding="md">
      {/* Header Row */}
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex items-start gap-3 min-w-0">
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
            <span>Switch to Plank</span>
          </button>
        )}
      </div>

      {/* Live Pedometer Telemetry Box */}
      <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#0B101B] border border-slate-200/80 dark:border-white/[0.06] mb-3.5">
        <div className="flex items-center gap-4">
          <ProgressRing
            value={slotProgress.completedValue}
            max={slotProgress.targetValue}
            size={88}
            strokeWidth={7}
          >
            <span className="text-[15px] font-bold tabular-nums text-slate-900 dark:text-white leading-none">
              {Math.min(100, Math.round((slotProgress.completedValue / Math.max(1, slotProgress.targetValue)) * 100))}%
            </span>
            <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400 mt-1">
              Steps
            </span>
          </ProgressRing>

          <div className="flex-1 min-w-0 space-y-2">
            <div>
              <div className="text-[20px] font-bold tabular-nums text-slate-900 dark:text-white leading-tight">
                {slotProgress.completedValue.toLocaleString()}
                <span className="text-[12px] font-medium text-slate-400 dark:text-slate-500 ml-1">
                  / {slotProgress.targetValue.toLocaleString()} steps
                </span>
              </div>
              <div className="text-[12px] text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                {totalKm.toFixed(2)} / {targetKm.toFixed(2)} km estimated
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-200/80 dark:border-white/[0.06] text-[11px] tabular-nums">
              <div>
                <div className="text-slate-400 dark:text-slate-500">Session</div>
                <div className="font-semibold text-slate-900 dark:text-white">
                  +{pedometer.sessionSteps.toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-slate-400 dark:text-slate-500">Time</div>
                <div className="font-mono-tabular font-semibold text-slate-900 dark:text-white">
                  {mins}:{secs}
                </div>
              </div>
              <div>
                <div className="text-slate-400 dark:text-slate-500">Cadence</div>
                <div className="font-semibold text-slate-900 dark:text-white">
                  {pedometer.liveCadence} spm
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Pedometer Mode Selector & Primary Controls */}
        <div className="mt-4 pt-3.5 border-t border-slate-200/80 dark:border-white/[0.06] space-y-2.5">
          <div className="flex items-center justify-between gap-2">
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

            <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              {pedometer.mode === 'sensor'
                ? pedometer.sensorConfirmed
                  ? 'Accelerometer active'
                  : pedometer.sensorStatus === 'unsupported'
                    ? 'No sensor · Use Cadence'
                    : 'Phone motion ready'
                : `${pedometer.pacePreset} steps/min`}
            </span>
          </div>

          {pedometer.mode === 'cadence' && (
            <div className="grid grid-cols-3 gap-1.5">
              {paceOptions.map((opt) => (
                <button
                  key={opt.spm}
                  type="button"
                  onClick={() => pedometer.setPacePreset(opt.spm)}
                  className={`py-1.5 px-2 rounded-lg border text-[11px] font-semibold tabular-nums transition-colors ${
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

          <div className="flex items-center gap-2">
            <ActionButton
              size="sm"
              variant={pedometer.isActive ? 'secondary' : 'primary'}
              disabled={locked}
              onClick={pedometer.isActive ? pedometer.pause : pedometer.start}
              className="flex-1"
            >
              {pedometer.isActive ? (
                <>
                  <Pause size={16} strokeWidth={1.75} />
                  <span>Pause Pedometer</span>
                </>
              ) : (
                <>
                  <Play size={16} strokeWidth={1.75} />
                  <span>Start Pedometer</span>
                </>
              )}
            </ActionButton>

            <ActionButton
              size="sm"
              variant="secondary"
              disabled={locked}
              onClick={pedometer.tapManualStep}
              title="Record single stride manually"
            >
              <Activity size={16} strokeWidth={1.75} />
              <span>+1 Step</span>
            </ActionButton>

            <button
              type="button"
              onClick={pedometer.resetSession}
              aria-label="Reset pedometer session timer"
              className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#131B2E] text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
            >
              <RotateCcw size={16} strokeWidth={1.75} />
            </button>
          </div>
        </div>
      </div>

      {/* Quick Step Sync Buttons (Treadmill / Watch) */}
      <div className="flex items-center gap-2">
        {catalogItem.increments.map((amt) => (
          <ActionButton
            key={amt}
            size="sm"
            variant="secondary"
            disabled={locked}
            onClick={() => onLog(slotProgress.slot, amt)}
            className="flex-1 tabular-nums"
          >
            +{amt.toLocaleString()} steps
          </ActionButton>
        ))}
      </div>
    </SystemCard>
  );
}
