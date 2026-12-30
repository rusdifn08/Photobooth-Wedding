import { wrap } from 'comlink';
import { buildAssetId, savePhotoAsset } from '#entities/photo-asset/index.ts';
import {
  type EventTemplateVariables,
  type PhotoboothTemplate,
  renderTemplateToContext,
  type SignaturePathOverlay,
} from '#entities/photobooth-template/index.ts';
import { blobManager, computeDualStripRects } from '#shared/lib/index.ts';
import type { CanvasRenderWorkerApi, RenderCompositeResult } from '#workers/index.ts';

export interface ExportCompositeOptions {
  sessionId: string;
  template: PhotoboothTemplate;
  variables: EventTemplateVariables;
  slotBlobs: Array<Blob | null>;
  signatures?: SignaturePathOverlay[];
}

export interface ExportCompositeOutput extends RenderCompositeResult {
  previewUrl: string;
}

async function loadImageElement(blob: Blob): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(blob);
  try {
    return await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Failed to decode photo blob'));
      img.src = url;
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function loadImageFromUrl(url: string): Promise<HTMLImageElement> {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load template overlay image'));
    img.src = url;
  });
}

async function renderOnMainThread(
  template: PhotoboothTemplate,
  variables: EventTemplateVariables,
  slotBlobs: Array<Blob | null>,
  signatures?: SignaturePathOverlay[],
): Promise<RenderCompositeResult> {
  const { widthPx: w, heightPx: h, printDuplicateTo4R } = template.format;
  const [overlayImage, ...images] = await Promise.all([
    loadImageFromUrl(template.assets.overlayUrl),
    ...slotBlobs.map((b) => (b ? loadImageElement(b) : Promise.resolve(null))),
  ]);

  const singleCanvas = document.createElement('canvas');
  singleCanvas.width = w;
  singleCanvas.height = h;
  const ctx = singleCanvas.getContext('2d');
  if (!ctx) {
    throw new Error('Cannot acquire main-thread 2D context');
  }

  renderTemplateToContext(ctx, {
    template,
    variables,
    photos: images,
    overlayImage,
    signatures,
  });

  const socialBlob = await new Promise<Blob>((resolve, reject) => {
    singleCanvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Failed to encode social WebP'))),
      'image/webp',
      0.86,
    );
  });

  let printCanvas = singleCanvas;
  if (printDuplicateTo4R) {
    const dual = computeDualStripRects();
    printCanvas = document.createElement('canvas');
    printCanvas.width = dual.sheetWidth;
    printCanvas.height = dual.sheetHeight;
    const dualCtx = printCanvas.getContext('2d');
    if (dualCtx) {
      dualCtx.drawImage(singleCanvas, dual.leftStrip.x, dual.leftStrip.y);
      dualCtx.drawImage(singleCanvas, dual.rightStrip.x, dual.rightStrip.y);
    }
  }

  const printBlob = await new Promise<Blob>((resolve, reject) => {
    printCanvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Failed to encode 300 DPI JPEG'))),
      'image/jpeg',
      0.95,
    );
  });

  return {
    printBlob,
    socialBlob,
    printWidth: printCanvas.width,
    printHeight: printCanvas.height,
    socialWidth: w,
    socialHeight: h,
  };
}

export async function exportSessionComposite300Dpi(
  options: ExportCompositeOptions,
): Promise<ExportCompositeOutput> {
  const { sessionId, template, variables, slotBlobs, signatures } = options;

  let result: RenderCompositeResult;

  if (typeof Worker !== 'undefined' && typeof OffscreenCanvas !== 'undefined') {
    const worker = new Worker(new URL('../../../workers/canvasRender.worker.ts', import.meta.url), {
      type: 'module',
    });
    try {
      const proxy = wrap<CanvasRenderWorkerApi>(worker);
      result = await proxy.renderComposite300Dpi({ template, variables, slotBlobs, signatures });
    } catch {
      result = await renderOnMainThread(template, variables, slotBlobs, signatures);
    } finally {
      worker.terminate();
    }
  } else {
    result = await renderOnMainThread(template, variables, slotBlobs, signatures);
  }

  const now = Date.now();
  await Promise.all([
    savePhotoAsset({
      id: buildAssetId(sessionId, 'COMPOSITE_PRINT_300DPI'),
      sessionId,
      kind: 'COMPOSITE_PRINT_300DPI',
      mimeType: result.printBlob.type || 'image/jpeg',
      byteSize: result.printBlob.size,
      width: result.printWidth,
      height: result.printHeight,
      blob: result.printBlob,
      createdAt: now,
    }),
    savePhotoAsset({
      id: buildAssetId(sessionId, 'COMPOSITE_SOCIAL_WEBP'),
      sessionId,
      kind: 'COMPOSITE_SOCIAL_WEBP',
      mimeType: result.socialBlob.type || 'image/webp',
      byteSize: result.socialBlob.size,
      width: result.socialWidth,
      height: result.socialHeight,
      blob: result.socialBlob,
      createdAt: now,
    }),
  ]);

  const previewUrl = blobManager.create(result.socialBlob, sessionId);
  return { ...result, previewUrl };
}
