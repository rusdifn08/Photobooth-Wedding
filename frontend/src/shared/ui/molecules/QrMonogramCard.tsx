import { useMemo } from 'react';
import { encode } from 'uqr';
import { cn } from '#shared/lib/index.ts';

export interface QrMonogramCardProps {
  value: string;
  shortCode: string;
  caption?: string;
  size?: number;
  className?: string;
}

/**
 * Generates an SVG path string from uqr boolean matrix without innerHTML injection.
 */
function buildQrPath(matrix: boolean[][], quietBorder: number): { path: string; viewSize: number } {
  const n = matrix.length;
  const viewSize = n + quietBorder * 2;
  const parts: string[] = [];

  for (let y = 0; y < n; y += 1) {
    const row = matrix[y];
    if (!row) continue;
    for (let x = 0; x < n; x += 1) {
      if (row[x]) {
        parts.push(`M${x + quietBorder},${y + quietBorder}h1v1h-1z`);
      }
    }
  }

  return { path: parts.join(''), viewSize };
}

/**
 * QrMonogramCard — Always rendered on bright cotton paper (#FDFBF7) with dark ink (#141311)
 * even in Ballroom Nocturne dark mode for instant phone camera lock (<0.5s).
 */
export function QrMonogramCard({
  value,
  shortCode,
  caption,
  size = 224,
  className,
}: QrMonogramCardProps) {
  const { path, viewSize } = useMemo(() => {
    const qr = encode(value, { ecc: 'H', border: 0 });
    return buildQrPath(qr.data, 2);
  }, [value]);

  return (
    <div
      className={cn(
        'flex w-full max-w-[260px] flex-col items-center rounded-[20px] border border-[#E5DCCB] bg-[#FDFBF7] p-4 text-[#141311] shadow-[0_12px_32px_-16px_rgba(27,24,21,0.22)] sm:p-5',
        className,
      )}
    >
      <div className="relative aspect-square w-full" style={{ maxWidth: size }}>
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${viewSize} ${viewSize}`}
          role="img"
          aria-label={`QR code for session ${shortCode}`}
          className="h-full w-full"
        >
          <rect width={viewSize} height={viewSize} fill="#FDFBF7" />
          <path d={path} fill="#141311" />
        </svg>

        {/* Centered R&R monogram badge safe under ECC Level H (30% recovery) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#8C6D3F]/45 bg-[#FDFBF7] shadow-xs"
        >
          <span className="font-display text-sm leading-none font-semibold text-[#141311]">
            R<span className="italic font-normal text-[#7A5C30]">&amp;</span>R
          </span>
        </div>
      </div>

      <p className="mt-4 font-mono text-[15px] font-medium tracking-[0.14em] text-[#141311] uppercase tabular-nums">
        {shortCode}
      </p>
      {caption && (
        <p className="mt-1.5 max-w-[220px] text-center font-sans text-xs leading-relaxed text-[#4E473F]">
          {caption}
        </p>
      )}
    </div>
  );
}
