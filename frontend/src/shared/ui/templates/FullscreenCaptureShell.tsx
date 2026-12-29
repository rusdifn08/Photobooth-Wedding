import type { ReactNode } from 'react';
import { cn } from '#shared/lib/index.ts';
import { ShutterFlash } from '../atoms/ShutterFlash.tsx';

export interface FullscreenCaptureShellProps {
  topBar?: ReactNode;
  bottomDock?: ReactNode;
  flashKey?: number;
  className?: string;
  children: ReactNode;
}

/**
 * Strictly locked to darkroom-stage (#11100E) on both themes so screen glare
 * never casts unwanted color tint onto guests' faces during capture.
 * Stacks vertically on mobile (< lg) to prevent overlap and floats on desktop/kiosk.
 */
export function FullscreenCaptureShell({
  topBar,
  bottomDock,
  flashKey = 0,
  className,
  children,
}: FullscreenCaptureShellProps) {
  return (
    <div
      className={cn(
        'darkroom-stage kiosk-lock relative flex min-h-dvh w-full flex-col overflow-hidden',
        className,
      )}
    >
      {topBar && (
        <div className="pt-safe pointer-events-none relative z-20 flex shrink-0 flex-col items-center px-3 pt-3 sm:px-6 sm:pt-5 lg:absolute lg:inset-x-0 lg:top-0">
          <div className="pointer-events-auto w-full max-w-5xl">{topBar}</div>
        </div>
      )}

      <div className="relative flex min-h-0 flex-1 items-center justify-center">{children}</div>

      {bottomDock && (
        <div className="pb-safe relative z-20 flex shrink-0 justify-center px-3 pt-2 pb-3 sm:px-4 sm:pb-6 lg:absolute lg:inset-x-0 lg:bottom-0 lg:px-8">
          <div className="w-full max-w-4xl">{bottomDock}</div>
        </div>
      )}

      <ShutterFlash flashKey={flashKey} />
    </div>
  );
}
