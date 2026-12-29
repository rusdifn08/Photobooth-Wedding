import type { PhotoboothTemplate } from '../../model/template.types.ts';
import type { AnyCanvas2D } from './renderLuxuryAndPrintMotifs.ts';

export function drawHeritageAndAnalogBackgroundMotif(
  ctx: AnyCanvas2D,
  template: PhotoboothTemplate,
): void {
  const { widthPx: w, heightPx: h } = template.format;
  const motif = template.motif;

  if (motif === 'batik-kawung') {
    ctx.save();
    ctx.strokeStyle = 'rgba(223, 195, 141, 0.14)';
    ctx.lineWidth = 1.4;
    const step = 64;
    for (let y = 0; y <= h + step; y += step) {
      for (let x = 0; x <= w + step; x += step) {
        ctx.beginPath();
        ctx.ellipse(x + 12, y, 14, 7, 0, 0, Math.PI * 2);
        ctx.ellipse(x - 12, y, 14, 7, 0, 0, Math.PI * 2);
        ctx.ellipse(x, y + 12, 7, 14, 0, 0, Math.PI * 2);
        ctx.ellipse(x, y - 12, 7, 14, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  if (motif === 'film-sprockets') {
    ctx.save();
    ctx.fillStyle = '#E8E3D9';
    const holeW = 24;
    const holeH = 34;
    for (let y = 48; y < h - 48; y += 68) {
      ctx.fillRect(20, y, holeW, holeH);
      ctx.fillRect(w - 20 - holeW, y, holeW, holeH);
    }
    ctx.fillStyle = '#E5A94C';
    ctx.font = '600 18px "JetBrains Mono", monospace';
    ctx.fillText('34A', 76, 94);
    ctx.fillText('35A', 76, 572);
    ctx.fillText('36A', 76, 1050);
    ctx.restore();
  }

  if (motif === 'guestbook-ruled') {
    ctx.save();
    ctx.strokeStyle = 'rgba(122, 92, 48, 0.25)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 6; i += 1) {
      const y = 370 + i * 104;
      ctx.beginPath();
      ctx.moveTo(988, y);
      ctx.lineTo(1704, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  if (motif === 'vintage-postcard') {
    ctx.save();
    ctx.strokeStyle = 'rgba(110, 83, 44, 0.45)';
    ctx.lineWidth = 2;
    ctx.strokeRect(42, 42, w - 84, h - 84);
    // Postage stamp outline top right
    ctx.strokeRect(w - 220, 62, 124, 88);
    ctx.beginPath();
    ctx.arc(w - 260, 106, 38, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

export function drawHeritageAndAnalogForegroundMotif(
  ctx: AnyCanvas2D,
  template: PhotoboothTemplate,
): void {
  const { widthPx: w, heightPx: h } = template.format;
  const motif = template.motif;

  if (motif === 'botanical-sage' || motif === 'archway-floral') {
    ctx.save();
    ctx.strokeStyle = 'rgba(61, 84, 62, 0.42)';
    ctx.fillStyle = 'rgba(111, 130, 111, 0.22)';
    ctx.lineWidth = 1.6;
    const clusters = [
      { cx: 56, cy: 56, dir: 1 },
      { cx: w - 56, cy: 56, dir: -1 },
    ];
    for (const c of clusters) {
      ctx.beginPath();
      ctx.moveTo(c.cx, c.cy);
      ctx.quadraticCurveTo(c.cx + c.dir * 38, c.cy + 14, c.cx + c.dir * 72, c.cy + 4);
      ctx.stroke();
      for (let i = 1; i <= 3; i += 1) {
        ctx.beginPath();
        ctx.ellipse(c.cx + c.dir * i * 20, c.cy + 10, 10, 5, c.dir * 0.45, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  if (motif === 'scrapbook-tape') {
    ctx.save();
    ctx.fillStyle = 'rgba(218, 198, 170, 0.62)';
    for (const slot of template.layers.photoSlots) {
      ctx.save();
      ctx.translate(slot.x + slot.width / 2, slot.y);
      ctx.rotate((slot.rotation * Math.PI) / 180);
      ctx.fillRect(-52, -16, 104, 30);
      ctx.restore();
    }
    ctx.restore();
  }

  if (motif === 'chrome-sparkle') {
    ctx.save();
    ctx.fillStyle = 'rgba(241, 244, 248, 0.85)';
    const stars = [
      [58, 56, 16],
      [w - 64, 58, 12],
      [78, h - 180, 18],
      [w - 78, h - 220, 14],
    ] as const;
    for (const [cx, cy, r] of stars) {
      ctx.beginPath();
      ctx.moveTo(cx, cy - r);
      ctx.quadraticCurveTo(cx, cy, cx + r, cy);
      ctx.quadraticCurveTo(cx, cy, cx, cy + r);
      ctx.quadraticCurveTo(cx, cy, cx - r, cy);
      ctx.quadraticCurveTo(cx, cy, cx, cy - r);
      ctx.fill();
    }
    ctx.restore();
  }

  if (motif === 'polaroid-classic') {
    ctx.save();
    ctx.strokeStyle = 'rgba(27, 24, 21, 0.08)';
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 24, w - 48, h - 48);
    ctx.restore();
  }
}
