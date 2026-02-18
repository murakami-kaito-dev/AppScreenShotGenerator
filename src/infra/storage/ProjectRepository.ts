/** プロジェクト保存/復元のインターフェース */
export interface SavedProject {
  templateId: string;
  screenshotBlob: Blob | null;
}

export interface ProjectRepository {
  save(project: SavedProject): Promise<void>;
  load(): Promise<SavedProject | null>;
}
