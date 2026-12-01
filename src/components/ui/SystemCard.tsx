import React from 'react';
import { motion, useReducedMotion } from 'motion/react';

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
  const shouldReduceMotion = useReducedMotion();

  const paddingClass =
    padding === 'sm' ? 'p-4' : padding === 'lg' ? 'p-5 sm:p-6' : 'p-4 sm:p-5';

  const isDanger = tone === 'danger';
  const isHero = tone === 'hero';
  const isAccent = tone === 'accent';

  const surfaceClass = isDanger
    ? 'border-[#EF4444]/45 bg-[#FEF2F2]/95 dark:bg-[#170B14]/92 dark:border-[#EF4444]/45 dark:shadow-[0_0_26px_rgba(239,68,68,0.14)]'
    : isHero
      ? 'border-[#2563EB]/40 dark:border-[#38BDF8]/40 bg-white/95 dark:bg-[#071329]/92 shadow-[0_8px_28px_rgba(37,99,235,0.08)] dark:shadow-[0_0_32px_rgba(37,99,235,0.2)]'
      : isAccent
        ? 'border-[#3B82F6]/45 dark:border-[#38BDF8]/45 bg-white/95 dark:bg-[#08152C]/92 shadow-[0_4px_20px_rgba(37,99,235,0.06)] dark:shadow-[0_0_24px_rgba(56,189,248,0.14)]'
        : 'border-slate-300/80 dark:border-[#38BDF8]/22 bg-white/95 dark:bg-[#071124]/90 shadow-xs dark:shadow-[0_0_18px_rgba(14,165,233,0.08)]';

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
    <motion.section
      initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
      className={`relative rounded-[6px] border backdrop-blur-md text-[#0F172A] dark:text-[#F0F7FF] transition-colors duration-150 overflow-hidden ${surfaceClass} ${paddingClass} ${className}`}
    >
      {/* Subtle geometric circuit backdrop on hero & accent windows */}
      {(isHero || isAccent || isDanger) && (
        <svg
          aria-hidden="true"
          viewBox="0 0 400 220"
          preserveAspectRatio="none"
          className={`pointer-events-none absolute inset-0 w-full h-full opacity-[0.045] dark:opacity-[0.11] ${
            isDanger ? 'text-[#EF4444]' : 'text-[#2563EB] dark:text-[#38BDF8]'
          }`}
        >
          <path
            d="M0 40 L72 40 L98 16 L290 16 L318 44 L400 44 M0 185 L95 185 L122 206 L305 206 L335 178 L400 178 M200 0 L200 220 M45 90 L130 90 L152 112 L248 112 L272 88 L360 88"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
          />
          <circle cx="200" cy="112" r="46" fill="none" stroke="currentColor" strokeWidth="0.8" />
          <circle cx="200" cy="112" r="68" fill="none" stroke="currentColor" strokeWidth="0.6" strokeDasharray="4 4" />
        </svg>
      )}

      {/* Ultra-subtle holographic scanline texture in dark mode */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hidden dark:block system-scanlines opacity-60"
      />

      {/* Top & bottom luminous horizontal System rails */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute top-0 left-3 right-3 h-[2px] bg-gradient-to-r ${railColor} opacity-80`}
      >
        {(isHero || isAccent) && (
          <div className="h-full w-1/3 bg-gradient-to-r from-transparent via-white/90 to-transparent system-rail-sweep" />
        )}
      </div>
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-0 left-3 right-3 h-[2px] bg-gradient-to-r ${railColor} opacity-70`}
      />

      {/* Inner hairline HUD border frame (matches anime System dual-frame box) */}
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
    </motion.section>
  );
}
