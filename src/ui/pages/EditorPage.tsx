"use client";

import { useEditorViewModel } from "@/viewmodel/useEditorViewModel";
import { ImageUploader } from "@/ui/components/ImageUploader";
import { CanvasPreview } from "@/ui/components/CanvasPreview";
import { DownloadButton } from "@/ui/components/DownloadButton";
import { WarningBanner } from "@/ui/components/WarningBanner";

export function EditorPage() {
  const { state, canvasRef, handleSetScreenshot, handleClearScreenshot, handleExportPng } =
    useEditorViewModel();

  if (state.isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-gray-500">読み込み中...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-4 py-3">
        <h1 className="text-lg font-bold text-gray-800">
          App Store スクリーンショットメーカー
        </h1>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        {/* 画像アップロード */}
        <section>
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-sm font-medium text-gray-600">
              スクリーンショットをアップロード
            </h2>
            {state.screenshotImage && (
              <button
                type="button"
                onClick={handleClearScreenshot}
                className="text-sm text-red-500 hover:text-red-700 transition-colors"
              >
                画像を削除
              </button>
            )}
          </div>
          <ImageUploader onFileSelected={handleSetScreenshot} />
        </section>

        {/* 警告・エラー */}
        <WarningBanner message={state.error} type="error" />
        <WarningBanner message={state.warning} type="warning" />

        {/* プレビュー */}
        <section>
          <h2 className="text-sm font-medium text-gray-600 mb-2">
            プレビュー
          </h2>
          <CanvasPreview canvasRef={canvasRef} />
        </section>

        {/* ダウンロード */}
        <section>
          <DownloadButton
            onClick={handleExportPng}
            disabled={!state.screenshotImage}
          />
        </section>
      </main>
    </div>
  );
}
