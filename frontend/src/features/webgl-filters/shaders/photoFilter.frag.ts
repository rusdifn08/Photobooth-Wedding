/**
 * GLSL ES 3.00 fragment shader for Lumina Optical Imaging Engine (DOC-06):
 * 1. Exact GPU center cover-crop locked 1:1 to the active template photo slot ratio
 * 2. Inclusive Indonesian YCbCr skin-tone mask (Fair -> Kuning Langsat -> Sawo Matang -> Deep Tan)
 * 3. Edge-preserving 8-tap bilateral frequency separation (zero plastic look)
 * 4. Anti-shine T-zone matte control, subsurface radiance lift & selective non-skin clarity
 * 5. Filmic highlight roll-off (wedding dress guard), shadow lift, skin-protected vibrance,
 *    B&W red-channel portrait lift, bridal bloom, sepia, champagne duotone, halftone,
 *    analog light leak, optical micro-vignette & organic micro-grain.
 */
export const PHOTO_FILTER_FRAG = /* glsl */ `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uTexture;
uniform vec2 uTexelSize;
uniform vec2 uUvScale;
uniform vec2 uUvOffset;
uniform float uMirror;
uniform float uTime;

// Pro Beauty & Portrait Polish
uniform float uBeautyStrength;
uniform float uSkinBrighten;
uniform float uAntiShine;
uniform float uDetailClarity;

// Optical Color Grading & Taste-FX
uniform float uExposure;
uniform float uContrast;
uniform float uSaturation;
uniform float uVibrance;
uniform float uWarmth;
uniform float uHighlightsRollOff;
uniform float uShadowsLift;
uniform float uRedLiftBw;
uniform float uGrain;
uniform float uBloom;
uniform float uSepia;
uniform float uDuotone;
uniform float uHalftone;
uniform float uLightLeak;
uniform float uVignette;

vec3 rgbToYCbCr(vec3 c) {
  float y  = 0.299 * c.r + 0.587 * c.g + 0.114 * c.b;
  float cb = 0.500 - 0.168736 * c.r - 0.331264 * c.g + 0.500 * c.b;
  float cr = 0.500 + 0.500 * c.r - 0.418688 * c.g - 0.081312 * c.b;
  return vec3(y, cb, cr);
}

// Inclusive probabilistic skin mask for all Indonesian skin tones
float computeSkinMask(vec3 rgb) {
  vec3 ycc = rgbToYCbCr(rgb);
  float cbMask = smoothstep(0.28, 0.36, ycc.y) * (1.0 - smoothstep(0.47, 0.53, ycc.y));
  float crMask = smoothstep(0.51, 0.55, ycc.z) * (1.0 - smoothstep(0.67, 0.73, ycc.z));
  float lumaGate = smoothstep(0.10, 0.22, ycc.x) * (1.0 - smoothstep(0.92, 0.99, ycc.x));
  return clamp(cbMask * crMask * lumaGate, 0.0, 1.0);
}

void main() {
  // Exact aspect-locked UV mapping matching the template cutout slot 1:1
  vec2 localUv = vec2(uMirror > 0.5 ? 1.0 - vUv.x : vUv.x, 1.0 - vUv.y);
  vec2 uv = uUvOffset + localUv * uUvScale;

  vec3 center = texture(uTexture, uv).rgb;
  vec3 color = center;

  // --- PASS 1 & 2: Inclusive Skin Mask + Edge-Preserving Bilateral Frequency Separation ---
  float skinMask = computeSkinMask(center);
  if (uBeautyStrength > 0.001 || uDetailClarity > 0.001) {
    vec3 blurSum = center;
    float weightSum = 1.0;
    const float invTwoSigmaR2 = 1.0 / (2.0 * 0.085 * 0.085);

    vec2 offsets[8] = vec2[8](
      vec2(-2.0, -1.0), vec2(2.0, -1.0), vec2(-2.0, 1.0), vec2(2.0, 1.0),
      vec2(0.0, -2.5),  vec2(0.0, 2.5),  vec2(-2.5, 0.0), vec2(2.5, 0.0)
    );

    float edgeAccum = 0.0;
    for (int i = 0; i < 8; i++) {
      vec2 sampleUv = clamp(uv + offsets[i] * uTexelSize * 1.4, vec2(0.0), vec2(1.0));
      vec3 s = texture(uTexture, sampleUv).rgb;
      vec3 diff = s - center;
      float dist2 = dot(diff, diff);
      edgeAccum += sqrt(dist2);
      float rangeW = exp(-dist2 * invTwoSigmaR2);
      blurSum += s * rangeW;
      weightSum += rangeW;
    }

    vec3 smoothed = blurSum / weightSum;
    float edgeMag = edgeAccum * 0.125;

    // Protect high-contrast features: eyes, lashes, eyebrows, lips, glasses, beard, outfits
    float smoothMask = skinMask * (1.0 - smoothstep(0.055, 0.16, edgeMag));

    // Frequency separation: restore 42% clamped micro-texture so skin looks real, never waxy
    vec3 highFreq = center - smoothed;
    vec3 naturalTexture = clamp(highFreq, vec3(-0.022), vec3(0.022)) * 0.42;
    vec3 skinResult = smoothed + naturalTexture;

    // Anti-shine matte control for humid reception T-zone highlights
    float ySkin = dot(skinResult, vec3(0.299, 0.587, 0.114));
    float maxC = max(skinResult.r, max(skinResult.g, skinResult.b));
    float minC = min(skinResult.r, min(skinResult.g, skinResult.b));
    float sat = (maxC > 0.001) ? (maxC - minC) / maxC : 0.0;
    float shineMask = smoothstep(0.76, 0.90, ySkin) * (1.0 - smoothstep(0.08, 0.22, sat)) * smoothMask;
    skinResult = mix(skinResult, skinResult * vec3(0.95, 0.93, 0.90), shineMask * uAntiShine);

    // Subsurface radiance lift (healthy luminous glow without white-cast)
    vec3 radiantSkin = skinResult + vec3(1.0, 0.96, 0.92) * (uSkinBrighten * (1.0 - ySkin) * 0.85);
    vec3 blended = mix(center, radiantSkin, uBeautyStrength * smoothMask);

    // Selective eye, hair, jawline & outfit clarity
    float detailZone = 1.0 - smoothMask * 0.85;
    color = clamp(blended + highFreq * (uDetailClarity * detailZone), 0.0, 1.0);
  }

  // --- PASS 3: Exposure, Gown Highlight Guard, Shadows & Warmth ---
  color += vec3(uExposure);

  if (uHighlightsRollOff > 0.001) {
    float hi = smoothstep(0.68, 1.0, max(color.r, max(color.g, color.b)));
    vec3 rolled = color / (1.0 + hi * uHighlightsRollOff * 0.24);
    color = mix(color, rolled, uHighlightsRollOff * 0.7);
  }

  if (abs(uShadowsLift) > 0.001) {
    float lSh = dot(color, vec3(0.2126, 0.7152, 0.0722));
    color += vec3(uShadowsLift * pow(max(1.0 - lSh, 0.0), 2.1));
  }

  color = (color - 0.5) * uContrast + 0.5;
  color.r += uWarmth * 0.11;
  color.g += uWarmth * 0.015;
  color.b -= uWarmth * 0.095;

  // Smart skin-protected vibrance + saturation
  float luma = dot(color, vec3(0.2126, 0.7152, 0.0722));
  float maxV = max(color.r, max(color.g, color.b));
  float minV = min(color.r, min(color.g, color.b));
  float curSat = maxV - minV;
  float skinProtect = 1.0 - skinMask * 0.45;
  float vibAmt = uVibrance * (1.0 - curSat) * skinProtect;
  color = mix(vec3(luma), color, uSaturation + vibAmt);

  // Soft bridal highlight bloom
  float highlight = smoothstep(0.62, 1.0, luma);
  color += vec3(0.98, 0.94, 0.88) * highlight * uBloom * 0.34;

  // Red-channel lift for flattering Editorial B&W portraits
  if (uRedLiftBw > 0.001 && uSaturation < 0.05) {
    float bwLuma = clamp(dot(color, vec3(0.42, 0.43, 0.15)), 0.0, 1.0);
    float baseBw = dot(color, vec3(0.299, 0.587, 0.114));
    float portraitBw = mix(baseBw, bwLuma, uRedLiftBw);
    color = vec3(portraitBw);
  }

  // Heirloom sepia
  if (uSepia > 0.001) {
    vec3 sepiaCol = vec3(
      dot(color, vec3(0.393, 0.769, 0.189)),
      dot(color, vec3(0.349, 0.686, 0.168)),
      dot(color, vec3(0.272, 0.534, 0.131))
    );
    color = mix(color, sepiaCol, uSepia);
  }

  // Champagne duotone
  if (uDuotone > 0.001) {
    vec3 shadowCol = vec3(0.098, 0.086, 0.075);
    vec3 highlightCol = vec3(0.922, 0.847, 0.718);
    float dl = clamp(dot(color, vec3(0.299, 0.587, 0.114)), 0.0, 1.0);
    color = mix(color, mix(shadowCol, highlightCol, clamp(pow(dl, 1.04), 0.0, 1.0)), uDuotone);
  }

  // Newsprint editorial halftone
  if (uHalftone > 0.001) {
    vec2 cell = gl_FragCoord.xy / 4.2;
    vec2 rot = vec2(cell.x * 0.707 - cell.y * 0.707, cell.x * 0.707 + cell.y * 0.707);
    float pattern = sin(rot.x * 3.14159) * sin(rot.y * 3.14159);
    float hl = dot(color, vec3(0.299, 0.587, 0.114));
    float ink = step(pattern * 0.5 + 0.5, hl * 1.15);
    vec3 paperTint = vec3(0.957, 0.937, 0.902);
    vec3 inkTint = vec3(0.11, 0.10, 0.09);
    color = mix(color, mix(inkTint, paperTint, ink), uHalftone * 0.68);
  }

  // Analog film light leak (kept gently near frame edge)
  if (uLightLeak > 0.001) {
    float leakPos = smoothstep(0.60, 1.0, localUv.x + sin(uTime * 0.25) * 0.03);
    float leakGlow = leakPos * (0.65 + 0.35 * sin(localUv.y * 3.14159));
    vec3 leakHue = vec3(0.91, 0.545, 0.353);
    vec3 screened = 1.0 - (1.0 - color) * (1.0 - leakHue);
    color = mix(color, screened, leakGlow * uLightLeak);
  }

  // Optical lens micro-vignette
  if (uVignette > 0.001) {
    float dist = length((localUv - 0.5) * vec2(1.12, 1.08));
    float vig = 1.0 - smoothstep(0.42, 0.95, dist) * uVignette;
    color *= vig;
  }

  // Luminance-weighted organic film micro-grain
  if (uGrain > 0.001) {
    float n = fract(sin(dot(gl_FragCoord.xy + fract(uTime), vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
    float midWeight = 1.0 - abs(dot(color, vec3(0.299, 0.587, 0.114)) - 0.5) * 1.1;
    color += n * uGrain * 0.20 * max(midWeight, 0.35);
  }

  fragColor = vec4(clamp(color, 0.0, 1.0), 1.0);
}
`;
