import { useEffect, useRef, useState } from 'react';
import DOMPurify from 'dompurify';
import {
  Bold,
  Code,
  Eye,
  Heading2,
  Heading3,
  Image as ImageIcon,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Quote,
  Underline,
} from 'lucide-react';

interface RichHtmlEditorProps {
  value: string;
  onChange: (html: string) => void;
}

type EditorTab = 'rich' | 'html' | 'preview';

export function RichHtmlEditor({ value, onChange }: RichHtmlEditorProps) {
  const [tab, setTab] = useState<EditorTab>('rich');
  const editorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (tab === 'rich' && editorRef.current && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value || '';
    }
  }, [tab, value]);

  const exec = (command: string, arg?: string) => {
    editorRef.current?.focus();
    document.execCommand(command, false, arg);
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  };

  const insertLink = () => {
    const url = window.prompt('Masukkan URL tujuan (https://...):', 'https://');
    if (url) exec('createLink', url);
  };

  const insertImage = () => {
    const url = window.prompt('Masukkan URL gambar (https://...):', 'https://');
    if (url) exec('insertImage', url);
  };

  const toolbarButtons = [
    { label: 'Tebal (Bold)', icon: Bold, onClick: () => exec('bold') },
    { label: 'Miring (Italic)', icon: Italic, onClick: () => exec('italic') },
    { label: 'Garis bawah', icon: Underline, onClick: () => exec('underline') },
    { label: 'Judul H2', icon: Heading2, onClick: () => exec('formatBlock', 'h2') },
    { label: 'Subjudul H3', icon: Heading3, onClick: () => exec('formatBlock', 'h3') },
    { label: 'Daftar bullet', icon: List, onClick: () => exec('insertUnorderedList') },
    { label: 'Daftar nomor', icon: ListOrdered, onClick: () => exec('insertOrderedList') },
    { label: 'Kutipan', icon: Quote, onClick: () => exec('formatBlock', 'blockquote') },
    { label: 'Sisipkan tautan', icon: LinkIcon, onClick: insertLink },
    { label: 'Sisipkan URL gambar', icon: ImageIcon, onClick: insertImage },
  ];

  return (
    <div className="overflow-hidden rounded-lg border border-sd-control bg-sd-bg">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sd-line bg-sd-surface px-3 py-2">
        <div
          role="tablist"
          aria-label="Mode editor konten"
          className="inline-flex rounded-md border border-sd-line bg-sd-bg p-0.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'rich'}
            onClick={() => setTab('rich')}
            className={`rounded px-2.5 py-1.5 text-xs font-semibold transition-colors ${
              tab === 'rich'
                ? 'bg-sd-accent text-sd-accent-ink'
                : 'text-sd-muted hover:text-sd-ink'
            }`}
          >
            Compose (Rich Text)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'html'}
            onClick={() => setTab('html')}
            className={`inline-flex items-center gap-1 rounded px-2.5 py-1.5 text-xs font-semibold transition-colors ${
              tab === 'html'
                ? 'bg-sd-accent text-sd-accent-ink'
                : 'text-sd-muted hover:text-sd-ink'
            }`}
          >
            <Code className="h-3.5 w-3.5" aria-hidden="true" />
            HTML View
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'preview'}
            onClick={() => setTab('preview')}
            className={`inline-flex items-center gap-1 rounded px-2.5 py-1.5 text-xs font-semibold transition-colors ${
              tab === 'preview'
                ? 'bg-sd-accent text-sd-accent-ink'
                : 'text-sd-muted hover:text-sd-ink'
            }`}
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            Preview
          </button>
        </div>

        {tab === 'rich' && (
          <div className="flex flex-wrap items-center gap-1" role="toolbar" aria-label="Format teks">
            {toolbarButtons.map((btn) => {
              const Icon = btn.icon;
              return (
                <button
                  key={btn.label}
                  type="button"
                  onClick={btn.onClick}
                  aria-label={btn.label}
                  title={btn.label}
                  className="flex h-8 w-8 items-center justify-center rounded text-sd-muted hover:bg-sd-surface-hover hover:text-sd-ink"
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              );
            })}
          </div>
        )}
      </div>

      {tab === 'rich' && (
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          role="textbox"
          aria-multiline="true"
          aria-label="Editor penjelasan materi"
          onInput={(e) => onChange(e.currentTarget.innerHTML)}
          className="sd-prose min-h-[240px] max-h-[420px] overflow-y-auto p-4 focus:outline-none"
        />
      )}

      {tab === 'html' && (
        <textarea
          aria-label="Kode HTML penjelasan materi"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={12}
          placeholder="<h2>Ringkasan Materi</h2><p>Tulis kode HTML di sini...</p>"
          className="w-full bg-sd-bg p-4 font-mono text-xs leading-relaxed text-sd-accent focus:outline-none"
        />
      )}

      {tab === 'preview' && (
        <div
          className="sd-prose min-h-[240px] max-h-[420px] overflow-y-auto p-4"
          dangerouslySetInnerHTML={{
            __html: DOMPurify.sanitize(
              value || '<p>Belum ada konten untuk ditampilkan.</p>'
            ),
          }}
        />
      )}
    </div>
  );
}
