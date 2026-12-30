import overlayUrl from '../../../../assets/templates/blush-sky-1pose.png';
import thumbnailUrl from '../../../../assets/templates/blush-sky-1pose-thumb.png';
import type { PhotoboothTemplate } from '../../model/template.types.ts';

export const TEMPLATE_06_BLUSH_SKY_PORTRAIT_1: PhotoboothTemplate = {
  id: 'rr-blush-sky-portrait-1',
  version: '3.0.0',
  name: 'Blush & Sky — 1 Pose Portrait',
  category: 'blush-sky',
  collectionLabel: 'Blush & Sky',
  tags: ['watercolor', 'blush', 'sky', 'portrait', '1-pose'],
  enabled: true,
  sortOrder: 6,
  assets: {
    overlayUrl,
    thumbnailUrl,
  },
  format: {
    type: 'postcard_4r_portrait',
    dpi: 300,
    widthPx: 1350,
    heightPx: 1800,
    printDuplicateTo4R: false,
    bleedPx: 18,
    safeMarginPx: 36,
  },
  layers: {
    background: {
      color: '#FAF4F6',
      textureOpacity: 0,
    },
    accentColor: '#C69B59',
    photoSlots: [
      {
        index: 0,
        x: 151,
        y: 598,
        width: 1048,
        height: 856,
        radius: 0,
        rotation: 0,
        clipShape: 'rect',
        fit: 'cover',
      },
    ],
    dynamicTexts: [],
  },
  defaults: {
    filterId: 'atelier-true',
    tasteFx: {
      filmGrain: 0,
      lightLeak: false,
      halftone: false,
    },
  },
};
