import { useEffect } from 'react';
import { Download, FileText, X } from 'lucide-react';
import { StudyBook } from '../data/pdfs';

interface PdfPreviewModalProps {
  book: StudyBook | null;
  onClose: () => void;
  onDownload: (book: StudyBook) => void;
}

export function PdfPreviewModal({ book, onClose, onDownload }: PdfPreviewModalProps) {
  useEffect(() => {
    if (!book) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [book, onClose]);

  if (!book) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 backdrop-blur-[2px] p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdf-preview-title"
      onClick={onClose}
    >
      <div
        className="flex flex-col w-full max-w-5xl h-[90vh] bg-white rounded-xl border border-slate-200 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-4 sm:px-6 py-3.5 border-b border-slate-200 bg-white flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <span className="hidden sm:flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#1E3A5F]/10 text-[#1E3A5F]">
              <FileText className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2
                id="pdf-preview-title"
                className="text-sm sm:text-base font-bold text-slate-900 truncate"
              >
                {book.hindiTitle}
              </h2>
              <p className="font-mono text-xs text-slate-500 tabular-nums truncate">
                {book.volumeLabel} · {book.pages} Pages · {book.sizeLabel}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onDownload(book)}
              className="inline-flex items-center gap-2 min-h-[40px] px-3.5 py-2 rounded-lg bg-[#1E3A5F] text-white text-sm font-semibold hover:bg-[#152B47] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Download PDF</span>
              <span className="sm:hidden">Save</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center h-10 w-10 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
              aria-label="Close preview"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Embedded PDF Viewer */}
        <div className="relative flex-1 bg-slate-100">
          <iframe
            src={`${book.url}#view=FitH`}
            title={book.englishTitle}
            className="w-full h-full border-0"
          />
        </div>

        {/* Helpful Mobile Footer Note */}
        <div className="px-4 sm:px-6 py-2.5 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 shrink-0">
          <span>
            मोबाइल पर प्रीव्यू न दिखे तो सीधे डाउनलोड करके अपने PDF रीडर में खोलें।
          </span>
          <a
            href={book.url}
            download={book.downloadFilename}
            className="font-semibold text-[#1E3A5F] hover:underline whitespace-nowrap"
          >
            Direct Save ({book.downloadFilename})
          </a>
        </div>
      </div>
    </div>
  );
}
