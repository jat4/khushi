import { StudyBook } from '../data/pdfs';

export interface DownloadResult {
  ok: boolean;
  error?: string;
}

/**
 * Triggers a reliable browser file download for a bundled PDF.
 * Validates the fetched response is not an HTML fallback page, wraps bytes in a
 * typed application/pdf Blob for clean filenames, and keeps the ObjectURL alive
 * long enough for mobile browsers (including iOS Safari confirmation sheets).
 */
class HttpDownloadError extends Error {}

export async function triggerPdfDownload(book: StudyBook): Promise<DownloadResult> {
  try {
    const response = await fetch(book.url, { cache: 'default' });
    if (!response.ok) {
      throw new HttpDownloadError(`Unable to fetch PDF (HTTP ${response.status}).`);
    }

    const contentType = (response.headers.get('content-type') || '').toLowerCase();
    if (contentType.includes('text/html')) {
      throw new HttpDownloadError('PDF file could not be verified. Please open Preview to save.');
    }

    const buffer = await response.arrayBuffer();
    if (buffer.byteLength === 0) {
      throw new HttpDownloadError('Downloaded PDF file is empty. Please try again.');
    }

    const blob = new Blob([buffer], { type: 'application/pdf' });
    const objectUrl = URL.createObjectURL(blob);

    const anchor = document.createElement('a');
    anchor.href = objectUrl;
    anchor.download = book.downloadFilename;
    anchor.rel = 'noopener noreferrer';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);

    window.setTimeout(() => {
      URL.revokeObjectURL(objectUrl);
    }, 60_000);

    return { ok: true };
  } catch (err) {
    if (err instanceof HttpDownloadError) {
      return {
        ok: false,
        error: err.message,
      };
    }
    // Fallback to direct anchor download only if fetch/blob fails in restricted webviews
    try {
      const anchor = document.createElement('a');
      anchor.href = book.url;
      anchor.download = book.downloadFilename;
      anchor.rel = 'noopener noreferrer';
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      return { ok: true };
    } catch {
      return {
        ok: false,
        error: 'Download could not start. Please try again or open Preview to save.',
      };
    }
  }
}
