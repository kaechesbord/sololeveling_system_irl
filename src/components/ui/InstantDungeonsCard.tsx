import React from 'react';
import {
  Check,
  DoorOpen,
  Footprints,
  LogOut,
  Play,
  ShieldCheck,
  Square,
  Swords,
  Zap,
} from 'lucide-react';
import {
  ActiveInstantDungeonState,
  InstantDungeonCardioMode,
  InstantDungeonId,
  Language,
} from '@/src/types/system';
import {
  INSTANT_DUNGEON_BY_ID,
  INSTANT_DUNGEON_CATALOG,
  INSTANT_DUNGEON_FULL_REWARD_CAP,
} from '@/src/data/rpgData';
import { getTranslations } from '@/src/i18n/translations';
import { usePedometer } from '@/src/hooks/usePedometer';
import { useJumpRope } from '@/src/hooks/useJumpRope';
import { SystemCard } from '@/src/components/ui/SystemCard';
import { ActionButton } from '@/src/components/ui/ActionButton';
import { StatBar } from '@/src/components/ui/StatBar';
import { ExerciseCountdownTimer } from '@/src/components/ui/ExerciseCountdownTimer';

interface InstantDungeonsCardProps {
  clearedToday: number;
  activeDungeon: ActiveInstantDungeonState | null;
  language: Language;
  onEnter: (id: InstantDungeonId, cardioMode?: InstantDungeonCardioMode) => void;
  onSwitchCardioMode: (mode: InstantDungeonCardioMode) => void;
  onLogTask: (task: 'squats' | 'pushups' | 'plank' | 'cardio', delta: number) => void;
  onRetreat: () => void;
  onClaim: () => void;
}

function SubwayCardioPanel({
  activeDungeon,
  language,
  onSwitchCardioMode,
  onLogCardio,
}: {
  activeDungeon: ActiveInstantDungeonState;
  language: Language;
  onSwitchCardioMode: (mode: InstantDungeonCardioMode) => void;
  onLogCardio: (delta: number) => void;
}) {
  const t = getTranslations(language);
  const d = t.quest.instantDungeons;
  const isSteps = activeDungeon.cardioMode === 'steps';

  const pedometer = usePedometer({
    consumerId: 'instant_dungeon_cardio',
    disabled: !isSteps,
    completedValue: activeDungeon.cardioDone,
    targetValue: activeDungeon.cardioTarget,
    onStepsRecorded: (steps) => {
      if (isSteps) onLogCardio(steps);
    },
  });

  const jumpRope = useJumpRope({
    disabled: isSteps,
    completedValue: activeDungeon.cardioDone,
    targetValue: activeDungeon.cardioTarget,
    onJumpsRecorded: (jumps) => {
      if (!isSteps) onLogCardio(jumps);
    },
  });

  const sensorActive = isSteps ? pedometer.isActive : jumpRope.isActive;
  const sensorStatus = isSteps ? pedometer.sensorStatus : jumpRope.sensorStatus;

  const statusText =
    sensorStatus === 'denied'
      ? d.sensorDenied
      : sensorStatus === 'unsupported'
        ? d.sensorUnsupported
        : sensorActive
          ? d.sensorActive
          : d.sensorReady;

  const handleModeChange = async (mode: InstantDungeonCardioMode) => {
    if (mode === activeDungeon.cardioMode || sensorActive) return;
    if (isSteps) {
      await pedometer.resetSession();
    } else {
      await jumpRope.resetSession();
    }
    onSwitchCardioMode(mode);
  };

  const handleToggleSensor = async () => {
    if (isSteps) {
      if (pedometer.isActive) {
        await pedometer.finishWorkout();
      } else {
        await pedometer.start();
      }
    } else {
      if (jumpRope.isActive) {
        await jumpRope.finishWorkout();
      } else {
        await jumpRope.start();
      }
    }
  };

  const quickIncrements = isSteps ? [250, 500] : [50, 100];

  return (
    <div className="space-y-3">
      {/* Cardio Mode Selector (Locked while sensor is running) */}
      {!sensorActive && activeDungeon.cardioDone === 0 && (
        <div>
          <div className="text-[11px] font-semibold text-slate-500 dark:text-[var(--sys-accent-muted)] mb-1.5">
            {d.chooseCardioLabel}
          </div>
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-[4px] bg-slate-100 dark:bg-[#040B1A] border border-slate-300/80 dark:border-[rgba(var(--sys-accent-rgb),0.22)]">
            <button
              type="button"
              onClick={() => void handleModeChange('steps')}
              className={`min-h-[36px] px-2.5 rounded-[3px] text-[12px] font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
                isSteps
                  ? 'bg-[var(--sys-accent-strong)] text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Footprints size={14} strokeWidth={1.75} />
              <span>{d.stepsModeBtn}</span>
            </button>
            <button
              type="button"
              onClick={() => void handleModeChange('jumps')}
              className={`min-h-[36px] px-2.5 rounded-[3px] text-[12px] font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
                !isSteps
                  ? 'bg-[var(--sys-accent-strong)] text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Zap size={14} strokeWidth={1.75} />
              <span>{d.jumpsModeBtn}</span>
            </button>
          </div>
        </div>
      )}

      {/* Progress Row */}
      <div className="p-3 rounded-[4px] bg-slate-50 dark:bg-[#040B1A]/90 border border-slate-300/80 dark:border-[rgba(var(--sys-accent-rgb),0.25)] space-y-2.5">
        <div className="flex items-center justify-between gap-2 text-[12.5px] font-semibold text-slate-900 dark:text-white tabular-nums">
          <span>
            {isSteps
              ? d.stepsLabel(activeDungeon.cardioDone, activeDungeon.cardioTarget)
              : d.jumpsLabel(activeDungeon.cardioDone, activeDungeon.cardioTarget)}
          </span>
          <span className="text-[11px] font-medium text-[var(--sys-accent-text)]">
            {statusText}
          </span>
        </div>

        <StatBar value={activeDungeon.cardioDone} max={activeDungeon.cardioTarget} height="sm" />

        {sensorActive && (
          <p className="text-[11.5px] text-[var(--sys-accent-text)] font-medium">
            {d.pocketActiveHint}
          </p>
        )}

        <ActionButton
          variant={sensorActive ? 'danger' : 'primary'}
          fullWidth
          onClick={() => void handleToggleSensor()}
        >
          {sensorActive ? (
            <>
              <Square size={15} strokeWidth={2} />
              <span>{d.stopSensorBtn}</span>
            </>
          ) : (
            <>
              <Play size={15} strokeWidth={1.85} />
              <span>{d.startSensorBtn}</span>
            </>
          )}
        </ActionButton>
      </div>

      {/* Quick Sync Buttons */}
      {!sensorActive && (
        <div className="grid grid-cols-2 gap-2">
          {quickIncrements.map((amt) => (
            <ActionButton
              key={amt}
              size="sm"
              variant="secondary"
              onClick={() => onLogCardio(amt)}
              className="w-full tabular-nums"
            >
              +{amt} {isSteps ? t.common.unitsShort.steps : t.common.unitsShort.jumps}
            </ActionButton>
          ))}
        </div>
      )}
    </div>
  );
}

export function InstantDungeonsCard({
  clearedToday,
  activeDungeon,
  language,
  onEnter,
  onSwitchCardioMode,
  onLogTask,
  onRetreat,
  onClaim,
}: InstantDungeonsCardProps) {
  const t = getTranslations(language);
  const d = t.quest.instantDungeons;

  const isFatigued = clearedToday >= INSTANT_DUNGEON_FULL_REWARD_CAP;
  const fullRewardsLeft = Math.max(0, INSTANT_DUNGEON_FULL_REWARD_CAP - clearedToday);

  if (activeDungeon) {
    const def = INSTANT_DUNGEON_BY_ID[activeDungeon.id];
    const tierText = d.tiers[activeDungeon.id];
    const rewardXp = isFatigued ? def.cappedXp : def.fullXp;
    const rewardGold = isFatigued ? def.cappedGold : def.fullGold;

    const squatsMet = activeDungeon.squatsDone >= activeDungeon.squatsTarget;
    const pushupsMet = activeDungeon.pushupsDone >= activeDungeon.pushupsTarget;
    const plankMet = activeDungeon.plankSecondsDone >= activeDungeon.plankTargetSeconds;
    const cardioMet = activeDungeon.cardioDone >= activeDungeon.cardioTarget;
    const allComplete = squatsMet && pushupsMet && plankMet && cardioMet;

    const remainingPlank = Math.max(
      0,
      activeDungeon.plankTargetSeconds - activeDungeon.plankSecondsDone
    );

    return (
      <SystemCard tone="accent" padding="md">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-10 h-10 rounded-[4px] border border-[rgba(var(--sys-accent-rgb),0.5)] bg-[rgba(var(--sys-accent-rgb),0.14)] text-[var(--sys-accent-text)] flex items-center justify-center shrink-0">
              <Swords size={18} strokeWidth={1.85} />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold text-[var(--sys-accent-text)]">
                <span>{def.rank}</span>
                <span aria-hidden="true">·</span>
                <span>{tierText.tag}</span>
                {isFatigued && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-amber-600 dark:text-amber-400">
                      {d.fatigueBadgeShort}
                    </span>
                  </>
                )}
              </div>
              <h2 className="text-[16px] font-bold text-slate-900 dark:text-[#F0F7FF]">
                {tierText.name}
              </h2>
            </div>
          </div>

          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-slate-300 shrink-0">
            <ShieldCheck size={13} strokeWidth={1.85} className="text-[var(--sys-accent-text)]" />
            <span>{d.noPenaltyBadge}</span>
          </span>
        </div>

        {/* Strength + Unified Plank Countdown */}
        {(def.squatsTarget > 0 || def.pushupsTarget > 0 || def.plankTargetSeconds > 0) && (
          <div className="space-y-3">
            {def.squatsTarget > 0 && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[12.5px] font-semibold text-slate-900 dark:text-white tabular-nums">
                  <span className="inline-flex items-center gap-1.5">
                    {squatsMet && (
                      <Check size={14} strokeWidth={2.25} className="text-[var(--sys-accent)]" />
                    )}
                    <span>{d.squatsLabel(activeDungeon.squatsDone, activeDungeon.squatsTarget)}</span>
                  </span>
                </div>
                <StatBar
                  value={activeDungeon.squatsDone}
                  max={activeDungeon.squatsTarget}
                  height="sm"
                />
                {!squatsMet && (
                  <div className="grid grid-cols-2 gap-2 pt-0.5">
                    <ActionButton
                      size="sm"
                      variant="secondary"
                      onClick={() => onLogTask('squats', 10)}
                      className="tabular-nums"
                    >
                      +10
                    </ActionButton>
                    <ActionButton
                      size="sm"
                      variant="secondary"
                      onClick={() =>
                        onLogTask(
                          'squats',
                          Math.max(1, activeDungeon.squatsTarget - activeDungeon.squatsDone)
                        )
                      }
                      className="tabular-nums"
                    >
                      +{Math.max(1, activeDungeon.squatsTarget - activeDungeon.squatsDone)}
                    </ActionButton>
                  </div>
                )}
              </div>
            )}

            {def.pushupsTarget > 0 && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[12.5px] font-semibold text-slate-900 dark:text-white tabular-nums">
                  <span className="inline-flex items-center gap-1.5">
                    {pushupsMet && (
                      <Check size={14} strokeWidth={2.25} className="text-[var(--sys-accent)]" />
                    )}
                    <span>
                      {d.pushupsLabel(activeDungeon.pushupsDone, activeDungeon.pushupsTarget)}
                    </span>
                  </span>
                </div>
                <StatBar
                  value={activeDungeon.pushupsDone}
                  max={activeDungeon.pushupsTarget}
                  height="sm"
                />
                {!pushupsMet && (
                  <div className="grid grid-cols-2 gap-2 pt-0.5">
                    <ActionButton
                      size="sm"
                      variant="secondary"
                      onClick={() => onLogTask('pushups', 5)}
                      className="tabular-nums"
                    >
                      +5
                    </ActionButton>
                    <ActionButton
                      size="sm"
                      variant="secondary"
                      onClick={() =>
                        onLogTask(
                          'pushups',
                          Math.max(1, activeDungeon.pushupsTarget - activeDungeon.pushupsDone)
                        )
                      }
                      className="tabular-nums"
                    >
                      +{Math.max(1, activeDungeon.pushupsTarget - activeDungeon.pushupsDone)}
                    </ActionButton>
                  </div>
                )}
              </div>
            )}

            {def.plankTargetSeconds > 0 && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[12.5px] font-semibold text-slate-900 dark:text-white tabular-nums">
                  <span className="inline-flex items-center gap-1.5">
                    {plankMet && (
                      <Check size={14} strokeWidth={2.25} className="text-[var(--sys-accent)]" />
                    )}
                    <span>
                      {d.plankLabel(
                        activeDungeon.plankSecondsDone,
                        activeDungeon.plankTargetSeconds
                      )}
                    </span>
                  </span>
                </div>
                <StatBar
                  value={activeDungeon.plankSecondsDone}
                  max={activeDungeon.plankTargetSeconds}
                  height="sm"
                />
                {!plankMet && (
                  <div className="pt-1">
                    <ExerciseCountdownTimer
                      storageKey={`instant-dungeon-plank-${activeDungeon.id}-${activeDungeon.startedAt}`}
                      durationSeconds={remainingPlank > 0 ? remainingPlank : def.plankTargetSeconds}
                      language={language}
                      defaultPrepEnabled={true}
                      onComplete={(elapsed) => onLogTask('plank', elapsed)}
                      manualControls={
                        <div className="grid grid-cols-2 gap-2">
                          <ActionButton
                            size="sm"
                            variant="secondary"
                            onClick={() => onLogTask('plank', 15)}
                            className="tabular-nums"
                          >
                            +15s
                          </ActionButton>
                          <ActionButton
                            size="sm"
                            variant="secondary"
                            onClick={() => onLogTask('plank', remainingPlank || 30)}
                            className="tabular-nums"
                          >
                            +{remainingPlank || 30}s
                          </ActionButton>
                        </div>
                      }
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Cardio Panel for Abandoned Subway */}
        {def.cardioStepsTarget > 0 && (
          <SubwayCardioPanel
            activeDungeon={activeDungeon}
            language={language}
            onSwitchCardioMode={onSwitchCardioMode}
            onLogCardio={(amt) => onLogTask('cardio', amt)}
          />
        )}

        {/* Footer Actions: Claim or Retreat (Zero Penalty) */}
        <div className="mt-4 pt-3 border-t border-slate-200/80 dark:border-[rgba(var(--sys-accent-rgb),0.18)] flex flex-col sm:flex-row gap-2">
          {allComplete && (
            <ActionButton variant="primary" fullWidth onClick={onClaim}>
              {d.claimBtn(rewardXp, rewardGold)}
            </ActionButton>
          )}
          <ActionButton
            variant="secondary"
            fullWidth={!allComplete}
            onClick={onRetreat}
            className="shrink-0"
          >
            <LogOut size={15} strokeWidth={1.75} />
            <span>{d.retreatBtn}</span>
          </ActionButton>
        </div>
      </SystemCard>
    );
  }

  return (
    <SystemCard padding="md">
      <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
        <div className="flex items-start gap-2.5 min-w-0">
          <DoorOpen
            size={18}
            strokeWidth={1.85}
            className="text-[var(--sys-accent-text)] mt-0.5 shrink-0"
          />
          <div className="min-w-0">
            <h2 className="text-[15px] font-bold text-slate-900 dark:text-[#F0F7FF]">
              {d.title}
            </h2>
            <p className="text-[12px] text-slate-500 dark:text-slate-400 mt-0.5">
              {d.subtitle}
            </p>
          </div>
        </div>

        <span
          className={`text-[11px] font-semibold tabular-nums shrink-0 ${
            isFatigued
              ? 'text-amber-600 dark:text-amber-400'
              : 'text-[var(--sys-accent-text)]'
          }`}
        >
          {isFatigued
            ? d.fatigueBadgeShort
            : d.fullRewardsRemaining(fullRewardsLeft, INSTANT_DUNGEON_FULL_REWARD_CAP)}
        </span>
      </div>

      {isFatigued && (
        <div className="mb-3 p-2.5 rounded-[4px] bg-amber-50/90 dark:bg-amber-950/30 border border-amber-300/80 dark:border-amber-500/35 text-[11.5px] text-amber-900 dark:text-amber-200 leading-snug">
          <strong className="font-bold">{d.fatigueActiveLabel}:</strong> {d.fatigueActiveDesc}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {INSTANT_DUNGEON_CATALOG.map((tier) => {
          const tierText = d.tiers[tier.id];
          const xp = isFatigued ? tier.cappedXp : tier.fullXp;
          const gold = isFatigued ? tier.cappedGold : tier.fullGold;

          return (
            <div
              key={tier.id}
              className="p-3 rounded-[4px] bg-slate-50 dark:bg-[#040B1A]/85 border border-slate-300/80 dark:border-[rgba(var(--sys-accent-rgb),0.22)] flex flex-col justify-between gap-3"
            >
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-1 text-[11px] font-bold text-[var(--sys-accent-text)]">
                  <span>{tier.rank}</span>
                  <span className="font-medium text-slate-500 dark:text-slate-400">
                    {tierText.tag}
                  </span>
                </div>
                <div className="text-[14px] font-bold text-slate-900 dark:text-[#F0F7FF] leading-snug">
                  {tierText.name}
                </div>
                <p className="text-[11.5px] text-slate-600 dark:text-slate-300/85 leading-snug">
                  {tierText.summary}
                </p>
                <div className="text-[11.5px] font-semibold text-[var(--sys-accent-text)] tabular-nums pt-0.5">
                  {isFatigued ? d.cappedRewardPreview(xp, gold) : d.rewardPreview(xp, gold)}
                </div>
              </div>

              <ActionButton
                size="sm"
                variant="secondary"
                fullWidth
                onClick={() => onEnter(tier.id, 'steps')}
              >
                {d.enterBtn}
              </ActionButton>
            </div>
          );
        })}
      </div>
    </SystemCard>
  );
}
