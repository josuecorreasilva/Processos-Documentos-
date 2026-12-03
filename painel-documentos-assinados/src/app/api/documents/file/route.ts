import {
  checkSameOrigin,
  NO_STORE_HEADERS,
  ownerScope,
  requirePerson,
} from "@/lib/api-guards";
import { sql, withTransaction } from "@/lib/db";
import {
  MAX_DOC_KEY_LEN,
  MAX_PDF_BYTES,
  MAX_TOTAL_PDF_BYTES_PER_OWNER,
} from "@/lib/validation";

export const dynamic = "force-dynamic";

const PDF_MAGIC = Buffer.from("%PDF", "utf8");

function readDocKey(request: Request): string | null {
  const url = new URL(request.url);
  const fromQuery = (url.searchParams.get("doc_key") ?? "").trim();
  if (fromQuery) return fromQuery.slice(0, MAX_DOC_KEY_LEN);
  const fromHeader = (request.headers.get("x-doc-key") ?? "").trim();
  if (fromHeader) return fromHeader.slice(0, MAX_DOC_KEY_LEN);
  return null;
}

function looksLikePdf(bytes: Buffer): boolean {
  if (bytes.length < 5) return false;
  return bytes.subarray(0, 4).equals(PDF_MAGIC);
}

function toBuffer(value: unknown): Buffer | null {
  if (value == null) return null;
  if (Buffer.isBuffer(value)) return value;
  if (value instanceof Uint8Array) return Buffer.from(value);
  if (typeof value === "string") {
    // pg may return hex-encoded bytea as \x...
    if (value.startsWith("\\x")) {
      return Buffer.from(value.slice(2), "hex");
    }
    return Buffer.from(value, "base64");
  }
  return null;
}

export async function GET(request: Request): Promise<Response> {
  const identity = await requirePerson(request);
  if (identity instanceof Response) return identity;

  const docKey = readDocKey(request);
  if (!docKey) {
    return Response.json(
      { error: "Parâmetro doc_key é obrigatório." },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  const owner = ownerScope(identity);
  const rows = await sql<{
    nome: string;
    pdf_blob: unknown;
    pdf_content_type: string | null;
    has_pdf: boolean | null;
  }>(
    `select nome, pdf_blob, pdf_content_type, has_pdf
     from signed_documents
     where owner_sub = $1 and doc_key = $2
     limit 1`,
    [owner, docKey],
  );

  const row = rows[0];
  if (!row || !row.has_pdf) {
    return Response.json(
      { error: "PDF não encontrado no banco privado." },
      { status: 404, headers: NO_STORE_HEADERS },
    );
  }

  const blob = toBuffer(row.pdf_blob);
  if (!blob || blob.length === 0) {
    return Response.json(
      { error: "PDF não encontrado no banco privado." },
      { status: 404, headers: NO_STORE_HEADERS },
    );
  }

  const filename = (row.nome || "documento.pdf").replace(/[^\w.\-() ]+/g, "_");
  const contentType =
    row.pdf_content_type && row.pdf_content_type.startsWith("application/")
      ? row.pdf_content_type
      : "application/pdf";

  // SAMEORIGIN / frame-ancestors self: modal embeds this URL in iframe/object.
  // (Global DENY on other routes still blocks clickjacking of the app shell.)
  return new Response(new Uint8Array(blob), {
    status: 200,
    headers: {
      ...NO_STORE_HEADERS,
      "content-type": contentType,
      "content-length": String(blob.length),
      "content-disposition": `inline; filename="${filename}"`,
      "x-content-type-options": "nosniff",
      "x-frame-options": "SAMEORIGIN",
      "content-security-policy": "frame-ancestors 'self'",
    },
  });
}

export async function PUT(request: Request): Promise<Response> {
  const identity = await requirePerson(request);
  if (identity instanceof Response) return identity;

  const csrfError = checkSameOrigin(request);
  if (csrfError) return csrfError;

  const docKey = readDocKey(request);
  if (!docKey) {
    return Response.json(
      { error: "Parâmetro doc_key é obrigatório." },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  const contentType = (request.headers.get("content-type") ?? "")
    .split(";")[0]
    .trim()
    .toLowerCase();
  if (
    contentType &&
    contentType !== "application/pdf" &&
    contentType !== "application/octet-stream"
  ) {
    return Response.json(
      { error: "Content-Type deve ser application/pdf." },
      { status: 415, headers: NO_STORE_HEADERS },
    );
  }

  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(contentLength) && contentLength > MAX_PDF_BYTES) {
    return Response.json(
      {
        error: `PDF muito grande (máximo ${(MAX_PDF_BYTES / (1024 * 1024)).toFixed(1)} MB por arquivo).`,
      },
      { status: 413, headers: NO_STORE_HEADERS },
    );
  }

  let bytes: Buffer;
  try {
    const ab = await request.arrayBuffer();
    bytes = Buffer.from(ab);
  } catch {
    return Response.json(
      { error: "Falha ao ler o arquivo PDF." },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  if (bytes.length === 0) {
    return Response.json(
      { error: "Arquivo PDF vazio." },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  if (bytes.length > MAX_PDF_BYTES) {
    return Response.json(
      {
        error: `PDF muito grande (máximo ${(MAX_PDF_BYTES / (1024 * 1024)).toFixed(1)} MB por arquivo).`,
      },
      { status: 413, headers: NO_STORE_HEADERS },
    );
  }

  if (!looksLikePdf(bytes)) {
    return Response.json(
      { error: "Arquivo inválido: esperado PDF (%PDF)." },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  const owner = ownerScope(identity);

  try {
    const result = await withTransaction(async (txSql) => {
      const existing = await txSql<{
        doc_key: string;
        has_pdf: boolean | null;
        pdf_size: string | number | null;
      }>(
        `select doc_key, has_pdf,
                case when pdf_blob is null then 0 else length(pdf_blob) end as pdf_size
         from signed_documents
         where owner_sub = $1 and doc_key = $2
         limit 1`,
        [owner, docKey],
      );

      if (!existing[0]) {
        throw new Error("NOT_FOUND");
      }

      const previousSize = Number(existing[0].pdf_size ?? 0);
      const usageRows = await txSql<{ total: string | number }>(
        `select coalesce(sum(length(pdf_blob)), 0)::bigint as total
         from signed_documents
         where owner_sub = $1 and has_pdf = true`,
        [owner],
      );
      const currentTotal = Number(usageRows[0]?.total ?? 0);
      const projected = currentTotal - previousSize + bytes.length;
      if (projected > MAX_TOTAL_PDF_BYTES_PER_OWNER) {
        throw new Error("STORAGE_LIMIT");
      }

      await txSql(
        `update signed_documents
         set pdf_blob = $3,
             pdf_content_type = 'application/pdf',
             has_pdf = true,
             tamanho = coalesce(tamanho, $4::bigint),
             updated_at = now()
         where owner_sub = $1 and doc_key = $2`,
        [owner, docKey, bytes, bytes.length],
      );

      return {
        doc_key: docKey,
        bytes: bytes.length,
        has_pdf: true,
      };
    });

    return Response.json(result, { headers: NO_STORE_HEADERS });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "NOT_FOUND") {
      return Response.json(
        {
          error:
            "Documento não encontrado. Sincronize os metadados antes de enviar o PDF.",
        },
        { status: 404, headers: NO_STORE_HEADERS },
      );
    }
    if (error instanceof Error && error.message === "STORAGE_LIMIT") {
      return Response.json(
        {
          error: `Limite de armazenamento de PDFs atingido (máximo de ${(MAX_TOTAL_PDF_BYTES_PER_OWNER / (1024 * 1024)).toFixed(0)} MB por conta).`,
        },
        { status: 400, headers: NO_STORE_HEADERS },
      );
    }
    return Response.json(
      { error: "Erro ao salvar o PDF no banco privado." },
      { status: 500, headers: NO_STORE_HEADERS },
    );
  }
}
