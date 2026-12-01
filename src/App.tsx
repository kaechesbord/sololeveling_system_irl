import React, { useState } from 'react';
import {
  CheckSquare,
  Flame,
  Moon,
  Settings,
  Sun,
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
    pushPermission,
    enablePushNotifications,
    dismissAlert,
    logSlot,
    setSlotValue,
    updateSlotTarget,
    swapSlotVariant,
    shuffleDailyRotation,
    claimDailyClear,
    logPenaltyTask,
    allocateStat,
    toggleKneePushups,
    setPreferPlankOverRun,
    setDifficulty,
    setTheme,
    setTopInsetPx,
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
    rankings: 'Association Rankings',
    system: 'System Settings',
  };

  return (
    <div className="min-h-dvh system-canvas-bg text-[#0F172A] dark:text-[#F0F7FF] flex flex-col lg:flex-row transition-colors duration-150">
      {/* Desktop Sidebar Rail */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 border-r border-slate-300/80 dark:border-[#38BDF8]/25 bg-white/90 dark:bg-[#050C1B]/95 backdrop-blur-xl p-5 justify-between sticky top-0 h-dvh">
        <div>
          <div className="flex items-center justify-between px-2 mb-6">
            <span className="font-display text-[20px] font-bold tracking-[0.14em] uppercase text-slate-900 dark:text-[#E0F2FE] dark:system-text-glow whitespace-nowrap shrink-0">
              System
            </span>
            <button
              type="button"
              onClick={() => setTheme(profile.theme === 'dark' ? 'light' : 'dark')}
              aria-label="Toggle color theme"
              className="w-9 h-9 rounded-[4px] border border-slate-300 dark:border-[#38BDF8]/30 bg-slate-50 dark:bg-[#0B172F] text-slate-600 dark:text-[#7DD3FC] hover:text-slate-900 dark:hover:text-white inline-flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
            >
              {profile.theme === 'dark' ? (
                <Sun size={17} strokeWidth={1.75} />
              ) : (
                <Moon size={17} strokeWidth={1.75} />
              )}
            </button>
          </div>

          <nav aria-label="Sidebar navigation" className="space-y-1.5">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full min-h-[44px] px-3.5 rounded-[4px] border flex items-center justify-between gap-3 text-[14px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] ${
                    isActive
                      ? 'border-[#38BDF8]/60 bg-[#2563EB]/10 dark:bg-[#38BDF8]/15 text-[#2563EB] dark:text-[#7DD3FC]'
                      : 'border-transparent text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-[#38BDF8]/10 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-3 whitespace-nowrap">
                    {item.icon}
                    <span>{item.label}</span>
                  </span>
                  {item.badge !== undefined && (
                    <span className="min-w-[20px] h-[20px] px-1.5 rounded-[3px] bg-[#2563EB] dark:bg-[#0EA5E9] text-white text-[11px] font-bold tabular-nums flex items-center justify-center">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Compact Hunter Summary Card at Sidebar Footer */}
        <div className="p-4 rounded-[4px] border border-slate-300/80 dark:border-[#38BDF8]/25 bg-slate-50 dark:bg-[#071124]">
          <div className="text-[12px] font-medium text-slate-500 dark:text-slate-400 truncate">
            {profile.name}
          </div>
          <div className="flex items-center justify-between mt-1.5 tabular-nums">
            <span className="text-[14px] font-bold text-slate-900 dark:text-white">
              {rank} · Lv. {profile.level}
            </span>
            <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#3B82F6]">
              <Flame size={16} strokeWidth={1.75} />
              <span>{profile.currentStreak}d</span>
            </span>
          </div>
        </div>
      </aside>

      {/* Main Content Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile Sticky Compact Header (adapts to device status bar / safe area) */}
        <header
          style={{
            paddingTop: `max(env(safe-area-inset-top, 0px), ${profile.topInsetPx ?? 0}px)`,
          }}
          className="lg:hidden sticky top-0 z-30 border-b border-slate-300/80 dark:border-[#38BDF8]/30 bg-white/90 dark:bg-[#050C1B]/90 backdrop-blur-xl"
        >
          <div className="min-h-[54px] px-4 py-2 flex items-center justify-between gap-4">
            <span className="font-display text-[17px] font-bold tracking-[0.06em] uppercase text-slate-900 dark:text-[#E0F2FE] dark:system-text-glow whitespace-nowrap shrink-0">
              {tabTitles[activeTab]}
            </span>

            <div className="flex items-center gap-2.5 text-[12px] font-medium text-slate-500 dark:text-[#93C5FD] tabular-nums whitespace-nowrap shrink-0">
              <span>
                {rank} · Lv. {profile.level}
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 text-slate-900 dark:text-[#E0F2FE] font-semibold">
                <Flame size={16} strokeWidth={1.75} className="text-[#2563EB] dark:text-[#38BDF8]" />
                <span>{profile.currentStreak}d</span>
              </span>
            </div>
          </div>
        </header>

        {/* Desktop Subheader */}
        <header className="hidden lg:flex h-16 px-8 border-b border-slate-300/80 dark:border-[#38BDF8]/25 bg-white/75 dark:bg-[#050C1B]/80 backdrop-blur-md items-center justify-between">
          <h1 className="font-display text-[19px] font-bold tracking-[0.08em] uppercase text-slate-900 dark:text-[#E0F2FE] dark:system-text-glow">
            {tabTitles[activeTab]}
          </h1>
          <div className="flex items-center gap-3 text-[13px] text-slate-500 dark:text-[#93C5FD] tabular-nums">
            <span>{rank}</span>
            <span aria-hidden="true">·</span>
            <span>Level {profile.level}</span>
            <span aria-hidden="true">·</span>
            <span className="font-semibold text-slate-900 dark:text-[#E0F2FE]">
              {profile.currentStreak} Day Streak
            </span>
          </div>
        </header>

        {/* Scrollable Workspace */}
        <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-5 pb-[calc(5.75rem+env(safe-area-inset-bottom,0px))] lg:pb-10">
          <SystemAlertBanner alerts={alerts} onDismiss={dismissAlert} />

          {activeTab === 'quest' && (
            <QuestScreen
              state={state}
              onLogSlot={logSlot}
              onSetSlotValue={setSlotValue}
              onUpdateSlotTarget={updateSlotTarget}
              onSwapSlotVariant={swapSlotVariant}
              onShuffleRotation={shuffleDailyRotation}
              onClaimDailyClear={claimDailyClear}
              onLogPenaltyTask={logPenaltyTask}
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
              pushPermission={pushPermission}
              onEnablePush={enablePushNotifications}
              onUpdateReminder={updateReminder}
              onPreviewReminder={previewReminder}
              onSetDifficulty={setDifficulty}
              onToggleKneePushups={toggleKneePushups}
              onSetPreferPlankOverRun={setPreferPlankOverRun}
              onSetTheme={setTheme}
              onSetTopInsetPx={setTopInsetPx}
              onToggleEveningWarning={toggleSimulatedEveningWarning}
              onSimulateRollover={simulateDayRollover}
              onResetProfile={resetSystemProfile}
            />
          )}
        </main>
      </div>

      {/* Mobile Bottom 4-Tab Navigation Bar (adapts to device bottom safe area) */}
      <nav
        aria-label="Primary navigation"
        style={{
          paddingBottom: 'env(safe-area-inset-bottom, 0px)',
        }}
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 min-h-[64px] grid grid-cols-4 border-t border-slate-300/80 dark:border-[#38BDF8]/30 bg-white/92 dark:bg-[#050C1B]/95 backdrop-blur-xl"
      >
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center gap-1 min-h-[44px] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#38BDF8] ${
                isActive
                  ? 'text-[#2563EB] dark:text-[#7DD3FC]'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 left-3 right-3 h-[2px] bg-gradient-to-r from-transparent via-[#38BDF8] to-transparent"
                />
              )}
              <div className="relative">
                {item.icon}
                {item.badge !== undefined && (
                  <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-[16px] px-1 rounded-[3px] bg-[#2563EB] dark:bg-[#0EA5E9] text-white text-[10px] font-bold tabular-nums flex items-center justify-center">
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
  );
}
