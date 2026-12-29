import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocale } from '#app/providers/I18nProvider.tsx';
import { useWeddingEventStore } from '#entities/wedding-event/index.ts';
import { soundEngine } from '#shared/lib/index.ts';
import { KioskHeader } from '#shared/ui/index.ts';

export interface KioskSessionHeaderProps {
  step?: {
    current: number;
    total: number;
    label: string;
  };
  onBack?: () => void;
  onSecretAdminTap?: () => void;
}

export function KioskSessionHeader({ step, onBack, onSecretAdminTap }: KioskSessionHeaderProps) {
  const { t } = useTranslation();
  const { locale, setLocale } = useLocale();
  const paperRemaining = useWeddingEventStore((s) => s.config.paperRemaining);
  const [offline, setOffline] = useState(
    typeof navigator !== 'undefined' ? !navigator.onLine : false,
  );

  useEffect(() => {
    const handleOnline = () => setOffline(false);
    const handleOffline = () => setOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return (
    <KioskHeader
      locale={locale}
      onLocaleChange={(next) => {
        soundEngine.playTap();
        setLocale(next);
      }}
      onBack={
        onBack
          ? () => {
              soundEngine.playTap();
              onBack();
            }
          : undefined
      }
      backLabel={t('common.back')}
      onSecretAdminTap={onSecretAdminTap}
      step={step}
      offline={offline}
      offlineLabel={t('common.offlineBadge')}
      paperLowCount={paperRemaining}
      paperLowLabel={t('common.paperLowBadge', { count: paperRemaining })}
    />
  );
}
