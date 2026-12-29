import { Minus, Plus } from '@phosphor-icons/react';
import { cn } from '#shared/lib/index.ts';

export interface CopyCounterStepperProps {
  value: number;
  min?: number;
  max: number;
  paperRemaining?: number;
  label?: string;
  helperText?: string;
  onChange: (next: number) => void;
  className?: string;
}

export function CopyCounterStepper({
  value,
  min = 1,
  max,
  paperRemaining,
  label,
  helperText,
  onChange,
  className,
}: CopyCounterStepperProps) {
  const effectiveMax =
    paperRemaining !== undefined ? Math.max(0, Math.min(max, paperRemaining)) : max;
  const canDecrement = value > min;
  const canIncrement = value < effectiveMax;

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      {label && (
        <span className="font-sans text-xs font-semibold tracking-[0.14em] text-ink-muted uppercase">
          {label}
        </span>
      )}
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          aria-label="Decrease copies"
          disabled={!canDecrement}
          onClick={() => onChange(Math.max(min, value - 1))}
          className="inline-flex h-16 w-16 cursor-pointer items-center justify-center rounded-[8px] border border-hairline-strong bg-elevated text-ink transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass disabled:cursor-not-allowed disabled:opacity-35"
        >
          <Minus size={22} weight="regular" />
        </button>

        <div className="flex min-w-16 flex-col items-center">
          <span className="font-display text-4xl leading-none font-medium text-ink tabular-nums">
            {value}
          </span>
        </div>

        <button
          type="button"
          aria-label="Increase copies"
          disabled={!canIncrement}
          onClick={() => onChange(Math.min(effectiveMax, value + 1))}
          className="inline-flex h-16 w-16 cursor-pointer items-center justify-center rounded-[8px] border border-hairline-strong bg-elevated text-ink transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass disabled:cursor-not-allowed disabled:opacity-35"
        >
          <Plus size={22} weight="regular" />
        </button>
      </div>
      {helperText && <p className="font-sans text-xs text-ink-muted">{helperText}</p>}
    </div>
  );
}
