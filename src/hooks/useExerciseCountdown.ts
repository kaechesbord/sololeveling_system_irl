import { useCallback, useEffect, useRef, useState } from 'react';
import { playSystemSound, unlockSystemAudio } from '@/src/utils/notifications';
import { triggerGoalDoubleHaptic, triggerTapHaptic } from '@/src/utils/haptics';

export type CountdownPhase = 'idle' | 'prep' | 'running' | 'paused' | 'completed';

interface WakeLockSentinelLike {
  released?: boolean;
  release: () => Promise<void>;
}

interface PersistedCountdownSnapshot {
  phase: CountdownPhase;
  endTime: number | null;
  totalSeconds: number;
  pausedRemainingSeconds: number;
  prepEnabled: boolean;
}

interface UseExerciseCountdownOptions {
  storageKey: string;
  durationSeconds: number;
  defaultPrepEnabled?: boolean;
  prepSeconds?: number;
  disabled?: boolean;
  onComplete: (completedDurationSeconds: number) => void;
}

const STORAGE_PREFIX = 'solo_system_ex_timer_v1:';

function loadSnapshot(
  storageKey: string,
  durationSeconds: number,
  defaultPrepEnabled: boolean
): PersistedCountdownSnapshot {
  const safeDuration = Math.max(1, Math.round(durationSeconds));
  const fallback: PersistedCountdownSnapshot = {
    phase: 'idle',
    endTime: null,
    totalSeconds: safeDuration,
    pausedRemainingSeconds: safeDuration,
    prepEnabled: defaultPrepEnabled,
  };

  if (typeof window === 'undefined') return fallback;

  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${storageKey}`);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PersistedCountdownSnapshot>;

    const phase: CountdownPhase =
      parsed.phase === 'prep' ||
      parsed.phase === 'running' ||
      parsed.phase === 'paused' ||
      parsed.phase === 'completed'
        ? parsed.phase
        : 'idle';
    const endTime = typeof parsed.endTime === 'number' ? parsed.endTime : null;
    const totalSeconds =
      typeof parsed.totalSeconds === 'number' && parsed.totalSeconds > 0
        ? parsed.totalSeconds
        : safeDuration;
    const pausedRemainingSeconds =
      typeof parsed.pausedRemainingSeconds === 'number' &&
      parsed.pausedRemainingSeconds >= 0
        ? parsed.pausedRemainingSeconds
        : totalSeconds;
    const prepEnabled =
      typeof parsed.prepEnabled === 'boolean' ? parsed.prepEnabled : defaultPrepEnabled;

    // Discard abandoned timers older than 4 hours
    if (
      (phase === 'running' || phase === 'prep') &&
      endTime !== null &&
      Date.now() - endTime > 4 * 60 * 60 * 1000
    ) {
      return { ...fallback, prepEnabled };
    }

    return {
      phase,
      endTime,
      totalSeconds,
      pausedRemainingSeconds,
      prepEnabled,
    };
  } catch {
    return fallback;
  }
}

function saveSnapshot(storageKey: string, snapshot: PersistedCountdownSnapshot): void {
  if (typeof window === 'undefined') return;
  try {
    if (snapshot.phase === 'idle') {
      localStorage.removeItem(`${STORAGE_PREFIX}${storageKey}`);
    } else {
      localStorage.setItem(`${STORAGE_PREFIX}${storageKey}`, JSON.stringify(snapshot));
    }
  } catch {
    // Ignore storage errors
  }
}

export function useExerciseCountdown({
  storageKey,
  durationSeconds,
  defaultPrepEnabled = true,
  prepSeconds = 5,
  disabled = false,
  onComplete,
}: UseExerciseCountdownOptions) {
  const safeDuration = Math.max(1, Math.round(durationSeconds));
  const [initial] = useState<PersistedCountdownSnapshot>(() =>
    loadSnapshot(storageKey, safeDuration, defaultPrepEnabled)
  );

  const [phase, setPhase] = useState<CountdownPhase>(initial.phase);
  const [prepEnabled, setPrepEnabled] = useState<boolean>(initial.prepEnabled);
  const [totalSeconds, setTotalSeconds] = useState<number>(
    initial.phase === 'idle' ? safeDuration : initial.totalSeconds
  );
  const [remainingSeconds, setRemainingSeconds] = useState<number>(() => {
    if (initial.phase === 'running' && initial.endTime !== null) {
      return Math.max(0, Math.ceil((initial.endTime - Date.now()) / 1000));
    }
    if (initial.phase === 'paused') return initial.pausedRemainingSeconds;
    if (initial.phase === 'completed') return 0;
    return safeDuration;
  });
  const [prepRemainingSeconds, setPrepRemainingSeconds] = useState<number>(() => {
    if (initial.phase === 'prep' && initial.endTime !== null) {
      return Math.max(0, Math.ceil((initial.endTime - Date.now()) / 1000));
    }
    return prepSeconds;
  });
  const [wakeLockActive, setWakeLockActive] = useState(false);

  const endTimeRef = useRef<number | null>(initial.endTime);
  const totalSecondsRef = useRef<number>(
    initial.phase === 'idle' ? safeDuration : initial.totalSeconds
  );
  const lastPrepTickRef = useRef<number | null>(null);
  const lastRunTickRef = useRef<number | null>(null);
  const completedFiredRef = useRef<boolean>(initial.phase === 'completed');
  const wakeLockRef = useRef<WakeLockSentinelLike | null>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  // Keep idle duration synced with dynamic target updates (e.g., when target or completed reps change)
  useEffect(() => {
    if (phase === 'idle') {
      totalSecondsRef.current = safeDuration;
      setTotalSeconds(safeDuration);
      setRemainingSeconds(safeDuration);
    }
  }, [phase, safeDuration]);

  // Persist snapshot across tab switches / backgrounding
  useEffect(() => {
    saveSnapshot(storageKey, {
      phase,
      endTime: phase === 'prep' || phase === 'running' ? endTimeRef.current : null,
      totalSeconds: totalSecondsRef.current,
      pausedRemainingSeconds: remainingSeconds,
      prepEnabled,
    });
  }, [phase, prepEnabled, remainingSeconds, storageKey]);

  // Wake Lock lifecycle during active prep or running countdown
  const isWakeLockedPhase = (phase === 'prep' || phase === 'running') && !disabled;
  useEffect(() => {
    if (!isWakeLockedPhase) {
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

    const handleVis = () => {
      if (document.visibilityState === 'visible') {
        void acquireWakeLock();
      }
    };
    document.addEventListener('visibilitychange', handleVis);

    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', handleVis);
      setWakeLockActive(false);
      if (wakeLockRef.current) {
        wakeLockRef.current.release().catch(() => {});
        wakeLockRef.current = null;
      }
    };
  }, [isWakeLockedPhase]);

  const enterRunningPhase = useCallback((runSec: number) => {
    const clamped = Math.max(1, Math.round(runSec));
    const nextEnd = Date.now() + clamped * 1000;
    completedFiredRef.current = false;
    lastRunTickRef.current = null;
    endTimeRef.current = nextEnd;
    setRemainingSeconds(clamped);
    setPhase('running');
  }, []);

  const syncClock = useCallback(() => {
    if (disabled) return;

    if (phase === 'prep' && endTimeRef.current !== null) {
      const diffMs = endTimeRef.current - Date.now();
      if (diffMs <= 0) {
        lastPrepTickRef.current = null;
        playSystemSound('pocket_resume', { vibrate: false });
        triggerTapHaptic();
        enterRunningPhase(totalSecondsRef.current);
        return;
      }
      const nextPrepSec = Math.ceil(diffMs / 1000);
      setPrepRemainingSeconds((prev) => (prev !== nextPrepSec ? nextPrepSec : prev));
      if (nextPrepSec <= 5 && nextPrepSec >= 1 && lastPrepTickRef.current !== nextPrepSec) {
        lastPrepTickRef.current = nextPrepSec;
        playSystemSound('timer_tick', { vibrate: false });
      }
      return;
    }

    if (phase === 'running' && endTimeRef.current !== null) {
      const diffMs = endTimeRef.current - Date.now();
      if (diffMs <= 0) {
        if (completedFiredRef.current) return;
        completedFiredRef.current = true;
        endTimeRef.current = null;
        lastRunTickRef.current = null;
        setRemainingSeconds(0);
        setPhase('completed');
        playSystemSound('quest_complete', { vibrate: false });
        void triggerGoalDoubleHaptic();
        onCompleteRef.current(totalSecondsRef.current);
        return;
      }
      const nextSec = Math.ceil(diffMs / 1000);
      setRemainingSeconds((prev) => (prev !== nextSec ? nextSec : prev));
      if (nextSec <= 5 && nextSec >= 1 && lastRunTickRef.current !== nextSec) {
        lastRunTickRef.current = nextSec;
        playSystemSound('timer_tick', { vibrate: false });
      }
    }
  }, [disabled, enterRunningPhase, phase]);

  useEffect(() => {
    if (phase !== 'prep' && phase !== 'running') return;
    syncClock();

    const intervalId = window.setInterval(syncClock, 250);
    const remainingMs =
      endTimeRef.current !== null ? Math.max(10, endTimeRef.current - Date.now()) : 1000;
    const exactTimeoutId = window.setTimeout(syncClock, remainingMs);

    const handleResume = () => {
      if (document.visibilityState === 'visible') {
        syncClock();
      }
    };
    document.addEventListener('visibilitychange', handleResume);
    window.addEventListener('focus', syncClock);
    window.addEventListener('pageshow', syncClock);

    return () => {
      window.clearInterval(intervalId);
      window.clearTimeout(exactTimeoutId);
      document.removeEventListener('visibilitychange', handleResume);
      window.removeEventListener('focus', syncClock);
      window.removeEventListener('pageshow', syncClock);
    };
  }, [phase, syncClock]);

  const start = useCallback(() => {
    if (disabled) return;
    void unlockSystemAudio();
    triggerTapHaptic();

    const runDur = Math.max(1, safeDuration);
    totalSecondsRef.current = runDur;
    setTotalSeconds(runDur);
    setRemainingSeconds(runDur);
    completedFiredRef.current = false;

    if (prepEnabled) {
      lastPrepTickRef.current = prepSeconds;
      endTimeRef.current = Date.now() + prepSeconds * 1000;
      setPrepRemainingSeconds(prepSeconds);
      setPhase('prep');
      playSystemSound('timer_tick', { vibrate: false });
    } else {
      playSystemSound('pocket_resume', { vibrate: false });
      enterRunningPhase(runDur);
    }
  }, [disabled, enterRunningPhase, prepEnabled, prepSeconds, safeDuration]);

  const skipPrep = useCallback(() => {
    if (phase !== 'prep') return;
    void unlockSystemAudio();
    playSystemSound('pocket_resume', { vibrate: false });
    triggerTapHaptic();
    enterRunningPhase(totalSecondsRef.current);
  }, [enterRunningPhase, phase]);

  const pause = useCallback(() => {
    if (phase === 'prep') {
      endTimeRef.current = null;
      lastPrepTickRef.current = null;
      setPhase('idle');
      setRemainingSeconds(safeDuration);
      setPrepRemainingSeconds(prepSeconds);
      return;
    }
    if (phase !== 'running') return;
    const left =
      endTimeRef.current !== null
        ? Math.max(1, Math.ceil((endTimeRef.current - Date.now()) / 1000))
        : remainingSeconds;
    endTimeRef.current = null;
    lastRunTickRef.current = null;
    setRemainingSeconds(left);
    setPhase('paused');
  }, [phase, prepSeconds, remainingSeconds, safeDuration]);

  const resume = useCallback(() => {
    if (disabled || phase !== 'paused') return;
    void unlockSystemAudio();
    triggerTapHaptic();
    enterRunningPhase(Math.max(1, remainingSeconds));
  }, [disabled, enterRunningPhase, phase, remainingSeconds]);

  const reset = useCallback(() => {
    endTimeRef.current = null;
    completedFiredRef.current = false;
    lastPrepTickRef.current = null;
    lastRunTickRef.current = null;
    totalSecondsRef.current = safeDuration;
    setTotalSeconds(safeDuration);
    setRemainingSeconds(safeDuration);
    setPrepRemainingSeconds(prepSeconds);
    setPhase('idle');
  }, [prepSeconds, safeDuration]);

  return {
    phase,
    remainingSeconds,
    totalSeconds,
    prepRemainingSeconds,
    prepEnabled,
    setPrepEnabled,
    wakeLockActive,
    start,
    skipPrep,
    pause,
    resume,
    reset,
  };
}
