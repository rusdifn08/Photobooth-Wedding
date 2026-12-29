import { z } from 'zod';
import { BLEED_PX, PRINT_DPI, SAFE_MARGIN_PX } from '#shared/config/index.ts';

export const TemplateCategorySchema = z.enum([
  'classic-luxury',
  'editorial-print',
  'heritage-botanical',
  'analog-instant',
  'modern-fun',
]);

export const TemplateFormatTypeSchema = z.enum([
  'strip_2x6',
  'postcard_4r_portrait',
  'postcard_4r_landscape',
]);

export const ArtworkMotifSchema = z.enum([
  'double-brass-frame',
  'nocturne-gold-foil',
  'silk-ribbon-arch',
  'newspaper-masthead',
  'vogue-cover',
  'swiss-gallery',
  'botanical-sage',
  'batik-kawung',
  'archway-floral',
  'polaroid-classic',
  'film-sprockets',
  'vintage-postcard',
  'scrapbook-tape',
  'chrome-sparkle',
  'duotone-quadrants',
  'guestbook-ruled',
  'ticket-stub-maroon',
]);

export const PhotoSlotSchema = z.object({
  index: z.number().int().min(0),
  x: z.number(),
  y: z.number(),
  width: z.number().positive(),
  height: z.number().positive(),
  radius: z.number().min(0).default(0),
  rotation: z.number().default(0),
  clipShape: z.enum(['rect', 'arch']).default('rect'),
  fit: z.enum(['cover', 'contain']).default('cover'),
  fullBleed: z.boolean().optional(),
  borderStroke: z
    .object({
      color: z.string(),
      widthPx: z.number().positive(),
    })
    .optional(),
  tintOverlay: z
    .object({
      color: z.string(),
      opacity: z.number().min(0).max(1),
    })
    .optional(),
});

export const DynamicTextSchema = z.object({
  id: z.string().min(1),
  content: z.string().min(1),
  x: z.number(),
  y: z.number(),
  align: z.enum(['left', 'center', 'right']).default('center'),
  fontFamily: z.string().min(1),
  fontSize: z.number().positive(),
  fontWeight: z.number().int().min(100).max(900).default(500),
  fontStyle: z.enum(['normal', 'italic']).default('normal'),
  color: z.string().min(1),
  letterSpacing: z.number().default(0),
  textTransform: z.enum(['none', 'uppercase']).default('none'),
});

export const SignatureZoneSchema = z.object({
  enabled: z.boolean(),
  x: z.number(),
  y: z.number(),
  width: z.number().positive(),
  height: z.number().positive(),
  defaultInkColor: z.string(),
});

export const PhotoboothTemplateSchema = z.object({
  id: z.string().min(3),
  version: z.string().default('2.0.0'),
  name: z.string().min(2),
  category: TemplateCategorySchema,
  tags: z.array(z.string()),
  enabled: z.boolean().default(true),
  sortOrder: z.number().int().positive(),
  motif: ArtworkMotifSchema,
  format: z.object({
    type: TemplateFormatTypeSchema,
    dpi: z.literal(PRINT_DPI).default(PRINT_DPI),
    widthPx: z.number().int().positive(),
    heightPx: z.number().int().positive(),
    printDuplicateTo4R: z.boolean().default(false),
    bleedPx: z.number().int().min(0).default(BLEED_PX),
    safeMarginPx: z.number().int().min(0).default(SAFE_MARGIN_PX),
  }),
  layers: z.object({
    background: z.object({
      color: z.string(),
      secondaryColor: z.string().optional(),
      textureOpacity: z.number().min(0).max(1).default(0.25),
    }),
    accentColor: z.string(),
    photoSlots: z.array(PhotoSlotSchema).min(1),
    dynamicTexts: z.array(DynamicTextSchema),
    signatureZone: SignatureZoneSchema.optional(),
  }),
  defaults: z.object({
    filterId: z.string(),
    tasteFx: z.object({
      filmGrain: z.number().min(0).max(1).default(0),
      lightLeak: z.boolean().default(false),
      halftone: z.boolean().default(false),
    }),
  }),
});

export interface SafeZoneValidationResult {
  valid: boolean;
  issues: string[];
}

export function validateTemplateSafeZones(
  template: z.infer<typeof PhotoboothTemplateSchema>,
): SafeZoneValidationResult {
  const issues: string[] = [];
  const { widthPx, heightPx, safeMarginPx, type, printDuplicateTo4R } = template.format;

  if (type === 'strip_2x6' && (!printDuplicateTo4R || widthPx !== 600 || heightPx !== 1800)) {
    issues.push(`${template.id}: strip_2x6 must be 600x1800 with printDuplicateTo4R=true`);
  }
  if (type === 'postcard_4r_portrait' && (widthPx !== 1200 || heightPx !== 1800)) {
    issues.push(`${template.id}: postcard_4r_portrait must be 1200x1800`);
  }
  if (type === 'postcard_4r_landscape' && (widthPx !== 1800 || heightPx !== 1200)) {
    issues.push(`${template.id}: postcard_4r_landscape must be 1800x1200`);
  }

  for (const slot of template.layers.photoSlots) {
    if (
      slot.x < 0 ||
      slot.y < 0 ||
      slot.x + slot.width > widthPx ||
      slot.y + slot.height > heightPx
    ) {
      issues.push(`${template.id}: slot ${slot.index} exceeds canvas bounds`);
    }
    if (!slot.fullBleed && (slot.x < 12 || slot.y < 12)) {
      issues.push(`${template.id}: non-bleed slot ${slot.index} sits too close to trim edge`);
    }
  }

  for (const text of template.layers.dynamicTexts) {
    if (
      text.x < safeMarginPx ||
      text.x > widthPx - safeMarginPx ||
      text.y < safeMarginPx ||
      text.y > heightPx - safeMarginPx
    ) {
      issues.push(
        `${template.id}: text "${text.id}" anchor sits outside ${safeMarginPx}px safe zone`,
      );
    }
  }

  const sig = template.layers.signatureZone;
  if (sig?.enabled) {
    if (
      sig.x < safeMarginPx ||
      sig.y < safeMarginPx ||
      sig.x + sig.width > widthPx - safeMarginPx ||
      sig.y + sig.height > heightPx - safeMarginPx
    ) {
      issues.push(`${template.id}: signatureZone extends outside ${safeMarginPx}px safe zone`);
    }
  }

  return { valid: issues.length === 0, issues };
}
