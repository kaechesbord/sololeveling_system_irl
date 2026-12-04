import React from 'react';
import { X } from 'lucide-react';
import { Language, SystemAlert } from '@/src/types/system';
import { getTranslations } from '@/src/i18n/translations';
import { SystemCard } from '@/src/components/ui/SystemCard';
import { SystemWindowHeader } from '@/src/components/ui/SystemWindowHeader';

interface SystemAlertBannerProps {
  alerts: SystemAlert[];
  language?: Language;
  onDismiss: (id: string) => void;
}

export function SystemAlertBanner({
  alerts,
  language = 'en',
  onDismiss,
}: SystemAlertBannerProps) {
  if (alerts.length === 0) return null;

  const t = getTranslations(language);
  const latest = alerts[0];
  const isWarning = latest.tone === 'warning';

  return (
    <div className="mb-4" role="status">
      <SystemCard tone={isWarning ? 'danger' : 'accent'} padding="sm">
        <SystemWindowHeader
          title={t.alerts.windowTitle}
          tone={isWarning ? 'danger' : 'accent'}
          rightSlot={
            <button
              type="button"
              onClick={() => onDismiss(latest.id)}
              aria-label={t.alerts.dismissAria}
              className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-[4px] border border-slate-300/70 dark:border-[#38BDF8]/25 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#38BDF8]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
            >
              <X size={16} strokeWidth={1.75} />
            </button>
          }
        />

        <div className="px-1">
          <div
            className={`text-[14px] font-bold ${
              isWarning
                ? 'text-[#DC2626] dark:text-[#FCA5A5]'
                : 'text-slate-900 dark:text-[#E0F2FE] dark:system-text-glow'
            }`}
          >
            {latest.title}
          </div>
          <p className="text-[13px] text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
            {latest.message}
          </p>
        </div>
      </SystemCard>
    </div>
  );
}
