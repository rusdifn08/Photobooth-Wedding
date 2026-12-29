import { expose } from 'comlink';
import {
  type EventTemplateVariables,
  type PhotoboothTemplate,
  renderTemplateToContext,
  type SignaturePathOverlay,
} from '#entities/photobooth-template/index.ts';
import { computeDualStripRects } from '#shared/lib/index.ts';

export interface RenderCompositePayload {
  template: PhotoboothTemplate;
  variables: EventTemplateVariables;
  slotBlobs: Array<Blob | null>;
  signatures?: SignaturePathOverlay[];
}

export interface RenderCompositeResult {
  printBlob: Blob;
  socialBlob: Blob;
  printWidth: number;
  printHeight: number;
  socialWidth: number;
  socialHeight: number;
}

const api = {
  async renderComposite300Dpi(payload: RenderCompositePayload): Promise<RenderCompositeResult> {
    const { template, variables, slotBlobs, signatures } = payload;
    const { widthPx: w, heightPx: h, printDuplicateTo4R } = template.format;

    const bitmaps: Array<ImageBitmap | null> = [];
    try {
      for (const blob of slotBlobs) {
        if (blob) {
          bitmaps.push(await createImageBitmap(blob));
        } else {
          bitmaps.push(null);
        }
      }

      const singleCanvas = new OffscreenCanvas(w, h);
      const singleCtx = singleCanvas.getContext('2d');
      if (!singleCtx) {
        throw new Error('Failed to acquire OffscreenCanvas 2D context');
      }

      renderTemplateToContext(singleCtx, {
        template,
        variables,
        photos: bitmaps,
        signatures,
      });

      // Social WebP (optimized for fast QR download)
      const socialBlob = await singleCanvas.convertToBlob({
        type: 'image/webp',
        quality: 0.86,
      });

      let printBlob: Blob;
      let printWidth = w;
      let printHeight = h;

      if (printDuplicateTo4R) {
        const dual = computeDualStripRects();
        const dualCanvas = new OffscreenCanvas(dual.sheetWidth, dual.sheetHeight);
        const dualCtx = dualCanvas.getContext('2d');
        if (!dualCtx) {
          throw new Error('Failed to acquire dual-strip OffscreenCanvas 2D context');
        }
        dualCtx.drawImage(singleCanvas, dual.leftStrip.x, dual.leftStrip.y);
        dualCtx.drawImage(singleCanvas, dual.rightStrip.x, dual.rightStrip.y);
        printBlob = await dualCanvas.convertToBlob({
          type: 'image/jpeg',
          quality: 0.95,
        });
        printWidth = dual.sheetWidth;
        printHeight = dual.sheetHeight;
      } else {
        printBlob = await singleCanvas.convertToBlob({
          type: 'image/jpeg',
          quality: 0.95,
        });
      }

      return {
        printBlob,
        socialBlob,
        printWidth,
        printHeight,
        socialWidth: w,
        socialHeight: h,
      };
    } finally {
      for (const bm of bitmaps) {
        bm?.close();
      }
    }
  },
};

export type CanvasRenderWorkerApi = typeof api;

expose(api);
