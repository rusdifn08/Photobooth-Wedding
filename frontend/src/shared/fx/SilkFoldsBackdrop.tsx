import { useEffect, useRef, useState } from 'react';
import type { ThemeMode } from '#shared/design-system/index.ts';
import type { GpuQualityTier } from '#shared/lib/index.ts';
import { cn } from '#shared/lib/index.ts';
import { FULLSCREEN_QUAD_VERT } from './shaders/fullscreenQuad.vert.ts';
import { SILK_FOLDS_FRAG } from './shaders/silkFolds.frag.ts';

export interface SilkFoldsBackdropProps {
  theme: ThemeMode;
  qualityTier?: GpuQualityTier;
  speed?: number;
  foldScale?: number;
  className?: string;
}

function hexToVec3(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  return [
    Number.parseInt(clean.slice(0, 2), 16) / 255,
    Number.parseInt(clean.slice(2, 4), 16) / 255,
    Number.parseInt(clean.slice(4, 6), 16) / 255,
  ];
}

function compileShader(
  gl: WebGL2RenderingContext,
  type: number,
  source: string,
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

/**
 * FX-02 SilkFoldsBackdrop — WebGL2 ambient champagne silk folds.
 * Gracefully degrades to a static CSS silk gradient under reduced motion or context loss.
 */
export function SilkFoldsBackdrop({
  theme,
  qualityTier = 'high-craft',
  speed = 0.12,
  foldScale = 2.4,
  className,
}: SilkFoldsBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [fallbackMode, setFallbackMode] = useState(qualityTier === 'safe-reduced');

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (qualityTier === 'safe-reduced' || prefersReduced) {
      setFallbackMode(true);
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    let gl: WebGL2RenderingContext | null = null;
    try {
      gl = canvas.getContext('webgl2', {
        alpha: false,
        antialias: false,
        powerPreference: 'low-power',
      });
    } catch {
      gl = null;
    }
    if (!gl) {
      setFallbackMode(true);
      return;
    }

    const vert = compileShader(gl, gl.VERTEX_SHADER, FULLSCREEN_QUAD_VERT);
    const frag = compileShader(gl, gl.FRAGMENT_SHADER, SILK_FOLDS_FRAG);
    if (!vert || !frag) {
      setFallbackMode(true);
      return;
    }

    const program = gl.createProgram();
    if (!program) {
      setFallbackMode(true);
      return;
    }
    gl.attachShader(program, vert);
    gl.attachShader(program, frag);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      setFallbackMode(true);
      return;
    }

    setFallbackMode(false);
    const glCtx = gl;
    const uTime = glCtx.getUniformLocation(program, 'uTime');
    const uResolution = glCtx.getUniformLocation(program, 'uResolution');
    const uBaseColor = glCtx.getUniformLocation(program, 'uBaseColor');
    const uHighlightColor = glCtx.getUniformLocation(program, 'uHighlightColor');
    const uSpeed = glCtx.getUniformLocation(program, 'uSpeed');
    const uFoldScale = glCtx.getUniformLocation(program, 'uFoldScale');

    const base = theme === 'ivory-atelier' ? hexToVec3('#FAF7F2') : hexToVec3('#12110F');
    const highlight = theme === 'ivory-atelier' ? hexToVec3('#D4B47A') : hexToVec3('#D4B47A');
    const scaleFactor = qualityTier === 'balanced' ? 0.75 : 1.0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5) * scaleFactor;
      const w = Math.max(1, Math.floor(canvas.clientWidth * dpr));
      const h = Math.max(1, Math.floor(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      glCtx.viewport(0, 0, w, h);
    };

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setFallbackMode(true);
    };

    canvas.addEventListener('webglcontextlost', handleContextLost);
    resize();

    let rafId = 0;
    const startMs = performance.now();
    const render = (now: number) => {
      resize();
      // biome-ignore lint/correctness/useHookAtTopLevel: WebGL2RenderingContext.useProgram is not a React hook
      glCtx.useProgram(program);
      glCtx.uniform1f(uTime, (now - startMs) * 0.001);
      glCtx.uniform2f(uResolution, canvas.width, canvas.height);
      glCtx.uniform3f(uBaseColor, base[0], base[1], base[2]);
      glCtx.uniform3f(uHighlightColor, highlight[0], highlight[1], highlight[2]);
      glCtx.uniform1f(uSpeed, speed);
      glCtx.uniform1f(uFoldScale, foldScale);
      glCtx.drawArrays(glCtx.TRIANGLES, 0, 3);
      rafId = requestAnimationFrame(render);
    };
    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      glCtx.deleteProgram(program);
      glCtx.deleteShader(vert);
      glCtx.deleteShader(frag);
    };
  }, [theme, qualityTier, speed, foldScale]);

  return (
    <div
      aria-hidden="true"
      className={cn('pointer-events-none fixed inset-0 z-0 overflow-hidden', className)}
      style={{
        backgroundImage:
          theme === 'ivory-atelier'
            ? 'radial-gradient(ellipse 80% 60% at 25% 20%, rgba(212,180,122,0.16), transparent 65%), radial-gradient(ellipse 75% 60% at 80% 80%, rgba(229,220,203,0.45), transparent 65%)'
            : 'radial-gradient(ellipse 80% 60% at 20% 25%, rgba(212,180,122,0.11), transparent 65%), radial-gradient(ellipse 70% 60% at 82% 75%, rgba(178,142,82,0.08), transparent 65%)',
      }}
    >
      {!fallbackMode && <canvas ref={canvasRef} className="h-full w-full opacity-95" />}
    </div>
  );
}
