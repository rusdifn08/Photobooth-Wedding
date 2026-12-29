import type { ReactNode } from 'react';
import { cn } from '#shared/lib/index.ts';

export interface OpticalFrameProps {
  aspectRatio?: string;
  selected?: boolean;
  className?: string;
  children: ReactNode;
}

/**
 * Aspect-locked gallery frame featuring the 1px inner optical light ring.
 */
export function OpticalFrame({
  aspectRatio = '4 / 6',
  selected = false,
  className,
  children,
}: OpticalFrameProps) {
  return (
    <div
      style={{ aspectRatio }}
      className={cn(
        'optical-photo-frame bg-subtle transition-[border-color,box-shadow] duration-150',
        selected ? 'ring-2 ring-brass ring-offset-2 ring-offset-canvas' : 'border border-hairline',
        className,
      )}
    >
      {children}
    </div>
  );
}
