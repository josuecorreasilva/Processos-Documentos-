import { extractProcessNumber } from "./search";
import type { SignedDocument } from "./types";

export const IGNORED_STATUSES = new Set(["NaoAssinado", "AssinadoOutro"]);

export function baseName(filePath: string): string {
  return String(filePath || "")
    .split(/[\\/]/)
    .pop() ?? "";
}

export function deriveData(dataHora: string, modificado = ""): string {
  const fromHora = String(dataHora || "").trim().slice(0, 10);
  if (fromHora) return fromHora;
  return String(modificado || "").trim().slice(0, 10);
}

export function makeDocKey(sha256: string, nome: string): string {
  return `${sha256.toLowerCase()}|${nome}`;
}

export function parseCSV(input: string): string[][] {
  let text = input;
  if (text.charCodeAt(0) === 0xfeff) {
    text = text.slice(1);
  }
  const first = text.split(/\r?\n/)[0] || "";
  const sc = (first.match(/;/g) || []).length;
  const cc = (first.match(/,/g) || []).length;
  const sep = sc > cc ? ";" : ",";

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
    } else if (c === '"') {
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
      if (row.length > 1 || row[0] !== "") {
        out.push(row);
      }
      row = [];
    } else {
      field += c;
    }
  }

  if (field !== "" || row.length > 0) {
    row.push(field);
    if (row.length > 1 || row[0] !== "") {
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

export function csvToRows(table: string[][]): SignedDocument[] {
  if (!table.length) return [];
  const headers = table[0].map(normHeader);
  const ix: Record<string, number> = {};
  for (const key of [
    "datahora",
    "origem",
    "destino",
    "status",
    "metododedeteccao",
    "metodedeteccao",
    "metododeteccao",
    "assinanteencontrado",
    "sha256",
    "detalhes",
    "processo",
  ]) {
    ix[key] = headers.indexOf(key);
  }

  if (ix.status < 0 && ix.origem < 0) {
    throw new Error(
      "Cabeçalho inválido: esperado DataHora, Origem, Destino, Status, MetodoDeteccao, AssinanteEncontrado, SHA256, Detalhes.",
    );
  }

  const metodoIdx =
    ix.metododeteccao >= 0
      ? ix.metododeteccao
      : ix.metododedeteccao >= 0
        ? ix.metododedeteccao
        : ix.metodedeteccao;
  const get = (r: string[], index: number) =>
    index >= 0 && index < r.length ? r[index] : "";

  const res: SignedDocument[] = [];
  for (const r of table.slice(1)) {
    const st = get(r, ix.status).trim();
    if (IGNORED_STATUSES.has(st)) continue;

    const dest = get(r, ix.destino);
    const orig = get(r, ix.origem);
    const nome = baseName(dest || orig).trim();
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
      metodo: get(r, metodoIdx).trim(),
      assinante: get(r, ix.assinanteencontrado).trim(),
      sha256,
      detalhes: get(r, ix.detalhes).trim(),
      tamanho: null,
      modificado: "",
      verificacao: "",
      process_number: processNumber,
      content_text: "",
    });
  }
  return res;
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
