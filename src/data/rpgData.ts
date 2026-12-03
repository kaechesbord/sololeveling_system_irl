import { HiddenQuestState, ShopItemId, TitleId } from '@/src/types/system';

export interface ShopItemDefinition {
  id: ShopItemId;
  name: string;
  cost: number;
  minLevel: number;
  summary: string;
  effectDetail: string;
  useLabel: string;
}

export const SHOP_ITEMS: ShopItemDefinition[] = [
  {
    id: 'mana_potion',
    name: 'Mana Potion',
    cost: 120,
    minLevel: 1,
    summary: 'Reduces one daily exercise target by 25%.',
    effectDetail: 'Single-use potion for low-energy recovery days. Select any active slot in Inventory.',
    useLabel: 'Apply to Slot',
  },
  {
    id: 'stealth_stone',
    name: 'Stealth Stone',
    cost: 200,
    minLevel: 1,
    summary: 'Pauses reminders & penalty timers for 24h.',
    effectDetail: 'Shields you from midnight rollover penalties and silences quest notifications for 24 hours.',
    useLabel: 'Activate (24h)',
  },
  {
    id: 'blessed_box',
    name: 'Random Blessed Box',
    cost: 250,
    minLevel: 1,
    summary: 'Grants a random System blessing.',
    effectDetail: 'Awards +2 Stat Points, +150 Gold, 1x Mana Potion, or a 24h 2x XP Boost. Also gifted every 7-day streak.',
    useLabel: 'Open Box',
  },
  {
    id: 'dungeon_key',
    name: 'Key to the Instant Dungeon',
    cost: 300,
    minLevel: 10,
    summary: 'Unlocks an optional 24h Boss Raid.',
    effectDetail: 'Opens a 260-rep high-volume endurance raid paying 3x XP (300 XP), 150 Gold, and the Dungeon Conqueror title.',
    useLabel: 'Enter Dungeon',
  },
  {
    id: 'elixir_of_life',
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
