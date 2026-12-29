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
  hero: 'text-[clamp(2.5rem,7vw,5.25rem)] leading-[1.04] tracking-[-0.02em]',
  screen: 'text-[clamp(1.75rem,4vw,3rem)] leading-[1.12] tracking-[-0.015em]',
  section: 'text-[clamp(1.375rem,2.6vw,2rem)] leading-[1.18] tracking-[-0.01em]',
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
            'mt-2.5 font-sans text-sm leading-[1.5] text-ink-secondary sm:mt-3 sm:text-[17px]',
            align === 'center' && 'mx-auto max-w-xl',
          )}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}
