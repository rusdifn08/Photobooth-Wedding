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
 * TV / Projector 4K overscan-safe ceremonial display shell (zero guest buttons).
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
    <div className={cn('relative min-h-screen w-full overflow-hidden bg-canvas', className)}>
      <SilkFoldsBackdrop theme={theme} qualityTier={qualityTier} />
      <div className="relative z-10 flex min-h-screen flex-col gap-8 p-8 lg:p-16">
        <header className="flex items-center justify-between border-b border-hairline pb-6">
          {topRibbon}
        </header>

        <div className="grid flex-1 gap-8 lg:grid-cols-12">
          <div className={cn(spotlight ? 'lg:col-span-8' : 'lg:col-span-12')}>{masonry}</div>
          {spotlight && <aside className="lg:col-span-4">{spotlight}</aside>}
        </div>
      </div>
    </div>
  );
}
