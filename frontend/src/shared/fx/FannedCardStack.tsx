import { m, useReducedMotion } from 'motion/react';
import type { ReactNode } from 'react';
import { cn } from '#shared/lib/index.ts';

export interface FannedCardItem {
  id: string;
  content: ReactNode;
}

export interface FannedCardStackProps {
  items: FannedCardItem[];
  activeId: string;
  onSelect: (id: string) => void;
  className?: string;
}

const FAN_SPRING = { type: 'spring' as const, stiffness: 280, damping: 28, mass: 1.0 };

/**
 * Tactile fanned photo card deck inspired by physical editorial prints on a gallery table.
 */
export function FannedCardStack({ items, activeId, onSelect, className }: FannedCardStackProps) {
  const prefersReducedMotion = useReducedMotion();
  const activeIndex = Math.max(
    0,
    items.findIndex((item) => item.id === activeId),
  );

  return (
    <div
      className={cn(
        'relative mx-auto flex min-h-[300px] w-full max-w-[460px] items-center justify-center py-6',
        className,
      )}
    >
      {items.map((item, idx) => {
        const offset = idx - activeIndex;
        const absOffset = Math.abs(offset);
        if (absOffset > 2) {
          return null;
        }

        const isActive = offset === 0;
        const rotateDeg = prefersReducedMotion ? 0 : offset * 6.5;
        const translateX = prefersReducedMotion ? offset * 18 : offset * 68;
        const translateY = prefersReducedMotion ? 0 : absOffset * 18;
        const scale = isActive ? 1 : Math.max(0.82, 1 - absOffset * 0.085);
        const zIndex = 20 - absOffset * 5;

        return (
          <m.button
            key={item.id}
            type="button"
            onClick={() => onSelect(item.id)}
            aria-pressed={isActive}
            initial={false}
            animate={{
              x: translateX,
              y: translateY,
              rotate: rotateDeg,
              scale,
              opacity: isActive ? 1 : absOffset === 1 ? 0.92 : 0.76,
            }}
            whileTap={{ scale: scale * 0.97 }}
            transition={prefersReducedMotion ? { duration: 0.15 } : FAN_SPRING}
            style={{ zIndex }}
            className={cn(
              'absolute cursor-pointer rounded-[12px] text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brass',
              isActive ? 'drop-shadow-[0_18px_36px_rgba(27,24,21,0.22)]' : '',
            )}
          >
            {item.content}
          </m.button>
        );
      })}
    </div>
  );
}
