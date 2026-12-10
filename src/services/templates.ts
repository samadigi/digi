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
  type Unsubscribe,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytesResumable } from 'firebase/storage';
import { db, isFirebaseConfigured, storage } from '../lib/firebase';
import type { TemplateInput, TemplateItem } from '../types';

const TEMPLATES_COL = 'templates';
const DEMO_TEMPLATES_KEY = 'sd_demo_templates_v1';
const demoListeners = new Set<() => void>();

const SEED_TEMPLATES: TemplateItem[] = [
  {
    id: 'demo-tpl-1',
    title: 'Aplikasi Absen Kamera',
    category: 'Web App',
    description:
      'Template aplikasi absensi berbasis kamera browser siap pakai dengan file terpisah (index.html, setup.js, kode.js).',
    thumbnailUrl: '',
    guideHtml:
      '<h2>Cara Menggunakan Template</h2><ol><li>Unduh seluruh file source code di bawah (<code>index.html</code>, <code>setup.js</code>, dan <code>kode.js</code>) ke dalam satu folder yang sama.</li><li>Buka <code>setup.js</code> lalu sesuaikan nama instansi atau endpoint tujuan Anda.</li><li>Jalankan <code>index.html</code> melalui browser atau deploy ke hosting Anda.</li></ol>',
    files: [
      {
        id: 'file-1',
        filename: 'index.html',
        code: `<!doctype html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Absen Kamera - SAMA DIGI</title>
</head>
<body>
  <main>
    <h1>Absen Kamera</h1>
    <video id="camera" autoplay playsinline width="360"></video>
    <button id="btn-absen" type="button">Ambil Foto &amp; Absen</button>
    <p id="status"></p>
  </main>
  <script src="setup.js"></script>
  <script src="kode.js"></script>
</body>
</html>`,
      },
      {
        id: 'file-2',
        filename: 'setup.js',
        code: `// Konfigurasi dasar aplikasi absen kamera
window.APP_CONFIG = {
  namaInstansi: 'SAMA DIGI',
  endpointUrl: 'https://script.google.com/macros/s/GANTI_DENGAN_ID_ANDA/exec',
};`,
      },
      {
        id: 'file-3',
        filename: 'kode.js',
        code: `// Logika kamera & pengiriman absensi
async function mulaiKamera() {
  const video = document.getElementById('camera');
  const stream = await navigator.mediaDevices.getUserMedia({ video: true });
  video.srcObject = stream;
}

document.getElementById('btn-absen')?.addEventListener('click', () => {
  const status = document.getElementById('status');
  if (status) status.textContent = 'Absensi tercatat pada ' + new Date().toLocaleTimeString('id-ID');
});

mulaiKamera().catch(console.error);`,
      },
    ],
    downloadUrl: '',
    downloadLabel: '',
    createdBy: 'demo-admin-1',
  },
];

function readDemoTemplates(): TemplateItem[] {
  try {
    const raw = localStorage.getItem(DEMO_TEMPLATES_KEY);
    if (!raw) {
      localStorage.setItem(DEMO_TEMPLATES_KEY, JSON.stringify(SEED_TEMPLATES));
      return SEED_TEMPLATES;
    }
    return JSON.parse(raw) as TemplateItem[];
  } catch {
    return SEED_TEMPLATES;
  }
}

function writeDemoTemplates(items: TemplateItem[]) {
  localStorage.setItem(DEMO_TEMPLATES_KEY, JSON.stringify(items));
  demoListeners.forEach((fn) => fn());
}

export function subscribeTemplates(
  onData: (items: TemplateItem[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  if (!isFirebaseConfigured || !db) {
    const emit = () => onData(readDemoTemplates());
    emit();
    demoListeners.add(emit);
    return () => demoListeners.delete(emit);
  }

  const q = query(collection(db, TEMPLATES_COL), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snap) => {
      const items: TemplateItem[] = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<TemplateItem, 'id'>),
      }));
      onData(items);
    },
    (err) => onError?.(err)
  );
}

export async function getTemplateById(id: string): Promise<TemplateItem | null> {
  if (!isFirebaseConfigured || !db) {
    return readDemoTemplates().find((t) => t.id === id) ?? null;
  }
  const snap = await getDoc(doc(db, TEMPLATES_COL, id));
  if (!snap.exists()) return null;
  return { id: snap.id, ...(snap.data() as Omit<TemplateItem, 'id'>) };
}

export async function createTemplate(input: TemplateInput, createdBy: string): Promise<string> {
  if (!isFirebaseConfigured || !db) {
    const id = `demo-tpl-${Date.now()}`;
    const next: TemplateItem = { id, ...input, createdBy };
    writeDemoTemplates([next, ...readDemoTemplates()]);
    return id;
  }
  const docRef = await addDoc(collection(db, TEMPLATES_COL), {
    ...input,
    createdBy,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function updateTemplate(id: string, input: Partial<TemplateInput>): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    const next = readDemoTemplates().map((t) => (t.id === id ? { ...t, ...input } : t));
    writeDemoTemplates(next);
    return;
  }
  await updateDoc(doc(db, TEMPLATES_COL, id), {
    ...input,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteTemplate(id: string): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    writeDemoTemplates(readDemoTemplates().filter((t) => t.id !== id));
    return;
  }
  await deleteDoc(doc(db, TEMPLATES_COL, id));
}

export function uploadTemplateAsset(
  file: File,
  folder: 'thumbnails' | 'packages',
  onProgress?: (percent: number) => void
): Promise<string> {
  if (!isFirebaseConfigured || !storage) {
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
  const storageRef = ref(storage, `templates/${folder}/${Date.now()}_${safeName}`);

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
