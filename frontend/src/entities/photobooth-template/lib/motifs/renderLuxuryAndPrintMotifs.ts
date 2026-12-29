import type { PhotoboothTemplate } from '../../model/template.types.ts';

export type AnyCanvas2D = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

function createChampagneGradient(ctx: AnyCanvas2D, width: number, height: number): CanvasGradient {
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, '#B89558');
  grad.addColorStop(0.5, '#DFC38D');
  grad.addColorStop(1, '#9E7B42');
  return grad;
}

export function drawLuxuryAndPrintBackgroundMotif(
  ctx: AnyCanvas2D,
  template: PhotoboothTemplate,
): void {
  const { widthPx: w, heightPx: h } = template.format;
  const motif = template.motif;

  if (motif === 'nocturne-gold-foil') {
    const glow = ctx.createRadialGradient(w * 0.5, h * 0.12, 20, w * 0.5, h * 0.12, w * 0.9);
    glow.addColorStop(0, 'rgba(212, 180, 122, 0.14)');
    glow.addColorStop(1, 'rgba(212, 180, 122, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);
  }

  if (motif === 'newspaper-masthead') {
    ctx.strokeStyle = '#1A1816';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(72, 60);
    ctx.lineTo(w - 72, 60);
    ctx.stroke();

    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(72, 68);
    ctx.lineTo(w - 72, 68);
    ctx.moveTo(72, 224);
    ctx.lineTo(w - 72, 224);
    ctx.moveTo(72, 344);
    ctx.lineTo(w - 72, 344);
    ctx.stroke();

    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(26,24,22,0.35)';
    ctx.strokeRect(752, 1120, 376, 480);
  }

  if (motif === 'swiss-gallery') {
    ctx.strokeStyle = 'rgba(27, 24, 21, 0.22)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(96, 114);
    ctx.lineTo(w - 96, 114);
    ctx.moveTo(96, 1052);
    ctx.lineTo(w - 96, 1052);
    ctx.stroke();
  }
}

export function drawLuxuryAndPrintForegroundMotif(
  ctx: AnyCanvas2D,
  template: PhotoboothTemplate,
): void {
  const { widthPx: w, heightPx: h } = template.format;
  const motif = template.motif;

  if (motif === 'double-brass-frame' || motif === 'nocturne-gold-foil') {
    const grad = createChampagneGradient(ctx, w, h);
    ctx.save();
    ctx.strokeStyle = grad;
    ctx.lineWidth = 3;
    ctx.strokeRect(24, 24, w - 48, h - 48);
    ctx.lineWidth = 1.2;
    ctx.strokeRect(32, 32, w - 64, h - 64);

    // Subtle diamond divider above couple name
    const cy = h - 340;
    ctx.beginPath();
    ctx.moveTo(w * 0.22, cy);
    ctx.lineTo(w * 0.46, cy);
    ctx.moveTo(w * 0.54, cy);
    ctx.lineTo(w * 0.78, cy);
    ctx.stroke();
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(w * 0.5, cy - 6);
    ctx.lineTo(w * 0.5 + 6, cy);
    ctx.lineTo(w * 0.5, cy + 6);
    ctx.lineTo(w * 0.5 - 6, cy);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  if (motif === 'silk-ribbon-arch') {
    const grad = createChampagneGradient(ctx, w, h);
    ctx.save();
    ctx.strokeStyle = grad;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(42, 42, w - 84, h - 84);
    ctx.restore();
  }

  if (motif === 'vogue-cover') {
    // Top subtle scrim for crisp white editorial masthead
    const topScrim = ctx.createLinearGradient(0, 0, 0, 420);
    topScrim.addColorStop(0, 'rgba(18, 17, 15, 0.46)');
    topScrim.addColorStop(1, 'rgba(18, 17, 15, 0)');
    ctx.fillStyle = topScrim;
    ctx.fillRect(0, 0, w, 420);

    // Bottom scrim for couple title
    const botScrim = ctx.createLinearGradient(0, h - 420, 0, h);
    botScrim.addColorStop(0, 'rgba(18, 17, 15, 0)');
    botScrim.addColorStop(1, 'rgba(18, 17, 15, 0.62)');
    ctx.fillStyle = botScrim;
    ctx.fillRect(0, h - 420, w, 420);

    // Decorative editorial barcode at bottom right
    ctx.save();
    ctx.fillStyle = 'rgba(253, 251, 247, 0.9)';
    const bx = w - 220;
    const by = h - 165;
    ctx.fillRect(bx - 12, by - 12, 160, 88);
    ctx.fillStyle = '#141311';
    for (let i = 0; i < 24; i += 1) {
      const barW = i % 3 === 0 ? 4 : 2;
      ctx.fillRect(bx + i * 5.6, by, barW, 56);
    }
    ctx.restore();
  }
}
