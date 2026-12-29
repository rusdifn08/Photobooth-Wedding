import { m } from 'motion/react';
import { cn } from '#shared/lib/index.ts';

export interface SpotlightCountdownEdgeProps {
  active: boolean;
  pulseKey?: number;
  className?: string;
}

/**
 * FX-06 SpotlightCountdownEdge — Ambient champagne beam anchored to the top lens edge.
 * Guides guests' gaze intuitively upward toward the physical camera lens during 3-2-1.
 */
export function SpotlightCountdownEdge({
  active,
  pulseKey = 0,
  className,
}: SpotlightCountdownEdgeProps) {
  if (!active) {
    return null;
  }

  return (
    <m.div
      key={pulseKey}
      aria-hidden="true"
      initial={{ opacity: 0.2 }}
      animate={{ opacity: [0.22, 0.56, 0.22] }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      className={cn('pointer-events-none absolute inset-x-0 top-0 z-10 h-44', className)}
      style={{
        backgroundImage:
          'radial-gradient(ellipse 52% 100% at 50% 0%, rgba(212, 180, 122, 0.48), transparent 72%)',
      }}
    />
  );
}
