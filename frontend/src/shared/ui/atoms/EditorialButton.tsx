import { cva, type VariantProps } from 'class-variance-authority';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '#shared/lib/index.ts';

const editorialButtonVariants = cva(
  'relative inline-flex cursor-pointer items-center justify-center gap-3 rounded-[8px] px-7 font-sans font-semibold tracking-[0.01em] transition-[transform,background-color,border-color,opacity] duration-100 select-none active:scale-[0.975] focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-brass disabled:pointer-events-none disabled:opacity-[0.42]',
  {
    variants: {
      intent: {
        primary:
          'bg-brass text-on-brass shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] hover:opacity-95',
        secondary: 'border border-hairline-strong bg-elevated text-ink hover:bg-subtle',
        ghost: 'bg-transparent text-ink-secondary hover:bg-subtle hover:text-ink',
        destructive:
          'bg-danger text-[#FDFBF7] shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] hover:opacity-95',
      },
      size: {
        md: 'min-h-11 px-4 text-sm sm:min-h-14 sm:px-5 sm:text-base',
        lg: 'min-h-12 px-5 text-base sm:min-h-16 sm:min-w-[200px] sm:px-8 sm:text-lg',
        xl: 'min-h-14 px-6 text-base sm:min-h-[76px] sm:min-w-[240px] sm:px-10 sm:text-xl',
      },
    },
    defaultVariants: {
      intent: 'primary',
      size: 'lg',
    },
  },
);

export interface EditorialButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof editorialButtonVariants> {
  loading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

export function EditorialButton({
  className,
  intent,
  size,
  loading = false,
  leftIcon,
  rightIcon,
  disabled,
  children,
  type = 'button',
  ...rest
}: EditorialButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(editorialButtonVariants({ intent, size }), className)}
      {...rest}
    >
      <span className={cn('inline-flex items-center gap-3', loading && 'opacity-0')}>
        {leftIcon}
        <span>{children}</span>
        {rightIcon}
      </span>
      {loading && (
        <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-current border-t-transparent" />
        </span>
      )}
    </button>
  );
}
