import { Plus } from '@phosphor-icons/react';
import { cn } from '#shared/lib/index.ts';
import { type StickerPreset, WEDDING_STICKER_CATALOG } from '../model/stickerCatalog.ts';

export interface StickerPickerGridProps {
  onAddSticker: (preset: StickerPreset) => void;
  className?: string;
}

export function StickerPickerGrid({ onAddSticker, className }: StickerPickerGridProps) {
  return (
    <div className={cn('grid grid-cols-2 gap-3', className)}>
      {WEDDING_STICKER_CATALOG.map((preset) => (
        <button
          key={preset.id}
          type="button"
          onClick={() => onAddSticker(preset)}
          className="group flex min-h-14 cursor-pointer items-center justify-between gap-2 rounded-[10px] border border-hairline bg-elevated px-3.5 py-2.5 text-left transition-[transform,border-color] active:scale-[0.97] hover:border-brass"
        >
          <span
            style={{
              backgroundColor: preset.bgColor,
              color: preset.textColor,
              borderColor: preset.borderColor,
            }}
            className="inline-flex items-center rounded-full border px-3 py-1 font-sans text-xs font-semibold tracking-wide"
          >
            {preset.label}
          </span>
          <Plus
            size={16}
            weight="regular"
            className="shrink-0 text-ink-muted group-hover:text-brass"
          />
        </button>
      ))}
    </div>
  );
}
