import { cn } from '#shared/lib/index.ts';

export interface FilterThumbnailCardProps {
  id: string;
  label: string;
  badgeColorHex?: string;
  previewImageUrl?: string;
  previewCssFilter?: string;
  selected?: boolean;
  darkroom?: boolean;
  onSelect: (id: string) => void;
}

export function FilterThumbnailCard({
  id,
  label,
  badgeColorHex,
  previewImageUrl,
  previewCssFilter,
  selected = false,
  darkroom = true,
  onSelect,
}: FilterThumbnailCardProps) {
  const swatchBg = badgeColorHex
    ? `linear-gradient(135deg, ${badgeColorHex} 0%, #8E7458 62%, #2F2822 100%)`
    : 'linear-gradient(135deg, #E8D5BC 0%, #BFA07A 48%, #5D4A3A 100%)';

  return (
    <button
      type="button"
      onClick={() => onSelect(id)}
      aria-pressed={selected}
      className="flex min-h-12 min-w-[60px] shrink-0 cursor-pointer flex-col items-center gap-1 rounded-[10px] p-1 transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass sm:min-w-[74px] sm:gap-1.5 sm:p-1.5"
    >
      <div
        className={cn(
          'relative h-[50px] w-[50px] overflow-hidden rounded-[9px] border transition-colors sm:h-[66px] sm:w-[66px]',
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
              backgroundImage: swatchBg,
            }}
            className="h-full w-full"
          />
        )}
      </div>
      <span
        className={cn(
          'max-w-[66px] truncate font-sans text-[10px] tracking-[0.02em] sm:max-w-[78px] sm:text-xs',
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
