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
        ? 'bg-[#6B7280] dark:bg-[#94A3B8]'
        : 'bg-[#3B82F6]';

  const trackHeight = height === 'sm' ? 'h-1.5' : 'h-2';

  return (
    <div className="w-full">
      {(labelLeft || labelRight) && (
        <div className="flex items-baseline justify-between gap-2 mb-1.5 text-[12px]">
          {labelLeft && (
            <span className="text-[#6B7280] dark:text-[#94A3B8] font-medium truncate">
              {labelLeft}
            </span>
          )}
          {labelRight && (
            <span className="text-[#1F2937] dark:text-[#F8FAFC] font-semibold tabular-nums whitespace-nowrap shrink-0">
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
        className={`w-full ${trackHeight} rounded-[6px] bg-[#E5E7EB] dark:bg-[#0F172A] overflow-hidden`}
      >
        <div
          className={`h-full rounded-[6px] ${fillClass} transition-[width] duration-200 ease-out`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
