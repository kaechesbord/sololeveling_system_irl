import React, { useState } from 'react';
import {
  Check,
  Coins,
  Crown,
  EyeOff,
  FlaskConical,
  Gem,
  Gift,
  HeartPulse,
  KeyRound,
  Lock,
  Package,
  Shield,
  ShoppingBag,
  Sparkles,
  Swords,
  Zap,
} from 'lucide-react';
import {
  EquipmentId,
  EquipmentSlotId,
  ExerciseSlot,
  ShopCategoryId,
  ShopItemId,
  SystemState,
} from '@/src/types/system';
import { EXERCISE_CATALOG } from '@/src/data/exercises';
import {
  EQUIPMENT_CATALOG,
  EquipmentDefinition,
  SHOP_ITEMS,
} from '@/src/data/rpgData';
import {
  computeGearBonuses,
  EMPTY_EQUIPPED_GEAR,
} from '@/src/utils/systemMath';
import { getTranslations } from '@/src/i18n/translations';
import { SystemCard } from '@/src/components/ui/SystemCard';
import { SystemWindowHeader } from '@/src/components/ui/SystemWindowHeader';
import { ActionButton } from '@/src/components/ui/ActionButton';
import { TappableName } from '@/src/components/ui/TappableName';

interface ShopScreenProps {
  state: SystemState;
  onBuyItem: (itemId: ShopItemId) => void;
  onBuyEquipment: (equipId: EquipmentId) => void;
  onSellEquipment: (equipId: EquipmentId) => void;
  onEquipItem: (equipId: EquipmentId) => void;
  onUnequipSlot: (slot: EquipmentSlotId) => void;
  onUseManaPotion: (slot: ExerciseSlot) => void;
  onUseXpPotion: () => void;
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
  onBuyEquipment,
  onSellEquipment,
  onEquipItem,
  onUnequipSlot,
  onUseManaPotion,
  onUseXpPotion,
  onUseElixirOfLife,
  onUseStealthStone,
  onUseDungeonKey,
  onOpenBlessedBox,
}: ShopScreenProps) {
  const [mobileSection, setMobileSection] = useState<'shop' | 'inventory'>('shop');
  const [activeCategory, setActiveCategory] = useState<ShopCategoryId>('weapons');
  const [manaTargetPickerOpen, setManaTargetPickerOpen] = useState(false);

  const {
    profile,
    inventory,
    ownedGear,
    equipment,
    activeEffects,
    dailyQuest,
    activeGate,
  } = state;
  const t = getTranslations(profile.language);

  const gearState = equipment ?? EMPTY_EQUIPPED_GEAR;
  const gearBonuses = computeGearBonuses(gearState);

  const consumablesCount = Object.values(inventory).reduce(
    (sum, n) => sum + (n ?? 0),
    0
  );
  const gearOwnedCount = Object.values(ownedGear ?? {}).reduce<number>(
    (sum, n) => sum + (n ?? 0),
    0
  );
  const totalInventoryCount = consumablesCount + gearOwnedCount;

  const xpBoostRem = formatRemainingHours(activeEffects.xpBoostUntil);
  const xpPotionRem = formatRemainingHours(activeEffects.xpPotionUntil);
  const stealthRem = formatRemainingHours(activeEffects.stealthUntil);
  const restPassToday = activeEffects.restPassDateKey === dailyQuest.dateKey;

  const renderConsumableIcon = (id: ShopItemId) => {
    switch (id) {
      case 'mana_potion':
      case 'xp_potion':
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

  const renderEquipmentIcon = (item: EquipmentDefinition) => {
    if (item.slot === 'weapon') {
      return <Swords size={18} strokeWidth={1.75} />;
    }
    if (item.slot === 'armor' || item.slot === 'helmet') {
      return <Shield size={18} strokeWidth={1.75} />;
    }
    return <Gem size={18} strokeWidth={1.75} />;
  };

  const handleUseItem = (id: ShopItemId) => {
    if (id === 'mana_potion') {
      setManaTargetPickerOpen((o) => !o);
    } else if (id === 'xp_potion') {
      onUseXpPotion();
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
    if (id === 'dungeon_key') return Boolean(activeGate);
    return false;
  };

  const categories: { id: ShopCategoryId; label: string; icon: React.ReactNode }[] = [
    {
      id: 'weapons',
      label: t.shop.categories.weapons,
      icon: <Swords size={14} strokeWidth={1.75} />,
    },
    {
      id: 'armor_accessories',
      label: t.shop.categories.armor_accessories,
      icon: <Shield size={14} strokeWidth={1.75} />,
    },
    {
      id: 'keys_dungeons',
      label: t.shop.categories.keys_dungeons,
      icon: <KeyRound size={14} strokeWidth={1.75} />,
    },
    {
      id: 'consumables',
      label: t.shop.categories.consumables,
      icon: <FlaskConical size={14} strokeWidth={1.75} />,
    },
  ];

  const filteredEquipment = EQUIPMENT_CATALOG.filter(
    (item) => item.category === activeCategory
  );
  const filteredConsumables = SHOP_ITEMS.filter(
    (item) => item.category === activeCategory
  );
  const ownedEquipmentItems = EQUIPMENT_CATALOG.filter(
    (item) => (ownedGear?.[item.id] ?? 0) > 0
  );
  const ownedConsumables = SHOP_ITEMS.filter(
    (item) => (inventory[item.id] ?? 0) > 0
  );

  return (
    <div className="space-y-4">
      {/* Shop Hero & Gold Balance */}
      <SystemCard tone="hero">
        <SystemWindowHeader title={t.shop.headerTitle} />

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-[4px] bg-[rgba(var(--sys-accent-rgb),0.12)] border border-[rgba(var(--sys-accent-rgb),0.4)] text-[var(--sys-accent-text)] flex items-center justify-center shrink-0">
              <Coins size={21} strokeWidth={1.75} />
            </div>
            <div className="min-w-0">
              <div className="text-[12px] font-medium text-slate-500 dark:text-[var(--sys-accent-muted)]">
                {t.shop.availableCurrency}
              </div>
              <div className="text-[24px] font-bold tabular-nums text-slate-900 dark:text-[#F0F7FF] dark:system-text-glow leading-tight">
                {profile.gold.toLocaleString()} {t.common.gold}
              </div>
            </div>
          </div>

          <div className="text-left sm:text-right text-[12px] text-slate-500 dark:text-slate-400 tabular-nums">
            <div>{t.shop.earnRatesLine1}</div>
            <div>{t.shop.earnRatesLine2}</div>
          </div>
        </div>

        {(xpBoostRem || xpPotionRem || stealthRem || restPassToday) && (
          <div className="mt-4 pt-3 border-t border-slate-200/80 dark:border-[rgba(var(--sys-accent-rgb),0.15)] flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] font-semibold text-[var(--sys-accent-text)] tabular-nums">
            {xpBoostRem && (
              <span className="inline-flex items-center gap-1">
                <Zap size={14} strokeWidth={1.75} />
                <span>{t.shop.xpBoostActive(xpBoostRem)}</span>
              </span>
            )}
            {xpPotionRem && (
              <span className="inline-flex items-center gap-1">
                <FlaskConical size={14} strokeWidth={1.75} />
                <span>{t.shop.xpPotionActive(xpPotionRem)}</span>
              </span>
            )}
            {stealthRem && (
              <span className="inline-flex items-center gap-1">
                <EyeOff size={14} strokeWidth={1.75} />
                <span>{t.shop.stealthActive(stealthRem)}</span>
              </span>
            )}
            {restPassToday && (
              <span className="inline-flex items-center gap-1">
                <HeartPulse size={14} strokeWidth={1.75} />
                <span>{t.shop.restPassActiveToday}</span>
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
          className={`min-h-[44px] px-3 rounded-[4px] inline-flex items-center justify-center gap-2 text-[13px] font-semibold transition-colors ${
            mobileSection === 'shop'
              ? 'bg-[var(--sys-accent-strong)] text-white'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          <ShoppingBag size={16} strokeWidth={1.75} />
          <span className="whitespace-nowrap">{t.shop.tabStore}</span>
        </button>
        <button
          type="button"
          onClick={() => setMobileSection('inventory')}
          className={`min-h-[44px] px-3 rounded-[4px] inline-flex items-center justify-center gap-2 text-[13px] font-semibold tabular-nums transition-colors ${
            mobileSection === 'inventory'
              ? 'bg-[var(--sys-accent-strong)] text-white'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          <Package size={16} strokeWidth={1.75} />
          <span className="whitespace-nowrap">
            {t.shop.tabInventory(totalInventoryCount)}
          </span>
        </button>
      </div>

      {/* Store & Inventory Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
        {/* Store Catalog */}
        <div className={mobileSection === 'shop' ? 'block' : 'hidden lg:block'}>
          <SystemCard>
            <div className="flex items-center justify-between gap-2 mb-1">
              <div className="flex items-center gap-2">
                <ShoppingBag
                  size={18}
                  strokeWidth={1.75}
                  className="text-[var(--sys-accent-text)]"
                />
                <h2 className="text-[16px] font-bold text-slate-900 dark:text-white">
                  {t.shop.storeTitle}
                </h2>
              </div>
              <span className="text-[12px] font-medium text-slate-500 dark:text-[var(--sys-accent-muted)] tabular-nums shrink-0">
                {t.shop.levelAccess(profile.level)}
              </span>
            </div>
            <p className="text-[12px] text-slate-500 dark:text-slate-400 mb-3">
              {t.shop.storeHint}
            </p>

            {/* 4-Category Tabs */}
            <div className="grid grid-cols-2 gap-1.5 mb-4">
              {categories.map((cat) => {
                const isSelected = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveCategory(cat.id)}
                    className={`min-h-[40px] px-2.5 py-2 rounded-[4px] border inline-flex items-center justify-center gap-1.5 text-[12px] font-semibold transition-colors whitespace-nowrap ${
                      isSelected
                        ? 'border-[var(--sys-accent)] bg-[var(--sys-accent-strong)] text-white'
                        : 'border-slate-300/80 dark:border-[rgba(var(--sys-accent-rgb),0.22)] bg-slate-50 dark:bg-[#0B101B] text-slate-700 dark:text-slate-300 hover:border-[var(--sys-accent)]'
                    }`}
                  >
                    {cat.icon}
                    <span className="truncate">{cat.label}</span>
                  </button>
                );
              })}
            </div>

            {activeCategory === 'armor_accessories' && (
              <div className="mb-3.5 p-2.5 rounded-[4px] border border-[rgba(var(--sys-accent-rgb),0.3)] bg-[rgba(var(--sys-accent-rgb),0.08)] flex items-start gap-2.5">
                <Crown
                  size={16}
                  strokeWidth={1.75}
                  className="text-[var(--sys-accent-text)] shrink-0 mt-0.5"
                />
                <div className="min-w-0">
                  <div className="text-[12px] font-bold text-slate-900 dark:text-white">
                    {t.shop.setBonusTitle}
                  </div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 leading-snug">
                    {t.shop.setBonusDesc(
                      gearBonuses.demonKingSetCount,
                      gearBonuses.demonKingSetActive
                    )}
                  </div>
                </div>
              </div>
            )}

            {activeCategory === 'weapons' || activeCategory === 'armor_accessories' ? (
              <div className="divide-y divide-slate-200/80 dark:divide-[rgba(var(--sys-accent-rgb),0.14)]">
                {filteredEquipment.map((item) => {
                  const lockedByLevel = profile.level < item.minLevel;
                  const canAfford = profile.gold >= item.cost;
                  const ownedCount = ownedGear?.[item.id] ?? 0;
                  const isEquipped = gearState[item.slot] === item.id;
                  const canSell = ownedCount - (isEquipped ? 1 : 0) > 0;
                  const sellRefund = Math.floor(item.cost * 0.5);
                  const eqText = t.equipmentItems[item.id];

                  return (
                    <div
                      key={item.id}
                      className="py-3.5 first:pt-0 last:pb-0 space-y-2.5"
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <div
                          className={`w-10 h-10 rounded-[4px] border flex items-center justify-center shrink-0 ${
                            isEquipped
                              ? 'border-[var(--sys-accent)] bg-[rgba(var(--sys-accent-rgb),0.16)] text-[var(--sys-accent-text)]'
                              : lockedByLevel
                                ? 'border-slate-300/70 dark:border-white/[0.08] bg-slate-100 dark:bg-[#080D19] text-slate-400'
                                : 'border-slate-300/80 dark:border-[rgba(var(--sys-accent-rgb),0.3)] bg-slate-50 dark:bg-[var(--sys-surface-elevated-dark)] text-[var(--sys-accent-text)]'
                          }`}
                        >
                          {lockedByLevel ? (
                            <Lock size={17} strokeWidth={1.75} />
                          ) : (
                            renderEquipmentIcon(item)
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[14px] font-bold text-slate-900 dark:text-white">
                              <TappableName text={eqText.name} />
                            </span>
                            <span className="px-1.5 py-0.5 rounded-[3px] text-[10px] font-bold bg-slate-200/80 dark:bg-[rgba(var(--sys-accent-rgb),0.14)] text-slate-700 dark:text-[var(--sys-accent-text)]">
                              {item.rankLabel} · {t.common.levelShort} {item.minLevel}
                            </span>
                            {isEquipped && (
                              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-[3px] text-[10px] font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/35">
                                <Check size={10} strokeWidth={2.2} />
                                <span>{t.shop.equippedBadge}</span>
                              </span>
                            )}
                            {ownedCount > 0 && !isEquipped && (
                              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                                {t.shop.ownedCountLabel(ownedCount)}
                              </span>
                            )}
                          </div>

                          <div className="text-[12px] font-semibold text-[var(--sys-accent-text)] mt-0.5">
                            {eqText.bonusText}
                          </div>
                          <p className="text-[12px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                            {eqText.lore}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pl-[52px]">
                        <div className="text-[13px] font-bold tabular-nums text-slate-900 dark:text-[#F0F7FF]">
                          {item.cost.toLocaleString()} {t.common.gold}
                          {lockedByLevel && (
                            <span className="ml-2 text-[11px] font-medium text-[#EF4444]">
                              · {t.shop.requiresLevel(item.minLevel)}
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          {ownedCount > 0 && !isEquipped && (
                            <ActionButton
                              size="sm"
                              variant="secondary"
                              onClick={() => onEquipItem(item.id)}
                            >
                              {t.shop.equipBtn}
                            </ActionButton>
                          )}
                          {canSell && (
                            <ActionButton
                              size="sm"
                              variant="ghost"
                              onClick={() => onSellEquipment(item.id)}
                            >
                              {t.shop.sellBtn(sellRefund)}
                            </ActionButton>
                          )}
                          <ActionButton
                            size="sm"
                            variant={canAfford && !lockedByLevel ? 'primary' : 'secondary'}
                            disabled={lockedByLevel || !canAfford}
                            onClick={() => onBuyEquipment(item.id)}
                          >
                            {lockedByLevel ? (
                              <>
                                <Lock size={14} strokeWidth={1.75} />
                                <span>
                                  {t.common.levelShort} {item.minLevel}
                                </span>
                              </>
                            ) : (
                              <span>{t.shop.buyBtn(item.cost)}</span>
                            )}
                          </ActionButton>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="divide-y divide-slate-200/80 dark:divide-[rgba(var(--sys-accent-rgb),0.14)]">
                {filteredConsumables.map((item) => {
                  const lockedByLevel = profile.level < item.minLevel;
                  const canAfford = profile.gold >= item.cost;
                  const itemText = t.shopItems[item.id];

                  return (
                    <div
                      key={item.id}
                      className="py-3.5 first:pt-0 last:pb-0 space-y-2.5"
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-[4px] border border-slate-300/80 dark:border-[rgba(var(--sys-accent-rgb),0.3)] bg-slate-50 dark:bg-[var(--sys-surface-elevated-dark)] text-[var(--sys-accent-text)] flex items-center justify-center shrink-0">
                          {renderConsumableIcon(item.id)}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-[14px] font-bold text-slate-900 dark:text-white">
                            <TappableName text={itemText.name} />
                          </div>
                          <div className="text-[12px] font-medium text-[var(--sys-accent-text)] mt-0.5">
                            {itemText.summary}
                          </div>
                          <p className="text-[12px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                            {itemText.effectDetail}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-3 pl-[52px]">
                        <div className="text-[13px] font-bold tabular-nums text-slate-900 dark:text-[#F0F7FF]">
                          {item.cost} {t.common.gold}
                          {lockedByLevel && (
                            <span className="ml-2 text-[11px] font-medium text-[#EF4444]">
                              · {t.shop.requiresLevel(item.minLevel)}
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
                              <span>
                                {t.common.levelShort} {item.minLevel}
                              </span>
                            </>
                          ) : (
                            <span>{t.shop.buyBtn(item.cost)}</span>
                          )}
                        </ActionButton>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </SystemCard>
        </div>

        {/* Player Inventory & Armory */}
        <div className={mobileSection === 'inventory' ? 'block' : 'hidden lg:block'}>
          <SystemCard>
            <div className="flex items-center justify-between gap-2 mb-1">
              <div className="flex items-center gap-2">
                <Package size={18} strokeWidth={1.75} className="text-[var(--sys-accent-text)]" />
                <h2 className="text-[16px] font-bold text-slate-900 dark:text-white">
                  {t.shop.inventoryTitle}
                </h2>
              </div>
              <span className="text-[12px] font-semibold text-slate-500 dark:text-[var(--sys-accent-muted)] tabular-nums shrink-0">
                {t.shop.itemsHeld(totalInventoryCount)}
              </span>
            </div>
            <p className="text-[12px] text-slate-500 dark:text-slate-400 mb-3.5">
              {t.shop.inventoryHint}
            </p>

            {totalInventoryCount === 0 ? (
              <div className="py-10 text-center">
                <p className="text-[14px] font-semibold text-slate-900 dark:text-white">
                  {t.shop.emptyTitle}
                </p>
                <p className="text-[12px] text-slate-500 dark:text-slate-400 mt-1 max-w-xs mx-auto leading-relaxed">
                  {t.shop.emptyDesc}
                </p>
              </div>
            ) : (
              <div className="space-y-5">
                {ownedEquipmentItems.length > 0 && (
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <span className="text-[12px] font-bold uppercase tracking-wider text-slate-500 dark:text-[var(--sys-accent-muted)]">
                        {t.shop.gearInventoryHeader}
                      </span>
                      {gearBonuses.demonKingSetCount > 0 && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--sys-accent-text)] tabular-nums">
                          <Sparkles size={12} strokeWidth={1.75} />
                          <span>
                            {gearBonuses.demonKingSetCount}/3 Set
                          </span>
                        </span>
                      )}
                    </div>

                    <div className="divide-y divide-slate-200/80 dark:divide-[rgba(var(--sys-accent-rgb),0.14)]">
                      {ownedEquipmentItems.map((item) => {
                        const ownedCount = ownedGear?.[item.id] ?? 0;
                        const isEquipped = gearState[item.slot] === item.id;
                        const canSell = ownedCount - (isEquipped ? 1 : 0) > 0;
                        const sellRefund = Math.floor(item.cost * 0.5);
                        const eqText = t.equipmentItems[item.id];

                        return (
                          <div
                            key={item.id}
                            className="py-3 first:pt-0 last:pb-0 space-y-2"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex items-start gap-3 min-w-0 flex-1">
                                <div
                                  className={`w-10 h-10 rounded-[4px] border flex items-center justify-center shrink-0 ${
                                    isEquipped
                                      ? 'border-[var(--sys-accent)] bg-[rgba(var(--sys-accent-rgb),0.16)] text-[var(--sys-accent-text)]'
                                      : 'border-[rgba(var(--sys-accent-rgb),0.35)] bg-[rgba(var(--sys-accent-rgb),0.08)] text-[var(--sys-accent-text)]'
                                  }`}
                                >
                                  {renderEquipmentIcon(item)}
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center gap-2 min-w-0">
                                    <span className="text-[14px] font-bold text-slate-900 dark:text-white min-w-0 flex-1">
                                      <TappableName text={eqText.name} />
                                    </span>
                                    <span className="text-[12px] font-bold tabular-nums text-[var(--sys-accent-text)] shrink-0">
                                      ×{ownedCount}
                                    </span>
                                  </div>
                                  <div className="text-[11.5px] font-semibold text-[var(--sys-accent-text)] mt-0.5">
                                    {eqText.bonusText}
                                  </div>
                                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                                    {item.rankLabel} · {t.shop.slotLabels[item.slot]}
                                  </div>
                                </div>
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center justify-end gap-1.5 pl-[52px]">
                              {isEquipped ? (
                                <ActionButton
                                  size="sm"
                                  variant="secondary"
                                  onClick={() => onUnequipSlot(item.slot)}
                                >
                                  {t.shop.unequipBtn}
                                </ActionButton>
                              ) : (
                                <ActionButton
                                  size="sm"
                                  variant="primary"
                                  onClick={() => onEquipItem(item.id)}
                                >
                                  {t.shop.equipBtn}
                                </ActionButton>
                              )}

                              {canSell ? (
                                <ActionButton
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => onSellEquipment(item.id)}
                                >
                                  {t.shop.sellBtn(sellRefund)}
                                </ActionButton>
                              ) : (
                                <span className="text-[11px] text-slate-400 px-2">
                                  {t.shop.unequipToSellHint}
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {ownedConsumables.length > 0 && (
                  <div
                    className={
                      ownedEquipmentItems.length > 0
                        ? 'pt-4 border-t border-slate-200/80 dark:border-white/[0.08]'
                        : ''
                    }
                  >
                    <div className="text-[12px] font-bold uppercase tracking-wider text-slate-500 dark:text-[var(--sys-accent-muted)] mb-2.5">
                      {t.shop.consumablesInventoryHeader}
                    </div>

                    <div className="divide-y divide-slate-200/80 dark:divide-[rgba(var(--sys-accent-rgb),0.14)]">
                      {ownedConsumables.map((item) => {
                        const owned = inventory[item.id] ?? 0;
                        const disabled = isItemUseDisabled(item.id);
                        const itemText = t.shopItems[item.id];

                        return (
                          <div
                            key={item.id}
                            className="py-3.5 first:pt-0 last:pb-0 space-y-2.5"
                          >
                            <div className="flex items-center justify-between gap-3">
                              <div className="flex items-center gap-3 min-w-0 flex-1">
                                <div className="w-10 h-10 rounded-[4px] border border-[rgba(var(--sys-accent-rgb),0.35)] bg-[rgba(var(--sys-accent-rgb),0.08)] text-[var(--sys-accent-text)] flex items-center justify-center shrink-0">
                                  {renderConsumableIcon(item.id)}
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center gap-2 min-w-0">
                                    <span className="text-[14px] font-bold text-slate-900 dark:text-white min-w-0 flex-1">
                                      <TappableName text={itemText.name} />
                                    </span>
                                    <span className="text-[12px] font-bold tabular-nums text-[var(--sys-accent-text)] shrink-0">
                                      ×{owned}
                                    </span>
                                  </div>
                                  <div className="text-[12px] text-slate-500 dark:text-slate-400">
                                    <TappableName text={itemText.summary} />
                                  </div>
                                </div>
                              </div>

                              <ActionButton
                                size="sm"
                                variant="primary"
                                disabled={disabled}
                                onClick={() => handleUseItem(item.id)}
                                className="shrink-0"
                              >
                                {itemText.useLabel}
                              </ActionButton>
                            </div>

                            {item.id === 'mana_potion' &&
                              manaTargetPickerOpen &&
                              !dailyQuest.dailyClearClaimed && (
                                <div className="p-2.5 rounded-[4px] bg-slate-50 dark:bg-[#040B1A]/90 border border-slate-300/80 dark:border-[rgba(var(--sys-accent-rgb),0.25)] space-y-1.5">
                                  <div className="text-[11px] font-semibold text-slate-600 dark:text-[var(--sys-accent-muted)]">
                                    {t.shop.manaPickerPrompt}
                                  </div>
                                  <div className="grid grid-cols-2 gap-1.5">
                                    {(Object.keys(dailyQuest.slots) as ExerciseSlot[]).map(
                                      (slotKey) => {
                                        const slot = dailyQuest.slots[slotKey];
                                        const meta = EXERCISE_CATALOG[slot.variantId];
                                        const exName =
                                          t.exercises[slot.variantId]?.name ?? meta.name;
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
                                            <div className="font-semibold leading-snug break-words">
                                              {exName}
                                            </div>
                                            <div className="text-[10px] text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                                              {alreadyReduced
                                                ? t.shop.manaAlreadyReduced
                                                : t.shop.manaCurrentTarget(
                                                    slot.targetValue.toLocaleString(),
                                                    t.common.units[meta.unit]
                                                  )}
                                            </div>
                                          </button>
                                        );
                                      }
                                    )}
                                  </div>
                                </div>
                              )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
          </SystemCard>
        </div>
      </div>
    </div>
  );
}
