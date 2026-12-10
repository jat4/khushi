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

interface BookAccentTheme {
  topBar: string;
  cardHoverBorder: string;
  iconBox: string;
  accentText: string;
  unitHoverText: string;
  expandLink: string;
}

const BOOK_ACCENTS: Record<number, BookAccentTheme> = {
  2: {
    topBar: 'bg-[#1E3A5F] dark:bg-sky-400',
    cardHoverBorder: 'hover:border-[#1E3A5F]/45 dark:hover:border-sky-400/40',
    iconBox:
      'bg-[#1E3A5F]/10 text-[#1E3A5F] dark:bg-sky-400/15 dark:text-sky-300 group-hover:bg-[#1E3A5F] group-hover:text-white dark:group-hover:bg-sky-400 dark:group-hover:text-slate-950',
    accentText: 'text-[#1E3A5F] dark:text-sky-300',
    unitHoverText: 'group-hover/unit:text-[#1E3A5F] dark:group-hover/unit:text-sky-300',
    expandLink: 'text-[#1E3A5F] hover:text-[#152B47] dark:text-sky-300 dark:hover:text-sky-200',
  },
  4: {
    topBar: 'bg-[#0F5E59] dark:bg-teal-400',
    cardHoverBorder: 'hover:border-[#0F5E59]/45 dark:hover:border-teal-400/40',
    iconBox:
      'bg-[#0F5E59]/10 text-[#0F5E59] dark:bg-teal-400/15 dark:text-teal-300 group-hover:bg-[#0F5E59] group-hover:text-white dark:group-hover:bg-teal-400 dark:group-hover:text-slate-950',
    accentText: 'text-[#0F5E59] dark:text-teal-300',
    unitHoverText: 'group-hover/unit:text-[#0F5E59] dark:group-hover/unit:text-teal-300',
    expandLink: 'text-[#0F5E59] hover:text-[#0A4541] dark:text-teal-300 dark:hover:text-teal-200',
  },
  6: {
    topBar: 'bg-[#3730A3] dark:bg-indigo-400',
    cardHoverBorder: 'hover:border-[#3730A3]/45 dark:hover:border-indigo-400/40',
    iconBox:
      'bg-[#3730A3]/10 text-[#3730A3] dark:bg-indigo-400/15 dark:text-indigo-300 group-hover:bg-[#3730A3] group-hover:text-white dark:group-hover:bg-indigo-400 dark:group-hover:text-slate-950',
    accentText: 'text-[#3730A3] dark:text-indigo-300',
    unitHoverText: 'group-hover/unit:text-[#3730A3] dark:group-hover/unit:text-indigo-300',
    expandLink: 'text-[#3730A3] hover:text-[#2B2582] dark:text-indigo-300 dark:hover:text-indigo-200',
  },
};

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
  const accent = BOOK_ACCENTS[book.bookNumber] ?? BOOK_ACCENTS[2];

  return (
    <article
      className={`group w-full max-w-full min-w-0 overflow-hidden flex flex-col bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-slate-800 rounded-xl transition-all duration-200 ${accent.cardHoverBorder} hover:shadow-[0_6px_20px_rgba(15,23,42,0.06)] dark:hover:shadow-[0_8px_28px_rgba(0,0,0,0.35)] shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:shadow-none`}
    >
      {/* Subtle Book-Wise Editorial Top Accent Hairline */}
      <div className={`h-[3px] w-full shrink-0 ${accent.topBar}`} aria-hidden="true" />

      {/* Volume Header */}
      <div className="px-4 sm:px-6 pt-4 sm:pt-5 pb-3.5 sm:pb-4 border-b border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2.5 min-w-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${accent.iconBox}`}
          >
            <FileText className="h-4 w-4" aria-hidden="true" />
          </span>
          <span
            className={`font-display text-sm font-bold tracking-tight whitespace-nowrap ${accent.accentText}`}
          >
            Book {book.bookNumber}
          </span>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {isDownloaded && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 dark:text-emerald-300 whitespace-nowrap">
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              Saved
            </span>
          )}
          <span className="text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300 tabular-nums whitespace-nowrap">
            {book.pages} Pages
          </span>
        </div>
      </div>

      {/* Title & Units */}
      <div className="p-4 sm:p-6 flex-1 flex flex-col min-w-0">
        <h3 className="text-lg font-bold text-slate-900 dark:text-slate-50 leading-snug tracking-tight text-balance [overflow-wrap:anywhere]">
          {highlightMatch(book.hindiTitle, searchQuery)}
        </h3>

        <p className="mt-1 text-base text-slate-600 dark:text-slate-300 leading-relaxed [overflow-wrap:anywhere]">
          {highlightMatch(book.englishTitle, searchQuery)}
        </p>

        {/* Clean Book Stats & Breakdown */}
        <div className="mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-800/80 space-y-1 tabular-nums">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            <span className={`font-display font-bold ${accent.accentText}`}>
              {book.totalQuestions.toLocaleString('en-US')} Questions
            </span>
            <span className="text-slate-400 dark:text-slate-600" aria-hidden="true">
              ·
            </span>
            <span className="font-medium">{book.units.length} Units</span>
            <span className="text-slate-400 dark:text-slate-600" aria-hidden="true">
              ·
            </span>
            <span className="font-medium">{book.totalChapters} Chapters</span>
          </div>
          <div className="text-xs font-medium text-slate-600 dark:text-slate-400">
            {book.objectiveQuestions} Objective · {book.shortQuestions} Short ·{' '}
            {book.longQuestions} Long
          </div>
        </div>

        {/* Unit List */}
        <div className="mt-3 pt-2 border-t border-slate-100 dark:border-slate-800/80 flex-1">

          <ul className="divide-y divide-slate-100 dark:divide-slate-800/70">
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
                  className={`py-1 transition-colors ${
                    isUnitMatch ? 'bg-amber-50 dark:bg-amber-400/15 px-2 rounded-lg' : ''
                  }`}
                >
                  <button
                    type="button"
                    onClick={() =>
                      setOpenUnitCode((prev) => (prev === unit.code ? null : unit.code))
                    }
                    aria-expanded={isUnitOpen}
                    className="w-full min-h-[48px] text-left flex items-center justify-between gap-3 py-2 px-1.5 rounded-lg cursor-pointer group/unit hover:bg-slate-50 dark:hover:bg-slate-800/40 active:bg-slate-100 dark:active:bg-slate-800/70 transition-colors"
                  >
                    <div className="min-w-0">
                      <div
                        className={`text-sm font-medium text-slate-900 dark:text-slate-100 ${accent.unitHoverText} transition-colors leading-snug`}
                      >
                        <span className="text-slate-700 dark:text-slate-300 font-normal mr-1.5">
                          {unit.code}:
                        </span>
                        {highlightMatch(unit.hindiTitle, searchQuery)}
                      </div>
                      <div className="text-sm text-slate-700 dark:text-slate-300 mt-0.5 leading-snug">
                        {highlightMatch(unit.englishTitle, searchQuery)}
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="inline-flex items-center gap-1 text-sm font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap tabular-nums">
                        <span>{unit.questionCount} Qs</span>
                        {isUnitOpen ? (
                          <ChevronUp
                            className="h-4 w-4 text-slate-700 dark:text-slate-300"
                            aria-hidden="true"
                          />
                        ) : (
                          <ChevronDown
                            className="h-4 w-4 text-slate-700 dark:text-slate-300"
                            aria-hidden="true"
                          />
                        )}
                      </div>
                      <div className="text-xs font-medium text-slate-600 dark:text-slate-300 whitespace-nowrap tabular-nums">
                        {unit.range}
                      </div>
                    </div>
                  </button>

                  {isUnitOpen && (
                    <div className="mt-1 mb-2 p-3 rounded-lg bg-slate-50 dark:bg-[#0D1627] border border-slate-200/80 dark:border-slate-800">
                      <div className="text-xs font-medium text-slate-600 dark:text-slate-300 tabular-nums mb-2">
                        {unit.objectiveCount} Objective · {unit.shortCount} Short · {unit.longCount}{' '}
                        Long
                      </div>
                      <div className="grid grid-cols-2 gap-x-3 sm:gap-x-4 gap-y-1.5">
                        {unit.chapters.map((chapter) => (
                          <div
                            key={chapter.code}
                            className="min-w-0 flex items-center justify-between gap-1.5 text-xs text-slate-700 dark:text-slate-300 tabular-nums"
                          >
                            <span className="min-w-0 truncate font-medium">
                              {highlightMatch(chapter.code, searchQuery)}
                            </span>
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
              className={`mt-2 w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center sm:justify-start gap-1.5 px-2 sm:px-0 text-sm font-semibold ${accent.expandLink} cursor-pointer rounded-lg active:bg-slate-100 dark:active:bg-slate-800/70 transition-colors`}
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
      <div className="px-4 sm:px-6 py-4 border-t border-slate-100 dark:border-slate-800/80 bg-slate-50 dark:bg-[#0D1627] rounded-b-xl">
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => onDownload(book)}
            disabled={isDownloading}
            className="flex-1 min-w-0 inline-flex items-center justify-center gap-1.5 sm:gap-2 min-h-[48px] px-3 sm:px-4 py-2.5 rounded-lg bg-[#1E3A5F] hover:bg-[#152B47] dark:bg-sky-400 dark:hover:bg-sky-300 text-white dark:text-slate-950 text-sm font-semibold active:scale-[0.98] disabled:opacity-75 disabled:cursor-wait transition-all cursor-pointer whitespace-nowrap"
          >
            {isDownloading ? (
              <>
                <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
                <span className="truncate">Saving PDF…</span>
              </>
            ) : (
              <>
                <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="min-[360px]:hidden">Download</span>
                <span className="hidden min-[360px]:inline">Download PDF</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => onPreview(book)}
            className="inline-flex items-center justify-center gap-1.5 min-h-[48px] px-3 sm:px-3.5 py-2.5 rounded-lg bg-white dark:bg-[#162238] border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-[#1E2E4A] hover:border-slate-400 dark:hover:border-slate-600 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap shrink-0"
            aria-label={`Preview ${book.englishTitle}`}
          >
            <Eye className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Preview</span>
          </button>
        </div>
      </div>
    </article>
  );
});
