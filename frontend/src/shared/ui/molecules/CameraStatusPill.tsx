import type { ReactNode } from 'react';
import { cn } from '#shared/lib/index.ts';
import { StatusDot, type StatusDotIntent } from '../atoms/StatusDot.tsx';

export interface CameraStatusPillProps {
  intent: StatusDotIntent;
  label: string;
  icon?: ReactNode;
  pulse?: boolean;
  className?: string;
}

export function CameraStatusPill({
  intent,
  label,
  icon,
  pulse = false,
  className,
}: CameraStatusPillProps) {
  return (
    <div
      className={cn(
        'inline-flex min-h-10 items-center gap-2 rounded-full border border-hairline bg-elevated/90 px-3.5 py-1.5',
        className,
      )}
    >
      {icon && <span className="text-ink-muted">{icon}</span>}
      <StatusDot intent={intent} label={label} pulse={pulse} />
    </div>
  );
}
