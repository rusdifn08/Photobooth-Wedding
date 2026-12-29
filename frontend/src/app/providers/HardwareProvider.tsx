import { type ReactNode, useEffect } from 'react';
import { connectPrintBridge } from '#features/print-dispatcher/index.ts';
import { attachTasteFxWatchdog } from '#features/taste-fx-overlays/index.ts';

export function HardwareProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    const disconnectBridge = connectPrintBridge();
    const detachWatchdog = attachTasteFxWatchdog();
    return () => {
      disconnectBridge();
      detachWatchdog();
    };
  }, []);

  return <>{children}</>;
}
