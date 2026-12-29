import type { ReactNode } from 'react';
import { GrainPaperGround } from '#shared/fx/index.ts';
import { cn } from '#shared/lib/index.ts';

export interface StudioSplitShellProps {
  header?: ReactNode;
  canvasArea: ReactNode;
  toolDock: ReactNode;
  className?: string;
}

/**
 * Asymmetric Editorial Split (stacked mobile-first; 58% Canvas / 42% Controls on lg+).
 */
export function StudioSplitShell({
  header,
  canvasArea,
  toolDock,
  className,
}: StudioSplitShellProps) {
  return (
    <GrainPaperGround variant="architectural-ruled" className="kiosk-lock min-h-dvh">
      {header}
      <div
        className={cn(
          'mx-auto grid w-full max-w-7xl flex-1 gap-4 px-3 py-4 sm:gap-6 sm:px-5 sm:py-6 lg:grid-cols-12 lg:items-stretch lg:gap-8 lg:px-8',
          className,
        )}
      >
        <section className="flex min-w-0 items-center justify-center rounded-[14px] border border-hairline bg-elevated/55 p-3 sm:p-4 lg:col-span-7">
          {canvasArea}
        </section>
        <aside className="atelier-card pb-safe flex min-w-0 flex-col rounded-[14px] p-4 sm:p-6 lg:col-span-5">
          {toolDock}
        </aside>
      </div>
    </GrainPaperGround>
  );
}
