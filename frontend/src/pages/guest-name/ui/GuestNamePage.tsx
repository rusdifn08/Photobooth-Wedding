import { ArrowRight, Microphone, User } from '@phosphor-icons/react';
import { type FormEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { soundEngine } from '#shared/lib/index.ts';
import { EditorialButton, EditorialHeading, KioskAtelierShell } from '#shared/ui/index.ts';
import { KioskSessionHeader } from '#widgets/kiosk-header/index.ts';

export interface GuestNamePageProps {
  initialName?: string;
  onSubmitName: (guestName: string) => void;
  onBack: () => void;
  onSecretAdminTap?: () => void;
}

export function GuestNamePage({
  initialName = '',
  onSubmitName,
  onBack,
  onSecretAdminTap,
}: GuestNamePageProps) {
  const { t } = useTranslation();
  const [name, setName] = useState(initialName);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const cleaned = name.trim().replace(/\s+/g, ' ');
    if (cleaned.length < 2) {
      setError(t('guestName.error'));
      return;
    }
    setError(null);
    soundEngine.playTap();
    onSubmitName(cleaned);
  };

  return (
    <KioskAtelierShell
      header={
        <KioskSessionHeader
          step={{ current: 1, total: 5, label: t('guestName.step') }}
          onBack={onBack}
          onSecretAdminTap={onSecretAdminTap}
        />
      }
      footer={
        <div className="mx-auto flex w-full max-w-xl justify-end">
          <EditorialButton
            intent="primary"
            size="lg"
            rightIcon={<ArrowRight size={20} weight="regular" />}
            onClick={() => {
              const cleaned = name.trim().replace(/\s+/g, ' ');
              if (cleaned.length < 2) {
                setError(t('guestName.error'));
                return;
              }
              setError(null);
              soundEngine.playTap();
              onSubmitName(cleaned);
            }}
            className="w-full"
          >
            {t('guestName.cta')}
          </EditorialButton>
        </div>
      }
    >
      <div className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center gap-6 py-4">
        <EditorialHeading
          align="center"
          scale="screen"
          eyebrow="Rusdi & Risa"
          title={t('guestName.heading')}
          subtitle={t('guestName.subtitle')}
        />

        <form
          onSubmit={handleSubmit}
          className="atelier-card flex flex-col gap-4 rounded-[16px] p-5 sm:p-7"
        >
          <label
            htmlFor="guest-name-input"
            className="flex items-center gap-2 font-mono text-[11px] font-medium tracking-[0.14em] text-brass uppercase"
          >
            <User size={16} weight="regular" />
            <span>{t('guestName.label')}</span>
          </label>

          <input
            id="guest-name-input"
            type="text"
            autoComplete="name"
            maxLength={80}
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (error) setError(null);
            }}
            placeholder={t('guestName.placeholder')}
            className="min-h-14 w-full rounded-[10px] border border-hairline-strong bg-elevated px-4 font-sans text-base font-medium text-ink outline-none transition-colors placeholder:text-ink-muted focus:border-brass focus:ring-2 focus:ring-brass/20 sm:text-lg"
          />

          {error && (
            <p role="alert" className="font-sans text-xs font-medium text-danger">
              {error}
            </p>
          )}

          <div className="flex items-start gap-2.5 rounded-[10px] border border-brass/25 bg-brass/8 p-3 text-left">
            <Microphone size={18} weight="regular" className="mt-0.5 shrink-0 text-brass" />
            <p className="font-sans text-xs leading-relaxed text-ink-secondary">
              {t('guestName.hint')}
            </p>
          </div>
        </form>
      </div>
    </KioskAtelierShell>
  );
}
