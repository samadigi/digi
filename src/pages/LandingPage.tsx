import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Pause, Play } from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { FirebaseConfigBanner } from '../components/FirebaseConfigBanner';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';

type PreviewTab = 'materi' | 'lampiran' | 'tools';

const PREVIEW_TABS: Array<{ id: PreviewTab; label: string }> = [
  { id: 'materi', label: 'Materi Video' },
  { id: 'lampiran', label: 'File Pendukung' },
  { id: 'tools', label: 'Tools Digital' },
];

export function LandingPage() {
  const { profile } = useAuth();
  const { settings } = useTheme();
  const [activeTab, setActiveTab] = useState<PreviewTab>('materi');
  const [beamPaused, setBeamPaused] = useState(false);

  // 3D Tilt & Depth Parallax state for the Hero Portal Preview Card
  const previewCardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, px: 0, py: 0, active: false });

  const handlePreviewMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;
    const rect = previewCardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: -ny * 9,
      ry: nx * 10,
      px: nx * 10,
      py: ny * 8,
      active: true,
    });
  };

  const handlePreviewLeave = () => {
    setTilt({ rx: 0, ry: 0, px: 0, py: 0, active: false });
  };

  const brandName = settings.brandName || 'SAMA DIGI';
  const portalPath = profile ? (profile.role === 'admin' ? '/admin' : '/dashboard') : '/login';
  const portalLabel = profile ? 'Buka Dashboard' : 'Masuk Portal';

  return (
    <div className="min-h-screen bg-sd-bg text-sd-ink">
      <a href="#main-content" className="sd-skip-link">
        Langsung ke konten utama
      </a>

      <FirebaseConfigBanner />

      <header className="sticky top-0 z-40 border-b border-sd-line bg-sd-bg">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <Link to="/" aria-label={`Beranda ${brandName} LMS`}>
            <BrandLogo />
          </Link>

          <nav aria-label="Navigasi utama" className="hidden items-center gap-8 text-sm text-sd-muted md:flex">
            <a href="#struktur" className="transition-colors hover:text-sd-ink">
              Struktur Belajar
            </a>
            <a href="#akses" className="transition-colors hover:text-sd-ink">
              Akses Member
            </a>
          </nav>

          <Link
            to={portalPath}
            className="sd-action inline-flex items-center justify-center rounded-md bg-sd-accent px-4 py-2 text-sm font-bold text-sd-accent-ink hover:bg-sd-accent-hover"
          >
            {portalLabel}
          </Link>
        </div>
      </header>

      <main id="main-content">
        {/* SECTION 1: Editorial Asymmetric Hero */}
        <section className="border-b border-sd-line">
          <div className="mx-auto max-w-6xl px-6 py-16 lg:py-24">
            <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-10">
              <div className="lg:col-span-7">
                <h1 className="font-display text-4xl font-extrabold leading-[1.06] text-sd-ink sm:text-5xl lg:text-[3.5rem]">
                  Ruang belajar khusus untuk member {brandName}.
                </h1>

                <p className="mt-6 max-w-xl text-base leading-relaxed text-sd-muted sm:text-lg">
                  Tonton video tutorial terstruktur, baca panduan tertulis, unduh file praktik,
                  dan buka koleksi tools digital {brandName} dari satu akun member.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <Link
                    to={portalPath}
                    className="sd-action inline-flex min-h-11 items-center justify-center rounded-md bg-sd-accent px-6 py-3 text-sm font-bold text-sd-accent-ink hover:bg-sd-accent-hover"
                  >
                    {portalLabel}
                  </Link>
                  <a
                    href="#struktur"
                    className="sd-action inline-flex min-h-11 items-center justify-center rounded-md border border-sd-control bg-sd-surface px-5 py-3 text-sm font-semibold text-sd-ink hover:bg-sd-surface-hover"
                  >
                    Lihat Isi Portal
                  </a>
                </div>

                <p className="mt-8 border-t border-sd-line pt-5 text-sm text-sd-subtle">
                  Masuk menggunakan akun member {brandName} Anda untuk mengakses seluruh
                  materi, tools digital, dan template aplikasi.
                </p>
              </div>

              {/* Right Interactive Portal Preview with 3D Parallax Tilt + Running Border Beam */}
              <div
                className="lg:col-span-5"
                style={{ perspective: '1100px' }}
              >
                <div
                  ref={previewCardRef}
                  onMouseMove={handlePreviewMove}
                  onMouseLeave={handlePreviewLeave}
                  data-paused={beamPaused ? 'true' : 'false'}
                  className="sd-beam-card will-change-transform"
                  style={{
                    transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                    transformStyle: 'preserve-3d',
                    transition: tilt.active
                      ? 'transform 90ms ease-out'
                      : 'transform 380ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                >
                  <div className="sd-beam-inner bg-sd-surface">
                    <div className="border-b border-sd-line px-4 pt-3">
                      <div className="flex items-center justify-between pb-3">
                        <span className="font-mono text-xs text-sd-muted">
                          Pratinjau Isi Portal
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs text-sd-accent">
                            {brandName}
                          </span>
                          <button
                            type="button"
                            onClick={() => setBeamPaused((p) => !p)}
                            aria-label={beamPaused ? 'Jalankan lampu border' : 'Jeda lampu border'}
                            title={beamPaused ? 'Jalankan lampu border' : 'Jeda lampu border'}
                            className="flex h-6 w-6 items-center justify-center rounded border border-sd-line text-sd-subtle hover:border-sd-control hover:text-sd-ink"
                          >
                            {beamPaused ? (
                              <Play className="h-3 w-3" aria-hidden="true" />
                            ) : (
                              <Pause className="h-3 w-3" aria-hidden="true" />
                            )}
                          </button>
                        </div>
                      </div>
                      <div
                        role="tablist"
                        aria-label="Pratinjau fitur portal"
                        className="flex gap-1"
                      >
                        {PREVIEW_TABS.map((tab) => {
                          const selected = activeTab === tab.id;
                          return (
                            <button
                              key={tab.id}
                              type="button"
                              role="tab"
                              aria-selected={selected}
                              onClick={() => setActiveTab(tab.id)}
                              className={`border-b-2 px-3 py-2 text-xs font-semibold transition-colors ${
                                selected
                                  ? 'border-sd-accent text-sd-ink'
                                  : 'border-transparent text-sd-subtle hover:text-sd-ink'
                              }`}
                            >
                              {tab.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div role="tabpanel" className="p-5">
                      {activeTab === 'materi' && (
                        <div className="space-y-4">
                          <div
                            className="aspect-video w-full rounded-lg border border-sd-line bg-sd-bg p-4 flex flex-col justify-between transition-transform duration-150 ease-out"
                            style={{
                              transform: `translate3d(${tilt.px}px, ${tilt.py}px, 16px)`,
                            }}
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-mono text-[11px] text-sd-accent">
                                MODUL 01
                              </span>
                              <span className="font-mono text-[11px] text-sd-subtle">
                                YouTube / Video Upload
                              </span>
                            </div>
                            <div>
                              <p className="font-display text-lg font-bold text-sd-ink">
                                Pengenalan Ekosistem &amp; Workflow {brandName}
                              </p>
                              <p className="mt-1 text-xs text-sd-muted">
                                Dilengkapi catatan langkah kerja terformat HTML dan daftar file
                                praktik di bawah pemutar video.
                              </p>
                            </div>
                          </div>

                          <div
                            className="space-y-2 text-xs transition-transform duration-150 ease-out"
                            style={{
                              transform: `translate3d(${tilt.px * 0.5}px, ${tilt.py * 0.5}px, 8px)`,
                            }}
                          >
                            <div className="sd-surface-interactive flex items-center justify-between rounded-md border border-sd-line bg-sd-bg px-3 py-2.5">
                              <span className="font-medium text-sd-ink">
                                01. Pengenalan Sistem
                              </span>
                              <span className="font-mono text-sd-accent">Fundamental</span>
                            </div>
                            <div className="sd-surface-interactive flex items-center justify-between rounded-md border border-sd-line bg-sd-bg px-3 py-2.5">
                              <span className="font-medium text-sd-muted">
                                02. Riset &amp; Produksi Konten
                              </span>
                              <span className="font-mono text-sd-subtle">Strategi</span>
                            </div>
                          </div>
                        </div>
                      )}

                      {activeTab === 'lampiran' && (
                        <div
                          className="space-y-3 transition-transform duration-150 ease-out"
                          style={{
                            transform: `translate3d(${tilt.px * 0.6}px, ${tilt.py * 0.6}px, 12px)`,
                          }}
                        >
                          <p className="text-xs leading-relaxed text-sd-muted">
                            Setiap materi menyediakan file pendukung yang bisa diunduh langsung
                            maupun dibuka melalui Google Drive.
                          </p>
                          <div className="divide-y divide-sd-line rounded-lg border border-sd-line bg-sd-bg">
                            <div className="flex items-center justify-between px-3.5 py-3 text-xs">
                              <div>
                                <p className="font-medium text-sd-ink">
                                  Checklist_Onboarding_SamaDigi.pdf
                                </p>
                                <p className="mt-0.5 font-mono text-[11px] text-sd-subtle">
                                  Google Drive
                                </p>
                              </div>
                              <span className="font-mono text-sd-accent">Siap Unduh</span>
                            </div>
                            <div className="flex items-center justify-between px-3.5 py-3 text-xs">
                              <div>
                                <p className="font-medium text-sd-ink">
                                  Template_Workflow_Kerja.zip
                                </p>
                                <p className="mt-0.5 font-mono text-[11px] text-sd-subtle">
                                  Direct Upload
                                </p>
                              </div>
                              <span className="font-mono text-sd-accent">Siap Unduh</span>
                            </div>
                          </div>
                        </div>
                      )}

                      {activeTab === 'tools' && (
                        <div
                          className="space-y-3 transition-transform duration-150 ease-out"
                          style={{
                            transform: `translate3d(${tilt.px * 0.6}px, ${tilt.py * 0.6}px, 12px)`,
                          }}
                        >
                          <p className="text-xs leading-relaxed text-sd-muted">
                            Koleksi tools digital pilihan yang disusun rapi per kategori agar
                            member langsung membuka tautan resmi tanpa mencari ulang.
                          </p>
                          <div className="space-y-2">
                            <div className="sd-surface-interactive rounded-lg border border-sd-line bg-sd-bg p-3">
                              <p className="text-xs font-semibold text-sd-ink">
                                Canva Brand Kit {brandName}
                              </p>
                              <p className="mt-1 text-xs text-sd-muted">
                                Template visual dan presentasi siap pakai untuk member.
                              </p>
                            </div>
                            <div className="sd-surface-interactive rounded-lg border border-sd-line bg-sd-bg p-3">
                              <p className="text-xs font-semibold text-sd-ink">
                                Notion Workspace &amp; SOP
                              </p>
                              <p className="mt-1 text-xs text-sd-muted">
                                Panduan operasional dan tracker proyek harian.
                              </p>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: Editorial Numbered Index */}
        <section id="struktur" className="border-b border-sd-line bg-sd-surface">
          <div className="mx-auto max-w-6xl px-6 py-20 lg:py-24">
            <div className="grid gap-10 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <h2 className="font-display text-3xl font-bold leading-tight text-sd-ink">
                  Semua kebutuhan belajar member dalam satu struktur.
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-sd-muted">
                  Konten dikelola langsung oleh Admin {brandName} dan tersinkronisasi ke
                  dashboard member secara real-time.
                </p>
              </div>

              <div className="lg:col-span-8 divide-y divide-sd-line border-t border-b border-sd-line">
                <div className="grid gap-3 py-6 sm:grid-cols-12">
                  <span className="font-mono text-sm font-medium text-sd-accent sm:col-span-2">
                    01
                  </span>
                  <div className="sm:col-span-10">
                    <h3 className="font-display text-xl font-bold text-sd-ink">
                      Video Tutorial Terstruktur
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-sd-muted">
                      Materi video diputar langsung di halaman pelajaran sesuai urutan modul,
                      sehingga Anda dapat belajar secara bertahap dan mengulang sesi kapan saja.
                    </p>
                  </div>
                </div>

                <div className="grid gap-3 py-6 sm:grid-cols-12">
                  <span className="font-mono text-sm font-medium text-sd-accent sm:col-span-2">
                    02
                  </span>
                  <div className="sm:col-span-10">
                    <h3 className="font-display text-xl font-bold text-sd-ink">
                      Penjelasan Lengkap &amp; File Pendukung
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-sd-muted">
                      Di bawah setiap video tersedia catatan teknis terformat dan daftar file
                      pendukung dari Google Drive atau unggahan langsung yang siap diunduh.
                    </p>
                  </div>
                </div>

                <div className="grid gap-3 py-6 sm:grid-cols-12">
                  <span className="font-mono text-sm font-medium text-sd-accent sm:col-span-2">
                    03
                  </span>
                  <div className="sm:col-span-10">
                    <h3 className="font-display text-xl font-bold text-sd-ink">
                      Direktori Tools Digital &amp; Kontrol Akses Role
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-sd-muted">
                      Member mendapatkan daftar tools digital beserta deskripsi dan tautan
                      resmi. Seluruh data dilindungi autentikasi dan aturan keamanan berbasis
                      role Admin dan Member.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3: Calm Closing Band + Single-Row Footer */}
        <section id="akses" className="bg-sd-bg">
          <div className="mx-auto max-w-6xl px-6 py-20">
            <div className="flex flex-col items-start justify-between gap-8 rounded-xl border border-sd-control bg-sd-surface p-8 sm:p-10 lg:flex-row lg:items-center">
              <div className="max-w-xl">
                <h2 className="font-display text-2xl font-bold text-sd-ink sm:text-3xl">
                  Sudah terdaftar sebagai member {brandName}?
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-sd-muted">
                  Gunakan email dan password akun Anda untuk masuk ke Portal Member {brandName}.
                </p>
              </div>
              <Link
                to={portalPath}
                className="sd-action inline-flex min-h-11 shrink-0 items-center justify-center rounded-md bg-sd-accent px-6 py-3 text-sm font-bold text-sd-accent-ink hover:bg-sd-accent-hover"
              >
                {portalLabel}
              </Link>
            </div>

            <footer className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-sd-line pt-6 text-xs text-sd-subtle sm:flex-row sm:items-center">
              <BrandLogo />
              <p>&copy; {new Date().getFullYear()} {brandName} LMS. Pusat Pembelajaran Member.</p>
            </footer>
          </div>
        </section>
      </main>
    </div>
  );
}
