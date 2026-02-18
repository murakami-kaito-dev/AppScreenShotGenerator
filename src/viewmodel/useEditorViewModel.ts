"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { EditorState, initialEditorState } from "@/domain/model/EditorState";
import { parseTemplate } from "@/domain/template/templateSchema";
import { loadImageFromUrl } from "@/infra/assets/ImageLoader";
import { renderToCanvas } from "@/infra/render/CanvasRenderer";
import { exportPng } from "@/infra/export/PngExporter";
import { IndexedDbProjectRepository } from "@/infra/storage/IndexedDbProjectRepository";
import * as EditorUseCase from "@/usecases/EditorUseCase";
import templateJson from "@/templates/basic_center_6_5.json";

const repo = new IndexedDbProjectRepository();

export function useEditorViewModel() {
  const [state, setState] = useState<EditorState>(initialEditorState);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // 初期化: テンプレート読み込み + モック画像プリロード + 保存データ復元
  useEffect(() => {
    let cancelled = false;

    async function init() {
      try {
        const template = parseTemplate(templateJson);
        const mockImage = await loadImageFromUrl(template.deviceMock.src);

        if (cancelled) return;

        // IndexedDBから復元
        const patch = await EditorUseCase.loadProject(repo, template);

        if (cancelled) return;

        setState((prev) => ({
          ...prev,
          ...patch,
          mockImage,
          template,
          isLoading: false,
        }));
      } catch (err) {
        if (cancelled) return;
        setState((prev) => ({
          ...prev,
          error: "初期化に失敗しました。",
          isLoading: false,
        }));
        console.error(err);
      }
    }

    init();
    return () => { cancelled = true; };
  }, []);

  // 状態変更時にCanvas再描画
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !state.template) return;

    renderToCanvas(canvas, state.template, state.mockImage, state.screenshotImage);
  }, [state.template, state.mockImage, state.screenshotImage]);

  // スクショ設定
  const handleSetScreenshot = useCallback(async (file: File) => {
    const patch = await EditorUseCase.setScreenshot(file);
    setState((prev) => {
      const next = { ...prev, ...patch };
      // 自動保存
      EditorUseCase.saveProject(repo, next);
      return next;
    });
  }, []);

  // スクショ削除
  const handleClearScreenshot = useCallback(() => {
    setState((prev) => {
      const next: EditorState = {
        ...prev,
        screenshotFile: null,
        screenshotImage: null,
        warning: null,
        error: null,
      };
      EditorUseCase.saveProject(repo, next);
      return next;
    });
  }, []);

  // PNGエクスポート
  const handleExportPng = useCallback(async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    await exportPng(canvas, "appstore_screenshot.png");
  }, []);

  return {
    state,
    canvasRef,
    handleSetScreenshot,
    handleClearScreenshot,
    handleExportPng,
  };
}
