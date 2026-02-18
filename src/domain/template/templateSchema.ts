import { Template } from "./Template";

/** JSON からテンプレートを安全にパースする */
export function parseTemplate(json: unknown): Template {
  if (typeof json !== "object" || json === null) {
    throw new Error("Template JSON must be an object");
  }

  const obj = json as Record<string, unknown>;

  const id = expectString(obj, "id");
  const name = expectString(obj, "name");
  const canvasSize = expectSize(obj, "canvasSize");
  const background = expectBackground(obj, "background");
  const deviceMock = expectDeviceMock(obj, "deviceMock");
  const screenSlot = expectRect(obj, "screenSlot");

  return { id, name, canvasSize, background, deviceMock, screenSlot };
}

function expectString(obj: Record<string, unknown>, key: string): string {
  const v = obj[key];
  if (typeof v !== "string") throw new Error(`"${key}" must be a string`);
  return v;
}

function expectNumber(obj: Record<string, unknown>, key: string): number {
  const v = obj[key];
  if (typeof v !== "number") throw new Error(`"${key}" must be a number`);
  return v;
}

function expectObj(obj: Record<string, unknown>, key: string): Record<string, unknown> {
  const v = obj[key];
  if (typeof v !== "object" || v === null) throw new Error(`"${key}" must be an object`);
  return v as Record<string, unknown>;
}

function expectSize(obj: Record<string, unknown>, key: string) {
  const s = expectObj(obj, key);
  return { width: expectNumber(s, "width"), height: expectNumber(s, "height") };
}

function expectBackground(obj: Record<string, unknown>, key: string) {
  const b = expectObj(obj, key);
  return { color: expectString(b, "color") };
}

function expectRect(obj: Record<string, unknown>, key: string) {
  const r = expectObj(obj, key);
  return {
    x: expectNumber(r, "x"),
    y: expectNumber(r, "y"),
    w: expectNumber(r, "w"),
    h: expectNumber(r, "h"),
  };
}

function expectDeviceMock(obj: Record<string, unknown>, key: string) {
  const d = expectObj(obj, key);
  return {
    src: expectString(d, "src"),
    x: expectNumber(d, "x"),
    y: expectNumber(d, "y"),
    w: expectNumber(d, "w"),
    h: expectNumber(d, "h"),
  };
}
