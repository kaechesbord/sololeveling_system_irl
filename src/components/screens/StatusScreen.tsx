import React, { useState } from 'react';
import { Award, Check, Edit2, Flame, Shield, TrendingUp, Zap } from 'lucide-react';
import { StatKey, SystemState } from '@/src/types/system';
import {
  BASE_STAT_VALUE,
  getHunterRank,
  getNextRankThreshold,
  getStreakMultiplier,
  getXpNeededForNextLevel,
  MAX_SYSTEM_STONES,
} from '@/src/utils/systemMath';
import { buildSortedLeaderboard } from '@/src/data/mockHunters';
import { SystemCard } from '@/src/components/ui/SystemCard';
import { ActionButton } from '@/src/components/ui/ActionButton';
import { StatBar } from '@/src/components/ui/StatBar';

interface StatusScreenProps {
  state: SystemState;
  onAllocateStat: (statKey: StatKey) => void;
  onUpdateName: (name: string) => void;
}

export function StatusScreen({
  state,
  onAllocateStat,
  onUpdateName,
}: StatusScreenProps) {
  const { profile } = state;
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(profile.name);

  const rank = getHunterRank(profile.level);
  const nextRank = getNextRankThreshold(profile.level);
  const xpNeeded = getXpNeededForNextLevel(profile.level);
  const multiplier = getStreakMultiplier(profile.currentStreak, profile.stats.discipline);
  const { percentile } = buildSortedLeaderboard(profile);

  const strBonusPct = (profile.stats.strength - BASE_STAT_VALUE) * 2;
  const endBonusPct = (profile.stats.endurance - BASE_STAT_VALUE) * 2;
  const dscBonusPct = ((profile.stats.discipline - BASE_STAT_VALUE) * 0.5).toFixed(1);

  const daysTowardNextStone = profile.currentStreak % 7;

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    if (nameInput.trim()) {
      onUpdateName(nameInput);
    }
    setEditingName(false);
  };

  const statRows: {
    key: StatKey;
    code: string;
    name: string;
    value: number;
    effect: string;
    icon: React.ReactNode;
  }[] = [
    {
      key: 'strength',
      code: 'STR',
      name: 'Strength',
      value: profile.stats.strength,
      effect: `Push-up & Squat XP +${strBonusPct}%`,
      icon: <Zap size={18} strokeWidth={1.75} />,
    },
    {
      key: 'endurance',
      code: 'END',
      name: 'Endurance',
      value: profile.stats.endurance,
      effect: `Plank & Cardio XP +${endBonusPct}%`,
      icon: <TrendingUp size={18} strokeWidth={1.75} />,
    },
    {
      key: 'discipline',
      code: 'DSC',
      name: 'Discipline',
      value: profile.stats.discipline,
      effect: `Streak XP bonus +${dscBonusPct}%`,
      icon: <Shield size={18} strokeWidth={1.75} />,
    },
  ];

  return (
    <div className="space-y-4">
      {/* Hunter Identity & Rank Card */}
      <SystemCard>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="text-[12px] font-medium text-[#6B7280] dark:text-[#94A3B8]">
              Hunter Status · {profile.title}
            </div>

            {editingName ? (
              <form onSubmit={handleSaveName} className="flex items-center gap-2 mt-1.5">
                <input
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  maxLength={18}
                  autoFocus
                  className="flex-1 min-h-[38px] px-2.5 rounded-[6px] border border-[#3B82F6] bg-[#FAFAFA] dark:bg-[#0F172A] text-[16px] font-semibold text-[#1F2937] dark:text-[#F8FAFC] focus-visible:outline-none"
                />
                <ActionButton type="submit" size="sm" variant="primary">
                  <Check size={18} strokeWidth={1.75} />
                </ActionButton>
              </form>
            ) : (
              <div className="flex items-center gap-2 mt-1">
                <h1 className="text-[20px] font-bold tracking-tight text-[#1F2937] dark:text-[#F8FAFC] truncate">
                  {profile.name}
                </h1>
                <button
                  type="button"
                  onClick={() => {
                    setNameInput(profile.name);
                    setEditingName(true);
                  }}
                  aria-label="Edit hunter name"
                  className="p-1.5 rounded-[6px] text-[#6B7280] dark:text-[#94A3B8] hover:text-[#1F2937] dark:hover:text-[#F8FAFC] hover:bg-[#F3F4F6] dark:hover:bg-[#334155]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
                >
                  <Edit2 size={18} strokeWidth={1.75} className="scale-75" />
                </button>
              </div>
            )}
          </div>

          <div className="px-2.5 py-1.5 rounded-[6px] border border-[#3B82F6]/40 bg-[#3B82F6]/10 text-[#3B82F6] text-[12px] font-semibold whitespace-nowrap shrink-0 tabular-nums">
            {rank} · Lv. {profile.level}
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-[#E5E7EB] dark:border-[#334155] space-y-3">
          <StatBar
            value={profile.currentXp}
            max={xpNeeded}
            labelLeft="Level Progression"
            labelRight={`${profile.currentXp.toLocaleString()} / ${xpNeeded.toLocaleString()} XP`}
          />
          <div className="flex items-center justify-between text-[12px] text-[#6B7280] dark:text-[#94A3B8] tabular-nums">
            <span>Lifetime XP: {profile.totalXpEarned.toLocaleString()}</span>
            <span>
              {nextRank
                ? `Next Tier: ${nextRank.nextRank} at Lv. ${nextRank.targetLevel}`
                : 'Maximum Tier Reached'}
            </span>
          </div>
        </div>
      </SystemCard>

      {/* Allocatable Stat Points */}
      <SystemCard>
        <div className="flex items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-[15px] font-semibold text-[#1F2937] dark:text-[#F8FAFC]">
              Hunter Attributes
            </h2>
            <p className="text-[12px] text-[#6B7280] dark:text-[#94A3B8] mt-0.5">
              +3 Stat Points awarded on every level-up
            </p>
          </div>
          <div
            className={`px-2.5 py-1 rounded-[6px] text-[12px] font-semibold tabular-nums whitespace-nowrap shrink-0 border ${
              profile.statPointsAvailable > 0
                ? 'border-[#3B82F6]/50 bg-[#3B82F6]/10 text-[#3B82F6]'
                : 'border-[#E5E7EB] dark:border-[#334155] bg-[#FAFAFA] dark:bg-[#0F172A] text-[#6B7280] dark:text-[#94A3B8]'
            }`}
          >
            {profile.statPointsAvailable} Available
          </div>
        </div>

        <div className="divide-y divide-[#E5E7EB] dark:divide-[#334155]">
          {statRows.map((stat) => (
            <div
              key={stat.key}
              className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-[6px] border border-[#E5E7EB] dark:border-[#334155] bg-[#FAFAFA] dark:bg-[#0F172A] text-[#6B7280] dark:text-[#94A3B8] flex items-center justify-center shrink-0">
                  {stat.icon}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[12px] font-semibold text-[#3B82F6] tabular-nums">
                      {stat.code}
                    </span>
                    <span className="text-[14px] font-semibold text-[#1F2937] dark:text-[#F8FAFC]">
                      {stat.name}
                    </span>
                  </div>
                  <p className="text-[12px] text-[#6B7280] dark:text-[#94A3B8] truncate">
                    {stat.effect}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <span className="text-[18px] font-bold tabular-nums text-[#1F2937] dark:text-[#F8FAFC] w-8 text-right">
                  {stat.value}
                </span>
                <ActionButton
                  size="sm"
                  variant={profile.statPointsAvailable > 0 ? 'primary' : 'secondary'}
                  disabled={profile.statPointsAvailable <= 0}
                  onClick={() => onAllocateStat(stat.key)}
                  aria-label={`Allocate Stat Point to ${stat.name}`}
                >
                  +1
                </ActionButton>
              </div>
            </div>
          ))}
        </div>
      </SystemCard>

      {/* Streak & System Stones */}
      <SystemCard>
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-[6px] border border-[#E5E7EB] dark:border-[#334155] bg-[#FAFAFA] dark:bg-[#0F172A] text-[#3B82F6] flex items-center justify-center shrink-0">
              <Flame size={18} strokeWidth={1.75} />
            </div>
            <div>
              <h2 className="text-[15px] font-semibold text-[#1F2937] dark:text-[#F8FAFC]">
                Streak &amp; Protection
              </h2>
              <p className="text-[12px] text-[#6B7280] dark:text-[#94A3B8]">
                Active XP Multiplier: <span className="tabular-nums font-semibold">{multiplier.toFixed(2)}x</span>
              </p>
            </div>
          </div>

          <div className="text-right tabular-nums">
            <div className="text-[20px] font-bold text-[#1F2937] dark:text-[#F8FAFC]">
              {profile.currentStreak}d
            </div>
            <div className="text-[11px] text-[#6B7280] dark:text-[#94A3B8]">Current</div>
          </div>
        </div>

        <div className="pt-3.5 border-t border-[#E5E7EB] dark:border-[#334155]">
          <div className="flex items-center justify-between text-[13px] mb-2">
            <span className="font-medium text-[#1F2937] dark:text-[#F8FAFC]">
              System Stones (Streak Freeze)
            </span>
            <span className="font-semibold tabular-nums text-[#3B82F6]">
              {profile.systemStones} / {MAX_SYSTEM_STONES} Held
            </span>
          </div>
          <StatBar
            value={daysTowardNextStone}
            max={7}
            height="sm"
            labelLeft="Next Stone at 7 consecutive days"
            labelRight={`${daysTowardNextStone} / 7 days`}
          />
          <p className="text-[12px] text-[#6B7280] dark:text-[#94A3B8] mt-2.5 leading-relaxed">
            Automatically consumed if you miss a single cycle, preserving your active streak without entering the Penalty Zone.
          </p>
        </div>
      </SystemCard>

      {/* Personal Highscores */}
      <SystemCard>
        <div className="flex items-center gap-2 mb-4">
          <Award size={18} strokeWidth={1.75} className="text-[#3B82F6]" />
          <h2 className="text-[15px] font-semibold text-[#1F2937] dark:text-[#F8FAFC]">
            Personal Highscores
          </h2>
        </div>

        <div className="grid grid-cols-2 divide-x divide-y divide-[#E5E7EB] dark:divide-[#334155] border border-[#E5E7EB] dark:border-[#334155] rounded-[6px]">
          <div className="p-3.5">
            <div className="text-[12px] text-[#6B7280] dark:text-[#94A3B8]">Longest Streak</div>
            <div className="text-[18px] font-bold tabular-nums text-[#1F2937] dark:text-[#F8FAFC] mt-1">
              {profile.highscores.longestStreak} days
            </div>
          </div>
          <div className="p-3.5">
            <div className="text-[12px] text-[#6B7280] dark:text-[#94A3B8]">Peak Single-Day</div>
            <div className="text-[18px] font-bold tabular-nums text-[#1F2937] dark:text-[#F8FAFC] mt-1">
              {profile.highscores.highestSingleDayReps.toLocaleString()} reps
            </div>
          </div>
          <div className="p-3.5">
            <div className="text-[12px] text-[#6B7280] dark:text-[#94A3B8]">Lifetime Volume</div>
            <div className="text-[18px] font-bold tabular-nums text-[#1F2937] dark:text-[#F8FAFC] mt-1">
              {profile.highscores.totalLifetimeReps.toLocaleString()} reps
            </div>
          </div>
          <div className="p-3.5">
            <div className="text-[12px] text-[#6B7280] dark:text-[#94A3B8]">Rank Percentile</div>
            <div className="text-[18px] font-bold tabular-nums text-[#3B82F6] mt-1">
              Top {Math.max(1, 100 - percentile)}%
            </div>
          </div>
        </div>
      </SystemCard>
    </div>
  );
}
