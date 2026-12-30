import overlayUrl from '../../../../assets/templates/blush-sky-2pose.png';
import thumbnailUrl from '../../../../assets/templates/blush-sky-2pose-thumb.png';
import type { PhotoboothTemplate } from '../../model/template.types.ts';

export const TEMPLATE_04_BLUSH_SKY_DUO_2: PhotoboothTemplate = {
  id: 'rr-blush-sky-duo-2',
  version: '3.0.0',
  name: 'Blush & Sky — 2 Pose Duo',
  category: 'blush-sky',
  collectionLabel: 'Blush & Sky',
  tags: ['watercolor', 'blush', 'sky', 'duo', '2-pose'],
  enabled: true,
  sortOrder: 4,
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
      color: '#FAF4F6',
      textureOpacity: 0,
    },
    accentColor: '#C69B59',
    photoSlots: [
      {
        index: 0,
        x: 107,
        y: 523,
        width: 685,
        height: 450,
        radius: 0,
        rotation: 0,
        clipShape: 'rect',
        fit: 'cover',
      },
      {
        index: 1,
        x: 107,
        y: 1038,
        width: 685,
        height: 450,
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
