import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Language, ReminderSchedule, SystemSoundType } from '@/src/types/system';
import { getTranslations } from '@/src/i18n/translations';
import { triggerGoalDoubleHaptic, triggerVibration } from '@/src/utils/haptics';

export type PushPermissionState = NotificationPermission | 'unsupported';

export type NativeChannelSoundType =
  | 'quest_reminder'
  | 'urgent_warning'
  | 'rest_done'
  | 'sudden_quest'
  | 'level_up';

interface SoundProfileSpec {
  channelId: string;
  channelName: string;
  channelDescription: string;
  rawSoundName: string;
  vibratePattern: number[];
}

export const SOUND_PROFILES: Record<NativeChannelSoundType, SoundProfileSpec> = {
  quest_reminder: {
    channelId: 'system-quest-v1',
    channelName: 'Daily Quest Briefings',
    channelDescription: 'Morning briefings and midday quest check-ins.',
    rawSoundName: 'system_quest',
    vibratePattern: [120, 60, 120],
  },
  urgent_warning: {
    channelId: 'system-warning-v1',
    channelName: 'Urgent Quest Warnings',
    channelDescription: 'Midnight expiration warnings and Penalty Zone alerts.',
    rawSoundName: 'system_warning',
    vibratePattern: [200, 80, 200],
  },
  rest_done: {
    channelId: 'system-rest-v1',
    channelName: 'Rest Timer Complete',
    channelDescription: 'Alerts when rest countdown reaches 00:00.',
    rawSoundName: 'system_rest_done',
    vibratePattern: [180, 80, 200],
  },
  sudden_quest: {
    channelId: 'system-sudden-v1',
    channelName: 'Sudden Quest Alerts',
    channelDescription: 'High-priority alerts when a Sudden Quest anomaly arrives.',
    rawSoundName: 'system_sudden_quest',
    vibratePattern: [140, 60, 140, 60, 240],
  },
  level_up: {
    channelId: 'system-levelup-v1',
    channelName: 'Level Up & Clear Rewards',
    channelDescription: 'Level up, Daily Quest clear, and Boss Raid alerts.',
    rawSoundName: 'system_level_up',
    vibratePattern: [120, 50, 200],
  },
};

function mapToNativeChannel(soundType: SystemSoundType): NativeChannelSoundType {
  switch (soundType) {
    case 'urgent_warning':
      return 'urgent_warning';
    case 'rest_done':
      return 'rest_done';
    case 'sudden_quest':
    case 'secret_quest':
      return 'sudden_quest';
    case 'level_up':
    case 'quest_complete':
    case 'stat_levelup':
    case 'pocket_goal':
      return 'level_up';
    default:
      return 'quest_reminder';
  }
}

export const REMINDER_NOTIFICATION_IDS: Record<ReminderSchedule['id'], number> = {
  morning: 1,
  midday: 2,
  evening: 3,
};

const SUDDEN_QUEST_NOTIFICATION_ID = 97;
const REST_TIMER_NOTIFICATION_ID = 98;
const TEST_NOTIFICATION_ID = 99;

const ALL_REMINDER_IDS = [
  { id: REMINDER_NOTIFICATION_IDS.morning },
  { id: REMINDER_NOTIFICATION_IDS.midday },
  { id: REMINDER_NOTIFICATION_IDS.evening },
];

let swRegistrationPromise: Promise<ServiceWorkerRegistration | null> | null = null;
let channelsReadyPromise: Promise<void> | null = null;

// --- High-Gain Web Audio API Synthesizer with Persistent Unlocked Context ---

let sharedAudioCtx: AudioContext | null = null;
let masterGainNode: GainNode | null = null;
let compressorNode: DynamicsCompressorNode | null = null;
let masterVolumeLevel = 0.85;
let unlockListenersInstalled = false;

function clampVolume(vol: number): number {
  if (!Number.isFinite(vol)) return 0.85;
  return Math.max(0, Math.min(1, vol));
}

function getOrCreateAudioGraph(): {
  ctx: AudioContext;
  masterGain: GainNode;
} | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;

  if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
    sharedAudioCtx = new AudioCtx();
    compressorNode = sharedAudioCtx.createDynamicsCompressor();
    compressorNode.threshold.setValueAtTime(-16, sharedAudioCtx.currentTime);
    compressorNode.knee.setValueAtTime(12, sharedAudioCtx.currentTime);
    compressorNode.ratio.setValueAtTime(6, sharedAudioCtx.currentTime);
    compressorNode.attack.setValueAtTime(0.003, sharedAudioCtx.currentTime);
    compressorNode.release.setValueAtTime(0.15, sharedAudioCtx.currentTime);

    masterGainNode = sharedAudioCtx.createGain();
    // Drive an extra clean 1.35x stage into the compressor so 100% is loud & punchy
    masterGainNode.gain.setValueAtTime(masterVolumeLevel * 1.35, sharedAudioCtx.currentTime);

    compressorNode.connect(masterGainNode);
    masterGainNode.connect(sharedAudioCtx.destination);
  }

  return sharedAudioCtx && masterGainNode
    ? { ctx: sharedAudioCtx, masterGain: masterGainNode }
    : null;
}

export function setMasterVolume(volume: number): void {
  masterVolumeLevel = clampVolume(volume);
  if (sharedAudioCtx && masterGainNode) {
    try {
      masterGainNode.gain.setTargetAtTime(
        masterVolumeLevel * 1.35,
        sharedAudioCtx.currentTime,
        0.015
      );
    } catch {
      masterGainNode.gain.value = masterVolumeLevel * 1.35;
    }
  }
}

export function getMasterVolume(): number {
  return masterVolumeLevel;
}

export async function unlockSystemAudio(): Promise<void> {
  const graph = getOrCreateAudioGraph();
  if (!graph) return;
  const { ctx } = graph;
  if (ctx.state === 'suspended') {
    try {
      await ctx.resume();
    } catch {
      // Ignore autoplay errors until direct gesture
    }
  }
}

export function installAudioUnlockListeners(): void {
  if (typeof window === 'undefined' || unlockListenersInstalled) return;
  unlockListenersInstalled = true;

  const unlockHandler = () => {
    void unlockSystemAudio();
  };

  window.addEventListener('pointerdown', unlockHandler, { passive: true });
  window.addEventListener('touchstart', unlockHandler, { passive: true });
  window.addEventListener('keydown', unlockHandler, { passive: true });
}

// Install unlock hooks immediately when module loads in browser
installAudioUnlockListeners();

function scheduleSynthesizedCue(soundType: SystemSoundType): void {
  if (masterVolumeLevel <= 0.001) return;

  const graph = getOrCreateAudioGraph();
  if (!graph || !compressorNode) return;
  const { ctx } = graph;

  const triggerNotes = () => {
    const now = ctx.currentTime + 0.01;
    const targetDest = compressorNode!;

    const tone = (
      freq: number,
      offset: number,
      dur: number,
      oscType: OscillatorType = 'triangle',
      vol = 0.65,
      slideToFreq?: number
    ) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = oscType;
      osc.frequency.setValueAtTime(freq, now + offset);
      if (slideToFreq) {
        osc.frequency.exponentialRampToValueAtTime(slideToFreq, now + offset + dur * 0.85);
      }
      gain.gain.setValueAtTime(0.001, now + offset);
      gain.gain.linearRampToValueAtTime(vol, now + offset + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + dur);
      osc.connect(gain);
      gain.connect(targetDest);
      osc.start(now + offset);
      osc.stop(now + offset + dur + 0.02);
    };

    switch (soundType) {
      case 'banner_ping':
        // Crisp holographic Solo Leveling [NOTIFICATION] glass double-chime
        tone(1174.66, 0, 0.16, 'sine', 0.6);
        tone(1760.0, 0.07, 0.28, 'triangle', 0.72);
        tone(2349.32, 0.07, 0.22, 'sine', 0.35);
        break;

      case 'quest_reminder':
        // Distinct 3-note System Briefing chime
        tone(659.25, 0, 0.22, 'triangle', 0.65);
        tone(880.0, 0.11, 0.24, 'triangle', 0.7);
        tone(1174.66, 0.22, 0.38, 'sine', 0.75);
        break;

      case 'quest_complete':
        // Punchy ascending exercise / objective clear fanfare
        tone(783.99, 0, 0.18, 'triangle', 0.68);
        tone(987.77, 0.09, 0.2, 'triangle', 0.72);
        tone(1318.51, 0.18, 0.26, 'triangle', 0.78);
        tone(1567.98, 0.28, 0.42, 'sine', 0.82);
        break;

      case 'stat_levelup':
        // Crisp RPG stat power-up burst
        tone(523.25, 0, 0.15, 'sawtooth', 0.4);
        tone(783.99, 0.08, 0.18, 'triangle', 0.72);
        tone(1046.5, 0.16, 0.24, 'triangle', 0.78);
        tone(1567.98, 0.24, 0.38, 'sine', 0.8, 1760.0);
        break;

      case 'level_up':
        // Grand Monarch Level Up / Daily Clear fanfare
        tone(220.0, 0, 0.45, 'triangle', 0.55);
        tone(440.0, 0, 0.2, 'triangle', 0.65);
        tone(554.37, 0.09, 0.22, 'triangle', 0.7);
        tone(659.25, 0.18, 0.26, 'triangle', 0.76);
        tone(880.0, 0.28, 0.34, 'triangle', 0.82);
        tone(1318.51, 0.39, 0.58, 'sine', 0.88);
        break;

      case 'urgent_warning':
        // Loud crimson System Warning / Penalty klaxon
        tone(440.0, 0, 0.18, 'sawtooth', 0.58);
        tone(466.16, 0, 0.18, 'square', 0.32);
        tone(440.0, 0.23, 0.18, 'sawtooth', 0.62);
        tone(880.0, 0.44, 0.32, 'sawtooth', 0.68, 659.25);
        break;

      case 'rest_done':
        // Sharp, loud two-stage timer ring so it cuts cleanly through gym/pocket
        tone(880.0, 0, 0.18, 'triangle', 0.78);
        tone(1318.51, 0.12, 0.24, 'sine', 0.85);
        tone(880.0, 0.38, 0.18, 'triangle', 0.78);
        tone(1318.51, 0.5, 0.42, 'sine', 0.9);
        break;

      case 'sudden_quest':
        // Dramatic System Anomaly drop + high-alert arpeggio
        tone(130.81, 0, 0.34, 'sawtooth', 0.58, 98.0);
        tone(659.25, 0.03, 0.18, 'sawtooth', 0.5);
        tone(830.61, 0.14, 0.2, 'triangle', 0.72);
        tone(987.77, 0.25, 0.24, 'triangle', 0.78);
        tone(1318.51, 0.37, 0.32, 'sine', 0.85);
        tone(1661.22, 0.5, 0.48, 'sine', 0.85);
        break;

      case 'pocket_rest':
        // Subtle low descending System standby tone when auto-resting engages
        tone(440.0, 0, 0.22, 'sine', 0.55, 293.66);
        tone(220.0, 0.16, 0.28, 'triangle', 0.48);
        break;

      case 'pocket_resume':
        // Crisp rising System re-engage tone when movement restarts
        tone(440.0, 0, 0.14, 'triangle', 0.55);
        tone(659.25, 0.09, 0.16, 'triangle', 0.65);
        tone(880.0, 0.19, 0.24, 'sine', 0.7);
        break;

      case 'pocket_milestone':
        // Unmistakable 25% / 50% / 75% pocket milestone chime
        tone(987.77, 0, 0.15, 'triangle', 0.75);
        tone(1479.98, 0.11, 0.32, 'sine', 0.85);
        break;

      case 'pocket_goal':
        // Clear celebratory 100% workout target fanfare
        tone(659.25, 0, 0.16, 'triangle', 0.75);
        tone(987.77, 0.11, 0.18, 'triangle', 0.8);
        tone(1318.51, 0.22, 0.26, 'sine', 0.86);
        tone(1975.53, 0.34, 0.52, 'sine', 0.9);
        break;

      case 'timer_tick':
        // Crisp, subtle System metronome tick for final 5..1 countdown
        tone(1320.0, 0, 0.055, 'sine', 0.42);
        tone(1760.0, 0.005, 0.035, 'triangle', 0.22);
        break;

      case 'equip_gear':
        // Crisp metallic blade-sheathe & System lock chime on buy/equip
        tone(1046.5, 0, 0.09, 'sawtooth', 0.35, 1480.0);
        tone(1975.53, 0.05, 0.14, 'triangle', 0.62);
        tone(2637.02, 0.1, 0.26, 'sine', 0.68);
        break;

      case 'secret_quest':
        // Dramatic high-priority Secret Quest awakening fanfare (deep impact + rising chord + crystalline peak)
        tone(110.0, 0, 0.45, 'sawtooth', 0.62, 65.41);
        tone(220.0, 0.04, 0.38, 'triangle', 0.68);
        tone(523.25, 0.12, 0.22, 'sawtooth', 0.52);
        tone(659.25, 0.22, 0.26, 'triangle', 0.78);
        tone(783.99, 0.32, 0.28, 'triangle', 0.82);
        tone(1046.5, 0.43, 0.36, 'triangle', 0.88);
        tone(1567.98, 0.54, 0.46, 'sine', 0.9);
        tone(2093.0, 0.64, 0.65, 'sine', 0.92);
        break;
    }
  };

  if (ctx.state === 'suspended') {
    ctx
      .resume()
      .then(triggerNotes)
      .catch(() => {});
  } else {
    triggerNotes();
  }
}

export function isNativeNotificationPlatform(): boolean {
  return Capacitor.isNativePlatform();
}

function mapCapacitorDisplayPermission(display: string): PushPermissionState {
  if (display === 'granted') return 'granted';
  if (display === 'denied') return 'denied';
  return 'default';
}

export async function ensureNativeChannels(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  if (Capacitor.getPlatform() !== 'android') return;

  if (!channelsReadyPromise) {
    channelsReadyPromise = Promise.all(
      (Object.values(SOUND_PROFILES) as SoundProfileSpec[]).map((spec) =>
        LocalNotifications.createChannel({
          id: spec.channelId,
          name: spec.channelName,
          description: spec.channelDescription,
          importance: 4,
          visibility: 1,
          vibration: true,
          sound: spec.rawSoundName,
        })
      )
    )
      .then(() => undefined)
      .catch(() => {
        channelsReadyPromise = null;
      });
  }
  await channelsReadyPromise;
}

export function getPushPermissionState(): PushPermissionState {
  if (Capacitor.isNativePlatform()) {
    return 'default';
  }
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

export async function syncPushPermissionState(): Promise<PushPermissionState> {
  if (Capacitor.isNativePlatform()) {
    try {
      const status = await LocalNotifications.checkPermissions();
      return mapCapacitorDisplayPermission(status.display);
    } catch {
      return 'default';
    }
  }
  return getPushPermissionState();
}

export function registerNotificationServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (Capacitor.isNativePlatform()) {
    return Promise.resolve(null);
  }
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return Promise.resolve(null);
  }
  if (!swRegistrationPromise) {
    swRegistrationPromise = navigator.serviceWorker
      .register('/sw.js', { scope: '/' })
      .then(async (reg) => {
        try {
          await navigator.serviceWorker.ready;
        } catch {
          // Ignore ready wait errors
        }
        return reg;
      })
      .catch(() => null);
  }
  return swRegistrationPromise;
}

export async function requestPushPermission(): Promise<PushPermissionState> {
  if (Capacitor.isNativePlatform()) {
    try {
      const status = await LocalNotifications.requestPermissions();
      const mapped = mapCapacitorDisplayPermission(status.display);
      if (mapped === 'granted') {
        await ensureNativeChannels();
      }
      return mapped;
    } catch {
      return 'denied';
    }
  }

  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  await registerNotificationServiceWorker();
  if (Notification.permission === 'granted') {
    return 'granted';
  }
  try {
    return await Notification.requestPermission();
  } catch {
    return Notification.permission;
  }
}

function getNativeReminderCopy(
  id: ReminderSchedule['id'],
  language: Language = 'en'
): {
  title: string;
  body: string;
} {
  const t = getTranslations(language);
  return t.nativeNotifications[id];
}

export function getSoundTypeForReminder(id: ReminderSchedule['id']): NativeChannelSoundType {
  return id === 'evening' ? 'urgent_warning' : 'quest_reminder';
}

export async function syncNativeDailyReminders(
  reminders: ReminderSchedule[],
  language: Language = 'en'
): Promise<boolean> {
  if (!Capacitor.isNativePlatform()) return false;

  try {
    const status = await LocalNotifications.checkPermissions();
    if (status.display !== 'granted') return false;

    await ensureNativeChannels();

    await LocalNotifications.cancel({
      notifications: ALL_REMINDER_IDS,
    });

    const toSchedule = reminders
      .filter((r) => r.enabled)
      .map((reminder) => {
        const [hourStr, minuteStr] = reminder.time.split(':');
        const hour = Number(hourStr);
        const minute = Number(minuteStr);
        if (!Number.isFinite(hour) || !Number.isFinite(minute)) return null;

        const copy = getNativeReminderCopy(reminder.id, language);
        const soundType = getSoundTypeForReminder(reminder.id);
        const spec = SOUND_PROFILES[soundType];

        return {
          id: REMINDER_NOTIFICATION_IDS[reminder.id],
          title: copy.title,
          body: copy.body,
          channelId: spec.channelId,
          sound: spec.rawSoundName,
          foreground: true,
          schedule: {
            on: {
              hour,
              minute,
            },
            allowWhileIdle: true,
          },
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);

    if (toSchedule.length > 0) {
      await LocalNotifications.schedule({
        notifications: toSchedule,
      });
    }
    return true;
  } catch {
    return false;
  }
}

export async function scheduleNativeTestNotification(options: {
  title: string;
  body: string;
  delayMs?: number;
  soundType?: SystemSoundType;
}): Promise<boolean> {
  if (!Capacitor.isNativePlatform()) return false;

  try {
    const status = await LocalNotifications.checkPermissions();
    if (status.display !== 'granted') return false;

    await ensureNativeChannels();
    await LocalNotifications.cancel({
      notifications: [{ id: TEST_NOTIFICATION_ID }],
    }).catch(() => {});

    const fireAt = new Date(Date.now() + (options.delayMs ?? 3500));
    const channelKey = mapToNativeChannel(options.soundType ?? 'quest_reminder');
    const spec = SOUND_PROFILES[channelKey];

    await LocalNotifications.schedule({
      notifications: [
        {
          id: TEST_NOTIFICATION_ID,
          title: options.title,
          body: options.body,
          channelId: spec.channelId,
          sound: spec.rawSoundName,
          foreground: true,
          schedule: {
            at: fireAt,
            allowWhileIdle: true,
          },
        },
      ],
    });
    return true;
  } catch {
    return false;
  }
}

export async function dispatchPushNotification(options: {
  title: string;
  body: string;
  tag?: string;
  urgent?: boolean;
  soundType?: SystemSoundType;
}): Promise<boolean> {
  const soundType: SystemSoundType =
    options.soundType ?? (options.urgent ? 'urgent_warning' : 'quest_reminder');

  if (Capacitor.isNativePlatform()) {
    return scheduleNativeTestNotification({
      title: options.title,
      body: options.body,
      delayMs: 350,
      soundType,
    });
  }

  if (typeof window === 'undefined' || !('Notification' in window)) {
    return false;
  }
  if (Notification.permission !== 'granted') {
    return false;
  }

  const reg = await registerNotificationServiceWorker();
  const channelKey = mapToNativeChannel(soundType);
  const vibrate = SOUND_PROFILES[channelKey].vibratePattern;

  if (reg && typeof reg.showNotification === 'function') {
    try {
      await reg.showNotification(options.title, {
        body: options.body,
        icon: '/pwa-192x192.png',
        badge: '/pwa-192x192.png',
        tag: options.tag || 'system-quest-alert',
        renotify: true,
        requireInteraction: Boolean(options.urgent),
        vibrate,
        data: { url: '/' },
      } as NotificationOptions);
      return true;
    } catch {
      // Fall through to standard Notification constructor
    }
  }

  try {
    new Notification(options.title, {
      body: options.body,
      icon: '/pwa-192x192.png',
      tag: options.tag || 'system-quest-alert',
    });
    return true;
  } catch {
    return false;
  }
}

export async function scheduleNativeRestNotification(options: {
  fireAtMs: number;
  title: string;
  body: string;
}): Promise<boolean> {
  if (!Capacitor.isNativePlatform()) return false;

  try {
    const status = await LocalNotifications.checkPermissions();
    if (status.display !== 'granted') return false;

    await ensureNativeChannels();
    await LocalNotifications.cancel({
      notifications: [{ id: REST_TIMER_NOTIFICATION_ID }],
    }).catch(() => {});

    const fireAt = new Date(Math.max(Date.now() + 250, options.fireAtMs));
    const spec = SOUND_PROFILES.rest_done;

    await LocalNotifications.schedule({
      notifications: [
        {
          id: REST_TIMER_NOTIFICATION_ID,
          title: options.title,
          body: options.body,
          channelId: spec.channelId,
          sound: spec.rawSoundName,
          foreground: true,
          schedule: {
            at: fireAt,
            allowWhileIdle: true,
          },
        },
      ],
    });
    return true;
  } catch {
    return false;
  }
}

export async function cancelNativeRestNotification(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  try {
    await LocalNotifications.cancel({
      notifications: [{ id: REST_TIMER_NOTIFICATION_ID }],
    });
  } catch {
    // Ignore cancel errors
  }
}

export async function scheduleNativeSuddenQuestNotification(options: {
  fireAtMs: number;
  title: string;
  body: string;
}): Promise<boolean> {
  if (!Capacitor.isNativePlatform()) return false;

  try {
    const status = await LocalNotifications.checkPermissions();
    if (status.display !== 'granted') return false;

    await ensureNativeChannels();
    await LocalNotifications.cancel({
      notifications: [{ id: SUDDEN_QUEST_NOTIFICATION_ID }],
    }).catch(() => {});

    const fireAt = new Date(Math.max(Date.now() + 250, options.fireAtMs));
    const spec = SOUND_PROFILES.sudden_quest;

    await LocalNotifications.schedule({
      notifications: [
        {
          id: SUDDEN_QUEST_NOTIFICATION_ID,
          title: options.title,
          body: options.body,
          channelId: spec.channelId,
          sound: spec.rawSoundName,
          foreground: true,
          extra: { type: 'sudden_quest' },
          schedule: {
            at: fireAt,
            allowWhileIdle: true,
          },
        },
      ],
    });
    return true;
  } catch {
    return false;
  }
}

export async function cancelNativeSuddenQuestNotification(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  try {
    await LocalNotifications.cancel({
      notifications: [{ id: SUDDEN_QUEST_NOTIFICATION_ID }],
    });
  } catch {
    // Ignore cancel errors
  }
}

export function playSystemSound(
  soundType: SystemSoundType,
  options?: { vibrate?: boolean }
): void {
  const shouldVibrate =
    options?.vibrate ??
    (soundType === 'urgent_warning' ||
      soundType === 'rest_done' ||
      soundType === 'sudden_quest' ||
      soundType === 'secret_quest' ||
      soundType === 'level_up');

  if (shouldVibrate) {
    if (soundType === 'secret_quest') {
      void triggerGoalDoubleHaptic();
    } else {
      const duration =
        soundType === 'sudden_quest' || soundType === 'urgent_warning' ? 240 : 170;
      void triggerVibration(duration);
    }
  }

  scheduleSynthesizedCue(soundType);
}

export function playRestCompleteChime(): void {
  playSystemSound('rest_done', { vibrate: true });
}
