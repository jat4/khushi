import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  BookMarked,
  Check,
  ChevronRight,
  ClipboardCheck,
  Menu,
  Search,
  X,
} from 'lucide-react';
import { BookCard } from './components/BookCard';
import { MockTestHub } from './components/MockTestHub';
import { MockTestResult } from './components/MockTestResult';
import { MockTestRunner } from './components/MockTestRunner';
import { PdfPreviewModal } from './components/PdfPreviewModal';
import { SiteFooter } from './components/SiteFooter';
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
  TOTAL_LONG,
  TOTAL_OBJECTIVE,
  TOTAL_QUESTIONS,
  TOTAL_SHORT,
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
  if (typeof window !== 'undefined') {
    const hash = window.location.hash;
    if (hash === '#mock-tests' || hash === '#mock-result' || hash === '#mock-exam') {
      if (hash !== '#mock-tests') {
        window.history.replaceState(null, '', '#mock-tests');
      }
      return 'mock-hub';
    }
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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeNavSection, setActiveNavSection] = useState<'home' | 'books'>(() =>
    typeof window !== 'undefined' && window.location.hash === '#books' ? 'books' : 'home'
  );
  const [examExitPromptTick, setExamExitPromptTick] = useState(0);

  const noticeTimerRef = useRef<number | null>(null);
  const downloadTimersRef = useRef<Record<string, number>>({});
  const mockRequestIdRef = useRef(0);
  const navScrollLockUntilRef = useRef(0);
  const viewStateRef = useRef({
    view,
    hasActiveResult: Boolean(activeMockTest && activeMockResult),
  });
  viewStateRef.current = {
    view,
    hasActiveResult: Boolean(activeMockTest && activeMockResult),
  };

  // Scroll-aware navbar elevation and active section tracking (Home vs PDF Books)
  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 8);
      if (view === 'books' && Date.now() >= navScrollLockUntilRef.current) {
        const booksEl = document.getElementById('books');
        if (booksEl) {
          const rect = booksEl.getBoundingClientRect();
          const nearPageBottom =
            window.scrollY > 80 &&
            window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24;
          setActiveNavSection(rect.top <= 130 || nearPageBottom ? 'books' : 'home');
        }
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [view]);

  // Close mobile nav drawer on Escape/resize and lock background scroll while open
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth >= 768) setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(downloadedIds));
    } catch {
      // Ignore storage quota / private browsing restrictions
    }
  }, [downloadedIds]);

  useEffect(() => {
    const syncViewFromHash = () => {
      setMobileMenuOpen(false);
      setPreviewBook(null);

      // Guard browser Back during a live exam by restoring #mock-exam and opening the Pause modal
      if (viewStateRef.current.view === 'mock-running') {
        if (window.location.hash !== '#mock-exam') {
          window.history.pushState(null, '', '#mock-exam');
        }
        setExamExitPromptTick((n) => n + 1);
        return;
      }

      const hash = window.location.hash;
      if (hash === '#mock-result') {
        if (viewStateRef.current.hasActiveResult) {
          setView('mock-result');
        } else {
          window.history.replaceState(null, '', '#mock-tests');
          setMockProgressMap(loadAllProgressMap());
          setMockHistoryMap(loadHistoryMap());
          setView('mock-hub');
        }
      } else if (hash === '#mock-tests' || hash === '#mock-exam') {
        if (hash === '#mock-exam') {
          window.history.replaceState(null, '', '#mock-tests');
        }
        setMockProgressMap(loadAllProgressMap());
        setMockHistoryMap(loadHistoryMap());
        setView('mock-hub');
      } else if (hash === '' || hash === '#top' || hash === '#books') {
        setActiveNavSection(hash === '#books' ? 'books' : 'home');
        setView('books');
      }
    };
    window.addEventListener('hashchange', syncViewFromHash);
    window.addEventListener('popstate', syncViewFromHash);
    return () => {
      window.removeEventListener('hashchange', syncViewFromHash);
      window.removeEventListener('popstate', syncViewFromHash);
    };
  }, []);

  // Keep page title and canonical/og:url metadata synced across views and custom domains
  useEffect(() => {
    if (view === 'mock-running' && activeMockTest) {
      document.title = `${activeMockTest.title} — Study Material`;
    } else if (view === 'mock-result' && activeMockTest && activeMockResult) {
      document.title = `${activeMockTest.title} Result (${activeMockResult.correct}/${activeMockResult.total}) — Study Material`;
    } else if (view === 'mock-hub') {
      document.title = `Mock Tests (${TOTAL_MOCK_TESTS} Sets · ${QUESTIONS_PER_MOCK} MCQs) — Study Material`;
    } else {
      document.title = 'Study Material — NCC Hindi PDF Books & Mock Tests';
    }

    const currentCanonical = `${window.location.origin}${window.location.pathname}`;
    const canonicalEl = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonicalEl && currentCanonical.startsWith('http')) {
      canonicalEl.href = currentCanonical;
    }
    const ogUrlEl = document.querySelector<HTMLMetaElement>('meta[property="og:url"]');
    if (ogUrlEl && currentCanonical.startsWith('http')) {
      ogUrlEl.content = currentCanonical;
    }
  }, [view, activeMockTest, activeMockResult]);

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
    mockRequestIdRef.current += 1;
    setLoadingTestId(null);
    setMobileMenuOpen(false);
    setView('books');
    setMockError(null);
    navScrollLockUntilRef.current = Date.now() + 700;
    const targetSection: 'home' | 'books' = scrollTargetId === 'books' ? 'books' : 'home';
    setActiveNavSection(targetSection);
    const nextHash = targetSection === 'books' ? '#books' : '#top';
    if (
      window.location.hash === '#mock-tests' ||
      window.location.hash === '#mock-result' ||
      window.location.hash === '#mock-exam'
    ) {
      window.history.pushState(null, '', nextHash);
    } else if (window.location.hash && window.location.hash !== nextHash) {
      window.history.replaceState(null, '', nextHash);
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
    mockRequestIdRef.current += 1;
    setLoadingTestId(null);
    setMobileMenuOpen(false);
    setPreviewBook(null);
    setMockError(null);
    setMockProgressMap(loadAllProgressMap());
    setMockHistoryMap(loadHistoryMap());
    setView('mock-hub');
    if (window.location.hash !== '#mock-tests') {
      window.history.pushState(null, '', '#mock-tests');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleStartMockTest = useCallback(async (test: MockTestMeta, mode: 'fresh' | 'resume') => {
    const requestId = ++mockRequestIdRef.current;
    setMobileMenuOpen(false);
    setLoadingTestId(test.id);
    setMockError(null);
    try {
      const questions = await loadMockTestQuestions(test);
      if (requestId !== mockRequestIdRef.current) return;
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
      if (window.location.hash !== '#mock-exam') {
        window.history.pushState(null, '', '#mock-exam');
      }
      window.scrollTo(0, 0);
    } catch (err) {
      if (requestId !== mockRequestIdRef.current) return;
      setMockError(
        err instanceof Error ? err.message : 'Unable to load mock test questions. Please try again.'
      );
    } finally {
      if (requestId === mockRequestIdRef.current) {
        setLoadingTestId(null);
      }
    }
  }, []);

  const handleViewLastResult = useCallback(
    async (test: MockTestMeta) => {
      const entry = mockHistoryMap[test.id];
      if (!entry) return;
      const requestId = ++mockRequestIdRef.current;
      setMobileMenuOpen(false);
      setLoadingTestId(test.id);
      setMockError(null);
      try {
        const questions = await loadMockTestQuestions(test);
        if (requestId !== mockRequestIdRef.current) return;
        setActiveMockTest(test);
        setActiveMockQuestions(questions);
        setActiveMockResult(entry.lastResult);
        setView('mock-result');
        if (window.location.hash !== '#mock-result') {
          window.history.pushState(null, '', '#mock-result');
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } catch (err) {
        if (requestId !== mockRequestIdRef.current) return;
        setMockError(
          err instanceof Error ? err.message : 'Unable to load answer key. Please try again.'
        );
      } finally {
        if (requestId === mockRequestIdRef.current) {
          setLoadingTestId(null);
        }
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
    if (window.location.hash !== '#mock-result') {
      window.history.pushState(null, '', '#mock-result');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleExitMockTest = useCallback(() => {
    mockRequestIdRef.current += 1;
    setLoadingTestId(null);
    setMobileMenuOpen(false);
    setMockProgressMap(loadAllProgressMap());
    setView('mock-hub');
    if (window.location.hash !== '#mock-tests') {
      window.history.replaceState(null, '', '#mock-tests');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleFooterSelectBook = useCallback(
    (bookId: string) => {
      setSelectedBookId(bookId);
      setSearchQuery('');
      openBooksView('books');
    },
    [openBooksView]
  );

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

  const studyProgress = useMemo(() => {
    const historyEntries = Object.values(mockHistoryMap);
    const completedTests = historyEntries.length;
    const pausedTests = Object.keys(mockProgressMap).length;
    const bestPercentage =
      completedTests > 0
        ? Math.max(...historyEntries.map((entry) => entry.bestPercentage))
        : null;
    const completionPct = Math.round((completedTests / TOTAL_MOCK_TESTS) * 100);
    return {
      completedTests,
      pausedTests,
      bestPercentage,
      completionPct,
    };
  }, [mockHistoryMap, mockProgressMap]);

  // Full distraction-free exam runner view
  if (view === 'mock-running' && activeMockTest && activeMockQuestions.length > 0) {
    return (
      <MockTestRunner
        key={`${activeMockTest.id}-${activeInitialProgress?.startedAt ?? 'fresh'}`}
        test={activeMockTest}
        questions={activeMockQuestions}
        initialProgress={activeInitialProgress}
        externalExitPromptTick={examExitPromptTick}
        onComplete={handleCompleteMockTest}
        onExit={handleExitMockTest}
      />
    );
  }

  return (
    <div className="min-h-[100dvh] w-full max-w-full overflow-x-clip flex flex-col bg-[#F7F9FC] text-[#0F172A] dark:bg-[#090F1D] dark:text-slate-100">
      {/* Skip Link for Keyboard Accessibility */}
      <a
        href={isMockView ? '#top' : '#books'}
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[#1E3A5F] dark:focus:bg-sky-400 focus:text-white dark:focus:text-slate-950 focus:text-sm focus:font-semibold"
      >
        Skip to main content
      </a>

      {/* Flagship 3-Zone Frosted-Glass Fixed Top Navigation Bar */}
      <header
        className={`fixed-nav-surface fixed top-0 inset-x-0 z-40 w-full pt-[env(safe-area-inset-top)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] border-b transition-[background-color,border-color,box-shadow] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          isScrolled || mobileMenuOpen
            ? 'bg-white/88 dark:bg-[#090F1D]/88 border-slate-900/[0.08] dark:border-white/[0.08] shadow-[0_1px_2px_rgba(15,23,42,0.04),0_10px_28px_-12px_rgba(15,23,42,0.14)] dark:shadow-[0_12px_32px_-12px_rgba(0,0,0,0.65)]'
            : 'bg-white/75 dark:bg-[#0D1526]/75 border-transparent shadow-none'
        }`}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-15 sm:h-[68px] flex items-center justify-between gap-4 md:gap-8">
          {/* Zone 1: Refined Brand Wordmark */}
          <button
            type="button"
            onClick={() => openBooksView()}
            className="group inline-flex items-center gap-2.5 min-h-[44px] min-w-0 font-display text-slate-950 dark:text-white font-bold text-[16px] sm:text-[17px] tracking-[-0.028em] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-[10px] bg-gradient-to-b from-[#254A78] to-[#152D4D] dark:from-sky-300 dark:to-sky-400 text-white dark:text-slate-950 shadow-[0_1px_3px_rgba(15,23,42,0.22),inset_0_1px_0_rgba(255,255,255,0.24)] transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04] group-active:scale-[0.97]">
              <BookMarked className="h-4 w-4 sm:h-[18px] sm:w-[18px]" aria-hidden="true" />
            </span>
            <span className="truncate">Study Material</span>
          </button>

          {/* Zone 2: Clean Unboxed Typography Navigation Links (Desktop) */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-9 h-full"
          >
            <button
              type="button"
              onClick={() => openBooksView()}
              aria-current={view === 'books' && activeNavSection === 'home' ? 'page' : undefined}
              className={`relative inline-flex items-center h-full px-0.5 text-[14px] tracking-[-0.01em] whitespace-nowrap shrink-0 transition-colors duration-200 cursor-pointer after:content-[''] after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:rounded-full after:origin-center after:transition-transform after:duration-200 after:ease-[cubic-bezier(0.16,1,0.3,1)] ${
                view === 'books' && activeNavSection === 'home'
                  ? 'font-semibold text-slate-950 dark:text-white after:scale-x-100 after:bg-[#1E3A5F] dark:after:bg-sky-400'
                  : 'font-medium text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white after:scale-x-0 hover:after:scale-x-100 after:bg-slate-400/70 dark:after:bg-slate-500/80'
              }`}
            >
              Home
            </button>

            <button
              type="button"
              onClick={() => openBooksView('books')}
              aria-current={view === 'books' && activeNavSection === 'books' ? 'page' : undefined}
              className={`relative inline-flex items-center h-full px-0.5 text-[14px] tracking-[-0.01em] whitespace-nowrap shrink-0 transition-colors duration-200 cursor-pointer after:content-[''] after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:rounded-full after:origin-center after:transition-transform after:duration-200 after:ease-[cubic-bezier(0.16,1,0.3,1)] ${
                view === 'books' && activeNavSection === 'books'
                  ? 'font-semibold text-slate-950 dark:text-white after:scale-x-100 after:bg-[#1E3A5F] dark:after:bg-sky-400'
                  : 'font-medium text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white after:scale-x-0 hover:after:scale-x-100 after:bg-slate-400/70 dark:after:bg-slate-500/80'
              }`}
            >
              PDF Books
            </button>

            <button
              type="button"
              onClick={openMockHub}
              aria-current={isMockView ? 'page' : undefined}
              className={`relative inline-flex items-center h-full px-0.5 text-[14px] tracking-[-0.01em] whitespace-nowrap shrink-0 transition-colors duration-200 cursor-pointer after:content-[''] after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:rounded-full after:origin-center after:transition-transform after:duration-200 after:ease-[cubic-bezier(0.16,1,0.3,1)] ${
                isMockView
                  ? 'font-semibold text-slate-950 dark:text-white after:scale-x-100 after:bg-[#1E3A5F] dark:after:bg-sky-400'
                  : 'font-medium text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white after:scale-x-0 hover:after:scale-x-100 after:bg-slate-400/70 dark:after:bg-slate-500/80'
              }`}
            >
              Mock Test
            </button>
          </nav>

          {/* Zone 3: Single Primary Action (Desktop) + Quick CTA & Menu Toggle (Mobile) */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Desktop Single Primary CTA */}
            {isMockView ? (
              <button
                type="button"
                onClick={() => openBooksView('books')}
                className="premium-btn-secondary hidden md:inline-flex items-center justify-center h-10 px-4 rounded-[11px] text-slate-900 dark:text-slate-100 text-[13.5px] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
              >
                PDF Books
              </button>
            ) : (
              <button
                type="button"
                onClick={openMockHub}
                className="premium-btn-primary group hidden md:inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-[11px] text-white dark:text-slate-950 text-[13.5px] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Start Mock Test</span>
                <ArrowRight
                  className="h-4 w-4 shrink-0 transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>
            )}

            {/* Mobile 1-Tap Quick Action + Clean Menu Toggle */}
            {isMockView ? (
              <button
                type="button"
                onClick={() => openBooksView('books')}
                className="premium-btn-secondary md:hidden inline-flex items-center justify-center h-10 px-3.5 rounded-[10px] text-slate-900 dark:text-slate-100 text-[13px] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
              >
                PDF Books
              </button>
            ) : (
              <button
                type="button"
                onClick={openMockHub}
                className="premium-btn-primary md:hidden inline-flex items-center justify-center h-10 px-3.5 rounded-[10px] text-white dark:text-slate-950 text-[13px] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
              >
                Mock Test
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className={`md:hidden inline-flex items-center justify-center h-10 w-10 rounded-[10px] transition-colors duration-200 cursor-pointer shrink-0 ${
                mobileMenuOpen
                  ? 'bg-slate-900/[0.07] dark:bg-white/[0.1] text-slate-950 dark:text-white'
                  : 'text-slate-700 hover:text-slate-950 hover:bg-slate-900/[0.05] dark:text-slate-200 dark:hover:text-white dark:hover:bg-white/[0.08]'
              }`}
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Smooth Slide-Down Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          id="mobile-nav-drawer"
          className="animate-backdrop-enter md:hidden fixed inset-x-0 top-[calc(3.75rem+env(safe-area-inset-top))] sm:top-[calc(4.25rem+env(safe-area-inset-top))] bottom-0 z-30 bg-slate-950/30 dark:bg-black/60 backdrop-blur-[3px]"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileMenuOpen(false);
          }}
        >
          <nav
            aria-label="Mobile navigation"
            className="animate-drawer-enter bg-white/98 dark:bg-[#0D1526]/98 border-b border-slate-900/[0.08] dark:border-white/[0.08] shadow-[0_20px_40px_-16px_rgba(15,23,42,0.22)] dark:shadow-[0_24px_48px_-16px_rgba(0,0,0,0.7)] px-3.5 py-3 space-y-1 pl-[max(0.875rem,env(safe-area-inset-left))] pr-[max(0.875rem,env(safe-area-inset-right))]"
          >
            <button
              type="button"
              onClick={() => openBooksView()}
              aria-current={view === 'books' && activeNavSection === 'home' ? 'page' : undefined}
              className={`w-full flex items-center justify-between min-h-[48px] px-3.5 rounded-xl text-[15px] transition-colors duration-150 cursor-pointer ${
                view === 'books' && activeNavSection === 'home'
                  ? 'bg-[#1E3A5F]/[0.08] dark:bg-sky-400/[0.12] font-semibold text-[#1E3A5F] dark:text-sky-300'
                  : 'font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-900/[0.04] dark:hover:bg-white/[0.05]'
              }`}
            >
              <span>Home</span>
              <ChevronRight className="h-4 w-4 opacity-50 shrink-0" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => openBooksView('books')}
              aria-current={view === 'books' && activeNavSection === 'books' ? 'page' : undefined}
              className={`w-full flex items-center justify-between min-h-[48px] px-3.5 rounded-xl text-[15px] transition-colors duration-150 cursor-pointer ${
                view === 'books' && activeNavSection === 'books'
                  ? 'bg-[#1E3A5F]/[0.08] dark:bg-sky-400/[0.12] font-semibold text-[#1E3A5F] dark:text-sky-300'
                  : 'font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-900/[0.04] dark:hover:bg-white/[0.05]'
              }`}
            >
              <span>PDF Books</span>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 tabular-nums">
                <span>
                  {STUDY_BOOKS.length} Books · {TOTAL_QUESTIONS.toLocaleString('en-US')} Qs
                </span>
                <ChevronRight className="h-4 w-4 opacity-50 shrink-0" aria-hidden="true" />
              </span>
            </button>

            <button
              type="button"
              onClick={openMockHub}
              aria-current={isMockView ? 'page' : undefined}
              className={`w-full flex items-center justify-between min-h-[48px] px-3.5 rounded-xl text-[15px] transition-colors duration-150 cursor-pointer ${
                isMockView
                  ? 'bg-[#1E3A5F]/[0.08] dark:bg-sky-400/[0.12] font-semibold text-[#1E3A5F] dark:text-sky-300'
                  : 'font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-900/[0.04] dark:hover:bg-white/[0.05]'
              }`}
            >
              <span>Mock Test</span>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 tabular-nums">
                <span>
                  {TOTAL_MOCK_TESTS} Sets · {QUESTIONS_PER_MOCK} MCQs
                </span>
                <ChevronRight className="h-4 w-4 opacity-50 shrink-0" aria-hidden="true" />
              </span>
            </button>
          </nav>
        </div>
      )}

      <main
        id="top"
        tabIndex={-1}
        className="flex-1 w-full max-w-full overflow-x-clip pt-[calc(3.75rem+env(safe-area-inset-top))] sm:pt-[calc(4.25rem+env(safe-area-inset-top))] focus:outline-none"
      >
        {view === 'mock-hub' ? (
          <div key="mock-hub" className="animate-view-enter">
            <MockTestHub
              historyMap={mockHistoryMap}
              progressMap={mockProgressMap}
              loadingTestId={loadingTestId}
              errorMessage={mockError}
              onStartTest={handleStartMockTest}
              onViewLastResult={handleViewLastResult}
              onBackToBooks={() => openBooksView('books')}
            />
          </div>
        ) : view === 'mock-result' && activeMockTest && activeMockResult ? (
          <div key={`mock-result-${activeMockTest.id}`} className="animate-view-enter">
            <MockTestResult
              key={`${activeMockTest.id}-${activeMockResult.completedAt}`}
              test={activeMockTest}
              questions={activeMockQuestions}
              result={activeMockResult}
              onRetake={() => handleStartMockTest(activeMockTest, 'fresh')}
              onBackToList={openMockHub}
            />
          </div>
        ) : (
          <div key="books-home" className="animate-view-enter">
            {/* Flagship Architectural Page Header / Hero */}
            <section className="premium-hero-surface relative overflow-x-clip border-b border-slate-900/[0.06] dark:border-white/[0.07]">
              <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 lg:py-16">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-12 items-center">
                  {/* Left Column: Editorial Headline & Primary Actions */}
                  <div className="lg:col-span-7 min-w-0">
                    <div className="text-sm font-semibold tracking-[-0.01em] text-[#1E3A5F] dark:text-sky-300">
                      NCC (SD / SW) · Hindi Edition
                    </div>

                    <h1 className="mt-3 text-3xl sm:text-4xl lg:text-[48px] font-extrabold tracking-[-0.035em] text-slate-950 dark:text-white leading-[1.08] text-balance">
                      Study Material
                    </h1>

                    <p className="mt-3.5 text-base sm:text-[18px] text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
                      एनसीसी (एसडी/एसडब्ल्यू) प्रश्न-उत्तर PDF पुस्तकें और ऑनलाइन मॉक टेस्ट।
                    </p>

                    <div className="mt-7 flex flex-col min-[420px]:flex-row items-stretch min-[420px]:items-center gap-3">
                      <button
                        type="button"
                        onClick={openMockHub}
                        className="premium-btn-primary group inline-flex items-center justify-center gap-2 min-h-[48px] px-5.5 py-2.5 rounded-xl text-white dark:text-slate-950 font-semibold text-sm sm:text-[15px] cursor-pointer whitespace-nowrap"
                      >
                        <ClipboardCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>Start Mock Tests ({TOTAL_MOCK_TESTS} Sets)</span>
                        <ArrowRight
                          className="h-4 w-4 shrink-0 transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </button>

                      <button
                        type="button"
                        onClick={() => openBooksView('books')}
                        className="premium-btn-secondary inline-flex items-center justify-center min-h-[48px] px-5.5 py-2.5 rounded-xl text-slate-900 dark:text-slate-100 font-semibold text-sm sm:text-[15px] cursor-pointer whitespace-nowrap"
                      >
                        Browse PDF Books
                      </button>
                    </div>
                  </div>

                  {/* Right Column: Clean Elevated Study Overview Panel */}
                  <div className="lg:col-span-5 min-w-0">
                    <div className="premium-card rounded-2xl p-5 sm:p-6">
                      {/* Top Primary Counts */}
                      <div className="grid grid-cols-3 divide-x divide-slate-900/[0.07] dark:divide-white/[0.08]">
                        <div className="pr-3">
                          <div className="font-display text-2xl sm:text-[28px] font-bold tracking-[-0.03em] text-slate-950 dark:text-white tabular-nums leading-none">
                            {STUDY_BOOKS.length}
                          </div>
                          <div className="mt-1.5 text-xs sm:text-[13px] font-medium text-slate-600 dark:text-slate-400">
                            PDF Books
                          </div>
                        </div>

                        <div className="px-3">
                          <div className="font-display text-2xl sm:text-[28px] font-bold tracking-[-0.03em] text-[#1E3A5F] dark:text-sky-300 tabular-nums leading-none">
                            {TOTAL_QUESTIONS.toLocaleString('en-US')}
                          </div>
                          <div className="mt-1.5 text-xs sm:text-[13px] font-medium text-slate-600 dark:text-slate-400">
                            Questions
                          </div>
                        </div>

                        <div className="pl-3">
                          <div className="font-display text-2xl sm:text-[28px] font-bold tracking-[-0.03em] text-slate-950 dark:text-white tabular-nums leading-none">
                            {TOTAL_MOCK_TESTS}
                          </div>
                          <div className="mt-1.5 text-xs sm:text-[13px] font-medium text-slate-600 dark:text-slate-400">
                            Mock Tests
                          </div>
                        </div>
                      </div>

                      {/* Objective / Short / Long Breakdown */}
                      <div className="mt-5 pt-4 border-t border-slate-900/[0.06] dark:border-white/[0.07] grid grid-cols-3 gap-3 tabular-nums">
                        <div>
                          <div className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
                            {TOTAL_OBJECTIVE.toLocaleString('en-US')}
                          </div>
                          <div className="text-xs font-medium text-slate-600 dark:text-slate-400">
                            Objective
                          </div>
                        </div>

                        <div>
                          <div className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
                            {TOTAL_SHORT.toLocaleString('en-US')}
                          </div>
                          <div className="text-xs font-medium text-slate-600 dark:text-slate-400">
                            Short
                          </div>
                        </div>

                        <div>
                          <div className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
                            {TOTAL_LONG.toLocaleString('en-US')}
                          </div>
                          <div className="text-xs font-medium text-slate-600 dark:text-slate-400">
                            Long
                          </div>
                        </div>
                      </div>

                      {/* Live Study Progress Bar */}
                      <div className="mt-4 pt-4 border-t border-slate-900/[0.06] dark:border-white/[0.07]">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300 tabular-nums">
                          <span>
                            Mock Progress: {studyProgress.completedTests}/{TOTAL_MOCK_TESTS} Tests
                          </span>
                          <span className="text-[#1E3A5F] dark:text-sky-300">
                            {studyProgress.bestPercentage !== null
                              ? `Best ${studyProgress.bestPercentage}%`
                              : studyProgress.pausedTests > 0
                              ? `${studyProgress.pausedTests} Paused`
                              : `${studyProgress.completionPct}%`}
                          </span>
                        </div>
                        <div
                          className="mt-2 h-2 w-full rounded-full bg-slate-900/[0.07] dark:bg-white/[0.08] overflow-hidden"
                          role="progressbar"
                          aria-label="Mock test series progress"
                          aria-valuenow={studyProgress.completedTests}
                          aria-valuemin={0}
                          aria-valuemax={TOTAL_MOCK_TESTS}
                        >
                          <div
                            className="h-full rounded-full bg-[#1E3A5F] dark:bg-sky-400 transition-[width] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
                            style={{ width: `${studyProgress.completionPct}%` }}
                          />
                        </div>
                        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-slate-600 dark:text-slate-400 tabular-nums">
                          <span>{QUESTIONS_PER_MOCK} MCQs · 2 Hours · 4 Options</span>
                          {downloadedIds.length > 0 && (
                            <span className="inline-flex items-center gap-1 font-semibold text-emerald-800 dark:text-emerald-300">
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              {downloadedIds.length}/{STUDY_BOOKS.length} PDFs Saved
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* PDF Books Collection Section */}
            <section
              id="books"
              tabIndex={-1}
              className="scroll-mt-[calc(4.25rem+env(safe-area-inset-top))] sm:scroll-mt-[calc(4.75rem+env(safe-area-inset-top))] max-w-6xl mx-auto px-4 sm:px-6 py-9 sm:py-13 focus:outline-none"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-slate-950 dark:text-slate-50 tracking-[-0.025em]">
                    PDF Books
                  </h2>
                  {trimmedQuery && (
                    <p className="mt-1 text-base text-slate-700 dark:text-slate-300">
                      Showing {filteredBooks.length} of {STUDY_BOOKS.length} books for “
                      {trimmedQuery}”
                    </p>
                  )}
                </div>

                {/* Topic Search Bar */}
                <div className="relative w-full sm:w-76">
                  <Search
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 dark:text-slate-400"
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
                    placeholder="Search books or topics..."
                    aria-label="Search books or topics"
                    className="w-full min-h-[46px] pl-10 pr-11 py-2 rounded-xl bg-white dark:bg-[#10192B] ring-1 ring-slate-900/[0.09] dark:ring-white/[0.1] shadow-[0_1px_2px_rgba(15,23,42,0.03)] text-base text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:ring-2 focus:ring-[#1E3A5F]/40 dark:focus:ring-sky-400/45 transition-[box-shadow,background-color] duration-200 [&::-webkit-search-cancel-button]:hidden"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => handleSearchChange('')}
                      className="absolute right-0.5 top-1/2 -translate-y-1/2 inline-flex items-center justify-center h-11 w-11 text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white cursor-pointer rounded-lg transition-colors"
                      aria-label="Clear search"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>

              {/* Smooth Segmented Book Filter Tabs */}
              <div
                role="group"
                aria-label="Filter by book"
                className="segmented-tray mb-6 sm:mb-7 grid grid-cols-4 sm:inline-flex items-center gap-1 p-1 rounded-xl"
              >
                <button
                  type="button"
                  onClick={() => {
                    setSelectedBookId('all');
                    if (searchQuery) setSearchQuery('');
                  }}
                  aria-pressed={selectedBookId === 'all'}
                  className={`min-h-[44px] sm:min-h-[38px] min-w-0 px-2 sm:px-4 rounded-[9px] text-xs sm:text-sm font-semibold whitespace-nowrap truncate transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] cursor-pointer ${
                    selectedBookId === 'all'
                      ? 'segmented-tab-active text-slate-950 dark:text-slate-950'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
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
                      className={`min-h-[44px] sm:min-h-[38px] min-w-0 px-2 sm:px-4 rounded-[9px] text-xs sm:text-sm font-semibold whitespace-nowrap truncate transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] cursor-pointer ${
                        isSelected
                          ? 'segmented-tab-active text-slate-950 dark:text-slate-950'
                          : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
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
                    className={`animate-view-enter mb-6 flex items-center justify-between gap-2 rounded-xl border pl-4 pr-1.5 py-1.5 text-sm sm:text-base font-medium shadow-xs ${
                      statusNotice.type === 'success'
                        ? 'bg-emerald-50/95 border-emerald-200/90 text-emerald-950 dark:bg-emerald-950/60 dark:border-emerald-800/80 dark:text-emerald-100'
                        : 'bg-red-50/95 border-red-200/90 text-red-950 dark:bg-red-950/60 dark:border-red-800/80 dark:text-red-100'
                    }`}
                  >
                    <div className="flex items-start sm:items-center gap-2.5 min-w-0 py-1.5">
                      {statusNotice.type === 'success' ? (
                        <Check
                          className="mt-0.5 sm:mt-0 h-4 w-4 text-emerald-800 dark:text-emerald-300 shrink-0"
                          aria-hidden="true"
                        />
                      ) : (
                        <AlertCircle
                          className="mt-0.5 sm:mt-0 h-4 w-4 text-red-800 dark:text-red-300 shrink-0"
                          aria-hidden="true"
                        />
                      )}
                      <span className="leading-snug min-w-0 [overflow-wrap:anywhere]">
                        {statusNotice.message}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setStatusNotice(null)}
                      className="inline-flex items-center justify-center h-11 w-11 cursor-pointer shrink-0 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                      aria-label="Dismiss notification"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>

              {filteredBooks.length === 0 ? (
                <div className="premium-card rounded-2xl p-8 sm:p-10 text-center">
                  <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
                    No matching chapter found for “{trimmedQuery}”
                  </p>
                  <p className="mt-1.5 text-base text-slate-600 dark:text-slate-300">
                    Try searching for Book 2, Armed Forces, Map Reading, Leadership, Cyber, or
                    Disaster.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedBookId('all');
                    }}
                    className="premium-btn-secondary mt-5 inline-flex items-center min-h-[44px] px-4.5 py-2 rounded-xl text-sm font-semibold text-slate-800 dark:text-slate-100 cursor-pointer"
                  >
                    Show all 3 PDFs
                  </button>
                </div>
              ) : (
                <div
                  className={`grid grid-cols-1 gap-5 sm:gap-6 ${
                    filteredBooks.length === 1 ? 'max-w-xl' : 'md:grid-cols-2 lg:grid-cols-3'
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
          </div>
        )}
      </main>

      {/* Professional Multi-Column Site Footer */}
      <SiteFooter
        onNavigateHome={() => openBooksView()}
        onSelectBook={handleFooterSelectBook}
        onOpenMockHub={openMockHub}
      />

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
