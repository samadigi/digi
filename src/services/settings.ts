import { doc, onSnapshot, serverTimestamp, setDoc, type Unsubscribe } from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytesResumable } from 'firebase/storage';
import { db, isFirebaseConfigured, storage } from '../lib/firebase';
import { DEFAULT_APPEARANCE, isValidThemeId } from '../lib/themes';
import type { AppearanceSettings } from '../types';

const DEMO_APPEARANCE_KEY = 'sd_demo_appearance_v1';
const demoListeners = new Set<() => void>();

function readDemoAppearance(): AppearanceSettings {
  try {
    const raw = localStorage.getItem(DEMO_APPEARANCE_KEY);
    if (!raw) return DEFAULT_APPEARANCE;
    const parsed = JSON.parse(raw) as Partial<AppearanceSettings>;
    return {
      themeId: parsed.themeId && isValidThemeId(parsed.themeId) ? parsed.themeId : DEFAULT_APPEARANCE.themeId,
      logoUrl: typeof parsed.logoUrl === 'string' ? parsed.logoUrl : '',
      brandName: typeof parsed.brandName === 'string' && parsed.brandName.trim() ? parsed.brandName : DEFAULT_APPEARANCE.brandName,
      spotlightEnabled:
        typeof parsed.spotlightEnabled === 'boolean'
          ? parsed.spotlightEnabled
          : DEFAULT_APPEARANCE.spotlightEnabled,
    };
  } catch {
    return DEFAULT_APPEARANCE;
  }
}

function writeDemoAppearance(next: AppearanceSettings) {
  localStorage.setItem(DEMO_APPEARANCE_KEY, JSON.stringify(next));
  demoListeners.forEach((fn) => fn());
}

export function subscribeAppearanceSettings(
  onData: (settings: AppearanceSettings) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  if (!isFirebaseConfigured || !db) {
    const emit = () => onData(readDemoAppearance());
    emit();
    demoListeners.add(emit);
    const onStorage = (e: StorageEvent) => {
      if (e.key === DEMO_APPEARANCE_KEY) emit();
    };
    window.addEventListener('storage', onStorage);
    return () => {
      demoListeners.delete(emit);
      window.removeEventListener('storage', onStorage);
    };
  }

  const refDoc = doc(db, 'settings', 'appearance');
  return onSnapshot(
    refDoc,
    (snap) => {
      if (!snap.exists()) {
        onData(DEFAULT_APPEARANCE);
        return;
      }
      const data = snap.data() as Partial<AppearanceSettings>;
      onData({
        themeId: data.themeId && isValidThemeId(data.themeId) ? data.themeId : DEFAULT_APPEARANCE.themeId,
        logoUrl: typeof data.logoUrl === 'string' ? data.logoUrl : '',
        brandName:
          typeof data.brandName === 'string' && data.brandName.trim()
            ? data.brandName
            : DEFAULT_APPEARANCE.brandName,
        spotlightEnabled:
          typeof data.spotlightEnabled === 'boolean'
            ? data.spotlightEnabled
            : DEFAULT_APPEARANCE.spotlightEnabled,
        updatedAt: data.updatedAt ?? null,
        updatedBy: data.updatedBy,
      });
    },
    (err) => {
      console.error('Error subscribing appearance settings:', err);
      onData(DEFAULT_APPEARANCE);
      onError?.(err);
    }
  );
}

export async function saveAppearanceSettings(
  input: Pick<AppearanceSettings, 'themeId' | 'logoUrl' | 'brandName' | 'spotlightEnabled'>,
  adminUid: string
): Promise<void> {
  const clean: Pick<AppearanceSettings, 'themeId' | 'logoUrl' | 'brandName' | 'spotlightEnabled'> = {
    themeId: isValidThemeId(input.themeId) ? input.themeId : DEFAULT_APPEARANCE.themeId,
    logoUrl: input.logoUrl.trim(),
    brandName: input.brandName.trim() || DEFAULT_APPEARANCE.brandName,
    spotlightEnabled: Boolean(input.spotlightEnabled),
  };

  if (!isFirebaseConfigured || !db) {
    writeDemoAppearance({ ...clean, updatedBy: adminUid });
    return;
  }

  await setDoc(
    doc(db, 'settings', 'appearance'),
    {
      ...clean,
      updatedBy: adminUid,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

export function uploadBrandLogo(
  file: File,
  onProgress?: (percent: number) => void
): Promise<string> {
  // In local demo mode, convert to Data URL so it persists in localStorage across reloads & tabs
  if (!isFirebaseConfigured || !storage) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        onProgress?.(100);
        resolve(String(reader.result || ''));
      };
      reader.onerror = () => reject(new Error('Gagal membaca file logo.'));
      reader.readAsDataURL(file);
    });
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storageRef = ref(storage, `branding/logo_${Date.now()}_${safeName}`);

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
