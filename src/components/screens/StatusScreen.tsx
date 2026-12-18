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
import {
  EquipmentSlotId,
  StatKey,
  SystemState,
  TitleId,
} from '@/src/types/system';
import {
  computeGearBonuses,
  EMPTY_EQUIPPED_GEAR,
  getAgilityEfficiencyBonus,
  getEffectiveStats,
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
  VITALITY_PROGRESS_PER_STAT,
} from '@/src/utils/systemMath';
import { EQUIPMENT_BY_ID, TITLES_CATALOG } from '@/src/data/rpgData';
import { getTranslations } from '@/src/i18n/translations';
import { SystemCard } from '@/src/components/ui/SystemCard';
import { SystemWindowHeader } from '@/src/components/ui/SystemWindowHeader';
import { ActionButton } from '@/src/components/ui/ActionButton';
import { StatBar } from '@/src/components/ui/StatBar';
import { ProgressRing } from '@/src/components/ui/ProgressRing';
import { TappableName } from '@/src/components/ui/TappableName';

interface StatusScreenProps {
  state: SystemState;
  onAllocateStat: (statKey: StatKey) => void;
  onUpdateName: (name: string) => void;
  onEquipTitle: (titleId: TitleId) => void;
  onUnequipSlot: (slot: EquipmentSlotId) => void;
}

export function StatusScreen({
  state,
  onAllocateStat,
  onUpdateName,
  onEquipTitle,
  onUnequipSlot,
}: StatusScreenProps) {
  const { profile, titles, jobChangeState, equipment } = state;
  const t = getTranslations(profile.language);
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(profile.name);

  const gearState = equipment ?? EMPTY_EQUIPPED_GEAR;
  const gearBonuses = computeGearBonuses(gearState);
  const effectiveStats = getEffectiveStats(profile.stats, gearBonuses);

  const rank = getHunterRank(profile.level);
  const nextRank = getNextRankThreshold(profile.level);
  const xpNeeded = getXpNeededForNextLevel(profile.level);
  const multiplier = getStreakMultiplier(profile.currentStreak);

  const maxShields = getMaxFatigueShields(
    effectiveStats.vitality,
    gearBonuses.bonusFatigueShields
  );
  const strBonusPct = Math.round(getStrengthXpBonus(effectiveStats.strength) * 100);
  const agiBonusPct = Math.round(
    getAgilityEfficiencyBonus(effectiveStats.agility) * 100
  );
  const restSecs = getRestTimerSeconds(effectiveStats.agility, 60);
  const hiddenQuestPct = Math.round(
    getHiddenQuestChance(effectiveStats.sense, titles.equipped) * 100
  );
  const intGlobalPct = Math.round(
    getIntelligenceGlobalBonus(effectiveStats.intelligence) * 100
  );

  const daysTowardNextShield = profile.fatigueShields.streakCycleDays;

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    if (nameInput.trim()) {
      onUpdateName(nameInput);
    }
    setEditingName(false);
  };

  const localizedEquippedTitle = t.titles[titles.equipped]?.name ?? profile.title;

  const statCtx = {
    value: effectiveStats.strength,
    strBonusPct,
    agiBonusPct,
    restSecs,
    maxShields,
    vitProg: profile.vitalityProgress,
    vitMax: VITALITY_PROGRESS_PER_STAT,
    hiddenPct: hiddenQuestPct,
    senseProg: profile.senseProgress,
    senseMax: SENSE_PROGRESS_PER_STAT,
    intGlobalPct,
    intelProg: profile.intelProgress,
    intelMax: INTEL_PROGRESS_PER_STAT,
  };

  const statRows: {
    key: StatKey;
    code: string;
    name: string;
    value: number;
    gearBonus: number;
    effect: string;
    icon: React.ReactNode;
  }[] = [
    {
      key: 'strength',
      code: t.status.stats.strength.code,
      name: t.status.stats.strength.name,
      value: effectiveStats.strength,
      gearBonus: gearBonuses.stats.strength,
      effect: t.status.stats.strength.plainEffect({
        ...statCtx,
        value: effectiveStats.strength,
      }),
      icon: <Zap size={18} strokeWidth={1.75} />,
    },
    {
      key: 'agility',
      code: t.status.stats.agility.code,
      name: t.status.stats.agility.name,
      value: effectiveStats.agility,
      gearBonus: gearBonuses.stats.agility,
      effect: t.status.stats.agility.plainEffect({
        ...statCtx,
        value: effectiveStats.agility,
      }),
      icon: <TrendingUp size={18} strokeWidth={1.75} />,
    },
    {
      key: 'vitality',
      code: t.status.stats.vitality.code,
      name: t.status.stats.vitality.name,
      value: effectiveStats.vitality,
      gearBonus: gearBonuses.stats.vitality,
      effect: t.status.stats.vitality.plainEffect({
        ...statCtx,
        value: effectiveStats.vitality,
      }),
      icon: <Heart size={18} strokeWidth={1.75} />,
    },
    {
      key: 'sense',
      code: t.status.stats.sense.code,
      name: t.status.stats.sense.name,
      value: effectiveStats.sense,
      gearBonus: gearBonuses.stats.sense,
      effect: t.status.stats.sense.plainEffect({
        ...statCtx,
        value: effectiveStats.sense,
      }),
      icon: <Eye size={18} strokeWidth={1.75} />,
    },
    {
      key: 'intelligence',
      code: t.status.stats.intelligence.code,
      name: t.status.stats.intelligence.name,
      value: effectiveStats.intelligence,
      gearBonus: gearBonuses.stats.intelligence,
      effect: t.status.stats.intelligence.plainEffect({
        ...statCtx,
        value: effectiveStats.intelligence,
      }),
      icon: <Brain size={18} strokeWidth={1.75} />,
    },
  ];

  const loadoutSlots: EquipmentSlotId[] = [
    'weapon',
    'armor',
    'helmet',
    'necklace',
    'earrings',
    'ring',
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
      {/* Hunter Identity & Rank Card */}
      <SystemCard tone="hero">
        <SystemWindowHeader title={t.status.headerTitle} />

        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0 flex-1">
            <ProgressRing value={profile.currentXp} max={xpNeeded} size={76} strokeWidth={6}>
              <span className="text-[11px] font-medium text-slate-500 dark:text-[var(--sys-accent-muted)]">
                {t.common.levelShort}
              </span>
              <span className="text-[18px] font-bold tabular-nums text-slate-900 dark:text-[#F0F7FF] leading-none">
                {profile.level}
              </span>
            </ProgressRing>

            <div className="min-w-0 flex-1">
              <div className="text-[12px] font-medium text-slate-500 dark:text-[var(--sys-accent-muted)]">
                <TappableName
                  text={`${rank} · ${profile.hunterClass} · ${localizedEquippedTitle}`}
                />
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
                <div className="flex items-center gap-1.5 mt-0.5 min-w-0">
                  <h1 className="text-[22px] font-bold tracking-tight text-slate-900 dark:text-[#F0F7FF] dark:system-text-glow min-w-0 flex-1">
                    <TappableName text={profile.name} />
                  </h1>
                  <button
                    type="button"
                    onClick={() => {
                      setNameInput(profile.name);
                      setEditingName(true);
                    }}
                    aria-label={t.common.adjust}
                    className="p-1.5 rounded-[4px] text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[rgba(var(--sys-accent-rgb),0.1)] shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sys-accent)]"
                  >
                    <Edit2 size={15} strokeWidth={1.75} />
                  </button>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12px] font-semibold text-[var(--sys-accent-text)] mt-1 tabular-nums">
                <span className="inline-flex items-center gap-1">
                  <Coins size={13} strokeWidth={1.75} />
                  <span>
                    {profile.gold.toLocaleString()} {t.common.gold}
                  </span>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {jobChangeState.status === 'completed'
                    ? t.status.monarchAwakened
                    : profile.level >= 20
                      ? t.status.jobReady
                      : t.status.jobAt20}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-slate-200/80 dark:border-[rgba(var(--sys-accent-rgb),0.15)] space-y-2.5">
          <StatBar
            value={profile.currentXp}
            max={xpNeeded}
            labelLeft={t.status.levelProgression}
            labelRight={`${profile.currentXp.toLocaleString()} / ${xpNeeded.toLocaleString()} XP`}
          />
          <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-slate-500 dark:text-[var(--sys-accent-muted)] tabular-nums">
            <span>
              {t.status.lifetimeXp}: {profile.totalXpEarned.toLocaleString()}
            </span>
            <span>
              {nextRank
                ? t.status.nextTier(nextRank.nextRank, nextRank.targetLevel)
                : t.status.maxTierReached}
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
                {t.status.streakShieldsTitle}
              </h2>
              <p className="text-[12px] text-slate-500 dark:text-slate-400">
                {t.status.streakMultLabel}:{' '}
                <span className="tabular-nums font-semibold text-slate-900 dark:text-white">
                  {multiplier.toFixed(2)}x
                </span>
              </p>
            </div>
          </div>

          <div className="text-right tabular-nums">
            <div className="text-[22px] font-bold text-slate-900 dark:text-white leading-none">
              {profile.currentStreak}
              {t.common.dayShort}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              {t.status.currentLabel}
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-200/80 dark:border-[rgba(var(--sys-accent-rgb),0.15)]">
          <div className="flex items-center justify-between text-[13px] mb-2">
            <span className="font-semibold text-slate-900 dark:text-white inline-flex items-center gap-1.5">
              <Shield size={15} strokeWidth={1.75} className="text-[var(--sys-accent-text)]" />
              <span>{t.status.activeShieldsLabel}</span>
            </span>
            <span className="font-semibold tabular-nums text-[var(--sys-accent-text)]">
              {t.status.shieldsReady(profile.fatigueShields.current, maxShields)}
            </span>
          </div>
          <StatBar
            value={daysTowardNextShield}
            max={7}
            height="sm"
            labelLeft={t.status.shieldCycleLabel}
            labelRight={`${daysTowardNextShield} / 7 ${t.common.days}`}
          />
          <p className="text-[12px] text-slate-500 dark:text-slate-400 mt-2.5 leading-relaxed">
            {t.status.shieldExplain}
          </p>
        </div>
      </SystemCard>

      {/* Allocatable Core Attributes (5 RPG Stats) */}
      <SystemCard>
        <div className="flex items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-[16px] font-bold text-slate-900 dark:text-white">
              {t.status.coreAttributesTitle}
            </h2>
            <p className="text-[12px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
              {t.status.statPointsPerLevelNote(STAT_POINTS_PER_LEVEL)}
            </p>
          </div>
          <div
            className={`px-3 py-1.5 rounded-[4px] text-[12px] font-semibold tabular-nums whitespace-nowrap shrink-0 border ${
              profile.statPointsAvailable > 0
                ? 'border-[var(--sys-accent)] bg-[rgba(var(--sys-accent-rgb),0.12)] text-[var(--sys-accent-text)]'
                : 'border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0B101B] text-slate-500 dark:text-slate-400'
            }`}
          >
            {t.status.availablePoints(profile.statPointsAvailable)}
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
                <div className="text-right tabular-nums">
                  <span className="text-[18px] font-bold text-slate-900 dark:text-white">
                    {stat.value}
                  </span>
                  {stat.gearBonus > 0 && (
                    <span className="ml-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                      {t.status.gearBonusTag(stat.gearBonus)}
                    </span>
                  )}
                </div>
                <ActionButton
                  size="sm"
                  variant={profile.statPointsAvailable > 0 ? 'primary' : 'secondary'}
                  disabled={profile.statPointsAvailable <= 0}
                  onClick={() => onAllocateStat(stat.key)}
                  aria-label={`+1 ${stat.name}`}
                >
                  +1
                </ActionButton>
              </div>
            </div>
          ))}
        </div>
      </SystemCard>

      {/* Equipped Gear Loadout */}
      <SystemCard>
        <div className="flex items-start justify-between gap-2 mb-3">
          <div>
            <div className="flex items-center gap-2">
              <Shield size={18} strokeWidth={1.75} className="text-[var(--sys-accent-text)]" />
              <h2 className="text-[16px] font-bold text-slate-900 dark:text-white">
                {t.status.loadoutTitle}
              </h2>
            </div>
            <p className="text-[12px] text-slate-500 dark:text-slate-400 mt-0.5">
              {t.status.loadoutSubtitle}
            </p>
          </div>
        </div>

        {(gearBonuses.demonKingSetCount > 0 || gearBonuses.demonKingSetActive) && (
          <div className="mb-3 p-2.5 rounded-[4px] border border-[rgba(var(--sys-accent-rgb),0.35)] bg-[rgba(var(--sys-accent-rgb),0.1)] text-[11.5px] font-semibold text-[var(--sys-accent-text)]">
            {gearBonuses.demonKingSetActive
              ? t.status.demonSetActive(gearBonuses.demonKingSetCount)
              : t.status.demonSetPartial(gearBonuses.demonKingSetCount)}
          </div>
        )}

        <div className="divide-y divide-slate-200/80 dark:divide-[rgba(var(--sys-accent-rgb),0.14)]">
          {loadoutSlots.map((slotId) => {
            const equipId = gearState[slotId];
            const def = equipId ? EQUIPMENT_BY_ID[equipId] : null;
            const eqText = equipId ? t.equipmentItems[equipId] : null;

            return (
              <div
                key={slotId}
                className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    <span>{t.status.slotLabels[slotId]}</span>
                    {def && (
                      <span className="text-[var(--sys-accent-text)]">
                        · {def.rankLabel}
                      </span>
                    )}
                  </div>
                  {eqText ? (
                    <>
                      <div className="text-[13.5px] font-bold text-slate-900 dark:text-white">
                        <TappableName text={eqText.name} />
                      </div>
                      <div className="text-[11px] font-medium text-[var(--sys-accent-text)]">
                        {eqText.bonusText}
                      </div>
                    </>
                  ) : (
                    <div className="text-[12.5px] text-slate-400 dark:text-slate-500">
                      {t.status.emptySlotLabel}
                    </div>
                  )}
                </div>

                {equipId && (
                  <ActionButton
                    size="sm"
                    variant="secondary"
                    onClick={() => onUnequipSlot(slotId)}
                    className="shrink-0"
                  >
                    {t.status.unequipBtn}
                  </ActionButton>
                )}
              </div>
            );
          })}
        </div>
      </SystemCard>

      {/* Equippable Titles with Passive Buffs */}
      {(() => {
        const visibleTitles = TITLES_CATALOG.filter(
          (item) => item.id !== 'limit_breaker' || titles.unlocked.includes('limit_breaker')
        );
        const visibleUnlockedCount = visibleTitles.filter((item) =>
          titles.unlocked.includes(item.id)
        ).length;
        return (
          <SystemCard>
            <div className="flex items-center justify-between gap-2 mb-3.5">
              <div className="flex items-center gap-2">
                <Crown size={18} strokeWidth={1.75} className="text-[var(--sys-accent-text)]" />
                <h2 className="text-[16px] font-bold text-slate-900 dark:text-white">
                  {t.status.titlesCardTitle}
                </h2>
              </div>
              <span className="text-[12px] font-medium text-slate-500 dark:text-[var(--sys-accent-muted)] tabular-nums">
                {t.status.titlesUnlockedCount(visibleUnlockedCount, visibleTitles.length)}
              </span>
            </div>

            <div className="divide-y divide-slate-200/80 dark:divide-[rgba(var(--sys-accent-rgb),0.14)]">
              {visibleTitles.map((item) => {
                const isUnlocked = titles.unlocked.includes(item.id);
                const isEquipped = titles.equipped === item.id;
                const titleText = t.titles[item.id];

            return (
              <div
                key={item.id}
                className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`text-[14px] font-bold min-w-0 flex-1 ${
                        isUnlocked
                          ? 'text-slate-900 dark:text-white'
                          : 'text-slate-400 dark:text-slate-500'
                      }`}
                    >
                      <TappableName text={titleText.name} />
                    </span>
                    {!isUnlocked && (
                      <Lock size={13} strokeWidth={1.75} className="text-slate-400 shrink-0" />
                    )}
                  </div>
                  <div className="text-[11px] font-semibold text-[var(--sys-accent-text)] mt-0.5">
                    {titleText.passiveLabel}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {titleText.requirement}
                  </div>
                </div>

                <ActionButton
                  size="sm"
                  variant={isEquipped ? 'primary' : 'secondary'}
                  disabled={!isUnlocked || isEquipped}
                  onClick={() => onEquipTitle(item.id)}
                  className="shrink-0"
                >
                  {isEquipped
                    ? t.status.equippedBtn
                    : isUnlocked
                      ? t.status.equipBtn
                      : t.status.lockedBtn}
                </ActionButton>
              </div>
            );
          })}
        </div>
      </SystemCard>
        );
      })()}

      {/* Personal Highscores */}
      <SystemCard className="lg:col-span-2">
        <div className="flex items-center gap-2 mb-4">
          <Award size={18} strokeWidth={1.75} className="text-[var(--sys-accent-text)]" />
          <h2 className="text-[16px] font-bold text-slate-900 dark:text-[#F0F7FF]">
            {t.status.highscoresTitle}
          </h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <div className="p-3.5 rounded-[4px] bg-slate-50 dark:bg-[#040B1A]/85 border border-slate-300/80 dark:border-[rgba(var(--sys-accent-rgb),0.2)]">
            <div className="text-[12px] text-slate-500 dark:text-[var(--sys-accent-muted)]">
              {t.status.longestStreak}
            </div>
            <div className="text-[18px] font-bold tabular-nums text-slate-900 dark:text-[#F0F7FF] mt-1">
              {profile.highscores.longestStreak} {t.common.days}
            </div>
          </div>
          <div className="p-3.5 rounded-[4px] bg-slate-50 dark:bg-[#040B1A]/85 border border-slate-300/80 dark:border-[rgba(var(--sys-accent-rgb),0.2)]">
            <div className="text-[12px] text-slate-500 dark:text-[var(--sys-accent-muted)]">
              {t.status.peakSingleDay}
            </div>
            <div className="text-[18px] font-bold tabular-nums text-slate-900 dark:text-[#F0F7FF] mt-1">
              {profile.highscores.highestSingleDayReps.toLocaleString()} {t.common.units.reps}
            </div>
          </div>
          <div className="p-3.5 rounded-[4px] bg-slate-50 dark:bg-[#040B1A]/85 border border-slate-300/80 dark:border-[rgba(var(--sys-accent-rgb),0.2)]">
            <div className="text-[12px] text-slate-500 dark:text-[var(--sys-accent-muted)]">
              {t.status.lifetimeVolume}
            </div>
            <div className="text-[18px] font-bold tabular-nums text-slate-900 dark:text-[#F0F7FF] mt-1">
              {profile.highscores.totalLifetimeReps.toLocaleString()} {t.common.units.reps}
            </div>
          </div>
          <div className="p-3.5 rounded-[4px] bg-slate-50 dark:bg-[#040B1A]/85 border border-slate-300/80 dark:border-[rgba(var(--sys-accent-rgb),0.2)]">
            <div className="text-[12px] text-slate-500 dark:text-[var(--sys-accent-muted)]">
              {t.status.runningDistance}
            </div>
            <div className="text-[18px] font-bold tabular-nums text-slate-900 dark:text-[#F0F7FF] mt-1">
              {stepsToKm(profile.highscores.totalLifetimeSteps).toFixed(2)} km
            </div>
          </div>
          <div className="p-3.5 rounded-[4px] bg-slate-50 dark:bg-[#040B1A]/85 border border-slate-300/80 dark:border-[rgba(var(--sys-accent-rgb),0.2)]">
            <div className="text-[12px] text-slate-500 dark:text-[var(--sys-accent-muted)]">
              {t.status.bossRaidsCleared}
            </div>
            <div className="text-[18px] font-bold tabular-nums text-slate-900 dark:text-[#F0F7FF] mt-1">
              {profile.highscores.dungeonsCleared} · {t.status.earlyClearsShort}{' '}
              {profile.highscores.earlyClearsCount}
            </div>
          </div>
          <div className="p-3.5 rounded-[4px] bg-slate-50 dark:bg-[#040B1A]/85 border border-slate-300/80 dark:border-[rgba(var(--sys-accent-rgb),0.2)]">
            <div className="text-[12px] text-slate-500 dark:text-[var(--sys-accent-muted)]">
              {t.status.hunterRankTile}
            </div>
            <div className="text-[18px] font-bold tabular-nums text-[var(--sys-accent-text)] mt-1">
              {rank}
            </div>
          </div>
        </div>
      </SystemCard>
    </div>
  );
}
