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
      ? 'bg-gradient-to-r from-[#DC2626] to-[#F87171] dark:shadow-[0_0_10px_rgba(239,68,68,0.55)]'
      : tone === 'neutral'
        ? 'bg-slate-500 dark:bg-slate-400'
        : 'bg-gradient-to-r from-[#2563EB] via-[#0EA5E9] to-[#7DD3FC] dark:shadow-[0_0_10px_rgba(56,189,248,0.55)]';

  const trackHeight = height === 'sm' ? 'h-2' : 'h-2.5';

  return (
    <div className="w-full">
      {(labelLeft || labelRight) && (
        <div className="flex items-baseline justify-between gap-2 mb-1.5 text-[12px]">
          {labelLeft && (
            <span className="text-slate-600 dark:text-[#93C5FD] font-medium truncate">
              {labelLeft}
            </span>
          )}
          {labelRight && (
            <span className="text-slate-900 dark:text-[#E0F2FE] font-semibold tabular-nums whitespace-nowrap shrink-0">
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
        className={`relative w-full ${trackHeight} rounded-[2px] border border-slate-300/80 dark:border-[#38BDF8]/25 bg-slate-200/80 dark:bg-[#040A17] overflow-hidden`}
      >
        <div
          className={`h-full rounded-[1px] ${fillClass} transition-[width] duration-200 ease-out`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
