import React, { useState } from 'react';
import {
  Bell,
  Crown,
  Download,
  EyeOff,
  Languages,
  Layers,
  Lock,
  Moon,
  Plus,
  RotateCcw,
  Sliders,
  Sun,
  TerminalSquare,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  CustomThemeMode,
  DifficultyMode,
  Language,
  ReminderSchedule,
  SystemSoundType,
  SystemState,
  ThemeMode,
} from '@/src/types/system';
import { getTranslations } from '@/src/i18n/translations';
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
import { BackupRestoreCard } from '@/src/components/ui/BackupRestoreCard';
import { TappableName } from '@/src/components/ui/TappableName';

interface SystemScreenProps {
  state: SystemState;
  pushPermission: PushPermissionState;
  onEnablePush: () => void;
  onUpdateReminder: (
    id: ReminderSchedule['id'],
    patch: Partial<ReminderSchedule>
  ) => void;
  onPreviewReminder: (id: ReminderSchedule['id']) => void;
  onPreviewSound: (soundType: SystemSoundType) => void;
  onSetMasterVolume: (volume: number) => void;
  onTestSuddenQuestPush: () => void;
  onSetDifficulty: (mode: DifficultyMode) => void;
  onToggleKneePushups: () => void;
  onSetPreferPlankOverRun: (preferPlank: boolean) => void;
  onSetTheme: (theme: ThemeMode) => void;
  onSetCustomTheme: (customTheme: CustomThemeMode) => void;
  onSetLanguage: (language: Language) => void;
  onRestoreBackup: (restored: SystemState) => void;
  onSavePreset: (name: string) => void;
  onApplyPreset: (presetId: string) => void;
  onDeletePreset: (presetId: string) => void;
  onSetTopInsetPx: (px: number) => void;
  onToggleEveningWarning: () => void;
  onSimulateRollover: (mode: 'cleared' | 'missed') => void;
  onTestSpawnGate: () => void;
  onResetProfile: () => void;
}

export function SystemScreen({
  state,
  pushPermission,
  onEnablePush,
  onUpdateReminder,
  onPreviewReminder,
  onPreviewSound,
  onSetMasterVolume,
  onTestSuddenQuestPush,
  onSetDifficulty,
  onToggleKneePushups,
  onSetPreferPlankOverRun,
  onSetTheme,
  onSetCustomTheme,
  onSetLanguage,
  onRestoreBackup,
  onSavePreset,
  onApplyPreset,
  onDeletePreset,
  onSetTopInsetPx,
  onToggleEveningWarning,
  onSimulateRollover,
  onTestSpawnGate,
  onResetProfile,
}: SystemScreenProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  const [presetName, setPresetName] = useState('');
  const { isInstallable, isInstalled, install } = usePWAInstall();
  const { profile, dailyQuest, activeEffects, jobChangeState, simulatedEveningWarning } = state;
  const currentVolume = profile.masterVolume ?? 0.85;
  const volumePct = Math.round(currentVolume * 100);
  const [lastNonZeroVolume, setLastNonZeroVolume] = useState<number>(() =>
    currentVolume > 0 ? currentVolume : 0.85
  );

  const language = profile.language;
  const t = getTranslations(language);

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

  const sampleCardioText = profile.preferPlankOverRun
    ? `${sampleRunTarget}${t.common.unitsShort.s} ${t.system.cardioPlankLabel}`
    : `${sampleRunTarget.toLocaleString()} ${t.common.units.steps}`;

  const getReminderCopy = (id: ReminderSchedule['id']) => {
    if (id === 'morning') return t.system.reminderBodies.morning;
    if (id === 'midday') {
      return remainingCount === 0
        ? t.system.reminderBodies.middayAllDone
        : t.system.reminderBodies.middayRemaining(remainingCount);
    }
    return t.system.reminderBodies.evening;
  };

  const handleSavePreset = (e: React.FormEvent) => {
    e.preventDefault();
    if (!presetName.trim()) return;
    onSavePreset(presetName);
    setPresetName('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
      {/* Language Selector + Smart Reminders Scheduler */}
      <SystemCard tone="hero">
        <SystemWindowHeader title={t.system.headerTitle} />

        {/* Language Toggle (EN / BS) */}
        <div className="mb-5 pb-4 border-b border-slate-200/80 dark:border-white/[0.08]">
          <div className="flex items-center gap-2 mb-1">
            <Languages size={18} strokeWidth={1.75} className="text-[var(--sys-accent-text)]" />
            <h2 className="text-[16px] font-bold text-slate-900 dark:text-[#F0F7FF]">
              {t.system.languageTitle}
            </h2>
          </div>
          <p className="text-[12px] text-slate-500 dark:text-slate-400 mb-3">
            {t.system.languageDesc}
          </p>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onSetLanguage('en')}
              aria-pressed={language === 'en'}
              className={`min-h-[42px] px-3 rounded-[4px] border text-[13px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sys-accent)] ${
                language === 'en'
                  ? 'bg-[var(--sys-accent-strong)] border-[var(--sys-accent)] text-white'
                  : 'bg-slate-50 dark:bg-[#0B101B] border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              English (EN)
            </button>
            <button
              type="button"
              onClick={() => onSetLanguage('bs')}
              aria-pressed={language === 'bs'}
              className={`min-h-[42px] px-3 rounded-[4px] border text-[13px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sys-accent)] ${
                language === 'bs'
                  ? 'bg-[var(--sys-accent-strong)] border-[var(--sys-accent)] text-white'
                  : 'bg-slate-50 dark:bg-[#0B101B] border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Bosanski (BS)
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2 mb-1">
          <Bell size={18} strokeWidth={1.75} className="text-[var(--sys-accent-text)]" />
          <h2 className="text-[16px] font-bold text-slate-900 dark:text-[#F0F7FF]">
            {t.system.remindersTitle}
          </h2>
        </div>
        <p className="text-[12px] text-slate-500 dark:text-slate-400 mb-3.5">
          {t.system.remindersDesc}
        </p>

        {stealthActive && (
          <div className="mb-3.5 p-3 rounded-[4px] border border-[var(--sys-accent)] bg-[rgba(var(--sys-accent-rgb),0.1)] flex items-center gap-2.5 text-[12px] text-[var(--sys-accent-text)] font-semibold">
            <EyeOff size={16} strokeWidth={1.75} className="shrink-0" />
            <span>{t.system.stealthBanner}</span>
          </div>
        )}

        {/* Push Permission & PWA Install Bar */}
        <div className="mb-4 p-3 rounded-[4px] bg-slate-50 dark:bg-[#040B1A]/90 border border-slate-300/80 dark:border-[rgba(var(--sys-accent-rgb),0.25)] flex flex-wrap items-center justify-between gap-2.5">
          <div className="min-w-0">
            <div className="text-[12px] font-semibold text-slate-900 dark:text-white">
              {pushPermission === 'granted'
                ? isNativeNotificationPlatform()
                  ? t.system.pushGrantedNative
                  : t.system.pushGrantedWeb
                : pushPermission === 'denied'
                  ? t.system.pushDenied
                  : pushPermission === 'unsupported'
                    ? t.system.pushUnsupported
                    : t.system.pushDefault}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              {pushPermission === 'granted'
                ? isNativeNotificationPlatform()
                  ? t.system.pushDescGrantedNative
                  : t.system.pushDescGrantedWeb
                : pushPermission === 'denied'
                  ? isNativeNotificationPlatform()
                    ? t.system.pushDescDeniedNative
                    : t.system.pushDescDeniedWeb
                  : t.system.pushDescDefault}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {pushPermission !== 'granted' && pushPermission !== 'unsupported' && (
              <ActionButton size="sm" variant="primary" onClick={onEnablePush}>
                {t.system.enablePushBtn}
              </ActionButton>
            )}
            {!isNativeNotificationPlatform() && isInstallable && !isInstalled && (
              <ActionButton size="sm" variant="secondary" onClick={install}>
                <Download size={15} strokeWidth={1.75} />
                <span>{t.system.installAppBtn}</span>
              </ActionButton>
            )}
          </div>
        </div>

        <div className="divide-y divide-slate-200/80 dark:divide-white/[0.06]">
          {profile.reminders.map((reminder) => {
            const label = t.system.reminderLabels[reminder.id] ?? reminder.label;
            return (
              <div key={reminder.id} className="py-3.5 first:pt-0 last:pb-0 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="text-[14px] font-semibold text-slate-900 dark:text-white">
                      {label}
                    </div>
                    <div className="text-[12px] text-slate-500 dark:text-slate-400">
                      <TappableName text={getReminderCopy(reminder.id)} />
                    </div>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={reminder.enabled}
                    aria-label={label}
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
                    aria-label={`${label} time`}
                    className="min-h-[38px] px-2.5 rounded-[4px] border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0B101B] text-[13px] font-medium tabular-nums text-slate-900 dark:text-white disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sys-accent)]"
                  />
                  <ActionButton
                    size="sm"
                    variant="secondary"
                    disabled={!reminder.enabled}
                    onClick={() => onPreviewReminder(reminder.id)}
                  >
                    {t.system.sendPushTestBtn}
                  </ActionButton>
                </div>
              </div>
            );
          })}
        </div>

        {/* Master Volume Control & Distinct Notification Sound Profiles */}
        <div className="mt-4 pt-4 border-t border-slate-200/80 dark:border-white/[0.08] space-y-3.5">
          <div className="p-3 rounded-[4px] bg-slate-50 dark:bg-[#040B1A]/90 border border-slate-300/80 dark:border-[rgba(var(--sys-accent-rgb),0.25)] space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-[13px] font-semibold text-slate-900 dark:text-white">
                  {volumePct === 0 ? (
                    <VolumeX size={15} strokeWidth={1.75} className="text-slate-400" />
                  ) : (
                    <Volume2 size={15} strokeWidth={1.75} className="text-[var(--sys-accent-text)]" />
                  )}
                  <span>{t.system.masterVolumeTitle}</span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {t.system.masterVolumeDesc}
                </p>
              </div>

              <span className="text-[13px] font-mono-tabular font-bold text-[var(--sys-accent-text)] shrink-0">
                {volumePct === 0 ? t.system.mutedLabel : `${volumePct}%`}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={volumePct}
                aria-label={t.system.masterVolumeTitle}
                onChange={(e) => {
                  const next = Number(e.target.value) / 100;
                  if (next > 0) setLastNonZeroVolume(next);
                  onSetMasterVolume(next);
                }}
                onPointerUp={() => {
                  if (currentVolume > 0) {
                    onPreviewSound('banner_ping');
                  }
                }}
                onKeyUp={() => {
                  if (currentVolume > 0) {
                    onPreviewSound('banner_ping');
                  }
                }}
                className="flex-1 h-2 accent-[var(--sys-accent)] cursor-pointer"
              />
              <ActionButton
                size="sm"
                variant={volumePct === 0 ? 'primary' : 'secondary'}
                onClick={() => {
                  if (volumePct === 0) {
                    const restored = lastNonZeroVolume > 0 ? lastNonZeroVolume : 0.85;
                    onSetMasterVolume(restored);
                    window.setTimeout(() => onPreviewSound('banner_ping'), 20);
                  } else {
                    setLastNonZeroVolume(currentVolume);
                    onSetMasterVolume(0);
                  }
                }}
              >
                {volumePct === 0 ? t.system.unmuteBtn : t.system.muteBtn}
              </ActionButton>
            </div>
          </div>

          <div>
            <div className="flex items-center gap-1.5 text-[13px] font-semibold text-slate-900 dark:text-white">
              <Volume2 size={15} strokeWidth={1.75} className="text-[var(--sys-accent-text)]" />
              <span>{t.system.soundProfilesTitle}</span>
            </div>
            <p className="text-[11.5px] text-slate-500 dark:text-slate-400 mt-0.5">
              {t.system.soundProfilesDesc}
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                'banner_ping',
                'quest_reminder',
                'quest_complete',
                'stat_levelup',
                'rest_done',
                'timer_tick',
                'sudden_quest',
                'level_up',
                'urgent_warning',
                'pocket_milestone',
                'pocket_goal',
              ] as SystemSoundType[]
            ).map((soundType) => (
              <button
                key={soundType}
                type="button"
                onClick={() => onPreviewSound(soundType)}
                className="min-h-[34px] px-2.5 py-1 rounded-[4px] border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0B101B] hover:border-[var(--sys-accent)] text-[11.5px] font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sys-accent)]"
              >
                <Volume2 size={12} strokeWidth={2} className="text-[var(--sys-accent-text)]" />
                <span>{t.system.soundLabels[soundType]}</span>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <p className="text-[11px] text-slate-500 dark:text-slate-400 flex-1 min-w-[200px]">
              {t.system.soundFormatHint}
            </p>
            <ActionButton
              size="sm"
              variant="secondary"
              onClick={onTestSuddenQuestPush}
            >
              {t.system.soundTestSuddenBtn}
            </ActionButton>
          </div>
        </div>
      </SystemCard>

      {/* Progress Backup (Export / Import) */}
      <BackupRestoreCard
        state={state}
        language={language}
        onRestoreBackup={onRestoreBackup}
      />

      {/* Difficulty & Exercise Calibration */}
      <SystemCard>
        <div className="flex items-center gap-2 mb-1">
          <Sliders size={18} strokeWidth={1.75} className="text-[var(--sys-accent-text)]" />
          <h2 className="text-[16px] font-bold text-slate-900 dark:text-white">
            {t.system.calibrationTitle}
          </h2>
        </div>
        <p className="text-[12px] text-slate-500 dark:text-slate-400 mb-4 tabular-nums">
          {t.system.calibrationSample(
            profile.level,
            samplePushTarget,
            samplePullTarget,
            sampleCardioText
          )}
        </p>

        <div className="grid grid-cols-3 gap-2 mb-4">
          {(['beginner', 'standard', 'athlete'] as DifficultyMode[]).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => onSetDifficulty(mode)}
              className={`min-h-[42px] px-2 rounded-[4px] border text-[13px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sys-accent)] ${
                profile.difficulty === mode
                  ? 'bg-[var(--sys-accent-strong)] border-[var(--sys-accent)] text-white'
                  : 'bg-slate-50 dark:bg-[#0B101B] border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {t.system.difficulties[mode]}
            </button>
          ))}
        </div>

        <div className="space-y-3.5 pt-3.5 border-t border-slate-200/80 dark:border-white/[0.06]">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-[13px] font-semibold text-slate-900 dark:text-white">
                {t.system.kneePushupsTitle}
              </div>
              <div className="text-[12px] text-slate-500 dark:text-slate-400">
                {t.system.kneePushupsDesc}
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={profile.useKneePushups}
              aria-label={t.system.kneePushupsTitle}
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
                {t.system.cardioDefaultTitle}
              </div>
              <div className="text-[12px] text-slate-500 dark:text-slate-400">
                {t.system.cardioDefaultDesc}
              </div>
            </div>
            <div className="inline-flex items-center p-0.5 rounded-[4px] bg-slate-100 dark:bg-[#0B101B] border border-slate-200 dark:border-white/[0.08] shrink-0">
              <button
                type="button"
                onClick={() => onSetPreferPlankOverRun(false)}
                className={`px-2.5 py-1 text-[12px] font-semibold rounded-[3px] transition-colors ${
                  !profile.preferPlankOverRun
                    ? 'bg-[var(--sys-accent-strong)] text-white'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {t.system.cardioRunLabel}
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
                {t.system.cardioPlankLabel}
              </button>
            </div>
          </div>
        </div>
      </SystemCard>

      {/* Theme Appearance + Shadow Monarch Accent Mode */}
      <SystemCard>
        <div className="mb-3.5">
          <h2 className="text-[16px] font-bold text-slate-900 dark:text-white">
            {t.system.displayThemeTitle}
          </h2>
          <p className="text-[12px] text-slate-500 dark:text-slate-400">
            {t.system.displayThemeDesc}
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
            <span>{t.system.obsidianDark}</span>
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
            <span>{t.system.crispLight}</span>
          </button>
        </div>

        {/* Shadow Monarch Violet/Obsidian Toggle */}
        <div className="mt-4 pt-3.5 border-t border-slate-200/80 dark:border-white/[0.06]">
          <div className="flex items-center justify-between gap-2 mb-2">
            <div>
              <div className="text-[13px] font-semibold text-slate-900 dark:text-white inline-flex items-center gap-1.5">
                <Crown size={14} strokeWidth={1.75} className="text-[var(--sys-accent-text)]" />
                <span>{t.system.auraPaletteTitle}</span>
              </div>
              <div className="text-[12px] text-slate-500 dark:text-slate-400">
                {isMonarchUnlocked ? t.system.auraUnlockedDesc : t.system.auraLockedDesc}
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
              {t.system.systemBlue}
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
              <span>{t.system.shadowMonarch}</span>
            </button>
          </div>
        </div>

        <div className="mt-4 pt-3.5 border-t border-slate-200/80 dark:border-white/[0.06]">
          <div className="flex items-center justify-between gap-2 mb-2">
            <div>
              <div className="text-[13px] font-semibold text-slate-900 dark:text-white">
                {t.system.headerClearanceTitle}
              </div>
              <div className="text-[12px] text-slate-500 dark:text-slate-400">
                {t.system.headerClearanceDesc}
              </div>
            </div>
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            {[
              { label: t.system.autoLabel, px: 0 },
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
              {t.system.presetsTitle}
            </h2>
          </div>
          {!isMonarchUnlocked && (
            <Lock size={15} strokeWidth={1.75} className="text-slate-400" />
          )}
        </div>
        <p className="text-[12px] text-slate-500 dark:text-slate-400 mb-3.5">
          {isMonarchUnlocked ? t.system.presetsUnlockedDesc : t.system.presetsLockedDesc}
        </p>

        {isMonarchUnlocked && (
          <div className="space-y-3">
            <form onSubmit={handleSavePreset} className="flex items-center gap-2">
              <input
                type="text"
                value={presetName}
                onChange={(e) => setPresetName(e.target.value)}
                maxLength={24}
                placeholder={t.system.presetPlaceholder}
                className="flex-1 min-h-[40px] px-3 rounded-[4px] border border-slate-300 dark:border-[rgba(var(--sys-accent-rgb),0.3)] bg-slate-50 dark:bg-[#040B1A] text-[13px] text-slate-900 dark:text-white placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sys-accent)]"
              />
              <ActionButton type="submit" size="sm" variant="primary" disabled={!presetName.trim()}>
                <Plus size={15} strokeWidth={1.75} />
                <span>{t.system.saveCurrentBtn}</span>
              </ActionButton>
            </form>

            {profile.customPresets.length === 0 ? (
              <div className="p-3 rounded-[4px] bg-slate-50 dark:bg-[#040B1A]/75 border border-slate-200 dark:border-white/[0.06] text-[12px] text-slate-500 dark:text-slate-400">
                {t.system.presetsEmpty}
              </div>
            ) : (
              <div className="divide-y divide-slate-200/80 dark:divide-white/[0.06]">
                {profile.customPresets.map((preset) => (
                  <div
                    key={preset.id}
                    className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-[13px] font-semibold text-slate-900 dark:text-white">
                        <TappableName text={preset.name} />
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        <TappableName
                          text={`${t.exercises[preset.variants.push]?.name ?? ''} · ${
                            t.exercises[preset.variants.pull_posterior]?.name ?? ''
                          } · ${t.exercises[preset.variants.legs_core]?.name ?? ''}`}
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <ActionButton
                        size="sm"
                        variant="secondary"
                        disabled={dailyQuest.dailyClearClaimed}
                        onClick={() => onApplyPreset(preset.id)}
                      >
                        {t.common.apply}
                      </ActionButton>
                      <button
                        type="button"
                        onClick={() => onDeletePreset(preset.id)}
                        aria-label={preset.name}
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
            {t.system.verificationTitle}
          </h2>
        </div>
        <p className="text-[12px] text-slate-500 dark:text-slate-400 mb-3.5">
          {t.system.verificationDesc}
        </p>

        <div className="space-y-2">
          <ActionButton
            fullWidth
            size="sm"
            variant="secondary"
            onClick={onToggleEveningWarning}
          >
            {simulatedEveningWarning
              ? t.system.disableEveningPreview
              : t.system.enableEveningPreview}
          </ActionButton>

          <ActionButton
            fullWidth
            size="sm"
            variant="secondary"
            onClick={onTestSpawnGate}
          >
            {t.system.testSpawnGateBtn}
          </ActionButton>

          <div className="grid grid-cols-2 gap-2">
            <ActionButton
              size="sm"
              variant="secondary"
              onClick={() => onSimulateRollover('cleared')}
            >
              {t.system.nextDayCleared}
            </ActionButton>
            <ActionButton
              size="sm"
              variant="secondary"
              onClick={() => onSimulateRollover('missed')}
            >
              {t.system.nextDayMissed}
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
                  {t.system.confirmResetBtn}
                </ActionButton>
                <ActionButton
                  size="sm"
                  variant="secondary"
                  onClick={() => setConfirmReset(false)}
                >
                  {t.common.cancel}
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
                <span>{t.system.resetProfileBtn}</span>
              </ActionButton>
            )}
          </div>
        </div>
      </SystemCard>

      {/* Step-by-Step Phone & OS Permissions Help Tool */}
      <PermissionsHelpCard
        pushPermission={pushPermission}
        language={language}
        onEnablePush={onEnablePush}
      />
    </div>
  );
}
