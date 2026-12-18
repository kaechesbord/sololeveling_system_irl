import React, { useEffect, useState } from 'react';
import {
  ArrowLeftRight,
  Check,
  Lock,
  Minus,
  Plus,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import {
  DifficultyMode,
  ExerciseCatalogItem,
  ExerciseSlot,
  ExerciseVariantId,
  Language,
  SlotProgress,
} from '@/src/types/system';
import { getVariantsForSlot } from '@/src/data/exercises';
import { getTranslations } from '@/src/i18n/translations';
import { isTier2Unlocked } from '@/src/utils/systemMath';
import { StatBar } from '@/src/components/ui/StatBar';
import { ActionButton } from '@/src/components/ui/ActionButton';
import { SystemCard } from '@/src/components/ui/SystemCard';
import { TappableName } from '@/src/components/ui/TappableName';
import { InlineRestTimerBar } from '@/src/components/ui/InlineRestTimerBar';
import { ExerciseCountdownTimer } from '@/src/components/ui/ExerciseCountdownTimer';
import { RestTimerController } from '@/src/hooks/useRestTimer';

interface QuestRowProps {
  slotProgress: SlotProgress;
  catalogItem: ExerciseCatalogItem;
  defaultTargetValue: number;
  level: number;
  difficulty: DifficultyMode;
  strength: number;
  language?: Language;
  icon: React.ReactNode;
  locked?: boolean;
  disableMetaControls?: boolean;
  restTimer?: RestTimerController;
  restRewardsClaimed?: number;
  onLog: (slot: ExerciseSlot, delta: number) => void;
  onSetSlotValue: (slot: ExerciseSlot, exactValue: number) => void;
  onUpdateTarget: (slot: ExerciseSlot, nextTarget: number | null) => void;
  onSwapVariant: (slot: ExerciseSlot, variantId: ExerciseVariantId) => void;
}

export function QuestRow({
  slotProgress,
  catalogItem,
  defaultTargetValue,
  level,
  difficulty,
  strength,
  language = 'en',
  icon,
  locked = false,
  disableMetaControls = false,
  restTimer,
  restRewardsClaimed = 0,
  onLog,
  onSetSlotValue,
  onUpdateTarget,
  onSwapVariant,
}: QuestRowProps) {
  const t = getTranslations(language);
  const [customOpen, setCustomOpen] = useState(false);
  const [swapOpen, setSwapOpen] = useState(false);
  const [adjustOpen, setAdjustOpen] = useState(false);
  const [customValue, setCustomValue] = useState('');
  const [targetInput, setTargetInput] = useState(String(slotProgress.targetValue));
  const [loggedInput, setLoggedInput] = useState(String(slotProgress.completedValue));

  useEffect(() => {
    setTargetInput(String(slotProgress.targetValue));
  }, [slotProgress.targetValue]);

  useEffect(() => {
    setLoggedInput(String(slotProgress.completedValue));
  }, [slotProgress.completedValue]);

  const isComplete = slotProgress.completedValue >= slotProgress.targetValue;
  const isCustomTarget = slotProgress.targetValue !== defaultTargetValue;
  const variants = getVariantsForSlot(slotProgress.slot);
  const slotText = t.slots[slotProgress.slot];
  const exText = t.exercises[slotProgress.variantId] ?? {
    name: catalogItem.name,
    muscleGroup: catalogItem.muscleGroup,
    cue: catalogItem.cue,
  };
  const unitLabel = t.common.units[catalogItem.unit];
  const unitShort = t.common.unitsShort[catalogItem.unit];

  const smallStep = catalogItem.unit === 's' ? 5 : 1;
  const largeStep = catalogItem.unit === 's' ? 15 : 5;
  const isTimeBased = catalogItem.unit === 's';
  const remainingTargetSeconds =
    slotProgress.completedValue < slotProgress.targetValue
      ? slotProgress.targetValue - slotProgress.completedValue
      : slotProgress.targetValue;

  const handleCustomDelta = (sign: 1 | -1) => {
    const parsed = Number(customValue);
    if (!Number.isFinite(parsed) || parsed <= 0) return;
    onLog(slotProgress.slot, sign * parsed);
    setCustomValue('');
    setCustomOpen(false);
  };

  const handleTargetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(targetInput);
    if (!Number.isFinite(parsed) || parsed < 1) return;
    onUpdateTarget(slotProgress.slot, parsed);
  };

  const handleLoggedExactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(loggedInput);
    if (!Number.isFinite(parsed) || parsed < 0) return;
    onSetSlotValue(slotProgress.slot, parsed);
  };

  return (
    <SystemCard tone={isComplete ? 'accent' : 'default'} padding="md">
      {slotProgress.slot === 'cardio_run' && !locked && !disableMetaControls && (
        <div className="mb-3 grid grid-cols-3 gap-1.5 p-1 rounded-[4px] bg-slate-100 dark:bg-[#040B1A] border border-slate-300/80 dark:border-[rgba(var(--sys-accent-rgb),0.22)]">
          <button
            type="button"
            onClick={() => onSwapVariant(slotProgress.slot, 'running')}
            className="min-h-[34px] px-2 rounded-[3px] text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap"
          >
            {t.quest.cardioModes.running}
          </button>
          <button
            type="button"
            onClick={() => onSwapVariant(slotProgress.slot, 'jump_rope')}
            className="min-h-[34px] px-2 rounded-[3px] text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap"
          >
            {t.quest.cardioModes.jump_rope}
          </button>
          <button
            type="button"
            aria-current="true"
            className="min-h-[34px] px-2 rounded-[3px] text-[11px] font-semibold bg-[var(--sys-accent-strong)] text-white whitespace-nowrap"
          >
            {t.quest.cardioModes.plank}
          </button>
        </div>
      )}

      <div className="flex items-start justify-between gap-3 mb-2.5">
        <div className="flex items-start gap-3 min-w-0 flex-1">
          <div
            className={`mt-0.5 w-10 h-10 rounded-[4px] border flex items-center justify-center shrink-0 transition-colors duration-150 ${
              isComplete
                ? 'bg-[var(--sys-accent-strong)] border-[var(--sys-accent)] text-[#FFFFFF]'
                : 'bg-slate-50 dark:bg-[var(--sys-surface-elevated-dark)] border-slate-300/90 dark:border-[rgba(var(--sys-accent-rgb),0.3)] text-[var(--sys-accent-text)]'
            }`}
          >
            {isComplete ? <Check size={18} strokeWidth={2} /> : icon}
          </div>

          <div className="min-w-0 flex-1">
            <TappableName
              text={`${slotText.label} · ${exText.muscleGroup}`}
              className="text-[11px] font-medium text-slate-500 dark:text-[var(--sys-accent-muted)]"
            />
            <h3 className="mt-0.5 min-w-0">
              <TappableName
                text={exText.name}
                className="text-[16px] font-bold tracking-tight text-slate-900 dark:text-[#F0F7FF]"
              />
            </h3>
            {(catalogItem.tier === 2 || slotProgress.manaReduced) && (
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-[var(--sys-accent-text)] mt-0.5">
                {catalogItem.tier === 2 && <span>{t.quest.tier2Badge}</span>}
                {catalogItem.tier === 2 && slotProgress.manaReduced && (
                  <span aria-hidden="true">·</span>
                )}
                {slotProgress.manaReduced && <span>{t.quest.manaPotionBadge}</span>}
              </div>
            )}
          </div>
        </div>

        <div className="text-right shrink-0">
          <div className="flex items-center justify-end gap-2">
            <div className="font-mono-tabular text-[14px] sm:text-[15px] font-bold text-slate-900 dark:text-[#F0F7FF]">
              <span>[{slotProgress.completedValue.toLocaleString()}</span>
              <span className="text-slate-400 dark:text-[var(--sys-accent-muted)] font-medium">
                /{slotProgress.targetValue.toLocaleString()} {unitShort}]
              </span>
            </div>
            <span
              aria-hidden="true"
              className={`w-6 h-6 rounded-[3px] border flex items-center justify-center shrink-0 transition-colors ${
                isComplete
                  ? 'border-[var(--sys-accent)] bg-[rgba(var(--sys-accent-rgb),0.15)] text-[var(--sys-accent-text)]'
                  : 'border-slate-300 dark:border-[rgba(var(--sys-accent-rgb),0.3)] text-transparent'
              }`}
            >
              <Check size={14} strokeWidth={2.25} />
            </span>
          </div>

          {!locked && !disableMetaControls && (
            <div className="flex items-center justify-end gap-2.5 mt-1">
              <button
                type="button"
                onClick={() => {
                  setAdjustOpen((a) => !a);
                  setSwapOpen(false);
                }}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400 hover:text-[var(--sys-accent-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sys-accent)] rounded"
              >
                <SlidersHorizontal size={13} strokeWidth={1.75} />
                <span>{adjustOpen ? t.common.done : t.common.adjust}</span>
              </button>

              {variants.length > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    setSwapOpen((s) => !s);
                    setAdjustOpen(false);
                  }}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--sys-accent-text)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sys-accent)] rounded"
                >
                  <ArrowLeftRight size={14} strokeWidth={1.75} />
                  <span>{swapOpen ? t.common.close : t.common.swap}</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      <p className="text-[12px] text-slate-500 dark:text-slate-300/80 mb-3 leading-relaxed">
        {exText.cue}
      </p>

      {adjustOpen && !locked && !disableMetaControls && (
        <div className="mb-3.5 p-3 rounded-[4px] bg-slate-50 dark:bg-[#040B1A]/90 border border-slate-300/80 dark:border-[rgba(var(--sys-accent-rgb),0.25)] space-y-3">
          {/* Target Adjustment */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="text-[11px] font-semibold text-slate-600 dark:text-[var(--sys-accent-text)]">
                {t.quest.dailyTargetLabel(unitLabel)}
                {isCustomTarget && (
                  <span className="ml-1.5 text-[var(--sys-accent)]">{t.quest.customBadge}</span>
                )}
              </span>
              {isCustomTarget && (
                <button
                  type="button"
                  onClick={() => onUpdateTarget(slotProgress.slot, null)}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--sys-accent-text)] hover:underline"
                >
                  <RotateCcw size={12} strokeWidth={1.75} />
                  <span>
                    {t.common.reset} ({defaultTargetValue})
                  </span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <ActionButton
                size="sm"
                variant="secondary"
                disabled={slotProgress.targetValue <= 1}
                onClick={() =>
                  onUpdateTarget(
                    slotProgress.slot,
                    Math.max(1, slotProgress.targetValue - largeStep)
                  )
                }
                className="px-2.5 tabular-nums"
              >
                -{largeStep}
              </ActionButton>
              <ActionButton
                size="sm"
                variant="secondary"
                disabled={slotProgress.targetValue <= 1}
                onClick={() =>
                  onUpdateTarget(
                    slotProgress.slot,
                    Math.max(1, slotProgress.targetValue - smallStep)
                  )
                }
                className="px-2.5 tabular-nums"
              >
                -{smallStep}
              </ActionButton>

              <form onSubmit={handleTargetSubmit} className="flex-1 flex items-center gap-1.5 min-w-0">
                <input
                  type="number"
                  inputMode="numeric"
                  min="1"
                  max="5000"
                  value={targetInput}
                  onChange={(e) => setTargetInput(e.target.value)}
                  aria-label={`${t.quest.dailyTargetLabel(unitLabel)} - ${exText.name}`}
                  className="w-full min-w-[54px] min-h-[36px] px-2.5 rounded-[4px] border border-slate-300 dark:border-[rgba(var(--sys-accent-rgb),0.3)] bg-white dark:bg-[var(--sys-surface-elevated-dark)] text-[13px] font-semibold text-center text-slate-900 dark:text-white tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sys-accent)]"
                />
                <ActionButton type="submit" size="sm" variant="primary" className="px-2.5">
                  {t.common.set}
                </ActionButton>
              </form>

              <ActionButton
                size="sm"
                variant="secondary"
                onClick={() =>
                  onUpdateTarget(slotProgress.slot, slotProgress.targetValue + smallStep)
                }
                className="px-2.5 tabular-nums"
              >
                +{smallStep}
              </ActionButton>
            </div>
          </div>

          {/* Lower / Set Logged Reps */}
          <div className="pt-2.5 border-t border-slate-200/80 dark:border-[rgba(var(--sys-accent-rgb),0.15)]">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="text-[11px] font-semibold text-slate-600 dark:text-[var(--sys-accent-text)]">
                {t.quest.lowerOrEditLogged(catalogItem.unit)}
              </span>
              {slotProgress.completedValue > 0 && (
                <button
                  type="button"
                  onClick={() => onSetSlotValue(slotProgress.slot, 0)}
                  className="text-[11px] font-semibold text-slate-500 hover:text-[#EF4444]"
                >
                  {t.common.clearToZero}
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <ActionButton
                size="sm"
                variant="secondary"
                disabled={slotProgress.completedValue <= 0}
                onClick={() => onLog(slotProgress.slot, -largeStep)}
                className="px-2.5 tabular-nums"
              >
                -{largeStep}
              </ActionButton>
              <ActionButton
                size="sm"
                variant="secondary"
                disabled={slotProgress.completedValue <= 0}
                onClick={() => onLog(slotProgress.slot, -smallStep)}
                className="px-2.5 tabular-nums"
              >
                -{smallStep}
              </ActionButton>

              <form onSubmit={handleLoggedExactSubmit} className="flex-1 flex items-center gap-1.5 min-w-0">
                <input
                  type="number"
                  inputMode="numeric"
                  min="0"
                  max="10000"
                  value={loggedInput}
                  onChange={(e) => setLoggedInput(e.target.value)}
                  aria-label={`${t.quest.lowerOrEditLogged(catalogItem.unit)} - ${exText.name}`}
                  className="w-full min-w-[54px] min-h-[36px] px-2.5 rounded-[4px] border border-slate-300 dark:border-[rgba(var(--sys-accent-rgb),0.3)] bg-white dark:bg-[var(--sys-surface-elevated-dark)] text-[13px] font-semibold text-center text-slate-900 dark:text-white tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sys-accent)]"
                />
                <ActionButton type="submit" size="sm" variant="secondary" className="px-2.5">
                  {t.common.save}
                </ActionButton>
              </form>
            </div>
          </div>
        </div>
      )}

      {swapOpen && !locked && !disableMetaControls && (
        <div className="mb-3.5 p-2.5 rounded-[4px] bg-slate-50 dark:bg-[#040B1A]/90 border border-slate-300/80 dark:border-[rgba(var(--sys-accent-rgb),0.25)] space-y-1.5">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-[var(--sys-accent-muted)] px-1 leading-snug">
            {t.quest.selectSlotTitle(slotText.label)}
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {variants.map((variant) => {
              const selected = variant.id === catalogItem.id;
              const unlocked = isTier2Unlocked(variant.id, level, difficulty, strength);
              const vText = t.exercises[variant.id] ?? {
                name: variant.name,
                muscleGroup: variant.muscleGroup,
                cue: variant.cue,
              };
              return (
                <button
                  key={variant.id}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => {
                    if (!unlocked) return;
                    onSwapVariant(slotProgress.slot, variant.id);
                    setSwapOpen(false);
                  }}
                  className={`text-left px-2.5 py-2 rounded-[4px] border text-[12px] transition-colors ${
                    !unlocked
                      ? 'border-slate-200 dark:border-white/[0.06] bg-slate-100/70 dark:bg-[#060B18] text-slate-400 dark:text-slate-500 opacity-75 cursor-not-allowed'
                      : selected
                        ? 'border-[var(--sys-accent)] bg-[rgba(var(--sys-accent-rgb),0.14)] text-[var(--sys-accent-text)] font-semibold'
                        : 'border-slate-300/80 dark:border-[rgba(var(--sys-accent-rgb),0.2)] bg-white dark:bg-[var(--sys-surface-elevated-dark)] text-slate-700 dark:text-slate-200 hover:border-[rgba(var(--sys-accent-rgb),0.5)]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-1">
                    <span className="leading-snug break-words">{vText.name}</span>
                    {!unlocked && <Lock size={12} strokeWidth={1.75} className="shrink-0 mt-0.5" />}
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 leading-snug mt-0.5">
                    {!unlocked
                      ? t.quest.unlocksTier2Hint
                      : variant.tier === 2
                        ? t.quest.tier2Badge
                        : vText.muscleGroup.split('·')[0].trim()}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="mb-3.5">
        <StatBar
          value={slotProgress.completedValue}
          max={slotProgress.targetValue}
          height="sm"
          tone="accent"
          ariaLabel={`${exText.name}`}
        />
      </div>

      {/* Micro-logging controls or Countdown Timer for time-based holds */}
      {isTimeBased ? (
        <ExerciseCountdownTimer
          storageKey={`slot-${slotProgress.slot}-${slotProgress.variantId}`}
          durationSeconds={Math.max(5, remainingTargetSeconds)}
          language={language}
          defaultPrepEnabled={true}
          disabled={locked}
          onComplete={(completedSeconds) => onLog(slotProgress.slot, completedSeconds)}
          manualControls={
            <div>
              <div className="flex items-center gap-2">
                {catalogItem.increments.map((amt) => (
                  <ActionButton
                    key={amt}
                    size="sm"
                    variant="secondary"
                    disabled={locked}
                    onClick={() => onLog(slotProgress.slot, amt)}
                    className="flex-1 tabular-nums"
                  >
                    +{amt}s
                  </ActionButton>
                ))}

                <button
                  type="button"
                  disabled={locked || slotProgress.completedValue <= 0}
                  onClick={() => onLog(slotProgress.slot, -catalogItem.stepUndo)}
                  aria-label={`-${catalogItem.stepUndo} ${exText.name}`}
                  className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-[5px] border border-slate-300/90 dark:border-[rgba(var(--sys-accent-rgb),0.3)] bg-slate-50 dark:bg-[var(--sys-surface-elevated-dark)] text-slate-600 dark:text-[var(--sys-accent-text)] hover:text-slate-900 dark:hover:text-white active:scale-[0.98] transition-all disabled:opacity-35 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sys-accent)]"
                >
                  <Minus size={18} strokeWidth={1.75} />
                </button>

                <button
                  type="button"
                  disabled={locked}
                  onClick={() => setCustomOpen((o) => !o)}
                  aria-label={`+ ${exText.name}`}
                  className={`min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-[5px] border transition-all active:scale-[0.98] disabled:opacity-35 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sys-accent)] ${
                    customOpen
                      ? 'border-[var(--sys-accent)] bg-[rgba(var(--sys-accent-rgb),0.15)] text-[var(--sys-accent-text)]'
                      : 'border-slate-300/90 dark:border-[rgba(var(--sys-accent-rgb),0.3)] bg-slate-50 dark:bg-[var(--sys-surface-elevated-dark)] text-slate-600 dark:text-[var(--sys-accent-text)] hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Plus size={18} strokeWidth={1.75} />
                </button>
              </div>

              {customOpen && !locked && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleCustomDelta(1);
                  }}
                  className="mt-2.5 flex items-center gap-2"
                >
                  <input
                    type="number"
                    inputMode="numeric"
                    min="1"
                    max="5000"
                    value={customValue}
                    onChange={(e) => setCustomValue(e.target.value)}
                    placeholder={t.quest.amountPlaceholder(unitLabel)}
                    className="flex-1 min-h-[40px] px-3 rounded-[4px] border border-slate-300 dark:border-[rgba(var(--sys-accent-rgb),0.3)] bg-slate-50 dark:bg-[#040B1A] text-[14px] text-slate-900 dark:text-white placeholder:text-slate-400 tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sys-accent)]"
                  />
                  <ActionButton
                    type="button"
                    size="sm"
                    variant="secondary"
                    disabled={slotProgress.completedValue <= 0}
                    onClick={() => handleCustomDelta(-1)}
                  >
                    {t.quest.lowerBtn}
                  </ActionButton>
                  <ActionButton type="submit" size="sm" variant="primary">
                    {t.quest.addBtn}
                  </ActionButton>
                </form>
              )}
            </div>
          }
        />
      ) : (
        <>
          <div className="flex items-center gap-2">
            {catalogItem.increments.map((amt) => (
              <ActionButton
                key={amt}
                size="sm"
                variant="secondary"
                disabled={locked}
                onClick={() => onLog(slotProgress.slot, amt)}
                className="flex-1 tabular-nums"
              >
                +{amt}
              </ActionButton>
            ))}

            <button
              type="button"
              disabled={locked || slotProgress.completedValue <= 0}
              onClick={() => onLog(slotProgress.slot, -catalogItem.stepUndo)}
              aria-label={`-${catalogItem.stepUndo} ${exText.name}`}
              className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-[5px] border border-slate-300/90 dark:border-[rgba(var(--sys-accent-rgb),0.3)] bg-slate-50 dark:bg-[var(--sys-surface-elevated-dark)] text-slate-600 dark:text-[var(--sys-accent-text)] hover:text-slate-900 dark:hover:text-white active:scale-[0.98] transition-all disabled:opacity-35 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sys-accent)]"
            >
              <Minus size={18} strokeWidth={1.75} />
            </button>

            <button
              type="button"
              disabled={locked}
              onClick={() => setCustomOpen((o) => !o)}
              aria-label={`+ ${exText.name}`}
              className={`min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-[5px] border transition-all active:scale-[0.98] disabled:opacity-35 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sys-accent)] ${
                customOpen
                  ? 'border-[var(--sys-accent)] bg-[rgba(var(--sys-accent-rgb),0.15)] text-[var(--sys-accent-text)]'
                  : 'border-slate-300/90 dark:border-[rgba(var(--sys-accent-rgb),0.3)] bg-slate-50 dark:bg-[var(--sys-surface-elevated-dark)] text-slate-600 dark:text-[var(--sys-accent-text)] hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Plus size={18} strokeWidth={1.75} />
            </button>
          </div>

          {customOpen && !locked && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleCustomDelta(1);
              }}
              className="mt-2.5 flex items-center gap-2"
            >
              <input
                type="number"
                inputMode="numeric"
                min="1"
                max="5000"
                value={customValue}
                onChange={(e) => setCustomValue(e.target.value)}
                placeholder={t.quest.amountPlaceholder(unitLabel)}
                className="flex-1 min-h-[40px] px-3 rounded-[4px] border border-slate-300 dark:border-[rgba(var(--sys-accent-rgb),0.3)] bg-slate-50 dark:bg-[#040B1A] text-[14px] text-slate-900 dark:text-white placeholder:text-slate-400 tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sys-accent)]"
              />
              <ActionButton
                type="button"
                size="sm"
                variant="secondary"
                disabled={slotProgress.completedValue <= 0}
                onClick={() => handleCustomDelta(-1)}
              >
                {t.quest.lowerBtn}
              </ActionButton>
              <ActionButton type="submit" size="sm" variant="primary">
                {t.quest.addBtn}
              </ActionButton>
            </form>
          )}
        </>
      )}

      {restTimer && (
        <InlineRestTimerBar
          slot={slotProgress.slot}
          exerciseName={exText.name}
          language={language}
          locked={locked}
          restRewardsClaimed={restRewardsClaimed}
          timer={restTimer}
        />
      )}
    </SystemCard>
  );
}
