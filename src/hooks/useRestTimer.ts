import { useCallback, useEffect, useRef, useState } from 'react';
import { ExerciseSlot, Language } from '@/src/types/system';
import { getTranslations } from '@/src/i18n/translations';
import { getRestTimerSeconds } from '@/src/utils/systemMath';
import {
  cancelNativeRestNotification,
  playRestCompleteChime,
  scheduleNativeRestNotification,
} from '@/src/utils/notifications';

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

export function useRestTimer({
  agility,
  language,
  onCompleteRest,
}: UseRestTimerOptions): RestTimerController {
  const defaultSeconds = getRestTimerSeconds(agility, 60);
  const agilityReduction = Math.max(0, 60 - defaultSeconds);

  const [activeSlot, setActiveSlot] = useState<ExerciseSlot | null>(null);
  const [status, setStatus] = useState<RestTimerStatus>('idle');
  const [remainingSeconds, setRemainingSeconds] = useState<number>(defaultSeconds);
  const [totalSeconds, setTotalSeconds] = useState<number>(defaultSeconds);

  const endsAtRef = useRef<number | null>(null);
  const exerciseNameRef = useRef<string>('');
  const completedAwardedRef = useRef<boolean>(false);

  // Clean up any pending native rest timer alarm on unmount
  useEffect(() => {
    return () => {
      cancelNativeRestNotification();
    };
  }, []);

  const syncCountdown = useCallback(() => {
    if (status !== 'running' || endsAtRef.current === null) return;
    const now = Date.now();
    const diffMs = endsAtRef.current - now;

    if (diffMs <= 0) {
      if (completedAwardedRef.current) return;
      completedAwardedRef.current = true;
      endsAtRef.current = null;

      setRemainingSeconds(0);
      setStatus('completed');
      playRestCompleteChime();

      onCompleteRest(exerciseNameRef.current || 'Workout', {
        sendWebPush: true,
      });
      return;
    }

    const nextSec = Math.ceil(diffMs / 1000);
    setRemainingSeconds((prev) => (prev !== nextSec ? nextSec : prev));
  }, [onCompleteRest, status]);

  useEffect(() => {
    if (status !== 'running') return;
    syncCountdown();
    const intervalId = window.setInterval(syncCountdown, 250);

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        syncCountdown();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('focus', syncCountdown);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('focus', syncCountdown);
    };
  }, [status, syncCountdown]);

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
      const startDuration = defaultSeconds;
      const fireAtMs = Date.now() + startDuration * 1000;

      completedAwardedRef.current = false;
      exerciseNameRef.current = exerciseName;
      endsAtRef.current = fireAtMs;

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

      const currentLeft =
        status === 'running' && endsAtRef.current !== null
          ? Math.max(1, Math.ceil((endsAtRef.current - Date.now()) / 1000))
          : remainingSeconds;

      const nextLeft = Math.max(5, Math.min(300, currentLeft + delta));
      setRemainingSeconds(nextLeft);
      setTotalSeconds((prev) => Math.max(prev + delta, nextLeft));

      if (status === 'running') {
        const nextEndsAt = Date.now() + nextLeft * 1000;
        endsAtRef.current = nextEndsAt;
        scheduleAlarm(nextEndsAt, exerciseNameRef.current || 'Workout');
      }
    },
    [remainingSeconds, scheduleAlarm, status]
  );

  const togglePause = useCallback(() => {
    if (status === 'running') {
      const left =
        endsAtRef.current !== null
          ? Math.max(1, Math.ceil((endsAtRef.current - Date.now()) / 1000))
          : remainingSeconds;
      endsAtRef.current = null;
      setRemainingSeconds(left);
      setStatus('paused');
      cancelNativeRestNotification();
    } else if (status === 'paused') {
      const nextEndsAt = Date.now() + Math.max(1, remainingSeconds) * 1000;
      endsAtRef.current = nextEndsAt;
      setStatus('running');
      scheduleAlarm(nextEndsAt, exerciseNameRef.current || 'Workout');
    }
  }, [remainingSeconds, scheduleAlarm, status]);

  const skipRest = useCallback(() => {
    endsAtRef.current = null;
    completedAwardedRef.current = false;
    setStatus('idle');
    setActiveSlot(null);
    setRemainingSeconds(defaultSeconds);
    setTotalSeconds(defaultSeconds);
    cancelNativeRestNotification();
  }, [defaultSeconds]);

  const dismissComplete = useCallback(() => {
    endsAtRef.current = null;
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
