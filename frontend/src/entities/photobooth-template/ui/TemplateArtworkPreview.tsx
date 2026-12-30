import { cn } from '#shared/lib/index.ts';
import type { PhotoboothTemplate } from '../model/template.types.ts';

export interface TemplateArtworkPreviewProps {
  template: PhotoboothTemplate;
  previewSlotUrls?: Record<number, string | undefined>;
  useThumbnail?: boolean;
  coupleNames?: string;
  className?: string;
}

/**
 * Layered PNG cutout template preview:
 * photo slots (or numbered placeholders) render beneath the transparent-cutout PNG frame.
 */
export function TemplateArtworkPreview({
  template,
  previewSlotUrls,
  useThumbnail = false,
  className,
}: TemplateArtworkPreviewProps) {
  const { widthPx: w, heightPx: h } = template.format;
  const frameSrc = useThumbnail ? template.assets.thumbnailUrl : template.assets.overlayUrl;

  return (
    <div
      role="img"
      aria-label={`${template.name} template preview`}
      className={cn('relative overflow-hidden select-none', className)}
      style={{
        aspectRatio: `${w} / ${h}`,
        backgroundColor: template.layers.background.color,
      }}
    >
      {/* Underlay: guest photos or subtle numbered studio placeholders behind transparent holes */}
      {template.layers.photoSlots.map((slot) => {
        const photoUrl = previewSlotUrls?.[slot.index];
        return (
          <div
            key={`slot-${slot.index}`}
            className="absolute z-0 overflow-hidden"
            style={{
              left: `${(slot.x / w) * 100}%`,
              top: `${(slot.y / h) * 100}%`,
              width: `${(slot.width / w) * 100}%`,
              height: `${(slot.height / h) * 100}%`,
              transform: slot.rotation !== 0 ? `rotate(${slot.rotation}deg)` : undefined,
            }}
          >
            {photoUrl ? (
              <img
                src={photoUrl}
                alt={`Pose ${slot.index + 1}`}
                draggable={false}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-[#E7DED2]/65">
                <span className="rounded-full border border-hairline bg-elevated/80 px-2 py-0.5 font-mono text-[9px] font-medium tracking-[0.14em] text-ink-muted sm:text-[10px]">
                  {String(slot.index + 1).padStart(2, '0')}
                </span>
              </div>
            )}
          </div>
        );
      })}

      {/* Overlay: real PNG frame with transparent cutouts revealing the photos underneath */}
      <img
        src={frameSrc}
        alt=""
        aria-hidden="true"
        draggable={false}
        decoding="async"
        className="pointer-events-none relative z-10 h-full w-full object-contain"
      />
    </div>
  );
}
