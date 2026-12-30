import { describe, expect, it } from 'vitest';
import { TEMPLATE_REGISTRY } from '#entities/photobooth-template/index.ts';
import { computeCoverCropRect } from '#shared/lib/index.ts';

describe('Camera-to-template 1:1 aspect ratio parity', () => {
  const cameraFeeds = [
    { name: 'Desktop 1080p webcam (16:9)', width: 1920, height: 1080 },
    { name: 'Mobile portrait camera (9:16)', width: 720, height: 1280 },
    { name: 'Tablet camera (4:3)', width: 1600, height: 1200 },
  ];

  it('locks every template photo slot crop to the exact cutout ratio across all camera orientations', () => {
    for (const template of TEMPLATE_REGISTRY) {
      for (const slot of template.layers.photoSlots) {
        const slotRatio = slot.width / slot.height;
        for (const cam of cameraFeeds) {
          const crop = computeCoverCropRect(cam.width, cam.height, slot.width, slot.height);
          const cropRatio = crop.width / crop.height;
          expect(
            Math.abs(cropRatio - slotRatio),
            `${template.id} slot ${slot.index} on ${cam.name}`,
          ).toBeLessThan(0.002);
          expect(crop.x).toBeGreaterThanOrEqual(0);
          expect(crop.y).toBeGreaterThanOrEqual(0);
          expect(crop.x + crop.width).toBeLessThanOrEqual(cam.width + 0.01);
          expect(crop.y + crop.height).toBeLessThanOrEqual(cam.height + 0.01);
        }
      }
    }
  });
});
