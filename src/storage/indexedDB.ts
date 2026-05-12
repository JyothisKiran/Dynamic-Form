import type { FormSchema } from "../form/Form";

const DB_NAME = "dynamic-form-db";
const DB_VERSION = 2;
const FORMS_STORE = "forms";
const SUBMISSIONS_STORE = "submissions";

export interface StoredForm extends FormSchema {
  id: string;
  createdAt: number;
}

export interface FormSubmission {
  id: string;
  formId: string;
  data: Record<string, string | string[]>;
  submittedAt: number;
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(FORMS_STORE)) {
        db.createObjectStore(FORMS_STORE, { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains(SUBMISSIONS_STORE)) {
        const store = db.createObjectStore(SUBMISSIONS_STORE, { keyPath: "id" });
        store.createIndex("formId", "formId", { unique: false });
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

  const store = await transaction(FORMS_STORE, "readwrite");

  return new Promise((resolve, reject) => {
    const request = store.put(savedForm);
    request.onsuccess = () => resolve(savedForm);
    request.onerror = () => reject(request.error);
  });
}

export async function listForms(): Promise<StoredForm[]> {
  const store = await transaction(FORMS_STORE, "readonly");
  return new Promise((resolve, reject) => {
    const request = store.getAll();
    request.onsuccess = () => resolve(request.result as StoredForm[]);
    request.onerror = () => reject(request.error);
  });
}

export async function getForm(id: string): Promise<StoredForm | undefined> {
  const store = await transaction(FORMS_STORE, "readonly");
  return new Promise((resolve, reject) => {
    const request = store.get(id);
    request.onsuccess = () => resolve(request.result as StoredForm | undefined);
    request.onerror = () => reject(request.error);
  });
}

export async function deleteForm(id: string): Promise<void> {
  const store = await transaction(FORMS_STORE, "readwrite");
  return new Promise((resolve, reject) => {
    const request = store.delete(id);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

export async function clearForms(): Promise<void> {
  const store = await transaction(FORMS_STORE, "readwrite");
  return new Promise((resolve, reject) => {
    const request = store.clear();
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

// Submission functions
export async function saveSubmission(formId: string, data: Record<string, string | string[]>): Promise<FormSubmission> {
  const submission: FormSubmission = {
    id: crypto.randomUUID?.() || `submission-${Date.now()}`,
    formId,
    data,
    submittedAt: Date.now(),
  };

  const store = await transaction(SUBMISSIONS_STORE, "readwrite");

  return new Promise((resolve, reject) => {
    const request = store.put(submission);
    request.onsuccess = () => resolve(submission);
    request.onerror = () => reject(request.error);
  });
}

export async function getFormSubmissions(formId: string): Promise<FormSubmission[]> {
  const db = await openDatabase();
  const store = db.transaction(SUBMISSIONS_STORE, "readonly").objectStore(SUBMISSIONS_STORE);
  const index = store.index("formId");

  return new Promise((resolve, reject) => {
    const request = index.getAll(formId);
    request.onsuccess = () => resolve(request.result as FormSubmission[]);
    request.onerror = () => reject(request.error);
  });
}

export async function deleteSubmission(id: string): Promise<void> {
  const store = await transaction(SUBMISSIONS_STORE, "readwrite");
  return new Promise((resolve, reject) => {
    const request = store.delete(id);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

export async function clearSubmissions(formId: string): Promise<void> {
  const db = await openDatabase();
  const store = db.transaction(SUBMISSIONS_STORE, "readwrite").objectStore(SUBMISSIONS_STORE);
  const index = store.index("formId");

  return new Promise((resolve, reject) => {
    const request = index.getAll(formId);
    request.onsuccess = () => {
      const submissions = request.result as FormSubmission[];
      let deleteCount = 0;

      submissions.forEach((submission) => {
        const deleteRequest = store.delete(submission.id);
        deleteRequest.onsuccess = () => {
          deleteCount++;
          if (deleteCount === submissions.length) {
            resolve();
          }
        };
      });

      if (submissions.length === 0) resolve();
    };
    request.onerror = () => reject(request.error);
  });
}
