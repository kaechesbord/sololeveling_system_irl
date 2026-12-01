import { useCallback, useEffect, useRef, useState } from 'react';

export type PedometerMode = 'sensor' | 'cadence';
export type SensorStatus = 'idle' | 'listening' | 'unsupported' | 'denied';
export type PacePreset = 110 | 150 | 175;
export type SensitivityLevel = 'walk' | 'balanced' | 'run';

const SENSITIVITY_THRESHOLDS: Record<SensitivityLevel, number> = {
  walk: 1.1,
  balanced: 1.4,
  run: 1.8,
};

interface UsePedometerOptions {
  disabled?: boolean;
  onStepsRecorded: (steps: number) => void;
}

interface WakeLockSentinelLike {
  release: () => Promise<void>;
}

export function usePedometer({ disabled = false, onStepsRecorded }: UsePedometerOptions) {
  const [isActive, setIsActive] = useState(false);
  const [mode, setMode] = useState<PedometerMode>('sensor');
  const [pacePreset, setPacePreset] = useState<PacePreset>(150);
  const [sensitivity, setSensitivity] = useState<SensitivityLevel>('walk');
  const [sessionSteps, setSessionSteps] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [sensorStatus, setSensorStatus] = useState<SensorStatus>('idle');
  const [sensorConfirmed, setSensorConfirmed] = useState(false);
  const [motionImpulse, setMotionImpulse] = useState(0);

  const onStepsRef = useRef(onStepsRecorded);
  onStepsRef.current = onStepsRecorded;

  const lastStepTimestampRef = useRef<number>(0);
  const gravityRef = useRef<number>(9.81);
  const wasAboveThresholdRef = useRef<boolean>(false);
  const recentStepTimesRef = useRef<number[]>([]);
  const wakeLockRef = useRef<WakeLockSentinelLike | null>(null);
  const [liveCadence, setLiveCadence] = useState(0);

  const recordStep = useCallback((count = 1) => {
    const now = Date.now();
    setSessionSteps((prev) => prev + count);
    onStepsRef.current(count);

    recentStepTimesRef.current = [
      ...recentStepTimesRef.current.filter((t) => now - t < 10000),
      now,
    ];
    if (recentStepTimesRef.current.length >= 2) {
      const spanSec = (now - recentStepTimesRef.current[0]) / 1000;
      if (spanSec > 0.5) {
        const spm = Math.round(((recentStepTimesRef.current.length - 1) / spanSec) * 60);
        setLiveCadence(Math.min(220, Math.max(40, spm)));
      }
    }
  }, []);

  // Keep screen awake during active pedometer session on phones
  useEffect(() => {
    if (!isActive || disabled) {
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
  }, [isActive, disabled]);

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

  // Hardware Accelerometer Step Detector (DeviceMotionEvent)
  useEffect(() => {
    if (!isActive || disabled || mode !== 'sensor') {
      setMotionImpulse(0);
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

      // Prefer gravity-free linear acceleration when Android hardware provides it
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
  }, [isActive, disabled, mode, sensitivity, recordStep]);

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
  }, [disabled, mode]);

  const pause = useCallback(() => {
    setIsActive(false);
    setLiveCadence(0);
    setMotionImpulse(0);
  }, []);

  const resetSession = useCallback(() => {
    setIsActive(false);
    setSessionSteps(0);
    setElapsedSeconds(0);
    setLiveCadence(0);
    setMotionImpulse(0);
    recentStepTimesRef.current = [];
  }, []);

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
