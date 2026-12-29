import { AnimatePresence, m } from 'motion/react';

export interface ShutterFlashProps {
  flashKey: number;
  durationMs?: number;
}

/**
 * Warm studio softbox flash overlay (#FFFDF9) fired at t=0 during shutter capture.
 */
export function ShutterFlash({ flashKey, durationMs = 180 }: ShutterFlashProps) {
  return (
    <AnimatePresence>
      {flashKey > 0 && (
        <m.div
          key={flashKey}
          aria-hidden="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.94, 0] }}
          exit={{ opacity: 0 }}
          transition={{
            duration: durationMs / 1000,
            times: [0, 0.14, 1],
            ease: [0.16, 1, 0.3, 1],
          }}
          className="pointer-events-none fixed inset-0 z-50 bg-[#FFFDF9]"
        />
      )}
    </AnimatePresence>
  );
}
