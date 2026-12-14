import { useCallback, useEffect, useRef, useState } from 'react';
import { playSystemSound, unlockSystemAudio } from '@/src/utils/notifications';
import { triggerGoalDoubleHaptic, triggerMilestoneHaptic } from '@/src/utils/haptics';

export type PocketMotionState = 'tracking' | 'resting';

export interface CardioSessionSummary {
  totalCount: number;
  dailyCompleted: number;
  targetValue: number;
  activeSeconds: number;
  restSeconds: number;
  restPauses: number;
  avgPace: number;
  estimatedKm?: number;
}

interface WakeLockSentinelLike {
  released?: boolean;
  release: () => Promise<void>;
}

interface UsePocketCardioEngineOptions {
  isActive: boolean;
  disabled?: boolean;
  completedValue: number;
  targetValue: number;
  computeEstimatedKm?: (count: number) => number;
}

const AUTO_REST_INACTIVITY_MS = 4500;

function computeQuartile(completed: number, target: number): 0 | 25 | 50 | 75 | 100 {
  const safeTarget = Math.max(1, target);
  const pct = (completed / safeTarget) * 100;
  if (pct >= 100) return 100;
  if (pct >= 75) return 75;
  if (pct >= 50) return 50;
  if (pct >= 25) return 25;
  return 0;
}

export function usePocketCardioEngine({
  isActive,
  disabled = false,
  completedValue,
  targetValue,
  computeEstimatedKm,
}: UsePocketCardioEngineOptions) {
  const [wakeLockActive, setWakeLockActive] = useState(false);
  const [pocketState, setPocketState] = useState<PocketMotionState>('tracking');
  const [summary, setSummary] = useState<CardioSessionSummary | null>(null);

  const completedRef = useRef<number>(completedValue);
  const targetRef = useRef<number>(targetValue);
  targetRef.current = Math.max(1, targetValue);

  // Sync ref upward/downward when React renders new prop value, clearing milestones if progress lowered
  const firedMilestonesRef = useRef<Set<25 | 50 | 75 | 100>>(new Set());
  useEffect(() => {
    completedRef.current = completedValue;
    const pct = (completedValue / Math.max(1, targetValue)) * 100;
    ([25, 50, 75, 100] as const).forEach((m) => {
      if (pct < m) {
        firedMilestonesRef.current.delete(m);
      }
    });
  }, [completedValue, targetValue]);

  const reachedQuartile = computeQuartile(completedValue, targetValue);

  const wakeLockRef = useRef<WakeLockSentinelLike | null>(null);
  const pocketStateRef = useRef<PocketMotionState>('tracking');
  const sessionCountRef = useRef<number>(0);
  const activeMsRef = useRef<number>(0);
  const restMsRef = useRef<number>(0);
  const restPausesRef = useRef<number>(0);
  const stateSinceMsRef = useRef<number>(Date.now());
  const lastMotionMsRef = useRef<number>(Date.now());

  // Screen Wake Lock lifecycle (keeps WebView & motion sensors awake in pocket)
  useEffect(() => {
    if (!isActive || disabled) {
      setWakeLockActive(false);
      if (wakeLockRef.current) {
        wakeLockRef.current.release().catch(() => {});
        wakeLockRef.current = null;
      }
      return;
    }

    let cancelled = false;
    const acquireWakeLock = async () => {
      if (cancelled || typeof navigator === 'undefined') return;
      const nav = navigator as Navigator & {
        wakeLock?: { request: (type: 'screen') => Promise<WakeLockSentinelLike> };
      };
      if (!nav.wakeLock) return;
      if (wakeLockRef.current && !wakeLockRef.current.released) {
        setWakeLockActive(true);
        return;
      }
      try {
        const sentinel = await nav.wakeLock.request('screen');
        if (cancelled) {
          sentinel.release().catch(() => {});
          return;
        }
        wakeLockRef.current = sentinel;
        setWakeLockActive(true);
      } catch {
        if (!cancelled) setWakeLockActive(false);
      }
    };

    void acquireWakeLock();

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        void acquireWakeLock();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', handleVisibility);
      setWakeLockActive(false);
      if (wakeLockRef.current) {
        wakeLockRef.current.release().catch(() => {});
        wakeLockRef.current = null;
      }
    };
  }, [isActive, disabled]);

  // Background inactivity monitor: switches to auto-resting when movement pauses
  useEffect(() => {
    if (!isActive || disabled) return;

    const timer = window.setInterval(() => {
      const now = Date.now();
      if (
        pocketStateRef.current === 'tracking' &&
        now - lastMotionMsRef.current >= AUTO_REST_INACTIVITY_MS
      ) {
        const activeSegmentEnd = Math.max(stateSinceMsRef.current, lastMotionMsRef.current);
        activeMsRef.current += Math.max(0, activeSegmentEnd - stateSinceMsRef.current);
        stateSinceMsRef.current = activeSegmentEnd;
        pocketStateRef.current = 'resting';
        restPausesRef.current += 1;
        setPocketState('resting');
        playSystemSound('pocket_rest', { vibrate: false });
      }
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isActive, disabled]);

  const beginSession = useCallback(() => {
    void unlockSystemAudio();
    const now = Date.now();
    sessionCountRef.current = 0;
    activeMsRef.current = 0;
    restMsRef.current = 0;
    restPausesRef.current = 0;
    stateSinceMsRef.current = now;
    lastMotionMsRef.current = now;
    pocketStateRef.current = 'tracking';
    setPocketState('tracking');
    setSummary(null);
  }, []);

  const notifyCountAdded = useCallback((addedCount: number) => {
    if (addedCount <= 0) return;

    const now = Date.now();
    sessionCountRef.current += addedCount;
    lastMotionMsRef.current = now;

    if (pocketStateRef.current === 'resting') {
      restMsRef.current += Math.max(0, now - stateSinceMsRef.current);
      stateSinceMsRef.current = now;
      pocketStateRef.current = 'tracking';
      setPocketState('tracking');
      playSystemSound('pocket_resume', { vibrate: false });
    }

    const prev = completedRef.current;
    const next = prev + addedCount;
    completedRef.current = next;

    const safeTarget = Math.max(1, targetRef.current);
    const nextPct = (next / safeTarget) * 100;

    if (nextPct >= 100 && !firedMilestonesRef.current.has(100)) {
      firedMilestonesRef.current.add(25);
      firedMilestonesRef.current.add(50);
      firedMilestonesRef.current.add(75);
      firedMilestonesRef.current.add(100);
      void triggerGoalDoubleHaptic();
      playSystemSound('pocket_goal', { vibrate: false });
      return;
    }

    const quartiles = [25, 50, 75] as const;
    let newlyCrossed: 25 | 50 | 75 | null = null;
    for (const q of quartiles) {
      if (nextPct >= q && !firedMilestonesRef.current.has(q)) {
        firedMilestonesRef.current.add(q);
        newlyCrossed = q;
      }
    }

    if (newlyCrossed !== null) {
      void triggerMilestoneHaptic();
      playSystemSound('pocket_milestone', { vibrate: false });
    }
  }, []);

  const finishSession = useCallback((): CardioSessionSummary => {
    const now = Date.now();
    if (pocketStateRef.current === 'resting') {
      restMsRef.current += Math.max(0, now - stateSinceMsRef.current);
    } else {
      activeMsRef.current += Math.max(0, now - stateSinceMsRef.current);
    }
    stateSinceMsRef.current = now;
    pocketStateRef.current = 'tracking';
    setPocketState('tracking');

    const totalCount = sessionCountRef.current;
    const activeSeconds = Math.max(
      totalCount > 0 ? 1 : 0,
      Math.round(activeMsRef.current / 1000)
    );
    const restSeconds = Math.round(restMsRef.current / 1000);
    const avgPace =
      activeSeconds > 0 && totalCount > 0
        ? Math.round((totalCount / activeSeconds) * 60)
        : 0;

    const nextSummary: CardioSessionSummary = {
      totalCount,
      dailyCompleted: completedRef.current,
      targetValue: targetRef.current,
      activeSeconds,
      restSeconds,
      restPauses: restPausesRef.current,
      avgPace,
      ...(computeEstimatedKm ? { estimatedKm: computeEstimatedKm(totalCount) } : {}),
    };

    setSummary(nextSummary);
    return nextSummary;
  }, [computeEstimatedKm]);

  const clearSummary = useCallback(() => {
    setSummary(null);
  }, []);

  return {
    wakeLockActive,
    pocketState,
    reachedQuartile,
    summary,
    beginSession,
    notifyCountAdded,
    finishSession,
    clearSummary,
  };
}
