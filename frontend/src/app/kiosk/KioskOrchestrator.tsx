import { useMachine } from '@xstate/react';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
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
import { GuestNamePage } from '#pages/guest-name/index.ts';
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
  onOpenGallery?: () => void;
  onOpenKeepsake?: (shortCode: string) => void;
}

export function KioskOrchestrator({
  onOpenAdmin,
  onOpenGallery,
  onOpenKeepsake,
}: KioskOrchestratorProps) {
  const { t } = useTranslation();
  const [snapshot, send] = useMachine(sessionMachine);
  const config = useWeddingEventStore((s) => s.config);
  const verifyPin = useWeddingEventStore((s) => s.verifyPin);
  const editor = useSessionEditorStore();
  const activePrintJob = usePrintBridgeStore((s) => s.activeJob);
  const qrHandledRef = useRef(false);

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

  const handleStartSession = () => {
    const sid = generateSessionId();
    const code = generateShortCode(config.shortCodePrefix, 4);
    editor.initSession(sid, code);
    send({ type: 'START_SESSION', sessionId: sid, shortCode: code });
  };

  // Auto-advance straight into Guest Name entry when guest lands via Main QR scan (`/?entry=qr`).
  // biome-ignore lint/correctness/useExhaustiveDependencies: run once on initial QR landing
  useEffect(() => {
    if (qrHandledRef.current || typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (params.get('entry') === 'qr') {
      qrHandledRef.current = true;
      params.delete('entry');
      const nextQuery = params.toString();
      const nextUrl = `${window.location.pathname}${nextQuery ? `?${nextQuery}` : ''}${window.location.hash}`;
      window.history.replaceState({}, '', nextUrl);
      handleStartSession();
    }
  }, []);

  const currentState = String(snapshot.value);
  const isPrinting =
    activePrintJob?.status === 'SPOOLING' ||
    activePrintJob?.status === 'PRINTING' ||
    activePrintJob?.status === 'CUTTING';

  const idleEnabled =
    currentState !== 'ATTRACT_IDLE' &&
    currentState !== 'RENDERING_300DPI' &&
    currentState !== 'THANK_YOU_CLEANUP' &&
    currentState !== 'DELIVERY_HUB';

  const idleTimeoutMs =
    currentState === 'GUEST_NAME_INPUT' || currentState === 'TEMPLATE_SELECT'
      ? IDLE_TIMEOUTS_MS.selectPhase
      : IDLE_TIMEOUTS_MS.studioPhase;

  const idle = useIdleReset({
    enabled: idleEnabled,
    paused: isPrinting || pinModalOpen,
    timeoutMs: idleTimeoutMs,
    warningMs: IDLE_TIMEOUTS_MS.studioWarning,
    onTimeout: () => send({ type: 'IDLE_TIMEOUT' }),
  });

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
        <AttractPage
          onStart={handleStartSession}
          onOpenGallery={onOpenGallery}
          onSecretAdminTap={openSecretPin}
        />
      )}

      {currentState === 'GUEST_NAME_INPUT' && (
        <GuestNamePage
          initialName={editor.guestName}
          onSubmitName={(guestName) => {
            editor.setGuestName(guestName);
            send({ type: 'SUBMIT_GUEST_NAME', guestName });
          }}
          onBack={() => send({ type: 'BACK' })}
          onSecretAdminTap={openSecretPin}
        />
      )}

      {currentState === 'TEMPLATE_SELECT' && (
        <TemplateGalleryPage
          mode={snapshot.context.mode}
          guestName={editor.guestName}
          selectedTemplateId={editor.templateId}
          onSelectTemplate={(id) => editor.setTemplateId(id)}
          onConfirm={(tpl) => {
            const derivedMode = tpl.format.type === 'strip_2x6' ? 'strip_2x6' : 'postcard_4r';
            editor.setMode(derivedMode);
            editor.setTemplateId(tpl.id, tpl.defaults.filterId);
            send({
              type: 'CONFIRM_TEMPLATE',
              templateId: tpl.id,
              totalSlots: tpl.layers.photoSlots.length,
              mode: derivedMode,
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
            <div className="flex min-h-dvh items-center justify-center bg-canvas">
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
        <DeliveryHubPage
          onOpenKeepsake={onOpenKeepsake}
          onFinish={() => send({ type: 'FINISH_SESSION' })}
        />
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
