import { cn } from '#shared/lib/index.ts';

export interface FlutedGlassVeilProps {
  ribCount?: number;
  intensity?: 'subtle' | 'medium' | 'veil';
  className?: string;
}

/**
 * FX-01 FlutedGlassVeil — Architectural vertical ribbed glass veil.
 * Uses GPU-composited repeating CSS gradients with backdrop blur so it layers
 * cleanly over live camera feeds at 60 FPS with zero extra WebGL context overhead.
 */
export function FlutedGlassVeil({
  ribCount = 34,
  intensity = 'medium',
  className,
}: FlutedGlassVeilProps) {
  const ribWidthPct = (100 / Math.max(8, ribCount)).toFixed(3);
  const blurClass =
    intensity === 'subtle'
      ? 'backdrop-blur-[6px]'
      : intensity === 'veil'
        ? 'backdrop-blur-[18px]'
        : 'backdrop-blur-[12px]';

  return (
    <div
      aria-hidden="true"
      className={cn('pointer-events-none absolute inset-0 overflow-hidden', blurClass, className)}
      style={{
        backgroundImage: `repeating-linear-gradient(
          90deg,
          rgba(232, 215, 183, 0.14) 0%,
          rgba(255, 253, 249, 0.22) calc(${ribWidthPct}% * 0.22),
          rgba(18, 17, 15, 0.12) calc(${ribWidthPct}% * 0.52),
          rgba(253, 251, 247, 0.08) calc(${ribWidthPct}% * 0.86),
          rgba(232, 215, 183, 0.14) ${ribWidthPct}%
        )`,
      }}
    >
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(ellipse 75% 55% at 50% 42%, rgba(253,251,247,0.06), rgba(18,17,15,0.42) 100%)',
        }}
      />
    </div>
  );
}
