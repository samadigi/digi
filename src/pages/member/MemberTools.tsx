import { useEffect, useMemo, useState } from 'react';
import { ExternalLink, Search, Wrench } from 'lucide-react';
import { DashboardLayout } from '../../components/DashboardLayout';
import { subscribeTools } from '../../services/tools';
import type { ToolItem } from '../../types';

export function MemberTools() {
  const [tools, setTools] = useState<ToolItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');

  useEffect(() => {
    try {
      const unsub = subscribeTools(
        (items) => {
          setTools(items);
          setLoading(false);
        },
        (err) => {
          console.error(err);
          setError('Gagal memuat daftar tools digital. Periksa koneksi internet Anda.');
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
    tools.forEach((t) => {
      if (t.category?.trim()) set.add(t.category.trim());
    });
    return ['Semua', ...Array.from(set)];
  }, [tools]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tools.filter((t) => {
      const matchCat = selectedCategory === 'Semua' || t.category === selectedCategory;
      const matchSearch =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [tools, search, selectedCategory]);

  return (
    <DashboardLayout
      mode="member"
      title="Tools Digital"
      subtitle="Direktori perangkat kerja digital yang dikurasi untuk member"
    >
      <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <label htmlFor="member-tools-search" className="sr-only">
            Cari tools digital
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-sd-subtle"
            aria-hidden="true"
          />
          <input
            id="member-tools-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama atau fungsi tool..."
            className="w-full rounded-md border border-sd-control bg-sd-surface py-2.5 pl-9 pr-3.5 text-sm text-sd-ink placeholder-sd-subtle"
          />
        </div>

        {categories.length > 1 && (
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter kategori tools">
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
          <p className="text-sm text-sd-muted">Memuat daftar tools digital...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-sd-line bg-sd-surface p-12 text-center">
          <Wrench className="mx-auto h-9 w-9 text-sd-subtle" aria-hidden="true" />
          <h2 className="mt-4 font-display text-lg font-bold text-sd-ink">
            {tools.length === 0
              ? 'Belum ada tools digital yang ditambahkan'
              : 'Tidak ada tools yang cocok'}
          </h2>
          <p className="mt-1.5 text-sm text-sd-muted">
            {tools.length === 0
              ? 'Admin belum menambahkan tautan tools.'
              : 'Ubah kata kunci pencarian atau pilih kategori lain.'}
          </p>
          {tools.length > 0 && (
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
          {filtered.map((tool) => (
            <div
              key={tool.id}
              className="sd-surface-interactive flex flex-col overflow-hidden rounded-xl border border-sd-line bg-sd-surface"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-sd-line bg-sd-bg">
                {tool.thumbnailUrl ? (
                  <img
                    src={tool.thumbnailUrl}
                    alt={tool.name}
                    width={640}
                    height={400}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <Wrench className="h-8 w-8 text-sd-control" aria-hidden="true" />
                  </div>
                )}
              </div>

              <div className="flex flex-1 flex-col p-5">
                <span className="font-mono text-[11px] text-sd-accent">
                  {tool.category || 'Tool'}
                </span>
                <h2 className="mt-1.5 font-display text-lg font-bold text-sd-ink">
                  {tool.name}
                </h2>
                <p className="mt-2 flex-1 text-xs leading-relaxed text-sd-muted">
                  {tool.description}
                </p>

                <a
                  href={tool.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="sd-action mt-5 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-md bg-sd-accent px-4 py-2 text-xs font-bold text-sd-accent-ink hover:bg-sd-accent-hover"
                >
                  <span>Buka Tool</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
