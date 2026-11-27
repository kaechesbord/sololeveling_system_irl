import React from 'react';
import { Loader2 } from 'lucide-react';

interface ActionButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md';
  loading?: boolean;
  fullWidth?: boolean;
  children: React.ReactNode;
}

export function ActionButton({
  variant = 'secondary',
  size = 'md',
  loading = false,
  fullWidth = false,
  disabled,
  className = '',
  children,
  ...props
}: ActionButtonProps) {
  const isDisabled = disabled || loading;

  const sizeClass =
    size === 'sm'
      ? 'min-h-[40px] px-3.5 text-[13px] font-medium'
      : 'min-h-[44px] px-4 text-[14px] font-semibold';

  const variantClass =
    variant === 'primary'
      ? 'bg-[#3B82F6] text-[#FFFFFF] border border-[#3B82F6] hover:bg-[#2563EB] active:bg-[#1D4ED8] shadow-xs'
      : variant === 'danger'
        ? 'bg-[#EF4444] text-[#FFFFFF] border border-[#EF4444] hover:bg-[#DC2626] active:bg-[#B91C1C]'
        : variant === 'ghost'
          ? 'bg-transparent text-slate-600 dark:text-slate-400 border border-transparent hover:bg-slate-100 dark:hover:bg-white/[0.06] hover:text-slate-900 dark:hover:text-white'
          : 'bg-slate-50 dark:bg-[#1B263B] text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-white/[0.08] hover:bg-slate-100 dark:hover:bg-[#24324D]';

  return (
    <button
      type="button"
      disabled={isDisabled}
      className={`inline-flex items-center justify-center gap-2 rounded-xl whitespace-nowrap shrink-0 select-none transition-all duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F6F8FB] dark:focus-visible:ring-offset-[#0B101B] disabled:opacity-45 disabled:pointer-events-none ${sizeClass} ${variantClass} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {loading && <Loader2 size={18} strokeWidth={1.75} className="animate-spin shrink-0" />}
      {children}
    </button>
  );
}
