import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import {
  captureFrameToBlob,
  mediaStreamManager,
  useCameraStore,
} from '#features/camera-engine/index.ts';
import {
  type BeautyLevel,
  DEFAULT_BEAUTY_LEVEL,
  getBeautyPreset,
  getFilterById,
  WebGLFilterPipeline,
} from '#features/webgl-filters/index.ts';
import { SpotlightCountdownEdge } from '#shared/fx/index.ts';
import { cn } from '#shared/lib/index.ts';
import { CountdownDigit } from '#shared/ui/index.ts';

export interface LiveCameraStageHandle {
  captureSnapshot: () => Promise<Blob>;
  getStream: () => MediaStream | null;
  getSourceElement: () => HTMLCanvasElement | HTMLVideoElement | null;
}

export interface LiveCameraStageProps {
  filterId: string;
  beautyLevel?: BeautyLevel;
  mirrorPreview?: boolean;
  /** Exact width / height ratio of the active template photo slot (1:1 WYSIWYG framing). */
  targetAspectRatio?: number;
  frameRatioLabel?: string;
  countdownValue?: number | null;
  countdownProgress?: number;
  className?: string;
}

export const LiveCameraStage = forwardRef<LiveCameraStageHandle, LiveCameraStageProps>(
  function LiveCameraStage(
    {
      filterId,
      beautyLevel = DEFAULT_BEAUTY_LEVEL,
      mirrorPreview = true,
      targetAspectRatio,
      frameRatioLabel,
      countdownValue = null,
      countdownProgress = 0,
      className,
    },
    ref,
  ) {
    const videoRef = useRef<HTMLVideoElement | null>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const pipelineRef = useRef<WebGLFilterPipeline | null>(null);
    const [useCssFallback, setUseCssFallback] = useState(false);

    const selectedDeviceId = useCameraStore((s) => s.selectedDeviceId);
    const unmirrorCapture = useCameraStore((s) => s.unmirrorCapture);
    const cameraStatus = useCameraStore((s) => s.status);
    const activeFilter = getFilterById(filterId);
    const activeBeauty = getBeautyPreset(beautyLevel);

    const filterRef = useRef(activeFilter);
    filterRef.current = activeFilter;
    const beautyRef = useRef(activeBeauty);
    beautyRef.current = activeBeauty;
    const mirrorRef = useRef(mirrorPreview);
    mirrorRef.current = mirrorPreview;
    const ratioRef = useRef(targetAspectRatio);
    ratioRef.current = targetAspectRatio;

    useImperativeHandle(ref, () => ({
      captureSnapshot: async () => {
        const pipeline = pipelineRef.current;
        const useWebgl = !useCssFallback && pipeline?.isReady();
        const video = videoRef.current;
        const canvas = canvasRef.current;

        if (useWebgl && pipeline && video && canvas && video.readyState >= 2) {
          const shouldUnmirror = unmirrorCapture && mirrorRef.current;
          if (shouldUnmirror) {
            pipeline.renderFrame(
              video,
              filterRef.current.uniforms,
              {
                preset: beautyRef.current,
                multiplier: filterRef.current.beautyMultiplier,
              },
              false,
              performance.now() * 0.001,
              ratioRef.current,
            );
          }
          try {
            const blob = await captureFrameToBlob(canvas, {
              quality: 0.95,
            });
            if (shouldUnmirror) {
              pipeline.renderFrame(
                video,
                filterRef.current.uniforms,
                {
                  preset: beautyRef.current,
                  multiplier: filterRef.current.beautyMultiplier,
                },
                true,
                performance.now() * 0.001,
                ratioRef.current,
              );
            }
            return blob;
          } catch {
            return new Blob(['studio-frame'], { type: 'image/jpeg' });
          }
        }

        const source = useWebgl ? canvas : video;
        if (!source) {
          return new Blob(['studio-frame'], { type: 'image/jpeg' });
        }
        try {
          return await captureFrameToBlob(source, {
            unmirror: !useWebgl && unmirrorCapture && mirrorRef.current,
            cssFilter: useWebgl ? undefined : filterRef.current.cssFilterFallback,
            targetAspectRatio: ratioRef.current,
            quality: 0.95,
          });
        } catch {
          return new Blob(['studio-frame'], { type: 'image/jpeg' });
        }
      },
      getStream: () => mediaStreamManager.getActiveStream(),
      getSourceElement: () =>
        !useCssFallback && pipelineRef.current?.isReady() ? canvasRef.current : videoRef.current,
    }));

    useEffect(() => {
      let disposed = false;
      let rafId = 0;

      const start = async () => {
        const { stream } = await mediaStreamManager.acquireStream(selectedDeviceId);
        if (disposed) return;

        const video = videoRef.current;
        if (video) {
          video.srcObject = stream;
          await video.play?.().catch(() => undefined);
        }

        const canvas = canvasRef.current;
        if (canvas) {
          const pipeline = new WebGLFilterPipeline(canvas, () => setUseCssFallback(true));
          if (!pipeline.isReady()) {
            setUseCssFallback(true);
            pipeline.dispose();
          } else {
            pipelineRef.current = pipeline;
            const startedAt = performance.now();
            const loop = (now: number) => {
              if (disposed) return;
              if (videoRef.current && videoRef.current.readyState >= 2) {
                pipeline.renderFrame(
                  videoRef.current,
                  filterRef.current.uniforms,
                  {
                    preset: beautyRef.current,
                    multiplier: filterRef.current.beautyMultiplier,
                  },
                  mirrorRef.current,
                  (now - startedAt) * 0.001,
                  ratioRef.current,
                );
              }
              rafId = requestAnimationFrame(loop);
            };
            rafId = requestAnimationFrame(loop);
          }
        }
      };

      void start();

      return () => {
        disposed = true;
        cancelAnimationFrame(rafId);
        pipelineRef.current?.dispose();
        pipelineRef.current = null;
        mediaStreamManager.stop();
      };
    }, [selectedDeviceId]);

    const ratio = targetAspectRatio && targetAspectRatio > 0 ? targetAspectRatio : 4 / 3;

    return (
      <div
        className={cn(
          'flex h-full w-full items-center justify-center px-2 py-1 sm:px-4',
          className,
        )}
      >
        <div
          className="relative w-full overflow-hidden rounded-[12px] border border-[#D4B47A]/40 bg-[#11100E] shadow-[0_16px_48px_rgba(0,0,0,0.45)]"
          style={{
            aspectRatio: String(ratio),
            maxWidth: `min(100%, calc(48dvh * ${ratio}), 760px)`,
          }}
        >
          <SpotlightCountdownEdge
            active={countdownValue !== null && countdownValue > 0}
            pulseKey={countdownValue ?? 0}
          />

          {/* Video element stays active for WebGL upload or CSS fallback */}
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            style={{
              filter: useCssFallback ? activeFilter.cssFilterFallback : undefined,
              transform: mirrorPreview ? 'scaleX(-1)' : undefined,
            }}
            className={cn(
              'h-full w-full object-cover',
              !useCssFallback && 'pointer-events-none absolute inset-0 opacity-0',
            )}
          />

          {!useCssFallback && <canvas ref={canvasRef} className="h-full w-full object-cover" />}

          {/* Leica-style optical viewfinder corner brackets */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-3 sm:inset-5">
            <span className="absolute top-0 left-0 h-4 w-4 border-t-2 border-l-2 border-[#FDFBF7]/55 sm:h-7 sm:w-7" />
            <span className="absolute top-0 right-0 h-4 w-4 border-t-2 border-r-2 border-[#FDFBF7]/55 sm:h-7 sm:w-7" />
            <span className="absolute bottom-0 left-0 h-4 w-4 border-b-2 border-l-2 border-[#FDFBF7]/55 sm:h-7 sm:w-7" />
            <span className="absolute right-0 bottom-0 h-4 w-4 border-r-2 border-b-2 border-[#FDFBF7]/55 sm:h-7 sm:w-7" />
          </div>

          {/* Center Countdown */}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <CountdownDigit value={countdownValue} progress={countdownProgress} />
          </div>

          {/* Top-left camera status pill */}
          {cameraStatus === 'demo-studio' && (
            <span className="pointer-events-none absolute top-2.5 left-2.5 rounded-full border border-[#D4B47A]/40 bg-[#12110F]/75 px-2.5 py-0.5 font-mono text-[9px] tracking-[0.14em] text-[#E4CCA0] uppercase sm:top-3.5 sm:left-3.5 sm:px-3 sm:py-1 sm:text-[10px]">
              Demo Studio Feed
            </span>
          )}

          {/* Top-right exact frame ratio indicator */}
          {frameRatioLabel && (
            <span className="pointer-events-none absolute top-2.5 right-2.5 rounded-full border border-[#F6F1E7]/25 bg-[#12110F]/75 px-2.5 py-0.5 font-mono text-[9px] tracking-[0.12em] text-[#FDFBF7] uppercase sm:top-3.5 sm:right-3.5 sm:px-3 sm:py-1 sm:text-[10px]">
              {frameRatioLabel}
            </span>
          )}
        </div>
      </div>
    );
  },
);
