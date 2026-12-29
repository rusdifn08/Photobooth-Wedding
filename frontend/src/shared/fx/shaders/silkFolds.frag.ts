/**
 * FX-02 SilkFoldsBackdrop — Single-pass GLSL ES 3.00 fragment shader.
 * Renders slow, meditative champagne/ivory silk fold undulations at 60 FPS.
 */
export const SILK_FOLDS_FRAG = /* glsl */ `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform float uTime;
uniform vec2 uResolution;
uniform vec3 uBaseColor;
uniform vec3 uHighlightColor;
uniform float uSpeed;
uniform float uFoldScale;

void main() {
  vec2 uv = vUv;
  float aspect = uResolution.x / max(1.0, uResolution.y);
  vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5) * uFoldScale;

  float t = uTime * uSpeed;
  float waveA = sin(p.x * 1.45 + p.y * 0.85 + t * 0.9);
  float waveB = sin(p.x * 0.9 - p.y * 1.65 - t * 0.6 + waveA * 0.55);
  float waveC = cos((p.x + p.y) * 1.15 + t * 0.45 + waveB * 0.4);

  float fold = 0.5 + 0.5 * (waveA * 0.42 + waveB * 0.36 + waveC * 0.22);
  float silkSheen = pow(smoothstep(0.32, 0.96, fold), 1.85);

  float vignette = 1.0 - smoothstep(0.45, 1.35, length(vec2((uv.x - 0.5) * 1.25, uv.y - 0.5)));
  vec3 color = mix(uBaseColor, uHighlightColor, silkSheen * (0.14 + 0.12 * vignette));

  // Subtle anti-banding grain
  float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
  color += grain * 0.008;

  fragColor = vec4(color, 1.0);
}
`;
