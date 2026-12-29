import { m } from 'motion/react';
import { cn } from '#shared/lib/index.ts';
import { ProgressRing } from './ProgressRing.tsx';

export type ShutterTriggerState = 'idle' | 'counting' | 'capturing' | 'disabled';

export interface ShutterTriggerProps {
  state?: ShutterTriggerState;
  countdownProgress?: number;
  onClick?: () => void;
  ariaLabel?: string;
  className?: string;
}

/**
 * Leica rangefinder-inspired 88x88px tactile shutter trigger.
 */
export function ShutterTrigger({
  state = 'idle',
  countdownProgress = 0,
  onClick,
  ariaLabel = 'Take photo',
  className,
}: ShutterTriggerProps) {
  const isDisabled = state === 'disabled' || state === 'capturing';

  return (
    <button
      type="button"
      disabled={isDisabled}
      onClick={onClick}
      aria-label={ariaLabel}
      data-state={state}
      className={cn(
        'relative flex h-[88px] w-[88px] cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4B47A] disabled:cursor-not-allowed disabled:opacity-45',
        className,
      )}
    >
      <div className="pointer-events-none absolute inset-0 rounded-full border-[3px] border-[#FDFBF7]/90" />

      {state === 'counting' && (
        <div className="pointer-events-none absolute inset-0">
          <ProgressRing
            size={88}
            strokeWidth={4}
            progress={countdownProgress}
            trackClassName="stroke-transparent"
            indicatorClassName="stroke-[#D4B47A]"
          />
        </div>
      )}

      <m.span
        animate={
          state === 'idle'
            ? { scale: [1, 1.03, 1] }
            : state === 'capturing'
              ? { scale: 0.86 }
              : { scale: 0.94 }
        }
        transition={
          state === 'idle'
            ? { duration: 3, repeat: Number.POSITIVE_INFINITY, ease: 'easeInOut' }
            : { type: 'spring', stiffness: 520, damping: 32, mass: 0.8 }
        }
        whileTap={!isDisabled ? { scale: 0.86 } : undefined}
        className={cn(
          'flex h-[70px] w-[70px] items-center justify-center rounded-full border border-[#D4B47A]/40 transition-colors',
          state === 'capturing' ? 'bg-[#E4CCA0]' : 'bg-[#FDFBF7]',
        )}
      >
        <span className="h-[58px] w-[58px] rounded-full border border-[#141311]/10" />
      </m.span>
    </button>
  );
}
