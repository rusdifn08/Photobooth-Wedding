import { ArrowLeft, Check } from '@phosphor-icons/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getTemplateById } from '#entities/photobooth-template/index.ts';
import { captureAndEncodeBoomerang } from '#features/boomerang-recorder/index.ts';
import {
  attachRemoteClickerListener,
  CameraControlsBar,
  useCameraStore,
} from '#features/camera-engine/index.ts';
import { useSessionEditorStore } from '#features/session-fsm/index.ts';
import { replaceSlotAssetInDb } from '#features/slot-retake/index.ts';
import { startVideoGreetingRecording } from '#features/video-greeting/index.ts';
import { FilterCarousel, PortraitPolishPill } from '#features/webgl-filters/index.ts';
import type { CaptureMode } from '#shared/contracts/index.ts';
import { cn, soundEngine } from '#shared/lib/index.ts';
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

function formatSlotRatioLabel(width: number, height: number): string {
  const ratio = width / Math.max(1, height);
  if (Math.abs(ratio - 16 / 10) < 0.08) return '16:10';
  if (Math.abs(ratio - 3 / 2) < 0.08) return '3:2';
  if (Math.abs(ratio - 4 / 3) < 0.08) return '4:3';
  if (Math.abs(ratio - 5 / 4) < 0.08) return '5:4';
  if (Math.abs(ratio - 16 / 9) < 0.08) return '16:9';
  return `${ratio.toFixed(2)}:1`;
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
  const skipCountdownRef = useRef(false);

  const sessionId = useSessionEditorStore((s) => s.sessionId) ?? 'ephemeral';
  const templateId = useSessionEditorStore((s) => s.templateId);
  const filterId = useSessionEditorStore((s) => s.filterId);
  const beautyLevel = useSessionEditorStore((s) => s.beautyLevel);
  const timerSeconds = useSessionEditorStore((s) => s.timerSeconds);
  const capturedSlots = useSessionEditorStore((s) => s.capturedSlots);
  const setFilterId = useSessionEditorStore((s) => s.setFilterId);
  const setBeautyLevel = useSessionEditorStore((s) => s.setBeautyLevel);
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

  const activeTemplate = getTemplateById(templateId);
  const capturedCount = Object.keys(capturedSlots).length;
  const activeSlotIndex =
    retakeSlotIndex !== null
      ? retakeSlotIndex
      : Math.min(Math.max(0, totalSlots - 1), currentPoseNumber - 1);
  const activeSlot =
    activeTemplate.layers.photoSlots[activeSlotIndex] ?? activeTemplate.layers.photoSlots[0];
  const slotAspectRatio = activeSlot.width / Math.max(1, activeSlot.height);
  const frameRatioLabel = `${t('camera.ratioBadge')} ${formatSlotRatioLabel(activeSlot.width, activeSlot.height)}`;

  const runCountdown = useCallback(async (seconds: number) => {
    if (seconds <= 0) return;
    skipCountdownRef.current = false;
    setShutterState('counting');
    for (let s = seconds; s >= 1; s -= 1) {
      if (skipCountdownRef.current) break;
      setCountdownValue(s);
      setCountdownProgress(s / seconds);
      soundEngine.playCountdownBeep(Math.min(s, 3) as 3 | 2 | 1);
      for (let tick = 0; tick < 9; tick += 1) {
        if (skipCountdownRef.current) break;
        await new Promise((r) => window.setTimeout(r, 100));
      }
    }
    skipCountdownRef.current = false;
    setCountdownValue(null);
    setCountdownProgress(0);
  }, []);

  const snapOneSlot = useCallback(
    async (slotIndex: number) => {
      setShutterState('capturing');
      soundEngine.playShutterClick();
      setFlashKey((k) => k + 1);
      const blob =
        (await stageRef.current?.captureSnapshot()) ?? new Blob(['frame'], { type: 'image/jpeg' });
      setSlotPhoto(slotIndex, blob);
      void replaceSlotAssetInDb(sessionId, slotIndex, blob);
      await new Promise((r) => window.setTimeout(r, 380));
    },
    [sessionId, setSlotPhoto],
  );

  const handleShutterPress = useCallback(async () => {
    // Instant override: tapping shutter during countdown snaps right away!
    if (runningRef.current && shutterState === 'counting') {
      skipCountdownRef.current = true;
      return;
    }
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

      // --- Path A: ZERO-TIMER INSTANT MANUAL SHUTTER (1 tap = 1 immediate snap, wait calmly) ---
      if (timerSeconds === 0) {
        const nextIndex = Math.min(totalSlots - 1, Math.max(0, currentPoseNumber - 1));
        if (!autoLooping) {
          onBeginCapture();
        }
        await snapOneSlot(nextIndex);
        onSlotCaptured();
        if (nextIndex + 1 < totalSlots) {
          setCurrentPoseNumber(nextIndex + 2);
        }
        return;
      }

      // --- Path B: TIMED AUTO-LOOP (3s / 5s) ---
      const startIndex = autoLooping ? Math.min(totalSlots - 1, capturedCount) : 0;
      if (!autoLooping) {
        onBeginCapture();
      }
      for (let i = startIndex; i < totalSlots; i += 1) {
        setCurrentPoseNumber(i + 1);
        await runCountdown(i === startIndex ? timerSeconds : Math.min(3, timerSeconds));
        await snapOneSlot(i);
        onSlotCaptured();
      }
    } finally {
      runningRef.current = false;
      setShutterState('idle');
    }
  }, [
    autoLooping,
    capturedCount,
    currentPoseNumber,
    mode,
    onBeginCapture,
    onRetakeComplete,
    onSlotCaptured,
    retakeSlotIndex,
    runCountdown,
    setBoomerangBlob,
    setVideoBlob,
    shutterState,
    snapOneSlot,
    timerSeconds,
    totalSlots,
  ]);

  // Wireless Bluetooth / USB remote clicker support (Space / Enter / VolumeUp / PageDown)
  useEffect(() => {
    return attachRemoteClickerListener(() => {
      void handleShutterPress();
    });
  }, [handleShutterPress]);

  // Auto-trigger immediately when entering RETAKE_SINGLE_SLOT
  // biome-ignore lint/correctness/useExhaustiveDependencies: fire once per retake slot index change
  useEffect(() => {
    if (retakeSlotIndex !== null) {
      setCurrentPoseNumber(retakeSlotIndex + 1);
      if (timerSeconds > 0) {
        void handleShutterPress();
      }
    }
  }, [retakeSlotIndex]);

  const cueText =
    retakeSlotIndex !== null
      ? t('capture.retakeCue', { slot: retakeSlotIndex + 1 })
      : mode === 'video_greeting' && videoSeconds > 0
        ? `${t('capture.recording')} ${videoSeconds}s`
        : shutterState === 'counting'
          ? t('capture.overrideHint')
          : timerSeconds === 0
            ? t('capture.instantCue', { current: currentPoseNumber, total: totalSlots })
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
                className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-[#F6F1E7]/20 bg-[#12110F]/70 px-3 font-sans text-xs font-semibold text-[#F6F1E7] sm:h-11 sm:px-4"
              >
                <ArrowLeft size={16} weight="regular" />
                <span className="hidden sm:inline">{t('common.back')}</span>
              </button>
            )}
          </div>

          <p className="min-w-0 truncate rounded-full border border-[#D4B47A]/35 bg-[#12110F]/75 px-3 py-1.5 font-sans text-[11px] font-semibold tracking-wide text-[#F6F1E7] sm:px-5 sm:py-2 sm:text-sm">
            {cueText}
          </p>

          <span className="shrink-0 rounded-full border border-[#F6F1E7]/18 bg-[#12110F]/70 px-2.5 py-1.5 font-mono text-[10px] text-[#E4CCA0] tabular-nums sm:px-3.5 sm:py-2 sm:text-xs">
            {capturedCount} / {totalSlots}
          </span>
        </div>
      }
      bottomDock={
        <div className="flex flex-col gap-2">
          {/* Compact Pose Pills + Beauty Level Pill */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-1.5">
              {activeTemplate.layers.photoSlots.slice(0, totalSlots).map((slotSpec) => {
                const done = Boolean(capturedSlots[slotSpec.index]);
                const active = slotSpec.index === activeSlotIndex;
                return (
                  <span
                    key={`pose-pill-${slotSpec.index}`}
                    className={cn(
                      'inline-flex h-7 items-center gap-1 rounded-full border px-2.5 font-mono text-[10px] font-medium transition-colors',
                      done
                        ? 'border-[#9BC098]/60 bg-[#9BC098]/18 text-[#CBE3C8]'
                        : active
                          ? 'border-[#D4B47A] bg-[#D4B47A]/20 text-[#F6F1E7]'
                          : 'border-[#F6F1E7]/15 bg-[#12110F]/65 text-[#A89E8E]',
                    )}
                  >
                    {done && <Check size={10} weight="bold" />}
                    <span>P{slotSpec.index + 1}</span>
                  </span>
                );
              })}
            </div>

            <PortraitPolishPill
              value={beautyLevel}
              label={t('camera.beautyLabel')}
              onChange={(next) => {
                soundEngine.playTap();
                setBeautyLevel(next);
              }}
            />
          </div>

          <GlassSurface className="flex flex-col gap-2 p-2.5 sm:gap-2.5 sm:p-3.5">
            <FilterCarousel
              activeFilterId={filterId}
              darkroom
              onSelect={(id) => {
                soundEngine.playTap();
                setFilterId(id);
              }}
            />
            <div className="flex flex-row items-center justify-between gap-2 pt-0.5 sm:gap-4">
              <CameraControlsBar
                timerSeconds={timerSeconds}
                mirrorPreview={mirrorPreview}
                instantLabel={t('camera.instant')}
                onTimerChange={(next) => {
                  soundEngine.playTap();
                  setTimerSeconds(next);
                }}
                onMirrorToggle={() => {
                  soundEngine.playTap();
                  setMirrorPreview(!mirrorPreview);
                }}
              />

              <div className="flex flex-col items-center gap-1">
                <ShutterTrigger
                  state={shutterState}
                  countdownProgress={countdownProgress}
                  ariaLabel={timerSeconds === 0 ? t('camera.instantCta') : t('camera.cta')}
                  onClick={() => {
                    void handleShutterPress();
                  }}
                  className="shrink-0"
                />
                <span className="font-mono text-[9px] tracking-[0.12em] text-[#E4CCA0] uppercase sm:text-[10px]">
                  {shutterState === 'counting'
                    ? t('camera.snapNow')
                    : timerSeconds === 0
                      ? t('camera.instantCta')
                      : `${timerSeconds}d`}
                </span>
              </div>

              <div className="hidden w-36 justify-end sm:flex">
                <span className="text-right font-mono text-[10px] tracking-[0.12em] text-[#C7BFAF] uppercase">
                  {timerSeconds === 0 ? t('camera.remoteHint') : t('camera.hint')}
                </span>
              </div>
            </div>
          </GlassSurface>
        </div>
      }
    >
      <LiveCameraStage
        ref={stageRef}
        filterId={filterId}
        beautyLevel={beautyLevel}
        mirrorPreview={mirrorPreview}
        targetAspectRatio={slotAspectRatio}
        frameRatioLabel={frameRatioLabel}
        countdownValue={countdownValue}
        countdownProgress={countdownProgress}
        className="lg:pt-14 lg:pb-48"
      />
    </FullscreenCaptureShell>
  );
}
