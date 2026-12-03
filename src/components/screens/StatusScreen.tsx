import React, { useState } from 'react';
import {
  Award,
  Brain,
  Check,
  Coins,
  Crown,
  Edit2,
  Eye,
  Flame,
  Heart,
  Lock,
  Shield,
  TrendingUp,
  Zap,
} from 'lucide-react';
import { StatKey, SystemState, TitleId } from '@/src/types/system';
import {
  getAgilityEfficiencyBonus,
  getHiddenQuestChance,
  getHunterRank,
  getIntelligenceGlobalBonus,
  getMaxFatigueShields,
  getNextRankThreshold,
  getRestTimerSeconds,
  getStreakMultiplier,
  getStrengthXpBonus,
  getXpNeededForNextLevel,
  INTEL_PROGRESS_PER_STAT,
  SENSE_PROGRESS_PER_STAT,
  STAT_POINTS_PER_LEVEL,
  stepsToKm,
} from '@/src/utils/systemMath';
import { TITLES_CATALOG } from '@/src/data/rpgData';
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
  onEquipTitle: (titleId: TitleId) => void;
}

export function StatusScreen({
  state,
  onAllocateStat,
  onUpdateName,
  onEquipTitle,
}: StatusScreenProps) {
  const { profile, titles, jobChangeState } = state;
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(profile.name);

  const rank = getHunterRank(profile.level);
  const nextRank = getNextRankThreshold(profile.level);
  const xpNeeded = getXpNeededForNextLevel(profile.level);
  const multiplier = getStreakMultiplier(profile.currentStreak);
  const { percentile } = buildSortedLeaderboard(profile);

  const maxShields = getMaxFatigueShields(profile.stats.vitality);
  const strBonusPct = Math.round(getStrengthXpBonus(profile.stats.strength) * 100);
  const agiBonusPct = Math.round(getAgilityEfficiencyBonus(profile.stats.agility) * 100);
  const restSecs = getRestTimerSeconds(profile.stats.agility, 60);
  const hiddenQuestPct = Math.round(
    getHiddenQuestChance(profile.stats.sense, titles.equipped) * 100
  );
  const intGlobalPct = Math.round(
    getIntelligenceGlobalBonus(profile.stats.intelligence) * 100
  );

  const daysTowardNextShield = profile.fatigueShields.streakCycleDays;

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
      effect: `Strength XP +${strBonusPct}% · ${
        profile.stats.strength >= 15
          ? 'Tier 2 Variations Unlocked (+25% XP)'
          : 'Unlocks Tier 2 at 15 STR'
      }`,
      icon: <Zap size={18} strokeWidth={1.75} />,
    },
    {
      key: 'agility',
      code: 'AGI',
      name: 'Agility',
      value: profile.stats.agility,
      effect: `Run/Cardio XP & Gold +${agiBonusPct}% · Rest Timer ${restSecs}s`,
      icon: <TrendingUp size={18} strokeWidth={1.75} />,
    },
    {
      key: 'vitality',
      code: 'VIT',
      name: 'Vitality',
      value: profile.stats.vitality,
      effect: `Max Fatigue Shields: ${maxShields} (+1 per 10 VIT)`,
      icon: <Heart size={18} strokeWidth={1.75} />,
    },
    {
      key: 'sense',
      code: 'SEN',
      name: 'Sense',
      value: profile.stats.sense,
      effect: `Sudden Quest Rate ${hiddenQuestPct}% · Pre-10AM (${profile.senseProgress}/${SENSE_PROGRESS_PER_STAT})`,
      icon: <Eye size={18} strokeWidth={1.75} />,
    },
    {
      key: 'intelligence',
      code: 'INT',
      name: 'Intelligence',
      value: profile.stats.intelligence,
      effect: `Global XP & Gold +${intGlobalPct}% · Habits (${profile.intelProgress}/${INTEL_PROGRESS_PER_STAT})`,
      icon: <Brain size={18} strokeWidth={1.75} />,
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
              <span className="text-[11px] font-medium text-slate-500 dark:text-[var(--sys-accent-muted)]">
                Lv.
              </span>
              <span className="text-[18px] font-bold tabular-nums text-slate-900 dark:text-[#F0F7FF] leading-none">
                {profile.level}
              </span>
            </ProgressRing>

            <div className="min-w-0 flex-1">
              <div className="text-[12px] font-medium text-slate-500 dark:text-[var(--sys-accent-muted)] truncate">
                {rank} · {profile.hunterClass} · {profile.title}
              </div>

              {editingName ? (
                <form onSubmit={handleSaveName} className="flex items-center gap-2 mt-1.5">
                  <input
                    type="text"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    maxLength={18}
                    autoFocus
                    className="flex-1 min-h-[38px] px-2.5 rounded-[4px] border border-[var(--sys-accent)] bg-slate-50 dark:bg-[#040B1A] text-[15px] font-semibold text-slate-900 dark:text-white focus-visible:outline-none"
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
                    className="p-1.5 rounded-[4px] text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[rgba(var(--sys-accent-rgb),0.1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sys-accent)]"
                  >
                    <Edit2 size={15} strokeWidth={1.75} />
                  </button>
                </div>
              )}

              <div className="flex items-center gap-3 text-[12px] font-semibold text-[var(--sys-accent-text)] mt-1 tabular-nums">
                <span className="inline-flex items-center gap-1">
                  <Coins size={13} strokeWidth={1.75} />
                  <span>{profile.gold.toLocaleString()} Gold</span>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {jobChangeState.status === 'completed'
                    ? 'Monarch Awakened'
                    : profile.level >= 20
                      ? 'Job Change Ready'
                      : `Job Change at Lv. 20`}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-slate-200/80 dark:border-[rgba(var(--sys-accent-rgb),0.15)] space-y-2.5">
          <StatBar
            value={profile.currentXp}
            max={xpNeeded}
            labelLeft="Level Progression"
            labelRight={`${profile.currentXp.toLocaleString()} / ${xpNeeded.toLocaleString()} XP`}
          />
          <div className="flex items-center justify-between text-[12px] text-slate-500 dark:text-[var(--sys-accent-muted)] tabular-nums">
            <span>Lifetime XP: {profile.totalXpEarned.toLocaleString()}</span>
            <span>
              {nextRank
                ? `Next Tier: ${nextRank.nextRank} at Lv. ${nextRank.targetLevel}`
                : 'Maximum Tier Reached'}
            </span>
          </div>
        </div>
      </SystemCard>

      {/* Streak & Fatigue Shields */}
      <SystemCard>
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-[4px] border border-slate-300/80 dark:border-[rgba(var(--sys-accent-rgb),0.3)] bg-slate-50 dark:bg-[var(--sys-surface-elevated-dark)] text-[var(--sys-accent-text)] flex items-center justify-center shrink-0">
              <Flame size={18} strokeWidth={1.75} />
            </div>
            <div>
              <h2 className="text-[16px] font-bold text-slate-900 dark:text-white">
                Streak &amp; Fatigue Shields
              </h2>
              <p className="text-[12px] text-slate-500 dark:text-slate-400">
                Streak XP Multiplier:{' '}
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

        <div className="pt-4 border-t border-slate-200/80 dark:border-[rgba(var(--sys-accent-rgb),0.15)]">
          <div className="flex items-center justify-between text-[13px] mb-2">
            <span className="font-semibold text-slate-900 dark:text-white inline-flex items-center gap-1.5">
              <Shield size={15} strokeWidth={1.75} className="text-[var(--sys-accent-text)]" />
              <span>Active Fatigue Shields</span>
            </span>
            <span className="font-semibold tabular-nums text-[var(--sys-accent-text)]">
              {profile.fatigueShields.current} / {maxShields} Ready
            </span>
          </div>
          <StatBar
            value={daysTowardNextShield}
            max={7}
            height="sm"
            labelLeft="Shield Regen & Blessed Box Cycle"
            labelRight={`${daysTowardNextShield} / 7 days`}
          />
          <p className="text-[12px] text-slate-500 dark:text-slate-400 mt-2.5 leading-relaxed">
            Vitality grants +1 max shield every 10 VIT. Automatically absorbs 1 missed quest cycle to preserve your streak and prevent Penalty Zone.
          </p>
        </div>
      </SystemCard>

      {/* Allocatable Core Attributes (5 RPG Stats) */}
      <SystemCard>
        <div className="flex items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-[16px] font-bold text-slate-900 dark:text-white">
              Core Attributes
            </h2>
            <p className="text-[12px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
              +{STAT_POINTS_PER_LEVEL} Stat Points awarded on every level-up
            </p>
          </div>
          <div
            className={`px-3 py-1.5 rounded-[4px] text-[12px] font-semibold tabular-nums whitespace-nowrap shrink-0 border ${
              profile.statPointsAvailable > 0
                ? 'border-[var(--sys-accent)] bg-[rgba(var(--sys-accent-rgb),0.12)] text-[var(--sys-accent-text)]'
                : 'border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0B101B] text-slate-500 dark:text-slate-400'
            }`}
          >
            {profile.statPointsAvailable} Available
          </div>
        </div>

        <div className="divide-y divide-slate-200/80 dark:divide-[rgba(var(--sys-accent-rgb),0.14)]">
          {statRows.map((stat) => (
            <div
              key={stat.key}
              className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-[4px] border border-slate-300/80 dark:border-[rgba(var(--sys-accent-rgb),0.25)] bg-slate-50 dark:bg-[var(--sys-surface-elevated-dark)] text-[var(--sys-accent-text)] flex items-center justify-center shrink-0">
                  {stat.icon}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[12px] font-bold text-[var(--sys-accent-text)] tabular-nums">
                      {stat.code}
                    </span>
                    <span className="text-[14px] font-semibold text-slate-900 dark:text-white">
                      {stat.name}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                    {stat.effect}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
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

      {/* Equippable Titles with Passive Buffs */}
      <SystemCard>
        <div className="flex items-center justify-between gap-2 mb-3.5">
          <div className="flex items-center gap-2">
            <Crown size={18} strokeWidth={1.75} className="text-[var(--sys-accent-text)]" />
            <h2 className="text-[16px] font-bold text-slate-900 dark:text-white">
              Equippable Titles
            </h2>
          </div>
          <span className="text-[12px] font-medium text-slate-500 dark:text-[var(--sys-accent-muted)] tabular-nums">
            {titles.unlocked.length} / {TITLES_CATALOG.length} Unlocked
          </span>
        </div>

        <div className="divide-y divide-slate-200/80 dark:divide-[rgba(var(--sys-accent-rgb),0.14)]">
          {TITLES_CATALOG.map((item) => {
            const isUnlocked = titles.unlocked.includes(item.id);
            const isEquipped = titles.equipped === item.id;

            return (
              <div
                key={item.id}
                className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[14px] font-bold truncate ${
                        isUnlocked
                          ? 'text-slate-900 dark:text-white'
                          : 'text-slate-400 dark:text-slate-500'
                      }`}
                    >
                      {item.name}
                    </span>
                    {!isUnlocked && (
                      <Lock size={13} strokeWidth={1.75} className="text-slate-400 shrink-0" />
                    )}
                  </div>
                  <div className="text-[11px] font-semibold text-[var(--sys-accent-text)] mt-0.5">
                    {item.passiveLabel}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {item.requirement}
                  </div>
                </div>

                <ActionButton
                  size="sm"
                  variant={isEquipped ? 'primary' : 'secondary'}
                  disabled={!isUnlocked || isEquipped}
                  onClick={() => onEquipTitle(item.id)}
                  className="shrink-0"
                >
                  {isEquipped ? 'Equipped' : isUnlocked ? 'Equip' : 'Locked'}
                </ActionButton>
              </div>
            );
          })}
        </div>
      </SystemCard>

      {/* Personal Highscores */}
      <SystemCard className="lg:col-span-2">
        <div className="flex items-center gap-2 mb-4">
          <Award size={18} strokeWidth={1.75} className="text-[var(--sys-accent-text)]" />
          <h2 className="text-[16px] font-bold text-slate-900 dark:text-[#F0F7FF]">
            Personal Highscores
          </h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <div className="p-3.5 rounded-[4px] bg-slate-50 dark:bg-[#040B1A]/85 border border-slate-300/80 dark:border-[rgba(var(--sys-accent-rgb),0.2)]">
            <div className="text-[12px] text-slate-500 dark:text-[var(--sys-accent-muted)]">
              Longest Streak
            </div>
            <div className="text-[18px] font-bold tabular-nums text-slate-900 dark:text-[#F0F7FF] mt-1">
              {profile.highscores.longestStreak} days
            </div>
          </div>
          <div className="p-3.5 rounded-[4px] bg-slate-50 dark:bg-[#040B1A]/85 border border-slate-300/80 dark:border-[rgba(var(--sys-accent-rgb),0.2)]">
            <div className="text-[12px] text-slate-500 dark:text-[var(--sys-accent-muted)]">
              Peak Single-Day
            </div>
            <div className="text-[18px] font-bold tabular-nums text-slate-900 dark:text-[#F0F7FF] mt-1">
              {profile.highscores.highestSingleDayReps.toLocaleString()} reps
            </div>
          </div>
          <div className="p-3.5 rounded-[4px] bg-slate-50 dark:bg-[#040B1A]/85 border border-slate-300/80 dark:border-[rgba(var(--sys-accent-rgb),0.2)]">
            <div className="text-[12px] text-slate-500 dark:text-[var(--sys-accent-muted)]">
              Lifetime Volume
            </div>
            <div className="text-[18px] font-bold tabular-nums text-slate-900 dark:text-[#F0F7FF] mt-1">
              {profile.highscores.totalLifetimeReps.toLocaleString()} reps
            </div>
          </div>
          <div className="p-3.5 rounded-[4px] bg-slate-50 dark:bg-[#040B1A]/85 border border-slate-300/80 dark:border-[rgba(var(--sys-accent-rgb),0.2)]">
            <div className="text-[12px] text-slate-500 dark:text-[var(--sys-accent-muted)]">
              Running Distance
            </div>
            <div className="text-[18px] font-bold tabular-nums text-slate-900 dark:text-[#F0F7FF] mt-1">
              {stepsToKm(profile.highscores.totalLifetimeSteps).toFixed(2)} km
            </div>
          </div>
          <div className="p-3.5 rounded-[4px] bg-slate-50 dark:bg-[#040B1A]/85 border border-slate-300/80 dark:border-[rgba(var(--sys-accent-rgb),0.2)]">
            <div className="text-[12px] text-slate-500 dark:text-[var(--sys-accent-muted)]">
              Boss Raids Cleared
            </div>
            <div className="text-[18px] font-bold tabular-nums text-slate-900 dark:text-[#F0F7FF] mt-1">
              {profile.highscores.dungeonsCleared} · Early {profile.highscores.earlyClearsCount}
            </div>
          </div>
          <div className="p-3.5 rounded-[4px] bg-slate-50 dark:bg-[#040B1A]/85 border border-slate-300/80 dark:border-[rgba(var(--sys-accent-rgb),0.2)]">
            <div className="text-[12px] text-slate-500 dark:text-[var(--sys-accent-muted)]">
              Association Tier
            </div>
            <div className="text-[18px] font-bold tabular-nums text-[var(--sys-accent-text)] mt-1">
              Top {Math.max(1, 100 - percentile)}%
            </div>
          </div>
        </div>
      </SystemCard>
    </div>
  );
}
