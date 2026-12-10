import { isFirebaseConfigured } from '../lib/firebase';

export function FirebaseConfigBanner() {
  if (isFirebaseConfigured) return null;

  return (
    <div
      role="status"
      className="border-b border-sd-line bg-sd-surface px-4 py-2 text-xs text-sd-muted"
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
        <p>
          <span className="mr-2 font-mono font-medium text-sd-accent">[MODE DEMO LOKAL]</span>
          Semua fitur dapat diuji langsung di browser. Isi{' '}
          <code className="rounded bg-sd-bg px-1.5 py-0.5 text-sd-ink border border-sd-line">
            .env.local
          </code>{' '}
          untuk menghubungkan Firebase produksi.
        </p>
      </div>
    </div>
  );
}
