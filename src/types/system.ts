export type HunterRank =
  | 'E-Rank'
  | 'D-Rank'
  | 'C-Rank'
  | 'B-Rank'
  | 'A-Rank'
  | 'S-Rank'
  | 'National Level';

export type DifficultyMode = 'beginner' | 'standard' | 'athlete';

export type ExerciseId = 'pushups' | 'squats' | 'situps' | 'cardio';

export type CardioMode = 'plank' | 'walk';

export type StatKey = 'strength' | 'endurance' | 'discipline';

export type ThemeMode = 'dark' | 'light';

export type TabId = 'quest' | 'status' | 'rankings' | 'system';

export interface ExerciseProgress {
  id: ExerciseId;
  completedValue: number;
  targetValue: number;
  xpAwarded: boolean;
}

export interface PenaltyTaskProgress {
  mobilityMinutes: number;
  mobilityTarget: number;
  walkKm: number;
  walkTarget: number;
}

export interface DailyQuestState {
  dateKey: string; // YYYY-MM-DD local date
  exercises: Record<ExerciseId, ExerciseProgress>;
  dailyClearClaimed: boolean;
  claimedXpAmount: number;
}

export interface PenaltyQuestState {
  active: boolean;
  triggeredDateKey: string | null;
  tasks: PenaltyTaskProgress;
}

export interface ReminderSchedule {
  id: 'morning' | 'midday' | 'evening';
  label: string;
  time: string; // HH:mm
  enabled: boolean;
}

export interface HunterStats {
  strength: number;
  endurance: number;
  discipline: number;
}

export interface Highscores {
  longestStreak: number;
  highestSingleDayReps: number;
  totalLifetimeReps: number;
  totalLifetimeCardioSeconds: number;
  totalLifetimeWalkKm: number;
  questsCleared: number;
}

export interface HunterProfile {
  id: string;
  name: string;
  title: string;
  level: number;
  currentXp: number;
  totalXpEarned: number;
  statPointsAvailable: number;
  stats: HunterStats;
  currentStreak: number;
  systemStones: number; // Max 2
  difficulty: DifficultyMode;
  useKneePushups: boolean;
  cardioMode: CardioMode;
  theme: ThemeMode;
  highscores: Highscores;
  reminders: ReminderSchedule[];
  friendIds: string[];
  lastClearedDateKey: string | null;
}

export interface SystemState {
  profile: HunterProfile;
  dailyQuest: DailyQuestState;
  penaltyQuest: PenaltyQuestState;
  simulatedEveningWarning: boolean;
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
}
