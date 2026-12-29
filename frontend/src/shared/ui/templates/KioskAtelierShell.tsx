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
    <GrainPaperGround variant={groundVariant} className="kiosk-lock min-h-dvh">
      {header}
      <main
        className={cn(
          'flex flex-1 flex-col px-4 py-5 sm:px-6 sm:py-8 md:px-10 md:py-10',
          className,
        )}
      >
        {children}
      </main>
      {footer && (
        <footer className="pb-safe sticky bottom-0 z-20 border-t border-hairline bg-canvas/92 px-4 py-3 backdrop-blur-md sm:px-6 sm:py-4 md:px-10">
          {footer}
        </footer>
      )}
    </GrainPaperGround>
  );
}
