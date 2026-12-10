import { ArrowUp, BookMarked } from 'lucide-react';
import {
  DURATION_MINUTES,
  QUESTIONS_PER_MOCK,
  TOTAL_MOCK_QUESTIONS,
  TOTAL_MOCK_TESTS,
} from '../data/mockTests';
import {
  STUDY_BOOKS,
  TOTAL_CHAPTERS,
  TOTAL_PAGES,
  TOTAL_QUESTIONS,
  TOTAL_UNITS,
} from '../data/pdfs';

interface SiteFooterProps {
  onNavigateHome: () => void;
  onSelectBook: (bookId: string) => void;
  onOpenMockHub: () => void;
}

const BOOK_FOOTER_LABELS: Record<number, string> = {
  2: 'Book 2 — Specialized Subjects',
  4: 'Book 4 — Common & Life Skills',
  6: 'Book 6 — Nation & Civic Readiness',
};

export function SiteFooter({
  onNavigateHome,
  onSelectBook,
  onOpenMockHub,
}: SiteFooterProps) {
  const currentYear = new Date().getFullYear();

  const handleScrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer
      aria-label="Site footer"
      className="bg-white dark:bg-[#0B1222] border-t border-slate-900/[0.07] dark:border-white/[0.08] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)]"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Clean Non-Redundant 3-Column Footer Grid */}
        <div className="py-11 sm:py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 sm:gap-10">
          {/* Column 1: Brand & Archive Facts */}
          <div className="sm:col-span-2 lg:col-span-5 min-w-0">
            <button
              type="button"
              onClick={onNavigateHome}
              className="group inline-flex items-center gap-2.5 min-h-[40px] font-display text-slate-950 dark:text-white font-bold text-[17px] tracking-[-0.028em] rounded-lg cursor-pointer"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-gradient-to-b from-[#254A78] to-[#152D4D] dark:from-sky-300 dark:to-sky-400 text-white dark:text-slate-950 shadow-[0_1px_2px_rgba(15,23,42,0.2),inset_0_1px_0_rgba(255,255,255,0.22)] transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]">
                <BookMarked className="h-4 w-4" aria-hidden="true" />
              </span>
              <span>Study Material</span>
            </button>

            <p className="mt-3 text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-md">
              एनसीसी (एसडी/एसडब्ल्यू) हिंदी प्रश्न-उत्तर पुस्तकें और ऑनलाइन अभ्यास परीक्षा पोर्टल।
            </p>

            <div className="mt-4 pt-3.5 border-t border-slate-900/[0.06] dark:border-white/[0.07] text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-400 tabular-nums leading-relaxed">
              <span>{TOTAL_UNITS} Units</span>
              <span className="mx-1.5 text-slate-400 dark:text-slate-600" aria-hidden="true">
                ·
              </span>
              <span>{TOTAL_CHAPTERS} Chapters</span>
              <span className="mx-1.5 text-slate-400 dark:text-slate-600" aria-hidden="true">
                ·
              </span>
              <span>{TOTAL_QUESTIONS.toLocaleString('en-US')} Q&amp;A</span>
              <span className="mx-1.5 text-slate-400 dark:text-slate-600" aria-hidden="true">
                ·
              </span>
              <span>{TOTAL_PAGES} Pages</span>
            </div>
          </div>

          {/* Column 2: PDF Books */}
          <div className="lg:col-span-4 min-w-0">
            <h2 className="font-display text-sm font-semibold text-slate-950 dark:text-slate-100 tracking-[-0.01em]">
              PDF Books
            </h2>
            <ul className="mt-3.5 space-y-2 text-sm">
              {STUDY_BOOKS.map((book) => (
                <li key={book.id}>
                  <button
                    type="button"
                    onClick={() => onSelectBook(book.id)}
                    className="inline-flex items-center min-h-[40px] sm:min-h-[32px] text-left font-medium text-slate-600 hover:text-[#1E3A5F] dark:text-slate-300 dark:hover:text-sky-300 transition-colors duration-150 cursor-pointer"
                  >
                    {BOOK_FOOTER_LABELS[book.bookNumber] ?? `Book ${book.bookNumber}`}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Mock Tests */}
          <div className="lg:col-span-3 min-w-0">
            <h2 className="font-display text-sm font-semibold text-slate-950 dark:text-slate-100 tracking-[-0.01em]">
              Mock Tests
            </h2>
            <ul className="mt-3.5 space-y-2 text-sm">
              <li>
                <button
                  type="button"
                  onClick={onOpenMockHub}
                  className="inline-flex items-center min-h-[40px] sm:min-h-[32px] text-left font-medium text-slate-600 hover:text-[#1E3A5F] dark:text-slate-300 dark:hover:text-sky-300 transition-colors duration-150 cursor-pointer"
                >
                  All {TOTAL_MOCK_TESTS} Mock Test Sets
                </button>
              </li>
            </ul>

            <div className="mt-3.5 pt-3 border-t border-slate-900/[0.06] dark:border-white/[0.07] space-y-1 text-xs sm:text-[13px] text-slate-600 dark:text-slate-400 tabular-nums">
              <div>
                {QUESTIONS_PER_MOCK} MCQs · {DURATION_MINUTES / 60} Hours · 4 Options
              </div>
              <div>
                {TOTAL_MOCK_QUESTIONS.toLocaleString('en-US')} Total MCQs · Instant Answer Key
              </div>
            </div>
          </div>
        </div>

        {/* Minimal Bottom Bar */}
        <div className="py-4 border-t border-slate-900/[0.06] dark:border-white/[0.07] flex items-center justify-between gap-4 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
          <span className="font-medium text-slate-700 dark:text-slate-300">
            © {currentYear} Study Material
          </span>

          <button
            type="button"
            onClick={handleScrollToTop}
            className="group inline-flex items-center gap-1.5 min-h-[40px] px-3 -mr-3 sm:mr-0 rounded-xl text-xs sm:text-sm font-medium text-slate-700 hover:text-[#1E3A5F] hover:bg-slate-900/[0.045] dark:text-slate-300 dark:hover:text-sky-300 dark:hover:bg-white/[0.06] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Back to top</span>
            <ArrowUp
              className="h-3.5 w-3.5 shrink-0 transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </button>
        </div>
      </div>
    </footer>
  );
}
