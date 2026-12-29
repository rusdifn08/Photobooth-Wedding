import { ArrowRight } from '@phosphor-icons/react';
import * as Tabs from '@radix-ui/react-tabs';
import { useTranslation } from 'react-i18next';
import { useLocale } from '#app/providers/I18nProvider.tsx';
import { getTemplateById } from '#entities/photobooth-template/index.ts';
import { useWeddingEventStore } from '#entities/wedding-event/index.ts';
import { useSessionEditorStore } from '#features/session-fsm/index.ts';
import { SignaturePadCanvas } from '#features/signature-guestbook/index.ts';
import { StickerPickerGrid } from '#features/sticker-props/index.ts';
import { FilterCarousel } from '#features/webgl-filters/index.ts';
import { generateSessionId, soundEngine } from '#shared/lib/index.ts';
import { EditorialButton, StudioSplitShell } from '#shared/ui/index.ts';
import { KioskSessionHeader } from '#widgets/kiosk-header/index.ts';
import { KonvaStudioCanvas } from '#widgets/konva-studio-canvas/index.ts';

export interface CreativeStudioPageProps {
  onFinalize: () => void;
  onBack: () => void;
}

export function CreativeStudioPage({ onFinalize, onBack }: CreativeStudioPageProps) {
  const { t } = useTranslation();
  const { locale } = useLocale();
  const config = useWeddingEventStore((s) => s.config);

  const templateId = useSessionEditorStore((s) => s.templateId);
  const filterId = useSessionEditorStore((s) => s.filterId);
  const capturedSlots = useSessionEditorStore((s) => s.capturedSlots);
  const stickers = useSessionEditorStore((s) => s.stickers);
  const signatures = useSessionEditorStore((s) => s.signatures);
  const wishText = useSessionEditorStore((s) => s.wishText);

  const setFilterId = useSessionEditorStore((s) => s.setFilterId);
  const swapSlots = useSessionEditorStore((s) => s.swapSlots);
  const addSticker = useSessionEditorStore((s) => s.addSticker);
  const updateSticker = useSessionEditorStore((s) => s.updateSticker);
  const removeSticker = useSessionEditorStore((s) => s.removeSticker);
  const addSignatureStroke = useSessionEditorStore((s) => s.addSignatureStroke);
  const undoSignatureStroke = useSessionEditorStore((s) => s.undoSignatureStroke);
  const clearSignatures = useSessionEditorStore((s) => s.clearSignatures);
  const setWishText = useSessionEditorStore((s) => s.setWishText);

  const template = getTemplateById(templateId);
  const slotUrls: Record<number, string | undefined> = {};
  for (const [key, entry] of Object.entries(capturedSlots)) {
    slotUrls[Number(key)] = entry.previewUrl;
  }

  return (
    <StudioSplitShell
      header={
        <KioskSessionHeader
          step={{ current: 4, total: 5, label: t('studio.step') }}
          onBack={onBack}
        />
      }
      canvasArea={
        <KonvaStudioCanvas
          template={template}
          variables={{
            coupleNames: config.coupleNames,
            dateFormatted: locale === 'id' ? config.dateFormattedId : config.dateFormattedEn,
            city: config.city,
            hashtag: config.hashtag,
          }}
          slotUrls={slotUrls}
          filterId={filterId}
          stickers={stickers}
          signatures={signatures}
          onSwapSlots={(a, b) => {
            soundEngine.playTap();
            swapSlots(a, b);
          }}
          onUpdateSticker={updateSticker}
          onRemoveSticker={(id) => {
            soundEngine.playTap();
            removeSticker(id);
          }}
        />
      }
      toolDock={
        <div className="flex h-full flex-col justify-between gap-6">
          <div>
            <h2 className="font-display text-2xl font-medium text-ink">{t('studio.heading')}</h2>

            <Tabs.Root defaultValue="filter" className="mt-5">
              <Tabs.List className="grid grid-cols-3 gap-1.5 rounded-[10px] border border-hairline bg-subtle p-1">
                {(['filter', 'sticker', 'signature'] as const).map((tab) => (
                  <Tabs.Trigger
                    key={tab}
                    value={tab}
                    className="min-h-12 cursor-pointer rounded-[8px] font-sans text-xs font-semibold text-ink-secondary transition-colors data-[state=active]:bg-brass data-[state=active]:text-on-brass"
                  >
                    {t(`studio.tabs.${tab}`)}
                  </Tabs.Trigger>
                ))}
              </Tabs.List>

              <Tabs.Content value="filter" className="mt-5 focus:outline-none">
                <FilterCarousel
                  activeFilterId={filterId}
                  darkroom={false}
                  previewImageUrl={capturedSlots[0]?.previewUrl}
                  onSelect={(id) => {
                    soundEngine.playTap();
                    setFilterId(id);
                  }}
                />
              </Tabs.Content>

              <Tabs.Content value="sticker" className="mt-5 focus:outline-none">
                <StickerPickerGrid
                  onAddSticker={(preset) => {
                    soundEngine.playTap();
                    addSticker({
                      id: generateSessionId(),
                      kind: preset.kind,
                      label: preset.label,
                      x: template.format.widthPx * 0.25,
                      y: template.format.heightPx * 0.35,
                      scale: 1,
                      rotation: 0,
                    });
                  }}
                />
              </Tabs.Content>

              <Tabs.Content value="signature" className="mt-5 focus:outline-none">
                <SignaturePadCanvas
                  strokes={signatures}
                  wishText={wishText}
                  inkLabel={t('studio.inkLabel')}
                  undoLabel={t('studio.undo')}
                  clearLabel={t('studio.clear')}
                  wishPlaceholder={t('studio.wishPlaceholder')}
                  onAddStroke={addSignatureStroke}
                  onUndo={undoSignatureStroke}
                  onClear={clearSignatures}
                  onWishChange={setWishText}
                />
              </Tabs.Content>
            </Tabs.Root>
          </div>

          <EditorialButton
            intent="primary"
            size="lg"
            rightIcon={<ArrowRight size={20} weight="regular" />}
            onClick={() => {
              soundEngine.playTap();
              onFinalize();
            }}
            className="w-full"
          >
            {t('studio.cta')}
          </EditorialButton>
        </div>
      }
    />
  );
}
