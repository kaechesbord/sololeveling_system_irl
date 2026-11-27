import {
  DifficultyMode,
  ExerciseSlot,
  ExerciseVariantId,
  HunterRank,
  HunterStats,
} from '@/src/types/system';
import { EXERCISE_CATALOG } from '@/src/data/exercises';

export const BASE_STAT_VALUE = 10;
export const MAX_SYSTEM_STONES = 2;
export const STAT_POINTS_PER_LEVEL = 3;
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
 * Balanced RPG XP Curve:
 * XP_needed = Math.floor(100 * Math.pow(currentLevel, 1.65))
 */
export function getXpNeededForNextLevel(level: number): number {
  return Math.floor(100 * Math.pow(Math.max(1, level), 1.65));
}

export function getHunterRank(level: number): HunterRank {
  if (level >= 100) return 'National Level';
  if (level >= 75) return 'S-Rank';
  if (level >= 50) return 'A-Rank';
  if (level >= 35) return 'B-Rank';
  if (level >= 20) return 'C-Rank';
  if (level >= 10) return 'D-Rank';
  return 'E-Rank';
}

export function getNextRankThreshold(level: number): { nextRank: HunterRank; targetLevel: number } | null {
  if (level < 10) return { nextRank: 'D-Rank', targetLevel: 10 };
  if (level < 20) return { nextRank: 'C-Rank', targetLevel: 20 };
  if (level < 35) return { nextRank: 'B-Rank', targetLevel: 35 };
  if (level < 50) return { nextRank: 'A-Rank', targetLevel: 50 };
  if (level < 75) return { nextRank: 'S-Rank', targetLevel: 75 };
  if (level < 100) return { nextRank: 'National Level', targetLevel: 100 };
  return null;
}

export function getStreakMultiplier(currentStreak: number, disciplineStat: number): number {
  const baseStreakBonus = Math.min(Math.max(0, currentStreak) * 0.05, 0.5);
  const disciplineBonus = Math.max(0, disciplineStat - BASE_STAT_VALUE) * 0.005;
  return Number((1 + baseStreakBonus + disciplineBonus).toFixed(3));
}

export function getDifficultyFactor(difficulty: DifficultyMode): number {
  switch (difficulty) {
    case 'beginner':
      return 0.75;
    case 'athlete':
      return 1.35;
    case 'standard':
    default:
      return 1.0;
  }
}

export function getTargetForVariant(
  variantId: ExerciseVariantId,
  level: number,
  difficulty: DifficultyMode
): number {
  const meta = EXERCISE_CATALOG[variantId];
  const factor = getDifficultyFactor(difficulty);
  const lvlOffset = Math.max(0, level - 1);
  const raw = meta.baseTarget + Math.floor(lvlOffset * meta.levelIncrement);
  const scaled = raw * factor;

  if (meta.unit === 'steps') {
    const rounded = Math.round(scaled / 250) * 250;
    return Math.min(meta.maxTarget, Math.max(1000, rounded));
  }
  if (meta.unit === 's') {
    const rounded = Math.round(scaled / 5) * 5;
    return Math.min(meta.maxTarget, Math.max(25, rounded));
  }
  return Math.min(meta.maxTarget, Math.max(6, Math.round(scaled)));
}

/**
 * Deterministic daily rotation across accessible muscle-group variants
 * so every day hits Push + Pull/Posterior + Legs/Core + Running with fresh variety.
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

export function getSlotBaseXp(
  slot: ExerciseSlot,
  stats: HunterStats,
  difficulty: DifficultyMode,
  penaltyActive: boolean
): number {
  const base = 15;
  const diffFactor = getDifficultyFactor(difficulty);

  let statBonus = 0;
  if (slot === 'push' || slot === 'pull_posterior') {
    statBonus = Math.max(0, stats.strength - BASE_STAT_VALUE) * 0.02;
  } else if (slot === 'cardio_run') {
    statBonus = Math.max(0, stats.endurance - BASE_STAT_VALUE) * 0.02;
  } else {
    statBonus = Math.max(0, stats.discipline - BASE_STAT_VALUE) * 0.015;
  }

  const penaltyFactor = penaltyActive ? 0.5 : 1.0;
  return Math.max(5, Math.round(base * diffFactor * (1 + statBonus) * penaltyFactor));
}

export function getDailyClearBonusXp(
  level: number,
  currentStreak: number,
  stats: HunterStats,
  difficulty: DifficultyMode,
  penaltyActive: boolean
): number {
  const baseClear = 50 + Math.floor((level - 1) * 18);
  const multiplier = getStreakMultiplier(currentStreak, stats.discipline);
  const diffFactor = getDifficultyFactor(difficulty);
  const penaltyFactor = penaltyActive ? 0.5 : 1.0;

  return Math.round(baseClear * multiplier * diffFactor * penaltyFactor);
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
