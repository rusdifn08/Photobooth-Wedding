import { cn } from '#shared/lib/index.ts';
import { FilterThumbnailCard } from '#shared/ui/index.ts';
import { PHOTO_FILTER_REGISTRY } from '../model/filterRegistry.ts';

export interface FilterCarouselProps {
  activeFilterId: string;
  previewImageUrl?: string;
  darkroom?: boolean;
  onSelect: (filterId: string) => void;
  className?: string;
}

export function FilterCarousel({
  activeFilterId,
  previewImageUrl,
  darkroom = true,
  onSelect,
  className,
}: FilterCarouselProps) {
  return (
    <div
      className={cn(
        'scrollbar-none flex w-full items-center gap-1 overflow-x-auto pb-0.5 sm:gap-1.5',
        className,
      )}
    >
      {PHOTO_FILTER_REGISTRY.map((preset) => (
        <FilterThumbnailCard
          key={preset.id}
          id={preset.id}
          label={preset.shortLabel}
          badgeColorHex={preset.badgeColorHex}
          previewImageUrl={previewImageUrl}
          previewCssFilter={preset.cssFilterFallback}
          selected={preset.id === activeFilterId}
          darkroom={darkroom}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
}
