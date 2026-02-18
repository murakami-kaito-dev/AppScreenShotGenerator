/** スクリーンショット画像のバリデーション */

const ALLOWED_TYPES = ["image/png", "image/jpeg"];
const RECOMMENDED_WIDTH = 1284;
const RECOMMENDED_HEIGHT = 2778;

export interface ValidationResult {
  valid: boolean;
  error?: string;
  warning?: string;
}

/** ファイル形式チェック */
export function validateFileType(file: File): ValidationResult {
  if (!ALLOWED_TYPES.includes(file.type)) {
    return {
      valid: false,
      error: `対応していない画像形式です（${file.type || "不明"}）。PNG または JPEG を使用してください。`,
    };
  }
  return { valid: true };
}

/** サイズチェック（警告のみ、アップロードは許可） */
export function validateImageSize(
  width: number,
  height: number
): ValidationResult {
  if (width !== RECOMMENDED_WIDTH || height !== RECOMMENDED_HEIGHT) {
    return {
      valid: true,
      warning: `推奨サイズは ${RECOMMENDED_WIDTH}×${RECOMMENDED_HEIGHT} です（現在: ${width}×${height}）。画像はcontain方式で配置されます。`,
    };
  }
  return { valid: true };
}
