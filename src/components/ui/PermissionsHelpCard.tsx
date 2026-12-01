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
import { PushPermissionState } from '@/src/utils/notifications';
import { SystemCard } from '@/src/components/ui/SystemCard';
import { ActionButton } from '@/src/components/ui/ActionButton';

type PhoneBrand = 'xiaomi' | 'samsung' | 'android' | 'ios';
type GuideSectionId = 'pedometer' | 'battery' | 'notifications' | 'display_updates';

interface PermissionsHelpCardProps {
  pushPermission: PushPermissionState;
  onEnablePush: () => void;
}

export function PermissionsHelpCard({
  pushPermission,
  onEnablePush,
}: PermissionsHelpCardProps) {
  const [brand, setBrand] = useState<PhoneBrand>('xiaomi');
  const [openSection, setOpenSection] = useState<GuideSectionId | null>('battery');

  const brandOptions: { id: PhoneBrand; label: string }[] = [
    { id: 'xiaomi', label: 'Xiaomi / Redmi' },
    { id: 'samsung', label: 'Samsung' },
    { id: 'android', label: 'Pixel / Android' },
    { id: 'ios', label: 'iPhone' },
  ];

  const batteryStepsByBrand: Record<PhoneBrand, string[]> = {
    xiaomi: [
      'Open your phone Settings app, then tap Apps → Manage apps → Solo System.',
      'Tap Battery saver and select "No restrictions" so MIUI/HyperOS does not pause the pedometer when the screen is off.',
      'In the same app page, enable "Autostart" (and allow background activity if listed).',
      'Optional for heavy battery savers: open Recent Apps, press and hold Solo System, and tap the Lock icon.',
    ],
    samsung: [
      'Open your phone Settings app → Apps → Solo System → Battery.',
      'Select "Unrestricted" instead of Optimized so step counting continues with the screen locked.',
      'Go to Settings → Device care → Battery → Background usage limits and make sure Solo System is not in Sleeping or Deep sleeping apps.',
    ],
    android: [
      'Press and hold the Solo System app icon on your home screen and tap App info (i).',
      'Tap App battery usage, turn on "Allow background usage", then tap it and choose "Unrestricted".',
      'Keep standard Battery Saver turned off during long runs if your device throttles background sensors.',
    ],
    ios: [
      'When using the web app on iPhone, keep Safari active or switch to Cadence Pace mode if iOS pauses motion sensors while locked.',
      'Open iPhone Settings → Safari and verify Motion & Orientation Access is enabled.',
      'Add the app to your Home Screen from Safari Share → Add to Home Screen for full-screen ergonomics.',
    ],
  };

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
      title: '1. Screen-Off Step Counting (Physical Activity)',
      subtitle: 'Allow motion sensors so steps count in your pocket with the screen locked',
      icon: <Footprints size={17} strokeWidth={1.75} />,
      steps:
        brand === 'ios'
          ? [
              'Open the Quest tab, scroll to Running / Brisk Jog, and tap Start Pedometer.',
              'Tap "Allow" when Safari asks for Motion & Orientation Access.',
              'If previously blocked, reload the page or re-enable Motion Access in iPhone Settings → Safari.',
            ]
          : [
              'Open the Quest tab, scroll to Running / Brisk Jog, and tap Start Pedometer.',
              'Tap "Allow" when Android asks for Physical Activity permission.',
              'If you tapped Deny earlier: open Phone Settings → Apps → Solo System → Permissions → Physical activity → select Allow.',
              'Once "Tracking · Safe to lock screen" appears, press your phone’s power button to turn the screen off and prevent accidental taps.',
            ],
    },
    {
      id: 'battery',
      title: '2. Keep Pedometer Running When Screen Is Off',
      subtitle: 'Prevent your phone’s battery saver from stopping background step tracking',
      icon: <BatteryCharging size={17} strokeWidth={1.75} />,
      steps: batteryStepsByBrand[brand],
    },
    {
      id: 'notifications',
      title: '3. Daily Push Reminders & Exact Alarms',
      subtitle: 'Ensure Morning, Midday, and Evening alerts arrive on time',
      icon: <Bell size={17} strokeWidth={1.75} />,
      steps:
        brand === 'ios'
          ? [
              'Add the app to your Home Screen via Safari Share → Add to Home Screen.',
              'Tap Enable Push in System Reminders above and tap Allow.',
              'Verify in iPhone Settings → Notifications that alerts are turned on.',
            ]
          : [
              'Tap "Enable Push" in the System Reminders card above and choose Allow.',
              'Open Phone Settings → Apps → Solo System → Notifications and make sure Show notifications is On.',
              'In the same App info page, open "Alarms & reminders" (if shown) and turn on "Allow setting alarms and reminders" so Doze mode does not delay alerts.',
              'Tap "Send Push Test" above and lock your phone screen right away to confirm the alert pops up in 3–4 seconds.',
            ],
      action:
        pushPermission !== 'granted' && pushPermission !== 'unsupported' ? (
          <ActionButton size="sm" variant="primary" onClick={onEnablePush}>
            Enable Push Now
          </ActionButton>
        ) : (
          <div className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#2563EB] dark:text-[#7DD3FC]">
            <CheckCircle2 size={15} strokeWidth={1.75} />
            <span>Notification permission is currently granted</span>
          </div>
        ),
    },
    {
      id: 'display_updates',
      title: '4. Notch Overlap Fix & Keeping Progress Safe',
      subtitle: 'Adjust header height and understand how app updates preserve data',
      icon: <Smartphone size={17} strokeWidth={1.75} />,
      steps: [
        'If your phone’s clock or battery bar overlaps the top header, tap +24px, +36px, or +48px under Mobile Header Clearance in Display Theme.',
        'Your Level, XP, Streak, and Daily Reps are saved in persistent native phone storage—app updates and reboots keep all progress.',
        'Important: never tap "Clear all data" / "Clear storage" inside Android App Info unless you intentionally want to wipe your progress.',
      ],
    },
  ];

  return (
    <SystemCard className="lg:col-span-2">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3.5">
        <div className="flex items-start gap-2.5">
          <div className="w-9 h-9 rounded-[4px] border border-[#2563EB]/30 dark:border-[#38BDF8]/35 bg-[#2563EB]/10 dark:bg-[#38BDF8]/10 text-[#2563EB] dark:text-[#7DD3FC] flex items-center justify-center shrink-0">
            <HelpCircle size={18} strokeWidth={1.75} />
          </div>
          <div>
            <h2 className="text-[16px] font-bold text-slate-900 dark:text-[#F0F7FF]">
              Phone &amp; OS Permissions Help Guide
            </h2>
            <p className="text-[12px] text-slate-500 dark:text-slate-300/80">
              Step-by-step instructions to configure permissions, battery saver, and screen-off tracking on your device.
            </p>
          </div>
        </div>
      </div>

      {/* Phone Brand Selector */}
      <div className="mb-4">
        <div className="text-[11px] font-semibold text-slate-500 dark:text-[#93C5FD] mb-1.5">
          Select Your Phone Brand for Exact Menu Names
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
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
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
