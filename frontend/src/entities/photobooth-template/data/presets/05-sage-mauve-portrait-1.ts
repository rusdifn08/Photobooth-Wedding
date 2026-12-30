import overlayUrl from '../../../../assets/templates/sage-mauve-1pose.png';
import thumbnailUrl from '../../../../assets/templates/sage-mauve-1pose-thumb.png';
import type { PhotoboothTemplate } from '../../model/template.types.ts';

export const TEMPLATE_05_SAGE_MAUVE_PORTRAIT_1: PhotoboothTemplate = {
  id: 'rr-sage-mauve-portrait-1',
  version: '3.0.0',
  name: 'Sage & Mauve — 1 Pose Portrait',
  category: 'sage-mauve',
  collectionLabel: 'Sage & Mauve',
  tags: ['botanical', 'sage', 'mauve', 'portrait', '1-pose'],
  enabled: true,
  sortOrder: 5,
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
      color: '#F6F2EA',
      textureOpacity: 0,
    },
    accentColor: '#8D6F7A',
    photoSlots: [
      {
        index: 0,
        x: 99,
        y: 667,
        width: 1152,
        height: 720,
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
