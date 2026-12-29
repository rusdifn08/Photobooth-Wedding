import type { LocaleCode } from '#shared/copy/index.ts';
import { cn } from '#shared/lib/index.ts';

export interface LanguageSegmentedToggleProps {
  locale: LocaleCode;
  onChange: (next: LocaleCode) => void;
  className?: string;
}

export function LanguageSegmentedToggle({
  locale,
  onChange,
  className,
}: LanguageSegmentedToggleProps) {
  return (
    <fieldset
      aria-label="Language"
      className={cn(
        'm-0 inline-flex min-h-14 items-center rounded-[8px] border border-hairline bg-subtle p-1',
        className,
      )}
    >
      {(['id', 'en'] as const).map((code) => {
        const active = locale === code;
        return (
          <button
            key={code}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(code)}
            className={cn(
              'min-h-11 min-w-12 cursor-pointer rounded-[6px] px-3 font-sans text-xs font-semibold tracking-[0.14em] uppercase transition-colors',
              active ? 'bg-brass text-on-brass' : 'text-ink-secondary hover:text-ink',
            )}
          >
            {code}
          </button>
        );
      })}
    </fieldset>
  );
}
