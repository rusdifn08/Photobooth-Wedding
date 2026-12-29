import { cn } from '#shared/lib/index.ts';

export type StatusDotIntent = 'ready' | 'warning' | 'danger' | 'neutral';

export interface StatusDotProps {
  intent: StatusDotIntent;
  /** Required text label for WCAG non-color-only compliance. */
  label: string;
  pulse?: boolean;
  className?: string;
}

const DOT_COLOR_MAP: Record<StatusDotIntent, string> = {
  ready: 'bg-ready',
  warning: 'bg-warning',
  danger: 'bg-danger',
  neutral: 'bg-ink-muted',
};

export function StatusDot({ intent, label, pulse = false, className }: StatusDotProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 font-sans text-xs font-medium text-ink-secondary',
        className,
      )}
    >
      <span className="relative flex h-2 w-2 shrink-0">
        {pulse && (
          <span
            aria-hidden="true"
            className={cn(
              'absolute inline-flex h-full w-full animate-ping rounded-full opacity-55',
              DOT_COLOR_MAP[intent],
            )}
          />
        )}
        <span className={cn('relative inline-flex h-2 w-2 rounded-full', DOT_COLOR_MAP[intent])} />
      </span>
      <span className="tabular-nums">{label}</span>
    </span>
  );
}
