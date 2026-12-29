import type { ReactNode } from 'react';
import { cn } from '#shared/lib/index.ts';

export type MaterialGroundVariant = 'cotton-rag' | 'obsidian-linen' | 'architectural-ruled';

export interface GrainPaperGroundProps {
  variant?: MaterialGroundVariant;
  showGrain?: boolean;
  className?: string;
  children: ReactNode;
}

export function GrainPaperGround({
  variant = 'cotton-rag',
  showGrain = true,
  className,
  children,
}: GrainPaperGroundProps) {
  const groundClass =
    variant === 'obsidian-linen'
      ? 'ground-obsidian-linen'
      : variant === 'architectural-ruled'
        ? 'ground-cotton-rag ground-architectural-ruled'
        : 'ground-cotton-rag';

  return (
    <div className={cn(groundClass, 'relative min-h-full w-full', className)}>
      {showGrain && (
        <div
          className="paper-grain-overlay pointer-events-none fixed inset-0 z-0"
          aria-hidden="true"
        />
      )}
      <div className="relative z-[1] flex min-h-full w-full flex-col">{children}</div>
    </div>
  );
}
