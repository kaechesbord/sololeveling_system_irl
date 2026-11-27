import { useCallback, useEffect, useRef, useState } from 'react';

export type PedometerMode = 'sensor' | 'cadence';
export type SensorStatus = 'idle' | 'listening' | 'unsupported' | 'denied';
export type PacePreset = 110 | 150 | 175;

interface UsePedometerOptions {
  disabled?: boolean;
  onStepsRecorded: (steps: number) => void;
}

export function usePedometer({ disabled = false, onStepsRecorded }: UsePedometerOptions) {
  const [isActive, setIsActive] = useState(false);
  const [mode, setMode] = useState<PedometerMode>('sensor');
  const [pacePreset, setPacePreset] = useState<PacePreset>(150);
  const [sessionSteps, setSessionSteps] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [sensorStatus, setSensorStatus] = useState<SensorStatus>('idle');
  const [sensorConfirmed, setSensorConfirmed] = useState(false);

  const onStepsRef = useRef(onStepsRecorded);
  onStepsRef.current = onStepsRecorded;

  const lastStepTimestampRef = useRef<number>(0);
  const gravityRef = useRef<number>(9.81);
  const wasAboveThresholdRef = useRef<boolean>(false);
  const recentStepTimesRef = useRef<number[]>([]);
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
      const spanSec =
        (now - recentStepTimesRef.current[0]) / 1000;
      if (spanSec > 0.5) {
        const spm = Math.round(((recentStepTimesRef.current.length - 1) / spanSec) * 60);
        setLiveCadence(Math.min(220, Math.max(40, spm)));
      }
    }
  }, []);

  // Elapsed session timer
  useEffect(() => {
    if (!isActive || disabled) return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((s) => s + 1);
      // Decay cadence display if no steps recently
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
    if (!isActive || disabled || mode !== 'sensor') return;

    if (typeof window === 'undefined' || !('DeviceMotionEvent' in window)) {
      setSensorStatus('unsupported');
      return;
    }

    setSensorStatus('listening');

    const handleMotion = (event: DeviceMotionEvent) => {
      const acc = event.accelerationIncludingGravity || event.acceleration;
      if (!acc) return;

      const x = acc.x ?? 0;
      const y = acc.y ?? 0;
      const z = acc.z ?? 0;
      if (x === 0 && y === 0 && z === 0) return;

      setSensorConfirmed(true);

      const rawMag = Math.sqrt(x * x + y * y + z * z);
      // Low-pass filter isolates gravity baseline; difference yields linear stride impulse
      gravityRef.current = 0.85 * gravityRef.current + 0.15 * rawMag;
      const linearDelta = rawMag - gravityRef.current;

      const STEP_THRESHOLD = 1.75; // m/s^2 vertical/stride peak
      const MIN_STEP_INTERVAL_MS = 270;
      const now = Date.now();

      if (linearDelta > STEP_THRESHOLD && !wasAboveThresholdRef.current) {
        wasAboveThresholdRef.current = true;
        if (now - lastStepTimestampRef.current >= MIN_STEP_INTERVAL_MS) {
          lastStepTimestampRef.current = now;
          recordStep(1);
        }
      } else if (linearDelta < STEP_THRESHOLD * 0.4) {
        wasAboveThresholdRef.current = false;
      }
    };

    window.addEventListener('devicemotion', handleMotion);
    return () => {
      window.removeEventListener('devicemotion', handleMotion);
    };
  }, [isActive, disabled, mode, recordStep]);

  // Cadence Pace Mode (for treadmill / desktop preview / steady pace)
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
  }, []);

  const resetSession = useCallback(() => {
    setIsActive(false);
    setSessionSteps(0);
    setElapsedSeconds(0);
    setLiveCadence(0);
    recentStepTimesRef.current = [];
  }, []);

  const tapManualStep = useCallback(() => {
    if (disabled) return;
    recordStep(1);
  }, [disabled, recordStep]);

  return {
    isActive,
    mode,
    setMode,
    pacePreset,
    setPacePreset,
    sessionSteps,
    elapsedSeconds,
    liveCadence,
    sensorStatus,
    sensorConfirmed,
    start,
    pause,
    resetSession,
    tapManualStep,
  };
}
