import React from 'react';

interface ProgressRingProps {
  value: number;
  max: number;
  size?: number;
  strokeWidth?: number;
  tone?: 'accent' | 'danger';
  children?: React.ReactNode;
}

export function ProgressRing({
  value,
  max,
  size = 84,
  strokeWidth = 7,
  tone = 'accent',
  children,
}: ProgressRingProps) {
  const safeMax = Math.max(1, max);
  const ratio = Math.max(0, Math.min(1, value / safeMax));
  const outerRadius = size / 2 - 2;
  const radius = (size - strokeWidth) / 2 - 4;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - ratio);

  const strokeColor = tone === 'danger' ? '#EF4444' : '#38BDF8';

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        aria-hidden="true"
      >
        {/* Outer architectural HUD tick reticle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={outerRadius}
          fill="none"
          stroke="currentColor"
          strokeWidth={1}
          strokeDasharray="3 4"
          className="text-[#2563EB]/30 dark:text-[#38BDF8]/35"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-slate-200/90 dark:text-[#0B172F]"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="butt"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{
            filter:
              tone === 'danger'
                ? 'drop-shadow(0 0 6px rgba(239, 68, 68, 0.45))'
                : 'drop-shadow(0 0 6px rgba(56, 189, 248, 0.45))',
          }}
          className="transition-[stroke-dashoffset] duration-300 ease-out"
        />
      </svg>
      {children && (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          {children}
        </div>
      )}
    </div>
  );
}
