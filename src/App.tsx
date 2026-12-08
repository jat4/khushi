import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  BookMarked,
  Check,
  Download,
  Search,
  Smartphone,
  WifiOff,
  X,
} from 'lucide-react';
import { BookCard } from './components/BookCard';
import { PdfPreviewModal } from './components/PdfPreviewModal';
import {
  STUDY_BOOKS,
  StudyBook,
  TOTAL_PAGES,
  TOTAL_SIZE_KB,
  TOTAL_UNITS,
} from './data/pdfs';
import { triggerPdfDownload } from './utils/download';

const STORAGE_KEY = 'khushi_ncc_downloaded_ids_v1';
const VALID_BOOK_IDS = new Set(STUDY_BOOKS.map((b) => b.id));

function loadSavedBookIds(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id): id is string => typeof id === 'string' && VALID_BOOK_IDS.has(id));
  } catch {
    return [];
  }
}

export default function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const [previewBook, setPreviewBook] = useState<StudyBook | null>(null);
  const [downloadingIds, setDownloadingIds] = useState<string[]>([]);
  const [statusNotice, setStatusNotice] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [downloadedIds, setDownloadedIds] = useState<string[]>(loadSavedBookIds);

  const noticeTimerRef = useRef<number | null>(null);
  const downloadTimersRef = useRef<Record<string, number>>({});

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(downloadedIds));
    } catch {
      // Ignore storage quota / private browsing restrictions
    }
  }, [downloadedIds]);

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
      Object.values(downloadTimersRef.current).forEach((timerId) => {
        window.clearTimeout(timerId);
      });
    };
  }, []);

  const showNotice = useCallback((type: 'success' | 'error', message: string) => {
    setStatusNotice({ type, message });
    if (noticeTimerRef.current !== null) {
      window.clearTimeout(noticeTimerRef.current);
    }
    noticeTimerRef.current = window.setTimeout(() => {
      setStatusNotice(null);
      noticeTimerRef.current = null;
    }, 3500);
  }, []);

  const markDownloaded = useCallback((bookId: string) => {
    setDownloadedIds((prev) => (prev.includes(bookId) ? prev : [...prev, bookId]));
  }, []);

  const handleDownloadBook = useCallback(
    async (book: StudyBook) => {
      setDownloadingIds((prev) => (prev.includes(book.id) ? prev : [...prev, book.id]));

      try {
        const result = await triggerPdfDownload(book);
        if (result.ok) {
          markDownloaded(book.id);
          showNotice('success', `${book.downloadFilename} download shuru ho gaya hai.`);
        } else {
          showNotice('error', result.error || 'PDF download failed. Please try again.');
        }
      } finally {
        if (downloadTimersRef.current[book.id]) {
          window.clearTimeout(downloadTimersRef.current[book.id]);
        }
        downloadTimersRef.current[book.id] = window.setTimeout(() => {
          setDownloadingIds((prev) => prev.filter((id) => id !== book.id));
          delete downloadTimersRef.current[book.id];
        }, 450);
      }
    },
    [markDownloaded, showNotice]
  );

  const handleClosePreview = useCallback(() => {
    setPreviewBook(null);
  }, []);

  const filteredBooks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return STUDY_BOOKS;

    return STUDY_BOOKS.filter((book) => {
      const searchableText = [
        book.volumeLabel,
        `book ${book.bookNumber}`,
        `book${book.bookNumber}`,
        `पुस्तक ${book.bookNumber}`,
        book.hindiTitle,
        book.englishTitle,
        book.subtitleHindi,
        book.categoryLabel,
        book.downloadFilename,
        ...book.units.map((u) => `${u.code} ${u.hindiTitle} ${u.englishTitle} ${u.range}`),
      ]
        .join(' ')
        .toLowerCase();

      return searchableText.includes(q);
    });
  }, [searchQuery]);

  const trimmedQuery = searchQuery.trim();

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A] dark:bg-[#0B1220] dark:text-slate-100">
      {/* Skip Link for Keyboard Accessibility */}
      <a
        href="#books"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[#1E3A5F] dark:focus:bg-sky-500 focus:text-white dark:focus:text-slate-950 focus:text-sm focus:font-semibold"
      >
        Skip to PDF Books
      </a>

      {/* Clean Single-Row Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-[#0F172A]/90 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <a
            href="#top"
            className="inline-flex items-center gap-2.5 text-slate-900 dark:text-slate-50 font-bold text-base tracking-tight whitespace-nowrap shrink-0 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F] dark:focus-visible:ring-sky-400 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0F172A]"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1E3A5F] dark:bg-sky-500 text-white dark:text-slate-950">
              <BookMarked className="h-4 w-4" aria-hidden="true" />
            </span>
            <span>Khushi’s Library</span>
          </a>

          <nav aria-label="Primary navigation" className="flex items-center gap-5 sm:gap-7">
            <a
              href="#books"
              className="text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 rounded-md px-1 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F] dark:focus-visible:ring-sky-400"
            >
              PDF Books
            </a>
            <a
              href="#guide"
              className="text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 rounded-md px-1 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F] dark:focus-visible:ring-sky-400"
            >
              Save Guide
            </a>
          </nav>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Clean Editorial Welcome Hero for Khushi */}
        <section className="bg-white dark:bg-[#0F172A] border-b border-slate-200 dark:border-slate-800">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
            <div className="max-w-3xl">
              <p className="font-mono text-xs font-semibold tracking-[0.12em] uppercase text-[#1E3A5F] dark:text-sky-400">
                NCC (SD / SW) · Hindi Prashn-Uttar Archive
              </p>

              <h1 className="mt-3 text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-slate-900 dark:text-slate-50 leading-[1.15]">
                Khushi’s NCC Study PDFs
              </h1>

              <p className="mt-4 text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
                खुशी, आपकी एनसीसी (एसडी/एसडब्ल्यू) की तीनों प्रश्न-उत्तर पुस्तकें (Book 2, Book 4 और
                Book 6) यहाँ उपलब्ध हैं। नीचे से आप एक-एक करके हर PDF डाउनलोड कर सकती हैं या यहीं
                ऑनलाइन पढ़ सकती हैं।
              </p>

              {/* Quiet Unboxed Summary Metadata */}
              <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-slate-500 dark:text-slate-400">
                <span className="font-mono text-xs sm:text-sm text-slate-700 dark:text-slate-200 font-medium tabular-nums">
                  {STUDY_BOOKS.length} PDF Books
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono text-xs sm:text-sm tabular-nums">
                  {TOTAL_PAGES} Total Pages
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono text-xs sm:text-sm tabular-nums">
                  {TOTAL_UNITS} Units &amp; Topics
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono text-xs sm:text-sm tabular-nums">
                  {TOTAL_SIZE_KB} KB Total
                </span>

                {downloadedIds.length > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      {downloadedIds.length} of {STUDY_BOOKS.length} saved on this device
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* PDF Books Collection Section */}
        <section id="books" className="scroll-mt-20 max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">
                Available PDF Books
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                {trimmedQuery
                  ? `Showing ${filteredBooks.length} of ${STUDY_BOOKS.length} books matching “${trimmedQuery}”.`
                  : 'Download each PDF book individually using the button on its card, or Preview online.'}
              </p>
            </div>

            {/* Topic Search Bar */}
            <div className="relative w-full sm:w-80">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-slate-500"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape' && searchQuery) {
                    setSearchQuery('');
                  }
                }}
                placeholder="Search chapter or book (e.g. Map, Cyber, आपदा…)"
                aria-label="Search chapters or books"
                className="w-full min-h-[44px] pl-10 pr-9 py-2 rounded-lg bg-white dark:bg-[#111B2E] border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#1E3A5F] dark:focus:border-sky-400 focus:ring-2 focus:ring-[#1E3A5F]/15 dark:focus:ring-sky-400/20 transition-colors [&::-webkit-search-cancel-button]:hidden"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 cursor-pointer rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F] dark:focus-visible:ring-sky-400"
                  aria-label="Clear search"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          {/* Live Download Feedback Banner */}
          <div aria-live="polite" className="min-h-0">
            {statusNotice && (
              <div
                className={`mb-6 flex items-center justify-between gap-3 rounded-lg border px-4 py-3 text-sm font-medium ${
                  statusNotice.type === 'success'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900 dark:bg-emerald-950/60 dark:border-emerald-800/80 dark:text-emerald-200'
                    : 'bg-red-50 border-red-200 text-red-900 dark:bg-red-950/60 dark:border-red-800/80 dark:text-red-200'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {statusNotice.type === 'success' ? (
                    <Check
                      className="h-4 w-4 text-emerald-700 dark:text-emerald-400 shrink-0"
                      aria-hidden="true"
                    />
                  ) : (
                    <AlertCircle
                      className="h-4 w-4 text-red-700 dark:text-red-400 shrink-0"
                      aria-hidden="true"
                    />
                  )}
                  <span className="truncate">{statusNotice.message}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setStatusNotice(null)}
                  className="p-1 opacity-70 hover:opacity-100 cursor-pointer shrink-0"
                  aria-label="Dismiss notification"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>

          {filteredBooks.length === 0 ? (
            <div className="bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center">
              <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
                No matching chapter found for “{trimmedQuery}”
              </p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Try searching for Book 2, Armed Forces, Map Reading, Leadership, Cyber, or Disaster.
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="mt-4 inline-flex items-center min-h-[40px] px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F] dark:focus-visible:ring-sky-400"
              >
                Show all 3 PDFs
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {filteredBooks.map((book) => (
                <BookCard
                  key={book.id}
                  book={book}
                  searchQuery={searchQuery}
                  isDownloaded={downloadedIds.includes(book.id)}
                  isDownloading={downloadingIds.includes(book.id)}
                  onDownload={handleDownloadBook}
                  onPreview={setPreviewBook}
                />
              ))}
            </div>
          )}
        </section>

        {/* Quick Save Guide */}
        <section
          id="guide"
          className="scroll-mt-20 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A]"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-[#F8FAFC] dark:bg-[#111B2E] border border-slate-200/90 dark:border-slate-800 rounded-xl p-5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1E3A5F]/10 text-[#1E3A5F] dark:bg-sky-400/12 dark:text-sky-300">
                  <Download className="h-4 w-4" aria-hidden="true" />
                </div>
                <h3 className="mt-3.5 text-sm font-bold text-slate-900 dark:text-slate-100">
                  1. Download One by One
                </h3>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Tap the Download PDF button on each book card (Book 2, Book 4, and Book 6) one by
                  one to save them smoothly.
                </p>
              </div>

              <div className="bg-[#F8FAFC] dark:bg-[#111B2E] border border-slate-200/90 dark:border-slate-800 rounded-xl p-5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1E3A5F]/10 text-[#1E3A5F] dark:bg-sky-400/12 dark:text-sky-300">
                  <Smartphone className="h-4 w-4" aria-hidden="true" />
                </div>
                <h3 className="mt-3.5 text-sm font-bold text-slate-900 dark:text-slate-100">
                  2. Open from Downloads
                </h3>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Files save cleanly as{' '}
                  <span className="font-mono text-xs text-slate-800 dark:text-slate-200">
                    NCC_Book2_Prashn_Uttar.pdf
                  </span>{' '}
                  (and Book 4, Book 6) inside your phone’s Downloads or Files app.
                </p>
              </div>

              <div className="bg-[#F8FAFC] dark:bg-[#111B2E] border border-slate-200/90 dark:border-slate-800 rounded-xl p-5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1E3A5F]/10 text-[#1E3A5F] dark:bg-sky-400/12 dark:text-sky-300">
                  <WifiOff className="h-4 w-4" aria-hidden="true" />
                </div>
                <h3 className="mt-3.5 text-sm font-bold text-slate-900 dark:text-slate-100">
                  3. Read Offline Anytime
                </h3>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Each PDF is around 230–255 KB, so it downloads in seconds and opens offline
                  anytime for exam revision.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="bg-[#F8FAFC] dark:bg-[#0B1220] border-t border-slate-200 dark:border-slate-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <p className="font-medium text-slate-700 dark:text-slate-300">
            Prepared for Khushi · NCC (SD/SW) Study Materials
          </p>
          <p className="font-mono tabular-nums">
            Books 2, 4 &amp; 6 · {TOTAL_PAGES} Pages · Direct PDF Access
          </p>
        </div>
      </footer>

      {/* In-Page PDF Preview Modal */}
      <PdfPreviewModal
        book={previewBook}
        isDownloaded={previewBook ? downloadedIds.includes(previewBook.id) : false}
        isDownloading={previewBook ? downloadingIds.includes(previewBook.id) : false}
        onClose={handleClosePreview}
        onDownload={handleDownloadBook}
        onMarkDownloaded={markDownloaded}
      />
    </div>
  );
}
