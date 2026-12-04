import { useCallback, useEffect, useRef, useState } from 'react';
import { Capacitor, PluginListenerHandle, registerPlugin } from '@capacitor/core';

export type PedometerMode = 'sensor' | 'cadence';
export type SensorStatus = 'idle' | 'listening' | 'unsupported' | 'denied';
export type PacePreset = 110 | 150 | 175;
export type SensitivityLevel = 'walk' | 'balanced' | 'run';

const SENSITIVITY_THRESHOLDS: Record<SensitivityLevel, number> = {
  walk: 1.1,
  balanced: 1.4,
  run: 1.8,
};

interface NativePedometerPlugin {
  start(options: { sensitivity: SensitivityLevel | 'jump_rope' }): Promise<{ started: boolean }>;
  stop(): Promise<{ stopped: boolean }>;
  resetSession(): Promise<void>;
  setSensitivity(options: { sensitivity: SensitivityLevel | 'jump_rope' }): Promise<void>;
  consumePendingSteps(options?: { expectedMode?: 'pedometer' | 'jump_rope' }): Promise<{
    pendingSteps: number;
    sessionSteps: number;
    isActive: boolean;
    startedAtMs: number;
    sensitivity?: string;
  }>;
  addListener(
    eventName: 'stepUpdate',
    listenerFunc: (data: {
      sessionSteps: number;
      pendingSteps: number;
      sensitivity?: string;
    }) => void
  ): Promise<PluginListenerHandle>;
}

export const NativePedometer = registerPlugin<NativePedometerPlugin>('NativePedometer');

interface UsePedometerOptions {
  disabled?: boolean;
  onStepsRecorded: (steps: number) => void;
}

interface WakeLockSentinelLike {
  release: () => Promise<void>;
}

export function usePedometer({ disabled = false, onStepsRecorded }: UsePedometerOptions) {
  const isNative = Capacitor.isNativePlatform();

  const [isActive, setIsActive] = useState(false);
  const [mode, setMode] = useState<PedometerMode>('sensor');
  const [pacePreset, setPacePreset] = useState<PacePreset>(150);
  const [sensitivity, setSensitivityState] = useState<SensitivityLevel>('walk');
  const [sessionSteps, setSessionSteps] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [sensorStatus, setSensorStatus] = useState<SensorStatus>('idle');
  const [sensorConfirmed, setSensorConfirmed] = useState(false);
  const [motionImpulse, setMotionImpulse] = useState(0);
  const [liveCadence, setLiveCadence] = useState(0);

  const onStepsRef = useRef(onStepsRecorded);
  onStepsRef.current = onStepsRecorded;

  const lastStepTimestampRef = useRef<number>(0);
  const gravityRef = useRef<number>(9.81);
  const wasAboveThresholdRef = useRef<boolean>(false);
  const recentStepTimesRef = useRef<number[]>([]);
  const wakeLockRef = useRef<WakeLockSentinelLike | null>(null);
  const isDrainingRef = useRef(false);
  const drainQueuedRef = useRef(false);
  const pulseTimerRef = useRef<number | null>(null);

  const updateCadenceFromBatch = useCallback((count: number) => {
    const now = Date.now();
    const additions = Array.from({ length: Math.min(count, 20) }, () => now);
    recentStepTimesRef.current = [
      ...recentStepTimesRef.current.filter((t) => now - t < 10000),
      ...additions,
    ];
    if (recentStepTimesRef.current.length >= 2) {
      const spanSec = (now - recentStepTimesRef.current[0]) / 1000;
      if (spanSec > 0.5) {
        const spm = Math.round(((recentStepTimesRef.current.length - 1) / spanSec) * 60);
        setLiveCadence(Math.min(220, Math.max(40, spm)));
      }
    }
  }, []);

  const recordStep = useCallback(
    (count = 1) => {
      setSessionSteps((prev) => prev + count);
      onStepsRef.current(count);
      updateCadenceFromBatch(count);
    },
    [updateCadenceFromBatch]
  );

  const pulseNativeSignal = useCallback(() => {
    setMotionImpulse(2.1);
    if (pulseTimerRef.current !== null) {
      window.clearTimeout(pulseTimerRef.current);
    }
    pulseTimerRef.current = window.setTimeout(() => {
      setMotionImpulse(0);
      pulseTimerRef.current = null;
    }, 350);
  }, []);

  const drainNativeSteps = useCallback(async () => {
    if (!isNative) return;
    if (isDrainingRef.current) {
      drainQueuedRef.current = true;
      return;
    }

    isDrainingRef.current = true;
    try {
      const res = await NativePedometer.consumePendingSteps({ expectedMode: 'pedometer' });
      if (res.sensitivity === 'jump_rope') {
        setIsActive(false);
        return;
      }
      if (res.pendingSteps > 0) {
        onStepsRef.current(res.pendingSteps);
        setSensorConfirmed(true);
        updateCadenceFromBatch(res.pendingSteps);
        pulseNativeSignal();
      }
      setSessionSteps(res.sessionSteps);
      setIsActive(res.isActive);
      if (res.isActive) {
        setSensorStatus('listening');
        if (res.startedAtMs > 0) {
          setElapsedSeconds(Math.max(0, Math.floor((Date.now() - res.startedAtMs) / 1000)));
        }
      }
    } catch {
      // Ignore transient bridge errors
    } finally {
      isDrainingRef.current = false;
      if (drainQueuedRef.current) {
        drainQueuedRef.current = false;
        void drainNativeSteps();
      }
    }
  }, [isNative, pulseNativeSignal, updateCadenceFromBatch]);

  const setSensitivity = useCallback(
    (next: SensitivityLevel) => {
      setSensitivityState(next);
      if (isNative) {
        NativePedometer.setSensitivity({ sensitivity: next }).catch(() => {});
      }
    },
    [isNative]
  );

  // Sync native background foreground service steps on mount, stepUpdate broadcasts, and screen-on resume
  useEffect(() => {
    if (!isNative) return;

    let mounted = true;
    let listenerHandle: PluginListenerHandle | null = null;

    void drainNativeSteps();

    NativePedometer.addListener('stepUpdate', (data) => {
      if (!mounted || data.sensitivity === 'jump_rope') return;
      void drainNativeSteps();
    })
      .then((handle) => {
        if (mounted) {
          listenerHandle = handle;
        } else {
          handle.remove().catch(() => {});
        }
      })
      .catch(() => {});

    const handleResume = () => {
      if (document.visibilityState === 'visible') {
        void drainNativeSteps();
      }
    };

    document.addEventListener('visibilitychange', handleResume);
    window.addEventListener('focus', handleResume);

    return () => {
      mounted = false;
      document.removeEventListener('visibilitychange', handleResume);
      window.removeEventListener('focus', handleResume);
      if (listenerHandle) {
        listenerHandle.remove().catch(() => {});
      }
      if (pulseTimerRef.current !== null) {
        window.clearTimeout(pulseTimerRef.current);
      }
    };
  }, [isNative, drainNativeSteps]);

  // Stop native service automatically if Daily Quest becomes locked/claimed
  useEffect(() => {
    if (isNative && disabled && isActive) {
      setIsActive(false);
      NativePedometer.stop()
        .then(() => drainNativeSteps())
        .catch(() => {});
    }
  }, [isNative, disabled, isActive, drainNativeSteps]);

  // Keep screen awake ONLY in browser fallback or Cadence Pace mode.
  // On native Android sensor mode, let the user lock the phone screen to prevent accidental taps
  // while PedometerService keeps counting via PARTIAL_WAKE_LOCK.
  useEffect(() => {
    const needsScreenWakeLock = isActive && !disabled && (!isNative || mode === 'cadence');
    if (!needsScreenWakeLock) {
      if (wakeLockRef.current) {
        wakeLockRef.current.release().catch(() => {});
        wakeLockRef.current = null;
      }
      return;
    }

    const nav = navigator as Navigator & {
      wakeLock?: { request: (type: 'screen') => Promise<WakeLockSentinelLike> };
    };
    if (nav.wakeLock) {
      nav.wakeLock
        .request('screen')
        .then((sentinel) => {
          wakeLockRef.current = sentinel;
        })
        .catch(() => {});
    }

    return () => {
      if (wakeLockRef.current) {
        wakeLockRef.current.release().catch(() => {});
        wakeLockRef.current = null;
      }
    };
  }, [isActive, disabled, isNative, mode]);

  // Elapsed session timer
  useEffect(() => {
    if (!isActive || disabled) return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((s) => s + 1);
      const now = Date.now();
      const recent = recentStepTimesRef.current.filter((t) => now - t < 4000);
      if (recent.length === 0 && mode === 'sensor') {
        setLiveCadence(0);
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isActive, disabled, mode]);

  // Web Browser Accelerometer Step Detector (DeviceMotionEvent) - skipped on native where PedometerService handles sensors
  useEffect(() => {
    if (isNative || !isActive || disabled || mode !== 'sensor') {
      if (!isNative) {
        setMotionImpulse(0);
      }
      return;
    }

    if (typeof window === 'undefined' || !('DeviceMotionEvent' in window)) {
      setSensorStatus('unsupported');
      return;
    }

    setSensorStatus('listening');
    const threshold = SENSITIVITY_THRESHOLDS[sensitivity];

    const handleMotion = (event: DeviceMotionEvent) => {
      let linearDelta = 0;
      const linear = event.acceleration;
      const withGravity = event.accelerationIncludingGravity;

      if (
        linear &&
        linear.x !== null &&
        linear.y !== null &&
        linear.z !== null &&
        (linear.x !== 0 || linear.y !== 0 || linear.z !== 0)
      ) {
        setSensorConfirmed(true);
        linearDelta = Math.sqrt(
          linear.x * linear.x + linear.y * linear.y + linear.z * linear.z
        );
      } else if (withGravity) {
        const x = withGravity.x ?? 0;
        const y = withGravity.y ?? 0;
        const z = withGravity.z ?? 0;
        if (x === 0 && y === 0 && z === 0) return;

        setSensorConfirmed(true);
        const rawMag = Math.sqrt(x * x + y * y + z * z);
        gravityRef.current = 0.82 * gravityRef.current + 0.18 * rawMag;
        linearDelta = Math.abs(rawMag - gravityRef.current);
      } else {
        return;
      }

      setMotionImpulse(Number(Math.min(4, linearDelta).toFixed(2)));

      const MIN_STEP_INTERVAL_MS = 250;
      const now = Date.now();

      if (linearDelta >= threshold && !wasAboveThresholdRef.current) {
        wasAboveThresholdRef.current = true;
        if (now - lastStepTimestampRef.current >= MIN_STEP_INTERVAL_MS) {
          lastStepTimestampRef.current = now;
          recordStep(1);
        }
      } else if (linearDelta < threshold * 0.45) {
        wasAboveThresholdRef.current = false;
      }
    };

    window.addEventListener('devicemotion', handleMotion);
    return () => {
      window.removeEventListener('devicemotion', handleMotion);
    };
  }, [isNative, isActive, disabled, mode, sensitivity, recordStep]);

  // Cadence Pace Mode
  useEffect(() => {
    if (!isActive || disabled || mode !== 'cadence') return;
    setLiveCadence(pacePreset);
    const intervalMs = Math.round(60000 / pacePreset);
    const timer = window.setInterval(() => {
      recordStep(1);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [isActive, disabled, mode, pacePreset, recordStep]);

  const start = useCallback(async () => {
    if (disabled) return;

    if (isNative && mode === 'sensor') {
      try {
        await NativePedometer.start({ sensitivity });
        setSensorStatus('listening');
        setIsActive(true);
        await drainNativeSteps();
      } catch {
        setSensorStatus('denied');
      }
      return;
    }

    if (mode === 'sensor' && typeof window !== 'undefined' && 'DeviceMotionEvent' in window) {
      const DeviceMotionAny = DeviceMotionEvent as unknown as {
        requestPermission?: () => Promise<'granted' | 'denied'>;
      };
      if (typeof DeviceMotionAny.requestPermission === 'function') {
        try {
          const perm = await DeviceMotionAny.requestPermission();
          if (perm !== 'granted') {
            setSensorStatus('denied');
            setMode('cadence');
          }
        } catch {
          setSensorStatus('denied');
          setMode('cadence');
        }
      }
    }
    setIsActive(true);
  }, [disabled, isNative, mode, sensitivity, drainNativeSteps]);

  const pause = useCallback(async () => {
    setIsActive(false);
    setLiveCadence(0);
    setMotionImpulse(0);

    if (isNative) {
      try {
        await NativePedometer.stop();
        await drainNativeSteps();
      } catch {
        // Ignore stop errors
      }
    }
  }, [isNative, drainNativeSteps]);

  const resetSession = useCallback(() => {
    setIsActive(false);
    setSessionSteps(0);
    setElapsedSeconds(0);
    setLiveCadence(0);
    setMotionImpulse(0);
    recentStepTimesRef.current = [];
    if (isNative) {
      NativePedometer.stop().catch(() => {});
      NativePedometer.resetSession().catch(() => {});
    }
  }, [isNative]);

  const tapManualStep = useCallback(() => {
    if (disabled) return;
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(12);
      } catch {
        // Ignore vibrate restrictions
      }
    }
    recordStep(1);
  }, [disabled, recordStep]);

  return {
    isActive,
    isNativeBackgroundSupported: isNative,
    mode,
    setMode,
    pacePreset,
    setPacePreset,
    sensitivity,
    setSensitivity,
    sessionSteps,
    elapsedSeconds,
    liveCadence,
    sensorStatus,
    sensorConfirmed,
    motionImpulse,
    start,
    pause,
    resetSession,
    tapManualStep,
  };
}
