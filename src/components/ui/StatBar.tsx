import React from 'react';

interface StatBarProps {
  value: number;
  max: number;
  tone?: 'accent' | 'danger' | 'neutral';
  height?: 'sm' | 'md';
  labelLeft?: string;
  labelRight?: string;
  ariaLabel?: string;
}

export function StatBar({
  value,
  max,
  tone = 'accent',
  height = 'md',
  labelLeft,
  labelRight,
  ariaLabel = 'Progress',
}: StatBarProps) {
  const safeMax = Math.max(1, max);
  const pct = Math.max(0, Math.min(100, (value / safeMax) * 100));

  const fillClass =
    tone === 'danger'
      ? 'bg-[#EF4444]'
      : tone === 'neutral'
        ? 'bg-slate-500 dark:bg-slate-400'
        : 'bg-gradient-to-r from-[#3B82F6] to-[#0EA5E9]';

  const trackHeight = height === 'sm' ? 'h-1.5' : 'h-2';

  return (
    <div className="w-full">
      {(labelLeft || labelRight) && (
        <div className="flex items-baseline justify-between gap-2 mb-1.5 text-[12px]">
          {labelLeft && (
            <span className="text-slate-500 dark:text-slate-400 font-medium truncate">
              {labelLeft}
            </span>
          )}
          {labelRight && (
            <span className="text-slate-900 dark:text-slate-100 font-semibold tabular-nums whitespace-nowrap shrink-0">
              {labelRight}
            </span>
          )}
        </div>
      )}
      <div
        role="progressbar"
        aria-label={ariaLabel}
        aria-valuenow={Math.round(pct)}
        aria-valuemin={0}
        aria-valuemax={100}
        className={`w-full ${trackHeight} rounded-full bg-slate-200/80 dark:bg-[#0B101B] overflow-hidden`}
      >
        <div
          className={`h-full rounded-full ${fillClass} transition-[width] duration-200 ease-out`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
