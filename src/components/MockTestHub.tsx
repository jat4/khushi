import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  FileCheck2,
  Play,
  RotateCcw,
  Trophy,
} from 'lucide-react';
import {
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

type MockFilter = 'all' | 'pending' | 'in-progress' | 'completed';

export function MockTestHub({
  historyMap,
  progressMap,
  loadingTestId,
  errorMessage,
  onStartTest,
  onViewLastResult,
  onBackToBooks,
}: MockTestHubProps) {
  const [statusFilter, setStatusFilter] = useState<MockFilter>('all');

  const stats = useMemo(() => {
    const historyEntries = Object.values(historyMap);
    const completedCount = historyEntries.length;
    const inProgressCount = Object.keys(progressMap).length;
    const pendingCount = MOCK_TESTS.filter(
      (t) => !historyMap[t.id] && !progressMap[t.id]
    ).length;

    const bestPercentage =
      completedCount > 0
        ? Math.max(...historyEntries.map((entry) => entry.bestPercentage))
        : null;
    const avgPercentage =
      completedCount > 0
        ? Math.round(
            (historyEntries.reduce((sum, entry) => sum + entry.bestPercentage, 0) /
              completedCount) *
              10
          ) / 10
        : null;
    const completionPct = Math.round((completedCount / TOTAL_MOCK_TESTS) * 100);

    // Pick the smartest next test for 1-click hero CTA (paused first, then first uncompleted, else Set 1)
    const pausedTest = MOCK_TESTS.find((t) => Boolean(progressMap[t.id]));
    const nextUncompletedTest = MOCK_TESTS.find((t) => !historyMap[t.id]);
    const recommendedTest = pausedTest ?? nextUncompletedTest ?? MOCK_TESTS[0];
    const recommendedMode: 'resume' | 'fresh' = pausedTest ? 'resume' : 'fresh';

    return {
      completedCount,
      inProgressCount,
      pendingCount,
      bestPercentage,
      avgPercentage,
      completionPct,
      recommendedTest,
      recommendedMode,
    };
  }, [historyMap, progressMap]);

  const filteredTests = useMemo(() => {
    return MOCK_TESTS.filter((test) => {
      const hasProgress = Boolean(progressMap[test.id]);
      const hasHistory = Boolean(historyMap[test.id]);
      if (statusFilter === 'in-progress') return hasProgress;
      if (statusFilter === 'completed') return hasHistory;
      if (statusFilter === 'pending') return !hasHistory && !hasProgress;
      return true;
    });
  }, [statusFilter, historyMap, progressMap]);

  const isAnyLoading = loadingTestId !== null;

  return (
    <>
      {/* Flagship Architectural Hero matching Home Header */}
      <section className="premium-hero-surface relative overflow-x-clip border-b border-slate-900/[0.06] dark:border-white/[0.07]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-12 items-center">
            {/* Left Column: Editorial Headline & Primary Actions */}
            <div className="lg:col-span-7 min-w-0">
              <div className="text-sm font-semibold tracking-[-0.01em] text-[#1E3A5F] dark:text-sky-300">
                NCC (SD / SW) · 4-Option MCQ Mock Series
              </div>

              <h1 className="mt-3 text-3xl sm:text-4xl lg:text-[48px] font-extrabold tracking-[-0.035em] text-slate-950 dark:text-white leading-[1.08] text-balance">
                Mock Tests
              </h1>

              <p className="mt-3.5 text-base sm:text-[18px] text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
                तीनों पुस्तकों (Book 2, 4 एवं 6) पर आधारित {TOTAL_MOCK_TESTS} फुल-लेंथ मॉक टेस्ट —
                हर सेट में {QUESTIONS_PER_MOCK} प्रश्न और 2 घंटे का टाइमर।
              </p>

              <div className="mt-7 flex flex-col min-[420px]:flex-row items-stretch min-[420px]:items-center gap-3">
                {stats.recommendedTest && (
                  <button
                    type="button"
                    disabled={isAnyLoading}
                    onClick={() => onStartTest(stats.recommendedTest, stats.recommendedMode)}
                    className="premium-btn-primary group inline-flex items-center justify-center gap-2 min-h-[48px] px-5.5 py-2.5 rounded-xl text-white dark:text-slate-950 font-semibold text-sm sm:text-[15px] cursor-pointer disabled:opacity-60 whitespace-nowrap"
                  >
                    <Play className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>
                      {stats.recommendedMode === 'resume'
                        ? `Resume ${stats.recommendedTest.title}`
                        : `Start ${stats.recommendedTest.title}`}
                    </span>
                    <ArrowRight
                      className="h-4 w-4 shrink-0 transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </button>
                )}

                <button
                  type="button"
                  onClick={onBackToBooks}
                  className="premium-btn-secondary inline-flex items-center justify-center gap-2 min-h-[48px] px-5.5 py-2.5 rounded-xl text-slate-900 dark:text-slate-100 font-semibold text-sm sm:text-[15px] cursor-pointer whitespace-nowrap"
                >
                  <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>PDF Books</span>
                </button>
              </div>
            </div>

            {/* Right Column: Live Study Progress & Performance Panel */}
            <div className="lg:col-span-5 min-w-0">
              <div className="premium-card rounded-2xl p-5 sm:p-6">
                {/* 3 Key Performance Metrics */}
                <div className="grid grid-cols-3 divide-x divide-slate-900/[0.07] dark:divide-white/[0.08]">
                  <div className="pr-3">
                    <div className="font-display text-2xl sm:text-[28px] font-bold tracking-[-0.03em] text-slate-950 dark:text-white tabular-nums leading-none">
                      {stats.completedCount}
                      <span className="text-base font-semibold text-slate-500 dark:text-slate-400">
                        /{TOTAL_MOCK_TESTS}
                      </span>
                    </div>
                    <div className="mt-1.5 text-xs sm:text-[13px] font-medium text-slate-600 dark:text-slate-400">
                      Completed
                    </div>
                  </div>

                  <div className="px-3">
                    <div className="font-display text-2xl sm:text-[28px] font-bold tracking-[-0.03em] text-[#1E3A5F] dark:text-sky-300 tabular-nums leading-none">
                      {stats.bestPercentage !== null ? `${stats.bestPercentage}%` : '—'}
                    </div>
                    <div className="mt-1.5 text-xs sm:text-[13px] font-medium text-slate-600 dark:text-slate-400">
                      Best Score
                    </div>
                  </div>

                  <div className="pl-3">
                    <div className="font-display text-2xl sm:text-[28px] font-bold tracking-[-0.03em] text-slate-950 dark:text-white tabular-nums leading-none">
                      {stats.avgPercentage !== null ? `${stats.avgPercentage}%` : '—'}
                    </div>
                    <div className="mt-1.5 text-xs sm:text-[13px] font-medium text-slate-600 dark:text-slate-400">
                      Avg Score
                    </div>
                  </div>
                </div>

                {/* Live Study Progress Bar */}
                <div className="mt-5 pt-4 border-t border-slate-900/[0.06] dark:border-white/[0.07]">
                  <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300 tabular-nums">
                    <span>Series Progress</span>
                    <span className="text-[#1E3A5F] dark:text-sky-300">
                      {stats.completionPct}% complete
                    </span>
                  </div>
                  <div
                    className="mt-2 h-2 w-full rounded-full bg-slate-900/[0.07] dark:bg-white/[0.08] overflow-hidden"
                    role="progressbar"
                    aria-label="Mock test series completion progress"
                    aria-valuenow={stats.completedCount}
                    aria-valuemin={0}
                    aria-valuemax={TOTAL_MOCK_TESTS}
                  >
                    <div
                      className="h-full rounded-full bg-[#1E3A5F] dark:bg-sky-400 transition-[width] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
                      style={{ width: `${stats.completionPct}%` }}
                    />
                  </div>
                </div>

                {/* Quiet Exam Spec & Status Strip */}
                <div className="mt-4 pt-3.5 border-t border-slate-900/[0.06] dark:border-white/[0.07] flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-slate-600 dark:text-slate-400 tabular-nums">
                  <span>{TOTAL_MOCK_QUESTIONS.toLocaleString('en-US')} Unique MCQs · 2 Hrs</span>
                  {stats.inProgressCount > 0 ? (
                    <span className="inline-flex items-center gap-1 font-semibold text-amber-900 dark:text-amber-300">
                      <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      {stats.inProgressCount} paused
                    </span>
                  ) : stats.completedCount > 0 ? (
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-800 dark:text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      {stats.completedCount} done
                    </span>
                  ) : null}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mock Tests Grid & Filter Bar */}
      <section className="overflow-x-clip max-w-6xl mx-auto px-4 sm:px-6 py-9 sm:py-13">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6 sm:mb-7">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-950 dark:text-slate-50 tracking-[-0.025em]">
              All {TOTAL_MOCK_TESTS} Mock Tests
            </h2>
            <p className="mt-1 text-base text-slate-600 dark:text-slate-300">
              {statusFilter === 'all'
                ? 'Books 2, 4 & 6 combined · 150 unique 4-option MCQs per set.'
                : `Showing ${filteredTests.length} of ${TOTAL_MOCK_TESTS} tests.`}
            </p>
          </div>

          {/* Smooth Segmented Status Filter Control */}
          <div
            role="group"
            aria-label="Filter mock tests by status"
            className="segmented-tray w-full lg:w-auto grid grid-cols-2 sm:inline-flex items-center gap-1 p-1 rounded-xl"
          >
            {(
              [
                { id: 'all', label: `All (${TOTAL_MOCK_TESTS})` },
                { id: 'pending', label: `Pending (${stats.pendingCount})` },
                { id: 'in-progress', label: `Paused (${stats.inProgressCount})` },
                { id: 'completed', label: `Done (${stats.completedCount})` },
              ] as const
            ).map((tab) => {
              const active = statusFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  aria-pressed={active}
                  className={`min-h-[42px] sm:min-h-[38px] min-w-0 px-2.5 sm:px-3.5 rounded-[9px] text-xs sm:text-sm font-semibold whitespace-nowrap truncate transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] cursor-pointer tabular-nums ${
                    active
                      ? 'segmented-tab-active text-slate-950 dark:text-slate-950'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="mb-6 rounded-xl border border-red-300/90 dark:border-red-800 bg-red-50/95 dark:bg-red-950/50 px-4 py-3 text-base text-red-950 dark:text-red-100"
          >
            {errorMessage}
          </div>
        )}

        {filteredTests.length === 0 ? (
          <div className="premium-card rounded-2xl p-8 sm:p-10 text-center">
            <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {statusFilter === 'completed'
                ? 'Abhi tak koi mock test complete nahi hua hai.'
                : statusFilter === 'in-progress'
                ? 'Abhi koi mock test paused nahi hai.'
                : 'Sabhi mock tests start ya complete ho chuke hain.'}
            </p>
            <button
              type="button"
              onClick={() => setStatusFilter('all')}
              className="premium-btn-secondary mt-5 inline-flex items-center justify-center min-h-[44px] px-4.5 rounded-xl text-sm font-semibold text-slate-800 dark:text-slate-100 cursor-pointer"
            >
              Show all {TOTAL_MOCK_TESTS} tests
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {filteredTests.map((test) => {
              const history = historyMap[test.id];
              const progress = progressMap[test.id];
              const isLoading = loadingTestId === test.id;
              const answeredInProgress = progress ? Object.keys(progress.answers).length : 0;
              const topAccentClass = progress
                ? 'bg-amber-600 dark:bg-amber-400'
                : history
                ? 'bg-emerald-700 dark:bg-emerald-400'
                : 'bg-[#1E3A5F]/75 dark:bg-sky-400/75';

              return (
                <article
                  key={test.id}
                  className="premium-card premium-card-hover w-full max-w-full min-w-0 overflow-hidden flex flex-col justify-between rounded-2xl"
                >
                  <div>
                    <div className={`h-[2.5px] w-full shrink-0 ${topAccentClass}`} aria-hidden="true" />
                    <div className="p-4 sm:p-6 pb-0 sm:pb-0 min-w-0">
                      {/* Unboxed Top Metadata Row */}
                      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-xs font-semibold text-slate-600 dark:text-slate-300 tabular-nums">
                        <span className="text-[#1E3A5F] dark:text-sky-300">
                          Set {String(test.number).padStart(2, '0')} of{' '}
                          {String(TOTAL_MOCK_TESTS).padStart(2, '0')}
                        </span>
                        <span>150 MCQs · 2 Hrs</span>
                      </div>

                      <h3 className="mt-2.5 text-xl font-bold text-slate-950 dark:text-slate-50 tracking-[-0.02em]">
                        {test.title}
                      </h3>

                      <p className="mt-1 text-base text-slate-600 dark:text-slate-300 leading-snug [overflow-wrap:anywhere]">
                        {test.hindiSubtitle}
                      </p>

                      {/* Book Coverage Breakdown */}
                      <div className="mt-4 pt-3.5 border-t border-slate-900/[0.06] dark:border-white/[0.07] space-y-2 text-sm text-slate-700 dark:text-slate-300">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm font-medium tabular-nums">
                          <span>Book 2: {test.bookCounts.book2} Qs</span>
                          <span className="text-slate-400 dark:text-slate-600" aria-hidden="true">
                            ·
                          </span>
                          <span>Book 4: {test.bookCounts.book4} Qs</span>
                          <span className="text-slate-400 dark:text-slate-600" aria-hidden="true">
                            ·
                          </span>
                          <span>Book 6: {test.bookCounts.book6} Qs</span>
                        </div>

                        <div className="flex items-start gap-2 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                          <Clock
                            className="mt-0.5 h-4 w-4 text-[#1E3A5F] dark:text-sky-300 shrink-0"
                            aria-hidden="true"
                          />
                          <span>Duration: 2 Hours ({test.durationMinutes} Minutes) · 4 Options</span>
                        </div>
                      </div>

                      {/* Saved In-Progress or Best Score Line */}
                      {progress && (
                        <div className="mt-4 rounded-xl bg-amber-50/90 dark:bg-amber-950/40 ring-1 ring-amber-300/60 dark:ring-amber-700/60 px-3 py-2 text-xs sm:text-sm text-amber-950 dark:text-amber-200 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 font-medium tabular-nums">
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
                        <div className="mt-4 rounded-xl bg-emerald-50/90 dark:bg-emerald-950/40 ring-1 ring-emerald-300/60 dark:ring-emerald-700/60 px-3 py-2 text-xs sm:text-sm text-emerald-950 dark:text-emerald-200 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 font-medium tabular-nums">
                          <span className="inline-flex items-center gap-1.5">
                            <Trophy className="h-4 w-4 shrink-0" aria-hidden="true" />
                            <span>
                              Best: {history.bestScore}/{test.totalQuestions} ({history.bestPercentage}
                              %)
                            </span>
                          </span>
                          <span className="text-xs font-semibold tabular-nums">
                            {history.attempts} {history.attempts === 1 ? 'try' : 'tries'}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="mt-5 px-4 sm:px-6 py-4 border-t border-slate-900/[0.06] dark:border-white/[0.07] bg-slate-900/[0.018] dark:bg-white/[0.02]">
                    {progress ? (
                      <div className="flex items-center gap-2.5 min-w-0">
                        <button
                          type="button"
                          disabled={isAnyLoading}
                          onClick={() => onStartTest(test, 'resume')}
                          className="premium-btn-primary flex-1 min-w-0 inline-flex items-center justify-center gap-1.5 sm:gap-2 min-h-[46px] px-3 sm:px-4 py-2.5 rounded-xl text-white dark:text-slate-950 font-semibold text-sm sm:text-[15px] cursor-pointer disabled:opacity-60 whitespace-nowrap"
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
                          className="premium-btn-secondary inline-flex items-center justify-center gap-1.5 min-h-[46px] px-3.5 py-2.5 rounded-xl text-slate-800 dark:text-slate-100 font-semibold text-sm cursor-pointer disabled:opacity-60 whitespace-nowrap shrink-0"
                          aria-label={`Restart ${test.title} from beginning`}
                        >
                          <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>Restart</span>
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2.5 min-w-0">
                        <button
                          type="button"
                          disabled={isAnyLoading}
                          onClick={() => onStartTest(test, 'fresh')}
                          className="premium-btn-primary flex-1 min-w-0 inline-flex items-center justify-center gap-1.5 sm:gap-2 min-h-[46px] px-3 sm:px-4 py-2.5 rounded-xl text-white dark:text-slate-950 font-semibold text-sm sm:text-[15px] cursor-pointer disabled:opacity-60 whitespace-nowrap"
                        >
                          <Play className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span className="truncate">{isLoading ? 'Loading…' : 'Start Now'}</span>
                        </button>

                        {history && (
                          <button
                            type="button"
                            disabled={isAnyLoading}
                            onClick={() => onViewLastResult(test)}
                            className="premium-btn-secondary inline-flex items-center justify-center gap-1.5 min-h-[46px] px-3.5 py-2.5 rounded-xl text-slate-800 dark:text-slate-100 font-semibold text-sm cursor-pointer disabled:opacity-60 whitespace-nowrap shrink-0"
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
        )}
      </section>
    </>
  );
}
