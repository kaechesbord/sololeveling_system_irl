import {
  DifficultyMode,
  DungeonGateState,
  EquipmentId,
  EquipmentSlotId,
  ExerciseSlot,
  ExerciseUnit,
  ExerciseVariantId,
  Language,
  ReminderSchedule,
  ShopCategoryId,
  ShopItemId,
  StatKey,
  SystemSoundType,
  TabId,
  TitleId,
} from '@/src/types/system';

export interface ExerciseTextEntry {
  name: string;
  muscleGroup: string;
  cue: string;
}

export interface ShopItemTextEntry {
  name: string;
  summary: string;
  effectDetail: string;
  useLabel: string;
}

export interface TitleTextEntry {
  name: string;
  requirement: string;
  passiveLabel: string;
}

export interface EquipmentTextEntry {
  name: string;
  bonusText: string;
  lore: string;
}

export interface SystemTranslations {
  common: {
    systemBrand: string;
    gold: string;
    levelShort: string;
    levelFull: string;
    dayShort: string;
    days: string;
    cancel: string;
    confirm: string;
    close: string;
    done: string;
    adjust: string;
    swap: string;
    set: string;
    save: string;
    clearToZero: string;
    reset: string;
    start: string;
    pause: string;
    restart: string;
    apply: string;
    tapToExpandHint: string;
    units: Record<ExerciseUnit, string>;
    unitsShort: Record<ExerciseUnit, string>;
  };
  nav: {
    tabs: Record<TabId, string>;
    titles: Record<TabId, string>;
    dayStreak: string;
    toggleThemeAria: string;
  };
  alerts: {
    windowTitle: string;
    dismissAria: string;
  };
  quest: {
    headerTitle: string;
    rotateSplit: string;
    goalLabel: string;
    clearedTag: string;
    restPassTag: string;
    warningIncompleteTag: string;
    arrivedTag: string;
    heroTitle: string;
    heroSubtitle: string;
    midnightReset: string;
    xpProgressAria: string;
    streakLabel: string;
    shieldsLabel: string;
    clearRewardLabel: string;
    activeBuffsLabel: string;
    xpBoost2x: string;
    xpPotionBuff: string;
    stealthMode24h: string;
    elixirRestPass: string;
    failureWarningPrefix: string;
    failureWarningHighlight: string;
    failureWarningSuffix: string;
    senseScan: string;
    milestoneQuestLabel: string;
    jobTrialActiveTitle: (days: number) => string;
    jobTrialFailedTitle: string;
    jobAvailableTitle: string;
    jobTrialActiveDesc: string;
    jobTrialAvailableDesc: string;
    retryTrial: string;
    acceptQuest: string;
    senseTriggeredBanner: (xp: number, gold: number) => string;
    suddenCompleted: string;
    suddenExpired: string;
    instantDungeonBanner: string;
    bossRaidTitle: string;
    bossRaidCombined: (done: number, target: number) => string;
    bossClaimBtn: string;
    bossPushBtn: string;
    bossSquatBtn: string;
    bossSitupBtn: string;
    gate: {
      blueGateTag: string;
      redGateTag: string;
      redGateWarn: string;
      themes: Record<DungeonGateState['themeKey'], string>;
      energyUnknown: string;
      unknownHint: (reqSense: number, yourSense: number) => string;
      appraisedBadge: string;
      challengesLabel: string;
      rewardsLabel: string;
      boxChanceLabel: (pct: number) => string;
      entryDeniedTitle: string;
      entryDeniedDesc: (gateRank: string, yourRank: string) => string;
      enterGateBtn: string;
      dismissGateBtn: string;
      raidActiveTag: string;
      weaponDmgBuff: (pct: number) => string;
      goldBuffBadge: (pct: number) => string;
      pushLabel: (done: number, target: number) => string;
      squatLabel: (done: number, target: number) => string;
      coreLabel: (done: number, target: number) => string;
      claimBtn: (xp: number, gold: number) => string;
    };
    penaltyTitle: string;
    penaltyDesc: string;
    penaltySameDayBanner: (restoreDays: number) => string;
    penaltyEscalatedBanner: string;
    penaltyReduction50: string;
    penaltyReduction75: string;
    penaltyMobility: string;
    penaltyMobilityHint: string;
    penaltyWalk: string;
    penaltyWalkStartBtn: string;
    penaltyWalkFinishBtn: string;
    penaltyWalkStatusReady: string;
    penaltyWalkActiveHeader: string;
    minUnit: string;
    stepsUnit: string;
    countdown: {
      headerLabel: string;
      prepPhase: string;
      preparePrompt: string;
      skipPrepBtn: string;
      prepToggleLabel: string;
      activePhase: string;
      pausedPhase: string;
      completePhase: string;
      readyPhase: string;
      startTimerBtn: string;
      pauseBtn: string;
      resumeBtn: string;
      resetBtn: string;
      wakeLockActive: string;
      manualLogToggle: string;
      hideManualBtn: string;
      autoLogHint: string;
    };
    allCompleteTitle: string;
    allCompleteDesc: (xp: number, gold: number, mult: string) => string;
    claimDailyClear: string;
    dailyClearedTitle: string;
    dailyClearedDesc: (xp: number, gold: number) => string;
    secretQuest: {
      headerLabel: string;
      title: string;
      message: string;
      rewardsLabel: string;
      xpLabel: (amount: number) => string;
      goldLabel: (amount: number) => string;
      boxLabel: (count: number) => string;
      titleUnlockedLabel: string;
      titleUnlockedName: string;
      titlePassive: string;
      collectBtn: string;
    };
    instantDungeons: {
      title: string;
      subtitle: string;
      noPenaltyBadge: string;
      fullRewardsRemaining: (remaining: number, cap: number) => string;
      fatigueActiveLabel: string;
      fatigueActiveDesc: string;
      fatigueBadgeShort: string;
      enterBtn: string;
      retreatBtn: string;
      claimBtn: (xp: number, gold: number) => string;
      rewardPreview: (xp: number, gold: number) => string;
      cappedRewardPreview: (xp: number, gold: number) => string;
      chooseCardioLabel: string;
      stepsModeBtn: string;
      jumpsModeBtn: string;
      startSensorBtn: string;
      stopSensorBtn: string;
      pocketActiveHint: string;
      sensorReady: string;
      sensorActive: string;
      sensorDenied: string;
      sensorUnsupported: string;
      squatsLabel: (done: number, target: number) => string;
      pushupsLabel: (done: number, target: number) => string;
      plankLabel: (done: number, target: number) => string;
      stepsLabel: (done: number, target: number) => string;
      jumpsLabel: (done: number, target: number) => string;
      retreatedTitle: string;
      retreatedMsg: string;
      clearedTitle: (name: string) => string;
      clearedMsg: (xp: number, gold: number, fatigue: boolean) => string;
      tiers: {
        goblin_hideout: { name: string; tag: string; summary: string };
        abandoned_subway: { name: string; tag: string; summary: string };
        wolf_den: { name: string; tag: string; summary: string };
      };
    };
    habitsTitle: string;
    habitsMeta: (progress: number, max: number) => string;
    waterBtn: string;
    sleepBtn: string;
    habitsExplain: string;
    restTimerTitle: string;
    restPillCollapsed: (secs: number) => string;
    restSkip: string;
    restAgilityBuff: (reduction: number) => string;
    restVitalityRewardBadge: (claimed: number, max: number) => string;
    restVitalityMaxedBadge: (claimed: number, max: number) => string;
    restMicroCopy: string;
    restCompleteTitle: string;
    restCompleteReady: string;
    restCompleteRewarded: (xp: number) => string;
    cardioModes: {
      running: string;
      jump_rope: string;
      plank: string;
    };
    tier2Badge: string;
    manaPotionBadge: string;
    dailyTargetLabel: (unit: string) => string;
    customBadge: string;
    lowerOrEditLogged: (unit: ExerciseUnit) => string;
    selectSlotTitle: (slotLabel: string) => string;
    unlocksTier2Hint: string;
    amountPlaceholder: (unit: string) => string;
    lowerBtn: string;
    addBtn: string;
  };
  pedometer: {
    subtitle: string;
    goalLabel: string;
    lowerLoggedLabel: string;
    ringLabel: string;
    kmEstimated: (done: string, target: string) => string;
    pocketGuide: string;
    milestoneRule: string;
    activeHeader: string;
    trackingMotion: string;
    autoResting: string;
    wakeLockOn: string;
    nativeBgActive: string;
    touchLockedHint: string;
    spmUnit: string;
    startBtn: string;
    finishWorkoutBtn: string;
    summaryTitle: string;
    totalSteps: string;
    estimatedDistance: string;
    activeTime: string;
    restTime: string;
    restPauses: string;
    avgPace: string;
    summaryDoneBtn: string;
    status: {
      denied: string;
      unsupported: string;
      nativeActive: string;
      nativeIdle: string;
      webConfirmed: string;
      webReady: string;
    };
  };
  jumpRope: {
    subtitle: string;
    goalLabel: string;
    lowerLoggedLabel: string;
    ringLabel: string;
    pocketGuide: string;
    milestoneRule: string;
    activeHeader: string;
    trackingMotion: string;
    autoResting: string;
    wakeLockOn: string;
    nativeBgActive: string;
    touchLockedHint: string;
    jpmUnit: string;
    startBtn: string;
    finishWorkoutBtn: string;
    summaryTitle: string;
    totalJumps: string;
    activeTime: string;
    restTime: string;
    restPauses: string;
    avgPace: string;
    summaryDoneBtn: string;
    status: {
      denied: string;
      unsupported: string;
      nativeActive: string;
      nativeIdle: string;
      webActive: string;
      webReady: string;
    };
  };
  status: {
    headerTitle: string;
    monarchAwakened: string;
    jobReady: string;
    jobAt20: string;
    levelProgression: string;
    lifetimeXp: string;
    nextTier: (rank: string, level: number) => string;
    maxTierReached: string;
    streakShieldsTitle: string;
    streakMultLabel: string;
    currentLabel: string;
    activeShieldsLabel: string;
    shieldsReady: (cur: number, max: number) => string;
    shieldCycleLabel: string;
    shieldExplain: string;
    coreAttributesTitle: string;
    statPointsPerLevelNote: (pts: number) => string;
    availablePoints: (pts: number) => string;
    gearBonusTag: (bonus: number) => string;
    loadoutTitle: string;
    loadoutSubtitle: string;
    emptySlotLabel: string;
    unequipBtn: string;
    demonSetActive: (count: number) => string;
    demonSetPartial: (count: number) => string;
    slotLabels: Record<EquipmentSlotId, string>;
    stats: Record<
      StatKey,
      {
        code: string;
        name: string;
        plainEffect: (ctx: {
          value: number;
          strBonusPct: number;
          agiBonusPct: number;
          restSecs: number;
          maxShields: number;
          vitProg: number;
          vitMax: number;
          hiddenPct: number;
          senseProg: number;
          senseMax: number;
          intGlobalPct: number;
          intelProg: number;
          intelMax: number;
        }) => string;
      }
    >;
    titlesCardTitle: string;
    titlesUnlockedCount: (unlocked: number, total: number) => string;
    equippedBtn: string;
    equipBtn: string;
    lockedBtn: string;
    highscoresTitle: string;
    longestStreak: string;
    peakSingleDay: string;
    lifetimeVolume: string;
    runningDistance: string;
    bossRaidsCleared: string;
    earlyClearsShort: string;
    hunterRankTile: string;
  };
  shop: {
    headerTitle: string;
    availableCurrency: string;
    earnRatesLine1: string;
    earnRatesLine2: string;
    xpBoostActive: (rem: string) => string;
    xpPotionActive: (rem: string) => string;
    stealthActive: (rem: string) => string;
    restPassActiveToday: string;
    tabStore: string;
    tabInventory: (count: number) => string;
    categories: Record<ShopCategoryId, string>;
    storeTitle: string;
    storeHint: string;
    levelAccess: (lvl: number) => string;
    requiresLevel: (lvl: number) => string;
    buyBtn: (cost: number) => string;
    sellBtn: (refund: number) => string;
    equipBtn: string;
    unequipBtn: string;
    equippedBadge: string;
    ownedCountLabel: (count: number) => string;
    unequipToSellHint: string;
    setBonusTitle: string;
    setBonusDesc: (count: number, active: boolean) => string;
    slotLabels: Record<EquipmentSlotId, string>;
    inventoryTitle: string;
    inventoryHint: string;
    gearInventoryHeader: string;
    consumablesInventoryHeader: string;
    itemsHeld: (count: number) => string;
    emptyTitle: string;
    emptyDesc: string;
    manaPickerPrompt: string;
    manaAlreadyReduced: string;
    manaCurrentTarget: (target: string, unit: string) => string;
    blessedModalTitle: string;
    blessedAcceptBtn: string;
  };
  system: {
    headerTitle: string;
    languageTitle: string;
    languageDesc: string;
    remindersTitle: string;
    remindersDesc: string;
    stealthBanner: string;
    pushGrantedNative: string;
    pushGrantedWeb: string;
    pushDenied: string;
    pushUnsupported: string;
    pushDefault: string;
    pushDescGrantedNative: string;
    pushDescGrantedWeb: string;
    pushDescDeniedNative: string;
    pushDescDeniedWeb: string;
    pushDescDefault: string;
    enablePushBtn: string;
    installAppBtn: string;
    sendPushTestBtn: string;
    calibrationTitle: string;
    calibrationSample: (lvl: number, push: number, pull: number, cardioText: string) => string;
    difficulties: Record<DifficultyMode, string>;
    kneePushupsTitle: string;
    kneePushupsDesc: string;
    cardioDefaultTitle: string;
    cardioDefaultDesc: string;
    cardioRunLabel: string;
    cardioPlankLabel: string;
    displayThemeTitle: string;
    displayThemeDesc: string;
    obsidianDark: string;
    crispLight: string;
    auraPaletteTitle: string;
    auraUnlockedDesc: string;
    auraLockedDesc: string;
    systemBlue: string;
    shadowMonarch: string;
    headerClearanceTitle: string;
    headerClearanceDesc: string;
    autoLabel: string;
    presetsTitle: string;
    presetsUnlockedDesc: string;
    presetsLockedDesc: string;
    presetPlaceholder: string;
    saveCurrentBtn: string;
    presetsEmpty: string;
    verificationTitle: string;
    verificationDesc: string;
    disableEveningPreview: string;
    enableEveningPreview: string;
    nextDayCleared: string;
    nextDayMissed: string;
    testSpawnGateBtn: string;
    confirmResetBtn: string;
    resetProfileBtn: string;
    reminderLabels: Record<ReminderSchedule['id'], string>;
    reminderBodies: {
      morning: string;
      middayAllDone: string;
      middayRemaining: (count: number) => string;
      evening: string;
    };
    masterVolumeTitle: string;
    masterVolumeDesc: string;
    muteBtn: string;
    unmuteBtn: string;
    mutedLabel: string;
    soundProfilesTitle: string;
    soundProfilesDesc: string;
    soundTestSuddenBtn: string;
    soundFormatHint: string;
    soundLabels: Record<SystemSoundType, string>;
  };
  backup: {
    title: string;
    desc: string;
    exportSection: string;
    downloadBtn: string;
    copyCodeBtn: string;
    copiedFeedback: string;
    exportedFileFeedback: string;
    exportFailed: string;
    importSection: string;
    uploadFileBtn: string;
    pasteCodeBtn: string;
    pastePlaceholder: string;
    restorePreviewBtn: string;
    confirmTitle: string;
    confirmMessage: (level: number, streak: number, gold: number, name: string) => string;
    confirmOverwriteBtn: string;
    invalidBackup: string;
    corruptedChecksum: string;
    restoreSuccessTitle: string;
    restoreSuccessMessage: (level: number, streak: number) => string;
  };
  help: {
    title: string;
    subtitle: string;
    brandPrompt: string;
    brands: {
      xiaomi: string;
      samsung: string;
      android: string;
      ios: string;
    };
    enablePushNow: string;
    pushAlreadyGranted: string;
    sections: {
      pedometerTitle: string;
      pedometerSub: string;
      pedometerStepsIos: string[];
      pedometerStepsAndroid: string[];
      batteryTitle: string;
      batterySub: string;
      batterySteps: Record<'xiaomi' | 'samsung' | 'android' | 'ios', string[]>;
      notifTitle: string;
      notifSub: string;
      notifStepsIos: string[];
      notifStepsAndroid: string[];
      displayTitle: string;
      displaySub: string;
      displaySteps: string[];
    };
  };
  slots: Record<ExerciseSlot, { label: string; focus: string }>;
  exercises: Record<ExerciseVariantId, ExerciseTextEntry>;
  shopItems: Record<ShopItemId, ShopItemTextEntry>;
  equipmentItems: Record<EquipmentId, EquipmentTextEntry>;
  titles: Record<TitleId, TitleTextEntry>;
  nativeNotifications: Record<ReminderSchedule['id'], { title: string; body: string }> & {
    restDone: { title: string; body: string };
    suddenQuest: { title: string; body: string };
  };
}

const EN_TRANSLATIONS: SystemTranslations = {
  common: {
    systemBrand: 'System',
    gold: 'Gold',
    levelShort: 'Lv.',
    levelFull: 'Level',
    dayShort: 'd',
    days: 'days',
    cancel: 'Cancel',
    confirm: 'Confirm',
    close: 'Close',
    done: 'Done',
    adjust: 'Adjust',
    swap: 'Swap',
    set: 'Set',
    save: 'Save',
    clearToZero: 'Clear to 0',
    reset: 'Reset',
    start: 'Start',
    pause: 'Pause',
    restart: 'Restart',
    apply: 'Apply',
    tapToExpandHint: 'Tap to view full name',
    units: {
      reps: 'reps',
      steps: 'steps',
      jumps: 'jumps',
      s: 'seconds',
    },
    unitsShort: {
      reps: 'reps',
      steps: 'steps',
      jumps: 'jumps',
      s: 's',
    },
  },
  nav: {
    tabs: {
      quest: 'Quest',
      status: 'Status',
      shop: 'Shop',
      system: 'System',
    },
    titles: {
      quest: 'Daily Quest',
      status: 'Hunter Status',
      shop: 'System Shop',
      system: 'System Settings',
    },
    dayStreak: 'Day Streak',
    toggleThemeAria: 'Toggle color theme',
  },
  alerts: {
    windowTitle: 'NOTIFICATION',
    dismissAria: 'Dismiss notification',
  },
  quest: {
    headerTitle: 'QUEST INFO',
    rotateSplit: 'Rotate Split',
    goalLabel: 'GOAL',
    clearedTag: 'Daily Quest: Cleared',
    restPassTag: 'Rest Pass Active',
    warningIncompleteTag: 'Warning: Incomplete Quest',
    arrivedTag: '[Daily Quest: Strength Training has arrived.]',
    heroTitle: 'Full-Body Conditioning',
    heroSubtitle: 'Push · Pull & Posterior · Legs & Core · Cardio',
    midnightReset: 'Midnight Reset',
    xpProgressAria: 'Hunter level XP progress',
    streakLabel: 'Streak',
    shieldsLabel: 'Shields',
    clearRewardLabel: 'Clear Reward',
    activeBuffsLabel: 'Active Buffs:',
    xpBoost2x: '2x XP Boost',
    xpPotionBuff: '+25% XP Potion',
    stealthMode24h: 'Stealth Mode (24h Pause)',
    elixirRestPass: 'Elixir Rest Pass',
    failureWarningPrefix: 'WARNING: Failure to complete may consume a Fatigue Shield or trigger ',
    failureWarningHighlight: 'Penalty Zone',
    failureWarningSuffix: '.',
    senseScan: 'Sense Scan',
    milestoneQuestLabel: 'Milestone Quest · Level 20+',
    jobTrialActiveTitle: (days) => `Job Change Trial: Day ${days} / 4`,
    jobTrialFailedTitle: 'Job Change Trial Interrupted — Retry',
    jobAvailableTitle: 'Job Change Quest Available',
    jobTrialActiveDesc:
      'Complete 4 days in a row at +15% harder targets with no missed days to become Shadow Monarch (+5 Stat Points & Violet Theme).',
    jobTrialAvailableDesc:
      'Start a 4-day challenge (+15% daily targets) to evolve into Shadow Monarch, unlock the Violet Theme, and save custom presets.',
    retryTrial: 'Retry Trial',
    acceptQuest: 'Accept Quest',
    senseTriggeredBanner: (xp, gold) => `SENSE TRIGGERED · +${xp} XP · +${gold} GOLD`,
    suddenCompleted: 'Sudden Quest Completed — Rewards Granted',
    suddenExpired: 'Sudden Quest Expired',
    instantDungeonBanner: 'Instant Dungeon · 3x XP & 150 Gold',
    bossRaidTitle: 'Boss Raid Endurance Trial',
    bossRaidCombined: (done, target) => `${done} / ${target} combined reps`,
    bossClaimBtn: 'Claim Boss Raid Rewards (+300 XP & +150 Gold)',
    bossPushBtn: '+10 Push',
    bossSquatBtn: '+15 Squat',
    bossSitupBtn: '+10 Sit-up',
    gate: {
      blueGateTag: 'DIMENSIONAL GATE DETECTED',
      redGateTag: 'RED GATE ANOMALY · 2X REWARDS',
      redGateWarn: 'Extreme cold distortion — double rewards upon clearing.',
      themes: {
        subway: 'Hapjeong Subway Cavern',
        frost: 'Ice Cavern',
        demon_castle: 'Demon Castle Approach',
        jeju: 'Jeju Ant Nest Sector',
        double_dungeon: 'Hidden Temple Threshold',
        red_ice: 'Crimson Ice Forest (Red Gate)',
      },
      energyUnknown: 'Energy Reading: Unknown',
      unknownHint: (reqSense, yourSense) =>
        `Requires ${reqSense} Total Sense (PER) to appraise difficulty & rewards (You: ${yourSense}).`,
      appraisedBadge: 'Sense Appraisal Complete',
      challengesLabel: 'Trial Requirements',
      rewardsLabel: 'Estimated Payout',
      boxChanceLabel: (pct) => `${pct}% Blessed Box Drop`,
      entryDeniedTitle: 'ENTRY DENIED — Insufficient Rank',
      entryDeniedDesc: (gateRank, yourRank) =>
        `Requires ${gateRank} Hunter License to enter safely (Current Rank: ${yourRank}).`,
      enterGateBtn: 'ENTER GATE',
      dismissGateBtn: 'Leave Gate',
      raidActiveTag: 'INSIDE DUNGEON GATE',
      weaponDmgBuff: (pct) => `+${pct}% Weapon Raid DMG`,
      goldBuffBadge: (pct) => `+${pct}% Gold Bonus`,
      pushLabel: (done, target) => `Push-ups: ${done} / ${target}`,
      squatLabel: (done, target) => `Squats: ${done} / ${target}`,
      coreLabel: (done, target) => `Core: ${done} / ${target}`,
      claimBtn: (xp, gold) => `Clear Gate (+${xp} XP · +${gold} Gold)`,
    },
    penaltyTitle: 'Penalty Recovery Quest',
    penaltyDesc:
      'You missed the previous day without a Fatigue Shield. Finish these recovery tasks to restore full XP & Gold.',
    penaltySameDayBanner: (restoreDays) =>
      restoreDays > 0
        ? `Same-Day Redemption: Clear both tasks today to restore 50% of your lost streak (+${restoreDays} days). Unresolved penalties escalate to -75% tomorrow.`
        : 'Same-Day Redemption: Clear both tasks today to lift the -50% reward penalty. If left until tomorrow, rewards drop to -75%.',
    penaltyEscalatedBanner:
      'ESCALATED (-75% REWARDS): Penalty rolled over past midnight. Streak redemption expired, and XP/Gold stays at 25% until cleared.',
    penaltyReduction50: '-50% XP & Gold Active',
    penaltyReduction75: '-75% XP & Gold Escalated',
    penaltyMobility: 'Mobility & Joint Stretch',
    penaltyMobilityHint: 'Count down to 00:00 — auto-logs remaining recovery minutes when done.',
    penaltyWalk: 'Recovery Walk',
    penaltyWalkStartBtn: 'Start Pocket Walk',
    penaltyWalkFinishBtn: 'Stop / Finish Walk',
    penaltyWalkStatusReady: 'Put phone in pocket & walk — auto-counts with 25/50/75/100% chimes.',
    penaltyWalkActiveHeader: 'PENALTY WALK // POCKET SENSOR ACTIVE',
    minUnit: 'min',
    stepsUnit: 'steps',
    countdown: {
      headerLabel: 'Countdown Timer',
      prepPhase: 'Get Ready',
      preparePrompt: 'Get into position...',
      skipPrepBtn: 'Skip Prep',
      prepToggleLabel: '5s Prep',
      activePhase: 'Hold / Active',
      pausedPhase: 'Paused',
      completePhase: 'Complete (Logged)',
      readyPhase: 'Ready',
      startTimerBtn: 'Start Timer',
      pauseBtn: 'Pause',
      resumeBtn: 'Resume',
      resetBtn: 'Reset',
      wakeLockActive: 'Screen Wake Lock On',
      manualLogToggle: 'Manual Log',
      hideManualBtn: 'Hide Manual',
      autoLogHint: 'Auto-logs full duration & chimes at 00:00',
    },
    allCompleteTitle: 'All 4 Daily Exercises Complete',
    allCompleteDesc: (xp, gold, mult) =>
      `Claim +${xp} XP & +${gold} Gold (${mult}x streak bonus).`,
    claimDailyClear: 'Claim Daily Clear',
    dailyClearedTitle: 'Daily Quest Cleared',
    dailyClearedDesc: (xp, gold) =>
      `+${xp} XP & +${gold} Gold awarded. Next Daily Quest arrives at 00:00.`,
    secretQuest: {
      headerLabel: 'Hidden System Alert',
      title: 'SECRET QUEST CLEARED: Courage of the Weak',
      message:
        'You voluntarily exceeded the System’s required training by 200%. Hidden Reward issued.',
      rewardsLabel: 'Hidden Rewards Issued',
      xpLabel: (amount) => `+${amount.toLocaleString()} Bonus XP`,
      goldLabel: (amount) => `+${amount.toLocaleString()} Bonus Gold`,
      boxLabel: (count) => `${count}x Random Loot Box (Blessed)`,
      titleUnlockedLabel: 'Secret Title Unlocked',
      titleUnlockedName: 'One Who Breaks Their Limits',
      titlePassive: '+5% XP from all workouts',
      collectBtn: 'Claim Hidden Reward',
    },
    instantDungeons: {
      title: 'Instant Dungeons',
      subtitle: 'Optional low-tier grind gates — zero penalty, anytime access.',
      noPenaltyBadge: 'No Penalty',
      fullRewardsRemaining: (remaining, cap) => `Full rewards: ${remaining}/${cap} left today`,
      fatigueActiveLabel: 'Fatigue Active (Soft Cap)',
      fatigueActiveDesc:
        'You cleared 2 Instant Dungeons today. Extra runs still track normally with reduced XP & Gold.',
      fatigueBadgeShort: 'Fatigue · Reduced XP',
      enterBtn: 'Enter Gate',
      retreatBtn: 'Retreat from Dungeon',
      claimBtn: (xp, gold) => `Clear Dungeon (+${xp} XP · +${gold} Gold)`,
      rewardPreview: (xp, gold) => `+${xp} XP · +${gold} Gold`,
      cappedRewardPreview: (xp, gold) => `+${xp} XP · +${gold} Gold (Fatigue)`,
      chooseCardioLabel: 'Cardio Mode',
      stepsModeBtn: '1,000 Steps',
      jumpsModeBtn: '500 Jumps',
      startSensorBtn: 'Start Pocket Sensor',
      stopSensorBtn: 'Finish Sensor',
      pocketActiveHint: 'Pocket sensor engaged — lock screen or walk/jump freely.',
      sensorReady: 'Sensor ready',
      sensorActive: 'Tracking motion…',
      sensorDenied: 'Motion permission denied (use quick buttons)',
      sensorUnsupported: 'Sensor unavailable (use quick buttons)',
      squatsLabel: (done, target) => `Squats (${done}/${target})`,
      pushupsLabel: (done, target) => `Push-ups (${done}/${target})`,
      plankLabel: (done, target) => `Plank Hold (${done}/${target}s)`,
      stepsLabel: (done, target) => `Steps (${done.toLocaleString()}/${target.toLocaleString()})`,
      jumpsLabel: (done, target) => `Jump Rope (${done}/${target})`,
      retreatedTitle: 'Retreated from Dungeon',
      retreatedMsg: 'Exited safely with zero penalty. Your streak and Daily Quest are untouched.',
      clearedTitle: (name) => `Instant Dungeon Cleared: ${name}`,
      clearedMsg: (xp, gold, fatigue) =>
        fatigue
          ? `+${xp} XP (Fatigue soft cap) & +${gold} Gold awarded.`
          : `+${xp} XP & +${gold} Gold awarded.`,
      tiers: {
        goblin_hideout: {
          name: 'Goblin Hideout',
          tag: 'Quick Warmup',
          summary: '20 squats · 15 push-ups · 30s plank',
        },
        abandoned_subway: {
          name: 'Abandoned Subway',
          tag: 'Cardio Focus',
          summary: '1,000 steps or 500 jump rope skips (pocket sensor)',
        },
        wolf_den: {
          name: 'Wolf Den',
          tag: 'Endurance',
          summary: '2 rounds: 40 squats · 30 push-ups · 60s plank',
        },
      },
    },
    habitsTitle: 'Daily Hydration & Sleep Check-in',
    habitsMeta: (progress, max) => `+10 XP · +5 Gold each · INT Progress (${progress}/${max})`,
    waterBtn: '2L+ Water',
    sleepBtn: '7h+ Sleep',
    habitsExplain:
      'Tap once per day after drinking 2L+ water or sleeping 7h+ (resets at 00:00). Every 6 check-ins gives +1 Intelligence.',
    restTimerTitle: 'Rest Timer',
    restPillCollapsed: (secs) => `Rest (${secs}s)`,
    restSkip: 'Skip',
    restAgilityBuff: (reduction) => `Agility Bonus: -${reduction}s recovery`,
    restVitalityRewardBadge: (claimed, max) =>
      `Full rest: +2 VIT & +5 XP (${claimed}/${max} today)`,
    restVitalityMaxedBadge: (claimed, max) =>
      `Daily rest bonus complete (${claimed}/${max})`,
    restMicroCopy:
      'Rest between sets. Higher Agility reduces rest time; completing full rests builds Vitality.',
    restCompleteTitle: 'Rest Complete',
    restCompleteReady: 'Ready for your next set!',
    restCompleteRewarded: (xp) => `+2 VIT Progress · +${xp} XP`,
    cardioModes: {
      running: 'Running',
      jump_rope: 'Jump Rope',
      plank: 'Plank',
    },
    tier2Badge: 'Tier 2 (+25% XP)',
    manaPotionBadge: 'Mana Potion (-25% Target)',
    dailyTargetLabel: (unit) => `Daily Target (${unit})`,
    customBadge: '· Custom',
    lowerOrEditLogged: (unit) => {
      if (unit === 's') return 'Lower or Edit Logged Seconds';
      if (unit === 'steps') return 'Lower or Edit Logged Steps';
      if (unit === 'jumps') return 'Lower or Edit Logged Jumps';
      return 'Lower or Edit Logged Reps';
    },
    selectSlotTitle: (slotLabel) =>
      `Choose ${slotLabel} Exercise (your logged reps stay saved per exercise)`,
    unlocksTier2Hint: 'Unlocks at 15 STR',
    amountPlaceholder: (unit) => `Amount (${unit})`,
    lowerBtn: '- Lower',
    addBtn: '+ Add',
  },
  pedometer: {
    subtitle: 'Running & Cardio',
    goalLabel: 'Daily Step Goal',
    lowerLoggedLabel: 'Lower or Edit Logged Steps',
    ringLabel: 'Steps',
    kmEstimated: (done, target) => `${done} / ${target} km estimated`,
    pocketGuide:
      'Put phone in front pocket and press Start. Tracks steps & auto-rests in the background.',
    milestoneRule: 'Vibrates & chimes at 25%, 50%, 75% & 100% of goal',
    activeHeader: 'SYSTEM ACTIVE // POCKET SENSOR ENGAGED',
    trackingMotion: 'Tracking Motion',
    autoResting: 'Auto-Resting (Paused)',
    wakeLockOn: 'Screen Wake Lock Active',
    nativeBgActive: 'Background Service Active',
    touchLockedHint:
      'Live counters hidden to save battery and prevent accidental pocket touches.',
    spmUnit: 'spm',
    startBtn: 'Start Pocket Pedometer',
    finishWorkoutBtn: 'Stop / Finish Workout',
    summaryTitle: 'Run Complete · Session Summary',
    totalSteps: 'Session Steps',
    estimatedDistance: 'Distance',
    activeTime: 'Active Time',
    restTime: 'Rest Time',
    restPauses: 'Rest Pauses',
    avgPace: 'Avg Pace',
    summaryDoneBtn: 'Done',
    status: {
      denied: 'Allow Physical Activity permission',
      unsupported: 'No step sensor · Use quick step buttons below',
      nativeActive: 'Tracking · Safe to lock screen',
      nativeIdle: 'Pocket ready · Counts with screen off',
      webConfirmed: 'Sensor active',
      webReady: 'Unified pocket accelerometer ready',
    },
  },
  jumpRope: {
    subtitle: 'Winter Cardio · +15% Agility XP',
    goalLabel: 'Daily Jump Target (250–1,500)',
    lowerLoggedLabel: 'Lower or Edit Logged Jumps',
    ringLabel: 'Jumps',
    pocketGuide:
      'Put phone in front pocket and press Start. Tracks jumps & auto-rests in the background.',
    milestoneRule: 'Vibrates & chimes at 25%, 50%, 75% & 100% of goal',
    activeHeader: 'SYSTEM ACTIVE // POCKET SENSOR ENGAGED',
    trackingMotion: 'Tracking Jumps',
    autoResting: 'Auto-Resting (Paused)',
    wakeLockOn: 'Screen Wake Lock Active',
    nativeBgActive: 'Background Service Active',
    touchLockedHint:
      'Live counters hidden to save battery and prevent accidental pocket touches.',
    jpmUnit: 'JPM',
    startBtn: 'Start Pocket Jump Counter',
    finishWorkoutBtn: 'Stop / Finish Workout',
    summaryTitle: 'Jump Rope Complete · Session Summary',
    totalJumps: 'Session Jumps',
    activeTime: 'Active Time',
    restTime: 'Rest Time',
    restPauses: 'Rest Pauses',
    avgPace: 'Avg Pace',
    summaryDoneBtn: 'Done',
    status: {
      denied: 'Allow Activity permission in phone Settings',
      unsupported: 'No sensor · Use +10 / +25 / +100 buttons',
      nativeActive: 'Counting in pocket · Safe to lock screen',
      nativeIdle: 'Pocket ready · Counts with screen off',
      webActive: 'Pocket jump counter active',
      webReady: 'Vibrates & chimes at 25%, 50%, 75% & 100%',
    },
  },
  status: {
    headerTitle: 'STATUS',
    monarchAwakened: 'Shadow Monarch Awakened',
    jobReady: 'Job Change Ready',
    jobAt20: 'Job Change at Lv. 20',
    levelProgression: 'Level Progression',
    lifetimeXp: 'Total Lifetime XP',
    nextTier: (rank, level) => `Next Rank: ${rank} at Lv. ${level}`,
    maxTierReached: 'Highest Rank Reached',
    streakShieldsTitle: 'Streak & Fatigue Shields',
    streakMultLabel: 'Streak XP Bonus',
    currentLabel: 'Current',
    activeShieldsLabel: 'Active Fatigue Shields',
    shieldsReady: (cur, max) => `${cur} / ${max} Ready`,
    shieldCycleLabel: 'Free Shield & Blessed Box Progress',
    shieldExplain:
      'Every 10 Vitality grants +1 max shield. Automatically protects your streak and blocks Penalty Zone if you miss 1 day.',
    coreAttributesTitle: 'Core Stats',
    statPointsPerLevelNote: (pts) => `+${pts} Stat Points earned on every level-up`,
    availablePoints: (pts) => `${pts} Available`,
    gearBonusTag: (bonus) => `(+${bonus})`,
    loadoutTitle: 'Equipped Gear Loadout',
    loadoutSubtitle: 'Active weapon, armor, and Demon King relics contributing to your total stats.',
    emptySlotLabel: 'Empty Slot',
    unequipBtn: 'Unequip',
    demonSetActive: (count) => `Demon King Set Bonus Active (${count}/3) · +10% Gold & +10% XP`,
    demonSetPartial: (count) => `Demon King Set (${count}/3) · Equip 2+ pieces for +10% Gold & XP`,
    slotLabels: {
      weapon: 'Weapon',
      armor: 'Chestplate',
      helmet: 'Helmet',
      necklace: 'Necklace',
      earrings: 'Earrings',
      ring: 'Ring',
    },
    stats: {
      strength: {
        code: 'STR',
        name: 'Strength',
        plainEffect: (ctx) =>
          `Every 5 STR = +2% workout XP (now +${ctx.strBonusPct}%). ${
            ctx.value >= 15
              ? 'Tier 2 exercises unlocked (+25% XP).'
              : 'At 15 STR, unlocks harder Tier 2 exercises.'
          }`,
      },
      agility: {
        code: 'AGI',
        name: 'Agility',
        plainEffect: (ctx) =>
          `Every 5 AGI = +2% Running/Jump Rope XP & Gold (now +${ctx.agiBonusPct}%), and -1s Rest Timer (now ${ctx.restSecs}s).`,
      },
      vitality: {
        code: 'VIT',
        name: 'Vitality',
        plainEffect: (ctx) =>
          `Every 10 VIT = +1 Fatigue Shield (max ${ctx.maxShields}). Complete full rests (${ctx.vitProg}/${ctx.vitMax}) to gain +1 VIT.`,
      },
      sense: {
        code: 'SEN',
        name: 'Sense',
        plainEffect: (ctx) =>
          `Raises Sudden Quest chance (now ${ctx.hiddenPct}%) & reveals higher-tier Gates. Clear before 10:00 AM (${ctx.senseProg}/${ctx.senseMax}).`,
      },
      intelligence: {
        code: 'INT',
        name: 'Intelligence',
        plainEffect: (ctx) =>
          `Every 5 INT = +3% all XP & Gold (now +${ctx.intGlobalPct}%). Log Water & Sleep daily (${ctx.intelProg}/${ctx.intelMax}).`,
      },
    },
    titlesCardTitle: 'Equippable Titles',
    titlesUnlockedCount: (unlocked, total) => `${unlocked} / ${total} Unlocked`,
    equippedBtn: 'Equipped',
    equipBtn: 'Equip',
    lockedBtn: 'Locked',
    highscoresTitle: 'Personal Records',
    longestStreak: 'Longest Streak',
    peakSingleDay: 'Best Single Day',
    lifetimeVolume: 'Lifetime Reps & Jumps',
    runningDistance: 'Total Distance',
    bossRaidsCleared: 'Gates & Raids Cleared',
    earlyClearsShort: 'Before 10 AM',
    hunterRankTile: 'Hunter Rank',
  },
  shop: {
    headerTitle: 'SYSTEM SHOP',
    availableCurrency: 'Your Gold Balance',
    earnRatesLine1: 'Daily Quest Clear: +35 Gold · Dungeon Gates: +95 to +1,300 Gold',
    earnRatesLine2: 'Water/Sleep: +10 Gold · Sudden Quests: +20 Gold',
    xpBoostActive: (rem) => `2x XP Boost (${rem} left)`,
    xpPotionActive: (rem) => `+25% XP Potion (${rem} left)`,
    stealthActive: (rem) => `Stealth Mode (${rem} left)`,
    restPassActiveToday: 'Rest Pass Active Today',
    tabStore: 'Store',
    tabInventory: (count) => `Inventory (${count})`,
    categories: {
      weapons: 'Weapons',
      armor_accessories: 'Armor / Relics',
      keys_dungeons: 'Keys & Dungeons',
      consumables: 'Consumables',
    },
    storeTitle: 'System Store · Gear & Supplies',
    storeHint: 'Weapons & armor add passive stats when equipped. Unequipped gear sells back for 50% Gold.',
    levelAccess: (lvl) => `Lv. ${lvl} Access`,
    requiresLevel: (lvl) => `Needs Lv. ${lvl}`,
    buyBtn: (cost) => `Buy (${cost} G)`,
    sellBtn: (refund) => `Sell (+${refund} G)`,
    equipBtn: 'Equip',
    unequipBtn: 'Unequip',
    equippedBadge: 'Equipped',
    ownedCountLabel: (count) => `Owned ×${count}`,
    unequipToSellHint: 'Unequip to sell',
    setBonusTitle: 'Demon King Accessory Set Bonus',
    setBonusDesc: (count, active) =>
      active
        ? `Active (${count}/3 pieces equipped): +10% Global Gold & +10% Global XP.`
        : `${count}/3 equipped — equip any 2 Demon King accessories for +10% Gold & +10% XP.`,
    slotLabels: {
      weapon: 'Weapon Slot',
      armor: 'Armor Slot',
      helmet: 'Helmet Slot',
      necklace: 'Necklace Slot',
      earrings: 'Earrings Slot',
      ring: 'Ring Slot',
    },
    inventoryTitle: 'Armory & Bag · Equip, Sell or Use',
    inventoryHint: 'Equip Weapons & Armor to raise stats, sell spare gear for 50% Gold, or activate consumables.',
    gearInventoryHeader: 'Owned Weapons & Armor',
    consumablesInventoryHeader: 'Keys & Consumables',
    itemsHeld: (count) => `${count} Items`,
    emptyTitle: 'Inventory is empty',
    emptyDesc:
      'Buy weapons, armor, keys, or potions using Gold, or reach a 7-day streak for a Random Loot Box.',
    manaPickerPrompt: 'Tap 1 exercise below to reduce its target by 25% for today:',
    manaAlreadyReduced: 'Already reduced today',
    manaCurrentTarget: (target, unit) => `Current goal: ${target} ${unit}`,
    blessedModalTitle: 'BLESSED LOOT BOX',
    blessedAcceptBtn: 'Collect Reward',
  },
  system: {
    headerTitle: 'SYSTEM SETTINGS',
    languageTitle: 'Language / Jezik',
    languageDesc: 'Switch immediately between English and Bosnian. Saved on your phone.',
    remindersTitle: 'Daily Reminders',
    remindersDesc: 'Get 3 daily push notifications to stay consistent.',
    stealthBanner: 'Stealth Stone Active: Reminders & midnight penalties are paused for 24h.',
    pushGrantedNative: 'Android Push Alarms Active',
    pushGrantedWeb: 'Browser Push Active',
    pushDenied: 'Notifications Blocked',
    pushUnsupported: 'In-App Alerts Only',
    pushDefault: 'Push Notifications',
    pushDescGrantedNative: 'Daily reminders ring on time even if the app is closed.',
    pushDescGrantedWeb: 'Alerts appear in your device notification bar.',
    pushDescDeniedNative: 'Allow notifications in Phone Settings → Apps → Solo System.',
    pushDescDeniedWeb: 'Allow notifications in your browser site settings.',
    pushDescDefault: 'Turn on device alerts so you never miss a Daily Quest.',
    enablePushBtn: 'Enable Push',
    installAppBtn: 'Install App',
    sendPushTestBtn: 'Send Push Test',
    calibrationTitle: 'Quest Difficulty',
    calibrationSample: (lvl, push, pull, cardioText) =>
      `Lv. ${lvl} daily baseline: ${push} push-ups · ${pull} back pulls · ${cardioText}`,
    difficulties: {
      beginner: 'Beginner',
      standard: 'Standard',
      athlete: 'Athlete',
    },
    kneePushupsTitle: 'Knee Push-ups by Default',
    kneePushupsDesc: 'Easier upper-body push progression',
    cardioDefaultTitle: 'Default Cardio Mode',
    cardioDefaultDesc: 'Choose default cardio for new days',
    cardioRunLabel: 'Running',
    cardioPlankLabel: 'Plank',
    displayThemeTitle: 'Theme & Screen Fit',
    displayThemeDesc: 'Dark or light appearance and Shadow Monarch aura',
    obsidianDark: 'Obsidian Dark',
    crispLight: 'Crisp Light',
    auraPaletteTitle: 'System Color Aura',
    auraUnlockedDesc: 'Switch between System Blue and Shadow Monarch Violet.',
    auraLockedDesc: 'Reach Level 20 and clear the Job Change Quest to unlock Violet.',
    systemBlue: 'System Blue',
    shadowMonarch: 'Shadow Monarch',
    headerClearanceTitle: 'Top Bar Offset (Notch / Clock Fix)',
    headerClearanceDesc: 'Add top spacing if your phone clock or battery overlaps the header.',
    autoLabel: 'Auto',
    presetsTitle: 'Saved Workout Presets',
    presetsUnlockedDesc: 'Save your favorite 4-exercise combo and load it in one tap.',
    presetsLockedDesc: 'Complete the Level 20 Job Change Quest to unlock custom presets.',
    presetPlaceholder: 'Preset name (e.g. Winter Home)',
    saveCurrentBtn: 'Save Current',
    presetsEmpty: 'Choose exercises on the Quest tab, then save your custom split here.',
    verificationTitle: 'Test Tools & Reset',
    verificationDesc: 'Preview evening warning, test midnight rollover, spawn a Gate, or reset progress.',
    disableEveningPreview: 'Hide Evening Warning Preview',
    enableEveningPreview: 'Preview Evening Warning',
    nextDayCleared: 'Test Next Day (Done)',
    nextDayMissed: 'Test Next Day (Missed)',
    testSpawnGateBtn: 'Test Spawn Gate',
    confirmResetBtn: 'Yes, Reset to Lv. 1',
    resetProfileBtn: 'Reset All Progress',
    reminderLabels: {
      morning: 'Morning Briefing',
      midday: 'Midday Check-in',
      evening: 'Evening Warning',
    },
    reminderBodies: {
      morning: 'New Daily Quest is ready.',
      middayAllDone: 'All 4 exercises complete. Ready to claim.',
      middayRemaining: (count) => `${count}/4 exercises left today.`,
      evening: 'Reminder before midnight quest reset.',
    },
    masterVolumeTitle: 'System Master Volume',
    masterVolumeDesc: 'Controls the loudness of all System chimes, timers, and pocket cues.',
    muteBtn: 'Mute',
    unmuteBtn: 'Unmute',
    mutedLabel: 'Muted',
    soundProfilesTitle: 'Notification Sound Profiles',
    soundProfilesDesc:
      'Distinct System sounds play for banners, completions, warnings, timers, gear, and pocket milestones.',
    soundTestSuddenBtn: 'Test Sudden Quest Push (3s)',
    soundFormatHint:
      'Custom audio files work best as .mp3, .wav, or .ogg (1–4s clips).',
    soundLabels: {
      banner_ping: 'System Banner',
      quest_reminder: 'Daily Reminder',
      quest_complete: 'Quest Complete',
      stat_levelup: 'Stat / Attribute Up',
      equip_gear: 'Equip / Buy Gear',
      rest_done: 'Rest 00:00',
      sudden_quest: 'Sudden Quest',
      level_up: 'Level Up / Clear',
      urgent_warning: 'Warning / Penalty',
      pocket_rest: 'Auto-Rest Tone',
      pocket_resume: 'Resume Motion',
      pocket_milestone: '25/50/75% Chime',
      pocket_goal: '100% Goal Chime',
      timer_tick: '5..1 Timer Tick',
      secret_quest: 'Secret Quest',
    },
  },
  backup: {
    title: 'System Backup (Export / Import)',
    desc: 'Save a backup file or code before reinstalling the APK or changing phones so your Level, Streak, Gold, and Inventory stay safe.',
    exportSection: '1. Save Your Progress',
    downloadBtn: 'Download Backup (.json)',
    copyCodeBtn: 'Copy Backup Code',
    copiedFeedback: 'Backup code copied! Paste it into Notes or WhatsApp.',
    exportedFileFeedback: 'Backup file exported!',
    exportFailed: 'Could not export backup. Try Copy Backup Code instead.',
    importSection: '2. Restore Saved Progress',
    uploadFileBtn: 'Upload .json File',
    pasteCodeBtn: 'Paste Backup Code',
    pastePlaceholder: 'Paste your SOLO1:... backup code or JSON text here',
    restorePreviewBtn: 'Check & Restore',
    confirmTitle: 'Confirm Restore Backup',
    confirmMessage: (level, streak, gold, name) =>
      `Restore "${name}" · Level ${level} · ${streak}-Day Streak · ${gold} Gold? This will replace your current progress.`,
    confirmOverwriteBtn: 'Yes, Restore Progress',
    invalidBackup: 'Invalid backup file or code. Please check that you pasted the full text.',
    corruptedChecksum: 'Backup integrity check failed — this file or code appears corrupted or incomplete.',
    restoreSuccessTitle: 'Progress Restored',
    restoreSuccessMessage: (level, streak) =>
      `Restored Level ${level} (${streak}-day streak) and synced to phone storage.`,
  },
  help: {
    title: 'Phone & Permissions Setup Guide',
    subtitle: 'Step-by-step phone settings so tracking and reminders keep working when the screen is locked.',
    brandPrompt: 'Select Your Phone Brand',
    brands: {
      xiaomi: 'Xiaomi / Redmi',
      samsung: 'Samsung',
      android: 'Pixel / Android',
      ios: 'iPhone',
    },
    enablePushNow: 'Enable Push Now',
    pushAlreadyGranted: 'Notification permission is granted',
    sections: {
      pedometerTitle: '1. Pocket Step & Jump Counting',
      pedometerSub: 'Allow motion permission so the app can count steps and jumps',
      pedometerStepsIos: [
        'Open the Quest tab, scroll to Running or Jump Rope, and tap Start.',
        'Tap "Allow" when Safari asks for Motion & Orientation Access.',
        'If blocked earlier, enable Motion Access in iPhone Settings → Safari.',
      ],
      pedometerStepsAndroid: [
        'Open the Quest tab, go to Running or Jump Rope, and tap Start.',
        'Tap "Allow" when Android asks for Physical Activity permission.',
        'If you denied earlier: Phone Settings → Apps → Solo System → Permissions → Physical activity → Allow.',
        'Once tracking starts, you can lock the screen with the power button so your pocket never misclicks.',
      ],
      batteryTitle: '2. Keep Counting With Screen Locked',
      batterySub: 'Stop battery saver from turning off sensors in your pocket',
      batterySteps: {
        xiaomi: [
          'Open Phone Settings → Apps → Manage apps → Solo System.',
          'Tap Battery saver and select "No restrictions" so MIUI/HyperOS does not pause pocket counting.',
          'On the same screen, turn ON "Autostart" (and allow background activity if visible).',
          'Tip: Open Recent Apps, hold Solo System, and tap the Lock icon.',
        ],
        samsung: [
          'Open Phone Settings → Apps → Solo System → Battery.',
          'Choose "Unrestricted" instead of Optimized so sensors work with screen off.',
          'Check Settings → Device care → Battery → Background usage limits and ensure Solo System is not in Sleeping apps.',
        ],
        android: [
          'Press and hold the Solo System icon → tap App info (i).',
          'Tap App battery usage → turn on "Allow background usage" → pick "Unrestricted".',
          'Turn off strict Battery Saver during long walks or jump rope workouts.',
        ],
        ios: [
          'On iPhone, keep Safari open on screen or use Metronome Pace if iOS pauses sensors when locked.',
          'Open iPhone Settings → Safari and turn on Motion & Orientation Access.',
          'Add to Home Screen via Safari Share for the best full-screen fit.',
        ],
      },
      notifTitle: '3. Daily Push Reminders',
      notifSub: 'Make Morning, Midday, and Evening notifications arrive on time',
      notifStepsIos: [
        'Add the app to your Home Screen (Safari Share → Add to Home Screen).',
        'Tap Enable Push in Daily Reminders above and tap Allow.',
        'Check iPhone Settings → Notifications to verify alerts are enabled.',
      ],
      notifStepsAndroid: [
        'Tap "Enable Push" in Daily Reminders above and select Allow.',
        'Open Phone Settings → Apps → Solo System → Notifications and verify Show notifications is ON.',
        'In App info, check "Alarms & reminders" (if listed) and allow exact alarms.',
        'Tap "Send Push Test" above and lock your phone right away to verify the alert pops up in 3–4 seconds.',
      ],
      displayTitle: '4. Header Overlap & Backup Tips',
      displaySub: 'Fix top status bar overlap and protect data before reinstalling',
      displaySteps: [
        'If your clock or battery icon covers the top bar, tap +24px, +36px, or +48px under Top Bar Offset.',
        'Your progress stays saved in phone storage across restarts and OTA updates.',
        'Before uninstalling the APK or switching phones, use System Backup above to download a .json file or copy your backup code.',
      ],
    },
  },
  slots: {
    push: { label: 'Upper Push', focus: 'Chest, Shoulders & Triceps' },
    pull_posterior: { label: 'Pull & Back', focus: 'Upper Back, Glutes & Hamstrings' },
    legs_core: { label: 'Legs & Core', focus: 'Quads, Calves & Abs' },
    cardio_run: { label: 'Cardio', focus: 'Stamina & Endurance' },
  },
  exercises: {
    pushups: {
      name: 'Push-ups',
      muscleGroup: 'Chest · Shoulders · Triceps',
      cue: 'Keep elbows at 45°, lower chest close to the floor with tight abs.',
    },
    knee_pushups: {
      name: 'Knee Push-ups',
      muscleGroup: 'Chest · Triceps (Beginner Friendly)',
      cue: 'Keep a straight line from knees to shoulders with smooth control.',
    },
    pike_pushups: {
      name: 'Pike Push-ups',
      muscleGroup: 'Shoulders · Upper Chest',
      cue: 'Hips high in an inverted V, lower top of head toward hands.',
    },
    incline_pushups: {
      name: 'Incline Push-ups',
      muscleGroup: 'Lower Chest · Triceps',
      cue: 'Place hands on a sturdy desk, bench, or bed edge.',
    },
    diamond_pushups: {
      name: 'Diamond Push-ups',
      muscleGroup: 'Inner Chest · Triceps (Tier 2)',
      cue: 'Form a diamond with thumbs and index fingers under chest; keep elbows tucked.',
    },
    decline_pushups: {
      name: 'Decline Push-ups',
      muscleGroup: 'Upper Chest · Shoulders (Tier 2)',
      cue: 'Raise feet on a chair or step; keep core tight so hips do not sag.',
    },
    superman_pulls: {
      name: 'Superman Floor Pulls',
      muscleGroup: 'Upper Back · Shoulders · Lats',
      cue: 'Lie face down, lift chest slightly, pull elbows back squeezing shoulder blades.',
    },
    glute_bridges: {
      name: 'Glute Bridges',
      muscleGroup: 'Hamstrings · Glutes · Lower Back',
      cue: 'Push through your heels and squeeze glutes at the top for 1 second.',
    },
    prone_ytw: {
      name: 'Prone Y-T-W Raises',
      muscleGroup: 'Mid-Back · Posture',
      cue: 'Lie face down, lift arms into Y, T, and W shapes with thumbs pointing up.',
    },
    towel_rows: {
      name: 'Doorframe / Towel Rows',
      muscleGroup: 'Back · Biceps',
      cue: 'Hold a sturdy doorframe or towel, lean back, and pull your chest forward.',
    },
    archer_towel_rows: {
      name: 'Explosive Towel Rows',
      muscleGroup: 'Lats · Grip (Tier 2)',
      cue: 'Pull strongly and hold for 1 second at the top of each rep.',
    },
    squats: {
      name: 'Bodyweight Squats',
      muscleGroup: 'Quads · Glutes · Core',
      cue: 'Feet shoulder-width apart, sit hips back until thighs are parallel to floor.',
    },
    reverse_lunges: {
      name: 'Reverse Lunges',
      muscleGroup: 'Legs · Glutes · Balance',
      cue: 'Step one leg back softly, lower knee, and push up through your front heel.',
    },
    situps: {
      name: 'Sit-ups / Crunches',
      muscleGroup: 'Abs · Core',
      cue: 'Curl torso smoothly without pulling on your neck; breathe out as you rise.',
    },
    calf_raises: {
      name: 'Standing Calf Raises',
      muscleGroup: 'Calves · Ankles',
      cue: 'Rise onto your toes, pause for 1 second at the top, and lower slowly.',
    },
    jump_squats: {
      name: 'Jump Squats',
      muscleGroup: 'Explosive Legs (Tier 2)',
      cue: 'Squat halfway down, jump up powerfully, and land softly on bent knees.',
    },
    bulgarian_split_squats: {
      name: 'Bulgarian Split Squats',
      muscleGroup: 'Single-Leg Strength (Tier 2)',
      cue: 'Place back foot on a chair or bed behind you and lower straight down.',
    },
    v_ups: {
      name: 'V-Ups',
      muscleGroup: 'Full Abs (Tier 2)',
      cue: 'Lift straight legs and upper body together into a V shape, then lower slowly.',
    },
    leg_raises: {
      name: 'Lying Leg Raises',
      muscleGroup: 'Lower Abs (Tier 2)',
      cue: 'Keep your lower back pressed to the floor as you raise and lower straight legs.',
    },
    running: {
      name: 'Running / Brisk Walk',
      muscleGroup: 'Cardio · Legs · Stamina',
      cue: 'Put phone in pocket to count steps automatically, or add treadmill steps.',
    },
    jump_rope: {
      name: 'Jump Rope (Vijača)',
      muscleGroup: 'Indoor Cardio · Calves · Agility',
      cue: 'Put phone in front pocket and tap Start for hands-free jump counting, or log manually.',
    },
    plank: {
      name: 'Plank Hold',
      muscleGroup: 'Deep Core · Abs',
      cue: 'Brace abs and glutes in a straight line from head to heels while breathing steadily.',
    },
    hollow_body_hold: {
      name: 'Hollow Body Hold',
      muscleGroup: 'Deep Core · Tension (Tier 2)',
      cue: 'Press lower back flat into floor while lifting shoulders and straight legs slightly.',
    },
  },
  shopItems: {
    mana_potion: {
      name: 'Mana Potion',
      summary: 'Reduces 1 exercise target by 25% for today only.',
      effectDetail: 'After buying, open Inventory and pick which of today’s 4 exercises you want to lower by 25%.',
      useLabel: 'Use on Slot',
    },
    xp_potion: {
      name: 'XP Potion (24h)',
      summary: 'Grants +25% bonus XP on all logged exercises & quests for 24h.',
      effectDetail: 'Activate in Inventory to boost all workout, daily clear, habit, and Gate XP by +25% for 24 hours.',
      useLabel: 'Drink (24h)',
    },
    stealth_stone: {
      name: 'Stealth Stone',
      summary: 'Pauses reminders & blocks midnight penalty for 24 hours.',
      effectDetail: 'After activating in Inventory, reminders go quiet and you cannot enter Penalty Zone for the next 24h.',
      useLabel: 'Activate (24h)',
    },
    blessed_box: {
      name: 'Random Loot Box (Blessed)',
      summary: 'Grants random Gold, +1 permanent stat boost, Stat Points, or a free consumable.',
      effectDetail: 'Open anytime for +150–250 Gold, +1 permanent Stat, +2 Stat Points, or a free XP/Mana Potion or Dungeon Key.',
      useLabel: 'Open Box',
    },
    dungeon_key: {
      name: 'Instance Dungeon Key',
      summary: 'Immediately spawns a random Dungeon Gate encounter.',
      effectDetail: 'Force-opens a random Gate (E to S-Rank / Red Gate) on your Quest tab for extra XP, Gold & Blessed Box drops.',
      useLabel: 'Open Gate',
    },
    elixir_of_life: {
      name: 'Elixir of Life (Fragment)',
      summary: 'Marks today as an excused rest day — keeps streak safe with zero reps.',
      effectDetail: 'Best for sick or rest days. Preserves your streak cleanly at midnight without needing any reps.',
      useLabel: 'Use Rest Pass',
    },
  },
  equipmentItems: {
    kasakas_venom_fang: {
      name: "Kasaka's Venom Fang",
      bonusText: '+5 STR · +5 AGI · +5% Boss/Gate Damage',
      lore: 'A venomous dagger carved from the Blue Venom-Fanged Kasaka.',
    },
    knight_killer: {
      name: 'Knight Killer',
      bonusText: '+10 STR · +8 AGI · +10% Gold from Gates/Raids',
      lore: 'Armor-piercing blade tempered to shatter heavy dungeon knights.',
    },
    barukas_dagger: {
      name: "Baruka's Dagger",
      bonusText: '+15 STR · +15 AGI · +10% Cardio XP',
      lore: 'Swift Ice Elf blade that rewards speed and endurance training.',
    },
    demon_kings_daggers: {
      name: "Demon King's Daggers",
      bonusText: '+25 STR · +20 AGI · +15% Daily Quest XP',
      lore: 'Twin lightning blades claimed from Baran, Sovereign of White Flames.',
    },
    kamishs_wrath: {
      name: "Kamish's Wrath",
      bonusText: '+40 STR · +35 AGI · +25% Raid DMG · +15% XP',
      lore: 'Runic daggers forged from humanity’s greatest calamity dragon.',
    },
    high_knights_chestplate: {
      name: "High Knight's Chestplate",
      bonusText: '+10 VIT · +1 Max Fatigue Shield',
      lore: 'Reinforced plate armor that guards your streak against missed days.',
    },
    red_knights_helmet: {
      name: "Red Knight's Helmet",
      bonusText: '+12 VIT · +8 PER · +5% Global XP',
      lore: 'Igris-inspired visor sharpening Gate appraisal and combat endurance.',
    },
    demon_kings_necklace: {
      name: "Demon King's Necklace",
      bonusText: '+10 All 5 Stats · Demon King Set (1/3)',
      lore: 'Obsidian pendant radiating Monarch authority (+10% Gold & XP at 2+ pieces).',
    },
    demon_kings_earrings: {
      name: "Demon King's Earrings",
      bonusText: '+10 All 5 Stats · Demon King Set (1/3)',
      lore: 'Crystalline earpieces that resonate with high-tier Gates.',
    },
    demon_kings_ring: {
      name: "Demon King's Ring",
      bonusText: '+10 All 5 Stats · Demon King Set (1/3)',
      lore: 'Monarch signet completing the Demon King accessory synergy.',
    },
  },
  titles: {
    awakened: {
      name: 'Awakened',
      requirement: 'Starting Hunter title',
      passiveLabel: 'Standard status (no passive bonus)',
    },
    wolf_slayer: {
      name: 'Wolf Slayer',
      requirement: 'Reach a 7-day streak',
      passiveLabel: '+5% XP on all exercises',
    },
    overcame_adversity: {
      name: 'One Who Overcame Adversity',
      requirement: 'Finish a Penalty Zone recovery quest',
      passiveLabel: '+10% Gold from all quests',
    },
    early_awakener: {
      name: 'Early Awakener',
      requirement: 'Complete Daily Quests before 10:00 AM (5 times)',
      passiveLabel: '+10% Sudden Quest trigger chance',
    },
    dungeon_conqueror: {
      name: 'Dungeon Conqueror',
      requirement: 'Clear an Instant Dungeon Boss Raid',
      passiveLabel: '+10% Strength & Agility exercise XP',
    },
    shadow_monarch: {
      name: 'Shadow Monarch',
      requirement: 'Reach Lv. 20 & complete the 4-Day Job Change Quest',
      passiveLabel: '+15% All XP & Gold · Unlocks Violet Theme',
    },
    limit_breaker: {
      name: 'One Who Breaks Their Limits',
      requirement: 'Complete a hidden Secret Quest',
      passiveLabel: '+5% XP from all workouts',
    },
  },
  nativeNotifications: {
    morning: {
      title: 'System Alert: Daily Quest Issued',
      body: 'Today’s 4 exercises are ready. Complete them before midnight.',
    },
    midday: {
      title: 'System Check-in: Midday Reminder',
      body: 'Log your reps, steps, or jumps to stay on track for today’s reward.',
    },
    evening: {
      title: 'System Warning: Quest Ends at Midnight',
      body: 'Finish remaining exercises before 00:00 to protect your streak.',
    },
    restDone: {
      title: 'System Alert: Rest Complete',
      body: 'Rest countdown reached 00:00. Begin your next set!',
    },
    suddenQuest: {
      title: 'System Alert: Sudden Quest Arrived!',
      body: 'Sense detected an emergency quest. Open the app within 15 minutes to claim extra XP & Gold.',
    },
  },
};

const BS_TRANSLATIONS: SystemTranslations = {
  common: {
    systemBrand: 'Sistem',
    gold: 'Gold',
    levelShort: 'Nv.',
    levelFull: 'Nivo',
    dayShort: 'd',
    days: 'dana',
    cancel: 'Otkaži',
    confirm: 'Potvrdi',
    close: 'Zatvori',
    done: 'Gotovo',
    adjust: 'Podesi',
    swap: 'Zamijeni',
    set: 'Postavi',
    save: 'Sačuvaj',
    clearToZero: 'Vrati na 0',
    reset: 'Resetuj',
    start: 'Start',
    pause: 'Pauza',
    restart: 'Ponovo',
    apply: 'Primijeni',
    tapToExpandHint: 'Dodirni za puni naziv',
    units: {
      reps: 'pon.',
      steps: 'koraka',
      jumps: 'skokova',
      s: 'sekundi',
    },
    unitsShort: {
      reps: 'pon.',
      steps: 'kor.',
      jumps: 'skok.',
      s: 's',
    },
  },
  nav: {
    tabs: {
      quest: 'Quest',
      status: 'Status',
      shop: 'Prodavnica',
      system: 'Sistem',
    },
    titles: {
      quest: 'Dnevni Quest',
      status: 'Status Lovca',
      shop: 'Sistem Prodavnica',
      system: 'Sistem Postavke',
    },
    dayStreak: 'Dana Streak',
    toggleThemeAria: 'Promijeni temu prikaza',
  },
  alerts: {
    windowTitle: 'OBAVIJEST',
    dismissAria: 'Zatvori obavijest',
  },
  quest: {
    headerTitle: 'QUEST INFO',
    rotateSplit: 'Promijeni Vježbe',
    goalLabel: 'CILJ',
    clearedTag: 'Dnevni Quest: Završen',
    restPassTag: 'Dan za Oporavak Aktivan',
    warningIncompleteTag: 'Upozorenje: Quest Nije Završen',
    arrivedTag: '[Dnevni Quest: Trening Snage je stigao.]',
    heroTitle: 'Trening Cijelog Tijela',
    heroSubtitle: 'Potisak · Leđa · Noge & Trup · Kardio',
    midnightReset: 'Reset u Ponoć',
    xpProgressAria: 'XP napredak lovca',
    streakLabel: 'Streak',
    shieldsLabel: 'Štitovi',
    clearRewardLabel: 'Nagrada',
    activeBuffsLabel: 'Aktivni Efekti:',
    xpBoost2x: '2x XP Bonus',
    xpPotionBuff: '+25% XP Napitak',
    stealthMode24h: 'Skriveni Mod (24h Pauza)',
    elixirRestPass: 'Eliksir Dan Odmora',
    failureWarningPrefix: 'UPOZORENJE: Ako ne završiš, troši se Štit od Umora ili ulaziš u ',
    failureWarningHighlight: 'Kaznenu Zonu',
    failureWarningSuffix: '.',
    senseScan: 'Skeniraj (Percepcija)',
    milestoneQuestLabel: 'Ključni Quest · Nivo 20+',
    jobTrialActiveTitle: (days) => `Promjena Klase: Dan ${days} / 4`,
    jobTrialFailedTitle: 'Izazov Prekinut — Pokušaj Ponovo',
    jobAvailableTitle: 'Quest za Promjenu Klase Dostupan',
    jobTrialActiveDesc:
      'Završi 4 dana zaredom sa +15% težim ciljevima bez propuštanja da postaneš Vladar Sjenki (+5 Stat Poena i Ljubičasta Tema).',
    jobTrialAvailableDesc:
      'Prihvati 4-dnevni izazov (+15% veći dnevni ciljevi) da postaneš Vladar Sjenki, otključaš Ljubičastu Temu i sačuvane treninge.',
    retryTrial: 'Ponovi Izazov',
    acceptQuest: 'Prihvati Quest',
    senseTriggeredBanner: (xp, gold) => `PERCEPCIJA AKTIVNA · +${xp} XP · +${gold} GOLD`,
    suddenCompleted: 'Iznenadni Quest Završen — Nagrade Dodijeljene',
    suddenExpired: 'Iznenadni Quest je Istekao',
    instantDungeonBanner: 'Instant Tamnica · 3x XP & 150 Golda',
    bossRaidTitle: 'Boss Raid Izdržljivosti',
    bossRaidCombined: (done, target) => `${done} / ${target} ukupnih ponavljanja`,
    bossClaimBtn: 'Preuzmi Boss Nagradu (+300 XP & +150 Gold)',
    bossPushBtn: '+10 Sklek.',
    bossSquatBtn: '+15 Čuč.',
    bossSitupBtn: '+10 Trbuš.',
    gate: {
      blueGateTag: 'OTKRIVEN DIMENZIONALNI GATE',
      redGateTag: 'CRVENI GATE ANOMALIJA · 2X NAGRADE',
      redGateWarn: 'Ekstremno ledena distorzija — dvostruke nagrade nakon čišćenja.',
      themes: {
        subway: 'Podzemna Pećina Hapjeong',
        frost: 'Ledena Pećina',
        demon_castle: 'Prilaz Dvorcu Demona',
        jeju: 'Sektor Mravinjaka Jeju',
        double_dungeon: 'Prag Skrivenog Hrama',
        red_ice: 'Grimizna Ledena Šuma (Crveni Gate)',
      },
      energyUnknown: 'Očitavanje Energije: Nepoznato',
      unknownHint: (reqSense, yourSense) =>
        `Zahtijeva ${reqSense} ukupne Percepcije (PER) za procjenu težine i nagrada (Imaš: ${yourSense}).`,
      appraisedBadge: 'Procjena Percepcijom Uspješna',
      challengesLabel: 'Uslovi Izazova',
      rewardsLabel: 'Procijenjena Nagrada',
      boxChanceLabel: (pct) => `${pct}% Šansa za Blagoslovljenu Kutiju`,
      entryDeniedTitle: 'ULAZ ZABRANJEN — Nedovoljan Rang',
      entryDeniedDesc: (gateRank, yourRank) =>
        `Potreban je ${gateRank} Rang Lovca za siguran ulazak (Tvoj Rang: ${yourRank}).`,
      enterGateBtn: 'UĐI U GATE',
      dismissGateBtn: 'Napusti Gate',
      raidActiveTag: 'UNUTAR TAMNICE (GATE)',
      weaponDmgBuff: (pct) => `+${pct}% Raid Šteta Oružja`,
      goldBuffBadge: (pct) => `+${pct}% Gold Bonus`,
      pushLabel: (done, target) => `Sklekovi: ${done} / ${target}`,
      squatLabel: (done, target) => `Čučnjevi: ${done} / ${target}`,
      coreLabel: (done, target) => `Trup: ${done} / ${target}`,
      claimBtn: (xp, gold) => `Očisti Gate (+${xp} XP · +${gold} Gold)`,
    },
    penaltyTitle: 'Kaznena Zona — Oporavak',
    penaltyDesc:
      'Prethodni dan je propušten bez Štita od Umora. Završi ovaj oporavak da vratiš puni XP i Gold.',
    penaltySameDayBanner: (restoreDays) =>
      restoreDays > 0
        ? `Iskupljenje Istog Dana: Završi oba zadatka danas da vratiš 50% izgubljenog streaka (+${restoreDays} dana). Sutra kazna raste na -75%.`
        : 'Iskupljenje Istog Dana: Završi oba zadatka danas da ukloniš -50% kaznu. Ako ostane za sutra, nagrade padaju na -75%.',
    penaltyEscalatedBanner:
      'ESKALIRANO (-75% NAGRADA): Kazna je prešla u novi dan. Vraćanje streaka je isteklo, a XP i Gold ostaju na 25% dok ne završiš oporavak.',
    penaltyReduction50: '-50% XP & Gold Aktivno',
    penaltyReduction75: '-75% XP & Gold Eskalirano',
    penaltyMobility: 'Istezanje i Mobilnost',
    penaltyMobilityHint: 'Odbrojava do 00:00 — automatski upisuje preostale minute oporavka.',
    penaltyWalk: 'Šetnja Oporavka',
    penaltyWalkStartBtn: 'Pokreni Džepnu Šetnju',
    penaltyWalkFinishBtn: 'Zaustavi / Završi Šetnju',
    penaltyWalkStatusReady: 'Stavi mobitel u džep i hodaj — broji korake uz signale na 25/50/75/100%.',
    penaltyWalkActiveHeader: 'KAZNENA ŠETNJA // SENZOR U DŽEPU',
    minUnit: 'min',
    stepsUnit: 'koraka',
    countdown: {
      headerLabel: 'Tajmer Odbrojavanja',
      prepPhase: 'Priprema',
      preparePrompt: 'Zauzmi poziciju...',
      skipPrepBtn: 'Preskoči',
      prepToggleLabel: '5s Priprema',
      activePhase: 'Aktivno',
      pausedPhase: 'Pauzirano',
      completePhase: 'Završeno (Upisano)',
      readyPhase: 'Spremno',
      startTimerBtn: 'Pokreni Tajmer',
      pauseBtn: 'Pauza',
      resumeBtn: 'Nastavi',
      resetBtn: 'Resetuj',
      wakeLockActive: 'Ekran Budan (Wake Lock)',
      manualLogToggle: 'Ručni Unos',
      hideManualBtn: 'Sakrij Ručni',
      autoLogHint: 'Automatski upisuje vrijeme i zvoni na 00:00',
    },
    allCompleteTitle: 'Sve 4 Dnevne Vježbe Završene',
    allCompleteDesc: (xp, gold, mult) =>
      `Preuzmi +${xp} XP & +${gold} Gold (${mult}x streak bonus).`,
    claimDailyClear: 'Preuzmi Dnevnu Nagradu',
    dailyClearedTitle: 'Dnevni Quest Završen',
    dailyClearedDesc: (xp, gold) =>
      `Dodijeljeno +${xp} XP & +${gold} Gold. Sljedeći Dnevni Quest stiže u 00:00.`,
    secretQuest: {
      headerLabel: 'Skrivena Sistem Obavijest',
      title: 'TAJNI QUEST ZAVRŠEN: Hrabrost Slabih',
      message:
        'Dobrovoljno si nadmašio Sistemom propisani trening za 200%. Tajna nagrada je dodijeljena.',
      rewardsLabel: 'Dodijeljene Tajne Nagrade',
      xpLabel: (amount) => `+${amount.toLocaleString()} Bonus XP`,
      goldLabel: (amount) => `+${amount.toLocaleString()} Bonus Gold`,
      boxLabel: (count) => `${count}x Blagoslovljena Kutija (Blessed)`,
      titleUnlockedLabel: 'Otključana Tajna Titula',
      titleUnlockedName: 'Onaj Koji Ruši Svoje Granice',
      titlePassive: '+5% XP na sve treninge',
      collectBtn: 'Preuzmi Tajnu Nagradu',
    },
    instantDungeons: {
      title: 'Instant Tamnice',
      subtitle: 'Opcionalni niži portali za dodatni trening — bez kazne, bilo kada.',
      noPenaltyBadge: 'Bez Kazne',
      fullRewardsRemaining: (remaining, cap) => `Pune nagrade: još ${remaining}/${cap} danas`,
      fatigueActiveLabel: 'Umor Aktivan (Limit)',
      fatigueActiveDesc:
        'Očistio si 2 Instant Tamnice danas. Dodatni ulasci rade normalno uz smanjen XP i Gold.',
      fatigueBadgeShort: 'Umor · Smanjen XP',
      enterBtn: 'Uđi u Portal',
      retreatBtn: 'Povlačenje iz Tamnice',
      claimBtn: (xp, gold) => `Očisti Tamnicu (+${xp} XP · +${gold} Gold)`,
      rewardPreview: (xp, gold) => `+${xp} XP · +${gold} Gold`,
      cappedRewardPreview: (xp, gold) => `+${xp} XP · +${gold} Gold (Umor)`,
      chooseCardioLabel: 'Kardio Mod',
      stepsModeBtn: '1.000 Koraka',
      jumpsModeBtn: '500 Skokova',
      startSensorBtn: 'Pokreni Džepni Senzor',
      stopSensorBtn: 'Završi Senzor',
      pocketActiveHint: 'Džepni senzor je aktivan — zaključaj ekran ili treniraj slobodno.',
      sensorReady: 'Senzor spreman',
      sensorActive: 'Praćenje pokreta…',
      sensorDenied: 'Dozvola odbijena (koristi brza dugmad)',
      sensorUnsupported: 'Senzor nedostupan (koristi brza dugmad)',
      squatsLabel: (done, target) => `Čučnjevi (${done}/${target})`,
      pushupsLabel: (done, target) => `Sklekovi (${done}/${target})`,
      plankLabel: (done, target) => `Plank (${done}/${target}s)`,
      stepsLabel: (done, target) => `Koraci (${done.toLocaleString()}/${target.toLocaleString()})`,
      jumpsLabel: (done, target) => `Vijača (${done}/${target})`,
      retreatedTitle: 'Povlačenje iz Tamnice',
      retreatedMsg: 'Sigurno si izašao bez ikakve kazne. Streak i Dnevni Quest nisu pogođeni.',
      clearedTitle: (name) => `Instant Tamnica Očišćena: ${name}`,
      clearedMsg: (xp, gold, fatigue) =>
        fatigue
          ? `Dodijeljeno +${xp} XP (Umor limit) & +${gold} Gold.`
          : `Dodijeljeno +${xp} XP & +${gold} Gold.`,
      tiers: {
        goblin_hideout: {
          name: 'Goblinsko Sklonište',
          tag: 'Brzo Zagrijavanje',
          summary: '20 čučnjeva · 15 sklekova · 30s plank',
        },
        abandoned_subway: {
          name: 'Napušteni Metro',
          tag: 'Kardio Fokus',
          summary: '1.000 koraka ili 500 skokova vijače (džepni senzor)',
        },
        wolf_den: {
          name: 'Vučja Jazbina',
          tag: 'Izdržljivost',
          summary: '2 runde: 40 čučnjeva · 30 sklekova · 60s plank',
        },
      },
    },
    habitsTitle: 'Dnevna Voda & San (Inteligencija)',
    habitsMeta: (progress, max) => `+10 XP · +5 Gold svako · INT Napredak (${progress}/${max})`,
    waterBtn: '2L+ Vode',
    sleepBtn: '7h+ Sna',
    habitsExplain:
      'Označi jednom dnevno kada popiješ 2L+ vode ili odspavaš 7h+ (reset u 00:00). Svakih 6 oznaka daje +1 Inteligenciju.',
    restTimerTitle: 'Tajmer Odmora',
    restPillCollapsed: (secs) => `Odmor (${secs}s)`,
    restSkip: 'Preskoči',
    restAgilityBuff: (reduction) => `Agilnost Bonus: -${reduction}s pauze`,
    restVitalityRewardBadge: (claimed, max) =>
      `Puni odmor: +2 VIT & +5 XP (${claimed}/${max} danas)`,
    restVitalityMaxedBadge: (claimed, max) =>
      `Dnevni bonus odmora završen (${claimed}/${max})`,
    restMicroCopy:
      'Odmor između serija. Veća Agilnost skraćuje pauzu; puni odmor jača Vitalnost.',
    restCompleteTitle: 'Odmor Završen',
    restCompleteReady: 'Vrijeme za sljedeću seriju!',
    restCompleteRewarded: (xp) => `+2 VIT Napredak · +${xp} XP`,
    cardioModes: {
      running: 'Trčanje',
      jump_rope: 'Vijača',
      plank: 'Plank',
    },
    tier2Badge: 'Tier 2 (+25% XP)',
    manaPotionBadge: 'Mana Napitak (-25% Cilj)',
    dailyTargetLabel: (unit) => `Dnevni Cilj (${unit})`,
    customBadge: '· Prilagođeno',
    lowerOrEditLogged: (unit) => {
      if (unit === 's') return 'Smanji ili Uredi Sekunde';
      if (unit === 'steps') return 'Smanji ili Uredi Korake';
      if (unit === 'jumps') return 'Smanji ili Uredi Skokove';
      return 'Smanji ili Uredi Ponavljanja';
    },
    selectSlotTitle: (slotLabel) =>
      `Odaberi vježbu za ${slotLabel} (urađeni brojevi ostaju sačuvani po vježbi)`,
    unlocksTier2Hint: 'Otključava se na 15 SNAGE',
    amountPlaceholder: (unit) => `Količina (${unit})`,
    lowerBtn: '- Smanji',
    addBtn: '+ Dodaj',
  },
  pedometer: {
    subtitle: 'Trčanje & Kardio',
    goalLabel: 'Dnevni Cilj Koraka',
    lowerLoggedLabel: 'Smanji ili Uredi Korake',
    ringLabel: 'Koraci',
    kmEstimated: (done, target) => `${done} / ${target} km procijenjeno`,
    pocketGuide:
      'Stavi mobitel u prednji džep i pritisni Start. Prati korake i automatski odmara u pozadini.',
    milestoneRule: 'Vibrira i svira na 25%, 50%, 75% i 100% cilja',
    activeHeader: 'SISTEM AKTIVAN // SENZOR U DŽEPU UKLJUČEN',
    trackingMotion: 'Prati Pokret',
    autoResting: 'Automatski Odmor (Pauza)',
    wakeLockOn: 'Ekran Budan u Džepu',
    nativeBgActive: 'Pozadinski Servis Aktivan',
    touchLockedHint:
      'Brojači su skriveni radi uštede baterije i zaštite od slučajnih dodira u džepu.',
    spmUnit: 'k/min',
    startBtn: 'Pokreni Pedometar u Džepu',
    finishWorkoutBtn: 'Zaustavi / Završi Trening',
    summaryTitle: 'Trčanje Završeno · Pregled Sesije',
    totalSteps: 'Koraka u Sesiji',
    estimatedDistance: 'Distanca',
    activeTime: 'Aktivno Vrijeme',
    restTime: 'Vrijeme Odmora',
    restPauses: 'Broj Pauza',
    avgPace: 'Prosječan Tempo',
    summaryDoneBtn: 'Gotovo',
    status: {
      denied: 'Dozvoli "Fizička aktivnost" u postavkama',
      unsupported: 'Nema senzora · Koristi brza dugmad ispod',
      nativeActive: 'Aktivno · Slobodno zaključaj ekran',
      nativeIdle: 'Spremno · Broji i kad je ekran ugašen',
      webConfirmed: 'Senzor aktivan',
      webReady: 'Jedinstveni džepni akcelerometar spreman',
    },
  },
  jumpRope: {
    subtitle: 'Zimski Kardio · +15% Agilnost XP',
    goalLabel: 'Dnevni Cilj Skokova (250–1.500)',
    lowerLoggedLabel: 'Smanji ili Uredi Skokove',
    ringLabel: 'Skokovi',
    pocketGuide:
      'Stavi mobitel u prednji džep i pritisni Start. Prati skokove i automatski odmara u pozadini.',
    milestoneRule: 'Vibrira i svira na 25%, 50%, 75% i 100% cilja',
    activeHeader: 'SISTEM AKTIVAN // SENZOR U DŽEPU UKLJUČEN',
    trackingMotion: 'Prati Skokove',
    autoResting: 'Automatski Odmor (Pauza)',
    wakeLockOn: 'Ekran Budan u Džepu',
    nativeBgActive: 'Pozadinski Servis Aktivan',
    touchLockedHint:
      'Brojači su skriveni radi uštede baterije i zaštite od slučajnih dodira u džepu.',
    jpmUnit: 'sk/min',
    startBtn: 'Pokreni Brojač Skokova',
    finishWorkoutBtn: 'Zaustavi / Završi Trening',
    summaryTitle: 'Vijača Završena · Pregled Sesije',
    totalJumps: 'Skokova u Sesiji',
    activeTime: 'Aktivno Vrijeme',
    restTime: 'Vrijeme Odmora',
    restPauses: 'Broj Pauza',
    avgPace: 'Prosječan Ritam',
    summaryDoneBtn: 'Gotovo',
    status: {
      denied: 'Dozvoli aktivnost u Postavkama mobitela',
      unsupported: 'Nema senzora · Koristi +10 / +25 / +100',
      nativeActive: 'Broji u džepu · Slobodno zaključaj ekran',
      nativeIdle: 'Spremno · Broji i kad je ekran ugašen',
      webActive: 'Brojač skokova u džepu aktivan',
      webReady: 'Vibrira i svira na 25%, 50%, 75% i 100%',
    },
  },
  status: {
    headerTitle: 'STATUS',
    monarchAwakened: 'Vladar Sjenki Probuđen',
    jobReady: 'Promjena Klase Spremna',
    jobAt20: 'Promjena Klase na Nv. 20',
    levelProgression: 'Napredak Nivoa',
    lifetimeXp: 'Ukupno XP ikada',
    nextTier: (rank, level) => `Sljedeći Rang: ${rank} na Nv. ${level}`,
    maxTierReached: 'Najviši Rang Dostignut',
    streakShieldsTitle: 'Streak & Štitovi od Umora',
    streakMultLabel: 'Streak XP Bonus',
    currentLabel: 'Trenutni',
    activeShieldsLabel: 'Aktivni Štitovi od Umora',
    shieldsReady: (cur, max) => `${cur} / ${max} Spremno`,
    shieldCycleLabel: 'Ciklus Novog Štita i Kutije (7 dana)',
    shieldExplain:
      'Svakih 10 Vitalnosti daje +1 maksimalni štit. Automatski spašava tvoj streak i sprječava Kaznenu Zonu ako propustiš 1 dan.',
    coreAttributesTitle: 'Glavni Atributi',
    statPointsPerLevelNote: (pts) => `+${pts} Stat Poena dobijaš na svakom novom nivou`,
    availablePoints: (pts) => `${pts} Dostupno`,
    gearBonusTag: (bonus) => `(+${bonus})`,
    loadoutTitle: 'Aktivna Oprema Lovca',
    loadoutSubtitle: 'Oružje, oklop i relikvije Vladara Demona koji pojačavaju tvoje statistike.',
    emptySlotLabel: 'Prazan Slot',
    unequipBtn: 'Skini',
    demonSetActive: (count) => `Demon King Set Aktivan (${count}/3) · +10% Gold & +10% XP`,
    demonSetPartial: (count) => `Demon King Set (${count}/3) · Opremi 2+ komada za +10% Gold & XP`,
    slotLabels: {
      weapon: 'Oružje',
      armor: 'Oklop',
      helmet: 'Kaciga',
      necklace: 'Ogrlica',
      earrings: 'Naušnice',
      ring: 'Prsten',
    },
    stats: {
      strength: {
        code: 'STR',
        name: 'Snaga',
        plainEffect: (ctx) =>
          `Svakih 5 SNAGE = +2% XP za vježbe (sad +${ctx.strBonusPct}%). ${
            ctx.value >= 15
              ? 'Tier 2 vježbe otključane (+25% XP).'
              : 'Na 15 SNAGE otključava teže Tier 2 vježbe.'
          }`,
      },
      agility: {
        code: 'AGI',
        name: 'Agilnost',
        plainEffect: (ctx) =>
          `Svakih 5 AGILNOSTI = +2% XP i Gold za trčanje/vijaču (sad +${ctx.agiBonusPct}%), i -1s odmor (sad ${ctx.restSecs}s).`,
      },
      vitality: {
        code: 'VIT',
        name: 'Vitalnost',
        plainEffect: (ctx) =>
          `Svakih 10 VIT = +1 Štit od Umora (maks ${ctx.maxShields}). Završi pune odmore (${ctx.vitProg}/${ctx.vitMax}) za +1 VIT.`,
      },
      sense: {
        code: 'SEN',
        name: 'Percepcija',
        plainEffect: (ctx) =>
          `Povećava šansu za Iznenadni Quest (sad ${ctx.hiddenPct}%) i čita jače Gateove. Prije 10:00 (${ctx.senseProg}/${ctx.senseMax}).`,
      },
      intelligence: {
        code: 'INT',
        name: 'Inteligencija',
        plainEffect: (ctx) =>
          `Svakih 5 INT = +3% na sav XP i Gold (sad +${ctx.intGlobalPct}%). Označi Vodu i San svaki dan (${ctx.intelProg}/${ctx.intelMax}).`,
      },
    },
    titlesCardTitle: 'Titule Lovca',
    titlesUnlockedCount: (unlocked, total) => `${unlocked} / ${total} Otključano`,
    equippedBtn: 'Aktivna',
    equipBtn: 'Aktiviraj',
    lockedBtn: 'Zaključano',
    highscoresTitle: 'Lični Rekordi',
    longestStreak: 'Najduži Streak',
    peakSingleDay: 'Najbolji Dan',
    lifetimeVolume: 'Ukupno Ponavljanja',
    runningDistance: 'Pretrčana Distanca',
    bossRaidsCleared: 'Očišćeni Gate & Raidovi',
    earlyClearsShort: 'Prije 10:00',
    hunterRankTile: 'Rang Lovca',
  },
  shop: {
    headerTitle: 'SISTEM PRODAVNICA',
    availableCurrency: 'Tvoje Stanje Golda',
    earnRatesLine1: 'Dnevni Quest: +35 Golda · Tamnice (Gates): +95 do +1.300 Golda',
    earnRatesLine2: 'Voda/San Dnevno: +10 Golda · Iznenadni Quest: +20 Golda',
    xpBoostActive: (rem) => `2x XP Bonus (${rem} preostalo)`,
    xpPotionActive: (rem) => `+25% XP Napitak (${rem} preostalo)`,
    stealthActive: (rem) => `Skriveni Mod (${rem} preostalo)`,
    restPassActiveToday: 'Dan Odmora Aktivan Danas',
    tabStore: 'Prodavnica',
    tabInventory: (count) => `Inventar (${count})`,
    categories: {
      weapons: 'Oružje',
      armor_accessories: 'Oklop / Relikvije',
      keys_dungeons: 'Ključevi & Tamnice',
      consumables: 'Potrošni',
    },
    storeTitle: 'Sistem Prodavnica · Oprema & Zalihe',
    storeHint: 'Oružje i oklop daju stalne stat bonuse dok su opremljeni. Višak opreme možeš prodati za 50% Golda.',
    levelAccess: (lvl) => `Pristup Nv. ${lvl}`,
    requiresLevel: (lvl) => `Treba Nv. ${lvl}`,
    buyBtn: (cost) => `Kupi (${cost} G)`,
    sellBtn: (refund) => `Prodaj (+${refund} G)`,
    equipBtn: 'Opremi',
    unequipBtn: 'Skini',
    equippedBadge: 'Opremljeno',
    ownedCountLabel: (count) => `Posjeduješ ×${count}`,
    unequipToSellHint: 'Skini prije prodaje',
    setBonusTitle: 'Demon King Set Bonus',
    setBonusDesc: (count, active) =>
      active
        ? `Aktivan (${count}/3 komada): +10% Golda i +10% XP na sve.`
        : `${count}/3 opremljeno — opremi bar 2 Demon King relikvije za +10% Gold i +10% XP.`,
    slotLabels: {
      weapon: 'Slot Oružja',
      armor: 'Slot Oklopa',
      helmet: 'Slot Kacige',
      necklace: 'Slot Ogrlice',
      earrings: 'Slot Naušnica',
      ring: 'Slot Prstena',
    },
    inventoryTitle: 'Oružarnica & Torba · Opremi, Prodaj ili Koristi',
    inventoryHint: 'Opremi Oružje i Oklop za jače statistike, prodaj višak za 50% Golda ili aktiviraj napitke.',
    gearInventoryHeader: 'Tvoje Oružje & Oklop',
    consumablesInventoryHeader: 'Ključevi & Napitci',
    itemsHeld: (count) => `${count} Komada`,
    emptyTitle: 'Inventar je prazan',
    emptyDesc:
      'Kupi oružje, oklop, ključeve ili napitke Goldom u Prodavnici ili dostigni 7 dana streaka za Kutiju.',
    manaPickerPrompt: 'Odaberi 1 vježbu da smanjiš njen cilj za 25% samo za danas:',
    manaAlreadyReduced: 'Već smanjeno danas',
    manaCurrentTarget: (target, unit) => `Trenutni cilj: ${target} ${unit}`,
    blessedModalTitle: 'BLAGOSLOVLJENA KUTIJA',
    blessedAcceptBtn: 'Preuzmi Nagradu',
  },
  system: {
    headerTitle: 'SISTEM POSTAVKE',
    languageTitle: 'Jezik / Language',
    languageDesc: 'Trenutno prebaci između Bosanskog i Engleskog jezika. Čuva se na telefonu.',
    remindersTitle: 'Dnevni Podsjetnici',
    remindersDesc: 'Podesi 3 dnevne push obavijesti da ostaneš dosljedan.',
    stealthBanner: 'Kamen Skrivanja Aktivan: Podsjetnici i ponoćne kazne pauzirani 24h.',
    pushGrantedNative: 'Android Push Alarmi Aktivni',
    pushGrantedWeb: 'Push Obavijesti Aktivne',
    pushDenied: 'Obavijesti Zabranjene',
    pushUnsupported: 'Samo Obavijesti u Aplikaciji',
    pushDefault: 'Push Obavijesti na Uređaju',
    pushDescGrantedNative: 'Dnevni podsjetnici stižu na vrijeme čak i kad je aplikacija zatvorena.',
    pushDescGrantedWeb: 'Obavijesti stižu direktno na traku uređaja.',
    pushDescDeniedNative: 'Dozvoli obavijesti u Postavke mobitela → Aplikacije → Solo System.',
    pushDescDeniedWeb: 'Dozvoli obavijesti u postavkama preglednika.',
    pushDescDefault: 'Uključi obavijesti da nikada ne propustiš Dnevni Quest.',
    enablePushBtn: 'Uključi Push',
    installAppBtn: 'Instaliraj App',
    sendPushTestBtn: 'Pošalji Test Push',
    calibrationTitle: 'Težina Questa',
    calibrationSample: (lvl, push, pull, cardioText) =>
      `Nv. ${lvl} dnevna osnova: ${push} sklekova · ${pull} povlačenja · ${cardioText}`,
    difficulties: {
      beginner: 'Početnik',
      standard: 'Standard',
      athlete: 'Atleta',
    },
    kneePushupsTitle: 'Sklekovi na Koljenima (Zadano)',
    kneePushupsDesc: 'Lakša varijanta za gornji dio tijela',
    cardioDefaultTitle: 'Zadani Kardio',
    cardioDefaultDesc: 'Odaberi zadani kardio za nove dane',
    cardioRunLabel: 'Trčanje',
    cardioPlankLabel: 'Plank',
    displayThemeTitle: 'Izgled i Ekran',
    displayThemeDesc: 'Tamna ili svijetla tema i Sistem Aura paleta',
    obsidianDark: 'Tamna (Obsidian)',
    crispLight: 'Svijetla',
    auraPaletteTitle: 'Sistem Aura Paleta',
    auraUnlockedDesc: 'Prebacuj između Sistem Plave i Vladar Sjenki Ljubičaste.',
    auraLockedDesc: 'Dostigni Nivo 20 i završi Promjenu Klase za Ljubičastu temu.',
    systemBlue: 'Sistem Plava',
    shadowMonarch: 'Vladar Sjenki',
    headerClearanceTitle: 'Razmak Vrha Ekrana (Notch / Sat)',
    headerClearanceDesc: 'Dodaj razmak ako sat ili baterija na telefonu prekrivaju gornju traku.',
    autoLabel: 'Auto',
    presetsTitle: 'Sačuvani Treninzi (Presets)',
    presetsUnlockedDesc: 'Sačuvaj svoju omiljenu kombinaciju 4 vježbe i primijeni jednim dodirom.',
    presetsLockedDesc: 'Završi Nivo 20 Promjenu Klase da otključaš sačuvane treninge.',
    presetPlaceholder: 'Naziv treninga (npr. Kućni Zimski)',
    saveCurrentBtn: 'Sačuvaj Trenutni',
    presetsEmpty: 'Odaberi željene vježbe na Quest kartici, pa ih sačuvaj ovdje.',
    verificationTitle: 'Test Alati & Reset',
    verificationDesc: 'Testiraj večernje upozorenje, ponoćni prelaz, otvori Gate ili resetuj profil.',
    disableEveningPreview: 'Sakrij Večernje Upozorenje',
    enableEveningPreview: 'Prikaži Večernje Upozorenje',
    nextDayCleared: 'Test Sljedeći Dan (Završen)',
    nextDayMissed: 'Test Sljedeći Dan (Propušten)',
    testSpawnGateBtn: 'Test Otvori Gate',
    confirmResetBtn: 'Da, Resetuj na Nv. 1',
    resetProfileBtn: 'Resetuj Sav Napredak',
    reminderLabels: {
      morning: 'Jutarnji Poziv',
      midday: 'Podnevna Provjera',
      evening: 'Večernje Upozorenje',
    },
    reminderBodies: {
      morning: 'Novi Dnevni Quest je spreman.',
      middayAllDone: 'Sve 4 vježbe završene. Spremno za preuzimanje.',
      middayRemaining: (count) => `Preostalo još ${count}/4 vježbe za danas.`,
      evening: 'Podsjetnik prije ponoćnog reseta.',
    },
    masterVolumeTitle: 'Glavna Jačina Zvuka',
    masterVolumeDesc: 'Podešava glasnoću svih Sistem zvukova, tajmera odmora i kardio signala.',
    muteBtn: 'Utišaj',
    unmuteBtn: 'Uključi Zvuk',
    mutedLabel: 'Utišano',
    soundProfilesTitle: 'Zvukovi Sistem Obavijesti',
    soundProfilesDesc:
      'Posebni Sistem zvukovi za banere, završetke, upozorenja, opremu i džepni kardio.',
    soundTestSuddenBtn: 'Testiraj Iznenadni Quest (3s)',
    soundFormatHint:
      'Za vlastite zvukove najbolji format je .mp3, .wav ili .ogg (kratki klipovi 1–4s).',
    soundLabels: {
      banner_ping: 'Sistem Baner',
      quest_reminder: 'Dnevni Podsjetnik',
      quest_complete: 'Završena Vježba',
      stat_levelup: 'Povećanje Stata',
      equip_gear: 'Opremi / Kupi Opremu',
      rest_done: 'Odmor 00:00',
      sudden_quest: 'Iznenadni Quest',
      level_up: 'Novi Nivo / Kraj',
      urgent_warning: 'Upozorenje / Kazna',
      pocket_rest: 'Auto-Odmor Ton',
      pocket_resume: 'Nastavak Pokreta',
      pocket_milestone: '25/50/75% Signal',
      pocket_goal: '100% Cilj Signal',
      timer_tick: '5..1 Odbrojavanje',
      secret_quest: 'Tajni Quest',
    },
  },
  backup: {
    title: 'Sistem Backup (Izvoz / Uvoz)',
    desc: 'Sačuvaj backup fajl ili kod prije brisanja/reinstalacije APK-a ili prelaska na drugi mobitel kako bi sačuvao Nivo, Streak, Gold i Inventar.',
    exportSection: '1. Sačuvaj Svoj Napredak',
    downloadBtn: 'Preuzmi Backup (.json)',
    copyCodeBtn: 'Kopiraj Backup Kod',
    copiedFeedback: 'Backup kod kopiran! Zalijepi ga u Bilješke ili WhatsApp.',
    exportedFileFeedback: 'Backup fajl je spreman za čuvanje!',
    exportFailed: 'Izvoz fajla nije uspio. Koristi "Kopiraj Backup Kod".',
    importSection: '2. Vrati Sačuvani Napredak',
    uploadFileBtn: 'Učitaj .json Fajl',
    pasteCodeBtn: 'Zalijepi Backup Kod',
    pastePlaceholder: 'Zalijepi svoj SOLO1:... backup kod ili JSON tekst ovdje',
    restorePreviewBtn: 'Provjeri i Vrati',
    confirmTitle: 'Potvrdi Vraćanje Napretka',
    confirmMessage: (level, streak, gold, name) =>
      `Vrati "${name}" · Nivo ${level} · Streak ${streak} dana · ${gold} Gold? Ovo će zamijeniti tvoj trenutni napredak.`,
    confirmOverwriteBtn: 'Da, Vrati Napredak',
    invalidBackup: 'Neispravan backup fajl ili kod. Provjeri da li je kopiran cijeli tekst.',
    corruptedChecksum: 'Provjera integriteta nije prošla — ovaj fajl ili kod je oštećen ili nepotpun.',
    restoreSuccessTitle: 'Napredak Vraćen',
    restoreSuccessMessage: (level, streak) =>
      `Vraćen Nivo ${level} (${streak} dana streak) i trajno sačuvan na mobitel.`,
  },
  help: {
    title: 'Vodič za Dozvole i Postavke Mobitela',
    subtitle: 'Upute korak-po-korak kako bi brojanje koraka/skokova i obavijesti radili i dok je ekran zaključan.',
    brandPrompt: 'Odaberi Marku Svog Mobitela',
    brands: {
      xiaomi: 'Xiaomi / Redmi',
      samsung: 'Samsung',
      android: 'Pixel / Android',
      ios: 'iPhone',
    },
    enablePushNow: 'Uključi Push Odmah',
    pushAlreadyGranted: 'Dozvola za obavijesti je odobrena',
    sections: {
      pedometerTitle: '1. Brojanje Koraka i Skokova u Džepu',
      pedometerSub: 'Odobri senzor pokreta kako bi aplikacija brojala korake i skokove',
      pedometerStepsIos: [
        'Otvori Quest karticu, idi na Trčanje ili Vijača i pritisni Start.',
        'Pritisni "Allow" kada Safari zatraži pristup senzorima pokreta.',
        'Ako si ranije odbio, uključi Motion & Orientation Access u iPhone Settings → Safari.',
      ],
      pedometerStepsAndroid: [
        'Otvori Quest karticu, idi na Trčanje ili Vijača i pritisni Start.',
        'Pritisni "Dozvoli" kada Android zatraži dozvolu za Fizičku aktivnost (Physical Activity).',
        'Ako si ranije odbio: Postavke mobitela → Aplikacije → Solo System → Dozvole → Fizička aktivnost → Dozvoli.',
        'Kada brojanje krene, slobodno zaključaj ekran tipkom za gašenje kako džep ne bi slučajno klikao.',
      ],
      batteryTitle: '2. Brojanje Dok Je Ekran Zaključan',
      batterySub: 'Spriječi štednju baterije da ugasi senzore u džepu',
      batterySteps: {
        xiaomi: [
          'Otvori Postavke mobitela → Aplikacije → Upravljanje aplikacijama → Solo System.',
          'Dodirni Štednja baterije i odaberi "Bez ograničenja" (No restrictions) da MIUI/HyperOS ne pauzira brojanje.',
          'Na istoj stranici uključi "Automatsko pokretanje" (Autostart).',
          'Savjet: Otvori Nedavne aplikacije, drži prst na Solo System i pritisni ikonu Katanca.',
        ],
        samsung: [
          'Otvori Postavke mobitela → Aplikacije → Solo System → Baterija.',
          'Odaberi "Neograničeno" (Unrestricted) umjesto Optimizirano kako bi senzori radili i sa ugašenim ekranom.',
          'Idi na Postavke → Briga o uređaju → Baterija → Ograničenja pozadinske upotrebe i provjeri da Solo System nije na listi aplikacija u mirovanju.',
        ],
        android: [
          'Drži ikonu Solo System na ekranu i dodirni Informacije o aplikaciji (i).',
          'Dodirni Potrošnja baterije → uključi rad u pozadini → odaberi "Neograničeno".',
          'Isključi strogu Štednju baterije tokom dužeg trčanja ili preskakanja vijače.',
        ],
        ios: [
          'Na iPhoneu ostavi Safari otvoren na ekranu ili koristi Metronom Tempo ako iOS pauzira senzore pri zaključavanju.',
          'Otvori iPhone Settings → Safari i uključi Motion & Orientation Access.',
          'Dodaj aplikaciju na početni ekran (Safari Share → Add to Home Screen).',
        ],
      },
      notifTitle: '3. Dnevni Push Podsjetnici',
      notifSub: 'Osiguraj da jutarnji, podnevni i večernji alarmi stignu na vrijeme',
      notifStepsIos: [
        'Dodaj aplikaciju na početni ekran (Safari Share → Add to Home Screen).',
        'Pritisni Uključi Push iznad i pritisni Allow.',
        'Provjeri u iPhone Settings → Notifications da su obavijesti uključene.',
      ],
      notifStepsAndroid: [
        'Pritisni "Uključi Push" u kartici Dnevni Podsjetnici iznad i odaberi Dozvoli.',
        'Otvori Postavke → Aplikacije → Solo System → Obavijesti i provjeri da je uključeno.',
        'Na stranici aplikacije otvori "Alarmi i podsjetnici" (ako postoji) i dozvoli tačne alarme.',
        'Pritisni "Pošalji Test Push" iznad i odmah zaključaj telefon da vidiš obavijest za 3–4 sekunde.',
      ],
      displayTitle: '4. Podešavanje Vrha Ekrana & Sigurnost Podataka',
      displaySub: 'Popravi preklapanje sata i sačuvaj podatke prije nove instalacije',
      displaySteps: [
        'Ako sat ili baterija na telefonu prekrivaju zaglavlje, izaberi +24px, +36px ili +48px pod Razmak Vrha Ekrana.',
        'Tvoj Nivo, XP, Streak i inventar trajno su sačuvani na mobitelu i preživljavaju restart i OTA ažuriranja.',
        'Prije brisanja aplikacije ili prelaska na drugi mobitel, koristi Sistem Backup iznad za .json fajl ili backup kod.',
      ],
    },
  },
  slots: {
    push: { label: 'Gornji Potisak', focus: 'Prsa, Ramena & Triceps' },
    pull_posterior: { label: 'Leđa & Zadnji Lanac', focus: 'Gornja Leđa, Gluteus & Loža' },
    legs_core: { label: 'Noge & Trup', focus: 'Kvadriceps, Listovi & Trbušnjaci' },
    cardio_run: { label: 'Kardio', focus: 'Kondicija & Izdržljivost' },
  },
  exercises: {
    pushups: {
      name: 'Sklekovi',
      muscleGroup: 'Prsa · Ramena · Triceps',
      cue: 'Laktovi pod 45°, spuštaj prsa blizu poda uz zategnut trup.',
    },
    knee_pushups: {
      name: 'Sklekovi na Koljenima',
      muscleGroup: 'Prsa · Triceps (Lakša Varijanta)',
      cue: 'Drži pravu liniju od koljena do ramena uz kontrolisan pokret.',
    },
    pike_pushups: {
      name: 'Pike Sklekovi',
      muscleGroup: 'Ramena · Gornja Prsa',
      cue: 'Podigni kukove u obliku slova V i spuštaj vrh glave prema šakama.',
    },
    incline_pushups: {
      name: 'Kosi Sklekovi',
      muscleGroup: 'Donja Prsa · Triceps',
      cue: 'Osloni dlanove na čvrst sto, klupu ili ivicu kreveta.',
    },
    diamond_pushups: {
      name: 'Dijamantski Sklekovi',
      muscleGroup: 'Unutrašnja Prsa · Triceps (Tier 2)',
      cue: 'Spoji palčeve i kažiprste u dijamant ispod prsa; laktovi uz tijelo.',
    },
    decline_pushups: {
      name: 'Kontrakosi Sklekovi',
      muscleGroup: 'Gornja Prsa · Ramena (Tier 2)',
      cue: 'Podigni stopala na stolicu ili stepenicu; ne dopusti da donja leđa propadnu.',
    },
    superman_pulls: {
      name: 'Superman Povlačenja',
      muscleGroup: 'Gornja Leđa · Ramena',
      cue: 'Lezi na stomak, blago podigni prsa i povuci laktove unazad spajajući lopatice.',
    },
    glute_bridges: {
      name: 'Podizanje Kukova (Glute Bridge)',
      muscleGroup: 'Gluteus · Zadnja Loža · Donja Leđa',
      cue: 'Guraj kroz pete i zadrži stisnute mišiće u vrhu 1 sekundu.',
    },
    prone_ytw: {
      name: 'Y-T-W Podizanja na Stomaku',
      muscleGroup: 'Srednja Leđa · Držanje',
      cue: 'Lezi na stomak i podiži ruke u oblike slova Y, T i W sa palčevima prema gore.',
    },
    towel_rows: {
      name: 'Veslanje Peškirom / Dovratkom',
      muscleGroup: 'Leđa · Biceps',
      cue: 'Uhvati čvrst dovratak ili peškir, nagni se unazad i privuci prsa naprijed.',
    },
    archer_towel_rows: {
      name: 'Eksplozivno Veslanje Peškirom',
      muscleGroup: 'Leđa · Hvat (Tier 2)',
      cue: 'Povuci snažno i zadrži 1 sekundu u vrhu svakog ponavljanja.',
    },
    squats: {
      name: 'Čučnjevi',
      muscleGroup: 'Noge · Gluteus · Trup',
      cue: 'Stopala u širini ramena, spuštaj kukove unazad dok natkoljenice ne budu paralelne s podom.',
    },
    reverse_lunges: {
      name: 'Iskoraci Unazad',
      muscleGroup: 'Noge · Gluteus · Ravnoteža',
      cue: 'Zakorači mekano jednom nogom unazad i podigni se snažno kroz prednju petu.',
    },
    situps: {
      name: 'Trbušnjaci',
      muscleGroup: 'Stomak · Trup',
      cue: 'Podiži trup kontrolisano bez povlačenja vrata rukama; izdahni pri dizanju.',
    },
    calf_raises: {
      name: 'Podizanje na Prste (Listovi)',
      muscleGroup: 'Listovi · Gležnjevi',
      cue: 'Podigni se visoko na prste, zadrži 1 sekundu i polako spusti pete.',
    },
    jump_squats: {
      name: 'Čučanj sa Skokom',
      muscleGroup: 'Eksplozivne Noge (Tier 2)',
      cue: 'Spusti se do pola čučnja, skoči snažno uvis i doskoči mekano na savijena koljena.',
    },
    bulgarian_split_squats: {
      name: 'Bugarski Čučnjevi',
      muscleGroup: 'Snaga Jedne Noge (Tier 2)',
      cue: 'Osloni zadnje stopalo na stolicu ili krevet i spuštaj se ravno prema dolje.',
    },
    v_ups: {
      name: 'V-Trbušnjaci (V-Ups)',
      muscleGroup: 'Cijeli Stomak (Tier 2)',
      cue: 'Podigni istovremeno ispružene noge i gornji dio tijela u obliku slova V.',
    },
    leg_raises: {
      name: 'Podizanje Nogu Ležeći',
      muscleGroup: 'Donji Stomak (Tier 2)',
      cue: 'Pritisni donja leđa uz pod dok kontrolisano dižeš i spuštaš prave noge.',
    },
    running: {
      name: 'Trčanje / Brzi Hod',
      muscleGroup: 'Kardio · Noge · Izdržljivost',
      cue: 'Stavi mobitel u džep za automatsko brojanje koraka ili dodaj korake ručno.',
    },
    jump_rope: {
      name: 'Vijača (Jump Rope)',
      muscleGroup: 'Zimski Kardio · Listovi · Agilnost',
      cue: 'Stavi mobitel u prednji džep i pritisni Start za automatsko brojanje skokova.',
    },
    plank: {
      name: 'Plank (Izdržaj)',
      muscleGroup: 'Duboki Trup · Stomak',
      cue: 'Zategni stomak i gluteus u pravoj liniji od glave do peta uz mirno disanje.',
    },
    hollow_body_hold: {
      name: 'Hollow Body Izdržaj',
      muscleGroup: 'Duboki Trup · Tenzijska Snaga (Tier 2)',
      cue: 'Pritisni donja leđa o pod dok blago držiš podignuta ramena i ispružene noge.',
    },
  },
  shopItems: {
    mana_potion: {
      name: 'Mana Napitak',
      summary: 'Smanjuje cilj 1 vježbe za 25% samo za danas.',
      effectDetail: 'Nakon kupovine otvori Inventar i odaberi kojoj od 4 današnje vježbe želiš smanjiti cilj za 25%.',
      useLabel: 'Primijeni na Vježbu',
    },
    xp_potion: {
      name: 'XP Napitak (24h)',
      summary: 'Daje +25% bonus XP na sve vježbe i questove naredna 24 sata.',
      effectDetail: 'Aktiviraj u Inventaru za +25% XP na treninge, dnevne nagrade, navike i Tamnice tokom 24h.',
      useLabel: 'Popij (24h)',
    },
    stealth_stone: {
      name: 'Kamen Skrivanja',
      summary: 'Pauzira podsjetnike i blokira kaznu u ponoć na 24 sata.',
      effectDetail: 'Kada ga aktiviraš u Inventaru, obavijesti miruju i ne možeš upasti u Kaznenu Zonu narednih 24h.',
      useLabel: 'Aktiviraj (24h)',
    },
    blessed_box: {
      name: 'Nasumična Blagoslovljena Kutija',
      summary: 'Daje nasumičan Gold, +1 trajni stat, Stat Poene ili besplatan napitak/ključ.',
      effectDetail: 'Otvori bilo kada za +150–250 Golda, +1 trajni Stat, +2 Stat Poena, XP/Mana Napitak ili Ključ Tamnice.',
      useLabel: 'Otvori Kutiju',
    },
    dungeon_key: {
      name: 'Ključ za Instant Tamnicu',
      summary: 'Odmah otvara nasumičan Gate (Tamnicu) za bonus XP i Gold.',
      effectDetail: 'Aktivacijom u Inventaru odmah stvara Gate (E do S-Rang / Crveni Gate) na Quest kartici.',
      useLabel: 'Otvori Gate',
    },
    elixir_of_life: {
      name: 'Eliksir Života (Fragment)',
      summary: 'Označava danas kao slobodan dan za oporavak — čuva streak bez vježbi.',
      effectDetail: 'Najbolje za dan odmora ili prehlade. Čuva tvoj streak u ponoć bez ikakvog treninga.',
      useLabel: 'Iskoristi Dan Odmora',
    },
  },
  equipmentItems: {
    kasakas_venom_fang: {
      name: 'Kljova Otrovnog Kasake',
      bonusText: '+5 STR · +5 AGI · +5% Štete u Gate/Raidu',
      lore: 'Otrovni bodež izrađen od zuba Plavog Kasake iz podzemne tamnice.',
    },
    knight_killer: {
      name: 'Ubica Vitezova (Knight Killer)',
      bonusText: '+10 STR · +8 AGI · +10% Golda iz Gate/Raida',
      lore: 'Oštrica napravljena da probija teški oklop tamničkih vitezova.',
    },
    barukas_dagger: {
      name: 'Barukin Bodež',
      bonusText: '+15 STR · +15 AGI · +10% Kardio XP',
      lore: 'Brzo sječivo Ledenog Vilenjaka koje ubrzava kondicioni napredak.',
    },
    demon_kings_daggers: {
      name: 'Bodeži Vladara Demona',
      bonusText: '+25 STR · +20 AGI · +15% XP za Dnevni Quest',
      lore: 'Dvostruke munjevite oštrice osvojene od Barana, Kralja Bijelih Plamenova.',
    },
    kamishs_wrath: {
      name: 'Gnjev Kamiša',
      bonusText: '+40 STR · +35 AGI · +25% Raid Štete · +15% XP',
      lore: 'Runski bodeži iskovani od zuba najvećeg zmaja katastrofe.',
    },
    high_knights_chestplate: {
      name: 'Oklop Visokog Viteza',
      bonusText: '+10 VIT · +1 Maks. Štit od Umora',
      lore: 'Pojačani oklop koji čuva tvoj streak i daje dodatni Štit od Umora.',
    },
    red_knights_helmet: {
      name: 'Kaciga Crvenog Viteza',
      bonusText: '+12 VIT · +8 PER · +5% Globalnog XP',
      lore: 'Vizir inspirisan Igrisom koji izoštrava Percepciju pred ulazak u Gate.',
    },
    demon_kings_necklace: {
      name: 'Ogrlica Vladara Demona',
      bonusText: '+10 na svih 5 Statova · Demon King Set (1/3)',
      lore: 'Opsidijanski privjesak (+10% Gold i +10% XP kada nosiš 2+ dijela seta).',
    },
    demon_kings_earrings: {
      name: 'Naušnice Vladara Demona',
      bonusText: '+10 na svih 5 Statova · Demon King Set (1/3)',
      lore: 'Kristalne naušnice koje pojačavaju rezonancu sa snažnim Gateovima.',
    },
    demon_kings_ring: {
      name: 'Prsten Vladara Demona',
      bonusText: '+10 na svih 5 Statova · Demon King Set (1/3)',
      lore: 'Pečatni prsten koji zaključava sinergiju Vladara Demona.',
    },
  },
  titles: {
    awakened: {
      name: 'Probuđeni',
      requirement: 'Početna titula Lovca',
      passiveLabel: 'Osnovni status (bez dodatnog bonusa)',
    },
    wolf_slayer: {
      name: 'Ubica Vukova',
      requirement: 'Dostigni 7 dana streaka',
      passiveLabel: '+5% XP na sve vježbe',
    },
    overcame_adversity: {
      name: 'Onaj Koji Je Savladao Nedaću',
      requirement: 'Završi Kaznenu Zonu oporavka',
      passiveLabel: '+10% Golda iz svih questova',
    },
    early_awakener: {
      name: 'Rani Lovac',
      requirement: 'Završi Dnevni Quest prije 10:00 ujutro (5 puta)',
      passiveLabel: '+10% šansa za Iznenadni Quest',
    },
    dungeon_conqueror: {
      name: 'Osvajač Tamnice',
      requirement: 'Završi Boss Raid Instant Tamnice',
      passiveLabel: '+10% XP na Snaga i Agilnost vježbe',
    },
    shadow_monarch: {
      name: 'Vladar Sjenki',
      requirement: 'Dostigni Nivo 20 i završi 4-dnevnu Promjenu Klase',
      passiveLabel: '+15% na sav XP & Gold · Otključava Ljubičastu Temu',
    },
    limit_breaker: {
      name: 'Onaj Koji Ruši Svoje Granice',
      requirement: 'Završi skriveni Tajni Quest',
      passiveLabel: '+5% XP na sve treninge',
    },
  },
  nativeNotifications: {
    morning: {
      title: 'Sistem Obavijest: Stigao Dnevni Quest',
      body: 'Današnje 4 vježbe su spremne. Završi ih prije ponoći.',
    },
    midday: {
      title: 'Sistem Provjera: Podnevni Podsjetnik',
      body: 'Upiši svoje serije, korake ili skokove da ostaneš na putu za dnevnu nagradu.',
    },
    evening: {
      title: 'Sistem Upozorenje: Quest Ističe u Ponoć',
      body: 'Završi preostale vježbe prije 00:00 da sačuvaš svoj streak.',
    },
    restDone: {
      title: 'Sistem Obavijest: Odmor Završen',
      body: 'Tajmer odmora je dostigao 00:00. Kreni sa sljedećom serijom!',
    },
    suddenQuest: {
      title: 'Sistem Uzbuna: Stigao Iznenadni Quest!',
      body: 'Percepcija je otkrila hitni quest. Otvori aplikaciju u narednih 15 minuta za bonus XP i Gold.',
    },
  },
};

const DICTIONARIES: Record<Language, SystemTranslations> = {
  en: EN_TRANSLATIONS,
  bs: BS_TRANSLATIONS,
};

export function getTranslations(language: Language = 'en'): SystemTranslations {
  return DICTIONARIES[language] ?? EN_TRANSLATIONS;
}
