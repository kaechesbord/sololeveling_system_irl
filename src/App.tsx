import React, { useState } from 'react';
import {
  CheckSquare,
  Coins,
  Flame,
  Moon,
  Settings,
  ShoppingBag,
  Sun,
  User,
} from 'lucide-react';
import { TabId } from '@/src/types/system';
import {
  computeGearBonuses,
  getEffectiveStats,
  getHunterRank,
} from '@/src/utils/systemMath';
import { useSystemState } from '@/src/hooks/useSystemState';
import { useRestTimer } from '@/src/hooks/useRestTimer';
import { getTranslations } from '@/src/i18n/translations';
import { SystemAlertBanner } from '@/src/components/SystemAlertBanner';
import { BlessedBoxModal } from '@/src/components/ui/BlessedBoxModal';
import { SecretQuestModal } from '@/src/components/ui/SecretQuestModal';
import { TappableName } from '@/src/components/ui/TappableName';
import { QuestScreen } from '@/src/components/screens/QuestScreen';
import { StatusScreen } from '@/src/components/screens/StatusScreen';
import { ShopScreen } from '@/src/components/screens/ShopScreen';
import { SystemScreen } from '@/src/components/screens/SystemScreen';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('quest');
  const {
    state,
    alerts,
    pushPermission,
    lastBlessedReward,
    clearBlessedReward,
    lastSecretQuestReveal,
    clearSecretQuestReveal,
    enablePushNotifications,
    dismissAlert,
    logSlot,
    setSlotValue,
    updateSlotTarget,
    swapSlotVariant,
    shuffleDailyRotation,
    claimDailyClear,
    checkInHabit,
    completeRestInterval,
    scanForHiddenQuest,
    logHiddenQuest,
    dismissHiddenQuest,
    logPenaltyTask,
    allocateStat,
    buyShopItem,
    buyEquipment,
    sellEquipment,
    equipItem,
    unequipSlot,
    useManaPotion,
    useXpPotion,
    useElixirOfLife,
    useStealthStone,
    useDungeonKey,
    openBlessedBox,
    testSpawnGate,
    enterDungeonGate,
    logGateTask,
    claimDungeonGate,
    dismissDungeonGate,
    enterInstantDungeon,
    switchInstantDungeonCardioMode,
    logInstantDungeonTask,
    retreatInstantDungeon,
    claimInstantDungeon,
    logBossRaidTask,
    claimBossRaid,
    equipTitle,
    startJobChangeQuest,
    setCustomTheme,
    saveWorkoutPreset,
    applyWorkoutPreset,
    deleteWorkoutPreset,
    toggleKneePushups,
    setPreferPlankOverRun,
    setDifficulty,
    setTheme,
    setLanguage,
    setMasterVolumeSetting,
    restoreBackupState,
    setTopInsetPx,
    updateHunterName,
    updateReminder,
    previewReminder,
    previewSoundProfile,
    sendSuddenQuestPushTest,
    toggleSimulatedEveningWarning,
    simulateDayRollover,
    resetSystemProfile,
  } = useSystemState();

  const { profile, inventory, ownedGear, equipment } = state;
  const language = profile.language;
  const t = getTranslations(language);
  const gearBonuses = computeGearBonuses(equipment);
  const effectiveStats = getEffectiveStats(profile.stats, gearBonuses);

  const restTimer = useRestTimer({
    agility: effectiveStats.agility,
    language,
    onCompleteRest: completeRestInterval,
  });
  const rank = getHunterRank(profile.level);
  const totalInventoryCount =
    Object.values(inventory).reduce((sum, n) => sum + (n ?? 0), 0) +
    Object.values(ownedGear ?? {}).reduce<number>((sum, n) => sum + (n ?? 0), 0);

  const navItems: {
    id: TabId;
    label: string;
    icon: React.ReactNode;
    badge?: number;
  }[] = [
    {
      id: 'quest',
      label: t.nav.tabs.quest,
      icon: <CheckSquare size={19} strokeWidth={1.75} />,
    },
    {
      id: 'status',
      label: t.nav.tabs.status,
      icon: <User size={19} strokeWidth={1.75} />,
      badge: profile.statPointsAvailable > 0 ? profile.statPointsAvailable : undefined,
    },
    {
      id: 'shop',
      label: t.nav.tabs.shop,
      icon: <ShoppingBag size={19} strokeWidth={1.75} />,
      badge: totalInventoryCount > 0 ? totalInventoryCount : undefined,
    },
    {
      id: 'system',
      label: t.nav.tabs.system,
      icon: <Settings size={19} strokeWidth={1.75} />,
    },
  ];

  const tabTitles = t.nav.titles;

  return (
    <div className="min-h-dvh system-canvas-bg text-[#0F172A] dark:text-[#F0F7FF] flex flex-col lg:flex-row transition-colors duration-150">
      {/* Desktop Sidebar Rail */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 border-r border-slate-300/80 dark:border-[rgba(var(--sys-accent-rgb),0.25)] bg-white dark:bg-[var(--sys-surface-bar-dark)] p-5 justify-between sticky top-0 h-dvh">
        <div>
          <div className="flex items-center justify-between px-2 mb-6">
            <span className="font-display text-[20px] font-bold tracking-[0.14em] uppercase text-slate-900 dark:text-[#F0F7FF] dark:system-text-glow whitespace-nowrap shrink-0">
              {t.common.systemBrand}
            </span>
            <button
              type="button"
              onClick={() => setTheme(profile.theme === 'dark' ? 'light' : 'dark')}
              aria-label={t.nav.toggleThemeAria}
              className="w-9 h-9 rounded-[4px] border border-slate-300 dark:border-[rgba(var(--sys-accent-rgb),0.3)] bg-slate-50 dark:bg-[var(--sys-surface-elevated-dark)] text-slate-600 dark:text-[var(--sys-accent-text)] hover:text-slate-900 dark:hover:text-white inline-flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sys-accent)]"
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
                  className={`w-full min-h-[44px] px-3.5 rounded-[4px] border flex items-center justify-between gap-3 text-[14px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sys-accent)] ${
                    isActive
                      ? 'border-[rgba(var(--sys-accent-rgb),0.6)] bg-[rgba(var(--sys-accent-rgb),0.14)] text-[var(--sys-accent-text)]'
                      : 'border-transparent text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-[rgba(var(--sys-accent-rgb),0.08)] hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-3 whitespace-nowrap">
                    {item.icon}
                    <span>{item.label}</span>
                  </span>
                  {item.badge !== undefined && (
                    <span className="min-w-[20px] h-[20px] px-1.5 rounded-[3px] bg-[var(--sys-accent-strong)] text-white text-[11px] font-bold tabular-nums flex items-center justify-center">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Compact Hunter Summary Card at Sidebar Footer */}
        <div className="p-4 rounded-[4px] border border-slate-300/80 dark:border-[rgba(var(--sys-accent-rgb),0.25)] bg-slate-50 dark:bg-[var(--sys-surface-dark)] space-y-1.5">
          <div className="text-[12px] font-medium text-slate-500 dark:text-slate-400">
            <TappableName text={`${profile.name} · ${profile.hunterClass}`} />
          </div>
          <div className="flex items-center justify-between tabular-nums">
            <span className="text-[14px] font-bold text-slate-900 dark:text-white">
              {rank} · {t.common.levelShort} {profile.level}
            </span>
            <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-[var(--sys-accent-text)]">
              <Flame size={15} strokeWidth={1.75} />
              <span>
                {profile.currentStreak}
                {t.common.dayShort}
              </span>
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[var(--sys-accent-text)] tabular-nums">
            <Coins size={13} strokeWidth={1.75} />
            <span>
              {profile.gold.toLocaleString()} {t.common.gold}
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
          className="lg:hidden sticky top-0 z-30 border-b border-slate-300/80 dark:border-[rgba(var(--sys-accent-rgb),0.3)] bg-white dark:bg-[var(--sys-surface-bar-dark)]"
        >
          <div className="min-h-[54px] px-4 py-2 flex items-center justify-between gap-2">
            <div className="min-w-0 flex-1 font-display text-[16px] font-bold tracking-[0.06em] uppercase text-slate-900 dark:text-[#F0F7FF] dark:system-text-glow">
              <TappableName text={tabTitles[activeTab]} />
            </div>

            <div className="flex items-center gap-2 text-[11.5px] font-medium text-slate-500 dark:text-[var(--sys-accent-muted)] tabular-nums whitespace-nowrap shrink-0">
              <span>
                {rank.replace('-Rank', '')} · {t.common.levelShort}
                {profile.level}
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 text-slate-900 dark:text-[#F0F7FF] font-semibold">
                <Coins size={13} strokeWidth={1.75} className="text-[var(--sys-accent-text)]" />
                <span>{profile.gold}</span>
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-0.5 text-slate-900 dark:text-[#F0F7FF] font-semibold">
                <Flame size={14} strokeWidth={1.75} className="text-[var(--sys-accent-text)]" />
                <span>
                  {profile.currentStreak}
                  {t.common.dayShort}
                </span>
              </span>
            </div>
          </div>
        </header>

        {/* Desktop Subheader */}
        <header className="hidden lg:flex h-16 px-8 border-b border-slate-300/80 dark:border-[rgba(var(--sys-accent-rgb),0.25)] bg-white dark:bg-[var(--sys-surface-bar-dark)] items-center justify-between">
          <h1 className="font-display text-[19px] font-bold tracking-[0.08em] uppercase text-slate-900 dark:text-[#F0F7FF] dark:system-text-glow">
            {tabTitles[activeTab]}
          </h1>
          <div className="flex items-center gap-3 text-[13px] text-slate-500 dark:text-[var(--sys-accent-muted)] tabular-nums">
            <span>{rank}</span>
            <span aria-hidden="true">·</span>
            <span>
              {t.common.levelFull} {profile.level}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-semibold text-[var(--sys-accent-text)]">
              {profile.gold.toLocaleString()} {t.common.gold}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-semibold text-slate-900 dark:text-[#F0F7FF]">
              {profile.currentStreak} {t.nav.dayStreak}
            </span>
          </div>
        </header>

        {/* Scrollable Workspace */}
        <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-5 pb-[calc(5.75rem+env(safe-area-inset-bottom,0px))] lg:pb-10">
          <SystemAlertBanner
            alerts={alerts}
            language={language}
            onDismiss={dismissAlert}
          />

          {activeTab === 'quest' && (
            <QuestScreen
              state={state}
              restTimer={restTimer}
              onLogSlot={logSlot}
              onSetSlotValue={setSlotValue}
              onUpdateSlotTarget={updateSlotTarget}
              onSwapSlotVariant={swapSlotVariant}
              onShuffleRotation={shuffleDailyRotation}
              onClaimDailyClear={claimDailyClear}
              onCheckInHabit={checkInHabit}
              onScanHiddenQuest={scanForHiddenQuest}
              onLogHiddenQuest={logHiddenQuest}
              onDismissHiddenQuest={dismissHiddenQuest}
              onStartJobChange={startJobChangeQuest}
              onEnterGate={enterDungeonGate}
              onLogGateTask={logGateTask}
              onClaimGate={claimDungeonGate}
              onDismissGate={dismissDungeonGate}
              onEnterInstantDungeon={enterInstantDungeon}
              onSwitchInstantDungeonCardioMode={switchInstantDungeonCardioMode}
              onLogInstantDungeonTask={logInstantDungeonTask}
              onRetreatInstantDungeon={retreatInstantDungeon}
              onClaimInstantDungeon={claimInstantDungeon}
              onLogBossRaidTask={logBossRaidTask}
              onClaimBossRaid={claimBossRaid}
              onLogPenaltyTask={logPenaltyTask}
            />
          )}

          {activeTab === 'status' && (
            <StatusScreen
              state={state}
              onAllocateStat={allocateStat}
              onUpdateName={updateHunterName}
              onEquipTitle={equipTitle}
              onUnequipSlot={unequipSlot}
            />
          )}

          {activeTab === 'shop' && (
            <ShopScreen
              state={state}
              onBuyItem={buyShopItem}
              onBuyEquipment={buyEquipment}
              onSellEquipment={sellEquipment}
              onEquipItem={equipItem}
              onUnequipSlot={unequipSlot}
              onUseManaPotion={useManaPotion}
              onUseXpPotion={useXpPotion}
              onUseElixirOfLife={useElixirOfLife}
              onUseStealthStone={useStealthStone}
              onUseDungeonKey={useDungeonKey}
              onOpenBlessedBox={openBlessedBox}
            />
          )}

          {activeTab === 'system' && (
            <SystemScreen
              state={state}
              pushPermission={pushPermission}
              onEnablePush={enablePushNotifications}
              onUpdateReminder={updateReminder}
              onPreviewReminder={previewReminder}
              onPreviewSound={previewSoundProfile}
              onSetMasterVolume={setMasterVolumeSetting}
              onTestSuddenQuestPush={sendSuddenQuestPushTest}
              onSetDifficulty={setDifficulty}
              onToggleKneePushups={toggleKneePushups}
              onSetPreferPlankOverRun={setPreferPlankOverRun}
              onSetTheme={setTheme}
              onSetCustomTheme={setCustomTheme}
              onSetLanguage={setLanguage}
              onRestoreBackup={restoreBackupState}
              onSavePreset={saveWorkoutPreset}
              onApplyPreset={applyWorkoutPreset}
              onDeletePreset={deleteWorkoutPreset}
              onSetTopInsetPx={setTopInsetPx}
              onToggleEveningWarning={toggleSimulatedEveningWarning}
              onSimulateRollover={simulateDayRollover}
              onTestSpawnGate={testSpawnGate}
              onResetProfile={resetSystemProfile}
            />
          )}
        </main>
      </div>

      {/* Mobile Bottom 4-Tab Navigation Bar */}
      <nav
        aria-label="Primary navigation"
        style={{
          paddingBottom: 'env(safe-area-inset-bottom, 0px)',
        }}
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 min-h-[64px] grid grid-cols-4 border-t border-slate-300/80 dark:border-[rgba(var(--sys-accent-rgb),0.3)] bg-white dark:bg-[var(--sys-surface-bar-dark)]"
      >
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center gap-1 min-h-[44px] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--sys-accent)] ${
                isActive
                  ? 'text-[var(--sys-accent-text)]'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  style={{
                    backgroundImage:
                      'linear-gradient(to right, transparent, var(--sys-accent), transparent)',
                  }}
                  className="absolute top-0 left-2 right-2 h-[2px]"
                />
              )}
              <div className="relative">
                {item.icon}
                {item.badge !== undefined && (
                  <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-[16px] px-1 rounded-[3px] bg-[var(--sys-accent-strong)] text-white text-[10px] font-bold tabular-nums flex items-center justify-center">
                    {item.badge}
                  </span>
                )}
              </div>
              <span className="text-[10.5px] font-semibold tracking-tight whitespace-nowrap">
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>

      <BlessedBoxModal
        reward={lastBlessedReward}
        language={language}
        onClose={clearBlessedReward}
      />
      <SecretQuestModal
        reveal={lastSecretQuestReveal}
        language={language}
        onClose={clearSecretQuestReveal}
      />
    </div>
  );
}
