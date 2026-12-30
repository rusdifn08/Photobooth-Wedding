import overlayUrl from '../../../../assets/templates/sage-mauve-2pose.png';
import thumbnailUrl from '../../../../assets/templates/sage-mauve-2pose-thumb.png';
import type { PhotoboothTemplate } from '../../model/template.types.ts';

export const TEMPLATE_03_SAGE_MAUVE_DUO_2: PhotoboothTemplate = {
  id: 'rr-sage-mauve-duo-2',
  version: '3.0.0',
  name: 'Sage & Mauve — 2 Pose Duo',
  category: 'sage-mauve',
  collectionLabel: 'Sage & Mauve',
  tags: ['botanical', 'sage', 'mauve', 'duo', '2-pose'],
  enabled: true,
  sortOrder: 3,
  assets: {
    overlayUrl,
    thumbnailUrl,
  },
  format: {
    type: 'duo_portrait',
    dpi: 300,
    widthPx: 900,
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
        x: 94,
        y: 449,
        width: 713,
        height: 429,
        radius: 0,
        rotation: 0,
        clipShape: 'rect',
        fit: 'cover',
      },
      {
        index: 1,
        x: 94,
        y: 942,
        width: 713,
        height: 415,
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
