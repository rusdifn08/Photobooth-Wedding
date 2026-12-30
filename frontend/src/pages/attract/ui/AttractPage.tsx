import { Images } from '@phosphor-icons/react';
import { m } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { useLocale } from '#app/providers/I18nProvider.tsx';
import { useTheme } from '#app/providers/ThemeProvider.tsx';
import { useWeddingEventStore } from '#entities/wedding-event/index.ts';
import { FlutedGlassVeil, SilkFoldsBackdrop } from '#shared/fx/index.ts';
import { soundEngine } from '#shared/lib/index.ts';
import {
  EditorialButton,
  HairlineDivider,
  LanguageSegmentedToggle,
  MonogramCrest,
  QrMonogramCard,
} from '#shared/ui/index.ts';

export interface AttractPageProps {
  onStart: () => void;
  onOpenGallery?: () => void;
  onSecretAdminTap?: () => void;
}

export function AttractPage({ onStart, onOpenGallery, onSecretAdminTap }: AttractPageProps) {
  const { t } = useTranslation();
  const { locale, setLocale } = useLocale();
  const { theme } = useTheme();
  const config = useWeddingEventStore((s) => s.config);

  const dateLabel = locale === 'id' ? config.dateFormattedId : config.dateFormattedEn;
  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://rusdirisa.local';
  const entryQrUrl = `${origin}/?entry=qr`;

  return (
    <div className="kiosk-lock pt-safe pb-safe relative flex min-h-dvh w-full flex-col overflow-hidden bg-canvas">
      <SilkFoldsBackdrop theme={theme} />
      <FlutedGlassVeil ribCount={34} intensity="subtle" className="opacity-55" />

      {/* Top Ceremonial Bar */}
      <header className="relative z-20 flex h-16 items-center justify-between px-4 sm:h-[84px] sm:px-6 md:px-10">
        <MonogramCrest size="md" onSecretTap={onSecretAdminTap} />
        <LanguageSegmentedToggle
          locale={locale}
          onChange={(next) => {
            soundEngine.playTap();
            setLocale(next);
          }}
        />
      </header>

      {/* Center QR Entry & Start Hero */}
      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-5 pb-8 text-center sm:px-6 sm:pb-12">
        <m.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="font-sans text-[11px] font-semibold tracking-[0.26em] text-brass uppercase sm:text-xs"
        >
          {t('common.eyebrow')}
        </m.p>

        <m.h1
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="mt-2 font-display text-[clamp(2.5rem,11vw,6.25rem)] leading-[0.98] font-medium tracking-[-0.02em] text-ink sm:mt-3"
        >
          Rusdi <span className="font-normal italic text-brass">&amp;</span> Risa
        </m.h1>

        <div className="my-4 w-full max-w-sm sm:my-5">
          <HairlineDivider ornament />
        </div>

        <p className="font-mono text-[11px] tracking-[0.2em] text-ink-secondary uppercase sm:text-xs">
          {dateLabel} • {config.hashtag}
        </p>

        {/* Main Entry QR Code */}
        <m.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
          className="atelier-card mt-5 rounded-[18px] p-4 shadow-[var(--ambient-penumbra)] sm:mt-6 sm:p-5"
        >
          <QrMonogramCard
            value={entryQrUrl}
            shortCode="SCAN TO START"
            caption={t('attract.qrCaption')}
            size={156}
          />
        </m.div>

        <div className="mt-5 flex w-full max-w-xs flex-col gap-2.5 sm:mt-6 sm:max-w-md sm:flex-row sm:justify-center">
          <EditorialButton
            intent="primary"
            size="lg"
            className="w-full sm:w-auto"
            onClick={() => {
              soundEngine.unlock();
              soundEngine.playTap();
              onStart();
            }}
          >
            {t('attract.cta')}
          </EditorialButton>

          {onOpenGallery && (
            <EditorialButton
              intent="secondary"
              size="lg"
              leftIcon={<Images size={18} weight="light" className="text-brass" />}
              className="w-full sm:w-auto"
              onClick={() => {
                soundEngine.playTap();
                onOpenGallery();
              }}
            >
              {t('attract.viewGallery')}
            </EditorialButton>
          )}
        </div>

        <p className="mt-3 font-sans text-[11px] tracking-wide text-ink-muted sm:text-xs">
          {t('attract.hint')}
        </p>
      </main>
    </div>
  );
}
