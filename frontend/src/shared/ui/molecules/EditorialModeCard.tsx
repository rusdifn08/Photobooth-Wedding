import { CaretRight } from '@phosphor-icons/react';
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
        'atelier-card group flex min-h-[84px] w-full cursor-pointer flex-row items-center gap-3.5 rounded-[14px] p-3.5 text-left transition-[transform,border-color,background-color] active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass disabled:cursor-not-allowed disabled:opacity-40 sm:min-h-[192px] sm:flex-col sm:items-stretch sm:justify-between sm:p-6',
        selected ? 'border-2 border-brass bg-elevated' : 'hover:border-hairline-strong',
        className,
      )}
    >
      <div className="flex shrink-0 items-start justify-between gap-4 sm:w-full">
        <div className="flex h-11 w-11 items-center justify-center rounded-full border border-hairline bg-subtle text-brass sm:h-12 sm:w-12">
          {icon}
        </div>
        <div className="hidden sm:block">{previewGlyph}</div>
      </div>

      <div className="min-w-0 flex-1 sm:mt-5">
        <p className="truncate font-mono text-[10px] tracking-[0.12em] text-brass uppercase sm:text-[11px] sm:tracking-[0.14em]">
          {meta}
        </p>
        <h3 className="mt-0.5 font-display text-xl leading-tight font-medium text-ink sm:mt-1.5 sm:text-2xl">
          {title}
        </h3>
        <p className="mt-0.5 line-clamp-2 font-sans text-xs leading-snug text-ink-secondary sm:mt-2 sm:line-clamp-none sm:text-sm sm:leading-relaxed">
          {description}
        </p>
      </div>

      <CaretRight size={18} weight="light" className="shrink-0 text-ink-muted sm:hidden" />
    </button>
  );
}
