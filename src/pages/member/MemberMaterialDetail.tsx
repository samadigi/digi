import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import DOMPurify from 'dompurify';
import { ArrowLeft, Download, ExternalLink, HardDrive, Video } from 'lucide-react';
import { DashboardLayout } from '../../components/DashboardLayout';
import { getYouTubeEmbedUrl } from '../../lib/youtube';
import { getMaterialById } from '../../services/materials';
import type { Material } from '../../types';

export function MemberMaterialDetail() {
  const { id } = useParams<{ id: string }>();
  const [material, setMaterial] = useState<Material | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    setLoading(true);
    getMaterialById(id)
      .then((data) => {
        if (!cancelled) {
          setMaterial(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        console.error(err);
        if (!cancelled) {
          setError('Gagal memuat materi. Materi mungkin tidak tersedia atau belum dipublikasikan.');
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  const embedUrl =
    material?.videoType === 'youtube' ? getYouTubeEmbedUrl(material.videoUrl) : null;

  return (
    <DashboardLayout
      mode="member"
      title={material?.title || 'Detail Materi'}
      subtitle={material?.category || 'Materi Pembelajaran'}
      headerAction={
        <Link
          to="/dashboard"
          className="sd-action inline-flex min-h-10 items-center gap-2 rounded-md border border-sd-control bg-sd-surface px-3.5 py-2 text-xs font-semibold text-sd-ink hover:bg-sd-surface-hover"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Semua Materi</span>
        </Link>
      }
    >
      {loading ? (
        <div className="rounded-xl border border-sd-line bg-sd-surface p-10 text-center">
          <p className="text-sm text-sd-muted">Memuat video dan penjelasan materi...</p>
        </div>
      ) : error || !material ? (
        <div
          role="alert"
          className="rounded-xl border border-sd-danger-border bg-sd-danger-bg p-8 text-center"
        >
          <p className="text-sm text-sd-danger-ink">{error || 'Materi tidak ditemukan.'}</p>
          <Link
            to="/dashboard"
            className="sd-action mt-4 inline-flex rounded-md border border-sd-control bg-sd-surface px-4 py-2 text-xs font-semibold text-sd-ink"
          >
            Kembali ke Daftar Materi
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8 space-y-6">
            <div className="overflow-hidden rounded-xl border border-sd-control bg-sd-surface">
              {material.videoType === 'youtube' && embedUrl ? (
                <div className="aspect-video w-full bg-black">
                  <iframe
                    src={embedUrl}
                    title={material.title}
                    width={1280}
                    height={720}
                    className="h-full w-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              ) : material.videoUrl ? (
                <div className="aspect-video w-full bg-black">
                  <video
                    src={material.videoUrl}
                    controls
                    controlsList="nodownload"
                    width={1280}
                    height={720}
                    className="h-full w-full"
                    poster={material.thumbnailUrl || undefined}
                  />
                </div>
              ) : (
                <div className="flex aspect-video items-center justify-center bg-sd-bg text-sd-subtle">
                  <div className="text-center">
                    <Video className="mx-auto h-8 w-8" aria-hidden="true" />
                    <p className="mt-2 text-xs">Video belum tersedia untuk materi ini.</p>
                  </div>
                </div>
              )}

              <div className="p-6">
                <div className="flex flex-wrap items-center gap-3 text-xs">
                  <span className="font-mono font-medium text-sd-accent">
                    {material.category || 'Umum'}
                  </span>
                  <span className="text-sd-control">/</span>
                  <span className="font-mono text-sd-muted">
                    {material.videoType === 'youtube' ? 'YouTube Video' : 'Uploaded Video'}
                  </span>
                </div>

                <h2 className="mt-3 font-display text-2xl font-bold text-sd-ink">
                  {material.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-sd-muted">
                  {material.description}
                </p>
              </div>
            </div>

            <article className="rounded-xl border border-sd-line bg-sd-surface p-6 sm:p-7">
              <h3 className="border-b border-sd-line pb-3 font-display text-lg font-bold text-sd-ink">
                Penjelasan Lengkap
              </h3>

              {material.contentHtml ? (
                <div
                  className="sd-prose mt-4"
                  dangerouslySetInnerHTML={{
                    __html: DOMPurify.sanitize(material.contentHtml),
                  }}
                />
              ) : (
                <p className="mt-4 text-sm text-sd-muted">
                  Tidak ada catatan tambahan pada materi ini.
                </p>
              )}
            </article>
          </div>

          <aside aria-label="File pendukung" className="lg:col-span-4">
            <div className="sticky top-24 rounded-xl border border-sd-line bg-sd-surface p-5">
              <div className="flex items-center justify-between border-b border-sd-line pb-3">
                <h3 className="font-display text-base font-bold text-sd-ink">
                  File Pendukung
                </h3>
                <span className="font-mono text-xs text-sd-accent">
                  {material.attachments?.length || 0} berkas
                </span>
              </div>

              {!material.attachments || material.attachments.length === 0 ? (
                <p className="mt-4 text-xs leading-relaxed text-sd-muted">
                  Tidak ada file pendukung yang dilampirkan pada materi ini.
                </p>
              ) : (
                <ul className="mt-4 space-y-3">
                  {material.attachments.map((file) => (
                    <li
                      key={file.id}
                      className="rounded-lg border border-sd-line bg-sd-bg p-3.5"
                    >
                      <div className="flex items-start gap-2.5">
                        {file.source === 'gdrive' ? (
                          <HardDrive
                            className="mt-0.5 h-4 w-4 shrink-0 text-sd-accent"
                            aria-hidden="true"
                          />
                        ) : (
                          <Download
                            className="mt-0.5 h-4 w-4 shrink-0 text-sd-accent"
                            aria-hidden="true"
                          />
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-sd-ink">
                            {file.name}
                          </p>
                          <p className="mt-0.5 font-mono text-[11px] text-sd-subtle">
                            {file.source === 'gdrive'
                              ? 'Google Drive'
                              : file.source === 'upload'
                              ? 'Direct Download'
                              : 'Tautan Eksternal'}
                          </p>
                        </div>
                      </div>
                      <a
                        href={file.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="sd-action mt-3 flex min-h-10 w-full items-center justify-center gap-1.5 rounded-md bg-sd-accent px-3 py-2 text-xs font-bold text-sd-accent-ink hover:bg-sd-accent-hover"
                      >
                        {file.source === 'upload' ? (
                          <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        <span>{file.source === 'upload' ? 'Unduh File' : 'Buka / Unduh'}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </aside>
        </div>
      )}
    </DashboardLayout>
  );
}
