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

    // Fallback so mobile browsers that defer PDF iframe onLoad don't leave a stuck spinner
    const fallbackLoadTimer = window.setTimeout(() => {
      setIframeLoaded(true);
    }, 3000);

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
      window.clearTimeout(fallbackLoadTimer);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      previouslyFocused?.focus({ preventScroll: true });
    };
  }, [book, onClose]);

  if (!book) return null;

  return (
    <div
      className="animate-backdrop-enter fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 dark:bg-black/75 backdrop-blur-[4px] p-0 sm:p-6 overscroll-y-none"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdf-preview-title"
      onClick={onClose}
    >
      <div
        className="animate-modal-enter flex flex-col w-full max-w-5xl h-[100dvh] sm:h-[90dvh] bg-white dark:bg-[#10192B] rounded-none sm:rounded-2xl ring-0 sm:ring-1 sm:ring-slate-900/[0.08] sm:dark:ring-white/[0.1] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header with Safe-Area Support */}
        <div className="pl-[max(0.875rem,env(safe-area-inset-left))] pr-[max(0.875rem,env(safe-area-inset-right))] sm:px-6 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 sm:py-3.5 border-b border-slate-900/[0.07] dark:border-white/[0.08] bg-white dark:bg-[#10192B] flex items-center justify-between gap-2.5 sm:gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <span className="hidden sm:flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#1E3A5F]/[0.09] text-[#1E3A5F] dark:bg-sky-400/15 dark:text-sky-300">
              <FileText className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2
                id="pdf-preview-title"
                className="text-sm sm:text-base font-bold text-slate-950 dark:text-slate-50 truncate tracking-[-0.015em]"
              >
                {book.hindiTitle}
              </h2>
              <div className="text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300 tabular-nums truncate">
                {book.volumeLabel} · {book.totalQuestions.toLocaleString('en-US')} Qs · {book.pages}{' '}
                Pages · {book.sizeLabel}
                {isDownloaded ? ' · Saved' : ''}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onDownload(book)}
              disabled={isDownloading}
              className="premium-btn-primary inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl text-white dark:text-slate-950 text-sm font-semibold disabled:opacity-75 cursor-pointer whitespace-nowrap"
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
              className="premium-btn-secondary inline-flex items-center justify-center h-11 w-11 rounded-xl text-slate-700 dark:text-slate-200 cursor-pointer shrink-0"
              aria-label="Close preview"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Embedded PDF Viewer with Loading State */}
        <div className="relative flex-1 min-h-0 bg-[#F7F9FC] dark:bg-[#090F1D]">
          {!iframeLoaded && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2.5 bg-[#F7F9FC] dark:bg-[#090F1D] text-slate-700 dark:text-slate-200 pointer-events-none">
              <Loader2
                className="h-6 w-6 animate-spin text-[#1E3A5F] dark:text-sky-300"
                aria-hidden="true"
              />
              <p className="text-base font-medium">Loading PDF preview…</p>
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

        {/* Mobile-Friendly Safe-Area Footer Note */}
        <div className="pl-[max(0.875rem,env(safe-area-inset-left))] pr-[max(0.875rem,env(safe-area-inset-right))] sm:px-6 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] border-t border-slate-900/[0.07] dark:border-white/[0.08] bg-[#F7F9FC] dark:bg-[#0D1526] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm text-slate-700 dark:text-slate-300 shrink-0 min-w-0">
          <span className="leading-snug min-w-0">
            मोबाइल पर प्रीव्यू न दिखे तो सीधे डाउनलोड करके अपने PDF रीडर में खोलें।
          </span>
          <a
            href={book.url}
            download={book.downloadFilename}
            onClick={() => onMarkDownloaded(book.id)}
            className="inline-flex items-center justify-center sm:justify-start max-w-full min-w-0 min-h-[44px] sm:min-h-0 px-3 sm:px-0 rounded-xl sm:rounded-xs ring-1 ring-slate-900/[0.1] dark:ring-white/[0.12] sm:ring-0 bg-white dark:bg-[#162238] sm:bg-transparent sm:dark:bg-transparent font-semibold text-[#1E3A5F] dark:text-sky-300 hover:underline sm:shrink-0"
          >
            <span className="truncate">Direct Save ({book.downloadFilename})</span>
          </a>
        </div>
      </div>
    </div>
  );
}
