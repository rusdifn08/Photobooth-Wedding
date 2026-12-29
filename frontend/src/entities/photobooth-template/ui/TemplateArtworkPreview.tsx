import { WEDDING_EVENT_DEFAULTS } from '#shared/config/index.ts';
import type { PhotoboothTemplate } from '../model/template.types.ts';

export interface TemplateArtworkPreviewProps {
  template: PhotoboothTemplate;
  coupleNames?: string;
  className?: string;
}

/**
 * Ultra-fast pure SVG miniature renderer for 60 FPS Template Gallery thumbnails.
 */
export function TemplateArtworkPreview({
  template,
  coupleNames = WEDDING_EVENT_DEFAULTS.coupleNames,
  className,
}: TemplateArtworkPreviewProps) {
  const { widthPx: w, heightPx: h } = template.format;
  const accent = template.layers.accentColor;

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      role="img"
      aria-label={`${template.name} template preview`}
      className={className ?? 'h-full w-full'}
    >
      <rect width={w} height={h} fill={template.layers.background.color} />

      {/* Outer decorative frame hint */}
      {(template.motif === 'double-brass-frame' ||
        template.motif === 'nocturne-gold-foil' ||
        template.motif === 'silk-ribbon-arch' ||
        template.motif === 'vintage-postcard') && (
        <rect
          x={28}
          y={28}
          width={w - 56}
          height={h - 56}
          fill="none"
          stroke={accent}
          strokeWidth={4}
          strokeOpacity={0.72}
        />
      )}

      {/* 35mm Film sprockets hint */}
      {template.motif === 'film-sprockets' &&
        [100, 320, 540, 760, 980, 1200, 1420].map((y) => (
          <g key={`sp-${y}`} fill="#E8E3D9" opacity={0.85}>
            <rect x={20} y={y} width={24} height={36} rx={3} />
            <rect x={w - 44} y={y} width={24} height={36} rx={3} />
          </g>
        ))}

      {/* Maroon cinema ticket stub */}
      {template.motif === 'ticket-stub-maroon' && (
        <g>
          <rect x={54} y={176} width={492} height={1414} fill="#EFE6D2" />
          <rect
            x={74}
            y={196}
            width={452}
            height={1374}
            fill="none"
            stroke="#7B1E26"
            strokeOpacity={0.22}
            strokeWidth={2}
          />
          <circle cx={54} cy={1250} r={24} fill="#7B1E26" />
          <circle cx={546} cy={1250} r={24} fill="#7B1E26" />
          <rect x={244} y={1237} width={112} height={26} rx={13} fill="#7B1E26" />
          <circle cx={90} cy={1040} r={14} fill="#E0CDB0" />
          <path d="M-20 1490 a52 52 0 0 1 100 0 a52 52 0 0 1 -100 0z" fill="#1A1514" />
        </g>
      )}

      {/* Newspaper masthead lines */}
      {template.motif === 'newspaper-masthead' && (
        <g stroke="#1A1816" strokeWidth={5}>
          <line x1={72} y1={64} x2={w - 72} y2={64} />
          <line x1={72} y1={226} x2={w - 72} y2={226} />
          <line x1={72} y1={344} x2={w - 72} y2={344} />
        </g>
      )}

      {/* Guestbook ruled lines */}
      {template.motif === 'guestbook-ruled' &&
        [370, 474, 578, 682, 786, 890].map((y) => (
          <line
            key={`rule-${y}`}
            x1={988}
            y1={y}
            x2={1704}
            y2={y}
            stroke={accent}
            strokeOpacity={0.35}
            strokeWidth={3}
          />
        ))}

      {/* Photo Slots */}
      {template.layers.photoSlots.map((slot) => {
        const rx = slot.clipShape === 'arch' ? slot.width / 2 : Math.max(4, slot.radius);
        const transform =
          slot.rotation !== 0
            ? `rotate(${slot.rotation} ${slot.x + slot.width / 2} ${slot.y + slot.height / 2})`
            : undefined;
        return (
          <g key={`slot-${slot.index}`} transform={transform}>
            <rect
              x={slot.x}
              y={slot.y}
              width={slot.width}
              height={slot.height}
              rx={rx}
              fill={slot.tintOverlay ? slot.tintOverlay.color : '#8C6D3F'}
              fillOpacity={slot.tintOverlay ? 0.42 : 0.16}
              stroke={slot.borderStroke?.color ?? accent}
              strokeOpacity={slot.borderStroke ? 0.9 : 0.3}
              strokeWidth={slot.borderStroke ? Math.max(4, slot.borderStroke.widthPx) : 2}
            />
          </g>
        );
      })}

      {/* Primary Couple / Title Anchor */}
      {template.layers.dynamicTexts.slice(0, 2).map((txt) => {
        const content = txt.content
          .replace(/\{\{couple\.names\}\}/g, coupleNames)
          .replace(/\{\{event\.dateFormatted\}\}/g, '29 DES 2026')
          .replace(/\{\{event\.city\}\}/g, 'JAKARTA')
          .replace(/\{\{event\.hashtag\}\}/g, '#RUSDIRISAFOREVER');
        const anchor = txt.align === 'left' ? 'start' : txt.align === 'right' ? 'end' : 'middle';
        return (
          <text
            key={txt.id}
            x={txt.x}
            y={txt.y}
            fill={txt.color}
            textAnchor={anchor}
            fontFamily={txt.fontFamily}
            fontSize={txt.fontSize}
            fontWeight={txt.fontWeight}
            fontStyle={txt.fontStyle}
          >
            {content}
          </text>
        );
      })}
    </svg>
  );
}
