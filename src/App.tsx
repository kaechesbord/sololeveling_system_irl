import React, { useState } from 'react';
import {
  CheckSquare,
  Flame,
  Settings,
  Trophy,
  User,
} from 'lucide-react';
import { TabId } from '@/src/types/system';
import { getHunterRank } from '@/src/utils/systemMath';
import { useSystemState } from '@/src/hooks/useSystemState';
import { SystemAlertBanner } from '@/src/components/SystemAlertBanner';
import { QuestScreen } from '@/src/components/screens/QuestScreen';
import { StatusScreen } from '@/src/components/screens/StatusScreen';
import { RankingsScreen } from '@/src/components/screens/RankingsScreen';
import { SystemScreen } from '@/src/components/screens/SystemScreen';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('quest');
  const {
    state,
    alerts,
    dismissAlert,
    logExercise,
    claimDailyClear,
    logPenaltyTask,
    allocateStat,
    toggleKneePushups,
    setCardioMode,
    setDifficulty,
    setTheme,
    updateHunterName,
    toggleFriend,
    updateReminder,
    previewReminder,
    toggleSimulatedEveningWarning,
    simulateDayRollover,
    resetSystemProfile,
  } = useSystemState();

  const { profile } = state;
  const rank = getHunterRank(profile.level);

  const navItems: {
    id: TabId;
    label: string;
    icon: React.ReactNode;
    badge?: number;
  }[] = [
    {
      id: 'quest',
      label: 'Quest',
      icon: <CheckSquare size={20} strokeWidth={1.75} />,
    },
    {
      id: 'status',
      label: 'Status',
      icon: <User size={20} strokeWidth={1.75} />,
      badge: profile.statPointsAvailable > 0 ? profile.statPointsAvailable : undefined,
    },
    {
      id: 'rankings',
      label: 'Rankings',
      icon: <Trophy size={20} strokeWidth={1.75} />,
    },
    {
      id: 'system',
      label: 'System',
      icon: <Settings size={20} strokeWidth={1.75} />,
    },
  ];

  const tabTitles: Record<TabId, string> = {
    quest: 'Daily Quest',
    status: 'Hunter Status',
    rankings: 'Rankings',
    system: 'System',
  };

  return (
    <div className="min-h-dvh w-full bg-[#F1F5F9] dark:bg-[#0B1120] flex items-center justify-center md:p-6 transition-colors duration-150">
      {/* Strict 390x844 mobile viewport frame on desktop; full-bleed on mobile */}
      <div className="w-full h-dvh md:w-[390px] md:h-[844px] md:max-h-[94dvh] bg-[#FAFAFA] dark:bg-[#0F172A] text-[#1F2937] dark:text-[#F8FAFC] md:rounded-[10px] md:border md:border-[#E5E7EB] dark:md:border-[#334155] flex flex-col overflow-hidden">
        {/* Compact Top Bar (52px) */}
        <header className="h-[52px] shrink-0 px-4 border-b border-[#E5E7EB] dark:border-[#334155] bg-[#FFFFFF] dark:bg-[#0F172A] flex items-center justify-between gap-4">
          <div className="text-[15px] font-bold tracking-tight text-[#1F2937] dark:text-[#F8FAFC] whitespace-nowrap shrink-0">
            {tabTitles[activeTab]}
          </div>

          <div className="flex items-center gap-3 text-[12px] font-medium text-[#6B7280] dark:text-[#94A3B8] tabular-nums whitespace-nowrap shrink-0">
            <span>
              {rank} · Lv. {profile.level}
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 text-[#1F2937] dark:text-[#F8FAFC] font-semibold">
              <Flame size={18} strokeWidth={1.75} className="text-[#3B82F6] scale-90" />
              <span>{profile.currentStreak}d</span>
            </span>
          </div>
        </header>

        {/* Scrollable Content Viewport */}
        <main className="flex-1 overflow-y-auto system-scroll">
          <SystemAlertBanner alerts={alerts} onDismiss={dismissAlert} />

          <div className="p-4 pb-6">
            {activeTab === 'quest' && (
              <QuestScreen
                state={state}
                onLogExercise={logExercise}
                onClaimDailyClear={claimDailyClear}
                onLogPenaltyTask={logPenaltyTask}
                onToggleKneePushups={toggleKneePushups}
                onChangeCardioMode={setCardioMode}
              />
            )}

            {activeTab === 'status' && (
              <StatusScreen
                state={state}
                onAllocateStat={allocateStat}
                onUpdateName={updateHunterName}
              />
            )}

            {activeTab === 'rankings' && (
              <RankingsScreen state={state} onToggleFriend={toggleFriend} />
            )}

            {activeTab === 'system' && (
              <SystemScreen
                state={state}
                onUpdateReminder={updateReminder}
                onPreviewReminder={previewReminder}
                onSetDifficulty={setDifficulty}
                onToggleKneePushups={toggleKneePushups}
                onSetCardioMode={setCardioMode}
                onSetTheme={setTheme}
                onToggleEveningWarning={toggleSimulatedEveningWarning}
                onSimulateRollover={simulateDayRollover}
                onResetProfile={resetSystemProfile}
              />
            )}
          </div>
        </main>

        {/* Bottom 4-Tab Navigation Bar (64px) */}
        <nav
          aria-label="Primary navigation"
          className="h-[64px] shrink-0 grid grid-cols-4 border-t border-[#E5E7EB] dark:border-[#334155] bg-[#FFFFFF] dark:bg-[#0F172A]"
        >
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative flex flex-col items-center justify-center gap-1 min-h-[44px] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#3B82F6] ${
                  isActive
                    ? 'text-[#3B82F6]'
                    : 'text-[#6B7280] dark:text-[#94A3B8] hover:text-[#1F2937] dark:hover:text-[#F8FAFC]'
                }`}
              >
                <div className="relative">
                  {item.icon}
                  {item.badge !== undefined && (
                    <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-[16px] px-1 rounded-[6px] bg-[#3B82F6] text-[#FFFFFF] text-[10px] font-bold tabular-nums flex items-center justify-center">
                      {item.badge}
                    </span>
                  )}
                </div>
                <span className="text-[11px] font-semibold tracking-tight whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
