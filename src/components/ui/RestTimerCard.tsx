import React, { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, Timer } from 'lucide-react';
import { Language } from '@/src/types/system';
import { getTranslations } from '@/src/i18n/translations';
import { getRestTimerSeconds } from '@/src/utils/systemMath';
import { ActionButton } from '@/src/components/ui/ActionButton';

interface RestTimerCardProps {
  agility: number;
  language?: Language;
}

export function RestTimerCard({ agility, language = 'en' }: RestTimerCardProps) {
  const t = getTranslations(language);
  const defaultSeconds = getRestTimerSeconds(agility, 60);
  const reductionSeconds = Math.floor(Math.max(0, agility) / 5);

  const [baseDuration, setBaseDuration] = useState<number>(defaultSeconds);
  const [remaining, setRemaining] = useState<number>(defaultSeconds);
  const [running, setRunning] = useState<boolean>(false);

  // Sync default duration when Agility increases and timer is idle at previous default
  useEffect(() => {
    if (!running) {
      setBaseDuration(defaultSeconds);
      setRemaining(defaultSeconds);
    }
  }, [defaultSeconds, running]);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          setRunning(false);
          if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
            navigator.vibrate([120, 60, 120]);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const adjustDuration = (delta: number) => {
    const next = Math.max(15, Math.min(180, baseDuration + delta));
    setBaseDuration(next);
    setRemaining(next);
    setRunning(false);
  };

  const handleToggle = () => {
    if (remaining === 0) {
      setRemaining(baseDuration);
    }
    setRunning((r) => !r);
  };

  const handleReset = () => {
    setRunning(false);
    setRemaining(baseDuration);
  };

  const mins = String(Math.floor(remaining / 60)).padStart(2, '0');
  const secs = String(remaining % 60).padStart(2, '0');

  return (
    <div className="p-3.5 rounded-[4px] bg-slate-50 dark:bg-[var(--sys-surface-dark)] border border-slate-300/85 dark:border-[rgba(var(--sys-accent-rgb),0.24)] flex flex-col justify-between gap-2.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Timer size={16} strokeWidth={1.75} className="text-[var(--sys-accent)] shrink-0" />
          <div className="min-w-0">
            <div className="text-[13px] font-bold text-slate-900 dark:text-[#F0F7FF] truncate">
              {t.quest.restTimerTitle}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-[var(--sys-accent-muted)] tabular-nums">
              {t.quest.restTimerMeta(reductionSeconds, defaultSeconds)}
            </div>
          </div>
        </div>

        <div className="font-mono-tabular text-[20px] font-bold text-slate-900 dark:text-[#F0F7FF] dark:system-text-glow">
          {mins}:{secs}
        </div>
      </div>

      <div className="flex items-center gap-1.5">
        <ActionButton
          size="sm"
          variant="secondary"
          onClick={() => adjustDuration(-15)}
          disabled={baseDuration <= 15}
          className="px-2.5 tabular-nums"
        >
          -15s
        </ActionButton>
        <ActionButton
          size="sm"
          variant="secondary"
          onClick={() => adjustDuration(15)}
          disabled={baseDuration >= 180}
          className="px-2.5 tabular-nums"
        >
          +15s
        </ActionButton>

        <ActionButton
          size="sm"
          variant={running ? 'secondary' : 'primary'}
          onClick={handleToggle}
          className="flex-1"
        >
          {running ? (
            <>
              <Pause size={15} strokeWidth={1.75} />
              <span>{t.common.pause}</span>
            </>
          ) : (
            <>
              <Play size={15} strokeWidth={1.75} />
              <span>{remaining === 0 ? t.common.restart : t.common.start}</span>
            </>
          )}
        </ActionButton>

        <button
          type="button"
          onClick={handleReset}
          aria-label={t.common.reset}
          className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-[5px] border border-slate-300/90 dark:border-[rgba(var(--sys-accent-rgb),0.3)] bg-white dark:bg-[var(--sys-surface-elevated-dark)] text-slate-600 dark:text-[var(--sys-accent-text)] hover:text-slate-900 dark:hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sys-accent)]"
        >
          <RotateCcw size={15} strokeWidth={1.75} />
        </button>
      </div>

      <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
        {t.quest.restTimerExplain}
      </p>
    </div>
  );
}
