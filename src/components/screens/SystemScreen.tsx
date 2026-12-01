import React, { useState } from 'react';
import {
  Bell,
  Download,
  Moon,
  RotateCcw,
  Sliders,
  Sun,
  TerminalSquare,
} from 'lucide-react';
import {
  DifficultyMode,
  ReminderSchedule,
  SystemState,
  ThemeMode,
} from '@/src/types/system';
import {
  isNativeNotificationPlatform,
  PushPermissionState,
} from '@/src/utils/notifications';
import { usePWAInstall } from '@/src/hooks/usePWAInstall';
import { getTargetForVariant } from '@/src/utils/systemMath';
import { SystemCard } from '@/src/components/ui/SystemCard';
import { SystemWindowHeader } from '@/src/components/ui/SystemWindowHeader';
import { ActionButton } from '@/src/components/ui/ActionButton';
import { PermissionsHelpCard } from '@/src/components/ui/PermissionsHelpCard';

interface SystemScreenProps {
  state: SystemState;
  pushPermission: PushPermissionState;
  onEnablePush: () => void;
  onUpdateReminder: (
    id: ReminderSchedule['id'],
    patch: Partial<ReminderSchedule>
  ) => void;
  onPreviewReminder: (id: ReminderSchedule['id']) => void;
  onSetDifficulty: (mode: DifficultyMode) => void;
  onToggleKneePushups: () => void;
  onSetPreferPlankOverRun: (preferPlank: boolean) => void;
  onSetTheme: (theme: ThemeMode) => void;
  onSetTopInsetPx: (px: number) => void;
  onToggleEveningWarning: () => void;
  onSimulateRollover: (mode: 'cleared' | 'missed') => void;
  onResetProfile: () => void;
}

export function SystemScreen({
  state,
  pushPermission,
  onEnablePush,
  onUpdateReminder,
  onPreviewReminder,
  onSetDifficulty,
  onToggleKneePushups,
  onSetPreferPlankOverRun,
  onSetTheme,
  onSetTopInsetPx,
  onToggleEveningWarning,
  onSimulateRollover,
  onResetProfile,
}: SystemScreenProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  const { isInstallable, isInstalled, install } = usePWAInstall();
  const { profile, dailyQuest, simulatedEveningWarning } = state;

  const remainingCount = Object.values(dailyQuest.slots).filter(
    (s) => s.completedValue < s.targetValue
  ).length;

  const samplePushTarget = getTargetForVariant(
    profile.useKneePushups ? 'knee_pushups' : 'pushups',
    profile.level,
    profile.difficulty
  );
  const samplePullTarget = getTargetForVariant(
    'superman_pulls',
    profile.level,
    profile.difficulty
  );
  const sampleRunTarget = getTargetForVariant(
    profile.preferPlankOverRun ? 'plank' : 'running',
    profile.level,
    profile.difficulty
  );

  const getReminderCopy = (id: ReminderSchedule['id']) => {
    if (id === 'morning') return 'System Alert: New Daily Quest issued.';
    if (id === 'midday') {
      return remainingCount === 0
        ? 'Progress check: All 4 exercises complete.'
        : `Progress check: ${remainingCount}/4 exercises remaining.`;
    }
    return 'Warning: Hours remaining before Daily Quest expiration.';
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
      {/* Smart Reminders Scheduler */}
      <SystemCard tone="hero">
        <SystemWindowHeader title="SYSTEM SETTINGS" />

        <div className="flex items-center gap-2 mb-1">
          <Bell size={18} strokeWidth={1.75} className="text-[#2563EB] dark:text-[#38BDF8]" />
          <h2 className="text-[16px] font-bold text-slate-900 dark:text-[#F0F7FF]">
            System Reminders
          </h2>
        </div>
        <p className="text-[12px] text-slate-500 dark:text-slate-400 mb-3.5">
          Configure 3 daily checkpoints delivered as device push notifications.
        </p>

        {/* Push Permission & PWA Install Bar */}
        <div className="mb-4 p-3 rounded-[4px] bg-slate-50 dark:bg-[#040B1A]/90 border border-slate-300/80 dark:border-[#38BDF8]/25 flex flex-wrap items-center justify-between gap-2.5">
          <div className="min-w-0">
            <div className="text-[12px] font-semibold text-slate-900 dark:text-white">
              {pushPermission === 'granted'
                ? isNativeNotificationPlatform()
                  ? 'Native Alarms Active'
                  : 'Push Notifications Active'
                : pushPermission === 'denied'
                  ? 'Notifications Denied'
                  : pushPermission === 'unsupported'
                    ? 'In-App Alerts Only'
                    : 'Device Push Notifications'}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              {pushPermission === 'granted'
                ? isNativeNotificationPlatform()
                  ? 'Repeating daily reminders fire even when app is closed'
                  : 'Delivers to Android & desktop notification shade'
                : pushPermission === 'denied'
                  ? isNativeNotificationPlatform()
                    ? 'Allow notifications in Android App Settings'
                    : 'Allow notifications in browser site settings'
                  : 'Enable OS push alerts for scheduled check-ins'}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {pushPermission !== 'granted' && pushPermission !== 'unsupported' && (
              <ActionButton size="sm" variant="primary" onClick={onEnablePush}>
                Enable Push
              </ActionButton>
            )}
            {!isNativeNotificationPlatform() && isInstallable && !isInstalled && (
              <ActionButton size="sm" variant="secondary" onClick={install}>
                <Download size={15} strokeWidth={1.75} />
                <span>Install App</span>
              </ActionButton>
            )}
          </div>
        </div>

        <div className="divide-y divide-slate-200/80 dark:divide-white/[0.06]">
          {profile.reminders.map((reminder) => (
            <div key={reminder.id} className="py-3.5 first:pt-0 last:pb-0 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[14px] font-semibold text-slate-900 dark:text-white">
                    {reminder.label}
                  </div>
                  <div className="text-[12px] text-slate-500 dark:text-slate-400 truncate">
                    {getReminderCopy(reminder.id)}
                  </div>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={reminder.enabled}
                  aria-label={`Toggle ${reminder.label}`}
                  onClick={() =>
                    onUpdateReminder(reminder.id, { enabled: !reminder.enabled })
                  }
                  className={`w-11 h-6 rounded-lg border transition-colors flex items-center px-0.5 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] ${
                    reminder.enabled
                      ? 'bg-[#3B82F6] border-[#3B82F6] justify-end'
                      : 'bg-slate-200 dark:bg-[#0B101B] border-slate-300 dark:border-white/[0.08] justify-start'
                  }`}
                >
                  <span className="w-4 h-4 rounded-md bg-white block" />
                </button>
              </div>

              <div className="flex items-center justify-between gap-2">
                <input
                  type="time"
                  value={reminder.time}
                  disabled={!reminder.enabled}
                  onChange={(e) =>
                    onUpdateReminder(reminder.id, { time: e.target.value })
                  }
                  aria-label={`${reminder.label} time`}
                  className="min-h-[38px] px-2.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0B101B] text-[13px] font-medium tabular-nums text-slate-900 dark:text-white disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
                />
                <ActionButton
                  size="sm"
                  variant="secondary"
                  disabled={!reminder.enabled}
                  onClick={() => onPreviewReminder(reminder.id)}
                >
                  Send Push Test
                </ActionButton>
              </div>
            </div>
          ))}
        </div>
      </SystemCard>

      {/* Difficulty & Exercise Calibration */}
      <SystemCard>
        <div className="flex items-center gap-2 mb-1">
          <Sliders size={18} strokeWidth={1.75} className="text-[#3B82F6]" />
          <h2 className="text-[16px] font-bold text-slate-900 dark:text-white">
            Quest Calibration
          </h2>
        </div>
        <p className="text-[12px] text-slate-500 dark:text-slate-400 mb-4 tabular-nums">
          Lv. {profile.level} baseline: {samplePushTarget} push-ups · {samplePullTarget} floor pulls ·{' '}
          {profile.preferPlankOverRun
            ? `${sampleRunTarget}s plank`
            : `${sampleRunTarget.toLocaleString()} steps`}
        </p>

        <div className="grid grid-cols-3 gap-2 mb-4">
          {(['beginner', 'standard', 'athlete'] as DifficultyMode[]).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => onSetDifficulty(mode)}
              className={`min-h-[42px] px-2 rounded-xl border text-[13px] font-semibold capitalize transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] ${
                profile.difficulty === mode
                  ? 'bg-[#3B82F6] border-[#3B82F6] text-white'
                  : 'bg-slate-50 dark:bg-[#0B101B] border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>

        <div className="space-y-3.5 pt-3.5 border-t border-slate-200/80 dark:border-white/[0.06]">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-[13px] font-semibold text-slate-900 dark:text-white">
                Knee Push-ups Default
              </div>
              <div className="text-[12px] text-slate-500 dark:text-slate-400">
                Accessible upper-body push scaling
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={profile.useKneePushups}
              aria-label="Toggle Knee Push-ups scaling"
              onClick={onToggleKneePushups}
              className={`w-11 h-6 rounded-lg border transition-colors flex items-center px-0.5 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] ${
                profile.useKneePushups
                  ? 'bg-[#3B82F6] border-[#3B82F6] justify-end'
                  : 'bg-slate-200 dark:bg-[#0B101B] border-slate-300 dark:border-white/[0.08] justify-start'
              }`}
            >
              <span className="w-4 h-4 rounded-md bg-white block" />
            </button>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-[13px] font-semibold text-slate-900 dark:text-white">
                Cardio Slot Default
              </div>
              <div className="text-[12px] text-slate-500 dark:text-slate-400">
                Running pedometer or static Plank hold
              </div>
            </div>
            <div className="inline-flex items-center p-0.5 rounded-xl bg-slate-100 dark:bg-[#0B101B] border border-slate-200 dark:border-white/[0.08]">
              <button
                type="button"
                onClick={() => onSetPreferPlankOverRun(false)}
                className={`px-2.5 py-1 text-[12px] font-semibold rounded-lg transition-colors ${
                  !profile.preferPlankOverRun
                    ? 'bg-[#3B82F6] text-white'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                Running
              </button>
              <button
                type="button"
                onClick={() => onSetPreferPlankOverRun(true)}
                className={`px-2.5 py-1 text-[12px] font-semibold rounded-lg transition-colors ${
                  profile.preferPlankOverRun
                    ? 'bg-[#3B82F6] text-white'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                Plank
              </button>
            </div>
          </div>
        </div>
      </SystemCard>

      {/* Theme Appearance */}
      <SystemCard>
        <div className="mb-3.5">
          <h2 className="text-[16px] font-bold text-slate-900 dark:text-white">
            Display Theme
          </h2>
          <p className="text-[12px] text-slate-500 dark:text-slate-400">
            Obsidian Dark or Crisp Light interface
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onSetTheme('dark')}
            className={`min-h-[44px] px-3 rounded-xl border inline-flex items-center justify-center gap-2 text-[13px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] ${
              profile.theme === 'dark'
                ? 'bg-[#3B82F6] border-[#3B82F6] text-white'
                : 'bg-slate-50 dark:bg-[#0B101B] border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-slate-300'
            }`}
          >
            <Moon size={17} strokeWidth={1.75} />
            <span>Obsidian Dark</span>
          </button>

          <button
            type="button"
            onClick={() => onSetTheme('light')}
            className={`min-h-[44px] px-3 rounded-xl border inline-flex items-center justify-center gap-2 text-[13px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] ${
              profile.theme === 'light'
                ? 'bg-[#3B82F6] border-[#3B82F6] text-white'
                : 'bg-slate-50 dark:bg-[#0B101B] border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-slate-300'
            }`}
          >
            <Sun size={17} strokeWidth={1.75} />
            <span>Crisp Light</span>
          </button>
        </div>

        <div className="mt-4 pt-3.5 border-t border-slate-200/80 dark:border-white/[0.06]">
          <div className="flex items-center justify-between gap-2 mb-2">
            <div>
              <div className="text-[13px] font-semibold text-slate-900 dark:text-white">
                Mobile Header Clearance
              </div>
              <div className="text-[12px] text-slate-500 dark:text-slate-400">
                Extra top offset if phone status bar overlaps header
              </div>
            </div>
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            {[
              { label: 'Auto', px: 0 },
              { label: '+24px', px: 24 },
              { label: '+36px', px: 36 },
              { label: '+48px', px: 48 },
            ].map((opt) => (
              <button
                key={opt.px}
                type="button"
                onClick={() => onSetTopInsetPx(opt.px)}
                className={`min-h-[38px] px-2 rounded-xl border text-[12px] font-semibold tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] ${
                  (profile.topInsetPx ?? 0) === opt.px
                    ? 'bg-[#3B82F6] border-[#3B82F6] text-white'
                    : 'bg-slate-50 dark:bg-[#0B101B] border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-slate-300'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </SystemCard>

      {/* Cycle Verification & Data */}
      <SystemCard>
        <div className="flex items-center gap-2 mb-1">
          <TerminalSquare size={18} strokeWidth={1.75} className="text-slate-400" />
          <h2 className="text-[16px] font-bold text-slate-900 dark:text-white">
            Cycle Verification &amp; Data
          </h2>
        </div>
        <p className="text-[12px] text-slate-500 dark:text-slate-400 mb-3.5">
          Test evening warnings, midnight rollovers, and Penalty Recovery immediately.
        </p>

        <div className="space-y-2">
          <ActionButton
            fullWidth
            size="sm"
            variant="secondary"
            onClick={onToggleEveningWarning}
          >
            {simulatedEveningWarning
              ? 'Disable Evening Warning Preview'
              : 'Preview Evening Warning State'}
          </ActionButton>

          <div className="grid grid-cols-2 gap-2">
            <ActionButton
              size="sm"
              variant="secondary"
              onClick={() => onSimulateRollover('cleared')}
            >
              Next Day (Cleared)
            </ActionButton>
            <ActionButton
              size="sm"
              variant="secondary"
              onClick={() => onSimulateRollover('missed')}
            >
              Next Day (Missed)
            </ActionButton>
          </div>

          <div className="pt-2 border-t border-slate-200/80 dark:border-white/[0.06]">
            {confirmReset ? (
              <div className="flex items-center gap-2">
                <ActionButton
                  size="sm"
                  variant="danger"
                  fullWidth
                  onClick={() => {
                    onResetProfile();
                    setConfirmReset(false);
                  }}
                >
                  Confirm Reset to Level 1
                </ActionButton>
                <ActionButton
                  size="sm"
                  variant="secondary"
                  onClick={() => setConfirmReset(false)}
                >
                  Cancel
                </ActionButton>
              </div>
            ) : (
              <ActionButton
                size="sm"
                variant="ghost"
                fullWidth
                onClick={() => setConfirmReset(true)}
              >
                <RotateCcw size={16} strokeWidth={1.75} />
                <span>Reset Hunter Profile</span>
              </ActionButton>
            )}
          </div>
        </div>
      </SystemCard>
      {/* Step-by-Step Phone & OS Permissions Help Tool */}
      <PermissionsHelpCard
        pushPermission={pushPermission}
        onEnablePush={onEnablePush}
      />
    </div>
  );
}
