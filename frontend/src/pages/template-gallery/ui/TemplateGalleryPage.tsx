import { ArrowRight, User } from '@phosphor-icons/react';
import { useTranslation } from 'react-i18next';
import { getTemplateById, type PhotoboothTemplate } from '#entities/photobooth-template/index.ts';
import { useWeddingEventStore } from '#entities/wedding-event/index.ts';
import type { CaptureMode } from '#shared/contracts/index.ts';
import { soundEngine } from '#shared/lib/index.ts';
import { EditorialButton, EditorialHeading, KioskAtelierShell } from '#shared/ui/index.ts';
import { FannedTemplateGallery } from '#widgets/fanned-template-gallery/index.ts';
import { KioskSessionHeader } from '#widgets/kiosk-header/index.ts';

export interface TemplateGalleryPageProps {
  mode: CaptureMode;
  guestName?: string;
  selectedTemplateId: string;
  onSelectTemplate: (templateId: string) => void;
  onConfirm: (template: PhotoboothTemplate) => void;
  onBack: () => void;
  onSecretAdminTap?: () => void;
}

function getFormatShortLabel(type: PhotoboothTemplate['format']['type']): string {
  if (type === 'strip_2x6') return '2×6 Strip';
  if (type === 'duo_portrait') return 'Duo 1:2';
  return 'Portrait 3:4';
}

export function TemplateGalleryPage({
  mode,
  guestName,
  selectedTemplateId,
  onSelectTemplate,
  onConfirm,
  onBack,
  onSecretAdminTap,
}: TemplateGalleryPageProps) {
  const { t } = useTranslation();
  const config = useWeddingEventStore((s) => s.config);
  const activeTemplate = getTemplateById(selectedTemplateId);

  return (
    <KioskAtelierShell
      className="gap-0 py-3 sm:py-6 md:py-8"
      header={
        <KioskSessionHeader
          step={{ current: 2, total: 5, label: t('template.step') }}
          onBack={onBack}
          onSecretAdminTap={onSecretAdminTap}
        />
      }
      footer={
        <div className="mx-auto flex w-full max-w-7xl flex-col items-stretch justify-between gap-2 sm:flex-row sm:items-center sm:gap-4">
          <div className="flex min-w-0 items-center justify-between gap-2 sm:block">
            <p className="truncate font-display text-base font-medium text-ink sm:text-xl">
              {activeTemplate.name}
            </p>
            <p className="shrink-0 font-mono text-[10px] tracking-[0.12em] text-ink-muted uppercase sm:text-[11px] sm:tracking-[0.14em]">
              {activeTemplate.layers.photoSlots.length} Pose •{' '}
              {getFormatShortLabel(activeTemplate.format.type)}
            </p>
          </div>
          <EditorialButton
            intent="primary"
            size="lg"
            rightIcon={<ArrowRight size={20} weight="regular" />}
            onClick={() => {
              soundEngine.playTap();
              onConfirm(activeTemplate);
            }}
            className="w-full sm:w-auto"
          >
            {t('template.cta')}
          </EditorialButton>
        </div>
      }
    >
      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-3 sm:gap-5">
        <div className="flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-end">
          <EditorialHeading
            scale="section"
            title={t('template.heading')}
            subtitle={t('template.subtitle')}
            className="[&>p]:mt-1 [&>p]:text-xs sm:[&>p]:text-sm"
          />
          {guestName && (
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-brass/35 bg-brass/10 px-3 py-1 font-sans text-xs font-semibold text-ink">
              <User size={14} weight="regular" className="text-brass" />
              <span>Halo, {guestName}</span>
            </span>
          )}
        </div>
        <FannedTemplateGallery
          mode={mode}
          showAllByDefault
          selectedTemplateId={selectedTemplateId}
          disabledTemplateIds={config.disabledTemplateIds}
          coupleNames={config.coupleNames}
          onSelectTemplate={onSelectTemplate}
        />
      </div>
    </KioskAtelierShell>
  );
}
