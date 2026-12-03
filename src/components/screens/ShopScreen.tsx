import React, { useState } from 'react';
import {
  Coins,
  EyeOff,
  FlaskConical,
  Gift,
  HeartPulse,
  KeyRound,
  Lock,
  Package,
  ShoppingBag,
  Zap,
} from 'lucide-react';
import { ExerciseSlot, ShopItemId, SystemState } from '@/src/types/system';
import { EXERCISE_CATALOG } from '@/src/data/exercises';
import { SHOP_ITEMS } from '@/src/data/rpgData';
import { SystemCard } from '@/src/components/ui/SystemCard';
import { SystemWindowHeader } from '@/src/components/ui/SystemWindowHeader';
import { ActionButton } from '@/src/components/ui/ActionButton';

interface ShopScreenProps {
  state: SystemState;
  onBuyItem: (itemId: ShopItemId) => void;
  onUseManaPotion: (slot: ExerciseSlot) => void;
  onUseElixirOfLife: () => void;
  onUseStealthStone: () => void;
  onUseDungeonKey: () => void;
  onOpenBlessedBox: () => void;
}

function formatRemainingHours(untilMs: number | null): string | null {
  if (!untilMs) return null;
  const diff = untilMs - Date.now();
  if (diff <= 0) return null;
  const hrs = Math.floor(diff / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);
  return hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`;
}

export function ShopScreen({
  state,
  onBuyItem,
  onUseManaPotion,
  onUseElixirOfLife,
  onUseStealthStone,
  onUseDungeonKey,
  onOpenBlessedBox,
}: ShopScreenProps) {
  const [mobileSection, setMobileSection] = useState<'shop' | 'inventory'>('shop');
  const [manaTargetPickerOpen, setManaTargetPickerOpen] = useState(false);

  const { profile, inventory, activeEffects, dailyQuest, bossRaid } = state;

  const totalInventoryCount = Object.values(inventory).reduce((sum, n) => sum + (n ?? 0), 0);
  const xpBoostRem = formatRemainingHours(activeEffects.xpBoostUntil);
  const stealthRem = formatRemainingHours(activeEffects.stealthUntil);
  const restPassToday = activeEffects.restPassDateKey === dailyQuest.dateKey;

  const renderItemIcon = (id: ShopItemId) => {
    switch (id) {
      case 'mana_potion':
        return <FlaskConical size={18} strokeWidth={1.75} />;
      case 'stealth_stone':
        return <EyeOff size={18} strokeWidth={1.75} />;
      case 'blessed_box':
        return <Gift size={18} strokeWidth={1.75} />;
      case 'dungeon_key':
        return <KeyRound size={18} strokeWidth={1.75} />;
      case 'elixir_of_life':
      default:
        return <HeartPulse size={18} strokeWidth={1.75} />;
    }
  };

  const handleUseItem = (id: ShopItemId) => {
    if (id === 'mana_potion') {
      setManaTargetPickerOpen((o) => !o);
    } else if (id === 'stealth_stone') {
      onUseStealthStone();
    } else if (id === 'blessed_box') {
      onOpenBlessedBox();
    } else if (id === 'dungeon_key') {
      onUseDungeonKey();
    } else if (id === 'elixir_of_life') {
      onUseElixirOfLife();
    }
  };

  const isItemUseDisabled = (id: ShopItemId): boolean => {
    if ((inventory[id] ?? 0) <= 0) return true;
    if (id === 'mana_potion') return dailyQuest.dailyClearClaimed;
    if (id === 'elixir_of_life') return restPassToday;
    if (id === 'dungeon_key') return bossRaid.active;
    return false;
  };

  return (
    <div className="space-y-4">
      {/* Shop Hero & Gold Balance */}
      <SystemCard tone="hero">
        <SystemWindowHeader title="SYSTEM SHOP" />

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-[4px] bg-[rgba(var(--sys-accent-rgb),0.12)] border border-[rgba(var(--sys-accent-rgb),0.4)] text-[var(--sys-accent-text)] flex items-center justify-center shrink-0">
              <Coins size={21} strokeWidth={1.75} />
            </div>
            <div className="min-w-0">
              <div className="text-[12px] font-medium text-slate-500 dark:text-[var(--sys-accent-muted)]">
                Available Currency
              </div>
              <div className="text-[24px] font-bold tabular-nums text-slate-900 dark:text-[#F0F7FF] dark:system-text-glow leading-tight">
                {profile.gold.toLocaleString()} Gold
              </div>
            </div>
          </div>

          <div className="text-left sm:text-right text-[12px] text-slate-500 dark:text-slate-400 tabular-nums">
            <div>Daily Quest Clear: +35 Gold</div>
            <div>Daily Habits: +10 Gold · Sudden Quests: +20 Gold</div>
          </div>
        </div>

        {(xpBoostRem || stealthRem || restPassToday) && (
          <div className="mt-4 pt-3 border-t border-slate-200/80 dark:border-[rgba(var(--sys-accent-rgb),0.15)] flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] font-semibold text-[var(--sys-accent-text)] tabular-nums">
            {xpBoostRem && (
              <span className="inline-flex items-center gap-1">
                <Zap size={14} strokeWidth={1.75} />
                <span>2x XP Boost ({xpBoostRem})</span>
              </span>
            )}
            {stealthRem && (
              <span className="inline-flex items-center gap-1">
                <EyeOff size={14} strokeWidth={1.75} />
                <span>Stealth Mode ({stealthRem})</span>
              </span>
            )}
            {restPassToday && (
              <span className="inline-flex items-center gap-1">
                <HeartPulse size={14} strokeWidth={1.75} />
                <span>Rest Pass Active Today</span>
              </span>
            )}
          </div>
        )}
      </SystemCard>

      {/* Mobile Section Switcher */}
      <div className="lg:hidden grid grid-cols-2 gap-1.5 p-1 rounded-[5px] bg-white dark:bg-[var(--sys-surface-dark)] border border-slate-300/85 dark:border-[rgba(var(--sys-accent-rgb),0.25)]">
        <button
          type="button"
          onClick={() => setMobileSection('shop')}
          className={`min-h-[40px] px-3 rounded-[4px] inline-flex items-center justify-center gap-2 text-[13px] font-semibold transition-colors ${
            mobileSection === 'shop'
              ? 'bg-[var(--sys-accent-strong)] text-white'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          <ShoppingBag size={16} strokeWidth={1.75} />
          <span>System Store</span>
        </button>
        <button
          type="button"
          onClick={() => setMobileSection('inventory')}
          className={`min-h-[40px] px-3 rounded-[4px] inline-flex items-center justify-center gap-2 text-[13px] font-semibold tabular-nums transition-colors ${
            mobileSection === 'inventory'
              ? 'bg-[var(--sys-accent-strong)] text-white'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          <Package size={16} strokeWidth={1.75} />
          <span>Inventory ({totalInventoryCount})</span>
        </button>
      </div>

      {/* Store & Inventory Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
        {/* Store Catalog */}
        <div className={mobileSection === 'shop' ? 'block' : 'hidden lg:block'}>
          <SystemCard>
            <div className="flex items-center justify-between gap-2 mb-3.5">
              <div className="flex items-center gap-2">
                <ShoppingBag
                  size={18}
                  strokeWidth={1.75}
                  className="text-[var(--sys-accent-text)]"
                />
                <h2 className="text-[16px] font-bold text-slate-900 dark:text-white">
                  System Store
                </h2>
              </div>
              <span className="text-[12px] font-medium text-slate-500 dark:text-[var(--sys-accent-muted)] tabular-nums">
                Lv. {profile.level} Access
              </span>
            </div>

            <div className="divide-y divide-slate-200/80 dark:divide-[rgba(var(--sys-accent-rgb),0.14)]">
              {SHOP_ITEMS.map((item) => {
                const lockedByLevel = profile.level < item.minLevel;
                const canAfford = profile.gold >= item.cost;

                return (
                  <div key={item.id} className="py-3.5 first:pt-0 last:pb-0 space-y-2.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-[4px] border border-slate-300/80 dark:border-[rgba(var(--sys-accent-rgb),0.3)] bg-slate-50 dark:bg-[var(--sys-surface-elevated-dark)] text-[var(--sys-accent-text)] flex items-center justify-center shrink-0">
                          {renderItemIcon(item.id)}
                        </div>
                        <div className="min-w-0">
                          <div className="text-[14px] font-bold text-slate-900 dark:text-white">
                            {item.name}
                          </div>
                          <div className="text-[12px] font-medium text-[var(--sys-accent-text)] mt-0.5">
                            {item.summary}
                          </div>
                          <p className="text-[12px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                            {item.effectDetail}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 pl-[52px]">
                      <div className="text-[13px] font-bold tabular-nums text-slate-900 dark:text-[#F0F7FF]">
                        {item.cost} Gold
                        {lockedByLevel && (
                          <span className="ml-2 text-[11px] font-medium text-[#EF4444]">
                            · Requires Lv. {item.minLevel}
                          </span>
                        )}
                      </div>

                      <ActionButton
                        size="sm"
                        variant={canAfford && !lockedByLevel ? 'primary' : 'secondary'}
                        disabled={lockedByLevel || !canAfford}
                        onClick={() => onBuyItem(item.id)}
                      >
                        {lockedByLevel ? (
                          <>
                            <Lock size={14} strokeWidth={1.75} />
                            <span>Lv. {item.minLevel}</span>
                          </>
                        ) : (
                          <span>Buy</span>
                        )}
                      </ActionButton>
                    </div>
                  </div>
                );
              })}
            </div>
          </SystemCard>
        </div>

        {/* Player Inventory */}
        <div className={mobileSection === 'inventory' ? 'block' : 'hidden lg:block'}>
          <SystemCard>
            <div className="flex items-center justify-between gap-2 mb-3.5">
              <div className="flex items-center gap-2">
                <Package size={18} strokeWidth={1.75} className="text-[var(--sys-accent-text)]" />
                <h2 className="text-[16px] font-bold text-slate-900 dark:text-white">
                  Hunter Inventory
                </h2>
              </div>
              <span className="text-[12px] font-semibold text-slate-500 dark:text-[var(--sys-accent-muted)] tabular-nums">
                {totalInventoryCount} Items Held
              </span>
            </div>

            {totalInventoryCount === 0 ? (
              <div className="py-10 text-center">
                <p className="text-[14px] font-semibold text-slate-900 dark:text-white">
                  Inventory is empty
                </p>
                <p className="text-[12px] text-slate-500 dark:text-slate-400 mt-1 max-w-xs mx-auto leading-relaxed">
                  Earn Gold from Daily Quests, Habits, and Sudden Quests, or reach a 7-day streak for a free Random Blessed Box.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-200/80 dark:divide-[rgba(var(--sys-accent-rgb),0.14)]">
                {SHOP_ITEMS.filter((item) => (inventory[item.id] ?? 0) > 0).map((item) => {
                  const owned = inventory[item.id] ?? 0;
                  const disabled = isItemUseDisabled(item.id);

                  return (
                    <div key={item.id} className="py-3.5 first:pt-0 last:pb-0 space-y-2.5">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-10 rounded-[4px] border border-[rgba(var(--sys-accent-rgb),0.35)] bg-[rgba(var(--sys-accent-rgb),0.08)] text-[var(--sys-accent-text)] flex items-center justify-center shrink-0">
                            {renderItemIcon(item.id)}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-[14px] font-bold text-slate-900 dark:text-white truncate">
                                {item.name}
                              </span>
                              <span className="text-[12px] font-bold tabular-nums text-[var(--sys-accent-text)]">
                                ×{owned}
                              </span>
                            </div>
                            <div className="text-[12px] text-slate-500 dark:text-slate-400 truncate">
                              {item.summary}
                            </div>
                          </div>
                        </div>

                        <ActionButton
                          size="sm"
                          variant="primary"
                          disabled={disabled}
                          onClick={() => handleUseItem(item.id)}
                        >
                          {item.useLabel}
                        </ActionButton>
                      </div>

                      {item.id === 'mana_potion' && manaTargetPickerOpen && !dailyQuest.dailyClearClaimed && (
                        <div className="p-2.5 rounded-[4px] bg-slate-50 dark:bg-[#040B1A]/90 border border-slate-300/80 dark:border-[rgba(var(--sys-accent-rgb),0.25)] space-y-1.5">
                          <div className="text-[11px] font-semibold text-slate-600 dark:text-[var(--sys-accent-muted)]">
                            Choose exercise to reduce by 25% today:
                          </div>
                          <div className="grid grid-cols-2 gap-1.5">
                            {(Object.keys(dailyQuest.slots) as ExerciseSlot[]).map((slotKey) => {
                              const slot = dailyQuest.slots[slotKey];
                              const meta = EXERCISE_CATALOG[slot.variantId];
                              const alreadyReduced = Boolean(slot.manaReduced);
                              return (
                                <button
                                  key={slotKey}
                                  type="button"
                                  disabled={alreadyReduced}
                                  onClick={() => {
                                    onUseManaPotion(slotKey);
                                    setManaTargetPickerOpen(false);
                                  }}
                                  className="text-left px-2.5 py-2 rounded-[4px] border border-slate-300/80 dark:border-[rgba(var(--sys-accent-rgb),0.25)] bg-white dark:bg-[var(--sys-surface-elevated-dark)] text-[12px] text-slate-900 dark:text-white hover:border-[var(--sys-accent)] disabled:opacity-45"
                                >
                                  <div className="font-semibold truncate">{meta.name}</div>
                                  <div className="text-[10px] text-slate-500 dark:text-slate-400 tabular-nums">
                                    {alreadyReduced
                                      ? 'Already reduced'
                                      : `Current: ${slot.targetValue.toLocaleString()} ${meta.unit}`}
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </SystemCard>
        </div>
      </div>
    </div>
  );
}
