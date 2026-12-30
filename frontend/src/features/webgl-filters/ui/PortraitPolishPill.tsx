import { Sparkle } from '@phosphor-icons/react';
import { cn } from '#shared/lib/index.ts';
import { BEAUTY_PRESETS, type BeautyLevel } from '../model/beautyPresets.ts';

export interface PortraitPolishPillProps {
  value: BeautyLevel;
  label?: string;
  onChange: (next: BeautyLevel) => void;
  className?: string;
}

export function PortraitPolishPill({
  value,
  label = 'Kulit Halus',
  onChange,
  className,
}: PortraitPolishPillProps) {
  return (
    <fieldset
      aria-label={label}
      className={cn(
        'm-0 inline-flex min-h-9 shrink-0 items-center gap-0.5 rounded-full border border-[#F6F1E7]/18 bg-[#12110F]/75 p-0.5 sm:min-h-10 sm:gap-1 sm:p-1',
        className,
      )}
    >
      <span className="inline-flex items-center gap-1 px-2 font-mono text-[10px] tracking-[0.1em] text-[#E4CCA0] uppercase">
        <Sparkle size={13} weight="fill" />
        <span className="hidden sm:inline">{label}</span>
      </span>
      {BEAUTY_PRESETS.map((preset) => {
        const active = value === preset.id;
        return (
          <button
            key={preset.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(preset.id)}
            className={cn(
              'min-h-7 cursor-pointer rounded-full px-2.5 font-sans text-[11px] font-semibold transition-colors active:scale-95 sm:min-h-8 sm:px-3',
              active ? 'bg-[#D4B47A] text-[#141311]' : 'text-[#C7BFAF] hover:text-[#FDFBF7]',
            )}
          >
            {preset.labelId}
          </button>
        );
      })}
    </fieldset>
  );
}
