import { useEffect, useRef, useState } from 'react';
import { Check, Download, FileText, Loader2, X } from 'lucide-react';
import { StudyBook } from '../data/pdfs';

interface PdfPreviewModalProps {
  book: StudyBook | null;
  isDownloaded: boolean;
  isDownloading: boolean;
  onClose: () => void;
  onDownload: (book: StudyBook) => void;
  onMarkDownloaded: (bookId: string) => void;
}

export function PdfPreviewModal({
  book,
  isDownloaded,
  isDownloading,
  onClose,
  onDownload,
  onMarkDownloaded,
}: PdfPreviewModalProps) {
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!book) return;
    setIframeLoaded(false);

    const previouslyFocused = document.activeElement as HTMLElement | null;
    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 20);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      previouslyFocused?.focus();
    };
  }, [book, onClose]);

  if (!book) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 dark:bg-black/80 backdrop-blur-[2px] p-2.5 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdf-preview-title"
      onClick={onClose}
    >
      <div
        className="flex flex-col w-full max-w-5xl h-[92dvh] sm:h-[90dvh] bg-white dark:bg-[#111B2E] rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-4 sm:px-6 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111B2E] flex items-center justify-between gap-3 sm:gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <span className="hidden sm:flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#1E3A5F]/10 text-[#1E3A5F] dark:bg-sky-400/12 dark:text-sky-300">
              <FileText className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2
                id="pdf-preview-title"
                className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-50 truncate"
              >
                {book.hindiTitle}
              </h2>
              <p className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums truncate">
                {book.volumeLabel} · {book.pages} Pages · {book.sizeLabel}
                {isDownloaded ? ' · Saved' : ''}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onDownload(book)}
              disabled={isDownloading}
              className="inline-flex items-center gap-2 min-h-[40px] px-3.5 py-2 rounded-lg bg-[#1E3A5F] hover:bg-[#152B47] dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-slate-950 text-sm font-semibold active:scale-[0.99] disabled:opacity-75 transition-all cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F] dark:focus-visible:ring-sky-400 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#111B2E]"
            >
              {isDownloading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span className="hidden sm:inline">Saving…</span>
                </>
              ) : isDownloaded ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span className="hidden sm:inline">Download Again</span>
                  <span className="sm:hidden">Save</span>
                </>
              ) : (
                <>
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span className="hidden sm:inline">Download PDF</span>
                  <span className="sm:hidden">Save</span>
                </>
              )}
            </button>

            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center h-10 w-10 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F] dark:focus-visible:ring-sky-400 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#111B2E]"
              aria-label="Close preview"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Embedded PDF Viewer with Loading State */}
        <div className="relative flex-1 bg-slate-100 dark:bg-slate-950">
          {!iframeLoaded && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2.5 bg-slate-50 dark:bg-[#0B1220] text-slate-600 dark:text-slate-300 pointer-events-none">
              <Loader2
                className="h-6 w-6 animate-spin text-[#1E3A5F] dark:text-sky-400"
                aria-hidden="true"
              />
              <p className="text-xs font-medium">Loading PDF preview…</p>
            </div>
          )}
          <iframe
            key={book.id}
            src={`${book.url}#view=FitH`}
            title={book.englishTitle}
            onLoad={() => setIframeLoaded(true)}
            className="w-full h-full border-0"
          />
        </div>

        {/* Helpful Mobile Footer Note */}
        <div className="px-4 sm:px-6 py-2.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0D1627] flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300 shrink-0">
          <span>
            मोबाइल पर प्रीव्यू न दिखे तो सीधे डाउनलोड करके अपने PDF रीडर में खोलें।
          </span>
          <a
            href={book.url}
            download={book.downloadFilename}
            onClick={() => onMarkDownloaded(book.id)}
            className="font-semibold text-[#1E3A5F] dark:text-sky-300 hover:underline whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F] dark:focus-visible:ring-sky-400 rounded-xs"
          >
            Direct Save ({book.downloadFilename})
          </a>
        </div>
      </div>
    </div>
  );
}
