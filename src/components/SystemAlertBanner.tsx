import React from 'react';
import { AlertTriangle, Bell, CheckCircle2, X } from 'lucide-react';
import { SystemAlert } from '@/src/types/system';

interface SystemAlertBannerProps {
  alerts: SystemAlert[];
  onDismiss: (id: string) => void;
}

export function SystemAlertBanner({ alerts, onDismiss }: SystemAlertBannerProps) {
  if (alerts.length === 0) return null;

  const latest = alerts[0];

  const toneBorder =
    latest.tone === 'warning'
      ? 'border-[#EF4444]/40 bg-[#FEF2F2] dark:bg-[#1E1520]'
      : latest.tone === 'success'
        ? 'border-[#3B82F6]/40 bg-[#EFF6FF] dark:bg-[#131B2E]'
        : 'border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#131B2E]';

  const iconColor = latest.tone === 'warning' ? 'text-[#EF4444]' : 'text-[#3B82F6]';

  return (
    <div className="mb-4">
      <div
        role="status"
        className={`rounded-2xl border p-4 flex items-start gap-3 shadow-xs dark:shadow-none transition-all duration-150 ${toneBorder}`}
      >
        <div className={`mt-0.5 shrink-0 ${iconColor}`}>
          {latest.tone === 'warning' ? (
            <AlertTriangle size={18} strokeWidth={1.75} />
          ) : latest.tone === 'success' ? (
            <CheckCircle2 size={18} strokeWidth={1.75} />
          ) : (
            <Bell size={18} strokeWidth={1.75} />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-[13px] font-semibold text-slate-900 dark:text-white">
            {latest.title}
          </div>
          <p className="text-[12px] text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
            {latest.message}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onDismiss(latest.id)}
          aria-label="Dismiss notification"
          className="min-h-[32px] min-w-[32px] -mr-1 -mt-1 inline-flex items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
        >
          <X size={18} strokeWidth={1.75} />
        </button>
      </div>
    </div>
  );
}
