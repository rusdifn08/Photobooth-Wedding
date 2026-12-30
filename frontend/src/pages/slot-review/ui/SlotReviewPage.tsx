import { ArrowRight, PaintBrush } from '@phosphor-icons/react';
import { useTranslation } from 'react-i18next';
import { getTemplateById } from '#entities/photobooth-template/index.ts';
import { useSessionEditorStore } from '#features/session-fsm/index.ts';
import { soundEngine } from '#shared/lib/index.ts';
import {
  EditorialButton,
  EditorialHeading,
  KioskAtelierShell,
  PhotoSlotStrip,
} from '#shared/ui/index.ts';
import { KioskSessionHeader } from '#widgets/kiosk-header/index.ts';

export interface SlotReviewPageProps {
  totalSlots: number;
  onRetakeSlot: (slotIndex: number) => void;
  onEnterStudio: () => void;
  onFastTrack: () => void;
  onBack: () => void;
}

export function SlotReviewPage({
  totalSlots,
  onRetakeSlot,
  onEnterStudio,
  onFastTrack,
  onBack,
}: SlotReviewPageProps) {
  const { t } = useTranslation();
  const capturedSlots = useSessionEditorStore((s) => s.capturedSlots);
  const templateId = useSessionEditorStore((s) => s.templateId);
  const activeTemplate = getTemplateById(templateId);

  const slots = Array.from({ length: totalSlots }, (_, idx) => {
    const slotSpec = activeTemplate.layers.photoSlots[idx] ?? activeTemplate.layers.photoSlots[0];
    return {
      slotIndex: idx,
      imageUrl: capturedSlots[idx]?.previewUrl,
      aspectRatio: `${slotSpec.width} / ${slotSpec.height}`,
    };
  });

  return (
    <KioskAtelierShell
      header={
        <KioskSessionHeader
          step={{ current: 4, total: 5, label: t('review.step') }}
          onBack={onBack}
        />
      }
      footer={
        <div className="mx-auto flex w-full max-w-5xl flex-col-reverse items-stretch justify-center gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <EditorialButton
            intent="secondary"
            size="lg"
            leftIcon={<PaintBrush size={20} weight="light" className="text-brass" />}
            onClick={() => {
              soundEngine.playTap();
              onEnterStudio();
            }}
            className="w-full sm:w-auto"
          >
            {t('review.studioCta')}
          </EditorialButton>

          <EditorialButton
            intent="primary"
            size="lg"
            rightIcon={<ArrowRight size={20} weight="regular" />}
            onClick={() => {
              soundEngine.playTap();
              onFastTrack();
            }}
            className="w-full sm:w-auto"
          >
            {t('review.fastTrackCta')}
          </EditorialButton>
        </div>
      }
    >
      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center gap-8">
        <EditorialHeading
          align="center"
          scale="screen"
          title={t('review.heading')}
          subtitle={t('review.subtitle')}
        />

        <PhotoSlotStrip
          slots={slots}
          retakeLabelBuilder={(n) => t('review.retakeSlot', { slot: n })}
          onRetake={(slotIndex) => {
            soundEngine.playTap();
            onRetakeSlot(slotIndex);
          }}
        />
      </div>
    </KioskAtelierShell>
  );
}
