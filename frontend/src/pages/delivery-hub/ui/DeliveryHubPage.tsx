import { Check } from '@phosphor-icons/react';
import * as Switch from '@radix-ui/react-switch';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getTemplateById, TemplateArtworkPreview } from '#entities/photobooth-template/index.ts';
import { useWeddingEventStore } from '#entities/wedding-event/index.ts';
import { usePrintBridgeStore } from '#features/print-dispatcher/index.ts';
import { useSessionEditorStore } from '#features/session-fsm/index.ts';
import { soundEngine } from '#shared/lib/index.ts';
import { EditorialButton, EditorialHeading, KioskAtelierShell } from '#shared/ui/index.ts';
import { KioskSessionHeader } from '#widgets/kiosk-header/index.ts';
import { PrintSharePanel } from '#widgets/print-share-panel/index.ts';

export interface DeliveryHubPageProps {
  onFinish: () => void;
}

export function DeliveryHubPage({ onFinish }: DeliveryHubPageProps) {
  const { t } = useTranslation();
  const coupleNames = useWeddingEventStore((s) => s.config.coupleNames);
  const sessionId = useSessionEditorStore((s) => s.sessionId) ?? 'ephemeral';
  const shortCode = useSessionEditorStore((s) => s.shortCode) ?? 'RR-DEMO';
  const templateId = useSessionEditorStore((s) => s.templateId);
  const compositePreviewUrl = useSessionEditorStore((s) => s.compositePreviewUrl);
  const compositePrintBlob = useSessionEditorStore((s) => s.compositePrintBlob);
  const printCopies = useSessionEditorStore((s) => s.printCopies);
  const allowLiveWall = useSessionEditorStore((s) => s.allowLiveWall);
  const setPrintCopies = useSessionEditorStore((s) => s.setPrintCopies);
  const setAllowLiveWall = useSessionEditorStore((s) => s.setAllowLiveWall);
  const activePrintJob = usePrintBridgeStore((s) => s.activeJob);

  const template = getTemplateById(templateId);
  const [autoSeconds, setAutoSeconds] = useState(45);

  const isPrinting =
    activePrintJob?.status === 'SPOOLING' ||
    activePrintJob?.status === 'PRINTING' ||
    activePrintJob?.status === 'CUTTING';

  useEffect(() => {
    if (isPrinting) return;
    const id = window.setInterval(() => {
      setAutoSeconds((prev) => {
        if (prev <= 1) {
          onFinish();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isPrinting, onFinish]);

  return (
    <KioskAtelierShell
      header={<KioskSessionHeader step={{ current: 5, total: 5, label: t('delivery.step') }} />}
      footer={
        <div className="mx-auto flex w-full max-w-6xl flex-col-reverse items-stretch justify-between gap-2.5 sm:flex-row sm:items-center sm:gap-4">
          <p className="text-center font-mono text-[11px] text-ink-muted tabular-nums sm:text-left sm:text-xs">
            {t('delivery.autoResetHint', { sec: autoSeconds })}
          </p>
          <EditorialButton
            intent="primary"
            size="lg"
            leftIcon={<Check size={20} weight="bold" />}
            onClick={() => {
              soundEngine.playTap();
              onFinish();
            }}
            className="w-full sm:w-auto"
          >
            {t('common.done')}
          </EditorialButton>
        </div>
      }
    >
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6">
        <EditorialHeading scale="screen" align="center" title={t('delivery.heading')} />

        <div className="grid gap-5 lg:grid-cols-12 lg:items-start lg:gap-8">
          <section className="atelier-card flex flex-col items-center gap-4 rounded-[14px] p-4 sm:gap-5 sm:p-6 lg:col-span-6">
            <div className="flex max-h-[300px] w-full items-center justify-center sm:max-h-[460px]">
              <div
                className="optical-photo-frame h-full max-h-[300px] w-auto max-w-[230px] sm:max-h-[460px] sm:max-w-[340px]"
                style={{
                  aspectRatio: `${template.format.widthPx} / ${template.format.heightPx}`,
                }}
              >
                {compositePreviewUrl ? (
                  <img
                    src={compositePreviewUrl}
                    alt="Final Rusdi & Risa studio keepsake"
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <TemplateArtworkPreview
                    template={template}
                    coupleNames={coupleNames}
                    className="h-full w-full"
                  />
                )}
              </div>
            </div>

            <div className="flex w-full items-center justify-between rounded-[10px] border border-hairline bg-subtle px-4 py-3">
              <span className="font-sans text-sm font-medium text-ink">
                {t('delivery.privacyToggle')}
              </span>
              <Switch.Root
                checked={allowLiveWall}
                onCheckedChange={(checked) => {
                  soundEngine.playTap();
                  setAllowLiveWall(checked);
                }}
                aria-label={t('delivery.privacyToggle')}
                className="relative h-8 w-14 shrink-0 cursor-pointer rounded-full border border-hairline bg-elevated transition-colors data-[state=checked]:bg-brass"
              >
                <Switch.Thumb className="block h-6 w-6 translate-x-0.5 rounded-full bg-ink transition-transform data-[state=checked]:translate-x-[26px] data-[state=checked]:bg-on-brass" />
              </Switch.Root>
            </div>
          </section>

          <div className="lg:col-span-6">
            <PrintSharePanel
              sessionId={sessionId}
              shortCode={shortCode}
              format={template.format.printDuplicateTo4R ? '2x6_CUT' : '4R'}
              printBlob={compositePrintBlob}
              copies={printCopies}
              onCopiesChange={setPrintCopies}
            />
          </div>
        </div>
      </div>
    </KioskAtelierShell>
  );
}
