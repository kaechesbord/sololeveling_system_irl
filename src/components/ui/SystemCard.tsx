import React from 'react';

interface SystemCardProps {
  children: React.ReactNode;
  className?: string;
  tone?: 'default' | 'danger' | 'accent';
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

  const borderClass =
    tone === 'danger'
      ? 'border-[#EF4444]/60 dark:border-[#EF4444]/50'
      : tone === 'accent'
        ? 'border-[#3B82F6]/60 dark:border-[#3B82F6]/50'
        : 'border-[#E5E7EB] dark:border-[#334155]';

  return (
    <section
      className={`rounded-[10px] border ${borderClass} bg-[#FFFFFF] dark:bg-[#1E293B] text-[#1F2937] dark:text-[#F8FAFC] transition-colors duration-150 ${paddingClass} ${className}`}
    >
      {children}
    </section>
  );
}
