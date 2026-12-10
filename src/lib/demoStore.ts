import type { Material, MaterialInput, ToolInput, ToolItem, UserProfile } from '../types';

export interface DemoAccount extends UserProfile {
  password: string;
}

const STORAGE_KEYS = {
  users: 'sd_demo_users_v1',
  materials: 'sd_demo_materials_v1',
  tools: 'sd_demo_tools_v1',
  session: 'sd_demo_session_uid_v1',
};

const SEED_USERS: DemoAccount[] = [
  {
    uid: 'demo-admin-1',
    email: 'admin@samadigi.id',
    displayName: 'Admin SAMA DIGI',
    role: 'admin',
    status: 'active',
    password: 'admin123',
  },
  {
    uid: 'demo-member-1',
    email: 'member@samadigi.id',
    displayName: 'Member SAMA DIGI',
    role: 'member',
    status: 'active',
    password: 'member123',
  },
  {
    uid: 'demo-member-2',
    email: 'nonaktif@samadigi.id',
    displayName: 'Budi (Nonaktif)',
    role: 'member',
    status: 'inactive',
    password: 'member123',
  },
];

const SEED_MATERIALS: Material[] = [
  {
    id: 'demo-mat-1',
    title: '01. Pengenalan Ekosistem & Workflow SAMA DIGI',
    category: 'Fundamental',
    description:
      'Panduan awal memahami alur kerja digital SAMA DIGI, struktur modul pembelajaran, dan cara memanfaatkan tools member.',
    contentHtml:
      '<h2>Ringkasan Materi</h2><p>Selamat datang di <strong>SAMA DIGI LMS</strong>. Pada sesi pembuka ini kita membahas alur kerja utama agar proses belajar dan eksekusi proyek lebih terstruktur.</p><h3>Poin Penting</h3><ul><li>Pahami urutan modul dari Fundamental hingga Automasi.</li><li>Unduh file template kerja di panel samping sebelum mulai praktik.</li><li>Gunakan menu <strong>Tools Digital</strong> untuk membuka perangkat kerja resmi.</li></ul><blockquote>Tips: Catat setiap eksperimen Anda agar mudah dievaluasi pada sesi berikutnya.</blockquote>',
    videoType: 'youtube',
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    thumbnailUrl: '',
    attachments: [
      {
        id: 'att-1',
        name: 'Checklist_Onboarding_SamaDigi.pdf',
        url: 'https://drive.google.com/',
        source: 'gdrive',
      },
      {
        id: 'att-2',
        name: 'Template_Workflow_Notion',
        url: 'https://drive.google.com/',
        source: 'gdrive',
      },
    ],
    published: true,
    order: 1,
    createdBy: 'demo-admin-1',
  },
  {
    id: 'demo-mat-2',
    title: '02. Produksi Konten & Riset Ide Berbasis Data',
    category: 'Konten & Strategi',
    description:
      'Cara menyusun kalender konten, melakukan riset topik yang relevan, dan mengemas materi visual secara konsisten.',
    contentHtml:
      '<h2>Langkah Praktik</h2><ol><li>Tentukan 3 pilar konten utama sesuai target audiens.</li><li>Gunakan format hook 3 detik pertama yang langsung ke inti masalah.</li><li>Simpan seluruh aset dan referensi pada folder proyek yang rapi.</li></ol>',
    videoType: 'youtube',
    videoUrl: 'https://www.youtube.com/watch?v=M7lc1UVf-VE',
    thumbnailUrl: '',
    attachments: [
      {
        id: 'att-3',
        name: 'Content_Calendar_Sheet.xlsx',
        url: 'https://drive.google.com/',
        source: 'gdrive',
      },
    ],
    published: true,
    order: 2,
    createdBy: 'demo-admin-1',
  },
  {
    id: 'demo-mat-3',
    title: '03. Draft Modul Lanjutan (Hanya Terlihat oleh Admin)',
    category: 'Automasi',
    description:
      'Contoh materi berstatus Draft. Member tidak bisa melihat materi ini sebelum Admin mengubahnya menjadi Published.',
    contentHtml: '<p>Materi ini masih dalam tahap penyusunan oleh tim Admin SAMA DIGI.</p>',
    videoType: 'youtube',
    videoUrl: 'https://www.youtube.com/watch?v=M7lc1UVf-VE',
    thumbnailUrl: '',
    attachments: [],
    published: false,
    order: 3,
    createdBy: 'demo-admin-1',
  },
];

const SEED_TOOLS: ToolItem[] = [
  {
    id: 'demo-tool-1',
    name: 'Canva Brand Kit SAMA DIGI',
    category: 'Desain',
    description:
      'Kumpulan template desain sosial media, thumbnail, dan presentasi siap pakai khusus member.',
    thumbnailUrl: '',
    url: 'https://www.canva.com/',
    createdBy: 'demo-admin-1',
  },
  {
    id: 'demo-tool-2',
    name: 'Notion Workspace & SOP',
    category: 'Produktivitas',
    description:
      'Template manajemen proyek, SOP harian, dan tracker progres belajar member SAMA DIGI.',
    thumbnailUrl: '',
    url: 'https://www.notion.so/',
    createdBy: 'demo-admin-1',
  },
  {
    id: 'demo-tool-3',
    name: 'Google AI Studio',
    category: 'AI & Automasi',
    description:
      'Perangkat bantu riset, brainstorming skrip, dan eksperimen prompt untuk mempercepat produksi.',
    thumbnailUrl: '',
    url: 'https://aistudio.google.com/',
    createdBy: 'demo-admin-1',
  },
];

type Listener = () => void;
const listeners: Record<'users' | 'materials' | 'tools', Set<Listener>> = {
  users: new Set(),
  materials: new Set(),
  tools: new Set(),
};

function notify(channel: 'users' | 'materials' | 'tools') {
  listeners[channel].forEach((fn) => fn());
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    }
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T) {
  localStorage.setItem(key, JSON.stringify(value));
}

export const demoStore = {
  // Users / Auth
  getUsers(): DemoAccount[] {
    return readJson<DemoAccount[]>(STORAGE_KEYS.users, SEED_USERS);
  },
  saveUsers(users: DemoAccount[]) {
    writeJson(STORAGE_KEYS.users, users);
    notify('users');
  },
  subscribeUsers(cb: (users: UserProfile[]) => void): () => void {
    const emit = () => cb(this.getUsers().map(({ password: _p, ...u }) => u));
    emit();
    listeners.users.add(emit);
    return () => listeners.users.delete(emit);
  },
  getSessionUid(): string | null {
    return localStorage.getItem(STORAGE_KEYS.session);
  },
  setSessionUid(uid: string | null) {
    if (uid) localStorage.setItem(STORAGE_KEYS.session, uid);
    else localStorage.removeItem(STORAGE_KEYS.session);
  },
  login(email: string, password: string): UserProfile {
    const normalized = email.trim().toLowerCase();
    const user = this.getUsers().find((u) => u.email.toLowerCase() === normalized);
    if (!user || user.password !== password) {
      throw new Error('Email atau password salah. Gunakan akun demo yang tertera di bawah.');
    }
    if (user.status !== 'active') {
      throw new Error('Akun Anda sedang dinonaktifkan. Silakan hubungi Admin SAMA DIGI.');
    }
    this.setSessionUid(user.uid);
    const { password: _p, ...profile } = user;
    return profile;
  },
  createUser(payload: Omit<DemoAccount, 'uid'>): string {
    const users = this.getUsers();
    const normalized = payload.email.trim().toLowerCase();
    if (users.some((u) => u.email.toLowerCase() === normalized)) {
      throw new Error('Email sudah terdaftar.');
    }
    const uid = `demo-user-${Date.now()}`;
    this.saveUsers([{ ...payload, uid, email: normalized }, ...users]);
    return uid;
  },
  updateUser(uid: string, updates: Partial<Pick<UserProfile, 'displayName' | 'role' | 'status'>>) {
    const users = this.getUsers().map((u) => (u.uid === uid ? { ...u, ...updates } : u));
    this.saveUsers(users);
  },
  deleteUser(uid: string) {
    const users = this.getUsers().filter((u) => u.uid !== uid);
    this.saveUsers(users);
  },

  // Materials
  getMaterials(): Material[] {
    return readJson<Material[]>(STORAGE_KEYS.materials, SEED_MATERIALS);
  },
  saveMaterials(items: Material[]) {
    writeJson(STORAGE_KEYS.materials, items);
    notify('materials');
  },
  subscribeMaterials(publishedOnly: boolean, cb: (items: Material[]) => void): () => void {
    const emit = () => {
      const all = [...this.getMaterials()].sort(
        (a, b) => (a.order ?? Number.MAX_SAFE_INTEGER) - (b.order ?? Number.MAX_SAFE_INTEGER)
      );
      cb(publishedOnly ? all.filter((m) => m.published) : all);
    };
    emit();
    listeners.materials.add(emit);
    return () => listeners.materials.delete(emit);
  },
  getMaterialById(id: string): Material | null {
    return this.getMaterials().find((m) => m.id === id) ?? null;
  },
  createMaterial(input: MaterialInput, createdBy: string): string {
    const existing = this.getMaterials();
    const id = `demo-mat-${Date.now()}`;
    const nextOrder =
      typeof input.order === 'number' && !Number.isNaN(input.order)
        ? input.order
        : existing.length + 1;
    const item: Material = { id, ...input, order: nextOrder, createdBy };
    this.saveMaterials([...existing, item]);
    return id;
  },
  updateMaterial(id: string, input: Partial<MaterialInput>) {
    const items = this.getMaterials().map((m) => (m.id === id ? { ...m, ...input } : m));
    this.saveMaterials(items);
  },
  reorderMaterials(orderedIds: string[]) {
    const rank = new Map(orderedIds.map((id, idx) => [id, idx + 1]));
    const items = this.getMaterials().map((m) =>
      rank.has(m.id) ? { ...m, order: rank.get(m.id)! } : m
    );
    this.saveMaterials(items);
  },
  deleteMaterial(id: string) {
    this.saveMaterials(this.getMaterials().filter((m) => m.id !== id));
  },

  // Tools
  getTools(): ToolItem[] {
    return readJson<ToolItem[]>(STORAGE_KEYS.tools, SEED_TOOLS);
  },
  saveTools(items: ToolItem[]) {
    writeJson(STORAGE_KEYS.tools, items);
    notify('tools');
  },
  subscribeTools(cb: (items: ToolItem[]) => void): () => void {
    const emit = () => cb(this.getTools());
    emit();
    listeners.tools.add(emit);
    return () => listeners.tools.delete(emit);
  },
  createTool(input: ToolInput, createdBy: string): string {
    const id = `demo-tool-${Date.now()}`;
    const item: ToolItem = { id, ...input, createdBy };
    this.saveTools([item, ...this.getTools()]);
    return id;
  },
  updateTool(id: string, input: Partial<ToolInput>) {
    const items = this.getTools().map((t) => (t.id === id ? { ...t, ...input } : t));
    this.saveTools(items);
  },
  deleteTool(id: string) {
    this.saveTools(this.getTools().filter((t) => t.id !== id));
  },
};
