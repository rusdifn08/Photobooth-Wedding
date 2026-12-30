import { ArrowLeft } from '@phosphor-icons/react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { captureAndEncodeBoomerang } from '#features/boomerang-recorder/index.ts';
import { CameraControlsBar, useCameraStore } from '#features/camera-engine/index.ts';
import { useSessionEditorStore } from '#features/session-fsm/index.ts';
import { replaceSlotAssetInDb } from '#features/slot-retake/index.ts';
import { startVideoGreetingRecording } from '#features/video-greeting/index.ts';
import { FilterCarousel } from '#features/webgl-filters/index.ts';
import type { CaptureMode } from '#shared/contracts/index.ts';
import { soundEngine } from '#shared/lib/index.ts';
import {
  FullscreenCaptureShell,
  GlassSurface,
  ShutterTrigger,
  type ShutterTriggerState,
} from '#shared/ui/index.ts';
import { LiveCameraStage, type LiveCameraStageHandle } from '#widgets/live-camera-stage/index.ts';

export interface CaptureBoothPageProps {
  mode: CaptureMode;
  totalSlots: number;
  retakeSlotIndex: number | null;
  autoLooping: boolean;
  onBeginCapture: () => void;
  onSlotCaptured: () => void;
  onRetakeComplete: () => void;
  onBack: () => void;
}

export function CaptureBoothPage({
  mode,
  totalSlots,
  retakeSlotIndex,
  autoLooping,
  onBeginCapture,
  onSlotCaptured,
  onRetakeComplete,
  onBack,
}: CaptureBoothPageProps) {
  const { t } = useTranslation();
  const stageRef = useRef<LiveCameraStageHandle | null>(null);
  const runningRef = useRef(false);

  const sessionId = useSessionEditorStore((s) => s.sessionId) ?? 'ephemeral';
  const filterId = useSessionEditorStore((s) => s.filterId);
  const timerSeconds = useSessionEditorStore((s) => s.timerSeconds);
  const capturedSlots = useSessionEditorStore((s) => s.capturedSlots);
  const setFilterId = useSessionEditorStore((s) => s.setFilterId);
  const setTimerSeconds = useSessionEditorStore((s) => s.setTimerSeconds);
  const setSlotPhoto = useSessionEditorStore((s) => s.setSlotPhoto);
  const setBoomerangBlob = useSessionEditorStore((s) => s.setBoomerangBlob);
  const setVideoBlob = useSessionEditorStore((s) => s.setVideoBlob);

  const mirrorPreview = useCameraStore((s) => s.mirrorPreview);
  const setMirrorPreview = useCameraStore((s) => s.setMirrorPreview);

  const [countdownValue, setCountdownValue] = useState<number | null>(null);
  const [countdownProgress, setCountdownProgress] = useState(0);
  const [flashKey, setFlashKey] = useState(0);
  const [shutterState, setShutterState] = useState<ShutterTriggerState>('idle');
  const [currentPoseNumber, setCurrentPoseNumber] = useState(
    retakeSlotIndex !== null ? retakeSlotIndex + 1 : 1,
  );
  const [videoSeconds, setVideoSeconds] = useState(0);

  const runCountdown = async (seconds: number) => {
    if (seconds <= 0) return;
    setShutterState('counting');
    for (let s = seconds; s >= 1; s -= 1) {
      setCountdownValue(s);
      setCountdownProgress(s / seconds);
      soundEngine.playCountdownBeep(Math.min(s, 3) as 3 | 2 | 1);
      await new Promise((r) => window.setTimeout(r, 900));
    }
    setCountdownValue(null);
    setCountdownProgress(0);
  };

  const snapOneSlot = async (slotIndex: number) => {
    setShutterState('capturing');
    soundEngine.playShutterClick();
    setFlashKey((k) => k + 1);
    const blob =
      (await stageRef.current?.captureSnapshot()) ?? new Blob(['frame'], { type: 'image/jpeg' });
    setSlotPhoto(slotIndex, blob);
    void replaceSlotAssetInDb(sessionId, slotIndex, blob);
    await new Promise((r) => window.setTimeout(r, 420));
  };

  const handleStartSequence = async () => {
    if (runningRef.current) return;
    runningRef.current = true;
    soundEngine.unlock();

    try {
      if (mode === 'boomerang_gif') {
        onBeginCapture();
        await runCountdown(timerSeconds);
        const src = stageRef.current?.getSourceElement();
        if (src) {
          const gifBlob = await captureAndEncodeBoomerang(src);
          setBoomerangBlob(gifBlob);
        }
        onSlotCaptured();
        return;
      }

      if (mode === 'video_greeting') {
        onBeginCapture();
        await runCountdown(Math.min(3, timerSeconds));
        const stream = stageRef.current?.getStream();
        if (stream && typeof MediaRecorder !== 'undefined') {
          setShutterState('capturing');
          const rec = startVideoGreetingRecording(stream, 8, (sec) => setVideoSeconds(sec));
          await new Promise((r) => window.setTimeout(r, 4500));
          const blob = await rec.stop();
          setVideoBlob(blob);
        }
        onSlotCaptured();
        return;
      }

      if (retakeSlotIndex !== null) {
        setCurrentPoseNumber(retakeSlotIndex + 1);
        await runCountdown(timerSeconds);
        await snapOneSlot(retakeSlotIndex);
        onRetakeComplete();
        return;
      }

      onBeginCapture();
      for (let i = 0; i < totalSlots; i += 1) {
        setCurrentPoseNumber(i + 1);
        await runCountdown(i === 0 ? timerSeconds : Math.min(3, timerSeconds || 2));
        await snapOneSlot(i);
        onSlotCaptured();
      }
    } finally {
      runningRef.current = false;
      setShutterState('idle');
    }
  };

  // Auto-trigger countdown immediately when entering RETAKE_SINGLE_SLOT
  // biome-ignore lint/correctness/useExhaustiveDependencies: fire once per retake slot index change
  useEffect(() => {
    if (retakeSlotIndex !== null) {
      void handleStartSequence();
    }
  }, [retakeSlotIndex]);

  const cueText =
    retakeSlotIndex !== null
      ? t('capture.retakeCue', { slot: retakeSlotIndex + 1 })
      : mode === 'video_greeting' && videoSeconds > 0
        ? `${t('capture.recording')} ${videoSeconds}s`
        : autoLooping
          ? t('capture.poseCue', { current: currentPoseNumber, total: totalSlots })
          : t('camera.eyeLineCue');

  return (
    <FullscreenCaptureShell
      flashKey={flashKey}
      topBar={
        <div className="flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            {!autoLooping && retakeSlotIndex === null && (
              <button
                type="button"
                aria-label={t('common.back')}
                onClick={() => {
                  soundEngine.playTap();
                  onBack();
                }}
                className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-[#F6F1E7]/20 bg-[#12110F]/70 px-3 font-sans text-xs font-semibold text-[#F6F1E7] sm:h-12 sm:px-4"
              >
                <ArrowLeft size={16} weight="regular" />
                <span className="hidden sm:inline">{t('common.back')}</span>
              </button>
            )}
          </div>

          <p className="min-w-0 truncate rounded-full border border-[#D4B47A]/35 bg-[#12110F]/75 px-3.5 py-1.5 font-sans text-xs font-semibold tracking-wide text-[#F6F1E7] sm:px-5 sm:py-2 sm:text-sm">
            {cueText}
          </p>

          <span className="shrink-0 rounded-full border border-[#F6F1E7]/18 bg-[#12110F]/70 px-3 py-1.5 font-mono text-[11px] text-[#E4CCA0] tabular-nums sm:px-4 sm:py-2 sm:text-xs">
            {Object.keys(capturedSlots).length} / {totalSlots}
          </span>
        </div>
      }
      bottomDock={
        <GlassSurface className="flex flex-col gap-2.5 p-3 sm:gap-3 sm:p-4">
          <FilterCarousel
            activeFilterId={filterId}
            darkroom
            onSelect={(id) => {
              soundEngine.playTap();
              setFilterId(id);
            }}
          />
          <div className="flex flex-row items-center justify-between gap-2 pt-0.5 sm:gap-4 sm:pt-1">
            <CameraControlsBar
              timerSeconds={timerSeconds}
              mirrorPreview={mirrorPreview}
              onTimerChange={(next) => {
                soundEngine.playTap();
                setTimerSeconds(next);
              }}
              onMirrorToggle={() => {
                soundEngine.playTap();
                setMirrorPreview(!mirrorPreview);
              }}
            />

            <ShutterTrigger
              state={shutterState}
              countdownProgress={countdownProgress}
              ariaLabel={t('camera.cta')}
              onClick={() => {
                void handleStartSequence();
              }}
              className="shrink-0"
            />

            <div className="hidden w-36 justify-end sm:flex">
              <span className="font-mono text-[11px] tracking-[0.14em] text-[#C7BFAF] uppercase">
                {t('camera.hint')}
              </span>
            </div>
          </div>
        </GlassSurface>
      }
    >
      <LiveCameraStage
        ref={stageRef}
        filterId={filterId}
        mirrorPreview={mirrorPreview}
        countdownValue={countdownValue}
        countdownProgress={countdownProgress}
        className="mx-2 my-2 sm:mx-4 lg:my-20"
      />
    </FullscreenCaptureShell>
  );
}
