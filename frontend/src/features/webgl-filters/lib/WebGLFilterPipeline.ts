import { FULLSCREEN_QUAD_VERT } from '#shared/fx/shaders/fullscreenQuad.vert.ts';
import { computeCoverCropRect } from '#shared/lib/index.ts';
import type { BeautyPreset } from '../model/beautyPresets.ts';
import type { FilterUniforms } from '../model/filterPreset.schema.ts';
import { PHOTO_FILTER_FRAG } from '../shaders/photoFilter.frag.ts';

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

const UNIFORM_NAMES = [
  'uTexelSize',
  'uUvScale',
  'uUvOffset',
  'uMirror',
  'uTime',
  'uBeautyStrength',
  'uSkinBrighten',
  'uAntiShine',
  'uDetailClarity',
  'uExposure',
  'uContrast',
  'uSaturation',
  'uVibrance',
  'uWarmth',
  'uHighlightsRollOff',
  'uShadowsLift',
  'uRedLiftBw',
  'uGrain',
  'uBloom',
  'uSepia',
  'uDuotone',
  'uHalftone',
  'uLightLeak',
  'uVignette',
] as const;

export interface RenderBeautyParams {
  preset: BeautyPreset;
  multiplier: number;
}

/**
 * Pooled single-context WebGL2 real-time camera filter & pro beauty renderer.
 * Outputs frames locked 1:1 to the selected template photo slot aspect ratio.
 */
export class WebGLFilterPipeline {
  private gl: WebGL2RenderingContext | null = null;
  private program: WebGLProgram | null = null;
  private texture: WebGLTexture | null = null;
  private uniformLocations = new Map<string, WebGLUniformLocation | null>();
  private canvas: HTMLCanvasElement;
  private contextLost = false;
  private readonly handleLost: (e: Event) => void;
  private readonly handleRestored: () => void;

  constructor(canvas: HTMLCanvasElement, onFallback?: () => void) {
    this.canvas = canvas;
    this.handleLost = (e: Event) => {
      e.preventDefault();
      this.contextLost = true;
      onFallback?.();
    };
    this.handleRestored = () => {
      this.contextLost = false;
      this.init();
    };

    canvas.addEventListener('webglcontextlost', this.handleLost);
    canvas.addEventListener('webglcontextrestored', this.handleRestored);
    this.init();
  }

  private init(): boolean {
    try {
      this.gl = this.canvas.getContext('webgl2', {
        alpha: false,
        antialias: false,
        preserveDrawingBuffer: true,
      });
    } catch {
      this.gl = null;
    }
    const gl = this.gl;
    if (!gl) return false;

    const vert = compileShader(gl, gl.VERTEX_SHADER, FULLSCREEN_QUAD_VERT);
    const frag = compileShader(gl, gl.FRAGMENT_SHADER, PHOTO_FILTER_FRAG);
    if (!vert || !frag) return false;

    const program = gl.createProgram();
    if (!program) return false;
    gl.attachShader(program, vert);
    gl.attachShader(program, frag);
    gl.linkProgram(program);
    gl.deleteShader(vert);
    gl.deleteShader(frag);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return false;
    }

    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    this.uniformLocations.clear();
    for (const name of UNIFORM_NAMES) {
      this.uniformLocations.set(name, gl.getUniformLocation(program, name));
    }

    this.program = program;
    this.texture = texture;
    return true;
  }

  isReady(): boolean {
    return !this.contextLost && this.gl !== null && this.program !== null && this.texture !== null;
  }

  renderFrame(
    source: HTMLVideoElement | HTMLCanvasElement,
    uniforms: FilterUniforms,
    beauty: RenderBeautyParams,
    mirror: boolean,
    timeSec: number,
    targetAspectRatio?: number,
  ): boolean {
    if (!this.isReady() || !this.gl || !this.program || !this.texture) {
      return false;
    }
    const gl = this.gl;
    const srcW = source instanceof HTMLVideoElement ? source.videoWidth : source.width;
    const srcH = source instanceof HTMLVideoElement ? source.videoHeight : source.height;
    if (srcW <= 0 || srcH <= 0) return false;

    const crop =
      targetAspectRatio && targetAspectRatio > 0
        ? computeCoverCropRect(srcW, srcH, targetAspectRatio, 1)
        : { x: 0, y: 0, width: srcW, height: srcH };

    const outW = Math.max(2, Math.round(crop.width));
    const outH = Math.max(2, Math.round(crop.height));

    if (this.canvas.width !== outW || this.canvas.height !== outH) {
      this.canvas.width = outW;
      this.canvas.height = outH;
    }

    gl.viewport(0, 0, outW, outH);
    gl.bindTexture(gl.TEXTURE_2D, this.texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);

    // biome-ignore lint/correctness/useHookAtTopLevel: WebGL2RenderingContext.useProgram is not a React hook
    gl.useProgram(this.program);

    const set1f = (name: string, val: number) => {
      const loc = this.uniformLocations.get(name);
      if (loc !== null && loc !== undefined) gl.uniform1f(loc, val);
    };
    const set2f = (name: string, x: number, y: number) => {
      const loc = this.uniformLocations.get(name);
      if (loc !== null && loc !== undefined) gl.uniform2f(loc, x, y);
    };

    set2f('uTexelSize', 1 / srcW, 1 / srcH);
    set2f('uUvScale', crop.width / srcW, crop.height / srcH);
    set2f('uUvOffset', crop.x / srcW, crop.y / srcH);
    set1f('uMirror', mirror ? 1 : 0);
    set1f('uTime', timeSec);

    const mult = beauty.multiplier;
    set1f('uBeautyStrength', Math.min(0.85, beauty.preset.strength * mult));
    set1f('uSkinBrighten', Math.min(0.14, beauty.preset.skinBrighten * mult));
    set1f('uAntiShine', Math.min(0.6, beauty.preset.antiShine * mult));
    set1f('uDetailClarity', beauty.preset.detailClarity);

    set1f('uExposure', uniforms.exposure);
    set1f('uContrast', uniforms.contrast);
    set1f('uSaturation', uniforms.saturation);
    set1f('uVibrance', uniforms.vibrance);
    set1f('uWarmth', uniforms.warmth);
    set1f('uHighlightsRollOff', uniforms.highlightsRollOff);
    set1f('uShadowsLift', uniforms.shadowsLift);
    set1f('uRedLiftBw', uniforms.redLiftBw);
    set1f('uGrain', uniforms.grain);
    set1f('uBloom', uniforms.bloom);
    set1f('uSepia', uniforms.sepia);
    set1f('uDuotone', uniforms.duotone);
    set1f('uHalftone', uniforms.halftone);
    set1f('uLightLeak', uniforms.lightLeak);
    set1f('uVignette', uniforms.vignette);

    gl.drawArrays(gl.TRIANGLES, 0, 3);
    return true;
  }

  dispose(): void {
    this.canvas.removeEventListener('webglcontextlost', this.handleLost);
    this.canvas.removeEventListener('webglcontextrestored', this.handleRestored);
    this.uniformLocations.clear();
    if (this.gl) {
      if (this.texture) this.gl.deleteTexture(this.texture);
      if (this.program) this.gl.deleteProgram(this.program);
    }
    this.gl = null;
    this.program = null;
    this.texture = null;
  }
}
