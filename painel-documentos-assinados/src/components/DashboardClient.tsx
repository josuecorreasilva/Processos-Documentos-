"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  buildExportCsv,
  csvToRowsWithSummary,
  decodeCsvBuffer,
  makeDocKey,
  parseCSV,
} from "@/lib/csv";
import { extractPdfText } from "@/lib/pdf";
import {
  extractProcessNumber,
  findMatchSnippet,
  matchesSearchTerms,
  normalizeSearchText,
  tokenizeSearchQuery,
} from "@/lib/search";
import { sha256 } from "@/lib/sha256";
import type {
  DocumentsGetResponse,
  DocumentsPostResponse,
  SignedDocument,
} from "@/lib/types";
import { MAX_PDF_BYTES } from "@/lib/validation";
import { BarChart, PieChart } from "./Charts";
import { safePdfPreviewUrl } from "@/lib/pdf-url";
import { DocumentModal } from "./DocumentModal";

const MESES = [
  "Jan",
  "Fev",
  "Mar",
  "Abr",
  "Mai",
  "Jun",
  "Jul",
  "Ago",
  "Set",
  "Out",
  "Nov",
  "Dez",
];

type SortKey =
  | "process_number"
  | "nome"
  | "data"
  | "status"
  | "metodo"
  | "assinante"
  | "sha256";

const COLS: Array<{ key: SortKey; label: string }> = [
  { key: "process_number", label: "Processo" },
  { key: "nome", label: "Documento" },
  { key: "data", label: "Data" },
  { key: "status", label: "Situação" },
  { key: "metodo", label: "Método" },
  { key: "assinante", label: "Assinante" },
  { key: "sha256", label: "SHA-256" },
];

const MAX_BATCH_ITEMS = 250;
const MAX_BATCH_BYTES = 2 * 1024 * 1024; // stay safely under Vercel 4.5 MB limit

interface BannerState {
  text: string;
  tone: "info" | "ok" | "err";
}

function getAno(doc: SignedDocument): string {
  return (doc.data || "").slice(0, 4) || "—";
}

function getMes(doc: SignedDocument): string {
  return (doc.data || "").slice(0, 7) || "—";
}

function countBy(
  list: SignedDocument[],
  fn: (doc: SignedDocument) => string,
): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const doc of list) {
    const k = fn(doc);
    counts[k] = (counts[k] || 0) + 1;
  }
  return counts;
}

function uniqueSorted(
  list: SignedDocument[],
  fn: (doc: SignedDocument) => string,
): string[] {
  const set = new Set<string>();
  for (const doc of list) {
    const v = fn(doc);
    if (v) set.add(v);
  }
  return Array.from(set).sort();
}

function statusTagClass(status: string): string {
  if (status === "Copiado" || status === "Simulado" || status === "Carregado") {
    return "tag tag-ok";
  }
  if (status === "JaExiste") {
    return "tag tag-warn";
  }
  if (status === "Erro") {
    return "tag tag-err";
  }
  return "tag";
}

function readArrayBuffer(file: File): Promise<ArrayBuffer> {
  if (typeof file.arrayBuffer === "function") {
    return file.arrayBuffer();
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as ArrayBuffer);
    reader.onerror = () =>
      reject(reader.error ?? new Error("Erro ao ler arquivo"));
    reader.readAsArrayBuffer(file);
  });
}

function splitIntoBatches(docs: SignedDocument[]): SignedDocument[][] {
  const encoder = new TextEncoder();
  const batches: SignedDocument[][] = [];
  let current: SignedDocument[] = [];
  let currentBytes = 32;

  for (const doc of docs) {
    const itemBytes = encoder.encode(JSON.stringify(doc)).length + 2;
    if (
      current.length > 0 &&
      (current.length >= MAX_BATCH_ITEMS ||
        currentBytes + itemBytes > MAX_BATCH_BYTES)
    ) {
      batches.push(current);
      current = [];
      currentBytes = 32;
    }
    current.push(doc);
    currentBytes += itemBytes;
  }
  if (current.length > 0) {
    batches.push(current);
  }
  return batches;
}

async function syncDocumentsToServer(
  docs: SignedDocument[],
  onBatchProgress?: (batchIndex: number, totalBatches: number) => void,
): Promise<DocumentsPostResponse> {
  let savedTotal = 0;
  let lastResponse: DocumentsPostResponse = {
    saved: 0,
    total: 0,
    documents: [],
  };

  const batches = splitIntoBatches(docs);
  for (let i = 0; i < batches.length; i++) {
    onBatchProgress?.(i + 1, batches.length);
    const chunk = batches[i];
    const res = await fetch("/api/documents", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-requested-with": "fetch",
      },
      body: JSON.stringify({ documents: chunk }),
    });
    if (!res.ok) {
      const errData = (await res.json().catch(() => null)) as {
        error?: string;
      } | null;
      throw new Error(
        errData?.error ||
          `Falha ao salvar no banco privado (HTTP ${res.status}).`,
      );
    }
    const payload = (await res.json()) as DocumentsPostResponse;
    savedTotal += payload.saved;
    lastResponse = payload;
  }

  return {
    saved: savedTotal,
    total: lastResponse.total,
    documents: lastResponse.documents,
  };
}

async function uploadPdfBlobToServer(
  docKey: string,
  bytes: ArrayBuffer,
): Promise<void> {
  // doc_key only in the query string — avoids non-ASCII header ByteString errors
  // on filenames with accents (common in PT-BR) behind the apps.grok.bot proxy.
  const res = await fetch(
    `/api/documents/file?doc_key=${encodeURIComponent(docKey)}`,
    {
      method: "PUT",
      headers: {
        "content-type": "application/pdf",
        "x-requested-with": "fetch",
      },
      body: bytes,
    },
  );
  if (!res.ok) {
    const errData = (await res.json().catch(() => null)) as {
      error?: string;
    } | null;
    throw new Error(
      errData?.error ||
        `Falha ao guardar PDF no banco privado (HTTP ${res.status}).`,
    );
  }
}

function pdfBytesToBlobUrl(bytes: ArrayBuffer | Blob | Uint8Array): string {
  const blob =
    bytes instanceof Blob
      ? bytes.type === "application/pdf"
        ? bytes
        : new Blob([bytes], { type: "application/pdf" })
      : new Blob([bytes as BlobPart], { type: "application/pdf" });
  return URL.createObjectURL(blob);
}

async function fetchPdfBlobUrl(docKey: string): Promise<string> {
  const res = await fetch(
    `/api/documents/file?doc_key=${encodeURIComponent(docKey)}`,
    { cache: "no-store" },
  );
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  const buf = await res.arrayBuffer();
  const head = new Uint8Array(buf, 0, Math.min(4, buf.byteLength));
  const magic = String.fromCharCode(...head);
  if (magic !== "%PDF") {
    throw new Error("Resposta da API não é um PDF válido.");
  }
  return pdfBytesToBlobUrl(buf);
}

export function DashboardClient() {
  const [rows, setRows] = useState<SignedDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [banner, setBanner] = useState<BannerState | null>(null);

  const [query, setQuery] = useState("");
  const [processQuery, setProcessQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterAno, setFilterAno] = useState("");
  const [filterMes, setFilterMes] = useState("");
  const [filterMetodo, setFilterMetodo] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("data");
  const [sortDir, setSortDir] = useState<1 | -1>(-1);
  const [selectedDocKey, setSelectedDocKey] = useState<string | null>(null);

  const [pdfUrls, setPdfUrls] = useState<Record<string, string>>({});
  const pdfUrlsRef = useRef<Record<string, string>>({});
  const [pdfLoadingKey, setPdfLoadingKey] = useState<string | null>(null);
  const folderInputRef = useRef<HTMLInputElement | null>(null);
  const pdfFetchInFlight = useRef<Set<string>>(new Set());

  useEffect(() => {
    pdfUrlsRef.current = pdfUrls;
  }, [pdfUrls]);

  useEffect(() => {
    const input = folderInputRef.current;
    if (input) {
      input.setAttribute("webkitdirectory", "");
      input.setAttribute("directory", "");
    }
  }, []);

  useEffect(() => {
    return () => {
      for (const url of Object.values(pdfUrlsRef.current)) {
        URL.revokeObjectURL(url);
      }
    };
  }, []);

  const rememberPdfUrl = useCallback((docKey: string, url: string) => {
    setPdfUrls((prev) => {
      const existing = prev[docKey];
      if (existing && existing !== url) {
        URL.revokeObjectURL(existing);
      }
      const next = { ...prev, [docKey]: url };
      pdfUrlsRef.current = next;
      return next;
    });
  }, []);

  const loadDocuments = useCallback(async () => {
    setLoading(true);
    setAuthError(null);
    try {
      const res = await fetch("/api/documents", { cache: "no-store" });
      if (res.status === 401) {
        setAuthError(
          "Acesso restrito: faça login com sua conta para visualizar e sincronizar seus documentos assinados.",
        );
        setRows([]);
        return;
      }
      if (res.status === 403) {
        setAuthError(
          "Acesso negado: este painel privado está disponível apenas para usuários autenticados.",
        );
        setRows([]);
        return;
      }
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data = (await res.json()) as DocumentsGetResponse;
      setRows(Array.isArray(data.documents) ? data.documents : []);
    } catch {
      setBanner({
        text: "Não foi possível carregar os documentos salvos no banco privado.",
        tone: "err",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDocuments();
  }, [loadDocuments]);

  const handleCsvUpload = async (ev: React.ChangeEvent<HTMLInputElement>) => {
    const file = ev.target.files?.[0];
    ev.target.value = "";
    if (!file) return;

    setBusy(true);
    setBanner({ text: `Lendo "${file.name}"...`, tone: "info" });
    try {
      const buf = await readArrayBuffer(file);
      const text = decodeCsvBuffer(buf);
      const summary = csvToRowsWithSummary(parseCSV(text));
      const parsed = summary.rows;
      if (parsed.length === 0) {
        const extra =
          summary.ignoredCount > 0
            ? ` (${summary.ignoredCount} registro(s) ignorado(s) como NaoAssinado/AssinadoOutro)`
            : "";
        setBanner({
          text: `Nenhum registro de documento assinado encontrado em "${file.name}"${extra}.`,
          tone: "info",
        });
        return;
      }

      // Preserve indexed PDF text / process numbers / verification already stored for matching files
      const existingByKey = new Map<string, SignedDocument>();
      const existingBySha = new Map<string, SignedDocument>();
      for (const r of rows) {
        existingByKey.set(r.doc_key, r);
        if (r.sha256) existingBySha.set(r.sha256, r);
      }

      const merged = parsed.map((doc) => {
        const prev =
          existingByKey.get(doc.doc_key) ??
          (doc.sha256 ? existingBySha.get(doc.sha256) : undefined);
        if (!prev) return doc;
        return {
          ...doc,
          tamanho: doc.tamanho ?? prev.tamanho,
          modificado: doc.modificado || prev.modificado,
          verificacao: doc.verificacao || prev.verificacao,
          content_text: doc.content_text || prev.content_text,
          process_number:
            prev.content_text && prev.process_number
              ? prev.process_number
              : prev.process_number || doc.process_number,
        };
      });

      setBanner({
        text: `Sincronizando ${merged.length} registros de documentos assinados no banco privado...`,
        tone: "info",
      });
      const synced = await syncDocumentsToServer(merged, (batch, total) => {
        if (total > 1) {
          setBanner({
            text: `Sincronizando lote ${batch} de ${total} (${merged.length} documentos)...`,
            tone: "info",
          });
        }
      });
      setRows(synced.documents);
      const ignoredNote =
        summary.ignoredCount > 0
          ? ` (${summary.ignoredCount} não assinados/outros ignorados)`
          : "";
      setBanner({
        text: `${merged.length} registros de documentos assinados lidos de "${file.name}"${ignoredNote} e sincronizados no banco privado (total salvo: ${synced.total}).`,
        tone: "ok",
      });
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Erro desconhecido";
      setBanner({ text: `Erro ao importar CSV: ${message}`, tone: "err" });
    } finally {
      setBusy(false);
    }
  };

  const handlePdfUpload = async (ev: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(ev.target.files ?? []).filter((f) =>
      /\.pdf$/i.test(f.name),
    );
    ev.target.value = "";
    if (!files.length) {
      setBanner({
        text: "Nenhum arquivo PDF encontrado na seleção.",
        tone: "info",
      });
      return;
    }

    setBusy(true);
    setBanner({
      text: `Calculando SHA-256 e indexando texto de ${files.length} PDF(s)...`,
      tone: "info",
    });

    try {
      const processed: Array<{
        nome: string;
        relativePath: string;
        sha256: string;
        tamanho: number;
        modificado: string;
        contentText: string;
        processNumber: string;
        bytes: ArrayBuffer;
        skippedOversized: boolean;
      }> = [];

      for (let i = 0; i < files.length; i++) {
        const f = files[i];
        const relPath =
          (f as File & { webkitRelativePath?: string }).webkitRelativePath ||
          "";
        const buf = await readArrayBuffer(f);
        const [hash, contentText] = await Promise.all([
          sha256(buf),
          extractPdfText(buf),
        ]);
        const modificado = new Date(f.lastModified).toISOString().slice(0, 10);
        const processNumber = extractProcessNumber({
          contentText,
          nome: f.name,
          relativePath: relPath,
        });

        processed.push({
          nome: f.name,
          relativePath: relPath,
          sha256: hash,
          tamanho: f.size,
          modificado,
          contentText,
          processNumber,
          bytes: buf,
          skippedOversized: f.size > MAX_PDF_BYTES,
        });
        setBanner({
          text: `Indexado ${i + 1} de ${files.length} PDF(s)...`,
          tone: "info",
        });
      }

      const bySha = new Map<string, SignedDocument>();
      const byName = new Map<string, SignedDocument>();
      for (const r of rows) {
        if (r.sha256) bySha.set(r.sha256, r);
        byName.set(r.nome, r);
      }

      let added = 0;
      let ok = 0;
      let div = 0;
      let indexedCount = 0;
      let oversizedCount = 0;
      const toSync: SignedDocument[] = [];
      const blobByDocKey = new Map<string, ArrayBuffer>();

      for (const p of processed) {
        if (p.contentText) indexedCount++;
        if (p.skippedOversized) oversizedCount++;
        const existing = bySha.get(p.sha256) ?? byName.get(p.nome);
        if (existing) {
          let verificacao = existing.verificacao;
          let finalSha = existing.sha256;
          if (existing.sha256 && existing.sha256 === p.sha256) {
            verificacao = "Íntegro (SHA-256 confere)";
            ok++;
          } else if (existing.sha256) {
            verificacao = `DIVERGENTE do CSV (SHA-256 do PDF: ${p.sha256})`;
            div++;
          } else {
            finalSha = p.sha256;
            verificacao = "Hash calculado a partir do PDF";
          }

          const finalProcess =
            p.processNumber ||
            existing.process_number ||
            extractProcessNumber({
              contentText: p.contentText || existing.content_text,
              nome: existing.nome,
              destino: existing.destino,
              origem: existing.origem,
              relativePath: p.relativePath,
            });

          const docKey = makeDocKey(finalSha, existing.nome);
          toSync.push({
            ...existing,
            doc_key: docKey,
            sha256: finalSha,
            tamanho: p.tamanho,
            modificado: p.modificado,
            verificacao,
            process_number: finalProcess,
            content_text: p.contentText || existing.content_text,
          });
          if (!p.skippedOversized) {
            blobByDocKey.set(docKey, p.bytes);
          }
        } else {
          const docKey = makeDocKey(p.sha256, p.nome);
          toSync.push({
            doc_key: docKey,
            nome: p.nome,
            data_hora: "",
            data: p.modificado,
            origem: p.relativePath,
            destino: "",
            status: "Carregado",
            metodo: "",
            assinante: "",
            sha256: p.sha256,
            detalhes: "PDF carregado sem registro no CSV.",
            tamanho: p.tamanho,
            modificado: p.modificado,
            verificacao: "Hash calculado a partir do PDF",
            process_number: p.processNumber,
            content_text: p.contentText,
          });
          if (!p.skippedOversized) {
            blobByDocKey.set(docKey, p.bytes);
          }
          added++;
        }
      }

      setBanner({
        text: "Sincronizando metadados, processos e texto indexado no banco privado...",
        tone: "info",
      });
      const synced = await syncDocumentsToServer(toSync);

      let uploaded = 0;
      let uploadFailed = 0;
      const entries = Array.from(blobByDocKey.entries());
      for (let i = 0; i < entries.length; i++) {
        const [docKey, bytes] = entries[i];
        setBanner({
          text: `Guardando PDF ${i + 1} de ${entries.length} no banco privado...`,
          tone: "info",
        });
        // Local preview immediately (same session), even if remote PUT fails.
        rememberPdfUrl(docKey, pdfBytesToBlobUrl(bytes));
        try {
          await uploadPdfBlobToServer(docKey, bytes);
          uploaded++;
        } catch {
          uploadFailed++;
        }
      }

      const refreshed = await fetch("/api/documents", { cache: "no-store" });
      if (refreshed.ok) {
        const data = (await refreshed.json()) as DocumentsGetResponse;
        setRows(Array.isArray(data.documents) ? data.documents : synced.documents);
      } else {
        setRows(
          synced.documents.map((d) =>
            blobByDocKey.has(d.doc_key) && uploaded > 0
              ? { ...d, has_pdf: true }
              : d,
          ),
        );
      }

      const sizeNote =
        oversizedCount > 0
          ? ` ${oversizedCount} PDF(s) acima de ${(MAX_PDF_BYTES / (1024 * 1024)).toFixed(1)} MB foram indexados sem guardar o arquivo.`
          : "";
      const failNote =
        uploadFailed > 0
          ? ` ${uploadFailed} PDF(s) não puderam ser gravados no banco.`
          : "";
      setBanner({
        text: `${files.length} PDF(s) processados (${indexedCount} com texto indexado): ${ok} conferem com o CSV, ${div} divergentes, ${added} novos. ${uploaded} arquivo(s) guardado(s) no banco privado para pré-visualização em qualquer dispositivo.${sizeNote}${failNote}`,
        tone: div > 0 || uploadFailed > 0 ? "err" : "ok",
      });
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Erro desconhecido";
      setBanner({ text: `Erro ao ler PDFs: ${message}`, tone: "err" });
    } finally {
      setBusy(false);
    }
  };

  const handleClear = async () => {
    if (
      !window.confirm(
        "Apagar todos os documentos e PDFs salvos no seu banco de dados privado?",
      )
    ) {
      return;
    }

    setBusy(true);
    try {
      const res = await fetch("/api/documents", {
        method: "DELETE",
        headers: { "x-requested-with": "fetch" },
      });
      if (!res.ok && res.status !== 204) {
        throw new Error(`HTTP ${res.status}`);
      }
      for (const url of Object.values(pdfUrlsRef.current)) {
        URL.revokeObjectURL(url);
      }
      setPdfUrls({});
      setRows([]);
      setSelectedDocKey(null);
      setQuery("");
      setProcessQuery("");
      setFilterStatus("");
      setFilterAno("");
      setFilterMes("");
      setFilterMetodo("");
      setBanner({
        text: "Todos os dados foram apagados do banco privado.",
        tone: "ok",
      });
    } catch {
      setBanner({
        text: "Erro ao apagar dados do banco privado.",
        tone: "err",
      });
    } finally {
      setBusy(false);
    }
  };

  const dupShaMap = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const r of rows) {
      if (r.sha256) counts[r.sha256] = (counts[r.sha256] || 0) + 1;
    }
    return counts;
  }, [rows]);

  const stats = useMemo(() => {
    let nCopied = 0;
    let nDup = 0;
    let nErr = 0;
    let indexedCount = 0;
    let pdfStoredCount = 0;
    const processSet = new Set<string>();

    for (const r of rows) {
      if (r.status === "Copiado" || r.status === "Simulado") nCopied++;
      if (r.status === "JaExiste") nDup++;
      if (r.status === "Erro") nErr++;
      if (r.content_text) indexedCount++;
      if (r.has_pdf) pdfStoredCount++;
      if (r.process_number) processSet.add(r.process_number);
    }
    let shaDup = 0;
    for (const count of Object.values(dupShaMap)) {
      if (count > 1) shaDup += count - 1;
    }
    const anos = countBy(rows, getAno);
    const meses = countBy(rows, getMes);
    const situacoes = countBy(rows, (r) => r.status);
    const metodos = countBy(rows, (r) => r.metodo || "—");
    const anoTop = Object.keys(anos).sort((a, b) => anos[b] - anos[a])[0];

    return {
      nCopied,
      nDup,
      nErr,
      shaDup,
      indexedCount,
      pdfStoredCount,
      processesCount: processSet.size,
      anos,
      meses,
      situacoes,
      metodos,
      anoTopLabel: anoTop ? `${anoTop} (${anos[anoTop]})` : "—",
    };
  }, [rows, dupShaMap]);

  const statusOptions = useMemo(
    () => uniqueSorted(rows, (r) => r.status),
    [rows],
  );
  const anoOptions = useMemo(() => uniqueSorted(rows, getAno), [rows]);
  const metodoOptions = useMemo(
    () => uniqueSorted(rows, (r) => r.metodo),
    [rows],
  );

  const normalizedRows = useMemo(
    () =>
      rows.map((r) => ({
        doc: r,
        procHaystack: normalizeSearchText(
          `${r.process_number} ${r.nome} ${r.origem} ${r.destino}`,
        ),
        fullHaystack: normalizeSearchText(
          `${r.process_number} ${r.nome} ${r.content_text} ${r.detalhes} ${r.assinante} ${r.sha256} ${r.origem} ${r.destino}`,
        ),
      })),
    [rows],
  );

  const filteredRows = useMemo(() => {
    const qTerms = tokenizeSearchQuery(query);
    const procTerms = tokenizeSearchQuery(processQuery);

    const out = normalizedRows
      .filter(({ doc: r, procHaystack, fullHaystack }) => {
        if (filterStatus && r.status !== filterStatus) return false;
        if (filterAno && getAno(r) !== filterAno) return false;
        if (filterMes && (r.data || "").slice(5, 7) !== filterMes) return false;
        if (filterMetodo && r.metodo !== filterMetodo) return false;
        if (procTerms.length > 0 && !matchesSearchTerms(procHaystack, procTerms)) {
          return false;
        }
        if (qTerms.length > 0 && !matchesSearchTerms(fullHaystack, qTerms)) {
          return false;
        }
        return true;
      })
      .map(({ doc }) => doc);

    return out.sort((a, b) => {
      const x = String(a[sortKey] || "").toLowerCase();
      const y = String(b[sortKey] || "").toLowerCase();
      return x < y ? -sortDir : x > y ? sortDir : 0;
    });
  }, [
    normalizedRows,
    query,
    processQuery,
    filterStatus,
    filterAno,
    filterMes,
    filterMetodo,
    sortKey,
    sortDir,
  ]);

  const selectedDoc = useMemo(
    () =>
      selectedDocKey
        ? rows.find((r) => r.doc_key === selectedDocKey) ?? null
        : null,
    [rows, selectedDocKey],
  );

  useEffect(() => {
    if (!selectedDoc) {
      setPdfLoadingKey(null);
      return;
    }
    const docKey = selectedDoc.doc_key;
    if (pdfUrlsRef.current[docKey]) {
      setPdfLoadingKey(null);
      return;
    }
    if (!selectedDoc.has_pdf) {
      setPdfLoadingKey(null);
      return;
    }
    if (pdfFetchInFlight.current.has(docKey)) return;

    let cancelled = false;
    pdfFetchInFlight.current.add(docKey);
    setPdfLoadingKey(docKey);

    void (async () => {
      try {
        const url = await fetchPdfBlobUrl(docKey);
        if (cancelled) {
          URL.revokeObjectURL(url);
          return;
        }
        rememberPdfUrl(docKey, url);
      } catch {
        // Modal shows fallback when URL is missing.
      } finally {
        pdfFetchInFlight.current.delete(docKey);
        if (!cancelled) {
          setPdfLoadingKey((prev) => (prev === docKey ? null : prev));
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [selectedDoc, rememberPdfUrl]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === 1 ? -1 : 1));
    } else {
      setSortKey(key);
      setSortDir(1);
    }
  };

  const hasActiveFilters = Boolean(
    query.trim() ||
      processQuery.trim() ||
      filterStatus ||
      filterAno ||
      filterMes ||
      filterMetodo,
  );

  const handleResetFilters = () => {
    setQuery("");
    setProcessQuery("");
    setFilterStatus("");
    setFilterAno("");
    setFilterMes("");
    setFilterMetodo("");
  };

  const handleExport = () => {
    if (!filteredRows.length) {
      setBanner({ text: "Nada para exportar.", tone: "err" });
      return;
    }
    const csvContent = buildExportCsv(filteredRows);
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "documentos_assinados.csv";
    document.body.appendChild(a);
    a.click();
    window.setTimeout(() => {
      URL.revokeObjectURL(url);
      a.remove();
    }, 500);
  };

  const activeKeyword = query.trim();

  return (
    <>
      <header>
        <div className="brand">
          <h1>Painel de Documentos Assinados</h1>
          <small>Documentos assinados digitalmente</small>
        </div>
        <div className="bar noprint">
          <label
            className="btn sec"
            htmlFor="fCsv"
            aria-disabled={busy || Boolean(authError)}
          >
            Carregar CSV
          </label>
          <input
            type="file"
            id="fCsv"
            accept=".csv,text/csv,application/csv,application/vnd.ms-excel,text/plain"
            disabled={busy || Boolean(authError)}
            onChange={handleCsvUpload}
          />
          <label
            className="btn sec"
            htmlFor="fPdf"
            aria-disabled={busy || Boolean(authError)}
          >
            Carregar PDFs
          </label>
          <input
            type="file"
            id="fPdf"
            accept=".pdf,application/pdf"
            multiple
            disabled={busy || Boolean(authError)}
            onChange={handlePdfUpload}
          />
          <label
            className="btn sec"
            htmlFor="fPdfDir"
            aria-disabled={busy || Boolean(authError)}
          >
            Pasta de PDFs
          </label>
          <input
            ref={folderInputRef}
            type="file"
            id="fPdfDir"
            multiple
            disabled={busy || Boolean(authError)}
            onChange={handlePdfUpload}
          />
          <button
            type="button"
            className="sec"
            disabled={busy || Boolean(authError)}
            onClick={handleExport}
          >
            Exportar CSV
          </button>
          <button
            type="button"
            className="sec"
            onClick={() => window.print()}
          >
            Imprimir
          </button>
          <button
            type="button"
            className="dng"
            disabled={busy || Boolean(authError)}
            onClick={handleClear}
          >
            Limpar dados
          </button>
        </div>
      </header>

      <main>
        {banner && (
          <div
            role="status"
            className={`banner ${banner.tone === "ok" ? "ok" : banner.tone === "err" ? "err" : ""}`}
          >
            {banner.text}
          </div>
        )}

        {loading ? (
          <div className="card empty-card">
            <h2>Carregando documentos salvos...</h2>
            <p className="muted">
              Consultando seu banco de dados privado de documentos assinados.
            </p>
          </div>
        ) : authError ? (
          <div className="card empty-card">
            <h2>Autenticação necessária</h2>
            <p>{authError}</p>
          </div>
        ) : rows.length === 0 ? (
          <div className="card empty-card">
            <h2>Nenhum dado carregado</h2>
            <p>
              Use <b>Carregar CSV</b> para abrir o{" "}
              <code>relatorio_varredura.csv</code> e/ou{" "}
              <b>Carregar PDFs</b> / <b>Pasta de PDFs</b> para selecionar os
              arquivos da pasta <i>Documentos Assinados</i>.
            </p>
            <p className="muted">
              Ao selecionar os PDFs (ou a pasta inteira) uma única vez, o painel
              extrai o número do processo e o texto interno, e também{" "}
              <b>guarda o arquivo PDF no seu banco privado</b> para busca e
              pré-visualização em qualquer computador ou celular.
            </p>
            <p className="muted" style={{ marginBottom: 0 }}>
              Ficam salvos no banco privado: metadados, processo, texto indexado,
              hash SHA-256 e o <b>arquivo PDF</b> (até{" "}
              {(MAX_PDF_BYTES / (1024 * 1024)).toFixed(1)} MB por arquivo). A
              pré-visualização volta sozinha após religar o PC ou fechar o
              navegador.
            </p>
          </div>
        ) : (
          <div>
            <p className="sync-note noprint">
              Banco privado sincronizado entre computador e celular · Apenas
              documentos assinados · PDFs guardados no banco privado para
              pré-visualização em qualquer dispositivo ({stats.pdfStoredCount} de{" "}
              {rows.length} com arquivo).
            </p>

            {(stats.indexedCount < rows.length ||
              stats.pdfStoredCount < rows.length) && (
              <div className="hint-bar noprint">
                <span>
                  {stats.pdfStoredCount === 0
                    ? "Dica: selecione a pasta de PDFs uma vez para indexar o conteúdo e guardar os arquivos no banco privado — a pré-visualização fica disponível depois de religar o PC."
                    : stats.pdfStoredCount < rows.length
                      ? `${stats.pdfStoredCount} de ${rows.length} documentos com PDF no banco privado. Selecione os demais para liberar a pré-visualização remota.`
                      : stats.indexedCount === 0
                        ? "Dica: selecione a pasta de PDFs uma vez para indexar o conteúdo completo e pesquisar itens ou materiais (como \"computador\") em qualquer dispositivo."
                        : `${stats.indexedCount} de ${rows.length} documentos com texto indexado. Selecione os demais PDFs/pasta para incluir todo o acervo na busca por itens.`}
                </span>
                <label
                  className="btn sec"
                  htmlFor="fPdfDir"
                  style={{ padding: "4px 10px", fontSize: 12 }}
                >
                  Guardar pasta de PDFs
                </label>
              </div>
            )}

            <section className="kpis">
              <div className="kpi">
                <b>{rows.length}</b>
                <span>Documentos assinados</span>
              </div>
              <div className="kpi">
                <b>{stats.processesCount}</b>
                <span>Processos identificados</span>
              </div>
              <div className="kpi">
                <b>{stats.indexedCount}</b>
                <span>Indexados p/ busca</span>
              </div>
              <div className="kpi">
                <b>{stats.pdfStoredCount}</b>
                <span>PDFs no banco</span>
              </div>
              <div className="kpi ok">
                <b>{stats.nCopied}</b>
                <span>Copiados</span>
              </div>
              <div className="kpi warn">
                <b>{stats.nDup}</b>
                <span>Duplicados</span>
              </div>
              <div className="kpi warn">
                <b>{stats.shaDup}</b>
                <span>SHA-256 repetido</span>
              </div>
              <div className="kpi err">
                <b>{stats.nErr}</b>
                <span>Erros</span>
              </div>
              <div className="kpi">
                <b>{stats.anoTopLabel}</b>
                <span>Ano mais frequente</span>
              </div>
            </section>

            <section className="card">
              <div className="card-head">
                <h2>
                  Documentos{" "}
                  <span className="muted" style={{ fontWeight: 400 }}>
                    ({filteredRows.length} de {rows.length})
                  </span>
                </h2>
                {hasActiveFilters && (
                  <button
                    type="button"
                    className="sec noprint"
                    style={{ padding: "4px 10px", fontSize: 12 }}
                    onClick={handleResetFilters}
                  >
                    Limpar filtros
                  </button>
                )}
              </div>

              <div className="search-grid noprint">
                <div className="field">
                  <label htmlFor="qKeyword">
                    Pesquisar palavra-chave, item ou material
                  </label>
                  <input
                    id="qKeyword"
                    type="search"
                    placeholder="Ex.: computador, impressora, oxigênio, nome ou hash..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="qProcess">
                    Pesquisar identificação do processo
                  </label>
                  <input
                    id="qProcess"
                    type="search"
                    placeholder="Nº do processo / SEI (ex.: 25000.123456/2026-12)"
                    value={processQuery}
                    onChange={(e) => setProcessQuery(e.target.value)}
                  />
                </div>
              </div>

              <div className="filters-row noprint">
                <select
                  aria-label="Filtrar por situação"
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                >
                  <option value="">Todas as situações</option>
                  {statusOptions.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Filtrar por ano"
                  value={filterAno}
                  onChange={(e) => setFilterAno(e.target.value)}
                >
                  <option value="">Todos os anos</option>
                  {anoOptions.map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Filtrar por mês"
                  value={filterMes}
                  onChange={(e) => setFilterMes(e.target.value)}
                >
                  <option value="">Todos os meses</option>
                  {MESES.map((m, i) => {
                    const val = `0${i + 1}`.slice(-2);
                    return (
                      <option key={val} value={val}>
                        {m}
                      </option>
                    );
                  })}
                </select>
                <select
                  aria-label="Filtrar por método"
                  value={filterMetodo}
                  onChange={(e) => setFilterMetodo(e.target.value)}
                >
                  <option value="">Todos os métodos</option>
                  {metodoOptions.map((mt) => (
                    <option key={mt} value={mt}>
                      {mt}
                    </option>
                  ))}
                </select>
              </div>

              <div className="tw">
                <table>
                  <thead>
                    <tr>
                      {COLS.map((c) => (
                        <th key={c.key} onClick={() => handleSort(c.key)}>
                          {c.label}
                          {sortKey === c.key ? (sortDir > 0 ? " ▲" : " ▼") : ""}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRows.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="muted">
                          Nenhum documento encontrado com esses critérios.
                        </td>
                      </tr>
                    ) : (
                      filteredRows.map((r) => {
                        const snippet = activeKeyword
                          ? findMatchSnippet(r.content_text, activeKeyword, 75) ||
                            findMatchSnippet(r.detalhes, activeKeyword, 75) ||
                            findMatchSnippet(r.origem, activeKeyword, 75)
                          : null;

                        return (
                          <tr
                            key={r.doc_key}
                            onClick={() => setSelectedDocKey(r.doc_key)}
                          >
                            <td>
                              {r.process_number ? (
                                <span className="proc-badge">
                                  {r.process_number}
                                </span>
                              ) : (
                                <span className="muted">—</span>
                              )}
                            </td>
                            <td>
                              <div className="doc-title">{r.nome}</div>
                              {(r.content_text || r.has_pdf) && (
                                <div className="doc-meta">
                                  {r.content_text ? (
                                    <span className="indexed-pill">
                                      Texto indexado
                                    </span>
                                  ) : null}
                                  {r.has_pdf ? (
                                    <span className="indexed-pill">
                                      PDF no banco
                                    </span>
                                  ) : null}
                                </div>
                              )}
                              {snippet && (
                                <span className="snippet">
                                  {snippet.prefixEllipsis ? "…" : ""}
                                  {snippet.before}
                                  <mark>{snippet.match}</mark>
                                  {snippet.after}
                                  {snippet.suffixEllipsis ? "…" : ""}
                                </span>
                              )}
                            </td>
                            <td style={{ whiteSpace: "nowrap" }}>
                              {r.data || "—"}
                            </td>
                            <td>
                              <span className={statusTagClass(r.status)}>
                                {r.status}
                              </span>
                            </td>
                            <td>{r.metodo || "—"}</td>
                            <td>{r.assinante || "—"}</td>
                            <td className="mono">
                              {r.sha256 ? `${r.sha256.slice(0, 12)}…` : ""}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="charts">
              <div className="card">
                <h2>Documentos por ano</h2>
                <BarChart
                  data={stats.anos}
                  color="#3b82f6"
                  ariaLabel="Gráfico de documentos por ano"
                />
              </div>
              <div className="card">
                <h2>Documentos por mês</h2>
                <BarChart
                  data={stats.meses}
                  color="#10b981"
                  formatMonth
                  ariaLabel="Gráfico de documentos por mês"
                />
              </div>
              <div className="card">
                <h2>Situação</h2>
                <PieChart
                  data={stats.situacoes}
                  ariaLabel="Gráfico de situação dos documentos"
                />
              </div>
              <div className="card">
                <h2>Método de detecção</h2>
                <PieChart
                  data={stats.metodos}
                  ariaLabel="Gráfico de método de detecção"
                />
              </div>
            </section>
          </div>
        )}
      </main>

      <DocumentModal
        doc={selectedDoc}
        duplicateCount={
          selectedDoc?.sha256 ? dupShaMap[selectedDoc.sha256] ?? 0 : 0
        }
        pdfBlobUrl={
          selectedDoc
            ? safePdfPreviewUrl(pdfUrls[selectedDoc.doc_key])
            : ""
        }
        pdfLoading={Boolean(
          selectedDoc && pdfLoadingKey === selectedDoc.doc_key,
        )}
        activeQuery={activeKeyword}
        onClose={() => setSelectedDocKey(null)}
      />
    </>
  );
}
