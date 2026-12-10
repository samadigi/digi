import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, FileCode2, Palette, Plus, Users, Wrench } from 'lucide-react';
import { DashboardLayout } from '../../components/DashboardLayout';
import { subscribeAllMaterials } from '../../services/materials';
import { subscribeMembers } from '../../services/members';
import { subscribeTools } from '../../services/tools';
import type { Material, ToolItem, UserProfile } from '../../types';

export function AdminOverview() {
  const [materials, setMaterials] = useState<Material[]>([]);
  const [tools, setTools] = useState<ToolItem[]>([]);
  const [members, setMembers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubs: Array<() => void> = [];
    try {
      unsubs.push(
        subscribeAllMaterials((items) => {
          setMaterials(items);
          setLoading(false);
        })
      );
      unsubs.push(subscribeTools(setTools));
      unsubs.push(subscribeMembers(setMembers));
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
    return () => unsubs.forEach((u) => u());
  }, []);

  const publishedCount = materials.filter((m) => m.published).length;
  const draftCount = materials.length - publishedCount;
  const activeMembers = members.filter((m) => m.status === 'active').length;
  const inactiveMembers = members.length - activeMembers;

  return (
    <DashboardLayout
      mode="admin"
      title="Ringkasan Operasional"
      subtitle="Pantau status materi, direktori tools, dan akun member"
      headerAction={
        <Link
          to="/admin/materials"
          className="sd-action inline-flex min-h-10 items-center gap-2 rounded-md bg-sd-accent px-4 py-2 text-xs font-bold text-sd-accent-ink hover:bg-sd-accent-hover"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Kelola Materi</span>
        </Link>
      }
    >
      <section
        aria-label="Ringkasan data aktual"
        className="grid divide-y divide-sd-line rounded-xl border border-sd-line bg-sd-surface sm:grid-cols-3 sm:divide-y-0 sm:divide-x"
      >
        <div className="p-5">
          <p className="font-mono text-xs text-sd-muted">MATERI PEMBELAJARAN</p>
          <div className="mt-2 flex items-baseline gap-3">
            <span className="font-display text-3xl font-extrabold text-sd-ink">
              {loading ? '...' : materials.length}
            </span>
            <span className="text-xs text-sd-muted">
              {publishedCount} published, {draftCount} draft
            </span>
          </div>
        </div>

        <div className="p-5">
          <p className="font-mono text-xs text-sd-muted">TOOLS DIGITAL</p>
          <div className="mt-2 flex items-baseline gap-3">
            <span className="font-display text-3xl font-extrabold text-sd-ink">
              {loading ? '...' : tools.length}
            </span>
            <span className="text-xs text-sd-muted">tautan aktif untuk member</span>
          </div>
        </div>

        <div className="p-5">
          <p className="font-mono text-xs text-sd-muted">AKUN TERDAFTAR</p>
          <div className="mt-2 flex items-baseline gap-3">
            <span className="font-display text-3xl font-extrabold text-sd-ink">
              {loading ? '...' : members.length}
            </span>
            <span className="text-xs text-sd-muted">
              {activeMembers} aktif, {inactiveMembers} nonaktif
            </span>
          </div>
        </div>
      </section>

      <div className="mt-7 grid gap-6 lg:grid-cols-12">
        <section className="lg:col-span-7 rounded-xl border border-sd-line bg-sd-surface">
          <div className="flex items-center justify-between border-b border-sd-line px-5 py-4">
            <div>
              <h2 className="font-display text-base font-bold text-sd-ink">
                Daftar Materi Terbaru
              </h2>
              <p className="text-xs text-sd-muted">
                Periksa materi draft yang perlu dipublikasikan ke member.
              </p>
            </div>
            <Link
              to="/admin/materials"
              className="text-xs font-semibold text-sd-accent hover:underline"
            >
              Kelola Semua
            </Link>
          </div>

          {materials.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-sm text-sd-muted">
                Belum ada materi. Tambahkan modul pertama dari halaman Kelola Materi.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-sd-line">
              {materials.slice(0, 5).map((m) => (
                <li
                  key={m.id}
                  className="flex items-center justify-between gap-4 px-5 py-3.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-sd-ink">{m.title}</p>
                    <p className="mt-0.5 text-xs text-sd-subtle">
                      {m.category} · {m.videoType === 'youtube' ? 'YouTube' : 'Video Upload'} ·{' '}
                      {m.attachments?.length || 0} lampiran
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded px-2 py-0.5 font-mono text-[11px] font-medium border ${
                      m.published
                        ? 'bg-sd-success-bg text-sd-success-ink border-sd-success-border'
                        : 'bg-sd-bg text-sd-muted border-sd-control'
                    }`}
                  >
                    {m.published ? 'Published' : 'Draft'}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="lg:col-span-5 space-y-6">
          <section className="rounded-xl border border-sd-line bg-sd-surface">
            <div className="flex items-center justify-between border-b border-sd-line px-5 py-4">
              <h2 className="font-display text-base font-bold text-sd-ink">
                Akun Member Terbaru
              </h2>
              <Link
                to="/admin/members"
                className="text-xs font-semibold text-sd-accent hover:underline"
              >
                Kelola Member
              </Link>
            </div>

            {members.length === 0 ? (
              <div className="p-6 text-center text-xs text-sd-muted">
                Belum ada akun terdaftar.
              </div>
            ) : (
              <ul className="divide-y divide-sd-line">
                {members.slice(0, 4).map((u) => (
                  <li
                    key={u.uid}
                    className="flex items-center justify-between gap-3 px-5 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-sd-ink">
                        {u.displayName}
                      </p>
                      <p className="truncate text-xs text-sd-subtle">{u.email}</p>
                    </div>
                    <span
                      className={`shrink-0 rounded px-2 py-0.5 font-mono text-[11px] font-medium border ${
                        u.status === 'active'
                          ? 'bg-sd-success-bg text-sd-success-ink border-sd-success-border'
                          : 'bg-sd-danger-bg text-sd-danger-ink border-sd-danger-border'
                      }`}
                    >
                      {u.status === 'active' ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-xl border border-sd-line bg-sd-surface p-5">
            <h2 className="font-display text-sm font-bold text-sd-ink">Pintasan Kerja</h2>
            <div className="mt-3 space-y-2">
              <Link
                to="/admin/materials"
                className="sd-surface-interactive flex items-center gap-3 rounded-md border border-sd-line bg-sd-bg px-3.5 py-2.5 text-xs font-semibold text-sd-ink"
              >
                <BookOpen className="h-4 w-4 text-sd-accent" aria-hidden="true" />
                <span>Tambah atau Edit Materi Video</span>
              </Link>
              <Link
                to="/admin/tools"
                className="sd-surface-interactive flex items-center gap-3 rounded-md border border-sd-line bg-sd-bg px-3.5 py-2.5 text-xs font-semibold text-sd-ink"
              >
                <Wrench className="h-4 w-4 text-sd-accent" aria-hidden="true" />
                <span>Tambah atau Edit Tools Digital</span>
              </Link>
              <Link
                to="/admin/templates"
                className="sd-surface-interactive flex items-center gap-3 rounded-md border border-sd-line bg-sd-bg px-3.5 py-2.5 text-xs font-semibold text-sd-ink"
              >
                <FileCode2 className="h-4 w-4 text-sd-accent" aria-hidden="true" />
                <span>Tambah atau Edit Template Aplikasi</span>
              </Link>
              <Link
                to="/admin/members"
                className="sd-surface-interactive flex items-center gap-3 rounded-md border border-sd-line bg-sd-bg px-3.5 py-2.5 text-xs font-semibold text-sd-ink"
              >
                <Users className="h-4 w-4 text-sd-accent" aria-hidden="true" />
                <span>Tambah Akun atau Reset Password Member</span>
              </Link>
              <Link
                to="/admin/settings"
                className="sd-surface-interactive flex items-center gap-3 rounded-md border border-sd-line bg-sd-bg px-3.5 py-2.5 text-xs font-semibold text-sd-ink"
              >
                <Palette className="h-4 w-4 text-sd-accent" aria-hidden="true" />
                <span>Ganti Tema Global, Logo &amp; Spotlight</span>
              </Link>
            </div>
          </section>
        </div>
      </div>
    </DashboardLayout>
  );
}
