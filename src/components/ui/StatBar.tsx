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

  const fillStyle: React.CSSProperties =
    tone === 'danger'
      ? { backgroundImage: 'linear-gradient(to right, #DC2626, #F87171)' }
      : tone === 'neutral'
        ? { backgroundColor: '#64748B' }
        : {
            backgroundImage:
              'linear-gradient(to right, var(--sys-accent-strong), var(--sys-accent), var(--sys-accent-text))',
          };

  const trackHeight = height === 'sm' ? 'h-2' : 'h-2.5';

  return (
    <div className="w-full">
      {(labelLeft || labelRight) && (
        <div className="flex items-baseline justify-between gap-2 mb-1.5 text-[12px]">
          {labelLeft && (
            <span className="text-slate-600 dark:text-[var(--sys-accent-muted)] font-medium truncate">
              {labelLeft}
            </span>
          )}
          {labelRight && (
            <span className="text-slate-900 dark:text-[#F0F7FF] font-semibold tabular-nums whitespace-nowrap shrink-0">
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
        className={`relative w-full ${trackHeight} rounded-[2px] border border-slate-300/80 dark:border-[rgba(var(--sys-accent-rgb),0.25)] bg-slate-200/80 dark:bg-[#040A17] overflow-hidden`}
      >
        <div
          className="h-full rounded-[1px] transition-[width] duration-200 ease-out"
          style={{ width: `${pct}%`, ...fillStyle }}
        />
      </div>
    </div>
  );
}
