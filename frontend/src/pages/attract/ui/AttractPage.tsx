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
} from '#shared/ui/index.ts';

export interface AttractPageProps {
  onStart: () => void;
  onSecretAdminTap?: () => void;
}

export function AttractPage({ onStart, onSecretAdminTap }: AttractPageProps) {
  const { t } = useTranslation();
  const { locale, setLocale } = useLocale();
  const { theme } = useTheme();
  const config = useWeddingEventStore((s) => s.config);

  const dateLabel = locale === 'id' ? config.dateFormattedId : config.dateFormattedEn;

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

      {/* Center Tap-Anywhere Hero */}
      {/* biome-ignore lint/a11y/useKeyWithClickEvents: inner EditorialButton provides full keyboard activation */}
      <main
        onClick={() => {
          soundEngine.unlock();
          soundEngine.playTap();
          onStart();
        }}
        className="relative z-10 flex flex-1 cursor-pointer flex-col items-center justify-center px-5 pb-10 text-center sm:px-6 sm:pb-16"
      >
        <m.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="font-sans text-xs font-semibold tracking-[0.26em] text-brass uppercase"
        >
          {t('common.eyebrow')}
        </m.p>

        <m.h1
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="mt-3 font-display text-[clamp(2.75rem,12vw,7.5rem)] leading-[0.98] font-medium tracking-[-0.02em] text-ink sm:mt-4"
        >
          Rusdi <span className="italic font-normal text-brass">&amp;</span> Risa
        </m.h1>

        <div className="my-7 w-full max-w-md">
          <HairlineDivider ornament />
        </div>

        <p className="font-mono text-xs tracking-[0.22em] text-ink-secondary uppercase">
          {dateLabel} • {config.hashtag}
        </p>

        <p className="mt-4 max-w-md font-sans text-base text-ink-secondary sm:mt-5 sm:text-lg">
          {t('attract.headline')}
        </p>

        <m.div
          animate={{ scale: [1, 1.028, 1] }}
          transition={{ duration: 3.4, repeat: Number.POSITIVE_INFINITY, ease: 'easeInOut' }}
          className="mt-8 w-full max-w-xs sm:mt-10 sm:w-auto sm:max-w-none"
        >
          <EditorialButton
            intent="primary"
            size="xl"
            className="w-full sm:w-auto"
            onClick={(e) => {
              e.stopPropagation();
              soundEngine.unlock();
              soundEngine.playTap();
              onStart();
            }}
          >
            {t('attract.cta')}
          </EditorialButton>
        </m.div>

        <p className="mt-5 font-sans text-xs tracking-wide text-ink-muted">{t('attract.hint')}</p>
      </main>
    </div>
  );
}
