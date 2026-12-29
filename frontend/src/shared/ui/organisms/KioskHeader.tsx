import { ArrowLeft, WifiSlash } from '@phosphor-icons/react';
import type { LocaleCode } from '#shared/copy/index.ts';
import { cn } from '#shared/lib/index.ts';
import { MonogramCrest } from '../atoms/MonogramCrest.tsx';
import { CameraStatusPill } from '../molecules/CameraStatusPill.tsx';
import { LanguageSegmentedToggle } from '../molecules/LanguageSegmentedToggle.tsx';

export interface KioskHeaderProps {
  locale: LocaleCode;
  onLocaleChange: (next: LocaleCode) => void;
  onBack?: () => void;
  backLabel?: string;
  onSecretAdminTap?: () => void;
  step?: {
    current: number;
    total: number;
    label: string;
  };
  offline?: boolean;
  offlineLabel?: string;
  paperLowCount?: number;
  paperLowLabel?: string;
  className?: string;
}

export function KioskHeader({
  locale,
  onLocaleChange,
  onBack,
  backLabel = 'Back',
  onSecretAdminTap,
  step,
  offline = false,
  offlineLabel = 'Offline',
  paperLowCount,
  paperLowLabel,
  className,
}: KioskHeaderProps) {
  const progressPct = step
    ? Math.min(100, Math.round((step.current / Math.max(1, step.total)) * 100))
    : 0;

  return (
    <header
      className={cn(
        'pt-safe relative z-20 shrink-0 border-b border-hairline bg-canvas/85 backdrop-blur-md',
        className,
      )}
    >
      <div className="flex min-h-14 items-center justify-between gap-2.5 px-3.5 sm:min-h-[76px] sm:gap-4 sm:px-5 md:px-8">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <MonogramCrest size="sm" onSecretTap={onSecretAdminTap} />
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              aria-label={backLabel}
              className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-[8px] border border-hairline bg-elevated px-3 font-sans text-sm font-medium text-ink transition-colors hover:border-hairline-strong active:scale-[0.97] sm:min-h-14 sm:px-4"
            >
              <ArrowLeft size={18} weight="light" />
              <span className="hidden sm:inline">{backLabel}</span>
            </button>
          )}
        </div>

        {step && (
          <div className="hidden max-w-xs flex-1 flex-col items-center gap-1.5 sm:flex">
            <p className="font-mono text-[11px] font-medium tracking-[0.16em] text-ink-secondary uppercase tabular-nums">
              {String(step.current).padStart(2, '0')} / {String(step.total).padStart(2, '0')} —{' '}
              {step.label}
            </p>
            <div className="h-[2px] w-full overflow-hidden rounded-full bg-hairline">
              <div
                className="h-full bg-brass transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
          {offline && (
            <CameraStatusPill
              intent="warning"
              label={offlineLabel}
              icon={<WifiSlash size={14} weight="regular" />}
              className="hidden md:inline-flex"
            />
          )}
          {!offline && paperLowCount !== undefined && paperLowCount <= 30 && paperLowLabel && (
            <CameraStatusPill
              intent={paperLowCount <= 10 ? 'danger' : 'warning'}
              label={paperLowLabel}
              pulse={paperLowCount <= 10}
              className="hidden md:inline-flex"
            />
          )}
          <LanguageSegmentedToggle locale={locale} onChange={onLocaleChange} />
        </div>
      </div>

      {step && (
        <div className="flex flex-col gap-1 border-t border-hairline/60 px-3.5 py-1.5 sm:hidden">
          <p className="font-mono text-[10px] font-medium tracking-[0.14em] text-ink-secondary uppercase tabular-nums">
            {String(step.current).padStart(2, '0')} / {String(step.total).padStart(2, '0')} —{' '}
            {step.label}
          </p>
          <div className="h-[2px] w-full overflow-hidden rounded-full bg-hairline">
            <div
              className="h-full bg-brass transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      )}
    </header>
  );
}
