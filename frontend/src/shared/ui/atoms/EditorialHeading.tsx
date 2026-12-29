import { cn } from '#shared/lib/index.ts';

export interface EditorialHeadingProps {
  as?: 'h1' | 'h2' | 'h3';
  scale?: 'hero' | 'screen' | 'section';
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: 'left' | 'center';
  className?: string;
}

const SCALE_CLASSES = {
  hero: 'text-[clamp(3.25rem,6vw,5.25rem)] leading-[1.04] tracking-[-0.02em]',
  screen: 'text-[clamp(2rem,3.5vw,3rem)] leading-[1.12] tracking-[-0.015em]',
  section: 'text-[clamp(1.5rem,2.4vw,2rem)] leading-[1.18] tracking-[-0.01em]',
} as const;

export function EditorialHeading({
  as: Tag = 'h1',
  scale = 'screen',
  eyebrow,
  title,
  subtitle,
  align = 'left',
  className,
}: EditorialHeadingProps) {
  return (
    <div className={cn(align === 'center' && 'text-center', className)}>
      {eyebrow && (
        <p className="font-sans text-xs font-semibold tracking-[0.18em] text-brass uppercase">
          {eyebrow}
        </p>
      )}
      <Tag className={cn('mt-2 font-display font-medium text-ink', SCALE_CLASSES[scale])}>
        {title}
      </Tag>
      {subtitle && (
        <p
          className={cn(
            'mt-3 font-sans text-[17px] leading-[1.5] text-ink-secondary',
            align === 'center' && 'mx-auto max-w-xl',
          )}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}
