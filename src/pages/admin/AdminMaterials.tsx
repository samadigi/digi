import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Edit3,
  Eye,
  EyeOff,
  GripVertical,
  HardDrive,
  Paperclip,
  PlayCircle,
  Plus,
  Trash2,
  Upload,
  Video,
  X,
} from 'lucide-react';
import { DashboardLayout } from '../../components/DashboardLayout';
import { RichHtmlEditor } from '../../components/RichHtmlEditor';
import { useAuth } from '../../contexts/AuthContext';
import {
  createMaterial,
  deleteMaterial,
  reorderMaterials,
  subscribeAllMaterials,
  updateMaterial,
  uploadMaterialAsset,
} from '../../services/materials';
import {
  DEFAULT_MATERIAL_CATEGORIES,
  saveMaterialCategories,
  subscribeMaterialCategories,
} from '../../services/categories';
import type {
  AttachmentFile,
  AttachmentSource,
  Material,
  MaterialInput,
  VideoType,
} from '../../types';

const EMPTY_FORM: MaterialInput = {
  title: '',
  category: 'Firebase',
  description: '',
  contentHtml: '',
  videoType: 'youtube',
  videoUrl: '',
  thumbnailUrl: '',
  attachments: [],
  published: true,
};

export function AdminMaterials() {
  const { profile } = useAuth();
  const [materials, setMaterials] = useState<Material[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<MaterialInput>(EMPTY_FORM);

  const [saving, setSaving] = useState(false);
  const [reordering, setReordering] = useState(false);
  const [dragId, setDragId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');
  const [savedCategories, setSavedCategories] = useState<string[]>(DEFAULT_MATERIAL_CATEGORIES);
  const [addingCategory, setAddingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [customCategoryMode, setCustomCategoryMode] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [videoProgress, setVideoProgress] = useState<number | null>(null);
  const [thumbProgress, setThumbProgress] = useState<number | null>(null);
  const [fileProgress, setFileProgress] = useState<number | null>(null);

  const [attName, setAttName] = useState('');
  const [attUrl, setAttUrl] = useState('');
  const [attSource, setAttSource] = useState<AttachmentSource>('gdrive');

  useEffect(() => {
    const unsubs: Array<() => void> = [];
    try {
      unsubs.push(
        subscribeAllMaterials(
          (items) => {
            setMaterials(items);
            setLoading(false);
          },
          (err) => {
            setError(err.message);
            setLoading(false);
          }
        )
      );
      unsubs.push(subscribeMaterialCategories(setSavedCategories));
    } catch (err) {
      setError((err as Error).message);
      setLoading(false);
    }
    return () => unsubs.forEach((u) => u());
  }, []);

  const allCategories = useMemo(() => {
    const set = new Set<string>(savedCategories);
    materials.forEach((m) => {
      if (m.category?.trim()) set.add(m.category.trim());
    });
    return Array.from(set);
  }, [savedCategories, materials]);

  const handleAddCategory = async () => {
    const trimmed = newCategoryName.trim();
    if (!trimmed || !profile) return;
    if (savedCategories.some((c) => c.toLowerCase() === trimmed.toLowerCase())) {
      setError(`Kategori "${trimmed}" sudah ada.`);
      return;
    }
    setError(null);
    try {
      await saveMaterialCategories([...savedCategories, trimmed], profile.uid);
      setNewCategoryName('');
      setAddingCategory(false);
      setSelectedCategory(trimmed);
    } catch (err) {
      setError(`Gagal menambah kategori: ${(err as Error).message}`);
    }
  };

  const handleDeleteCategory = async (catName: string, count: number) => {
    if (!profile) return;
    const isSaved = savedCategories.includes(catName);
    if (!isSaved && count > 0) {
      setError(
        `Kategori "${catName}" masih dipakai oleh ${count} materi. Ubah kategori pada materi tersebut terlebih dahulu agar hilang dari daftar.`
      );
      return;
    }
    const msg =
      count > 0
        ? `Kategori "${catName}" masih dipakai ${count} materi. Hapus dari daftar preset kategori?`
        : `Hapus kategori "${catName}"?`;
    if (!window.confirm(msg)) return;
    setError(null);
    try {
      await saveMaterialCategories(
        savedCategories.filter((c) => c !== catName),
        profile.uid
      );
      if (selectedCategory === catName) {
        setSelectedCategory('Semua');
      }
    } catch (err) {
      setError(`Gagal menghapus kategori: ${(err as Error).message}`);
    }
  };

  const filterCategories = useMemo(() => {
    const counts = new Map<string, number>();
    materials.forEach((m) => {
      const c = m.category?.trim() || 'Umum';
      counts.set(c, (counts.get(c) || 0) + 1);
    });
    return [
      { name: 'Semua', count: materials.length },
      ...allCategories.map((name) => ({ name, count: counts.get(name) || 0 })),
    ];
  }, [materials, allCategories]);

  const visibleMaterials = useMemo(() => {
    if (selectedCategory === 'Semua') return materials;
    return materials.filter((m) => (m.category?.trim() || 'Umum') === selectedCategory);
  }, [materials, selectedCategory]);

  const openCreate = () => {
    setEditingId(null);
    const defaultCat = selectedCategory !== 'Semua' ? selectedCategory : 'Firebase';
    setForm({ ...EMPTY_FORM, category: defaultCat, order: materials.length + 1 });
    setCustomCategoryMode(false);
    setError(null);
    setShowForm(true);
  };

  const openEdit = (item: Material) => {
    setEditingId(item.id);
    const itemCat = item.category?.trim() || 'Firebase';
    setForm({
      title: item.title,
      category: itemCat,
      description: item.description || '',
      contentHtml: item.contentHtml || '',
      videoType: item.videoType || 'youtube',
      videoUrl: item.videoUrl || '',
      thumbnailUrl: item.thumbnailUrl || '',
      attachments: item.attachments || [],
      published: Boolean(item.published),
      order: item.order,
    });
    setCustomCategoryMode(!allCategories.includes(itemCat));
    setError(null);
    setShowForm(true);
  };

  const handleVideoUpload = async (file: File) => {
    setError(null);
    setVideoProgress(0);
    try {
      const url = await uploadMaterialAsset(file, 'videos', setVideoProgress);
      setForm((prev) => ({ ...prev, videoType: 'upload', videoUrl: url }));
    } catch (err) {
      setError(`Gagal mengunggah video: ${(err as Error).message}`);
    } finally {
      setVideoProgress(null);
    }
  };

  const handleThumbnailUpload = async (file: File) => {
    setError(null);
    setThumbProgress(0);
    try {
      const url = await uploadMaterialAsset(file, 'thumbnails', setThumbProgress);
      setForm((prev) => ({ ...prev, thumbnailUrl: url }));
    } catch (err) {
      setError(`Gagal mengunggah thumbnail: ${(err as Error).message}`);
    } finally {
      setThumbProgress(null);
    }
  };

  const handleAttachmentUpload = async (file: File) => {
    setError(null);
    setFileProgress(0);
    try {
      const url = await uploadMaterialAsset(file, 'attachments', setFileProgress);
      const newAtt: AttachmentFile = {
        id: crypto.randomUUID(),
        name: file.name,
        url,
        source: 'upload',
      };
      setForm((prev) => ({ ...prev, attachments: [...prev.attachments, newAtt] }));
    } catch (err) {
      setError(`Gagal mengunggah file pendukung: ${(err as Error).message}`);
    } finally {
      setFileProgress(null);
    }
  };

  const addLinkAttachment = () => {
    if (!attName.trim() || !attUrl.trim()) return;
    const newAtt: AttachmentFile = {
      id: crypto.randomUUID(),
      name: attName.trim(),
      url: attUrl.trim(),
      source: attSource,
    };
    setForm((prev) => ({ ...prev, attachments: [...prev.attachments, newAtt] }));
    setAttName('');
    setAttUrl('');
  };

  const removeAttachment = (id: string) => {
    setForm((prev) => ({
      ...prev,
      attachments: prev.attachments.filter((a) => a.id !== id),
    }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setSaving(true);
    setError(null);
    try {
      const payload: MaterialInput = {
        ...form,
        title: form.title.trim(),
        category: form.category.trim() || 'Umum',
        description: form.description.trim(),
        videoUrl: form.videoUrl.trim(),
        thumbnailUrl: form.thumbnailUrl?.trim() || '',
      };

      if (editingId) {
        await updateMaterial(editingId, payload);
      } else {
        await createMaterial(payload, profile.uid);
      }
      setShowForm(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
    } catch (err) {
      setError(`Gagal menyimpan materi: ${(err as Error).message}`);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: Material) => {
    if (!window.confirm(`Hapus materi "${item.title}" secara permanen?`)) return;
    try {
      await deleteMaterial(item.id);
    } catch (err) {
      setError(`Gagal menghapus materi: ${(err as Error).message}`);
    }
  };

  const togglePublish = async (item: Material) => {
    try {
      await updateMaterial(item.id, { published: !item.published });
    } catch (err) {
      setError(`Gagal memperbarui status publikasi: ${(err as Error).message}`);
    }
  };

  const moveMaterial = async (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= materials.length || reordering) return;
    const next = [...materials];
    const [moved] = next.splice(index, 1);
    next.splice(targetIndex, 0, moved);
    setReordering(true);
    setError(null);
    try {
      await reorderMaterials(next.map((m) => m.id));
    } catch (err) {
      setError(`Gagal mengubah urutan materi: ${(err as Error).message}`);
    } finally {
      setReordering(false);
    }
  };

  const handleDropOnRow = async (targetId: string) => {
    if (!dragId || dragId === targetId || reordering) {
      setDragId(null);
      setDragOverId(null);
      return;
    }
    const fromIdx = materials.findIndex((m) => m.id === dragId);
    const toIdx = materials.findIndex((m) => m.id === targetId);
    setDragId(null);
    setDragOverId(null);
    if (fromIdx === -1 || toIdx === -1) return;

    const next = [...materials];
    const [moved] = next.splice(fromIdx, 1);
    next.splice(toIdx, 0, moved);

    setReordering(true);
    setError(null);
    try {
      await reorderMaterials(next.map((m) => m.id));
    } catch (err) {
      setError(`Gagal mengubah urutan materi: ${(err as Error).message}`);
    } finally {
      setReordering(false);
    }
  };

  return (
    <DashboardLayout
      mode="admin"
      title="Kelola Materi"
      subtitle="CRUD video tutorial, konten Rich Text / HTML Editor, dan file pendukung"
      headerAction={
        !showForm ? (
          <button
            type="button"
            onClick={openCreate}
            className="sd-action inline-flex min-h-10 items-center gap-2 rounded-md bg-sd-accent px-4 py-2 text-xs font-bold text-sd-accent-ink hover:bg-sd-accent-hover"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Tambah Materi</span>
          </button>
        ) : undefined
      }
    >
      {error && (
        <div
          role="alert"
          className="mb-5 rounded-md border border-sd-danger-border bg-sd-danger-bg p-3.5 text-xs text-sd-danger-ink"
        >
          {error}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mb-8 rounded-xl border border-sd-control bg-sd-surface p-6 space-y-5"
        >
          <div className="flex items-center justify-between border-b border-sd-line pb-4">
            <h2 className="font-display text-lg font-bold text-sd-ink">
              {editingId ? 'Edit Materi' : 'Tambah Materi Baru'}
            </h2>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              aria-label="Tutup form materi"
              className="flex h-8 w-8 items-center justify-center rounded-md text-sd-muted hover:bg-sd-surface-hover hover:text-sd-ink"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-12">
            <div className="sm:col-span-6">
              <label
                htmlFor="mat-title"
                className="mb-1.5 block text-xs font-semibold text-sd-ink"
              >
                Judul Materi *
              </label>
              <input
                id="mat-title"
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Judul modul pembelajaran"
                className="w-full rounded-md border border-sd-control bg-sd-bg px-3.5 py-2 text-sm text-sd-ink placeholder-sd-subtle"
              />
            </div>

            <div className="sm:col-span-4">
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label
                  htmlFor="mat-category"
                  className="text-xs font-semibold text-sd-ink"
                >
                  Kategori *
                </label>
                {customCategoryMode && (
                  <button
                    type="button"
                    onClick={() => {
                      setCustomCategoryMode(false);
                      setForm({ ...form, category: allCategories[0] || 'Firebase' });
                    }}
                    className="text-[11px] font-semibold text-sd-accent hover:underline"
                  >
                    Pilih dari daftar
                  </button>
                )}
              </div>

              {!customCategoryMode ? (
                <select
                  id="mat-category"
                  value={allCategories.includes(form.category) ? form.category : '__custom__'}
                  onChange={(e) => {
                    if (e.target.value === '__custom__') {
                      setCustomCategoryMode(true);
                      setForm({ ...form, category: '' });
                    } else {
                      setForm({ ...form, category: e.target.value });
                    }
                  }}
                  className="w-full rounded-md border border-sd-control bg-sd-bg px-3 py-2 text-sm text-sd-ink"
                >
                  {allCategories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                  <option value="__custom__">+ Kategori Lainnya (ketik baru)...</option>
                </select>
              ) : (
                <input
                  id="mat-category"
                  type="text"
                  required
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  placeholder="Ketik nama kategori baru (misal: n8n, Vercel)"
                  className="w-full rounded-md border border-sd-control bg-sd-bg px-3.5 py-2 text-sm text-sd-ink placeholder-sd-subtle"
                />
              )}
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="mat-order"
                className="mb-1.5 block text-xs font-semibold text-sd-ink"
              >
                Urutan Tampil
              </label>
              <input
                id="mat-order"
                type="number"
                min={1}
                value={form.order ?? ''}
                onChange={(e) =>
                  setForm({
                    ...form,
                    order: e.target.value === '' ? undefined : Math.max(1, Number(e.target.value)),
                  })
                }
                placeholder="1"
                className="w-full rounded-md border border-sd-control bg-sd-bg px-3 py-2 text-sm text-sd-ink placeholder-sd-subtle"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="mat-desc"
              className="mb-1.5 block text-xs font-semibold text-sd-ink"
            >
              Deskripsi Singkat *
            </label>
            <textarea
              id="mat-desc"
              required
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Ringkasan materi yang tampil pada daftar modul..."
              className="w-full rounded-md border border-sd-control bg-sd-bg px-3.5 py-2 text-sm text-sd-ink placeholder-sd-subtle"
            />
          </div>

          <div className="rounded-lg border border-sd-line bg-sd-bg p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-sd-ink">Sumber Video Tutorial</span>
              <div className="inline-flex rounded-md border border-sd-line bg-sd-surface p-0.5">
                {(['youtube', 'upload'] as VideoType[]).map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setForm({ ...form, videoType: type })}
                    className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-semibold ${
                      form.videoType === type
                        ? 'bg-sd-accent text-sd-accent-ink'
                        : 'text-sd-muted hover:text-sd-ink'
                    }`}
                  >
                    {type === 'youtube' ? (
                      <>
                        <PlayCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Link YouTube</span>
                      </>
                    ) : (
                      <>
                        <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Upload Video</span>
                      </>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {form.videoType === 'youtube' ? (
              <div>
                <label htmlFor="mat-youtube-url" className="sr-only">
                  URL Video YouTube
                </label>
                <input
                  id="mat-youtube-url"
                  type="url"
                  value={form.videoUrl}
                  onChange={(e) => setForm({ ...form, videoUrl: e.target.value })}
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="w-full rounded-md border border-sd-control bg-sd-surface px-3.5 py-2 text-sm text-sd-ink placeholder-sd-subtle"
                />
              </div>
            ) : (
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center gap-3">
                  <label className="sd-action inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-md border border-sd-control bg-sd-surface px-3.5 py-2 text-xs font-semibold text-sd-ink hover:bg-sd-surface-hover">
                    <Upload className="h-3.5 w-3.5 text-sd-accent" aria-hidden="true" />
                    <span>Pilih File Video (MP4/WebM)</span>
                    <input
                      type="file"
                      accept="video/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleVideoUpload(file);
                      }}
                    />
                  </label>
                  {videoProgress !== null && (
                    <span className="font-mono text-xs text-sd-accent">
                      Mengunggah: {videoProgress}%
                    </span>
                  )}
                </div>
                <input
                  type="url"
                  aria-label="URL video hasil upload"
                  value={form.videoUrl}
                  onChange={(e) => setForm({ ...form, videoUrl: e.target.value })}
                  placeholder="URL video hasil upload (terisi otomatis)"
                  className="w-full rounded-md border border-sd-control bg-sd-surface px-3.5 py-2 text-xs text-sd-muted"
                />
              </div>
            )}

            <div className="space-y-2 pt-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label htmlFor="mat-thumb" className="text-xs font-medium text-sd-muted">
                  Thumbnail Custom (opsional, kosongkan untuk otomatis dari YouTube)
                </label>
                <div className="flex items-center gap-3">
                  {form.thumbnailUrl && (
                    <button
                      type="button"
                      onClick={() => setForm((prev) => ({ ...prev, thumbnailUrl: '' }))}
                      className="text-xs font-medium text-sd-muted hover:text-sd-danger-border"
                    >
                      Hapus Thumbnail
                    </button>
                  )}
                  <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-sd-accent hover:underline">
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Upload Thumbnail</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleThumbnailUpload(file);
                      }}
                    />
                  </label>
                </div>
              </div>

              {thumbProgress !== null && (
                <p className="font-mono text-xs text-sd-accent">
                  Mengunggah thumbnail: {thumbProgress}%
                </p>
              )}

              <input
                id="mat-thumb"
                type="url"
                value={form.thumbnailUrl?.startsWith('data:') ? '' : form.thumbnailUrl || ''}
                onChange={(e) => setForm({ ...form, thumbnailUrl: e.target.value })}
                placeholder="https://... (atau klik Upload Thumbnail di kanan atas)"
                className="w-full rounded-md border border-sd-control bg-sd-surface px-3.5 py-1.5 text-xs text-sd-ink placeholder-sd-subtle"
              />

              {form.thumbnailUrl && (
                <div className="mt-2 overflow-hidden rounded-md border border-sd-line bg-sd-surface w-48 aspect-video">
                  <img
                    src={form.thumbnailUrl}
                    alt="Pratinjau thumbnail materi"
                    width={192}
                    height={108}
                    className="h-full w-full object-cover"
                  />
                </div>
              )}
            </div>
          </div>

          <div>
            <p className="mb-1.5 text-xs font-semibold text-sd-ink">
              Penjelasan Lengkap Materi (Rich Text &amp; HTML Editor)
            </p>
            <RichHtmlEditor
              value={form.contentHtml}
              onChange={(html) => setForm((prev) => ({ ...prev, contentHtml: html }))}
            />
          </div>

          <div className="rounded-lg border border-sd-line bg-sd-bg p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-sd-ink">
                File Pendukung (Google Drive / Upload Langsung)
              </span>
              <label className="sd-action inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-md border border-sd-control bg-sd-surface px-3 py-1.5 text-xs font-semibold text-sd-ink hover:bg-sd-surface-hover">
                <Upload className="h-3.5 w-3.5 text-sd-accent" aria-hidden="true" />
                <span>Upload File Langsung</span>
                <input
                  type="file"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleAttachmentUpload(file);
                  }}
                />
              </label>
            </div>

            {fileProgress !== null && (
              <p className="font-mono text-xs text-sd-accent">
                Mengunggah file pendukung: {fileProgress}%
              </p>
            )}

            <div className="grid gap-2 sm:grid-cols-12">
              <input
                type="text"
                aria-label="Nama file pendukung"
                value={attName}
                onChange={(e) => setAttName(e.target.value)}
                placeholder="Nama file pendukung"
                className="sm:col-span-4 rounded-md border border-sd-control bg-sd-surface px-3 py-2 text-xs text-sd-ink placeholder-sd-subtle"
              />
              <input
                type="url"
                aria-label="URL file pendukung"
                value={attUrl}
                onChange={(e) => setAttUrl(e.target.value)}
                placeholder="https://drive.google.com/..."
                className="sm:col-span-5 rounded-md border border-sd-control bg-sd-surface px-3 py-2 text-xs text-sd-ink placeholder-sd-subtle"
              />
              <select
                aria-label="Sumber file pendukung"
                value={attSource}
                onChange={(e) => setAttSource(e.target.value as AttachmentSource)}
                className="sm:col-span-2 rounded-md border border-sd-control bg-sd-surface px-2 py-2 text-xs text-sd-ink"
              >
                <option value="gdrive">Google Drive</option>
                <option value="link">Link Lain</option>
              </select>
              <button
                type="button"
                onClick={addLinkAttachment}
                aria-label="Tambahkan lampiran tautan"
                className="sd-action sm:col-span-1 rounded-md bg-sd-accent px-3 py-2 text-xs font-bold text-sd-accent-ink hover:bg-sd-accent-hover"
              >
                +
              </button>
            </div>

            {form.attachments.length > 0 && (
              <ul className="space-y-2 pt-2">
                {form.attachments.map((att) => (
                  <li
                    key={att.id}
                    className="flex items-center justify-between gap-2 rounded-md border border-sd-line bg-sd-surface px-3 py-2 text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      {att.source === 'gdrive' ? (
                        <HardDrive
                          className="h-3.5 w-3.5 shrink-0 text-sd-accent"
                          aria-hidden="true"
                        />
                      ) : (
                        <Paperclip
                          className="h-3.5 w-3.5 shrink-0 text-sd-accent"
                          aria-hidden="true"
                        />
                      )}
                      <span className="truncate font-semibold text-sd-ink">{att.name}</span>
                      <span className="font-mono text-[11px] uppercase text-sd-subtle">
                        ({att.source})
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeAttachment(att.id)}
                      aria-label={`Hapus lampiran ${att.name}`}
                      className="text-sd-muted hover:text-sd-danger-border"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-sd-line pt-4">
            <label
              htmlFor="mat-published"
              className="inline-flex items-center gap-2 text-xs font-medium text-sd-ink"
            >
              <input
                id="mat-published"
                type="checkbox"
                checked={form.published}
                onChange={(e) => setForm({ ...form, published: e.target.checked })}
                className="h-4 w-4 accent-sd-accent"
              />
              <span>Publikasikan langsung ke Member Dashboard</span>
            </label>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-md border border-sd-control bg-sd-bg px-4 py-2 text-xs font-semibold text-sd-ink hover:bg-sd-surface-hover"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={
                  saving ||
                  videoProgress !== null ||
                  thumbProgress !== null ||
                  fileProgress !== null
                }
                className="sd-action rounded-md bg-sd-accent px-5 py-2 text-xs font-bold text-sd-accent-ink hover:bg-sd-accent-hover disabled:opacity-50"
              >
                {saving ? 'Menyimpan...' : editingId ? 'Simpan Perubahan' : 'Simpan Materi'}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Category Filter & Management Bar */}
      <div
        className="mb-4 flex flex-wrap items-center gap-2"
        role="group"
        aria-label="Filter dan kelola kategori materi"
      >
        {filterCategories.map((cat) => {
          const active = selectedCategory === cat.name;
          const isAll = cat.name === 'Semua';
          return (
            <div
              key={cat.name}
              className={`inline-flex items-center rounded-md transition-colors ${
                active
                  ? 'bg-sd-accent text-sd-accent-ink'
                  : 'border border-sd-control bg-sd-surface text-sd-ink'
              }`}
            >
              <button
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedCategory(cat.name)}
                className={`min-h-9 py-1.5 text-xs font-semibold ${
                  isAll ? 'px-3' : 'pl-3 pr-1.5'
                }`}
              >
                {cat.name}{' '}
                <span className={active ? 'opacity-80' : 'text-sd-subtle'}>({cat.count})</span>
              </button>
              {!isAll && (
                <button
                  type="button"
                  onClick={() => handleDeleteCategory(cat.name, cat.count)}
                  aria-label={`Hapus kategori ${cat.name}`}
                  title={`Hapus kategori ${cat.name}`}
                  className={`mr-1 flex h-6 w-6 items-center justify-center rounded transition-colors ${
                    active
                      ? 'text-sd-accent-ink/80 hover:bg-black/15 hover:text-sd-accent-ink'
                      : 'text-sd-subtle hover:bg-sd-danger-bg hover:text-sd-danger-ink'
                  }`}
                >
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              )}
            </div>
          );
        })}

        {addingCategory ? (
          <div className="inline-flex items-center gap-1.5 rounded-md border border-sd-accent bg-sd-surface p-1">
            <input
              type="text"
              aria-label="Nama kategori baru"
              autoFocus
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddCategory();
                } else if (e.key === 'Escape') {
                  setAddingCategory(false);
                  setNewCategoryName('');
                }
              }}
              placeholder="Nama kategori..."
              className="w-36 rounded bg-sd-bg px-2 py-1 text-xs text-sd-ink placeholder-sd-subtle"
            />
            <button
              type="button"
              onClick={handleAddCategory}
              disabled={!newCategoryName.trim()}
              className="rounded bg-sd-accent px-2.5 py-1 text-xs font-bold text-sd-accent-ink hover:bg-sd-accent-hover disabled:opacity-40"
            >
              Simpan
            </button>
            <button
              type="button"
              onClick={() => {
                setAddingCategory(false);
                setNewCategoryName('');
              }}
              aria-label="Batal tambah kategori"
              className="flex h-6 w-6 items-center justify-center rounded text-sd-muted hover:text-sd-ink"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => {
              setAddingCategory(true);
              setError(null);
            }}
            className="sd-action inline-flex min-h-9 items-center gap-1 rounded-md border border-dashed border-sd-control bg-sd-bg px-3 py-1.5 text-xs font-semibold text-sd-accent hover:border-sd-accent hover:bg-sd-surface"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Kategori</span>
          </button>
        )}
      </div>

      {materials.length > 1 && selectedCategory === 'Semua' && (
        <p className="mb-3 text-xs text-sd-muted">
          Urutan di bawah menentukan urutan tampil materi di halaman Member. Geser (drag) baris atau
          klik tombol panah naik/turun untuk mengatur urutan.
        </p>
      )}

      <div className="overflow-hidden rounded-xl border border-sd-line bg-sd-surface">
        {loading ? (
          <div className="p-8 text-center text-sm text-sd-muted">Memuat daftar materi...</div>
        ) : visibleMaterials.length === 0 ? (
          <div className="p-12 text-center">
            <Video className="mx-auto h-9 w-9 text-sd-subtle" aria-hidden="true" />
            <p className="mt-3 text-sm font-semibold text-sd-ink">
              {selectedCategory === 'Semua'
                ? 'Belum ada materi tersimpan'
                : `Belum ada materi di kategori "${selectedCategory}"`}
            </p>
            <p className="mt-1 text-xs text-sd-muted">
              Klik tombol Tambah Materi untuk menambahkan modul pada kategori ini.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-sd-line bg-sd-bg font-mono text-xs text-sd-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">URUTAN</th>
                  <th className="px-4 py-3 font-medium">MATERI</th>
                  <th className="px-4 py-3 font-medium">KATEGORI</th>
                  <th className="px-4 py-3 font-medium">SUMBER</th>
                  <th className="px-4 py-3 font-medium">FILE</th>
                  <th className="px-4 py-3 font-medium">STATUS</th>
                  <th className="px-4 py-3 text-right font-medium">AKSI</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sd-line">
                {visibleMaterials.map((item) => {
                  const globalIdx = materials.findIndex((m) => m.id === item.id);
                  const canReorder = selectedCategory === 'Semua';
                  return (
                  <tr
                    key={item.id}
                    draggable={canReorder}
                    onDragStart={() => canReorder && setDragId(item.id)}
                    onDragOver={(e) => {
                      if (!canReorder) return;
                      e.preventDefault();
                      if (dragOverId !== item.id) setDragOverId(item.id);
                    }}
                    onDragLeave={() => {
                      if (dragOverId === item.id) setDragOverId(null);
                    }}
                    onDrop={(e) => {
                      if (!canReorder) return;
                      e.preventDefault();
                      handleDropOnRow(item.id);
                    }}
                    onDragEnd={() => {
                      setDragId(null);
                      setDragOverId(null);
                    }}
                    className={`transition-colors hover:bg-sd-surface-hover/50 ${
                      dragOverId === item.id ? 'bg-sd-surface-hover ring-1 ring-inset ring-sd-accent' : ''
                    }`}
                  >
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        {canReorder && (
                          <GripVertical
                            className="h-4 w-4 text-sd-subtle cursor-grab"
                            aria-hidden="true"
                          />
                        )}
                        <span className="w-6 font-mono text-xs font-semibold text-sd-accent">
                          #{globalIdx + 1}
                        </span>
                        {canReorder && (
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              disabled={globalIdx === 0 || reordering}
                              onClick={() => moveMaterial(globalIdx, -1)}
                              aria-label={`Naikkan urutan ${item.title}`}
                              title="Naikkan urutan"
                              className="flex h-7 w-7 items-center justify-center rounded border border-sd-control bg-sd-bg text-sd-ink hover:border-sd-accent hover:text-sd-accent disabled:opacity-30"
                            >
                              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              disabled={globalIdx === materials.length - 1 || reordering}
                              onClick={() => moveMaterial(globalIdx, 1)}
                              aria-label={`Turunkan urutan ${item.title}`}
                              title="Turunkan urutan"
                              className="flex h-7 w-7 items-center justify-center rounded border border-sd-control bg-sd-bg text-sd-ink hover:border-sd-accent hover:text-sd-accent disabled:opacity-30"
                            >
                              <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 max-w-xs">
                      <p className="font-semibold text-sd-ink truncate">{item.title}</p>
                      <p className="mt-0.5 text-xs text-sd-muted truncate">{item.description}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-sd-ink">{item.category}</td>
                    <td className="px-4 py-3.5 font-mono text-xs text-sd-muted">
                      {item.videoType === 'youtube' ? 'YouTube' : 'Upload'}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-sd-muted">
                      {item.attachments?.length || 0} berkas
                    </td>
                    <td className="px-4 py-3.5">
                      <button
                        type="button"
                        onClick={() => togglePublish(item)}
                        className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-semibold border ${
                          item.published
                            ? 'bg-sd-success-bg text-sd-success-ink border-sd-success-border'
                            : 'bg-sd-bg text-sd-muted border-sd-control'
                        }`}
                      >
                        {item.published ? (
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        {item.published ? 'Published' : 'Draft'}
                      </button>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(item)}
                          aria-label={`Edit materi ${item.title}`}
                          className="flex h-8 w-8 items-center justify-center rounded-md border border-sd-control bg-sd-bg text-sd-ink hover:border-sd-accent hover:text-sd-accent"
                        >
                          <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item)}
                          aria-label={`Hapus materi ${item.title}`}
                          className="flex h-8 w-8 items-center justify-center rounded-md border border-sd-control bg-sd-bg text-sd-ink hover:border-sd-danger-border hover:text-sd-danger-border"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
