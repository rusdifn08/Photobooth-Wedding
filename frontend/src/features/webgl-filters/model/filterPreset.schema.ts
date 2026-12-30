import { z } from 'zod';

export const FilterCategorySchema = z.enum(['studio', 'film', 'monochrome', 'editorial-fx']);

export const FilterUniformsSchema = z.object({
  exposure: z.number().min(-0.5).max(0.5),
  contrast: z.number().min(0.75).max(1.4),
  saturation: z.number().min(0).max(1.4),
  vibrance: z.number().min(-0.4).max(0.5),
  warmth: z.number().min(-0.3).max(0.3),
  highlightsRollOff: z.number().min(0).max(1),
  shadowsLift: z.number().min(-0.2).max(0.3),
  redLiftBw: z.number().min(0).max(1),
  grain: z.number().min(0).max(0.3),
  bloom: z.number().min(0).max(0.45),
  sepia: z.number().min(0).max(1),
  duotone: z.number().min(0).max(1),
  halftone: z.number().min(0).max(1),
  lightLeak: z.number().min(0).max(0.6),
  vignette: z.number().min(0).max(0.4),
});

export const FilterPresetSchema = z.object({
  id: z.string().min(2),
  label: z.string().min(2),
  nameEn: z.string().min(2),
  shortLabel: z.string().min(2),
  category: FilterCategorySchema,
  badgeColorHex: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  cssFilterFallback: z.string().min(1),
  beautyMultiplier: z.number().min(0).max(1.4),
  uniforms: FilterUniformsSchema,
});

export type FilterCategory = z.infer<typeof FilterCategorySchema>;
export type FilterUniforms = z.infer<typeof FilterUniformsSchema>;
export type PhotoFilterPreset = z.infer<typeof FilterPresetSchema>;
