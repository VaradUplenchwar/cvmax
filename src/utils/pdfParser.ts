import * as pdfjsLib from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl;

export interface ParsedDocumentResult {
  text: string;
  pageCount?: number;
  warning?: string;
}

export class ScannedPdfError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ScannedPdfError';
  }
}

export async function extractTextFromPdf(file: File): Promise<ParsedDocumentResult> {
  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
  const pdf = await loadingTask.promise;

  const pageTexts: string[] = [];

  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum += 1) {
    const page = await pdf.getPage(pageNum);
    const content = await page.getTextContent();

    const lines: string[] = [];
    let currentLine = '';
    let lastY: number | null = null;

    for (const item of content.items) {
      if (!('str' in item)) continue;
      const textItem = item as { str: string; transform?: number[]; hasEOL?: boolean };
      const y = Array.isArray(textItem.transform) ? Math.round(textItem.transform[5]) : null;

      if (lastY !== null && y !== null && Math.abs(y - lastY) > 4) {
        if (currentLine.trim()) lines.push(currentLine.trim());
        currentLine = textItem.str;
      } else {
        currentLine = currentLine
          ? `${currentLine}${currentLine.endsWith(' ') || textItem.str.startsWith(' ') ? '' : ' '}${textItem.str}`
          : textItem.str;
      }

      if (textItem.hasEOL) {
        if (currentLine.trim()) lines.push(currentLine.trim());
        currentLine = '';
      }
      lastY = y;
    }

    if (currentLine.trim()) {
      lines.push(currentLine.trim());
    }

    pageTexts.push(lines.join('\n'));
  }

  const combined = pageTexts.join('\n\n').trim();
  const alphaNumericCount = combined.replace(/[^A-Za-z0-9]/g, '').length;

  if (alphaNumericCount < 25) {
    throw new ScannedPdfError(
      'No extractable text was found in this PDF. It appears to be a scanned or image-only document. OCR is not currently supported—please paste your resume text manually below.',
    );
  }

  return {
    text: combined,
    pageCount: pdf.numPages,
  };
}
