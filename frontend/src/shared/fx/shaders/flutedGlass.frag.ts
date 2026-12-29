/**
 * FX-01 FlutedGlassVeil — Architectural vertical ribbed glass shader.
 */
export const FLUTED_GLASS_FRAG = /* glsl */ `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform float uTime;
uniform float uRibCount;
uniform float uRefraction;
uniform vec3 uSpecularTint;
uniform float uAlpha;

void main() {
  float rib = vUv.x * uRibCount;
  float ribFract = fract(rib);
  float curve = sin(ribFract * 3.14159265);
  float ridge = smoothstep(0.0, 0.12, ribFract) * smoothstep(1.0, 0.88, ribFract);

  float shimmer = 0.5 + 0.5 * sin(uTime * 0.35 + vUv.y * 2.5 + floor(rib) * 0.18);
  float spec = pow(1.0 - abs(ribFract - 0.28) * 2.0, 4.0) * (0.55 + 0.45 * shimmer);

  vec3 col = mix(vec3(0.96, 0.94, 0.90), uSpecularTint, clamp(spec + curve * uRefraction * 8.0, 0.0, 1.0));
  float alpha = uAlpha * (0.28 + 0.28 * spec + 0.14 * (1.0 - ridge));
  fragColor = vec4(col, alpha);
}
`;
