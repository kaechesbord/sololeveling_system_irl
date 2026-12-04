import React, { useState } from 'react';
import {
  Bell,
  BatteryCharging,
  CheckCircle2,
  ChevronDown,
  Footprints,
  HelpCircle,
  Smartphone,
} from 'lucide-react';
import { Language } from '@/src/types/system';
import { getTranslations } from '@/src/i18n/translations';
import { PushPermissionState } from '@/src/utils/notifications';
import { SystemCard } from '@/src/components/ui/SystemCard';
import { ActionButton } from '@/src/components/ui/ActionButton';

type PhoneBrand = 'xiaomi' | 'samsung' | 'android' | 'ios';
type GuideSectionId = 'pedometer' | 'battery' | 'notifications' | 'display_updates';

interface PermissionsHelpCardProps {
  pushPermission: PushPermissionState;
  language?: Language;
  onEnablePush: () => void;
}

export function PermissionsHelpCard({
  pushPermission,
  language = 'en',
  onEnablePush,
}: PermissionsHelpCardProps) {
  const t = getTranslations(language);
  const [brand, setBrand] = useState<PhoneBrand>('xiaomi');
  const [openSection, setOpenSection] = useState<GuideSectionId | null>('battery');

  const brandOptions: { id: PhoneBrand; label: string }[] = [
    { id: 'xiaomi', label: t.help.brands.xiaomi },
    { id: 'samsung', label: t.help.brands.samsung },
    { id: 'android', label: t.help.brands.android },
    { id: 'ios', label: t.help.brands.ios },
  ];

  const sections: {
    id: GuideSectionId;
    title: string;
    subtitle: string;
    icon: React.ReactNode;
    steps: string[];
    action?: React.ReactNode;
  }[] = [
    {
      id: 'pedometer',
      title: t.help.sections.pedometerTitle,
      subtitle: t.help.sections.pedometerSub,
      icon: <Footprints size={17} strokeWidth={1.75} />,
      steps:
        brand === 'ios'
          ? t.help.sections.pedometerStepsIos
          : t.help.sections.pedometerStepsAndroid,
    },
    {
      id: 'battery',
      title: t.help.sections.batteryTitle,
      subtitle: t.help.sections.batterySub,
      icon: <BatteryCharging size={17} strokeWidth={1.75} />,
      steps: t.help.sections.batterySteps[brand],
    },
    {
      id: 'notifications',
      title: t.help.sections.notifTitle,
      subtitle: t.help.sections.notifSub,
      icon: <Bell size={17} strokeWidth={1.75} />,
      steps:
        brand === 'ios'
          ? t.help.sections.notifStepsIos
          : t.help.sections.notifStepsAndroid,
      action:
        pushPermission !== 'granted' && pushPermission !== 'unsupported' ? (
          <ActionButton size="sm" variant="primary" onClick={onEnablePush}>
            {t.help.enablePushNow}
          </ActionButton>
        ) : (
          <div className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#2563EB] dark:text-[#7DD3FC]">
            <CheckCircle2 size={15} strokeWidth={1.75} />
            <span>{t.help.pushAlreadyGranted}</span>
          </div>
        ),
    },
    {
      id: 'display_updates',
      title: t.help.sections.displayTitle,
      subtitle: t.help.sections.displaySub,
      icon: <Smartphone size={17} strokeWidth={1.75} />,
      steps: t.help.sections.displaySteps,
    },
  ];

  return (
    <SystemCard className="lg:col-span-2">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3.5">
        <div className="flex items-start gap-2.5">
          <div className="w-9 h-9 rounded-[4px] border border-[#2563EB]/30 dark:border-[#38BDF8]/35 bg-[#2563EB]/10 dark:bg-[#38BDF8]/10 text-[#2563EB] dark:text-[#7DD3FC] flex items-center justify-center shrink-0">
            <HelpCircle size={18} strokeWidth={1.75} />
          </div>
          <div className="min-w-0">
            <h2 className="text-[16px] font-bold text-slate-900 dark:text-[#F0F7FF]">
              {t.help.title}
            </h2>
            <p className="text-[12px] text-slate-500 dark:text-slate-300/80">
              {t.help.subtitle}
            </p>
          </div>
        </div>
      </div>

      {/* Phone Brand Selector */}
      <div className="mb-4">
        <div className="text-[11px] font-semibold text-slate-500 dark:text-[#93C5FD] mb-1.5">
          {t.help.brandPrompt}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
          {brandOptions.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setBrand(opt.id)}
              className={`min-h-[38px] px-2.5 rounded-[4px] border text-[12px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] ${
                brand === opt.id
                  ? 'bg-[#2563EB] dark:bg-[#0EA5E9] border-[#38BDF8] text-white'
                  : 'bg-slate-50 dark:bg-[#0B172F] border-slate-300/80 dark:border-[#38BDF8]/25 text-slate-700 dark:text-slate-300 hover:border-[#38BDF8]/50'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Expandable Step-by-Step Sections */}
      <div className="space-y-2">
        {sections.map((sec) => {
          const isOpen = openSection === sec.id;
          return (
            <div
              key={sec.id}
              className="rounded-[4px] border border-slate-300/80 dark:border-[#38BDF8]/25 bg-slate-50/80 dark:bg-[#040B1A]/80 overflow-hidden"
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenSection(isOpen ? null : sec.id)}
                className="w-full px-3.5 py-3 flex items-center justify-between gap-3 text-left hover:bg-slate-100/80 dark:hover:bg-[#0B172F]/80 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#38BDF8]"
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <span className="mt-0.5 text-[#2563EB] dark:text-[#7DD3FC] shrink-0">
                    {sec.icon}
                  </span>
                  <div className="min-w-0">
                    <div className="text-[13px] font-bold text-slate-900 dark:text-[#E0F2FE]">
                      {sec.title}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug mt-0.5">
                      {sec.subtitle}
                    </div>
                  </div>
                </div>
                <ChevronDown
                  size={17}
                  strokeWidth={1.75}
                  className={`text-slate-400 shrink-0 transition-transform duration-150 ${
                    isOpen ? 'rotate-180 text-[#38BDF8]' : ''
                  }`}
                />
              </button>

              {isOpen && (
                <div className="px-3.5 pb-3.5 pt-2 border-t border-slate-200/80 dark:border-[#38BDF8]/15 space-y-2.5">
                  <ol className="space-y-2">
                    {sec.steps.map((stepText, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-[12px] leading-relaxed">
                        <span className="mt-0.5 w-5 h-5 rounded-[3px] border border-[#2563EB]/35 dark:border-[#38BDF8]/40 bg-[#2563EB]/10 dark:bg-[#38BDF8]/10 text-[#2563EB] dark:text-[#7DD3FC] font-mono-tabular text-[11px] font-bold flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <span className="text-slate-700 dark:text-slate-200">{stepText}</span>
                      </li>
                    ))}
                  </ol>
                  {sec.action && <div className="pt-1">{sec.action}</div>}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </SystemCard>
  );
}
