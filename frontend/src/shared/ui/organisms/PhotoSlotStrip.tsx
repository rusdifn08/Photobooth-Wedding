import { cn } from '#shared/lib/index.ts';
import { SlotBadgeThumbnail } from '../molecules/SlotBadgeThumbnail.tsx';

export interface PhotoSlotItem {
  slotIndex: number;
  imageUrl?: string;
  aspectRatio?: string;
}

export interface PhotoSlotStripProps {
  slots: PhotoSlotItem[];
  activeSlotIndex?: number;
  retakeLabelBuilder?: (slotNumber: number) => string;
  onRetake?: (slotIndex: number) => void;
  className?: string;
}

export function PhotoSlotStrip({
  slots,
  activeSlotIndex,
  retakeLabelBuilder,
  onRetake,
  className,
}: PhotoSlotStripProps) {
  return (
    <div
      className={cn(
        'grid gap-3 sm:gap-4',
        slots.length === 1
          ? 'mx-auto w-full max-w-xs grid-cols-1 sm:max-w-sm'
          : slots.length === 2
            ? 'grid-cols-2'
            : slots.length === 3
              ? 'grid-cols-2 sm:grid-cols-3'
              : 'grid-cols-2 sm:grid-cols-4',
        className,
      )}
    >
      {slots.map((slot) => (
        <SlotBadgeThumbnail
          key={slot.slotIndex}
          slotIndex={slot.slotIndex}
          imageUrl={slot.imageUrl}
          aspectRatio={slot.aspectRatio}
          active={activeSlotIndex === slot.slotIndex}
          retakeLabel={retakeLabelBuilder?.(slot.slotIndex + 1)}
          onRetake={onRetake}
        />
      ))}
    </div>
  );
}
