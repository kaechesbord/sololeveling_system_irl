import { useCallback, useEffect, useState } from 'react';
import {
  DailyQuestState,
  DifficultyMode,
  ExerciseSlot,
  ExerciseVariantId,
  ReminderSchedule,
  SlotProgress,
  StatKey,
  SystemAlert,
  SystemState,
  ThemeMode,
} from '@/src/types/system';
import { EXERCISE_CATALOG } from '@/src/data/exercises';
import {
  applyXpAndLevelUp,
  BASE_STAT_VALUE,
  getCountdownToMidnight,
  getDailyClearBonusXp,
  getDailyVariantRotation,
  getLocalDateKey,
  getSlotBaseXp,
  getTargetForVariant,
  getYesterdayDateKey,
  MAX_SYSTEM_STONES,
} from '@/src/utils/systemMath';

const STORAGE_KEY = 'arise_system_state_v2';

function createDailyQuestForDate(
  dateKey: string,
  level: number,
  difficulty: DifficultyMode,
  useKneePushups: boolean,
  preferPlankOverRun: boolean,
  rotationSeed = 0
): DailyQuestState {
  const variants = getDailyVariantRotation(
    dateKey,
    useKneePushups,
    preferPlankOverRun,
    rotationSeed
  );

  const buildSlot = (slot: ExerciseSlot): SlotProgress => {
    const variantId = variants[slot];
    return {
      slot,
      variantId,
      completedValue: 0,
      targetValue: getTargetForVariant(variantId, level, difficulty),
      xpAwarded: false,
    };
  };

  return {
    dateKey,
    slots: {
      push: buildSlot('push'),
      pull_posterior: buildSlot('pull_posterior'),
      legs_core: buildSlot('legs_core'),
      cardio_run: buildSlot('cardio_run'),
    },
    dailyClearClaimed: false,
    claimedXpAmount: 0,
  };
}

function createInitialState(): SystemState {
  const today = getLocalDateKey();
  return {
    profile: {
      id: 'hunter-player',
      name: 'Player 01',
      title: 'Awakened Division',
      level: 1,
      currentXp: 0,
      totalXpEarned: 0,
      statPointsAvailable: 0,
      stats: {
        strength: BASE_STAT_VALUE,
        endurance: BASE_STAT_VALUE,
        discipline: BASE_STAT_VALUE,
      },
      currentStreak: 0,
      systemStones: 0,
      difficulty: 'standard',
      useKneePushups: false,
      preferPlankOverRun: false,
      theme: 'dark',
      topInsetPx: 0,
      highscores: {
        longestStreak: 0,
        highestSingleDayReps: 0,
        totalLifetimeReps: 0,
        totalLifetimeSteps: 0,
        totalLifetimeCardioSeconds: 0,
        questsCleared: 0,
      },
      reminders: [
        { id: 'morning', label: 'Morning Briefing', time: '08:30', enabled: true },
        { id: 'midday', label: 'Midday Check-in', time: '14:00', enabled: true },
        { id: 'evening', label: 'Evening Warning', time: '20:30', enabled: true },
      ],
      friendIds: ['hunter-jinwoo', 'hunter-hae', 'hunter-jinho', 'hunter-kim', 'hunter-lee'],
      lastClearedDateKey: null,
    },
    dailyQuest: createDailyQuestForDate(today, 1, 'standard', false, false),
    penaltyQuest: {
      active: false,
      triggeredDateKey: null,
      tasks: {
        mobilityMinutes: 0,
        mobilityTarget: 10,
        walkSteps: 0,
        walkTargetSteps: 1500,
      },
    },
    simulatedEveningWarning: false,
  };
}

function processDayRollover(
  state: SystemState,
  targetDateKey: string
): {
  nextState: SystemState;
  rolloverAlert: SystemAlert | null;
} {
  if (state.dailyQuest.dateKey === targetDateKey) {
    return { nextState: state, rolloverAlert: null };
  }

  const yesterdayKey = getYesterdayDateKey(new Date(`${targetDateKey}T12:00:00`));
  const missedPreviousDay =
    !state.dailyQuest.dailyClearClaimed &&
    state.profile.lastClearedDateKey !== state.dailyQuest.dateKey &&
    (state.profile.currentStreak > 0 ||
      state.dailyQuest.dateKey === yesterdayKey ||
      Object.values(state.dailyQuest.slots).some((s) => s.completedValue > 0));

  const nextProfile = { ...state.profile };
  let nextPenalty = { ...state.penaltyQuest };
  let rolloverAlert: SystemAlert | null = null;

  if (missedPreviousDay && !state.penaltyQuest.active) {
    if (nextProfile.systemStones > 0 && nextProfile.currentStreak > 0) {
      nextProfile.systemStones -= 1;
      rolloverAlert = {
        id: `stone-${Date.now()}`,
        tone: 'info',
        title: 'System Stone Consumed',
        message: `Streak of ${nextProfile.currentStreak} days preserved after missed quest cycle.`,
      };
    } else {
      nextProfile.currentStreak = 0;
      nextPenalty = {
        active: true,
        triggeredDateKey: targetDateKey,
        tasks: {
          mobilityMinutes: 0,
          mobilityTarget: 10,
          walkSteps: 0,
          walkTargetSteps: 1500,
        },
      };
      rolloverAlert = {
        id: `penalty-${Date.now()}`,
        tone: 'warning',
        title: 'Penalty Zone Activated',
        message: 'Previous Daily Quest expired incomplete. Complete Penalty Recovery to restore full XP.',
      };
    }
  } else {
    rolloverAlert = {
      id: `newday-${Date.now()}`,
      tone: 'info',
      title: 'New Daily Quest Issued',
      message: 'Today’s 4-slot muscle-group rotation is ready.',
    };
  }

  const nextDaily = createDailyQuestForDate(
    targetDateKey,
    nextProfile.level,
    nextProfile.difficulty,
    nextProfile.useKneePushups,
    nextProfile.preferPlankOverRun
  );

  return {
    nextState: {
      ...state,
      profile: nextProfile,
      dailyQuest: nextDaily,
      penaltyQuest: nextPenalty,
      simulatedEveningWarning: false,
    },
    rolloverAlert,
  };
}

function loadInitialState(): { state: SystemState; initialAlert: SystemAlert | null } {
  const fallback = createInitialState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { state: fallback, initialAlert: null };
    const parsed = JSON.parse(raw) as SystemState;
    if (!parsed?.profile || !parsed?.dailyQuest?.slots) {
      return { state: fallback, initialAlert: null };
    }
    parsed.profile.topInsetPx = parsed.profile.topInsetPx ?? 0;
    const today = getLocalDateKey();
    const { nextState, rolloverAlert } = processDayRollover(parsed, today);
    return { state: nextState, initialAlert: rolloverAlert };
  } catch {
    return { state: fallback, initialAlert: null };
  }
}

export function useSystemState() {
  const [loaded] = useState(() => loadInitialState());
  const [state, setState] = useState<SystemState>(loaded.state);
  const [alerts, setAlerts] = useState<SystemAlert[]>(() =>
    loaded.initialAlert ? [loaded.initialAlert] : []
  );

  const pushAlert = useCallback((alert: Omit<SystemAlert, 'id'>) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setAlerts((prev) => [{ ...alert, id }, ...prev].slice(0, 3));
  }, []);

  const dismissAlert = useCallback((id: string) => {
    setAlerts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  useEffect(() => {
    const isDark = state.profile.theme === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [state]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      const today = getLocalDateKey();
      setState((prev) => {
        if (prev.dailyQuest.dateKey === today) return prev;
        const { nextState, rolloverAlert } = processDayRollover(prev, today);
        if (rolloverAlert) {
          setAlerts((curr) => [rolloverAlert, ...curr].slice(0, 3));
        }
        return nextState;
      });
    }, 15000);
    return () => window.clearInterval(timer);
  }, []);

  const logSlot = useCallback(
    (slot: ExerciseSlot, delta: number) => {
      let gainedLevelAlert: Omit<SystemAlert, 'id'> | null = null;

      setState((prev) => {
        if (prev.dailyQuest.dailyClearClaimed) return prev;
        const currentSlot = prev.dailyQuest.slots[slot];
        const meta = EXERCISE_CATALOG[currentSlot.variantId];
        const clampedNext = Math.max(0, Math.round(currentSlot.completedValue + delta));

        if (clampedNext === currentSlot.completedValue) return prev;

        const actualDiff = clampedNext - currentSlot.completedValue;
        const hitTargetNow = clampedNext >= currentSlot.targetValue && !currentSlot.xpAwarded;

        const nextProfile = { ...prev.profile };
        const nextHighscores = { ...prev.profile.highscores };

        if (meta.unit === 'reps') {
          nextHighscores.totalLifetimeReps = Math.max(
            0,
            nextHighscores.totalLifetimeReps + actualDiff
          );
        } else if (meta.unit === 'steps') {
          nextHighscores.totalLifetimeSteps = Math.max(
            0,
            nextHighscores.totalLifetimeSteps + actualDiff
          );
        } else {
          nextHighscores.totalLifetimeCardioSeconds = Math.max(
            0,
            nextHighscores.totalLifetimeCardioSeconds + actualDiff
          );
        }

        const updatedSlots = {
          ...prev.dailyQuest.slots,
          [slot]: {
            ...currentSlot,
            completedValue: clampedNext,
            xpAwarded: currentSlot.xpAwarded || hitTargetNow,
          },
        };

        const todayRepSum = (['push', 'pull_posterior', 'legs_core'] as ExerciseSlot[]).reduce(
          (sum, key) => sum + updatedSlots[key].completedValue,
          0
        );

        if (todayRepSum > nextHighscores.highestSingleDayReps) {
          nextHighscores.highestSingleDayReps = todayRepSum;
        }

        nextProfile.highscores = nextHighscores;

        if (hitTargetNow) {
          const baseXp = getSlotBaseXp(
            slot,
            nextProfile.stats,
            nextProfile.difficulty,
            prev.penaltyQuest.active
          );
          const leveled = applyXpAndLevelUp(nextProfile.level, nextProfile.currentXp, baseXp);
          nextProfile.level = leveled.newLevel;
          nextProfile.currentXp = leveled.newXp;
          nextProfile.totalXpEarned += baseXp;
          nextProfile.statPointsAvailable += leveled.statPointsGained;

          if (leveled.levelsGained > 0) {
            gainedLevelAlert = {
              tone: 'success',
              title: `Level Up · Level ${leveled.newLevel}`,
              message: `Earned ${leveled.statPointsGained} Stat Points. Allocate them in Status.`,
            };
          }
        }

        return {
          ...prev,
          profile: nextProfile,
          dailyQuest: {
            ...prev.dailyQuest,
            slots: updatedSlots,
          },
        };
      });

      if (gainedLevelAlert) {
        pushAlert(gainedLevelAlert);
      }
    },
    [pushAlert]
  );

  const swapSlotVariant = useCallback(
    (slot: ExerciseSlot, variantId: ExerciseVariantId) => {
      setState((prev) => {
        if (prev.dailyQuest.dailyClearClaimed) return prev;
        const prevSlot = prev.dailyQuest.slots[slot];
        if (prevSlot.variantId === variantId) return prev;

        const prevUnit = EXERCISE_CATALOG[prevSlot.variantId].unit;
        const nextUnit = EXERCISE_CATALOG[variantId].unit;
        const nextTarget = getTargetForVariant(
          variantId,
          prev.profile.level,
          prev.profile.difficulty
        );

        return {
          ...prev,
          dailyQuest: {
            ...prev.dailyQuest,
            slots: {
              ...prev.dailyQuest.slots,
              [slot]: {
                ...prevSlot,
                variantId,
                targetValue: nextTarget,
                completedValue: prevUnit === nextUnit ? prevSlot.completedValue : 0,
                xpAwarded: prevUnit === nextUnit ? prevSlot.xpAwarded : false,
              },
            },
          },
        };
      });
    },
    []
  );

  const shuffleDailyRotation = useCallback(() => {
    setState((prev) => {
      if (prev.dailyQuest.dailyClearClaimed) return prev;
      const seed = Math.floor(Math.random() * 100) + 1;
      const nextVariants = getDailyVariantRotation(
        prev.dailyQuest.dateKey,
        prev.profile.useKneePushups,
        prev.profile.preferPlankOverRun,
        seed
      );

      const nextSlots = { ...prev.dailyQuest.slots };
      (['push', 'pull_posterior', 'legs_core'] as ExerciseSlot[]).forEach((slot) => {
        const variantId = nextVariants[slot];
        nextSlots[slot] = {
          ...nextSlots[slot],
          variantId,
          targetValue: getTargetForVariant(
            variantId,
            prev.profile.level,
            prev.profile.difficulty
          ),
        };
      });

      return {
        ...prev,
        dailyQuest: {
          ...prev.dailyQuest,
          slots: nextSlots,
        },
      };
    });
  }, []);

  const claimDailyClear = useCallback(() => {
    let outcomeAlert: Omit<SystemAlert, 'id'> | null = null;

    setState((prev) => {
      if (prev.dailyQuest.dailyClearClaimed) return prev;
      const allDone = Object.values(prev.dailyQuest.slots).every(
        (s) => s.completedValue >= s.targetValue
      );
      if (!allDone) return prev;

      const bonusXp = getDailyClearBonusXp(
        prev.profile.level,
        prev.profile.currentStreak,
        prev.profile.stats,
        prev.profile.difficulty,
        prev.penaltyQuest.active
      );

      const newStreak = prev.profile.currentStreak + 1;
      let nextStones = prev.profile.systemStones;
      let earnedStone = false;

      if (newStreak > 0 && newStreak % 7 === 0 && nextStones < MAX_SYSTEM_STONES) {
        nextStones += 1;
        earnedStone = true;
      }

      const leveled = applyXpAndLevelUp(prev.profile.level, prev.profile.currentXp, bonusXp);

      outcomeAlert = {
        tone: 'success',
        title:
          leveled.levelsGained > 0
            ? `Daily Quest Cleared · Level ${leveled.newLevel}`
            : 'Daily Quest Cleared',
        message: earnedStone
          ? `+${bonusXp} XP granted. 7-day milestone reached: +1 System Stone acquired.`
          : leveled.levelsGained > 0
            ? `+${bonusXp} XP granted and +${leveled.statPointsGained} Stat Points unlocked.`
            : `+${bonusXp} XP granted. Current streak extended to ${newStreak} days.`,
      };

      return {
        ...prev,
        profile: {
          ...prev.profile,
          level: leveled.newLevel,
          currentXp: leveled.newXp,
          totalXpEarned: prev.profile.totalXpEarned + bonusXp,
          statPointsAvailable: prev.profile.statPointsAvailable + leveled.statPointsGained,
          currentStreak: newStreak,
          systemStones: nextStones,
          lastClearedDateKey: prev.dailyQuest.dateKey,
          highscores: {
            ...prev.profile.highscores,
            longestStreak: Math.max(prev.profile.highscores.longestStreak, newStreak),
            questsCleared: prev.profile.highscores.questsCleared + 1,
          },
        },
        dailyQuest: {
          ...prev.dailyQuest,
          dailyClearClaimed: true,
          claimedXpAmount: bonusXp,
        },
        simulatedEveningWarning: false,
      };
    });

    if (outcomeAlert) {
      pushAlert(outcomeAlert);
    }
  }, [pushAlert]);

  const logPenaltyTask = useCallback(
    (task: 'mobility' | 'walk', delta: number) => {
      let clearedAlert: Omit<SystemAlert, 'id'> | null = null;

      setState((prev) => {
        if (!prev.penaltyQuest.active) return prev;
        const tasks = { ...prev.penaltyQuest.tasks };

        if (task === 'mobility') {
          tasks.mobilityMinutes = Math.max(
            0,
            Math.min(tasks.mobilityTarget, Math.round(tasks.mobilityMinutes + delta))
          );
        } else {
          tasks.walkSteps = Math.max(
            0,
            Math.min(tasks.walkTargetSteps, Math.round(tasks.walkSteps + delta))
          );
        }

        const isResolved =
          tasks.mobilityMinutes >= tasks.mobilityTarget &&
          tasks.walkSteps >= tasks.walkTargetSteps;

        if (isResolved) {
          clearedAlert = {
            tone: 'success',
            title: 'Penalty Recovery Complete',
            message: 'Penalty Zone lifted. Full Daily Quest XP rate has been restored.',
          };
        }

        return {
          ...prev,
          penaltyQuest: {
            ...prev.penaltyQuest,
            active: !isResolved,
            tasks,
          },
        };
      });

      if (clearedAlert) {
        pushAlert(clearedAlert);
      }
    },
    [pushAlert]
  );

  const allocateStat = useCallback((statKey: StatKey) => {
    setState((prev) => {
      if (prev.profile.statPointsAvailable <= 0) return prev;
      return {
        ...prev,
        profile: {
          ...prev.profile,
          statPointsAvailable: prev.profile.statPointsAvailable - 1,
          stats: {
            ...prev.profile.stats,
            [statKey]: prev.profile.stats[statKey] + 1,
          },
        },
      };
    });
  }, []);

  const syncSlotTargets = (
    prev: SystemState,
    difficulty: DifficultyMode
  ): DailyQuestState => {
    if (prev.dailyQuest.dailyClearClaimed) return prev.dailyQuest;
    const nextSlots = { ...prev.dailyQuest.slots };
    (Object.keys(nextSlots) as ExerciseSlot[]).forEach((slot) => {
      const item = nextSlots[slot];
      nextSlots[slot] = {
        ...item,
        targetValue: getTargetForVariant(item.variantId, prev.profile.level, difficulty),
      };
    });
    return { ...prev.dailyQuest, slots: nextSlots };
  };

  const toggleKneePushups = useCallback(() => {
    setState((prev) => {
      const nextKnee = !prev.profile.useKneePushups;
      const nextPushVariant: ExerciseVariantId = nextKnee ? 'knee_pushups' : 'pushups';
      const nextSlots = { ...prev.dailyQuest.slots };

      if (!prev.dailyQuest.dailyClearClaimed) {
        nextSlots.push = {
          ...nextSlots.push,
          variantId: nextPushVariant,
          targetValue: getTargetForVariant(
            nextPushVariant,
            prev.profile.level,
            prev.profile.difficulty
          ),
        };
      }

      return {
        ...prev,
        profile: { ...prev.profile, useKneePushups: nextKnee },
        dailyQuest: { ...prev.dailyQuest, slots: nextSlots },
      };
    });
  }, []);

  const setPreferPlankOverRun = useCallback((preferPlank: boolean) => {
    setState((prev) => {
      const nextVariant: ExerciseVariantId = preferPlank ? 'plank' : 'running';
      const nextSlots = { ...prev.dailyQuest.slots };

      if (!prev.dailyQuest.dailyClearClaimed && nextSlots.cardio_run.variantId !== nextVariant) {
        nextSlots.cardio_run = {
          ...nextSlots.cardio_run,
          variantId: nextVariant,
          completedValue: 0,
          xpAwarded: false,
          targetValue: getTargetForVariant(
            nextVariant,
            prev.profile.level,
            prev.profile.difficulty
          ),
        };
      }

      return {
        ...prev,
        profile: { ...prev.profile, preferPlankOverRun: preferPlank },
        dailyQuest: { ...prev.dailyQuest, slots: nextSlots },
      };
    });
  }, []);

  const setDifficulty = useCallback((difficulty: DifficultyMode) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, difficulty },
      dailyQuest: syncSlotTargets(prev, difficulty),
    }));
  }, []);

  const setTheme = useCallback((theme: ThemeMode) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, theme },
    }));
  }, []);

  const setTopInsetPx = useCallback((topInsetPx: number) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, topInsetPx },
    }));
  }, []);

  const updateHunterName = useCallback((name: string) => {
    const trimmed = name.trim().slice(0, 18);
    if (!trimmed) return;
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, name: trimmed },
    }));
  }, []);

  const toggleFriend = useCallback((hunterId: string) => {
    setState((prev) => {
      const exists = prev.profile.friendIds.includes(hunterId);
      const nextFriends = exists
        ? prev.profile.friendIds.filter((id) => id !== hunterId)
        : [...prev.profile.friendIds, hunterId];
      return {
        ...prev,
        profile: { ...prev.profile, friendIds: nextFriends },
      };
    });
  }, []);

  const updateReminder = useCallback(
    (id: ReminderSchedule['id'], patch: Partial<ReminderSchedule>) => {
      setState((prev) => ({
        ...prev,
        profile: {
          ...prev.profile,
          reminders: prev.profile.reminders.map((r) => (r.id === id ? { ...r, ...patch } : r)),
        },
      }));
    },
    []
  );

  const previewReminder = useCallback(
    async (id: ReminderSchedule['id']) => {
      const slots = Object.values(state.dailyQuest.slots);
      const remaining = slots.filter((s) => s.completedValue < s.targetValue).length;
      const countdown = getCountdownToMidnight();

      let title = 'System Alert';
      let message = '';
      let tone: SystemAlert['tone'] = 'info';

      if (id === 'morning') {
        title = 'Morning Briefing';
        message = 'System Alert: New Daily Quest issued.';
      } else if (id === 'midday') {
        title = 'Midday Check-in';
        message =
          remaining === 0
            ? 'Progress check: All 4 exercises complete. Ready to claim.'
            : `Progress check: ${remaining}/4 exercises remaining.`;
      } else {
        title = 'Evening Warning';
        tone = remaining > 0 ? 'warning' : 'info';
        message =
          remaining === 0
            ? 'Daily Quest secured ahead of midnight expiration.'
            : `Warning: ${countdown.hoursRemainingDecimal} hours left before Daily Quest expiration.`;
      }

      pushAlert({ tone, title, message });

      if (typeof window !== 'undefined' && 'Notification' in window) {
        try {
          if (Notification.permission === 'granted') {
            new Notification(title, { body: message });
          } else if (Notification.permission !== 'denied') {
            const perm = await Notification.requestPermission();
            if (perm === 'granted') {
              new Notification(title, { body: message });
            }
          }
        } catch {
          // Ignore browser notification restrictions inside iframes
        }
      }
    },
    [pushAlert, state.dailyQuest.slots]
  );

  const toggleSimulatedEveningWarning = useCallback(() => {
    setState((prev) => ({
      ...prev,
      simulatedEveningWarning: !prev.simulatedEveningWarning,
    }));
  }, []);

  const simulateDayRollover = useCallback(
    (mode: 'cleared' | 'missed') => {
      let alertToShow: SystemAlert | null = null;

      setState((prev) => {
        const fakeYesterday = '2099-01-01';
        const today = getLocalDateKey();

        const prepared: SystemState = {
          ...prev,
          dailyQuest: {
            ...prev.dailyQuest,
            dateKey: fakeYesterday,
            dailyClearClaimed: mode === 'cleared',
          },
          profile: {
            ...prev.profile,
            lastClearedDateKey: mode === 'cleared' ? fakeYesterday : null,
          },
        };

        const { nextState, rolloverAlert } = processDayRollover(prepared, today);
        alertToShow = rolloverAlert;
        return nextState;
      });

      if (alertToShow) {
        pushAlert(alertToShow);
      }
    },
    [pushAlert]
  );

  const resetSystemProfile = useCallback(() => {
    const fresh = createInitialState();
    setState((prev) => ({
      ...fresh,
      profile: {
        ...fresh.profile,
        theme: prev.profile.theme,
      },
    }));
    pushAlert({
      tone: 'info',
      title: 'System Reinitialized',
      message: 'Hunter profile reset to Level 1 baseline.',
    });
  }, [pushAlert]);

  return {
    state,
    alerts,
    dismissAlert,
    pushAlert,
    logSlot,
    swapSlotVariant,
    shuffleDailyRotation,
    claimDailyClear,
    logPenaltyTask,
    allocateStat,
    toggleKneePushups,
    setPreferPlankOverRun,
    setDifficulty,
    setTheme,
    setTopInsetPx,
    updateHunterName,
    toggleFriend,
    updateReminder,
    previewReminder,
    toggleSimulatedEveningWarning,
    simulateDayRollover,
    resetSystemProfile,
  };
}
