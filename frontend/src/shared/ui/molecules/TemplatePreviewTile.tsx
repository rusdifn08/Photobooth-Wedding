import { CheckCircle } from '@phosphor-icons/react';
import type { ReactNode } from 'react';
import { cn } from '#shared/lib/index.ts';
import { OpticalFrame } from '../atoms/OpticalFrame.tsx';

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
  aspectRatio = '4 / 6',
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
        'group flex min-h-14 w-full cursor-pointer flex-col gap-3 rounded-[10px] border bg-elevated p-3 text-left transition-[border-color,transform,box-shadow] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass',
        selected
          ? 'border-2 border-brass shadow-[var(--ambient-penumbra)]'
          : 'border-hairline hover:border-hairline-strong',
        className,
      )}
    >
      <div className="relative flex w-full items-center justify-center rounded-[6px] bg-subtle p-3">
        <OpticalFrame aspectRatio={aspectRatio} className="w-full max-w-[160px]">
          {preview}
        </OpticalFrame>
        {selected && (
          <span className="absolute top-2 right-2 rounded-full bg-elevated text-brass shadow-sm">
            <CheckCircle size={22} weight="fill" />
          </span>
        )}
      </div>
      <div className="px-0.5">
        <p className="truncate font-sans text-sm font-semibold text-ink">{name}</p>
        <p className="mt-0.5 truncate font-mono text-[11px] tracking-wider text-ink-muted uppercase">
          {meta}
        </p>
      </div>
    </button>
  );
}
