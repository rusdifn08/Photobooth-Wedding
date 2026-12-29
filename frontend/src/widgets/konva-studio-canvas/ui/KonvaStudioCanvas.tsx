import type Konva from 'konva';
import { useEffect, useRef, useState } from 'react';
import { Group, Image as KonvaImage, Layer, Path, Rect, Stage, Text } from 'react-konva';
import { type SignatureStroke, strokePointsToSvgPath } from '#entities/guest-wish/index.ts';
import {
  type EventTemplateVariables,
  interpolateTemplateText,
  type PhotoboothTemplate,
} from '#entities/photobooth-template/index.ts';
import type { StudioStickerNode } from '#features/session-fsm/index.ts';
import { getFilterById } from '#features/webgl-filters/index.ts';

function useLoadedImage(url?: string): HTMLImageElement | null {
  const [image, setImage] = useState<HTMLImageElement | null>(null);

  useEffect(() => {
    if (!url) {
      setImage(null);
      return;
    }
    let active = true;
    const img = new window.Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (active) setImage(img);
    };
    img.onerror = () => {
      if (active) setImage(null);
    };
    img.src = url;
    return () => {
      active = false;
      img.src = '';
    };
  }, [url]);

  return image;
}

interface SlotNodeProps {
  imageUrl?: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  radius: number;
  selected: boolean;
  strokeColor?: string;
  strokeWidth?: number;
  onTap: () => void;
}

function StudioPhotoSlotNode({
  imageUrl,
  x,
  y,
  width,
  height,
  rotation,
  radius,
  selected,
  strokeColor,
  strokeWidth,
  onTap,
}: SlotNodeProps) {
  const img = useLoadedImage(imageUrl);

  return (
    <Group
      x={x + width / 2}
      y={y + height / 2}
      rotation={rotation}
      offsetX={width / 2}
      offsetY={height / 2}
      onClick={onTap}
      onTap={onTap}
    >
      <Rect width={width} height={height} cornerRadius={radius} fill="#E5DCCB" />
      {img && <KonvaImage image={img} width={width} height={height} cornerRadius={radius} />}
      <Rect
        width={width}
        height={height}
        cornerRadius={radius}
        stroke={selected ? '#D4B47A' : (strokeColor ?? 'rgba(122,92,48,0.3)')}
        strokeWidth={selected ? 10 : (strokeWidth ?? 2)}
      />
    </Group>
  );
}

export interface KonvaStudioCanvasProps {
  template: PhotoboothTemplate;
  variables: EventTemplateVariables;
  slotUrls: Record<number, string | undefined>;
  filterId: string;
  stickers: StudioStickerNode[];
  signatures: SignatureStroke[];
  onSwapSlots: (a: number, b: number) => void;
  onUpdateSticker: (id: string, patch: Partial<StudioStickerNode>) => void;
  onRemoveSticker: (id: string) => void;
}

export function KonvaStudioCanvas({
  template,
  variables,
  slotUrls,
  filterId,
  stickers,
  signatures,
  onSwapSlots,
  onUpdateSticker,
  onRemoveSticker,
}: KonvaStudioCanvasProps) {
  const stageRef = useRef<Konva.Stage | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [containerWidth, setContainerWidth] = useState(340);
  const [swapSourceIndex, setSwapSourceIndex] = useState<number | null>(null);
  const { widthPx, heightPx } = template.format;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      if (el.clientWidth > 0) setContainerWidth(el.clientWidth);
    };
    update();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const maxStageW = Math.min(Math.max(240, containerWidth - 16), widthPx > heightPx ? 560 : 340);
  const maxStageH = containerWidth < 480 ? 380 : widthPx > heightPx ? 420 : 540;
  const scale = Math.min(maxStageW / widthPx, maxStageH / heightPx);
  const activeFilter = getFilterById(filterId);

  useEffect(() => {
    return () => {
      stageRef.current?.destroyChildren();
    };
  }, []);

  const handleSlotTap = (slotIndex: number) => {
    if (swapSourceIndex === null) {
      setSwapSourceIndex(slotIndex);
      return;
    }
    if (swapSourceIndex !== slotIndex) {
      onSwapSlots(swapSourceIndex, slotIndex);
    }
    setSwapSourceIndex(null);
  };

  return (
    <div ref={containerRef} className="flex w-full flex-col items-center gap-3">
      <div
        className="optical-photo-frame overflow-hidden rounded-[8px] border border-hairline"
        style={{ filter: activeFilter.cssFilterFallback }}
      >
        <Stage
          ref={stageRef}
          width={Math.round(widthPx * scale)}
          height={Math.round(heightPx * scale)}
          scaleX={scale}
          scaleY={scale}
        >
          <Layer>
            <Rect width={widthPx} height={heightPx} fill={template.layers.background.color} />

            {template.layers.photoSlots.map((slot) => (
              <StudioPhotoSlotNode
                key={`slot-${slot.index}`}
                imageUrl={slotUrls[slot.index]}
                x={slot.x}
                y={slot.y}
                width={slot.width}
                height={slot.height}
                rotation={slot.rotation}
                radius={slot.clipShape === 'arch' ? slot.width / 2 : slot.radius}
                selected={swapSourceIndex === slot.index}
                strokeColor={slot.borderStroke?.color}
                strokeWidth={slot.borderStroke?.widthPx}
                onTap={() => handleSlotTap(slot.index)}
              />
            ))}

            {template.layers.dynamicTexts.map((txt) => (
              <Text
                key={txt.id}
                text={interpolateTemplateText(txt.content, variables)}
                x={txt.align === 'center' ? 0 : txt.x}
                y={txt.y - txt.fontSize / 2}
                width={txt.align === 'center' ? widthPx : undefined}
                align={txt.align}
                fontFamily={txt.fontFamily}
                fontSize={txt.fontSize}
                fontStyle={txt.fontStyle}
                fill={txt.color}
              />
            ))}

            {signatures.map((sig) => (
              <Path
                key={sig.id}
                x={template.layers.signatureZone?.x ?? widthPx * 0.12}
                y={template.layers.signatureZone?.y ?? heightPx - 240}
                scaleX={(template.layers.signatureZone?.width ?? widthPx * 0.76) / 500}
                scaleY={(template.layers.signatureZone?.height ?? 180) / 220}
                data={strokePointsToSvgPath(sig.points, sig.size)}
                fill={sig.color}
              />
            ))}

            {stickers.map((sticker) => (
              <Group
                key={sticker.id}
                x={sticker.x}
                y={sticker.y}
                draggable
                onDragEnd={(e) => {
                  onUpdateSticker(sticker.id, { x: e.target.x(), y: e.target.y() });
                }}
              >
                <Rect
                  width={220}
                  height={68}
                  cornerRadius={34}
                  fill="#1B1815"
                  stroke="#D4B47A"
                  strokeWidth={3}
                />
                <Text
                  text={sticker.label}
                  width={180}
                  height={68}
                  verticalAlign="middle"
                  align="center"
                  fontFamily="Instrument Sans"
                  fontSize={24}
                  fontStyle="bold"
                  fill="#FDFBF7"
                />
                <Text
                  text="×"
                  x={178}
                  y={0}
                  width={42}
                  height={68}
                  verticalAlign="middle"
                  align="center"
                  fontSize={30}
                  fill="#E4CCA0"
                  onClick={() => onRemoveSticker(sticker.id)}
                  onTap={() => onRemoveSticker(sticker.id)}
                />
              </Group>
            ))}
          </Layer>
        </Stage>
      </div>
      <p className="text-center font-mono text-[10px] tracking-[0.12em] text-ink-muted uppercase sm:text-[11px] sm:tracking-[0.14em]">
        {swapSourceIndex !== null
          ? `Pilih foto tujuan untuk ditukar dengan Pose ${swapSourceIndex + 1}`
          : 'Ketuk 2 foto untuk menukar • Geser stiker untuk memindah'}
      </p>
    </div>
  );
}
