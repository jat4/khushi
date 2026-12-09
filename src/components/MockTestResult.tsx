import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  MinusCircle,
  RotateCcw,
  Trophy,
  XCircle,
} from 'lucide-react';
import {
  BOOK_SHORT_NAMES,
  formatDurationClock,
  MockQuestion,
  MockTestMeta,
  MockTestResultRecord,
  OPTION_LABELS,
} from '../data/mockTests';

interface MockTestResultProps {
  test: MockTestMeta;
  questions: MockQuestion[];
  result: MockTestResultRecord;
  onRetake: () => void;
  onBackToList: () => void;
}

type StatusFilter = 'all' | 'incorrect' | 'correct' | 'unattempted';
type BookFilter = 'all' | 2 | 4 | 6;

const ITEMS_PER_PAGE = 25;

export function MockTestResult({
  test,
  questions,
  result,
  onRetake,
  onBackToList,
}: MockTestResultProps) {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [bookFilter, setBookFilter] = useState<BookFilter>('all');
  const [page, setPage] = useState(1);

  const attempted = result.correct + result.incorrect;
  const accuracy = attempted > 0 ? Math.round((result.correct / attempted) * 100) : 0;

  const bookStats = useMemo(() => {
    const map: Record<2 | 4 | 6, { total: number; correct: number; attempted: number }> = {
      2: { total: 0, correct: 0, attempted: 0 },
      4: { total: 0, correct: 0, attempted: 0 },
      6: { total: 0, correct: 0, attempted: 0 },
    };
    questions.forEach((q, idx) => {
      const entry = map[q.book];
      entry.total += 1;
      const sel = result.answers[idx];
      if (sel !== undefined) {
        entry.attempted += 1;
        if (sel === q.correctIndex) entry.correct += 1;
      }
    });
    return map;
  }, [questions, result.answers]);

  const filteredItems = useMemo(() => {
    return questions
      .map((q, idx) => {
        const selected = result.answers[idx];
        const status: 'correct' | 'incorrect' | 'unattempted' =
          selected === undefined
            ? 'unattempted'
            : selected === q.correctIndex
            ? 'correct'
            : 'incorrect';
        return { q, idx, selected, status };
      })
      .filter((item) => {
        if (statusFilter !== 'all' && item.status !== statusFilter) return false;
        if (bookFilter !== 'all' && item.q.book !== bookFilter) return false;
        return true;
      });
  }, [questions, result.answers, statusFilter, bookFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / ITEMS_PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const visibleItems = filteredItems.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE
  );

  const handleFilterChange = (nextStatus: StatusFilter) => {
    setStatusFilter(nextStatus);
    setPage(1);
  };

  const handleBookFilterChange = (nextBook: BookFilter) => {
    setBookFilter(nextBook);
    setPage(1);
  };

  const scrollToReviewTop = () => {
    const heading = document.getElementById('answer-review-section');
    if (heading) {
      heading.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-3 sm:px-6 py-4 sm:py-9 overflow-x-clip">
      {/* Top Action Row */}
      <div className="grid grid-cols-2 sm:flex sm:items-center sm:justify-between gap-2.5 sm:gap-3 mb-4 sm:mb-6">
        <button
          type="button"
          onClick={onBackToList}
          className="inline-flex items-center justify-center gap-1.5 sm:gap-2 min-h-[44px] min-w-0 px-3 sm:px-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111B2E] text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="truncate">All Mock Tests</span>
        </button>

        <button
          type="button"
          onClick={onRetake}
          className="inline-flex items-center justify-center gap-1.5 sm:gap-2 min-h-[44px] min-w-0 px-3 sm:px-4 rounded-xl bg-[#1E3A5F] hover:bg-[#162C49] dark:bg-sky-400 dark:hover:bg-sky-300 text-white dark:text-slate-950 text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
        >
          <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="sm:hidden truncate">Retake Test</span>
          <span className="hidden sm:inline truncate">Retake {test.title}</span>
        </button>
      </div>

      {/* Scorecard Summary */}
      <section className="w-full max-w-full overflow-hidden bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-7 shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:shadow-none">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-6 pb-5 sm:pb-6 border-b border-slate-200/80 dark:border-slate-800">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm font-semibold text-[#1E3A5F] dark:text-sky-300">
              <span>{test.title}</span>
              <span aria-hidden="true">·</span>
              <span>Exam Scorecard</span>
            </div>
            <h1 className="mt-1.5 text-xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-50 tracking-tight leading-snug text-balance [overflow-wrap:anywhere]">
              {test.hindiSubtitle}
            </h1>
            <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300 tabular-nums">
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <Clock className="h-4 w-4 shrink-0 text-[#1E3A5F] dark:text-sky-300" aria-hidden="true" />
                <span>Time: {formatDurationClock(result.timeTakenSeconds)}</span>
              </span>
              <span aria-hidden="true" className="text-slate-400 dark:text-slate-600">
                ·
              </span>
              <span className="whitespace-nowrap">
                Attempted: {attempted}/{result.total}
              </span>
              <span aria-hidden="true" className="text-slate-400 dark:text-slate-600">
                ·
              </span>
              <span className="whitespace-nowrap">Accuracy: {accuracy}%</span>
            </div>
          </div>

          {/* Primary Score Highlight Block */}
          <div className="w-full md:w-auto md:min-w-[240px] shrink-0 rounded-xl bg-[#F8FAFC] dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800 p-3.5 sm:px-5 sm:py-4">
            <div className="flex items-center justify-between md:justify-start gap-3.5">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-xl bg-[#1E3A5F] dark:bg-sky-400 text-white dark:text-slate-950 shrink-0">
                  <Trophy className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Final Score
                  </div>
                  <div className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-50 leading-tight tracking-tight tabular-nums whitespace-nowrap">
                    {result.correct}
                    <span className="text-base sm:text-lg font-bold text-slate-500 dark:text-slate-400">
                      /{result.total}
                    </span>
                  </div>
                </div>
              </div>

              <div className="md:ml-auto md:pl-3 md:border-l md:border-slate-200 dark:md:border-slate-800 text-right shrink-0">
                <div className="font-display text-xl sm:text-2xl font-extrabold text-[#1E3A5F] dark:text-sky-300 leading-tight tracking-tight tabular-nums">
                  {result.percentage}%
                </div>
                <div className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  Score
                </div>
              </div>
            </div>

            <div
              className="mt-3 h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden"
              role="progressbar"
              aria-label="Overall exam score percentage"
              aria-valuenow={result.percentage}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="h-full rounded-full bg-[#1E3A5F] dark:bg-sky-400 transition-[width] duration-300"
                style={{ width: `${Math.min(100, Math.max(0, result.percentage))}%` }}
              />
            </div>
          </div>
        </div>

        {/* 3 Stat Blocks — Zero Overflow on 320px+ Mobile */}
        <div className="mt-4 sm:mt-6 grid grid-cols-3 gap-2 sm:gap-4">
          <div className="min-w-0 rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/75 dark:bg-emerald-950/35 p-2.5 sm:p-4">
            <div className="text-xs sm:text-sm font-semibold text-emerald-950 dark:text-emerald-200 truncate">
              Correct
            </div>
            <div className="mt-1 sm:mt-1.5 flex items-center justify-between gap-1">
              <span className="font-display text-xl sm:text-3xl font-extrabold text-emerald-950 dark:text-emerald-100 leading-none tracking-tight tabular-nums">
                {result.correct}
              </span>
              <CheckCircle2
                className="h-4 w-4 sm:h-5 sm:w-5 shrink-0 text-emerald-700 dark:text-emerald-300"
                aria-hidden="true"
              />
            </div>
          </div>

          <div className="min-w-0 rounded-xl border border-red-200 dark:border-red-800/70 bg-red-50/75 dark:bg-red-950/35 p-2.5 sm:p-4">
            <div className="text-xs sm:text-sm font-semibold text-red-950 dark:text-red-200 truncate">
              Incorrect
            </div>
            <div className="mt-1 sm:mt-1.5 flex items-center justify-between gap-1">
              <span className="font-display text-xl sm:text-3xl font-extrabold text-red-950 dark:text-red-100 leading-none tracking-tight tabular-nums">
                {result.incorrect}
              </span>
              <XCircle
                className="h-4 w-4 sm:h-5 sm:w-5 shrink-0 text-red-700 dark:text-red-300"
                aria-hidden="true"
              />
            </div>
          </div>

          <div className="min-w-0 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] p-2.5 sm:p-4">
            <div className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 truncate">
              Skipped
            </div>
            <div className="mt-1 sm:mt-1.5 flex items-center justify-between gap-1">
              <span className="font-display text-xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100 leading-none tracking-tight tabular-nums">
                {result.unattempted}
              </span>
              <MinusCircle
                className="h-4 w-4 sm:h-5 sm:w-5 shrink-0 text-slate-600 dark:text-slate-400"
                aria-hidden="true"
              />
            </div>
          </div>
        </div>

        {/* Book-Wise Breakdown */}
        <div className="mt-5 sm:mt-6 pt-5 sm:pt-6 border-t border-slate-200/80 dark:border-slate-800">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-3">
            Book-Wise Performance
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4">
            {([2, 4, 6] as const).map((bnum) => {
              const st = bookStats[bnum];
              const pct = st.total > 0 ? Math.round((st.correct / st.total) * 100) : 0;
              return (
                <div
                  key={bnum}
                  className="min-w-0 rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#0B1220] p-3.5 sm:p-4"
                >
                  <div className="flex items-center justify-between gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                    <span className="min-w-0 truncate">{BOOK_SHORT_NAMES[bnum]}</span>
                    <span className="shrink-0 font-display font-bold tabular-nums text-[#1E3A5F] dark:text-sky-300">
                      {st.correct}/{st.total}
                    </span>
                  </div>
                  <div
                    aria-hidden="true"
                    className="mt-2.5 h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden"
                  >
                    <div
                      className="h-full rounded-full bg-[#1E3A5F] dark:bg-sky-400"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-2 text-xs font-medium text-slate-600 dark:text-slate-300 tabular-nums">
                    <span>{pct}% score</span>
                    <span className="shrink-0">{st.attempted} attempted</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Answer Key & Question-by-Question Review */}
      <section
        id="answer-review-section"
        className="scroll-mt-[calc(4rem+env(safe-area-inset-top))] sm:scroll-mt-[calc(4.5rem+env(safe-area-inset-top))] mt-6 sm:mt-8 w-full max-w-full"
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3.5 sm:gap-4 mb-4 sm:mb-5">
          <div className="min-w-0">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">
              Answer Key &amp; Review
            </h2>
            <p className="mt-1 text-base text-slate-700 dark:text-slate-300 tabular-nums">
              Showing {filteredItems.length} of {questions.length} questions.
            </p>
          </div>

          <div className="w-full lg:w-auto flex flex-col sm:flex-row sm:flex-wrap gap-2 min-w-0">
            {/* Status Filter — 2x2 on narrow phones for zero overflow, single row on sm+ */}
            <div
              role="group"
              aria-label="Filter answers by status"
              className="w-full sm:w-auto grid grid-cols-2 sm:inline-flex gap-1 p-1 rounded-xl bg-slate-200/75 dark:bg-[#111B2E] border border-slate-200 dark:border-slate-800"
            >
              {(
                [
                  { id: 'all', label: `All (${questions.length})` },
                  { id: 'incorrect', label: `Wrong (${result.incorrect})` },
                  { id: 'correct', label: `Right (${result.correct})` },
                  { id: 'unattempted', label: `Skipped (${result.unattempted})` },
                ] as const
              ).map((tab) => {
                const active = statusFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleFilterChange(tab.id)}
                    aria-pressed={active}
                    className={`min-h-[40px] min-w-0 px-2.5 sm:px-3 rounded-lg text-xs font-semibold whitespace-nowrap truncate cursor-pointer transition-colors tabular-nums ${
                      active
                        ? 'bg-white dark:bg-sky-400 text-slate-900 dark:text-slate-950 shadow-xs'
                        : 'text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Book Filter */}
            <div
              role="group"
              aria-label="Filter answers by book"
              className="w-full sm:w-auto grid grid-cols-4 sm:inline-flex gap-1 p-1 rounded-xl bg-slate-200/75 dark:bg-[#111B2E] border border-slate-200 dark:border-slate-800"
            >
              {(
                [
                  { id: 'all', shortLabel: 'All', fullLabel: 'All Books' },
                  { id: 2, shortLabel: 'Book 2', fullLabel: 'Book 2' },
                  { id: 4, shortLabel: 'Book 4', fullLabel: 'Book 4' },
                  { id: 6, shortLabel: 'Book 6', fullLabel: 'Book 6' },
                ] as const
              ).map((tab) => {
                const active = bookFilter === tab.id;
                return (
                  <button
                    key={String(tab.id)}
                    type="button"
                    onClick={() => handleBookFilterChange(tab.id)}
                    aria-pressed={active}
                    className={`min-h-[40px] min-w-0 px-2 sm:px-3 rounded-lg text-xs font-semibold whitespace-nowrap truncate cursor-pointer transition-colors ${
                      active
                        ? 'bg-white dark:bg-sky-400 text-slate-900 dark:text-slate-950 shadow-xs'
                        : 'text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                    }`}
                  >
                    <span className="sm:hidden">{tab.shortLabel}</span>
                    <span className="hidden sm:inline">{tab.fullLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {visibleItems.length === 0 ? (
          <div className="bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 text-center">
            <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
              No questions match this filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setStatusFilter('all');
                setBookFilter('all');
                setPage(1);
              }}
              className="mt-4 inline-flex items-center justify-center min-h-[44px] px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="pt-4 sm:pt-5 border-t border-slate-200 dark:border-slate-800 divide-y divide-slate-300/90 dark:divide-slate-700/80">
            {visibleItems.map(({ q, idx, selected, status }) => (
              <div key={q.id} className="py-5 first:pt-0 last:pb-0 sm:py-6">
                <article className="w-full max-w-full overflow-hidden bg-white dark:bg-[#111B2E] border border-slate-300 dark:border-slate-700 rounded-2xl">
                  {/* Compact Question Review Header Strip */}
                  <div className="flex items-center justify-between gap-2 px-3.5 sm:px-5 py-2.5 bg-slate-100/90 dark:bg-[#162238] border-b border-slate-300/80 dark:border-slate-700 text-xs">
                    <div className="flex items-center gap-1.5 min-w-0 font-semibold text-slate-700 dark:text-slate-300 tabular-nums">
                      <span className="shrink-0 font-bold text-[#1E3A5F] dark:text-sky-300">
                        Q{idx + 1}
                      </span>
                      <span aria-hidden="true" className="text-slate-400 dark:text-slate-500 shrink-0">
                        ·
                      </span>
                      <span className="sm:hidden truncate">Book {q.book}</span>
                      <span className="hidden sm:inline truncate">{BOOK_SHORT_NAMES[q.book]}</span>
                    </div>

                    {status === 'correct' && (
                      <span className="inline-flex items-center gap-1 shrink-0 font-semibold text-emerald-800 dark:text-emerald-300">
                        <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>Correct</span>
                      </span>
                    )}
                    {status === 'incorrect' && (
                      <span className="inline-flex items-center gap-1 shrink-0 font-semibold text-red-800 dark:text-red-300">
                        <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>Incorrect</span>
                      </span>
                    )}
                    {status === 'unattempted' && (
                      <span className="inline-flex items-center gap-1 shrink-0 font-semibold text-slate-700 dark:text-slate-300">
                        <MinusCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>Skipped</span>
                      </span>
                    )}
                  </div>

                  {/* Review Card Body */}
                  <div className="p-3.5 sm:p-5">
                    <div className="text-xs font-medium text-slate-600 dark:text-slate-300 truncate sm:whitespace-normal">
                      {q.unit}
                    </div>

                    <h3 className="mt-1.5 text-base sm:text-lg font-bold text-slate-900 dark:text-slate-50 leading-relaxed min-w-0 [overflow-wrap:anywhere]">
                      {q.question}
                    </h3>

                    <div className="mt-3.5 pt-3.5 border-t border-slate-100 dark:border-slate-800/80 grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-2.5">
                      {q.options.map((opt, oi) => {
                        const isCorrectOpt = oi === q.correctIndex;
                        const isUserWrong = selected === oi && oi !== q.correctIndex;

                        let boxClass =
                          'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1220] text-slate-800 dark:text-slate-200';
                        if (isCorrectOpt) {
                          boxClass =
                            'border-emerald-600 dark:border-emerald-400 bg-emerald-50 dark:bg-emerald-950/45 text-emerald-950 dark:text-emerald-100 font-semibold';
                        } else if (isUserWrong) {
                          boxClass =
                            'border-red-600 dark:border-red-400 bg-red-50 dark:bg-red-950/45 text-red-950 dark:text-red-100 font-semibold';
                        }

                        return (
                          <div
                            key={oi}
                            className={`min-w-0 overflow-hidden rounded-xl border px-3 sm:px-3.5 py-2.5 text-sm sm:text-base flex items-start justify-between gap-2 ${boxClass}`}
                          >
                            <span className="min-w-0 flex-1 leading-snug [overflow-wrap:anywhere]">
                              <span className="font-bold mr-1.5">({OPTION_LABELS[oi]})</span>
                              {opt}
                            </span>
                            {isCorrectOpt && (
                              <span className="inline-flex items-center gap-1 text-xs font-semibold shrink-0 mt-0.5 whitespace-nowrap">
                                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                                <span>Answer</span>
                              </span>
                            )}
                            {isUserWrong && (
                              <span className="inline-flex items-center gap-1 text-xs font-semibold shrink-0 mt-0.5 whitespace-nowrap">
                                <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                                <span>Yours</span>
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {q.explanation && (
                      <p className="mt-3.5 pt-3 border-t border-slate-200/80 dark:border-slate-800 text-base text-slate-700 dark:text-slate-300 leading-relaxed [overflow-wrap:anywhere]">
                        <span className="font-semibold text-slate-900 dark:text-slate-100">
                          नोट:{' '}
                        </span>
                        {q.explanation}
                      </p>
                    )}
                  </div>
                </article>
              </div>
            ))}
          </div>
        )}

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="mt-5 sm:mt-6 flex items-center justify-between gap-2 sm:gap-3">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => {
                setPage((p) => Math.max(1, p - 1));
                scrollToReviewTop();
              }}
              className="inline-flex items-center justify-center gap-1 sm:gap-1.5 min-h-[44px] px-3 sm:px-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111B2E] text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-45 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="min-[400px]:hidden">Prev</span>
              <span className="hidden min-[400px]:inline">Previous</span>
            </button>

            <span className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300 tabular-nums whitespace-nowrap">
              <span className="min-[400px]:hidden">
                {safePage} / {totalPages}
              </span>
              <span className="hidden min-[400px]:inline">
                Page {safePage} of {totalPages}
              </span>
            </span>

            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => {
                setPage((p) => Math.min(totalPages, p + 1));
                scrollToReviewTop();
              }}
              className="inline-flex items-center justify-center gap-1 sm:gap-1.5 min-h-[44px] px-3 sm:px-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111B2E] text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-45 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Next</span>
              <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
