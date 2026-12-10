import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileCode2, Search } from 'lucide-react';
import { DashboardLayout } from '../../components/DashboardLayout';
import { subscribeTemplates } from '../../services/templates';
import type { TemplateItem } from '../../types';

export function MemberTemplates() {
  const [templates, setTemplates] = useState<TemplateItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');

  useEffect(() => {
    try {
      const unsub = subscribeTemplates(
        (items) => {
          setTemplates(items);
          setLoading(false);
        },
        (err) => {
          console.error(err);
          setError('Gagal memuat daftar template aplikasi.');
          setLoading(false);
        }
      );
      return unsub;
    } catch (err) {
      setError((err as Error).message);
      setLoading(false);
    }
  }, []);

  const categories = useMemo(() => {
    const set = new Set<string>();
    templates.forEach((t) => {
      if (t.category?.trim()) set.add(t.category.trim());
    });
    return ['Semua', ...Array.from(set)];
  }, [templates]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return templates.filter((t) => {
      const matchCat = selectedCategory === 'Semua' || t.category === selectedCategory;
      const matchSearch =
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [templates, search, selectedCategory]);

  return (
    <DashboardLayout
      mode="member"
      title="Template Aplikasi"
      subtitle="Kumpulan source code aplikasi siap pakai lengkap dengan panduan dan file unduhan"
    >
      <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <label htmlFor="member-template-search" className="sr-only">
            Cari template aplikasi
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-sd-subtle"
            aria-hidden="true"
          />
          <input
            id="member-template-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama template atau kategori..."
            className="w-full rounded-md border border-sd-control bg-sd-surface py-2.5 pl-9 pr-3.5 text-sm text-sd-ink placeholder-sd-subtle"
          />
        </div>

        {categories.length > 1 && (
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter kategori template">
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedCategory(cat)}
                  className={`min-h-10 rounded-md px-3.5 py-2 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-sd-accent text-sd-accent-ink'
                      : 'border border-sd-control bg-sd-surface text-sd-ink hover:bg-sd-surface-hover'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="mb-6 rounded-lg border border-sd-danger-border bg-sd-danger-bg p-4 text-sm text-sd-danger-ink"
        >
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-xl border border-sd-line bg-sd-surface p-10 text-center">
          <p className="text-sm text-sd-muted">Memuat daftar template aplikasi...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-sd-line bg-sd-surface p-12 text-center">
          <FileCode2 className="mx-auto h-9 w-9 text-sd-subtle" aria-hidden="true" />
          <h2 className="mt-4 font-display text-lg font-bold text-sd-ink">
            {templates.length === 0
              ? 'Belum ada template yang tersedia'
              : 'Tidak ada template yang cocok'}
          </h2>
          <p className="mt-1.5 text-sm text-sd-muted">
            {templates.length === 0
              ? 'Admin belum menambahkan template source code. Silakan cek kembali nanti.'
              : 'Ubah kata kunci pencarian atau tampilkan semua kategori.'}
          </p>
          {templates.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setSelectedCategory('Semua');
              }}
              className="sd-action mt-5 rounded-md border border-sd-control bg-sd-bg px-4 py-2 text-xs font-semibold text-sd-ink"
            >
              Reset Filter
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <Link
              key={item.id}
              to={`/dashboard/templates/${item.id}`}
              className="sd-surface-interactive group flex flex-col overflow-hidden rounded-xl border border-sd-line bg-sd-surface"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-sd-line bg-sd-bg">
                {item.thumbnailUrl ? (
                  <img
                    src={item.thumbnailUrl}
                    alt={item.title}
                    width={640}
                    height={400}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <FileCode2 className="h-9 w-9 text-sd-control" aria-hidden="true" />
                  </div>
                )}
              </div>

              <div className="flex flex-1 flex-col p-5">
                <span className="font-mono text-[11px] text-sd-accent">
                  {item.category || 'Template'}
                </span>
                <h2 className="mt-1.5 font-display text-lg font-bold text-sd-ink group-hover:text-sd-accent transition-colors">
                  {item.title}
                </h2>
                <p className="mt-2 flex-1 text-xs leading-relaxed text-sd-muted line-clamp-3">
                  {item.description}
                </p>

                <div className="mt-4 flex items-center justify-between border-t border-sd-line pt-3 text-xs text-sd-subtle">
                  <span className="inline-flex items-center gap-1.5 text-sd-muted">
                    <FileCode2 className="h-3.5 w-3.5 text-sd-accent" aria-hidden="true" />
                    {item.files?.length || 0} file kode
                  </span>
                  <span className="font-semibold text-sd-accent">Lihat &amp; Unduh</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
