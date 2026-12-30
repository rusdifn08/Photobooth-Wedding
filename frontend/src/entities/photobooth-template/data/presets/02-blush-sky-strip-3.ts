import overlayUrl from '../../../../assets/templates/blush-sky-3pose.png';
import thumbnailUrl from '../../../../assets/templates/blush-sky-3pose-thumb.png';
import type { PhotoboothTemplate } from '../../model/template.types.ts';

export const TEMPLATE_02_BLUSH_SKY_STRIP_3: PhotoboothTemplate = {
  id: 'rr-blush-sky-strip-3',
  version: '3.0.0',
  name: 'Blush & Sky — 3 Pose Strip',
  category: 'blush-sky',
  collectionLabel: 'Blush & Sky',
  tags: ['watercolor', 'blush', 'sky', 'strip', '3-pose'],
  enabled: true,
  sortOrder: 2,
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
      color: '#FAF4F6',
      textureOpacity: 0,
    },
    accentColor: '#C69B59',
    photoSlots: [
      {
        index: 0,
        x: 70,
        y: 539,
        width: 459,
        height: 301,
        radius: 0,
        rotation: 0,
        clipShape: 'rect',
        fit: 'cover',
      },
      {
        index: 1,
        x: 71,
        y: 887,
        width: 458,
        height: 301,
        radius: 0,
        rotation: 0,
        clipShape: 'rect',
        fit: 'cover',
      },
      {
        index: 2,
        x: 71,
        y: 1235,
        width: 459,
        height: 301,
        radius: 0,
        rotation: 0,
        clipShape: 'rect',
        fit: 'cover',
      },
    ],
    dynamicTexts: [],
  },
  defaults: {
    filterId: 'natural-true',
    tasteFx: {
      filmGrain: 0,
      lightLeak: false,
      halftone: false,
    },
  },
};
