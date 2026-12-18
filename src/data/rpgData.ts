import {
  EquipmentId,
  EquipmentSlotId,
  GateRank,
  HiddenQuestState,
  HunterStats,
  InstantDungeonId,
  ShopCategoryId,
  ShopItemId,
  TitleId,
} from '@/src/types/system';

export const INSTANT_DUNGEON_FULL_REWARD_CAP = 2;

export interface InstantDungeonDefinition {
  id: InstantDungeonId;
  rank: GateRank;
  squatsTarget: number;
  pushupsTarget: number;
  plankTargetSeconds: number;
  cardioStepsTarget: number;
  cardioJumpsTarget: number;
  fullXp: number;
  fullGold: number;
  cappedXp: number;
  cappedGold: number;
}

export const INSTANT_DUNGEON_CATALOG: InstantDungeonDefinition[] = [
  {
    id: 'goblin_hideout',
    rank: 'E-Rank',
    squatsTarget: 20,
    pushupsTarget: 15,
    plankTargetSeconds: 30,
    cardioStepsTarget: 0,
    cardioJumpsTarget: 0,
    fullXp: 35,
    fullGold: 30,
    cappedXp: 8,
    cappedGold: 15,
  },
  {
    id: 'abandoned_subway',
    rank: 'D-Rank',
    squatsTarget: 0,
    pushupsTarget: 0,
    plankTargetSeconds: 0,
    cardioStepsTarget: 1000,
    cardioJumpsTarget: 500,
    fullXp: 50,
    fullGold: 45,
    cappedXp: 12,
    cappedGold: 22,
  },
  {
    id: 'wolf_den',
    rank: 'C-Rank',
    squatsTarget: 40,
    pushupsTarget: 30,
    plankTargetSeconds: 60,
    cardioStepsTarget: 0,
    cardioJumpsTarget: 0,
    fullXp: 75,
    fullGold: 65,
    cappedXp: 18,
    cappedGold: 32,
  },
];

export const INSTANT_DUNGEON_BY_ID: Record<InstantDungeonId, InstantDungeonDefinition> =
  INSTANT_DUNGEON_CATALOG.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<InstantDungeonId, InstantDungeonDefinition>
  );

export interface ShopItemDefinition {
  id: ShopItemId;
  category: Extract<ShopCategoryId, 'keys_dungeons' | 'consumables'>;
  name: string;
  cost: number;
  minLevel: number;
  summary: string;
  effectDetail: string;
  useLabel: string;
}

export interface EquipmentDefinition {
  id: EquipmentId;
  category: Extract<ShopCategoryId, 'weapons' | 'armor_accessories'>;
  slot: EquipmentSlotId;
  rankLabel: GateRank | 'Mythic';
  minLevel: number;
  cost: number;
  setId?: 'demon_king';
  stats: Partial<HunterStats>;
  bossRaidDamagePct?: number;
  bossRaidGoldPct?: number;
  cardioXpPct?: number;
  dailyQuestXpPct?: number;
  globalXpPct?: number;
  bonusFatigueShields?: number;
}

export const EQUIPMENT_CATALOG: EquipmentDefinition[] = [
  // Weapons (1 active weapon slot)
  {
    id: 'kasakas_venom_fang',
    category: 'weapons',
    slot: 'weapon',
    rankLabel: 'C-Rank',
    minLevel: 10,
    cost: 420,
    stats: { strength: 5, agility: 5 },
    bossRaidDamagePct: 0.05,
  },
  {
    id: 'knight_killer',
    category: 'weapons',
    slot: 'weapon',
    rankLabel: 'B-Rank',
    minLevel: 20,
    cost: 900,
    stats: { strength: 10, agility: 8 },
    bossRaidGoldPct: 0.1,
  },
  {
    id: 'barukas_dagger',
    category: 'weapons',
    slot: 'weapon',
    rankLabel: 'A-Rank',
    minLevel: 35,
    cost: 1650,
    stats: { strength: 15, agility: 15 },
    cardioXpPct: 0.1,
  },
  {
    id: 'demon_kings_daggers',
    category: 'weapons',
    slot: 'weapon',
    rankLabel: 'S-Rank',
    minLevel: 50,
    cost: 3200,
    stats: { strength: 25, agility: 20 },
    dailyQuestXpPct: 0.15,
  },
  {
    id: 'kamishs_wrath',
    category: 'weapons',
    slot: 'weapon',
    rankLabel: 'Mythic',
    minLevel: 65,
    cost: 5500,
    stats: { strength: 40, agility: 35 },
    bossRaidDamagePct: 0.25,
    dailyQuestXpPct: 0.15,
    globalXpPct: 0.15,
  },
  // Armor & Accessories
  {
    id: 'high_knights_chestplate',
    category: 'armor_accessories',
    slot: 'armor',
    rankLabel: 'B-Rank',
    minLevel: 20,
    cost: 780,
    stats: { vitality: 10 },
    bonusFatigueShields: 1,
  },
  {
    id: 'red_knights_helmet',
    category: 'armor_accessories',
    slot: 'helmet',
    rankLabel: 'A-Rank',
    minLevel: 30,
    cost: 1350,
    stats: { vitality: 12, sense: 8 },
    globalXpPct: 0.05,
  },
  {
    id: 'demon_kings_necklace',
    category: 'armor_accessories',
    slot: 'necklace',
    rankLabel: 'S-Rank',
    minLevel: 50,
    cost: 2200,
    setId: 'demon_king',
    stats: { strength: 10, agility: 10, vitality: 10, sense: 10, intelligence: 10 },
  },
  {
    id: 'demon_kings_earrings',
    category: 'armor_accessories',
    slot: 'earrings',
    rankLabel: 'S-Rank',
    minLevel: 50,
    cost: 2200,
    setId: 'demon_king',
    stats: { strength: 10, agility: 10, vitality: 10, sense: 10, intelligence: 10 },
  },
  {
    id: 'demon_kings_ring',
    category: 'armor_accessories',
    slot: 'ring',
    rankLabel: 'S-Rank',
    minLevel: 50,
    cost: 2200,
    setId: 'demon_king',
    stats: { strength: 10, agility: 10, vitality: 10, sense: 10, intelligence: 10 },
  },
];

export const EQUIPMENT_BY_ID: Record<EquipmentId, EquipmentDefinition> = EQUIPMENT_CATALOG.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<EquipmentId, EquipmentDefinition>
);

export const SHOP_ITEMS: ShopItemDefinition[] = [
  {
    id: 'dungeon_key',
    category: 'keys_dungeons',
    name: 'Instance Dungeon Key',
    cost: 300,
    minLevel: 1,
    summary: 'Immediately spawns a random Dungeon Gate encounter.',
    effectDetail: 'Forces a random Gate (E to S-Rank / Red Gate) to appear on your Quest tab for extra XP, Gold & Blessed Box drops.',
    useLabel: 'Open Gate',
  },
  {
    id: 'xp_potion',
    category: 'consumables',
    name: 'XP Potion (24h)',
    cost: 220,
    minLevel: 1,
    summary: 'Grants +25% bonus XP on all logged exercises & quests for 24h.',
    effectDetail: 'Activate in Inventory to gain +25% XP across workouts, daily clears, habits, and Gates for 24 hours.',
    useLabel: 'Drink (24h)',
  },
  {
    id: 'mana_potion',
    category: 'consumables',
    name: 'Mana Potion',
    cost: 120,
    minLevel: 1,
    summary: 'Reduces one daily exercise target by 25%.',
    effectDetail: 'Single-use potion for low-energy recovery days. Select any active slot in Inventory.',
    useLabel: 'Apply to Slot',
  },
  {
    id: 'stealth_stone',
    category: 'consumables',
    name: 'Stealth Stone',
    cost: 200,
    minLevel: 1,
    summary: 'Pauses reminders & penalty timers for 24h.',
    effectDetail: 'Shields you from midnight rollover penalties and silences quest notifications for 24 hours.',
    useLabel: 'Activate (24h)',
  },
  {
    id: 'blessed_box',
    category: 'consumables',
    name: 'Random Loot Box (Blessed)',
    cost: 250,
    minLevel: 1,
    summary: 'Grants random Gold, +1 permanent stat boost, Stat Points, or a free consumable.',
    effectDetail: 'Awards +150–250 Gold, +1 permanent random Stat, +2 Stat Points, or a free XP/Mana Potion or Dungeon Key.',
    useLabel: 'Open Box',
  },
  {
    id: 'elixir_of_life',
    category: 'consumables',
    name: 'Elixir of Life (Fragment)',
    cost: 450,
    minLevel: 1,
    summary: 'Grants 1 excused Recovery Rest Pass.',
    effectDetail: 'Marks today as an excused recovery day—preserving your streak and blocking Penalty Zone without completing reps.',
    useLabel: 'Use Rest Pass',
  },
];

export interface TitleDefinition {
  id: TitleId;
  name: string;
  requirement: string;
  passiveLabel: string;
  xpBonusPct: number;
  goldBonusPct: number;
  hiddenQuestBonusPct: number;
  strAgiXpBonusPct: number;
}

export const TITLES_CATALOG: TitleDefinition[] = [
  {
    id: 'awakened',
    name: 'Awakened',
    requirement: 'Unlocked upon System initialization',
    passiveLabel: 'Baseline Hunter status (no bonus)',
    xpBonusPct: 0,
    goldBonusPct: 0,
    hiddenQuestBonusPct: 0,
    strAgiXpBonusPct: 0,
  },
  {
    id: 'wolf_slayer',
    name: 'Wolf Slayer',
    requirement: 'Reach a 7-day streak',
    passiveLabel: '+5% XP on all exercises',
    xpBonusPct: 0.05,
    goldBonusPct: 0,
    hiddenQuestBonusPct: 0,
    strAgiXpBonusPct: 0,
  },
  {
    id: 'overcame_adversity',
    name: 'One Who Overcame Adversity',
    requirement: 'Clear a Penalty Zone recovery quest',
    passiveLabel: '+10% Gold earned from all quests',
    xpBonusPct: 0,
    goldBonusPct: 0.1,
    hiddenQuestBonusPct: 0,
    strAgiXpBonusPct: 0,
  },
  {
    id: 'early_awakener',
    name: 'Early Awakener',
    requirement: 'Clear Daily Quests before 10:00 AM (5 times)',
    passiveLabel: '+10% Hidden Quest trigger rate',
    xpBonusPct: 0,
    goldBonusPct: 0,
    hiddenQuestBonusPct: 0.1,
    strAgiXpBonusPct: 0,
  },
  {
    id: 'dungeon_conqueror',
    name: 'Dungeon Conqueror',
    requirement: 'Complete an Instant Dungeon Boss Raid',
    passiveLabel: '+10% Strength & Agility XP',
    xpBonusPct: 0,
    goldBonusPct: 0,
    hiddenQuestBonusPct: 0,
    strAgiXpBonusPct: 0.1,
  },
  {
    id: 'shadow_monarch',
    name: 'Shadow Monarch',
    requirement: 'Reach Level 20 & complete the Job Change Quest',
    passiveLabel: '+15% All XP & Gold · Unlocks Violet Theme',
    xpBonusPct: 0.15,
    goldBonusPct: 0.15,
    hiddenQuestBonusPct: 0,
    strAgiXpBonusPct: 0,
  },
  {
    id: 'limit_breaker',
    name: 'One Who Breaks Their Limits',
    requirement: 'Complete a hidden Secret Quest',
    passiveLabel: '+5% XP from all workouts',
    xpBonusPct: 0.05,
    goldBonusPct: 0,
    hiddenQuestBonusPct: 0,
    strAgiXpBonusPct: 0,
  },
];

export const TITLES_BY_ID: Record<TitleId, TitleDefinition> = TITLES_CATALOG.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<TitleId, TitleDefinition>
);

export const HIDDEN_QUEST_TEMPLATES: Omit<
  HiddenQuestState,
  'id' | 'dateKey' | 'completedValue' | 'expiresAt' | 'status'
>[] = [
  {
    title: 'Sudden Quest: Burst Squats',
    exerciseName: 'Bodyweight Squats',
    unit: 'reps',
    targetValue: 30,
    xpReward: 25,
    goldReward: 20,
    increments: [5, 10, 15],
  },
  {
    title: 'Sudden Quest: Rapid Push-ups',
    exerciseName: 'Push-ups',
    unit: 'reps',
    targetValue: 20,
    xpReward: 25,
    goldReward: 20,
    increments: [5, 10, 20],
  },
  {
    title: 'Sudden Quest: Core Brace',
    exerciseName: 'Plank Hold',
    unit: 's',
    targetValue: 45,
    xpReward: 25,
    goldReward: 20,
    increments: [10, 15, 20],
  },
  {
    title: 'Sudden Quest: Sprint Pace',
    exerciseName: 'Brisk Steps',
    unit: 'steps',
    targetValue: 400,
    xpReward: 25,
    goldReward: 20,
    increments: [100, 200, 400],
  },
];
