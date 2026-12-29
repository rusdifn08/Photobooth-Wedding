import { useRef } from 'react';
import { cn } from '#shared/lib/index.ts';

export interface MonogramCrestProps {
  size?: 'sm' | 'md' | 'lg';
  onSecretTap?: () => void;
  secretTapCount?: number;
  className?: string;
}

const SIZE_CLASSES = {
  sm: 'h-11 w-11 text-sm',
  md: 'h-14 w-14 text-base',
  lg: 'h-20 w-20 text-2xl',
} as const;

/**
 * Official R&R hairline monogram crest.
 * Supports rapid 5-tap secret Admin Console activation without visual clutter.
 */
export function MonogramCrest({
  size = 'sm',
  onSecretTap,
  secretTapCount = 5,
  className,
}: MonogramCrestProps) {
  const tapTimestamps = useRef<number[]>([]);

  const handleClick = () => {
    if (!onSecretTap) return;
    const now = Date.now();
    const recent = tapTimestamps.current.filter((ts) => now - ts < 2200);
    recent.push(now);
    tapTimestamps.current = recent;

    if (recent.length >= secretTapCount) {
      tapTimestamps.current = [];
      onSecretTap();
    }
  };

  const inner = (
    <span className="inline-flex items-baseline leading-none font-display font-medium tracking-wide">
      <span>R</span>
      <span className="mx-[1px] italic font-normal text-brass">&amp;</span>
      <span>R</span>
    </span>
  );

  if (!onSecretTap) {
    return (
      <span
        role="img"
        aria-label="Rusdi & Risa monogram"
        className={cn(
          'flex shrink-0 items-center justify-center rounded-full border border-hairline bg-elevated/60 text-ink',
          SIZE_CLASSES[size],
          className,
        )}
      >
        {inner}
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label="Rusdi & Risa monogram"
      className={cn(
        'flex shrink-0 cursor-pointer items-center justify-center rounded-full border border-hairline bg-elevated/60 text-ink transition-colors hover:border-hairline-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass',
        SIZE_CLASSES[size],
        className,
      )}
    >
      {inner}
    </button>
  );
}
