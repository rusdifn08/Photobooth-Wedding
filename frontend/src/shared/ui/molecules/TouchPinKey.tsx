import type { ReactNode } from 'react';
import { cn } from '#shared/lib/index.ts';

export interface TouchPinKeyProps {
  label: ReactNode;
  ariaLabel?: string;
  variant?: 'digit' | 'action';
  disabled?: boolean;
  onPress: () => void;
  className?: string;
}

export function TouchPinKey({
  label,
  ariaLabel,
  variant = 'digit',
  disabled = false,
  onPress,
  className,
}: TouchPinKeyProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      aria-label={ariaLabel}
      onClick={onPress}
      className={cn(
        'flex h-[68px] w-full cursor-pointer items-center justify-center rounded-[10px] border font-sans font-medium transition-[transform,background-color,border-color] active:scale-[0.95] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass disabled:opacity-40',
        variant === 'digit'
          ? 'border-hairline bg-elevated text-2xl text-ink hover:border-hairline-strong hover:bg-subtle tabular-nums'
          : 'border-hairline bg-subtle text-sm font-semibold text-ink-secondary hover:text-ink',
        className,
      )}
    >
      {label}
    </button>
  );
}
