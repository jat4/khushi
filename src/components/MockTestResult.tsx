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

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-7 sm:py-11">
      {/* Top Action Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <button
          type="button"
          onClick={onBackToList}
          className="inline-flex items-center gap-2 min-h-[44px] px-3.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111B2E] text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>All Mock Tests</span>
        </button>

        <button
          type="button"
          onClick={onRetake}
          className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-lg bg-[#1E3A5F] hover:bg-[#162C49] dark:bg-sky-400 dark:hover:bg-sky-300 text-white dark:text-slate-950 text-sm font-semibold cursor-pointer"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>Retake {test.title}</span>
        </button>
      </div>

      {/* Scorecard Summary */}
      <section className="bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 pb-6 border-b border-slate-100 dark:border-slate-800">
          <div>
            <div className="font-mono text-sm font-semibold uppercase tracking-wider text-[#1E3A5F] dark:text-sky-300">
              {test.title} · Exam Scorecard
            </div>
            <h1 className="mt-1.5 text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-50 tracking-tight">
              {test.hindiSubtitle}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-700 dark:text-slate-300 font-mono tabular-nums">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-[#1E3A5F] dark:text-sky-300" aria-hidden="true" />
                Time Taken: {formatDurationClock(result.timeTakenSeconds)}
              </span>
              <span aria-hidden="true">·</span>
              <span>Accuracy: {accuracy}%</span>
            </div>
          </div>

          <div className="flex items-center gap-4 bg-[#F8FAFC] dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800 rounded-xl px-5 py-4 self-start md:self-auto">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#1E3A5F] dark:bg-sky-400 text-white dark:text-slate-950 shrink-0">
              <Trophy className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <div className="font-mono text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-50 tabular-nums">
                {result.correct} / {result.total}
              </div>
              <div className="text-sm font-semibold text-[#1E3A5F] dark:text-sky-300 font-mono tabular-nums">
                {result.percentage}% Score
              </div>
            </div>
          </div>
        </div>

        {/* 3 Stat Blocks */}
        <div className="mt-6 grid grid-cols-3 gap-3 sm:gap-5">
          <div className="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/70 dark:bg-emerald-950/30 p-3.5 sm:p-4">
            <div className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-emerald-950 dark:text-emerald-200">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Correct</span>
            </div>
            <div className="mt-1.5 font-mono text-2xl sm:text-3xl font-extrabold text-emerald-950 dark:text-emerald-100 tabular-nums">
              {result.correct}
            </div>
          </div>

          <div className="rounded-xl border border-red-200 dark:border-red-800/70 bg-red-50/70 dark:bg-red-950/30 p-3.5 sm:p-4">
            <div className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-red-950 dark:text-red-200">
              <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Incorrect</span>
            </div>
            <div className="mt-1.5 font-mono text-2xl sm:text-3xl font-extrabold text-red-950 dark:text-red-100 tabular-nums">
              {result.incorrect}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] p-3.5 sm:p-4">
            <div className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200">
              <MinusCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Skipped</span>
            </div>
            <div className="mt-1.5 font-mono text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100 tabular-nums">
              {result.unattempted}
            </div>
          </div>
        </div>

        {/* Book-Wise Breakdown */}
        <div className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-800">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-3.5">
            Book-Wise Performance
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {([2, 4, 6] as const).map((bnum) => {
              const st = bookStats[bnum];
              const pct = st.total > 0 ? Math.round((st.correct / st.total) * 100) : 0;
              return (
                <div
                  key={bnum}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#0B1220] p-4"
                >
                  <div className="flex items-center justify-between text-sm font-semibold text-slate-900 dark:text-slate-100">
                    <span>{BOOK_SHORT_NAMES[bnum]}</span>
                    <span className="font-mono tabular-nums text-[#1E3A5F] dark:text-sky-300">
                      {st.correct}/{st.total}
                    </span>
                  </div>
                  <div className="mt-2.5 h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#1E3A5F] dark:bg-sky-400"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="mt-1.5 text-xs font-mono text-slate-700 dark:text-slate-300 tabular-nums">
                    {pct}% score · {st.attempted} attempted
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Answer Key & Question-by-Question Review */}
      <section className="mt-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-5">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">
              Answer Key &amp; Review
            </h2>
            <p className="mt-1 text-base text-slate-700 dark:text-slate-300">
              Showing {filteredItems.length} of {questions.length} questions.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            {/* Status Filter */}
            <div
              role="group"
              aria-label="Filter answers by status"
              className="grid grid-cols-4 sm:inline-flex gap-1 p-1 rounded-xl bg-slate-200/75 dark:bg-[#111B2E] border border-slate-200 dark:border-slate-800"
            >
              {(
                [
                  { id: 'all', label: `All (${questions.length})` },
                  { id: 'incorrect', label: `Wrong (${result.incorrect})` },
                  { id: 'correct', label: `Right (${result.correct})` },
                  { id: 'unattempted', label: `Skip (${result.unattempted})` },
                ] as const
              ).map((tab) => {
                const active = statusFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleFilterChange(tab.id)}
                    aria-pressed={active}
                    className={`min-h-[40px] px-2 sm:px-3 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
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
              className="grid grid-cols-4 sm:inline-flex gap-1 p-1 rounded-xl bg-slate-200/75 dark:bg-[#111B2E] border border-slate-200 dark:border-slate-800"
            >
              {(
                [
                  { id: 'all', label: 'All Books' },
                  { id: 2, label: 'Book 2' },
                  { id: 4, label: 'Book 4' },
                  { id: 6, label: 'Book 6' },
                ] as const
              ).map((tab) => {
                const active = bookFilter === tab.id;
                return (
                  <button
                    key={String(tab.id)}
                    type="button"
                    onClick={() => handleBookFilterChange(tab.id)}
                    aria-pressed={active}
                    className={`min-h-[40px] px-2 sm:px-3 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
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
          </div>
        </div>

        {visibleItems.length === 0 ? (
          <div className="bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center">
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
              className="mt-4 inline-flex items-center min-h-[44px] px-4 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {visibleItems.map(({ q, idx, selected, status }) => (
              <article
                key={q.id}
                className="bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-slate-800 rounded-xl p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-700 dark:text-slate-300">
                  <span>
                    Q{idx + 1} · {BOOK_SHORT_NAMES[q.book]} · {q.unit}
                  </span>
                  {status === 'correct' && (
                    <span className="inline-flex items-center gap-1 font-sans font-semibold text-emerald-800 dark:text-emerald-300">
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      Correct
                    </span>
                  )}
                  {status === 'incorrect' && (
                    <span className="inline-flex items-center gap-1 font-sans font-semibold text-red-800 dark:text-red-300">
                      <XCircle className="h-4 w-4" aria-hidden="true" />
                      Incorrect
                    </span>
                  )}
                  {status === 'unattempted' && (
                    <span className="inline-flex items-center gap-1 font-sans font-semibold text-slate-700 dark:text-slate-300">
                      <MinusCircle className="h-4 w-4" aria-hidden="true" />
                      Unattempted
                    </span>
                  )}
                </div>

                <h3 className="mt-2.5 text-base sm:text-lg font-bold text-slate-900 dark:text-slate-50 leading-relaxed">
                  {q.question}
                </h3>

                <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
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
                        className={`rounded-lg border px-3.5 py-2.5 text-sm sm:text-base flex items-start justify-between gap-2 ${boxClass}`}
                      >
                        <span>
                          <span className="font-bold mr-1.5">({OPTION_LABELS[oi]})</span>
                          {opt}
                        </span>
                        {isCorrectOpt && (
                          <span className="inline-flex items-center gap-1 text-xs shrink-0 mt-0.5">
                            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                            <span>Answer</span>
                          </span>
                        )}
                        {isUserWrong && (
                          <span className="inline-flex items-center gap-1 text-xs shrink-0 mt-0.5">
                            <XCircle className="h-4 w-4" aria-hidden="true" />
                            <span>Yours</span>
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                {q.explanation && (
                  <p className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-base text-slate-700 dark:text-slate-300 leading-relaxed">
                    <span className="font-semibold text-slate-900 dark:text-slate-100">नोट: </span>
                    {q.explanation}
                  </p>
                )}
              </article>
            ))}
          </div>
        )}

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="mt-6 flex items-center justify-between gap-3">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => {
                setPage((p) => Math.max(1, p - 1));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111B2E] text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-45 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              <span>Previous</span>
            </button>

            <span className="font-mono text-sm text-slate-700 dark:text-slate-300 tabular-nums">
              Page {safePage} of {totalPages}
            </span>

            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => {
                setPage((p) => Math.min(totalPages, p + 1));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111B2E] text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-45 cursor-pointer"
            >
              <span>Next</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
