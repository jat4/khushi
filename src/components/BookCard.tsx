import { memo, useState } from 'react';
import { Check, ChevronDown, ChevronUp, Download, Eye, FileText, Loader2 } from 'lucide-react';
import { StudyBook } from '../data/pdfs';

interface BookCardProps {
  book: StudyBook;
  searchQuery: string;
  isDownloaded: boolean;
  isDownloading: boolean;
  onDownload: (book: StudyBook) => void;
  onPreview: (book: StudyBook) => void;
}

function highlightMatch(text: string, query: string) {
  const trimmed = query.trim();
  if (!trimmed) return text;

  const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const parts = text.split(new RegExp(`(${escaped})`, 'gi'));

  return parts.map((part, idx) =>
    part.toLowerCase() === trimmed.toLowerCase() ? (
      <mark
        key={idx}
        className="bg-amber-200 text-slate-950 dark:bg-amber-400/30 dark:text-amber-50 rounded-xs px-0.5"
      >
        {part}
      </mark>
    ) : (
      part
    )
  );
}

export const BookCard = memo(function BookCard({
  book,
  searchQuery,
  isDownloaded,
  isDownloading,
  onDownload,
  onPreview,
}: BookCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [openUnitCode, setOpenUnitCode] = useState<string | null>(null);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const visibleUnits =
    normalizedQuery.length > 0 || expanded ? book.units : book.units.slice(0, 5);
  const hiddenCount = book.units.length - visibleUnits.length;

  return (
    <article className="group flex flex-col bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-slate-800 rounded-xl transition-all duration-200 hover:border-[#1E3A5F]/45 dark:hover:border-sky-400/40 hover:shadow-[0_6px_20px_rgba(15,23,42,0.06)] dark:hover:shadow-[0_8px_28px_rgba(0,0,0,0.35)] shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:shadow-none">
      {/* Volume Header */}
      <div className="px-5 sm:px-6 pt-5 pb-4 border-b border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#1E3A5F]/10 text-[#1E3A5F] dark:bg-sky-400/15 dark:text-sky-300 transition-colors group-hover:bg-[#1E3A5F] group-hover:text-white dark:group-hover:bg-sky-400 dark:group-hover:text-slate-950">
            <FileText className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="font-mono text-sm font-semibold tracking-wider text-[#1E3A5F] dark:text-sky-300 uppercase whitespace-nowrap">
            {book.volumeLabel}
          </span>
        </div>

        <span className="font-mono text-sm text-slate-700 dark:text-slate-300 tabular-nums whitespace-nowrap shrink-0">
          {book.pages} Pages · {book.sizeLabel}
        </span>
      </div>

      {/* Title & Units */}
      <div className="p-5 sm:p-6 flex-1 flex flex-col">
        <div className="text-xs font-semibold tracking-[0.08em] uppercase text-slate-700 dark:text-slate-300">
          {book.categoryLabel}
        </div>

        <h3 className="mt-2 text-lg font-bold text-slate-900 dark:text-slate-50 leading-snug">
          {highlightMatch(book.hindiTitle, searchQuery)}
        </h3>

        <p className="mt-1.5 text-base text-slate-700 dark:text-slate-300 leading-relaxed">
          {highlightMatch(book.englishTitle, searchQuery)}
        </p>

        {/* Book Question Count Summary */}
        <div className="mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <span className="font-mono text-sm font-bold text-[#1E3A5F] dark:text-sky-300 tabular-nums">
            {book.totalQuestions.toLocaleString('en-US')} Total Questions
          </span>
          <span className="font-mono text-xs text-slate-700 dark:text-slate-300 tabular-nums">
            {book.objectiveQuestions} Obj · {book.shortQuestions} Short · {book.longQuestions} Long
          </span>
        </div>

        {/* Unit List */}
        <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800/80 flex-1">
          <div className="flex items-center justify-between text-sm text-slate-700 dark:text-slate-300 mb-3">
            <span className="font-semibold text-slate-900 dark:text-slate-100">
              Units ({book.units.length}) · {book.totalChapters} Chapters
            </span>
            <span className="font-mono text-xs text-slate-700 dark:text-slate-300">
              Tap unit for chapters
            </span>
          </div>

          <ul className="space-y-2.5">
            {visibleUnits.map((unit) => {
              const chapterCodes = unit.chapters.map((c) => c.code).join(' ');
              const isChapterMatch =
                normalizedQuery.length > 0 &&
                unit.chapters.some((c) => c.code.toLowerCase().includes(normalizedQuery));
              const isUnitMatch =
                normalizedQuery.length > 0 &&
                `${unit.hindiTitle} ${unit.englishTitle} ${unit.range} ${unit.code} ${chapterCodes}`
                  .toLowerCase()
                  .includes(normalizedQuery);
              const isUnitOpen = openUnitCode === unit.code || isChapterMatch;

              return (
                <li
                  key={unit.code}
                  className={`rounded-md transition-colors ${
                    isUnitMatch ? 'bg-amber-50 dark:bg-amber-400/15 -mx-2 px-2 py-1' : ''
                  }`}
                >
                  <button
                    type="button"
                    onClick={() =>
                      setOpenUnitCode((prev) => (prev === unit.code ? null : unit.code))
                    }
                    aria-expanded={isUnitOpen}
                    className="w-full text-left flex items-start justify-between gap-3 py-0.5 rounded-md cursor-pointer group/unit"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-slate-900 dark:text-slate-100 group-hover/unit:text-[#1E3A5F] dark:group-hover/unit:text-sky-300 transition-colors leading-snug">
                        <span className="text-slate-700 dark:text-slate-300 font-normal mr-1.5">
                          {unit.code}:
                        </span>
                        {highlightMatch(unit.hindiTitle, searchQuery)}
                      </div>
                      <div className="text-sm text-slate-700 dark:text-slate-300 mt-0.5">
                        {highlightMatch(unit.englishTitle, searchQuery)}
                      </div>
                    </div>

                    <div className="text-right shrink-0 pt-0.5">
                      <div className="inline-flex items-center gap-1 font-mono text-sm font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap tabular-nums">
                        <span>{unit.questionCount} Qs</span>
                        {isUnitOpen ? (
                          <ChevronUp
                            className="h-3.5 w-3.5 text-slate-700 dark:text-slate-300"
                            aria-hidden="true"
                          />
                        ) : (
                          <ChevronDown
                            className="h-3.5 w-3.5 text-slate-700 dark:text-slate-300"
                            aria-hidden="true"
                          />
                        )}
                      </div>
                      <div className="font-mono text-xs text-slate-700 dark:text-slate-300 whitespace-nowrap tabular-nums">
                        {unit.range}
                      </div>
                    </div>
                  </button>

                  {isUnitOpen && (
                    <div className="mt-2 ml-1 pl-3 border-l-2 border-[#1E3A5F]/35 dark:border-sky-400/40 pb-1">
                      <div className="font-mono text-xs text-slate-700 dark:text-slate-300 tabular-nums mb-2">
                        {unit.objectiveCount} Objective · {unit.shortCount} Short · {unit.longCount}{' '}
                        Long
                      </div>
                      <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                        {unit.chapters.map((chapter) => (
                          <div
                            key={chapter.code}
                            className="flex items-center justify-between gap-2 font-mono text-xs text-slate-700 dark:text-slate-300 tabular-nums"
                          >
                            <span className="truncate">{highlightMatch(chapter.code, searchQuery)}</span>
                            <span className="font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0">
                              {chapter.questions} Qs
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>

          {book.units.length > 5 && normalizedQuery.length === 0 && (
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              aria-expanded={expanded}
              className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-[#1E3A5F] hover:text-[#152B47] dark:text-sky-300 dark:hover:text-sky-200 cursor-pointer py-1.5 rounded-md"
            >
              {expanded ? (
                <>
                  Show fewer units
                  <ChevronUp className="h-4 w-4" aria-hidden="true" />
                </>
              ) : (
                <>
                  Show {hiddenCount} more {hiddenCount === 1 ? 'unit' : 'units'}
                  <ChevronDown className="h-4 w-4" aria-hidden="true" />
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Action Footer */}
      <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-4 border-t border-slate-100 dark:border-slate-800/80 bg-slate-50 dark:bg-[#0D1627] rounded-b-xl">
        <div className="flex items-center justify-between mb-3 min-h-[22px]">
          <span
            className="font-mono text-xs text-slate-700 dark:text-slate-300 truncate pr-2"
            title={book.downloadFilename}
          >
            {book.downloadFilename}
          </span>
          {isDownloaded && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 dark:text-emerald-300 whitespace-nowrap shrink-0">
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              Saved
            </span>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onDownload(book)}
            disabled={isDownloading}
            className="flex-1 inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-lg bg-[#1E3A5F] hover:bg-[#152B47] dark:bg-sky-400 dark:hover:bg-sky-300 text-white dark:text-slate-950 text-sm font-semibold active:scale-[0.99] disabled:opacity-75 disabled:cursor-wait transition-all cursor-pointer whitespace-nowrap"
          >
            {isDownloading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Saving PDF…
              </>
            ) : (
              <>
                <Download className="h-4 w-4" aria-hidden="true" />
                Download PDF
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => onPreview(book)}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2.5 rounded-lg bg-white dark:bg-[#162238] border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-[#1E2E4A] hover:border-slate-400 dark:hover:border-slate-600 active:scale-[0.99] transition-all cursor-pointer whitespace-nowrap shrink-0"
            aria-label={`Preview ${book.englishTitle}`}
          >
            <Eye className="h-4 w-4" aria-hidden="true" />
            Preview
          </button>
        </div>
      </div>
    </article>
  );
});
