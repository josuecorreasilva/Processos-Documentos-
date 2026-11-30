import { IGNORED_STATUSES, makeDocKey } from "./csv";

export const MAX_ITEMS_PER_REQUEST = 5000;
export const MAX_TOTAL_PER_OWNER = 20000;
export const MAX_BODY_BYTES = 10 * 1024 * 1024; // 10 MB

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
}

function cleanString(value: unknown, maxLen: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/\0/g, "").trim().slice(0, maxLen);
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
    if (IGNORED_STATUSES.has(status)) {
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

    const doc_key = makeDocKey(sha256, nome).slice(0, 650);
    deduped.set(doc_key, {
      doc_key,
      nome,
      origem: cleanString(obj.origem, 2000),
      destino: cleanString(obj.destino, 2000),
      data_hora,
      status,
      metodo: cleanString(obj.metodo, 200),
      assinante: cleanString(obj.assinante, 500),
      sha256,
      detalhes: cleanString(obj.detalhes, 4000),
      tamanho: cleanTamanho(obj.tamanho),
      modificado: cleanString(obj.modificado, 64),
      verificacao: cleanString(obj.verificacao, 500),
    });
  }

  return { ok: true, rows: Array.from(deduped.values()) };
}
