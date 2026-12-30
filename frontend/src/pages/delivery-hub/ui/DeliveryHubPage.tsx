import { Check, DownloadSimple, Eye, User } from '@phosphor-icons/react';
import * as Switch from '@radix-ui/react-switch';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getTemplateById, TemplateArtworkPreview } from '#entities/photobooth-template/index.ts';
import { useWeddingEventStore } from '#entities/wedding-event/index.ts';
import { usePrintBridgeStore } from '#features/print-dispatcher/index.ts';
import { useSessionEditorStore } from '#features/session-fsm/index.ts';
import {
  saveAndSyncGuestKeepsake,
  triggerPhotoDownload,
  VoiceNoteRecorderCard,
} from '#features/voice-note/index.ts';
import { soundEngine } from '#shared/lib/index.ts';
import { EditorialButton, EditorialHeading, KioskAtelierShell } from '#shared/ui/index.ts';
import { KioskSessionHeader } from '#widgets/kiosk-header/index.ts';
import { PrintSharePanel } from '#widgets/print-share-panel/index.ts';

export interface DeliveryHubPageProps {
  onOpenKeepsake?: (shortCode: string) => void;
  onFinish: () => void;
}

export function DeliveryHubPage({ onOpenKeepsake, onFinish }: DeliveryHubPageProps) {
  const { t } = useTranslation();
  const coupleNames = useWeddingEventStore((s) => s.config.coupleNames);
  const sessionId = useSessionEditorStore((s) => s.sessionId) ?? 'ephemeral';
  const shortCode = useSessionEditorStore((s) => s.shortCode) ?? 'RR-DEMO';
  const guestName = useSessionEditorStore((s) => s.guestName);
  const mode = useSessionEditorStore((s) => s.mode);
  const templateId = useSessionEditorStore((s) => s.templateId);
  const filterId = useSessionEditorStore((s) => s.filterId);
  const wishText = useSessionEditorStore((s) => s.wishText);
  const compositePreviewUrl = useSessionEditorStore((s) => s.compositePreviewUrl);
  const compositePrintBlob = useSessionEditorStore((s) => s.compositePrintBlob);
  const compositeSocialBlob = useSessionEditorStore((s) => s.compositeSocialBlob);
  const voiceNoteBlob = useSessionEditorStore((s) => s.voiceNoteBlob);
  const voiceNoteUrl = useSessionEditorStore((s) => s.voiceNoteUrl);
  const voiceNoteMimeType = useSessionEditorStore((s) => s.voiceNoteMimeType);
  const cloudSyncStatus = useSessionEditorStore((s) => s.cloudSyncStatus);
  const cloudShareUrl = useSessionEditorStore((s) => s.cloudShareUrl);
  const cloudSyncError = useSessionEditorStore((s) => s.cloudSyncError);
  const printCopies = useSessionEditorStore((s) => s.printCopies);
  const allowLiveWall = useSessionEditorStore((s) => s.allowLiveWall);
  const setPrintCopies = useSessionEditorStore((s) => s.setPrintCopies);
  const setAllowLiveWall = useSessionEditorStore((s) => s.setAllowLiveWall);
  const setVoiceNote = useSessionEditorStore((s) => s.setVoiceNote);
  const setCloudSyncState = useSessionEditorStore((s) => s.setCloudSyncState);
  const activePrintJob = usePrintBridgeStore((s) => s.activeJob);

  const template = getTemplateById(templateId);
  const [autoSeconds, setAutoSeconds] = useState(90);
  const [isRecordingVoice, setIsRecordingVoice] = useState(false);
  const autoSyncedRef = useRef(false);

  const isPrinting =
    activePrintJob?.status === 'SPOOLING' ||
    activePrintJob?.status === 'PRINTING' ||
    activePrintJob?.status === 'CUTTING';

  const runCombinedSync = useCallback(async () => {
    setCloudSyncState({ status: 'uploading', error: null });
    const result = await saveAndSyncGuestKeepsake({
      sessionId,
      shortCode,
      guestName,
      mode,
      templateId,
      filterId,
      allowLiveWall,
      wishText,
      printCopies,
      socialBlob: compositeSocialBlob,
      printBlob: compositePrintBlob,
      localPreviewUrl: compositePreviewUrl,
      voiceNoteBlob,
      voiceNoteMimeType,
      localVoiceNoteUrl: voiceNoteUrl,
    });
    setCloudSyncState({
      status: result.synced ? 'synced' : 'error',
      shareUrl: result.shareUrl,
      voiceNoteUrl: result.voiceNoteUrl,
      error: result.error ?? null,
    });
  }, [
    allowLiveWall,
    compositePreviewUrl,
    compositePrintBlob,
    compositeSocialBlob,
    filterId,
    guestName,
    mode,
    printCopies,
    sessionId,
    setCloudSyncState,
    shortCode,
    templateId,
    voiceNoteBlob,
    voiceNoteMimeType,
    voiceNoteUrl,
    wishText,
  ]);

  // Auto-sync photo right on arrival so even guests without VN appear in cloud & Live Wall.
  useEffect(() => {
    if (autoSyncedRef.current || (!compositeSocialBlob && !compositePrintBlob)) return;
    autoSyncedRef.current = true;
    void runCombinedSync();
  }, [compositePrintBlob, compositeSocialBlob, runCombinedSync]);

  useEffect(() => {
    if (isPrinting || isRecordingVoice || cloudSyncStatus === 'uploading') return;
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
  }, [cloudSyncStatus, isPrinting, isRecordingVoice, onFinish]);

  const handleDirectDownload = () => {
    const blob = compositePrintBlob ?? compositeSocialBlob;
    if (!blob) return;
    soundEngine.playTap();
    triggerPhotoDownload(blob, guestName, shortCode);
  };

  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://rusdirisa.local';
  const shareUrl = cloudShareUrl ?? `${origin}/p/${encodeURIComponent(shortCode)}`;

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
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-4 sm:gap-6">
        <div className="flex flex-col items-center gap-2 text-center">
          {guestName && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-brass/35 bg-brass/10 px-3.5 py-1 font-sans text-xs font-semibold text-ink">
              <User size={14} weight="regular" className="text-brass" />
              <span>
                {guestName} • {shortCode}
              </span>
            </span>
          )}
          <EditorialHeading scale="screen" align="center" title={t('delivery.heading')} />
        </div>

        <div className="grid gap-4 lg:grid-cols-12 lg:items-start lg:gap-7">
          {/* Left: Framed Photo Preview + Direct Download + View Photo & VN */}
          <section className="atelier-card flex flex-col items-center gap-3.5 rounded-[14px] p-4 sm:gap-4 sm:p-6 lg:col-span-6">
            <div className="flex max-h-[320px] w-full items-center justify-center sm:max-h-[460px]">
              <div
                className="optical-photo-frame h-full max-h-[320px] w-auto max-w-[240px] sm:max-h-[460px] sm:max-w-[340px]"
                style={{
                  aspectRatio: `${template.format.widthPx} / ${template.format.heightPx}`,
                }}
              >
                {compositePreviewUrl ? (
                  <img
                    src={compositePreviewUrl}
                    alt={`Hasil foto ${guestName || shortCode}`}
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

            <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2">
              <EditorialButton
                intent="primary"
                size="md"
                disabled={!compositePrintBlob && !compositeSocialBlob}
                leftIcon={<DownloadSimple size={18} weight="regular" />}
                onClick={handleDirectDownload}
                className="w-full"
              >
                {t('delivery.downloadPhoto')}
              </EditorialButton>

              {onOpenKeepsake && (
                <EditorialButton
                  intent="secondary"
                  size="md"
                  leftIcon={<Eye size={18} weight="regular" className="text-brass" />}
                  onClick={() => {
                    soundEngine.playTap();
                    onOpenKeepsake(shortCode);
                  }}
                  className="w-full"
                >
                  {t('delivery.openKeepsake')}
                </EditorialButton>
              )}
            </div>

            <div className="flex w-full items-center justify-between rounded-[10px] border border-hairline bg-subtle px-4 py-3">
              <span className="font-sans text-xs font-medium text-ink sm:text-sm">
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

          {/* Right: Voice Note Recorder + Unified Object Storage Upload + QR / Print */}
          <div className="flex flex-col gap-4 lg:col-span-6">
            <VoiceNoteRecorderCard
              guestName={guestName}
              voiceNoteUrl={voiceNoteUrl}
              syncStatus={cloudSyncStatus}
              syncError={cloudSyncError}
              onRecordingChange={setIsRecordingVoice}
              onRecorded={(payload) => setVoiceNote(payload)}
              onUploadCombined={() => {
                void runCombinedSync();
              }}
            />

            <PrintSharePanel
              sessionId={sessionId}
              shortCode={shortCode}
              format={template.format.printDuplicateTo4R ? '2x6_CUT' : '4R'}
              printBlob={compositePrintBlob}
              copies={printCopies}
              onCopiesChange={setPrintCopies}
              publicShareUrl={shareUrl}
            />
          </div>
        </div>
      </div>
    </KioskAtelierShell>
  );
}
