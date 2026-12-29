import { useCallback, useEffect, useRef, useState } from 'react';

export interface UseIdleResetOptions {
  enabled: boolean;
  paused?: boolean;
  timeoutMs: number;
  warningMs: number;
  onTimeout: () => void;
}

export interface UseIdleResetResult {
  isWarningOpen: boolean;
  secondsRemaining: number;
  totalWarningSeconds: number;
  stayActive: () => void;
}

export function useIdleReset({
  enabled,
  paused = false,
  timeoutMs,
  warningMs,
  onTimeout,
}: UseIdleResetOptions): UseIdleResetResult {
  const totalWarningSeconds = Math.max(1, Math.round(warningMs / 1000));
  const [isWarningOpen, setIsWarningOpen] = useState(false);
  const [secondsRemaining, setSecondsRemaining] = useState(totalWarningSeconds);

  const onTimeoutRef = useRef(onTimeout);
  onTimeoutRef.current = onTimeout;

  const warningTimerRef = useRef<number | null>(null);
  const countdownIntervalRef = useRef<number | null>(null);

  const clearTimers = useCallback(() => {
    if (warningTimerRef.current !== null) {
      window.clearTimeout(warningTimerRef.current);
      warningTimerRef.current = null;
    }
    if (countdownIntervalRef.current !== null) {
      window.clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }
  }, []);

  const armTimers = useCallback(() => {
    clearTimers();
    setIsWarningOpen(false);
    setSecondsRemaining(totalWarningSeconds);

    if (!enabled || paused) {
      return;
    }

    const delayBeforeWarning = Math.max(1000, timeoutMs - warningMs);
    warningTimerRef.current = window.setTimeout(() => {
      setIsWarningOpen(true);
      let left = totalWarningSeconds;
      setSecondsRemaining(left);

      countdownIntervalRef.current = window.setInterval(() => {
        left -= 1;
        if (left <= 0) {
          clearTimers();
          setIsWarningOpen(false);
          onTimeoutRef.current();
          return;
        }
        setSecondsRemaining(left);
      }, 1000);
    }, delayBeforeWarning);
  }, [clearTimers, enabled, paused, timeoutMs, totalWarningSeconds, warningMs]);

  useEffect(() => {
    armTimers();
    if (!enabled || paused) {
      return clearTimers;
    }

    const onActivity = () => {
      if (!isWarningOpen) {
        armTimers();
      }
    };

    window.addEventListener('pointerdown', onActivity, { passive: true });
    window.addEventListener('keydown', onActivity);

    return () => {
      clearTimers();
      window.removeEventListener('pointerdown', onActivity);
      window.removeEventListener('keydown', onActivity);
    };
  }, [armTimers, clearTimers, enabled, paused, isWarningOpen]);

  return {
    isWarningOpen,
    secondsRemaining,
    totalWarningSeconds,
    stayActive: armTimers,
  };
}
