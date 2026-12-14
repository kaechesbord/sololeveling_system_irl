import { useCallback, useEffect, useRef, useState } from 'react';
import { ExerciseSlot, Language } from '@/src/types/system';
import { getTranslations } from '@/src/i18n/translations';
import { getRestTimerSeconds } from '@/src/utils/systemMath';
import {
  cancelNativeRestNotification,
  playRestCompleteChime,
  scheduleNativeRestNotification,
  unlockSystemAudio,
} from '@/src/utils/notifications';
import { triggerGoalDoubleHaptic } from '@/src/utils/haptics';

export type RestTimerStatus = 'idle' | 'running' | 'paused' | 'completed';

export interface RestTimerController {
  activeSlot: ExerciseSlot | null;
  status: RestTimerStatus;
  remainingSeconds: number;
  totalSeconds: number;
  defaultSeconds: number;
  agilityReduction: number;
  startRestForSlot: (slot: ExerciseSlot, exerciseName: string) => void;
  addSeconds: (delta: number) => void;
  togglePause: () => void;
  skipRest: () => void;
  dismissComplete: () => void;
}

interface UseRestTimerOptions {
  agility: number;
  language: Language;
  onCompleteRest: (exerciseName: string, options?: { sendWebPush?: boolean }) => void;
}

const REST_TIMER_STORAGE_KEY = 'solo_system_rest_timer_v1';

interface PersistedRestTimer {
  activeSlot: ExerciseSlot | null;
  exerciseName: string;
  status: RestTimerStatus;
  endTime: number | null;
  totalSeconds: number;
  pausedRemainingSeconds: number;
}

function loadPersistedRestTimer(defaultSeconds: number): PersistedRestTimer {
  if (typeof window === 'undefined') {
    return {
      activeSlot: null,
      exerciseName: '',
      status: 'idle',
      endTime: null,
      totalSeconds: defaultSeconds,
      pausedRemainingSeconds: defaultSeconds,
    };
  }

  try {
    const raw = localStorage.getItem(REST_TIMER_STORAGE_KEY);
    if (!raw) {
      return {
        activeSlot: null,
        exerciseName: '',
        status: 'idle',
        endTime: null,
        totalSeconds: defaultSeconds,
        pausedRemainingSeconds: defaultSeconds,
      };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedRestTimer>;
    const status: RestTimerStatus =
      parsed.status === 'running' ||
      parsed.status === 'paused' ||
      parsed.status === 'completed'
        ? parsed.status
        : 'idle';
    const totalSeconds =
      typeof parsed.totalSeconds === 'number' && parsed.totalSeconds > 0
        ? parsed.totalSeconds
        : defaultSeconds;
    const endTime = typeof parsed.endTime === 'number' ? parsed.endTime : null;
    const pausedRemainingSeconds =
      typeof parsed.pausedRemainingSeconds === 'number' && parsed.pausedRemainingSeconds >= 0
        ? parsed.pausedRemainingSeconds
        : totalSeconds;

    // Discard stale completed or ancient timers older than 4 hours
    if (
      status === 'running' &&
      endTime !== null &&
      Date.now() - endTime > 4 * 60 * 60 * 1000
    ) {
      return {
        activeSlot: null,
        exerciseName: '',
        status: 'idle',
        endTime: null,
        totalSeconds: defaultSeconds,
        pausedRemainingSeconds: defaultSeconds,
      };
    }

    return {
      activeSlot: parsed.activeSlot ?? null,
      exerciseName: typeof parsed.exerciseName === 'string' ? parsed.exerciseName : '',
      status,
      endTime,
      totalSeconds,
      pausedRemainingSeconds,
    };
  } catch {
    return {
      activeSlot: null,
      exerciseName: '',
      status: 'idle',
      endTime: null,
      totalSeconds: defaultSeconds,
      pausedRemainingSeconds: defaultSeconds,
    };
  }
}

function savePersistedRestTimer(snapshot: PersistedRestTimer): void {
  if (typeof window === 'undefined') return;
  try {
    if (snapshot.status === 'idle') {
      localStorage.removeItem(REST_TIMER_STORAGE_KEY);
    } else {
      localStorage.setItem(REST_TIMER_STORAGE_KEY, JSON.stringify(snapshot));
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function useRestTimer({
  agility,
  language,
  onCompleteRest,
}: UseRestTimerOptions): RestTimerController {
  const defaultSeconds = getRestTimerSeconds(agility, 60);
  const agilityReduction = Math.max(0, 60 - defaultSeconds);

  const [initial] = useState<PersistedRestTimer>(() =>
    loadPersistedRestTimer(defaultSeconds)
  );

  const [activeSlot, setActiveSlot] = useState<ExerciseSlot | null>(initial.activeSlot);
  const [status, setStatus] = useState<RestTimerStatus>(initial.status);
  const [totalSeconds, setTotalSeconds] = useState<number>(initial.totalSeconds);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(() => {
    if (initial.status === 'running' && initial.endTime !== null) {
      return Math.max(0, Math.ceil((initial.endTime - Date.now()) / 1000));
    }
    if (initial.status === 'completed') return 0;
    if (initial.status === 'paused') return initial.pausedRemainingSeconds;
    return defaultSeconds;
  });

  const endTimeRef = useRef<number | null>(initial.endTime);
  const exerciseNameRef = useRef<string>(initial.exerciseName);
  const completedAwardedRef = useRef<boolean>(initial.status === 'completed');
  const onCompleteRestRef = useRef(onCompleteRest);
  onCompleteRestRef.current = onCompleteRest;

  // Persist snapshot whenever timer state changes
  useEffect(() => {
    savePersistedRestTimer({
      activeSlot,
      exerciseName: exerciseNameRef.current,
      status,
      endTime: status === 'running' ? endTimeRef.current : null,
      totalSeconds,
      pausedRemainingSeconds: remainingSeconds,
    });
  }, [activeSlot, remainingSeconds, status, totalSeconds]);

  const syncCountdown = useCallback(() => {
    if (status !== 'running' || endTimeRef.current === null) return;
    const diffMs = endTimeRef.current - Date.now();

    if (diffMs <= 0) {
      if (completedAwardedRef.current) return;
      completedAwardedRef.current = true;
      endTimeRef.current = null;

      setRemainingSeconds(0);
      setStatus('completed');
      playRestCompleteChime();
      void triggerGoalDoubleHaptic();

      onCompleteRestRef.current(exerciseNameRef.current || 'Workout', {
        sendWebPush: true,
      });
      return;
    }

    const nextSec = Math.ceil(diffMs / 1000);
    setRemainingSeconds((prev) => (prev !== nextSec ? nextSec : prev));
  }, [status]);

  useEffect(() => {
    if (status !== 'running') return;
    syncCountdown();

    const intervalId = window.setInterval(syncCountdown, 250);
    const remainingMs =
      endTimeRef.current !== null ? Math.max(10, endTimeRef.current - Date.now()) : 1000;
    const exactTimeoutId = window.setTimeout(syncCountdown, remainingMs);

    const handleResume = () => {
      if (document.visibilityState === 'visible') {
        syncCountdown();
      }
    };

    document.addEventListener('visibilitychange', handleResume);
    window.addEventListener('focus', syncCountdown);
    window.addEventListener('pageshow', syncCountdown);

    return () => {
      window.clearInterval(intervalId);
      window.clearTimeout(exactTimeoutId);
      document.removeEventListener('visibilitychange', handleResume);
      window.removeEventListener('focus', syncCountdown);
      window.removeEventListener('pageshow', syncCountdown);
    };
  }, [status, syncCountdown, totalSeconds]);

  const scheduleAlarm = useCallback(
    (fireAtMs: number, exerciseName: string) => {
      const t = getTranslations(language);
      scheduleNativeRestNotification({
        fireAtMs,
        title: `${t.nativeNotifications.restDone.title} (${exerciseName})`,
        body: t.nativeNotifications.restDone.body,
      });
    },
    [language]
  );

  const startRestForSlot = useCallback(
    (slot: ExerciseSlot, exerciseName: string) => {
      void unlockSystemAudio();
      const startDuration = defaultSeconds;
      const fireAtMs = Date.now() + startDuration * 1000;

      completedAwardedRef.current = false;
      exerciseNameRef.current = exerciseName;
      endTimeRef.current = fireAtMs;

      setActiveSlot(slot);
      setTotalSeconds(startDuration);
      setRemainingSeconds(startDuration);
      setStatus('running');

      scheduleAlarm(fireAtMs, exerciseName);
    },
    [defaultSeconds, scheduleAlarm]
  );

  const addSeconds = useCallback(
    (delta: number) => {
      if (status !== 'running' && status !== 'paused') return;
      void unlockSystemAudio();

      const currentLeft =
        status === 'running' && endTimeRef.current !== null
          ? Math.max(1, Math.ceil((endTimeRef.current - Date.now()) / 1000))
          : remainingSeconds;

      const nextLeft = Math.max(5, Math.min(300, currentLeft + delta));
      setRemainingSeconds(nextLeft);
      setTotalSeconds((prev) => Math.max(prev + delta, nextLeft));

      if (status === 'running') {
        const nextEndTime = Date.now() + nextLeft * 1000;
        endTimeRef.current = nextEndTime;
        savePersistedRestTimer({
          activeSlot,
          exerciseName: exerciseNameRef.current,
          status: 'running',
          endTime: nextEndTime,
          totalSeconds: Math.max(totalSeconds + delta, nextLeft),
          pausedRemainingSeconds: nextLeft,
        });
        scheduleAlarm(nextEndTime, exerciseNameRef.current || 'Workout');
      }
    },
    [activeSlot, remainingSeconds, scheduleAlarm, status, totalSeconds]
  );

  const togglePause = useCallback(() => {
    void unlockSystemAudio();
    if (status === 'running') {
      const left =
        endTimeRef.current !== null
          ? Math.max(1, Math.ceil((endTimeRef.current - Date.now()) / 1000))
          : remainingSeconds;
      endTimeRef.current = null;
      setRemainingSeconds(left);
      setStatus('paused');
      cancelNativeRestNotification();
    } else if (status === 'paused') {
      const nextEndTime = Date.now() + Math.max(1, remainingSeconds) * 1000;
      endTimeRef.current = nextEndTime;
      setStatus('running');
      scheduleAlarm(nextEndTime, exerciseNameRef.current || 'Workout');
    }
  }, [remainingSeconds, scheduleAlarm, status]);

  const skipRest = useCallback(() => {
    endTimeRef.current = null;
    completedAwardedRef.current = false;
    setStatus('idle');
    setActiveSlot(null);
    setRemainingSeconds(defaultSeconds);
    setTotalSeconds(defaultSeconds);
    cancelNativeRestNotification();
  }, [defaultSeconds]);

  const dismissComplete = useCallback(() => {
    endTimeRef.current = null;
    completedAwardedRef.current = false;
    setStatus('idle');
    setActiveSlot(null);
    setRemainingSeconds(defaultSeconds);
    setTotalSeconds(defaultSeconds);
  }, [defaultSeconds]);

  return {
    activeSlot,
    status,
    remainingSeconds,
    totalSeconds,
    defaultSeconds,
    agilityReduction,
    startRestForSlot,
    addSeconds,
    togglePause,
    skipRest,
    dismissComplete,
  };
}
