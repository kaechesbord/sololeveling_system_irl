import React, { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Dumbbell,
  Footprints,
  ShieldAlert,
  Target,
  Timer,
} from 'lucide-react';
import { CardioMode, ExerciseId, SystemState } from '@/src/types/system';
import {
  getCountdownToMidnight,
  getDailyClearBonusXp,
  getHunterRank,
  getStreakMultiplier,
  getXpNeededForNextLevel,
} from '@/src/utils/systemMath';
import { SystemCard } from '@/src/components/ui/SystemCard';
import { ActionButton } from '@/src/components/ui/ActionButton';
import { StatBar } from '@/src/components/ui/StatBar';
import { QuestRow } from '@/src/components/ui/QuestRow';

interface QuestScreenProps {
  state: SystemState;
  onLogExercise: (id: ExerciseId, delta: number) => void;
  onClaimDailyClear: () => void;
  onLogPenaltyTask: (task: 'mobility' | 'walk', delta: number) => void;
  onToggleKneePushups: () => void;
  onChangeCardioMode: (mode: CardioMode) => void;
}

export function QuestScreen({
  state,
  onLogExercise,
  onClaimDailyClear,
  onLogPenaltyTask,
  onToggleKneePushups,
  onChangeCardioMode,
}: QuestScreenProps) {
  const [now, setNow] = useState(() => new Date());
  const [claiming, setClaiming] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const { profile, dailyQuest, penaltyQuest, simulatedEveningWarning } = state;
  const countdown = getCountdownToMidnight(now);

  const exercisesList = [
    dailyQuest.exercises.pushups,
    dailyQuest.exercises.squats,
    dailyQuest.exercises.situps,
    dailyQuest.exercises.cardio,
  ];

  const completedCount = exercisesList.filter(
    (ex) => ex.completedValue >= ex.targetValue
  ).length;
  const allCompleted = completedCount === 4;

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

  return (
    <div className="space-y-4">
      {/* Primary Quest Status & XP Anchor */}
      <SystemCard tone={isEveningWarning ? 'danger' : 'default'}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-[12px] font-medium">
              {dailyQuest.dailyClearClaimed ? (
                <span className="inline-flex items-center gap-1.5 text-[#3B82F6]">
                  <CheckCircle2 size={18} strokeWidth={1.75} className="scale-75 -ml-0.5" />
                  <span>Daily Quest: Cleared</span>
                </span>
              ) : isEveningWarning ? (
                <span className="inline-flex items-center gap-1.5 text-[#EF4444]">
                  <AlertTriangle size={18} strokeWidth={1.75} className="scale-75 -ml-0.5" />
                  <span>Warning: Incomplete Quest</span>
                </span>
              ) : (
                <span className="text-[#3B82F6]">Daily Quest: Active</span>
              )}
              <span aria-hidden="true" className="text-[#6B7280] dark:text-[#94A3B8]">
                ·
              </span>
              <span className="text-[#6B7280] dark:text-[#94A3B8] tabular-nums">
                {completedCount}/4 Complete
              </span>
            </div>

            <h1 className="text-[20px] font-bold tracking-tight text-[#1F2937] dark:text-[#F8FAFC] mt-1">
              Strength Training
            </h1>
          </div>

          <div className="text-right shrink-0">
            <div className="inline-flex items-center gap-1 text-[12px] font-medium text-[#6B7280] dark:text-[#94A3B8]">
              <Clock size={18} strokeWidth={1.75} className="scale-75" />
              <span>Reset</span>
            </div>
            <div
              className={`text-[15px] font-semibold tabular-nums mt-0.5 ${
                isEveningWarning
                  ? 'text-[#EF4444]'
                  : 'text-[#1F2937] dark:text-[#F8FAFC]'
              }`}
            >
              {countdown.hours}:{countdown.minutes}:{countdown.seconds}
            </div>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-[#E5E7EB] dark:border-[#334155]">
          <StatBar
            value={profile.currentXp}
            max={xpNeeded}
            tone={isEveningWarning ? 'danger' : 'accent'}
            labelLeft={`${rank} · Level ${profile.level}`}
            labelRight={`${profile.currentXp.toLocaleString()} / ${xpNeeded.toLocaleString()} XP`}
            ariaLabel="Hunter level XP progress"
          />
          <div className="flex items-center justify-between text-[12px] text-[#6B7280] dark:text-[#94A3B8] mt-2 tabular-nums">
            <span>Streak: {profile.currentStreak}d ({multiplier.toFixed(2)}x XP)</span>
            <span>Clear Bonus: +{potentialClearXp} XP</span>
          </div>
        </div>
      </SystemCard>

      {/* Penalty Zone Recovery Card (if active) */}
      {penaltyQuest.active && (
        <SystemCard tone="danger">
          <div className="flex items-start gap-3 mb-3">
            <div className="w-9 h-9 rounded-[6px] bg-[#EF4444]/10 border border-[#EF4444]/40 text-[#EF4444] flex items-center justify-center shrink-0">
              <ShieldAlert size={18} strokeWidth={1.75} />
            </div>
            <div>
              <h2 className="text-[15px] font-semibold text-[#EF4444]">
                Penalty Recovery Quest
              </h2>
              <p className="text-[12px] text-[#6B7280] dark:text-[#94A3B8] mt-0.5 leading-relaxed">
                Previous cycle missed without a System Stone. Complete light recovery tasks to restore 100% XP rate.
              </p>
            </div>
          </div>

          <div className="space-y-3 pt-3 border-t border-[#E5E7EB] dark:border-[#334155]">
            <div>
              <div className="flex items-center justify-between text-[13px] mb-1.5">
                <span className="font-medium text-[#1F2937] dark:text-[#F8FAFC]">
                  Mobility &amp; Joint Stretch
                </span>
                <span className="tabular-nums text-[#6B7280] dark:text-[#94A3B8]">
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
                <span className="font-medium text-[#1F2937] dark:text-[#F8FAFC]">
                  Recovery Walk
                </span>
                <span className="tabular-nums text-[#6B7280] dark:text-[#94A3B8]">
                  {penaltyQuest.tasks.walkKm.toFixed(1)} / {penaltyQuest.tasks.walkTarget.toFixed(1)} km
                </span>
              </div>
              <div className="flex items-center gap-2">
                <ActionButton
                  size="sm"
                  variant="secondary"
                  className="flex-1 tabular-nums"
                  disabled={penaltyQuest.tasks.walkKm >= penaltyQuest.tasks.walkTarget}
                  onClick={() => onLogPenaltyTask('walk', 0.5)}
                >
                  +0.5 km
                </ActionButton>
                <ActionButton
                  size="sm"
                  variant="secondary"
                  className="flex-1 tabular-nums"
                  disabled={penaltyQuest.tasks.walkKm >= penaltyQuest.tasks.walkTarget}
                  onClick={() => onLogPenaltyTask('walk', 1.0)}
                >
                  +1.0 km
                </ActionButton>
              </div>
            </div>
          </div>
        </SystemCard>
      )}

      {/* Daily Clear Claim Banner */}
      {allCompleted && !dailyQuest.dailyClearClaimed && (
        <SystemCard tone="accent">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-[14px] font-semibold text-[#1F2937] dark:text-[#F8FAFC]">
                All Daily Objectives Met
              </div>
              <p className="text-[12px] text-[#6B7280] dark:text-[#94A3B8] mt-0.5 tabular-nums">
                Claim +{potentialClearXp} XP clear bonus ({multiplier.toFixed(2)}x streak).
              </p>
            </div>
            <ActionButton
              variant="primary"
              size="sm"
              loading={claiming}
              onClick={handleClaim}
            >
              Claim Clear
            </ActionButton>
          </div>
        </SystemCard>
      )}

      {dailyQuest.dailyClearClaimed && (
        <SystemCard tone="accent">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-[6px] bg-[#3B82F6] text-[#FFFFFF] flex items-center justify-center shrink-0">
              <CheckCircle2 size={18} strokeWidth={1.75} />
            </div>
            <div className="min-w-0">
              <div className="text-[14px] font-semibold text-[#1F2937] dark:text-[#F8FAFC]">
                Quest Cleared for Today
              </div>
              <p className="text-[12px] text-[#6B7280] dark:text-[#94A3B8] mt-0.5 tabular-nums">
                +{dailyQuest.claimedXpAmount} XP awarded. Next quest issues at 00:00.
              </p>
            </div>
          </div>
        </SystemCard>
      )}

      {/* Daily Exercises Checklist with Micro-Logging */}
      <SystemCard>
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-[14px] font-semibold text-[#1F2937] dark:text-[#F8FAFC]">
            Required Exercises
          </h2>
          <span className="text-[12px] text-[#6B7280] dark:text-[#94A3B8] capitalize">
            {profile.difficulty} scaling
          </span>
        </div>

        <div className="divide-y divide-[#E5E7EB] dark:divide-[#334155]">
          <QuestRow
            exercise={dailyQuest.exercises.pushups}
            title={profile.useKneePushups ? 'Knee Push-ups' : 'Push-ups'}
            subtitle="Upper body · Log across sets"
            unitLabel="reps"
            icon={<Dumbbell size={18} strokeWidth={1.75} />}
            increments={[1, 5, 10]}
            stepUndo={1}
            locked={dailyQuest.dailyClearClaimed}
            onLog={onLogExercise}
            variantToggle={{
              label: profile.useKneePushups ? 'Switch to Standard' : 'Scale to Knee Push-ups',
              active: profile.useKneePushups,
              onToggle: onToggleKneePushups,
            }}
          />

          <QuestRow
            exercise={dailyQuest.exercises.squats}
            title="Bodyweight Squats"
            subtitle="Lower body · Full depth"
            unitLabel="reps"
            icon={<Activity size={18} strokeWidth={1.75} />}
            increments={[1, 5, 10]}
            stepUndo={1}
            locked={dailyQuest.dailyClearClaimed}
            onLog={onLogExercise}
          />

          <QuestRow
            exercise={dailyQuest.exercises.situps}
            title="Sit-ups / Crunches"
            subtitle="Core stability · Controlled tempo"
            unitLabel="reps"
            icon={<Target size={18} strokeWidth={1.75} />}
            increments={[1, 5, 10]}
            stepUndo={1}
            locked={dailyQuest.dailyClearClaimed}
            onLog={onLogExercise}
          />

          <QuestRow
            exercise={dailyQuest.exercises.cardio}
            title={profile.cardioMode === 'plank' ? 'Plank Hold' : 'Brisk Walk / Jog'}
            subtitle={
              profile.cardioMode === 'plank'
                ? 'Isometric core · Accumulate seconds'
                : 'Aerobic conditioning · Distance'
            }
            unitLabel={profile.cardioMode === 'plank' ? 's' : 'km'}
            icon={
              profile.cardioMode === 'plank' ? (
                <Timer size={18} strokeWidth={1.75} />
              ) : (
                <Footprints size={18} strokeWidth={1.75} />
              )
            }
            increments={profile.cardioMode === 'plank' ? [5, 10, 15] : [0.5, 1.0, 2.0]}
            stepUndo={profile.cardioMode === 'plank' ? 5 : 0.5}
            locked={dailyQuest.dailyClearClaimed}
            onLog={onLogExercise}
            cardioToggle={{
              mode: profile.cardioMode,
              onChange: onChangeCardioMode,
            }}
          />
        </div>
      </SystemCard>
    </div>
  );
}
