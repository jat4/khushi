import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  BookMarked,
  Check,
  ClipboardCheck,
  Download,
  Search,
  Smartphone,
  WifiOff,
  X,
} from 'lucide-react';
import { BookCard } from './components/BookCard';
import { MockTestHub } from './components/MockTestHub';
import { MockTestResult } from './components/MockTestResult';
import { MockTestRunner } from './components/MockTestRunner';
import { PdfPreviewModal } from './components/PdfPreviewModal';
import {
  clearProgress,
  loadAllProgressMap,
  loadHistoryMap,
  loadMockTestQuestions,
  loadProgress,
  MockQuestion,
  MockTestHistoryEntry,
  MockTestMeta,
  MockTestProgress,
  MockTestResultRecord,
  QUESTIONS_PER_MOCK,
  saveCompletedResult,
  TOTAL_MOCK_TESTS,
} from './data/mockTests';
import {
  STUDY_BOOKS,
  StudyBook,
  TOTAL_CHAPTERS,
  TOTAL_LONG,
  TOTAL_OBJECTIVE,
  TOTAL_PAGES,
  TOTAL_QUESTIONS,
  TOTAL_SHORT,
  TOTAL_SIZE_KB,
  TOTAL_UNITS,
} from './data/pdfs';
import { triggerPdfDownload } from './utils/download';

type AppView = 'books' | 'mock-hub' | 'mock-running' | 'mock-result';

const STORAGE_KEY = 'ncc_study_material_downloaded_ids_v1';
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

function getInitialView(): AppView {
  if (typeof window !== 'undefined' && window.location.hash === '#mock-tests') {
    return 'mock-hub';
  }
  return 'books';
}

export default function App() {
  const [view, setView] = useState<AppView>(getInitialView);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBookId, setSelectedBookId] = useState<string>('all');
  const [previewBook, setPreviewBook] = useState<StudyBook | null>(null);
  const [downloadingIds, setDownloadingIds] = useState<string[]>([]);
  const [statusNotice, setStatusNotice] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [downloadedIds, setDownloadedIds] = useState<string[]>(loadSavedBookIds);

  // Mock Test state
  const [mockHistoryMap, setMockHistoryMap] =
    useState<Record<string, MockTestHistoryEntry>>(loadHistoryMap);
  const [mockProgressMap, setMockProgressMap] =
    useState<Record<string, MockTestProgress>>(loadAllProgressMap);
  const [activeMockTest, setActiveMockTest] = useState<MockTestMeta | null>(null);
  const [activeMockQuestions, setActiveMockQuestions] = useState<MockQuestion[]>([]);
  const [activeInitialProgress, setActiveInitialProgress] = useState<MockTestProgress | null>(null);
  const [activeMockResult, setActiveMockResult] = useState<MockTestResultRecord | null>(null);
  const [loadingTestId, setLoadingTestId] = useState<string | null>(null);
  const [mockError, setMockError] = useState<string | null>(null);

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
    const handleHashChange = () => {
      if (window.location.hash === '#mock-tests') {
        setView((prev) => (prev === 'mock-running' ? prev : 'mock-hub'));
      } else if (
        window.location.hash === '' ||
        window.location.hash === '#top' ||
        window.location.hash === '#books' ||
        window.location.hash === '#guide'
      ) {
        setView((prev) => (prev === 'mock-running' ? prev : 'books'));
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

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

  const handleSearchChange = useCallback((value: string) => {
    setSearchQuery(value);
    if (value.trim().length > 0) {
      setSelectedBookId('all');
    }
  }, []);

  const openBooksView = useCallback((scrollTargetId?: string) => {
    setView('books');
    setMockError(null);
    if (window.location.hash === '#mock-tests') {
      window.history.replaceState(null, '', scrollTargetId ? `#${scrollTargetId}` : '#top');
    }
    window.requestAnimationFrame(() => {
      if (scrollTargetId) {
        const el = document.getElementById(scrollTargetId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
          return;
        }
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }, []);

  const openMockHub = useCallback(() => {
    setPreviewBook(null);
    setMockError(null);
    setMockProgressMap(loadAllProgressMap());
    setMockHistoryMap(loadHistoryMap());
    setView('mock-hub');
    if (window.location.hash !== '#mock-tests') {
      window.history.replaceState(null, '', '#mock-tests');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleStartMockTest = useCallback(async (test: MockTestMeta, mode: 'fresh' | 'resume') => {
    setLoadingTestId(test.id);
    setMockError(null);
    try {
      const questions = await loadMockTestQuestions(test);
      if (mode === 'fresh') {
        clearProgress(test.id);
        setActiveInitialProgress(null);
      } else {
        setActiveInitialProgress(loadProgress(test.id));
      }
      setActiveMockTest(test);
      setActiveMockQuestions(questions);
      setActiveMockResult(null);
      setView('mock-running');
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    } catch (err) {
      setMockError(
        err instanceof Error ? err.message : 'Unable to load mock test questions. Please try again.'
      );
    } finally {
      setLoadingTestId(null);
    }
  }, []);

  const handleViewLastResult = useCallback(
    async (test: MockTestMeta) => {
      const entry = mockHistoryMap[test.id];
      if (!entry) return;
      setLoadingTestId(test.id);
      setMockError(null);
      try {
        const questions = await loadMockTestQuestions(test);
        setActiveMockTest(test);
        setActiveMockQuestions(questions);
        setActiveMockResult(entry.lastResult);
        setView('mock-result');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } catch (err) {
        setMockError(
          err instanceof Error ? err.message : 'Unable to load answer key. Please try again.'
        );
      } finally {
        setLoadingTestId(null);
      }
    },
    [mockHistoryMap]
  );

  const handleCompleteMockTest = useCallback((result: MockTestResultRecord) => {
    const updatedHistory = saveCompletedResult(result);
    setMockHistoryMap(updatedHistory);
    setMockProgressMap(loadAllProgressMap());
    setActiveMockResult(result);
    setView('mock-result');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleExitMockTest = useCallback(() => {
    setMockProgressMap(loadAllProgressMap());
    setView('mock-hub');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const filteredBooks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const baseList =
      selectedBookId === 'all'
        ? STUDY_BOOKS
        : STUDY_BOOKS.filter((book) => book.id === selectedBookId);

    if (!q) return baseList;

    return baseList.filter((book) => {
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
        ...book.units.map(
          (u) =>
            `${u.code} ${u.hindiTitle} ${u.englishTitle} ${u.range} ${u.chapters
              .map((c) => c.code)
              .join(' ')}`
        ),
      ]
        .join(' ')
        .toLowerCase();

      return searchableText.includes(q);
    });
  }, [searchQuery, selectedBookId]);

  const trimmedQuery = searchQuery.trim();
  const isMockView = view === 'mock-hub' || view === 'mock-result';

  // Full distraction-free exam runner view
  if (view === 'mock-running' && activeMockTest && activeMockQuestions.length > 0) {
    return (
      <MockTestRunner
        test={activeMockTest}
        questions={activeMockQuestions}
        initialProgress={activeInitialProgress}
        onComplete={handleCompleteMockTest}
        onExit={handleExitMockTest}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A] dark:bg-[#0B1220] dark:text-slate-100">
      {/* Skip Link for Keyboard Accessibility */}
      <a
        href={isMockView ? '#top' : '#books'}
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[#1E3A5F] dark:focus:bg-sky-400 focus:text-white dark:focus:text-slate-950 focus:text-sm focus:font-semibold"
      >
        Skip to main content
      </a>

      {/* Clean Fixed Single-Row Top Bar with Mobile Safe-Area & Compositing Stability */}
      <header className="fixed-nav-surface fixed top-0 inset-x-0 z-40 w-full pt-[env(safe-area-inset-top)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] bg-white/95 dark:bg-[#0F172A]/95 border-b border-slate-200/90 dark:border-slate-800 shadow-[0_1px_2px_rgba(15,23,42,0.05)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.35)]">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
          <button
            type="button"
            onClick={() => openBooksView()}
            className="inline-flex items-center gap-2 sm:gap-2.5 min-h-[44px] min-w-0 text-slate-900 dark:text-slate-50 font-bold text-[15px] sm:text-base tracking-tight rounded-lg cursor-pointer"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#1E3A5F] dark:bg-sky-400 text-white dark:text-slate-950">
              <BookMarked className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="truncate">Study Material</span>
          </button>

          <nav aria-label="Primary navigation" className="flex items-center gap-2 sm:gap-4 shrink-0">
            <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#111B2E] border border-slate-200/90 dark:border-slate-800">
              <button
                type="button"
                onClick={() => openBooksView('books')}
                aria-current={view === 'books' ? 'page' : undefined}
                className={`inline-flex items-center justify-center min-h-[36px] sm:min-h-[38px] px-2.5 sm:px-3.5 rounded-lg text-[13px] sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  view === 'books'
                    ? 'bg-[#1E3A5F] text-white dark:bg-sky-400 dark:text-slate-950 shadow-xs'
                    : 'text-slate-700 hover:text-slate-950 dark:text-slate-200 dark:hover:text-white'
                }`}
              >
                PDF Books
              </button>

              <button
                type="button"
                onClick={openMockHub}
                aria-current={isMockView ? 'page' : undefined}
                className={`inline-flex items-center justify-center gap-1.5 min-h-[36px] sm:min-h-[38px] px-2.5 sm:px-3.5 rounded-lg text-[13px] sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  isMockView
                    ? 'bg-[#1E3A5F] text-white dark:bg-sky-400 dark:text-slate-950 shadow-xs'
                    : 'text-slate-700 hover:text-slate-950 dark:text-slate-200 dark:hover:text-white'
                }`}
              >
                <ClipboardCheck className="hidden min-[400px]:inline h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Mock Test</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => openBooksView('guide')}
              className="hidden md:inline-flex items-center min-h-[44px] px-2 text-sm font-semibold text-slate-700 hover:text-slate-950 dark:text-slate-200 dark:hover:text-white transition-colors whitespace-nowrap rounded-lg cursor-pointer"
            >
              Save Guide
            </button>
          </nav>
        </div>
      </header>

      <main
        id="top"
        className="flex-1 pt-[calc(3.5rem+env(safe-area-inset-top))] sm:pt-[calc(4rem+env(safe-area-inset-top))]"
      >
        {view === 'mock-hub' ? (
          <MockTestHub
            historyMap={mockHistoryMap}
            progressMap={mockProgressMap}
            loadingTestId={loadingTestId}
            errorMessage={mockError}
            onStartTest={handleStartMockTest}
            onViewLastResult={handleViewLastResult}
            onBackToBooks={() => openBooksView('books')}
          />
        ) : view === 'mock-result' && activeMockTest && activeMockResult ? (
          <MockTestResult
            test={activeMockTest}
            questions={activeMockQuestions}
            result={activeMockResult}
            onRetake={() => handleStartMockTest(activeMockTest, 'fresh')}
            onBackToList={openMockHub}
          />
        ) : (
          <>
        {/* Clean Editorial Hero */}
        <section className="bg-white dark:bg-[#0F172A] border-b border-slate-200 dark:border-slate-800">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-7 sm:py-12">
            <div className="max-w-3xl">
              <div className="font-mono text-base font-semibold tracking-[0.06em] sm:tracking-[0.08em] uppercase text-[#1E3A5F] dark:text-sky-300">
                NCC (SD / SW) · Hindi Prashn-Uttar Archive
              </div>

              <h1 className="mt-2.5 sm:mt-3 text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-slate-900 dark:text-slate-50 leading-[1.15] text-balance">
                Study Material
              </h1>

              <p className="mt-3 sm:mt-4 text-base sm:text-lg text-slate-700 dark:text-slate-200 leading-relaxed">
                एनसीसी (एसडी/एसडब्ल्यू) की तीनों प्रश्न-उत्तर पुस्तकें (Book 2, Book 4 और Book 6)
                यहाँ उपलब्ध हैं। नीचे से एक-एक करके हर PDF डाउनलोड करें या यहीं ऑनलाइन पढ़ें।
              </p>

              {/* Compact Mobile Metric Row + Desktop Unboxed Summary */}
              <div className="mt-5 sm:mt-6 pt-4 sm:pt-5 border-t border-slate-100 dark:border-slate-800 space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
                <div className="grid grid-cols-3 gap-3 sm:flex sm:flex-wrap sm:items-center sm:gap-x-3 sm:gap-y-1.5">
                  <div>
                    <span className="block sm:inline font-mono text-base sm:text-sm font-bold text-[#1E3A5F] dark:text-sky-300 tabular-nums">
                      {TOTAL_QUESTIONS.toLocaleString('en-US')}
                    </span>
                    <span className="block sm:hidden text-xs text-slate-700 dark:text-slate-300">
                      Questions
                    </span>
                    <span className="hidden sm:inline font-mono text-sm text-[#1E3A5F] dark:text-sky-300 font-bold">
                      {' '}
                      Total Questions
                    </span>
                  </div>

                  <span className="hidden sm:inline" aria-hidden="true">
                    ·
                  </span>

                  <div>
                    <div className="font-mono text-base sm:text-sm font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                      {STUDY_BOOKS.length} Books
                    </div>
                    <div className="text-xs sm:hidden text-slate-700 dark:text-slate-300">
                      {TOTAL_UNITS} Units · {TOTAL_CHAPTERS} Ch.
                    </div>
                  </div>

                  <span className="hidden sm:inline" aria-hidden="true">
                    ·
                  </span>

                  <span className="hidden sm:inline font-mono tabular-nums">
                    {TOTAL_UNITS} Units ({TOTAL_CHAPTERS} Chapters)
                  </span>

                  <span className="hidden sm:inline" aria-hidden="true">
                    ·
                  </span>

                  <div>
                    <div className="font-mono text-base sm:text-sm font-semibold sm:font-normal text-slate-900 dark:text-slate-100 sm:text-slate-700 sm:dark:text-slate-300 tabular-nums">
                      {TOTAL_PAGES} Pages
                    </div>
                    <div className="text-xs sm:hidden font-mono text-slate-700 dark:text-slate-300 tabular-nums">
                      {TOTAL_SIZE_KB} KB
                    </div>
                  </div>

                  <span className="hidden sm:inline" aria-hidden="true">
                    ·
                  </span>

                  <span className="hidden sm:inline font-mono tabular-nums">{TOTAL_SIZE_KB} KB</span>
                </div>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs sm:text-sm text-slate-700 dark:text-slate-300 tabular-nums">
                  <span>
                    All 3 Books: {TOTAL_OBJECTIVE.toLocaleString('en-US')} Obj ·{' '}
                    {TOTAL_SHORT.toLocaleString('en-US')} Short ·{' '}
                    {TOTAL_LONG.toLocaleString('en-US')} Long
                  </span>

                  {downloadedIds.length > 0 && (
                    <>
                      <span className="hidden sm:inline" aria-hidden="true">
                        ·
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-sans font-semibold text-emerald-800 dark:text-emerald-300">
                        <Check className="h-4 w-4" aria-hidden="true" />
                        {downloadedIds.length} of {STUDY_BOOKS.length} saved on this device
                      </span>
                    </>
                  )}
                </div>

                {/* Direct Entry Point to Mock Tests */}
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={openMockHub}
                    className="inline-flex items-center gap-2 min-h-[48px] px-5 py-2.5 rounded-lg bg-[#1E3A5F] hover:bg-[#162C49] active:bg-[#102036] dark:bg-sky-400 dark:hover:bg-sky-300 text-white dark:text-slate-950 font-semibold text-sm sm:text-base transition-colors cursor-pointer"
                  >
                    <ClipboardCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>
                      Mock Tests ({TOTAL_MOCK_TESTS} Sets · {QUESTIONS_PER_MOCK} MCQs · 2 Hrs)
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* PDF Books Collection Section */}
        <section id="books" className="scroll-mt-16 sm:scroll-mt-20 max-w-6xl mx-auto px-4 sm:px-6 py-7 sm:py-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-5 sm:mb-7">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">
                Available PDF Books
              </h2>
              <p className="mt-1 text-base text-slate-700 dark:text-slate-300">
                {trimmedQuery
                  ? `Showing ${filteredBooks.length} of ${STUDY_BOOKS.length} books matching “${trimmedQuery}”.`
                  : 'Download each PDF book individually using the button on its card, or Preview online.'}
              </p>
            </div>

            {/* Topic Search Bar */}
            <div className="relative w-full sm:w-80">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-600 dark:text-slate-300"
                aria-hidden="true"
              />
              <input
                type="search"
                enterKeyHint="search"
                autoComplete="off"
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape' && searchQuery) {
                    handleSearchChange('');
                  }
                }}
                placeholder="Search chapter or book (Map, Cyber…)"
                aria-label="Search chapters or books"
                className="w-full min-h-[46px] pl-10 pr-11 py-2 rounded-lg bg-white dark:bg-[#111B2E] border border-slate-300 dark:border-slate-700 text-base text-slate-900 dark:text-slate-100 placeholder:text-slate-600 dark:placeholder:text-slate-400 focus:border-[#1E3A5F] dark:focus:border-sky-300 transition-colors [&::-webkit-search-cancel-button]:hidden"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => handleSearchChange('')}
                  className="absolute right-0.5 top-1/2 -translate-y-1/2 inline-flex items-center justify-center h-11 w-11 text-slate-700 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white cursor-pointer rounded-md"
                  aria-label="Clear search"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          {/* Mobile-Friendly Quick Book Filter Tabs */}
          <div
            role="group"
            aria-label="Filter by book"
            className="mb-5 sm:mb-6 grid grid-cols-4 sm:inline-flex items-center gap-1 p-1 rounded-xl bg-slate-200/75 dark:bg-[#111B2E] border border-slate-200 dark:border-slate-800"
          >
            <button
              type="button"
              onClick={() => {
                setSelectedBookId('all');
                if (searchQuery) setSearchQuery('');
              }}
              aria-pressed={selectedBookId === 'all'}
              className={`min-h-[44px] sm:min-h-[40px] px-2 sm:px-4 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                selectedBookId === 'all'
                  ? 'bg-white dark:bg-sky-400 text-slate-900 dark:text-slate-950 shadow-xs'
                  : 'text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
              }`}
            >
              All ({STUDY_BOOKS.length})
            </button>
            {STUDY_BOOKS.map((book) => {
              const isSelected = selectedBookId === book.id;
              return (
                <button
                  key={book.id}
                  type="button"
                  onClick={() => {
                    setSelectedBookId(book.id);
                    if (searchQuery) setSearchQuery('');
                  }}
                  aria-pressed={isSelected}
                  className={`min-h-[44px] sm:min-h-[40px] px-2 sm:px-4 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-white dark:bg-sky-400 text-slate-900 dark:text-slate-950 shadow-xs'
                      : 'text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                  }`}
                >
                  Book {book.bookNumber}
                </button>
              );
            })}
          </div>

          {/* Live Download Feedback Banner */}
          <div aria-live="polite" className="min-h-0">
            {statusNotice && (
              <div
                className={`mb-5 sm:mb-6 flex items-center justify-between gap-2 rounded-lg border pl-4 pr-1.5 py-1.5 text-sm sm:text-base font-medium ${
                  statusNotice.type === 'success'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-950 dark:bg-emerald-950/60 dark:border-emerald-800/80 dark:text-emerald-100'
                    : 'bg-red-50 border-red-200 text-red-950 dark:bg-red-950/60 dark:border-red-800/80 dark:text-red-100'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0 py-1.5">
                  {statusNotice.type === 'success' ? (
                    <Check
                      className="h-4 w-4 text-emerald-800 dark:text-emerald-300 shrink-0"
                      aria-hidden="true"
                    />
                  ) : (
                    <AlertCircle
                      className="h-4 w-4 text-red-800 dark:text-red-300 shrink-0"
                      aria-hidden="true"
                    />
                  )}
                  <span className="truncate">{statusNotice.message}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setStatusNotice(null)}
                  className="inline-flex items-center justify-center h-11 w-11 cursor-pointer shrink-0 rounded-md"
                  aria-label="Dismiss notification"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>

          {filteredBooks.length === 0 ? (
            <div className="bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-slate-800 rounded-xl p-8 sm:p-10 text-center">
              <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
                No matching chapter found for “{trimmedQuery}”
              </p>
              <p className="mt-1.5 text-base text-slate-700 dark:text-slate-300">
                Try searching for Book 2, Armed Forces, Map Reading, Leadership, Cyber, or Disaster.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedBookId('all');
                }}
                className="mt-4 inline-flex items-center min-h-[44px] px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                Show all 3 PDFs
              </button>
            </div>
          ) : (
            <div
              className={`grid grid-cols-1 gap-5 sm:gap-6 ${
                filteredBooks.length === 1 ? 'max-w-xl' : 'lg:grid-cols-3'
              }`}
            >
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
          className="scroll-mt-16 sm:scroll-mt-20 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A]"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
              <div className="bg-[#F8FAFC] dark:bg-[#111B2E] border border-slate-200/90 dark:border-slate-800 rounded-xl p-4 sm:p-5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1E3A5F]/10 text-[#1E3A5F] dark:bg-sky-400/15 dark:text-sky-300">
                  <Download className="h-4 w-4" aria-hidden="true" />
                </div>
                <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-slate-100">
                  1. Download One by One
                </h3>
                <p className="mt-1.5 text-base text-slate-700 dark:text-slate-300 leading-relaxed">
                  Tap the Download PDF button on each book card (Book 2, Book 4, and Book 6) one by
                  one to save them smoothly.
                </p>
              </div>

              <div className="bg-[#F8FAFC] dark:bg-[#111B2E] border border-slate-200/90 dark:border-slate-800 rounded-xl p-4 sm:p-5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1E3A5F]/10 text-[#1E3A5F] dark:bg-sky-400/15 dark:text-sky-300">
                  <Smartphone className="h-4 w-4" aria-hidden="true" />
                </div>
                <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-slate-100">
                  2. Open from Downloads
                </h3>
                <p className="mt-1.5 text-base text-slate-700 dark:text-slate-300 leading-relaxed">
                  Files save cleanly as{' '}
                  <span className="font-mono text-sm text-slate-900 dark:text-slate-100 break-all">
                    NCC_Book2_Prashn_Uttar.pdf
                  </span>{' '}
                  (and Book 4, Book 6) inside your phone’s Downloads or Files app.
                </p>
              </div>

              <div className="bg-[#F8FAFC] dark:bg-[#111B2E] border border-slate-200/90 dark:border-slate-800 rounded-xl p-4 sm:p-5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1E3A5F]/10 text-[#1E3A5F] dark:bg-sky-400/15 dark:text-sky-300">
                  <WifiOff className="h-4 w-4" aria-hidden="true" />
                </div>
                <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-slate-100">
                  3. Read Offline Anytime
                </h3>
                <p className="mt-1.5 text-base text-slate-700 dark:text-slate-300 leading-relaxed">
                  Each PDF is around 230–255 KB, so it downloads in seconds and opens offline
                  anytime for exam revision.
                </p>
              </div>
            </div>
          </div>
        </section>
          </>
        )}
      </main>

      {/* Quiet Editorial Footer with Safe-Area Bottom Padding */}
      <footer className="bg-[#F8FAFC] dark:bg-[#0B1220] border-t border-slate-200 dark:border-slate-800 pb-[env(safe-area-inset-bottom)]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left text-sm text-slate-700 dark:text-slate-300">
          <div className="font-medium text-slate-900 dark:text-slate-100">
            Study Material · NCC (SD/SW) PDFs &amp; Mock Tests
          </div>
          <div className="font-mono tabular-nums">
            Books 2, 4 &amp; 6 · {TOTAL_QUESTIONS.toLocaleString('en-US')} Questions · {TOTAL_MOCK_TESTS}{' '}
            Mock Tests · {TOTAL_PAGES} Pages
          </div>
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
