import React, { useEffect, useState } from 'react';
import {
  AlertOctagon,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Footprints,
  Lock,
  PauseCircle,
  Play,
  Radio,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Square,
} from 'lucide-react';
import { Language, PenaltyQuestState } from '@/src/types/system';
import { getTranslations } from '@/src/i18n/translations';
import { isPenaltyEscalated, stepsToKm } from '@/src/utils/systemMath';
import { usePedometer } from '@/src/hooks/usePedometer';
import { SystemCard } from '@/src/components/ui/SystemCard';
import { ActionButton } from '@/src/components/ui/ActionButton';
import { StatBar } from '@/src/components/ui/StatBar';
import { ExerciseCountdownTimer } from '@/src/components/ui/ExerciseCountdownTimer';

interface PenaltyRecoveryCardProps {
  penaltyQuest: PenaltyQuestState;
  language?: Language;
  onLogPenaltyTask: (task: 'mobility' | 'walk', delta: number) => void;
}

export function PenaltyRecoveryCard({
  penaltyQuest,
  language = 'en',
  onLogPenaltyTask,
}: PenaltyRecoveryCardProps) {
  const t = getTranslations(language);
  const ct = t.quest.countdown;
  const [walkManualOpen, setWalkManualOpen] = useState(false);

  const { tasks } = penaltyQuest;
  const mobilityDone = tasks.mobilityMinutes >= tasks.mobilityTarget;
  const walkDone = tasks.walkSteps >= tasks.walkTargetSteps;
  const remainingMobilityMinutes = Math.max(0, tasks.mobilityTarget - tasks.mobilityMinutes);

  const escalated = isPenaltyEscalated(penaltyQuest);
  const restoreDays = Math.floor((penaltyQuest.previousStreak ?? 0) / 2);

  const pedometer = usePedometer({
    consumerId: 'penalty_walk',
    disabled: walkDone,
    completedValue: tasks.walkSteps,
    targetValue: tasks.walkTargetSteps,
    onStepsRecorded: (steps) => onLogPenaltyTask('walk', steps),
  });

  useEffect(() => {
    if (walkDone && pedometer.isActive) {
      void pedometer.finishWorkout();
    }
  }, [pedometer, walkDone]);

  const walkStatusText = (() => {
    if (pedometer.sensorStatus === 'denied') return t.pedometer.status.denied;
    if (pedometer.sensorStatus === 'unsupported') return t.pedometer.status.unsupported;
    if (pedometer.isNativeBackgroundSupported) {
      return pedometer.isActive
        ? t.pedometer.status.nativeActive
        : t.quest.penaltyWalkStatusReady;
    }
    return pedometer.sensorConfirmed
      ? t.pedometer.status.webConfirmed
      : t.quest.penaltyWalkStatusReady;
  })();

  const quartileSteps = [25, 50, 75, 100] as const;

  return (
    <SystemCard tone="danger">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-2.5 mb-3">
        <div className="flex items-start gap-3 min-w-0 flex-1">
          <div className="w-10 h-10 rounded-[4px] bg-[#EF4444]/10 border border-[#EF4444]/40 text-[#EF4444] flex items-center justify-center shrink-0">
            <ShieldAlert size={18} strokeWidth={1.75} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-[15px] font-bold text-[#EF4444]">{t.quest.penaltyTitle}</h2>
              <span
                className={`px-2 py-0.5 rounded-[3px] text-[10.5px] font-bold border ${
                  escalated
                    ? 'bg-[#EF4444] border-[#EF4444] text-white'
                    : 'bg-[#EF4444]/12 border-[#EF4444]/40 text-[#DC2626] dark:text-[#FCA5A5]'
                }`}
              >
                {escalated ? t.quest.penaltyReduction75 : t.quest.penaltyReduction50}
              </span>
            </div>
            <p className="text-[12px] text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
              {t.quest.penaltyDesc}
            </p>
          </div>
        </div>
      </div>

      {/* Same-Day Redemption OR Day-2+ Escalation Notice */}
      <div
        className={`mb-3.5 p-2.5 rounded-[4px] border flex items-start gap-2 text-[11.5px] leading-snug ${
          escalated
            ? 'bg-[#EF4444]/12 border-[#EF4444]/45 text-[#B91C1C] dark:text-[#FCA5A5]'
            : 'bg-amber-500/10 border-amber-500/35 text-amber-800 dark:text-amber-200'
        }`}
      >
        {escalated ? (
          <AlertOctagon size={15} strokeWidth={2} className="shrink-0 mt-0.5 text-[#EF4444]" />
        ) : (
          <Sparkles size={15} strokeWidth={2} className="shrink-0 mt-0.5 text-amber-500" />
        )}
        <span className="font-medium">
          {escalated
            ? t.quest.penaltyEscalatedBanner
            : t.quest.penaltySameDayBanner(restoreDays)}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-3 border-t border-[#EF4444]/20">
        {/* Task 1: Mobility & Joint Stretch Countdown */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2 text-[13px]">
            <div className="flex items-center gap-1.5 font-semibold text-slate-900 dark:text-white">
              {mobilityDone && <Check size={15} className="text-emerald-500 shrink-0" />}
              <span>{t.quest.penaltyMobility}</span>
            </div>
            <span className="font-mono-tabular text-[12px] font-bold text-slate-600 dark:text-slate-300">
              {tasks.mobilityMinutes} / {tasks.mobilityTarget} {t.quest.minUnit}
            </span>
          </div>

          <StatBar
            value={tasks.mobilityMinutes}
            max={tasks.mobilityTarget}
            height="sm"
            tone={mobilityDone ? 'accent' : 'danger'}
            ariaLabel={t.quest.penaltyMobility}
          />

          <ExerciseCountdownTimer
            storageKey="penalty-mobility"
            durationSeconds={Math.max(60, remainingMobilityMinutes * 60)}
            language={language}
            defaultPrepEnabled={false}
            disabled={mobilityDone}
            tone="danger"
            hint={t.quest.penaltyMobilityHint}
            onComplete={(completedSec) =>
              onLogPenaltyTask('mobility', Math.max(1, Math.round(completedSec / 60)))
            }
            manualControls={
              <div className="flex items-center gap-2">
                <ActionButton
                  size="sm"
                  variant="secondary"
                  className="flex-1 tabular-nums"
                  disabled={mobilityDone}
                  onClick={() => onLogPenaltyTask('mobility', 5)}
                >
                  +5 {t.quest.minUnit}
                </ActionButton>
                <ActionButton
                  size="sm"
                  variant="secondary"
                  className="flex-1 tabular-nums"
                  disabled={mobilityDone}
                  onClick={() => onLogPenaltyTask('mobility', 10)}
                >
                  +10 {t.quest.minUnit}
                </ActionButton>
              </div>
            }
          />
        </div>

        {/* Task 2: Recovery Walk (Pocket Pedometer Sensor + Manual Log Fallback) */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2 text-[13px]">
            <div className="flex items-center gap-1.5 font-semibold text-slate-900 dark:text-white">
              {walkDone ? (
                <Check size={15} className="text-emerald-500 shrink-0" />
              ) : (
                <Footprints size={15} className="text-[#EF4444] shrink-0" />
              )}
              <span>{t.quest.penaltyWalk}</span>
            </div>
            <span className="font-mono-tabular text-[12px] font-bold text-slate-600 dark:text-slate-300">
              {tasks.walkSteps.toLocaleString()} / {tasks.walkTargetSteps.toLocaleString()}{' '}
              {t.quest.stepsUnit}
            </span>
          </div>

          <StatBar
            value={tasks.walkSteps}
            max={tasks.walkTargetSteps}
            height="sm"
            tone={walkDone ? 'accent' : 'danger'}
            ariaLabel={t.quest.penaltyWalk}
          />

          {pedometer.isActive ? (
            <div className="p-3.5 rounded-[4px] bg-[#19090D] border border-[#EF4444] space-y-3">
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#EF4444]/30">
                <span className="font-display text-[11px] font-bold tracking-[0.1em] uppercase text-[#FCA5A5]">
                  [ {t.quest.penaltyWalkActiveHeader} ]
                </span>
                <Lock size={14} strokeWidth={1.75} className="text-[#FCA5A5] shrink-0" />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[3px] border text-[11px] font-semibold ${
                    pedometer.pocketState === 'resting'
                      ? 'border-amber-400/50 bg-amber-500/10 text-amber-300'
                      : 'border-[#EF4444]/60 bg-[#EF4444]/15 text-[#FCA5A5]'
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
                  <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-[3px] border border-white/15 bg-white/[0.04] text-[10.5px] font-medium text-slate-300">
                    <ShieldCheck size={12} strokeWidth={1.8} className="text-[#FCA5A5]" />
                    <span>
                      {pedometer.isNativeBackgroundSupported
                        ? t.pedometer.nativeBgActive
                        : t.pedometer.wakeLockOn}
                    </span>
                  </span>
                )}
              </div>

              <div className="grid grid-cols-4 gap-1.5">
                {quartileSteps.map((q) => {
                  const reached = pedometer.reachedQuartile >= q;
                  return (
                    <div
                      key={q}
                      className={`py-1.5 rounded-[3px] border text-center text-[11px] font-mono-tabular font-bold ${
                        reached
                          ? 'border-[#EF4444] bg-[#EF4444]/25 text-white'
                          : 'border-white/10 bg-white/[0.02] text-slate-500'
                      }`}
                    >
                      {q}%
                    </div>
                  );
                })}
              </div>

              <p className="text-[11px] text-slate-300 leading-snug">
                {t.pedometer.touchLockedHint}
              </p>

              <ActionButton
                size="sm"
                variant="danger"
                fullWidth
                onClick={() => void pedometer.finishWorkout()}
              >
                <Square size={14} strokeWidth={2} />
                <span>{t.quest.penaltyWalkFinishBtn}</span>
              </ActionButton>
            </div>
          ) : pedometer.summary !== null ? (
            <div className="p-3.5 rounded-[4px] bg-slate-50 dark:bg-[#040B1A]/90 border border-[#EF4444]/60 space-y-2.5">
              <div className="flex items-center justify-between gap-2 text-[12px] font-bold text-[#EF4444]">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 size={15} strokeWidth={2} />
                  <span>{t.pedometer.summaryTitle}</span>
                </span>
                <span className="font-mono-tabular text-slate-600 dark:text-slate-300">
                  +{pedometer.summary.totalCount.toLocaleString()} {t.quest.stepsUnit} (
                  {stepsToKm(pedometer.summary.totalCount).toFixed(2)} km)
                </span>
              </div>
              <ActionButton
                size="sm"
                variant="primary"
                fullWidth
                onClick={pedometer.clearSummary}
              >
                {t.pedometer.summaryDoneBtn}
              </ActionButton>
            </div>
          ) : (
            <div className="p-3 sm:p-3.5 rounded-[4px] bg-slate-50 dark:bg-[#040B1A]/90 border border-slate-300/80 dark:border-[rgba(var(--sys-accent-rgb),0.25)] space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-[11px] font-bold tracking-[0.1em] uppercase text-slate-700 dark:text-[#FCA5A5]">
                  {t.quest.penaltyWalk}
                </span>
                <span className="font-mono-tabular text-[11px] text-slate-500 dark:text-slate-400">
                  {stepsToKm(tasks.walkSteps).toFixed(2)} /{' '}
                  {stepsToKm(tasks.walkTargetSteps).toFixed(2)} km
                </span>
              </div>

              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                {walkStatusText}
              </p>

              <div className="flex items-center gap-2">
                <ActionButton
                  size="sm"
                  variant="danger"
                  disabled={walkDone}
                  onClick={() => void pedometer.start()}
                  className="flex-1"
                >
                  <Play size={15} strokeWidth={1.9} />
                  <span>{t.quest.penaltyWalkStartBtn}</span>
                </ActionButton>

                {!walkDone && (
                  <>
                    <button
                      type="button"
                      onClick={() => void pedometer.resetSession()}
                      aria-label={t.common.reset}
                      className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-[4px] border border-slate-300/90 dark:border-white/15 bg-white dark:bg-[var(--sys-surface-elevated-dark)] text-slate-500 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                    >
                      <RotateCcw size={14} strokeWidth={1.8} />
                    </button>

                    <button
                      type="button"
                      onClick={() => setWalkManualOpen((o) => !o)}
                      className="min-h-[38px] px-2.5 rounded-[4px] border border-slate-300/90 dark:border-[rgba(var(--sys-accent-rgb),0.28)] bg-white dark:bg-[var(--sys-surface-elevated-dark)] text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:text-[var(--sys-accent-text)] inline-flex items-center gap-1 shrink-0"
                    >
                      <span>{walkManualOpen ? ct.hideManualBtn : ct.manualLogToggle}</span>
                      {walkManualOpen ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                    </button>
                  </>
                )}
              </div>

              {walkManualOpen && !walkDone && (
                <div className="pt-2 border-t border-slate-200/80 dark:border-white/10 flex items-center gap-2">
                  <ActionButton
                    size="sm"
                    variant="secondary"
                    className="flex-1 tabular-nums"
                    disabled={walkDone}
                    onClick={() => onLogPenaltyTask('walk', 500)}
                  >
                    +500 {t.quest.stepsUnit}
                  </ActionButton>
                  <ActionButton
                    size="sm"
                    variant="secondary"
                    className="flex-1 tabular-nums"
                    disabled={walkDone}
                    onClick={() => onLogPenaltyTask('walk', 1000)}
                  >
                    +1,000 {t.quest.stepsUnit}
                  </ActionButton>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </SystemCard>
  );
}
