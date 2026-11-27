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
      ? 'min-h-[40px] px-3 text-[13px] font-medium'
      : 'min-h-[44px] px-4 text-[14px] font-semibold';

  const variantClass =
    variant === 'primary'
      ? 'bg-[#3B82F6] text-[#FFFFFF] border border-[#3B82F6] hover:bg-[#2563EB] active:bg-[#1D4ED8]'
      : variant === 'danger'
        ? 'bg-[#EF4444] text-[#FFFFFF] border border-[#EF4444] hover:bg-[#DC2626] active:bg-[#B91C1C]'
        : variant === 'ghost'
          ? 'bg-transparent text-[#6B7280] dark:text-[#94A3B8] border border-transparent hover:bg-[#F3F4F6] dark:hover:bg-[#334155]/50 hover:text-[#1F2937] dark:hover:text-[#F8FAFC]'
          : 'bg-[#FAFAFA] dark:bg-[#0F172A] text-[#1F2937] dark:text-[#F8FAFC] border border-[#E5E7EB] dark:border-[#334155] hover:bg-[#F3F4F6] dark:hover:bg-[#334155]/60';

  return (
    <button
      type="button"
      disabled={isDisabled}
      className={`inline-flex items-center justify-center gap-2 rounded-[6px] whitespace-nowrap shrink-0 select-none transition-all duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAFAFA] dark:focus-visible:ring-offset-[#0F172A] disabled:opacity-45 disabled:pointer-events-none ${sizeClass} ${variantClass} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {loading && <Loader2 size={18} strokeWidth={1.75} className="animate-spin shrink-0" />}
      {children}
    </button>
  );
}
