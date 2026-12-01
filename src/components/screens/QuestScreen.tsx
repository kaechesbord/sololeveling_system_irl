import React, { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowUpDown,
  CheckCircle2,
  Clock,
  Dumbbell,
  ShieldAlert,
  Shuffle,
  Timer,
} from 'lucide-react';
import { ExerciseSlot, ExerciseVariantId, SystemState } from '@/src/types/system';
import { EXERCISE_CATALOG } from '@/src/data/exercises';
import {
  getCountdownToMidnight,
  getDailyClearBonusXp,
  getHunterRank,
  getStreakMultiplier,
  getTargetForVariant,
  getXpNeededForNextLevel,
} from '@/src/utils/systemMath';
import { SystemCard } from '@/src/components/ui/SystemCard';
import { SystemWindowHeader } from '@/src/components/ui/SystemWindowHeader';
import { ActionButton } from '@/src/components/ui/ActionButton';
import { StatBar } from '@/src/components/ui/StatBar';
import { ProgressRing } from '@/src/components/ui/ProgressRing';
import { QuestRow } from '@/src/components/ui/QuestRow';
import { RunningPedometerCard } from '@/src/components/ui/RunningPedometerCard';

interface QuestScreenProps {
  state: SystemState;
  onLogSlot: (slot: ExerciseSlot, delta: number) => void;
  onSetSlotValue: (slot: ExerciseSlot, exactValue: number) => void;
  onUpdateSlotTarget: (slot: ExerciseSlot, nextTarget: number | null) => void;
  onSwapSlotVariant: (slot: ExerciseSlot, variantId: ExerciseVariantId) => void;
  onShuffleRotation: () => void;
  onClaimDailyClear: () => void;
  onLogPenaltyTask: (task: 'mobility' | 'walk', delta: number) => void;
}

function MidnightCountdownClock({ isEveningWarning }: { isEveningWarning: boolean }) {
  const [countdown, setCountdown] = useState(() => getCountdownToMidnight());

  useEffect(() => {
    const id = window.setInterval(() => {
      setCountdown(getCountdownToMidnight());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div
      className={`text-[18px] font-mono-tabular font-semibold mt-0.5 ${
        isEveningWarning
          ? 'text-[#EF4444] dark:system-text-danger-glow'
          : 'text-slate-900 dark:text-[#E0F2FE] dark:system-text-glow'
      }`}
    >
      {countdown.hours}:{countdown.minutes}:{countdown.seconds}
    </div>
  );
}

export function QuestScreen({
  state,
  onLogSlot,
  onSetSlotValue,
  onUpdateSlotTarget,
  onSwapSlotVariant,
  onShuffleRotation,
  onClaimDailyClear,
  onLogPenaltyTask,
}: QuestScreenProps) {
  const [claiming, setClaiming] = useState(false);

  const { profile, dailyQuest, penaltyQuest, simulatedEveningWarning } = state;
  const countdown = getCountdownToMidnight();

  const slotList = [
    dailyQuest.slots.push,
    dailyQuest.slots.pull_posterior,
    dailyQuest.slots.legs_core,
    dailyQuest.slots.cardio_run,
  ];

  const completedCount = slotList.filter(
    (s) => s.completedValue >= s.targetValue
  ).length;
  const allCompleted = completedCount === 4;

  const overallCompletionRatio =
    slotList.reduce(
      (acc, s) => acc + Math.min(1, s.completedValue / Math.max(1, s.targetValue)),
      0
    ) / 4;

  const isEveningWarning =
    !dailyQuest.dailyClearClaimed &&
    (countdown.isEveningWindow || simulatedEveningWarning);

  const xpNeeded = getXpNeededForNextLevel(profile.level);
  const rank = getHunterRank(profile.level);
  const multiplier = getStreakMultiplier(profile.currentStreak, profile.stats.discipline);
  const potentialClearXp = getDailyClearBonusXp(
    profile.level,
    profile.currentStreak,
    profile.stats,
    profile.difficulty,
    penaltyQuest.active
  );

  const handleClaim = () => {
    if (!allCompleted || dailyQuest.dailyClearClaimed) return;
    setClaiming(true);
    window.setTimeout(() => {
      onClaimDailyClear();
      setClaiming(false);
    }, 150);
  };

  const renderSlotIcon = (slot: ExerciseSlot) => {
    switch (slot) {
      case 'push':
        return <Dumbbell size={18} strokeWidth={1.75} />;
      case 'pull_posterior':
        return <ArrowUpDown size={18} strokeWidth={1.75} />;
      case 'legs_core':
        return <Activity size={18} strokeWidth={1.75} />;
      case 'cardio_run':
      default:
        return <Timer size={18} strokeWidth={1.75} />;
    }
  };

  return (
    <div className="space-y-4">
      {/* Holographic QUEST INFO Hero Window */}
      <SystemCard tone={isEveningWarning ? 'danger' : 'hero'} padding="lg">
        <SystemWindowHeader
          title="QUEST INFO"
          tone={isEveningWarning ? 'danger' : 'accent'}
          rightSlot={
            !dailyQuest.dailyClearClaimed ? (
              <button
                type="button"
                onClick={onShuffleRotation}
                className="min-h-[36px] inline-flex items-center gap-1.5 px-3 rounded-[3px] border border-[#2563EB]/40 dark:border-[#38BDF8]/40 bg-white dark:bg-[#0B172F] text-[12px] font-semibold text-slate-800 dark:text-[#BAE6FD] hover:border-[#38BDF8] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
              >
                <Shuffle size={14} strokeWidth={1.75} />
                <span className="whitespace-nowrap">Rotate Split</span>
              </button>
            ) : undefined
          }
        />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-center gap-4 min-w-0">
            <ProgressRing
              value={Math.round(overallCompletionRatio * 100)}
              max={100}
              size={84}
              strokeWidth={7}
              tone={isEveningWarning ? 'danger' : 'accent'}
            >
              <span className="text-[18px] font-bold tabular-nums text-slate-900 dark:text-[#E0F2FE] leading-none">
                {completedCount}/4
              </span>
              <span className="text-[10px] font-medium text-slate-500 dark:text-[#93C5FD] mt-1">
                GOAL
              </span>
            </ProgressRing>

            <div className="min-w-0">
              <div className="flex items-center gap-2 text-[12px] font-medium">
                {dailyQuest.dailyClearClaimed ? (
                  <span className="inline-flex items-center gap-1.5 text-[#2563EB] dark:text-[#7DD3FC]">
                    <CheckCircle2 size={15} strokeWidth={1.75} />
                    <span>Daily Quest: Cleared</span>
                  </span>
                ) : isEveningWarning ? (
                  <span className="inline-flex items-center gap-1.5 text-[#EF4444]">
                    <AlertTriangle size={15} strokeWidth={1.75} />
                    <span>Warning: Incomplete Quest</span>
                  </span>
                ) : (
                  <span className="text-[#2563EB] dark:text-[#7DD3FC]">
                    [Daily Quest: Strength Training has arrived.]
                  </span>
                )}
                <span aria-hidden="true" className="text-slate-400">
                  ·
                </span>
                <span className="text-slate-500 dark:text-slate-400 capitalize">
                  {profile.difficulty}
                </span>
              </div>

              <h1 className="text-[22px] sm:text-[24px] font-bold tracking-tight text-slate-900 dark:text-[#F0F7FF] dark:system-text-glow mt-0.5">
                Full-Body Conditioning
              </h1>
              <p className="text-[12px] text-slate-500 dark:text-slate-300/80 mt-0.5">
                Push · Pull &amp; Posterior · Legs &amp; Core · Running
              </p>
            </div>
          </div>

          <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-200/80 dark:border-[#38BDF8]/15 shrink-0">
            <div className="text-left sm:text-right">
              <div className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-[#93C5FD]">
                <Clock size={14} strokeWidth={1.75} />
                <span>Midnight Reset</span>
              </div>
              <MidnightCountdownClock isEveningWarning={isEveningWarning} />
            </div>
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-slate-200/80 dark:border-[#38BDF8]/15">
          <StatBar
            value={profile.currentXp}
            max={xpNeeded}
            tone={isEveningWarning ? 'danger' : 'accent'}
            labelLeft={`${rank} · Level ${profile.level}`}
            labelRight={`${profile.currentXp.toLocaleString()} / ${xpNeeded.toLocaleString()} XP`}
            ariaLabel="Hunter level XP progress"
          />
          <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-slate-500 dark:text-[#93C5FD] mt-2 tabular-nums">
            <span>
              Streak: {profile.currentStreak}d ({multiplier.toFixed(2)}x XP)
            </span>
            <span>Clear Bonus: +{potentialClearXp} XP</span>
          </div>

          {!dailyQuest.dailyClearClaimed && (
            <p className="mt-3 pt-2.5 border-t border-slate-200/70 dark:border-[#38BDF8]/15 text-[11px] text-slate-500 dark:text-slate-300/80 text-center">
              WARNING: Failure to complete the daily quest may result in a{' '}
              <span className="font-semibold text-[#DC2626] dark:text-[#F87171]">penalty</span>.
            </p>
          )}
        </div>
      </SystemCard>

      {/* Penalty Zone Recovery Card */}
      {penaltyQuest.active && (
        <SystemCard tone="danger">
          <div className="flex items-start gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-[#EF4444]/10 border border-[#EF4444]/40 text-[#EF4444] flex items-center justify-center shrink-0">
              <ShieldAlert size={18} strokeWidth={1.75} />
            </div>
            <div>
              <h2 className="text-[15px] font-bold text-[#EF4444]">
                Penalty Recovery Quest
              </h2>
              <p className="text-[12px] text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                Previous cycle missed without a System Stone. Complete light recovery tasks to restore 100% XP rate.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[#EF4444]/20">
            <div>
              <div className="flex items-center justify-between text-[13px] mb-1.5">
                <span className="font-semibold text-slate-900 dark:text-white">
                  Mobility &amp; Joint Stretch
                </span>
                <span className="tabular-nums text-slate-500 dark:text-slate-400">
                  {penaltyQuest.tasks.mobilityMinutes} / {penaltyQuest.tasks.mobilityTarget} min
                </span>
              </div>
              <div className="flex items-center gap-2">
                <ActionButton
                  size="sm"
                  variant="secondary"
                  className="flex-1 tabular-nums"
                  disabled={penaltyQuest.tasks.mobilityMinutes >= penaltyQuest.tasks.mobilityTarget}
                  onClick={() => onLogPenaltyTask('mobility', 5)}
                >
                  +5 min
                </ActionButton>
                <ActionButton
                  size="sm"
                  variant="secondary"
                  className="flex-1 tabular-nums"
                  disabled={penaltyQuest.tasks.mobilityMinutes >= penaltyQuest.tasks.mobilityTarget}
                  onClick={() => onLogPenaltyTask('mobility', 10)}
                >
                  +10 min
                </ActionButton>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-[13px] mb-1.5">
                <span className="font-semibold text-slate-900 dark:text-white">
                  Recovery Walk
                </span>
                <span className="tabular-nums text-slate-500 dark:text-slate-400">
                  {penaltyQuest.tasks.walkSteps.toLocaleString()} / {penaltyQuest.tasks.walkTargetSteps.toLocaleString()} steps
                </span>
              </div>
              <div className="flex items-center gap-2">
                <ActionButton
                  size="sm"
                  variant="secondary"
                  className="flex-1 tabular-nums"
                  disabled={penaltyQuest.tasks.walkSteps >= penaltyQuest.tasks.walkTargetSteps}
                  onClick={() => onLogPenaltyTask('walk', 500)}
                >
                  +500 steps
                </ActionButton>
                <ActionButton
                  size="sm"
                  variant="secondary"
                  className="flex-1 tabular-nums"
                  disabled={penaltyQuest.tasks.walkSteps >= penaltyQuest.tasks.walkTargetSteps}
                  onClick={() => onLogPenaltyTask('walk', 1000)}
                >
                  +1,000 steps
                </ActionButton>
              </div>
            </div>
          </div>
        </SystemCard>
      )}

      {/* Daily Clear Claim Banner */}
      {allCompleted && !dailyQuest.dailyClearClaimed && (
        <SystemCard tone="accent">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-[15px] font-bold text-slate-900 dark:text-white">
                All 4 Daily Objectives Complete
              </div>
              <p className="text-[12px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                Claim +{potentialClearXp} XP clear bonus ({multiplier.toFixed(2)}x streak).
              </p>
            </div>
            <ActionButton
              variant="primary"
              size="md"
              loading={claiming}
              onClick={handleClaim}
            >
              Claim Daily Clear
            </ActionButton>
          </div>
        </SystemCard>
      )}

      {dailyQuest.dailyClearClaimed && (
        <SystemCard tone="accent">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#3B82F6] text-white flex items-center justify-center shrink-0">
              <CheckCircle2 size={18} strokeWidth={1.75} />
            </div>
            <div className="min-w-0">
              <div className="text-[15px] font-bold text-slate-900 dark:text-white">
                Daily Quest Cleared
              </div>
              <p className="text-[12px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                +{dailyQuest.claimedXpAmount} XP awarded. Next muscle-group rotation issues at 00:00.
              </p>
            </div>
          </div>
        </SystemCard>
      )}

      {/* 4 Balanced Exercise Cards (Responsive 1-col mobile, 2-col desktop) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
        <QuestRow
          slotProgress={dailyQuest.slots.push}
          catalogItem={EXERCISE_CATALOG[dailyQuest.slots.push.variantId]}
          defaultTargetValue={getTargetForVariant(
            dailyQuest.slots.push.variantId,
            profile.level,
            profile.difficulty
          )}
          icon={renderSlotIcon('push')}
          locked={dailyQuest.dailyClearClaimed}
          onLog={onLogSlot}
          onSetSlotValue={onSetSlotValue}
          onUpdateTarget={onUpdateSlotTarget}
          onSwapVariant={onSwapSlotVariant}
        />

        <QuestRow
          slotProgress={dailyQuest.slots.pull_posterior}
          catalogItem={EXERCISE_CATALOG[dailyQuest.slots.pull_posterior.variantId]}
          defaultTargetValue={getTargetForVariant(
            dailyQuest.slots.pull_posterior.variantId,
            profile.level,
            profile.difficulty
          )}
          icon={renderSlotIcon('pull_posterior')}
          locked={dailyQuest.dailyClearClaimed}
          onLog={onLogSlot}
          onSetSlotValue={onSetSlotValue}
          onUpdateTarget={onUpdateSlotTarget}
          onSwapVariant={onSwapSlotVariant}
        />

        <QuestRow
          slotProgress={dailyQuest.slots.legs_core}
          catalogItem={EXERCISE_CATALOG[dailyQuest.slots.legs_core.variantId]}
          defaultTargetValue={getTargetForVariant(
            dailyQuest.slots.legs_core.variantId,
            profile.level,
            profile.difficulty
          )}
          icon={renderSlotIcon('legs_core')}
          locked={dailyQuest.dailyClearClaimed}
          onLog={onLogSlot}
          onSetSlotValue={onSetSlotValue}
          onUpdateTarget={onUpdateSlotTarget}
          onSwapVariant={onSwapSlotVariant}
        />

        {dailyQuest.slots.cardio_run.variantId === 'running' ? (
          <RunningPedometerCard
            slotProgress={dailyQuest.slots.cardio_run}
            catalogItem={EXERCISE_CATALOG.running}
            defaultTargetValue={getTargetForVariant(
              'running',
              profile.level,
              profile.difficulty
            )}
            locked={dailyQuest.dailyClearClaimed}
            onLog={onLogSlot}
            onSetSlotValue={onSetSlotValue}
            onUpdateTarget={onUpdateSlotTarget}
            onSwapVariant={onSwapSlotVariant}
          />
        ) : (
          <QuestRow
            slotProgress={dailyQuest.slots.cardio_run}
            catalogItem={EXERCISE_CATALOG[dailyQuest.slots.cardio_run.variantId]}
            defaultTargetValue={getTargetForVariant(
              dailyQuest.slots.cardio_run.variantId,
              profile.level,
              profile.difficulty
            )}
            icon={renderSlotIcon('cardio_run')}
            locked={dailyQuest.dailyClearClaimed}
            onLog={onLogSlot}
            onSetSlotValue={onSetSlotValue}
            onUpdateTarget={onUpdateSlotTarget}
            onSwapVariant={onSwapSlotVariant}
          />
        )}
      </div>
    </div>
  );
}
