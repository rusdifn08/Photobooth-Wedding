import type { ReactNode } from 'react';
import type { ThemeMode } from '#shared/design-system/index.ts';
import { SilkFoldsBackdrop } from '#shared/fx/index.ts';
import type { GpuQualityTier } from '#shared/lib/index.ts';
import { cn } from '#shared/lib/index.ts';

export interface LiveWallShellProps {
  theme: ThemeMode;
  qualityTier?: GpuQualityTier;
  topRibbon: ReactNode;
  masonry: ReactNode;
  spotlight?: ReactNode;
  className?: string;
}

/**
 * Responsive Live Wall shell (mobile-first single column -> TV / Projector 4K overscan-safe layout).
 */
export function LiveWallShell({
  theme,
  qualityTier = 'high-craft',
  topRibbon,
  masonry,
  spotlight,
  className,
}: LiveWallShellProps) {
  return (
    <div className={cn('relative min-h-dvh w-full overflow-hidden bg-canvas', className)}>
      <SilkFoldsBackdrop theme={theme} qualityTier={qualityTier} />
      <div className="pt-safe pb-safe relative z-10 flex min-h-dvh flex-col gap-5 p-4 sm:gap-6 sm:p-6 lg:gap-8 lg:p-12 2xl:p-16">
        <header className="flex flex-col gap-3 border-b border-hairline pb-4 sm:flex-row sm:items-center sm:justify-between sm:pb-6">
          {topRibbon}
        </header>

        <div className="grid flex-1 gap-5 sm:gap-6 lg:grid-cols-12 lg:gap-8">
          <div className={cn('min-w-0', spotlight ? 'lg:col-span-8' : 'lg:col-span-12')}>
            {masonry}
          </div>
          {spotlight && (
            <aside className="order-first min-w-0 lg:order-last lg:col-span-4">{spotlight}</aside>
          )}
        </div>
      </div>
    </div>
  );
}
