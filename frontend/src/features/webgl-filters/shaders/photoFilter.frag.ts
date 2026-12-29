/**
 * Single-pass GLSL ES 3.00 fragment shader for Lumina Atelier real-time camera filters
 * and adapted Taste-FX overlays (FX-03 Light Leak, FX-04 Halftone, FX-05 Champagne Duotone).
 */
export const PHOTO_FILTER_FRAG = /* glsl */ `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uTexture;
uniform float uMirror;
uniform float uTime;
uniform float uExposure;
uniform float uContrast;
uniform float uSaturation;
uniform float uWarmth;
uniform float uGrain;
uniform float uBloom;
uniform float uSepia;
uniform float uDuotone;
uniform float uHalftone;
uniform float uLightLeak;

void main() {
  vec2 uv = vec2(uMirror > 0.5 ? 1.0 - vUv.x : vUv.x, 1.0 - vUv.y);
  vec3 color = texture(uTexture, uv).rgb;

  // Exposure & contrast
  color += vec3(uExposure);
  color = (color - 0.5) * uContrast + 0.5;

  // Warmth shift
  color.r += uWarmth * 0.12;
  color.b -= uWarmth * 0.10;

  // Saturation
  float luma = dot(color, vec3(0.2126, 0.7152, 0.0722));
  color = mix(vec3(luma), color, uSaturation);

  // Soft Bridal Highlight Bloom
  float highlight = smoothstep(0.62, 1.0, luma);
  color += vec3(0.98, 0.94, 0.88) * highlight * uBloom * 0.35;

  // Sepia Heirloom
  if (uSepia > 0.001) {
    vec3 sepiaCol = vec3(
      dot(color, vec3(0.393, 0.769, 0.189)),
      dot(color, vec3(0.349, 0.686, 0.168)),
      dot(color, vec3(0.272, 0.534, 0.131))
    );
    color = mix(color, sepiaCol, uSepia);
  }

  // FX-05 Champagne Duotone
  if (uDuotone > 0.001) {
    vec3 shadowCol = vec3(0.098, 0.086, 0.075);
    vec3 highlightCol = vec3(0.922, 0.847, 0.718);
    color = mix(color, mix(shadowCol, highlightCol, clamp(pow(max(luma, 0.0), 1.05), 0.0, 1.0)), uDuotone);
  }

  // FX-04 Editorial Halftone Screen
  if (uHalftone > 0.001) {
    vec2 cell = gl_FragCoord.xy / 4.2;
    vec2 rot = vec2(cell.x * 0.707 - cell.y * 0.707, cell.x * 0.707 + cell.y * 0.707);
    float pattern = sin(rot.x * 3.14159) * sin(rot.y * 3.14159);
    float ink = step(pattern * 0.5 + 0.5, luma * 1.15);
    vec3 paperTint = vec3(0.957, 0.937, 0.902);
    vec3 inkTint = vec3(0.11, 0.10, 0.09);
    color = mix(color, mix(inkTint, paperTint, ink), uHalftone * 0.72);
  }

  // FX-03 Analog Film Light Leak
  if (uLightLeak > 0.001) {
    float leakPos = smoothstep(0.55, 1.0, uv.x + sin(uTime * 0.25) * 0.04);
    float leakGlow = leakPos * (0.65 + 0.35 * sin(uv.y * 3.14159));
    vec3 leakHue = vec3(0.91, 0.545, 0.353);
    vec3 screened = 1.0 - (1.0 - color) * (1.0 - leakHue);
    color = mix(color, screened, leakGlow * uLightLeak);
  }

  // Micro film grain
  if (uGrain > 0.001) {
    float n = fract(sin(dot(gl_FragCoord.xy + fract(uTime), vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
    color += n * uGrain * 0.22;
  }

  fragColor = vec4(clamp(color, 0.0, 1.0), 1.0);
}
`;
