import React, { useState } from 'react';
import {
  Bell,
  Moon,
  RotateCcw,
  Sliders,
  Sun,
  TerminalSquare,
} from 'lucide-react';
import {
  CardioMode,
  DifficultyMode,
  ReminderSchedule,
  SystemState,
  ThemeMode,
} from '@/src/types/system';
import { getDailyTargets } from '@/src/utils/systemMath';
import { SystemCard } from '@/src/components/ui/SystemCard';
import { ActionButton } from '@/src/components/ui/ActionButton';

interface SystemScreenProps {
  state: SystemState;
  onUpdateReminder: (
    id: ReminderSchedule['id'],
    patch: Partial<ReminderSchedule>
  ) => void;
  onPreviewReminder: (id: ReminderSchedule['id']) => void;
  onSetDifficulty: (mode: DifficultyMode) => void;
  onToggleKneePushups: () => void;
  onSetCardioMode: (mode: CardioMode) => void;
  onSetTheme: (theme: ThemeMode) => void;
  onToggleEveningWarning: () => void;
  onSimulateRollover: (mode: 'cleared' | 'missed') => void;
  onResetProfile: () => void;
}

export function SystemScreen({
  state,
  onUpdateReminder,
  onPreviewReminder,
  onSetDifficulty,
  onToggleKneePushups,
  onSetCardioMode,
  onSetTheme,
  onToggleEveningWarning,
  onSimulateRollover,
  onResetProfile,
}: SystemScreenProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  const { profile, dailyQuest, simulatedEveningWarning } = state;

  const remainingCount = Object.values(dailyQuest.exercises).filter(
    (ex) => ex.completedValue < ex.targetValue
  ).length;

  const previewTargets = getDailyTargets(
    profile.level,
    profile.difficulty,
    profile.useKneePushups,
    profile.cardioMode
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
    <div className="space-y-4">
      {/* Smart Reminders Scheduler */}
      <SystemCard>
        <div className="flex items-center gap-2 mb-1">
          <Bell size={18} strokeWidth={1.75} className="text-[#3B82F6]" />
          <h2 className="text-[15px] font-semibold text-[#1F2937] dark:text-[#F8FAFC]">
            System Reminders
          </h2>
        </div>
        <p className="text-[12px] text-[#6B7280] dark:text-[#94A3B8] mb-4">
          Configure 3 daily checkpoints to prevent missed quests and streaks.
        </p>

        <div className="divide-y divide-[#E5E7EB] dark:divide-[#334155]">
          {profile.reminders.map((reminder) => (
            <div key={reminder.id} className="py-3.5 first:pt-0 last:pb-0 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[14px] font-semibold text-[#1F2937] dark:text-[#F8FAFC]">
                    {reminder.label}
                  </div>
                  <div className="text-[12px] text-[#6B7280] dark:text-[#94A3B8] truncate">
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
                  className={`w-11 h-6 rounded-[6px] border transition-colors flex items-center px-0.5 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] ${
                    reminder.enabled
                      ? 'bg-[#3B82F6] border-[#3B82F6] justify-end'
                      : 'bg-[#E5E7EB] dark:bg-[#0F172A] border-[#D1D5DB] dark:border-[#334155] justify-start'
                  }`}
                >
                  <span className="w-4 h-4 rounded-[4px] bg-[#FFFFFF] block" />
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
                  className="min-h-[38px] px-2.5 rounded-[6px] border border-[#E5E7EB] dark:border-[#334155] bg-[#FAFAFA] dark:bg-[#0F172A] text-[13px] font-medium tabular-nums text-[#1F2937] dark:text-[#F8FAFC] disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
                />
                <ActionButton
                  size="sm"
                  variant="secondary"
                  disabled={!reminder.enabled}
                  onClick={() => onPreviewReminder(reminder.id)}
                >
                  Preview Alert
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
          <h2 className="text-[15px] font-semibold text-[#1F2937] dark:text-[#F8FAFC]">
            Quest Calibration
          </h2>
        </div>
        <p className="text-[12px] text-[#6B7280] dark:text-[#94A3B8] mb-4">
          Current Lv. {profile.level} targets: {previewTargets.pushups} push-ups ·{' '}
          {previewTargets.squats} squats · {previewTargets.situps} sit-ups ·{' '}
          {previewTargets.cardio}
          {profile.cardioMode === 'plank' ? 's plank' : ' km walk'}
        </p>

        <div className="grid grid-cols-3 gap-2 mb-4">
          {(['beginner', 'standard', 'athlete'] as DifficultyMode[]).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => onSetDifficulty(mode)}
              className={`min-h-[42px] px-2 rounded-[6px] border text-[13px] font-semibold capitalize transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] ${
                profile.difficulty === mode
                  ? 'bg-[#3B82F6] border-[#3B82F6] text-[#FFFFFF]'
                  : 'bg-[#FAFAFA] dark:bg-[#0F172A] border-[#E5E7EB] dark:border-[#334155] text-[#6B7280] dark:text-[#94A3B8] hover:text-[#1F2937] dark:hover:text-[#F8FAFC]'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>

        <div className="space-y-3 pt-3 border-t border-[#E5E7EB] dark:border-[#334155]">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-[13px] font-semibold text-[#1F2937] dark:text-[#F8FAFC]">
                Knee Push-ups Scaling
              </div>
              <div className="text-[12px] text-[#6B7280] dark:text-[#94A3B8]">
                Accessible upper-body progression
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={profile.useKneePushups}
              aria-label="Toggle Knee Push-ups scaling"
              onClick={onToggleKneePushups}
              className={`w-11 h-6 rounded-[6px] border transition-colors flex items-center px-0.5 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] ${
                profile.useKneePushups
                  ? 'bg-[#3B82F6] border-[#3B82F6] justify-end'
                  : 'bg-[#E5E7EB] dark:bg-[#0F172A] border-[#D1D5DB] dark:border-[#334155] justify-start'
              }`}
            >
              <span className="w-4 h-4 rounded-[4px] bg-[#FFFFFF] block" />
            </button>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-[13px] font-semibold text-[#1F2937] dark:text-[#F8FAFC]">
                Conditioning Slot
              </div>
              <div className="text-[12px] text-[#6B7280] dark:text-[#94A3B8]">
                Plank seconds or brisk walk distance
              </div>
            </div>
            <div className="inline-flex items-center p-0.5 rounded-[6px] bg-[#FAFAFA] dark:bg-[#0F172A] border border-[#E5E7EB] dark:border-[#334155]">
              <button
                type="button"
                onClick={() => onSetCardioMode('plank')}
                className={`px-2.5 py-1 text-[12px] font-medium rounded-[6px] transition-colors ${
                  profile.cardioMode === 'plank'
                    ? 'bg-[#3B82F6] text-[#FFFFFF]'
                    : 'text-[#6B7280] dark:text-[#94A3B8]'
                }`}
              >
                Plank
              </button>
              <button
                type="button"
                onClick={() => onSetCardioMode('walk')}
                className={`px-2.5 py-1 text-[12px] font-medium rounded-[6px] transition-colors ${
                  profile.cardioMode === 'walk'
                    ? 'bg-[#3B82F6] text-[#FFFFFF]'
                    : 'text-[#6B7280] dark:text-[#94A3B8]'
                }`}
              >
                Walk
              </button>
            </div>
          </div>
        </div>
      </SystemCard>

      {/* Theme Appearance */}
      <SystemCard>
        <div className="flex items-center justify-between gap-3 mb-3">
          <div>
            <h2 className="text-[15px] font-semibold text-[#1F2937] dark:text-[#F8FAFC]">
              Display Theme
            </h2>
            <p className="text-[12px] text-[#6B7280] dark:text-[#94A3B8]">
              Slate Dark or Crisp Light interface
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onSetTheme('dark')}
            className={`min-h-[44px] px-3 rounded-[6px] border inline-flex items-center justify-center gap-2 text-[13px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] ${
              profile.theme === 'dark'
                ? 'bg-[#3B82F6] border-[#3B82F6] text-[#FFFFFF]'
                : 'bg-[#FAFAFA] dark:bg-[#0F172A] border-[#E5E7EB] dark:border-[#334155] text-[#6B7280] dark:text-[#94A3B8]'
            }`}
          >
            <Moon size={18} strokeWidth={1.75} />
            <span>Slate Dark</span>
          </button>

          <button
            type="button"
            onClick={() => onSetTheme('light')}
            className={`min-h-[44px] px-3 rounded-[6px] border inline-flex items-center justify-center gap-2 text-[13px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] ${
              profile.theme === 'light'
                ? 'bg-[#3B82F6] border-[#3B82F6] text-[#FFFFFF]'
                : 'bg-[#FAFAFA] dark:bg-[#0F172A] border-[#E5E7EB] dark:border-[#334155] text-[#6B7280] dark:text-[#94A3B8]'
            }`}
          >
            <Sun size={18} strokeWidth={1.75} />
            <span>Crisp Light</span>
          </button>
        </div>
      </SystemCard>

      {/* Cycle Testing & Profile Reset */}
      <SystemCard>
        <div className="flex items-center gap-2 mb-1">
          <TerminalSquare size={18} strokeWidth={1.75} className="text-[#6B7280] dark:text-[#94A3B8]" />
          <h2 className="text-[15px] font-semibold text-[#1F2937] dark:text-[#F8FAFC]">
            Cycle Verification &amp; Data
          </h2>
        </div>
        <p className="text-[12px] text-[#6B7280] dark:text-[#94A3B8] mb-3.5">
          Preview evening warnings, midnight rollovers, and Penalty Recovery states immediately.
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

          <div className="pt-2 border-t border-[#E5E7EB] dark:border-[#334155]">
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
                <RotateCcw size={18} strokeWidth={1.75} className="scale-90" />
                <span>Reset Hunter Profile</span>
              </ActionButton>
            )}
          </div>
        </div>
      </SystemCard>
    </div>
  );
}
