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
    <div className="kiosk-lock relative flex min-h-screen w-full flex-col overflow-hidden bg-canvas">
      <SilkFoldsBackdrop theme={theme} />
      <FlutedGlassVeil ribCount={34} intensity="subtle" className="opacity-55" />

      {/* Top Ceremonial Bar */}
      <header className="relative z-20 flex h-[84px] items-center justify-between px-6 md:px-10">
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
        className="relative z-10 flex flex-1 cursor-pointer flex-col items-center justify-center px-6 pb-16 text-center"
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
          className="mt-4 font-display text-[clamp(3.75rem,11vw,7.5rem)] leading-[0.98] font-medium tracking-[-0.02em] text-ink"
        >
          Rusdi <span className="italic font-normal text-brass">&amp;</span> Risa
        </m.h1>

        <div className="my-7 w-full max-w-md">
          <HairlineDivider ornament />
        </div>

        <p className="font-mono text-xs tracking-[0.22em] text-ink-secondary uppercase">
          {dateLabel} • {config.hashtag}
        </p>

        <p className="mt-5 max-w-md font-sans text-lg text-ink-secondary">
          {t('attract.headline')}
        </p>

        <m.div
          animate={{ scale: [1, 1.028, 1] }}
          transition={{ duration: 3.4, repeat: Number.POSITIVE_INFINITY, ease: 'easeInOut' }}
          className="mt-10"
        >
          <EditorialButton
            intent="primary"
            size="xl"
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
