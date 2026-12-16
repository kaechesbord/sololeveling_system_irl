import { useCallback, useEffect, useRef, useState } from 'react';
import { LocalNotifications } from '@capacitor/local-notifications';
import {
  BlessedBoxReward,
  BossRaidState,
  CustomThemeMode,
  DailyHabitsState,
  DailyQuestState,
  DifficultyMode,
  ExerciseSlot,
  ExerciseVariantId,
  HiddenQuestState,
  JobChangeState,
  Language,
  ReminderSchedule,
  ShopItemId,
  SlotProgress,
  StatKey,
  SystemAlert,
  SystemSoundType,
  SystemState,
  ThemeMode,
  TitleId,
  VariantLogEntry,
  WorkoutPreset,
} from '@/src/types/system';
import { getTranslations } from '@/src/i18n/translations';
import { EXERCISE_CATALOG } from '@/src/data/exercises';
import { HIDDEN_QUEST_TEMPLATES, SHOP_ITEMS, TITLES_BY_ID } from '@/src/data/rpgData';
import {
  applyXpAndLevelUp,
  BASE_STAT_VALUE,
  getAgilityEfficiencyBonus,
  getCountdownToMidnight,
  getDailyClearBonusXp,
  getDailyClearGold,
  getDailyVariantRotation,
  getHiddenQuestChance,
  getIntelligenceGlobalBonus,
  getLocalDateKey,
  getMaxFatigueShields,
  getSlotBaseXp,
  getTargetForVariant,
  getYesterdayDateKey,
  INTEL_PROGRESS_PER_STAT,
  MAX_DAILY_REST_REWARDS,
  SENSE_PROGRESS_PER_STAT,
  VITALITY_PROGRESS_PER_STAT,
} from '@/src/utils/systemMath';
import {
  cancelNativeSuddenQuestNotification,
  dispatchPushNotification,
  getPushPermissionState,
  getSoundTypeForReminder,
  isNativeNotificationPlatform,
  playSystemSound,
  PushPermissionState,
  registerNotificationServiceWorker,
  requestPushPermission,
  scheduleNativeSuddenQuestNotification,
  scheduleNativeTestNotification,
  setMasterVolume,
  syncNativeDailyReminders,
  syncPushPermissionState,
  unlockSystemAudio,
} from '@/src/utils/notifications';
import {
  NOTIFIED_STORAGE_KEY,
  savePersistentItem,
  SYSTEM_STORAGE_KEY,
} from '@/src/utils/persistentStorage';
import { stopNativePedometerConsumer } from '@/src/hooks/usePedometer';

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
  difficulty: DifficultyMode,
  jobChangeActive = false,
  manaReduced = false
): SlotProgress {
  const entry = logs?.[variantId];
  const defaultTarget = getTargetForVariant(variantId, level, difficulty, {
    jobChangeActive,
    manaReduced,
  });
  return {
    slot,
    variantId,
    completedValue: entry?.completedValue ?? 0,
    targetValue: entry?.customTargetValue ?? defaultTarget,
    xpAwarded: entry?.xpAwarded ?? false,
    manaReduced,
  };
}

function createDailyQuestForDate(
  dateKey: string,
  level: number,
  difficulty: DifficultyMode,
  useKneePushups: boolean,
  preferPlankOverRun: boolean,
  rotationSeed = 0,
  jobChangeActive = false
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
      targetValue: getTargetForVariant(variantId, level, difficulty, {
        jobChangeActive,
      }),
      xpAwarded: false,
      manaReduced: false,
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
    claimedGoldAmount: 0,
    senseRollAttempted: false,
    restRewardsClaimed: 0,
    scheduledSuddenQuestAt: null,
    scheduledSuddenQuestRolled: false,
  };
}

function createInitialBossRaid(): BossRaidState {
  return {
    active: false,
    startedAt: null,
    expiresAt: null,
    pushupsDone: 0,
    squatsDone: 0,
    coreDone: 0,
    targetTotal: 260,
    claimed: false,
  };
}

function createInitialState(): SystemState {
  const today = getLocalDateKey();
  return {
    profile: {
      id: 'hunter-player',
      name: 'Player 01',
      hunterClass: 'E-Rank Hunter',
      title: 'Awakened',
      level: 1,
      currentXp: 0,
      totalXpEarned: 0,
      gold: 0,
      statPointsAvailable: 0,
      stats: {
        strength: BASE_STAT_VALUE,
        agility: BASE_STAT_VALUE,
        vitality: BASE_STAT_VALUE,
        sense: BASE_STAT_VALUE,
        intelligence: BASE_STAT_VALUE,
      },
      senseProgress: 0,
      intelProgress: 0,
      vitalityProgress: 0,
      currentStreak: 0,
      systemStones: 1,
      fatigueShields: {
        current: 1,
        streakCycleDays: 0,
      },
      difficulty: 'standard',
      useKneePushups: false,
      preferPlankOverRun: false,
      theme: 'dark',
      customTheme: 'system_blue',
      language: 'en',
      masterVolume: 0.85,
      topInsetPx: 0,
      highscores: {
        longestStreak: 0,
        highestSingleDayReps: 0,
        totalLifetimeReps: 0,
        totalLifetimeSteps: 0,
        totalLifetimeCardioSeconds: 0,
        questsCleared: 0,
        earlyClearsCount: 0,
        penaltiesCleared: 0,
        dungeonsCleared: 0,
      },
      reminders: [
        { id: 'morning', label: 'Morning Briefing', time: '08:30', enabled: true },
        { id: 'midday', label: 'Midday Check-in', time: '14:00', enabled: true },
        { id: 'evening', label: 'Evening Warning', time: '20:30', enabled: true },
      ],
      friendIds: ['hunter-jinwoo', 'hunter-hae', 'hunter-jinho', 'hunter-kim', 'hunter-lee'],
      lastClearedDateKey: null,
      customPresets: [],
    },
    dailyQuest: createDailyQuestForDate(today, 1, 'standard', false, false),
    dailyHabits: {
      dateKey: today,
      hydrationMet: false,
      sleepMet: false,
    },
    hiddenQuest: null,
    bossRaid: createInitialBossRaid(),
    penaltyQuest: {
      active: false,
      triggeredDateKey: null,
      previousStreak: 0,
      escalated: false,
      tasks: {
        mobilityMinutes: 0,
        mobilityTarget: 10,
        walkSteps: 0,
        walkTargetSteps: 1500,
      },
    },
    inventory: {
      mana_potion: 0,
      stealth_stone: 0,
      blessed_box: 0,
      dungeon_key: 0,
      elixir_of_life: 0,
    },
    activeEffects: {
      xpBoostUntil: null,
      stealthUntil: null,
      restPassDateKey: null,
    },
    titles: {
      unlocked: ['awakened'],
      equipped: 'awakened',
    },
    jobChangeState: {
      status: 'locked',
      daysCompleted: 0,
      lastCompletedDateKey: null,
    },
    simulatedEveningWarning: false,
  };
}

function normalizeSystemState(raw: SystemState): SystemState {
  const base = createInitialState();
  const rawProfile = raw.profile as unknown as Record<string, unknown>;
  const rawStats = (rawProfile?.stats ?? {}) as Record<string, number>;

  const migratedStats = {
    strength: rawStats.strength ?? BASE_STAT_VALUE,
    agility: rawStats.agility ?? rawStats.endurance ?? BASE_STAT_VALUE,
    vitality: rawStats.vitality ?? rawStats.endurance ?? BASE_STAT_VALUE,
    sense: rawStats.sense ?? BASE_STAT_VALUE,
    intelligence: rawStats.intelligence ?? rawStats.discipline ?? BASE_STAT_VALUE,
  };

  const maxShields = getMaxFatigueShields(migratedStats.vitality);
  const legacyStones = raw.profile?.systemStones ?? 1;
  const migratedShields = raw.profile?.fatigueShields ?? {
    current: Math.max(0, Math.min(maxShields, legacyStones)),
    streakCycleDays: (raw.profile?.currentStreak ?? 0) % 7,
  };

  const level = raw.profile?.level ?? 1;
  const migratedJobState: JobChangeState = raw.jobChangeState ?? {
    status: level >= 20 ? 'available' : 'locked',
    daysCompleted: 0,
    lastCompletedDateKey: null,
  };

  if (level >= 20 && migratedJobState.status === 'locked') {
    migratedJobState.status = 'available';
  }

  const unlockedTitles = new Set<TitleId>(raw.titles?.unlocked ?? ['awakened']);
  unlockedTitles.add('awakened');
  if ((raw.profile?.highscores?.longestStreak ?? 0) >= 7) {
    unlockedTitles.add('wolf_slayer');
  }
  if ((raw.profile?.highscores?.penaltiesCleared ?? 0) >= 1) {
    unlockedTitles.add('overcame_adversity');
  }
  if ((raw.profile?.highscores?.earlyClearsCount ?? 0) >= 5) {
    unlockedTitles.add('early_awakener');
  }
  if ((raw.profile?.highscores?.dungeonsCleared ?? 0) >= 1) {
    unlockedTitles.add('dungeon_conqueror');
  }
  if (migratedJobState.status === 'completed') {
    unlockedTitles.add('shadow_monarch');
  }

  const equippedTitle: TitleId = unlockedTitles.has(raw.titles?.equipped)
    ? raw.titles.equipped
    : 'awakened';

  const normalizedDailyHabits: DailyHabitsState =
    raw.dailyHabits && raw.dailyHabits.dateKey === raw.dailyQuest.dateKey
      ? raw.dailyHabits
      : {
          dateKey: raw.dailyQuest.dateKey,
          hydrationMet: false,
          sleepMet: false,
        };

  return {
    ...base,
    ...raw,
    profile: {
      ...base.profile,
      ...raw.profile,
      hunterClass:
        raw.profile?.hunterClass ??
        (migratedJobState.status === 'completed' ? 'Shadow Monarch' : 'E-Rank Hunter'),
      title: TITLES_BY_ID[equippedTitle]?.name ?? 'Awakened',
      gold: raw.profile?.gold ?? 0,
      stats: migratedStats,
      senseProgress: raw.profile?.senseProgress ?? 0,
      intelProgress: raw.profile?.intelProgress ?? 0,
      vitalityProgress: raw.profile?.vitalityProgress ?? 0,
      fatigueShields: migratedShields,
      systemStones: migratedShields.current,
      customTheme:
        migratedJobState.status === 'completed'
          ? (raw.profile?.customTheme ?? 'system_blue')
          : 'system_blue',
      language: raw.profile?.language === 'bs' ? 'bs' : 'en',
      masterVolume:
        typeof raw.profile?.masterVolume === 'number' && Number.isFinite(raw.profile.masterVolume)
          ? Math.max(0, Math.min(1, raw.profile.masterVolume))
          : 0.85,
      topInsetPx: raw.profile?.topInsetPx ?? 0,
      customPresets: raw.profile?.customPresets ?? [],
      highscores: {
        ...base.profile.highscores,
        ...raw.profile?.highscores,
      },
    },
    dailyQuest: {
      ...raw.dailyQuest,
      variantLogs: raw.dailyQuest.variantLogs ?? {},
      claimedGoldAmount: raw.dailyQuest.claimedGoldAmount ?? 0,
      senseRollAttempted: raw.dailyQuest.senseRollAttempted ?? false,
      restRewardsClaimed: raw.dailyQuest.restRewardsClaimed ?? 0,
      scheduledSuddenQuestAt: raw.dailyQuest.scheduledSuddenQuestAt ?? null,
      scheduledSuddenQuestRolled: raw.dailyQuest.scheduledSuddenQuestRolled ?? false,
    },
    dailyHabits: normalizedDailyHabits,
    hiddenQuest: raw.hiddenQuest ?? null,
    bossRaid: raw.bossRaid ?? createInitialBossRaid(),
    penaltyQuest: {
      active: Boolean(raw.penaltyQuest?.active),
      triggeredDateKey: raw.penaltyQuest?.triggeredDateKey ?? null,
      previousStreak:
        typeof raw.penaltyQuest?.previousStreak === 'number' &&
        Number.isFinite(raw.penaltyQuest.previousStreak)
          ? Math.max(0, Math.floor(raw.penaltyQuest.previousStreak))
          : 0,
      escalated: Boolean(raw.penaltyQuest?.escalated),
      tasks: {
        mobilityMinutes: raw.penaltyQuest?.tasks?.mobilityMinutes ?? 0,
        mobilityTarget: raw.penaltyQuest?.tasks?.mobilityTarget ?? 10,
        walkSteps: raw.penaltyQuest?.tasks?.walkSteps ?? 0,
        walkTargetSteps: raw.penaltyQuest?.tasks?.walkTargetSteps ?? 1500,
      },
    },
    inventory: {
      ...base.inventory,
      ...(raw.inventory ?? {}),
    },
    activeEffects: {
      ...base.activeEffects,
      ...(raw.activeEffects ?? {}),
    },
    titles: {
      unlocked: Array.from(unlockedTitles),
      equipped: equippedTitle,
    },
    jobChangeState: migratedJobState,
  };
}

function processDayRollover(
  state: SystemState,
  targetDateKey: string
): {
  nextState: SystemState;
  rolloverAlert: SystemAlert | null;
} {
  const now = new Date();
  let nextHidden = state.hiddenQuest;
  if (nextHidden && nextHidden.dateKey !== targetDateKey) {
    nextHidden = null;
  }

  let nextBoss = state.bossRaid;
  if (nextBoss.active && nextBoss.expiresAt && now.getTime() > nextBoss.expiresAt && !nextBoss.claimed) {
    nextBoss = createInitialBossRaid();
  }

  const stealthActive =
    state.activeEffects.stealthUntil !== null && state.activeEffects.stealthUntil > now.getTime();
  const nextEffects = {
    ...state.activeEffects,
    xpBoostUntil:
      state.activeEffects.xpBoostUntil && state.activeEffects.xpBoostUntil > now.getTime()
        ? state.activeEffects.xpBoostUntil
        : null,
    stealthUntil: stealthActive ? state.activeEffects.stealthUntil : null,
  };

  if (state.dailyQuest.dateKey === targetDateKey) {
    return {
      nextState: {
        ...state,
        hiddenQuest: nextHidden,
        bossRaid: nextBoss,
        activeEffects: nextEffects,
      },
      rolloverAlert: null,
    };
  }

  const prevDateKey = state.dailyQuest.dateKey;
  const yesterdayKey = getYesterdayDateKey(new Date(`${targetDateKey}T12:00:00`));
  const usedRestPass = state.activeEffects.restPassDateKey === prevDateKey;
  const hadStealthProtection =
    state.activeEffects.stealthUntil !== null && state.activeEffects.stealthUntil > Date.now() - 86400000;

  const missedPreviousDay =
    !state.dailyQuest.dailyClearClaimed &&
    !usedRestPass &&
    !hadStealthProtection &&
    state.profile.lastClearedDateKey !== prevDateKey &&
    (state.profile.currentStreak > 0 ||
      prevDateKey === yesterdayKey ||
      Object.values(state.dailyQuest.slots).some((s) => s.completedValue > 0));

  const nextProfile = {
    ...state.profile,
    fatigueShields: { ...state.profile.fatigueShields },
  };
  let nextPenalty = { ...state.penaltyQuest };
  let nextJobChange = { ...state.jobChangeState };
  let rolloverAlert: SystemAlert | null = null;

  const isBs = nextProfile.language === 'bs';

  if (usedRestPass) {
    rolloverAlert = {
      id: `restpass-${Date.now()}`,
      tone: 'info',
      title: isBs ? 'Dan za Oporavak Priznat' : 'Recovery Rest Pass Honored',
      message: isBs
        ? `Streak od ${nextProfile.currentStreak} dana je sačuvan. Stigao je novi Dnevni Quest.`
        : `Streak of ${nextProfile.currentStreak} days preserved cleanly. New Daily Quest issued.`,
    };
  } else if (hadStealthProtection && !state.dailyQuest.dailyClearClaimed) {
    rolloverAlert = {
      id: `stealth-${Date.now()}`,
      tone: 'info',
      title: isBs ? 'Zaštita Kamena Skrivanja' : 'Stealth Stone Protection',
      message: isBs
        ? 'Kazneni tajmer je preskočen dok je Skriveni Mod bio aktivan.'
        : 'Penalty timer bypassed while Stealth Mode was active.',
    };
  } else if (state.penaltyQuest.active) {
    // Unresolved Penalty rolled over to a second+ day: streak stays 0 and penalty escalates to -75%
    nextProfile.currentStreak = 0;
    nextProfile.fatigueShields.streakCycleDays = 0;
    nextPenalty = {
      ...state.penaltyQuest,
      previousStreak: 0,
      escalated: true,
    };
    rolloverAlert = {
      id: `penalty-escalated-${Date.now()}`,
      tone: 'warning',
      title: isBs ? 'Kaznena Zona Eskalirala (-75%)' : 'Penalty Zone Escalated (-75%)',
      message: isBs
        ? 'Kazneni Oporavak nije završen istog dana. Kazna je sada -75% XP i Golda dok ga ne završiš.'
        : 'Penalty Recovery was not cleared on day one. Rewards are now reduced by 75% until cleared.',
    };
  } else if (missedPreviousDay) {
    if (nextProfile.fatigueShields.current > 0) {
      nextProfile.fatigueShields.current -= 1;
      nextProfile.systemStones = nextProfile.fatigueShields.current;
      rolloverAlert = {
        id: `shield-${Date.now()}`,
        tone: 'info',
        title: isBs ? 'Štit od Umora Iskorišten' : 'Fatigue Shield Consumed',
        message: isBs
          ? `Vitalnost je zaštitila tvoj ${nextProfile.currentStreak}d streak i spriječila Kaznenu Zonu.`
          : `Vitality protected your ${nextProfile.currentStreak}d streak and prevented the Penalty Zone.`,
      };
    } else {
      const lostStreak = nextProfile.currentStreak;
      nextProfile.currentStreak = 0;
      nextProfile.fatigueShields.streakCycleDays = 0;
      nextPenalty = {
        active: true,
        triggeredDateKey: targetDateKey,
        previousStreak: lostStreak,
        escalated: false,
        tasks: {
          mobilityMinutes: 0,
          mobilityTarget: 10,
          walkSteps: 0,
          walkTargetSteps: 1500,
        },
      };
      if (nextJobChange.status === 'active') {
        nextJobChange = {
          status: 'failed',
          daysCompleted: 0,
          lastCompletedDateKey: null,
        };
      }
      const redeemableDays = Math.floor(lostStreak / 2);
      rolloverAlert = {
        id: `penalty-${Date.now()}`,
        tone: 'warning',
        title: isBs ? 'Kaznena Zona Aktivirana' : 'Penalty Zone Activated',
        message: isBs
          ? redeemableDays > 0
            ? `Quest je istekao bez Štita. Završi Kazneni Oporavak danas da vratiš +${redeemableDays}d streaka (50%) i izbjegneš -75% kaznu.`
            : 'Prethodni Dnevni Quest je istekao bez Štita od Umora. Završi Kazneni Oporavak danas ili kazna raste na -75%.'
          : redeemableDays > 0
            ? `Daily Quest expired without a Shield. Clear Penalty Recovery today to restore +${redeemableDays}d streak (50%) and prevent -75% escalation.`
            : 'Previous Daily Quest expired without a Fatigue Shield. Clear Penalty Recovery today or rewards drop by 75% tomorrow.',
      };
    }
  } else {
    rolloverAlert = {
      id: `newday-${Date.now()}`,
      tone: 'info',
      title: isBs ? 'Stigao Novi Dnevni Quest' : 'New Daily Quest Issued',
      message: isBs
        ? 'Današnje 4 vježbe za cijelo tijelo su spremne.'
        : 'Today’s 4-slot muscle-group rotation is ready.',
    };
  }

  const nextDaily = createDailyQuestForDate(
    targetDateKey,
    nextProfile.level,
    nextProfile.difficulty,
    nextProfile.useKneePushups,
    nextProfile.preferPlankOverRun,
    0,
    nextJobChange.status === 'active'
  );

  return {
    nextState: {
      ...state,
      profile: nextProfile,
      dailyQuest: nextDaily,
      dailyHabits: {
        dateKey: targetDateKey,
        hydrationMet: false,
        sleepMet: false,
      },
      hiddenQuest: null,
      bossRaid: nextBoss,
      penaltyQuest: nextPenalty,
      activeEffects: {
        ...nextEffects,
        restPassDateKey: null,
      },
      jobChangeState: nextJobChange,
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
    const normalized = normalizeSystemState(parsed);
    const today = getLocalDateKey();
    const { nextState, rolloverAlert } = processDayRollover(normalized, today);
    return { state: nextState, initialAlert: rolloverAlert };
  } catch {
    return { state: fallback, initialAlert: null };
  }
}

function createHiddenQuestForDate(dateKey: string, now = Date.now()): HiddenQuestState {
  const template =
    HIDDEN_QUEST_TEMPLATES[Math.floor(Math.random() * HIDDEN_QUEST_TEMPLATES.length)];
  return {
    ...template,
    id: `hq-${now}`,
    dateKey,
    completedValue: 0,
    expiresAt: now + 15 * 60 * 1000,
    status: 'active',
  };
}

function maybeSpawnHiddenQuest(
  state: SystemState,
  forceAttempt = false
): { hiddenQuest: HiddenQuestState | null; triggered: boolean } {
  if (state.hiddenQuest) {
    return { hiddenQuest: state.hiddenQuest, triggered: false };
  }
  if (!forceAttempt && state.dailyQuest.senseRollAttempted) {
    return { hiddenQuest: null, triggered: false };
  }

  const chance = getHiddenQuestChance(state.profile.stats.sense, state.titles.equipped);
  if (Math.random() > chance) {
    return { hiddenQuest: null, triggered: false };
  }

  return { hiddenQuest: createHiddenQuestForDate(state.dailyQuest.dateKey), triggered: true };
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
  const [lastBlessedReward, setLastBlessedReward] = useState<BlessedBoxReward | null>(null);
  const stateRef = useRef<SystemState>(state);
  stateRef.current = state;

  useEffect(() => {
    setMasterVolume(state.profile.masterVolume);
  }, [state.profile.masterVolume]);

  const pushAlert = useCallback((alert: Omit<SystemAlert, 'id'>) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setAlerts((prev) => [{ ...alert, id }, ...prev].slice(0, 3));
    if (alert.soundType !== 'none') {
      const resolvedSound: SystemSoundType =
        alert.soundType ??
        (alert.tone === 'warning'
          ? 'urgent_warning'
          : alert.tone === 'success'
            ? 'quest_complete'
            : 'banner_ping');
      playSystemSound(resolvedSound);
    }
  }, []);

  const dismissAlert = useCallback((id: string) => {
    setAlerts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const clearBlessedReward = useCallback(() => {
    setLastBlessedReward(null);
  }, []);

  const enablePushNotifications = useCallback(async () => {
    const lang = state.profile.language;
    const isBs = lang === 'bs';
    const nextPerm = await requestPushPermission();
    setPushPermission(nextPerm);
    if (nextPerm === 'granted') {
      const stealthActive =
        state.activeEffects.stealthUntil !== null && state.activeEffects.stealthUntil > Date.now();
      if (isNativeNotificationPlatform()) {
        const effectiveReminders = stealthActive
          ? state.profile.reminders.map((r) => ({ ...r, enabled: false }))
          : state.profile.reminders;
        await syncNativeDailyReminders(effectiveReminders, lang);
        await scheduleNativeTestNotification({
          title: isBs ? 'Sistem Push Obavijesti Aktivne' : 'System Push Alerts Active',
          body: stealthActive
            ? isBs
              ? 'Push uključen (pauzirano dok traje Kamen Skrivanja).'
              : 'Push enabled (currently paused while Stealth Stone is active).'
            : isBs
              ? 'Jutarnji, podnevni i večernji podsjetnici su sada zakazani.'
              : 'Daily Morning, Midday, and Evening reminders are now scheduled.',
          delayMs: 1500,
        });
      } else {
        await dispatchPushNotification({
          title: isBs ? 'Sistem Push Obavijesti Aktivne' : 'System Push Alerts Active',
          body: isBs
            ? 'Jutarnji, podnevni i večernji podsjetnici stizat će kao push obavijesti.'
            : 'Morning, midday, and evening quest reminders will appear as push notifications.',
          tag: 'system-push-enabled',
        });
      }
      pushAlert({
        tone: 'success',
        title: isBs ? 'Push Obavijesti Uključene' : 'Push Notifications Enabled',
        message: isNativeNotificationPlatform()
          ? isBs
            ? 'Dnevni podsjetnici su zakazani na uređaju.'
            : 'Daily quest reminders are scheduled natively with Doze bypass.'
          : isBs
            ? 'Dnevna upozorenja sada stižu kao push obavijesti.'
            : 'Daily quest alerts will now deliver as device push notifications.',
      });
    } else if (nextPerm === 'denied') {
      pushAlert({
        tone: 'warning',
        title: isBs ? 'Dozvola za Obavijesti Odbijena' : 'Notification Permission Denied',
        message: isNativeNotificationPlatform()
          ? isBs
            ? 'Dozvoli obavijesti za Solo System u Postavkama mobitela.'
            : 'Allow notifications for Solo System in Android App Settings to receive reminders.'
          : isBs
            ? 'Uključi obavijesti u postavkama preglednika.'
            : 'Enable notifications in your browser site settings to receive push alerts.',
      });
    }
    return nextPerm;
  }, [pushAlert, state.activeEffects.stealthUntil, state.profile.language, state.profile.reminders]);

  useEffect(() => {
    let mounted = true;
    const stealthActive =
      state.activeEffects.stealthUntil !== null && state.activeEffects.stealthUntil > Date.now();

    if (isNativeNotificationPlatform()) {
      syncPushPermissionState().then((perm) => {
        if (!mounted) return;
        setPushPermission(perm);
        if (perm === 'granted') {
          const effective = stealthActive
            ? state.profile.reminders.map((r) => ({ ...r, enabled: false }))
            : state.profile.reminders;
          syncNativeDailyReminders(effective, state.profile.language);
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
    const isMonarch =
      state.jobChangeState.status === 'completed' &&
      state.profile.customTheme === 'shadow_monarch';
    document.documentElement.classList.toggle('dark', isDark);
    document.documentElement.classList.toggle('theme-monarch', isMonarch);

    const snapshot: SystemState = {
      ...state,
      lastSavedAt: Date.now(),
    };
    savePersistentItem(STORAGE_KEY, JSON.stringify(snapshot));
  }, [state]);

  // Schedule a daily background Sudden Quest encounter when notifications are enabled
  useEffect(() => {
    const now = Date.now();
    const stealthPaused =
      state.activeEffects.stealthUntil !== null && state.activeEffects.stealthUntil > now;

    if (
      stealthPaused ||
      state.hiddenQuest ||
      state.dailyQuest.senseRollAttempted ||
      state.dailyQuest.dailyClearClaimed
    ) {
      if (isNativeNotificationPlatform()) {
        cancelNativeSuddenQuestNotification();
      }
      return;
    }

    if (pushPermission !== 'granted') return;

    if (!state.dailyQuest.scheduledSuddenQuestRolled) {
      const chance = getHiddenQuestChance(state.profile.stats.sense, state.titles.equipped);
      const nowDate = new Date(now);
      const endOfDayCap = new Date(nowDate);
      endOfDayCap.setHours(21, 30, 0, 0);

      let targetAt: number | null = null;
      if (Math.random() <= chance && now < endOfDayCap.getTime() - 15 * 60 * 1000) {
        const minDelayMs = 25 * 60 * 1000;
        const maxDelayMs = Math.max(minDelayMs, Math.min(110 * 60 * 1000, endOfDayCap.getTime() - now));
        const delayMs = minDelayMs + Math.floor(Math.random() * Math.max(1, maxDelayMs - minDelayMs));
        targetAt = now + delayMs;
      }

      setState((prev) => {
        if (prev.dailyQuest.scheduledSuddenQuestRolled) return prev;
        return {
          ...prev,
          dailyQuest: {
            ...prev.dailyQuest,
            scheduledSuddenQuestRolled: true,
            scheduledSuddenQuestAt: targetAt,
          },
        };
      });

      if (targetAt && isNativeNotificationPlatform()) {
        const t = getTranslations(state.profile.language);
        scheduleNativeSuddenQuestNotification({
          fireAtMs: targetAt,
          title: t.nativeNotifications.suddenQuest.title,
          body: t.nativeNotifications.suddenQuest.body,
        });
      }
      return;
    }

    if (
      state.dailyQuest.scheduledSuddenQuestAt &&
      state.dailyQuest.scheduledSuddenQuestAt > now &&
      isNativeNotificationPlatform()
    ) {
      const t = getTranslations(state.profile.language);
      scheduleNativeSuddenQuestNotification({
        fireAtMs: state.dailyQuest.scheduledSuddenQuestAt,
        title: t.nativeNotifications.suddenQuest.title,
        body: t.nativeNotifications.suddenQuest.body,
      });
    }
  }, [
    pushPermission,
    state.activeEffects.stealthUntil,
    state.dailyQuest.dailyClearClaimed,
    state.dailyQuest.dateKey,
    state.dailyQuest.scheduledSuddenQuestAt,
    state.dailyQuest.scheduledSuddenQuestRolled,
    state.dailyQuest.senseRollAttempted,
    state.hiddenQuest,
    state.profile.language,
    state.profile.stats.sense,
    state.titles.equipped,
  ]);

  const checkScheduledSuddenQuestArrival = useCallback(() => {
    const curr = stateRef.current;
    const nowMs = Date.now();
    const sched = curr.dailyQuest.scheduledSuddenQuestAt;
    if (!sched || nowMs < sched || curr.hiddenQuest || curr.dailyQuest.senseRollAttempted) {
      return;
    }

    if (nowMs - sched > 4 * 60 * 60 * 1000) {
      setState((prev) => ({
        ...prev,
        dailyQuest: { ...prev.dailyQuest, scheduledSuddenQuestAt: null },
      }));
      return;
    }

    const created = createHiddenQuestForDate(curr.dailyQuest.dateKey, nowMs);
    const wasScheduledRecently = nowMs - sched < 120000;
    const isBs = curr.profile.language === 'bs';
    const title = isBs ? 'Iznenadni Quest Otkriven (Percepcija)' : 'Sudden Quest Arrived!';
    const message = isBs
      ? `${created.title}: Završi ${created.targetValue} ${created.unit} za 15 minuta.`
      : `${created.title}: Complete ${created.targetValue} ${created.unit} within 15 minutes.`;

    setState((prev) => {
      if (prev.hiddenQuest || prev.dailyQuest.senseRollAttempted) return prev;
      return {
        ...prev,
        dailyQuest: {
          ...prev.dailyQuest,
          senseRollAttempted: true,
          scheduledSuddenQuestAt: null,
        },
        hiddenQuest: created,
      };
    });

    playSystemSound('sudden_quest');
    pushAlert({ tone: 'info', title, message, soundType: 'none' });
    if (!isNativeNotificationPlatform() && wasScheduledRecently) {
      dispatchPushNotification({
        title,
        body: message,
        tag: 'sudden-quest',
        urgent: true,
        soundType: 'sudden_quest',
      });
    }
  }, [pushAlert]);

  // Spawn Sudden Quest immediately when arrival time passes, app foregrounds, or notification arrives/taps
  useEffect(() => {
    checkScheduledSuddenQuestArrival();

    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        checkScheduledSuddenQuestArrival();
      }
    };
    document.addEventListener('visibilitychange', onVisible);

    const listenerHandles: Array<{ remove: () => Promise<void> }> = [];
    if (isNativeNotificationPlatform()) {
      LocalNotifications.addListener('localNotificationReceived', (notification) => {
        if (notification?.extra?.type === 'sudden_quest' || notification?.id === 97) {
          checkScheduledSuddenQuestArrival();
        }
      })
        .then((handle) => listenerHandles.push(handle))
        .catch(() => {});

      LocalNotifications.addListener('localNotificationActionPerformed', (event) => {
        if (event.notification?.extra?.type === 'sudden_quest' || event.notification?.id === 97) {
          checkScheduledSuddenQuestArrival();
        }
      })
        .then((handle) => listenerHandles.push(handle))
        .catch(() => {});
    }

    return () => {
      document.removeEventListener('visibilitychange', onVisible);
      listenerHandles.forEach((handle) => {
        handle.remove().catch(() => {});
      });
    };
  }, [checkScheduledSuddenQuestArrival]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      const now = new Date();
      const nowMs = now.getTime();
      const today = getLocalDateKey(now);

      setState((prev) => {
        let updated = prev;
        let changed = false;

        // Expire Hidden Quest if 15-minute window elapsed
        if (
          updated.hiddenQuest &&
          updated.hiddenQuest.status === 'active' &&
          nowMs >= updated.hiddenQuest.expiresAt
        ) {
          updated = {
            ...updated,
            hiddenQuest: { ...updated.hiddenQuest, status: 'expired' },
          };
          changed = true;
        }

        // Clear expired Stealth Stone and restore native reminders
        if (
          updated.activeEffects.stealthUntil &&
          nowMs >= updated.activeEffects.stealthUntil
        ) {
          updated = {
            ...updated,
            activeEffects: { ...updated.activeEffects, stealthUntil: null },
          };
          changed = true;
          if (isNativeNotificationPlatform()) {
            syncNativeDailyReminders(updated.profile.reminders, updated.profile.language);
          }
        }

        // Clear expired 2x XP boost
        if (
          updated.activeEffects.xpBoostUntil &&
          nowMs >= updated.activeEffects.xpBoostUntil
        ) {
          updated = {
            ...updated,
            activeEffects: { ...updated.activeEffects, xpBoostUntil: null },
          };
          changed = true;
        }

        if (updated.dailyQuest.dateKey !== today) {
          const { nextState, rolloverAlert } = processDayRollover(updated, today);
          if (rolloverAlert) {
            setAlerts((curr) => [rolloverAlert, ...curr].slice(0, 3));
            const stealthPaused =
              nextState.activeEffects.stealthUntil !== null &&
              nextState.activeEffects.stealthUntil > nowMs;
            if (!stealthPaused) {
              const soundType: SystemSoundType =
                rolloverAlert.tone === 'warning' ? 'urgent_warning' : 'banner_ping';
              playSystemSound(soundType);
              dispatchPushNotification({
                title: rolloverAlert.title,
                body: rolloverAlert.message,
                tag: `rollover-${today}`,
                urgent: rolloverAlert.tone === 'warning',
                soundType,
              });
            }
          }
          return nextState;
        }

        return changed ? updated : prev;
      });

      checkScheduledSuddenQuestArrival();

      const stealthPaused =
        state.activeEffects.stealthUntil !== null && state.activeEffects.stealthUntil > nowMs;
      if (isNativeNotificationPlatform() || stealthPaused) {
        return;
      }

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

      const isBs = state.profile.language === 'bs';
      const t = getTranslations(state.profile.language);

      state.profile.reminders.forEach((reminder) => {
        if (!reminder.enabled || reminder.time !== currentHm) return;
        const fireKey = `${today}:${reminder.id}`;
        if (sentMap[fireKey]) return;

        sentMap[fireKey] = true;
        savePersistentItem(NOTIFIED_STORAGE_KEY, JSON.stringify(sentMap));

        const title = t.system.reminderLabels[reminder.id] ?? reminder.label;
        let message = '';
        let urgent = false;

        if (reminder.id === 'morning') {
          message = t.nativeNotifications.morning.body;
        } else if (reminder.id === 'midday') {
          message =
            remaining === 0
              ? t.system.reminderBodies.middayAllDone
              : t.system.reminderBodies.middayRemaining(remaining);
        } else {
          urgent = remaining > 0;
          message =
            remaining === 0
              ? isBs
                ? 'Dnevni Quest je siguran prije ponoćnog reseta.'
                : 'Daily Quest secured ahead of midnight expiration.'
              : isBs
                ? `Upozorenje: još ${countdown.hoursRemainingDecimal}h do isteka Dnevnog Questa.`
                : `Warning: ${countdown.hoursRemainingDecimal} hours left before Daily Quest expiration.`;
        }

        const reminderSound = getSoundTypeForReminder(reminder.id);
        pushAlert({ tone: urgent ? 'warning' : 'info', title, message, soundType: reminderSound });
        dispatchPushNotification({
          title,
          body: message,
          tag: `reminder-${reminder.id}`,
          urgent,
          soundType: reminderSound,
        });
      });
    }, 15000);
    return () => window.clearInterval(timer);
  }, [
    pushAlert,
    state.activeEffects.stealthUntil,
    state.dailyQuest.slots,
    state.profile.language,
    state.profile.reminders,
  ]);

  const applyCompletedValue = useCallback(
    (slot: ExerciseSlot, computeTargetValue: (currentCompleted: number) => number) => {
      let gainedLevelAlert: Omit<SystemAlert, 'id'> | null = null;
      let hiddenQuestAlert: Omit<SystemAlert, 'id'> | null = null;
      let slotCompletedNoLevelUp = false;

      setState((prev) => {
        if (prev.dailyQuest.dailyClearClaimed) return prev;
        const currentSlot = prev.dailyQuest.slots[slot];
        const meta = EXERCISE_CATALOG[currentSlot.variantId];
        const clampedNext = Math.max(
          0,
          Math.round(computeTargetValue(currentSlot.completedValue))
        );

        if (clampedNext === currentSlot.completedValue) return prev;

        const actualDiff = clampedNext - currentSlot.completedValue;
        const hitTargetNow = clampedNext >= currentSlot.targetValue && !currentSlot.xpAwarded;

        const nextProfile = { ...prev.profile };
        const nextHighscores = { ...prev.profile.highscores };

        if (meta.unit === 'reps' || meta.unit === 'jumps') {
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

        let nextJobChange = prev.jobChangeState;

        if (hitTargetNow) {
          const xpBoostActive =
            prev.activeEffects.xpBoostUntil !== null && prev.activeEffects.xpBoostUntil > Date.now();
          const baseXp = getSlotBaseXp(
            slot,
            currentSlot.variantId,
            nextProfile.stats,
            nextProfile.difficulty,
            prev.penaltyQuest,
            prev.titles.equipped,
            xpBoostActive
          );
          const leveled = applyXpAndLevelUp(nextProfile.level, nextProfile.currentXp, baseXp);
          nextProfile.level = leveled.newLevel;
          nextProfile.currentXp = leveled.newXp;
          nextProfile.totalXpEarned += baseXp;
          nextProfile.statPointsAvailable += leveled.statPointsGained;

          if (leveled.newLevel >= 20 && nextJobChange.status === 'locked') {
            nextJobChange = { ...nextJobChange, status: 'available' };
          }

          const isBs = nextProfile.language === 'bs';
          if (leveled.levelsGained > 0) {
            gainedLevelAlert = {
              tone: 'success',
              soundType: 'level_up',
              title: isBs ? `Novi Nivo · Nivo ${leveled.newLevel}` : `Level Up · Level ${leveled.newLevel}`,
              message: isBs
                ? `Osvojeno +${leveled.statPointsGained} Stat Poena. Rasporedi ih u Statusu.`
                : `Earned +${leveled.statPointsGained} Stat Points. Allocate them in Status.`,
            };
          } else if (
            currentSlot.variantId !== 'running' &&
            currentSlot.variantId !== 'jump_rope'
          ) {
            slotCompletedNoLevelUp = true;
          }
        }

        // Roll once per day via Sense for a Sudden Hidden Quest
        let nextHiddenQuest = prev.hiddenQuest;
        let senseRollAttempted = prev.dailyQuest.senseRollAttempted;
        let nextScheduledSuddenAt = prev.dailyQuest.scheduledSuddenQuestAt ?? null;
        if (!senseRollAttempted && actualDiff > 0) {
          senseRollAttempted = true;
          nextScheduledSuddenAt = null;
          const rolled = maybeSpawnHiddenQuest(prev, false);
          if (rolled.triggered && rolled.hiddenQuest) {
            nextHiddenQuest = rolled.hiddenQuest;
            const isBs = prev.profile.language === 'bs';
            hiddenQuestAlert = {
              tone: 'info',
              soundType: 'none',
              title: isBs ? 'Iznenadni Quest Otkriven (Percepcija)' : 'Sudden Quest Detected (Sense)',
              message: isBs
                ? `${rolled.hiddenQuest.title}: Završi ${rolled.hiddenQuest.targetValue} ${rolled.hiddenQuest.unit} za 15 minuta.`
                : `${rolled.hiddenQuest.title}: Complete ${rolled.hiddenQuest.targetValue} ${rolled.hiddenQuest.unit} within 15 minutes.`,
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
            senseRollAttempted,
            scheduledSuddenQuestAt: nextScheduledSuddenAt,
          },
          hiddenQuest: nextHiddenQuest,
          jobChangeState: nextJobChange,
        };
      });

      if (gainedLevelAlert) {
        pushAlert(gainedLevelAlert);
      } else if (slotCompletedNoLevelUp) {
        playSystemSound('quest_complete');
      }
      if (hiddenQuestAlert) {
        const sqAlert = hiddenQuestAlert as Omit<SystemAlert, 'id'>;
        playSystemSound('sudden_quest');
        cancelNativeSuddenQuestNotification();
        pushAlert(sqAlert);
        dispatchPushNotification({
          title: sqAlert.title,
          body: sqAlert.message,
          tag: 'sudden-quest',
          urgent: true,
          soundType: 'sudden_quest',
        });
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
          prev.profile.difficulty,
          {
            jobChangeActive: prev.jobChangeState.status === 'active',
            manaReduced: currentSlot.manaReduced,
          }
        );

        const minTarget =
          meta.unit === 'steps' ? 100 : meta.unit === 'jumps' ? 25 : 1;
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
        let nextJobChange = prev.jobChangeState;

        if (hitTargetNow) {
          const xpBoostActive =
            prev.activeEffects.xpBoostUntil !== null && prev.activeEffects.xpBoostUntil > Date.now();
          const baseXp = getSlotBaseXp(
            slot,
            currentSlot.variantId,
            nextProfile.stats,
            nextProfile.difficulty,
            prev.penaltyQuest,
            prev.titles.equipped,
            xpBoostActive
          );
          const leveled = applyXpAndLevelUp(nextProfile.level, nextProfile.currentXp, baseXp);
          nextProfile.level = leveled.newLevel;
          nextProfile.currentXp = leveled.newXp;
          nextProfile.totalXpEarned += baseXp;
          nextProfile.statPointsAvailable += leveled.statPointsGained;

          if (leveled.newLevel >= 20 && nextJobChange.status === 'locked') {
            nextJobChange = { ...nextJobChange, status: 'available' };
          }

          if (leveled.levelsGained > 0) {
            const isBs = nextProfile.language === 'bs';
            gainedLevelAlert = {
              tone: 'success',
              title: isBs ? `Novi Nivo · Nivo ${leveled.newLevel}` : `Level Up · Level ${leveled.newLevel}`,
              message: isBs
                ? `Osvojeno +${leveled.statPointsGained} Stat Poena. Rasporedi ih u Statusu.`
                : `Earned +${leveled.statPointsGained} Stat Points. Allocate them in Status.`,
            };
          }
        }

        const existingEntry = prev.dailyQuest.variantLogs?.[currentSlot.variantId];
        const nextEntry: VariantLogEntry = {
          completedValue: currentSlot.completedValue,
          xpAwarded: currentSlot.xpAwarded || hitTargetNow,
          ...(nextTarget !== null ? { customTargetValue: resolvedTarget } : {}),
        };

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
          jobChangeState: nextJobChange,
        };
      });

      if (gainedLevelAlert) {
        pushAlert(gainedLevelAlert);
      }
    },
    [pushAlert]
  );

  const swapSlotVariant = useCallback((slot: ExerciseSlot, variantId: ExerciseVariantId) => {
    setState((prev) => {
      if (prev.dailyQuest.dailyClearClaimed) return prev;
      const prevSlot = prev.dailyQuest.slots[slot];
      if (prevSlot.variantId === variantId) return prev;

      const nextLogs = snapshotSlotToLogs(prev.dailyQuest.variantLogs, prevSlot);
      const restoredSlot = buildSlotFromVariantLogs(
        slot,
        variantId,
        nextLogs,
        prev.profile.level,
        prev.profile.difficulty,
        prev.jobChangeState.status === 'active',
        Boolean(prevSlot.manaReduced)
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
  }, []);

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
          prev.profile.difficulty,
          prev.jobChangeState.status === 'active',
          Boolean(prev.dailyQuest.slots[slot].manaReduced)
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

      const now = new Date();
      const isBefore10Am = now.getHours() < 10;
      const xpBoostActive =
        prev.activeEffects.xpBoostUntil !== null && prev.activeEffects.xpBoostUntil > now.getTime();

      const bonusXp = getDailyClearBonusXp(
        prev.profile.currentStreak,
        prev.profile.stats,
        prev.profile.difficulty,
        prev.penaltyQuest,
        prev.titles.equipped,
        xpBoostActive
      );

      const includesRunning = prev.dailyQuest.slots.cardio_run.variantId === 'running';
      const goldEarned = getDailyClearGold(
        prev.profile.currentStreak,
        prev.profile.stats,
        prev.penaltyQuest,
        prev.titles.equipped,
        includesRunning
      );

      const newStreak = prev.profile.currentStreak + 1;
      const maxShields = getMaxFatigueShields(prev.profile.stats.vitality);
      const nextFatigue = { ...prev.profile.fatigueShields };
      nextFatigue.streakCycleDays += 1;

      const nextInventory = { ...prev.inventory };
      let earnedMilestoneRewards = false;

      if (nextFatigue.streakCycleDays >= 7) {
        nextFatigue.streakCycleDays = 0;
        if (nextFatigue.current < maxShields) {
          nextFatigue.current += 1;
        }
        nextInventory.blessed_box += 1;
        earnedMilestoneRewards = true;
      }

      // Sense progress for pre-10:00 AM clears
      let nextSenseProgress = prev.profile.senseProgress;
      let nextSenseStat = prev.profile.stats.sense;
      let nextEarlyClears = prev.profile.highscores.earlyClearsCount;
      let gainedSense = false;

      if (isBefore10Am) {
        nextEarlyClears += 1;
        nextSenseProgress += 1;
        if (nextSenseProgress >= SENSE_PROGRESS_PER_STAT) {
          nextSenseProgress = 0;
          nextSenseStat += 1;
          gainedSense = true;
        }
      }

      const leveled = applyXpAndLevelUp(prev.profile.level, prev.profile.currentXp, bonusXp);
      const nextLongestStreak = Math.max(prev.profile.highscores.longestStreak, newStreak);

      // Unlock eligible titles
      const nextUnlocked = new Set<TitleId>(prev.titles.unlocked);
      if (nextLongestStreak >= 7) nextUnlocked.add('wolf_slayer');
      if (nextEarlyClears >= 5) nextUnlocked.add('early_awakener');

      // Job Change Quest progression
      let nextJobChange = { ...prev.jobChangeState };
      let nextHunterClass = prev.profile.hunterClass;
      let extraJobStatPoints = 0;
      let jobCompletedNow = false;
      let nextEquippedTitle = prev.titles.equipped;

      if (nextJobChange.status === 'active') {
        const nextDays = nextJobChange.daysCompleted + 1;
        if (nextDays >= 4) {
          nextJobChange = {
            status: 'completed',
            daysCompleted: 4,
            lastCompletedDateKey: prev.dailyQuest.dateKey,
          };
          nextHunterClass = 'Shadow Monarch';
          extraJobStatPoints = 5;
          nextUnlocked.add('shadow_monarch');
          nextEquippedTitle = 'shadow_monarch';
          jobCompletedNow = true;
        } else {
          nextJobChange = {
            ...nextJobChange,
            daysCompleted: nextDays,
            lastCompletedDateKey: prev.dailyQuest.dateKey,
          };
        }
      } else if (leveled.newLevel >= 20 && nextJobChange.status === 'locked') {
        nextJobChange.status = 'available';
      }

      const totalNewStatPoints = leveled.statPointsGained + extraJobStatPoints;

      const isBs = prev.profile.language === 'bs';
      if (jobCompletedNow) {
        outcomeAlert = {
          tone: 'success',
          title: isBs ? 'Promjena Klase Završena: Vladar Sjenki' : 'Job Change Complete: Shadow Monarch',
          message: isBs
            ? '+5 Stat Poena, Titula Vladar Sjenki, Ljubičasta Tema i Sačuvani Treninzi su otključani!'
            : '+5 Stat Points, Shadow Monarch Title, Violet Theme & Custom Workout Presets unlocked!',
        };
      } else if (earnedMilestoneRewards) {
        outcomeAlert = {
          tone: 'success',
          title: isBs
            ? `7-Dnevni Milestone · +${bonusXp} XP · +${goldEarned} Gold`
            : `7-Day Milestone · +${bonusXp} XP · +${goldEarned} Gold`,
          message: isBs
            ? 'Dobio si 1x Blagoslovljenu Kutiju u Inventaru i obnovio Štit od Umora.'
            : 'Received 1x Random Blessed Box in Inventory and regenerated Fatigue Shield.',
        };
      } else {
        outcomeAlert = {
          tone: 'success',
          title: isBs
            ? leveled.levelsGained > 0
              ? `Dnevni Quest Završen · Nivo ${leveled.newLevel}`
              : 'Dnevni Quest Završen'
            : leveled.levelsGained > 0
              ? `Daily Quest Cleared · Level ${leveled.newLevel}`
              : 'Daily Quest Cleared',
          message: isBs
            ? `Osvojeno +${bonusXp} XP & +${goldEarned} Gold.${
                gainedSense ? ' Rani završetak je dao +1 Percepciju!' : ''
              }${leveled.levelsGained > 0 ? ` Otključano +${totalNewStatPoints} Stat Poena.` : ''}`
            : `+${bonusXp} XP & +${goldEarned} Gold earned.${
                gainedSense ? ' Early Clear granted +1 Sense!' : ''
              }${leveled.levelsGained > 0 ? ` +${totalNewStatPoints} Stat Points unlocked.` : ''}`,
        };
      }

      return {
        ...prev,
        profile: {
          ...prev.profile,
          hunterClass: nextHunterClass,
          title: TITLES_BY_ID[nextEquippedTitle]?.name ?? prev.profile.title,
          level: leveled.newLevel,
          currentXp: leveled.newXp,
          totalXpEarned: prev.profile.totalXpEarned + bonusXp,
          gold: prev.profile.gold + goldEarned,
          statPointsAvailable: prev.profile.statPointsAvailable + totalNewStatPoints,
          stats: {
            ...prev.profile.stats,
            sense: nextSenseStat,
          },
          senseProgress: nextSenseProgress,
          currentStreak: newStreak,
          fatigueShields: nextFatigue,
          systemStones: nextFatigue.current,
          lastClearedDateKey: prev.dailyQuest.dateKey,
          highscores: {
            ...prev.profile.highscores,
            longestStreak: nextLongestStreak,
            questsCleared: prev.profile.highscores.questsCleared + 1,
            earlyClearsCount: nextEarlyClears,
          },
        },
        dailyQuest: {
          ...prev.dailyQuest,
          dailyClearClaimed: true,
          claimedXpAmount: bonusXp,
          claimedGoldAmount: goldEarned,
        },
        inventory: nextInventory,
        titles: {
          unlocked: Array.from(nextUnlocked),
          equipped: nextEquippedTitle,
        },
        jobChangeState: nextJobChange,
        simulatedEveningWarning: false,
      };
    });

    if (outcomeAlert) {
      playSystemSound('level_up');
      pushAlert({ ...(outcomeAlert as Omit<SystemAlert, 'id'>), soundType: 'none' });
    }
  }, [pushAlert]);

  const checkInHabit = useCallback(
    (habit: 'hydration' | 'sleep') => {
      let habitAlert: Omit<SystemAlert, 'id'> | null = null;

      setState((prev) => {
        const current = prev.dailyHabits;
        if (habit === 'hydration' && current.hydrationMet) return prev;
        if (habit === 'sleep' && current.sleepMet) return prev;

        const xpBoostActive =
          prev.activeEffects.xpBoostUntil !== null && prev.activeEffects.xpBoostUntil > Date.now();
        const intMult = 1 + getIntelligenceGlobalBonus(prev.profile.stats.intelligence);
        const titleXpMult = 1 + (TITLES_BY_ID[prev.titles.equipped]?.xpBonusPct ?? 0);
        const titleGoldMult = 1 + (TITLES_BY_ID[prev.titles.equipped]?.goldBonusPct ?? 0);

        const xpGain = Math.round(10 * intMult * titleXpMult * (xpBoostActive ? 2 : 1));
        const goldGain = Math.round(5 * intMult * titleGoldMult);

        let nextIntelProgress = prev.profile.intelProgress + 1;
        let nextIntelStat = prev.profile.stats.intelligence;
        let gainedIntel = false;

        if (nextIntelProgress >= INTEL_PROGRESS_PER_STAT) {
          nextIntelProgress = 0;
          nextIntelStat += 1;
          gainedIntel = true;
        }

        const leveled = applyXpAndLevelUp(prev.profile.level, prev.profile.currentXp, xpGain);
        let nextJobChange = prev.jobChangeState;
        if (leveled.newLevel >= 20 && nextJobChange.status === 'locked') {
          nextJobChange = { ...nextJobChange, status: 'available' };
        }

        const isBs = prev.profile.language === 'bs';
        habitAlert = {
          tone: 'success',
          soundType: gainedIntel ? 'stat_levelup' : 'quest_complete',
          title: isBs
            ? habit === 'hydration'
              ? 'Dnevna Voda Zabilježena'
              : 'Dnevni San Zabilježen'
            : habit === 'hydration'
              ? 'Hydration Goal Logged'
              : 'Recovery Sleep Logged',
          message: isBs
            ? `+${xpGain} XP & +${goldGain} Gold.${
                gainedIntel
                  ? ' Dostignut cilj: +1 Inteligencija!'
                  : ` Napredak Inteligencije (${nextIntelProgress}/${INTEL_PROGRESS_PER_STAT}).`
              }`
            : `+${xpGain} XP & +${goldGain} Gold.${
                gainedIntel
                  ? ' Discipline milestone reached: +1 Intelligence!'
                  : ` Intelligence progress (${nextIntelProgress}/${INTEL_PROGRESS_PER_STAT}).`
              }`,
        };

        return {
          ...prev,
          profile: {
            ...prev.profile,
            level: leveled.newLevel,
            currentXp: leveled.newXp,
            totalXpEarned: prev.profile.totalXpEarned + xpGain,
            gold: prev.profile.gold + goldGain,
            statPointsAvailable: prev.profile.statPointsAvailable + leveled.statPointsGained,
            stats: {
              ...prev.profile.stats,
              intelligence: nextIntelStat,
            },
            intelProgress: nextIntelProgress,
          },
          dailyHabits: {
            ...current,
            hydrationMet: habit === 'hydration' ? true : current.hydrationMet,
            sleepMet: habit === 'sleep' ? true : current.sleepMet,
          },
          jobChangeState: nextJobChange,
        };
      });

      if (habitAlert) pushAlert(habitAlert);
    },
    [pushAlert]
  );

  const completeRestInterval = useCallback(
    (exerciseName: string, options?: { sendWebPush?: boolean }) => {
      let restAlert: Omit<SystemAlert, 'id'> | null = null;
      let notifCopy: { title: string; body: string } | null = null;

      setState((prev) => {
        const claimedCount = prev.dailyQuest.restRewardsClaimed ?? 0;
        const canClaimReward = claimedCount < MAX_DAILY_REST_REWARDS;
        const lang = prev.profile.language;
        const isBs = lang === 'bs';
        const t = getTranslations(lang);

        if (!canClaimReward) {
          restAlert = {
            tone: 'info',
            soundType: 'none',
            title: `${t.quest.restCompleteTitle} · ${exerciseName}`,
            message: t.quest.restCompleteReady,
          };
          notifCopy = {
            title: `${t.nativeNotifications.restDone.title} (${exerciseName})`,
            body: t.quest.restCompleteReady,
          };
          return prev;
        }

        const xpBoostActive =
          prev.activeEffects.xpBoostUntil !== null &&
          prev.activeEffects.xpBoostUntil > Date.now();
        const xpGain = 5 * (xpBoostActive ? 2 : 1);

        let nextVitProgress = prev.profile.vitalityProgress + 2;
        const oldVitStat = prev.profile.stats.vitality;
        let nextVitStat = oldVitStat;
        let gainedVit = false;

        if (nextVitProgress >= VITALITY_PROGRESS_PER_STAT) {
          nextVitProgress -= VITALITY_PROGRESS_PER_STAT;
          nextVitStat += 1;
          gainedVit = true;
        }

        const nextFatigue = { ...prev.profile.fatigueShields };
        if (gainedVit) {
          const oldMax = getMaxFatigueShields(oldVitStat);
          const newMax = getMaxFatigueShields(nextVitStat);
          if (newMax > oldMax) {
            nextFatigue.current = Math.min(newMax, nextFatigue.current + (newMax - oldMax));
          }
        }

        const leveled = applyXpAndLevelUp(prev.profile.level, prev.profile.currentXp, xpGain);
        let nextJobChange = prev.jobChangeState;
        if (leveled.newLevel >= 20 && nextJobChange.status === 'locked') {
          nextJobChange = { ...nextJobChange, status: 'available' };
        }

        const nextClaimed = claimedCount + 1;
        const rewardMessage = isBs
          ? `${t.quest.restCompleteReady} +2 Vitalnost (${nextVitProgress}/${VITALITY_PROGRESS_PER_STAT}) & +${xpGain} XP.${
              gainedVit ? ' Dostignut cilj: +1 Vitalnost!' : ''
            }${leveled.levelsGained > 0 ? ` Novi Nivo ${leveled.newLevel}!` : ''}`
          : `${t.quest.restCompleteReady} +2 Vitality (${nextVitProgress}/${VITALITY_PROGRESS_PER_STAT}) & +${xpGain} XP.${
              gainedVit ? ' Milestone reached: +1 Vitality!' : ''
            }${leveled.levelsGained > 0 ? ` Level Up to ${leveled.newLevel}!` : ''}`;

        restAlert = {
          tone: 'success',
          soundType: 'none',
          title: `${t.quest.restCompleteTitle} · ${exerciseName}`,
          message: rewardMessage,
        };
        notifCopy = {
          title: `${t.nativeNotifications.restDone.title} (${exerciseName})`,
          body: rewardMessage,
        };

        return {
          ...prev,
          profile: {
            ...prev.profile,
            level: leveled.newLevel,
            currentXp: leveled.newXp,
            totalXpEarned: prev.profile.totalXpEarned + xpGain,
            statPointsAvailable: prev.profile.statPointsAvailable + leveled.statPointsGained,
            stats: {
              ...prev.profile.stats,
              vitality: nextVitStat,
            },
            vitalityProgress: nextVitProgress,
            fatigueShields: nextFatigue,
            systemStones: nextFatigue.current,
          },
          dailyQuest: {
            ...prev.dailyQuest,
            restRewardsClaimed: nextClaimed,
          },
          jobChangeState: nextJobChange,
        };
      });

      if (restAlert) {
        pushAlert(restAlert);
      }
      if (options?.sendWebPush && notifCopy && !isNativeNotificationPlatform()) {
        dispatchPushNotification({
          title: (notifCopy as { title: string; body: string }).title,
          body: (notifCopy as { title: string; body: string }).body,
          tag: 'rest-timer-done',
          urgent: true,
          soundType: 'rest_done',
        });
      }
    },
    [pushAlert]
  );

  const scanForHiddenQuest = useCallback(() => {
    let resultAlert: Omit<SystemAlert, 'id'> | null = null;
    let triggeredQuest = false;

    setState((prev) => {
      if (prev.hiddenQuest || prev.dailyQuest.senseRollAttempted) return prev;
      const rolled = maybeSpawnHiddenQuest(prev, true);

      const isBs = prev.profile.language === 'bs';
      if (rolled.triggered && rolled.hiddenQuest) {
        triggeredQuest = true;
        resultAlert = {
          tone: 'success',
          title: isBs ? 'Iznenadni Quest Pokrenut!' : 'Sudden Quest Triggered!',
          message: isBs
            ? `${rolled.hiddenQuest.title}: ${rolled.hiddenQuest.targetValue} ${rolled.hiddenQuest.unit} za 15 min.`
            : `${rolled.hiddenQuest.title}: ${rolled.hiddenQuest.targetValue} ${rolled.hiddenQuest.unit} in 15m.`,
        };
      } else {
        resultAlert = {
          tone: 'info',
          title: isBs ? 'Skeniranje Završeno' : 'Sense Scan Complete',
          message: isBs
            ? 'Danas nije otkriven Iznenadni Quest. Povećaj Percepciju za veću šansu.'
            : 'No Sudden Quest anomalies detected nearby today. Upgrade Sense to raise detection odds.',
        };
      }

      return {
        ...prev,
        dailyQuest: {
          ...prev.dailyQuest,
          senseRollAttempted: true,
          scheduledSuddenQuestAt: null,
        },
        hiddenQuest: rolled.hiddenQuest,
      };
    });

    if (triggeredQuest && resultAlert) {
      const sqAlert = resultAlert as Omit<SystemAlert, 'id'>;
      playSystemSound('sudden_quest');
      cancelNativeSuddenQuestNotification();
      pushAlert({ ...sqAlert, soundType: 'none' });
      dispatchPushNotification({
        title: sqAlert.title,
        body: sqAlert.message,
        tag: 'sudden-quest',
        urgent: true,
        soundType: 'sudden_quest',
      });
    } else if (resultAlert) {
      pushAlert(resultAlert);
    }
  }, [pushAlert]);

  const logHiddenQuest = useCallback(
    (delta: number) => {
      let alertToPush: Omit<SystemAlert, 'id'> | null = null;

      setState((prev) => {
        const hq = prev.hiddenQuest;
        if (!hq || hq.status !== 'active') return prev;
        if (Date.now() >= hq.expiresAt) {
          return {
            ...prev,
            hiddenQuest: { ...hq, status: 'expired' },
          };
        }

        const nextValue = Math.max(0, Math.min(hq.targetValue, hq.completedValue + delta));
        const completedNow = nextValue >= hq.targetValue;

        if (!completedNow) {
          return {
            ...prev,
            hiddenQuest: { ...hq, completedValue: nextValue },
          };
        }

        const intBonus = getIntelligenceGlobalBonus(prev.profile.stats.intelligence);
        const titleXpBonus = TITLES_BY_ID[prev.titles.equipped]?.xpBonusPct ?? 0;
        const titleGoldBonus = TITLES_BY_ID[prev.titles.equipped]?.goldBonusPct ?? 0;
        const xpBoost =
          prev.activeEffects.xpBoostUntil !== null && prev.activeEffects.xpBoostUntil > Date.now()
            ? 2
            : 1;

        const xpReward = Math.round(hq.xpReward * (1 + intBonus + titleXpBonus) * xpBoost);
        const goldReward = Math.round(hq.goldReward * (1 + intBonus + titleGoldBonus));

        const leveled = applyXpAndLevelUp(prev.profile.level, prev.profile.currentXp, xpReward);
        let nextJobChange = prev.jobChangeState;
        if (leveled.newLevel >= 20 && nextJobChange.status === 'locked') {
          nextJobChange = { ...nextJobChange, status: 'available' };
        }

        const isBs = prev.profile.language === 'bs';
        alertToPush = {
          tone: 'success',
          title: isBs ? 'Iznenadni Quest Završen!' : 'Hidden Quest Cleared!',
          message: isBs
            ? `Dodijeljeno +${xpReward} XP & +${goldReward} Gold.`
            : `Awarded +${xpReward} XP & +${goldReward} Gold.`,
        };

        return {
          ...prev,
          profile: {
            ...prev.profile,
            level: leveled.newLevel,
            currentXp: leveled.newXp,
            totalXpEarned: prev.profile.totalXpEarned + xpReward,
            gold: prev.profile.gold + goldReward,
            statPointsAvailable: prev.profile.statPointsAvailable + leveled.statPointsGained,
          },
          hiddenQuest: {
            ...hq,
            completedValue: nextValue,
            status: 'completed',
          },
          jobChangeState: nextJobChange,
        };
      });

      if (alertToPush) pushAlert(alertToPush);
    },
    [pushAlert]
  );

  const dismissHiddenQuest = useCallback(() => {
    setState((prev) => ({
      ...prev,
      hiddenQuest: null,
    }));
  }, []);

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

        const nextUnlocked = new Set<TitleId>(prev.titles.unlocked);
        let nextPenaltiesCleared = prev.profile.highscores.penaltiesCleared;
        let nextStreak = prev.profile.currentStreak;
        let nextLongestStreak = prev.profile.highscores.longestStreak;
        const nextFatigue = { ...prev.profile.fatigueShields };

        if (isResolved) {
          nextPenaltiesCleared += 1;
          nextUnlocked.add('overcame_adversity');

          const todayKey = getLocalDateKey();
          const isSameDayRedemption =
            !prev.penaltyQuest.escalated &&
            prev.penaltyQuest.triggeredDateKey === todayKey;
          const prevStreakValue = Math.max(0, prev.penaltyQuest.previousStreak ?? 0);
          const restoredStreak = isSameDayRedemption
            ? Math.floor(prevStreakValue / 2)
            : 0;

          if (restoredStreak > 0) {
            nextStreak = prev.profile.currentStreak + restoredStreak;
            nextLongestStreak = Math.max(nextLongestStreak, nextStreak);
            nextFatigue.streakCycleDays = nextStreak % 7;
          }

          const isBs = prev.profile.language === 'bs';
          clearedAlert = {
            tone: 'success',
            soundType: 'quest_complete',
            title: isBs
              ? isSameDayRedemption && restoredStreak > 0
                ? 'Iskupljenje Istog Dana · Oporavak Završen'
                : 'Kazneni Oporavak Završen'
              : isSameDayRedemption && restoredStreak > 0
                ? 'Same-Day Redemption · Recovery Complete'
                : 'Penalty Recovery Complete',
            message: isBs
              ? `${
                  restoredStreak > 0
                    ? `Vraćeno +${restoredStreak} dana streaka (50%). `
                    : ''
                }Puni XP i Gold vraćeni. Otključana titula: "Onaj Koji Je Savladao Nedaću".`
              : `${
                  restoredStreak > 0
                    ? `Restored +${restoredStreak}-day streak (50%). `
                    : ''
                }Full XP & Gold rate restored. Title unlocked: "One Who Overcame Adversity".`,
          };
        }

        return {
          ...prev,
          profile: {
            ...prev.profile,
            currentStreak: nextStreak,
            fatigueShields: nextFatigue,
            highscores: {
              ...prev.profile.highscores,
              longestStreak: nextLongestStreak,
              penaltiesCleared: nextPenaltiesCleared,
            },
          },
          titles: {
            ...prev.titles,
            unlocked: Array.from(nextUnlocked),
          },
          penaltyQuest: isResolved
            ? {
                active: false,
                triggeredDateKey: null,
                previousStreak: 0,
                escalated: false,
                tasks,
              }
            : {
                ...prev.penaltyQuest,
                tasks,
              },
        };
      });

      if (clearedAlert) {
        void stopNativePedometerConsumer('penalty_walk');
        pushAlert(clearedAlert);
      }
    },
    [pushAlert]
  );

  const allocateStat = useCallback((statKey: StatKey) => {
    let didAllocate = false;
    setState((prev) => {
      if (prev.profile.statPointsAvailable <= 0) return prev;
      didAllocate = true;
      const oldVit = prev.profile.stats.vitality;
      const newVal = prev.profile.stats[statKey] + 1;
      const nextStats = {
        ...prev.profile.stats,
        [statKey]: newVal,
      };

      const nextFatigue = { ...prev.profile.fatigueShields };
      if (statKey === 'vitality') {
        const oldMax = getMaxFatigueShields(oldVit);
        const newMax = getMaxFatigueShields(newVal);
        if (newMax > oldMax) {
          nextFatigue.current = Math.min(newMax, nextFatigue.current + (newMax - oldMax));
        }
      }

      return {
        ...prev,
        profile: {
          ...prev.profile,
          statPointsAvailable: prev.profile.statPointsAvailable - 1,
          stats: nextStats,
          fatigueShields: nextFatigue,
          systemStones: nextFatigue.current,
        },
      };
    });
    if (didAllocate) {
      playSystemSound('stat_levelup');
    }
  }, []);

  // --- Shop & Inventory Actions ---

  const buyShopItem = useCallback(
    (itemId: ShopItemId) => {
      let alertToShow: Omit<SystemAlert, 'id'> | null = null;

      setState((prev) => {
        const item = SHOP_ITEMS.find((i) => i.id === itemId);
        if (!item) return prev;
        const isBs = prev.profile.language === 'bs';
        const localizedName = getTranslations(prev.profile.language).shopItems[itemId].name;

        if (prev.profile.level < item.minLevel) {
          alertToShow = {
            tone: 'warning',
            title: isBs ? 'Nivo Nije Dovoljan' : 'Level Requirement Not Met',
            message: isBs
              ? `${localizedName} se otključava na Nivou ${item.minLevel}.`
              : `${localizedName} unlocks at Level ${item.minLevel}.`,
          };
          return prev;
        }
        if (prev.profile.gold < item.cost) {
          alertToShow = {
            tone: 'warning',
            title: isBs ? 'Nedovoljno Golda' : 'Insufficient Gold',
            message: isBs
              ? `Treba ti ${item.cost} Golda za kupovinu: ${localizedName}.`
              : `You need ${item.cost} Gold to purchase ${localizedName}.`,
          };
          return prev;
        }

        alertToShow = {
          tone: 'success',
          title: isBs ? `Kupljeno: ${localizedName}` : `Purchased: ${localizedName}`,
          message: isBs
            ? `Dodato 1x ${localizedName} u tvoj Inventar.`
            : `Added 1x ${localizedName} to your Inventory.`,
        };

        return {
          ...prev,
          profile: {
            ...prev.profile,
            gold: prev.profile.gold - item.cost,
          },
          inventory: {
            ...prev.inventory,
            [itemId]: (prev.inventory[itemId] ?? 0) + 1,
          },
        };
      });

      if (alertToShow) pushAlert(alertToShow);
    },
    [pushAlert]
  );

  const useManaPotion = useCallback(
    (slot: ExerciseSlot) => {
      let alertToShow: Omit<SystemAlert, 'id'> | null = null;

      setState((prev) => {
        if ((prev.inventory.mana_potion ?? 0) <= 0) return prev;
        if (prev.dailyQuest.dailyClearClaimed) return prev;
        const currentSlot = prev.dailyQuest.slots[slot];
        const isBs = prev.profile.language === 'bs';
        const t = getTranslations(prev.profile.language);
        if (currentSlot.manaReduced) {
          alertToShow = {
            tone: 'info',
            title: isBs ? 'Već Aktivno na Ovoj Vježbi' : 'Already Active on Slot',
            message: isBs
              ? 'Mana Napitak je već smanjio cilj ove vježbe danas.'
              : 'Mana Potion has already reduced this exercise target today.',
          };
          return prev;
        }

        const reducedTarget = getTargetForVariant(
          currentSlot.variantId,
          prev.profile.level,
          prev.profile.difficulty,
          {
            jobChangeActive: prev.jobChangeState.status === 'active',
            manaReduced: true,
          }
        );

        const hitTargetNow = currentSlot.completedValue >= reducedTarget && !currentSlot.xpAwarded;
        const nextProfile = { ...prev.profile };
        let nextJobChange = prev.jobChangeState;

        if (hitTargetNow) {
          const xpBoostActive =
            prev.activeEffects.xpBoostUntil !== null && prev.activeEffects.xpBoostUntil > Date.now();
          const baseXp = getSlotBaseXp(
            slot,
            currentSlot.variantId,
            nextProfile.stats,
            nextProfile.difficulty,
            prev.penaltyQuest,
            prev.titles.equipped,
            xpBoostActive
          );
          const leveled = applyXpAndLevelUp(nextProfile.level, nextProfile.currentXp, baseXp);
          nextProfile.level = leveled.newLevel;
          nextProfile.currentXp = leveled.newXp;
          nextProfile.totalXpEarned += baseXp;
          nextProfile.statPointsAvailable += leveled.statPointsGained;
          if (leveled.newLevel >= 20 && nextJobChange.status === 'locked') {
            nextJobChange = { ...nextJobChange, status: 'available' };
          }
        }

        const meta = EXERCISE_CATALOG[currentSlot.variantId];
        const exName = t.exercises[currentSlot.variantId]?.name ?? meta.name;
        const unitLabel = t.common.units[meta.unit];
        alertToShow = {
          tone: 'success',
          title: isBs ? 'Mana Napitak Iskorišten' : 'Mana Potion Consumed',
          message: isBs
            ? `Cilj za ${exName} smanjen za 25% na ${reducedTarget.toLocaleString()} ${unitLabel}.`
            : `${exName} daily target reduced by 25% to ${reducedTarget.toLocaleString()} ${unitLabel}.`,
        };

        return {
          ...prev,
          profile: nextProfile,
          inventory: {
            ...prev.inventory,
            mana_potion: prev.inventory.mana_potion - 1,
          },
          dailyQuest: {
            ...prev.dailyQuest,
            slots: {
              ...prev.dailyQuest.slots,
              [slot]: {
                ...currentSlot,
                targetValue: reducedTarget,
                manaReduced: true,
                xpAwarded: currentSlot.xpAwarded || hitTargetNow,
              },
            },
          },
          jobChangeState: nextJobChange,
        };
      });

      if (alertToShow) pushAlert(alertToShow);
    },
    [pushAlert]
  );

  const useElixirOfLife = useCallback(() => {
    let alertToShow: Omit<SystemAlert, 'id'> | null = null;

    setState((prev) => {
      if ((prev.inventory.elixir_of_life ?? 0) <= 0) return prev;
      const isBs = prev.profile.language === 'bs';
      if (prev.activeEffects.restPassDateKey === prev.dailyQuest.dateKey) {
        alertToShow = {
          tone: 'info',
          title: isBs ? 'Dan Odmora Već Aktivan' : 'Rest Pass Already Active',
          message: isBs
            ? 'Danas je već označeno kao opravdan dan oporavka.'
            : 'Today is already marked as an excused recovery day.',
        };
        return prev;
      }

      alertToShow = {
        tone: 'success',
        title: isBs ? 'Eliksir Života Aktiviran' : 'Elixir of Life Activated',
        message: isBs
          ? 'Danas je slobodan dan odmora. Streak ostaje siguran u ponoć bez kazne.'
          : 'Today is marked as an excused Rest Pass. Streak preserved with zero penalty at midnight.',
      };

      return {
        ...prev,
        inventory: {
          ...prev.inventory,
          elixir_of_life: prev.inventory.elixir_of_life - 1,
        },
        activeEffects: {
          ...prev.activeEffects,
          restPassDateKey: prev.dailyQuest.dateKey,
        },
      };
    });

    if (alertToShow) pushAlert(alertToShow);
  }, [pushAlert]);

  const useStealthStone = useCallback(() => {
    let alertToShow: Omit<SystemAlert, 'id'> | null = null;

    setState((prev) => {
      if ((prev.inventory.stealth_stone ?? 0) <= 0) return prev;
      const nextUntil = Date.now() + 24 * 60 * 60 * 1000;

      if (isNativeNotificationPlatform()) {
        syncNativeDailyReminders(
          prev.profile.reminders.map((r) => ({ ...r, enabled: false })),
          prev.profile.language
        );
        cancelNativeSuddenQuestNotification();
      }

      const isBs = prev.profile.language === 'bs';
      alertToShow = {
        tone: 'success',
        title: isBs ? 'Kamen Skrivanja Aktiviran (24h)' : 'Stealth Stone Activated (24h)',
        message: isBs
          ? 'Podsjetnici i ponoćne kazne su pauzirani naredna 24 sata.'
          : 'Reminder notifications and midnight penalty timers are paused for 24 hours.',
      };

      return {
        ...prev,
        inventory: {
          ...prev.inventory,
          stealth_stone: prev.inventory.stealth_stone - 1,
        },
        activeEffects: {
          ...prev.activeEffects,
          stealthUntil: nextUntil,
        },
      };
    });

    if (alertToShow) pushAlert(alertToShow);
  }, [pushAlert]);

  const useDungeonKey = useCallback(() => {
    let alertToShow: Omit<SystemAlert, 'id'> | null = null;

    setState((prev) => {
      if ((prev.inventory.dungeon_key ?? 0) <= 0) return prev;
      const isBs = prev.profile.language === 'bs';
      if (prev.bossRaid.active) {
        alertToShow = {
          tone: 'info',
          title: isBs ? 'Instant Tamnica Već Otvorena' : 'Instant Dungeon Already Open',
          message: isBs
            ? 'Završi trenutni Boss Raid prije otvaranja novog ulaza.'
            : 'Finish or wait out your current Boss Raid before opening another gate.',
        };
        return prev;
      }

      const now = Date.now();
      alertToShow = {
        tone: 'success',
        title: isBs ? 'Vrata Instant Tamnice Otvorena' : 'Instant Dungeon Gate Opened',
        message: isBs
          ? '24-satni Boss Raid je aktivan na Quest ekranu. Dostigni 260 ponavljanja za 3x XP i 150 Golda.'
          : '24-hour Boss Raid active on the Quest screen. Reach 260 combined reps for 3x XP & 150 Gold.',
      };

      return {
        ...prev,
        inventory: {
          ...prev.inventory,
          dungeon_key: prev.inventory.dungeon_key - 1,
        },
        bossRaid: {
          active: true,
          startedAt: now,
          expiresAt: now + 24 * 60 * 60 * 1000,
          pushupsDone: 0,
          squatsDone: 0,
          coreDone: 0,
          targetTotal: 260,
          claimed: false,
        },
      };
    });

    if (alertToShow) pushAlert(alertToShow);
  }, [pushAlert]);

  const openBlessedBox = useCallback(() => {
    let rewardOutcome: BlessedBoxReward | null = null;

    setState((prev) => {
      if ((prev.inventory.blessed_box ?? 0) <= 0) return prev;

      const roll = Math.random();
      const nextProfile = { ...prev.profile };
      const nextInventory = {
        ...prev.inventory,
        blessed_box: prev.inventory.blessed_box - 1,
      };
      const nextEffects = { ...prev.activeEffects };

      const isBs = prev.profile.language === 'bs';
      if (roll < 0.25) {
        nextProfile.statPointsAvailable += 2;
        rewardOutcome = {
          id: `box-${Date.now()}`,
          label: isBs ? 'Blagoslov Potencijala' : 'Blessing of Potential',
          description: isBs
            ? 'Dodato direktno na tvoj Status ekran.'
            : 'Allocated directly to your Status screen.',
          rewardType: 'stat_points',
          amountLabel: isBs ? '+2 Stat Poena' : '+2 Stat Points',
        };
      } else if (roll < 0.5) {
        nextProfile.gold += 150;
        rewardOutcome = {
          id: `box-${Date.now()}`,
          label: isBs ? 'Sistem Riznica' : 'System Treasury Cache',
          description: isBs
            ? 'Dodato u tvoje stanje Golda.'
            : 'Added to your Hunter Gold balance.',
          rewardType: 'gold',
          amountLabel: '+150 Gold',
        };
      } else if (roll < 0.75) {
        nextInventory.mana_potion += 1;
        rewardOutcome = {
          id: `box-${Date.now()}`,
          label: isBs ? 'Rezerva Alhemičara' : 'Alchemist Reserve',
          description: isBs
            ? 'Dodat 1x Mana Napitak u Inventar.'
            : 'Added 1x Mana Potion to Inventory.',
          rewardType: 'mana_potion',
          amountLabel: isBs ? '1x Mana Napitak' : '1x Mana Potion',
        };
      } else {
        const currentBoost =
          nextEffects.xpBoostUntil && nextEffects.xpBoostUntil > Date.now()
            ? nextEffects.xpBoostUntil
            : Date.now();
        nextEffects.xpBoostUntil = currentBoost + 24 * 60 * 60 * 1000;
        rewardOutcome = {
          id: `box-${Date.now()}`,
          label: isBs ? 'Pojačanje Vladara' : 'Monarch Surge Buff',
          description: isBs
            ? 'Sav XP od vježbi, navika i questova je udvostručen 24 sata.'
            : 'All exercise, habit, and clear XP doubled for 24 hours.',
          rewardType: 'xp_boost',
          amountLabel: isBs ? '24h 2x XP Bonus' : '24h 2x XP Boost',
        };
      }

      return {
        ...prev,
        profile: nextProfile,
        inventory: nextInventory,
        activeEffects: nextEffects,
      };
    });

    if (rewardOutcome) {
      playSystemSound('quest_complete');
      setLastBlessedReward(rewardOutcome);
    }
  }, []);

  // --- Instant Dungeon Boss Raid Actions ---

  const logBossRaidTask = useCallback(
    (exercise: 'pushups' | 'squats' | 'core', delta: number) => {
      setState((prev) => {
        if (!prev.bossRaid.active || prev.bossRaid.claimed) return prev;
        const field =
          exercise === 'pushups'
            ? 'pushupsDone'
            : exercise === 'squats'
              ? 'squatsDone'
              : 'coreDone';
        const nextVal = Math.max(0, prev.bossRaid[field] + delta);
        return {
          ...prev,
          bossRaid: {
            ...prev.bossRaid,
            [field]: nextVal,
          },
        };
      });
    },
    []
  );

  const claimBossRaid = useCallback(() => {
    let outcomeAlert: Omit<SystemAlert, 'id'> | null = null;

    setState((prev) => {
      if (!prev.bossRaid.active || prev.bossRaid.claimed) return prev;
      const totalDone =
        prev.bossRaid.pushupsDone + prev.bossRaid.squatsDone + prev.bossRaid.coreDone;
      if (totalDone < prev.bossRaid.targetTotal) return prev;

      const agiMult = 1 + getAgilityEfficiencyBonus(prev.profile.stats.agility);
      const intMult = 1 + getIntelligenceGlobalBonus(prev.profile.stats.intelligence);
      const titleXpBonus = TITLES_BY_ID[prev.titles.equipped]?.xpBonusPct ?? 0;
      const titleGoldBonus = TITLES_BY_ID[prev.titles.equipped]?.goldBonusPct ?? 0;

      const xpReward = Math.round(300 * (1 + titleXpBonus) * intMult); // 3x base daily XP
      const goldReward = Math.round(150 * agiMult * (1 + titleGoldBonus) * intMult);

      const leveled = applyXpAndLevelUp(prev.profile.level, prev.profile.currentXp, xpReward);
      const nextUnlocked = new Set<TitleId>(prev.titles.unlocked);
      nextUnlocked.add('dungeon_conqueror');

      let nextJobChange = prev.jobChangeState;
      if (leveled.newLevel >= 20 && nextJobChange.status === 'locked') {
        nextJobChange = { ...nextJobChange, status: 'available' };
      }

      const isBs = prev.profile.language === 'bs';
      outcomeAlert = {
        tone: 'success',
        title: isBs ? 'Boss Raid Završen!' : 'Boss Raid Cleared!',
        message: isBs
          ? `+${xpReward} XP, +${goldReward} Gold i otključana titula "Osvajač Tamnice".`
          : `+${xpReward} XP, +${goldReward} Gold, and unlocked Title: "Dungeon Conqueror".`,
      };

      return {
        ...prev,
        profile: {
          ...prev.profile,
          level: leveled.newLevel,
          currentXp: leveled.newXp,
          totalXpEarned: prev.profile.totalXpEarned + xpReward,
          gold: prev.profile.gold + goldReward,
          statPointsAvailable: prev.profile.statPointsAvailable + leveled.statPointsGained,
          highscores: {
            ...prev.profile.highscores,
            dungeonsCleared: prev.profile.highscores.dungeonsCleared + 1,
          },
        },
        titles: {
          ...prev.titles,
          unlocked: Array.from(nextUnlocked),
        },
        bossRaid: {
          ...prev.bossRaid,
          active: false,
          claimed: true,
        },
        jobChangeState: nextJobChange,
      };
    });

    if (outcomeAlert) {
      playSystemSound('level_up');
      pushAlert({ ...(outcomeAlert as Omit<SystemAlert, 'id'>), soundType: 'none' });
    }
  }, [pushAlert]);

  // --- Titles, Job Change Quest & Custom Presets ---

  const equipTitle = useCallback((titleId: TitleId) => {
    setState((prev) => {
      if (!prev.titles.unlocked.includes(titleId)) return prev;
      return {
        ...prev,
        profile: {
          ...prev.profile,
          title: TITLES_BY_ID[titleId]?.name ?? prev.profile.title,
        },
        titles: {
          ...prev.titles,
          equipped: titleId,
        },
      };
    });
  }, []);

  const syncSlotTargets = (
    prev: SystemState,
    difficulty: DifficultyMode,
    jobChangeActive: boolean
  ): DailyQuestState => {
    if (prev.dailyQuest.dailyClearClaimed) return prev.dailyQuest;
    const nextSlots = { ...prev.dailyQuest.slots };
    (Object.keys(nextSlots) as ExerciseSlot[]).forEach((slot) => {
      const item = nextSlots[slot];
      const customTarget = prev.dailyQuest.variantLogs?.[item.variantId]?.customTargetValue;
      nextSlots[slot] = {
        ...item,
        targetValue:
          customTarget ??
          getTargetForVariant(item.variantId, prev.profile.level, difficulty, {
            jobChangeActive,
            manaReduced: Boolean(item.manaReduced),
          }),
      };
    });
    return { ...prev.dailyQuest, slots: nextSlots };
  };

  const startJobChangeQuest = useCallback(() => {
    let alertToShow: Omit<SystemAlert, 'id'> | null = null;

    setState((prev) => {
      if (prev.profile.level < 20 || prev.jobChangeState.status === 'completed') {
        return prev;
      }

      const isBs = prev.profile.language === 'bs';
      alertToShow = {
        tone: 'info',
        title: isBs ? 'Quest za Promjenu Klase Prihvaćen' : 'Job Change Quest Accepted',
        message: isBs
          ? '4-dnevni izazov je počeo (+15% Dnevni Ciljevi). Završi 4 dana zaredom bez propuštanja.'
          : '4-Day Trial initiated (+15% Daily Targets). Complete 4 consecutive days with zero misses.',
      };

      return {
        ...prev,
        jobChangeState: {
          status: 'active',
          daysCompleted: 0,
          lastCompletedDateKey: null,
        },
        dailyQuest: syncSlotTargets(prev, prev.profile.difficulty, true),
      };
    });

    if (alertToShow) pushAlert(alertToShow);
  }, [pushAlert]);

  const setCustomTheme = useCallback((customTheme: CustomThemeMode) => {
    setState((prev) => {
      if (
        customTheme === 'shadow_monarch' &&
        prev.jobChangeState.status !== 'completed'
      ) {
        return prev;
      }
      return {
        ...prev,
        profile: {
          ...prev.profile,
          customTheme,
        },
      };
    });
  }, []);

  const saveWorkoutPreset = useCallback(
    (name: string, variants?: Record<ExerciseSlot, ExerciseVariantId>) => {
      const trimmed = name.trim().slice(0, 24);
      if (!trimmed) return;
      let isBsLang = false;
      setState((prev) => {
        if (prev.jobChangeState.status !== 'completed') return prev;
        isBsLang = prev.profile.language === 'bs';
        const chosenVariants: Record<ExerciseSlot, ExerciseVariantId> = variants ?? {
          push: prev.dailyQuest.slots.push.variantId,
          pull_posterior: prev.dailyQuest.slots.pull_posterior.variantId,
          legs_core: prev.dailyQuest.slots.legs_core.variantId,
          cardio_run: prev.dailyQuest.slots.cardio_run.variantId,
        };
        const preset: WorkoutPreset = {
          id: `preset-${Date.now()}`,
          name: trimmed,
          variants: chosenVariants,
        };
        return {
          ...prev,
          profile: {
            ...prev.profile,
            customPresets: [preset, ...prev.profile.customPresets].slice(0, 6),
          },
        };
      });
      pushAlert({
        tone: 'success',
        title: isBsLang ? 'Trening Sačuvan' : 'Workout Preset Saved',
        message: isBsLang
          ? `"${trimmed}" je sačuvan među tvoje Vladar Sjenki treninge.`
          : `"${trimmed}" saved to your Shadow Monarch presets.`,
      });
    },
    [pushAlert]
  );

  const applyWorkoutPreset = useCallback(
    (presetId: string) => {
      let appliedName = '';
      let isBsLang = false;
      setState((prev) => {
        if (prev.dailyQuest.dailyClearClaimed) return prev;
        const preset = prev.profile.customPresets.find((p) => p.id === presetId);
        if (!preset) return prev;
        appliedName = preset.name;
        isBsLang = prev.profile.language === 'bs';

        let nextLogs = prev.dailyQuest.variantLogs ?? {};
        (Object.keys(prev.dailyQuest.slots) as ExerciseSlot[]).forEach((slot) => {
          nextLogs = snapshotSlotToLogs(nextLogs, prev.dailyQuest.slots[slot]);
        });

        const nextSlots = { ...prev.dailyQuest.slots };
        (Object.keys(nextSlots) as ExerciseSlot[]).forEach((slot) => {
          nextSlots[slot] = buildSlotFromVariantLogs(
            slot,
            preset.variants[slot],
            nextLogs,
            prev.profile.level,
            prev.profile.difficulty,
            prev.jobChangeState.status === 'active',
            Boolean(prev.dailyQuest.slots[slot].manaReduced)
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
      if (appliedName) {
        pushAlert({
          tone: 'success',
          title: isBsLang ? 'Trening Primijenjen' : 'Preset Applied',
          message: isBsLang
            ? `Današnje vježbe su prebačene na "${appliedName}".`
            : `Switched today's quest exercises to "${appliedName}".`,
        });
      }
    },
    [pushAlert]
  );

  const deleteWorkoutPreset = useCallback((presetId: string) => {
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        customPresets: prev.profile.customPresets.filter((p) => p.id !== presetId),
      },
    }));
  }, []);

  // --- Existing Settings Actions ---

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
          prev.profile.difficulty,
          prev.jobChangeState.status === 'active',
          Boolean(nextSlots.push.manaReduced)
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
          prev.profile.difficulty,
          prev.jobChangeState.status === 'active',
          Boolean(nextSlots.cardio_run.manaReduced)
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
      dailyQuest: syncSlotTargets(prev, difficulty, prev.jobChangeState.status === 'active'),
    }));
  }, []);

  const setTheme = useCallback((theme: ThemeMode) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, theme },
    }));
  }, []);

  const setLanguage = useCallback(
    (language: Language) => {
      setState((prev) => {
        if (prev.profile.language === language) return prev;
        const stealthActive =
          prev.activeEffects.stealthUntil !== null &&
          prev.activeEffects.stealthUntil > Date.now();
        if (isNativeNotificationPlatform()) {
          const effective = stealthActive
            ? prev.profile.reminders.map((r) => ({ ...r, enabled: false }))
            : prev.profile.reminders;
          syncNativeDailyReminders(effective, language);
        }
        return {
          ...prev,
          profile: { ...prev.profile, language },
        };
      });
    },
    []
  );

  const restoreBackupState = useCallback(
    (rawRestored: SystemState) => {
      const normalized = normalizeSystemState(rawRestored);
      const today = getLocalDateKey();
      const { nextState } = processDayRollover(normalized, today);
      const snapshot: SystemState = {
        ...nextState,
        lastSavedAt: Date.now(),
      };

      setState(snapshot);
      savePersistentItem(STORAGE_KEY, JSON.stringify(snapshot));

      const lang = snapshot.profile.language;
      const t = getTranslations(lang);

      if (isNativeNotificationPlatform()) {
        const stealthActive =
          snapshot.activeEffects.stealthUntil !== null &&
          snapshot.activeEffects.stealthUntil > Date.now();
        const effective = stealthActive
          ? snapshot.profile.reminders.map((r) => ({ ...r, enabled: false }))
          : snapshot.profile.reminders;
        syncNativeDailyReminders(effective, lang);
      }

      pushAlert({
        tone: 'success',
        title: t.backup.restoreSuccessTitle,
        message: t.backup.restoreSuccessMessage(
          snapshot.profile.level,
          snapshot.profile.currentStreak
        ),
      });
    },
    [pushAlert]
  );

  const setMasterVolumeSetting = useCallback((volume: number) => {
    const clamped = Math.max(0, Math.min(1, Number(volume.toFixed(2))));
    setMasterVolume(clamped);
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, masterVolume: clamped },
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

      const stealthActive =
        state.activeEffects.stealthUntil !== null && state.activeEffects.stealthUntil > Date.now();

      if (isNativeNotificationPlatform()) {
        let perm = await syncPushPermissionState();
        if (patch.enabled === true && perm !== 'granted') {
          perm = await requestPushPermission();
        }
        setPushPermission(perm);

        if (perm === 'granted' && !stealthActive) {
          await syncNativeDailyReminders(nextReminders, state.profile.language);
        } else if (patch.enabled === true && perm === 'denied') {
          const isBs = state.profile.language === 'bs';
          pushAlert({
            tone: 'warning',
            title: isBs ? 'Dozvola za Obavijesti Odbijena' : 'Notification Permission Denied',
            message: isBs
              ? 'Dozvoli obavijesti za Solo System u Postavkama mobitela.'
              : 'Allow notifications in Android App Settings to schedule daily reminders.',
          });
        }
      }
    },
    [pushAlert, state.activeEffects.stealthUntil, state.profile.language, state.profile.reminders]
  );

  const previewReminder = useCallback(
    async (id: ReminderSchedule['id']) => {
      const lang = state.profile.language;
      const isBs = lang === 'bs';
      const t = getTranslations(lang);
      const slots = Object.values(state.dailyQuest.slots);
      const remaining = slots.filter((s) => s.completedValue < s.targetValue).length;
      const countdown = getCountdownToMidnight();

      let title = t.system.reminderLabels[id];
      let message = '';
      let tone: SystemAlert['tone'] = 'info';

      if (id === 'morning') {
        message = t.nativeNotifications.morning.body;
      } else if (id === 'midday') {
        message =
          remaining === 0
            ? t.system.reminderBodies.middayAllDone
            : t.system.reminderBodies.middayRemaining(remaining);
      } else {
        tone = remaining > 0 ? 'warning' : 'info';
        message =
          remaining === 0
            ? isBs
              ? 'Dnevni Quest je siguran prije ponoćnog reseta.'
              : 'Daily Quest secured ahead of midnight expiration.'
            : isBs
              ? `Upozorenje: još ${countdown.hoursRemainingDecimal}h do isteka Dnevnog Questa.`
              : `Warning: ${countdown.hoursRemainingDecimal} hours left before Daily Quest expiration.`;
      }

      const soundType = getSoundTypeForReminder(id);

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
            soundType,
          });
          pushAlert({
            tone,
            title: isBs ? `${title} Zakazan` : `${title} Scheduled`,
            message: isBs
              ? 'Testna push obavijest sa posebnim zvukom stiže za 3.5 sekunde. Možeš zaključati ekran.'
              : 'Native push test with its dedicated sound scheduled for 3.5s. You can lock the screen.',
          });
        } else {
          pushAlert({
            tone: 'warning',
            title: isBs ? 'Dozvola za Obavijesti Odbijena' : 'Notification Permission Denied',
            message: isBs
              ? 'Odobri obavijesti u postavkama mobitela za testiranje.'
              : 'Grant notification permission in Android settings to test native push alerts.',
          });
        }
        return;
      }

      pushAlert({ tone, title, message, soundType });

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
          soundType,
        });
      }
    },
    [pushAlert, state.dailyQuest.slots, state.profile.language]
  );

  const previewSoundProfile = useCallback((soundType: SystemSoundType) => {
    void unlockSystemAudio().then(() => {
      playSystemSound(soundType);
    });
  }, []);

  const sendSuddenQuestPushTest = useCallback(async () => {
    const lang = state.profile.language;
    const isBs = lang === 'bs';
    const copy = getTranslations(lang).nativeNotifications.suddenQuest;

    if (isNativeNotificationPlatform()) {
      let perm = await syncPushPermissionState();
      if (perm !== 'granted') {
        perm = await requestPushPermission();
        setPushPermission(perm);
      }

      if (perm === 'granted') {
        await scheduleNativeTestNotification({
          title: copy.title,
          body: copy.body,
          delayMs: 3500,
          soundType: 'sudden_quest',
        });
        pushAlert({
          tone: 'info',
          title: isBs ? 'Test Iznenadnog Questa Zakazan' : 'Sudden Quest Test Armed',
          message: isBs
            ? 'Iznenadni Quest zvuk i obavijest stižu za 3.5s. Možeš zaključati ekran.'
            : 'Sudden Quest alert with its distinct sound arrives in 3.5s. You can lock your screen now.',
        });
      } else {
        pushAlert({
          tone: 'warning',
          title: isBs ? 'Dozvola za Obavijesti Odbijena' : 'Notification Permission Denied',
          message: isBs
            ? 'Odobri obavijesti u postavkama mobitela za testiranje.'
            : 'Grant notification permission in Android settings to test native push alerts.',
        });
      }
      return;
    }

    let perm = getPushPermissionState();
    if (perm === 'default') {
      perm = await requestPushPermission();
      setPushPermission(perm);
    }

    pushAlert({
      tone: 'info',
      title: isBs ? 'Test Iznenadnog Questa (3.5s)' : 'Sudden Quest Alert in 3.5s',
      message: isBs
        ? 'Zvuk i obavijest za Iznenadni Quest aktiviraju se za 3.5 sekunde.'
        : 'Sudden Quest chime and alert notification will fire in 3.5 seconds.',
    });

    window.setTimeout(() => {
      playSystemSound('sudden_quest');
      if (perm === 'granted') {
        dispatchPushNotification({
          title: copy.title,
          body: copy.body,
          tag: 'sudden-quest-test',
          urgent: true,
          soundType: 'sudden_quest',
        });
      }
    }, 3500);
  }, [pushAlert, state.profile.language]);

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
    cancelNativeSuddenQuestNotification();
    setState((prev) => ({
      ...fresh,
      profile: {
        ...fresh.profile,
        theme: prev.profile.theme,
        language: prev.profile.language,
        masterVolume: prev.profile.masterVolume,
      },
    }));
    const isBs = state.profile.language === 'bs';
    pushAlert({
      tone: 'info',
      title: isBs ? 'Sistem Resetovan' : 'System Reinitialized',
      message: isBs
        ? 'Profil lovca je vraćen na Nivo 1.'
        : 'Hunter profile reset to Level 1 baseline.',
    });
  }, [pushAlert, state.profile.language]);

  return {
    state,
    alerts,
    pushPermission,
    lastBlessedReward,
    clearBlessedReward,
    enablePushNotifications,
    dismissAlert,
    pushAlert,
    logSlot,
    setSlotValue,
    updateSlotTarget,
    swapSlotVariant,
    shuffleDailyRotation,
    claimDailyClear,
    checkInHabit,
    completeRestInterval,
    scanForHiddenQuest,
    logHiddenQuest,
    dismissHiddenQuest,
    logPenaltyTask,
    allocateStat,
    buyShopItem,
    useManaPotion,
    useElixirOfLife,
    useStealthStone,
    useDungeonKey,
    openBlessedBox,
    logBossRaidTask,
    claimBossRaid,
    equipTitle,
    startJobChangeQuest,
    setCustomTheme,
    saveWorkoutPreset,
    applyWorkoutPreset,
    deleteWorkoutPreset,
    toggleKneePushups,
    setPreferPlankOverRun,
    setDifficulty,
    setTheme,
    setLanguage,
    setMasterVolumeSetting,
    restoreBackupState,
    setTopInsetPx,
    updateHunterName,
    toggleFriend,
    updateReminder,
    previewReminder,
    previewSoundProfile,
    sendSuddenQuestPushTest,
    toggleSimulatedEveningWarning,
    simulateDayRollover,
    resetSystemProfile,
  };
}
