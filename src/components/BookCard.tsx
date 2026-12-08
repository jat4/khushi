import { useState } from 'react';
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
      <mark key={idx} className="bg-amber-200/80 text-slate-900 rounded-xs px-0.5">
        {part}
      </mark>
    ) : (
      part
    )
  );
}

export function BookCard({
  book,
  searchQuery,
  isDownloaded,
  isDownloading,
  onDownload,
  onPreview,
}: BookCardProps) {
  const [expanded, setExpanded] = useState(false);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const visibleUnits =
    normalizedQuery.length > 0 || expanded ? book.units : book.units.slice(0, 5);
  const hiddenCount = book.units.length - visibleUnits.length;

  return (
    <article className="group flex flex-col bg-white border border-slate-200 rounded-xl transition-colors duration-200 hover:border-[#1E3A5F]/40 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      {/* Volume Header */}
      <div className="px-6 pt-5 pb-4 border-b border-slate-100 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#1E3A5F]/8 text-[#1E3A5F]">
            <FileText className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="font-mono text-xs font-semibold tracking-wider text-[#1E3A5F] uppercase whitespace-nowrap">
            {book.volumeLabel}
          </span>
        </div>

        <p className="font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap shrink-0">
          {book.pages} Pages · {book.sizeLabel}
        </p>
      </div>

      {/* Title & Units */}
      <div className="p-6 flex-1 flex flex-col">
        <p className="text-[11px] font-semibold tracking-[0.08em] uppercase text-slate-500">
          {book.categoryLabel}
        </p>

        <h3 className="mt-2 text-lg font-bold text-slate-900 leading-snug">
          {highlightMatch(book.hindiTitle, searchQuery)}
        </h3>

        <p className="mt-1 text-sm text-slate-600 leading-relaxed">
          {highlightMatch(book.englishTitle, searchQuery)}
        </p>

        {/* Unit List */}
        <div className="mt-5 pt-4 border-t border-slate-100 flex-1">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-3">
            <span className="font-semibold text-slate-700">
              Included Chapters ({book.units.length})
            </span>
            <span className="font-mono text-[11px] text-slate-400">PDF · Hindi</span>
          </div>

          <ul className="space-y-2.5">
            {visibleUnits.map((unit) => {
              const isUnitMatch =
                normalizedQuery.length > 0 &&
                `${unit.hindiTitle} ${unit.englishTitle} ${unit.range} ${unit.code}`
                  .toLowerCase()
                  .includes(normalizedQuery);

              return (
                <li
                  key={unit.code}
                  className={`flex items-start justify-between gap-3 text-sm rounded-md transition-colors ${
                    isUnitMatch ? 'bg-amber-50/70 -mx-2 px-2 py-1' : ''
                  }`}
                >
                  <div className="min-w-0">
                    <p className="font-medium text-slate-800 leading-snug">
                      <span className="text-slate-400 font-normal mr-1.5">{unit.code}:</span>
                      {highlightMatch(unit.hindiTitle, searchQuery)}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {highlightMatch(unit.englishTitle, searchQuery)}
                    </p>
                  </div>
                  <span className="font-mono text-[11px] text-slate-400 whitespace-nowrap shrink-0 pt-0.5 tabular-nums">
                    {unit.range}
                  </span>
                </li>
              );
            })}
          </ul>

          {book.units.length > 5 && normalizedQuery.length === 0 && (
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#1E3A5F] hover:text-[#152B47] cursor-pointer py-1"
            >
              {expanded ? (
                <>
                  Show fewer chapters
                  <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                </>
              ) : (
                <>
                  Show {hiddenCount} more {hiddenCount === 1 ? 'chapter' : 'chapters'}
                  <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Action Footer */}
      <div className="px-6 pb-6 pt-4 border-t border-slate-100 bg-slate-50/60 rounded-b-xl">
        <div className="flex items-center justify-between mb-3 min-h-[20px]">
          <span className="font-mono text-[11px] text-slate-500 truncate pr-2">
            {book.downloadFilename}
          </span>
          {isDownloaded && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 whitespace-nowrap shrink-0">
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              Downloaded
            </span>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onDownload(book)}
            disabled={isDownloading}
            className="flex-1 inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-lg bg-[#1E3A5F] text-white text-sm font-semibold hover:bg-[#152B47] active:bg-[#0F2036] disabled:opacity-70 transition-colors cursor-pointer whitespace-nowrap"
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
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2.5 rounded-lg bg-white border border-slate-300 text-slate-700 text-sm font-semibold hover:bg-slate-50 hover:border-slate-400 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            aria-label={`Preview ${book.englishTitle}`}
          >
            <Eye className="h-4 w-4" aria-hidden="true" />
            Preview
          </button>
        </div>
      </div>
    </article>
  );
}
