import { Cards, SquaresFour } from '@phosphor-icons/react';
import { cn } from '#shared/lib/index.ts';

export interface TemplateCategoryOption {
  id: string;
  label: string;
}

export type TemplateGalleryViewMode = 'deck' | 'grid';

export interface TemplateCategoryBarProps {
  categories: TemplateCategoryOption[];
  activeCategory: string;
  onCategoryChange: (id: string) => void;
  viewMode: TemplateGalleryViewMode;
  onViewModeChange: (mode: TemplateGalleryViewMode) => void;
  deckLabel?: string;
  gridLabel?: string;
  className?: string;
}

export function TemplateCategoryBar({
  categories,
  activeCategory,
  onCategoryChange,
  viewMode,
  onViewModeChange,
  deckLabel = 'Deck',
  gridLabel = 'Grid',
  className,
}: TemplateCategoryBarProps) {
  return (
    <div className={cn('flex flex-wrap items-center justify-between gap-3', className)}>
      <div className="scrollbar-none flex min-w-0 flex-1 gap-1.5 overflow-x-auto pb-1 sm:gap-2">
        {categories.map((cat) => {
          const active = cat.id === activeCategory;
          return (
            <button
              key={cat.id}
              type="button"
              aria-pressed={active}
              onClick={() => onCategoryChange(cat.id)}
              className={cn(
                'inline-flex min-h-10 shrink-0 cursor-pointer items-center rounded-[8px] border px-3 font-sans text-xs font-medium transition-colors active:scale-[0.97] sm:min-h-14 sm:px-4 sm:text-sm',
                active
                  ? 'border-brass bg-brass text-on-brass'
                  : 'border-hairline bg-elevated text-ink-secondary hover:border-hairline-strong hover:text-ink',
              )}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      <fieldset
        aria-label="Gallery view mode"
        className="m-0 inline-flex min-h-10 shrink-0 items-center rounded-[8px] border border-hairline bg-subtle p-1 sm:min-h-14"
      >
        <button
          type="button"
          aria-pressed={viewMode === 'deck'}
          onClick={() => onViewModeChange('deck')}
          className={cn(
            'inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-[6px] px-3 font-sans text-xs font-semibold transition-colors',
            viewMode === 'deck' ? 'bg-elevated text-ink shadow-xs' : 'text-ink-muted',
          )}
        >
          <Cards size={16} weight={viewMode === 'deck' ? 'fill' : 'light'} />
          <span>{deckLabel}</span>
        </button>
        <button
          type="button"
          aria-pressed={viewMode === 'grid'}
          onClick={() => onViewModeChange('grid')}
          className={cn(
            'inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-[6px] px-3 font-sans text-xs font-semibold transition-colors',
            viewMode === 'grid' ? 'bg-elevated text-ink shadow-xs' : 'text-ink-muted',
          )}
        >
          <SquaresFour size={16} weight={viewMode === 'grid' ? 'fill' : 'light'} />
          <span>{gridLabel}</span>
        </button>
      </fieldset>
    </div>
  );
}
