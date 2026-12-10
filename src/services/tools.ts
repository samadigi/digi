import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  type Unsubscribe,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytesResumable } from 'firebase/storage';
import { db, isFirebaseConfigured, storage } from '../lib/firebase';
import { demoStore } from '../lib/demoStore';
import type { ToolInput, ToolItem } from '../types';

const TOOLS_COL = 'tools';

export function subscribeTools(
  onData: (items: ToolItem[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  if (!isFirebaseConfigured || !db) {
    return demoStore.subscribeTools(onData);
  }
  const q = query(collection(db, TOOLS_COL), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snap) => {
      const items: ToolItem[] = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<ToolItem, 'id'>),
      }));
      onData(items);
    },
    (err) => onError?.(err)
  );
}

export async function createTool(input: ToolInput, createdBy: string): Promise<string> {
  if (!isFirebaseConfigured || !db) {
    return demoStore.createTool(input, createdBy);
  }
  const docRef = await addDoc(collection(db, TOOLS_COL), {
    ...input,
    createdBy,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function updateTool(id: string, input: Partial<ToolInput>): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    demoStore.updateTool(id, input);
    return;
  }
  await updateDoc(doc(db, TOOLS_COL, id), {
    ...input,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteTool(id: string): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    demoStore.deleteTool(id);
    return;
  }
  await deleteDoc(doc(db, TOOLS_COL, id));
}

export function uploadToolThumbnail(
  file: File,
  onProgress?: (percent: number) => void
): Promise<string> {
  if (!isFirebaseConfigured || !storage) {
    onProgress?.(100);
    return Promise.resolve(URL.createObjectURL(file));
  }
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storageRef = ref(storage, `tools/thumbnails/${Date.now()}_${safeName}`);

  return new Promise((resolve, reject) => {
    const task = uploadBytesResumable(storageRef, file);
    task.on(
      'state_changed',
      (snap) => {
        const pct = Math.round((snap.bytesTransferred / snap.totalBytes) * 100);
        onProgress?.(pct);
      },
      (err) => reject(err),
      async () => {
        try {
          const url = await getDownloadURL(task.snapshot.ref);
          resolve(url);
        } catch (err) {
          reject(err);
        }
      }
    );
  });
}
