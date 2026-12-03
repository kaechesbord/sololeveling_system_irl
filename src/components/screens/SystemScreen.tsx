import React, { useState } from 'react';
import {
  Bell,
  Crown,
  Download,
  EyeOff,
  Layers,
  Lock,
  Moon,
  Plus,
  RotateCcw,
  Sliders,
  Sun,
  TerminalSquare,
  Trash2,
} from 'lucide-react';
import {
  CustomThemeMode,
  DifficultyMode,
  ReminderSchedule,
  SystemState,
  ThemeMode,
} from '@/src/types/system';
import { EXERCISE_CATALOG } from '@/src/data/exercises';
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
  onSetCustomTheme: (customTheme: CustomThemeMode) => void;
  onSavePreset: (name: string) => void;
  onApplyPreset: (presetId: string) => void;
  onDeletePreset: (presetId: string) => void;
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
  onSetCustomTheme,
  onSavePreset,
  onApplyPreset,
  onDeletePreset,
  onSetTopInsetPx,
  onToggleEveningWarning,
  onSimulateRollover,
  onResetProfile,
}: SystemScreenProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  const [presetName, setPresetName] = useState('');
  const { isInstallable, isInstalled, install } = usePWAInstall();
  const { profile, dailyQuest, activeEffects, jobChangeState, simulatedEveningWarning } = state;

  const isMonarchUnlocked = jobChangeState.status === 'completed';
  const stealthActive =
    activeEffects.stealthUntil !== null && activeEffects.stealthUntil > Date.now();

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

  const handleSavePreset = (e: React.FormEvent) => {
    e.preventDefault();
    if (!presetName.trim()) return;
    onSavePreset(presetName);
    setPresetName('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
      {/* Smart Reminders Scheduler */}
      <SystemCard tone="hero">
        <SystemWindowHeader title="SYSTEM SETTINGS" />

        <div className="flex items-center gap-2 mb-1">
          <Bell size={18} strokeWidth={1.75} className="text-[var(--sys-accent-text)]" />
          <h2 className="text-[16px] font-bold text-slate-900 dark:text-[#F0F7FF]">
            System Reminders
          </h2>
        </div>
        <p className="text-[12px] text-slate-500 dark:text-slate-400 mb-3.5">
          Configure 3 daily checkpoints delivered as device push notifications.
        </p>

        {stealthActive && (
          <div className="mb-3.5 p-3 rounded-[4px] border border-[var(--sys-accent)] bg-[rgba(var(--sys-accent-rgb),0.1)] flex items-center gap-2.5 text-[12px] text-[var(--sys-accent-text)] font-semibold">
            <EyeOff size={16} strokeWidth={1.75} className="shrink-0" />
            <span>Stealth Stone Active: Reminders &amp; penalties paused for 24h.</span>
          </div>
        )}

        {/* Push Permission & PWA Install Bar */}
        <div className="mb-4 p-3 rounded-[4px] bg-slate-50 dark:bg-[#040B1A]/90 border border-slate-300/80 dark:border-[rgba(var(--sys-accent-rgb),0.25)] flex flex-wrap items-center justify-between gap-2.5">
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
                  className={`w-11 h-6 rounded-lg border transition-colors flex items-center px-0.5 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sys-accent)] ${
                    reminder.enabled
                      ? 'bg-[var(--sys-accent-strong)] border-[var(--sys-accent)] justify-end'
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
                  className="min-h-[38px] px-2.5 rounded-[4px] border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0B101B] text-[13px] font-medium tabular-nums text-slate-900 dark:text-white disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sys-accent)]"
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
          <Sliders size={18} strokeWidth={1.75} className="text-[var(--sys-accent-text)]" />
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
              className={`min-h-[42px] px-2 rounded-[4px] border text-[13px] font-semibold capitalize transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sys-accent)] ${
                profile.difficulty === mode
                  ? 'bg-[var(--sys-accent-strong)] border-[var(--sys-accent)] text-white'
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
              className={`w-11 h-6 rounded-lg border transition-colors flex items-center px-0.5 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sys-accent)] ${
                profile.useKneePushups
                  ? 'bg-[var(--sys-accent-strong)] border-[var(--sys-accent)] justify-end'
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
            <div className="inline-flex items-center p-0.5 rounded-[4px] bg-slate-100 dark:bg-[#0B101B] border border-slate-200 dark:border-white/[0.08]">
              <button
                type="button"
                onClick={() => onSetPreferPlankOverRun(false)}
                className={`px-2.5 py-1 text-[12px] font-semibold rounded-[3px] transition-colors ${
                  !profile.preferPlankOverRun
                    ? 'bg-[var(--sys-accent-strong)] text-white'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                Running
              </button>
              <button
                type="button"
                onClick={() => onSetPreferPlankOverRun(true)}
                className={`px-2.5 py-1 text-[12px] font-semibold rounded-[3px] transition-colors ${
                  profile.preferPlankOverRun
                    ? 'bg-[var(--sys-accent-strong)] text-white'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                Plank
              </button>
            </div>
          </div>
        </div>
      </SystemCard>

      {/* Theme Appearance + Shadow Monarch Accent Mode */}
      <SystemCard>
        <div className="mb-3.5">
          <h2 className="text-[16px] font-bold text-slate-900 dark:text-white">
            Display Theme
          </h2>
          <p className="text-[12px] text-slate-500 dark:text-slate-400">
            Obsidian Dark or Crisp Light interface &amp; System Aura
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onSetTheme('dark')}
            className={`min-h-[44px] px-3 rounded-[4px] border inline-flex items-center justify-center gap-2 text-[13px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sys-accent)] ${
              profile.theme === 'dark'
                ? 'bg-[var(--sys-accent-strong)] border-[var(--sys-accent)] text-white'
                : 'bg-slate-50 dark:bg-[#0B101B] border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-slate-300'
            }`}
          >
            <Moon size={17} strokeWidth={1.75} />
            <span>Obsidian Dark</span>
          </button>

          <button
            type="button"
            onClick={() => onSetTheme('light')}
            className={`min-h-[44px] px-3 rounded-[4px] border inline-flex items-center justify-center gap-2 text-[13px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sys-accent)] ${
              profile.theme === 'light'
                ? 'bg-[var(--sys-accent-strong)] border-[var(--sys-accent)] text-white'
                : 'bg-slate-50 dark:bg-[#0B101B] border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-slate-300'
            }`}
          >
            <Sun size={17} strokeWidth={1.75} />
            <span>Crisp Light</span>
          </button>
        </div>

        {/* Shadow Monarch Violet/Obsidian Toggle */}
        <div className="mt-4 pt-3.5 border-t border-slate-200/80 dark:border-white/[0.06]">
          <div className="flex items-center justify-between gap-2 mb-2">
            <div>
              <div className="text-[13px] font-semibold text-slate-900 dark:text-white inline-flex items-center gap-1.5">
                <Crown size={14} strokeWidth={1.75} className="text-[var(--sys-accent-text)]" />
                <span>System Aura Palette</span>
              </div>
              <div className="text-[12px] text-slate-500 dark:text-slate-400">
                {isMonarchUnlocked
                  ? 'Switch between System Blue and Shadow Monarch Violet'
                  : 'Complete the Level 20 Job Change Quest to unlock Violet/Obsidian'}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onSetCustomTheme('system_blue')}
              className={`min-h-[40px] px-3 rounded-[4px] border text-[12px] font-semibold transition-colors ${
                profile.customTheme === 'system_blue'
                  ? 'bg-[var(--sys-accent-strong)] border-[var(--sys-accent)] text-white'
                  : 'bg-slate-50 dark:bg-[#0B101B] border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-slate-300'
              }`}
            >
              System Blue
            </button>
            <button
              type="button"
              disabled={!isMonarchUnlocked}
              onClick={() => onSetCustomTheme('shadow_monarch')}
              className={`min-h-[40px] px-3 rounded-[4px] border inline-flex items-center justify-center gap-1.5 text-[12px] font-semibold transition-colors ${
                !isMonarchUnlocked
                  ? 'bg-slate-100 dark:bg-[#070B16] border-slate-200 dark:border-white/[0.06] text-slate-400 cursor-not-allowed'
                  : profile.customTheme === 'shadow_monarch'
                    ? 'bg-[var(--sys-accent-strong)] border-[var(--sys-accent)] text-white'
                    : 'bg-slate-50 dark:bg-[#0B101B] border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-slate-300'
              }`}
            >
              {!isMonarchUnlocked && <Lock size={13} strokeWidth={1.75} />}
              <span>Shadow Monarch</span>
            </button>
          </div>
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
                className={`min-h-[38px] px-2 rounded-[4px] border text-[12px] font-semibold tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sys-accent)] ${
                  (profile.topInsetPx ?? 0) === opt.px
                    ? 'bg-[var(--sys-accent-strong)] border-[var(--sys-accent)] text-white'
                    : 'bg-slate-50 dark:bg-[#0B101B] border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-slate-300'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </SystemCard>

      {/* Custom Workout Presets (Unlocked via Job Change Quest) */}
      <SystemCard>
        <div className="flex items-center justify-between gap-2 mb-1">
          <div className="flex items-center gap-2">
            <Layers size={18} strokeWidth={1.75} className="text-[var(--sys-accent-text)]" />
            <h2 className="text-[16px] font-bold text-slate-900 dark:text-white">
              Custom Workout Presets
            </h2>
          </div>
          {!isMonarchUnlocked && (
            <Lock size={15} strokeWidth={1.75} className="text-slate-400" />
          )}
        </div>
        <p className="text-[12px] text-slate-500 dark:text-slate-400 mb-3.5">
          {isMonarchUnlocked
            ? 'Save your active 4-slot exercise split as a custom preset and switch anytime.'
            : 'Complete the Level 20 Job Change Quest to unlock custom workout presets.'}
        </p>

        {isMonarchUnlocked && (
          <div className="space-y-3">
            <form onSubmit={handleSavePreset} className="flex items-center gap-2">
              <input
                type="text"
                value={presetName}
                onChange={(e) => setPresetName(e.target.value)}
                maxLength={24}
                placeholder="Preset name (e.g. Push Focus)"
                className="flex-1 min-h-[40px] px-3 rounded-[4px] border border-slate-300 dark:border-[rgba(var(--sys-accent-rgb),0.3)] bg-slate-50 dark:bg-[#040B1A] text-[13px] text-slate-900 dark:text-white placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sys-accent)]"
              />
              <ActionButton type="submit" size="sm" variant="primary" disabled={!presetName.trim()}>
                <Plus size={15} strokeWidth={1.75} />
                <span>Save Current</span>
              </ActionButton>
            </form>

            {profile.customPresets.length === 0 ? (
              <div className="p-3 rounded-[4px] bg-slate-50 dark:bg-[#040B1A]/75 border border-slate-200 dark:border-white/[0.06] text-[12px] text-slate-500 dark:text-slate-400">
                Swap exercises on the Quest tab to build your ideal split, then save it here.
              </div>
            ) : (
              <div className="divide-y divide-slate-200/80 dark:divide-white/[0.06]">
                {profile.customPresets.map((preset) => (
                  <div
                    key={preset.id}
                    className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="text-[13px] font-semibold text-slate-900 dark:text-white truncate">
                        {preset.name}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {EXERCISE_CATALOG[preset.variants.push]?.name} ·{' '}
                        {EXERCISE_CATALOG[preset.variants.pull_posterior]?.name} ·{' '}
                        {EXERCISE_CATALOG[preset.variants.legs_core]?.name}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <ActionButton
                        size="sm"
                        variant="secondary"
                        disabled={dailyQuest.dailyClearClaimed}
                        onClick={() => onApplyPreset(preset.id)}
                      >
                        Apply
                      </ActionButton>
                      <button
                        type="button"
                        onClick={() => onDeletePreset(preset.id)}
                        aria-label={`Delete ${preset.name}`}
                        className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-[4px] text-slate-400 hover:text-[#EF4444]"
                      >
                        <Trash2 size={15} strokeWidth={1.75} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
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
