"use client";

export const MAX_EXTRACTED_TEXT_CHARS = 40000;

let workerConfigured = false;

export async function extractPdfText(
  buf: ArrayBuffer,
  maxChars = MAX_EXTRACTED_TEXT_CHARS,
): Promise<string> {
  if (typeof window === "undefined") return "";

  try {
    const pdfjs = await import("pdfjs-dist");
    if (!workerConfigured) {
      pdfjs.GlobalWorkerOptions.workerSrc = new URL(
        "pdfjs-dist/build/pdf.worker.min.mjs",
        import.meta.url,
      ).toString();
      workerConfigured = true;
    }

    // Clone bytes so transferring to the PDF.js worker never detaches caller's ArrayBuffer
    const data = new Uint8Array(buf.slice(0));
    const loadingTask = pdfjs.getDocument({
      data,
      useSystemFonts: true,
    });
    const doc = await loadingTask.promise;

    try {
      const parts: string[] = [];
      let totalLen = 0;

      for (let pageNum = 1; pageNum <= doc.numPages; pageNum++) {
        const page = await doc.getPage(pageNum);
        const textContent = await page.getTextContent();
        const pagePieces: string[] = [];
        for (const item of textContent.items) {
          if ("str" in item && typeof item.str === "string" && item.str) {
            pagePieces.push(item.str);
          }
        }
        const pageText = pagePieces.join(" ").replace(/\s+/g, " ").trim();
        if (pageText) {
          parts.push(pageText);
          totalLen += pageText.length + 1;
        }
        page.cleanup();
        if (totalLen >= maxChars) break;
      }

      return parts
        .join("\n")
        .replace(/\0/g, "")
        .trim()
        .slice(0, maxChars);
    } finally {
      await loadingTask.destroy();
    }
  } catch {
    return "";
  }
}
