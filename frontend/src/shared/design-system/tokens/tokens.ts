import componentJson from './component.tokens.json';
import primitiveJson from './primitive.tokens.json';
import semanticJson from './semantic.tokens.json';

export type ThemeMode = 'ivory-atelier' | 'ballroom-nocturne';

export interface SemanticThemeTokens {
  surface: {
    canvas: string;
    elevated: string;
    subtle: string;
    darkroom: string;
  };
  ink: {
    primary: string;
    secondary: string;
    muted: string;
    onAccent: string;
  };
  accent: {
    primary: string;
  };
  border: {
    hairline: string;
    strong: string;
  };
  status: {
    ready: string;
    warning: string;
    danger: string;
  };
}

export const PRIMITIVE_TOKENS = primitiveJson;
export const SEMANTIC_TOKENS = semanticJson.themes as Record<ThemeMode, SemanticThemeTokens>;
export const COMPONENT_TOKENS = componentJson;

export function getCanvasTokens(theme: ThemeMode): SemanticThemeTokens {
  return SEMANTIC_TOKENS[theme];
}

export const INK_SWATCH_PALETTE = [
  { id: 'obsidian', label: 'Obsidian Ink', hex: '#1A1816' },
  { id: 'ivory', label: 'Pure Ivory', hex: '#FAF7F2' },
  { id: 'brass', label: 'Wedding Brass', hex: '#B28E52' },
  { id: 'terracotta', label: 'Terracotta Rose', hex: '#A64B42' },
] as const;
