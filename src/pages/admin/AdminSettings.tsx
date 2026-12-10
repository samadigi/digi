import { useEffect, useState, type FormEvent } from 'react';
import { Check, CheckCircle2, RotateCcw, Upload } from 'lucide-react';
import { DashboardLayout } from '../../components/DashboardLayout';
import { DEFAULT_LOGO_PATH } from '../../components/BrandLogo';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { THEME_PRESETS } from '../../lib/themes';
import type { ThemeId } from '../../types';

export function AdminSettings() {
  const { profile } = useAuth();
  const { settings, saveSettings, uploadLogo } = useTheme();

  const [themeId, setThemeId] = useState<ThemeId>(settings.themeId);
  const [brandName, setBrandName] = useState(settings.brandName);
  const [logoUrl, setLogoUrl] = useState(settings.logoUrl);
  const [spotlightEnabled, setSpotlightEnabled] = useState(settings.spotlightEnabled);

  const [saving, setSaving] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    setThemeId(settings.themeId);
    setBrandName(settings.brandName);
    setLogoUrl(settings.logoUrl);
    setSpotlightEnabled(settings.spotlightEnabled);
  }, [settings]);

  // Apply theme immediately on click AND persist globally so every member sees it
  const handleSelectTheme = async (nextThemeId: ThemeId) => {
    setThemeId(nextThemeId);
    setError(null);
    setNotice(null);
    if (!profile) return;
    setSaving(true);
    try {
      await saveSettings(
        {
          themeId: nextThemeId,
          brandName,
          logoUrl,
          spotlightEnabled,
        },
        profile.uid
      );
      const preset = THEME_PRESETS.find((t) => t.id === nextThemeId);
      setNotice(
        `Tema "${preset?.name || nextThemeId}" aktif secara global untuk semua pengunjung, member, dan admin.`
      );
    } catch (err) {
      setError(`Gagal menyimpan tema: ${(err as Error).message}`);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleSpotlight = async () => {
    const next = !spotlightEnabled;
    setSpotlightEnabled(next);
    setError(null);
    setNotice(null);
    if (!profile) return;
    setSaving(true);
    try {
      await saveSettings(
        {
          themeId,
          brandName,
          logoUrl,
          spotlightEnabled: next,
        },
        profile.uid
      );
      setNotice(
        next
          ? 'Efek mouse spotlight diaktifkan secara global.'
          : 'Efek mouse spotlight dinonaktifkan secara global.'
      );
    } catch (err) {
      setError(`Gagal memperbarui spotlight: ${(err as Error).message}`);
    } finally {
      setSaving(false);
    }
  };

  const handleLogoUpload = async (file: File) => {
    if (!profile) return;
    setError(null);
    setNotice(null);
    setUploadProgress(0);
    try {
      const url = await uploadLogo(file, setUploadProgress);
      setLogoUrl(url);
      await saveSettings(
        {
          themeId,
          brandName,
          logoUrl: url,
          spotlightEnabled,
        },
        profile.uid
      );
      setNotice('Logo baru berhasil diunggah dan diterapkan ke seluruh website.');
    } catch (err) {
      setError(`Gagal mengunggah logo: ${(err as Error).message}`);
    } finally {
      setUploadProgress(null);
    }
  };

  const handleResetLogo = async () => {
    if (!profile) return;
    setError(null);
    setNotice(null);
    setSaving(true);
    try {
      setLogoUrl('');
      await saveSettings(
        {
          themeId,
          brandName,
          logoUrl: '',
          spotlightEnabled,
        },
        profile.uid
      );
      setNotice('Logo dikembalikan ke monogram default SAMA DIGI.');
    } catch (err) {
      setError(`Gagal mereset logo: ${(err as Error).message}`);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveBranding = async (e: FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      await saveSettings(
        {
          themeId,
          brandName: brandName.trim() || 'SAMA DIGI',
          logoUrl: logoUrl.trim(),
          spotlightEnabled,
        },
        profile.uid
      );
      setNotice('Pengaturan branding berhasil disimpan dan disinkronkan ke semua member.');
    } catch (err) {
      setError(`Gagal menyimpan pengaturan: ${(err as Error).message}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout
      mode="admin"
      title="Tampilan & Logo Global"
      subtitle="Perubahan tema, logo, dan efek spotlight di sini langsung berlaku untuk semua member & pengunjung"
    >
      {error && (
        <div
          role="alert"
          className="mb-5 rounded-md border border-sd-danger-border bg-sd-danger-bg p-3.5 text-xs text-sd-danger-ink"
        >
          {error}
        </div>
      )}

      {notice && (
        <div
          role="status"
          className="mb-5 flex items-center gap-2 rounded-md border border-sd-success-border bg-sd-success-bg p-3.5 text-xs text-sd-success-ink"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{notice}</span>
        </div>
      )}

      <div className="space-y-8">
        {/* SECTION 1: Global Theme Selector */}
        <section className="rounded-xl border border-sd-line bg-sd-surface p-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-sd-line pb-4">
            <div>
              <h2 className="font-display text-lg font-bold text-sd-ink">
                Tema &amp; Gaya Desain Global (7 Pilihan)
              </h2>
              <p className="mt-1 text-xs text-sd-muted">
                Setiap tema mengubah warna, jenis huruf (font), bentuk sudut kartu, dan gaya
                tampilan secara menyeluruh untuk semua pengunjung dan member.
              </p>
            </div>
            <span className="font-mono text-xs text-sd-accent">
              {saving ? 'Menyimpan...' : 'Sinkron Real-Time'}
            </span>
          </div>

          <div
            role="radiogroup"
            aria-label="Pilihan tema desain global"
            className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            {THEME_PRESETS.map((preset) => {
              const active = themeId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => handleSelectTheme(preset.id)}
                  className={`sd-action flex flex-col justify-between rounded-lg border p-4 text-left ${
                    active
                      ? 'border-sd-accent bg-sd-surface-hover ring-1 ring-sd-accent'
                      : 'border-sd-line bg-sd-bg hover:border-sd-control'
                  }`}
                >
                  <div>
                    {/* Live Mini Style Preview (exact font + radius + border + colors) */}
                    <div
                      className="mb-3.5 p-3"
                      style={{
                        backgroundColor: preset.swatches.bg,
                        borderRadius: preset.preview.cardRadius,
                        border: `${preset.preview.borderWidth} solid ${preset.swatches.line}`,
                      }}
                    >
                      <div
                        className="p-2.5 flex items-center justify-between gap-2"
                        style={{
                          backgroundColor: preset.swatches.surface,
                          borderRadius: preset.preview.btnRadius,
                          border: `${preset.preview.borderWidth} solid ${preset.swatches.line}`,
                        }}
                      >
                        <div className="min-w-0">
                          <p
                            className="truncate text-sm font-bold leading-tight"
                            style={{
                              color: preset.swatches.ink,
                              fontFamily: preset.preview.fontFamily,
                            }}
                          >
                            Aa {preset.styleCategory}
                          </p>
                          <p
                            className="mt-0.5 text-[10px] opacity-75"
                            style={{ color: preset.swatches.ink }}
                          >
                            {preset.modeLabel}
                          </p>
                        </div>
                        <span
                          className="shrink-0 px-2 py-1 text-[10px] font-bold"
                          style={{
                            backgroundColor: preset.swatches.accent,
                            color: preset.swatches.accentInk,
                            borderRadius: preset.preview.btnRadius,
                          }}
                        >
                          Tombol
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-base font-bold text-sd-ink">
                        {preset.name}
                      </h3>
                      {active && (
                        <span className="inline-flex items-center gap-1 rounded bg-sd-accent px-2 py-0.5 font-mono text-[10px] font-bold text-sd-accent-ink">
                          <Check className="h-3 w-3" aria-hidden="true" />
                          AKTIF
                        </span>
                      )}
                    </div>

                    <p className="mt-1.5 text-xs leading-relaxed text-sd-muted">
                      {preset.description}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-1.5 font-mono text-[10px] text-sd-subtle">
                      <span className="rounded border border-sd-line bg-sd-surface px-1.5 py-0.5">
                        {preset.fontLabel}
                      </span>
                      <span className="rounded border border-sd-line bg-sd-surface px-1.5 py-0.5">
                        {preset.shapeLabel}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* SECTION 2: Logo Upload & Brand Name */}
        <section className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleSaveBranding}
            className="lg:col-span-7 rounded-xl border border-sd-line bg-sd-surface p-6 space-y-5"
          >
            <div className="border-b border-sd-line pb-4">
              <h2 className="font-display text-lg font-bold text-sd-ink">
                Logo &amp; Nama Brand
              </h2>
              <p className="mt-1 text-xs text-sd-muted">
                Unggah logo PNG, SVG, atau WebP (disarankan rasio kotak/transparan). Logo otomatis
                tampil di Landing Page, Login, Member Portal, dan Admin Panel.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-5">
              <img
                src={logoUrl || DEFAULT_LOGO_PATH}
                alt={`Preview logo ${brandName}`}
                width={64}
                height={64}
                className="h-16 w-auto max-w-[180px] shrink-0 object-contain"
              />

              <div className="flex flex-wrap items-center gap-2.5">
                <label className="sd-action inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-md bg-sd-accent px-4 py-2 text-xs font-bold text-sd-accent-ink hover:bg-sd-accent-hover">
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Upload File Logo</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/svg+xml"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleLogoUpload(file);
                    }}
                  />
                </label>

                {logoUrl && (
                  <button
                    type="button"
                    onClick={handleResetLogo}
                    className="sd-action inline-flex min-h-10 items-center gap-1.5 rounded-md border border-sd-control bg-sd-bg px-3.5 py-2 text-xs font-semibold text-sd-ink hover:bg-sd-surface-hover"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Reset Default</span>
                  </button>
                )}
              </div>
            </div>

            {uploadProgress !== null && (
              <p className="font-mono text-xs text-sd-accent">
                Mengunggah logo: {uploadProgress}%
              </p>
            )}

            <div>
              <label
                htmlFor="brand-name-input"
                className="mb-1.5 block text-xs font-semibold text-sd-ink"
              >
                Nama Brand
              </label>
              <input
                id="brand-name-input"
                type="text"
                required
                maxLength={60}
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
                placeholder="SAMA DIGI"
                className="w-full rounded-md border border-sd-control bg-sd-bg px-3.5 py-2 text-sm text-sd-ink placeholder-sd-subtle"
              />
            </div>

            <div>
              <label
                htmlFor="brand-logo-url"
                className="mb-1.5 block text-xs font-semibold text-sd-ink"
              >
                Atau Tempel URL Logo (opsional)
              </label>
              <input
                id="brand-logo-url"
                type="url"
                value={logoUrl.startsWith('data:') ? '' : logoUrl}
                onChange={(e) => setLogoUrl(e.target.value)}
                placeholder="https://..."
                className="w-full rounded-md border border-sd-control bg-sd-bg px-3.5 py-2 text-sm text-sd-ink placeholder-sd-subtle"
              />
            </div>

            <div className="flex justify-end border-t border-sd-line pt-4">
              <button
                type="submit"
                disabled={saving || uploadProgress !== null}
                className="sd-action min-h-10 rounded-md bg-sd-accent px-5 py-2 text-xs font-bold text-sd-accent-ink hover:bg-sd-accent-hover disabled:opacity-50"
              >
                {saving ? 'Menyimpan...' : 'Simpan Branding'}
              </button>
            </div>
          </form>

          {/* SECTION 3: Mouse Spotlight Effect Toggle */}
          <div className="lg:col-span-5 rounded-xl border border-sd-line bg-sd-surface p-6 flex flex-col justify-between">
            <div>
              <div className="border-b border-sd-line pb-4">
                <h2 className="font-display text-lg font-bold text-sd-ink">
                  Efek Mouse Spotlight
                </h2>
                <p className="mt-1 text-xs text-sd-muted">
                  Sorotan cahaya lembut yang mengikuti pergerakan kursor di desktop, disesuaikan
                  otomatis dengan warna aksen tema yang sedang aktif.
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between gap-4 rounded-lg border border-sd-line bg-sd-bg p-4">
                <div>
                  <p className="text-sm font-semibold text-sd-ink">Spotlight Kursor Global</p>
                  <p className="mt-0.5 text-xs text-sd-muted">
                    Status saat ini:{' '}
                    <strong className="text-sd-accent">
                      {spotlightEnabled ? 'Aktif' : 'Nonaktif'}
                    </strong>
                  </p>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={spotlightEnabled}
                  aria-label="Aktifkan atau nonaktifkan efek mouse spotlight"
                  onClick={handleToggleSpotlight}
                  disabled={saving}
                  className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors ${
                    spotlightEnabled
                      ? 'border-sd-accent bg-sd-accent'
                      : 'border-sd-control bg-sd-surface'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`inline-block h-5 w-5 rounded-full transition-transform ${
                      spotlightEnabled
                        ? 'translate-x-6 bg-sd-accent-ink'
                        : 'translate-x-1 bg-sd-muted'
                    }`}
                  />
                </button>
              </div>
            </div>

            <p className="mt-6 border-t border-sd-line pt-4 text-xs leading-relaxed text-sd-subtle">
              Efek otomatis dimatikan pada perangkat layar sentuh (mobile/tablet) dan saat
              pengguna mengaktifkan preferensi <code>prefers-reduced-motion</code> demi
              kenyamanan dan performa.
            </p>
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}
