import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  FileCheck2,
  Play,
  RotateCcw,
  Trophy,
} from 'lucide-react';
import {
  DURATION_MINUTES,
  formatDurationClock,
  MOCK_TESTS,
  MockTestHistoryEntry,
  MockTestMeta,
  MockTestProgress,
  QUESTIONS_PER_MOCK,
  TOTAL_MOCK_QUESTIONS,
  TOTAL_MOCK_TESTS,
} from '../data/mockTests';

interface MockTestHubProps {
  historyMap: Record<string, MockTestHistoryEntry>;
  progressMap: Record<string, MockTestProgress>;
  loadingTestId: string | null;
  errorMessage: string | null;
  onStartTest: (test: MockTestMeta, mode: 'fresh' | 'resume') => void;
  onViewLastResult: (test: MockTestMeta) => void;
  onBackToBooks: () => void;
}

export function MockTestHub({
  historyMap,
  progressMap,
  loadingTestId,
  errorMessage,
  onStartTest,
  onViewLastResult,
  onBackToBooks,
}: MockTestHubProps) {
  const completedCount = Object.keys(historyMap).length;
  const inProgressCount = Object.keys(progressMap).length;

  return (
    <>
      {/* Editorial Hero for Mock Tests */}
      <section className="overflow-x-clip bg-white dark:bg-[#0F172A] border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-7 sm:py-11">
          <div className="max-w-3xl min-w-0">
            <div className="text-sm sm:text-base font-semibold text-[#1E3A5F] dark:text-sky-300">
              NCC (SD / SW) · 4-Option MCQ Mock Series
            </div>

            <h1 className="mt-2.5 sm:mt-3 text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-[-0.025em] text-slate-900 dark:text-slate-50 leading-[1.14] text-balance">
              Mock Tests
            </h1>

            <p className="mt-3 sm:mt-4 text-base sm:text-lg text-slate-700 dark:text-slate-200 leading-relaxed">
              तीनों पुस्तकों (Book 2, Book 4 एवं Book 6) के बहुविकल्पीय प्रश्नों से बने कुल{' '}
              {TOTAL_MOCK_TESTS} फुल-लेंथ मॉक टेस्ट। हर मॉक टेस्ट में {QUESTIONS_PER_MOCK} प्रश्न
              (4 विकल्प वाले) और 2 घंटे का समय निर्धारित है। किसी भी सेट पर Start Now दबाकर अभ्यास
              शुरू करें।
            </p>

            {/* Unboxed Metrics Summary */}
            <div className="mt-5 sm:mt-6 pt-4 sm:pt-5 border-t border-slate-100 dark:border-slate-800 space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
              <div className="grid grid-cols-3 gap-2 sm:flex sm:flex-wrap sm:items-center sm:gap-x-3 sm:gap-y-1.5">
                <div className="min-w-0">
                  <span className="block sm:inline font-display text-base sm:text-sm font-bold text-[#1E3A5F] dark:text-sky-300 tabular-nums">
                    {TOTAL_MOCK_TESTS} Tests
                  </span>
                  <span className="block sm:hidden text-xs text-slate-600 dark:text-slate-300">
                    Full-Length
                  </span>
                </div>

                <span className="hidden sm:inline" aria-hidden="true">
                  ·
                </span>

                <div className="min-w-0">
                  <div className="font-display text-base sm:text-sm font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                    {QUESTIONS_PER_MOCK} MCQs
                  </div>
                  <div className="text-xs sm:hidden text-slate-600 dark:text-slate-300">
                    Per Test
                  </div>
                </div>

                <span className="hidden sm:inline" aria-hidden="true">
                  ·
                </span>

                <div className="min-w-0">
                  <div className="font-display sm:font-sans text-base sm:text-sm font-semibold sm:font-medium text-slate-900 dark:text-slate-100 sm:text-slate-700 sm:dark:text-slate-300 tabular-nums">
                    2 Hours
                  </div>
                  <div className="text-xs sm:hidden text-slate-600 dark:text-slate-300 tabular-nums">
                    {DURATION_MINUTES} Min Timer
                  </div>
                </div>

                <span className="hidden sm:inline" aria-hidden="true">
                  ·
                </span>

                <span className="hidden sm:inline font-medium tabular-nums">
                  {TOTAL_MOCK_QUESTIONS.toLocaleString('en-US')} Unique Questions (Books 2, 4 &amp; 6)
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300 tabular-nums">
                <span className="sm:hidden">
                  {TOTAL_MOCK_QUESTIONS.toLocaleString('en-US')} Unique 4-Option MCQs · Books 2, 4
                  &amp; 6
                </span>
                {completedCount > 0 && (
                  <span className="inline-flex items-center gap-1.5 font-sans font-semibold text-emerald-800 dark:text-emerald-300">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    {completedCount} of {TOTAL_MOCK_TESTS} completed
                  </span>
                )}
                {inProgressCount > 0 && (
                  <span className="inline-flex items-center gap-1.5 font-sans font-semibold text-amber-900 dark:text-amber-300">
                    <Clock className="h-4 w-4" aria-hidden="true" />
                    {inProgressCount} paused in progress
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mock Tests Grid */}
      <section className="overflow-x-clip max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6 sm:mb-8">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">
              All {TOTAL_MOCK_TESTS} Full-Length Mock Tests
            </h2>
            <p className="mt-1 text-base text-slate-700 dark:text-slate-300">
              Every set covers all units from Book 2, Book 4, and Book 6 with zero repeated questions.
            </p>
          </div>

          <button
            type="button"
            onClick={onBackToBooks}
            className="self-start sm:self-auto inline-flex items-center gap-2 min-h-[44px] px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111B2E] text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to PDF Books</span>
          </button>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="mb-6 rounded-xl border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/50 px-4 py-3 text-base text-red-950 dark:text-red-100"
          >
            {errorMessage}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {MOCK_TESTS.map((test) => {
            const history = historyMap[test.id];
            const progress = progressMap[test.id];
            const isLoading = loadingTestId === test.id;
            const isAnyLoading = loadingTestId !== null;
            const answeredInProgress = progress ? Object.keys(progress.answers).length : 0;

            return (
              <article
                key={test.id}
                className="w-full max-w-full min-w-0 overflow-hidden flex flex-col justify-between bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-6 transition-colors hover:border-slate-300 dark:hover:border-slate-700"
              >
                <div className="min-w-0">
                  {/* Unboxed Top Metadata Row */}
                  <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-xs font-semibold text-slate-600 dark:text-slate-300 tabular-nums">
                    <span className="text-[#1E3A5F] dark:text-sky-300">
                      Set {String(test.number).padStart(2, '0')} of {String(TOTAL_MOCK_TESTS).padStart(2, '0')}
                    </span>
                    <span>150 MCQs · 2 Hrs</span>
                  </div>

                  <h3 className="mt-2.5 text-xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">
                    {test.title}
                  </h3>

                  <p className="mt-1 text-base text-slate-700 dark:text-slate-300 leading-snug [overflow-wrap:anywhere]">
                    {test.hindiSubtitle}
                  </p>

                  {/* Book Coverage Breakdown */}
                  <div className="mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-800 space-y-2 text-sm text-slate-700 dark:text-slate-300">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm font-medium tabular-nums">
                      <span>Book 2: {test.bookCounts.book2} Qs</span>
                      <span aria-hidden="true">·</span>
                      <span>Book 4: {test.bookCounts.book4} Qs</span>
                      <span aria-hidden="true">·</span>
                      <span>Book 6: {test.bookCounts.book6} Qs</span>
                    </div>

                    <div className="flex items-start gap-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                      <Clock className="mt-0.5 h-4 w-4 text-[#1E3A5F] dark:text-sky-300 shrink-0" aria-hidden="true" />
                      <span>Duration: 2 Hours ({test.durationMinutes} Minutes) · 4 Options</span>
                    </div>
                  </div>

                  {/* Saved In-Progress or Best Score Line */}
                  {progress && (
                    <div className="mt-3.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70 px-3 py-2 text-xs sm:text-sm text-amber-950 dark:text-amber-200 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 font-medium tabular-nums">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>
                          Paused · {answeredInProgress}/{test.totalQuestions} done
                        </span>
                      </span>
                      <span className="text-xs font-semibold tabular-nums">
                        {formatDurationClock(progress.remainingSeconds)} left
                      </span>
                    </div>
                  )}

                  {!progress && history && (
                    <div className="mt-3.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/70 px-3 py-2 text-xs sm:text-sm text-emerald-950 dark:text-emerald-200 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 font-medium tabular-nums">
                      <span className="inline-flex items-center gap-1.5">
                        <Trophy className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>
                          Best: {history.bestScore}/{test.totalQuestions} ({history.bestPercentage}%)
                        </span>
                      </span>
                      <span className="text-xs font-semibold tabular-nums">
                        {history.attempts} {history.attempts === 1 ? 'try' : 'tries'}
                      </span>
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-col gap-2.5">
                  {progress ? (
                    <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
                      <button
                        type="button"
                        disabled={isAnyLoading}
                        onClick={() => onStartTest(test, 'resume')}
                        className="flex-1 min-w-0 inline-flex items-center justify-center gap-1.5 sm:gap-2 min-h-[48px] px-3 sm:px-4 py-2.5 rounded-lg bg-[#1E3A5F] hover:bg-[#162C49] active:bg-[#102036] dark:bg-sky-400 dark:hover:bg-sky-300 text-white dark:text-slate-950 font-semibold text-sm sm:text-base transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
                      >
                        <Play className="h-4 w-4 shrink-0" aria-hidden="true" />
                        {isLoading ? (
                          <span className="truncate">Loading…</span>
                        ) : (
                          <>
                            <span className="min-[360px]:hidden">Resume</span>
                            <span className="hidden min-[360px]:inline">Resume Test</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        disabled={isAnyLoading}
                        onClick={() => onStartTest(test, 'fresh')}
                        className="inline-flex items-center justify-center gap-1.5 min-h-[48px] px-3 sm:px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 font-semibold text-sm transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap shrink-0"
                        aria-label={`Restart ${test.title} from beginning`}
                      >
                        <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>Restart</span>
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
                      <button
                        type="button"
                        disabled={isAnyLoading}
                        onClick={() => onStartTest(test, 'fresh')}
                        className="flex-1 min-w-0 inline-flex items-center justify-center gap-1.5 sm:gap-2 min-h-[48px] px-3 sm:px-4 py-2.5 rounded-lg bg-[#1E3A5F] hover:bg-[#162C49] active:bg-[#102036] dark:bg-sky-400 dark:hover:bg-sky-300 text-white dark:text-slate-950 font-semibold text-sm sm:text-base transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
                      >
                        <Play className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span className="truncate">{isLoading ? 'Loading…' : 'Start Now'}</span>
                      </button>

                      {history && (
                        <button
                          type="button"
                          disabled={isAnyLoading}
                          onClick={() => onViewLastResult(test)}
                          className="inline-flex items-center justify-center gap-1.5 min-h-[48px] px-3 sm:px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 font-semibold text-sm transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap shrink-0"
                        >
                          <FileCheck2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>Result</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </>
  );
}
