import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle } from '@capacitor/haptics';

function fallbackNavigatorVibrate(pattern: number | number[]): void {
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(pattern);
    } catch {
      // Ignore browser vibrate restrictions
    }
  }
}

export async function triggerVibration(durationMs = 180): Promise<void> {
  if (Capacitor.isNativePlatform()) {
    try {
      await Haptics.vibrate({ duration: durationMs });
      return;
    } catch {
      try {
        await Haptics.impact({ style: ImpactStyle.Heavy });
        return;
      } catch {
        // Fall through to navigator.vibrate fallback
      }
    }
  }
  fallbackNavigatorVibrate(durationMs);
}

export async function triggerMilestoneHaptic(): Promise<void> {
  if (Capacitor.isNativePlatform()) {
    try {
      await Haptics.vibrate({ duration: 200 });
      return;
    } catch {
      try {
        await Haptics.impact({ style: ImpactStyle.Medium });
        return;
      } catch {
        // Fall through to web fallback
      }
    }
  }
  fallbackNavigatorVibrate(200);
}

export async function triggerGoalDoubleHaptic(): Promise<void> {
  if (Capacitor.isNativePlatform()) {
    try {
      await Haptics.vibrate({ duration: 260 });
      window.setTimeout(() => {
        Haptics.vibrate({ duration: 360 }).catch(() => {
          fallbackNavigatorVibrate(360);
        });
      }, 360);
      return;
    } catch {
      // Fall through to pattern fallback
    }
  }
  fallbackNavigatorVibrate([260, 110, 360]);
}

export function triggerTapHaptic(): void {
  if (Capacitor.isNativePlatform()) {
    Haptics.impact({ style: ImpactStyle.Light }).catch(() => {
      fallbackNavigatorVibrate(16);
    });
    return;
  }
  fallbackNavigatorVibrate(16);
}
