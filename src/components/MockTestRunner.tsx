import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eraser,
  LayoutGrid,
  Send,
  X,
} from 'lucide-react';
import {
  BOOK_SHORT_NAMES,
  DURATION_SECONDS,
  evaluateMockTest,
  formatDurationClock,
  MockQuestion,
  MockTestMeta,
  MockTestProgress,
  MockTestResultRecord,
  OPTION_LABELS,
  saveProgress,
} from '../data/mockTests';

interface MockTestRunnerProps {
  test: MockTestMeta;
  questions: MockQuestion[];
  initialProgress: MockTestProgress | null;
  onComplete: (result: MockTestResultRecord) => void;
  onExit: () => void;
}

type PaletteFilter = 'all' | 2 | 4 | 6;

export function MockTestRunner({
  test,
  questions,
  initialProgress,
  onComplete,
  onExit,
}: MockTestRunnerProps) {
  const [currentIndex, setCurrentIndex] = useState<number>(initialProgress?.currentIndex ?? 0);
  const [answers, setAnswers] = useState<Record<number, number>>(initialProgress?.answers ?? {});
  const [markedSet, setMarkedSet] = useState<Set<number>>(
    () => new Set(initialProgress?.markedForReview ?? [])
  );
  const [remainingSeconds, setRemainingSeconds] = useState<number>(
    initialProgress?.remainingSeconds ?? DURATION_SECONDS
  );
  const [paletteFilter, setPaletteFilter] = useState<PaletteFilter>('all');
  const [isMobilePaletteOpen, setIsMobilePaletteOpen] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [showExitModal, setShowExitModal] = useState(false);

  const startedAtRef = useRef<number>(initialProgress?.startedAt ?? Date.now());
  const submittedRef = useRef(false);
  const stateRef = useRef({
    answers,
    markedSet,
    currentIndex,
    remainingSeconds,
  });

  stateRef.current = {
    answers,
    markedSet,
    currentIndex,
    remainingSeconds,
  };

  const persistCurrentProgress = useCallback(() => {
    if (submittedRef.current) return;
    const snap = stateRef.current;
    saveProgress({
      testId: test.id,
      answers: snap.answers,
      markedForReview: Array.from(snap.markedSet),
      currentIndex: snap.currentIndex,
      remainingSeconds: snap.remainingSeconds,
      startedAt: startedAtRef.current,
      updatedAt: Date.now(),
    });
  }, [test.id]);

  const finishAndSubmit = useCallback(() => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    const snap = stateRef.current;
    const timeTaken = DURATION_SECONDS - snap.remainingSeconds;
    const result = evaluateMockTest(test.id, questions, snap.answers, timeTaken);
    onComplete(result);
  }, [onComplete, questions, test.id]);

  // Countdown Timer (1s tick)
  useEffect(() => {
    const interval = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  // Auto-submit when timer hits 0
  useEffect(() => {
    if (remainingSeconds === 0 && !submittedRef.current) {
      finishAndSubmit();
    }
  }, [remainingSeconds, finishAndSubmit]);

  // Persist on answer / index / review change
  useEffect(() => {
    persistCurrentProgress();
  }, [answers, markedSet, currentIndex, persistCurrentProgress]);

  // Periodic timer snapshot every 10 seconds + on page hide/unload
  useEffect(() => {
    const timer = window.setInterval(persistCurrentProgress, 10000);
    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') {
        persistCurrentProgress();
      }
    };
    window.addEventListener('beforeunload', persistCurrentProgress);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('beforeunload', persistCurrentProgress);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [persistCurrentProgress]);

  // Scroll smoothly to top when switching questions on mobile
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [currentIndex]);

  const currentQuestion = questions[currentIndex];
  const selectedOption = answers[currentIndex];
  const isMarked = markedSet.has(currentIndex);
  const answeredCount = Object.keys(answers).length;
  const markedCount = markedSet.size;
  const unattemptedCount = questions.length - answeredCount;
  const progressPct = Math.round((answeredCount / questions.length) * 100);

  const handleSelectOption = useCallback(
    (optIndex: number) => {
      setAnswers((prev) => ({
        ...prev,
        [currentIndex]: optIndex,
      }));
    },
    [currentIndex]
  );

  const handleClearResponse = useCallback(() => {
    setAnswers((prev) => {
      if (prev[currentIndex] === undefined) return prev;
      const next = { ...prev };
      delete next[currentIndex];
      return next;
    });
  }, [currentIndex]);

  const handleToggleMark = useCallback(() => {
    setMarkedSet((prev) => {
      const next = new Set(prev);
      if (next.has(currentIndex)) {
        next.delete(currentIndex);
      } else {
        next.add(currentIndex);
      }
      return next;
    });
  }, [currentIndex]);

  const handlePrev = useCallback(() => {
    setCurrentIndex((prev) => Math.max(0, prev - 1));
  }, []);

  const handleNext = useCallback(() => {
    setCurrentIndex((prev) => Math.min(questions.length - 1, prev + 1));
  }, [questions.length]);

  const handleJumpTo = useCallback((idx: number) => {
    setCurrentIndex(idx);
    setIsMobilePaletteOpen(false);
  }, []);

  // Keyboard shortcuts for desktop exam speed (1-4 select, Left/Right navigate, Escape closes modals)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showSubmitModal) setShowSubmitModal(false);
        else if (showExitModal) setShowExitModal(false);
        else if (isMobilePaletteOpen) setIsMobilePaletteOpen(false);
        return;
      }
      if (showSubmitModal || showExitModal || isMobilePaletteOpen) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === '1' || e.key === 'a' || e.key === 'A') {
        handleSelectOption(0);
      } else if (e.key === '2' || e.key === 'b' || e.key === 'B') {
        handleSelectOption(1);
      } else if (e.key === '3' || e.key === 'c' || e.key === 'C') {
        handleSelectOption(2);
      } else if (e.key === '4' || e.key === 'd' || e.key === 'D') {
        handleSelectOption(3);
      } else if (e.key === 'ArrowRight') {
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        handlePrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    showSubmitModal,
    showExitModal,
    isMobilePaletteOpen,
    handleSelectOption,
    handleNext,
    handlePrev,
  ]);

  const filteredPaletteIndices = useMemo(() => {
    const result: number[] = [];
    questions.forEach((q, idx) => {
      if (paletteFilter === 'all' || q.book === paletteFilter) {
        result.push(idx);
      }
    });
    return result;
  }, [questions, paletteFilter]);

  const isCriticalTime = remainingSeconds <= 300; // <= 5 min
  const isWarningTime = !isCriticalTime && remainingSeconds <= 900; // <= 15 min

  const renderPaletteBody = () => (
    <div className="flex flex-col h-full">
      {/* Legend with explicit status symbols + text */}
      <div className="grid grid-cols-2 gap-2 text-xs text-slate-700 dark:text-slate-300 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <span
            className="inline-flex h-5 w-5 items-center justify-center rounded bg-[#1E3A5F] dark:bg-sky-400 text-white dark:text-slate-950 font-bold text-[10px]"
            aria-hidden="true"
          >
            ✓
          </span>
          <span className="tabular-nums">Answered ({answeredCount})</span>
        </div>
        <div className="flex items-center gap-2">
          <span
            className="inline-flex h-5 w-5 items-center justify-center rounded border-2 border-amber-700 dark:border-amber-400 bg-amber-100 dark:bg-amber-950/60 text-amber-950 dark:text-amber-200 font-bold text-[10px]"
            aria-hidden="true"
          >
            ★
          </span>
          <span className="tabular-nums">Marked ({markedCount})</span>
        </div>
        <div className="flex items-center gap-2">
          <span
            className="inline-flex h-5 w-5 items-center justify-center rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0F172A] text-slate-700 dark:text-slate-300 text-[10px]"
            aria-hidden="true"
          >
            ·
          </span>
          <span className="tabular-nums">Unanswered ({unattemptedCount})</span>
        </div>
        <div className="flex items-center gap-2">
          <span
            className="inline-flex h-5 w-5 items-center justify-center rounded ring-2 ring-[#1E3A5F] dark:ring-sky-300 bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-bold text-[10px]"
            aria-hidden="true"
          >
            {currentIndex + 1}
          </span>
          <span>Current Q</span>
        </div>
      </div>

      {/* Section Quick Filter */}
      <div
        role="group"
        aria-label="Filter palette by book"
        className="mt-3 grid grid-cols-4 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800"
      >
        {(
          [
            { key: 'all', label: 'All' },
            { key: 2, label: 'Bk 2' },
            { key: 4, label: 'Bk 4' },
            { key: 6, label: 'Bk 6' },
          ] as const
        ).map((tab) => {
          const active = paletteFilter === tab.key;
          return (
            <button
              key={String(tab.key)}
              type="button"
              onClick={() => setPaletteFilter(tab.key)}
              aria-pressed={active}
              className={`min-h-[36px] rounded-md text-xs font-semibold transition-colors cursor-pointer ${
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

      {/* Numbered Grid */}
      <div className="mt-3 grid grid-cols-5 gap-1.5 overflow-y-auto pr-1 flex-1 max-h-[52vh] lg:max-h-[calc(100vh-22rem)]">
        {filteredPaletteIndices.map((idx) => {
          const isCurrent = idx === currentIndex;
          const isAnswered = answers[idx] !== undefined;
          const isFlagged = markedSet.has(idx);

          let cellStyle =
            'bg-white dark:bg-[#0F172A] border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800';
          if (isFlagged && isAnswered) {
            cellStyle =
              'bg-[#1E3A5F] dark:bg-sky-400 text-white dark:text-slate-950 border-2 border-amber-500 dark:border-amber-300 font-bold';
          } else if (isFlagged) {
            cellStyle =
              'bg-amber-100 dark:bg-amber-950/70 border-2 border-amber-700 dark:border-amber-400 text-amber-950 dark:text-amber-100 font-bold';
          } else if (isAnswered) {
            cellStyle =
              'bg-[#1E3A5F] dark:bg-sky-400 text-white dark:text-slate-950 border border-[#1E3A5F] dark:border-sky-400 font-semibold';
          }

          return (
            <button
              key={idx}
              type="button"
              onClick={() => handleJumpTo(idx)}
              aria-label={`Question ${idx + 1}${isAnswered ? ', answered' : ', unanswered'}${
                isFlagged ? ', marked for review' : ''
              }${isCurrent ? ', current' : ''}`}
              aria-current={isCurrent ? 'step' : undefined}
              className={`relative h-10 rounded-lg text-xs font-mono tabular-nums transition-colors cursor-pointer flex items-center justify-center ${cellStyle} ${
                isCurrent ? 'ring-2 ring-offset-1 ring-slate-900 dark:ring-white dark:ring-offset-[#111B2E]' : ''
              }`}
            >
              <span>{idx + 1}</span>
              {isFlagged && (
                <span
                  className="absolute top-0.5 right-1 text-[9px] leading-none"
                  aria-hidden="true"
                >
                  ★
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A] dark:bg-[#0B1220] dark:text-slate-100">
      {/* Compact Sticky Exam Top Bar */}
      <header className="fixed-nav-surface fixed top-0 inset-x-0 z-40 w-full pt-[env(safe-area-inset-top)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] bg-white/95 dark:bg-[#0F172A]/95 border-b border-slate-200/90 dark:border-slate-800 shadow-[0_1px_2px_rgba(15,23,42,0.05)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.35)]">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setShowExitModal(true)}
              className="inline-flex items-center justify-center h-10 w-10 sm:h-11 sm:w-auto sm:px-3 gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-semibold cursor-pointer shrink-0"
              aria-label="Pause and exit mock test"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Exit</span>
            </button>
            <div className="min-w-0">
              <div className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-50 truncate leading-tight">
                {test.title}
              </div>
              <div className="text-[11px] sm:text-xs font-mono text-slate-700 dark:text-slate-300 tabular-nums truncate">
                Q {currentIndex + 1}/{questions.length} · {answeredCount} Done
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            {/* Live 2-Hour Countdown Timer (color paired with icon + explicit text label) */}
            <div
              role="timer"
              aria-live={isCriticalTime ? 'polite' : 'off'}
              className={`inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 h-10 sm:h-11 rounded-lg border font-mono text-xs sm:text-sm font-bold tabular-nums ${
                isCriticalTime
                  ? 'bg-red-50 border-red-300 text-red-900 dark:bg-red-950/70 dark:border-red-700 dark:text-red-200'
                  : isWarningTime
                  ? 'bg-amber-50 border-amber-300 text-amber-950 dark:bg-amber-950/70 dark:border-amber-700 dark:text-amber-200'
                  : 'bg-slate-100 border-slate-200 text-slate-900 dark:bg-[#111B2E] dark:border-slate-700 dark:text-slate-100'
              }`}
            >
              {isCriticalTime || isWarningTime ? (
                <AlertTriangle className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" aria-hidden="true" />
              ) : (
                <Clock className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0 text-[#1E3A5F] dark:text-sky-300" aria-hidden="true" />
              )}
              <span>{formatDurationClock(remainingSeconds)}</span>
              {isCriticalTime && <span className="hidden md:inline text-xs font-sans">Low Time</span>}
            </div>

            <button
              type="button"
              onClick={() => setShowSubmitModal(true)}
              className="inline-flex items-center justify-center gap-1.5 h-10 sm:h-11 px-3 sm:px-4 rounded-lg bg-[#1E3A5F] hover:bg-[#162C49] dark:bg-sky-400 dark:hover:bg-sky-300 text-white dark:text-slate-950 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
            >
              <Send className="hidden min-[380px]:inline h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Submit</span>
            </button>
          </div>
        </div>

        {/* Thin Progress Bar */}
        <div
          className="h-1 w-full bg-slate-200 dark:bg-slate-800"
          role="progressbar"
          aria-valuenow={answeredCount}
          aria-valuemin={0}
          aria-valuemax={questions.length}
          aria-label="Answered questions progress"
        >
          <div
            className="h-full bg-[#1E3A5F] dark:bg-sky-400 transition-[width] duration-200"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </header>

      {/* Exam Workspace */}
      <main className="flex-1 pt-[calc(3.75rem+env(safe-area-inset-top))] sm:pt-[calc(4.25rem+env(safe-area-inset-top))] pb-[calc(5.5rem+env(safe-area-inset-bottom))] lg:pb-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-6 flex flex-col lg:flex-row items-start gap-6">
          {/* Question Area */}
          <div className="w-full lg:flex-1 min-w-0">
            <article className="bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-7">
              {/* Unboxed Question Context Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div className="text-xs sm:text-sm font-mono font-semibold text-[#1E3A5F] dark:text-sky-300 tabular-nums">
                  QUESTION {currentIndex + 1} OF {questions.length} · {BOOK_SHORT_NAMES[currentQuestion.book]}
                </div>
                {isMarked && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-900 dark:text-amber-300">
                    <Bookmark className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                    <span>Marked for Review</span>
                  </span>
                )}
              </div>

              <div className="mt-3 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                {currentQuestion.unit}
                {currentQuestion.chapter && currentQuestion.chapter !== currentQuestion.unit && (
                  <span> · {currentQuestion.chapter}</span>
                )}
              </div>

              {/* Question Prompt */}
              <h1 className="mt-3.5 text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-50 leading-relaxed">
                {currentQuestion.question}
              </h1>

              {/* 4 MCQ Options */}
              <div
                role="radiogroup"
                aria-label={`Options for Question ${currentIndex + 1}`}
                className="mt-6 space-y-3"
              >
                {currentQuestion.options.map((optionText, optIndex) => {
                  const isSelected = selectedOption === optIndex;
                  return (
                    <button
                      key={optIndex}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => handleSelectOption(optIndex)}
                      className={`w-full min-h-[54px] text-left px-4 py-3.5 rounded-xl border-2 transition-colors flex items-start gap-3.5 cursor-pointer ${
                        isSelected
                          ? 'border-[#1E3A5F] dark:border-sky-400 bg-[#1E3A5F]/8 dark:bg-sky-400/15 text-slate-950 dark:text-white'
                          : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F172A] text-slate-900 dark:text-slate-100 hover:border-slate-400 dark:hover:border-slate-500'
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-sm font-bold transition-colors ${
                          isSelected
                            ? 'bg-[#1E3A5F] dark:bg-sky-400 text-white dark:text-slate-950'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200'
                        }`}
                        aria-hidden="true"
                      >
                        {OPTION_LABELS[optIndex]}
                      </span>
                      <span className="flex-1 text-base leading-relaxed font-medium">
                        {optionText}
                      </span>
                      {isSelected && (
                        <Check
                          className="mt-1 h-5 w-5 shrink-0 text-[#1E3A5F] dark:text-sky-300"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Mobile Clear Response Row (keeps sticky mobile bottom bar uncluttered) */}
              <div className="mt-5 flex items-center justify-between gap-3 lg:hidden">
                <button
                  type="button"
                  disabled={selectedOption === undefined}
                  onClick={handleClearResponse}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                >
                  <Eraser className="h-4 w-4" aria-hidden="true" />
                  <span>Clear Response</span>
                </button>

                <span className="text-xs font-mono text-slate-700 dark:text-slate-300 tabular-nums">
                  {selectedOption !== undefined
                    ? `Selected: (${OPTION_LABELS[selectedOption]})`
                    : 'Not answered'}
                </span>
              </div>

              {/* Desktop Action Bar */}
              <div className="hidden lg:flex items-center justify-between gap-3 mt-7 pt-5 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleToggleMark}
                    aria-pressed={isMarked}
                    className={`inline-flex items-center gap-2 min-h-[46px] px-4 rounded-lg border text-sm font-semibold transition-colors cursor-pointer ${
                      isMarked
                        ? 'border-amber-700 dark:border-amber-400 bg-amber-50 dark:bg-amber-950/60 text-amber-950 dark:text-amber-200'
                        : 'border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Bookmark className={`h-4 w-4 ${isMarked ? 'fill-current' : ''}`} aria-hidden="true" />
                    <span>{isMarked ? 'Marked' : 'Mark for Review'}</span>
                  </button>

                  <button
                    type="button"
                    disabled={selectedOption === undefined}
                    onClick={handleClearResponse}
                    className="inline-flex items-center gap-2 min-h-[46px] px-4 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-semibold transition-colors disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <Eraser className="h-4 w-4" aria-hidden="true" />
                    <span>Clear</span>
                  </button>
                </div>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    disabled={currentIndex === 0}
                    onClick={handlePrev}
                    className="inline-flex items-center gap-1.5 min-h-[46px] px-4 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-semibold transition-colors disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    <span>Previous</span>
                  </button>

                  {currentIndex < questions.length - 1 ? (
                    <button
                      type="button"
                      onClick={handleNext}
                      className="inline-flex items-center gap-1.5 min-h-[46px] px-5 rounded-lg bg-[#1E3A5F] hover:bg-[#162C49] dark:bg-sky-400 dark:hover:bg-sky-300 text-white dark:text-slate-950 text-sm font-semibold transition-colors cursor-pointer"
                    >
                      <span>Save &amp; Next</span>
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setShowSubmitModal(true)}
                      className="inline-flex items-center gap-1.5 min-h-[46px] px-5 rounded-lg bg-emerald-800 hover:bg-emerald-900 dark:bg-emerald-400 dark:hover:bg-emerald-300 text-white dark:text-slate-950 text-sm font-semibold transition-colors cursor-pointer"
                    >
                      <Send className="h-4 w-4" aria-hidden="true" />
                      <span>Submit Test</span>
                    </button>
                  )}
                </div>
              </div>
            </article>

            {/* Desktop keyboard hint */}
            <div className="hidden lg:block mt-3 text-xs text-slate-700 dark:text-slate-300">
              Keyboard shortcuts: Press <span className="font-mono font-semibold">1–4</span> to pick an
              option, <span className="font-mono font-semibold">← / →</span> to switch questions.
            </div>
          </div>

          {/* Desktop Question Palette Sidebar */}
          <aside
            aria-label="Question navigator"
            className="hidden lg:block w-80 shrink-0 sticky top-20 bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-slate-800 rounded-xl p-4"
          >
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100">
                Question Palette
              </h2>
              <span className="font-mono text-xs font-semibold text-[#1E3A5F] dark:text-sky-300 tabular-nums">
                {answeredCount}/{questions.length}
              </span>
            </div>
            {renderPaletteBody()}
          </aside>
        </div>
      </main>

      {/* Mobile Compact Sticky Bottom Thumb Bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 pb-[env(safe-area-inset-bottom)] bg-white/95 dark:bg-[#0F172A]/95 backdrop-blur-sm border-t border-slate-200 dark:border-slate-800">
        <div className="px-3 h-16 flex items-center justify-between gap-2">
          <button
            type="button"
            disabled={currentIndex === 0}
            onClick={handlePrev}
            className="inline-flex items-center justify-center min-h-[46px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 text-sm font-semibold disabled:opacity-40 cursor-pointer"
            aria-label="Previous question"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            <span className="sr-only sm:not-sr-only">Prev</span>
          </button>

          <button
            type="button"
            onClick={handleToggleMark}
            aria-pressed={isMarked}
            className={`inline-flex items-center justify-center gap-1 min-h-[46px] px-3 rounded-lg border text-xs font-semibold cursor-pointer ${
              isMarked
                ? 'border-amber-700 dark:border-amber-400 bg-amber-50 dark:bg-amber-950/60 text-amber-950 dark:text-amber-200'
                : 'border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100'
            }`}
          >
            <Bookmark className={`h-4 w-4 ${isMarked ? 'fill-current' : ''}`} aria-hidden="true" />
            <span>{isMarked ? 'Marked' : 'Mark'}</span>
          </button>

          <button
            type="button"
            onClick={() => setIsMobilePaletteOpen(true)}
            className="inline-flex items-center justify-center gap-1.5 min-h-[46px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 text-xs font-semibold font-mono tabular-nums cursor-pointer"
          >
            <LayoutGrid className="h-4 w-4 text-[#1E3A5F] dark:text-sky-300" aria-hidden="true" />
            <span>
              {answeredCount}/{questions.length}
            </span>
          </button>

          {currentIndex < questions.length - 1 ? (
            <button
              type="button"
              onClick={handleNext}
              className="flex-1 inline-flex items-center justify-center gap-1 min-h-[46px] px-4 rounded-lg bg-[#1E3A5F] hover:bg-[#162C49] dark:bg-sky-400 dark:hover:bg-sky-300 text-white dark:text-slate-950 text-sm font-semibold cursor-pointer"
            >
              <span>Next</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setShowSubmitModal(true)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[46px] px-4 rounded-lg bg-emerald-800 dark:bg-emerald-400 text-white dark:text-slate-950 text-sm font-semibold cursor-pointer"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>Submit</span>
            </button>
          )}
        </div>
      </div>

      {/* Mobile Question Palette Slide-Up Sheet */}
      {isMobilePaletteOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 flex flex-col justify-end bg-slate-950/60 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label="Question navigator"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsMobilePaletteOpen(false);
          }}
        >
          <div className="bg-white dark:bg-[#111B2E] border-t border-slate-200 dark:border-slate-800 rounded-t-2xl p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] max-h-[82vh] flex flex-col">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-50">
                Question Navigator ({answeredCount}/{questions.length})
              </h2>
              <button
                type="button"
                onClick={() => setIsMobilePaletteOpen(false)}
                className="inline-flex items-center justify-center h-11 w-11 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                aria-label="Close navigator"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            {renderPaletteBody()}
          </div>
        </div>
      )}

      {/* Submit Confirmation Modal */}
      {showSubmitModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="submit-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowSubmitModal(false);
          }}
        >
          <div className="w-full max-w-md bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-slate-700 rounded-2xl p-6 shadow-2xl">
            <h2
              id="submit-modal-title"
              className="text-xl font-bold text-slate-900 dark:text-slate-50"
            >
              Submit {test.title}?
            </h2>
            <p className="mt-2 text-base text-slate-700 dark:text-slate-300 leading-relaxed">
              Once submitted, your score and full answer key will be displayed immediately.
            </p>

            <div className="mt-5 grid grid-cols-3 gap-2.5 text-center">
              <div className="rounded-xl bg-slate-50 dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800 p-3">
                <div className="font-mono text-xl font-bold text-[#1E3A5F] dark:text-sky-300 tabular-nums">
                  {answeredCount}
                </div>
                <div className="text-xs text-slate-700 dark:text-slate-300 mt-0.5">Answered</div>
              </div>
              <div className="rounded-xl bg-slate-50 dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800 p-3">
                <div className="font-mono text-xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                  {unattemptedCount}
                </div>
                <div className="text-xs text-slate-700 dark:text-slate-300 mt-0.5">Unattempted</div>
              </div>
              <div className="rounded-xl bg-slate-50 dark:bg-[#0B1220] border border-slate-200 dark:border-slate-800 p-3">
                <div className="font-mono text-xl font-bold text-amber-900 dark:text-amber-300 tabular-nums">
                  {markedCount}
                </div>
                <div className="text-xs text-slate-700 dark:text-slate-300 mt-0.5">Marked</div>
              </div>
            </div>

            <div className="mt-3 text-sm font-mono text-slate-700 dark:text-slate-300 text-center tabular-nums">
              Time Remaining: {formatDurationClock(remainingSeconds)}
            </div>

            <div className="mt-6 flex flex-col-reverse sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={() => setShowSubmitModal(false)}
                className="flex-1 min-h-[48px] px-4 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 font-semibold text-sm sm:text-base hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                Continue Test
              </button>
              <button
                type="button"
                onClick={finishAndSubmit}
                className="flex-1 min-h-[48px] px-4 rounded-lg bg-[#1E3A5F] hover:bg-[#162C49] dark:bg-sky-400 dark:hover:bg-sky-300 text-white dark:text-slate-950 font-semibold text-sm sm:text-base cursor-pointer"
              >
                Submit &amp; View Result
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Pause & Exit Confirmation Modal */}
      {showExitModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="exit-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowExitModal(false);
          }}
        >
          <div className="w-full max-w-md bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-slate-700 rounded-2xl p-6 shadow-2xl">
            <h2
              id="exit-modal-title"
              className="text-xl font-bold text-slate-900 dark:text-slate-50"
            >
              Pause {test.title}?
            </h2>
            <p className="mt-2 text-base text-slate-700 dark:text-slate-300 leading-relaxed">
              Your {answeredCount} answered questions and remaining time (
              <span className="font-mono font-semibold tabular-nums">
                {formatDurationClock(remainingSeconds)}
              </span>
              ) are automatically saved on this device. You can resume anytime.
            </p>

            <div className="mt-6 flex flex-col-reverse sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={() => setShowExitModal(false)}
                className="flex-1 min-h-[48px] px-4 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 font-semibold text-sm sm:text-base hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                Keep Practicing
              </button>
              <button
                type="button"
                onClick={() => {
                  persistCurrentProgress();
                  onExit();
                }}
                className="flex-1 min-h-[48px] px-4 rounded-lg bg-[#1E3A5F] hover:bg-[#162C49] dark:bg-sky-400 dark:hover:bg-sky-300 text-white dark:text-slate-950 font-semibold text-sm sm:text-base cursor-pointer"
              >
                Save &amp; Exit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
