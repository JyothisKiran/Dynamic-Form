import type { FormSchema } from "../form/Form";

const DB_NAME = "dynamic-form-db";
const DB_VERSION = 1;
const STORE_NAME = "forms";

export interface StoredForm extends FormSchema {
  id: string;
  createdAt: number;
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };

    request.onsuccess = () => {
      resolve(request.result);
    };

    request.onerror = () => {
      reject(request.error);
    };
  });
}

function transaction(storeName: string, mode: IDBTransactionMode) {
  return openDatabase().then((db) => db.transaction(storeName, mode).objectStore(storeName));
}

export async function saveForm(schema: Omit<StoredForm, "createdAt">): Promise<StoredForm> {
  const savedForm: StoredForm = {
    ...schema,
    createdAt: Date.now(),
  };

  const store = await transaction(STORE_NAME, "readwrite");

  return new Promise((resolve, reject) => {
    const request = store.put(savedForm);
    request.onsuccess = () => resolve(savedForm);
    request.onerror = () => reject(request.error);
  });
}

export async function listForms(): Promise<StoredForm[]> {
  const store = await transaction(STORE_NAME, "readonly");
  return new Promise((resolve, reject) => {
    const request = store.getAll();
    request.onsuccess = () => resolve(request.result as StoredForm[]);
    request.onerror = () => reject(request.error);
  });
}

export async function getForm(id: string): Promise<StoredForm | undefined> {
  const store = await transaction(STORE_NAME, "readonly");
  return new Promise((resolve, reject) => {
    const request = store.get(id);
    request.onsuccess = () => resolve(request.result as StoredForm | undefined);
    request.onerror = () => reject(request.error);
  });
}

export async function deleteForm(id: string): Promise<void> {
  const store = await transaction(STORE_NAME, "readwrite");
  return new Promise((resolve, reject) => {
    const request = store.delete(id);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

export async function clearForms(): Promise<void> {
  const store = await transaction(STORE_NAME, "readwrite");
  return new Promise((resolve, reject) => {
    const request = store.clear();
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}
