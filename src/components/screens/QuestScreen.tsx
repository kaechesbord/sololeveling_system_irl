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
  Shuffle,
  Skull,
  Timer,
  X,
} from 'lucide-react';
import {
  ExerciseSlot,
  ExerciseVariantId,
  InstantDungeonCardioMode,
  InstantDungeonId,
  SystemState,
} from '@/src/types/system';
import { EXERCISE_CATALOG } from '@/src/data/exercises';
import { getTranslations } from '@/src/i18n/translations';
import {
  computeGearBonuses,
  getCountdownToMidnight,
  getDailyClearBonusXp,
  getDailyClearGold,
  getEffectiveStats,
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
import { PenaltyRecoveryCard } from '@/src/components/ui/PenaltyRecoveryCard';
import { DungeonGateCard } from '@/src/components/ui/DungeonGateCard';
import { InstantDungeonsCard } from '@/src/components/ui/InstantDungeonsCard';
import { ExerciseCountdownTimer } from '@/src/components/ui/ExerciseCountdownTimer';
import { TappableName } from '@/src/components/ui/TappableName';
import { RestTimerController } from '@/src/hooks/useRestTimer';

interface QuestScreenProps {
  state: SystemState;
  restTimer: RestTimerController;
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
  onEnterGate: () => void;
  onLogGateTask: (task: 'push' | 'squat' | 'core', delta: number) => void;
  onClaimGate: () => void;
  onDismissGate: () => void;
  onEnterInstantDungeon: (id: InstantDungeonId, cardioMode?: InstantDungeonCardioMode) => void;
  onSwitchInstantDungeonCardioMode: (mode: InstantDungeonCardioMode) => void;
  onLogInstantDungeonTask: (
    task: 'squats' | 'pushups' | 'plank' | 'cardio',
    delta: number
  ) => void;
  onRetreatInstantDungeon: () => void;
  onClaimInstantDungeon: () => void;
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
  restTimer,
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
  onEnterGate,
  onLogGateTask,
  onClaimGate,
  onDismissGate,
  onEnterInstantDungeon,
  onSwitchInstantDungeonCardioMode,
  onLogInstantDungeonTask,
  onRetreatInstantDungeon,
  onClaimInstantDungeon,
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
    instantDungeonsClearedToday,
    activeInstantDungeon,
    bossRaid,
    activeGate,
    penaltyQuest,
    activeEffects,
    equipment,
    titles,
    jobChangeState,
    simulatedEveningWarning,
  } = state;

  const language = profile.language;
  const t = getTranslations(language);
  const countdown = getCountdownToMidnight();

  const restRewardsClaimed = dailyQuest.restRewardsClaimed ?? 0;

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

  const nowMs = Date.now();
  const restPassActiveToday = activeEffects.restPassDateKey === dailyQuest.dateKey;
  const stealthActive =
    activeEffects.stealthUntil !== null && activeEffects.stealthUntil > nowMs;
  const xpBoostActive =
    activeEffects.xpBoostUntil !== null && activeEffects.xpBoostUntil > nowMs;
  const xpPotionActive =
    activeEffects.xpPotionUntil !== null && activeEffects.xpPotionUntil > nowMs;

  const isEveningWarning =
    !dailyQuest.dailyClearClaimed &&
    !restPassActiveToday &&
    !stealthActive &&
    (countdown.isEveningWindow || simulatedEveningWarning);

  const gearBonuses = computeGearBonuses(equipment);
  const effectiveStats = getEffectiveStats(profile.stats, gearBonuses);

  const xpNeeded = getXpNeededForNextLevel(profile.level);
  const rank = getHunterRank(profile.level);
  const multiplier = getStreakMultiplier(profile.currentStreak);

  const potentialClearXp = getDailyClearBonusXp(
    profile.currentStreak,
    effectiveStats,
    profile.difficulty,
    penaltyQuest,
    titles.equipped,
    xpBoostActive,
    xpPotionActive,
    gearBonuses
  );
  const potentialClearGold = getDailyClearGold(
    profile.currentStreak,
    effectiveStats,
    penaltyQuest,
    titles.equipped,
    dailyQuest.slots.cardio_run.variantId === 'running',
    gearBonuses
  );

  const senseChancePct = Math.round(
    getHiddenQuestChance(effectiveStats.sense, titles.equipped) * 100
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
          title={t.quest.headerTitle}
          tone={isEveningWarning ? 'danger' : 'accent'}
          rightSlot={
            !dailyQuest.dailyClearClaimed ? (
              <button
                type="button"
                onClick={onShuffleRotation}
                className="min-h-[36px] inline-flex items-center gap-1.5 px-3 rounded-[3px] border border-[rgba(var(--sys-accent-rgb),0.4)] bg-white dark:bg-[var(--sys-surface-elevated-dark)] text-[12px] font-semibold text-slate-800 dark:text-[var(--sys-accent-text)] hover:border-[var(--sys-accent)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sys-accent)]"
              >
                <Shuffle size={14} strokeWidth={1.75} />
                <span className="whitespace-nowrap">{t.quest.rotateSplit}</span>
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
                {t.quest.goalLabel}
              </span>
            </ProgressRing>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 text-[12px] font-medium">
                {dailyQuest.dailyClearClaimed ? (
                  <span className="inline-flex items-center gap-1.5 text-[var(--sys-accent-text)]">
                    <CheckCircle2 size={15} strokeWidth={1.75} />
                    <span>{t.quest.clearedTag}</span>
                  </span>
                ) : restPassActiveToday ? (
                  <span className="inline-flex items-center gap-1.5 text-[var(--sys-accent-text)]">
                    <HeartPulse size={15} strokeWidth={1.75} />
                    <span>{t.quest.restPassTag}</span>
                  </span>
                ) : isEveningWarning ? (
                  <span className="inline-flex items-center gap-1.5 text-[#EF4444]">
                    <AlertTriangle size={15} strokeWidth={1.75} />
                    <span>{t.quest.warningIncompleteTag}</span>
                  </span>
                ) : (
                  <span className="text-[var(--sys-accent-text)]">{t.quest.arrivedTag}</span>
                )}
                <span aria-hidden="true" className="text-slate-400">
                  ·
                </span>
                <span className="text-slate-500 dark:text-slate-400">
                  {t.system.difficulties[profile.difficulty]}
                </span>
              </div>

              <h1 className="text-[22px] sm:text-[24px] font-bold tracking-tight text-slate-900 dark:text-[#F0F7FF] dark:system-text-glow mt-0.5">
                {t.quest.heroTitle}
              </h1>
              <p className="text-[12px] text-slate-500 dark:text-slate-300/80 mt-0.5">
                {t.quest.heroSubtitle}
              </p>
            </div>
          </div>

          <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-200/80 dark:border-[rgba(var(--sys-accent-rgb),0.15)] shrink-0">
            <div className="text-left sm:text-right">
              <div className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-[var(--sys-accent-muted)]">
                <Clock size={14} strokeWidth={1.75} />
                <span>{t.quest.midnightReset}</span>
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
            labelLeft={`${rank} · ${t.common.levelFull} ${profile.level}`}
            labelRight={`${profile.currentXp.toLocaleString()} / ${xpNeeded.toLocaleString()} XP`}
            ariaLabel={t.quest.xpProgressAria}
          />
          <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-slate-500 dark:text-[var(--sys-accent-muted)] mt-2 tabular-nums">
            <span>
              {t.quest.streakLabel}: {profile.currentStreak}
              {t.common.dayShort} ({multiplier.toFixed(2)}x XP) · {t.quest.shieldsLabel}:{' '}
              {profile.fatigueShields.current}
            </span>
            <span>
              {t.quest.clearRewardLabel}: +{potentialClearXp} XP · +{potentialClearGold}{' '}
              {t.common.gold}
            </span>
          </div>

          {(xpBoostActive || xpPotionActive || stealthActive || restPassActiveToday) && (
            <div className="mt-2 text-[11px] font-semibold text-[var(--sys-accent-text)] flex flex-wrap items-center gap-x-2 gap-y-1">
              <span>{t.quest.activeBuffsLabel}</span>
              {xpBoostActive && <span>{t.quest.xpBoost2x}</span>}
              {xpPotionActive && <span>{t.quest.xpPotionBuff}</span>}
              {stealthActive && <span>{t.quest.stealthMode24h}</span>}
              {restPassActiveToday && <span>{t.quest.elixirRestPass}</span>}
            </div>
          )}

          {!dailyQuest.dailyClearClaimed && !restPassActiveToday && (
            <div className="mt-3 pt-2.5 border-t border-slate-200/70 dark:border-[rgba(var(--sys-accent-rgb),0.15)] flex flex-wrap items-center justify-between gap-2">
              <p className="text-[11px] text-slate-500 dark:text-slate-300/80">
                {t.quest.failureWarningPrefix}
                <span className="font-semibold text-[#DC2626] dark:text-[#F87171]">
                  {t.quest.failureWarningHighlight}
                </span>
                {t.quest.failureWarningSuffix}
              </p>

              {!dailyQuest.senseRollAttempted && !hiddenQuest && (
                <button
                  type="button"
                  onClick={onScanHiddenQuest}
                  className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[var(--sys-accent-text)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sys-accent)] rounded"
                >
                  <Eye size={13} strokeWidth={1.75} />
                  <span>
                    {t.quest.senseScan} ({senseChancePct}%)
                  </span>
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
                  {t.quest.milestoneQuestLabel}
                </div>
                <h2 className="text-[15px] font-bold text-slate-900 dark:text-white">
                  {jobChangeState.status === 'active'
                    ? t.quest.jobTrialActiveTitle(jobChangeState.daysCompleted)
                    : jobChangeState.status === 'failed'
                      ? t.quest.jobTrialFailedTitle
                      : t.quest.jobAvailableTitle}
                </h2>
                <p className="text-[12px] text-slate-500 dark:text-slate-300/80 mt-0.5 leading-relaxed">
                  {jobChangeState.status === 'active'
                    ? t.quest.jobTrialActiveDesc
                    : t.quest.jobTrialAvailableDesc}
                </p>
              </div>
            </div>

            {jobChangeState.status !== 'active' && (
              <ActionButton size="sm" variant="primary" onClick={onStartJobChange}>
                {jobChangeState.status === 'failed' ? t.quest.retryTrial : t.quest.acceptQuest}
              </ActionButton>
            )}
          </div>
        </SystemCard>
      )}

      {/* Hidden / Sudden Quest Banner (Triggered by Sense) */}
      {hiddenQuest && (
        <SystemCard tone="accent">
          <div className="flex items-start justify-between gap-3 mb-2.5">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 text-[11px] font-semibold text-[var(--sys-accent-text)]">
                <Eye size={14} strokeWidth={1.75} />
                <span>
                  {t.quest.senseTriggeredBanner(hiddenQuest.xpReward, hiddenQuest.goldReward)}
                </span>
              </div>
              <h2 className="text-[16px] font-bold text-slate-900 dark:text-white mt-0.5">
                <TappableName text={hiddenQuest.title} />
              </h2>
              <p className="text-[12px] text-slate-500 dark:text-slate-400">
                {hiddenQuest.exerciseName}:{' '}
                <span className="tabular-nums font-semibold text-slate-900 dark:text-white">
                  {hiddenQuest.completedValue} / {hiddenQuest.targetValue}{' '}
                  {t.common.units[hiddenQuest.unit]}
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
                  aria-label={t.alerts.dismissAria}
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
            hiddenQuest.unit === 's' ? (
              <div className="mt-3">
                <ExerciseCountdownTimer
                  storageKey={`hidden-${hiddenQuest.id}`}
                  durationSeconds={Math.max(5, hiddenQuest.targetValue - hiddenQuest.completedValue)}
                  language={language}
                  defaultPrepEnabled={true}
                  disabled={false}
                  onComplete={(completedSec) => onLogHiddenQuest(completedSec)}
                  manualControls={
                    <div className="flex items-center gap-2">
                      {hiddenQuest.increments.map((amt) => (
                        <ActionButton
                          key={amt}
                          size="sm"
                          variant="secondary"
                          onClick={() => onLogHiddenQuest(amt)}
                          className="flex-1 tabular-nums"
                        >
                          +{amt}
                          {t.common.unitsShort.s}
                        </ActionButton>
                      ))}
                    </div>
                  }
                />
              </div>
            ) : (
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
                  </ActionButton>
                ))}
              </div>
            )
          ) : (
            <div className="mt-2.5 text-[12px] font-semibold text-[var(--sys-accent-text)]">
              {hiddenQuest.status === 'completed'
                ? t.quest.suddenCompleted
                : t.quest.suddenExpired}
            </div>
          )}
        </SystemCard>
      )}

      {/* Dimensional Dungeon Gate Card (Sense & Rank) */}
      {activeGate && (
        <DungeonGateCard
          gate={activeGate}
          userRank={rank}
          totalSense={effectiveStats.sense}
          gearBonuses={gearBonuses}
          language={language}
          onEnterGate={onEnterGate}
          onLogGateTask={onLogGateTask}
          onClaimGate={onClaimGate}
          onDismissGate={onDismissGate}
        />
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
                  {t.quest.instantDungeonBanner}
                </div>
                <h2 className="text-[16px] font-bold text-slate-900 dark:text-white">
                  {t.quest.bossRaidTitle}
                </h2>
                <p className="text-[12px] text-slate-500 dark:text-slate-400 tabular-nums">
                  {t.quest.bossRaidCombined(bossTotalDone, bossRaid.targetTotal)}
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
              {t.quest.bossPushBtn}
            </ActionButton>
            <ActionButton
              size="sm"
              variant="secondary"
              onClick={() => onLogBossRaidTask('squats', 15)}
              className="tabular-nums px-2"
            >
              {t.quest.bossSquatBtn}
            </ActionButton>
            <ActionButton
              size="sm"
              variant="secondary"
              onClick={() => onLogBossRaidTask('core', 10)}
              className="tabular-nums px-2"
            >
              {t.quest.bossSitupBtn}
            </ActionButton>
          </div>

          {bossTotalDone >= bossRaid.targetTotal && (
            <div className="mt-3">
              <ActionButton variant="primary" fullWidth onClick={onClaimBossRaid}>
                {t.quest.bossClaimBtn}
              </ActionButton>
            </div>
          )}
        </SystemCard>
      )}

      {/* Penalty Zone Recovery Card */}
      {penaltyQuest.active && (
        <PenaltyRecoveryCard
          penaltyQuest={penaltyQuest}
          language={language}
          onLogPenaltyTask={onLogPenaltyTask}
        />
      )}

      {/* Daily Clear Claim Banner */}
      {allCompleted && !dailyQuest.dailyClearClaimed && (
        <SystemCard tone="accent">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-[15px] font-bold text-slate-900 dark:text-white">
                {t.quest.allCompleteTitle}
              </div>
              <p className="text-[12px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                {t.quest.allCompleteDesc(
                  potentialClearXp,
                  potentialClearGold,
                  multiplier.toFixed(2)
                )}
              </p>
            </div>
            <ActionButton
              variant="primary"
              size="md"
              loading={claiming}
              onClick={handleClaim}
            >
              {t.quest.claimDailyClear}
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
                {t.quest.dailyClearedTitle}
              </div>
              <p className="text-[12px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                {t.quest.dailyClearedDesc(
                  dailyQuest.claimedXpAmount,
                  dailyQuest.claimedGoldAmount ?? 0
                )}
              </p>
            </div>
          </div>
        </SystemCard>
      )}

      {/* Daily Discipline Check-in (Intelligence) */}
      <SystemCard padding="md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Brain size={16} strokeWidth={1.75} className="text-[var(--sys-accent)] shrink-0" />
            <div className="min-w-0">
              <div className="text-[13px] font-bold text-slate-900 dark:text-[#F0F7FF]">
                {t.quest.habitsTitle}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-[var(--sys-accent-muted)] tabular-nums">
                {t.quest.habitsMeta(profile.intelProgress, INTEL_PROGRESS_PER_STAT)}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:w-72 shrink-0">
            <button
              type="button"
              disabled={dailyHabits.hydrationMet}
              onClick={() => onCheckInHabit('hydration')}
              className={`min-h-[40px] px-2.5 py-2 rounded-[4px] border flex items-center justify-center gap-1.5 text-[12px] font-semibold transition-colors ${
                dailyHabits.hydrationMet
                  ? 'border-[var(--sys-accent)] bg-[rgba(var(--sys-accent-rgb),0.15)] text-[var(--sys-accent-text)]'
                  : 'border-slate-300/90 dark:border-[rgba(var(--sys-accent-rgb),0.28)] bg-slate-50 dark:bg-[var(--sys-surface-elevated-dark)] text-slate-800 dark:text-white hover:border-[var(--sys-accent)]'
              }`}
            >
              <Droplets size={15} strokeWidth={1.75} className="shrink-0" />
              <span className="truncate">
                {dailyHabits.hydrationMet ? `${t.quest.waterBtn} ✓` : t.quest.waterBtn}
              </span>
            </button>

            <button
              type="button"
              disabled={dailyHabits.sleepMet}
              onClick={() => onCheckInHabit('sleep')}
              className={`min-h-[40px] px-2.5 py-2 rounded-[4px] border flex items-center justify-center gap-1.5 text-[12px] font-semibold transition-colors ${
                dailyHabits.sleepMet
                  ? 'border-[var(--sys-accent)] bg-[rgba(var(--sys-accent-rgb),0.15)] text-[var(--sys-accent-text)]'
                  : 'border-slate-300/90 dark:border-[rgba(var(--sys-accent-rgb),0.28)] bg-slate-50 dark:bg-[var(--sys-surface-elevated-dark)] text-slate-800 dark:text-white hover:border-[var(--sys-accent)]'
              }`}
            >
              <Moon size={15} strokeWidth={1.75} className="shrink-0" />
              <span className="truncate">
                {dailyHabits.sleepMet ? `${t.quest.sleepBtn} ✓` : t.quest.sleepBtn}
              </span>
            </button>
          </div>
        </div>

        <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug mt-2.5">
          {t.quest.habitsExplain}
        </p>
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
          strength={effectiveStats.strength}
          language={language}
          icon={renderSlotIcon('push')}
          locked={false}
          disableMetaControls={dailyQuest.dailyClearClaimed}
          restTimer={restTimer}
          restRewardsClaimed={restRewardsClaimed}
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
          strength={effectiveStats.strength}
          language={language}
          icon={renderSlotIcon('pull_posterior')}
          locked={false}
          disableMetaControls={dailyQuest.dailyClearClaimed}
          restTimer={restTimer}
          restRewardsClaimed={restRewardsClaimed}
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
          strength={effectiveStats.strength}
          language={language}
          icon={renderSlotIcon('legs_core')}
          locked={false}
          disableMetaControls={dailyQuest.dailyClearClaimed}
          restTimer={restTimer}
          restRewardsClaimed={restRewardsClaimed}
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
            language={language}
            locked={false}
            disableMetaControls={dailyQuest.dailyClearClaimed}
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
            language={language}
            locked={false}
            disableMetaControls={dailyQuest.dailyClearClaimed}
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
            strength={effectiveStats.strength}
            language={language}
            icon={renderSlotIcon('cardio_run')}
            locked={false}
            disableMetaControls={dailyQuest.dailyClearClaimed}
            restTimer={restTimer}
            restRewardsClaimed={restRewardsClaimed}
            onLog={onLogSlot}
            onSetSlotValue={onSetSlotValue}
            onUpdateTarget={onUpdateSlotTarget}
            onSwapVariant={onSwapSlotVariant}
          />
        )}
      </div>

      {/* Repeatable Optional Instant Dungeons (Zero Penalty + Soft Cap) */}
      <InstantDungeonsCard
        clearedToday={instantDungeonsClearedToday ?? 0}
        activeDungeon={activeInstantDungeon ?? null}
        language={language}
        onEnter={onEnterInstantDungeon}
        onSwitchCardioMode={onSwitchInstantDungeonCardioMode}
        onLogTask={onLogInstantDungeonTask}
        onRetreat={onRetreatInstantDungeon}
        onClaim={onClaimInstantDungeon}
      />
    </div>
  );
}
