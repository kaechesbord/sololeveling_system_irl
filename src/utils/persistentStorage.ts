import { Capacitor, registerPlugin } from '@capacitor/core';
import { SystemState } from '@/src/types/system';

export const SYSTEM_STORAGE_KEY = 'arise_system_state_v2';
export const NOTIFIED_STORAGE_KEY = 'arise_notified_reminders_v1';

interface SystemStoragePlugin {
  getItem(options: { key: string }): Promise<{ value: string | null }>;
  setItem(options: { key: string; value: string }): Promise<{ ok: boolean }>;
  removeItem(options: { key: string }): Promise<{ ok: boolean }>;
  exportBackupFile(options: { fileName: string; content: string }): Promise<{ ok: boolean }>;
}

const SystemStorage = registerPlugin<SystemStoragePlugin>('SystemStorage');

export async function exportNativeBackupFile(
  fileName: string,
  content: string
): Promise<boolean> {
  if (!Capacitor.isNativePlatform()) return false;
  try {
    const res = await SystemStorage.exportBackupFile({ fileName, content });
    return Boolean(res?.ok);
  } catch {
    return false;
  }
}

function parseSystemState(raw: string | null): SystemState | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as SystemState;
    if (!parsed?.profile || !parsed?.dailyQuest?.slots) return null;
    return parsed;
  } catch {
    return null;
  }
}

function getDailyProgressSum(state: SystemState): number {
  return Object.values(state.dailyQuest.slots).reduce(
    (sum, slot) => sum + (slot?.completedValue ?? 0),
    0
  );
}

function pickBestStateRaw(localRaw: string | null, nativeRaw: string | null): string | null {
  const localState = parseSystemState(localRaw);
  const nativeState = parseSystemState(nativeRaw);

  if (localState && !nativeState) return localRaw;
  if (nativeState && !localState) return nativeRaw;
  if (!localState || !nativeState) return nativeRaw ?? localRaw ?? null;

  // Prefer explicit monotonic timestamp if both snapshots record one
  const localSavedAt = localState.lastSavedAt ?? 0;
  const nativeSavedAt = nativeState.lastSavedAt ?? 0;
  if (localSavedAt > 0 && nativeSavedAt > 0 && localSavedAt !== nativeSavedAt) {
    return nativeSavedAt > localSavedAt ? nativeRaw : localRaw;
  }

  // Fallback comparison for legacy snapshots without lastSavedAt
  if (nativeState.profile.totalXpEarned !== localState.profile.totalXpEarned) {
    return nativeState.profile.totalXpEarned > localState.profile.totalXpEarned
      ? nativeRaw
      : localRaw;
  }
  if (nativeState.profile.highscores.questsCleared !== localState.profile.highscores.questsCleared) {
    return nativeState.profile.highscores.questsCleared > localState.profile.highscores.questsCleared
      ? nativeRaw
      : localRaw;
  }
  if (nativeState.dailyQuest.dateKey !== localState.dailyQuest.dateKey) {
    return nativeState.dailyQuest.dateKey > localState.dailyQuest.dateKey
      ? nativeRaw
      : localRaw;
  }
  if (nativeSavedAt !== localSavedAt) {
    return nativeSavedAt > localSavedAt ? nativeRaw : localRaw;
  }

  return getDailyProgressSum(nativeState) >= getDailyProgressSum(localState)
    ? nativeRaw
    : localRaw;
}

export function savePersistentItem(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Ignore localStorage quota errors
  }

  if (Capacitor.isNativePlatform()) {
    SystemStorage.setItem({ key, value }).catch(() => {
      // Ignore native bridge write errors gracefully
    });
  }
}

export async function hydratePersistentStorage(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;

  try {
    let localStateRaw: string | null = null;
    try {
      localStateRaw = localStorage.getItem(SYSTEM_STORAGE_KEY);
    } catch {
      localStateRaw = null;
    }

    const nativeStateRes = await SystemStorage.getItem({ key: SYSTEM_STORAGE_KEY }).catch(() => ({
      value: null,
    }));
    const nativeStateRaw = nativeStateRes?.value ?? null;
    const winningStateRaw = pickBestStateRaw(localStateRaw, nativeStateRaw);

    if (winningStateRaw) {
      if (winningStateRaw !== localStateRaw) {
        try {
          localStorage.setItem(SYSTEM_STORAGE_KEY, winningStateRaw);
        } catch {
          // Ignore
        }
      }
      if (winningStateRaw !== nativeStateRaw) {
        await SystemStorage.setItem({
          key: SYSTEM_STORAGE_KEY,
          value: winningStateRaw,
        }).catch(() => {});
      }
    }

    // Also mirror reminder deduplication map
    let localNotifiedRaw: string | null = null;
    try {
      localNotifiedRaw = localStorage.getItem(NOTIFIED_STORAGE_KEY);
    } catch {
      localNotifiedRaw = null;
    }
    const nativeNotifiedRes = await SystemStorage.getItem({ key: NOTIFIED_STORAGE_KEY }).catch(
      () => ({ value: null })
    );
    const nativeNotifiedRaw = nativeNotifiedRes?.value ?? null;

    if (nativeNotifiedRaw && !localNotifiedRaw) {
      try {
        localStorage.setItem(NOTIFIED_STORAGE_KEY, nativeNotifiedRaw);
      } catch {
        // Ignore
      }
    } else if (localNotifiedRaw && !nativeNotifiedRaw) {
      await SystemStorage.setItem({
        key: NOTIFIED_STORAGE_KEY,
        value: localNotifiedRaw,
      }).catch(() => {});
    }
  } catch {
    // Never block app boot if native storage hydration fails
  }
}
