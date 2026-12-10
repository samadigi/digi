import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import DOMPurify from 'dompurify';
import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileCode2,
} from 'lucide-react';
import { DashboardLayout } from '../../components/DashboardLayout';
import { getTemplateById } from '../../services/templates';
import type { TemplateCodeFile, TemplateItem } from '../../types';

function triggerTextFileDownload(file: TemplateCodeFile) {
  const blob = new Blob([file.code], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = file.filename || 'source.txt';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function MemberTemplateDetail() {
  const { id } = useParams<{ id: string }>();
  const [template, setTemplate] = useState<TemplateItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeFileId, setActiveFileId] = useState<string>('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    setLoading(true);
    getTemplateById(id)
      .then((data) => {
        if (!cancelled) {
          setTemplate(data);
          if (data?.files?.[0]) {
            setActiveFileId(data.files[0].id);
          }
          setLoading(false);
        }
      })
      .catch((err) => {
        console.error(err);
        if (!cancelled) {
          setError('Gagal memuat detail template.');
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  const activeFile =
    template?.files?.find((f) => f.id === activeFileId) ?? template?.files?.[0] ?? null;

  const handleCopy = async (file: TemplateCodeFile) => {
    try {
      await navigator.clipboard.writeText(file.code);
      setCopiedId(file.id);
      window.setTimeout(() => setCopiedId((prev) => (prev === file.id ? null : prev)), 2000);
    } catch {
      window.alert('Gagal menyalin otomatis. Silakan salin manual dari kotak kode.');
    }
  };

  return (
    <DashboardLayout
      mode="member"
      title={template?.title || 'Detail Template'}
      subtitle={template?.category || 'Template Aplikasi'}
      headerAction={
        <Link
          to="/dashboard/templates"
          className="sd-action inline-flex min-h-10 items-center gap-2 rounded-md border border-sd-control bg-sd-surface px-3.5 py-2 text-xs font-semibold text-sd-ink hover:bg-sd-surface-hover"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Semua Template</span>
        </Link>
      }
    >
      {loading ? (
        <div className="rounded-xl border border-sd-line bg-sd-surface p-10 text-center">
          <p className="text-sm text-sd-muted">Memuat template dan source code...</p>
        </div>
      ) : error || !template ? (
        <div
          role="alert"
          className="rounded-xl border border-sd-danger-border bg-sd-danger-bg p-8 text-center"
        >
          <p className="text-sm text-sd-danger-ink">{error || 'Template tidak ditemukan.'}</p>
          <Link
            to="/dashboard/templates"
            className="sd-action mt-4 inline-flex rounded-md border border-sd-control bg-sd-surface px-4 py-2 text-xs font-semibold text-sd-ink"
          >
            Kembali ke Daftar Template
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Top Card: Thumbnail + Header + Optional Package Download */}
          <section className="overflow-hidden rounded-xl border border-sd-control bg-sd-surface">
            {template.thumbnailUrl && (
              <div className="aspect-[21/9] max-h-[380px] w-full overflow-hidden border-b border-sd-line bg-sd-bg">
                <img
                  src={template.thumbnailUrl}
                  alt={template.title}
                  width={1280}
                  height={540}
                  className="h-full w-full object-cover"
                />
              </div>
            )}

            <div className="p-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="max-w-2xl">
                <span className="font-mono text-xs text-sd-accent">
                  {template.category || 'Template Aplikasi'}
                </span>
                <h2 className="mt-1.5 font-display text-2xl font-bold text-sd-ink">
                  {template.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-sd-muted">
                  {template.description}
                </p>
              </div>

              {template.downloadUrl && (
                <a
                  href={template.downloadUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="sd-action inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-md bg-sd-accent px-4 py-2 text-xs font-bold text-sd-accent-ink hover:bg-sd-accent-hover"
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{template.downloadLabel || 'Unduh Paket Lengkap'}</span>
                </a>
              )}
            </div>
          </section>

          {/* Materi / Panduan Penggunaan */}
          {template.guideHtml && (
            <article className="rounded-xl border border-sd-line bg-sd-surface p-6">
              <h3 className="border-b border-sd-line pb-3 font-display text-lg font-bold text-sd-ink">
                Panduan &amp; Penjelasan Template
              </h3>
              <div
                className="sd-prose mt-4"
                dangerouslySetInnerHTML={{
                  __html: DOMPurify.sanitize(template.guideHtml),
                }}
              />
            </article>
          )}

          {/* Source Code Files Explorer */}
          <section
            aria-label="Kumpulan source code template"
            className="overflow-hidden rounded-xl border border-sd-control bg-sd-surface"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sd-line px-5 py-4">
              <div>
                <h3 className="font-display text-base font-bold text-sd-ink">
                  Source Code Siap Pakai
                </h3>
                <p className="text-xs text-sd-muted">
                  Pilih file di bawah untuk menyalin atau mengunduh langsung ke komputer Anda.
                </p>
              </div>
              <span className="font-mono text-xs text-sd-accent">
                {template.files?.length || 0} file
              </span>
            </div>

            {!template.files || template.files.length === 0 ? (
              <div className="p-10 text-center">
                <FileCode2 className="mx-auto h-8 w-8 text-sd-subtle" aria-hidden="true" />
                <p className="mt-2 text-sm text-sd-muted">
                  Belum ada file source code yang dilampirkan pada template ini.
                </p>
              </div>
            ) : (
              <div>
                {/* File Tabs */}
                <div
                  role="tablist"
                  aria-label="Daftar file source code"
                  className="flex flex-wrap items-center gap-1 border-b border-sd-line bg-sd-bg px-4 pt-2"
                >
                  {template.files.map((file) => {
                    const selected = activeFile?.id === file.id;
                    return (
                      <button
                        key={file.id}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => setActiveFileId(file.id)}
                        className={`inline-flex items-center gap-1.5 border-b-2 px-3.5 py-2.5 font-mono text-xs font-medium transition-colors ${
                          selected
                            ? 'border-sd-accent text-sd-ink bg-sd-surface rounded-t-md'
                            : 'border-transparent text-sd-muted hover:text-sd-ink'
                        }`}
                      >
                        <FileCode2 className="h-3.5 w-3.5 text-sd-accent" aria-hidden="true" />
                        <span>{file.filename}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Active File Actions + Code Viewer */}
                {activeFile && (
                  <div role="tabpanel">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sd-line bg-sd-surface px-5 py-3">
                      <span className="font-mono text-xs font-semibold text-sd-ink">
                        {activeFile.filename}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleCopy(activeFile)}
                          className="sd-action inline-flex min-h-9 items-center gap-1.5 rounded-md border border-sd-control bg-sd-bg px-3 py-1.5 text-xs font-semibold text-sd-ink hover:bg-sd-surface-hover"
                        >
                          {copiedId === activeFile.id ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-sd-accent" aria-hidden="true" />
                              <span>Tersalin</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Salin Kode</span>
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => triggerTextFileDownload(activeFile)}
                          className="sd-action inline-flex min-h-9 items-center gap-1.5 rounded-md bg-sd-accent px-3.5 py-1.5 text-xs font-bold text-sd-accent-ink hover:bg-sd-accent-hover"
                        >
                          <Download className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Unduh {activeFile.filename}</span>
                        </button>
                      </div>
                    </div>

                    <pre className="max-h-[520px] overflow-auto bg-sd-bg p-5 font-mono text-xs leading-relaxed text-sd-ink">
                      <code>{activeFile.code}</code>
                    </pre>
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      )}
    </DashboardLayout>
  );
}
