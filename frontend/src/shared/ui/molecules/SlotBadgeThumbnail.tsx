import { ArrowCounterClockwise, Check } from '@phosphor-icons/react';
import { cn } from '#shared/lib/index.ts';
import { OpticalFrame } from '../atoms/OpticalFrame.tsx';

export interface SlotBadgeThumbnailProps {
  slotIndex: number;
  imageUrl?: string;
  aspectRatio?: string;
  active?: boolean;
  retakeLabel?: string;
  onRetake?: (slotIndex: number) => void;
  className?: string;
}

export function SlotBadgeThumbnail({
  slotIndex,
  imageUrl,
  aspectRatio = '4 / 3',
  active = false,
  retakeLabel,
  onRetake,
  className,
}: SlotBadgeThumbnailProps) {
  const numLabel = String(slotIndex + 1).padStart(2, '0');

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <div className="relative">
        <OpticalFrame
          aspectRatio={aspectRatio}
          selected={active}
          className={cn('w-full bg-subtle', !imageUrl && 'border-dashed border-hairline-strong')}
        >
          {imageUrl ? (
            <img src={imageUrl} alt={`Pose ${numLabel}`} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <span className="font-mono text-xs tracking-widest text-ink-muted">{numLabel}</span>
            </div>
          )}
        </OpticalFrame>

        <span
          className={cn(
            'absolute top-2 left-2 inline-flex items-center gap-1 rounded-[4px] px-2 py-0.5 font-mono text-[11px] font-medium tracking-wider',
            imageUrl
              ? 'bg-[#12110F]/75 text-[#FDFBF7]'
              : 'bg-elevated/90 text-ink-muted border border-hairline',
          )}
        >
          {imageUrl && <Check size={12} weight="bold" className="text-[#9BC098]" />}
          {numLabel}
        </span>
      </div>

      {onRetake && imageUrl && (
        <button
          type="button"
          onClick={() => onRetake(slotIndex)}
          className="inline-flex min-h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-[8px] border border-hairline bg-elevated px-3 font-sans text-xs font-semibold text-ink transition-colors hover:border-hairline-strong hover:bg-subtle active:scale-[0.97] sm:min-h-12"
        >
          <ArrowCounterClockwise size={16} weight="regular" className="text-brass" />
          <span>{retakeLabel ?? `Pose ${numLabel}`}</span>
        </button>
      )}
    </div>
  );
}
