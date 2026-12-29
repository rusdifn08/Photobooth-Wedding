import { INK_SWATCH_PALETTE } from '#shared/design-system/index.ts';
import { cn } from '#shared/lib/index.ts';

export type StrokeWidthOption = 'thin' | 'medium' | 'bold';

export interface WishInkSelectorProps {
  inkColor: string;
  strokeWidth: StrokeWidthOption;
  label?: string;
  onInkChange: (hex: string) => void;
  onStrokeWidthChange: (next: StrokeWidthOption) => void;
  className?: string;
}

const THICKNESS_OPTIONS: Array<{ id: StrokeWidthOption; label: string; dotPx: number }> = [
  { id: 'thin', label: 'S', dotPx: 6 },
  { id: 'medium', label: 'M', dotPx: 10 },
  { id: 'bold', label: 'L', dotPx: 14 },
];

export function WishInkSelector({
  inkColor,
  strokeWidth,
  label,
  onInkChange,
  onStrokeWidthChange,
  className,
}: WishInkSelectorProps) {
  return (
    <div className={cn('flex flex-col gap-3', className)}>
      {label && (
        <span className="font-sans text-xs font-semibold tracking-[0.14em] text-ink-muted uppercase">
          {label}
        </span>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <fieldset aria-label="Ink color" className="m-0 flex items-center gap-2 border-0 p-0">
          {INK_SWATCH_PALETTE.map((swatch) => {
            const active = inkColor.toLowerCase() === swatch.hex.toLowerCase();
            return (
              <button
                key={swatch.id}
                type="button"
                aria-label={swatch.label}
                aria-pressed={active}
                onClick={() => onInkChange(swatch.hex)}
                className={cn(
                  'flex h-14 w-14 cursor-pointer items-center justify-center rounded-full border transition-transform active:scale-95',
                  active
                    ? 'border-2 border-brass bg-subtle'
                    : 'border-hairline hover:border-hairline-strong',
                )}
              >
                <span
                  className="h-9 w-9 rounded-full border border-black/15"
                  style={{ backgroundColor: swatch.hex }}
                />
              </button>
            );
          })}
        </fieldset>

        <fieldset
          aria-label="Stroke width"
          className="m-0 inline-flex items-center gap-1 rounded-[8px] border border-hairline bg-subtle p-1"
        >
          {THICKNESS_OPTIONS.map((opt) => {
            const active = strokeWidth === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-label={`Stroke ${opt.id}`}
                aria-pressed={active}
                onClick={() => onStrokeWidthChange(opt.id)}
                className={cn(
                  'flex h-12 w-12 cursor-pointer items-center justify-center rounded-[6px] transition-colors',
                  active ? 'bg-brass text-on-brass' : 'text-ink-secondary hover:text-ink',
                )}
              >
                <span
                  className="rounded-full bg-current"
                  style={{ width: opt.dotPx, height: opt.dotPx }}
                />
              </button>
            );
          })}
        </fieldset>
      </div>
    </div>
  );
}
