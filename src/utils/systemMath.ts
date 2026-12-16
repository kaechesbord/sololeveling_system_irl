import {
  DifficultyMode,
  ExerciseSlot,
  ExerciseVariantId,
  HunterRank,
  HunterStats,
  PenaltyQuestState,
  TitleId,
} from '@/src/types/system';
import { EXERCISE_CATALOG } from '@/src/data/exercises';
import { TITLES_BY_ID } from '@/src/data/rpgData';

export const BASE_STAT_VALUE = 10;
export const STAT_POINTS_PER_LEVEL = 2;
export const SENSE_PROGRESS_PER_STAT = 3;
export const INTEL_PROGRESS_PER_STAT = 6;
export const VITALITY_PROGRESS_PER_STAT = 6;
export const MAX_DAILY_REST_REWARDS = 3;
export const STRIDE_KM_PER_STEP = 0.00076; // ~76 cm average running/jogging stride

export function stepsToKm(steps: number): number {
  return Number((steps * STRIDE_KM_PER_STEP).toFixed(2));
}

export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getYesterdayDateKey(date: Date = new Date()): string {
  const prev = new Date(date);
  prev.setDate(prev.getDate() - 1);
  return getLocalDateKey(prev);
}

/**
 * Balanced Logarithmic/Exponential RPG XP Curve (months of progression):
 * XP_needed = Math.round(100 * Math.pow(level, 1.45))
 */
export function getXpNeededForNextLevel(level: number): number {
  return Math.round(100 * Math.pow(Math.max(1, level), 1.45));
}

export function getHunterRank(level: number): HunterRank {
  if (level >= 60) return 'National Level';
  if (level >= 35) return 'S-Rank';
  if (level >= 25) return 'A-Rank';
  if (level >= 18) return 'B-Rank';
  if (level >= 12) return 'C-Rank';
  if (level >= 6) return 'D-Rank';
  return 'E-Rank';
}

export function getNextRankThreshold(level: number): { nextRank: HunterRank; targetLevel: number } | null {
  if (level < 6) return { nextRank: 'D-Rank', targetLevel: 6 };
  if (level < 12) return { nextRank: 'C-Rank', targetLevel: 12 };
  if (level < 18) return { nextRank: 'B-Rank', targetLevel: 18 };
  if (level < 25) return { nextRank: 'A-Rank', targetLevel: 25 };
  if (level < 35) return { nextRank: 'S-Rank', targetLevel: 35 };
  if (level < 60) return { nextRank: 'National Level', targetLevel: 60 };
  return null;
}

// --- Functional Core Stat Helpers ---

/** Strength: +2% XP per 5 Strength points on upper-body/strength exercises */
export function getStrengthXpBonus(strength: number): number {
  return Math.floor(Math.max(0, strength) / 5) * 0.02;
}

/** Agility: +2% XP & Gold efficiency per 5 Agility points on running/cardio */
export function getAgilityEfficiencyBonus(agility: number): number {
  return Math.floor(Math.max(0, agility) / 5) * 0.02;
}

/** Agility: reduces default rest-timer countdowns by 1s per 5 Agility points (min 20s) */
export function getRestTimerSeconds(agility: number, baseSeconds = 60): number {
  const reduction = Math.floor(Math.max(0, agility) / 5);
  return Math.max(20, baseSeconds - reduction);
}

/** Vitality: Every 10 points grants +1 Max Fatigue Shield (starting at 1 shield at 10 VIT) */
export function getMaxFatigueShields(vitality: number): number {
  return Math.max(1, Math.floor(Math.max(10, vitality) / 10));
}

/** Sense: Higher Sense + Early Awakener title increases Hidden Quest trigger chance */
export function getHiddenQuestChance(sense: number, equippedTitle: TitleId): number {
  const baseChance = 0.18;
  const senseBonus = Math.max(0, sense - BASE_STAT_VALUE) * 0.02;
  const titleBonus = TITLES_BY_ID[equippedTitle]?.hiddenQuestBonusPct ?? 0;
  return Math.min(0.8, Number((baseChance + senseBonus + titleBonus).toFixed(3)));
}

/** Intelligence: Every 5 INT points grants +3% passive global Gold & XP multiplier */
export function getIntelligenceGlobalBonus(intelligence: number): number {
  return Math.floor(Math.max(0, intelligence) / 5) * 0.03;
}

export function getStreakMultiplier(currentStreak: number): number {
  const baseStreakBonus = Math.min(Math.max(0, currentStreak) * 0.05, 0.5);
  return Number((1 + baseStreakBonus).toFixed(3));
}

export function getDifficultyFactor(difficulty: DifficultyMode): number {
  switch (difficulty) {
    case 'beginner':
      return 0.75;
    case 'athlete':
      return 1.2;
    case 'standard':
    default:
      return 1.0;
  }
}

export function getDifficultyRewardFactor(difficulty: DifficultyMode): number {
  switch (difficulty) {
    case 'beginner':
      return 0.9;
    case 'athlete':
      return 1.1;
    case 'standard':
    default:
      return 1.0;
  }
}

/**
 * Diminishing-returns exercise scaling with hard realistic daily volume caps:
 * Early levels grow ~+2-3 reps/level, tapering toward +1/level and capping smoothly.
 */
export function getTargetForVariant(
  variantId: ExerciseVariantId,
  level: number,
  difficulty: DifficultyMode,
  options?: {
    jobChangeActive?: boolean;
    manaReduced?: boolean;
  }
): number {
  const meta = EXERCISE_CATALOG[variantId];
  const factor = getDifficultyFactor(difficulty);
  const lvlOffset = Math.max(0, level - 1);

  // Asymptotic curve: reaches ~50% of cap delta by Lv 16, ~75% by Lv 32
  const growthRatio = 1 - Math.exp(-0.044 * lvlOffset);
  const baseScaled = meta.baseTarget + (meta.maxTarget - meta.baseTarget) * growthRatio;
  let resolved = Math.min(meta.maxTarget, baseScaled * factor);

  // Job Change Quest: flat +15% escalation across all 4 consecutive days
  if (options?.jobChangeActive) {
    resolved = resolved * 1.15;
  }

  // Mana Potion: -25% single-day target reduction
  if (options?.manaReduced) {
    resolved = resolved * 0.75;
  }

  if (meta.unit === 'steps') {
    const rounded = Math.round(resolved / 250) * 250;
    const minSteps = options?.manaReduced ? 500 : 1000;
    const hardCap = options?.jobChangeActive ? Math.round(meta.maxTarget * 1.15) : meta.maxTarget;
    return Math.min(hardCap, Math.max(minSteps, rounded));
  }

  if (meta.unit === 'jumps') {
    const rounded = Math.round(resolved / 25) * 25;
    const minJumps = options?.manaReduced ? 100 : 175;
    const hardCap = options?.jobChangeActive ? Math.round(meta.maxTarget * 1.15) : meta.maxTarget;
    return Math.min(hardCap, Math.max(minJumps, rounded));
  }

  if (meta.unit === 's') {
    const rounded = Math.round(resolved / 5) * 5;
    const minSec = options?.manaReduced ? 15 : 25;
    const hardCap = options?.jobChangeActive ? Math.round(meta.maxTarget * 1.15) : meta.maxTarget;
    return Math.min(hardCap, Math.max(minSec, rounded));
  }

  const minReps = options?.manaReduced ? 5 : 8;
  const hardCap = options?.jobChangeActive ? Math.round(meta.maxTarget * 1.15) : meta.maxTarget;
  return Math.min(hardCap, Math.max(minReps, Math.round(resolved)));
}

export function isTier2Unlocked(
  variantId: ExerciseVariantId,
  level: number,
  difficulty: DifficultyMode,
  strength: number
): boolean {
  const meta = EXERCISE_CATALOG[variantId];
  if (meta.tier === 1) return true;
  if (strength >= 15) return true;
  if (meta.tier1Counterpart) {
    const tier1Meta = EXERCISE_CATALOG[meta.tier1Counterpart];
    const currentTier1Target = getTargetForVariant(meta.tier1Counterpart, level, difficulty);
    if (currentTier1Target >= tier1Meta.maxTarget) return true;
  }
  return false;
}

/**
 * Deterministic daily rotation across accessible muscle-group variants
 * (keeps Tier 1 accessible exercises in automatic rotation; Tier 2 selectable via Swap).
 */
export function getDailyVariantRotation(
  dateKey: string,
  useKneePushups: boolean,
  preferPlankOverRun: boolean,
  rotationSeed = 0
): Record<ExerciseSlot, ExerciseVariantId> {
  const parts = dateKey.split('-').map(Number);
  const dayNum = (parts[0] || 2026) * 372 + (parts[1] || 1) * 31 + (parts[2] || 1) + rotationSeed;

  const pushPool: ExerciseVariantId[] = useKneePushups
    ? ['knee_pushups', 'incline_pushups', 'knee_pushups', 'pike_pushups']
    : ['pushups', 'pike_pushups', 'pushups', 'incline_pushups'];

  const pullPool: ExerciseVariantId[] = [
    'superman_pulls',
    'glute_bridges',
    'prone_ytw',
    'towel_rows',
  ];

  const legsCorePool: ExerciseVariantId[] = [
    'squats',
    'reverse_lunges',
    'situps',
    'calf_raises',
  ];

  return {
    push: pushPool[Math.abs(dayNum) % pushPool.length],
    pull_posterior: pullPool[Math.abs(dayNum) % pullPool.length],
    legs_core: legsCorePool[Math.abs(dayNum) % legsCorePool.length],
    cardio_run: preferPlankOverRun ? 'plank' : 'running',
  };
}

export function isPenaltyEscalated(
  penaltyQuest: PenaltyQuestState,
  currentDateKey: string = getLocalDateKey()
): boolean {
  if (!penaltyQuest.active) return false;
  if (penaltyQuest.escalated) return true;
  return Boolean(
    penaltyQuest.triggeredDateKey && penaltyQuest.triggeredDateKey !== currentDateKey
  );
}

export function getPenaltyFactor(
  penaltyState: PenaltyQuestState | boolean,
  currentDateKey: string = getLocalDateKey()
): number {
  if (typeof penaltyState === 'boolean') {
    return penaltyState ? 0.5 : 1.0;
  }
  if (!penaltyState.active) return 1.0;
  return isPenaltyEscalated(penaltyState, currentDateKey) ? 0.25 : 0.5;
}

export function getSlotBaseXp(
  slot: ExerciseSlot,
  variantId: ExerciseVariantId,
  stats: HunterStats,
  difficulty: DifficultyMode,
  penaltyState: PenaltyQuestState | boolean,
  equippedTitle: TitleId = 'awakened',
  xpBoostActive = false
): number {
  const base = 10; // 4 slots * 10 = 40 XP; + 60 XP Clear Bonus = 100 XP base Daily Quest
  const meta = EXERCISE_CATALOG[variantId];
  const tier2Mult = meta.tier === 2 ? 1.25 : 1.0;

  let statBonus = 0;
  if (slot === 'push' || slot === 'pull_posterior' || slot === 'legs_core') {
    statBonus += getStrengthXpBonus(stats.strength);
  }
  if (slot === 'cardio_run') {
    statBonus += getAgilityEfficiencyBonus(stats.agility);
    if (variantId === 'jump_rope') {
      statBonus += 0.15; // +15% Agility XP bonus for high-intensity jump rope cardio
    }
  }

  const intBonus = getIntelligenceGlobalBonus(stats.intelligence);
  const titleDef = TITLES_BY_ID[equippedTitle];
  const titleXpBonus =
    (titleDef?.xpBonusPct ?? 0) + (titleDef?.strAgiXpBonusPct ?? 0);

  const diffFactor = getDifficultyRewardFactor(difficulty);
  const penaltyFactor = getPenaltyFactor(penaltyState);
  const boostFactor = xpBoostActive ? 2.0 : 1.0;

  return Math.max(
    2,
    Math.round(
      base *
        tier2Mult *
        diffFactor *
        (1 + statBonus + intBonus + titleXpBonus) *
        penaltyFactor *
        boostFactor
    )
  );
}

export function getDailyClearBonusXp(
  currentStreak: number,
  stats: HunterStats,
  difficulty: DifficultyMode,
  penaltyState: PenaltyQuestState | boolean,
  equippedTitle: TitleId = 'awakened',
  xpBoostActive = false
): number {
  const baseClear = 60; // Combined with 4 * 10 slot XP = 100 XP base Daily Quest
  const streakMult = getStreakMultiplier(currentStreak);
  const intBonus = getIntelligenceGlobalBonus(stats.intelligence);
  const titleXpBonus = TITLES_BY_ID[equippedTitle]?.xpBonusPct ?? 0;
  const diffFactor = getDifficultyRewardFactor(difficulty);
  const penaltyFactor = getPenaltyFactor(penaltyState);
  const boostFactor = xpBoostActive ? 2.0 : 1.0;

  return Math.round(
    baseClear *
      streakMult *
      diffFactor *
      (1 + intBonus + titleXpBonus) *
      penaltyFactor *
      boostFactor
  );
}

export function getDailyClearGold(
  currentStreak: number,
  stats: HunterStats,
  penaltyState: PenaltyQuestState | boolean,
  equippedTitle: TitleId = 'awakened',
  includesRunning = false
): number {
  const baseGold = 35;
  const intBonus = getIntelligenceGlobalBonus(stats.intelligence);
  const agiBonus = includesRunning ? getAgilityEfficiencyBonus(stats.agility) : 0;
  const titleGoldBonus = TITLES_BY_ID[equippedTitle]?.goldBonusPct ?? 0;
  const streakBonus = Math.min(0.25, Math.max(0, currentStreak) * 0.01);
  const penaltyFactor = getPenaltyFactor(penaltyState);

  return Math.max(
    5,
    Math.round(baseGold * (1 + intBonus + agiBonus + titleGoldBonus + streakBonus) * penaltyFactor)
  );
}

export function applyXpAndLevelUp(
  currentLevel: number,
  currentXp: number,
  xpToAdd: number
): {
  newLevel: number;
  newXp: number;
  levelsGained: number;
  statPointsGained: number;
} {
  let level = currentLevel;
  let xp = currentXp + xpToAdd;
  let levelsGained = 0;

  while (xp >= getXpNeededForNextLevel(level)) {
    xp -= getXpNeededForNextLevel(level);
    level += 1;
    levelsGained += 1;
  }

  return {
    newLevel: level,
    newXp: xp,
    levelsGained,
    statPointsGained: levelsGained * STAT_POINTS_PER_LEVEL,
  };
}

export function getCountdownToMidnight(now: Date = new Date()): {
  hours: string;
  minutes: string;
  seconds: string;
  hoursRemainingDecimal: number;
  isEveningWindow: boolean;
} {
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  const diffMs = Math.max(0, midnight.getTime() - now.getTime());
  const totalSeconds = Math.floor(diffMs / 1000);

  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;

  return {
    hours: String(hrs).padStart(2, '0'),
    minutes: String(mins).padStart(2, '0'),
    seconds: String(secs).padStart(2, '0'),
    hoursRemainingDecimal: Number((diffMs / 3600000).toFixed(1)),
    isEveningWindow: now.getHours() >= 18,
  };
}
