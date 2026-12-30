import { CheckCircle } from '@phosphor-icons/react';
import type { ReactNode } from 'react';
import { cn } from '#shared/lib/index.ts';

export interface TemplatePreviewTileProps {
  id: string;
  name: string;
  meta: string;
  aspectRatio?: string;
  selected?: boolean;
  onSelect?: (id: string) => void;
  preview: ReactNode;
  className?: string;
}

export function TemplatePreviewTile({
  id,
  name,
  meta,
  selected = false,
  onSelect,
  preview,
  className,
}: TemplatePreviewTileProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect?.(id)}
      aria-pressed={selected}
      className={cn(
        'group flex min-h-14 w-full cursor-pointer flex-col gap-2.5 rounded-[12px] border bg-elevated p-2.5 text-left transition-[border-color,transform,box-shadow] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass sm:p-3',
        selected
          ? 'border-2 border-brass shadow-[var(--ambient-penumbra)]'
          : 'border-hairline hover:border-hairline-strong',
        className,
      )}
    >
      <div className="relative flex h-[156px] w-full items-center justify-center overflow-hidden rounded-[8px] bg-subtle p-2 sm:h-[190px] sm:p-2.5">
        <div className="flex h-full w-full items-center justify-center">{preview}</div>
        {selected && (
          <span className="absolute top-2 right-2 rounded-full bg-elevated text-brass shadow-sm">
            <CheckCircle size={22} weight="fill" />
          </span>
        )}
      </div>
      <div className="px-0.5">
        <p className="truncate font-sans text-xs font-semibold text-ink sm:text-sm">{name}</p>
        <p className="mt-0.5 truncate font-mono text-[10px] tracking-wider text-ink-muted uppercase sm:text-[11px]">
          {meta}
        </p>
      </div>
    </button>
  );
}
