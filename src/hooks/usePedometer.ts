import { useCallback, useEffect, useRef, useState } from 'react';
import { Capacitor, PluginListenerHandle, registerPlugin } from '@capacitor/core';
import { stepsToKm } from '@/src/utils/systemMath';
import { usePocketCardioEngine } from '@/src/hooks/usePocketCardioEngine';
import { triggerTapHaptic } from '@/src/utils/haptics';

export type SensorStatus = 'idle' | 'listening' | 'unsupported' | 'denied';
export type SensitivityLevel = 'walk' | 'balanced' | 'run';

const UNIFIED_STEP_THRESHOLD = 1.28; // Balanced unified accelerometer delta (m/s²)
const MIN_STEP_INTERVAL_MS = 260;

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

export type PedometerConsumerId =
  | 'daily_running'
  | 'penalty_walk'
  | 'instant_dungeon_cardio';

const ACTIVE_CONSUMER_STORAGE_KEY = 'solo_active_pedometer_consumer_v1';

function readActiveConsumer(): PedometerConsumerId | null {
  try {
    const val = localStorage.getItem(ACTIVE_CONSUMER_STORAGE_KEY);
    return val === 'penalty_walk' ||
      val === 'daily_running' ||
      val === 'instant_dungeon_cardio'
      ? val
      : null;
  } catch {
    return null;
  }
}

function writeActiveConsumer(id: PedometerConsumerId | null): void {
  try {
    if (id === null) {
      localStorage.removeItem(ACTIVE_CONSUMER_STORAGE_KEY);
    } else {
      localStorage.setItem(ACTIVE_CONSUMER_STORAGE_KEY, id);
    }
  } catch {
    // Ignore storage access errors
  }
}

export async function stopNativePedometerConsumer(
  consumerId: PedometerConsumerId
): Promise<void> {
  if (readActiveConsumer() !== consumerId) return;
  writeActiveConsumer(null);
  if (!Capacitor.isNativePlatform()) return;
  try {
    await NativePedometer.stop();
  } catch {
    // Ignore stop errors
  }
}

interface UsePedometerOptions {
  consumerId?: PedometerConsumerId;
  disabled?: boolean;
  completedValue: number;
  targetValue: number;
  onStepsRecorded: (steps: number) => void;
}

export function usePedometer({
  consumerId = 'daily_running',
  disabled = false,
  completedValue,
  targetValue,
  onStepsRecorded,
}: UsePedometerOptions) {
  const isNative = Capacitor.isNativePlatform();

  const [isActive, setIsActive] = useState(false);
  const [sensorStatus, setSensorStatus] = useState<SensorStatus>('idle');
  const [sensorConfirmed, setSensorConfirmed] = useState(false);

  const onStepsRef = useRef(onStepsRecorded);
  onStepsRef.current = onStepsRecorded;

  const lastStepTimestampRef = useRef<number>(0);
  const gravityRef = useRef<number>(9.81);
  const wasAboveThresholdRef = useRef<boolean>(false);
  const isDrainingRef = useRef(false);
  const drainQueuedRef = useRef(false);

  const pocket = usePocketCardioEngine({
    isActive,
    disabled,
    completedValue,
    targetValue,
    computeEstimatedKm: stepsToKm,
  });

  const recordStepBatch = useCallback(
    (count = 1) => {
      if (count <= 0) return;
      pocket.notifyCountAdded(count);
      onStepsRef.current(count);
    },
    [pocket]
  );

  const drainNativeSteps = useCallback(async () => {
    if (!isNative) return;
    const owner = readActiveConsumer();
    if (owner && owner !== consumerId) {
      setIsActive(false);
      return;
    }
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
        pocket.notifyCountAdded(res.pendingSteps);
        onStepsRef.current(res.pendingSteps);
        setSensorConfirmed(true);
      }
      setIsActive(res.isActive);
      if (res.isActive) {
        setSensorStatus('listening');
      } else if (owner === consumerId) {
        writeActiveConsumer(null);
      }
    } catch {
      // Ignore transient native bridge errors
    } finally {
      isDrainingRef.current = false;
      if (drainQueuedRef.current) {
        drainQueuedRef.current = false;
        void drainNativeSteps();
      }
    }
  }, [consumerId, isNative, pocket]);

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

  // Unified Web Accelerometer Step Detector (skipped on native where PedometerService handles sensors)
  useEffect(() => {
    if (isNative || !isActive || disabled) {
      return;
    }

    if (typeof window === 'undefined' || !('DeviceMotionEvent' in window)) {
      setSensorStatus('unsupported');
      return;
    }

    setSensorStatus('listening');
    wasAboveThresholdRef.current = false;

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

      const now = Date.now();
      if (linearDelta >= UNIFIED_STEP_THRESHOLD && !wasAboveThresholdRef.current) {
        wasAboveThresholdRef.current = true;
        if (now - lastStepTimestampRef.current >= MIN_STEP_INTERVAL_MS) {
          lastStepTimestampRef.current = now;
          recordStepBatch(1);
        }
      } else if (linearDelta < UNIFIED_STEP_THRESHOLD * 0.45) {
        wasAboveThresholdRef.current = false;
      }
    };

    window.addEventListener('devicemotion', handleMotion);
    return () => {
      window.removeEventListener('devicemotion', handleMotion);
    };
  }, [isNative, isActive, disabled, recordStepBatch]);

  const start = useCallback(async () => {
    if (disabled) return;
    pocket.beginSession();

    if (isNative) {
      try {
        writeActiveConsumer(consumerId);
        await NativePedometer.resetSession().catch(() => {});
        await NativePedometer.start({ sensitivity: 'balanced' });
        setSensorStatus('listening');
        setIsActive(true);
        await drainNativeSteps();
      } catch {
        writeActiveConsumer(null);
        setSensorStatus('denied');
      }
      return;
    }

    if (typeof window !== 'undefined' && 'DeviceMotionEvent' in window) {
      const DeviceMotionAny = DeviceMotionEvent as unknown as {
        requestPermission?: () => Promise<'granted' | 'denied'>;
      };
      if (typeof DeviceMotionAny.requestPermission === 'function') {
        try {
          const perm = await DeviceMotionAny.requestPermission();
          if (perm !== 'granted') {
            setSensorStatus('denied');
            return;
          }
        } catch {
          setSensorStatus('denied');
          return;
        }
      }
    }
    setIsActive(true);
  }, [consumerId, disabled, drainNativeSteps, isNative, pocket]);

  const finishWorkout = useCallback(async () => {
    setIsActive(false);

    if (isNative) {
      try {
        await NativePedometer.stop();
        await drainNativeSteps();
      } catch {
        // Ignore stop errors
      } finally {
        if (readActiveConsumer() === consumerId) {
          writeActiveConsumer(null);
        }
      }
    }

    return pocket.finishSession();
  }, [consumerId, drainNativeSteps, isNative, pocket]);

  const resetSession = useCallback(async () => {
    setIsActive(false);
    pocket.clearSummary();
    if (isNative) {
      try {
        await NativePedometer.stop();
        await NativePedometer.resetSession();
      } catch {
        // Ignore reset errors
      } finally {
        if (readActiveConsumer() === consumerId) {
          writeActiveConsumer(null);
        }
      }
    }
  }, [consumerId, isNative, pocket]);

  const tapManualStep = useCallback(() => {
    if (disabled) return;
    triggerTapHaptic();
    recordStepBatch(1);
  }, [disabled, recordStepBatch]);

  return {
    isActive,
    isNativeBackgroundSupported: isNative,
    wakeLockActive: pocket.wakeLockActive,
    pocketState: pocket.pocketState,
    reachedQuartile: pocket.reachedQuartile,
    summary: pocket.summary,
    clearSummary: pocket.clearSummary,
    sensorStatus,
    sensorConfirmed,
    start,
    finishWorkout,
    resetSession,
    tapManualStep,
  };
}
