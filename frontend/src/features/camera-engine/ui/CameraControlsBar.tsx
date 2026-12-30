import { FlipHorizontal, Timer } from '@phosphor-icons/react';
import { cn } from '#shared/lib/index.ts';

export interface CameraControlsBarProps {
  timerSeconds: 0 | 3 | 5;
  mirrorPreview: boolean;
  instantLabel?: string;
  onTimerChange: (next: 0 | 3 | 5) => void;
  onMirrorToggle: () => void;
  className?: string;
}

const TIMER_OPTIONS: Array<0 | 3 | 5> = [0, 3, 5];

export function CameraControlsBar({
  timerSeconds,
  mirrorPreview,
  instantLabel = 'Instan',
  onTimerChange,
  onMirrorToggle,
  className,
}: CameraControlsBarProps) {
  return (
    <div className={cn('flex items-center gap-1.5 sm:gap-2', className)}>
      <fieldset
        aria-label="Countdown timer"
        className="m-0 inline-flex min-h-10 items-center gap-0.5 rounded-[10px] border border-[#F6F1E7]/18 bg-[#12110F]/65 p-0.5 sm:min-h-12 sm:gap-1 sm:p-1"
      >
        <span className="hidden px-1.5 text-[#D4B47A] sm:inline-flex">
          <Timer size={16} weight="light" />
        </span>
        {TIMER_OPTIONS.map((sec) => {
          const active = timerSeconds === sec;
          return (
            <button
              key={sec}
              type="button"
              aria-pressed={active}
              onClick={() => onTimerChange(sec)}
              className={cn(
                'min-h-8 cursor-pointer rounded-[7px] px-2.5 font-sans text-[11px] font-semibold transition-colors sm:min-h-9 sm:rounded-[8px] sm:px-3 sm:text-xs',
                active ? 'bg-[#D4B47A] text-[#141311]' : 'text-[#C7BFAF] hover:text-[#FDFBF7]',
              )}
            >
              {sec === 0 ? instantLabel : `${sec}d`}
            </button>
          );
        })}
      </fieldset>

      <button
        type="button"
        aria-label="Toggle mirror preview"
        aria-pressed={mirrorPreview}
        onClick={onMirrorToggle}
        className={cn(
          'inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-[10px] border transition-colors sm:h-12 sm:w-12',
          mirrorPreview
            ? 'border-[#D4B47A] bg-[#D4B47A]/20 text-[#E4CCA0]'
            : 'border-[#F6F1E7]/18 bg-[#12110F]/65 text-[#C7BFAF]',
        )}
      >
        <FlipHorizontal size={18} weight="regular" className="sm:h-5 sm:w-5" />
      </button>
    </div>
  );
}
