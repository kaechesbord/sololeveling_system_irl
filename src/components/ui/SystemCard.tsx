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

  const darkSurfaceStyle: React.CSSProperties | undefined = isDanger
    ? undefined
    : {
        ['--card-border' as string]: isHero || isAccent
          ? 'rgba(var(--sys-accent-rgb), 0.42)'
          : 'rgba(var(--sys-accent-rgb), 0.24)',
        ['--card-inner' as string]: 'rgba(var(--sys-accent-rgb), 0.16)',
      };

  const surfaceClass = isDanger
    ? 'border-[#EF4444]/50 bg-[#FEF2F2] dark:bg-[#170B14] dark:border-[#EF4444]/45'
    : isHero
      ? 'border-[rgba(var(--sys-accent-rgb),0.4)] bg-white dark:bg-[var(--sys-surface-hero-dark)]'
      : isAccent
        ? 'border-[rgba(var(--sys-accent-rgb),0.45)] bg-white dark:bg-[var(--sys-surface-hero-dark)]'
        : 'border-slate-300/85 dark:border-[rgba(var(--sys-accent-rgb),0.24)] bg-white dark:bg-[var(--sys-surface-dark)]';

  const railStyle: React.CSSProperties = isDanger
    ? { backgroundImage: 'linear-gradient(to right, transparent, #EF4444, transparent)' }
    : { backgroundImage: 'linear-gradient(to right, transparent, var(--sys-accent), transparent)' };

  const bracketColorClass = isDanger
    ? 'border-[#EF4444]'
    : 'border-[var(--sys-accent)]';

  const innerFrameClass = isDanger
    ? 'border-[#EF4444]/20 dark:border-[#EF4444]/25'
    : 'border-[rgba(var(--sys-accent-rgb),0.14)] dark:border-[rgba(var(--sys-accent-rgb),0.18)]';

  return (
    <section
      style={darkSurfaceStyle}
      className={`relative rounded-[6px] border text-[#0F172A] dark:text-[#F0F7FF] overflow-hidden ${surfaceClass} ${paddingClass} ${className}`}
    >
      {/* Lightweight geometric circuit backdrop on hero window only */}
      {isHero && (
        <svg
          aria-hidden="true"
          viewBox="0 0 400 220"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 w-full h-full opacity-[0.04] dark:opacity-[0.09] text-[var(--sys-accent)]"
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
        style={railStyle}
        className="pointer-events-none absolute top-0 left-3 right-3 h-[2px] opacity-80"
      />
      <div
        aria-hidden="true"
        style={railStyle}
        className="pointer-events-none absolute bottom-0 left-3 right-3 h-[2px] opacity-70"
      />

      {/* Inner hairline HUD border frame */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-[5px] rounded-[3px] border ${innerFrameClass}`}
      />

      {/* 4 Architectural Corner Brackets */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute top-[2px] left-[2px] w-3 h-3 border-t-2 border-l-2 ${bracketColorClass} opacity-85`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute top-[2px] right-[2px] w-3 h-3 border-t-2 border-r-2 ${bracketColorClass} opacity-85`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-[2px] left-[2px] w-3 h-3 border-b-2 border-l-2 ${bracketColorClass} opacity-85`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-[2px] right-[2px] w-3 h-3 border-b-2 border-r-2 ${bracketColorClass} opacity-85`}
      />

      <div className="relative z-10">{children}</div>
    </section>
  );
}
