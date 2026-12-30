import { computeCoverCropRect } from '#shared/lib/index.ts';
import type {
  DynamicTextSpec,
  EventTemplateVariables,
  PhotoboothTemplate,
  PhotoSlotSpec,
} from '../model/template.types.ts';

export type AnyCanvas2D = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

export type DrawablePhotoSource = CanvasImageSource & {
  width: number;
  height: number;
};

export interface SignaturePathOverlay {
  pathData: string;
  color: string;
}

export interface TemplateRenderOptions {
  template: PhotoboothTemplate;
  variables: EventTemplateVariables;
  photos: Array<DrawablePhotoSource | null | undefined>;
  overlayImage?: DrawablePhotoSource | null;
  signatures?: SignaturePathOverlay[];
  printGammaLift?: number;
}

export function interpolateTemplateText(raw: string, vars: EventTemplateVariables): string {
  return raw
    .replace(/\{\{couple\.names\}\}/g, vars.coupleNames)
    .replace(/\{\{event\.dateFormatted\}\}/g, vars.dateFormatted)
    .replace(/\{\{event\.city\}\}/g, vars.city)
    .replace(/\{\{event\.hashtag\}\}/g, vars.hashtag);
}

function traceSlotClipPath(ctx: AnyCanvas2D, slot: PhotoSlotSpec): void {
  const { width: w, height: h, radius, clipShape } = slot;
  ctx.beginPath();
  if (clipShape === 'arch') {
    const r = Math.min(w / 2, h / 2);
    ctx.moveTo(0, h);
    ctx.lineTo(0, r);
    ctx.arc(r, r, r, Math.PI, 0, false);
    ctx.lineTo(w, h);
    ctx.closePath();
    return;
  }

  const r = Math.min(radius, w / 2, h / 2);
  if (r <= 0) {
    ctx.rect(0, 0, w, h);
    return;
  }
  ctx.roundRect(0, 0, w, h, r);
}

function drawSpacedText(ctx: AnyCanvas2D, spec: DynamicTextSpec, text: string): void {
  const finalStr = spec.textTransform === 'uppercase' ? text.toUpperCase() : text;
  ctx.save();
  ctx.font = `${spec.fontStyle} ${spec.fontWeight} ${spec.fontSize}px "${spec.fontFamily}", Georgia, serif`;
  ctx.fillStyle = spec.color;
  ctx.textBaseline = 'middle';

  if (spec.letterSpacing === 0) {
    ctx.textAlign = spec.align;
    ctx.fillText(finalStr, spec.x, spec.y);
    ctx.restore();
    return;
  }

  const chars = Array.from(finalStr);
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const totalWidth =
    widths.reduce((acc, w) => acc + w, 0) + Math.max(0, chars.length - 1) * spec.letterSpacing;

  let cursorX = spec.x;
  if (spec.align === 'center') {
    cursorX = spec.x - totalWidth / 2;
  } else if (spec.align === 'right') {
    cursorX = spec.x - totalWidth;
  }

  ctx.textAlign = 'left';
  for (let i = 0; i < chars.length; i += 1) {
    const ch = chars[i] ?? '';
    ctx.fillText(ch, cursorX, spec.y);
    cursorX += (widths[i] ?? 0) + spec.letterSpacing;
  }
  ctx.restore();
}

/**
 * Renders any Rusdi & Risa PNG-overlay template to a Canvas2D or OffscreenCanvas2D at 300 DPI.
 * Order: background -> clipped cover-cropped photos -> PNG frame overlay -> dynamic texts -> signatures.
 */
export function renderTemplateToContext(ctx: AnyCanvas2D, options: TemplateRenderOptions): void {
  const { template, variables, photos, overlayImage, signatures } = options;
  const { widthPx: w, heightPx: h } = template.format;

  ctx.save();
  ctx.fillStyle = template.layers.background.color;
  ctx.fillRect(0, 0, w, h);

  // 1. Photo Slots (positioned behind the transparent cutout PNG frame)
  for (const slot of template.layers.photoSlots) {
    const photo = photos[slot.index];
    ctx.save();
    ctx.translate(slot.x + slot.width / 2, slot.y + slot.height / 2);
    if (slot.rotation !== 0) {
      ctx.rotate((slot.rotation * Math.PI) / 180);
    }
    ctx.translate(-slot.width / 2, -slot.height / 2);

    ctx.save();
    traceSlotClipPath(ctx, slot);
    ctx.clip();

    if (photo && photo.width > 0 && photo.height > 0) {
      const crop = computeCoverCropRect(photo.width, photo.height, slot.width, slot.height);
      ctx.drawImage(photo, crop.x, crop.y, crop.width, crop.height, 0, 0, slot.width, slot.height);
    } else {
      ctx.fillStyle = 'rgba(122, 92, 48, 0.08)';
      ctx.fillRect(0, 0, slot.width, slot.height);
    }

    if (slot.tintOverlay) {
      ctx.fillStyle = slot.tintOverlay.color;
      ctx.globalAlpha = slot.tintOverlay.opacity;
      ctx.fillRect(0, 0, slot.width, slot.height);
      ctx.globalAlpha = 1;
    }
    ctx.restore();
    ctx.restore();
  }

  // 2. Transparent-cutout PNG frame overlay on top of photos
  if (overlayImage && overlayImage.width > 0 && overlayImage.height > 0) {
    ctx.drawImage(overlayImage, 0, 0, w, h);
  }

  // 3. Optional dynamic texts
  for (const textSpec of template.layers.dynamicTexts) {
    drawSpacedText(ctx, textSpec, interpolateTemplateText(textSpec.content, variables));
  }

  // 4. Optional freehand signature vector paths
  if (signatures && signatures.length > 0 && typeof Path2D !== 'undefined') {
    for (const sig of signatures) {
      if (!sig.pathData) continue;
      ctx.save();
      ctx.fillStyle = sig.color;
      ctx.fill(new Path2D(sig.pathData));
      ctx.restore();
    }
  }

  ctx.restore();
}
