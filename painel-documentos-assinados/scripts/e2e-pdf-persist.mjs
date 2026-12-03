#!/usr/bin/env node
/**
 * E2E: upload PDF → simulated reload → open/preview from API (modal path).
 * Uses local Next.js + PGlite (DATABASE_URL unset) and simulated identity.
 */
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { setTimeout as sleep } from "node:timers/promises";
import path from "node:path";

const PORT = Number(process.env.E2E_PORT || 3457);
const BASE = `http://127.0.0.1:${PORT}`;

const MINI_PDF = Buffer.from(
  `%PDF-1.4
1 0 obj<< /Type /Catalog /Pages 2 0 R >>endobj
2 0 obj<< /Type /Pages /Kids [3 0 R] /Count 1 >>endobj
3 0 obj<< /Type /Page /Parent 2 0 R /MediaBox [0 0 200 200] >>endobj
xref
0 4
0000000000 65535 f 
0000000009 00000 n 
0000000068 00000 n 
0000000125 00000 n 
trailer<< /Size 4 /Root 1 0 R >>
startxref
203
%%EOF
`,
  "utf8",
);

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

async function waitForServer(timeoutMs = 60000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`${BASE}/api/documents`, { cache: "no-store" });
      if (res.status === 200 || res.status === 401) return;
    } catch {
      // not up yet
    }
    await sleep(400);
  }
  throw new Error("Server did not become ready in time");
}

async function putPdf(docKey) {
  const put = await fetch(
    `${BASE}/api/documents/file?doc_key=${encodeURIComponent(docKey)}`,
    {
      method: "PUT",
      headers: {
        "content-type": "application/pdf",
        "x-requested-with": "fetch",
      },
      body: MINI_PDF,
    },
  );
  const putText = await put.text();
  assert(put.ok, `PUT pdf failed: ${put.status} ${putText}`);
  return JSON.parse(putText);
}

async function getPdf(docKey) {
  return fetch(
    `${BASE}/api/documents/file?doc_key=${encodeURIComponent(docKey)}`,
    { cache: "no-store" },
  );
}

async function run() {
  const appRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  const child = spawn(
    "npx",
    ["next", "start", "-p", String(PORT), "-H", "127.0.0.1"],
    {
      cwd: appRoot,
      env: {
        ...process.env,
        DATABASE_URL: "",
        PORT: String(PORT),
      },
      stdio: ["ignore", "pipe", "pipe"],
      detached: true,
    },
  );

  let stderr = "";
  child.stderr.on("data", (chunk) => {
    stderr += chunk.toString();
  });

  try {
    await waitForServer();

    const del = await fetch(`${BASE}/api/documents`, {
      method: "DELETE",
      headers: { "x-requested-with": "fetch" },
    });
    assert(del.status === 204 || del.status === 200, `DELETE failed: ${del.status}`);

    const nome = "Relatório-Assinatura-e2e.pdf";
    const sha =
      "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";
    const docKey = `${sha}|${nome}`;

    // 1) Metadata
    const post = await fetch(`${BASE}/api/documents`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-requested-with": "fetch",
      },
      body: JSON.stringify({
        documents: [
          {
            nome,
            sha256: sha,
            status: "Carregado",
            detalhes: "E2E PDF persistence",
            tamanho: MINI_PDF.length,
            content_text: "documento e2e persistencia",
          },
        ],
      }),
    });
    const postText = await post.text();
    assert(post.ok, `POST metadata failed: ${post.status} ${postText}`);

    // 2) Upload (query-only doc_key; accented name)
    const putJson = await putPdf(docKey);
    assert(putJson.has_pdf === true, "PUT response missing has_pdf");
    assert(putJson.bytes === MINI_PDF.length, "PUT bytes mismatch");

    // 3) Simulated browser reload: list + file (modal open path)
    const list = await fetch(`${BASE}/api/documents`, { cache: "no-store" });
    assert(list.ok, `GET list failed: ${list.status}`);
    const listJson = await list.json();
    const found = (listJson.documents || []).find((d) => d.doc_key === docKey);
    assert(found, "document missing after simulated reload");
    assert(found.has_pdf === true, "has_pdf false after simulated reload");

    const file = await getPdf(docKey);
    assert(file.ok, `GET file failed: ${file.status}`);
    assert(
      (file.headers.get("cache-control") || "").includes("no-store"),
      "file missing Cache-Control private no-store",
    );
    assert(
      (file.headers.get("content-type") || "").includes("application/pdf"),
      "unexpected content-type",
    );
    const xfo = (file.headers.get("x-frame-options") || "").toUpperCase();
    assert(
      xfo === "SAMEORIGIN",
      `file X-Frame-Options should be SAMEORIGIN for modal embed, got: ${xfo || "(missing)"}`,
    );
    const csp = file.headers.get("content-security-policy") || "";
    assert(
      csp.includes("frame-ancestors") && csp.includes("'self'"),
      `file CSP should allow frame-ancestors self, got: ${csp || "(missing)"}`,
    );

    const body = Buffer.from(await file.arrayBuffer());
    assert(body.subarray(0, 4).toString("utf8") === "%PDF", "preview body is not PDF");
    assert(body.equals(MINI_PDF), "preview bytes differ from uploaded PDF");

    // Modal path: build blob URL like the client (type forced to application/pdf)
    const modalBlob = new Blob([body], { type: "application/pdf" });
    assert(modalBlob.type === "application/pdf", "modal blob type mismatch");
    assert(modalBlob.size === MINI_PDF.length, "modal blob size mismatch");

    // Direct embed URL the modal uses for has_pdf docs
    const embedPath = `/api/documents/file?doc_key=${encodeURIComponent(docKey)}`;
    const embed = await fetch(`${BASE}${embedPath}`, { cache: "no-store" });
    assert(embed.ok, `modal embed URL failed: ${embed.status}`);
    assert(
      (embed.headers.get("content-type") || "").includes("application/pdf"),
      "embed URL content-type",
    );

    // 4) CSV merge must not wipe blob
    const merge = await fetch(`${BASE}/api/documents`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-requested-with": "fetch",
      },
      body: JSON.stringify({
        documents: [
          {
            nome,
            sha256: sha,
            status: "Copiado",
            detalhes: "atualizado via CSV",
            assinante: "E2E",
          },
        ],
      }),
    });
    assert(merge.ok, `CSV merge failed: ${merge.status}`);
    const fileAfterMerge = await getPdf(docKey);
    assert(
      fileAfterMerge.ok,
      `PDF missing after CSV merge: ${fileAfterMerge.status}`,
    );

    // 5) CSRF rejection for cross-site PUT
    const csrf = await fetch(
      `${BASE}/api/documents/file?doc_key=${encodeURIComponent(docKey)}`,
      {
        method: "PUT",
        headers: {
          "content-type": "application/pdf",
          "sec-fetch-site": "cross-site",
          origin: "https://evil.example",
        },
        body: MINI_PDF,
      },
    );
    assert(csrf.status === 403, `CSRF expected 403, got ${csrf.status}`);

    // 6) Proxy-like same-origin PUT (Sec-Fetch-Site) must still succeed
    const proxyOk = await fetch(
      `${BASE}/api/documents/file?doc_key=${encodeURIComponent(docKey)}`,
      {
        method: "PUT",
        headers: {
          "content-type": "application/pdf",
          "x-requested-with": "fetch",
          "sec-fetch-site": "same-origin",
          origin: "https://assinatura-processos.apps.grok.bot",
        },
        body: MINI_PDF,
      },
    );
    assert(
      proxyOk.ok,
      `same-origin proxy PUT should pass CSRF, got ${proxyOk.status}`,
    );

    console.log(
      "E2E_OK upload→reload→modal preview + framing SAMEORIGIN + accented name + csrf",
    );
  } catch (error) {
    console.error("E2E_FAIL", error);
    if (stderr) console.error("server stderr:\n", stderr.slice(-4000));
    process.exitCode = 1;
  } finally {
    try {
      process.kill(-child.pid, "SIGTERM");
    } catch {
      child.kill("SIGTERM");
    }
    await sleep(800);
    try {
      process.kill(-child.pid, "SIGKILL");
    } catch {
      // already exited
    }
  }
}

await run();
