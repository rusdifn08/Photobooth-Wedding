import type { CaptureMode } from '#shared/contracts/index.ts';
import { PhotoboothTemplateSchema } from '../model/template.schema.ts';
import type { PhotoboothTemplate, TemplateCategory } from '../model/template.types.ts';
import { TEMPLATE_01_SAGE_MAUVE_STRIP_3 } from './presets/01-sage-mauve-strip-3.ts';
import { TEMPLATE_02_BLUSH_SKY_STRIP_3 } from './presets/02-blush-sky-strip-3.ts';
import { TEMPLATE_03_SAGE_MAUVE_DUO_2 } from './presets/03-sage-mauve-duo-2.ts';
import { TEMPLATE_04_BLUSH_SKY_DUO_2 } from './presets/04-blush-sky-duo-2.ts';
import { TEMPLATE_05_SAGE_MAUVE_PORTRAIT_1 } from './presets/05-sage-mauve-portrait-1.ts';
import { TEMPLATE_06_BLUSH_SKY_PORTRAIT_1 } from './presets/06-blush-sky-portrait-1.ts';

export const DEFAULT_TEMPLATE_ID = 'rr-sage-mauve-strip-3';

const RAW_PRESETS: PhotoboothTemplate[] = [
  TEMPLATE_01_SAGE_MAUVE_STRIP_3,
  TEMPLATE_02_BLUSH_SKY_STRIP_3,
  TEMPLATE_03_SAGE_MAUVE_DUO_2,
  TEMPLATE_04_BLUSH_SKY_DUO_2,
  TEMPLATE_05_SAGE_MAUVE_PORTRAIT_1,
  TEMPLATE_06_BLUSH_SKY_PORTRAIT_1,
];

export const TEMPLATE_REGISTRY: readonly PhotoboothTemplate[] = RAW_PRESETS.map((preset) =>
  PhotoboothTemplateSchema.parse(preset),
).sort((a, b) => a.sortOrder - b.sortOrder);

export const TEMPLATE_CATEGORIES: ReadonlyArray<{
  id: 'all' | TemplateCategory;
  labelKey: string;
}> = [
  { id: 'all', labelKey: 'template.categories.all' },
  { id: 'sage-mauve', labelKey: 'template.categories.sage-mauve' },
  { id: 'blush-sky', labelKey: 'template.categories.blush-sky' },
];

export function getTemplateById(id: string): PhotoboothTemplate {
  return TEMPLATE_REGISTRY.find((t) => t.id === id) ?? TEMPLATE_REGISTRY[0];
}

export function getTemplatesByCategory(category: 'all' | TemplateCategory): PhotoboothTemplate[] {
  if (category === 'all') {
    return [...TEMPLATE_REGISTRY];
  }
  return TEMPLATE_REGISTRY.filter((t) => t.category === category);
}

export function getTemplatesByMode(mode: CaptureMode): PhotoboothTemplate[] {
  if (mode === 'strip_2x6') {
    return TEMPLATE_REGISTRY.filter((t) => t.format.type === 'strip_2x6');
  }
  if (mode === 'postcard_4r') {
    return TEMPLATE_REGISTRY.filter((t) => t.format.type !== 'strip_2x6');
  }
  return [...TEMPLATE_REGISTRY];
}
