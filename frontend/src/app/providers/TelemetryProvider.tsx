import { createContext, type ReactNode, useContext, useEffect, useState } from 'react';
import {
  enableKioskGestureGuards,
  performanceWatchdog,
  type TelemetrySnapshot,
  wakeLockManager,
} from '#shared/lib/index.ts';

const TelemetryContext = createContext<TelemetrySnapshot>(performanceWatchdog.getSnapshot());

export function TelemetryProvider({ children }: { children: ReactNode }) {
  const [snapshot, setSnapshot] = useState<TelemetrySnapshot>(() =>
    performanceWatchdog.getSnapshot(),
  );

  useEffect(() => {
    performanceWatchdog.start();
    const unsubscribe = performanceWatchdog.subscribe(setSnapshot);
    const removeGuards = enableKioskGestureGuards();
    void wakeLockManager.acquire();

    return () => {
      unsubscribe();
      performanceWatchdog.stop();
      removeGuards();
      void wakeLockManager.release();
    };
  }, []);

  return <TelemetryContext.Provider value={snapshot}>{children}</TelemetryContext.Provider>;
}

export function useTelemetry(): TelemetrySnapshot {
  return useContext(TelemetryContext);
}
