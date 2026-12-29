import { Backspace } from '@phosphor-icons/react';
import { cn } from '#shared/lib/index.ts';
import { TouchPinKey } from '../molecules/TouchPinKey.tsx';

export type TouchKeyboardMode = 'phone' | 'email';

export interface VirtualTouchKeyboardProps {
  mode: TouchKeyboardMode;
  value: string;
  onChange: (next: string) => void;
  className?: string;
}

const EMAIL_ROWS = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', '@'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm', '.', '_', '-'],
] as const;

const EMAIL_DOMAINS = ['@gmail.com', '@icloud.com', '@yahoo.com'] as const;

export function VirtualTouchKeyboard({
  mode,
  value,
  onChange,
  className,
}: VirtualTouchKeyboardProps) {
  const append = (token: string) => onChange(value + token);
  const backspace = () => onChange(value.slice(0, -1));

  if (mode === 'phone') {
    return (
      <div className={cn('grid grid-cols-3 gap-2.5', className)}>
        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
          <TouchPinKey key={digit} label={digit} onPress={() => append(digit)} />
        ))}
        <TouchPinKey variant="action" label="+62" onPress={() => onChange('62')} />
        <TouchPinKey label="0" onPress={() => append('0')} />
        <TouchPinKey
          variant="action"
          label={<Backspace size={22} weight="regular" />}
          ariaLabel="Backspace"
          onPress={backspace}
        />
      </div>
    );
  }

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <div className="flex flex-wrap gap-2">
        {EMAIL_DOMAINS.map((domain) => (
          <button
            key={domain}
            type="button"
            onClick={() => {
              const localPart = value.split('@')[0] ?? value;
              onChange(`${localPart}${domain}`);
            }}
            className="min-h-10 cursor-pointer rounded-[8px] border border-hairline bg-subtle px-3 font-mono text-[11px] font-medium text-ink transition-colors hover:border-brass sm:min-h-12 sm:px-4 sm:text-xs"
          >
            {domain}
          </button>
        ))}
      </div>

      {EMAIL_ROWS.map((row) => (
        <div key={row.join('')} className="grid grid-cols-10 gap-1 sm:gap-1.5">
          {row.map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => append(key)}
              className="flex h-10 cursor-pointer items-center justify-center rounded-[6px] border border-hairline bg-elevated font-sans text-xs font-medium text-ink uppercase transition-transform active:scale-95 hover:border-hairline-strong sm:h-14 sm:rounded-[8px] sm:text-base"
            >
              {key}
            </button>
          ))}
        </div>
      ))}

      <div className="flex justify-end gap-2 pt-1">
        <button
          type="button"
          onClick={() => onChange('')}
          className="inline-flex h-12 cursor-pointer items-center rounded-[8px] border border-hairline bg-subtle px-5 font-sans text-xs font-semibold text-ink-secondary"
        >
          Clear
        </button>
        <button
          type="button"
          onClick={backspace}
          aria-label="Backspace"
          className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-[8px] border border-hairline bg-subtle px-5 font-sans text-xs font-semibold text-ink"
        >
          <Backspace size={18} weight="regular" />
        </button>
      </div>
    </div>
  );
}
