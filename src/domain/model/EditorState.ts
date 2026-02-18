import { Template } from "../template/Template";

/** アプリ全体の状態 */
export interface EditorState {
  template: Template | null;
  screenshotFile: File | null;
  screenshotImage: HTMLImageElement | null;
  mockImage: HTMLImageElement | null;
  warning: string | null;
  error: string | null;
  isLoading: boolean;
}

export const initialEditorState: EditorState = {
  template: null,
  screenshotFile: null,
  screenshotImage: null,
  mockImage: null,
  warning: null,
  error: null,
  isLoading: true,
};
