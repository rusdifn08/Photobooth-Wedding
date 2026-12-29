import type { ReactNode } from 'react';
import { GrainPaperGround, type MaterialGroundVariant } from '#shared/fx/index.ts';
import { cn } from '#shared/lib/index.ts';

export interface KioskAtelierShellProps {
  header?: ReactNode;
  footer?: ReactNode;
  groundVariant?: MaterialGroundVariant;
  className?: string;
  children: ReactNode;
}

export function KioskAtelierShell({
  header,
  footer,
  groundVariant = 'cotton-rag',
  className,
  children,
}: KioskAtelierShellProps) {
  return (
    <GrainPaperGround variant={groundVariant} className="kiosk-lock min-h-screen">
      {header}
      <main className={cn('flex flex-1 flex-col px-6 py-8 md:px-10 md:py-10', className)}>
        {children}
      </main>
      {footer && (
        <footer className="sticky bottom-0 z-20 border-t border-hairline bg-canvas/92 px-6 py-4 backdrop-blur-md md:px-10">
          {footer}
        </footer>
      )}
    </GrainPaperGround>
  );
}
