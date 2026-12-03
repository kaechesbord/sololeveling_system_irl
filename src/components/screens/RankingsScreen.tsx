import React, { useMemo, useState } from 'react';
import { Search, Trophy, UserCheck, UserPlus } from 'lucide-react';
import { HunterRank, SystemState } from '@/src/types/system';
import { buildSortedLeaderboard } from '@/src/data/mockHunters';
import { SystemCard } from '@/src/components/ui/SystemCard';
import { SystemWindowHeader } from '@/src/components/ui/SystemWindowHeader';

interface RankingsScreenProps {
  state: SystemState;
  onToggleFriend: (hunterId: string) => void;
}

const RANK_FILTERS: ('All' | HunterRank)[] = [
  'All',
  'S-Rank',
  'A-Rank',
  'B-Rank',
  'C-Rank',
  'D-Rank',
  'E-Rank',
];

export function RankingsScreen({ state, onToggleFriend }: RankingsScreenProps) {
  const [scope, setScope] = useState<'global' | 'friends'>('global');
  const [rankFilter, setRankFilter] = useState<'All' | HunterRank>('All');
  const [query, setQuery] = useState('');

  const { entries, userPosition, percentile } = useMemo(
    () => buildSortedLeaderboard(state.profile),
    [state.profile]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries.filter((entry) => {
      if (scope === 'friends' && !entry.isFriend && !entry.isCurrentUser) return false;
      if (rankFilter !== 'All' && entry.rank !== rankFilter) return false;
      if (
        q &&
        !entry.name.toLowerCase().includes(q) &&
        !entry.division.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [entries, scope, rankFilter, query]);

  return (
    <div className="space-y-4">
      <SystemCard tone="hero">
        <SystemWindowHeader title="ASSOCIATION RANKINGS" />

        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-[4px] bg-[rgba(var(--sys-accent-rgb),0.1)] border border-[rgba(var(--sys-accent-rgb),0.35)] text-[var(--sys-accent-text)] flex items-center justify-center shrink-0">
              <Trophy size={20} strokeWidth={1.75} />
            </div>
            <div className="min-w-0">
              <div className="text-[12px] font-medium text-slate-500 dark:text-[var(--sys-accent-muted)]">
                Hunter Association Standing
              </div>
              <div className="text-[20px] font-bold tabular-nums text-slate-900 dark:text-[#F0F7FF] dark:system-text-glow">
                Rank #{userPosition} of {entries.length}
              </div>
            </div>
          </div>

          <div className="text-right shrink-0 tabular-nums">
            <div className="text-[15px] font-bold text-[var(--sys-accent-text)]">
              Top {Math.max(1, 100 - percentile)}%
            </div>
            <div className="text-[12px] text-slate-500 dark:text-slate-400">
              Lv. {state.profile.level} · {state.profile.currentStreak}d streak
            </div>
          </div>
        </div>
      </SystemCard>

      <SystemCard>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="text-[16px] font-bold text-slate-900 dark:text-white">
            Association Rankings
          </h2>

          <div className="inline-flex items-center p-0.5 rounded-[4px] bg-slate-100 dark:bg-[#0B101B] border border-slate-200 dark:border-white/[0.08]">
            <button
              type="button"
              onClick={() => setScope('global')}
              className={`px-3.5 py-1.5 text-[12px] font-semibold rounded-[3px] whitespace-nowrap transition-colors ${
                scope === 'global'
                  ? 'bg-[var(--sys-accent-strong)] text-white'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Global
            </button>
            <button
              type="button"
              onClick={() => setScope('friends')}
              className={`px-3.5 py-1.5 text-[12px] font-semibold rounded-[3px] whitespace-nowrap transition-colors ${
                scope === 'friends'
                  ? 'bg-[var(--sys-accent-strong)] text-white'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Friends
            </button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-4">
          <div className="relative flex-1">
            <Search
              size={17}
              strokeWidth={1.75}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search hunter or guild"
              aria-label="Search hunter or guild"
              className="w-full min-h-[40px] pl-9 pr-3 rounded-[4px] border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0B101B] text-[13px] text-slate-900 dark:text-white placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sys-accent)]"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {RANK_FILTERS.map((tier) => (
              <button
                key={tier}
                type="button"
                onClick={() => setRankFilter(tier)}
                className={`px-2.5 py-1.5 text-[11px] font-semibold rounded-[4px] border whitespace-nowrap shrink-0 transition-colors ${
                  rankFilter === tier
                    ? 'border-[var(--sys-accent)] bg-[rgba(var(--sys-accent-rgb),0.12)] text-[var(--sys-accent-text)]'
                    : 'border-slate-200 dark:border-white/[0.08] bg-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tier}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-[32px_1fr_66px_58px_36px] gap-2 pb-2.5 border-b border-slate-200 dark:border-white/[0.06] text-[11px] font-semibold text-slate-500 dark:text-slate-400">
          <span>#</span>
          <span>Hunter</span>
          <span className="text-right">Tier</span>
          <span className="text-right">Streak</span>
          <span className="sr-only">Friend</span>
        </div>

        {filtered.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-[14px] font-semibold text-slate-900 dark:text-white">
              No matching hunters found
            </p>
            <p className="text-[12px] text-slate-500 dark:text-slate-400 mt-1">
              Clear your search filter or add hunters from the Global tab.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-200/80 dark:divide-white/[0.06]">
            {filtered.map((entry) => {
              const globalRankIndex = entries.findIndex((e) => e.id === entry.id) + 1;
              return (
                <div
                  key={entry.id}
                  className={`grid grid-cols-[32px_1fr_66px_58px_36px] gap-2 items-center py-3 -mx-2 px-2 rounded-[4px] ${
                    entry.isCurrentUser
                      ? 'bg-[rgba(var(--sys-accent-rgb),0.1)] border border-[rgba(var(--sys-accent-rgb),0.35)] my-1'
                      : ''
                  }`}
                >
                  <span className="text-[13px] font-semibold tabular-nums text-slate-500 dark:text-slate-400">
                    {globalRankIndex}
                  </span>

                  <div className="min-w-0">
                    <div className="text-[14px] font-semibold text-slate-900 dark:text-white truncate">
                      {entry.name}
                      {entry.isCurrentUser && (
                        <span className="text-[var(--sys-accent-text)] font-medium ml-1.5">(You)</span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate tabular-nums">
                      Lv. {entry.level} · {entry.division} · {entry.totalVolume.toLocaleString()} reps
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="inline-block px-2 py-0.5 rounded-[4px] border border-slate-200 dark:border-white/[0.08] text-[11px] font-semibold tabular-nums text-slate-800 dark:text-slate-200">
                      {entry.rank.replace('-Rank', '')}
                    </span>
                  </div>

                  <div className="text-right text-[13px] font-semibold tabular-nums text-slate-900 dark:text-white">
                    {entry.currentStreak}d
                  </div>

                  <div className="flex justify-end">
                    {!entry.isCurrentUser && (
                      <button
                        type="button"
                        onClick={() => onToggleFriend(entry.id)}
                        aria-label={
                          entry.isFriend
                            ? `Remove ${entry.name} from friends`
                            : `Add ${entry.name} to friends`
                        }
                        className={`w-8 h-8 rounded-[4px] inline-flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sys-accent)] ${
                          entry.isFriend
                            ? 'text-[var(--sys-accent-text)] hover:bg-[rgba(var(--sys-accent-rgb),0.1)]'
                            : 'text-slate-400 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        {entry.isFriend ? (
                          <UserCheck size={17} strokeWidth={1.75} />
                        ) : (
                          <UserPlus size={17} strokeWidth={1.75} />
                        )}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </SystemCard>
    </div>
  );
}
