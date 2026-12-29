import { Sparkle } from '@phosphor-icons/react';
import { cn } from '#shared/lib/index.ts';

export interface EditorialFxToggleProps {
  label: string;
  active: boolean;
  onToggle: () => void;
  className?: string;
}

export function EditorialFxToggle({ label, active, onToggle, className }: EditorialFxToggleProps) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onToggle}
      className={cn(
        'inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full border px-4 font-sans text-xs font-semibold transition-colors',
        active
          ? 'border-brass bg-brass text-on-brass'
          : 'border-hairline bg-elevated text-ink-secondary hover:border-hairline-strong hover:text-ink',
        className,
      )}
    >
      <Sparkle size={15} weight={active ? 'fill' : 'light'} />
      <span>{label}</span>
    </button>
  );
}
