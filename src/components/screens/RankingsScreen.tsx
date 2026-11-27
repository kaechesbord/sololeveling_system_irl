import React, { useMemo, useState } from 'react';
import { Search, Trophy, UserCheck, UserPlus } from 'lucide-react';
import { HunterRank, SystemState } from '@/src/types/system';
import { buildSortedLeaderboard } from '@/src/data/mockHunters';
import { SystemCard } from '@/src/components/ui/SystemCard';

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
      {/* Standing Summary */}
      <SystemCard>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-[6px] bg-[#3B82F6]/10 border border-[#3B82F6]/40 text-[#3B82F6] flex items-center justify-center shrink-0">
              <Trophy size={18} strokeWidth={1.75} />
            </div>
            <div className="min-w-0">
              <div className="text-[12px] font-medium text-[#6B7280] dark:text-[#94A3B8]">
                Hunter Association Standing
              </div>
              <div className="text-[18px] font-bold tabular-nums text-[#1F2937] dark:text-[#F8FAFC]">
                Rank #{userPosition} of {entries.length}
              </div>
            </div>
          </div>

          <div className="text-right shrink-0 tabular-nums">
            <div className="text-[14px] font-semibold text-[#3B82F6]">
              Top {Math.max(1, 100 - percentile)}%
            </div>
            <div className="text-[12px] text-[#6B7280] dark:text-[#94A3B8]">
              Lv. {state.profile.level} · {state.profile.currentStreak}d streak
            </div>
          </div>
        </div>
      </SystemCard>

      {/* Filter Controls & Leaderboard Table */}
      <SystemCard>
        <div className="flex items-center justify-between gap-2 mb-3">
          <h2 className="text-[15px] font-semibold text-[#1F2937] dark:text-[#F8FAFC]">
            Association Rankings
          </h2>

          {/* Global / Friends segmented control */}
          <div className="inline-flex items-center p-0.5 rounded-[6px] bg-[#FAFAFA] dark:bg-[#0F172A] border border-[#E5E7EB] dark:border-[#334155]">
            <button
              type="button"
              onClick={() => setScope('global')}
              className={`px-3 py-1.5 text-[12px] font-medium rounded-[6px] whitespace-nowrap transition-colors ${
                scope === 'global'
                  ? 'bg-[#3B82F6] text-[#FFFFFF]'
                  : 'text-[#6B7280] dark:text-[#94A3B8] hover:text-[#1F2937] dark:hover:text-[#F8FAFC]'
              }`}
            >
              Global
            </button>
            <button
              type="button"
              onClick={() => setScope('friends')}
              className={`px-3 py-1.5 text-[12px] font-medium rounded-[6px] whitespace-nowrap transition-colors ${
                scope === 'friends'
                  ? 'bg-[#3B82F6] text-[#FFFFFF]'
                  : 'text-[#6B7280] dark:text-[#94A3B8] hover:text-[#1F2937] dark:hover:text-[#F8FAFC]'
              }`}
            >
              Friends
            </button>
          </div>
        </div>

        {/* Search & Rank Tier filter */}
        <div className="space-y-2.5 mb-4">
          <div className="relative">
            <Search
              size={18}
              strokeWidth={1.75}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#6B7280] dark:text-[#94A3B8] pointer-events-none"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search hunter or guild"
              aria-label="Search hunter or guild"
              className="w-full min-h-[40px] pl-9 pr-3 rounded-[6px] border border-[#E5E7EB] dark:border-[#334155] bg-[#FAFAFA] dark:bg-[#0F172A] text-[13px] text-[#1F2937] dark:text-[#F8FAFC] placeholder:text-[#6B7280] dark:placeholder:text-[#94A3B8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {RANK_FILTERS.map((tier) => (
              <button
                key={tier}
                type="button"
                onClick={() => setRankFilter(tier)}
                className={`px-2.5 py-1 text-[11px] font-semibold rounded-[6px] border whitespace-nowrap shrink-0 transition-colors ${
                  rankFilter === tier
                    ? 'border-[#3B82F6] bg-[#3B82F6]/10 text-[#3B82F6]'
                    : 'border-[#E5E7EB] dark:border-[#334155] bg-transparent text-[#6B7280] dark:text-[#94A3B8] hover:text-[#1F2937] dark:hover:text-[#F8FAFC]'
                }`}
              >
                {tier}
              </button>
            ))}
          </div>
        </div>

        {/* Table Header */}
        <div className="grid grid-cols-[28px_1fr_62px_52px_34px] gap-2 pb-2 border-b border-[#E5E7EB] dark:border-[#334155] text-[11px] font-semibold text-[#6B7280] dark:text-[#94A3B8]">
          <span>#</span>
          <span>Hunter</span>
          <span className="text-right">Tier</span>
          <span className="text-right">Streak</span>
          <span className="sr-only">Friend</span>
        </div>

        {filtered.length === 0 ? (
          <div className="py-10 text-center">
            <p className="text-[14px] font-medium text-[#1F2937] dark:text-[#F8FAFC]">
              No matching hunters found
            </p>
            <p className="text-[12px] text-[#6B7280] dark:text-[#94A3B8] mt-1">
              Clear your search filter or add hunters from the Global tab.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#E5E7EB] dark:divide-[#334155]">
            {filtered.map((entry) => {
              const globalRankIndex = entries.findIndex((e) => e.id === entry.id) + 1;
              return (
                <div
                  key={entry.id}
                  className={`grid grid-cols-[28px_1fr_62px_52px_34px] gap-2 items-center py-3 -mx-2 px-2 rounded-[6px] ${
                    entry.isCurrentUser
                      ? 'bg-[#3B82F6]/10 border border-[#3B82F6]/40 my-1'
                      : ''
                  }`}
                >
                  <span className="text-[13px] font-semibold tabular-nums text-[#6B7280] dark:text-[#94A3B8]">
                    {globalRankIndex}
                  </span>

                  <div className="min-w-0">
                    <div className="text-[13px] font-semibold text-[#1F2937] dark:text-[#F8FAFC] truncate">
                      {entry.name}
                      {entry.isCurrentUser && (
                        <span className="text-[#3B82F6] font-medium ml-1.5">(You)</span>
                      )}
                    </div>
                    <div className="text-[11px] text-[#6B7280] dark:text-[#94A3B8] truncate tabular-nums">
                      Lv. {entry.level} · {entry.totalVolume.toLocaleString()} reps
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="inline-block px-1.5 py-0.5 rounded-[6px] border border-[#E5E7EB] dark:border-[#334155] text-[11px] font-semibold tabular-nums text-[#1F2937] dark:text-[#F8FAFC]">
                      {entry.rank.replace('-Rank', '')}
                    </span>
                  </div>

                  <div className="text-right text-[13px] font-semibold tabular-nums text-[#1F2937] dark:text-[#F8FAFC]">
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
                        className={`w-8 h-8 rounded-[6px] inline-flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] ${
                          entry.isFriend
                            ? 'text-[#3B82F6] hover:bg-[#3B82F6]/10'
                            : 'text-[#6B7280] dark:text-[#94A3B8] hover:text-[#1F2937] dark:hover:text-[#F8FAFC]'
                        }`}
                      >
                        {entry.isFriend ? (
                          <UserCheck size={18} strokeWidth={1.75} className="scale-90" />
                        ) : (
                          <UserPlus size={18} strokeWidth={1.75} className="scale-90" />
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
