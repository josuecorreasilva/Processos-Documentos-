import { requireIdentity } from "../../../../cursor/identity";
import { deriveData } from "@/lib/csv";
import { sql, withTransaction } from "@/lib/db";
import {
  extractProcessNumber,
  matchesSearchTerms,
  normalizeSearchText,
  tokenizeSearchQuery,
} from "@/lib/search";
import type { SignedDocument } from "@/lib/types";
import {
  MAX_BODY_BYTES,
  MAX_TOTAL_PER_OWNER,
  validateDocumentsInput,
} from "@/lib/validation";

export const dynamic = "force-dynamic";

const NO_STORE_HEADERS = {
  "cache-control": "private, no-store",
};

interface DbRow {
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
  tamanho: string | number | null;
  modificado: string;
  verificacao: string;
  process_number: string;
  content_text: string;
  updated_at: Date | string;
}

function mapDbRow(row: DbRow): SignedDocument {
  const dataHora = row.data_hora ?? "";
  const modificado = row.modificado ?? "";
  const contentText = row.content_text ?? "";
  const processNumber =
    row.process_number ||
    extractProcessNumber({
      contentText,
      nome: row.nome,
      destino: row.destino,
      origem: row.origem,
    });

  return {
    doc_key: row.doc_key,
    nome: row.nome,
    origem: row.origem ?? "",
    destino: row.destino ?? "",
    data_hora: dataHora,
    data: deriveData(dataHora, modificado),
    status: row.status ?? "Copiado",
    metodo: row.metodo ?? "",
    assinante: row.assinante ?? "",
    sha256: row.sha256 ?? "",
    detalhes: row.detalhes ?? "",
    tamanho: row.tamanho == null ? null : Number(row.tamanho),
    modificado,
    verificacao: row.verificacao ?? "",
    process_number: processNumber,
    content_text: contentText,
    updated_at:
      row.updated_at instanceof Date
        ? row.updated_at.toISOString()
        : String(row.updated_at ?? ""),
  };
}

function ownerScope(identity: { sub: string; stage: "production" | "preview" }): string {
  return identity.stage === "preview" ? `preview:${identity.sub}` : identity.sub;
}

async function requirePerson(request: Request) {
  const identity = await requireIdentity(request);
  if (identity instanceof Response) {
    identity.headers.set("cache-control", "private, no-store");
    return identity;
  }
  if (identity.kind !== "person") {
    return Response.json(
      { error: "forbidden" },
      { status: 403, headers: NO_STORE_HEADERS },
    );
  }
  return identity;
}

function checkSameOrigin(request: Request): Response | null {
  const secFetchSite = request.headers.get("sec-fetch-site");
  if (secFetchSite === "cross-site") {
    return Response.json(
      { error: "forbidden" },
      { status: 403, headers: NO_STORE_HEADERS },
    );
  }
  const origin = request.headers.get("origin");
  if (origin) {
    const rawHost =
      request.headers.get("x-forwarded-host") || request.headers.get("host");
    const expectedHost = rawHost?.split(",")[0]?.trim().toLowerCase();
    try {
      const originHost = new URL(origin).host.toLowerCase();
      if (!expectedHost || originHost !== expectedHost) {
        return Response.json(
          { error: "forbidden" },
          { status: 403, headers: NO_STORE_HEADERS },
        );
      }
    } catch {
      return Response.json(
        { error: "forbidden" },
        { status: 403, headers: NO_STORE_HEADERS },
      );
    }
  }
  return null;
}

const SELECT_BY_OWNER = `
  select
    doc_key, nome, origem, destino, data_hora, status,
    metodo, assinante, sha256, detalhes, tamanho, modificado,
    verificacao, process_number, content_text, updated_at
  from signed_documents
  where owner_sub = $1
  order by data_hora desc, nome asc
`;

const UPSERT_DOCUMENT = `
  insert into signed_documents (
    owner_sub, doc_key, nome, origem, destino, data_hora, status,
    metodo, assinante, sha256, detalhes, tamanho, modificado, verificacao,
    process_number, content_text, updated_at
  ) values (
    $1, $2, $3, $4, $5, $6, $7,
    $8, $9, $10, $11, $12, $13, $14,
    $15, $16, now()
  )
  on conflict (owner_sub, doc_key) do update set
    nome = excluded.nome,
    origem = case when excluded.origem <> '' then excluded.origem else signed_documents.origem end,
    destino = case when excluded.destino <> '' then excluded.destino else signed_documents.destino end,
    data_hora = case when excluded.data_hora <> '' then excluded.data_hora else signed_documents.data_hora end,
    status = case
      when excluded.status = 'Carregado' and signed_documents.status <> '' and signed_documents.status <> 'Carregado'
        then signed_documents.status
      else excluded.status
    end,
    metodo = case when excluded.metodo <> '' then excluded.metodo else signed_documents.metodo end,
    assinante = case when excluded.assinante <> '' then excluded.assinante else signed_documents.assinante end,
    sha256 = case when excluded.sha256 <> '' then excluded.sha256 else signed_documents.sha256 end,
    detalhes = case
      when excluded.detalhes <> '' and excluded.detalhes <> 'PDF carregado sem registro no CSV.'
        then excluded.detalhes
      when signed_documents.detalhes <> ''
        then signed_documents.detalhes
      else excluded.detalhes
    end,
    tamanho = coalesce(excluded.tamanho, signed_documents.tamanho),
    modificado = case when excluded.modificado <> '' then excluded.modificado else signed_documents.modificado end,
    verificacao = case when excluded.verificacao <> '' then excluded.verificacao else signed_documents.verificacao end,
    process_number = case when excluded.process_number <> '' then excluded.process_number else signed_documents.process_number end,
    content_text = case when excluded.content_text <> '' then excluded.content_text else signed_documents.content_text end,
    updated_at = now()
`;

export async function GET(request: Request): Promise<Response> {
  const identity = await requirePerson(request);
  if (identity instanceof Response) return identity;

  const owner = ownerScope(identity);
  const rows = await sql<DbRow>(SELECT_BY_OWNER, [owner]);
  let documents = rows.map(mapDbRow);

  const url = new URL(request.url);
  const qParam = (url.searchParams.get("q") ?? "").trim().slice(0, 200);
  const procParam = (url.searchParams.get("processo") ?? "").trim().slice(0, 120);

  if (procParam) {
    const procTerms = tokenizeSearchQuery(procParam);
    documents = documents.filter((d) =>
      matchesSearchTerms(
        normalizeSearchText(`${d.process_number} ${d.nome} ${d.origem} ${d.destino}`),
        procTerms,
      ),
    );
  }

  if (qParam) {
    const qTerms = tokenizeSearchQuery(qParam);
    documents = documents.filter((d) =>
      matchesSearchTerms(
        normalizeSearchText(
          `${d.process_number} ${d.nome} ${d.content_text} ${d.detalhes} ${d.assinante} ${d.sha256} ${d.origem} ${d.destino}`,
        ),
        qTerms,
      ),
    );
  }

  return Response.json({ documents }, { headers: NO_STORE_HEADERS });
}

export async function POST(request: Request): Promise<Response> {
  const identity = await requirePerson(request);
  if (identity instanceof Response) return identity;

  const csrfError = checkSameOrigin(request);
  if (csrfError) return csrfError;

  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return Response.json(
      { error: "Content-Type deve ser application/json." },
      { status: 415, headers: NO_STORE_HEADERS },
    );
  }

  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return Response.json(
      { error: "Payload muito grande." },
      { status: 413, headers: NO_STORE_HEADERS },
    );
  }

  let rawText: string;
  try {
    rawText = await request.text();
  } catch {
    return Response.json(
      { error: "Falha ao ler o corpo da requisição." },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  if (Buffer.byteLength(rawText, "utf8") > MAX_BODY_BYTES) {
    return Response.json(
      { error: "Payload muito grande." },
      { status: 413, headers: NO_STORE_HEADERS },
    );
  }

  let parsedBody: unknown;
  try {
    parsedBody = JSON.parse(rawText);
  } catch {
    return Response.json(
      { error: "JSON inválido." },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  const validated = validateDocumentsInput(parsedBody);
  if (!validated.ok) {
    return Response.json(
      { error: validated.error },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  const owner = ownerScope(identity);
  const items = validated.rows;

  try {
    const result = await withTransaction(async (txSql) => {
      if (items.length > 0) {
        const countRows = await txSql<{ total: string | number }>(
          "select count(*)::int as total from signed_documents where owner_sub = $1",
          [owner],
        );
        const existingTotal = Number(countRows[0]?.total ?? 0);
        if (existingTotal + items.length > MAX_TOTAL_PER_OWNER) {
          const existingKeys = new Set(
            (
              await txSql<{ doc_key: string }>(
                "select doc_key from signed_documents where owner_sub = $1",
                [owner],
              )
            ).map((r) => r.doc_key),
          );
          const netNew = items.filter((r) => !existingKeys.has(r.doc_key)).length;
          if (existingTotal + netNew > MAX_TOTAL_PER_OWNER) {
            throw new Error("LIMIT_EXCEEDED");
          }
        }

        for (const r of items) {
          await txSql(UPSERT_DOCUMENT, [
            owner,
            r.doc_key,
            r.nome,
            r.origem,
            r.destino,
            r.data_hora,
            r.status,
            r.metodo,
            r.assinante,
            r.sha256,
            r.detalhes,
            r.tamanho,
            r.modificado,
            r.verificacao,
            r.process_number,
            r.content_text,
          ]);
        }
      }

      const allRows = await txSql<DbRow>(SELECT_BY_OWNER, [owner]);
      return allRows.map(mapDbRow);
    });

    return Response.json(
      {
        saved: items.length,
        total: result.length,
        documents: result,
      },
      { headers: NO_STORE_HEADERS },
    );
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "LIMIT_EXCEEDED") {
      return Response.json(
        {
          error: `Limite de armazenamento atingido (máximo de ${MAX_TOTAL_PER_OWNER} documentos salvos).`,
        },
        { status: 400, headers: NO_STORE_HEADERS },
      );
    }
    return Response.json(
      { error: "Erro ao salvar documentos no banco de dados." },
      { status: 500, headers: NO_STORE_HEADERS },
    );
  }
}

export async function DELETE(request: Request): Promise<Response> {
  const identity = await requirePerson(request);
  if (identity instanceof Response) return identity;

  const csrfError = checkSameOrigin(request);
  if (csrfError) return csrfError;

  const owner = ownerScope(identity);
  await sql("delete from signed_documents where owner_sub = $1", [owner]);
  return new Response(null, { status: 204, headers: NO_STORE_HEADERS });
}
