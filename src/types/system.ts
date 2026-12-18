export type HunterRank =
  | 'E-Rank'
  | 'D-Rank'
  | 'C-Rank'
  | 'B-Rank'
  | 'A-Rank'
  | 'S-Rank'
  | 'National Level';

export type DifficultyMode = 'beginner' | 'standard' | 'athlete';

export type ExerciseSlot = 'push' | 'pull_posterior' | 'legs_core' | 'cardio_run';

export type ExerciseVariantId =
  | 'pushups'
  | 'knee_pushups'
  | 'pike_pushups'
  | 'incline_pushups'
  | 'diamond_pushups'
  | 'decline_pushups'
  | 'superman_pulls'
  | 'glute_bridges'
  | 'prone_ytw'
  | 'towel_rows'
  | 'archer_towel_rows'
  | 'squats'
  | 'reverse_lunges'
  | 'situps'
  | 'calf_raises'
  | 'jump_squats'
  | 'bulgarian_split_squats'
  | 'v_ups'
  | 'leg_raises'
  | 'running'
  | 'jump_rope'
  | 'plank'
  | 'hollow_body_hold';

export type ExerciseUnit = 'reps' | 'steps' | 'jumps' | 's';

export type StatKey = 'strength' | 'agility' | 'vitality' | 'sense' | 'intelligence';

export type ThemeMode = 'dark' | 'light';
export type CustomThemeMode = 'system_blue' | 'shadow_monarch';
export type Language = 'en' | 'bs';

export type SystemSoundType =
  | 'quest_reminder'
  | 'urgent_warning'
  | 'rest_done'
  | 'sudden_quest'
  | 'level_up'
  | 'banner_ping'
  | 'quest_complete'
  | 'stat_levelup'
  | 'equip_gear'
  | 'pocket_rest'
  | 'pocket_resume'
  | 'pocket_milestone'
  | 'pocket_goal'
  | 'timer_tick'
  | 'secret_quest';

export type TabId = 'quest' | 'status' | 'shop' | 'system';

export type TitleId =
  | 'awakened'
  | 'wolf_slayer'
  | 'overcame_adversity'
  | 'early_awakener'
  | 'dungeon_conqueror'
  | 'shadow_monarch'
  | 'limit_breaker';

export type ShopCategoryId =
  | 'weapons'
  | 'armor_accessories'
  | 'keys_dungeons'
  | 'consumables';

export type ShopItemId =
  | 'mana_potion'
  | 'stealth_stone'
  | 'blessed_box'
  | 'dungeon_key'
  | 'elixir_of_life'
  | 'xp_potion';

export type EquipmentSlotId =
  | 'weapon'
  | 'armor'
  | 'helmet'
  | 'necklace'
  | 'earrings'
  | 'ring';

export type EquipmentId =
  | 'kasakas_venom_fang'
  | 'knight_killer'
  | 'barukas_dagger'
  | 'demon_kings_daggers'
  | 'kamishs_wrath'
  | 'high_knights_chestplate'
  | 'red_knights_helmet'
  | 'demon_kings_necklace'
  | 'demon_kings_earrings'
  | 'demon_kings_ring';

export type GateRank = 'E-Rank' | 'D-Rank' | 'C-Rank' | 'B-Rank' | 'A-Rank' | 'S-Rank';

export type InstantDungeonId = 'goblin_hideout' | 'abandoned_subway' | 'wolf_den';
export type InstantDungeonCardioMode = 'steps' | 'jumps';

export interface ActiveInstantDungeonState {
  id: InstantDungeonId;
  cardioMode: InstantDungeonCardioMode;
  squatsDone: number;
  squatsTarget: number;
  pushupsDone: number;
  pushupsTarget: number;
  plankSecondsDone: number;
  plankTargetSeconds: number;
  cardioDone: number;
  cardioTarget: number;
  startedAt: number;
}

export interface ExerciseCatalogItem {
  id: ExerciseVariantId;
  slot: ExerciseSlot;
  name: string;
  muscleGroup: string;
  cue: string;
  unit: ExerciseUnit;
  baseTarget: number;
  maxTarget: number;
  tier: 1 | 2;
  tier1Counterpart?: ExerciseVariantId;
  increments: number[];
  stepUndo: number;
}

export interface SlotProgress {
  slot: ExerciseSlot;
  variantId: ExerciseVariantId;
  completedValue: number;
  targetValue: number;
  xpAwarded: boolean;
  manaReduced?: boolean;
}

export interface PenaltyTaskProgress {
  mobilityMinutes: number;
  mobilityTarget: number;
  walkSteps: number;
  walkTargetSteps: number;
}

export interface VariantLogEntry {
  completedValue: number;
  xpAwarded: boolean;
  customTargetValue?: number;
}

export interface DailyHabitsState {
  dateKey: string;
  hydrationMet: boolean;
  sleepMet: boolean;
}

export interface HiddenQuestState {
  id: string;
  dateKey: string;
  title: string;
  exerciseName: string;
  unit: 'reps' | 'steps' | 's';
  completedValue: number;
  targetValue: number;
  xpReward: number;
  goldReward: number;
  expiresAt: number;
  status: 'active' | 'completed' | 'expired';
  increments: number[];
}

export interface BossRaidState {
  active: boolean;
  startedAt: number | null;
  expiresAt: number | null;
  pushupsDone: number;
  squatsDone: number;
  coreDone: number;
  targetTotal: number;
  claimed: boolean;
}

export interface DailyQuestState {
  dateKey: string;
  slots: Record<ExerciseSlot, SlotProgress>;
  variantLogs?: Partial<Record<ExerciseVariantId, VariantLogEntry>>;
  dailyClearClaimed: boolean;
  claimedXpAmount: number;
  claimedGoldAmount?: number;
  senseRollAttempted?: boolean;
  restRewardsClaimed?: number;
  scheduledSuddenQuestAt?: number | null;
  scheduledSuddenQuestRolled?: boolean;
}

export interface PenaltyQuestState {
  active: boolean;
  triggeredDateKey: string | null;
  previousStreak?: number;
  escalated?: boolean;
  tasks: PenaltyTaskProgress;
}

export interface ReminderSchedule {
  id: 'morning' | 'midday' | 'evening';
  label: string;
  time: string;
  enabled: boolean;
}

export interface HunterStats {
  strength: number;
  agility: number;
  vitality: number;
  sense: number;
  intelligence: number;
}

export interface FatigueShieldsState {
  current: number;
  streakCycleDays: number;
}

export interface InventoryState {
  mana_potion: number;
  stealth_stone: number;
  blessed_box: number;
  dungeon_key: number;
  elixir_of_life: number;
  xp_potion: number;
}

export interface ActiveEffectsState {
  xpBoostUntil: number | null;
  xpPotionUntil: number | null;
  stealthUntil: number | null;
  restPassDateKey: string | null;
}

export type EquippedGearState = Record<EquipmentSlotId, EquipmentId | null>;

export interface GearBonusSummary {
  stats: HunterStats;
  bossRaidDamagePct: number;
  bossRaidGoldPct: number;
  cardioXpPct: number;
  dailyQuestXpPct: number;
  globalXpPct: number;
  globalGoldPct: number;
  bonusFatigueShields: number;
  demonKingSetCount: number;
  demonKingSetActive: boolean;
}

export interface DungeonGateState {
  id: string;
  rank: GateRank;
  isRedGate: boolean;
  themeKey: 'subway' | 'frost' | 'demon_castle' | 'jeju' | 'double_dungeon' | 'red_ice';
  pushTarget: number;
  squatTarget: number;
  coreTarget: number;
  pushDone: number;
  squatDone: number;
  coreDone: number;
  xpReward: number;
  goldReward: number;
  blessedBoxChancePct: number;
  appraisalSenseReq: number;
  spawnedAt: number;
  enteredAt: number | null;
  expiresAt: number;
  status: 'discovered' | 'active' | 'completed';
}

export interface TitlesState {
  unlocked: TitleId[];
  equipped: TitleId;
}

export interface JobChangeState {
  status: 'locked' | 'available' | 'active' | 'failed' | 'completed';
  daysCompleted: number;
  lastCompletedDateKey: string | null;
}

export interface WorkoutPreset {
  id: string;
  name: string;
  variants: Record<ExerciseSlot, ExerciseVariantId>;
}

export interface Highscores {
  longestStreak: number;
  highestSingleDayReps: number;
  totalLifetimeReps: number;
  totalLifetimeSteps: number;
  totalLifetimeCardioSeconds: number;
  questsCleared: number;
  earlyClearsCount: number;
  penaltiesCleared: number;
  dungeonsCleared: number;
}

export interface HunterProfile {
  id: string;
  name: string;
  hunterClass: string;
  title: string;
  level: number;
  currentXp: number;
  totalXpEarned: number;
  gold: number;
  statPointsAvailable: number;
  stats: HunterStats;
  senseProgress: number;
  intelProgress: number;
  vitalityProgress: number;
  currentStreak: number;
  systemStones: number;
  fatigueShields: FatigueShieldsState;
  difficulty: DifficultyMode;
  useKneePushups: boolean;
  preferPlankOverRun: boolean;
  theme: ThemeMode;
  customTheme: CustomThemeMode;
  language: Language;
  masterVolume: number;
  topInsetPx: number;
  highscores: Highscores;
  reminders: ReminderSchedule[];
  friendIds: string[];
  lastClearedDateKey: string | null;
  customPresets: WorkoutPreset[];
}

export interface BlessedBoxReward {
  id: string;
  label: string;
  description: string;
  rewardType:
    | 'stat_points'
    | 'permanent_stat'
    | 'gold'
    | 'mana_potion'
    | 'xp_potion'
    | 'dungeon_key'
    | 'xp_boost';
  amountLabel: string;
}

export interface SecretQuestReveal {
  id: string;
  title: string;
  message: string;
  xpReward: number;
  goldReward: number;
  blessedBoxAdded: number;
  titleUnlockedNow: boolean;
}

export interface SystemState {
  profile: HunterProfile;
  dailyQuest: DailyQuestState;
  dailyHabits: DailyHabitsState;
  hiddenQuest: HiddenQuestState | null;
  hiddenQuestTriggeredToday: boolean;
  instantDungeonsClearedToday: number;
  activeInstantDungeon: ActiveInstantDungeonState | null;
  overlimitProgress: Partial<Record<ExerciseSlot, number>>;
  bossRaid: BossRaidState;
  activeGate: DungeonGateState | null;
  penaltyQuest: PenaltyQuestState;
  inventory: InventoryState;
  equipment: EquippedGearState;
  ownedGear: Partial<Record<EquipmentId, number>>;
  activeEffects: ActiveEffectsState;
  titles: TitlesState;
  jobChangeState: JobChangeState;
  simulatedEveningWarning: boolean;
  lastSavedAt?: number;
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  level: number;
  rank: HunterRank;
  currentStreak: number;
  totalVolume: number;
  isFriend: boolean;
  isCurrentUser?: boolean;
  division: string;
}

export interface SystemAlert {
  id: string;
  tone: 'info' | 'warning' | 'success';
  title: string;
  message: string;
  soundType?: SystemSoundType | 'none';
}
