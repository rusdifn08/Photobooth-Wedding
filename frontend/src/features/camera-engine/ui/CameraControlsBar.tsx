import { FlipHorizontal, Timer } from '@phosphor-icons/react';
import { cn } from '#shared/lib/index.ts';

export interface CameraControlsBarProps {
  timerSeconds: 0 | 3 | 5;
  mirrorPreview: boolean;
  onTimerChange: (next: 0 | 3 | 5) => void;
  onMirrorToggle: () => void;
  className?: string;
}

const TIMER_OPTIONS: Array<0 | 3 | 5> = [3, 5, 0];

export function CameraControlsBar({
  timerSeconds,
  mirrorPreview,
  onTimerChange,
  onMirrorToggle,
  className,
}: CameraControlsBarProps) {
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <fieldset
        aria-label="Countdown timer"
        className="m-0 inline-flex min-h-14 items-center gap-1 rounded-[10px] border border-[#F6F1E7]/18 bg-[#12110F]/65 p-1"
      >
        <span className="px-2 text-[#D4B47A]">
          <Timer size={18} weight="light" />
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
                'min-h-11 min-w-12 cursor-pointer rounded-[8px] px-2.5 font-mono text-xs font-medium transition-colors',
                active ? 'bg-[#D4B47A] text-[#141311]' : 'text-[#C7BFAF] hover:text-[#FDFBF7]',
              )}
            >
              {sec === 0 ? '0s' : `${sec}s`}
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
          'inline-flex h-14 w-14 cursor-pointer items-center justify-center rounded-[10px] border transition-colors',
          mirrorPreview
            ? 'border-[#D4B47A] bg-[#D4B47A]/20 text-[#E4CCA0]'
            : 'border-[#F6F1E7]/18 bg-[#12110F]/65 text-[#C7BFAF]',
        )}
      >
        <FlipHorizontal size={20} weight="regular" />
      </button>
    </div>
  );
}
