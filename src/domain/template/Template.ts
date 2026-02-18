/** Template型定義 — テンプレートJSON の型 */

export interface Size {
  width: number;
  height: number;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Background {
  color: string;
}

export interface DeviceMock {
  src: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Template {
  id: string;
  name: string;
  canvasSize: Size;
  background: Background;
  deviceMock: DeviceMock;
  screenSlot: Rect;
}
