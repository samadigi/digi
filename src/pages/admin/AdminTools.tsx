import { useEffect, useState, type FormEvent } from 'react';
import { Edit3, ExternalLink, Plus, Trash2, Upload, Wrench, X } from 'lucide-react';
import { DashboardLayout } from '../../components/DashboardLayout';
import { useAuth } from '../../contexts/AuthContext';
import {
  createTool,
  deleteTool,
  subscribeTools,
  updateTool,
  uploadToolThumbnail,
} from '../../services/tools';
import type { ToolInput, ToolItem } from '../../types';

const EMPTY_TOOL: ToolInput = {
  name: '',
  category: 'Produktivitas',
  description: '',
  thumbnailUrl: '',
  url: '',
};

export function AdminTools() {
  const { profile } = useAuth();
  const [tools, setTools] = useState<ToolItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ToolInput>(EMPTY_TOOL);
  const [saving, setSaving] = useState(false);
  const [thumbProgress, setThumbProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const unsub = subscribeTools(
        (items) => {
          setTools(items);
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
    setForm(EMPTY_TOOL);
    setError(null);
    setShowForm(true);
  };

  const openEdit = (tool: ToolItem) => {
    setEditingId(tool.id);
    setForm({
      name: tool.name,
      category: tool.category || 'Produktivitas',
      description: tool.description,
      thumbnailUrl: tool.thumbnailUrl || '',
      url: tool.url,
    });
    setError(null);
    setShowForm(true);
  };

  const handleThumbUpload = async (file: File) => {
    setError(null);
    setThumbProgress(0);
    try {
      const url = await uploadToolThumbnail(file, setThumbProgress);
      setForm((prev) => ({ ...prev, thumbnailUrl: url }));
    } catch (err) {
      setError(`Gagal upload thumbnail: ${(err as Error).message}`);
    } finally {
      setThumbProgress(null);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setSaving(true);
    setError(null);
    try {
      const payload: ToolInput = {
        name: form.name.trim(),
        category: form.category.trim() || 'Umum',
        description: form.description.trim(),
        thumbnailUrl: form.thumbnailUrl.trim(),
        url: form.url.trim(),
      };
      if (editingId) {
        await updateTool(editingId, payload);
      } else {
        await createTool(payload, profile.uid);
      }
      setShowForm(false);
      setEditingId(null);
      setForm(EMPTY_TOOL);
    } catch (err) {
      setError(`Gagal menyimpan tool: ${(err as Error).message}`);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (tool: ToolItem) => {
    if (!window.confirm(`Hapus tool "${tool.name}"?`)) return;
    try {
      await deleteTool(tool.id);
    } catch (err) {
      setError(`Gagal menghapus tool: ${(err as Error).message}`);
    }
  };

  return (
    <DashboardLayout
      mode="admin"
      title="Kelola Tools Digital"
      subtitle="Tambah, ubah, dan hapus koleksi tools digital untuk member"
      headerAction={
        !showForm ? (
          <button
            type="button"
            onClick={openCreate}
            className="sd-action inline-flex min-h-10 items-center gap-2 rounded-md bg-sd-accent px-4 py-2 text-xs font-bold text-sd-accent-ink hover:bg-sd-accent-hover"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Tambah Tool</span>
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
          className="mb-8 rounded-xl border border-sd-control bg-sd-surface p-6 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-sd-line pb-4">
            <h2 className="font-display text-lg font-bold text-sd-ink">
              {editingId ? 'Edit Tool Digital' : 'Tambah Tool Digital'}
            </h2>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              aria-label="Tutup form tool"
              className="flex h-8 w-8 items-center justify-center rounded-md text-sd-muted hover:bg-sd-surface-hover hover:text-sd-ink"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="tool-name"
                className="mb-1.5 block text-xs font-semibold text-sd-ink"
              >
                Nama Tool *
              </label>
              <input
                id="tool-name"
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Nama perangkat digital"
                className="w-full rounded-md border border-sd-control bg-sd-bg px-3.5 py-2 text-sm text-sd-ink placeholder-sd-subtle"
              />
            </div>

            <div>
              <label
                htmlFor="tool-cat"
                className="mb-1.5 block text-xs font-semibold text-sd-ink"
              >
                Kategori
              </label>
              <input
                id="tool-cat"
                type="text"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                placeholder="Desain, Produktivitas, AI"
                className="w-full rounded-md border border-sd-control bg-sd-bg px-3.5 py-2 text-sm text-sd-ink placeholder-sd-subtle"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="tool-url"
              className="mb-1.5 block text-xs font-semibold text-sd-ink"
            >
              URL Tujuan Tool *
            </label>
            <input
              id="tool-url"
              type="url"
              required
              value={form.url}
              onChange={(e) => setForm({ ...form, url: e.target.value })}
              placeholder="https://..."
              className="w-full rounded-md border border-sd-control bg-sd-bg px-3.5 py-2 text-sm text-sd-ink placeholder-sd-subtle"
            />
          </div>

          <div>
            <label
              htmlFor="tool-desc"
              className="mb-1.5 block text-xs font-semibold text-sd-ink"
            >
              Deskripsi *
            </label>
            <textarea
              id="tool-desc"
              required
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Jelaskan kegunaan tool ini untuk member..."
              className="w-full rounded-md border border-sd-control bg-sd-bg px-3.5 py-2 text-sm text-sd-ink placeholder-sd-subtle"
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="tool-thumb" className="text-xs font-semibold text-sd-ink">
                Thumbnail
              </label>
              <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-sd-accent hover:underline">
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Upload Gambar</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleThumbUpload(file);
                  }}
                />
              </label>
            </div>
            {thumbProgress !== null && (
              <p className="mb-1 font-mono text-xs text-sd-accent">
                Mengunggah thumbnail: {thumbProgress}%
              </p>
            )}
            <input
              id="tool-thumb"
              type="url"
              value={form.thumbnailUrl}
              onChange={(e) => setForm({ ...form, thumbnailUrl: e.target.value })}
              placeholder="https://... (atau klik Upload Gambar)"
              className="w-full rounded-md border border-sd-control bg-sd-bg px-3.5 py-2 text-sm text-sd-ink placeholder-sd-subtle"
            />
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
              disabled={saving || thumbProgress !== null}
              className="sd-action rounded-md bg-sd-accent px-5 py-2 text-xs font-bold text-sd-accent-ink hover:bg-sd-accent-hover disabled:opacity-50"
            >
              {saving ? 'Menyimpan...' : editingId ? 'Simpan Perubahan' : 'Simpan Tool'}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="rounded-xl border border-sd-line bg-sd-surface p-8 text-center text-sm text-sd-muted">
          Memuat daftar tools...
        </div>
      ) : tools.length === 0 ? (
        <div className="rounded-xl border border-sd-line bg-sd-surface p-12 text-center">
          <Wrench className="mx-auto h-9 w-9 text-sd-subtle" aria-hidden="true" />
          <p className="mt-3 text-sm font-semibold text-sd-ink">Belum ada tools digital</p>
          <p className="mt-1 text-xs text-sd-muted">
            Tambahkan tautan tools agar member dapat membukanya dari dashboard.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {tools.map((tool) => (
            <div
              key={tool.id}
              className="flex flex-col overflow-hidden rounded-xl border border-sd-line bg-sd-surface"
            >
              <div className="relative aspect-[16/9] border-b border-sd-line bg-sd-bg">
                {tool.thumbnailUrl ? (
                  <img
                    src={tool.thumbnailUrl}
                    alt={tool.name}
                    width={640}
                    height={360}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <Wrench className="h-7 w-7 text-sd-control" aria-hidden="true" />
                  </div>
                )}
              </div>

              <div className="flex flex-1 flex-col p-5">
                <span className="font-mono text-[11px] text-sd-accent">{tool.category}</span>
                <h3 className="mt-1 font-display text-base font-bold text-sd-ink">
                  {tool.name}
                </h3>
                <p className="mt-1.5 flex-1 text-xs leading-relaxed text-sd-muted line-clamp-3">
                  {tool.description}
                </p>

                <div className="mt-4 flex items-center justify-between border-t border-sd-line pt-3">
                  <a
                    href={tool.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-sd-accent hover:underline"
                  >
                    <span>Buka Link</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEdit(tool)}
                      aria-label={`Edit tool ${tool.name}`}
                      className="flex h-8 w-8 items-center justify-center rounded-md border border-sd-control bg-sd-bg text-sd-ink hover:border-sd-accent hover:text-sd-accent"
                    >
                      <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(tool)}
                      aria-label={`Hapus tool ${tool.name}`}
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
