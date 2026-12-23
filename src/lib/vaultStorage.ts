'use client';

export const AURA_DB_NAME = 'AuraVIPSecretLoungeDB_v5';
export const AURA_STORE_NAME = 'aura_v5_store';

function openAuraDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(AURA_DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(AURA_STORE_NAME)) {
        db.createObjectStore(AURA_STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function idbSet<T>(key: string, value: T): Promise<void> {
  try {
    const db = await openAuraDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(AURA_STORE_NAME, 'readwrite');
      tx.objectStore(AURA_STORE_NAME).put(value, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch (err) {
    console.warn('idbSet failed:', key, err);
  }
}

export async function idbGet<T>(key: string): Promise<T | undefined> {
  try {
    const db = await openAuraDB();
    return await new Promise<T | undefined>((resolve, reject) => {
      const tx = db.transaction(AURA_STORE_NAME, 'readonly');
      const req = tx.objectStore(AURA_STORE_NAME).get(key);
      req.onsuccess = () => resolve(req.result as T | undefined);
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.warn('idbGet failed:', key, err);
    return undefined;
  }
}

export async function idbDelete(key: string): Promise<void> {
  try {
    const db = await openAuraDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(AURA_STORE_NAME, 'readwrite');
      tx.objectStore(AURA_STORE_NAME).delete(key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch (err) {
    console.warn('idbDelete failed:', key, err);
  }
}

export function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const val = bytes / Math.pow(1024, i);
  return `${val >= 10 || i === 0 ? val.toFixed(0) : val.toFixed(1)} ${units[i]}`;
}

export function fileToDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}
