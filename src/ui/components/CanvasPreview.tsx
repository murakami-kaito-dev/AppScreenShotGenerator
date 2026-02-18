"use client";

import { RefObject } from "react";

interface Props {
  canvasRef: RefObject<HTMLCanvasElement | null>;
}

export function CanvasPreview({ canvasRef }: Props) {
  return (
    <div className="flex justify-center">
      <canvas
        ref={canvasRef}
        className="border border-gray-200 rounded-lg shadow-sm"
        style={{
          maxWidth: "100%",
          height: "auto",
          maxHeight: "70vh",
        }}
      />
    </div>
  );
}
