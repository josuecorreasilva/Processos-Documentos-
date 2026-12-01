import { extractProcessNumber, normalizeSearchText } from "./search";
import type { SignedDocument } from "./types";

const IGNORED_STATUSES_NORM = new Set(["naoassinado", "assinadooutro"]);

export function isIgnoredStatus(status: string): boolean {
  const norm = normalizeSearchText(status).replace(/[^a-z0-9]/g, "");
  return IGNORED_STATUSES_NORM.has(norm);
}

export function cleanWindowsPath(filePath: string): string {
  const s = String(filePath || "").trim();
  if (/^\\\\\?\\UNC\\/i.test(s)) {
    return `\\\\${s.slice(8)}`;
  }
  if (s.startsWith("\\\\?\\")) {
    return s.slice(4);
  }
  return s;
}

export function baseName(filePath: string): string {
  const cleaned = cleanWindowsPath(filePath).replace(/[\\/]+$/, "");
  if (!cleaned || /^[a-z]:$/i.test(cleaned)) return "";
  return cleaned.split(/[\\/]/).pop() ?? "";
}

export function deriveData(dataHora: string, modificado = ""): string {
  const normalizeDate = (raw: string): string => {
    const s = String(raw || "").trim();
    if (!s) return "";
    // ISO: YYYY-MM-DD (optionally followed by time)
    const iso = s.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})\b/);
    if (iso) {
      return `${iso[1]}-${iso[2].padStart(2, "0")}-${iso[3].padStart(2, "0")}`;
    }
    // Brazilian: DD/MM/YYYY or DD-MM-YYYY (optionally followed by time)
    const br = s.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})\b/);
    if (br) {
      return `${br[3]}-${br[2].padStart(2, "0")}-${br[1].padStart(2, "0")}`;
    }
    return s.slice(0, 10);
  };

  return normalizeDate(dataHora) || normalizeDate(modificado);
}

export function makeDocKey(sha256: string, nome: string): string {
  return `${sha256.toLowerCase()}|${nome}`;
}

export function decodeCsvBuffer(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  if (bytes.length === 0) return "";

  // UTF-8 BOM
  if (
    bytes.length >= 3 &&
    bytes[0] === 0xef &&
    bytes[1] === 0xbb &&
    bytes[2] === 0xbf
  ) {
    return new TextDecoder("utf-8").decode(bytes.subarray(3));
  }
  // UTF-16 LE BOM
  if (bytes.length >= 2 && bytes[0] === 0xff && bytes[1] === 0xfe) {
    return new TextDecoder("utf-16le").decode(bytes.subarray(2));
  }
  // UTF-16 BE BOM
  if (bytes.length >= 2 && bytes[0] === 0xfe && bytes[1] === 0xff) {
    return new TextDecoder("utf-16be").decode(bytes.subarray(2));
  }

  // Heuristic for BOM-less UTF-16 LE (common in PowerShell redirects)
  const sampleLen = Math.min(bytes.length, 64);
  if (sampleLen >= 4) {
    let oddNulls = 0;
    let evenNulls = 0;
    for (let i = 0; i < sampleLen; i++) {
      if (bytes[i] === 0) {
        if (i % 2 === 1) oddNulls++;
        else evenNulls++;
      }
    }
    if (oddNulls >= sampleLen / 4 && evenNulls === 0) {
      return new TextDecoder("utf-16le").decode(bytes);
    }
    if (evenNulls >= sampleLen / 4 && oddNulls === 0) {
      return new TextDecoder("utf-16be").decode(bytes);
    }
  }

  // Try strict UTF-8 first; if invalid UTF-8 bytes exist (Windows-1252 / Latin-1), decode as windows-1252
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    try {
      return new TextDecoder("windows-1252").decode(bytes);
    } catch {
      return new TextDecoder("utf-8").decode(bytes);
    }
  }
}

function countDelimiterOutsideQuotes(line: string, delim: string): number {
  let count = 0;
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"') {
        if (line[i + 1] === '"') i++;
        else inQuotes = false;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delim) {
      count++;
    }
  }
  return count;
}

export function parseCSV(input: string): string[][] {
  let text = input;
  if (text.charCodeAt(0) === 0xfeff) {
    text = text.slice(1);
  }

  // Strip leading blank lines, Excel "sep=;"/"sep=," directives, and PowerShell "#TYPE ..." lines
  let forcedSep: string | null = null;
  while (text.length > 0) {
    const nl = text.search(/\r?\n/);
    const firstLine = (nl >= 0 ? text.slice(0, nl) : text).trim();
    const rest =
      nl >= 0
        ? text.slice(nl + (text[nl] === "\r" && text[nl + 1] === "\n" ? 2 : 1))
        : "";

    if (firstLine === "") {
      text = rest;
      continue;
    }
    const sepDirective = firstLine.match(/^"?sep=([;,\t])"?$/i);
    if (sepDirective) {
      forcedSep = sepDirective[1];
      text = rest;
      continue;
    }
    if (/^"?#TYPE\s+/i.test(firstLine)) {
      text = rest;
      continue;
    }
    break;
  }

  if (!text) return [];

  const firstLine = text.split(/\r?\n/, 1)[0] || "";
  let sep = forcedSep;
  if (!sep) {
    const sc = countDelimiterOutsideQuotes(firstLine, ";");
    const cc = countDelimiterOutsideQuotes(firstLine, ",");
    const tc = countDelimiterOutsideQuotes(firstLine, "\t");
    if (sc >= cc && sc >= tc && sc > 0) {
      sep = ";";
    } else if (tc > cc && tc > sc) {
      sep = "\t";
    } else {
      sep = ",";
    }
  }

  const out: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += c;
      }
    } else if (c === '"' && field === "") {
      inQuotes = true;
    } else if (c === sep) {
      row.push(field);
      field = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") {
        i++;
      }
      row.push(field);
      field = "";
      if (row.length > 1 || row[0].trim() !== "") {
        out.push(row);
      }
      row = [];
    } else {
      field += c;
    }
  }

  if (field !== "" || row.length > 0) {
    row.push(field);
    if (row.length > 1 || row[0].trim() !== "") {
      out.push(row);
    }
  }
  return out;
}

function normHeader(s: string): string {
  return String(s)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]/g, "");
}

function findHeaderIndex(headers: string[], aliases: string[]): number {
  for (const alias of aliases) {
    const idx = headers.indexOf(alias);
    if (idx >= 0) return idx;
  }
  return -1;
}

export interface CsvParseSummary {
  rows: SignedDocument[];
  totalDataLines: number;
  ignoredCount: number;
}

export function csvToRowsWithSummary(table: string[][]): CsvParseSummary {
  if (!table.length) {
    return { rows: [], totalDataLines: 0, ignoredCount: 0 };
  }
  const headers = table[0].map(normHeader);

  const ix = {
    datahora: findHeaderIndex(headers, [
      "datahora",
      "data",
      "dataregistro",
      "datetime",
    ]),
    origem: findHeaderIndex(headers, ["origem", "caminhoorigem", "caminho"]),
    destino: findHeaderIndex(headers, ["destino", "caminhodestino"]),
    documento: findHeaderIndex(headers, [
      "documento",
      "nome",
      "arquivo",
      "nomearquivo",
    ]),
    status: findHeaderIndex(headers, ["status", "situacao"]),
    metodo: findHeaderIndex(headers, [
      "metododeteccao",
      "metododedeteccao",
      "metodedeteccao",
      "metodo",
    ]),
    assinante: findHeaderIndex(headers, [
      "assinanteencontrado",
      "assinante",
      "titular",
    ]),
    sha256: findHeaderIndex(headers, ["sha256", "hashsha256", "hash"]),
    detalhes: findHeaderIndex(headers, [
      "detalhes",
      "observacao",
      "observacoes",
      "nota",
    ]),
    processo: findHeaderIndex(headers, [
      "processo",
      "numeroprocesso",
      "processnumber",
      "sei",
    ]),
  };

  if (
    ix.status < 0 &&
    ix.origem < 0 &&
    ix.destino < 0 &&
    ix.documento < 0
  ) {
    const preview = table[0].slice(0, 6).join(", ");
    throw new Error(
      `Cabeçalho inválido (colunas lidas: ${preview || "vazio"}). Esperado: DataHora, Origem, Destino, Status, MetodoDeteccao, AssinanteEncontrado, SHA256, Detalhes.`,
    );
  }

  const get = (r: string[], index: number) =>
    index >= 0 && index < r.length ? r[index] : "";

  const res: SignedDocument[] = [];
  const dataLines = table.slice(1);
  let ignoredCount = 0;

  for (const r of dataLines) {
    const st = get(r, ix.status).trim();
    if (isIgnoredStatus(st)) {
      ignoredCount++;
      continue;
    }

    const dest = cleanWindowsPath(get(r, ix.destino));
    const orig = cleanWindowsPath(get(r, ix.origem));
    const docField = get(r, ix.documento).trim();
    const nome = (baseName(dest || orig) || baseName(docField) || docField).trim();
    if (!nome) continue;

    const dataHora = get(r, ix.datahora).trim();
    const sha256 = get(r, ix.sha256).trim().toLowerCase();
    const explicitProc = get(r, ix.processo).trim();
    const processNumber =
      explicitProc ||
      extractProcessNumber({
        nome,
        destino: dest,
        origem: orig,
      });

    res.push({
      doc_key: makeDocKey(sha256, nome),
      nome,
      data_hora: dataHora,
      data: deriveData(dataHora),
      origem: orig,
      destino: dest,
      status: st || "Copiado",
      metodo: get(r, ix.metodo).trim(),
      assinante: get(r, ix.assinante).trim(),
      sha256,
      detalhes: get(r, ix.detalhes).trim(),
      tamanho: null,
      modificado: "",
      verificacao: "",
      process_number: processNumber,
      content_text: "",
    });
  }

  return {
    rows: res,
    totalDataLines: dataLines.length,
    ignoredCount,
  };
}

export function csvToRows(table: string[][]): SignedDocument[] {
  return csvToRowsWithSummary(table).rows;
}

function escapeCsvCell(value: string | null | undefined): string {
  const s = String(value == null ? "" : value);
  return /[;"\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function buildExportCsv(rows: SignedDocument[]): string {
  const head = [
    "Processo",
    "Documento",
    "Data",
    "Situacao",
    "MetodoDeteccao",
    "AssinanteEncontrado",
    "SHA256",
    "Origem",
    "Destino",
    "Detalhes",
  ];
  const lines = [
    head.join(";"),
    ...rows.map((r) =>
      [
        r.process_number,
        r.nome,
        r.data,
        r.status,
        r.metodo,
        r.assinante,
        r.sha256,
        r.origem,
        r.destino,
        r.detalhes,
      ]
        .map(escapeCsvCell)
        .join(";"),
    ),
  ];
  return `\uFEFF${lines.join("\r\n")}\r\n`;
}
