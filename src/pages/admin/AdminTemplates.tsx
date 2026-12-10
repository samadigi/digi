import { useEffect, useState, type FormEvent } from 'react';
import {
  Edit3,
  FileCode2,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { DashboardLayout } from '../../components/DashboardLayout';
import { RichHtmlEditor } from '../../components/RichHtmlEditor';
import { useAuth } from '../../contexts/AuthContext';
import {
  createTemplate,
  deleteTemplate,
  subscribeTemplates,
  updateTemplate,
  uploadTemplateAsset,
} from '../../services/templates';
import type { TemplateCodeFile, TemplateInput, TemplateItem } from '../../types';

const EMPTY_TEMPLATE: TemplateInput = {
  title: '',
  category: 'Web App',
  description: '',
  thumbnailUrl: '',
  guideHtml: '',
  files: [],
  downloadUrl: '',
  downloadLabel: '',
};

export function AdminTemplates() {
  const { profile } = useAuth();
  const [templates, setTemplates] = useState<TemplateItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<TemplateInput>(EMPTY_TEMPLATE);

  const [saving, setSaving] = useState(false);
  const [thumbProgress, setThumbProgress] = useState<number | null>(null);
  const [pkgProgress, setPkgProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Quick-add source code file state
  const [newFilename, setNewFilename] = useState('');
  const [newCode, setNewCode] = useState('');

  useEffect(() => {
    try {
      const unsub = subscribeTemplates(
        (items) => {
          setTemplates(items);
          setLoading(false);
        },
        (err) => {
          setError(err.message);
          setLoading(false);
        }
      );
      return unsub;
    } catch (err) {
      setError((err as Error).message);
      setLoading(false);
    }
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_TEMPLATE);
    setNewFilename('');
    setNewCode('');
    setError(null);
    setShowForm(true);
  };

  const openEdit = (item: TemplateItem) => {
    setEditingId(item.id);
    setForm({
      title: item.title,
      category: item.category || 'Web App',
      description: item.description || '',
      thumbnailUrl: item.thumbnailUrl || '',
      guideHtml: item.guideHtml || '',
      files: item.files || [],
      downloadUrl: item.downloadUrl || '',
      downloadLabel: item.downloadLabel || '',
    });
    setNewFilename('');
    setNewCode('');
    setError(null);
    setShowForm(true);
  };

  const handleThumbUpload = async (file: File) => {
    setError(null);
    setThumbProgress(0);
    try {
      const url = await uploadTemplateAsset(file, 'thumbnails', setThumbProgress);
      setForm((prev) => ({ ...prev, thumbnailUrl: url }));
    } catch (err) {
      setError(`Gagal mengunggah thumbnail: ${(err as Error).message}`);
    } finally {
      setThumbProgress(null);
    }
  };

  const handlePackageUpload = async (file: File) => {
    setError(null);
    setPkgProgress(0);
    try {
      const url = await uploadTemplateAsset(file, 'packages', setPkgProgress);
      setForm((prev) => ({
        ...prev,
        downloadUrl: url,
        downloadLabel: prev.downloadLabel?.trim() || `Unduh ${file.name}`,
      }));
    } catch (err) {
      setError(`Gagal mengunggah paket file: ${(err as Error).message}`);
    } finally {
      setPkgProgress(null);
    }
  };

  const handleUploadCodeFiles = async (fileList: FileList) => {
    const added: TemplateCodeFile[] = [];
    for (const file of Array.from(fileList)) {
      const text = await file.text();
      added.push({
        id: crypto.randomUUID(),
        filename: file.name,
        code: text,
      });
    }
    setForm((prev) => ({ ...prev, files: [...prev.files, ...added] }));
  };

  const addManualCodeFile = () => {
    if (!newFilename.trim()) return;
    const item: TemplateCodeFile = {
      id: crypto.randomUUID(),
      filename: newFilename.trim(),
      code: newCode,
    };
    setForm((prev) => ({ ...prev, files: [...prev.files, item] }));
    setNewFilename('');
    setNewCode('');
  };

  const updateCodeFile = (id: string, patch: Partial<Pick<TemplateCodeFile, 'filename' | 'code'>>) => {
    setForm((prev) => ({
      ...prev,
      files: prev.files.map((f) => (f.id === id ? { ...f, ...patch } : f)),
    }));
  };

  const removeCodeFile = (id: string) => {
    setForm((prev) => ({
      ...prev,
      files: prev.files.filter((f) => f.id !== id),
    }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setSaving(true);
    setError(null);
    try {
      const payload: TemplateInput = {
        title: form.title.trim(),
        category: form.category.trim() || 'Web App',
        description: form.description.trim(),
        thumbnailUrl: form.thumbnailUrl.trim(),
        guideHtml: form.guideHtml,
        files: form.files.filter((f) => f.filename.trim()),
        downloadUrl: form.downloadUrl?.trim() || '',
        downloadLabel: form.downloadLabel?.trim() || '',
      };

      if (editingId) {
        await updateTemplate(editingId, payload);
      } else {
        await createTemplate(payload, profile.uid);
      }
      setShowForm(false);
      setEditingId(null);
      setForm(EMPTY_TEMPLATE);
    } catch (err) {
      setError(`Gagal menyimpan template: ${(err as Error).message}`);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: TemplateItem) => {
    if (!window.confirm(`Hapus template "${item.title}" secara permanen?`)) return;
    try {
      await deleteTemplate(item.id);
    } catch (err) {
      setError(`Gagal menghapus template: ${(err as Error).message}`);
    }
  };

  return (
    <DashboardLayout
      mode="admin"
      title="Kelola Template Aplikasi"
      subtitle="Tambah, ubah, dan hapus kumpulan source code aplikasi siap pakai untuk member"
      headerAction={
        !showForm ? (
          <button
            type="button"
            onClick={openCreate}
            className="sd-action inline-flex min-h-10 items-center gap-2 rounded-md bg-sd-accent px-4 py-2 text-xs font-bold text-sd-accent-ink hover:bg-sd-accent-hover"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Tambah Template</span>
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
              {editingId ? 'Edit Template Aplikasi' : 'Tambah Template Baru'}
            </h2>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              aria-label="Tutup form template"
              className="flex h-8 w-8 items-center justify-center rounded-md text-sd-muted hover:bg-sd-surface-hover hover:text-sd-ink"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="tpl-title"
                className="mb-1.5 block text-xs font-semibold text-sd-ink"
              >
                Judul Template *
              </label>
              <input
                id="tpl-title"
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Contoh: Aplikasi Absen Kamera"
                className="w-full rounded-md border border-sd-control bg-sd-bg px-3.5 py-2 text-sm text-sd-ink placeholder-sd-subtle"
              />
            </div>

            <div>
              <label
                htmlFor="tpl-cat"
                className="mb-1.5 block text-xs font-semibold text-sd-ink"
              >
                Kategori
              </label>
              <input
                id="tpl-cat"
                type="text"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                placeholder="Web App, Google Apps Script, Absensi"
                className="w-full rounded-md border border-sd-control bg-sd-bg px-3.5 py-2 text-sm text-sd-ink placeholder-sd-subtle"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="tpl-desc"
              className="mb-1.5 block text-xs font-semibold text-sd-ink"
            >
              Deskripsi Singkat *
            </label>
            <textarea
              id="tpl-desc"
              required
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Ringkasan fungsi template aplikasi..."
              className="w-full rounded-md border border-sd-control bg-sd-bg px-3.5 py-2 text-sm text-sd-ink placeholder-sd-subtle"
            />
          </div>

          {/* Thumbnail Upload or Link */}
          <div className="rounded-lg border border-sd-line bg-sd-bg p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="tpl-thumb" className="text-xs font-semibold text-sd-ink">
                Thumbnail Template (Link atau Upload Gambar)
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
                  <span>Upload Gambar</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleThumbUpload(file);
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
              id="tpl-thumb"
              type="url"
              value={form.thumbnailUrl.startsWith('data:') ? '' : form.thumbnailUrl}
              onChange={(e) => setForm({ ...form, thumbnailUrl: e.target.value })}
              placeholder="https://... (atau klik Upload Gambar)"
              className="w-full rounded-md border border-sd-control bg-sd-surface px-3.5 py-2 text-xs text-sd-ink placeholder-sd-subtle"
            />

            {form.thumbnailUrl && (
              <div className="mt-2 w-48 aspect-video overflow-hidden rounded-md border border-sd-line bg-sd-surface">
                <img
                  src={form.thumbnailUrl}
                  alt="Pratinjau thumbnail template"
                  width={192}
                  height={108}
                  className="h-full w-full object-cover"
                />
              </div>
            )}
          </div>

          {/* Guide / Materi Editor */}
          <div>
            <p className="mb-1.5 text-xs font-semibold text-sd-ink">
              Materi / Panduan Penggunaan Template
            </p>
            <RichHtmlEditor
              value={form.guideHtml}
              onChange={(html) => setForm((prev) => ({ ...prev, guideHtml: html }))}
            />
          </div>

          {/* Multi-File Source Code Manager */}
          <div className="rounded-lg border border-sd-line bg-sd-bg p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold text-sd-ink">
                  Kumpulan File Source Code (index.html, setup.js, kode.js, dll.)
                </p>
                <p className="text-[11px] text-sd-muted">
                  Member dapat melihat, menyalin, dan mengunduh masing-masing file ini secara langsung.
                </p>
              </div>
              <label className="sd-action inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-md border border-sd-control bg-sd-surface px-3 py-1.5 text-xs font-semibold text-sd-ink hover:bg-sd-surface-hover">
                <Upload className="h-3.5 w-3.5 text-sd-accent" aria-hidden="true" />
                <span>Upload File Kode</span>
                <input
                  type="file"
                  multiple
                  accept=".html,.htm,.js,.jsx,.ts,.tsx,.css,.gs,.json,.txt,.py,.php,.sql,.md"
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files && e.target.files.length > 0) {
                      handleUploadCodeFiles(e.target.files);
                      e.target.value = '';
                    }
                  }}
                />
              </label>
            </div>

            {/* Existing code files */}
            {form.files.length > 0 && (
              <div className="space-y-3">
                {form.files.map((file) => (
                  <div
                    key={file.id}
                    className="rounded-md border border-sd-line bg-sd-surface p-3 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <input
                        type="text"
                        aria-label="Nama file source code"
                        value={file.filename}
                        onChange={(e) => updateCodeFile(file.id, { filename: e.target.value })}
                        className="rounded border border-sd-control bg-sd-bg px-2.5 py-1 font-mono text-xs font-semibold text-sd-ink"
                      />
                      <button
                        type="button"
                        onClick={() => removeCodeFile(file.id)}
                        aria-label={`Hapus file ${file.filename}`}
                        className="text-sd-muted hover:text-sd-danger-border"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                    <textarea
                      aria-label={`Isi kode ${file.filename}`}
                      rows={6}
                      value={file.code}
                      onChange={(e) => updateCodeFile(file.id, { code: e.target.value })}
                      className="w-full rounded border border-sd-line bg-sd-bg p-3 font-mono text-xs leading-relaxed text-sd-ink"
                    />
                  </div>
                ))}
              </div>
            )}

            {/* Add new code file manually */}
            <div className="rounded-md border border-dashed border-sd-control bg-sd-surface/60 p-3.5 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  aria-label="Nama file baru"
                  value={newFilename}
                  onChange={(e) => setNewFilename(e.target.value)}
                  placeholder="Nama file baru (misal: index.html, setup.js, kode.js)"
                  className="flex-1 min-w-[200px] rounded-md border border-sd-control bg-sd-bg px-3 py-2 font-mono text-xs text-sd-ink placeholder-sd-subtle"
                />
                <button
                  type="button"
                  onClick={addManualCodeFile}
                  disabled={!newFilename.trim()}
                  className="sd-action rounded-md bg-sd-accent px-3.5 py-2 text-xs font-bold text-sd-accent-ink hover:bg-sd-accent-hover disabled:opacity-40"
                >
                  + Tambah File Kode
                </button>
              </div>
              <textarea
                aria-label="Tempel source code file baru"
                rows={4}
                value={newCode}
                onChange={(e) => setNewCode(e.target.value)}
                placeholder="Tempel atau tulis source code di sini lalu klik + Tambah File Kode..."
                className="w-full rounded-md border border-sd-line bg-sd-bg p-3 font-mono text-xs text-sd-ink placeholder-sd-subtle"
              />
            </div>
          </div>

          {/* Optional Bundle Download (.zip / Google Drive) */}
          <div className="rounded-lg border border-sd-line bg-sd-bg p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-sd-ink">
                Paket Unduhan Lengkap (Opsional — .zip / Google Drive)
              </span>
              <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-sd-accent hover:underline">
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Upload File .ZIP</span>
                <input
                  type="file"
                  accept=".zip,.rar,.7z"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handlePackageUpload(file);
                  }}
                />
              </label>
            </div>
            {pkgProgress !== null && (
              <p className="font-mono text-xs text-sd-accent">
                Mengunggah paket: {pkgProgress}%
              </p>
            )}
            <div className="grid gap-2 sm:grid-cols-2">
              <input
                type="url"
                aria-label="URL paket unduhan"
                value={form.downloadUrl || ''}
                onChange={(e) => setForm({ ...form, downloadUrl: e.target.value })}
                placeholder="https://drive.google.com/... (opsional)"
                className="rounded-md border border-sd-control bg-sd-surface px-3 py-2 text-xs text-sd-ink placeholder-sd-subtle"
              />
              <input
                type="text"
                aria-label="Label tombol unduh paket"
                value={form.downloadLabel || ''}
                onChange={(e) => setForm({ ...form, downloadLabel: e.target.value })}
                placeholder="Label tombol (misal: Unduh Paket ZIP)"
                className="rounded-md border border-sd-control bg-sd-surface px-3 py-2 text-xs text-sd-ink placeholder-sd-subtle"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-sd-line pt-4">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-md border border-sd-control bg-sd-bg px-4 py-2 text-xs font-semibold text-sd-ink hover:bg-sd-surface-hover"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving || thumbProgress !== null || pkgProgress !== null}
              className="sd-action rounded-md bg-sd-accent px-5 py-2 text-xs font-bold text-sd-accent-ink hover:bg-sd-accent-hover disabled:opacity-50"
            >
              {saving ? 'Menyimpan...' : editingId ? 'Simpan Perubahan' : 'Simpan Template'}
            </button>
          </div>
        </form>
      )}

      {/* Templates Grid */}
      {loading ? (
        <div className="rounded-xl border border-sd-line bg-sd-surface p-8 text-center text-sm text-sd-muted">
          Memuat daftar template...
        </div>
      ) : templates.length === 0 ? (
        <div className="rounded-xl border border-sd-line bg-sd-surface p-12 text-center">
          <FileCode2 className="mx-auto h-9 w-9 text-sd-subtle" aria-hidden="true" />
          <p className="mt-3 text-sm font-semibold text-sd-ink">Belum ada template aplikasi</p>
          <p className="mt-1 text-xs text-sd-muted">
            Klik tombol Tambah Template untuk menambahkan kumpulan source code pertama.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {templates.map((item) => (
            <div
              key={item.id}
              className="flex flex-col overflow-hidden rounded-xl border border-sd-line bg-sd-surface"
            >
              <div className="relative aspect-[16/9] border-b border-sd-line bg-sd-bg">
                {item.thumbnailUrl ? (
                  <img
                    src={item.thumbnailUrl}
                    alt={item.title}
                    width={640}
                    height={360}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <FileCode2 className="h-8 w-8 text-sd-control" aria-hidden="true" />
                  </div>
                )}
              </div>

              <div className="flex flex-1 flex-col p-5">
                <span className="font-mono text-[11px] text-sd-accent">{item.category}</span>
                <h3 className="mt-1 font-display text-base font-bold text-sd-ink">
                  {item.title}
                </h3>
                <p className="mt-1.5 flex-1 text-xs leading-relaxed text-sd-muted line-clamp-3">
                  {item.description}
                </p>

                <div className="mt-4 flex items-center justify-between border-t border-sd-line pt-3">
                  <span className="font-mono text-xs text-sd-muted">
                    {item.files?.length || 0} file kode
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEdit(item)}
                      aria-label={`Edit template ${item.title}`}
                      className="flex h-8 w-8 items-center justify-center rounded-md border border-sd-control bg-sd-bg text-sd-ink hover:border-sd-accent hover:text-sd-accent"
                    >
                      <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item)}
                      aria-label={`Hapus template ${item.title}`}
                      className="flex h-8 w-8 items-center justify-center rounded-md border border-sd-control bg-sd-bg text-sd-ink hover:border-sd-danger-border hover:text-sd-danger-border"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
