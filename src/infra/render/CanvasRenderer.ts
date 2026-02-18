import { Template } from "@/domain/template/Template";
import { containFit } from "./containFit";

/** Canvas 2D 描画 — 背景 → モック → スクショ の順で描画 */
export function renderToCanvas(
  canvas: HTMLCanvasElement,
  template: Template,
  mockImage: HTMLImageElement | null,
  screenshotImage: HTMLImageElement | null
): void {
  const { canvasSize, background, deviceMock, screenSlot } = template;
  canvas.width = canvasSize.width;
  canvas.height = canvasSize.height;

  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context not available");

  // 1. 背景
  ctx.fillStyle = background.color;
  ctx.fillRect(0, 0, canvasSize.width, canvasSize.height);

  // 2. スクショ画像（モックの下に描画 → モックフレームで覆う）
  if (screenshotImage) {
    const fit = containFit(
      screenshotImage.naturalWidth,
      screenshotImage.naturalHeight,
      screenSlot
    );
    ctx.drawImage(screenshotImage, fit.x, fit.y, fit.w, fit.h);
  }

  // 3. 端末モック画像（フレームが上に来る）
  if (mockImage) {
    ctx.drawImage(
      mockImage,
      deviceMock.x,
      deviceMock.y,
      deviceMock.w,
      deviceMock.h
    );
  }
}
