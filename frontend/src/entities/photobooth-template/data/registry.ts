import type { CaptureMode } from '#shared/contracts/index.ts';
import { PhotoboothTemplateSchema } from '../model/template.schema.ts';
import type { PhotoboothTemplate, TemplateCategory } from '../model/template.types.ts';
import { TEMPLATE_01_IVORY_GOLD_ATELIER } from './presets/01-ivory-gold-atelier.ts';
import { TEMPLATE_02_NOCTURNE_BALLROOM_LUXE } from './presets/02-nocturne-ballroom-luxe.ts';
import { TEMPLATE_03_SILK_RIBBON_MONOGRAM } from './presets/03-silk-ribbon-monogram.ts';
import { TEMPLATE_04_RUSDI_RISA_TIMES } from './presets/04-rusdi-risa-times.ts';
import { TEMPLATE_05_ATELIER_VOGUE_COVER } from './presets/05-atelier-vogue-cover.ts';
import { TEMPLATE_06_MINIMALIST_SWISS_GALLERY } from './presets/06-minimalist-swiss-gallery.ts';
import { TEMPLATE_07_BOTANICAL_SAGE_GARDEN } from './presets/07-botanical-sage-garden.ts';
import { TEMPLATE_08_NUSANTARA_MODERN_HERITAGE } from './presets/08-nusantara-modern-heritage.ts';
import { TEMPLATE_09_ARCHWAY_TERRACE_FLORAL } from './presets/09-archway-terrace-floral.ts';
import { TEMPLATE_10_POLAROID_INSTANT_MEMORY } from './presets/10-polaroid-instant-memory.ts';
import { TEMPLATE_11_ANALOG_FILM_ROLL_35MM } from './presets/11-analog-film-roll-35mm.ts';
import { TEMPLATE_12_SEPIA_HEIRLOOM_POSTCARD } from './presets/12-sepia-heirloom-postcard.ts';
import { TEMPLATE_13_ROMANTIC_SCRAPBOOK_COLLAGE } from './presets/13-romantic-scrapbook-collage.ts';
import { TEMPLATE_14_Y2K_CHROME_SPARKLE } from './presets/14-y2k-chrome-sparkle.ts';
import { TEMPLATE_15_DUOTONE_POP_EDITORIAL } from './presets/15-duotone-pop-editorial.ts';
import { TEMPLATE_16_GUESTBOOK_SIGNATURE_CARD } from './presets/16-guestbook-signature-card.ts';
import { TEMPLATE_17_MAROON_TICKET_STUB } from './presets/17-maroon-ticket-stub.ts';

const RAW_PRESETS: PhotoboothTemplate[] = [
  TEMPLATE_01_IVORY_GOLD_ATELIER,
  TEMPLATE_02_NOCTURNE_BALLROOM_LUXE,
  TEMPLATE_03_SILK_RIBBON_MONOGRAM,
  TEMPLATE_04_RUSDI_RISA_TIMES,
  TEMPLATE_05_ATELIER_VOGUE_COVER,
  TEMPLATE_06_MINIMALIST_SWISS_GALLERY,
  TEMPLATE_07_BOTANICAL_SAGE_GARDEN,
  TEMPLATE_08_NUSANTARA_MODERN_HERITAGE,
  TEMPLATE_09_ARCHWAY_TERRACE_FLORAL,
  TEMPLATE_10_POLAROID_INSTANT_MEMORY,
  TEMPLATE_11_ANALOG_FILM_ROLL_35MM,
  TEMPLATE_12_SEPIA_HEIRLOOM_POSTCARD,
  TEMPLATE_13_ROMANTIC_SCRAPBOOK_COLLAGE,
  TEMPLATE_14_Y2K_CHROME_SPARKLE,
  TEMPLATE_15_DUOTONE_POP_EDITORIAL,
  TEMPLATE_16_GUESTBOOK_SIGNATURE_CARD,
  TEMPLATE_17_MAROON_TICKET_STUB,
];

export const TEMPLATE_REGISTRY: readonly PhotoboothTemplate[] = RAW_PRESETS.map((preset) =>
  PhotoboothTemplateSchema.parse(preset),
).sort((a, b) => a.sortOrder - b.sortOrder);

export const TEMPLATE_CATEGORIES: ReadonlyArray<{
  id: 'all' | TemplateCategory;
  labelKey: string;
}> = [
  { id: 'all', labelKey: 'template.categories.all' },
  { id: 'classic-luxury', labelKey: 'template.categories.classic-luxury' },
  { id: 'editorial-print', labelKey: 'template.categories.editorial-print' },
  { id: 'heritage-botanical', labelKey: 'template.categories.heritage-botanical' },
  { id: 'analog-instant', labelKey: 'template.categories.analog-instant' },
  { id: 'modern-fun', labelKey: 'template.categories.modern-fun' },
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
