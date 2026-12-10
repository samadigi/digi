import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytesResumable } from 'firebase/storage';
import { db, isFirebaseConfigured, storage } from '../lib/firebase';
import { demoStore } from '../lib/demoStore';
import type { Material, MaterialInput } from '../types';

const MATERIALS_COL = 'materials';

function sortMaterialsByOrder(items: Material[]): Material[] {
  return [...items].sort((a, b) => {
    const ao = typeof a.order === 'number' ? a.order : Number.MAX_SAFE_INTEGER;
    const bo = typeof b.order === 'number' ? b.order : Number.MAX_SAFE_INTEGER;
    if (ao !== bo) return ao - bo;
    const at = a.createdAt?.toMillis?.() ?? 0;
    const bt = b.createdAt?.toMillis?.() ?? 0;
    return bt - at;
  });
}

export function subscribePublishedMaterials(
  onData: (items: Material[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  if (!isFirebaseConfigured || !db) {
    return demoStore.subscribeMaterials(true, onData);
  }
  const q = query(
    collection(db, MATERIALS_COL),
    where('published', '==', true),
    orderBy('createdAt', 'desc')
  );
  return onSnapshot(
    q,
    (snap) => {
      const items: Material[] = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<Material, 'id'>),
      }));
      onData(sortMaterialsByOrder(items));
    },
    (err) => onError?.(err)
  );
}

export function subscribeAllMaterials(
  onData: (items: Material[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  if (!isFirebaseConfigured || !db) {
    return demoStore.subscribeMaterials(false, onData);
  }
  const q = query(collection(db, MATERIALS_COL), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snap) => {
      const items: Material[] = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<Material, 'id'>),
      }));
      onData(sortMaterialsByOrder(items));
    },
    (err) => onError?.(err)
  );
}

export async function getMaterialById(id: string): Promise<Material | null> {
  if (!isFirebaseConfigured || !db) {
    return demoStore.getMaterialById(id);
  }
  const snap = await getDoc(doc(db, MATERIALS_COL, id));
  if (!snap.exists()) return null;
  return { id: snap.id, ...(snap.data() as Omit<Material, 'id'>) };
}

export async function createMaterial(input: MaterialInput, createdBy: string): Promise<string> {
  if (!isFirebaseConfigured || !db) {
    return demoStore.createMaterial(input, createdBy);
  }
  const docRef = await addDoc(collection(db, MATERIALS_COL), {
    ...input,
    createdBy,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function updateMaterial(id: string, input: Partial<MaterialInput>): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    demoStore.updateMaterial(id, input);
    return;
  }
  await updateDoc(doc(db, MATERIALS_COL, id), {
    ...input,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteMaterial(id: string): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    demoStore.deleteMaterial(id);
    return;
  }
  await deleteDoc(doc(db, MATERIALS_COL, id));
}

export async function reorderMaterials(orderedIds: string[]): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    demoStore.reorderMaterials(orderedIds);
    return;
  }
  const batch = writeBatch(db);
  orderedIds.forEach((id, idx) => {
    batch.update(doc(db!, MATERIALS_COL, id), {
      order: idx + 1,
      updatedAt: serverTimestamp(),
    });
  });
  await batch.commit();
}

export function uploadMaterialAsset(
  file: File,
  folder: 'videos' | 'attachments' | 'thumbnails',
  onProgress?: (percent: number) => void
): Promise<string> {
  if (!isFirebaseConfigured || !storage) {
    // Persist uploaded thumbnails as Data URL in Demo Mode so they survive reloads
    if (folder === 'thumbnails') {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          onProgress?.(100);
          resolve(String(reader.result || ''));
        };
        reader.onerror = () => reject(new Error('Gagal membaca file thumbnail.'));
        reader.readAsDataURL(file);
      });
    }
    onProgress?.(100);
    return Promise.resolve(URL.createObjectURL(file));
  }
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const path = `materials/${folder}/${Date.now()}_${safeName}`;
  const storageRef = ref(storage, path);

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
