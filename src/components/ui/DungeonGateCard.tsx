import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  DoorOpen,
  Eye,
  EyeOff,
  Flame,
  Lock,
  ShieldAlert,
  Sparkles,
  Swords,
  X,
} from 'lucide-react';
import {
  DungeonGateState,
  GearBonusSummary,
  HunterRank,
  Language,
} from '@/src/types/system';
import { getTranslations } from '@/src/i18n/translations';
import { isGateAppraised, meetsGateRankRequirement } from '@/src/utils/systemMath';
import { SystemCard } from '@/src/components/ui/SystemCard';
import { ActionButton } from '@/src/components/ui/ActionButton';
import { StatBar } from '@/src/components/ui/StatBar';
import { TappableName } from '@/src/components/ui/TappableName';

interface DungeonGateCardProps {
  gate: DungeonGateState;
  userRank: HunterRank;
  totalSense: number;
  gearBonuses: GearBonusSummary;
  language: Language;
  onEnterGate: () => void;
  onLogGateTask: (task: 'push' | 'squat' | 'core', delta: number) => void;
  onClaimGate: () => void;
  onDismissGate: () => void;
}

function GateExpiryLabel({
  expiresAt,
  isRedGate,
}: {
  expiresAt: number;
  isRedGate: boolean;
}) {
  const format = () => {
    const diff = Math.max(0, Math.floor((expiresAt - Date.now()) / 1000));
    const hrs = Math.floor(diff / 3600);
    const mins = Math.floor((diff % 3600) / 60);
    const secs = diff % 60;
    if (hrs > 0) {
      return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const [label, setLabel] = useState(format);

  useEffect(() => {
    const id = window.setInterval(() => setLabel(format()), 1000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expiresAt]);

  return (
    <span
      className={`font-mono-tabular font-bold text-[12px] whitespace-nowrap shrink-0 ${
        isRedGate ? 'text-[#EF4444]' : 'text-[var(--sys-accent-text)]'
      }`}
    >
      {label}
    </span>
  );
}

export function DungeonGateCard({
  gate,
  userRank,
  totalSense,
  gearBonuses,
  language,
  onEnterGate,
  onLogGateTask,
  onClaimGate,
  onDismissGate,
}: DungeonGateCardProps) {
  const t = getTranslations(language);
  const g = t.quest.gate;
  const themeTitle = g.themes[gate.themeKey];
  const appraised = isGateAppraised(totalSense, gate);
  const rankQualified = meetsGateRankRequirement(userRank, gate.rank);
  const isRed = gate.isRedGate;

  const pushDone = gate.pushDone >= gate.pushTarget;
  const squatDone = gate.squatDone >= gate.squatTarget;
  const coreDone = gate.coreDone >= gate.coreTarget;
  const allCleared = pushDone && squatDone && coreDone;

  const totalRepsDone = gate.pushDone + gate.squatDone + gate.coreDone;
  const totalRepsTarget = gate.pushTarget + gate.squatTarget + gate.coreTarget;
  const dmgBuffPct = Math.round(gearBonuses.bossRaidDamagePct * 100);
  const goldBuffPct = Math.round(
    (gearBonuses.bossRaidGoldPct + gearBonuses.globalGoldPct) * 100
  );

  return (
    <SystemCard tone={isRed ? 'danger' : 'accent'}>
      {/* Header Row */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-start gap-3 min-w-0 flex-1">
          <div
            className={`w-10 h-10 rounded-[4px] border flex items-center justify-center shrink-0 ${
              isRed
                ? 'border-[#EF4444]/55 bg-[#EF4444]/15 text-[#EF4444]'
                : 'border-[rgba(var(--sys-accent-rgb),0.45)] bg-[rgba(var(--sys-accent-rgb),0.12)] text-[var(--sys-accent-text)]'
            }`}
          >
            {isRed ? (
              <Flame size={19} strokeWidth={1.75} />
            ) : (
              <DoorOpen size={19} strokeWidth={1.75} />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
              <span
                className={
                  isRed ? 'text-[#EF4444]' : 'text-[var(--sys-accent-text)]'
                }
              >
                {isRed ? g.redGateTag : g.blueGateTag}
              </span>
              <span
                className={`px-1.5 py-0.5 rounded-[3px] text-[10px] font-bold uppercase tracking-wide ${
                  isRed
                    ? 'bg-[#EF4444]/15 text-[#DC2626] dark:text-[#FCA5A5] border border-[#EF4444]/35'
                    : 'bg-[rgba(var(--sys-accent-rgb),0.14)] text-[var(--sys-accent-text)] border border-[rgba(var(--sys-accent-rgb),0.35)]'
                }`}
              >
                {gate.rank}
              </span>
            </div>
            <h2 className="text-[16px] font-bold text-slate-900 dark:text-white mt-0.5">
              <TappableName text={themeTitle} />
            </h2>
            {isRed && (
              <p className="text-[11px] text-[#DC2626] dark:text-[#FCA5A5] mt-0.5">
                {g.redGateWarn}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <GateExpiryLabel expiresAt={gate.expiresAt} isRedGate={isRed} />
          {gate.status === 'discovered' && (
            <button
              type="button"
              onClick={onDismissGate}
              aria-label={g.dismissGateBtn}
              className="w-8 h-8 rounded-[4px] inline-flex items-center justify-center text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06]"
            >
              <X size={16} strokeWidth={1.75} />
            </button>
          )}
        </div>
      </div>

      {gate.status === 'discovered' ? (
        <div className="space-y-3">
          {/* Sense Appraisal Box */}
          <div className="p-3 rounded-[4px] border border-slate-300/80 dark:border-white/[0.08] bg-slate-50 dark:bg-[#040B1A]/85 space-y-2">
            {appraised ? (
              <>
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[var(--sys-accent-text)]">
                  <Eye size={13} strokeWidth={1.75} />
                  <span>{g.appraisedBadge}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[12px]">
                  <div>
                    <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      {g.challengesLabel}
                    </div>
                    <div className="font-semibold text-slate-900 dark:text-white tabular-nums mt-0.5">
                      {gate.pushTarget} Push-ups · {gate.squatTarget} Squats ·{' '}
                      {gate.coreTarget} Core
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      {g.rewardsLabel}
                    </div>
                    <div className="font-semibold text-[var(--sys-accent-text)] tabular-nums mt-0.5">
                      +{gate.xpReward} XP · +{gate.goldReward} {t.common.gold} ·{' '}
                      {g.boxChanceLabel(gate.blessedBoxChancePct)}
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex items-start gap-2.5">
                <EyeOff
                  size={16}
                  strokeWidth={1.75}
                  className="text-slate-400 shrink-0 mt-0.5"
                />
                <div className="min-w-0">
                  <div className="text-[13px] font-bold text-slate-900 dark:text-white">
                    {g.energyUnknown}
                  </div>
                  <p className="text-[11.5px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug tabular-nums">
                    {g.unknownHint(gate.appraisalSenseReq, totalSense)}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Rank Gatekeeping & Entry Controls */}
          {!rankQualified ? (
            <div className="space-y-2.5">
              <div className="p-3 rounded-[4px] border border-[#EF4444]/40 bg-[#EF4444]/10 flex items-start gap-2.5">
                <Lock
                  size={16}
                  strokeWidth={1.75}
                  className="text-[#EF4444] shrink-0 mt-0.5"
                />
                <div className="min-w-0">
                  <div className="text-[12.5px] font-bold text-[#DC2626] dark:text-[#FCA5A5]">
                    {g.entryDeniedTitle}
                  </div>
                  <p className="text-[11.5px] text-slate-700 dark:text-slate-300 mt-0.5">
                    {g.entryDeniedDesc(gate.rank, userRank)}
                  </p>
                </div>
              </div>
              <ActionButton
                size="sm"
                variant="secondary"
                fullWidth
                onClick={onDismissGate}
              >
                {g.dismissGateBtn}
              </ActionButton>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <ActionButton
                variant={isRed ? 'danger' : 'primary'}
                fullWidth
                onClick={onEnterGate}
              >
                <Swords size={16} strokeWidth={1.75} />
                <span>{g.enterGateBtn}</span>
              </ActionButton>
              <ActionButton
                variant="secondary"
                size="md"
                onClick={onDismissGate}
                className="shrink-0"
              >
                {g.dismissGateBtn}
              </ActionButton>
            </div>
          )}
        </div>
      ) : (
        /* Active Inside-Gate Raid Challenge */
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11.5px]">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--sys-accent-text)]">
              <ShieldAlert size={14} strokeWidth={1.75} />
              <span>{g.raidActiveTag}</span>
            </span>
            <div className="flex flex-wrap items-center gap-2 tabular-nums">
              {dmgBuffPct > 0 && (
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                  {g.weaponDmgBuff(dmgBuffPct)}
                </span>
              )}
              {goldBuffPct > 0 && (
                <span className="font-semibold text-amber-600 dark:text-amber-300">
                  {g.goldBuffBadge(goldBuffPct)}
                </span>
              )}
            </div>
          </div>

          <StatBar
            value={totalRepsDone}
            max={totalRepsTarget}
            tone={isRed ? 'danger' : 'accent'}
            height="sm"
            labelLeft={`${gate.rank} · ${Math.round(
              (totalRepsDone / Math.max(1, totalRepsTarget)) * 100
            )}%`}
            labelRight={`${totalRepsDone} / ${totalRepsTarget}`}
          />

          <div className="space-y-2 text-[12px] tabular-nums">
            <div className="flex items-center justify-between gap-2">
              <span
                className={
                  pushDone
                    ? 'font-semibold text-emerald-600 dark:text-emerald-400'
                    : 'text-slate-700 dark:text-slate-200 font-medium'
                }
              >
                {g.pushLabel(gate.pushDone, gate.pushTarget)}
              </span>
              <span
                className={
                  squatDone
                    ? 'font-semibold text-emerald-600 dark:text-emerald-400'
                    : 'text-slate-700 dark:text-slate-200 font-medium'
                }
              >
                {g.squatLabel(gate.squatDone, gate.squatTarget)}
              </span>
              <span
                className={
                  coreDone
                    ? 'font-semibold text-emerald-600 dark:text-emerald-400'
                    : 'text-slate-700 dark:text-slate-200 font-medium'
                }
              >
                {g.coreLabel(gate.coreDone, gate.coreTarget)}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <ActionButton
              size="sm"
              variant="secondary"
              disabled={pushDone}
              onClick={() => onLogGateTask('push', 10)}
              className="tabular-nums px-2"
            >
              {t.quest.bossPushBtn}
            </ActionButton>
            <ActionButton
              size="sm"
              variant="secondary"
              disabled={squatDone}
              onClick={() => onLogGateTask('squat', 15)}
              className="tabular-nums px-2"
            >
              {t.quest.bossSquatBtn}
            </ActionButton>
            <ActionButton
              size="sm"
              variant="secondary"
              disabled={coreDone}
              onClick={() => onLogGateTask('core', 10)}
              className="tabular-nums px-2"
            >
              {t.quest.bossSitupBtn}
            </ActionButton>
          </div>

          {allCleared ? (
            <ActionButton
              variant={isRed ? 'danger' : 'primary'}
              fullWidth
              onClick={onClaimGate}
            >
              <Sparkles size={16} strokeWidth={1.75} />
              <span>{g.claimBtn(gate.xpReward, gate.goldReward)}</span>
            </ActionButton>
          ) : (
            <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums pt-0.5">
              <span className="inline-flex items-center gap-1">
                <AlertTriangle size={12} strokeWidth={1.75} />
                <span>{g.boxChanceLabel(gate.blessedBoxChancePct)}</span>
              </span>
              <span>
                +{gate.xpReward} XP · +{gate.goldReward} {t.common.gold}
              </span>
            </div>
          )}
        </div>
      )}
    </SystemCard>
  );
}
