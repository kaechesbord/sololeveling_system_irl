import React, { useState } from 'react';
import { ArrowLeftRight, Check, Minus, Plus } from 'lucide-react';
import {
  ExerciseCatalogItem,
  ExerciseSlot,
  ExerciseVariantId,
  SlotProgress,
} from '@/src/types/system';
import { getVariantsForSlot, SLOT_METADATA } from '@/src/data/exercises';
import { StatBar } from '@/src/components/ui/StatBar';
import { ActionButton } from '@/src/components/ui/ActionButton';
import { SystemCard } from '@/src/components/ui/SystemCard';

interface QuestRowProps {
  slotProgress: SlotProgress;
  catalogItem: ExerciseCatalogItem;
  icon: React.ReactNode;
  locked?: boolean;
  onLog: (slot: ExerciseSlot, delta: number) => void;
  onSwapVariant: (slot: ExerciseSlot, variantId: ExerciseVariantId) => void;
}

export function QuestRow({
  slotProgress,
  catalogItem,
  icon,
  locked = false,
  onLog,
  onSwapVariant,
}: QuestRowProps) {
  const [customOpen, setCustomOpen] = useState(false);
  const [swapOpen, setSwapOpen] = useState(false);
  const [customValue, setCustomValue] = useState('');

  const isComplete = slotProgress.completedValue >= slotProgress.targetValue;
  const variants = getVariantsForSlot(slotProgress.slot);
  const slotMeta = SLOT_METADATA[slotProgress.slot];

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(customValue);
    if (!Number.isFinite(parsed) || parsed <= 0) return;
    onLog(slotProgress.slot, parsed);
    setCustomValue('');
    setCustomOpen(false);
  };

  return (
    <SystemCard tone={isComplete ? 'accent' : 'default'} padding="md">
      <div className="flex items-start justify-between gap-3 mb-2.5">
        <div className="flex items-start gap-3 min-w-0">
          <div
            className={`mt-0.5 w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 transition-colors duration-150 ${
              isComplete
                ? 'bg-[#3B82F6] border-[#3B82F6] text-[#FFFFFF]'
                : 'bg-slate-50 dark:bg-[#1B263B] border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-slate-300'
            }`}
          >
            {isComplete ? <Check size={18} strokeWidth={1.75} /> : icon}
          </div>

          <div className="min-w-0">
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">
              {slotMeta.label} · {catalogItem.muscleGroup}
            </div>
            <h3 className="text-[16px] font-bold tracking-tight text-slate-900 dark:text-white truncate mt-0.5">
              {catalogItem.name}
            </h3>
          </div>
        </div>

        <div className="text-right shrink-0">
          <div className="text-[16px] font-bold tabular-nums text-slate-900 dark:text-white">
            <span>{slotProgress.completedValue.toLocaleString()}</span>
            <span className="text-slate-400 dark:text-slate-500 font-medium text-[13px]">
              {' '}
              / {slotProgress.targetValue.toLocaleString()} {catalogItem.unit}
            </span>
          </div>
          {!locked && variants.length > 1 && (
            <button
              type="button"
              onClick={() => setSwapOpen((s) => !s)}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#3B82F6] hover:text-[#2563EB] mt-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] rounded"
            >
              <ArrowLeftRight size={14} strokeWidth={1.75} />
              <span>{swapOpen ? 'Close Swap' : 'Swap'}</span>
            </button>
          )}
        </div>
      </div>

      <p className="text-[12px] text-slate-500 dark:text-slate-400 mb-3 leading-relaxed">
        {catalogItem.cue}
      </p>

      {swapOpen && !locked && (
        <div className="mb-3.5 p-2.5 rounded-xl bg-slate-50 dark:bg-[#0B101B] border border-slate-200/80 dark:border-white/[0.06] space-y-1.5">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 px-1">
            Select {slotMeta.label} Exercise
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {variants.map((variant) => {
              const selected = variant.id === catalogItem.id;
              return (
                <button
                  key={variant.id}
                  type="button"
                  onClick={() => {
                    onSwapVariant(slotProgress.slot, variant.id);
                    setSwapOpen(false);
                  }}
                  className={`text-left px-2.5 py-2 rounded-lg border text-[12px] transition-colors ${
                    selected
                      ? 'border-[#3B82F6] bg-[#3B82F6]/10 text-[#3B82F6] font-semibold'
                      : 'border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#131B2E] text-slate-700 dark:text-slate-200 hover:border-slate-300 dark:hover:border-white/20'
                  }`}
                >
                  <div className="truncate">{variant.name}</div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    {variant.muscleGroup.split('·')[0].trim()}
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
          className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#1B263B] text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#24324D] active:scale-[0.98] transition-all disabled:opacity-35 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
        >
          <Minus size={18} strokeWidth={1.75} />
        </button>

        <button
          type="button"
          disabled={locked}
          onClick={() => setCustomOpen((o) => !o)}
          aria-label={`Custom log amount for ${catalogItem.name}`}
          className={`min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl border transition-all active:scale-[0.98] disabled:opacity-35 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] ${
            customOpen
              ? 'border-[#3B82F6] bg-[#3B82F6]/10 text-[#3B82F6]'
              : 'border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#1B263B] text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Plus size={18} strokeWidth={1.75} />
        </button>
      </div>

      {customOpen && !locked && (
        <form onSubmit={handleCustomSubmit} className="mt-2.5 flex items-center gap-2">
          <input
            type="number"
            inputMode="numeric"
            min="1"
            max="5000"
            value={customValue}
            onChange={(e) => setCustomValue(e.target.value)}
            placeholder={`Custom ${catalogItem.unit}`}
            className="flex-1 min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0B101B] text-[14px] text-slate-900 dark:text-white placeholder:text-slate-400 tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
          />
          <ActionButton type="submit" size="sm" variant="primary">
            Log
          </ActionButton>
        </form>
      )}
    </SystemCard>
  );
}
