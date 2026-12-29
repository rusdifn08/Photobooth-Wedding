import type { z } from 'zod';
import type {
  ArtworkMotifSchema,
  DynamicTextSchema,
  PhotoboothTemplateSchema,
  PhotoSlotSchema,
  SignatureZoneSchema,
  TemplateCategorySchema,
  TemplateFormatTypeSchema,
} from './template.schema.ts';

export type TemplateCategory = z.infer<typeof TemplateCategorySchema>;
export type TemplateFormatType = z.infer<typeof TemplateFormatTypeSchema>;
export type ArtworkMotif = z.infer<typeof ArtworkMotifSchema>;
export type PhotoSlotSpec = z.infer<typeof PhotoSlotSchema>;
export type DynamicTextSpec = z.infer<typeof DynamicTextSchema>;
export type SignatureZoneSpec = z.infer<typeof SignatureZoneSchema>;
export type PhotoboothTemplate = z.infer<typeof PhotoboothTemplateSchema>;

export interface EventTemplateVariables {
  coupleNames: string;
  dateFormatted: string;
  city: string;
  hashtag: string;
}
