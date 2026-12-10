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
  externalExitPromptTick?: number;
  onComplete: (result: MockTestResultRecord) => void;
  onExit: () => void;
}

type PaletteFilter = 'all' | 2 | 4 | 6;

export function MockTestRunner({
  test,
  questions,
  initialProgress,
  externalExitPromptTick = 0,
  onComplete,
  onExit,
}: MockTestRunnerProps) {
  const [currentIndex, setCurrentIndex] = useState<number>(() =>
    Math.min(Math.max(0, initialProgress?.currentIndex ?? 0), Math.max(0, questions.length - 1))
  );
  const [answers, setAnswers] = useState<Record<number, number>>(initialProgress?.answers ?? {});
  const [markedSet, setMarkedSet] = useState<Set<number>>(
    () => new Set(initialProgress?.markedForReview ?? [])
  );
  const [remainingSeconds, setRemainingSeconds] = useState<number>(() => {
    const saved = initialProgress?.remainingSeconds;
    return typeof saved === 'number' && saved > 0 ? Math.min(saved, DURATION_SECONDS) : DURATION_SECONDS;
  });
  const [paletteFilter, setPaletteFilter] = useState<PaletteFilter>('all');
  const [isMobilePaletteOpen, setIsMobilePaletteOpen] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [showExitModal, setShowExitModal] = useState(false);

  const startedAtRef = useRef<number>(initialProgress?.startedAt ?? Date.now());
  const deadlineMsRef = useRef<number>(Date.now() + remainingSeconds * 1000);
  const submitCancelBtnRef = useRef<HTMLButtonElement | null>(null);
  const exitCancelBtnRef = useRef<HTMLButtonElement | null>(null);
  const paletteCloseBtnRef = useRef<HTMLButtonElement | null>(null);
  const initialExitTickRef = useRef<number>(externalExitPromptTick);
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

  // Drift-free wall-clock countdown timer (stays accurate even when mobile tabs sleep)
  useEffect(() => {
    const syncRemaining = () => {
      const next = Math.max(0, Math.ceil((deadlineMsRef.current - Date.now()) / 1000));
      setRemainingSeconds((prev) => (prev === next ? prev : next));
    };

    const interval = window.setInterval(syncRemaining, 1000);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        syncRemaining();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisibility);
    };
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

  // Scroll to top when switching questions (standard cross-browser signature)
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [currentIndex]);

  const currentQuestion = questions[currentIndex] ?? questions[0];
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
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }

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

  // Open Pause & Exit confirmation modal if browser Back is triggered during the exam
  useEffect(() => {
    if (externalExitPromptTick !== initialExitTickRef.current) {
      initialExitTickRef.current = externalExitPromptTick;
      setIsMobilePaletteOpen(false);
      setShowSubmitModal(false);
      setShowExitModal(true);
    }
  }, [externalExitPromptTick]);

  // Auto-close mobile palette drawer if viewport widens to desktop (>= 1024px) to prevent scroll lock trap
  useEffect(() => {
    if (!isMobilePaletteOpen) return;
    const onResize = () => {
      if (window.innerWidth >= 1024) setIsMobilePaletteOpen(false);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [isMobilePaletteOpen]);

  // Lock background page scroll while mobile sheet or modals are open and move focus cleanly
  useEffect(() => {
    const hasOverlay = isMobilePaletteOpen || showSubmitModal || showExitModal;
    if (!hasOverlay) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      if (showSubmitModal) submitCancelBtnRef.current?.focus();
      else if (showExitModal) exitCancelBtnRef.current?.focus();
      else if (isMobilePaletteOpen) paletteCloseBtnRef.current?.focus();
    }, 20);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      previouslyFocused?.focus({ preventScroll: true });
    };
  }, [isMobilePaletteOpen, showSubmitModal, showExitModal]);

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
    <div className="flex flex-col min-h-0 flex-1">
      {/* Legend with explicit status symbols + text */}
      <div className="grid grid-cols-2 gap-x-3 gap-y-2 text-xs text-slate-700 dark:text-slate-300 pb-3 border-b border-slate-200 dark:border-slate-800 shrink-0">
        <div className="flex items-center gap-2">
          <span
            className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded bg-[#1E3A5F] dark:bg-sky-400 text-white dark:text-slate-950 font-bold text-[10px]"
            aria-hidden="true"
          >
            ✓
          </span>
          <span className="tabular-nums truncate">Answered ({answeredCount})</span>
        </div>
        <div className="flex items-center gap-2">
          <span
            className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded border-2 border-amber-700 dark:border-amber-400 bg-amber-100 dark:bg-amber-950/60 text-amber-950 dark:text-amber-200 font-bold text-[10px]"
            aria-hidden="true"
          >
            ★
          </span>
          <span className="tabular-nums truncate">Marked ({markedCount})</span>
        </div>
        <div className="flex items-center gap-2">
          <span
            className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0F172A] text-slate-700 dark:text-slate-300 text-[10px]"
            aria-hidden="true"
          >
            ·
          </span>
          <span className="tabular-nums truncate">Left ({unattemptedCount})</span>
        </div>
        <div className="flex items-center gap-2">
          <span
            className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded ring-2 ring-[#1E3A5F] dark:ring-sky-300 bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-bold text-[10px]"
            aria-hidden="true"
          >
            {currentIndex + 1}
          </span>
          <span className="truncate">Current Q</span>
        </div>
      </div>

      {/* Section Quick Filter */}
      <div
        role="group"
        aria-label="Filter palette by book"
        className="segmented-tray mt-3 grid grid-cols-4 gap-1 p-1 rounded-xl shrink-0"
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
              className={`min-h-[38px] rounded-[9px] text-xs font-semibold transition-all duration-150 cursor-pointer ${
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

      {/* Numbered Grid */}
      <div className="mt-3 grid grid-cols-5 min-[380px]:grid-cols-6 lg:grid-cols-5 gap-1.5 overflow-y-auto overscroll-contain p-1 flex-1 max-h-[50dvh] lg:max-h-[calc(100vh-22rem)]">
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
              className={`relative h-10 rounded-lg text-xs font-semibold tabular-nums transition-colors cursor-pointer flex items-center justify-center ${cellStyle} ${
                isCurrent
                  ? 'ring-2 ring-offset-1 ring-slate-900 dark:ring-white dark:ring-offset-[#10192B]'
                  : ''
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

  if (!currentQuestion) return null;

  return (
    <div className="min-h-[100dvh] w-full max-w-full overflow-x-clip flex flex-col bg-[#F7F9FC] text-[#0F172A] dark:bg-[#090F1D] dark:text-slate-100">
      {/* Compact Sticky Exam Top Bar */}
      <header className="fixed-nav-surface fixed top-0 inset-x-0 z-40 w-full max-w-full overflow-x-clip pt-[env(safe-area-inset-top)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] bg-white/90 dark:bg-[#090F1D]/90 border-b border-slate-900/[0.08] dark:border-white/[0.08] shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_24px_-12px_rgba(15,23,42,0.12)] dark:shadow-[0_10px_28px_-12px_rgba(0,0,0,0.6)]">
        <div className="max-w-6xl mx-auto px-2.5 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-1.5 sm:gap-4 min-w-0">
          <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0 flex-1">
            <button
              type="button"
              onClick={() => setShowExitModal(true)}
              className="premium-btn-secondary inline-flex items-center justify-center h-10 w-10 sm:h-11 sm:w-auto sm:px-3.5 gap-1.5 rounded-xl text-slate-800 dark:text-slate-100 text-sm font-semibold cursor-pointer shrink-0"
              aria-label="Pause and exit mock test"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Exit</span>
            </button>
            <div className="min-w-0 flex-1">
              <div className="font-display text-[13px] sm:text-base font-bold text-slate-900 dark:text-slate-50 truncate leading-tight">
                {test.title}
              </div>
              <div className="text-[11px] sm:text-xs font-medium text-slate-600 dark:text-slate-300 tabular-nums truncate leading-tight mt-0.5">
                Q {currentIndex + 1}/{questions.length}
                <span className="hidden sm:inline"> · {answeredCount} Done</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            {/* Live 2-Hour Countdown Timer (color paired with icon + explicit text label) */}
            <div
              role="timer"
              aria-live={isCriticalTime ? 'polite' : 'off'}
              className={`inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 h-10 sm:h-11 rounded-xl border text-xs sm:text-sm font-bold tabular-nums shrink-0 ${
                isCriticalTime
                  ? 'bg-red-50 border-red-300 text-red-900 dark:bg-red-950/70 dark:border-red-700 dark:text-red-200'
                  : isWarningTime
                  ? 'bg-amber-50 border-amber-300 text-amber-950 dark:bg-amber-950/70 dark:border-amber-700 dark:text-amber-200'
                  : 'bg-slate-100 border-slate-200 text-slate-900 dark:bg-[#10192B] dark:border-slate-700 dark:text-slate-100'
              }`}
            >
              {isCriticalTime || isWarningTime ? (
                <AlertTriangle className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" aria-hidden="true" />
              ) : (
                <Clock
                  className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0 text-[#1E3A5F] dark:text-sky-300"
                  aria-hidden="true"
                />
              )}
              <span>{formatDurationClock(remainingSeconds)}</span>
              {isCriticalTime && <span className="hidden md:inline text-xs font-sans">Low Time</span>}
            </div>

            <button
              type="button"
              onClick={() => setShowSubmitModal(true)}
              className="premium-btn-primary inline-flex items-center justify-center gap-1.5 h-10 sm:h-11 px-3 sm:px-4 rounded-xl text-white dark:text-slate-950 text-xs sm:text-sm font-semibold cursor-pointer shrink-0 whitespace-nowrap"
            >
              <Send className="hidden min-[420px]:inline h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Submit</span>
            </button>
          </div>
        </div>

        {/* Thin Progress Bar */}
        <div
          className="h-1 w-full bg-slate-200 dark:bg-slate-800 overflow-hidden"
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
      <main className="flex-1 w-full max-w-full overflow-x-clip pt-[calc(3.75rem+env(safe-area-inset-top))] sm:pt-[calc(4.25rem+env(safe-area-inset-top))] pb-[calc(4.75rem+env(safe-area-inset-bottom))] lg:pb-10">
        <div className="w-full max-w-6xl mx-auto px-2.5 sm:px-6 py-2.5 sm:py-6 flex flex-col lg:flex-row items-start gap-4 lg:gap-6">
          {/* Question Card Column */}
          <div className="w-full max-w-full lg:flex-1 min-w-0">
            <article className="premium-card w-full max-w-full overflow-hidden rounded-2xl">
              {/* Mobile-First Structured Card Header Strip */}
              <div className="px-3.5 py-2.5 sm:px-6 sm:py-3.5 bg-slate-50/90 dark:bg-[#0D1628] border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2 min-w-0">
                <div className="flex items-center gap-1.5 min-w-0 text-xs sm:text-sm font-semibold text-[#1E3A5F] dark:text-sky-300 tabular-nums">
                  <span className="shrink-0 font-bold">
                    Q {currentIndex + 1}/{questions.length}
                  </span>
                  <span aria-hidden="true" className="shrink-0 text-slate-400 dark:text-slate-600">
                    ·
                  </span>
                  <span className="truncate sm:hidden">Book {currentQuestion.book}</span>
                  <span className="hidden sm:inline truncate">
                    {BOOK_SHORT_NAMES[currentQuestion.book]}
                  </span>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {isMarked && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-900 dark:text-amber-300 whitespace-nowrap">
                      <Bookmark className="h-3.5 w-3.5 fill-current shrink-0" aria-hidden="true" />
                      <span>Marked</span>
                    </span>
                  )}
                  <span className="text-[11px] sm:text-xs font-medium text-slate-600 dark:text-slate-300 tabular-nums whitespace-nowrap">
                    {selectedOption !== undefined
                      ? `Ans: (${OPTION_LABELS[selectedOption]})`
                      : 'Not answered'}
                  </span>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-3.5 sm:p-6 min-w-0">
                {/* Concise Topic Line */}
                <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-snug truncate sm:whitespace-normal">
                  {currentQuestion.unit}
                  {currentQuestion.chapter && currentQuestion.chapter !== currentQuestion.unit && (
                    <span className="hidden sm:inline"> · {currentQuestion.chapter}</span>
                  )}
                </div>

                {/* Question Prompt */}
                <h1 className="mt-2 sm:mt-3 text-base sm:text-xl font-bold text-slate-900 dark:text-slate-50 leading-snug sm:leading-relaxed [overflow-wrap:anywhere]">
                  {currentQuestion.question}
                </h1>

                {/* 4 MCQ Options */}
                <div
                  role="radiogroup"
                  aria-label={`Options for Question ${currentIndex + 1}`}
                  className="mt-3.5 sm:mt-5 space-y-2 sm:space-y-3"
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
                        className={`w-full max-w-full min-w-0 min-h-[48px] sm:min-h-[54px] text-left px-3 py-2.5 sm:px-4 sm:py-3.5 rounded-xl border-2 transition-colors flex items-start gap-2.5 sm:gap-3.5 cursor-pointer ${
                          isSelected
                            ? 'border-[#1E3A5F] dark:border-sky-400 bg-[#1E3A5F]/8 dark:bg-sky-400/15 text-slate-950 dark:text-white'
                            : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F172A] text-slate-900 dark:text-slate-100 hover:border-slate-400 dark:hover:border-slate-500 active:bg-slate-50 dark:active:bg-slate-800/80'
                        }`}
                      >
                        <span
                          className={`mt-0.5 flex h-6 w-6 sm:h-7 sm:w-7 shrink-0 items-center justify-center rounded-md sm:rounded-lg text-xs sm:text-sm font-bold transition-colors ${
                            isSelected
                              ? 'bg-[#1E3A5F] dark:bg-sky-400 text-white dark:text-slate-950'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200'
                          }`}
                          aria-hidden="true"
                        >
                          {OPTION_LABELS[optIndex]}
                        </span>
                        <span className="flex-1 min-w-0 text-[15px] sm:text-base leading-snug sm:leading-relaxed font-medium [overflow-wrap:anywhere]">
                          {optionText}
                        </span>
                        {isSelected && (
                          <Check
                            className="mt-0.5 h-4 w-4 sm:h-5 sm:w-5 shrink-0 text-[#1E3A5F] dark:text-sky-300"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Mobile Compact Clear Row inside Card */}
                <div className="mt-3.5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 lg:hidden">
                  <button
                    type="button"
                    disabled={selectedOption === undefined}
                    onClick={handleClearResponse}
                    className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer shrink-0"
                  >
                    <Eraser className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Clear Response</span>
                  </button>

                  <span className="text-xs font-medium text-slate-600 dark:text-slate-300 tabular-nums truncate">
                    {answeredCount}/{questions.length} Done
                  </span>
                </div>

                {/* Desktop Action Bar */}
                <div className="hidden lg:flex items-center justify-between gap-3 mt-6 pt-5 border-t border-slate-100 dark:border-slate-800">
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
                      className="premium-btn-secondary inline-flex items-center gap-1.5 min-h-[46px] px-4 rounded-xl text-slate-800 dark:text-slate-100 text-sm font-semibold disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                      <span>Previous</span>
                    </button>

                    {currentIndex < questions.length - 1 ? (
                      <button
                        type="button"
                        onClick={handleNext}
                        className="premium-btn-primary inline-flex items-center gap-1.5 min-h-[46px] px-5 rounded-xl text-white dark:text-slate-950 text-sm font-semibold cursor-pointer"
                      >
                        <span>Save &amp; Next</span>
                        <ChevronRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setShowSubmitModal(true)}
                        className="inline-flex items-center gap-1.5 min-h-[46px] px-5 rounded-xl bg-emerald-800 hover:bg-emerald-900 dark:bg-emerald-400 dark:hover:bg-emerald-300 text-white dark:text-slate-950 text-sm font-semibold transition-colors cursor-pointer"
                      >
                        <Send className="h-4 w-4" aria-hidden="true" />
                        <span>Submit Test</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </article>

            {/* Desktop keyboard hint */}
            <div className="hidden lg:block mt-3 text-xs text-slate-600 dark:text-slate-400">
              Keyboard shortcuts: Press{' '}
              <kbd className="px-1.5 py-0.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#10192B] font-sans font-semibold text-slate-800 dark:text-slate-200">
                1–4
              </kbd>{' '}
              to pick an option,{' '}
              <kbd className="px-1.5 py-0.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#10192B] font-sans font-semibold text-slate-800 dark:text-slate-200">
                ← / →
              </kbd>{' '}
              to switch questions.
            </div>
          </div>

          {/* Desktop Question Palette Sidebar */}
          <aside
            aria-label="Question navigator"
            className="premium-card hidden lg:block w-80 shrink-0 sticky top-[calc(5.25rem+env(safe-area-inset-top))] rounded-2xl p-4"
          >
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Question Palette
              </h2>
              <span className="text-xs font-semibold text-[#1E3A5F] dark:text-sky-300 tabular-nums">
                {answeredCount}/{questions.length}
              </span>
            </div>
            {renderPaletteBody()}
          </aside>
        </div>
      </main>

      {/* Mobile Compact Sticky Bottom Thumb Bar */}
      <div className="fixed-nav-surface lg:hidden fixed bottom-0 inset-x-0 z-40 w-full max-w-full overflow-x-clip pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] bg-white/95 dark:bg-[#0F172A]/95 border-t border-slate-200/90 dark:border-slate-800 shadow-[0_-1px_3px_rgba(15,23,42,0.06)] dark:shadow-[0_-1px_3px_rgba(0,0,0,0.4)]">
        <div className="px-2.5 sm:px-4 h-14 flex items-center justify-between gap-1.5 sm:gap-2 min-w-0">
          <button
            type="button"
            disabled={currentIndex === 0}
            onClick={handlePrev}
            className="inline-flex items-center justify-center gap-1 h-11 w-11 sm:w-auto sm:px-3.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 text-sm font-semibold disabled:opacity-40 cursor-pointer shrink-0"
            aria-label="Previous question"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            <span className="hidden sm:inline">Prev</span>
          </button>

          <button
            type="button"
            onClick={handleToggleMark}
            aria-pressed={isMarked}
            aria-label={isMarked ? 'Unmark question for review' : 'Mark question for review'}
            className={`inline-flex items-center justify-center gap-1 h-11 w-11 min-[390px]:w-auto min-[390px]:px-3 rounded-lg border text-xs font-semibold cursor-pointer shrink-0 ${
              isMarked
                ? 'border-amber-700 dark:border-amber-400 bg-amber-50 dark:bg-amber-950/60 text-amber-950 dark:text-amber-200'
                : 'border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100'
            }`}
          >
            <Bookmark className={`h-4 w-4 shrink-0 ${isMarked ? 'fill-current' : ''}`} aria-hidden="true" />
            <span className="hidden min-[390px]:inline">{isMarked ? 'Marked' : 'Mark'}</span>
          </button>

          <button
            type="button"
            onClick={() => setIsMobilePaletteOpen(true)}
            aria-label={`Open question navigator, ${answeredCount} of ${questions.length} answered`}
            className="inline-flex items-center justify-center gap-1.5 h-11 px-2.5 sm:px-3.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 text-xs font-semibold tabular-nums cursor-pointer shrink-0"
          >
            <LayoutGrid className="h-4 w-4 text-[#1E3A5F] dark:text-sky-300 shrink-0" aria-hidden="true" />
            <span>
              {answeredCount}/{questions.length}
            </span>
          </button>

          {currentIndex < questions.length - 1 ? (
            <button
              type="button"
              onClick={handleNext}
              className="flex-1 min-w-0 inline-flex items-center justify-center gap-1 h-11 px-3 sm:px-4 rounded-lg bg-[#1E3A5F] hover:bg-[#162C49] active:bg-[#102036] dark:bg-sky-400 dark:hover:bg-sky-300 text-white dark:text-slate-950 text-sm font-semibold cursor-pointer whitespace-nowrap"
            >
              <span>Next</span>
              <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setShowSubmitModal(true)}
              className="flex-1 min-w-0 inline-flex items-center justify-center gap-1.5 h-11 px-3 sm:px-4 rounded-lg bg-emerald-800 dark:bg-emerald-400 text-white dark:text-slate-950 text-sm font-semibold cursor-pointer whitespace-nowrap"
            >
              <Send className="h-4 w-4 shrink-0" aria-hidden="true" />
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
          <div className="w-full max-w-full overflow-hidden bg-white dark:bg-[#10192B] border-t border-slate-200 dark:border-slate-800 rounded-t-2xl px-3.5 pt-2.5 pb-[calc(1rem+env(safe-area-inset-bottom))] max-h-[82dvh] flex flex-col">
            <div className="mx-auto mb-2.5 h-1 w-10 rounded-full bg-slate-300 dark:bg-slate-700" aria-hidden="true" />
            <div className="flex items-center justify-between gap-2 mb-3 shrink-0 min-w-0">
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-50 truncate">
                Questions ({answeredCount}/{questions.length})
              </h2>
              <button
                ref={paletteCloseBtnRef}
                type="button"
                onClick={() => setIsMobilePaletteOpen(false)}
                className="inline-flex items-center justify-center h-10 w-10 rounded-xl text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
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
          className="animate-backdrop-enter fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/60 backdrop-blur-[4px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="submit-modal-title"
          aria-describedby="submit-modal-desc"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowSubmitModal(false);
          }}
        >
          <div className="animate-modal-enter w-full max-w-md max-h-[90dvh] overflow-y-auto overscroll-contain bg-white dark:bg-[#10192B] ring-1 ring-slate-900/[0.08] dark:ring-white/[0.1] rounded-2xl p-5 sm:p-6 shadow-2xl">
            <h2
              id="submit-modal-title"
              className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-50"
            >
              Submit {test.title}?
            </h2>
            <p id="submit-modal-desc" className="mt-2 text-base text-slate-700 dark:text-slate-300 leading-relaxed">
              Once submitted, your score and full answer key will be displayed immediately.
            </p>

            <div className="mt-4 sm:mt-5 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl bg-[#F7F9FC] dark:bg-[#090F1D] border border-slate-200 dark:border-slate-800 px-2 py-2.5 min-w-0">
                <div className="font-display text-lg sm:text-xl font-bold text-[#1E3A5F] dark:text-sky-300 tabular-nums">
                  {answeredCount}
                </div>
                <div className="text-[11px] sm:text-xs font-medium text-slate-600 dark:text-slate-300 mt-0.5 truncate">
                  Answered
                </div>
              </div>
              <div className="rounded-xl bg-[#F7F9FC] dark:bg-[#090F1D] border border-slate-200 dark:border-slate-800 px-2 py-2.5 min-w-0">
                <div className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                  {unattemptedCount}
                </div>
                <div className="text-[11px] sm:text-xs font-medium text-slate-600 dark:text-slate-300 mt-0.5 truncate">
                  Skipped
                </div>
              </div>
              <div className="rounded-xl bg-[#F7F9FC] dark:bg-[#090F1D] border border-slate-200 dark:border-slate-800 px-2 py-2.5 min-w-0">
                <div className="font-display text-lg sm:text-xl font-bold text-amber-900 dark:text-amber-300 tabular-nums">
                  {markedCount}
                </div>
                <div className="text-[11px] sm:text-xs font-medium text-slate-600 dark:text-slate-300 mt-0.5 truncate">
                  Marked
                </div>
              </div>
            </div>

            <div className="mt-3 text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300 text-center tabular-nums">
              Time Remaining: {formatDurationClock(remainingSeconds)}
            </div>

            <div className="mt-5 flex flex-col-reverse sm:flex-row gap-2.5">
              <button
                ref={submitCancelBtnRef}
                type="button"
                onClick={() => setShowSubmitModal(false)}
                className="premium-btn-secondary flex-1 min-h-[46px] px-4 rounded-xl text-slate-800 dark:text-slate-100 font-semibold text-sm sm:text-base cursor-pointer"
              >
                Continue Test
              </button>
              <button
                type="button"
                onClick={finishAndSubmit}
                className="premium-btn-primary flex-1 min-h-[46px] px-4 rounded-xl text-white dark:text-slate-950 font-semibold text-sm sm:text-base cursor-pointer"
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
          className="animate-backdrop-enter fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/60 backdrop-blur-[4px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="exit-modal-title"
          aria-describedby="exit-modal-desc"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowExitModal(false);
          }}
        >
          <div className="animate-modal-enter w-full max-w-md max-h-[90dvh] overflow-y-auto overscroll-contain bg-white dark:bg-[#10192B] ring-1 ring-slate-900/[0.08] dark:ring-white/[0.1] rounded-2xl p-5 sm:p-6 shadow-2xl">
            <h2
              id="exit-modal-title"
              className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-50"
            >
              Pause {test.title}?
            </h2>
            <p id="exit-modal-desc" className="mt-2 text-base text-slate-700 dark:text-slate-300 leading-relaxed">
              Your {answeredCount} answered questions and remaining time (
              <span className="font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                {formatDurationClock(remainingSeconds)}
              </span>
              ) are automatically saved on this device. You can resume anytime.
            </p>

            <div className="mt-5 flex flex-col-reverse sm:flex-row gap-2.5">
              <button
                ref={exitCancelBtnRef}
                type="button"
                onClick={() => setShowExitModal(false)}
                className="premium-btn-secondary flex-1 min-h-[46px] px-4 rounded-xl text-slate-800 dark:text-slate-100 font-semibold text-sm sm:text-base cursor-pointer"
              >
                Keep Practicing
              </button>
              <button
                type="button"
                onClick={() => {
                  persistCurrentProgress();
                  onExit();
                }}
                className="premium-btn-primary flex-1 min-h-[46px] px-4 rounded-xl text-white dark:text-slate-950 font-semibold text-sm sm:text-base cursor-pointer"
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
