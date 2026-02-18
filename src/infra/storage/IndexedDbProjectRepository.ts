import { openDB, DBSchema } from "idb";
import { ProjectRepository, SavedProject } from "./ProjectRepository";

interface AppDB extends DBSchema {
  projects: {
    key: string;
    value: {
      id: string;
      templateId: string;
      screenshotBlob: Blob | null;
    };
  };
}

const DB_NAME = "app-screenshot-generator";
const DB_VERSION = 1;
const PROJECT_KEY = "default";

function getDb() {
  return openDB<AppDB>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains("projects")) {
        db.createObjectStore("projects", { keyPath: "id" });
      }
    },
  });
}

export class IndexedDbProjectRepository implements ProjectRepository {
  async save(project: SavedProject): Promise<void> {
    const db = await getDb();
    await db.put("projects", {
      id: PROJECT_KEY,
      templateId: project.templateId,
      screenshotBlob: project.screenshotBlob,
    });
  }

  async load(): Promise<SavedProject | null> {
    const db = await getDb();
    const record = await db.get("projects", PROJECT_KEY);
    if (!record) return null;
    return {
      templateId: record.templateId,
      screenshotBlob: record.screenshotBlob,
    };
  }
}
