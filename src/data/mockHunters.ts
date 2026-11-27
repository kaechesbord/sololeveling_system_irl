import { HunterProfile, LeaderboardEntry } from '@/src/types/system';
import { getHunterRank } from '@/src/utils/systemMath';

export const MOCK_HUNTERS: LeaderboardEntry[] = [
  {
    id: 'hunter-jinwoo',
    name: 'Sung J.',
    level: 84,
    rank: 'S-Rank',
    currentStreak: 142,
    totalVolume: 48200,
    isFriend: true,
    division: 'Seoul Guild',
  },
  {
    id: 'hunter-hae',
    name: 'Cha H.',
    level: 68,
    rank: 'A-Rank',
    currentStreak: 91,
    totalVolume: 36450,
    isFriend: true,
    division: 'Hunters Guild',
  },
  {
    id: 'hunter-baek',
    name: 'Baek Y.',
    level: 54,
    rank: 'A-Rank',
    currentStreak: 64,
    totalVolume: 29110,
    isFriend: false,
    division: 'White Tiger',
  },
  {
    id: 'hunter-choi',
    name: 'Choi J.',
    level: 41,
    rank: 'B-Rank',
    currentStreak: 47,
    totalVolume: 21800,
    isFriend: false,
    division: 'Hunters Guild',
  },
  {
    id: 'hunter-jinho',
    name: 'Yoo J.',
    level: 23,
    rank: 'C-Rank',
    currentStreak: 28,
    totalVolume: 11420,
    isFriend: true,
    division: 'Ahjin Guild',
  },
  {
    id: 'hunter-park',
    name: 'Park H.',
    level: 15,
    rank: 'D-Rank',
    currentStreak: 19,
    totalVolume: 6480,
    isFriend: false,
    division: 'Association',
  },
  {
    id: 'hunter-kim',
    name: 'Kim C.',
    level: 11,
    rank: 'D-Rank',
    currentStreak: 12,
    totalVolume: 4150,
    isFriend: true,
    division: 'White Tiger',
  },
  {
    id: 'hunter-han',
    name: 'Han S.',
    level: 6,
    rank: 'E-Rank',
    currentStreak: 8,
    totalVolume: 1940,
    isFriend: false,
    division: 'Association',
  },
  {
    id: 'hunter-lee',
    name: 'Lee M.',
    level: 3,
    rank: 'E-Rank',
    currentStreak: 4,
    totalVolume: 720,
    isFriend: true,
    division: 'Association',
  },
  {
    id: 'hunter-kang',
    name: 'Kang T.',
    level: 1,
    rank: 'E-Rank',
    currentStreak: 1,
    totalVolume: 110,
    isFriend: false,
    division: 'Association',
  },
];

export function buildSortedLeaderboard(profile: HunterProfile): {
  entries: LeaderboardEntry[];
  userPosition: number;
  percentile: number;
} {
  const userEntry: LeaderboardEntry = {
    id: profile.id,
    name: profile.name,
    level: profile.level,
    rank: getHunterRank(profile.level),
    currentStreak: profile.currentStreak,
    totalVolume: profile.highscores.totalLifetimeReps,
    isFriend: true,
    isCurrentUser: true,
    division: profile.title,
  };

  const merged = [
    ...MOCK_HUNTERS.map((hunter) => ({
      ...hunter,
      isFriend: profile.friendIds.includes(hunter.id),
    })),
    userEntry,
  ].sort((a, b) => {
    if (b.level !== a.level) return b.level - a.level;
    if (b.currentStreak !== a.currentStreak) return b.currentStreak - a.currentStreak;
    return b.totalVolume - a.totalVolume;
  });

  const userIndex = merged.findIndex((entry) => entry.isCurrentUser);
  const userPosition = userIndex + 1;
  const percentile = Math.max(
    1,
    Math.min(99, Math.round(((merged.length - userPosition) / Math.max(1, merged.length - 1)) * 99))
  );

  return {
    entries: merged,
    userPosition,
    percentile,
  };
}
