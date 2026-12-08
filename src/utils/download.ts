import { StudyBook } from '../data/pdfs';

/**
 * Triggers a clean browser file download for a bundled same-origin PDF.
 * Uses fetch -> Blob -> ObjectURL so the saved filename is always clean
 * (e.g. NCC_Book2_Prashn_Uttar.pdf), with direct anchor fallback.
 */
export async function triggerPdfDownload(book: StudyBook): Promise<void> {
  try {
    const response = await fetch(book.url);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const blob = await response.blob();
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
    }, 4000);
  } catch {
    // Fallback to direct anchor download if fetch/blob fails in restricted browsers
    const anchor = document.createElement('a');
    anchor.href = book.url;
    anchor.download = book.downloadFilename;
    anchor.rel = 'noopener noreferrer';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
  }
}
