import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Paperclip, Play, Search, Video } from 'lucide-react';
import { DashboardLayout } from '../../components/DashboardLayout';
import { getYouTubeThumbnail } from '../../lib/youtube';
import { subscribePublishedMaterials } from '../../services/materials';
import type { Material } from '../../types';

export function MemberMaterials() {
  const [materials, setMaterials] = useState<Material[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');

  useEffect(() => {
    try {
      const unsub = subscribePublishedMaterials(
        (items) => {
          setMaterials(items);
          setLoading(false);
        },
        (err) => {
          console.error(err);
          setError('Gagal memuat daftar materi. Periksa koneksi internet atau aturan Firestore.');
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
    const counts = new Map<string, number>();
    materials.forEach((m) => {
      const c = m.category?.trim() || 'Umum';
      counts.set(c, (counts.get(c) || 0) + 1);
    });
    return [
      { name: 'Semua', count: materials.length },
      ...Array.from(counts.entries()).map(([name, count]) => ({ name, count })),
    ];
  }, [materials]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return materials.filter((m) => {
      const matchCat = selectedCategory === 'Semua' || m.category === selectedCategory;
      const matchSearch =
        !q ||
        m.title.toLowerCase().includes(q) ||
        m.description.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [materials, search, selectedCategory]);

  const showSpotlight = !search.trim() && selectedCategory === 'Semua' && filtered.length > 0;
  const spotlightItem = showSpotlight ? filtered[0] : null;
  const gridItems = showSpotlight ? filtered.slice(1) : filtered;

  const renderThumb = (item: Material) => {
    const thumb =
      item.thumbnailUrl ||
      (item.videoType === 'youtube' ? getYouTubeThumbnail(item.videoUrl) : null);

    if (thumb) {
      return (
        <img
          src={thumb}
          alt={item.title}
          width={640}
          height={360}
          loading="lazy"
          className="h-full w-full object-cover"
        />
      );
    }
    return (
      <div className="flex h-full w-full items-center justify-center bg-sd-bg">
        <Video className="h-8 w-8 text-sd-control" aria-hidden="true" />
      </div>
    );
  };

  return (
    <DashboardLayout
      mode="member"
      title="Materi Belajar"
      subtitle="Pilih modul video untuk mulai belajar dan unduh file pendukungnya"
    >
      <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <label htmlFor="member-material-search" className="sr-only">
            Cari materi
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-sd-subtle"
            aria-hidden="true"
          />
          <input
            id="member-material-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari judul atau topik materi..."
            className="w-full rounded-md border border-sd-control bg-sd-surface py-2.5 pl-9 pr-3.5 text-sm text-sd-ink placeholder-sd-subtle"
          />
        </div>

        {categories.length > 1 && (
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter kategori materi">
            {categories.map((cat) => {
              const active = selectedCategory === cat.name;
              return (
                <button
                  key={cat.name}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedCategory(cat.name)}
                  className={`min-h-10 rounded-md px-3.5 py-2 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-sd-accent text-sd-accent-ink'
                      : 'border border-sd-control bg-sd-surface text-sd-ink hover:bg-sd-surface-hover'
                  }`}
                >
                  {cat.name}{' '}
                  <span className={active ? 'opacity-80' : 'text-sd-subtle'}>({cat.count})</span>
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
          <p className="text-sm font-medium text-sd-muted">Memuat daftar materi pembelajaran...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-sd-line bg-sd-surface p-12 text-center">
          <BookOpen className="mx-auto h-9 w-9 text-sd-subtle" aria-hidden="true" />
          <h2 className="mt-4 font-display text-lg font-bold text-sd-ink">
            {materials.length === 0
              ? 'Belum ada materi yang dipublikasikan'
              : 'Tidak ada materi yang cocok dengan filter'}
          </h2>
          <p className="mt-1.5 text-sm text-sd-muted">
            {materials.length === 0
              ? 'Admin belum menerbitkan modul pembelajaran. Silakan cek kembali nanti.'
              : 'Ubah kata kunci pencarian atau tampilkan semua kategori.'}
          </p>
          {materials.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setSelectedCategory('Semua');
              }}
              className="sd-action mt-5 rounded-md border border-sd-control bg-sd-bg px-4 py-2 text-xs font-semibold text-sd-ink hover:bg-sd-surface-hover"
            >
              Reset Filter
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-8">
          {spotlightItem && (
            <section aria-label="Materi terbaru">
              <Link
                to={`/dashboard/materials/${spotlightItem.id}`}
                className="sd-surface-interactive group grid overflow-hidden rounded-xl border border-sd-control bg-sd-surface lg:grid-cols-12"
              >
                <div className="relative aspect-video lg:col-span-6 lg:aspect-auto bg-sd-bg border-b border-sd-line lg:border-b-0 lg:border-r">
                  {renderThumb(spotlightItem)}
                </div>
                <div className="flex flex-col justify-between p-6 lg:col-span-6 lg:p-8">
                  <div>
                    <div className="flex items-center gap-3 text-xs">
                      <span className="font-mono font-medium text-sd-accent">MATERI TERBARU</span>
                      <span className="text-sd-control">/</span>
                      <span className="text-sd-muted">{spotlightItem.category || 'Umum'}</span>
                    </div>
                    <h2 className="mt-3 font-display text-2xl font-bold leading-snug text-sd-ink group-hover:text-sd-accent transition-colors">
                      {spotlightItem.title}
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-sd-muted">
                      {spotlightItem.description}
                    </p>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-sd-line pt-4">
                    <div className="flex items-center gap-4 text-xs text-sd-muted">
                      <span className="font-mono">
                        {spotlightItem.videoType === 'youtube' ? 'YouTube' : 'Video Upload'}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Paperclip className="h-3.5 w-3.5 text-sd-accent" aria-hidden="true" />
                        {spotlightItem.attachments?.length || 0} file pendukung
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-md bg-sd-accent px-3.5 py-2 text-xs font-bold text-sd-accent-ink">
                      <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                      Mulai Belajar
                    </span>
                  </div>
                </div>
              </Link>
            </section>
          )}

          {gridItems.length > 0 && (
            <section aria-label="Daftar materi lainnya">
              {spotlightItem && (
                <h2 className="mb-4 font-display text-lg font-bold text-sd-ink">
                  Modul Lainnya
                </h2>
              )}
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {gridItems.map((item) => (
                  <Link
                    key={item.id}
                    to={`/dashboard/materials/${item.id}`}
                    className="sd-surface-interactive group flex flex-col overflow-hidden rounded-xl border border-sd-line bg-sd-surface"
                  >
                    <div className="relative aspect-video w-full overflow-hidden border-b border-sd-line bg-sd-bg">
                      {renderThumb(item)}
                    </div>

                    <div className="flex flex-1 flex-col p-5">
                      <span className="font-mono text-[11px] text-sd-accent">
                        {item.category || 'Umum'}
                      </span>
                      <h3 className="mt-1.5 font-display text-base font-bold text-sd-ink line-clamp-2 group-hover:text-sd-accent transition-colors">
                        {item.title}
                      </h3>
                      <p className="mt-2 flex-1 text-xs leading-relaxed text-sd-muted line-clamp-3">
                        {item.description}
                      </p>

                      <div className="mt-4 flex items-center justify-between border-t border-sd-line pt-3 text-xs text-sd-subtle">
                        <span className="font-mono">
                          {item.videoType === 'youtube' ? 'YouTube' : 'Video Upload'}
                        </span>
                        <span className="inline-flex items-center gap-1 text-sd-muted">
                          <Paperclip className="h-3.5 w-3.5 text-sd-accent" aria-hidden="true" />
                          {item.attachments?.length || 0} file
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
