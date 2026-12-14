import { useCallback, useEffect, useRef, useState } from 'react';
import { Capacitor, PluginListenerHandle } from '@capacitor/core';
import { NativePedometer, SensorStatus } from '@/src/hooks/usePedometer';
import { usePocketCardioEngine } from '@/src/hooks/usePocketCardioEngine';
import { triggerTapHaptic } from '@/src/utils/haptics';

interface UseJumpRopeOptions {
  disabled?: boolean;
  completedValue: number;
  targetValue: number;
  onJumpsRecorded: (jumps: number) => void;
}

const JUMP_PEAK_THRESHOLD = 16.5; // m/s² net impulse (16-18 m/s² band)
const JUMP_DIP_THRESHOLD = 6.5; // flight/landing dip reset
const MIN_JUMP_INTERVAL_MS = 280; // ~214 jumps/min ceiling
const MAX_JUMP_INTERVAL_MS = 900; // ~66 jumps/min floor

export function useJumpRope({
  disabled = false,
  completedValue,
  targetValue,
  onJumpsRecorded,
}: UseJumpRopeOptions) {
  const isNative = Capacitor.isNativePlatform();

  const [isActive, setIsActive] = useState(false);
  const [sensorStatus, setSensorStatus] = useState<SensorStatus>('idle');
  const [sensorConfirmed, setSensorConfirmed] = useState(false);

  const onJumpsRef = useRef(onJumpsRecorded);
  onJumpsRef.current = onJumpsRecorded;

  const gravityRef = useRef<number>(9.81);
  const wasAbovePeakRef = useRef<boolean>(false);
  const pendingCandidateRef = useRef<boolean>(false);
  const lastPeakMsRef = useRef<number>(0);
  const isDrainingRef = useRef(false);
  const drainQueuedRef = useRef(false);

  const pocket = usePocketCardioEngine({
    isActive,
    disabled,
    completedValue,
    targetValue,
  });

  const recordJumps = useCallback(
    (count = 1) => {
      if (count <= 0) return;
      pocket.notifyCountAdded(count);
      onJumpsRef.current(count);
    },
    [pocket]
  );

  const drainNativeJumps = useCallback(async () => {
    if (!isNative) return;
    if (isDrainingRef.current) {
      drainQueuedRef.current = true;
      return;
    }

    isDrainingRef.current = true;
    try {
      const res = await NativePedometer.consumePendingSteps({ expectedMode: 'jump_rope' });
      if (res.sensitivity !== 'jump_rope') {
        setIsActive(false);
        return;
      }
      if (res.pendingSteps > 0) {
        pocket.notifyCountAdded(res.pendingSteps);
        onJumpsRef.current(res.pendingSteps);
        setSensorConfirmed(true);
      }
      setIsActive(res.isActive);
      if (res.isActive) {
        setSensorStatus('listening');
      }
    } catch {
      // Ignore transient native bridge errors
    } finally {
      isDrainingRef.current = false;
      if (drainQueuedRef.current) {
        drainQueuedRef.current = false;
        void drainNativeJumps();
      }
    }
  }, [isNative, pocket]);

  // Sync native background foreground service jumps when in jump_rope mode
  useEffect(() => {
    if (!isNative) return;

    let mounted = true;
    let listenerHandle: PluginListenerHandle | null = null;

    void drainNativeJumps();

    NativePedometer.addListener('stepUpdate', (data) => {
      if (!mounted || data.sensitivity !== 'jump_rope') return;
      void drainNativeJumps();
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
        void drainNativeJumps();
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
  }, [isNative, drainNativeJumps]);

  // Stop service automatically if Daily Quest becomes claimed
  useEffect(() => {
    if (isNative && disabled && isActive) {
      setIsActive(false);
      NativePedometer.stop()
        .then(() => drainNativeJumps())
        .catch(() => {});
    }
  }, [isNative, disabled, isActive, drainNativeJumps]);

  // Web/PWA DeviceMotion Accelerometer Jump Rope Detector (fallback when not running native Android service)
  useEffect(() => {
    if (isNative || !isActive || disabled) {
      return;
    }

    if (typeof window === 'undefined' || !('DeviceMotionEvent' in window)) {
      setSensorStatus('unsupported');
      return;
    }

    setSensorStatus('listening');
    wasAbovePeakRef.current = false;
    pendingCandidateRef.current = false;
    lastPeakMsRef.current = 0;

    const handleMotion = (event: DeviceMotionEvent) => {
      let netMag = 0;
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
        netMag = Math.sqrt(
          linear.x * linear.x + linear.y * linear.y + linear.z * linear.z
        );
      } else if (withGravity) {
        const x = withGravity.x ?? 0;
        const y = withGravity.y ?? 0;
        const z = withGravity.z ?? 0;
        if (x === 0 && y === 0 && z === 0) return;

        setSensorConfirmed(true);
        const rawMag = Math.sqrt(x * x + y * y + z * z);
        gravityRef.current = 0.85 * gravityRef.current + 0.15 * rawMag;
        netMag = Math.abs(rawMag - gravityRef.current);
      } else {
        return;
      }

      const now = Date.now();
      if (netMag >= JUMP_PEAK_THRESHOLD && !wasAbovePeakRef.current) {
        wasAbovePeakRef.current = true;
        const gap = now - lastPeakMsRef.current;

        if (gap >= MIN_JUMP_INTERVAL_MS && gap <= MAX_JUMP_INTERVAL_MS) {
          if (pendingCandidateRef.current) {
            pendingCandidateRef.current = false;
            recordJumps(2);
          } else {
            recordJumps(1);
          }
          lastPeakMsRef.current = now;
        } else if (gap > MAX_JUMP_INTERVAL_MS) {
          pendingCandidateRef.current = true;
          lastPeakMsRef.current = now;
        }
      } else if (netMag < JUMP_DIP_THRESHOLD) {
        wasAbovePeakRef.current = false;
      }
    };

    window.addEventListener('devicemotion', handleMotion);
    return () => {
      window.removeEventListener('devicemotion', handleMotion);
    };
  }, [isNative, isActive, disabled, recordJumps]);

  const start = useCallback(async () => {
    if (disabled) return;
    pocket.beginSession();

    if (isNative) {
      try {
        await NativePedometer.resetSession().catch(() => {});
        await NativePedometer.start({ sensitivity: 'jump_rope' });
        setSensorStatus('listening');
        setIsActive(true);
        await drainNativeJumps();
      } catch {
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
  }, [disabled, drainNativeJumps, isNative, pocket]);

  const finishWorkout = useCallback(async () => {
    setIsActive(false);

    if (isNative) {
      try {
        await NativePedometer.stop();
        await drainNativeJumps();
      } catch {
        // Ignore stop errors
      }
    }

    return pocket.finishSession();
  }, [drainNativeJumps, isNative, pocket]);

  const resetSession = useCallback(async () => {
    setIsActive(false);
    pocket.clearSummary();
    wasAbovePeakRef.current = false;
    pendingCandidateRef.current = false;
    lastPeakMsRef.current = 0;

    if (isNative) {
      try {
        await NativePedometer.stop();
        await NativePedometer.resetSession();
      } catch {
        // Ignore reset errors
      }
    }
  }, [isNative, pocket]);

  const tapManualJump = useCallback(() => {
    if (disabled) return;
    triggerTapHaptic();
    recordJumps(1);
  }, [disabled, recordJumps]);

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
    tapManualJump,
  };
}
