import React from 'react';
import { Check, Heart, Pause, Play, RotateCcw, SkipForward, Timer, Zap } from 'lucide-react';
import { ExerciseSlot, Language } from '@/src/types/system';
import { getTranslations } from '@/src/i18n/translations';
import { MAX_DAILY_REST_REWARDS } from '@/src/utils/systemMath';
import { RestTimerController } from '@/src/hooks/useRestTimer';
import { ActionButton } from '@/src/components/ui/ActionButton';
import { StatBar } from '@/src/components/ui/StatBar';

interface InlineRestTimerBarProps {
  slot: ExerciseSlot;
  exerciseName: string;
  language?: Language;
  locked?: boolean;
  restRewardsClaimed: number;
  timer: RestTimerController;
}

export function InlineRestTimerBar({
  slot,
  exerciseName,
  language = 'en',
  locked = false,
  restRewardsClaimed,
  timer,
}: InlineRestTimerBarProps) {
  const t = getTranslations(language);
  const isThisSlotActive = timer.activeSlot === slot && timer.status !== 'idle';

  if (!isThisSlotActive) {
    return (
      <div className="mt-2.5 pt-2.5 border-t border-slate-200/70 dark:border-[rgba(var(--sys-accent-rgb),0.12)] flex items-center justify-between gap-2">
        <button
          type="button"
          disabled={locked}
          onClick={() => timer.startRestForSlot(slot, exerciseName)}
          className="inline-flex items-center gap-1.5 min-h-[34px] px-3 rounded-[4px] border border-slate-300/90 dark:border-[rgba(var(--sys-accent-rgb),0.3)] bg-slate-50 dark:bg-[var(--sys-surface-elevated-dark)] text-[12px] font-semibold text-slate-700 dark:text-[var(--sys-accent-text)] hover:border-[var(--sys-accent)] hover:text-slate-900 dark:hover:text-white active:scale-[0.98] transition-colors disabled:opacity-40 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sys-accent)]"
        >
          <Timer size={14} strokeWidth={1.75} />
          <span className="tabular-nums">{t.quest.restPillCollapsed(timer.defaultSeconds)}</span>
        </button>

        <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums truncate">
          {timer.agilityReduction > 0
            ? t.quest.restAgilityBuff(timer.agilityReduction)
            : `${restRewardsClaimed}/${MAX_DAILY_REST_REWARDS} VIT`}
        </span>
      </div>
    );
  }

  const mins = String(Math.floor(timer.remainingSeconds / 60)).padStart(2, '0');
  const secs = String(timer.remainingSeconds % 60).padStart(2, '0');
  const elapsed = Math.max(0, timer.totalSeconds - timer.remainingSeconds);
  const isCompleted = timer.status === 'completed';
  const rewardMaxed = restRewardsClaimed >= MAX_DAILY_REST_REWARDS;

  return (
    <div className="mt-3 p-3 rounded-[4px] bg-slate-50 dark:bg-[#040B1A]/90 border border-[rgba(var(--sys-accent-rgb),0.4)] space-y-2.5">
      {/* Header row: Rest Timer + Agility Buff + Live MM:SS */}
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[12px] font-bold text-slate-900 dark:text-[#F0F7FF]">
            {isCompleted ? (
              <Check size={15} strokeWidth={2.25} className="text-[var(--sys-accent)] shrink-0" />
            ) : (
              <Timer size={15} strokeWidth={1.75} className="text-[var(--sys-accent)] shrink-0" />
            )}
            <span>{isCompleted ? t.quest.restCompleteTitle : t.quest.restTimerTitle}</span>
          </div>
          {timer.agilityReduction > 0 && (
            <div className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--sys-accent-text)] mt-0.5 tabular-nums">
              <Zap size={11} strokeWidth={2} className="shrink-0" />
              <span>{t.quest.restAgilityBuff(timer.agilityReduction)}</span>
            </div>
          )}
        </div>

        <div
          className={`font-mono-tabular text-[20px] font-bold leading-none ${
            isCompleted
              ? 'text-[var(--sys-accent-text)]'
              : 'text-slate-900 dark:text-[#F0F7FF] dark:system-text-glow'
          }`}
        >
          {mins}:{secs}
        </div>
      </div>

      <StatBar
        value={isCompleted ? timer.totalSeconds : elapsed}
        max={Math.max(1, timer.totalSeconds)}
        height="sm"
        tone="accent"
        ariaLabel={t.quest.restTimerTitle}
      />

      {isCompleted ? (
        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
          <div className="text-[12px] font-semibold text-[var(--sys-accent-text)]">
            {t.quest.restCompleteReady}
          </div>
          <div className="flex items-center gap-1.5">
            <ActionButton
              size="sm"
              variant="secondary"
              onClick={() => timer.startRestForSlot(slot, exerciseName)}
              className="px-2.5 tabular-nums"
            >
              <RotateCcw size={13} strokeWidth={1.75} />
              <span>{t.quest.restPillCollapsed(timer.defaultSeconds)}</span>
            </ActionButton>
            <ActionButton
              size="sm"
              variant="primary"
              onClick={timer.dismissComplete}
              className="px-3"
            >
              {t.common.done}
            </ActionButton>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-1.5">
          <ActionButton
            size="sm"
            variant={timer.status === 'running' ? 'secondary' : 'primary'}
            onClick={timer.togglePause}
            className="flex-1"
          >
            {timer.status === 'running' ? (
              <>
                <Pause size={14} strokeWidth={1.75} />
                <span>{t.common.pause}</span>
              </>
            ) : (
              <>
                <Play size={14} strokeWidth={1.75} />
                <span>{t.common.start}</span>
              </>
            )}
          </ActionButton>

          <ActionButton
            size="sm"
            variant="secondary"
            disabled={timer.remainingSeconds >= 300}
            onClick={() => timer.addSeconds(15)}
            className="px-2.5 tabular-nums"
          >
            +15s
          </ActionButton>

          <ActionButton
            size="sm"
            variant="secondary"
            onClick={timer.skipRest}
            className="px-2.5"
          >
            <SkipForward size={14} strokeWidth={1.75} />
            <span>{t.quest.restSkip}</span>
          </ActionButton>
        </div>
      )}

      {/* Vitality reward progress & 1-line RPG micro-copy */}
      <div className="pt-1 border-t border-slate-200/70 dark:border-[rgba(var(--sys-accent-rgb),0.14)] space-y-1">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 dark:text-[var(--sys-accent-muted)] tabular-nums">
          <Heart size={12} strokeWidth={1.75} className="text-[var(--sys-accent)] shrink-0" />
          <span>
            {rewardMaxed
              ? t.quest.restVitalityMaxedBadge(restRewardsClaimed, MAX_DAILY_REST_REWARDS)
              : t.quest.restVitalityRewardBadge(restRewardsClaimed, MAX_DAILY_REST_REWARDS)}
          </span>
        </div>
        <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
          {t.quest.restMicroCopy}
        </p>
      </div>
    </div>
  );
}
