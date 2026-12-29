import type { ReactNode } from 'react';
import { cn } from '#shared/lib/index.ts';

export interface GlassSurfaceProps {
  children: ReactNode;
  className?: string;
}

/**
 * Smoked architectural glass surface reserved strictly for Live Camera HUD overlays.
 */
export function GlassSurface({ children, className }: GlassSurfaceProps) {
  return <div className={cn('hud-smoked-glass text-[#F6F1E7]', className)}>{children}</div>;
}
