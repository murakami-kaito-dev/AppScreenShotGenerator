import { Rect } from "@/domain/template/Template";

/** contain方式でフィット計算（アスペクト比を維持してslot内に収まる最大サイズ） */
export function containFit(
  imgWidth: number,
  imgHeight: number,
  slot: Rect
): Rect {
  const imgAspect = imgWidth / imgHeight;
  const slotAspect = slot.w / slot.h;

  let drawW: number;
  let drawH: number;

  if (imgAspect > slotAspect) {
    // 画像が横長 → 幅に合わせる
    drawW = slot.w;
    drawH = slot.w / imgAspect;
  } else {
    // 画像が縦長 or 同じ → 高さに合わせる
    drawH = slot.h;
    drawW = slot.h * imgAspect;
  }

  const drawX = slot.x + (slot.w - drawW) / 2;
  const drawY = slot.y + (slot.h - drawH) / 2;

  return { x: drawX, y: drawY, w: drawW, h: drawH };
}
