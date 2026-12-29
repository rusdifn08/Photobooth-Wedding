import type { PhotoboothTemplate } from '../../model/template.types.ts';
import type { AnyCanvas2D } from './renderLuxuryAndPrintMotifs.ts';

/** Shared geometry for the maroon cinema-ticket photo strip (600 x 1800 canvas). */
export const TICKET = {
  x: 54,
  y: 176,
  w: 492,
  h: 1414,
  pillY: 1250,
  cream: '#EFE6D2',
  maroon: '#7B1E26',
} as const;

function fillStar(ctx: AnyCanvas2D, cx: number, cy: number, r: number, color: string): void {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(cx, cy - r);
  ctx.quadraticCurveTo(cx, cy, cx + r, cy);
  ctx.quadraticCurveTo(cx, cy, cx, cy + r);
  ctx.quadraticCurveTo(cx, cy, cx - r, cy);
  ctx.quadraticCurveTo(cx, cy, cx, cy - r);
  ctx.fill();
}

function drawCorduroy(ctx: AnyCanvas2D, w: number, h: number): void {
  ctx.save();
  const vignette = ctx.createRadialGradient(w / 2, h * 0.45, 120, w / 2, h * 0.45, h * 0.75);
  vignette.addColorStop(0, 'rgba(255, 255, 255, 0.05)');
  vignette.addColorStop(1, 'rgba(0, 0, 0, 0.28)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 6) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
    ctx.fillRect(x, 0, 2, h);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.045)';
    ctx.fillRect(x + 3, 0, 1, h);
  }
  ctx.restore();
}

function drawTicketBody(ctx: AnyCanvas2D): void {
  const { x, y, w, h, pillY, cream, maroon } = TICKET;
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = cream;
  ctx.fillRect(x, y, w, h);
  ctx.restore();

  // Perforated side notches
  ctx.fillStyle = maroon;
  for (let ny = y + 28; ny < y + h - 10; ny += 40) {
    for (const nx of [x, x + w]) {
      ctx.beginPath();
      ctx.arc(nx, ny, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Large ticket-stub cut-outs flanking the slot pill
  for (const nx of [x, x + w]) {
    ctx.beginPath();
    ctx.arc(nx, pillY, 24, 0, Math.PI * 2);
    ctx.fill();
  }
  // Slot pill
  ctx.beginPath();
  ctx.roundRect(300 - 56, pillY - 13, 112, 26, 13);
  ctx.fill();

  // Inner hairline keyline
  ctx.strokeStyle = 'rgba(123, 30, 38, 0.22)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 20, y + 20, w - 40, h - 40);
}

export function drawTicketStubBackgroundMotif(
  ctx: AnyCanvas2D,
  template: PhotoboothTemplate,
): void {
  if (template.motif !== 'ticket-stub-maroon') return;
  const { widthPx: w, heightPx: h } = template.format;
  drawCorduroy(ctx, w, h);
  drawTicketBody(ctx);
}

function drawCameraSticker(ctx: AnyCanvas2D): void {
  ctx.save();
  ctx.translate(120, 236);
  ctx.rotate((-14 * Math.PI) / 180);
  ctx.shadowColor = 'rgba(0, 0, 0, 0.4)';
  ctx.shadowBlur = 8;
  ctx.fillStyle = '#7F7F7A';
  ctx.beginPath();
  ctx.roundRect(-46, -30, 92, 62, 8);
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#4A4A47';
  ctx.fillRect(-46, -30, 92, 18);
  ctx.fillStyle = '#1D1D1C';
  ctx.beginPath();
  ctx.arc(0, 4, 21, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5E7D93';
  ctx.beginPath();
  ctx.arc(0, 4, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#E8E3D9';
  ctx.fillRect(26, -22, 12, 7);
  ctx.restore();
}

function drawDriedFlower(ctx: AnyCanvas2D): void {
  ctx.save();
  ctx.translate(96, 1040);
  ctx.rotate((-18 * Math.PI) / 180);
  ctx.strokeStyle = '#B49A78';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 70);
  ctx.quadraticCurveTo(-4, 20, 6, -50);
  ctx.stroke();
  ctx.fillStyle = 'rgba(224, 205, 176, 0.95)';
  for (let i = 0; i < 9; i += 1) {
    ctx.save();
    ctx.translate(6, -50);
    ctx.rotate((i / 9) * Math.PI * 2);
    ctx.beginPath();
    ctx.ellipse(0, -22, 9, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#A88A62';
  ctx.beginPath();
  ctx.arc(6, -50, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCheckerPatch(ctx: AnyCanvas2D): void {
  ctx.save();
  ctx.translate(520, 1196);
  ctx.rotate((8 * Math.PI) / 180);
  const cell = 16;
  for (let r = 0; r < 4; r += 1) {
    for (let c = 0; c < 4; c += 1) {
      ctx.fillStyle = (r + c) % 2 === 0 ? '#3A1216' : '#EFE6D2';
      ctx.fillRect(c * cell, r * cell, cell, cell);
    }
  }
  ctx.restore();
}

function drawTornCorner(ctx: AnyCanvas2D): void {
  const { x, w, y, h } = TICKET;
  const bx = x + w;
  const by = y + h;
  ctx.save();
  ctx.fillStyle = '#D7C6A4';
  ctx.beginPath();
  ctx.moveTo(bx - 70, by);
  ctx.lineTo(bx - 54, by - 16);
  ctx.lineTo(bx - 40, by - 8);
  ctx.lineTo(bx - 24, by - 30);
  ctx.lineTo(bx - 10, by - 22);
  ctx.lineTo(bx + 6, by - 52);
  ctx.lineTo(bx + 6, by + 8);
  ctx.lineTo(bx - 70, by + 8);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(123, 30, 38, 0.3)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
}

function drawVinylEdge(ctx: AnyCanvas2D): void {
  ctx.save();
  ctx.fillStyle = '#1A1514';
  ctx.beginPath();
  ctx.arc(14, 1540, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
  ctx.lineWidth = 1.5;
  for (const r of [18, 30, 42]) {
    ctx.beginPath();
    ctx.arc(14, 1540, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawTicketStubForegroundMotif(
  ctx: AnyCanvas2D,
  template: PhotoboothTemplate,
): void {
  if (template.motif !== 'ticket-stub-maroon') return;
  drawCameraSticker(ctx);
  drawDriedFlower(ctx);
  drawCheckerPatch(ctx);
  drawTornCorner(ctx);
  drawVinylEdge(ctx);
  fillStar(ctx, 40, 196, 14, '#D98A93');
  fillStar(ctx, 526, 536, 20, '#E4CCA0');
  fillStar(ctx, 508, 868, 14, '#E4CCA0');
  fillStar(ctx, 560, 150, 10, '#EFE6D2');
}
