/** Same-origin API path used to stream a stored PDF for preview/download. */
export function pdfFileApiPath(docKey: string): string {
  return `/api/documents/file?doc_key=${encodeURIComponent(docKey)}`;
}

/**
 * Accept only blob: URLs or same-origin /api/documents/file URLs.
 * Blocks javascript:/data:/external embeds in the modal.
 */
export function safePdfPreviewUrl(
  url: string | undefined,
  origin: string = typeof window !== "undefined" ? window.location.origin : "",
): string {
  if (typeof url !== "string" || !url) return "";
  if (url.startsWith("blob:")) return url;

  try {
    const parsed = new URL(url, origin || "http://localhost");
    if (origin && parsed.origin !== origin) return "";
    if (parsed.pathname !== "/api/documents/file") return "";
    if (!parsed.searchParams.get("doc_key")) return "";
    return `${parsed.pathname}${parsed.search}`;
  } catch {
    return "";
  }
}
