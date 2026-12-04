import React, { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowUpDown,
  Brain,
  CheckCircle2,
  Clock,
  Crown,
  Droplets,
  Dumbbell,
  Eye,
  HeartPulse,
  Moon,
  ShieldAlert,
  Shuffle,
  Skull,
  Timer,
  X,
} from 'lucide-react';
import { ExerciseSlot, ExerciseVariantId, SystemState } from '@/src/types/system';
import { EXERCISE_CATALOG } from '@/src/data/exercises';
import {
  getCountdownToMidnight,
  getDailyClearBonusXp,
  getDailyClearGold,
  getHiddenQuestChance,
  getHunterRank,
  getStreakMultiplier,
  getTargetForVariant,
  getXpNeededForNextLevel,
  INTEL_PROGRESS_PER_STAT,
} from '@/src/utils/systemMath';
import { SystemCard } from '@/src/components/ui/SystemCard';
import { SystemWindowHeader } from '@/src/components/ui/SystemWindowHeader';
import { ActionButton } from '@/src/components/ui/ActionButton';
import { StatBar } from '@/src/components/ui/StatBar';
import { ProgressRing } from '@/src/components/ui/ProgressRing';
import { QuestRow } from '@/src/components/ui/QuestRow';
import { RunningPedometerCard } from '@/src/components/ui/RunningPedometerCard';
import { JumpRopeCard } from '@/src/components/ui/JumpRopeCard';
import { RestTimerCard } from '@/src/components/ui/RestTimerCard';

interface QuestScreenProps {
  state: SystemState;
  onLogSlot: (slot: ExerciseSlot, delta: number) => void;
  onSetSlotValue: (slot: ExerciseSlot, exactValue: number) => void;
  onUpdateSlotTarget: (slot: ExerciseSlot, nextTarget: number | null) => void;
  onSwapSlotVariant: (slot: ExerciseSlot, variantId: ExerciseVariantId) => void;
  onShuffleRotation: () => void;
  onClaimDailyClear: () => void;
  onCheckInHabit: (habit: 'hydration' | 'sleep') => void;
  onScanHiddenQuest: () => void;
  onLogHiddenQuest: (delta: number) => void;
  onDismissHiddenQuest: () => void;
  onStartJobChange: () => void;
  onLogBossRaidTask: (exercise: 'pushups' | 'squats' | 'core', delta: number) => void;
  onClaimBossRaid: () => void;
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
          : 'text-slate-900 dark:text-[#F0F7FF] dark:system-text-glow'
      }`}
    >
      {countdown.hours}:{countdown.minutes}:{countdown.seconds}
    </div>
  );
}

function TargetExpiryCountdown({
  expiresAt,
  urgent,
}: {
  expiresAt: number;
  urgent?: boolean;
}) {
  const format = () => {
    const diff = Math.max(0, Math.floor((expiresAt - Date.now()) / 1000));
    const hrs = Math.floor(diff / 3600);
    const mins = Math.floor((diff % 3600) / 60);
    const secs = diff % 60;
    if (hrs > 0) {
      return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const [label, setLabel] = useState(format);

  useEffect(() => {
    const id = window.setInterval(() => setLabel(format()), 1000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expiresAt]);

  return (
    <span
      className={`font-mono-tabular font-bold text-[13px] ${
        urgent ? 'text-[#EF4444]' : 'text-[var(--sys-accent-text)]'
      }`}
    >
      {label}
    </span>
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
  onCheckInHabit,
  onScanHiddenQuest,
  onLogHiddenQuest,
  onDismissHiddenQuest,
  onStartJobChange,
  onLogBossRaidTask,
  onClaimBossRaid,
  onLogPenaltyTask,
}: QuestScreenProps) {
  const [claiming, setClaiming] = useState(false);

  const {
    profile,
    dailyQuest,
    dailyHabits,
    hiddenQuest,
    bossRaid,
    penaltyQuest,
    activeEffects,
    titles,
    jobChangeState,
    simulatedEveningWarning,
  } = state;

  const countdown = getCountdownToMidnight();

  const slotList = [
    dailyQuest.slots.push,
    dailyQuest.slots.pull_posterior,
    dailyQuest.slots.legs_core,
    dailyQuest.slots.cardio_run,
  ];

  const completedCount = slotList.filter((s) => s.completedValue >= s.targetValue).length;
  const allCompleted = completedCount === 4;

  const overallCompletionRatio =
    slotList.reduce(
      (acc, s) => acc + Math.min(1, s.completedValue / Math.max(1, s.targetValue)),
      0
    ) / 4;

  const restPassActiveToday = activeEffects.restPassDateKey === dailyQuest.dateKey;
  const stealthActive =
    activeEffects.stealthUntil !== null && activeEffects.stealthUntil > Date.now();
  const xpBoostActive =
    activeEffects.xpBoostUntil !== null && activeEffects.xpBoostUntil > Date.now();

  const isEveningWarning =
    !dailyQuest.dailyClearClaimed &&
    !restPassActiveToday &&
    !stealthActive &&
    (countdown.isEveningWindow || simulatedEveningWarning);

  const xpNeeded = getXpNeededForNextLevel(profile.level);
  const rank = getHunterRank(profile.level);
  const multiplier = getStreakMultiplier(profile.currentStreak);

  const potentialClearXp = getDailyClearBonusXp(
    profile.currentStreak,
    profile.stats,
    profile.difficulty,
    penaltyQuest.active,
    titles.equipped,
    xpBoostActive
  );
  const potentialClearGold = getDailyClearGold(
    profile.currentStreak,
    profile.stats,
    penaltyQuest.active,
    titles.equipped,
    dailyQuest.slots.cardio_run.variantId === 'running'
  );

  const senseChancePct = Math.round(
    getHiddenQuestChance(profile.stats.sense, titles.equipped) * 100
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

  const bossTotalDone = bossRaid.pushupsDone + bossRaid.squatsDone + bossRaid.coreDone;
  const jobChangeActive = jobChangeState.status === 'active';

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
                className="min-h-[36px] inline-flex items-center gap-1.5 px-3 rounded-[3px] border border-[rgba(var(--sys-accent-rgb),0.4)] bg-white dark:bg-[var(--sys-surface-elevated-dark)] text-[12px] font-semibold text-slate-800 dark:text-[var(--sys-accent-text)] hover:border-[var(--sys-accent)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sys-accent)]"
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
              <span className="text-[18px] font-bold tabular-nums text-slate-900 dark:text-[#F0F7FF] leading-none">
                {completedCount}/4
              </span>
              <span className="text-[10px] font-medium text-slate-500 dark:text-[var(--sys-accent-muted)] mt-1">
                GOAL
              </span>
            </ProgressRing>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 text-[12px] font-medium">
                {dailyQuest.dailyClearClaimed ? (
                  <span className="inline-flex items-center gap-1.5 text-[var(--sys-accent-text)]">
                    <CheckCircle2 size={15} strokeWidth={1.75} />
                    <span>Daily Quest: Cleared</span>
                  </span>
                ) : restPassActiveToday ? (
                  <span className="inline-flex items-center gap-1.5 text-[var(--sys-accent-text)]">
                    <HeartPulse size={15} strokeWidth={1.75} />
                    <span>Rest Pass Active</span>
                  </span>
                ) : isEveningWarning ? (
                  <span className="inline-flex items-center gap-1.5 text-[#EF4444]">
                    <AlertTriangle size={15} strokeWidth={1.75} />
                    <span>Warning: Incomplete Quest</span>
                  </span>
                ) : (
                  <span className="text-[var(--sys-accent-text)]">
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
                Push · Pull &amp; Posterior · Legs &amp; Core · Cardio
              </p>
            </div>
          </div>

          <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-200/80 dark:border-[rgba(var(--sys-accent-rgb),0.15)] shrink-0">
            <div className="text-left sm:text-right">
              <div className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-[var(--sys-accent-muted)]">
                <Clock size={14} strokeWidth={1.75} />
                <span>Midnight Reset</span>
              </div>
              <MidnightCountdownClock isEveningWarning={isEveningWarning} />
            </div>
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-slate-200/80 dark:border-[rgba(var(--sys-accent-rgb),0.15)]">
          <StatBar
            value={profile.currentXp}
            max={xpNeeded}
            tone={isEveningWarning ? 'danger' : 'accent'}
            labelLeft={`${rank} · Level ${profile.level}`}
            labelRight={`${profile.currentXp.toLocaleString()} / ${xpNeeded.toLocaleString()} XP`}
            ariaLabel="Hunter level XP progress"
          />
          <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-slate-500 dark:text-[var(--sys-accent-muted)] mt-2 tabular-nums">
            <span>
              Streak: {profile.currentStreak}d ({multiplier.toFixed(2)}x XP) · Shields:{' '}
              {profile.fatigueShields.current}
            </span>
            <span>
              Clear Reward: +{potentialClearXp} XP · +{potentialClearGold} Gold
            </span>
          </div>

          {(xpBoostActive || stealthActive || restPassActiveToday) && (
            <div className="mt-2 text-[11px] font-semibold text-[var(--sys-accent-text)] flex flex-wrap items-center gap-x-2 gap-y-1">
              <span>Active Buffs:</span>
              {xpBoostActive && <span>2x XP Boost</span>}
              {stealthActive && <span>Stealth Mode (24h Pause)</span>}
              {restPassActiveToday && <span>Elixir Rest Pass</span>}
            </div>
          )}

          {!dailyQuest.dailyClearClaimed && !restPassActiveToday && (
            <div className="mt-3 pt-2.5 border-t border-slate-200/70 dark:border-[rgba(var(--sys-accent-rgb),0.15)] flex flex-wrap items-center justify-between gap-2">
              <p className="text-[11px] text-slate-500 dark:text-slate-300/80">
                WARNING: Failure to complete may consume a Fatigue Shield or trigger{' '}
                <span className="font-semibold text-[#DC2626] dark:text-[#F87171]">penalty</span>.
              </p>

              {!dailyQuest.senseRollAttempted && !hiddenQuest && (
                <button
                  type="button"
                  onClick={onScanHiddenQuest}
                  className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[var(--sys-accent-text)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sys-accent)] rounded"
                >
                  <Eye size={13} strokeWidth={1.75} />
                  <span>Sense Scan ({senseChancePct}%)</span>
                </button>
              )}
            </div>
          )}
        </div>
      </SystemCard>

      {/* Job Change Quest Milestone Banner (Unlocks at Level 20) */}
      {(jobChangeState.status === 'available' ||
        jobChangeState.status === 'active' ||
        jobChangeState.status === 'failed') && (
        <SystemCard tone="accent">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              <div className="w-10 h-10 rounded-[4px] border border-[rgba(var(--sys-accent-rgb),0.45)] bg-[rgba(var(--sys-accent-rgb),0.12)] text-[var(--sys-accent-text)] flex items-center justify-center shrink-0">
                <Crown size={19} strokeWidth={1.75} />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] font-semibold text-[var(--sys-accent-text)]">
                  Milestone Quest · Level 20+
                </div>
                <h2 className="text-[15px] font-bold text-slate-900 dark:text-white">
                  {jobChangeState.status === 'active'
                    ? `Job Change Trial: Day ${jobChangeState.daysCompleted} / 4`
                    : jobChangeState.status === 'failed'
                      ? 'Job Change Trial Interrupted — Retry'
                      : 'Job Change Quest Available'}
                </h2>
                <p className="text-[12px] text-slate-500 dark:text-slate-300/80 mt-0.5 leading-relaxed">
                  {jobChangeState.status === 'active'
                    ? 'Complete 4 consecutive days at +15% target escalation with zero misses to become Shadow Monarch (+5 Stat Points & Violet Theme).'
                    : 'Accept a 4-day consecutive escalation (+15% daily targets) to evolve into Shadow Monarch and unlock custom presets.'}
                </p>
              </div>
            </div>

            {jobChangeState.status !== 'active' && (
              <ActionButton size="sm" variant="primary" onClick={onStartJobChange}>
                {jobChangeState.status === 'failed' ? 'Retry Trial' : 'Accept Quest'}
              </ActionButton>
            )}
          </div>
        </SystemCard>
      )}

      {/* Hidden / Sudden Quest Banner (Triggered by Sense) */}
      {hiddenQuest && (
        <SystemCard tone="accent">
          <div className="flex items-start justify-between gap-3 mb-2.5">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-[11px] font-semibold text-[var(--sys-accent-text)]">
                <Eye size={14} strokeWidth={1.75} />
                <span>SENSE TRIGGERED · +{hiddenQuest.xpReward} XP · +{hiddenQuest.goldReward} GOLD</span>
              </div>
              <h2 className="text-[16px] font-bold text-slate-900 dark:text-white mt-0.5">
                {hiddenQuest.title}
              </h2>
              <p className="text-[12px] text-slate-500 dark:text-slate-400">
                {hiddenQuest.exerciseName}:{' '}
                <span className="tabular-nums font-semibold text-slate-900 dark:text-white">
                  {hiddenQuest.completedValue} / {hiddenQuest.targetValue} {hiddenQuest.unit}
                </span>
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {hiddenQuest.status === 'active' ? (
                <TargetExpiryCountdown expiresAt={hiddenQuest.expiresAt} urgent />
              ) : (
                <button
                  type="button"
                  onClick={onDismissHiddenQuest}
                  aria-label="Dismiss hidden quest"
                  className="p-1.5 rounded-[4px] text-slate-400 hover:text-slate-900 dark:hover:text-white"
                >
                  <X size={16} strokeWidth={1.75} />
                </button>
              )}
            </div>
          </div>

          <StatBar
            value={hiddenQuest.completedValue}
            max={hiddenQuest.targetValue}
            height="sm"
          />

          {hiddenQuest.status === 'active' ? (
            <div className="flex items-center gap-2 mt-3">
              {hiddenQuest.increments.map((amt) => (
                <ActionButton
                  key={amt}
                  size="sm"
                  variant="secondary"
                  onClick={() => onLogHiddenQuest(amt)}
                  className="flex-1 tabular-nums"
                >
                  +{amt}
                  {hiddenQuest.unit === 's' ? 's' : ''}
                </ActionButton>
              ))}
            </div>
          ) : (
            <div className="mt-2.5 text-[12px] font-semibold text-[var(--sys-accent-text)]">
              {hiddenQuest.status === 'completed'
                ? 'Sudden Quest Completed — Rewards Granted'
                : 'Sudden Quest Expired'}
            </div>
          )}
        </SystemCard>
      )}

      {/* Instant Dungeon Boss Raid Card */}
      {bossRaid.active && (
        <SystemCard tone="accent">
          <div className="flex items-start justify-between gap-3 mb-3">
            <div className="flex items-start gap-3 min-w-0">
              <div className="w-10 h-10 rounded-[4px] border border-[rgba(var(--sys-accent-rgb),0.45)] bg-[rgba(var(--sys-accent-rgb),0.12)] text-[var(--sys-accent-text)] flex items-center justify-center shrink-0">
                <Skull size={19} strokeWidth={1.75} />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] font-semibold text-[var(--sys-accent-text)]">
                  Instant Dungeon · 3x XP &amp; 150 Gold
                </div>
                <h2 className="text-[16px] font-bold text-slate-900 dark:text-white">
                  Boss Raid Endurance Trial
                </h2>
                <p className="text-[12px] text-slate-500 dark:text-slate-400 tabular-nums">
                  {bossTotalDone} / {bossRaid.targetTotal} combined reps
                </p>
              </div>
            </div>

            {bossRaid.expiresAt && <TargetExpiryCountdown expiresAt={bossRaid.expiresAt} />}
          </div>

          <StatBar value={bossTotalDone} max={bossRaid.targetTotal} height="sm" />

          <div className="grid grid-cols-3 gap-2 mt-3">
            <ActionButton
              size="sm"
              variant="secondary"
              onClick={() => onLogBossRaidTask('pushups', 10)}
              className="tabular-nums px-2"
            >
              +10 Push
            </ActionButton>
            <ActionButton
              size="sm"
              variant="secondary"
              onClick={() => onLogBossRaidTask('squats', 15)}
              className="tabular-nums px-2"
            >
              +15 Squat
            </ActionButton>
            <ActionButton
              size="sm"
              variant="secondary"
              onClick={() => onLogBossRaidTask('core', 10)}
              className="tabular-nums px-2"
            >
              +10 Sit-up
            </ActionButton>
          </div>

          {bossTotalDone >= bossRaid.targetTotal && (
            <div className="mt-3">
              <ActionButton variant="primary" fullWidth onClick={onClaimBossRaid}>
                Claim Boss Raid Rewards (+300 XP &amp; +150 Gold)
              </ActionButton>
            </div>
          )}
        </SystemCard>
      )}

      {/* Penalty Zone Recovery Card */}
      {penaltyQuest.active && (
        <SystemCard tone="danger">
          <div className="flex items-start gap-3 mb-3">
            <div className="w-10 h-10 rounded-[4px] bg-[#EF4444]/10 border border-[#EF4444]/40 text-[#EF4444] flex items-center justify-center shrink-0">
              <ShieldAlert size={18} strokeWidth={1.75} />
            </div>
            <div>
              <h2 className="text-[15px] font-bold text-[#EF4444]">
                Penalty Recovery Quest
              </h2>
              <p className="text-[12px] text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                Previous cycle missed without a Fatigue Shield. Complete recovery to restore full XP &amp; Gold rates.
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
                  {penaltyQuest.tasks.walkSteps.toLocaleString()} /{' '}
                  {penaltyQuest.tasks.walkTargetSteps.toLocaleString()} steps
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
                Claim +{potentialClearXp} XP &amp; +{potentialClearGold} Gold ({multiplier.toFixed(2)}x streak).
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
            <div className="w-10 h-10 rounded-[4px] bg-[var(--sys-accent-strong)] text-white flex items-center justify-center shrink-0">
              <CheckCircle2 size={18} strokeWidth={1.75} />
            </div>
            <div className="min-w-0">
              <div className="text-[15px] font-bold text-slate-900 dark:text-white">
                Daily Quest Cleared
              </div>
              <p className="text-[12px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                +{dailyQuest.claimedXpAmount} XP &amp; +{dailyQuest.claimedGoldAmount ?? 0} Gold awarded. Next rotation issues at 00:00.
              </p>
            </div>
          </div>
        </SystemCard>
      )}

      {/* Daily Discipline Check-in (Intelligence) & Agility Rest Timer */}
      <SystemCard padding="md">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5 items-stretch">
          <div className="p-3.5 rounded-[4px] bg-slate-50 dark:bg-[var(--sys-surface-dark)] border border-slate-300/85 dark:border-[rgba(var(--sys-accent-rgb),0.24)] flex flex-col justify-between gap-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Brain size={16} strokeWidth={1.75} className="text-[var(--sys-accent)] shrink-0" />
                <div>
                  <div className="text-[13px] font-bold text-slate-900 dark:text-[#F0F7FF]">
                    Discipline &amp; Recovery Check-in
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-[var(--sys-accent-muted)] tabular-nums">
                    +10 XP · +5 Gold each · INT Progress ({profile.intelProgress}/{INTEL_PROGRESS_PER_STAT})
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={dailyHabits.hydrationMet}
                onClick={() => onCheckInHabit('hydration')}
                className={`min-h-[42px] px-2.5 py-2 rounded-[4px] border flex items-center justify-center gap-1.5 text-[12px] font-semibold transition-colors ${
                  dailyHabits.hydrationMet
                    ? 'border-[var(--sys-accent)] bg-[rgba(var(--sys-accent-rgb),0.15)] text-[var(--sys-accent-text)]'
                    : 'border-slate-300/90 dark:border-[rgba(var(--sys-accent-rgb),0.28)] bg-white dark:bg-[var(--sys-surface-elevated-dark)] text-slate-800 dark:text-white hover:border-[var(--sys-accent)]'
                }`}
              >
                <Droplets size={15} strokeWidth={1.75} />
                <span className="truncate">
                  {dailyHabits.hydrationMet ? '2L+ Water ✓' : '2L+ Water'}
                </span>
              </button>

              <button
                type="button"
                disabled={dailyHabits.sleepMet}
                onClick={() => onCheckInHabit('sleep')}
                className={`min-h-[42px] px-2.5 py-2 rounded-[4px] border flex items-center justify-center gap-1.5 text-[12px] font-semibold transition-colors ${
                  dailyHabits.sleepMet
                    ? 'border-[var(--sys-accent)] bg-[rgba(var(--sys-accent-rgb),0.15)] text-[var(--sys-accent-text)]'
                    : 'border-slate-300/90 dark:border-[rgba(var(--sys-accent-rgb),0.28)] bg-white dark:bg-[var(--sys-surface-elevated-dark)] text-slate-800 dark:text-white hover:border-[var(--sys-accent)]'
                }`}
              >
                <Moon size={15} strokeWidth={1.75} />
                <span className="truncate">
                  {dailyHabits.sleepMet ? '7h+ Sleep ✓' : '7h+ Sleep'}
                </span>
              </button>
            </div>

            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
              Tap once daily when completed (resets at 00:00). Every 6 check-ins grants +1 Intelligence (+3% global XP &amp; Gold per 5 INT).
            </p>
          </div>

          <RestTimerCard agility={profile.stats.agility} />
        </div>
      </SystemCard>

      {/* 4 Balanced Exercise Cards (Responsive 1-col mobile, 2-col desktop) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
        <QuestRow
          slotProgress={dailyQuest.slots.push}
          catalogItem={EXERCISE_CATALOG[dailyQuest.slots.push.variantId]}
          defaultTargetValue={getTargetForVariant(
            dailyQuest.slots.push.variantId,
            profile.level,
            profile.difficulty,
            { jobChangeActive, manaReduced: dailyQuest.slots.push.manaReduced }
          )}
          level={profile.level}
          difficulty={profile.difficulty}
          strength={profile.stats.strength}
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
            profile.difficulty,
            { jobChangeActive, manaReduced: dailyQuest.slots.pull_posterior.manaReduced }
          )}
          level={profile.level}
          difficulty={profile.difficulty}
          strength={profile.stats.strength}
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
            profile.difficulty,
            { jobChangeActive, manaReduced: dailyQuest.slots.legs_core.manaReduced }
          )}
          level={profile.level}
          difficulty={profile.difficulty}
          strength={profile.stats.strength}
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
              profile.difficulty,
              { jobChangeActive, manaReduced: dailyQuest.slots.cardio_run.manaReduced }
            )}
            locked={dailyQuest.dailyClearClaimed}
            onLog={onLogSlot}
            onSetSlotValue={onSetSlotValue}
            onUpdateTarget={onUpdateSlotTarget}
            onSwapVariant={onSwapSlotVariant}
          />
        ) : dailyQuest.slots.cardio_run.variantId === 'jump_rope' ? (
          <JumpRopeCard
            slotProgress={dailyQuest.slots.cardio_run}
            catalogItem={EXERCISE_CATALOG.jump_rope}
            defaultTargetValue={getTargetForVariant(
              'jump_rope',
              profile.level,
              profile.difficulty,
              { jobChangeActive, manaReduced: dailyQuest.slots.cardio_run.manaReduced }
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
              profile.difficulty,
              { jobChangeActive, manaReduced: dailyQuest.slots.cardio_run.manaReduced }
            )}
            level={profile.level}
            difficulty={profile.difficulty}
            strength={profile.stats.strength}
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
