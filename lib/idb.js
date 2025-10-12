import { openDB } from 'idb';

const DB_NAME = 'codeverse-db';
const STORE = 'projects';

async function getDb() {
  return openDB(DB_NAME, 1, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
    },
  });
}

export async function saveProjectLocally(projectId, files) {
  const db = await getDb();
  await db.put(STORE, files, projectId || 'local');
}

export async function loadProjectLocally(projectId) {
  const db = await getDb();
  return db.get(STORE, projectId || 'local');
}
