import { m } from 'motion/react';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useTheme } from '#app/providers/ThemeProvider.tsx';
import { getTemplateById } from '#entities/photobooth-template/index.ts';
import { useWeddingEventStore } from '#entities/wedding-event/index.ts';
import { broadcastLiveWallItem } from '#features/offline-sync-queue/index.ts';
import { clearEphemeralDeliveryQueue } from '#features/qr-delivery/index.ts';
import { useSessionEditorStore } from '#features/session-fsm/index.ts';
import { SilkFoldsBackdrop } from '#shared/fx/index.ts';
import { HairlineDivider, MonogramCrest } from '#shared/ui/index.ts';

export interface ThankYouPageProps {
  onComplete: () => void;
}

export function ThankYouPage({ onComplete }: ThankYouPageProps) {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const hashtag = useWeddingEventStore((s) => s.config.hashtag);

  useEffect(() => {
    const editor = useSessionEditorStore.getState();
    if (editor.allowLiveWall && editor.sessionId && editor.shortCode) {
      broadcastLiveWallItem({
        sessionId: editor.sessionId,
        shortCode: editor.shortCode,
        mode: editor.mode,
        templateName: getTemplateById(editor.templateId).name,
        previewUrl: editor.compositePreviewUrl ?? '',
        wishText: editor.wishText || undefined,
        createdAt: Date.now(),
        featured: true,
      });
    }

    const timer = window.setTimeout(() => {
      clearEphemeralDeliveryQueue();
      useSessionEditorStore.getState().resetSession();
      onComplete();
    }, 3800);

    return () => window.clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="kiosk-lock pt-safe pb-safe relative flex min-h-dvh w-full items-center justify-center overflow-hidden bg-canvas p-5 text-center sm:p-8">
      <SilkFoldsBackdrop theme={theme} />
      <m.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 flex max-w-2xl flex-col items-center gap-6"
      >
        <MonogramCrest size="lg" />
        <h1 className="font-display text-[clamp(2.5rem,5vw,4rem)] leading-[1.08] font-medium text-ink">
          {t('thankYou.heading')}
        </h1>
        <div className="w-48">
          <HairlineDivider ornament />
        </div>
        <p className="font-sans text-base text-ink-secondary sm:text-lg">
          {t('thankYou.subtitle')}
        </p>
        <p className="font-mono text-xs tracking-[0.22em] text-brass uppercase">{hashtag}</p>
      </m.div>
    </div>
  );
}
