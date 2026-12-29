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
    <div className={cn('flex w-full items-center gap-1.5 overflow-x-auto pb-1', className)}>
      {PHOTO_FILTER_REGISTRY.map((preset) => (
        <FilterThumbnailCard
          key={preset.id}
          id={preset.id}
          label={preset.shortLabel}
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
