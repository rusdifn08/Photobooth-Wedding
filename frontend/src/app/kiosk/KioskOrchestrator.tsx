import { useMachine } from '@xstate/react';
import { lazy, Suspense, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getTemplatesByMode } from '#entities/photobooth-template/index.ts';
import { useWeddingEventStore } from '#entities/wedding-event/index.ts';
import { usePrintBridgeStore } from '#features/print-dispatcher/index.ts';
import {
  sessionMachine,
  useIdleReset,
  useSessionEditorStore,
} from '#features/session-fsm/index.ts';
import { AttractPage } from '#pages/attract/index.ts';
import { CaptureBoothPage } from '#pages/capture-booth/index.ts';
import { DeliveryHubPage } from '#pages/delivery-hub/index.ts';
import { ModeSelectPage } from '#pages/mode-select/index.ts';
import { RenderingOverlayPage } from '#pages/rendering/index.ts';
import { SlotReviewPage } from '#pages/slot-review/index.ts';
import { TemplateGalleryPage } from '#pages/template-gallery/index.ts';
import { ThankYouPage } from '#pages/thank-you/index.ts';
import { IDLE_TIMEOUTS_MS } from '#shared/config/index.ts';
import { generateSessionId, generateShortCode } from '#shared/lib/index.ts';
import { IdleCountdownModal, ProgressRing, TouchPinModal } from '#shared/ui/index.ts';

const LazyCreativeStudioPage = lazy(() =>
  import('#pages/creative-studio/index.ts').then((m) => ({ default: m.CreativeStudioPage })),
);

export interface KioskOrchestratorProps {
  onOpenAdmin?: () => void;
}

export function KioskOrchestrator({ onOpenAdmin }: KioskOrchestratorProps) {
  const { t } = useTranslation();
  const [snapshot, send] = useMachine(sessionMachine);
  const config = useWeddingEventStore((s) => s.config);
  const verifyPin = useWeddingEventStore((s) => s.verifyPin);
  const editor = useSessionEditorStore();
  const activePrintJob = usePrintBridgeStore((s) => s.activeJob);

  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [pinAttempts, setPinAttempts] = useState(0);
  const [pinError, setPinError] = useState<string | null>(null);
  const [lockedSeconds, setLockedSeconds] = useState(0);

  useEffect(() => {
    if (lockedSeconds <= 0) return;
    const id = window.setInterval(() => {
      setLockedSeconds((s) => Math.max(0, s - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [lockedSeconds]);

  const currentState = String(snapshot.value);
  const isPrinting =
    activePrintJob?.status === 'SPOOLING' ||
    activePrintJob?.status === 'PRINTING' ||
    activePrintJob?.status === 'CUTTING';

  const idleEnabled =
    currentState !== 'ATTRACT_IDLE' &&
    currentState !== 'RENDERING_300DPI' &&
    currentState !== 'THANK_YOU_CLEANUP';

  const idleTimeoutMs =
    currentState === 'MODE_SELECT' || currentState === 'TEMPLATE_SELECT'
      ? IDLE_TIMEOUTS_MS.selectPhase
      : currentState === 'DELIVERY_HUB'
        ? IDLE_TIMEOUTS_MS.deliveryPhase
        : IDLE_TIMEOUTS_MS.studioPhase;

  const idle = useIdleReset({
    enabled: idleEnabled,
    paused: isPrinting || pinModalOpen,
    timeoutMs: idleTimeoutMs,
    warningMs: IDLE_TIMEOUTS_MS.studioWarning,
    onTimeout: () => send({ type: 'IDLE_TIMEOUT' }),
  });

  const handleStartSession = () => {
    const sid = generateSessionId();
    const code = generateShortCode(config.shortCodePrefix, 4);
    editor.initSession(sid, code);
    send({ type: 'START_SESSION', sessionId: sid, shortCode: code });
  };

  const handlePinSubmit = (pin: string) => {
    if (verifyPin(pin)) {
      setPinAttempts(0);
      setPinError(null);
      setPinModalOpen(false);
      onOpenAdmin?.();
      return;
    }
    const nextAttempts = pinAttempts + 1;
    setPinAttempts(nextAttempts);
    if (nextAttempts >= 5) {
      setLockedSeconds(30);
      setPinAttempts(0);
      setPinError(t('admin.pinLocked', { sec: 30 }));
    } else {
      setPinError(t('admin.wrongPin'));
    }
  };

  const openSecretPin = () => {
    setPinError(null);
    setPinModalOpen(true);
  };

  return (
    <>
      {currentState === 'ATTRACT_IDLE' && (
        <AttractPage onStart={handleStartSession} onSecretAdminTap={openSecretPin} />
      )}

      {currentState === 'MODE_SELECT' && (
        <ModeSelectPage
          onBack={() => send({ type: 'BACK' })}
          onSecretAdminTap={openSecretPin}
          onSelectMode={(mode) => {
            editor.setMode(mode);
            const firstMatch = getTemplatesByMode(mode).find(
              (tpl) => !config.disabledTemplateIds.includes(tpl.id),
            );
            if (firstMatch) {
              editor.setTemplateId(firstMatch.id, firstMatch.defaults.filterId);
            }
            send({ type: 'SELECT_MODE', mode });
          }}
        />
      )}

      {currentState === 'TEMPLATE_SELECT' && (
        <TemplateGalleryPage
          mode={snapshot.context.mode}
          selectedTemplateId={editor.templateId}
          onSelectTemplate={(id) => editor.setTemplateId(id)}
          onConfirm={(tpl) => {
            editor.setTemplateId(tpl.id, tpl.defaults.filterId);
            send({
              type: 'CONFIRM_TEMPLATE',
              templateId: tpl.id,
              totalSlots: tpl.layers.photoSlots.length,
            });
          }}
          onBack={() => send({ type: 'BACK' })}
          onSecretAdminTap={openSecretPin}
        />
      )}

      {(currentState === 'CAMERA_PREPARE' ||
        currentState === 'CAPTURE_LOOP' ||
        currentState === 'RETAKE_SINGLE_SLOT') && (
        <CaptureBoothPage
          mode={snapshot.context.mode}
          totalSlots={snapshot.context.totalSlots}
          retakeSlotIndex={snapshot.context.retakeSlotIndex}
          autoLooping={currentState === 'CAPTURE_LOOP'}
          onBeginCapture={() => send({ type: 'BEGIN_CAPTURE' })}
          onSlotCaptured={() => send({ type: 'SLOT_CAPTURED' })}
          onRetakeComplete={() => send({ type: 'RETAKE_DONE' })}
          onBack={() => send({ type: 'BACK' })}
        />
      )}

      {currentState === 'SLOT_REVIEW' && (
        <SlotReviewPage
          totalSlots={snapshot.context.totalSlots}
          onRetakeSlot={(slotIndex) => send({ type: 'RETAKE_SLOT', slotIndex })}
          onEnterStudio={() => send({ type: 'ENTER_STUDIO' })}
          onFastTrack={() => send({ type: 'FAST_TRACK_DELIVERY' })}
          onBack={() => send({ type: 'BACK' })}
        />
      )}

      {currentState === 'CREATIVE_STUDIO' && (
        <Suspense
          fallback={
            <div className="flex min-h-screen items-center justify-center bg-canvas">
              <ProgressRing
                size={64}
                progress={0.65}
                indicatorClassName="stroke-brass animate-spin"
              />
            </div>
          }
        >
          <LazyCreativeStudioPage
            onFinalize={() => send({ type: 'FINALIZE_STUDIO' })}
            onBack={() => send({ type: 'BACK' })}
          />
        </Suspense>
      )}

      {currentState === 'RENDERING_300DPI' && (
        <RenderingOverlayPage
          onComplete={() => send({ type: 'RENDER_COMPLETE' })}
          onFailed={(msg) => send({ type: 'RENDER_FAILED', errorMessage: msg })}
        />
      )}

      {currentState === 'DELIVERY_HUB' && (
        <DeliveryHubPage onFinish={() => send({ type: 'FINISH_SESSION' })} />
      )}

      {currentState === 'THANK_YOU_CLEANUP' && (
        <ThankYouPage onComplete={() => send({ type: 'RESET' })} />
      )}

      <IdleCountdownModal
        open={idle.isWarningOpen}
        secondsRemaining={idle.secondsRemaining}
        totalSeconds={idle.totalWarningSeconds}
        heading={t('idle.heading')}
        countdownLabel={t('idle.countdown', { sec: idle.secondsRemaining })}
        ctaLabel={t('idle.cta')}
        onStayActive={idle.stayActive}
      />

      <TouchPinModal
        open={pinModalOpen}
        onOpenChange={setPinModalOpen}
        title={t('admin.pinPrompt')}
        errorMessage={pinError}
        lockedSeconds={lockedSeconds}
        onSubmit={handlePinSubmit}
      />
    </>
  );
}
