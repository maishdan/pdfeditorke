import type { DocState } from "./types";

const DB_NAME = "daniwest-pdf-studio";
const STORE = "files";
const STATE_KEY = "dps.state.v1";
const DOCS_INDEX_KEY = "dps.docs.index.v1";

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(STORE)) req.result.createObjectStore(STORE);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveFileBytes(id: string, bytes: Uint8Array) {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).put(bytes, id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  db.close();
}

export async function loadFileBytes(id: string): Promise<Uint8Array | null> {
  try {
    const db = await openDb();
    const value = await new Promise<Uint8Array | null>((resolve, reject) => {
      const tx = db.transaction(STORE, "readonly");
      const req = tx.objectStore(STORE).get(id);
      req.onsuccess = () => resolve((req.result as Uint8Array) ?? null);
      req.onerror = () => reject(req.error);
    });
    db.close();
    return value;
  } catch {
    return null;
  }
}

export async function deleteFileBytes(id: string) {
  try {
    const db = await openDb();
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).delete(id);
    db.close();
  } catch {
    /* ignore */
  }
}

export function saveDocState(state: DocState) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify(state));
    updateDocsIndex(state);
  } catch {
    /* quota */
  }
}

export function loadDocState(): DocState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STATE_KEY);
    return raw ? (JSON.parse(raw) as DocState) : null;
  } catch {
    return null;
  }
}

export function clearDocState() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(STATE_KEY);
}

function updateDocsIndex(doc: DocState) {
  const docs = getAllDocs();
  const idx = docs.findIndex((d) => d.id === doc.id);
  if (idx >= 0) docs[idx] = doc;
  else docs.push(doc);
  localStorage.setItem(DOCS_INDEX_KEY, JSON.stringify(docs));
}

export function getAllDocs(): DocState[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(DOCS_INDEX_KEY);
    return raw ? (JSON.parse(raw) as DocState[]) : [];
  } catch {
    return [];
  }
}

export function deleteDocPermanently(id: string) {
  if (typeof window === "undefined") return;
  const docs = getAllDocs().filter((d) => d.id !== id);
  localStorage.setItem(DOCS_INDEX_KEY, JSON.stringify(docs));
  deleteFileBytes(id);
}

export function updateDocMetadata(id: string, patch: Partial<DocState>) {
  if (typeof window === "undefined") return;
  const docs = getAllDocs();
  const idx = docs.findIndex((d) => d.id === id);
  if (idx >= 0) {
    docs[idx] = { ...docs[idx]!, ...patch, updatedAt: Date.now() };
    localStorage.setItem(DOCS_INDEX_KEY, JSON.stringify(docs));
    // If it's the current active doc, update it too
    const active = loadDocState();
    if (active && active.id === id) {
      saveDocState(docs[idx]!);
    }
  }
}
