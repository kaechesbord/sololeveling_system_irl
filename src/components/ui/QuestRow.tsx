import React, { useState } from 'react';
import { Check, Minus, Plus, SlidersHorizontal } from 'lucide-react';
import { CardioMode, ExerciseId, ExerciseProgress } from '@/src/types/system';
import { StatBar } from '@/src/components/ui/StatBar';
import { ActionButton } from '@/src/components/ui/ActionButton';

interface QuestRowProps {
  exercise: ExerciseProgress;
  title: string;
  unitLabel: string;
  subtitle?: string;
  icon: React.ReactNode;
  increments: number[];
  stepUndo: number;
  locked?: boolean;
  onLog: (id: ExerciseId, delta: number) => void;
  variantToggle?: {
    label: string;
    active: boolean;
    onToggle: () => void;
  };
  cardioToggle?: {
    mode: CardioMode;
    onChange: (mode: CardioMode) => void;
  };
}

export function QuestRow({
  exercise,
  title,
  unitLabel,
  subtitle,
  icon,
  increments,
  stepUndo,
  locked = false,
  onLog,
  variantToggle,
  cardioToggle,
}: QuestRowProps) {
  const [customOpen, setCustomOpen] = useState(false);
  const [customValue, setCustomValue] = useState('');

  const isComplete = exercise.completedValue >= exercise.targetValue;
  const isDecimal = unitLabel === 'km';

  const formatVal = (val: number) =>
    isDecimal ? val.toFixed(1) : String(Math.round(val));

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(customValue);
    if (!Number.isFinite(parsed) || parsed <= 0) return;
    onLog(exercise.id, parsed);
    setCustomValue('');
    setCustomOpen(false);
  };

  return (
    <div className="py-4 first:pt-1 last:pb-1">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-start gap-3 min-w-0">
          <div
            className={`mt-0.5 w-9 h-9 rounded-[6px] border flex items-center justify-center shrink-0 transition-colors duration-150 ${
              isComplete
                ? 'bg-[#3B82F6] border-[#3B82F6] text-[#FFFFFF]'
                : 'bg-[#FAFAFA] dark:bg-[#0F172A] border-[#E5E7EB] dark:border-[#334155] text-[#6B7280] dark:text-[#94A3B8]'
            }`}
          >
            {isComplete ? <Check size={18} strokeWidth={1.75} /> : icon}
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="text-[15px] font-semibold text-[#1F2937] dark:text-[#F8FAFC] truncate">
                {title}
              </h3>
            </div>
            {subtitle && (
              <p className="text-[12px] text-[#6B7280] dark:text-[#94A3B8] mt-0.5 truncate">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        <div className="text-right shrink-0">
          <div className="text-[15px] font-semibold tabular-nums text-[#1F2937] dark:text-[#F8FAFC]">
            <span>{formatVal(exercise.completedValue)}</span>
            <span className="text-[#6B7280] dark:text-[#94A3B8] font-normal">
              {' '}
              / {formatVal(exercise.targetValue)} {unitLabel}
            </span>
          </div>
          <div className="text-[11px] font-medium text-[#6B7280] dark:text-[#94A3B8] mt-0.5">
            {isComplete ? 'Completed' : 'In Progress'}
          </div>
        </div>
      </div>

      <div className="mb-3">
        <StatBar
          value={exercise.completedValue}
          max={exercise.targetValue}
          height="sm"
          tone="accent"
          ariaLabel={`${title} progress`}
        />
      </div>

      {/* Optional inline scaling / mode switcher */}
      {(variantToggle || cardioToggle) && !locked && (
        <div className="flex items-center justify-between gap-2 mb-3">
          {variantToggle && (
            <button
              type="button"
              onClick={variantToggle.onToggle}
              className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#6B7280] dark:text-[#94A3B8] hover:text-[#1F2937] dark:hover:text-[#F8FAFC] py-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] rounded-[6px]"
            >
              <SlidersHorizontal size={18} strokeWidth={1.75} className="scale-75" />
              <span>{variantToggle.label}</span>
            </button>
          )}
          {cardioToggle && (
            <div className="inline-flex items-center gap-1 p-0.5 rounded-[6px] bg-[#FAFAFA] dark:bg-[#0F172A] border border-[#E5E7EB] dark:border-[#334155]">
              <button
                type="button"
                onClick={() => cardioToggle.onChange('plank')}
                className={`px-2.5 py-1 text-[12px] font-medium rounded-[6px] whitespace-nowrap transition-colors ${
                  cardioToggle.mode === 'plank'
                    ? 'bg-[#3B82F6] text-[#FFFFFF]'
                    : 'text-[#6B7280] dark:text-[#94A3B8] hover:text-[#1F2937] dark:hover:text-[#F8FAFC]'
                }`}
              >
                Plank (s)
              </button>
              <button
                type="button"
                onClick={() => cardioToggle.onChange('walk')}
                className={`px-2.5 py-1 text-[12px] font-medium rounded-[6px] whitespace-nowrap transition-colors ${
                  cardioToggle.mode === 'walk'
                    ? 'bg-[#3B82F6] text-[#FFFFFF]'
                    : 'text-[#6B7280] dark:text-[#94A3B8] hover:text-[#1F2937] dark:hover:text-[#F8FAFC]'
                }`}
              >
                Brisk Walk (km)
              </button>
            </div>
          )}
        </div>
      )}

      {/* Micro-logging controls */}
      <div className="flex items-center gap-2">
        {increments.map((amt) => (
          <ActionButton
            key={amt}
            size="sm"
            variant="secondary"
            disabled={locked}
            onClick={() => onLog(exercise.id, amt)}
            className="flex-1 tabular-nums"
          >
            +{amt}
            {unitLabel === 's' ? 's' : unitLabel === 'km' ? 'km' : ''}
          </ActionButton>
        ))}

        <button
          type="button"
          disabled={locked || exercise.completedValue <= 0}
          onClick={() => onLog(exercise.id, -stepUndo)}
          aria-label={`Subtract ${stepUndo} from ${title}`}
          className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-[6px] border border-[#E5E7EB] dark:border-[#334155] bg-[#FAFAFA] dark:bg-[#0F172A] text-[#6B7280] dark:text-[#94A3B8] hover:text-[#1F2937] dark:hover:text-[#F8FAFC] hover:bg-[#F3F4F6] dark:hover:bg-[#334155]/60 active:scale-[0.98] transition-all disabled:opacity-35 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
        >
          <Minus size={18} strokeWidth={1.75} />
        </button>

        <button
          type="button"
          disabled={locked}
          onClick={() => setCustomOpen((o) => !o)}
          aria-label={`Custom log amount for ${title}`}
          className={`min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-[6px] border transition-all active:scale-[0.98] disabled:opacity-35 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] ${
            customOpen
              ? 'border-[#3B82F6] bg-[#3B82F6]/10 text-[#3B82F6]'
              : 'border-[#E5E7EB] dark:border-[#334155] bg-[#FAFAFA] dark:bg-[#0F172A] text-[#6B7280] dark:text-[#94A3B8] hover:text-[#1F2937] dark:hover:text-[#F8FAFC]'
          }`}
        >
          <Plus size={18} strokeWidth={1.75} />
        </button>
      </div>

      {customOpen && !locked && (
        <form onSubmit={handleCustomSubmit} className="mt-2.5 flex items-center gap-2">
          <input
            type="number"
            inputMode="decimal"
            step={isDecimal ? '0.1' : '1'}
            min={isDecimal ? '0.1' : '1'}
            max={isDecimal ? '50' : '500'}
            value={customValue}
            onChange={(e) => setCustomValue(e.target.value)}
            placeholder={`Custom ${unitLabel}`}
            className="flex-1 min-h-[40px] px-3 rounded-[6px] border border-[#E5E7EB] dark:border-[#334155] bg-[#FAFAFA] dark:bg-[#0F172A] text-[14px] text-[#1F2937] dark:text-[#F8FAFC] placeholder:text-[#6B7280] dark:placeholder:text-[#94A3B8] tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
          />
          <ActionButton type="submit" size="sm" variant="primary">
            Log
          </ActionButton>
        </form>
      )}
    </div>
  );
}
