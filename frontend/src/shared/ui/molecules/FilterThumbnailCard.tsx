import { cn } from '#shared/lib/index.ts';

export interface FilterThumbnailCardProps {
  id: string;
  label: string;
  previewImageUrl?: string;
  previewCssFilter?: string;
  selected?: boolean;
  darkroom?: boolean;
  onSelect: (id: string) => void;
}

export function FilterThumbnailCard({
  id,
  label,
  previewImageUrl,
  previewCssFilter,
  selected = false,
  darkroom = true,
  onSelect,
}: FilterThumbnailCardProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(id)}
      aria-pressed={selected}
      className="flex min-h-14 min-w-[78px] shrink-0 cursor-pointer flex-col items-center gap-2 rounded-[10px] p-1.5 transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass"
    >
      <div
        className={cn(
          'relative h-[76px] w-[76px] overflow-hidden rounded-[10px] border transition-colors',
          selected
            ? 'border-2 border-[#D4B47A] ring-2 ring-[#D4B47A]/35'
            : darkroom
              ? 'border-[#F6F1E7]/20'
              : 'border-hairline',
        )}
      >
        {previewImageUrl ? (
          <img
            src={previewImageUrl}
            alt={label}
            style={{ filter: previewCssFilter }}
            className="h-full w-full object-cover"
          />
        ) : (
          <div
            style={{
              filter: previewCssFilter,
              backgroundImage: 'linear-gradient(135deg, #E8D5BC 0%, #BFA07A 48%, #5D4A3A 100%)',
            }}
            className="h-full w-full"
          />
        )}
      </div>
      <span
        className={cn(
          'max-w-[82px] truncate font-sans text-xs tracking-[0.02em]',
          darkroom
            ? selected
              ? 'font-semibold text-[#FDFBF7]'
              : 'font-medium text-[#C7BFAF]'
            : selected
              ? 'font-semibold text-ink'
              : 'font-medium text-ink-secondary',
        )}
      >
        {label}
      </span>
    </button>
  );
}
