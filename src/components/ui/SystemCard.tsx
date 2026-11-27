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
    padding === 'sm' ? 'p-4' : padding === 'lg' ? 'p-6' : 'p-5';

  const toneClass =
    tone === 'danger'
      ? 'border-[#EF4444]/40 bg-[#FEF2F2]/70 dark:bg-[#1E1520]/80 dark:border-[#EF4444]/40'
      : tone === 'accent'
        ? 'border-[#3B82F6]/35 bg-[#FFFFFF] dark:bg-[#131B2E] bg-gradient-to-br from-[#3B82F6]/[0.06] via-transparent to-transparent'
        : tone === 'hero'
          ? 'border-slate-200/90 dark:border-white/[0.08] bg-[#FFFFFF] dark:bg-[#131B2E] bg-gradient-to-br from-[#3B82F6]/[0.07] via-transparent to-[#0EA5E9]/[0.03]'
          : 'border-slate-200/90 dark:border-white/[0.08] bg-[#FFFFFF] dark:bg-[#131B2E]';

  return (
    <section
      className={`rounded-2xl border shadow-xs dark:shadow-none text-[#0F172A] dark:text-[#F8FAFC] transition-colors duration-150 ${toneClass} ${paddingClass} ${className}`}
    >
      {children}
    </section>
  );
}
