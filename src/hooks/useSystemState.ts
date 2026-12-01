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
  VariantLogEntry,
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
import {
  dispatchPushNotification,
  getPushPermissionState,
  isNativeNotificationPlatform,
  PushPermissionState,
  registerNotificationServiceWorker,
  requestPushPermission,
  scheduleNativeTestNotification,
  syncNativeDailyReminders,
  syncPushPermissionState,
} from '@/src/utils/notifications';
import {
  NOTIFIED_STORAGE_KEY,
  savePersistentItem,
  SYSTEM_STORAGE_KEY,
} from '@/src/utils/persistentStorage';

const STORAGE_KEY = SYSTEM_STORAGE_KEY;

function snapshotSlotToLogs(
  logs: Partial<Record<ExerciseVariantId, VariantLogEntry>> | undefined,
  slotProgress: SlotProgress
): Partial<Record<ExerciseVariantId, VariantLogEntry>> {
  const existing = logs?.[slotProgress.variantId];
  return {
    ...(logs ?? {}),
    [slotProgress.variantId]: {
      completedValue: slotProgress.completedValue,
      xpAwarded: slotProgress.xpAwarded,
      ...(existing?.customTargetValue !== undefined
        ? { customTargetValue: existing.customTargetValue }
        : {}),
    },
  };
}

function buildSlotFromVariantLogs(
  slot: ExerciseSlot,
  variantId: ExerciseVariantId,
  logs: Partial<Record<ExerciseVariantId, VariantLogEntry>> | undefined,
  level: number,
  difficulty: DifficultyMode
): SlotProgress {
  const entry = logs?.[variantId];
  const defaultTarget = getTargetForVariant(variantId, level, difficulty);
  return {
    slot,
    variantId,
    completedValue: entry?.completedValue ?? 0,
    targetValue: entry?.customTargetValue ?? defaultTarget,
    xpAwarded: entry?.xpAwarded ?? false,
  };
}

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
    variantLogs: {},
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
    parsed.dailyQuest.variantLogs = parsed.dailyQuest.variantLogs ?? {};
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
  const [pushPermission, setPushPermission] = useState<PushPermissionState>(() =>
    getPushPermissionState()
  );

  const pushAlert = useCallback((alert: Omit<SystemAlert, 'id'>) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setAlerts((prev) => [{ ...alert, id }, ...prev].slice(0, 3));
  }, []);

  const dismissAlert = useCallback((id: string) => {
    setAlerts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const enablePushNotifications = useCallback(async () => {
    const nextPerm = await requestPushPermission();
    setPushPermission(nextPerm);
    if (nextPerm === 'granted') {
      if (isNativeNotificationPlatform()) {
        await syncNativeDailyReminders(state.profile.reminders);
        await scheduleNativeTestNotification({
          title: 'System Push Alerts Active',
          body: 'Daily Morning, Midday, and Evening reminders are now scheduled.',
          delayMs: 1500,
        });
      } else {
        await dispatchPushNotification({
          title: 'System Push Alerts Active',
          body: 'Morning, midday, and evening quest reminders will appear as push notifications.',
          tag: 'system-push-enabled',
        });
      }
      pushAlert({
        tone: 'success',
        title: 'Push Notifications Enabled',
        message: isNativeNotificationPlatform()
          ? 'Daily quest reminders are scheduled natively with Doze bypass.'
          : 'Daily quest alerts will now deliver as device push notifications.',
      });
    } else if (nextPerm === 'denied') {
      pushAlert({
        tone: 'warning',
        title: 'Notification Permission Denied',
        message: isNativeNotificationPlatform()
          ? 'Allow notifications for Solo System in Android App Settings to receive reminders.'
          : 'Enable notifications in your browser site settings to receive push alerts.',
      });
    }
    return nextPerm;
  }, [pushAlert, state.profile.reminders]);

  useEffect(() => {
    let mounted = true;
    if (isNativeNotificationPlatform()) {
      syncPushPermissionState().then((perm) => {
        if (!mounted) return;
        setPushPermission(perm);
        if (perm === 'granted') {
          syncNativeDailyReminders(state.profile.reminders);
        }
      });
    } else {
      registerNotificationServiceWorker();
      setPushPermission(getPushPermissionState());
    }
    return () => {
      mounted = false;
    };
    // Run initialization once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const isDark = state.profile.theme === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
    const snapshot: SystemState = {
      ...state,
      lastSavedAt: Date.now(),
    };
    savePersistentItem(STORAGE_KEY, JSON.stringify(snapshot));
  }, [state]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      const now = new Date();
      const today = getLocalDateKey(now);

      setState((prev) => {
        if (prev.dailyQuest.dateKey === today) return prev;
        const { nextState, rolloverAlert } = processDayRollover(prev, today);
        if (rolloverAlert) {
          setAlerts((curr) => [rolloverAlert, ...curr].slice(0, 3));
          dispatchPushNotification({
            title: rolloverAlert.title,
            body: rolloverAlert.message,
            tag: `rollover-${today}`,
            urgent: rolloverAlert.tone === 'warning',
          });
        }
        return nextState;
      });

      // On native Capacitor builds, OS AlarmManager handles daily scheduled reminders in the background
      if (isNativeNotificationPlatform()) {
        return;
      }

      // Web fallback: check scheduled Morning / Midday / Evening reminders against current HH:mm
      const currentHm = `${String(now.getHours()).padStart(2, '0')}:${String(
        now.getMinutes()
      ).padStart(2, '0')}`;

      let sentMap: Record<string, boolean> = {};
      try {
        const rawSent = localStorage.getItem(NOTIFIED_STORAGE_KEY);
        if (rawSent) sentMap = JSON.parse(rawSent) as Record<string, boolean>;
      } catch {
        sentMap = {};
      }

      const remaining = Object.values(state.dailyQuest.slots).filter(
        (s) => s.completedValue < s.targetValue
      ).length;
      const countdown = getCountdownToMidnight(now);

      state.profile.reminders.forEach((reminder) => {
        if (!reminder.enabled || reminder.time !== currentHm) return;
        const fireKey = `${today}:${reminder.id}`;
        if (sentMap[fireKey]) return;

        sentMap[fireKey] = true;
        savePersistentItem(NOTIFIED_STORAGE_KEY, JSON.stringify(sentMap));

        let title = reminder.label;
        let message = '';
        let urgent = false;

        if (reminder.id === 'morning') {
          message = 'System Alert: New Daily Quest issued.';
        } else if (reminder.id === 'midday') {
          message =
            remaining === 0
              ? 'Progress check: All 4 exercises complete. Ready to claim.'
              : `Progress check: ${remaining}/4 exercises remaining.`;
        } else {
          urgent = remaining > 0;
          message =
            remaining === 0
              ? 'Daily Quest secured ahead of midnight expiration.'
              : `Warning: ${countdown.hoursRemainingDecimal} hours left before Daily Quest expiration.`;
        }

        pushAlert({ tone: urgent ? 'warning' : 'info', title, message });
        dispatchPushNotification({
          title,
          body: message,
          tag: `reminder-${reminder.id}`,
          urgent,
        });
      });
    }, 15000);
    return () => window.clearInterval(timer);
  }, [pushAlert, state.dailyQuest.slots, state.profile.reminders]);

  const applyCompletedValue = useCallback(
    (slot: ExerciseSlot, computeTargetValue: (currentCompleted: number) => number) => {
      let gainedLevelAlert: Omit<SystemAlert, 'id'> | null = null;

      setState((prev) => {
        if (prev.dailyQuest.dailyClearClaimed) return prev;
        const currentSlot = prev.dailyQuest.slots[slot];
        const meta = EXERCISE_CATALOG[currentSlot.variantId];
        const clampedNext = Math.max(0, Math.round(computeTargetValue(currentSlot.completedValue)));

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

        const updatedSlot: SlotProgress = {
          ...currentSlot,
          completedValue: clampedNext,
          xpAwarded: currentSlot.xpAwarded || hitTargetNow,
        };

        const updatedSlots = {
          ...prev.dailyQuest.slots,
          [slot]: updatedSlot,
        };

        const updatedVariantLogs = snapshotSlotToLogs(prev.dailyQuest.variantLogs, updatedSlot);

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
            variantLogs: updatedVariantLogs,
          },
        };
      });

      if (gainedLevelAlert) {
        pushAlert(gainedLevelAlert);
      }
    },
    [pushAlert]
  );

  const logSlot = useCallback(
    (slot: ExerciseSlot, delta: number) => {
      applyCompletedValue(slot, (current) => current + delta);
    },
    [applyCompletedValue]
  );

  const setSlotValue = useCallback(
    (slot: ExerciseSlot, exactValue: number) => {
      applyCompletedValue(slot, () => exactValue);
    },
    [applyCompletedValue]
  );

  const updateSlotTarget = useCallback(
    (slot: ExerciseSlot, nextTarget: number | null) => {
      let gainedLevelAlert: Omit<SystemAlert, 'id'> | null = null;

      setState((prev) => {
        if (prev.dailyQuest.dailyClearClaimed) return prev;
        const currentSlot = prev.dailyQuest.slots[slot];
        const meta = EXERCISE_CATALOG[currentSlot.variantId];
        const defaultTarget = getTargetForVariant(
          currentSlot.variantId,
          prev.profile.level,
          prev.profile.difficulty
        );

        const minTarget = meta.unit === 'steps' ? 100 : 1;
        const maxTarget = Math.max(meta.maxTarget * 2, 50000);
        const resolvedTarget =
          nextTarget === null
            ? defaultTarget
            : Math.max(minTarget, Math.min(maxTarget, Math.round(nextTarget)));

        if (resolvedTarget === currentSlot.targetValue && nextTarget !== null) {
          return prev;
        }

        const hitTargetNow = currentSlot.completedValue >= resolvedTarget && !currentSlot.xpAwarded;
        const nextProfile = { ...prev.profile };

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

        const existingEntry = prev.dailyQuest.variantLogs?.[currentSlot.variantId];
        const nextEntry: VariantLogEntry = {
          completedValue: currentSlot.completedValue,
          xpAwarded: currentSlot.xpAwarded || hitTargetNow,
          ...(nextTarget !== null ? { customTargetValue: resolvedTarget } : {}),
        };

        // Keep existing customTargetValue cleared if nextTarget === null
        const nextVariantLogs = {
          ...(prev.dailyQuest.variantLogs ?? {}),
          [currentSlot.variantId]:
            nextTarget === null
              ? {
                  completedValue: existingEntry?.completedValue ?? currentSlot.completedValue,
                  xpAwarded: existingEntry?.xpAwarded ?? (currentSlot.xpAwarded || hitTargetNow),
                }
              : nextEntry,
        };

        return {
          ...prev,
          profile: nextProfile,
          dailyQuest: {
            ...prev.dailyQuest,
            slots: {
              ...prev.dailyQuest.slots,
              [slot]: {
                ...currentSlot,
                targetValue: resolvedTarget,
                xpAwarded: currentSlot.xpAwarded || hitTargetNow,
              },
            },
            variantLogs: nextVariantLogs,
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

        // Snapshot outgoing exercise so its logged reps/steps never get overwritten or lost
        const nextLogs = snapshotSlotToLogs(prev.dailyQuest.variantLogs, prevSlot);
        const restoredSlot = buildSlotFromVariantLogs(
          slot,
          variantId,
          nextLogs,
          prev.profile.level,
          prev.profile.difficulty
        );

        return {
          ...prev,
          dailyQuest: {
            ...prev.dailyQuest,
            slots: {
              ...prev.dailyQuest.slots,
              [slot]: restoredSlot,
            },
            variantLogs: nextLogs,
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

      let nextLogs = prev.dailyQuest.variantLogs ?? {};
      (['push', 'pull_posterior', 'legs_core'] as ExerciseSlot[]).forEach((slot) => {
        nextLogs = snapshotSlotToLogs(nextLogs, prev.dailyQuest.slots[slot]);
      });

      const nextSlots = { ...prev.dailyQuest.slots };
      (['push', 'pull_posterior', 'legs_core'] as ExerciseSlot[]).forEach((slot) => {
        const variantId = nextVariants[slot];
        nextSlots[slot] = buildSlotFromVariantLogs(
          slot,
          variantId,
          nextLogs,
          prev.profile.level,
          prev.profile.difficulty
        );
      });

      return {
        ...prev,
        dailyQuest: {
          ...prev.dailyQuest,
          slots: nextSlots,
          variantLogs: nextLogs,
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
      const customTarget = prev.dailyQuest.variantLogs?.[item.variantId]?.customTargetValue;
      nextSlots[slot] = {
        ...item,
        targetValue:
          customTarget ?? getTargetForVariant(item.variantId, prev.profile.level, difficulty),
      };
    });
    return { ...prev.dailyQuest, slots: nextSlots };
  };

  const toggleKneePushups = useCallback(() => {
    setState((prev) => {
      const nextKnee = !prev.profile.useKneePushups;
      const nextPushVariant: ExerciseVariantId = nextKnee ? 'knee_pushups' : 'pushups';
      const nextSlots = { ...prev.dailyQuest.slots };
      let nextLogs = prev.dailyQuest.variantLogs ?? {};

      if (!prev.dailyQuest.dailyClearClaimed && nextSlots.push.variantId !== nextPushVariant) {
        nextLogs = snapshotSlotToLogs(nextLogs, nextSlots.push);
        nextSlots.push = buildSlotFromVariantLogs(
          'push',
          nextPushVariant,
          nextLogs,
          prev.profile.level,
          prev.profile.difficulty
        );
      }

      return {
        ...prev,
        profile: { ...prev.profile, useKneePushups: nextKnee },
        dailyQuest: { ...prev.dailyQuest, slots: nextSlots, variantLogs: nextLogs },
      };
    });
  }, []);

  const setPreferPlankOverRun = useCallback((preferPlank: boolean) => {
    setState((prev) => {
      const nextVariant: ExerciseVariantId = preferPlank ? 'plank' : 'running';
      const nextSlots = { ...prev.dailyQuest.slots };
      let nextLogs = prev.dailyQuest.variantLogs ?? {};

      if (!prev.dailyQuest.dailyClearClaimed && nextSlots.cardio_run.variantId !== nextVariant) {
        nextLogs = snapshotSlotToLogs(nextLogs, nextSlots.cardio_run);
        nextSlots.cardio_run = buildSlotFromVariantLogs(
          'cardio_run',
          nextVariant,
          nextLogs,
          prev.profile.level,
          prev.profile.difficulty
        );
      }

      return {
        ...prev,
        profile: { ...prev.profile, preferPlankOverRun: preferPlank },
        dailyQuest: { ...prev.dailyQuest, slots: nextSlots, variantLogs: nextLogs },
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
    async (id: ReminderSchedule['id'], patch: Partial<ReminderSchedule>) => {
      const nextReminders = state.profile.reminders.map((r) =>
        r.id === id ? { ...r, ...patch } : r
      );

      setState((prev) => ({
        ...prev,
        profile: {
          ...prev.profile,
          reminders: prev.profile.reminders.map((r) => (r.id === id ? { ...r, ...patch } : r)),
        },
      }));

      if (isNativeNotificationPlatform()) {
        let perm = await syncPushPermissionState();
        if (patch.enabled === true && perm !== 'granted') {
          perm = await requestPushPermission();
        }
        setPushPermission(perm);

        if (perm === 'granted') {
          await syncNativeDailyReminders(nextReminders);
        } else if (patch.enabled === true && perm === 'denied') {
          pushAlert({
            tone: 'warning',
            title: 'Notification Permission Denied',
            message: 'Allow notifications in Android App Settings to schedule daily reminders.',
          });
        }
      }
    },
    [pushAlert, state.profile.reminders]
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

      if (isNativeNotificationPlatform()) {
        let perm = await syncPushPermissionState();
        if (perm !== 'granted') {
          perm = await requestPushPermission();
          setPushPermission(perm);
        }

        if (perm === 'granted') {
          await scheduleNativeTestNotification({
            title,
            body: message,
            delayMs: 3500,
          });
          pushAlert({
            tone,
            title: `${title} Scheduled`,
            message: 'Native push test scheduled for 3.5 seconds from now. You can minimize or lock the screen.',
          });
        } else {
          pushAlert({
            tone: 'warning',
            title: 'Notification Permission Denied',
            message: 'Grant notification permission in Android settings to test native push alerts.',
          });
        }
        return;
      }

      pushAlert({ tone, title, message });

      let perm = getPushPermissionState();
      if (perm === 'default') {
        perm = await requestPushPermission();
        setPushPermission(perm);
      }
      if (perm === 'granted') {
        await dispatchPushNotification({
          title,
          body: message,
          tag: `system-preview-${id}`,
          urgent: tone === 'warning',
        });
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
    pushPermission,
    enablePushNotifications,
    dismissAlert,
    pushAlert,
    logSlot,
    setSlotValue,
    updateSlotTarget,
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
