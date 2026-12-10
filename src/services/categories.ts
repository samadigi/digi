import { doc, onSnapshot, serverTimestamp, setDoc, type Unsubscribe } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../lib/firebase';

export const DEFAULT_MATERIAL_CATEGORIES = [
  'Firebase',
  'Supabase',
  'Spreadsheet',
  'Blogger',
];

const DEMO_CATEGORIES_KEY = 'sd_demo_material_categories_v1';
const demoListeners = new Set<() => void>();

function readDemoCategories(): string[] {
  try {
    const raw = localStorage.getItem(DEMO_CATEGORIES_KEY);
    if (!raw) {
      localStorage.setItem(DEMO_CATEGORIES_KEY, JSON.stringify(DEFAULT_MATERIAL_CATEGORIES));
      return DEFAULT_MATERIAL_CATEGORIES;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string' && x.trim()) : DEFAULT_MATERIAL_CATEGORIES;
  } catch {
    return DEFAULT_MATERIAL_CATEGORIES;
  }
}

function writeDemoCategories(items: string[]) {
  localStorage.setItem(DEMO_CATEGORIES_KEY, JSON.stringify(items));
  demoListeners.forEach((fn) => fn());
}

export function subscribeMaterialCategories(
  onData: (categories: string[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  if (!isFirebaseConfigured || !db) {
    const emit = () => onData(readDemoCategories());
    emit();
    demoListeners.add(emit);
    return () => demoListeners.delete(emit);
  }

  const refDoc = doc(db, 'settings', 'categories');
  return onSnapshot(
    refDoc,
    (snap) => {
      if (!snap.exists()) {
        onData(DEFAULT_MATERIAL_CATEGORIES);
        return;
      }
      const data = snap.data() as { materialCategories?: unknown };
      if (Array.isArray(data.materialCategories)) {
        const list = data.materialCategories.filter(
          (x): x is string => typeof x === 'string' && x.trim().length > 0
        );
        onData(list);
      } else {
        onData(DEFAULT_MATERIAL_CATEGORIES);
      }
    },
    (err) => {
      console.error('Error loading material categories:', err);
      onData(DEFAULT_MATERIAL_CATEGORIES);
      onError?.(err);
    }
  );
}

export async function saveMaterialCategories(
  categories: string[],
  adminUid: string
): Promise<void> {
  const cleaned = Array.from(
    new Set(categories.map((c) => c.trim()).filter((c) => c.length > 0))
  ).slice(0, 50);

  if (!isFirebaseConfigured || !db) {
    writeDemoCategories(cleaned);
    return;
  }

  await setDoc(
    doc(db, 'settings', 'categories'),
    {
      materialCategories: cleaned,
      updatedBy: adminUid,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}
