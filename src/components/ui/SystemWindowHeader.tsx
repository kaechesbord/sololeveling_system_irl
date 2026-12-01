import React from 'react';

interface SystemWindowHeaderProps {
  title: string;
  tone?: 'accent' | 'danger';
  rightSlot?: React.ReactNode;
}

export function SystemWindowHeader({
  title,
  tone = 'accent',
  rightSlot,
}: SystemWindowHeaderProps) {
  const isDanger = tone === 'danger';

  const boxBorder = isDanger
    ? 'border-[#EF4444]/60 bg-[#EF4444]/[0.06] dark:bg-[#EF4444]/[0.08]'
    : 'border-[#2563EB]/45 dark:border-[#38BDF8]/45 bg-[#2563EB]/[0.04] dark:bg-[#38BDF8]/[0.05]';

  const iconColor = isDanger
    ? 'text-[#EF4444]'
    : 'text-[#1D4ED8] dark:text-[#7DD3FC]';

  const titleColor = isDanger
    ? 'text-[#DC2626] dark:text-[#FCA5A5] dark:system-text-danger-glow'
    : 'text-[#0F172A] dark:text-[#E0F2FE] dark:system-text-glow';

  return (
    <div className="flex items-center justify-between gap-2.5 mb-3.5">
      <div className="flex items-stretch gap-2 min-w-0 flex-1">
        {/* Iconic [ ! ] square emblem box */}
        <div
          aria-hidden="true"
          className={`w-9 h-9 rounded-[3px] border flex items-center justify-center shrink-0 ${boxBorder} ${iconColor}`}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.75" />
            <line x1="12" y1="7.2" x2="12" y2="13.2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <circle cx="12" cy="16.5" r="1.15" fill="currentColor" />
          </svg>
        </div>

        {/* Wide rectangular System title plate */}
        <div
          className={`flex-1 min-w-0 h-9 px-3 rounded-[3px] border flex items-center justify-center sm:justify-start ${boxBorder}`}
        >
          <span
            className={`font-display text-[13px] sm:text-[14px] font-bold tracking-[0.2em] uppercase truncate ${titleColor}`}
          >
            {title}
          </span>
        </div>
      </div>

      {rightSlot && <div className="shrink-0">{rightSlot}</div>}
    </div>
  );
}
