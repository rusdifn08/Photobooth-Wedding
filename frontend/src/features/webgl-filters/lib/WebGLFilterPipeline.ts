import { FULLSCREEN_QUAD_VERT } from '#shared/fx/shaders/fullscreenQuad.vert.ts';
import type { FilterUniforms } from '../model/filterRegistry.ts';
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

/**
 * Pooled single-context WebGL2 real-time camera filter renderer.
 * Falls back gracefully if WebGL2 is unavailable or context is lost.
 */
export class WebGLFilterPipeline {
  private gl: WebGL2RenderingContext | null = null;
  private program: WebGLProgram | null = null;
  private texture: WebGLTexture | null = null;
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
    mirror: boolean,
    timeSec: number,
  ): boolean {
    if (!this.isReady() || !this.gl || !this.program || !this.texture) {
      return false;
    }
    const gl = this.gl;
    const width = source instanceof HTMLVideoElement ? source.videoWidth : source.width;
    const height = source instanceof HTMLVideoElement ? source.videoHeight : source.height;
    if (width <= 0 || height <= 0) return false;

    if (this.canvas.width !== width || this.canvas.height !== height) {
      this.canvas.width = width;
      this.canvas.height = height;
    }

    gl.viewport(0, 0, width, height);
    gl.bindTexture(gl.TEXTURE_2D, this.texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);

    // biome-ignore lint/correctness/useHookAtTopLevel: WebGL2RenderingContext.useProgram is not a React hook
    gl.useProgram(this.program);
    const set1f = (name: string, val: number) =>
      gl.uniform1f(gl.getUniformLocation(this.program as WebGLProgram, name), val);

    set1f('uMirror', mirror ? 1 : 0);
    set1f('uTime', timeSec);
    set1f('uExposure', uniforms.exposure);
    set1f('uContrast', uniforms.contrast);
    set1f('uSaturation', uniforms.saturation);
    set1f('uWarmth', uniforms.warmth);
    set1f('uGrain', uniforms.grain);
    set1f('uBloom', uniforms.bloom);
    set1f('uSepia', uniforms.sepia);
    set1f('uDuotone', uniforms.duotone);
    set1f('uHalftone', uniforms.halftone);
    set1f('uLightLeak', uniforms.lightLeak);

    gl.drawArrays(gl.TRIANGLES, 0, 3);
    return true;
  }

  dispose(): void {
    this.canvas.removeEventListener('webglcontextlost', this.handleLost);
    this.canvas.removeEventListener('webglcontextrestored', this.handleRestored);
    if (this.gl) {
      if (this.texture) this.gl.deleteTexture(this.texture);
      if (this.program) this.gl.deleteProgram(this.program);
    }
    this.gl = null;
    this.program = null;
    this.texture = null;
  }
}
