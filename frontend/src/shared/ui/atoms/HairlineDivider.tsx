import { cn } from '#shared/lib/index.ts';

export interface HairlineDividerProps {
  ornament?: boolean;
  label?: string;
  className?: string;
}

export function HairlineDivider({ ornament = false, label, className }: HairlineDividerProps) {
  if (!ornament && !label) {
    return <hr className={cn('m-0 h-px w-full border-0 bg-hairline', className)} />;
  }

  return (
    <div className={cn('flex w-full items-center gap-4', className)}>
      <hr className="m-0 h-px flex-1 border-0 bg-hairline" />
      {ornament && (
        <span aria-hidden="true" className="text-[10px] leading-none text-brass">
          ◆
        </span>
      )}
      {label && (
        <span className="font-mono text-[11px] tracking-[0.18em] text-ink-muted uppercase">
          {label}
        </span>
      )}
      <hr className="m-0 h-px flex-1 border-0 bg-hairline" />
    </div>
  );
}
