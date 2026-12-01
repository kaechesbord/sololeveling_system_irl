import React from 'react';

interface SystemCardProps {
  children: React.ReactNode;
  className?: string;
  tone?: 'default' | 'danger' | 'accent' | 'hero';
  padding?: 'sm' | 'md' | 'lg';
}

export function SystemCard({
  children,
  className = '',
  tone = 'default',
  padding = 'md',
}: SystemCardProps) {
  const paddingClass =
    padding === 'sm' ? 'p-4' : padding === 'lg' ? 'p-5 sm:p-6' : 'p-4 sm:p-5';

  const isDanger = tone === 'danger';
  const isHero = tone === 'hero';
  const isAccent = tone === 'accent';

  const surfaceClass = isDanger
    ? 'border-[#EF4444]/50 bg-[#FEF2F2] dark:bg-[#170B14] dark:border-[#EF4444]/45'
    : isHero
      ? 'border-[#2563EB]/40 dark:border-[#38BDF8]/40 bg-white dark:bg-[#071329]'
      : isAccent
        ? 'border-[#3B82F6]/45 dark:border-[#38BDF8]/45 bg-white dark:bg-[#08152C]'
        : 'border-slate-300/85 dark:border-[#38BDF8]/24 bg-white dark:bg-[#071124]';

  const railColor = isDanger
    ? 'from-transparent via-[#EF4444] to-transparent'
    : 'from-transparent via-[#38BDF8] to-transparent';

  const bracketStroke = isDanger
    ? 'text-[#EF4444]'
    : 'text-[#2563EB] dark:text-[#38BDF8]';

  const innerFrameBorder = isDanger
    ? 'border-[#EF4444]/20 dark:border-[#EF4444]/25'
    : 'border-[#2563EB]/12 dark:border-[#38BDF8]/18';

  return (
    <section
      className={`relative rounded-[6px] border text-[#0F172A] dark:text-[#F0F7FF] overflow-hidden ${surfaceClass} ${paddingClass} ${className}`}
    >
      {/* Lightweight geometric circuit backdrop on hero window only */}
      {isHero && (
        <svg
          aria-hidden="true"
          viewBox="0 0 400 220"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 w-full h-full opacity-[0.04] dark:opacity-[0.09] text-[#2563EB] dark:text-[#38BDF8]"
        >
          <path
            d="M0 40 L72 40 L98 16 L290 16 L318 44 L400 44 M0 185 L95 185 L122 206 L305 206 L335 178 L400 178 M200 0 L200 220"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
          />
          <circle cx="200" cy="112" r="46" fill="none" stroke="currentColor" strokeWidth="0.8" />
        </svg>
      )}

      {/* Top & bottom static luminous horizontal System rails */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute top-0 left-3 right-3 h-[2px] bg-gradient-to-r ${railColor} opacity-80`}
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-0 left-3 right-3 h-[2px] bg-gradient-to-r ${railColor} opacity-70`}
      />

      {/* Inner hairline HUD border frame */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-[5px] rounded-[3px] border ${innerFrameBorder}`}
      />

      {/* 4 Architectural Corner Brackets */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute top-[2px] left-[2px] w-3 h-3 border-t-2 border-l-2 ${bracketStroke} opacity-85`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute top-[2px] right-[2px] w-3 h-3 border-t-2 border-r-2 ${bracketStroke} opacity-85`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-[2px] left-[2px] w-3 h-3 border-b-2 border-l-2 ${bracketStroke} opacity-85`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-[2px] right-[2px] w-3 h-3 border-b-2 border-r-2 ${bracketStroke} opacity-85`}
      />

      <div className="relative z-10">{children}</div>
    </section>
  );
}
