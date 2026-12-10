import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { FirebaseConfigBanner } from '../components/FirebaseConfigBanner';
import { StudyDeskWidget } from '../components/StudyDeskWidget';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { isFirebaseConfigured } from '../lib/firebase';

function mapAuthError(code?: string): string {
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Username/email atau password salah. Periksa kembali data masuk Anda.';
    case 'auth/invalid-email':
      return 'Format username atau email tidak valid.';
    case 'auth/user-disabled':
      return 'Akun ini telah dinonaktifkan oleh Admin.';
    case 'auth/too-many-requests':
      return 'Terlalu banyak percobaan login. Tunggu beberapa menit lalu coba lagi.';
    default:
      return 'Gagal masuk. Periksa koneksi internet atau konfigurasi Firebase Anda.';
  }
}

export function LoginPage() {
  const { profile, loading, authError, clearAuthError, login, requestPasswordReset } = useAuth();
  const { settings } = useTheme();
  const navigate = useNavigate();

  const brandName = settings.brandName || 'SAMA DIGI';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [resetMode, setResetMode] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  useEffect(() => {
    if (!loading && profile) {
      navigate(profile.role === 'admin' ? '/admin' : '/dashboard', { replace: true });
    }
  }, [loading, profile, navigate]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    clearAuthError();
    setSubmitting(true);
    try {
      await login(email, password);
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      setErrorMsg(
        code ? mapAuthError(code) : (err as Error)?.message || 'Terjadi kesalahan saat masuk.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setResetSent(false);
    setSubmitting(true);
    try {
      await requestPasswordReset(email);
      setResetSent(true);
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      setErrorMsg(
        code ? mapAuthError(code) : (err as Error)?.message || 'Gagal mengirim tautan reset password.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const displayedError = errorMsg || authError;

  return (
    <div className="min-h-screen bg-sd-bg text-sd-ink flex flex-col">
      <FirebaseConfigBanner />

      <main className="grid flex-1 lg:grid-cols-12">
        {/* Left Brand Panel */}
        <div className="flex flex-col justify-between border-b border-sd-line bg-sd-surface p-8 lg:col-span-5 lg:border-b-0 lg:border-r lg:p-12">
          <div className="flex items-center justify-between">
            <Link to="/" aria-label="Kembali ke beranda">
              <BrandLogo />
            </Link>
            <Link
              to="/"
              className="text-xs font-medium text-sd-muted underline underline-offset-4 hover:text-sd-ink"
            >
              Beranda
            </Link>
          </div>

          <div className="my-12 lg:my-0">
            <h1 className="font-display text-3xl font-extrabold leading-tight text-sd-ink sm:text-4xl">
              Portal masuk {brandName} LMS.
            </h1>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-sd-muted">
              Masuk dengan akun member {brandName} Anda untuk mengakses seluruh materi
              pembelajaran, tools digital, dan template aplikasi.
            </p>

            <StudyDeskWidget />
          </div>

          <p className="text-xs text-sd-subtle">
            Pendaftaran akun member dikelola oleh Admin {brandName}.
          </p>
        </div>

        {/* Right Form Panel */}
        <div className="flex items-center justify-center px-6 py-12 lg:col-span-7 lg:px-12">
          <div className="w-full max-w-md">
            <div className="mb-7">
              <h2 className="font-display text-2xl font-bold text-sd-ink">
                {resetMode ? 'Reset Password Akun' : 'Masuk ke Portal'}
              </h2>
              <p className="mt-1.5 text-sm text-sd-muted">
                {resetMode
                  ? 'Masukkan email terdaftar untuk menerima tautan pengaturan ulang password.'
                  : `Gunakan username atau email akun ${brandName} Anda.`}
              </p>
            </div>

            {displayedError && (
              <div
                role="alert"
                className="mb-5 flex items-start gap-2.5 rounded-md border border-sd-danger-border bg-sd-danger-bg p-3.5 text-xs text-sd-danger-ink"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{displayedError}</span>
              </div>
            )}

            {resetSent && (
              <div
                role="status"
                className="mb-5 flex items-start gap-2.5 rounded-md border border-sd-success-border bg-sd-success-bg p-3.5 text-xs text-sd-success-ink"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  Tautan reset password telah dikirim ke <strong>{email}</strong>. Periksa
                  kotak masuk atau folder spam Anda.
                </span>
              </div>
            )}

            {!resetMode ? (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label
                    htmlFor="login-email"
                    className="mb-1.5 block text-xs font-semibold text-sd-ink"
                  >
                    Username atau Email
                  </label>
                  <input
                    id="login-email"
                    type="text"
                    required
                    autoComplete="username"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="username atau email@example.com"
                    className="w-full rounded-md border border-sd-control bg-sd-surface px-3.5 py-2.5 text-sm text-sd-ink placeholder-sd-subtle"
                  />
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label
                      htmlFor="login-password"
                      className="text-xs font-semibold text-sd-ink"
                    >
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setResetMode(true);
                        setErrorMsg(null);
                        setResetSent(false);
                      }}
                      className="text-xs font-medium text-sd-accent hover:underline"
                    >
                      Lupa password?
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Masukkan password"
                      className="w-full rounded-md border border-sd-control bg-sd-surface py-2.5 pl-3.5 pr-11 text-sm text-sd-ink placeholder-sd-subtle"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                      className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded text-sd-muted hover:text-sd-ink"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="sd-action mt-2 w-full min-h-11 rounded-md bg-sd-accent py-2.5 text-sm font-bold text-sd-accent-ink hover:bg-sd-accent-hover disabled:opacity-50"
                >
                  {submitting ? 'Memverifikasi...' : 'Masuk ke Portal'}
                </button>

                {!isFirebaseConfigured && (
                  <div className="mt-6 rounded-lg border border-sd-line bg-sd-surface p-4">
                    <p className="font-mono text-[11px] font-medium text-sd-accent">
                      AKUN DEMO LOKAL (KLIK UNTUK ISI OTOMATIS)
                    </p>
                    <div className="mt-3 grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          setEmail('admin@samadigi.id');
                          setPassword('admin123');
                        }}
                        className="sd-surface-interactive rounded-md border border-sd-control bg-sd-bg p-3 text-left"
                      >
                        <p className="text-xs font-bold text-sd-ink">Admin</p>
                        <p className="mt-0.5 truncate text-[11px] text-sd-muted">
                          admin@samadigi.id
                        </p>
                        <p className="mt-0.5 font-mono text-[11px] text-sd-subtle">admin123</p>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEmail('member@samadigi.id');
                          setPassword('member123');
                        }}
                        className="sd-surface-interactive rounded-md border border-sd-control bg-sd-bg p-3 text-left"
                      >
                        <p className="text-xs font-bold text-sd-ink">Member</p>
                        <p className="mt-0.5 truncate text-[11px] text-sd-muted">
                          member@samadigi.id
                        </p>
                        <p className="mt-0.5 font-mono text-[11px] text-sd-subtle">member123</p>
                      </button>
                    </div>
                  </div>
                )}
              </form>
            ) : (
              <form onSubmit={handleReset} className="space-y-4">
                <div>
                  <label
                    htmlFor="reset-email"
                    className="mb-1.5 block text-xs font-semibold text-sd-ink"
                  >
                    Email Terdaftar
                  </label>
                  <input
                    id="reset-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="email@example.com"
                    className="w-full rounded-md border border-sd-control bg-sd-surface px-3.5 py-2.5 text-sm text-sd-ink placeholder-sd-subtle"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="sd-action w-full min-h-11 rounded-md bg-sd-accent py-2.5 text-sm font-bold text-sd-accent-ink hover:bg-sd-accent-hover disabled:opacity-50"
                >
                  {submitting ? 'Mengirim...' : 'Kirim Tautan Reset Password'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setResetMode(false);
                    setErrorMsg(null);
                  }}
                  className="w-full py-2 text-xs font-medium text-sd-muted hover:text-sd-ink"
                >
                  Kembali ke halaman login
                </button>
              </form>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
