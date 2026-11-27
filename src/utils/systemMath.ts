import {
  CardioMode,
  DifficultyMode,
  ExerciseId,
  HunterRank,
  HunterStats,
} from '@/src/types/system';

export const BASE_STAT_VALUE = 10;
export const MAX_SYSTEM_STONES = 2;
export const STAT_POINTS_PER_LEVEL = 3;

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
 * Lvl 1 -> 2: 100 XP
 * Lvl 10 -> 11: ~4,466 XP
 * Lvl 50 -> 51: ~63,612 XP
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

/**
 * Streak multiplier: 1 + (currentStreak * 0.05), capped at 1.5x base,
 * plus subtle Discipline stat bonus (+0.005 per DSC point above baseline 10).
 */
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

/**
 * Modest, human-achievable daily target scaling:
 * Level 1 Standard starts at:
 * - 15 Push-ups (12 if Knee Push-ups)
 * - 20 Bodyweight Squats
 * - 15 Sit-ups
 * - 45s Plank OR 2.0 km Brisk Walk
 */
export function getDailyTargets(
  level: number,
  difficulty: DifficultyMode,
  useKneePushups: boolean,
  cardioMode: CardioMode
): Record<ExerciseId, number> {
  const factor = getDifficultyFactor(difficulty);
  const lvlOffset = Math.max(0, level - 1);

  const rawPushups = 15 + Math.floor(lvlOffset * 1.2);
  const pushupBase = useKneePushups ? Math.max(10, Math.round(rawPushups * 0.85)) : rawPushups;
  const pushups = Math.min(100, Math.max(8, Math.round(pushupBase * factor)));

  const squats = Math.min(120, Math.max(12, Math.round((20 + Math.floor(lvlOffset * 1.5)) * factor)));
  const situps = Math.min(100, Math.max(10, Math.round((15 + Math.floor(lvlOffset * 1.2)) * factor)));

  let cardio: number;
  if (cardioMode === 'plank') {
    const rawSeconds = 45 + Math.floor(lvlOffset * 2.5);
    // Round to nearest 5 seconds, capped at 180s
    cardio = Math.min(180, Math.max(25, Math.round((rawSeconds * factor) / 5) * 5));
  } else {
    const rawKm = 2.0 + Math.min(3.0, lvlOffset * 0.05);
    // Round to nearest 0.5 km
    cardio = Math.min(6.0, Math.max(1.0, Math.round(rawKm * factor * 2) / 2));
  }

  return {
    pushups,
    squats,
    situps,
    cardio,
  };
}

export function getExerciseBaseXp(
  exerciseId: ExerciseId,
  stats: HunterStats,
  difficulty: DifficultyMode,
  penaltyActive: boolean
): number {
  const base = 15;
  const diffFactor = getDifficultyFactor(difficulty);

  let statBonus = 0;
  if (exerciseId === 'pushups' || exerciseId === 'squats') {
    statBonus = Math.max(0, stats.strength - BASE_STAT_VALUE) * 0.02;
  } else if (exerciseId === 'cardio') {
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
  // Base scales modestly with level so higher-level hunters remain challenged without rapid inflation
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
