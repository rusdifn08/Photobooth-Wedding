import overlayUrl from '../../../../assets/templates/sage-mauve-3pose.png';
import thumbnailUrl from '../../../../assets/templates/sage-mauve-3pose-thumb.png';
import type { PhotoboothTemplate } from '../../model/template.types.ts';

export const TEMPLATE_01_SAGE_MAUVE_STRIP_3: PhotoboothTemplate = {
  id: 'rr-sage-mauve-strip-3',
  version: '3.0.0',
  name: 'Sage & Mauve — 3 Pose Strip',
  category: 'sage-mauve',
  collectionLabel: 'Sage & Mauve',
  tags: ['botanical', 'sage', 'mauve', 'strip', '3-pose'],
  enabled: true,
  sortOrder: 1,
  assets: {
    overlayUrl,
    thumbnailUrl,
  },
  format: {
    type: 'strip_2x6',
    dpi: 300,
    widthPx: 600,
    heightPx: 1800,
    printDuplicateTo4R: true,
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
        x: 71,
        y: 488,
        width: 458,
        height: 280,
        radius: 0,
        rotation: 0,
        clipShape: 'rect',
        fit: 'cover',
      },
      {
        index: 1,
        x: 71,
        y: 825,
        width: 458,
        height: 279,
        radius: 0,
        rotation: 0,
        clipShape: 'rect',
        fit: 'cover',
      },
      {
        index: 2,
        x: 71,
        y: 1161,
        width: 458,
        height: 280,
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
