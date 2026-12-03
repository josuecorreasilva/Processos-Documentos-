import { cleanWindowsPath, isIgnoredStatus, makeDocKey } from "./csv";
import { extractProcessNumber } from "./search";

export const MAX_ITEMS_PER_REQUEST = 5000;
export const MAX_TOTAL_PER_OWNER = 20000;
export const MAX_BODY_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_CONTENT_TEXT_CHARS = 40000;

/** Stay under Vercel serverless body limit (~4.5 MB). */
export const MAX_PDF_BYTES = 3.5 * 1024 * 1024;
/** Cap total private PDF storage per signed-in owner. */
export const MAX_TOTAL_PDF_BYTES_PER_OWNER = 200 * 1024 * 1024;
/** Sequential upload batch size on the client (one request per file). */
export const MAX_PDF_UPLOAD_BATCH = 25;
export const MAX_DOC_KEY_LEN = 650;

export interface SanitizedDocumentRow {
  doc_key: string;
  nome: string;
  origem: string;
  destino: string;
  data_hora: string;
  status: string;
  metodo: string;
  assinante: string;
  sha256: string;
  detalhes: string;
  tamanho: number | null;
  modificado: string;
  verificacao: string;
  process_number: string;
  content_text: string;
}

function cleanString(value: unknown, maxLen: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/\0/g, "").trim().slice(0, maxLen);
}

function cleanContentText(value: unknown): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/\0/g, "")
    .replace(/[ \t\r\f\v]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, MAX_CONTENT_TEXT_CHARS);
}

function cleanTamanho(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n) || n < 0 || n > 10_000_000_000) return null;
  return Math.trunc(n);
}

export type ValidationResult =
  | { ok: true; rows: SanitizedDocumentRow[] }
  | { ok: false; error: string };

export function validateDocumentsInput(body: unknown): ValidationResult {
  let rawList: unknown;
  if (Array.isArray(body)) {
    rawList = body;
  } else if (
    typeof body === "object" &&
    body !== null &&
    Array.isArray((body as { documents?: unknown }).documents)
  ) {
    rawList = (body as { documents: unknown[] }).documents;
  } else {
    return {
      ok: false,
      error: "Envie um array de documentos ou { documents: [...] }.",
    };
  }

  const list = rawList as unknown[];
  if (list.length > MAX_ITEMS_PER_REQUEST) {
    return {
      ok: false,
      error: `Limite excedido: máximo de ${MAX_ITEMS_PER_REQUEST} documentos por envio.`,
    };
  }

  const deduped = new Map<string, SanitizedDocumentRow>();
  for (let i = 0; i < list.length; i++) {
    const item = list[i];
    if (typeof item !== "object" || item === null || Array.isArray(item)) {
      return {
        ok: false,
        error: `Item ${i} inválido: esperado objeto.`,
      };
    }
    const obj = item as Record<string, unknown>;
    const status = cleanString(obj.status, 64) || "Copiado";
    if (isIgnoredStatus(status)) {
      continue;
    }

    const nome = cleanString(obj.nome, 500);
    if (!nome) {
      return {
        ok: false,
        error: `Item ${i} inválido: campo "nome" é obrigatório.`,
      };
    }

    const shaRaw =
      typeof obj.sha256 === "string"
        ? obj.sha256
        : typeof obj.sha === "string"
          ? obj.sha
          : "";
    const sha256 = cleanString(shaRaw, 128).toLowerCase();

    const dataHoraRaw =
      typeof obj.data_hora === "string"
        ? obj.data_hora
        : typeof obj.dataHora === "string"
          ? obj.dataHora
          : typeof obj.data === "string"
            ? obj.data
            : "";
    const data_hora = cleanString(dataHoraRaw, 64);

    const origem = cleanWindowsPath(cleanString(obj.origem, 2000)).slice(0, 2000);
    const destino = cleanWindowsPath(cleanString(obj.destino, 2000)).slice(0, 2000);

    const contentRaw =
      typeof obj.content_text === "string"
        ? obj.content_text
        : typeof obj.contentText === "string"
          ? obj.contentText
          : "";
    const content_text = cleanContentText(contentRaw);

    const processRaw =
      typeof obj.process_number === "string"
        ? obj.process_number
        : typeof obj.processNumber === "string"
          ? obj.processNumber
          : "";
    const process_number =
      cleanString(processRaw, 120) ||
      extractProcessNumber({
        contentText: content_text,
        nome,
        destino,
        origem,
      });

    const doc_key = makeDocKey(sha256, nome).slice(0, 650);
    deduped.set(doc_key, {
      doc_key,
      nome,
      origem,
      destino,
      data_hora,
      status,
      metodo: cleanString(obj.metodo, 200),
      assinante: cleanString(obj.assinante, 500),
      sha256,
      detalhes: cleanString(obj.detalhes, 4000),
      tamanho: cleanTamanho(obj.tamanho),
      modificado: cleanString(obj.modificado, 64),
      verificacao: cleanString(obj.verificacao, 500),
      process_number,
      content_text,
    });
  }

  return { ok: true, rows: Array.from(deduped.values()) };
}
