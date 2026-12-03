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
      ? 'min-h-[40px] px-3.5 text-[13px] font-semibold'
      : 'min-h-[44px] px-4 text-[14px] font-semibold';

  const variantClass =
    variant === 'primary'
      ? 'bg-[var(--sys-accent-strong)] text-[#FFFFFF] border border-[var(--sys-accent)] hover:brightness-110 active:brightness-95'
      : variant === 'danger'
        ? 'bg-[#EF4444] text-[#FFFFFF] border border-[#EF4444] dark:border-[#FCA5A5]/60 hover:bg-[#DC2626] active:bg-[#B91C1C]'
        : variant === 'ghost'
          ? 'bg-transparent text-slate-600 dark:text-slate-400 border border-transparent hover:bg-slate-100 dark:hover:bg-[rgba(var(--sys-accent-rgb),0.1)] hover:text-slate-900 dark:hover:text-[#F0F7FF]'
          : 'bg-slate-50 dark:bg-[var(--sys-surface-elevated-dark)] text-slate-900 dark:text-[#F0F7FF] border border-slate-300/90 dark:border-[rgba(var(--sys-accent-rgb),0.3)] hover:bg-slate-100 dark:hover:border-[rgba(var(--sys-accent-rgb),0.6)]';

  return (
    <button
      type="button"
      disabled={isDisabled}
      className={`inline-flex items-center justify-center gap-2 rounded-[5px] whitespace-nowrap shrink-0 select-none transition-all duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sys-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F2F6FC] dark:focus-visible:ring-offset-[#040914] disabled:opacity-45 disabled:pointer-events-none ${sizeClass} ${variantClass} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {loading && <Loader2 size={18} strokeWidth={1.75} className="animate-spin shrink-0" />}
      {children}
    </button>
  );
}
