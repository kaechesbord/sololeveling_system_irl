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
      ? 'border-[#EF4444]/60 bg-[#FEF2F2] dark:bg-[#1E293B]'
      : latest.tone === 'success'
        ? 'border-[#3B82F6]/60 bg-[#EFF6FF] dark:bg-[#1E293B]'
        : 'border-[#E5E7EB] dark:border-[#334155] bg-[#FFFFFF] dark:bg-[#1E293B]';

  const iconColor =
    latest.tone === 'warning'
      ? 'text-[#EF4444]'
      : 'text-[#3B82F6]';

  return (
    <div className="px-4 pt-3">
      <div
        role="status"
        className={`rounded-[10px] border p-3.5 flex items-start gap-3 transition-all duration-150 ${toneBorder}`}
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
          <div className="text-[13px] font-semibold text-[#1F2937] dark:text-[#F8FAFC]">
            {latest.title}
          </div>
          <p className="text-[12px] text-[#6B7280] dark:text-[#94A3B8] mt-0.5 leading-relaxed">
            {latest.message}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onDismiss(latest.id)}
          aria-label="Dismiss notification"
          className="min-h-[32px] min-w-[32px] -mr-1 -mt-1 inline-flex items-center justify-center rounded-[6px] text-[#6B7280] dark:text-[#94A3B8] hover:text-[#1F2937] dark:hover:text-[#F8FAFC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
        >
          <X size={18} strokeWidth={1.75} />
        </button>
      </div>
    </div>
  );
}
