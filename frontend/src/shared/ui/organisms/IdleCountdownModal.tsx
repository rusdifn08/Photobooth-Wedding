import * as Dialog from '@radix-ui/react-dialog';
import { EditorialButton } from '../atoms/EditorialButton.tsx';
import { ProgressRing } from '../atoms/ProgressRing.tsx';

export interface IdleCountdownModalProps {
  open: boolean;
  secondsRemaining: number;
  totalSeconds: number;
  heading: string;
  countdownLabel: string;
  ctaLabel: string;
  onStayActive: () => void;
}

export function IdleCountdownModal({
  open,
  secondsRemaining,
  totalSeconds,
  heading,
  countdownLabel,
  ctaLabel,
  onStayActive,
}: IdleCountdownModalProps) {
  const progress = Math.max(0, Math.min(1, secondsRemaining / Math.max(1, totalSeconds)));

  return (
    <Dialog.Root open={open} onOpenChange={(next) => !next && onStayActive()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-[#12110F]/65 backdrop-blur-sm" />
        <Dialog.Content className="atelier-card fixed top-1/2 left-1/2 z-40 w-[min(92vw,460px)] -translate-x-1/2 -translate-y-1/2 rounded-[20px] p-8 text-center focus:outline-none">
          <div className="flex justify-center">
            <ProgressRing
              size={104}
              strokeWidth={3}
              progress={progress}
              trackClassName="stroke-hairline"
              indicatorClassName="stroke-brass"
            >
              <span className="font-display text-4xl font-medium text-ink tabular-nums">
                {secondsRemaining}
              </span>
            </ProgressRing>
          </div>

          <Dialog.Title className="mt-6 font-display text-3xl leading-tight font-medium text-ink">
            {heading}
          </Dialog.Title>
          <Dialog.Description className="mt-2 font-sans text-sm text-ink-secondary">
            {countdownLabel}
          </Dialog.Description>

          <EditorialButton
            intent="primary"
            size="xl"
            onClick={onStayActive}
            className="mt-8 w-full"
          >
            {ctaLabel}
          </EditorialButton>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
