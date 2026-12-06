import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Language, ReminderSchedule } from '@/src/types/system';
import { getTranslations } from '@/src/i18n/translations';

export type PushPermissionState = NotificationPermission | 'unsupported';

const NATIVE_CHANNEL_ID = 'system-alerts';

export const REMINDER_NOTIFICATION_IDS: Record<ReminderSchedule['id'], number> = {
  morning: 1,
  midday: 2,
  evening: 3,
};

const REST_TIMER_NOTIFICATION_ID = 98;
const TEST_NOTIFICATION_ID = 99;
const ALL_REMINDER_IDS = [
  { id: REMINDER_NOTIFICATION_IDS.morning },
  { id: REMINDER_NOTIFICATION_IDS.midday },
  { id: REMINDER_NOTIFICATION_IDS.evening },
];

let swRegistrationPromise: Promise<ServiceWorkerRegistration | null> | null = null;
let channelReadyPromise: Promise<void> | null = null;

export function isNativeNotificationPlatform(): boolean {
  return Capacitor.isNativePlatform();
}

function mapCapacitorDisplayPermission(display: string): PushPermissionState {
  if (display === 'granted') return 'granted';
  if (display === 'denied') return 'denied';
  return 'default';
}

async function ensureNativeChannel(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  if (Capacitor.getPlatform() !== 'android') return;

  if (!channelReadyPromise) {
    channelReadyPromise = LocalNotifications.createChannel({
      id: NATIVE_CHANNEL_ID,
      name: 'System Quest Alerts',
      description: 'Daily quest briefings, midday check-ins, and expiration warnings.',
      importance: 4,
      visibility: 1,
      vibration: true,
    }).catch(() => {
      channelReadyPromise = null;
    });
  }
  await channelReadyPromise;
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
        await ensureNativeChannel();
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

export async function syncNativeDailyReminders(
  reminders: ReminderSchedule[],
  language: Language = 'en'
): Promise<boolean> {
  if (!Capacitor.isNativePlatform()) return false;

  try {
    const status = await LocalNotifications.checkPermissions();
    if (status.display !== 'granted') return false;

    await ensureNativeChannel();

    // Cancel existing reminder IDs before rescheduling to avoid duplicate alarms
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
        return {
          id: REMINDER_NOTIFICATION_IDS[reminder.id],
          title: copy.title,
          body: copy.body,
          channelId: NATIVE_CHANNEL_ID,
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
}): Promise<boolean> {
  if (!Capacitor.isNativePlatform()) return false;

  try {
    const status = await LocalNotifications.checkPermissions();
    if (status.display !== 'granted') return false;

    await ensureNativeChannel();
    await LocalNotifications.cancel({
      notifications: [{ id: TEST_NOTIFICATION_ID }],
    }).catch(() => {});

    const fireAt = new Date(Date.now() + (options.delayMs ?? 3500));

    await LocalNotifications.schedule({
      notifications: [
        {
          id: TEST_NOTIFICATION_ID,
          title: options.title,
          body: options.body,
          channelId: NATIVE_CHANNEL_ID,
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
}): Promise<boolean> {
  if (Capacitor.isNativePlatform()) {
    return scheduleNativeTestNotification({
      title: options.title,
      body: options.body,
      delayMs: 500,
    });
  }

  if (typeof window === 'undefined' || !('Notification' in window)) {
    return false;
  }
  if (Notification.permission !== 'granted') {
    return false;
  }

  const reg = await registerNotificationServiceWorker();

  if (reg && typeof reg.showNotification === 'function') {
    try {
      await reg.showNotification(options.title, {
        body: options.body,
        icon: '/pwa-192x192.png',
        badge: '/pwa-192x192.png',
        tag: options.tag || 'system-quest-alert',
        renotify: true,
        requireInteraction: Boolean(options.urgent),
        vibrate: options.urgent ? [180, 80, 180] : [100, 50, 100],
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

    await ensureNativeChannel();
    await LocalNotifications.cancel({
      notifications: [{ id: REST_TIMER_NOTIFICATION_ID }],
    }).catch(() => {});

    const fireAt = new Date(Math.max(Date.now() + 250, options.fireAtMs));

    await LocalNotifications.schedule({
      notifications: [
        {
          id: REST_TIMER_NOTIFICATION_ID,
          title: options.title,
          body: options.body,
          channelId: NATIVE_CHANNEL_ID,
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

export function playRestCompleteChime(): void {
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    navigator.vibrate([140, 70, 140]);
  }
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const playTone = (freq: number, startOffset: number, duration: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + startOffset);
      gain.gain.setValueAtTime(0.001, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(0.14, now + startOffset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + startOffset + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + duration);
    };

    playTone(587.33, 0, 0.18); // D5
    playTone(880.0, 0.14, 0.28); // A5

    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 600);
  } catch {
    // Ignore audio context autoplay/suspension restrictions
  }
}

