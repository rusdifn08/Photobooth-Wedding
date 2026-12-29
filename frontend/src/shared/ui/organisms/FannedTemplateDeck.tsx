import type { ReactNode } from 'react';
import { FannedCardStack } from '#shared/fx/index.ts';
import { cn } from '#shared/lib/index.ts';
import { TemplatePreviewTile } from '../molecules/TemplatePreviewTile.tsx';
import type { TemplateGalleryViewMode } from './TemplateCategoryBar.tsx';

export interface TemplateDeckEntry {
  id: string;
  name: string;
  meta: string;
  aspectRatio?: string;
  preview: ReactNode;
}

export interface FannedTemplateDeckProps {
  items: TemplateDeckEntry[];
  activeId: string;
  viewMode: TemplateGalleryViewMode;
  onSelect: (id: string) => void;
  className?: string;
}

export function FannedTemplateDeck({
  items,
  activeId,
  viewMode,
  onSelect,
  className,
}: FannedTemplateDeckProps) {
  if (viewMode === 'grid') {
    return (
      <div className={cn('grid grid-cols-2 gap-3 sm:gap-4', className)}>
        {items.map((item) => (
          <TemplatePreviewTile
            key={item.id}
            id={item.id}
            name={item.name}
            meta={item.meta}
            aspectRatio={item.aspectRatio}
            selected={item.id === activeId}
            onSelect={onSelect}
            preview={item.preview}
          />
        ))}
      </div>
    );
  }

  return (
    <FannedCardStack
      activeId={activeId}
      onSelect={onSelect}
      className={className}
      items={items.map((item) => ({
        id: item.id,
        content: (
          <div className="w-[168px] sm:w-[210px]">
            <TemplatePreviewTile
              id={item.id}
              name={item.name}
              meta={item.meta}
              aspectRatio={item.aspectRatio}
              selected={item.id === activeId}
              preview={item.preview}
            />
          </div>
        ),
      }))}
    />
  );
}
