import { Backspace, X } from '@phosphor-icons/react';
import * as Dialog from '@radix-ui/react-dialog';
import { useEffect, useState } from 'react';
import { cn } from '#shared/lib/index.ts';
import { TouchPinKey } from '../molecules/TouchPinKey.tsx';

export interface TouchPinModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  pinLength?: number;
  errorMessage?: string | null;
  lockedSeconds?: number;
  onSubmit: (pin: string) => void;
}

const KEYPAD_DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'] as const;

export function TouchPinModal({
  open,
  onOpenChange,
  title = 'Enter Operator PIN',
  pinLength = 4,
  errorMessage,
  lockedSeconds = 0,
  onSubmit,
}: TouchPinModalProps) {
  const [pin, setPin] = useState('');
  const isLocked = lockedSeconds > 0;

  useEffect(() => {
    if (!open) {
      setPin('');
    }
  }, [open]);

  const handleDigit = (digit: string) => {
    if (isLocked || pin.length >= pinLength) return;
    const next = pin + digit;
    setPin(next);
    if (next.length === pinLength) {
      onSubmit(next);
      setPin('');
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-[#12110F]/65 backdrop-blur-sm" />
        <Dialog.Content className="atelier-card fixed top-1/2 left-1/2 z-40 w-[min(92vw,380px)] -translate-x-1/2 -translate-y-1/2 rounded-[20px] p-7 focus:outline-none">
          <div className="flex items-center justify-between">
            <Dialog.Title className="font-display text-2xl font-medium text-ink">
              {title}
            </Dialog.Title>
            <button
              type="button"
              aria-label="Close PIN modal"
              onClick={() => onOpenChange(false)}
              className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-hairline text-ink-secondary hover:text-ink"
            >
              <X size={18} weight="regular" />
            </button>
          </div>
          <Dialog.Description className="sr-only">
            Numeric keypad to unlock the wedding booth operator console.
          </Dialog.Description>

          <div className="my-6 flex items-center justify-center gap-4">
            {Array.from({ length: pinLength }, (_, i) => `slot-${i + 1}`).map((slotKey, pos) => {
              const filled = pos < pin.length;
              return (
                <span
                  key={slotKey}
                  className={cn(
                    'h-4 w-4 rounded-full border transition-colors',
                    filled ? 'border-brass bg-brass' : 'border-hairline-strong bg-subtle',
                  )}
                />
              );
            })}
          </div>

          {errorMessage && (
            <p className="mb-4 text-center font-sans text-xs font-medium text-danger">
              {errorMessage}
            </p>
          )}

          <div className="grid grid-cols-3 gap-3">
            {KEYPAD_DIGITS.map((digit) => (
              <TouchPinKey
                key={digit}
                label={digit}
                disabled={isLocked}
                onPress={() => handleDigit(digit)}
              />
            ))}
            <TouchPinKey
              variant="action"
              label="CLR"
              ariaLabel="Clear PIN"
              disabled={isLocked || pin.length === 0}
              onPress={() => setPin('')}
            />
            <TouchPinKey label="0" disabled={isLocked} onPress={() => handleDigit('0')} />
            <TouchPinKey
              variant="action"
              label={<Backspace size={22} weight="regular" />}
              ariaLabel="Delete last digit"
              disabled={isLocked || pin.length === 0}
              onPress={() => setPin((prev) => prev.slice(0, -1))}
            />
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
