import { SEMANTIC_TOKENS, type ThemeMode } from '../tokens/tokens.ts';

function parseHexToRgb(hex: string): [number, number, number] {
  const normalized = hex.trim().replace(/^#/, '');
  const full =
    normalized.length === 3
      ? normalized
          .split('')
          .map((ch) => ch + ch)
          .join('')
      : normalized;

  if (!/^[0-9a-fA-F]{6}$/.test(full)) {
    throw new Error(`Invalid hex color: ${hex}`);
  }

  const r = Number.parseInt(full.slice(0, 2), 16);
  const g = Number.parseInt(full.slice(2, 4), 16);
  const b = Number.parseInt(full.slice(4, 6), 16);
  return [r, g, b];
}

function srgbChannelToLinear(channel: number): number {
  const c = channel / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

export function relativeLuminance(hex: string): number {
  const [r, g, b] = parseHexToRgb(hex);
  const rl = srgbChannelToLinear(r);
  const gl = srgbChannelToLinear(g);
  const bl = srgbChannelToLinear(b);
  return 0.2126 * rl + 0.7152 * gl + 0.0722 * bl;
}

export function contrastRatio(foregroundHex: string, backgroundHex: string): number {
  const l1 = relativeLuminance(foregroundHex);
  const l2 = relativeLuminance(backgroundHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

export function meetsWcagAA(ratio: number, isLargeText = false): boolean {
  return ratio >= (isLargeText ? 3.0 : 4.5);
}

export function meetsWcagAAA(ratio: number, isLargeText = false): boolean {
  return ratio >= (isLargeText ? 4.5 : 7.0);
}

export interface ContrastAuditEntry {
  pair: string;
  foreground: string;
  background: string;
  ratio: number;
  level: 'AAA' | 'AA' | 'FAIL';
  minimumRequired: number;
  passed: boolean;
}

export function auditSemanticThemeContrast(theme: ThemeMode): ContrastAuditEntry[] {
  const t = SEMANTIC_TOKENS[theme];
  const pairs: Array<{ pair: string; fg: string; bg: string; min: number }> = [
    { pair: 'ink.primary / surface.canvas', fg: t.ink.primary, bg: t.surface.canvas, min: 7.0 },
    { pair: 'ink.secondary / surface.canvas', fg: t.ink.secondary, bg: t.surface.canvas, min: 7.0 },
    { pair: 'ink.muted / surface.canvas', fg: t.ink.muted, bg: t.surface.canvas, min: 4.5 },
    {
      pair: 'accent.primary / surface.canvas',
      fg: t.accent.primary,
      bg: t.surface.canvas,
      min: 4.5,
    },
    { pair: 'ink.onAccent / accent.primary', fg: t.ink.onAccent, bg: t.accent.primary, min: 4.5 },
    { pair: 'status.ready / surface.canvas', fg: t.status.ready, bg: t.surface.canvas, min: 4.5 },
    {
      pair: 'status.warning / surface.canvas',
      fg: t.status.warning,
      bg: t.surface.canvas,
      min: 4.5,
    },
    { pair: 'status.danger / surface.canvas', fg: t.status.danger, bg: t.surface.canvas, min: 4.5 },
  ];

  return pairs.map(({ pair, fg, bg, min }) => {
    const ratio = contrastRatio(fg, bg);
    const level: ContrastAuditEntry['level'] = ratio >= 7.0 ? 'AAA' : ratio >= 4.5 ? 'AA' : 'FAIL';
    return {
      pair,
      foreground: fg,
      background: bg,
      ratio,
      level,
      minimumRequired: min,
      passed: ratio >= min,
    };
  });
}
