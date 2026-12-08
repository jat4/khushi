import { useEffect, useMemo, useState } from 'react';
import {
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

export default function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const [previewBook, setPreviewBook] = useState<StudyBook | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [downloadedIds, setDownloadedIds] = useState<string[]>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(downloadedIds));
    } catch {
      // Ignore storage quota / private mode restrictions
    }
  }, [downloadedIds]);

  const markDownloaded = (bookId: string) => {
    setDownloadedIds((prev) => (prev.includes(bookId) ? prev : [...prev, bookId]));
  };

  const handleDownloadBook = async (book: StudyBook) => {
    if (downloadingId === book.id) return;
    setDownloadingId(book.id);
    try {
      await triggerPdfDownload(book);
      markDownloaded(book.id);
    } finally {
      window.setTimeout(() => {
        setDownloadingId((current) => (current === book.id ? null : current));
      }, 450);
    }
  };

  const filteredBooks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return STUDY_BOOKS;

    return STUDY_BOOKS.filter((book) => {
      const searchableText = [
        book.volumeLabel,
        book.hindiTitle,
        book.englishTitle,
        book.categoryLabel,
        book.downloadFilename,
        ...book.units.map((u) => `${u.code} ${u.hindiTitle} ${u.englishTitle} ${u.range}`),
      ]
        .join(' ')
        .toLowerCase();

      return searchableText.includes(q);
    });
  }, [searchQuery]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      {/* Clean Single-Row Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <a
            href="#top"
            className="inline-flex items-center gap-2.5 text-slate-900 font-bold text-base tracking-tight whitespace-nowrap shrink-0"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1E3A5F] text-white">
              <BookMarked className="h-4 w-4" aria-hidden="true" />
            </span>
            <span>Khushi’s Library</span>
          </a>

          <nav aria-label="Primary navigation" className="flex items-center gap-5 sm:gap-7">
            <a
              href="#books"
              className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              PDF Books
            </a>
            <a
              href="#guide"
              className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Save Guide
            </a>
          </nav>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Clean Editorial Welcome Hero for Khushi */}
        <section className="bg-white border-b border-slate-200">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
            <div className="max-w-3xl">
              <p className="font-mono text-xs font-semibold tracking-[0.12em] uppercase text-[#1E3A5F]">
                NCC (SD / SW) · Hindi Prashn-Uttar Archive
              </p>

              <h1 className="mt-3 text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-slate-900 leading-[1.15]">
                Khushi’s NCC Study PDFs
              </h1>

              <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed">
                खुशी, आपकी एनसीसी (एसडी/एसडब्ल्यू) की तीनों प्रश्न-उत्तर पुस्तकें (Book 2, Book 4 और
                Book 6) यहाँ उपलब्ध हैं। नीचे से आप एक-एक करके हर PDF डाउनलोड कर सकती हैं या यहीं
                ऑनलाइन पढ़ सकती हैं।
              </p>

              {/* Quiet Unboxed Summary Metadata */}
              <div className="mt-6 pt-5 border-t border-slate-100 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-slate-500">
                <span className="font-mono text-xs sm:text-sm text-slate-700 font-medium tabular-nums">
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
                    <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-emerald-700">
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
        <section id="books" className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                Available PDF Books
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Download each PDF book individually using the button on its card, or Preview online.
              </p>
            </div>

            {/* Topic Search Bar */}
            <div className="relative w-full sm:w-80">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search chapter (e.g. Map, Cyber, आपदा…)"
                aria-label="Search chapters or books"
                className="w-full min-h-[44px] pl-10 pr-9 py-2 rounded-lg bg-white border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1E3A5F] focus:ring-2 focus:ring-[#1E3A5F]/15 transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          {filteredBooks.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
              <p className="text-base font-semibold text-slate-900">
                No matching chapter found for “{searchQuery}”
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Try searching for Armed Forces, Map Reading, Leadership, Cyber, or Disaster.
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="mt-4 inline-flex items-center min-h-[40px] px-4 py-2 rounded-lg border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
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
                  isDownloading={downloadingId === book.id}
                  onDownload={handleDownloadBook}
                  onPreview={setPreviewBook}
                />
              ))}
            </div>
          )}
        </section>

        {/* Quick Save Guide */}
        <section id="guide" className="border-t border-slate-200 bg-white">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white border border-slate-200 rounded-xl p-5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1E3A5F]/8 text-[#1E3A5F]">
                  <Download className="h-4 w-4" aria-hidden="true" />
                </div>
                <h3 className="mt-3.5 text-sm font-bold text-slate-900">
                  1. Download One by One
                </h3>
                <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                  Tap the Download PDF button on each book card (Book 2, Book 4, and Book 6) one by
                  one to save them smoothly.
                </p>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1E3A5F]/8 text-[#1E3A5F]">
                  <Smartphone className="h-4 w-4" aria-hidden="true" />
                </div>
                <h3 className="mt-3.5 text-sm font-bold text-slate-900">
                  2. Open from Downloads
                </h3>
                <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                  Files save cleanly as{' '}
                  <span className="font-mono text-xs text-slate-800">NCC_Book2_Prashn_Uttar.pdf</span>{' '}
                  (and Book 4, Book 6) inside your phone’s Downloads or Files app.
                </p>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1E3A5F]/8 text-[#1E3A5F]">
                  <WifiOff className="h-4 w-4" aria-hidden="true" />
                </div>
                <h3 className="mt-3.5 text-sm font-bold text-slate-900">
                  3. Read Offline Anytime
                </h3>
                <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                  Each PDF is around 230–255 KB, so it downloads in seconds and opens offline
                  anytime for exam revision.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="bg-white border-t border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <p className="font-medium text-slate-700">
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
        onClose={() => setPreviewBook(null)}
        onDownload={handleDownloadBook}
      />
    </div>
  );
}
