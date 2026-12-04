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
  SlotProgress,
} from '@/src/types/system';
import { getVariantsForSlot, SLOT_METADATA } from '@/src/data/exercises';
import { isTier2Unlocked } from '@/src/utils/systemMath';
import { StatBar } from '@/src/components/ui/StatBar';
import { ActionButton } from '@/src/components/ui/ActionButton';
import { SystemCard } from '@/src/components/ui/SystemCard';

interface QuestRowProps {
  slotProgress: SlotProgress;
  catalogItem: ExerciseCatalogItem;
  defaultTargetValue: number;
  level: number;
  difficulty: DifficultyMode;
  strength: number;
  icon: React.ReactNode;
  locked?: boolean;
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
  icon,
  locked = false,
  onLog,
  onSetSlotValue,
  onUpdateTarget,
  onSwapVariant,
}: QuestRowProps) {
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
  const slotMeta = SLOT_METADATA[slotProgress.slot];

  const smallStep = catalogItem.unit === 's' ? 5 : 1;
  const largeStep = catalogItem.unit === 's' ? 15 : 5;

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
      {slotProgress.slot === 'cardio_run' && !locked && (
        <div className="mb-3 grid grid-cols-3 gap-1.5 p-1 rounded-[4px] bg-slate-100 dark:bg-[#040B1A] border border-slate-300/80 dark:border-[rgba(var(--sys-accent-rgb),0.22)]">
          <button
            type="button"
            onClick={() => onSwapVariant(slotProgress.slot, 'running')}
            className="min-h-[34px] px-2 rounded-[3px] text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap"
          >
            Running
          </button>
          <button
            type="button"
            onClick={() => onSwapVariant(slotProgress.slot, 'jump_rope')}
            className="min-h-[34px] px-2 rounded-[3px] text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap"
          >
            Jump Rope
          </button>
          <button
            type="button"
            aria-current="true"
            className="min-h-[34px] px-2 rounded-[3px] text-[11px] font-semibold bg-[var(--sys-accent-strong)] text-white whitespace-nowrap"
          >
            Plank
          </button>
        </div>
      )}

      <div className="flex items-start justify-between gap-3 mb-2.5">
        <div className="flex items-start gap-3 min-w-0">
          <div
            className={`mt-0.5 w-10 h-10 rounded-[4px] border flex items-center justify-center shrink-0 transition-colors duration-150 ${
              isComplete
                ? 'bg-[var(--sys-accent-strong)] border-[var(--sys-accent)] text-[#FFFFFF]'
                : 'bg-slate-50 dark:bg-[var(--sys-surface-elevated-dark)] border-slate-300/90 dark:border-[rgba(var(--sys-accent-rgb),0.3)] text-[var(--sys-accent-text)]'
            }`}
          >
            {isComplete ? <Check size={18} strokeWidth={2} /> : icon}
          </div>

          <div className="min-w-0">
            <div className="text-[11px] font-medium text-slate-500 dark:text-[var(--sys-accent-muted)] truncate">
              {slotMeta.label} · {catalogItem.muscleGroup}
            </div>
            <h3 className="text-[16px] font-bold tracking-tight text-slate-900 dark:text-[#F0F7FF] truncate mt-0.5">
              {catalogItem.name}
            </h3>
            {(catalogItem.tier === 2 || slotProgress.manaReduced) && (
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-[var(--sys-accent-text)] mt-0.5">
                {catalogItem.tier === 2 && <span>Tier 2 (+25% XP)</span>}
                {catalogItem.tier === 2 && slotProgress.manaReduced && (
                  <span aria-hidden="true">·</span>
                )}
                {slotProgress.manaReduced && <span>Mana Potion (-25% Target)</span>}
              </div>
            )}
          </div>
        </div>

        <div className="text-right shrink-0">
          <div className="flex items-center justify-end gap-2">
            <div className="font-mono-tabular text-[14px] sm:text-[15px] font-bold text-slate-900 dark:text-[#F0F7FF]">
              <span>[{slotProgress.completedValue.toLocaleString()}</span>
              <span className="text-slate-400 dark:text-[var(--sys-accent-muted)] font-medium">
                /{slotProgress.targetValue.toLocaleString()} {catalogItem.unit}]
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

          {!locked && (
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
                <span>{adjustOpen ? 'Done' : 'Adjust'}</span>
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
                  <span>{swapOpen ? 'Close' : 'Swap'}</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      <p className="text-[12px] text-slate-500 dark:text-slate-300/80 mb-3 leading-relaxed">
        {catalogItem.cue}
      </p>

      {adjustOpen && !locked && (
        <div className="mb-3.5 p-3 rounded-[4px] bg-slate-50 dark:bg-[#040B1A]/90 border border-slate-300/80 dark:border-[rgba(var(--sys-accent-rgb),0.25)] space-y-3">
          {/* Target Adjustment */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="text-[11px] font-semibold text-slate-600 dark:text-[var(--sys-accent-text)]">
                Daily Target ({catalogItem.unit})
                {isCustomTarget && (
                  <span className="ml-1.5 text-[var(--sys-accent)]">· Custom</span>
                )}
              </span>
              {isCustomTarget && (
                <button
                  type="button"
                  onClick={() => onUpdateTarget(slotProgress.slot, null)}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--sys-accent-text)] hover:underline"
                >
                  <RotateCcw size={12} strokeWidth={1.75} />
                  <span>Reset ({defaultTargetValue})</span>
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
                  aria-label={`Set target ${catalogItem.unit} for ${catalogItem.name}`}
                  className="w-full min-w-[54px] min-h-[36px] px-2.5 rounded-[4px] border border-slate-300 dark:border-[rgba(var(--sys-accent-rgb),0.3)] bg-white dark:bg-[var(--sys-surface-elevated-dark)] text-[13px] font-semibold text-center text-slate-900 dark:text-white tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sys-accent)]"
                />
                <ActionButton type="submit" size="sm" variant="primary" className="px-2.5">
                  Set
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
                Lower or Edit Logged {catalogItem.unit === 's' ? 'Seconds' : 'Reps'}
              </span>
              {slotProgress.completedValue > 0 && (
                <button
                  type="button"
                  onClick={() => onSetSlotValue(slotProgress.slot, 0)}
                  className="text-[11px] font-semibold text-slate-500 hover:text-[#EF4444]"
                >
                  Clear to 0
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
                  aria-label={`Set completed ${catalogItem.unit} for ${catalogItem.name}`}
                  className="w-full min-w-[54px] min-h-[36px] px-2.5 rounded-[4px] border border-slate-300 dark:border-[rgba(var(--sys-accent-rgb),0.3)] bg-white dark:bg-[var(--sys-surface-elevated-dark)] text-[13px] font-semibold text-center text-slate-900 dark:text-white tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sys-accent)]"
                />
                <ActionButton type="submit" size="sm" variant="secondary" className="px-2.5">
                  Save
                </ActionButton>
              </form>
            </div>
          </div>
        </div>
      )}

      {swapOpen && !locked && (
        <div className="mb-3.5 p-2.5 rounded-[4px] bg-slate-50 dark:bg-[#040B1A]/90 border border-slate-300/80 dark:border-[rgba(var(--sys-accent-rgb),0.25)] space-y-1.5">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-[var(--sys-accent-muted)] px-1">
            Select {slotMeta.label} Exercise (preserves each exercise’s own reps)
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {variants.map((variant) => {
              const selected = variant.id === catalogItem.id;
              const unlocked = isTier2Unlocked(variant.id, level, difficulty, strength);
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
                  <div className="flex items-center justify-between gap-1">
                    <span className="truncate">{variant.name}</span>
                    {!unlocked && <Lock size={12} strokeWidth={1.75} className="shrink-0" />}
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    {!unlocked
                      ? 'Unlocks STR 15 or Cap'
                      : variant.tier === 2
                        ? 'Tier 2 · +25% XP'
                        : variant.muscleGroup.split('·')[0].trim()}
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
          ariaLabel={`${catalogItem.name} progress`}
        />
      </div>

      {/* Micro-logging controls */}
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
            {catalogItem.unit === 's' ? 's' : ''}
          </ActionButton>
        ))}

        <button
          type="button"
          disabled={locked || slotProgress.completedValue <= 0}
          onClick={() => onLog(slotProgress.slot, -catalogItem.stepUndo)}
          aria-label={`Subtract ${catalogItem.stepUndo} from ${catalogItem.name}`}
          className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-[5px] border border-slate-300/90 dark:border-[rgba(var(--sys-accent-rgb),0.3)] bg-slate-50 dark:bg-[var(--sys-surface-elevated-dark)] text-slate-600 dark:text-[var(--sys-accent-text)] hover:text-slate-900 dark:hover:text-white active:scale-[0.98] transition-all disabled:opacity-35 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sys-accent)]"
        >
          <Minus size={18} strokeWidth={1.75} />
        </button>

        <button
          type="button"
          disabled={locked}
          onClick={() => setCustomOpen((o) => !o)}
          aria-label={`Custom add or subtract amount for ${catalogItem.name}`}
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
            placeholder={`Amount (${catalogItem.unit})`}
            className="flex-1 min-h-[40px] px-3 rounded-[4px] border border-slate-300 dark:border-[rgba(var(--sys-accent-rgb),0.3)] bg-slate-50 dark:bg-[#040B1A] text-[14px] text-slate-900 dark:text-white placeholder:text-slate-400 tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sys-accent)]"
          />
          <ActionButton
            type="button"
            size="sm"
            variant="secondary"
            disabled={slotProgress.completedValue <= 0}
            onClick={() => handleCustomDelta(-1)}
          >
            - Lower
          </ActionButton>
          <ActionButton type="submit" size="sm" variant="primary">
            + Add
          </ActionButton>
        </form>
      )}
    </SystemCard>
  );
}
