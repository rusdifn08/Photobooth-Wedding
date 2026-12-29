import { AnimatePresence, m } from 'motion/react';
import { cn } from '#shared/lib/index.ts';
import { ProgressRing } from './ProgressRing.tsx';

export interface CountdownDigitProps {
  value: number | null;
  progress: number;
  className?: string;
}

/**
 * Giant Cormorant Garamond countdown numeral with optical darkroom scrim.
 */
export function CountdownDigit({ value, progress, className }: CountdownDigitProps) {
  return (
    <AnimatePresence mode="wait">
      {value !== null && value > 0 && (
        <m.div
          key={value}
          initial={{ opacity: 0, scale: 1.14 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          className={cn(
            'pointer-events-none flex items-center justify-center rounded-full bg-[#12110F]/45 backdrop-blur-[4px]',
            className,
          )}
        >
          <ProgressRing
            size={210}
            strokeWidth={2.5}
            progress={progress}
            trackClassName="stroke-[#FDFBF7]/20"
            indicatorClassName="stroke-[#D4B47A]"
          >
            <span className="font-display text-[clamp(7rem,16vw,10rem)] leading-none font-light tracking-[-0.03em] text-[#FDFBF7] tabular-nums">
              {value}
            </span>
          </ProgressRing>
        </m.div>
      )}
    </AnimatePresence>
  );
}
