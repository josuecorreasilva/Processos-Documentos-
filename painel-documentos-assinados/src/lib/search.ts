export interface TextSnippet {
  before: string;
  match: string;
  after: string;
  prefixEllipsis: boolean;
  suffixEllipsis: boolean;
}

export function normalizeSearchText(input: string): string {
  return String(input || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export function tokenizeSearchQuery(query: string): string[] {
  return normalizeSearchText(query)
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

export function matchesSearchTerms(
  haystackNormalized: string,
  terms: string[],
): boolean {
  if (terms.length === 0) return true;
  return terms.every((term) => haystackNormalized.includes(term));
}

function buildNormalizedIndexMap(original: string): {
  norm: string;
  origStarts: number[];
  origEnds: number[];
} {
  let norm = "";
  const origStarts: number[] = [];
  const origEnds: number[] = [];

  for (let i = 0; i < original.length; i++) {
    const ch = original[i];
    const stripped = ch
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
    for (let j = 0; j < stripped.length; j++) {
      norm += stripped[j];
      origStarts.push(i);
      origEnds.push(i + 1);
    }
  }
  return { norm, origStarts, origEnds };
}

export function findMatchSnippet(
  original: string,
  query: string,
  radius = 85,
): TextSnippet | null {
  const cleanOriginal = String(original || "").trim();
  const cleanQuery = normalizeSearchText(query).trim();
  if (!cleanOriginal || !cleanQuery) return null;

  const { norm, origStarts, origEnds } = buildNormalizedIndexMap(cleanOriginal);
  let matchNormStart = norm.indexOf(cleanQuery);
  let matchNormLen = cleanQuery.length;

  if (matchNormStart < 0) {
    const terms = cleanQuery.split(/\s+/).filter(Boolean);
    for (const term of terms) {
      const idx = norm.indexOf(term);
      if (idx >= 0) {
        matchNormStart = idx;
        matchNormLen = term.length;
        break;
      }
    }
  }

  if (matchNormStart < 0 || matchNormLen === 0) return null;

  const origMatchStart = origStarts[matchNormStart] ?? 0;
  const origMatchEnd =
    origEnds[matchNormStart + matchNormLen - 1] ?? cleanOriginal.length;

  const sliceStart = Math.max(0, origMatchStart - radius);
  const sliceEnd = Math.min(cleanOriginal.length, origMatchEnd + radius);

  return {
    before: cleanOriginal.slice(sliceStart, origMatchStart),
    match: cleanOriginal.slice(origMatchStart, origMatchEnd),
    after: cleanOriginal.slice(origMatchEnd, sliceEnd),
    prefixEllipsis: sliceStart > 0,
    suffixEllipsis: sliceEnd < cleanOriginal.length,
  };
}

function looksLikeDateOnly(candidate: string): boolean {
  const c = candidate.trim();
  // DD/MM/YYYY, DD-MM-YYYY, DD.MM.YYYY
  if (/^(?:0?[1-9]|[12]\d|3[01])[./-](?:0?[1-9]|1[0-2])[./-](?:19|20)\d{2}$/.test(c)) {
    return true;
  }
  // YYYY-MM-DD, YYYY/MM/DD, YYYY.MM.DD
  if (/^(?:19|20)\d{2}[./-](?:0?[1-9]|1[0-2])[./-](?:0?[1-9]|[12]\d|3[01])$/.test(c)) {
    return true;
  }
  return false;
}

const GENERIC_FOLDERS = new Set([
  "documentos assinados",
  "documentos",
  "assinados",
  "downloads",
  "desktop",
  "users",
  "usuarios",
  "home",
  "tmp",
  "temp",
  "arquivos",
  "pdfs",
  "pdf",
  "processos",
  "saida",
  "out",
  "docs",
  "meus documentos",
  "onedrive",
  "google drive",
]);

function cleanCandidate(value: string): string {
  return value.replace(/^[\s:#-]+|[\s.,;:#-]+$/g, "").slice(0, 120);
}

function matchFromText(text: string): string {
  if (!text) return "";

  // 1. CNJ judicial standard: 0001234-56.2026.8.26.0100
  const cnjMatch = text.match(/\b\d{7}-\d{2}\.\d{4}\.\d\.\d{2}\.\d{4}\b/);
  if (cnjMatch) return cleanCandidate(cnjMatch[0]);

  // 2. SEI / NUP standard: 25000.123456/2026-12 or 00123.004567/2025-89
  const seiMatch = text.match(/\b\d{4,6}\.\d{4,8}\/\d{4}-\d{2}\b/);
  if (seiMatch) return cleanCandidate(seiMatch[0]);

  // 2. Explicit Processo / Protocolo / SEI / MemDoc label
  const labeledPatterns = [
    /\bprocesso(?:\s+(?:administrativo|eletr[oô]nico|sei|licitatorio|licitat[oó]rio))?(?:\s*n[º°.]*)?\s*[:#-]?\s*(\d[\d./-]{3,24}\d)\b/i,
    /\bproc\.?(?:\s*n[º°.]*)?\s*[:#-]?\s*(\d[\d./-]{3,24}\d)\b/i,
    /\bprotocolo(?:\s*n[º°.]*)?\s*[:#-]?\s*(\d[\d./-]{3,24}\d)\b/i,
    /\bsei(?:\s*n[º°.]*)?\s*[:#-]?\s*(\d[\d./-]{4,24}\d)\b/i,
    /\b(?:pa|pe|memdoc)\s*(?:n[º°.]*)?\s*[:#-]?\s*(\d{2,8}[./-]\d{2,6}(?:-\d{1,3})?)\b/i,
  ];
  for (const re of labeledPatterns) {
    const m = text.match(re);
    if (m?.[1] && !looksLikeDateOnly(m[1])) {
      return cleanCandidate(m[1]);
    }
  }

  return "";
}

function matchFromFilenameOrPath(raw: string): string {
  if (!raw) return "";

  // 1. CNJ judicial standard in filename/path
  const cnj = raw.match(/(?:^|[^\d])(\d{7}-\d{2}\.\d{4}\.\d\.\d{2}\.\d{4})(?:[^\d]|$)/);
  if (cnj?.[1]) return cleanCandidate(cnj[1]);

  // 2. SEI / NUP with slash or hyphen/underscore substitute in filenames
  const sei = raw.match(/(?:^|[^\d])(\d{4,6}\.\d{4,8}[/_-]\d{4}-\d{2})(?:[^\d]|$)/);
  if (sei?.[1]) return cleanCandidate(sei[1].replace("_", "/"));

  // 2. Explicit labeled code in filename/path
  const labeled = raw.match(
    /(?:processo|proc|protocolo|sei|pa|pe|memorando|memo)[_\s.-]*(?:n[º°]?[_\s.-]*)?(\d{2,8}[./_-]\d{2,6}(?:[._-]\d{1,3})?)/i,
  );
  if (labeled?.[1] && !looksLikeDateOnly(labeled[1])) {
    return cleanCandidate(labeled[1].replace(/_/g, "/"));
  }

  // 3. Number + 4-digit year (e.g. 12345-2026 or 2026-001234), excluding dates
  const yearNum = raw.match(
    /(?:^|[^\d])((?:\d{3,8}[/_-]20\d{2})|(?:20\d{2}[/_-]\d{3,8}))(?:[^\d]|$)/,
  );
  if (yearNum?.[1] && !looksLikeDateOnly(yearNum[1])) {
    return cleanCandidate(yearNum[1].replace(/_/g, "/"));
  }

  return "";
}

function folderFallback(pathStr: string): string {
  if (!pathStr) return "";
  const parts = pathStr
    .split(/[\\/]/)
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length < 2) return "";
  // Inspect parent directory (just before filename)
  const parent = parts[parts.length - 2];
  if (!parent || /^[a-z]:$/i.test(parent)) return "";
  if (GENERIC_FOLDERS.has(normalizeSearchText(parent))) return "";
  if (/\d/.test(parent) && parent.length <= 80) {
    return cleanCandidate(parent);
  }
  return "";
}

export function extractProcessNumber(params: {
  contentText?: string;
  nome?: string;
  destino?: string;
  origem?: string;
  relativePath?: string;
}): string {
  const fromContent = matchFromText(params.contentText ?? "");
  if (fromContent) return fromContent;

  const fromName = matchFromFilenameOrPath(params.nome ?? "");
  if (fromName) return fromName;

  for (const p of [params.relativePath, params.destino, params.origem]) {
    if (!p) continue;
    const fromPath = matchFromFilenameOrPath(p);
    if (fromPath) return fromPath;
  }

  for (const p of [params.relativePath, params.destino, params.origem]) {
    if (!p) continue;
    const fromFolder = folderFallback(p);
    if (fromFolder) return fromFolder;
  }

  return "";
}
