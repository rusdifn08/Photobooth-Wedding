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
        'darkroom-stage kiosk-lock relative flex min-h-screen w-full flex-col overflow-hidden',
        className,
      )}
    >
      {topBar && (
        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-col items-center px-6 pt-5">
          <div className="pointer-events-auto w-full max-w-5xl">{topBar}</div>
        </div>
      )}

      <div className="relative flex flex-1 items-center justify-center">{children}</div>

      {bottomDock && (
        <div className="absolute inset-x-0 bottom-0 z-20 flex justify-center px-4 pb-6 md:px-8">
          <div className="w-full max-w-4xl">{bottomDock}</div>
        </div>
      )}

      <ShutterFlash flashKey={flashKey} />
    </div>
  );
}
