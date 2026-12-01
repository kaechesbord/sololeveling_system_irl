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
  | 'superman_pulls'
  | 'glute_bridges'
  | 'prone_ytw'
  | 'towel_rows'
  | 'squats'
  | 'reverse_lunges'
  | 'situps'
  | 'calf_raises'
  | 'running'
  | 'plank';

export type ExerciseUnit = 'reps' | 'steps' | 's';

export type StatKey = 'strength' | 'endurance' | 'discipline';

export type ThemeMode = 'dark' | 'light';

export type TabId = 'quest' | 'status' | 'rankings' | 'system';

export interface ExerciseCatalogItem {
  id: ExerciseVariantId;
  slot: ExerciseSlot;
  name: string;
  muscleGroup: string;
  cue: string;
  unit: ExerciseUnit;
  baseTarget: number;
  levelIncrement: number;
  maxTarget: number;
  increments: number[];
  stepUndo: number;
}

export interface SlotProgress {
  slot: ExerciseSlot;
  variantId: ExerciseVariantId;
  completedValue: number;
  targetValue: number;
  xpAwarded: boolean;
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

export interface DailyQuestState {
  dateKey: string;
  slots: Record<ExerciseSlot, SlotProgress>;
  variantLogs?: Partial<Record<ExerciseVariantId, VariantLogEntry>>;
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
  time: string;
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
  totalLifetimeSteps: number;
  totalLifetimeCardioSeconds: number;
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
  systemStones: number;
  difficulty: DifficultyMode;
  useKneePushups: boolean;
  preferPlankOverRun: boolean;
  theme: ThemeMode;
  topInsetPx: number;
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
}
