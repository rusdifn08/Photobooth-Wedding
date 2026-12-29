import type { ReactNode } from 'react';
import { cn } from '#shared/lib/index.ts';

export interface EditorialModeCardProps {
  title: string;
  meta: string;
  description: string;
  icon: ReactNode;
  previewGlyph?: ReactNode;
  selected?: boolean;
  disabled?: boolean;
  onSelect: () => void;
  className?: string;
}

export function EditorialModeCard({
  title,
  meta,
  description,
  icon,
  previewGlyph,
  selected = false,
  disabled = false,
  onSelect,
  className,
}: EditorialModeCardProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onSelect}
      aria-pressed={selected}
      className={cn(
        'atelier-card group flex min-h-[210px] w-full cursor-pointer flex-col justify-between rounded-[14px] p-6 text-left transition-[transform,border-color,background-color] active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass disabled:cursor-not-allowed disabled:opacity-40',
        selected ? 'border-2 border-brass bg-elevated' : 'hover:border-hairline-strong',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-full border border-hairline bg-subtle text-brass">
          {icon}
        </div>
        {previewGlyph}
      </div>

      <div className="mt-6">
        <p className="font-mono text-[11px] tracking-[0.14em] text-brass uppercase">{meta}</p>
        <h3 className="mt-1.5 font-display text-2xl leading-tight font-medium text-ink">{title}</h3>
        <p className="mt-2 font-sans text-sm leading-relaxed text-ink-secondary">{description}</p>
      </div>
    </button>
  );
}
