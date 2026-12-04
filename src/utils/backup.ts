import { Capacitor } from '@capacitor/core';
import { SystemState } from '@/src/types/system';
import { getLocalDateKey } from '@/src/utils/systemMath';
import { exportNativeBackupFile } from '@/src/utils/persistentStorage';

export interface SystemBackupEnvelope {
  format: 'solo-system-backup';
  schemaVersion: 1;
  appVersion: string;
  exportDate: string;
  checksum: string;
  payload: SystemState;
}

export interface BackupPreviewInfo {
  name: string;
  level: number;
  currentStreak: number;
  gold: number;
  exportDate: string;
}

export type ParseBackupResult =
  | {
      ok: true;
      state: SystemState;
      preview: BackupPreviewInfo;
    }
  | {
      ok: false;
      errorCode: 'invalid' | 'corrupted';
    };

const BACKUP_PREFIX = 'SOLO1:';
const APP_VERSION = '1.0.0';

function computePayloadChecksum(payload: SystemState): string {
  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);

  // Dual 32-bit FNV-1a salted digest (16 hex chars) for fast integrity verification
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < bytes.length; i++) {
    const b = bytes[i];
    h1 ^= b;
    h1 = Math.imul(h1, 0x01000193) >>> 0;
    h2 ^= (b + i) & 0xff;
    h2 = Math.imul(h2, 0x85ebca6b) >>> 0;
  }
  return `${h1.toString(16).padStart(8, '0')}${h2.toString(16).padStart(8, '0')}`;
}

function utf8ToBase64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary);
}

function base64ToUtf8(b64: string): string {
  const clean = b64.replace(/\s+/g, '');
  const binary = atob(clean);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function createBackupEnvelope(state: SystemState): SystemBackupEnvelope {
  const cleanPayload: SystemState = {
    ...state,
    lastSavedAt: Date.now(),
  };
  return {
    format: 'solo-system-backup',
    schemaVersion: 1,
    appVersion: APP_VERSION,
    exportDate: new Date().toISOString(),
    checksum: computePayloadChecksum(cleanPayload),
    payload: cleanPayload,
  };
}

export function exportBackupJsonString(state: SystemState): string {
  return JSON.stringify(createBackupEnvelope(state), null, 2);
}

export function encodeBackupCode(state: SystemState): string {
  const compactJson = JSON.stringify(createBackupEnvelope(state));
  return `${BACKUP_PREFIX}${utf8ToBase64(compactJson)}`;
}

export async function downloadBackupJsonFile(state: SystemState): Promise<boolean> {
  const dateKey = getLocalDateKey();
  const fileName = `solo-system-backup-${dateKey}.json`;
  const content = exportBackupJsonString(state);

  if (Capacitor.isNativePlatform()) {
    const shared = await exportNativeBackupFile(fileName, content);
    if (shared) return true;
  }

  try {
    const blob = new Blob([content], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    window.setTimeout(() => {
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }, 500);
    return true;
  } catch {
    return false;
  }
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to legacy execCommand copy
    }
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

function isValidPayloadStructure(payload: unknown): payload is SystemState {
  if (!payload || typeof payload !== 'object') return false;
  const candidate = payload as Partial<SystemState>;
  if (!candidate.profile || typeof candidate.profile !== 'object') return false;
  if (!candidate.dailyQuest || typeof candidate.dailyQuest !== 'object') return false;
  if (!candidate.dailyQuest.slots || typeof candidate.dailyQuest.slots !== 'object') return false;

  const { profile } = candidate;
  if (typeof profile.level !== 'number' || !Number.isFinite(profile.level) || profile.level < 1) {
    return false;
  }
  if (
    typeof profile.currentStreak !== 'number' ||
    !Number.isFinite(profile.currentStreak) ||
    profile.currentStreak < 0
  ) {
    return false;
  }
  if (!profile.stats || typeof profile.stats !== 'object') {
    return false;
  }

  const requiredSlots = ['push', 'pull_posterior', 'legs_core', 'cardio_run'] as const;
  for (const key of requiredSlots) {
    const slot = candidate.dailyQuest.slots[key];
    if (!slot || typeof slot.variantId !== 'string' || typeof slot.targetValue !== 'number') {
      return false;
    }
  }
  return true;
}

export function parseBackupInput(rawInput: string): ParseBackupResult {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { ok: false, errorCode: 'invalid' };
  }

  let jsonText = trimmed;
  if (!trimmed.startsWith('{')) {
    try {
      const encoded = trimmed.startsWith(BACKUP_PREFIX)
        ? trimmed.slice(BACKUP_PREFIX.length)
        : trimmed;
      jsonText = base64ToUtf8(encoded);
    } catch {
      return { ok: false, errorCode: 'invalid' };
    }
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    return { ok: false, errorCode: 'invalid' };
  }

  if (!parsed || typeof parsed !== 'object') {
    return { ok: false, errorCode: 'invalid' };
  }

  const env = parsed as Partial<SystemBackupEnvelope>;
  if (env.format !== 'solo-system-backup' || !env.payload) {
    return { ok: false, errorCode: 'invalid' };
  }

  if (!isValidPayloadStructure(env.payload)) {
    return { ok: false, errorCode: 'corrupted' };
  }

  const expectedChecksum = computePayloadChecksum(env.payload);
  if (typeof env.checksum !== 'string' || env.checksum !== expectedChecksum) {
    return { ok: false, errorCode: 'corrupted' };
  }

  return {
    ok: true,
    state: env.payload,
    preview: {
      name: env.payload.profile.name || 'Player 01',
      level: env.payload.profile.level,
      currentStreak: env.payload.profile.currentStreak,
      gold: env.payload.profile.gold ?? 0,
      exportDate: env.exportDate ?? new Date().toISOString(),
    },
  };
}
