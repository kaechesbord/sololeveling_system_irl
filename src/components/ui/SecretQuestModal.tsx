import React from 'react';
import { Coins, Crown, Gift, Sparkles, Zap } from 'lucide-react';
import { Language, SecretQuestReveal } from '@/src/types/system';
import { getTranslations } from '@/src/i18n/translations';
import { SystemCard } from '@/src/components/ui/SystemCard';
import { SystemWindowHeader } from '@/src/components/ui/SystemWindowHeader';
import { ActionButton } from '@/src/components/ui/ActionButton';

interface SecretQuestModalProps {
  reveal: SecretQuestReveal | null;
  language?: Language;
  onClose: () => void;
}

export function SecretQuestModal({
  reveal,
  language = 'en',
  onClose,
}: SecretQuestModalProps) {
  if (!reveal) return null;
  const t = getTranslations(language);
  const sq = t.quest.secretQuest;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={sq.title}
      className="fixed inset-0 z-50 bg-slate-950/85 flex items-center justify-center p-4"
    >
      <div className="w-full max-w-md">
        <SystemCard tone="hero" padding="lg">
          <SystemWindowHeader title={sq.headerLabel} />

          <div className="text-center py-2">
            <div className="w-16 h-16 mx-auto rounded-[6px] border-2 border-[var(--sys-accent)] bg-[rgba(var(--sys-accent-rgb),0.16)] text-[var(--sys-accent-text)] flex items-center justify-center mb-3.5 shadow-[0_0_24px_rgba(var(--sys-accent-rgb),0.35)]">
              <Sparkles size={28} strokeWidth={1.9} />
            </div>

            <h2 className="font-display text-[19px] sm:text-[21px] font-bold tracking-wide uppercase text-slate-900 dark:text-[#F0F7FF] dark:system-text-glow leading-snug">
              {reveal.title}
            </h2>

            <p className="text-[13px] text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
              {reveal.message}
            </p>
          </div>

          <div className="mt-4 p-3.5 rounded-[4px] bg-slate-50 dark:bg-[#040B1A]/90 border border-slate-300/80 dark:border-[rgba(var(--sys-accent-rgb),0.35)] space-y-2.5">
            <div className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--sys-accent-text)]">
              {sq.rewardsLabel}
            </div>

            <div className="space-y-2 text-[13px] font-semibold text-slate-900 dark:text-[#F0F7FF] tabular-nums">
              <div className="flex items-center gap-2.5">
                <Zap size={16} strokeWidth={1.85} className="text-[var(--sys-accent-text)] shrink-0" />
                <span>{sq.xpLabel(reveal.xpReward)}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Coins size={16} strokeWidth={1.85} className="text-[var(--sys-accent-text)] shrink-0" />
                <span>{sq.goldLabel(reveal.goldReward)}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Gift size={16} strokeWidth={1.85} className="text-[var(--sys-accent-text)] shrink-0" />
                <span>{sq.boxLabel(reveal.blessedBoxAdded)}</span>
              </div>
            </div>

            {reveal.titleUnlockedNow && (
              <div className="pt-2.5 mt-2.5 border-t border-slate-200/80 dark:border-[rgba(var(--sys-accent-rgb),0.22)]">
                <div className="flex items-start gap-2.5">
                  <Crown size={16} strokeWidth={1.9} className="text-[var(--sys-accent)] shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <div className="text-[10.5px] font-bold uppercase tracking-[0.1em] text-[var(--sys-accent-text)]">
                      {sq.titleUnlockedLabel}
                    </div>
                    <div className="text-[14px] font-bold text-slate-900 dark:text-white mt-0.5">
                      {sq.titleUnlockedName}
                    </div>
                    <div className="text-[11.5px] text-slate-600 dark:text-slate-300">
                      {sq.titlePassive}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="mt-5">
            <ActionButton variant="primary" fullWidth onClick={onClose}>
              {sq.collectBtn}
            </ActionButton>
          </div>
        </SystemCard>
      </div>
    </div>
  );
}
