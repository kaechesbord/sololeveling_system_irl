import React, { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FastForward,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  Timer,
} from 'lucide-react';
import { Language } from '@/src/types/system';
import { getTranslations } from '@/src/i18n/translations';
import { useExerciseCountdown } from '@/src/hooks/useExerciseCountdown';
import { ActionButton } from '@/src/components/ui/ActionButton';
import { StatBar } from '@/src/components/ui/StatBar';

interface ExerciseCountdownTimerProps {
  storageKey: string;
  durationSeconds: number;
  language?: Language;
  defaultPrepEnabled?: boolean;
  prepSeconds?: number;
  disabled?: boolean;
  tone?: 'accent' | 'danger';
  hint?: string;
  onComplete: (completedDurationSeconds: number) => void;
  manualControls?: React.ReactNode;
}

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function ExerciseCountdownTimer({
  storageKey,
  durationSeconds,
  language = 'en',
  defaultPrepEnabled = true,
  prepSeconds = 5,
  disabled = false,
  tone = 'accent',
  hint,
  onComplete,
  manualControls,
}: ExerciseCountdownTimerProps) {
  const t = getTranslations(language);
  const ct = t.quest.countdown;
  const [manualOpen, setManualOpen] = useState(false);

  const countdown = useExerciseCountdown({
    storageKey,
    durationSeconds,
    defaultPrepEnabled,
    prepSeconds,
    disabled,
    onComplete,
  });

  const isDanger = tone === 'danger';
  const isPrep = countdown.phase === 'prep';
  const isRunning = countdown.phase === 'running';
  const isPaused = countdown.phase === 'paused';
  const isCompleted = countdown.phase === 'completed';
  const isIdle = countdown.phase === 'idle';

  const displayClock = isPrep
    ? `00:${String(countdown.prepRemainingSeconds).padStart(2, '0')}`
    : formatClock(countdown.remainingSeconds);

  const progressValue = isPrep
    ? Math.max(0, prepSeconds - countdown.prepRemainingSeconds)
    : Math.max(0, countdown.totalSeconds - countdown.remainingSeconds);
  const progressMax = isPrep ? Math.max(1, prepSeconds) : Math.max(1, countdown.totalSeconds);

  const phaseLabel = isPrep
    ? ct.prepPhase
    : isRunning
      ? ct.activePhase
      : isPaused
        ? ct.pausedPhase
        : isCompleted
          ? ct.completePhase
          : ct.readyPhase;

  const isFinalFive =
    (isRunning && countdown.remainingSeconds <= 5 && countdown.remainingSeconds > 0) ||
    (isPrep && countdown.prepRemainingSeconds <= 5 && countdown.prepRemainingSeconds > 0);

  return (
    <div
      className={`p-3 sm:p-3.5 rounded-[4px] border space-y-2.5 ${
        isRunning || isPrep
          ? isDanger
            ? 'bg-[#19090D] border-[#EF4444]'
            : 'bg-[#040B1A] border-[var(--sys-accent)]'
          : 'bg-slate-50 dark:bg-[#040B1A]/90 border-slate-300/80 dark:border-[rgba(var(--sys-accent-rgb),0.25)]'
      }`}
    >
      {/* Top Status Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <Timer
            size={14}
            strokeWidth={1.9}
            className={
              isRunning || isPrep
                ? isDanger
                  ? 'text-[#EF4444]'
                  : 'text-[var(--sys-accent-text)]'
                : 'text-slate-500 dark:text-[var(--sys-accent-muted)]'
            }
          />
          <span
            className={`font-display text-[11px] font-bold tracking-[0.1em] uppercase ${
              isRunning || isPrep
                ? 'text-slate-100'
                : 'text-slate-700 dark:text-[var(--sys-accent-text)]'
            }`}
          >
            {ct.headerLabel}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {countdown.wakeLockActive && (
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-[3px] border border-white/15 bg-white/[0.06] text-[10px] font-medium text-slate-200">
              <ShieldCheck size={11} strokeWidth={1.8} className="text-[var(--sys-accent-text)]" />
              <span>{ct.wakeLockActive}</span>
            </span>
          )}

          <span
            className={`px-2 py-0.5 rounded-[3px] text-[10.5px] font-semibold border ${
              isPrep
                ? 'border-amber-400/50 bg-amber-500/15 text-amber-300'
                : isRunning
                  ? isDanger
                    ? 'border-[#EF4444]/60 bg-[#EF4444]/15 text-[#FCA5A5]'
                    : 'border-[var(--sys-accent)] bg-[rgba(var(--sys-accent-rgb),0.18)] text-[var(--sys-accent-text)]'
                  : isCompleted
                    ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                    : isPaused
                      ? 'border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300'
                      : 'border-slate-300 dark:border-white/15 bg-white dark:bg-white/[0.04] text-slate-600 dark:text-slate-300'
            }`}
          >
            {phaseLabel}
          </span>
        </div>
      </div>

      {/* Big Monospace Countdown Readout + Prep Toggle */}
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div
            className={`font-mono-tabular text-[30px] sm:text-[34px] font-bold leading-none tracking-tight ${
              isPrep
                ? 'text-amber-300'
                : isFinalFive && isRunning
                  ? 'text-[#EF4444]'
                  : isRunning
                    ? 'text-[#F0F7FF]'
                    : isCompleted
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-slate-900 dark:text-[#F0F7FF]'
            }`}
          >
            {displayClock}
          </div>
          <p
            className={`text-[11px] mt-1 leading-snug ${
              isRunning || isPrep ? 'text-slate-300' : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            {isPrep ? ct.preparePrompt : hint ?? ct.autoLogHint}
          </p>
        </div>

        {(isIdle || isPaused) && !disabled && (
          <button
            type="button"
            role="switch"
            aria-checked={countdown.prepEnabled}
            onClick={() => countdown.setPrepEnabled((prev) => !prev)}
            className={`shrink-0 px-2.5 py-1.5 rounded-[4px] border text-[11px] font-semibold transition-colors ${
              countdown.prepEnabled
                ? 'border-[var(--sys-accent)] bg-[rgba(var(--sys-accent-rgb),0.14)] text-[var(--sys-accent-text)]'
                : 'border-slate-300 dark:border-white/15 bg-white dark:bg-[var(--sys-surface-elevated-dark)] text-slate-500 dark:text-slate-400'
            }`}
          >
            {ct.prepToggleLabel}: {countdown.prepEnabled ? 'ON' : 'OFF'}
          </button>
        )}
      </div>

      {/* Countdown Progress */}
      <StatBar
        value={progressValue}
        max={progressMax}
        height="sm"
        tone={isDanger ? 'danger' : 'accent'}
        ariaLabel={ct.headerLabel}
      />

      {/* Controls */}
      <div className="flex items-center gap-2">
        {isIdle && (
          <ActionButton
            size="sm"
            variant={isDanger ? 'danger' : 'primary'}
            disabled={disabled}
            onClick={countdown.start}
            className="flex-1"
          >
            <Play size={15} strokeWidth={1.9} />
            <span>{ct.startTimerBtn}</span>
          </ActionButton>
        )}

        {isPrep && (
          <>
            <ActionButton
              size="sm"
              variant="secondary"
              onClick={countdown.pause}
              className="flex-1"
            >
              <Pause size={15} strokeWidth={1.9} />
              <span>{ct.pauseBtn}</span>
            </ActionButton>
            <ActionButton
              size="sm"
              variant="primary"
              onClick={countdown.skipPrep}
              className="flex-1"
            >
              <FastForward size={15} strokeWidth={1.9} />
              <span>{ct.skipPrepBtn}</span>
            </ActionButton>
          </>
        )}

        {isRunning && (
          <>
            <ActionButton
              size="sm"
              variant="secondary"
              onClick={countdown.pause}
              className="flex-1"
            >
              <Pause size={15} strokeWidth={1.9} />
              <span>{ct.pauseBtn}</span>
            </ActionButton>
            <ActionButton
              size="sm"
              variant="ghost"
              onClick={countdown.reset}
              aria-label={ct.resetBtn}
              className="px-3 text-slate-300 hover:text-white border border-white/15"
            >
              <RotateCcw size={15} strokeWidth={1.9} />
            </ActionButton>
          </>
        )}

        {isPaused && (
          <>
            <ActionButton
              size="sm"
              variant={isDanger ? 'danger' : 'primary'}
              disabled={disabled}
              onClick={countdown.resume}
              className="flex-1"
            >
              <Play size={15} strokeWidth={1.9} />
              <span>{ct.resumeBtn}</span>
            </ActionButton>
            <ActionButton
              size="sm"
              variant="secondary"
              onClick={countdown.reset}
              aria-label={ct.resetBtn}
              className="px-3"
            >
              <RotateCcw size={15} strokeWidth={1.9} />
            </ActionButton>
          </>
        )}

        {isCompleted && (
          <ActionButton
            size="sm"
            variant="secondary"
            disabled={disabled}
            onClick={countdown.reset}
            className="flex-1"
          >
            <CheckCircle2 size={15} strokeWidth={1.9} className="text-emerald-500" />
            <span>{ct.resetBtn}</span>
          </ActionButton>
        )}

        {manualControls && !disabled && (
          <button
            type="button"
            onClick={() => setManualOpen((o) => !o)}
            className={`min-h-[38px] px-2.5 rounded-[4px] border text-[11px] font-semibold inline-flex items-center gap-1 shrink-0 transition-colors ${
              isRunning || isPrep
                ? 'border-white/15 bg-white/[0.05] text-slate-300 hover:text-white'
                : 'border-slate-300/90 dark:border-[rgba(var(--sys-accent-rgb),0.28)] bg-white dark:bg-[var(--sys-surface-elevated-dark)] text-slate-600 dark:text-slate-300 hover:text-[var(--sys-accent-text)]'
            }`}
          >
            <span>{manualOpen ? ct.hideManualBtn : ct.manualLogToggle}</span>
            {manualOpen ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
          </button>
        )}
      </div>

      {manualOpen && manualControls && !disabled && (
        <div className="pt-2 border-t border-slate-200/80 dark:border-white/10">
          {manualControls}
        </div>
      )}
    </div>
  );
}
