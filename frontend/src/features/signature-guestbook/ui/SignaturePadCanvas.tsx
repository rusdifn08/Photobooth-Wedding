import { ArrowCounterClockwise, Trash } from '@phosphor-icons/react';
import { type PointerEvent, useRef, useState } from 'react';
import {
  type SignaturePoint,
  type SignatureStroke,
  strokePointsToSvgPath,
} from '#entities/guest-wish/index.ts';
import { generateSessionId, sanitizeGuestWish } from '#shared/lib/index.ts';
import { type StrokeWidthOption, WishInkSelector } from '#shared/ui/index.ts';

export interface SignaturePadCanvasProps {
  strokes: SignatureStroke[];
  wishText: string;
  inkLabel?: string;
  undoLabel?: string;
  clearLabel?: string;
  wishPlaceholder?: string;
  onAddStroke: (stroke: SignatureStroke) => void;
  onUndo: () => void;
  onClear: () => void;
  onWishChange: (next: string) => void;
}

const WIDTH_MAP: Record<StrokeWidthOption, number> = {
  thin: 4,
  medium: 7,
  bold: 12,
};

export function SignaturePadCanvas({
  strokes,
  wishText,
  inkLabel = 'Select Ink',
  undoLabel = 'Undo',
  clearLabel = 'Clear',
  wishPlaceholder = 'Write a short wish...',
  onAddStroke,
  onUndo,
  onClear,
  onWishChange,
}: SignaturePadCanvasProps) {
  const [inkColor, setInkColor] = useState('#1A1816');
  const [strokeWidth, setStrokeWidth] = useState<StrokeWidthOption>('medium');
  const [activePoints, setActivePoints] = useState<SignaturePoint[]>([]);
  const drawingRef = useRef(false);

  const extractPoint = (e: PointerEvent<SVGSVGElement>): SignaturePoint => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: Math.round(((e.clientX - rect.left) / Math.max(1, rect.width)) * 500),
      y: Math.round(((e.clientY - rect.top) / Math.max(1, rect.height)) * 220),
      pressure: e.pressure || 0.5,
    };
  };

  const handlePointerDown = (e: PointerEvent<SVGSVGElement>) => {
    e.currentTarget.setPointerCapture?.(e.pointerId);
    drawingRef.current = true;
    setActivePoints([extractPoint(e)]);
  };

  const handlePointerMove = (e: PointerEvent<SVGSVGElement>) => {
    if (!drawingRef.current) return;
    setActivePoints((prev) => [...prev, extractPoint(e)]);
  };

  const handlePointerUp = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    if (activePoints.length > 0) {
      onAddStroke({
        id: generateSessionId(),
        color: inkColor,
        size: WIDTH_MAP[strokeWidth],
        points: activePoints,
      });
    }
    setActivePoints([]);
  };

  const livePath = strokePointsToSvgPath(activePoints, WIDTH_MAP[strokeWidth]);

  return (
    <div className="flex flex-col gap-4">
      <WishInkSelector
        label={inkLabel}
        inkColor={inkColor}
        strokeWidth={strokeWidth}
        onInkChange={setInkColor}
        onStrokeWidthChange={setStrokeWidth}
      />

      <div className="overflow-hidden rounded-[12px] border border-hairline-strong bg-[#FDFBF7]">
        <svg
          viewBox="0 0 500 220"
          role="img"
          aria-label="Freehand signature pad"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="h-[190px] w-full touch-none cursor-crosshair"
        >
          {/* Subtle stationery baseline guides */}
          {[70, 125, 180].map((y) => (
            <line
              key={`guide-${y}`}
              x1={24}
              y1={y}
              x2={476}
              y2={y}
              stroke="#8C6D3F"
              strokeOpacity={0.2}
              strokeWidth={1}
              strokeDasharray="4 6"
            />
          ))}
          {strokes.map((s) => (
            <path key={s.id} d={strokePointsToSvgPath(s.points, s.size)} fill={s.color} />
          ))}
          {livePath && <path d={livePath} fill={inkColor} />}
        </svg>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onUndo}
          disabled={strokes.length === 0}
          className="inline-flex min-h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-[8px] border border-hairline bg-elevated px-4 font-sans text-xs font-semibold text-ink disabled:opacity-40"
        >
          <ArrowCounterClockwise size={16} weight="regular" />
          <span>{undoLabel}</span>
        </button>
        <button
          type="button"
          onClick={onClear}
          disabled={strokes.length === 0}
          className="inline-flex min-h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-[8px] border border-hairline bg-elevated px-4 font-sans text-xs font-semibold text-danger disabled:opacity-40"
        >
          <Trash size={16} weight="regular" />
          <span>{clearLabel}</span>
        </button>
      </div>

      <input
        type="text"
        value={wishText}
        maxLength={140}
        onChange={(e) => onWishChange(sanitizeGuestWish(e.target.value, 140))}
        placeholder={wishPlaceholder}
        className="min-h-14 w-full rounded-[8px] border border-hairline bg-elevated px-4 font-sans text-sm text-ink placeholder:text-ink-muted focus:border-brass focus:outline-none"
      />
    </div>
  );
}
