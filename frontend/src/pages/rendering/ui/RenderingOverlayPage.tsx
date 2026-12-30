import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocale } from '#app/providers/I18nProvider.tsx';
import { strokePointsToSvgPath } from '#entities/guest-wish/index.ts';
import { createPhotoSession } from '#entities/photo-session/index.ts';
import { getTemplateById } from '#entities/photobooth-template/index.ts';
import { useWeddingEventStore } from '#entities/wedding-event/index.ts';
import { exportSessionComposite300Dpi } from '#features/highres-exporter/index.ts';
import { useSessionEditorStore } from '#features/session-fsm/index.ts';
import { GrainPaperGround } from '#shared/fx/index.ts';
import { soundEngine } from '#shared/lib/index.ts';
import { ProgressRing } from '#shared/ui/index.ts';

export interface RenderingOverlayPageProps {
  onComplete: () => void;
  onFailed: (message: string) => void;
}

export function RenderingOverlayPage({ onComplete, onFailed }: RenderingOverlayPageProps) {
  const { t } = useTranslation();
  const { locale } = useLocale();
  const executedRef = useRef(false);

  useEffect(() => {
    if (executedRef.current) return;
    executedRef.current = true;

    const run = async () => {
      const editor = useSessionEditorStore.getState();
      const config = useWeddingEventStore.getState().config;
      const sessionId = editor.sessionId ?? 'ephemeral';
      const shortCode = editor.shortCode ?? 'RR-DEMO';
      const template = getTemplateById(editor.templateId);

      try {
        if (editor.mode === 'strip_2x6' || editor.mode === 'postcard_4r') {
          const slotBlobs = template.layers.photoSlots.map(
            (slot) => editor.capturedSlots[slot.index]?.blob ?? null,
          );
          const signatureOverlays = editor.signatures.map((sig) => ({
            pathData: strokePointsToSvgPath(sig.points, sig.size),
            color: sig.color,
          }));

          const out = await exportSessionComposite300Dpi({
            sessionId,
            template,
            variables: {
              coupleNames: config.coupleNames,
              dateFormatted: locale === 'id' ? config.dateFormattedId : config.dateFormattedEn,
              city: config.city,
              hashtag: config.hashtag,
            },
            slotBlobs,
            signatures: signatureOverlays,
          });

          editor.setRenderedComposites({
            printBlob: out.printBlob,
            socialBlob: out.socialBlob,
            previewUrl: out.previewUrl,
          });
        }

        await createPhotoSession({
          id: sessionId,
          shortCode,
          createdAt: Date.now(),
          mode: editor.mode,
          templateId: editor.templateId,
          filterId: editor.filterId,
          guestName: editor.guestName || undefined,
          hasVoiceNote: Boolean(editor.voiceNoteBlob),
          allowLiveWall: editor.allowLiveWall,
          guestWishText: editor.wishText || undefined,
          printCopiesRequested: editor.printCopies,
          printStatus: 'NONE',
          syncStatus: 'LOCAL_ONLY',
          syncRetryCount: 0,
        });

        soundEngine.playChime();
        onComplete();
      } catch (err) {
        onFailed(String(err));
      }
    };

    void run();
  }, [locale, onComplete, onFailed]);

  return (
    <GrainPaperGround className="flex min-h-screen items-center justify-center p-8 text-center">
      <div className="atelier-card flex max-w-md flex-col items-center gap-6 rounded-[20px] px-10 py-12">
        <ProgressRing
          size={92}
          strokeWidth={3}
          progress={0.72}
          trackClassName="stroke-hairline"
          indicatorClassName="stroke-brass animate-spin"
        />
        <div>
          <p className="font-mono text-[11px] tracking-[0.2em] text-brass uppercase">
            300 DPI Studio Engine
          </p>
          <h1 className="mt-2 font-display text-3xl font-medium text-ink">
            {t('studio.rendering')}
          </h1>
        </div>
      </div>
    </GrainPaperGround>
  );
}
