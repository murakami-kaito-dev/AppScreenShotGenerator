import { EditorState } from "@/domain/model/EditorState";
import {
  validateFileType,
  validateImageSize,
} from "@/domain/constraints/screenshotValidation";
import { loadImageFromFile, ImageMeta } from "@/infra/assets/ImageLoader";
import { ProjectRepository, SavedProject } from "@/infra/storage/ProjectRepository";
import { Template } from "@/domain/template/Template";

/** 状態パッチを返す設計（自身は状態を持たない） */

export async function setScreenshot(
  file: File
): Promise<Partial<EditorState>> {
  // 1. ファイル形式チェック
  const typeResult = validateFileType(file);
  if (!typeResult.valid) {
    return { error: typeResult.error, warning: null };
  }

  // 2. 画像読み込み
  let meta: ImageMeta;
  try {
    meta = await loadImageFromFile(file);
  } catch {
    return { error: "画像の読み込みに失敗しました。", warning: null };
  }

  // 3. サイズチェック（警告のみ）
  const sizeResult = validateImageSize(meta.width, meta.height);

  return {
    screenshotFile: file,
    screenshotImage: meta.image,
    warning: sizeResult.warning ?? null,
    error: null,
  };
}

export async function saveProject(
  repo: ProjectRepository,
  state: EditorState
): Promise<void> {
  const saved: SavedProject = {
    templateId: state.template?.id ?? "",
    screenshotBlob: state.screenshotFile ?? null,
  };
  await repo.save(saved);
}

export async function loadProject(
  repo: ProjectRepository,
  template: Template
): Promise<Partial<EditorState>> {
  const saved = await repo.load();
  if (!saved || !saved.screenshotBlob) {
    return { template, isLoading: false };
  }

  // Blob → File → 画像読み込み
  const file = new File([saved.screenshotBlob], "restored.png", {
    type: saved.screenshotBlob.type || "image/png",
  });

  const patch = await setScreenshot(file);
  return { ...patch, template, isLoading: false };
}
