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
  stepsToKm,
} from '@/src/utils/systemMath';
import { buildSortedLeaderboard } from '@/src/data/mockHunters';
import { SystemCard } from '@/src/components/ui/SystemCard';
import { SystemWindowHeader } from '@/src/components/ui/SystemWindowHeader';
import { ActionButton } from '@/src/components/ui/ActionButton';
import { StatBar } from '@/src/components/ui/StatBar';
import { ProgressRing } from '@/src/components/ui/ProgressRing';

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
      effect: `Push & Pull XP +${strBonusPct}%`,
      icon: <Zap size={18} strokeWidth={1.75} />,
    },
    {
      key: 'endurance',
      code: 'END',
      name: 'Endurance',
      value: profile.stats.endurance,
      effect: `Running & Cardio XP +${endBonusPct}%`,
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
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
      {/* Hunter Identity & Rank Card */}
      <SystemCard tone="hero">
        <SystemWindowHeader title="STATUS" />

        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0 flex-1">
            <ProgressRing value={profile.currentXp} max={xpNeeded} size={76} strokeWidth={6}>
              <span className="text-[11px] font-medium text-slate-500 dark:text-[#93C5FD]">
                Lv.
              </span>
              <span className="text-[18px] font-bold tabular-nums text-slate-900 dark:text-[#E0F2FE] leading-none">
                {profile.level}
              </span>
            </ProgressRing>

            <div className="min-w-0 flex-1">
              <div className="text-[12px] font-medium text-slate-500 dark:text-[#93C5FD]">
                {rank} · {profile.title}
              </div>

              {editingName ? (
                <form onSubmit={handleSaveName} className="flex items-center gap-2 mt-1.5">
                  <input
                    type="text"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    maxLength={18}
                    autoFocus
                    className="flex-1 min-h-[38px] px-2.5 rounded-[4px] border border-[#38BDF8] bg-slate-50 dark:bg-[#040B1A] text-[15px] font-semibold text-slate-900 dark:text-white focus-visible:outline-none"
                  />
                  <ActionButton type="submit" size="sm" variant="primary">
                    <Check size={16} strokeWidth={1.75} />
                  </ActionButton>
                </form>
              ) : (
                <div className="flex items-center gap-1.5 mt-0.5">
                  <h1 className="text-[22px] font-bold tracking-tight text-slate-900 dark:text-[#F0F7FF] dark:system-text-glow truncate">
                    {profile.name}
                  </h1>
                  <button
                    type="button"
                    onClick={() => {
                      setNameInput(profile.name);
                      setEditingName(true);
                    }}
                    aria-label="Edit hunter name"
                    className="p-1.5 rounded-[4px] text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#38BDF8]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
                  >
                    <Edit2 size={15} strokeWidth={1.75} />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-slate-200/80 dark:border-[#38BDF8]/15 space-y-2.5">
          <StatBar
            value={profile.currentXp}
            max={xpNeeded}
            labelLeft="Level Progression"
            labelRight={`${profile.currentXp.toLocaleString()} / ${xpNeeded.toLocaleString()} XP`}
          />
          <div className="flex items-center justify-between text-[12px] text-slate-500 dark:text-[#93C5FD] tabular-nums">
            <span>Lifetime XP: {profile.totalXpEarned.toLocaleString()}</span>
            <span>
              {nextRank
                ? `Next Tier: ${nextRank.nextRank} at Lv. ${nextRank.targetLevel}`
                : 'Maximum Tier Reached'}
            </span>
          </div>
        </div>
      </SystemCard>

      {/* Streak & System Stones */}
      <SystemCard>
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#1B263B] text-[#3B82F6] flex items-center justify-center shrink-0">
              <Flame size={18} strokeWidth={1.75} />
            </div>
            <div>
              <h2 className="text-[16px] font-bold text-slate-900 dark:text-white">
                Streak &amp; Protection
              </h2>
              <p className="text-[12px] text-slate-500 dark:text-slate-400">
                Active XP Multiplier:{' '}
                <span className="tabular-nums font-semibold text-slate-900 dark:text-white">
                  {multiplier.toFixed(2)}x
                </span>
              </p>
            </div>
          </div>

          <div className="text-right tabular-nums">
            <div className="text-[22px] font-bold text-slate-900 dark:text-white leading-none">
              {profile.currentStreak}d
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">Current</div>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-200/80 dark:border-white/[0.06]">
          <div className="flex items-center justify-between text-[13px] mb-2">
            <span className="font-semibold text-slate-900 dark:text-white">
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
          <p className="text-[12px] text-slate-500 dark:text-slate-400 mt-2.5 leading-relaxed">
            Automatically consumed if you miss a single cycle, preserving your streak without entering the Penalty Zone.
          </p>
        </div>
      </SystemCard>

      {/* Allocatable Stat Points */}
      <SystemCard>
        <div className="flex items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-[16px] font-bold text-slate-900 dark:text-white">
              Hunter Attributes
            </h2>
            <p className="text-[12px] text-slate-500 dark:text-slate-400 mt-0.5">
              +3 Stat Points awarded on every level-up
            </p>
          </div>
          <div
            className={`px-3 py-1.5 rounded-xl text-[12px] font-semibold tabular-nums whitespace-nowrap shrink-0 border ${
              profile.statPointsAvailable > 0
                ? 'border-[#3B82F6]/50 bg-[#3B82F6]/10 text-[#3B82F6]'
                : 'border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0B101B] text-slate-500 dark:text-slate-400'
            }`}
          >
            {profile.statPointsAvailable} Available
          </div>
        </div>

        <div className="divide-y divide-slate-200/80 dark:divide-white/[0.06]">
          {statRows.map((stat) => (
            <div
              key={stat.key}
              className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#1B263B] text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0">
                  {stat.icon}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[12px] font-bold text-[#3B82F6] tabular-nums">
                      {stat.code}
                    </span>
                    <span className="text-[14px] font-semibold text-slate-900 dark:text-white">
                      {stat.name}
                    </span>
                  </div>
                  <p className="text-[12px] text-slate-500 dark:text-slate-400 truncate">
                    {stat.effect}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <span className="text-[18px] font-bold tabular-nums text-slate-900 dark:text-white w-8 text-right">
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

      {/* Personal Highscores */}
      <SystemCard>
        <div className="flex items-center gap-2 mb-4">
          <Award size={18} strokeWidth={1.75} className="text-[#2563EB] dark:text-[#38BDF8]" />
          <h2 className="text-[16px] font-bold text-slate-900 dark:text-[#F0F7FF]">
            Personal Highscores
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="p-3.5 rounded-[4px] bg-slate-50 dark:bg-[#040B1A]/85 border border-slate-300/80 dark:border-[#38BDF8]/20">
            <div className="text-[12px] text-slate-500 dark:text-[#93C5FD]">Longest Streak</div>
            <div className="text-[18px] font-bold tabular-nums text-slate-900 dark:text-[#E0F2FE] mt-1">
              {profile.highscores.longestStreak} days
            </div>
          </div>
          <div className="p-3.5 rounded-[4px] bg-slate-50 dark:bg-[#040B1A]/85 border border-slate-300/80 dark:border-[#38BDF8]/20">
            <div className="text-[12px] text-slate-500 dark:text-[#93C5FD]">Peak Single-Day</div>
            <div className="text-[18px] font-bold tabular-nums text-slate-900 dark:text-[#E0F2FE] mt-1">
              {profile.highscores.highestSingleDayReps.toLocaleString()} reps
            </div>
          </div>
          <div className="p-3.5 rounded-[4px] bg-slate-50 dark:bg-[#040B1A]/85 border border-slate-300/80 dark:border-[#38BDF8]/20">
            <div className="text-[12px] text-slate-500 dark:text-[#93C5FD]">Lifetime Volume</div>
            <div className="text-[18px] font-bold tabular-nums text-slate-900 dark:text-[#E0F2FE] mt-1">
              {profile.highscores.totalLifetimeReps.toLocaleString()} reps
            </div>
          </div>
          <div className="p-3.5 rounded-[4px] bg-slate-50 dark:bg-[#040B1A]/85 border border-slate-300/80 dark:border-[#38BDF8]/20">
            <div className="text-[12px] text-slate-500 dark:text-[#93C5FD]">Running Distance</div>
            <div className="text-[18px] font-bold tabular-nums text-slate-900 dark:text-[#E0F2FE] mt-1">
              {stepsToKm(profile.highscores.totalLifetimeSteps).toFixed(2)} km
            </div>
          </div>
          <div className="col-span-2 p-3.5 rounded-[4px] bg-slate-50 dark:bg-[#040B1A]/85 border border-slate-300/80 dark:border-[#38BDF8]/20 flex items-center justify-between">
            <div>
              <div className="text-[12px] text-slate-500 dark:text-[#93C5FD]">Lifetime Steps</div>
              <div className="text-[16px] font-bold tabular-nums text-slate-900 dark:text-[#E0F2FE] mt-0.5">
                {profile.highscores.totalLifetimeSteps.toLocaleString()} steps
              </div>
            </div>
            <div className="text-right">
              <div className="text-[12px] text-slate-500 dark:text-[#93C5FD]">Association Tier</div>
              <div className="text-[16px] font-bold tabular-nums text-[#2563EB] dark:text-[#38BDF8] mt-0.5">
                Top {Math.max(1, 100 - percentile)}%
              </div>
            </div>
          </div>
        </div>
      </SystemCard>
    </div>
  );
}
