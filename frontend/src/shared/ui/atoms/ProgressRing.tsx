import type { ReactNode } from 'react';
import { cn } from '#shared/lib/index.ts';

export interface ProgressRingProps {
  size?: number;
  strokeWidth?: number;
  progress: number;
  trackClassName?: string;
  indicatorClassName?: string;
  className?: string;
  children?: ReactNode;
}

export function ProgressRing({
  size = 120,
  strokeWidth = 2,
  progress,
  trackClassName = 'stroke-white/20',
  indicatorClassName = 'stroke-brass',
  className,
  children,
}: ProgressRingProps) {
  const clamped = Math.max(0, Math.min(1, progress));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - clamped);

  return (
    <div
      className={cn('relative inline-flex items-center justify-center', className)}
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        aria-hidden="true"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          className={trackClassName}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
          className={cn(
            'transition-[stroke-dashoffset] duration-150 ease-linear',
            indicatorClassName,
          )}
        />
      </svg>
      {children && (
        <div className="absolute inset-0 flex items-center justify-center">{children}</div>
      )}
    </div>
  );
}
