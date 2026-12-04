import { useCallback, useEffect, useRef, useState } from 'react';
import { Capacitor, PluginListenerHandle } from '@capacitor/core';
import { NativePedometer, SensorStatus } from '@/src/hooks/usePedometer';

interface UseJumpRopeOptions {
  disabled?: boolean;
  completedValue: number;
  onJumpsRecorded: (jumps: number) => void;
}

interface WakeLockSentinelLike {
  release: () => Promise<void>;
}

const JUMP_PEAK_THRESHOLD = 16.5; // m/s² net impulse (16-18 m/s² band)
const JUMP_DIP_THRESHOLD = 6.5; // flight/landing dip reset
const MIN_JUMP_INTERVAL_MS = 280; // ~214 jumps/min ceiling
const MAX_JUMP_INTERVAL_MS = 900; // ~66 jumps/min floor

export function useJumpRope({
  disabled = false,
  completedValue,
  onJumpsRecorded,
}: UseJumpRopeOptions) {
  const isNative = Capacitor.isNativePlatform();

  const [isActive, setIsActive] = useState(false);
  const [sessionJumps, setSessionJumps] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [liveJpm, setLiveJpm] = useState(0);
  const [peakSignal, setPeakSignal] = useState(0);
  const [sensorStatus, setSensorStatus] = useState<SensorStatus>('idle');
  const [sensorConfirmed, setSensorConfirmed] = useState(false);
  const [wakeLockActive, setWakeLockActive] = useState(false);

  const onJumpsRef = useRef(onJumpsRecorded);
  onJumpsRef.current = onJumpsRecorded;

  const completedRef = useRef(completedValue);
  completedRef.current = completedValue;

  const gravityRef = useRef<number>(9.81);
  const wasAbovePeakRef = useRef<boolean>(false);
  const pendingCandidateRef = useRef<boolean>(false);
  const lastPeakMsRef = useRef<number>(0);
  const recentJumpTimesRef = useRef<number[]>([]);
  const wakeLockRef = useRef<WakeLockSentinelLike | null>(null);
  const isDrainingRef = useRef(false);
  const drainQueuedRef = useRef(false);
  const pulseTimerRef = useRef<number | null>(null);

  const triggerMilestoneHaptic = useCallback((added: number) => {
    const prev = completedRef.current;
    const next = prev + added;
    completedRef.current = next;

    if (Math.floor(next / 25) > Math.floor(prev / 25)) {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        try {
          navigator.vibrate(28);
        } catch {
          // Ignore vibrate restrictions
        }
      }
    }
  }, []);

  const updateCadenceFromBatch = useCallback((count: number) => {
    const now = Date.now();
    const additions = Array.from({ length: Math.min(count, 20) }, () => now);
    recentJumpTimesRef.current = [
      ...recentJumpTimesRef.current.filter((t) => now - t < 10000),
      ...additions,
    ];
    if (recentJumpTimesRef.current.length >= 2) {
      const spanSec = (now - recentJumpTimesRef.current[0]) / 1000;
      if (spanSec > 0.5) {
        const jpm = Math.round(((recentJumpTimesRef.current.length - 1) / spanSec) * 60);
        setLiveJpm(Math.min(220, Math.max(40, jpm)));
      }
    }
  }, []);

  const recordJumps = useCallback(
    (count = 1) => {
      if (count <= 0) return;
      triggerMilestoneHaptic(count);
      setSessionJumps((prev) => prev + count);
      onJumpsRef.current(count);
      updateCadenceFromBatch(count);
    },
    [triggerMilestoneHaptic, updateCadenceFromBatch]
  );

  const pulseNativeSignal = useCallback(() => {
    setPeakSignal(17.4);
    if (pulseTimerRef.current !== null) {
      window.clearTimeout(pulseTimerRef.current);
    }
    pulseTimerRef.current = window.setTimeout(() => {
      setPeakSignal(0);
      pulseTimerRef.current = null;
    }, 350);
  }, []);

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
        triggerMilestoneHaptic(res.pendingSteps);
        onJumpsRef.current(res.pendingSteps);
        setSensorConfirmed(true);
        updateCadenceFromBatch(res.pendingSteps);
        pulseNativeSignal();
      }
      setSessionJumps(res.sessionSteps);
      setIsActive(res.isActive);
      if (res.isActive) {
        setSensorStatus('listening');
        if (res.startedAtMs > 0) {
          setElapsedSeconds(Math.max(0, Math.floor((Date.now() - res.startedAtMs) / 1000)));
        }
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
  }, [isNative, pulseNativeSignal, triggerMilestoneHaptic, updateCadenceFromBatch]);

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
      if (pulseTimerRef.current !== null) {
        window.clearTimeout(pulseTimerRef.current);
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

  // Keep Screen Wake Lock active whenever Jump Rope session is running
  useEffect(() => {
    if (!isActive || disabled) {
      setWakeLockActive(false);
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
          setWakeLockActive(true);
        })
        .catch(() => {
          setWakeLockActive(false);
        });
    }

    return () => {
      setWakeLockActive(false);
      if (wakeLockRef.current) {
        wakeLockRef.current.release().catch(() => {});
        wakeLockRef.current = null;
      }
    };
  }, [isActive, disabled]);

  // Elapsed session clock & cadence decay when paused
  useEffect(() => {
    if (!isActive || disabled) return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((s) => s + 1);
      const now = Date.now();
      const recent = recentJumpTimesRef.current.filter((t) => now - t < 2500);
      if (recent.length === 0) {
        setLiveJpm(0);
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isActive, disabled]);

  // Web/PWA DeviceMotion Accelerometer Jump Rope Detector (fallback when not running native Android service)
  useEffect(() => {
    if (isNative || !isActive || disabled) {
      if (!isNative) {
        setPeakSignal(0);
      }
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

      setPeakSignal(Number(Math.min(28, netMag).toFixed(1)));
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

    if (isNative) {
      try {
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
  }, [disabled, isNative, drainNativeJumps]);

  const pause = useCallback(async () => {
    setIsActive(false);
    setLiveJpm(0);
    setPeakSignal(0);

    if (isNative) {
      try {
        await NativePedometer.stop();
        await drainNativeJumps();
      } catch {
        // Ignore stop errors
      }
    }
  }, [isNative, drainNativeJumps]);

  const resetSession = useCallback(async () => {
    setIsActive(false);
    setSessionJumps(0);
    setElapsedSeconds(0);
    setLiveJpm(0);
    setPeakSignal(0);
    recentJumpTimesRef.current = [];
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
  }, [isNative]);

  const tapManualJump = useCallback(() => {
    if (disabled) return;
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(14);
      } catch {
        // Ignore vibrate errors
      }
    }
    recordJumps(1);
  }, [disabled, recordJumps]);

  return {
    isActive,
    isNativeBackgroundSupported: isNative,
    wakeLockActive,
    sessionJumps,
    elapsedSeconds,
    liveJpm,
    peakSignal,
    sensorStatus,
    sensorConfirmed,
    start,
    pause,
    resetSession,
    tapManualJump,
  };
}
