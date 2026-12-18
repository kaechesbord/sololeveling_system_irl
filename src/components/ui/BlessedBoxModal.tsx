import React from 'react';
import { Coins, FlaskConical, Gift, KeyRound, Sparkles, TrendingUp, Zap } from 'lucide-react';
import { BlessedBoxReward, Language } from '@/src/types/system';
import { getTranslations } from '@/src/i18n/translations';
import { SystemCard } from '@/src/components/ui/SystemCard';
import { SystemWindowHeader } from '@/src/components/ui/SystemWindowHeader';
import { ActionButton } from '@/src/components/ui/ActionButton';

interface BlessedBoxModalProps {
  reward: BlessedBoxReward | null;
  language?: Language;
  onClose: () => void;
}

export function BlessedBoxModal({
  reward,
  language = 'en',
  onClose,
}: BlessedBoxModalProps) {
  if (!reward) return null;
  const t = getTranslations(language);

  const renderRewardIcon = () => {
    switch (reward.rewardType) {
      case 'permanent_stat':
        return <Sparkles size={26} strokeWidth={1.75} />;
      case 'stat_points':
        return <TrendingUp size={26} strokeWidth={1.75} />;
      case 'gold':
        return <Coins size={26} strokeWidth={1.75} />;
      case 'dungeon_key':
        return <KeyRound size={26} strokeWidth={1.75} />;
      case 'mana_potion':
      case 'xp_potion':
        return <FlaskConical size={26} strokeWidth={1.75} />;
      case 'xp_boost':
      default:
        return <Zap size={26} strokeWidth={1.75} />;
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.shop.blessedModalTitle}
      className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4"
    >
      <div className="w-full max-w-sm">
        <SystemCard tone="hero" padding="lg">
          <SystemWindowHeader title={t.shop.blessedModalTitle} />

          <div className="text-center py-2">
            <div className="w-16 h-16 mx-auto rounded-[6px] border border-[rgba(var(--sys-accent-rgb),0.55)] bg-[rgba(var(--sys-accent-rgb),0.12)] text-[var(--sys-accent-text)] flex items-center justify-center mb-3.5">
              {renderRewardIcon()}
            </div>

            <div className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[var(--sys-accent-text)] mb-1">
              <Gift size={14} strokeWidth={1.75} />
              <span>{reward.label}</span>
            </div>

            <h2 className="text-[24px] font-bold tracking-tight text-slate-900 dark:text-[#F0F7FF] dark:system-text-glow">
              {reward.amountLabel}
            </h2>

            <p className="text-[13px] text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
              {reward.description}
            </p>
          </div>

          <div className="mt-5">
            <ActionButton variant="primary" fullWidth onClick={onClose}>
              {t.shop.blessedAcceptBtn}
            </ActionButton>
          </div>
        </SystemCard>
      </div>
    </div>
  );
}
