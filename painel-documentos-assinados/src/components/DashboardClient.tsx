"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { buildExportCsv, csvToRows, makeDocKey, parseCSV } from "@/lib/csv";
import { sha256 } from "@/lib/sha256";
import type {
  DocumentsGetResponse,
  DocumentsPostResponse,
  SignedDocument,
} from "@/lib/types";
import { BarChart, PieChart } from "./Charts";
import { DocumentModal, safeBlobUrl } from "./DocumentModal";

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

type SortKey = "nome" | "data" | "status" | "metodo" | "assinante" | "sha256";

const COLS: Array<{ key: SortKey; label: string }> = [
  { key: "nome", label: "Documento" },
  { key: "data", label: "Data" },
  { key: "status", label: "Situação" },
  { key: "metodo", label: "Método" },
  { key: "assinante", label: "Assinante" },
  { key: "sha256", label: "SHA-256" },
];

const BATCH_LIMIT = 5000;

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
    reader.onerror = () => reject(reader.error ?? new Error("Erro ao ler arquivo"));
    reader.readAsArrayBuffer(file);
  });
}

async function syncDocumentsToServer(
  docs: SignedDocument[],
): Promise<DocumentsPostResponse> {
  let savedTotal = 0;
  let lastResponse: DocumentsPostResponse = {
    saved: 0,
    total: 0,
    documents: [],
  };

  for (let i = 0; i < docs.length; i += BATCH_LIMIT) {
    const chunk = docs.slice(i, i + BATCH_LIMIT);
    const res = await fetch("/api/documents", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ documents: chunk }),
    });
    if (!res.ok) {
      const errData = (await res.json().catch(() => null)) as {
        error?: string;
      } | null;
      throw new Error(
        errData?.error || `Falha ao salvar no banco privado (HTTP ${res.status}).`,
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

export function DashboardClient() {
  const [rows, setRows] = useState<SignedDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [banner, setBanner] = useState<BannerState | null>(null);

  const [query, setQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterAno, setFilterAno] = useState("");
  const [filterMes, setFilterMes] = useState("");
  const [filterMetodo, setFilterMetodo] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("data");
  const [sortDir, setSortDir] = useState<1 | -1>(-1);
  const [selectedDocKey, setSelectedDocKey] = useState<string | null>(null);

  const [pdfUrls, setPdfUrls] = useState<Record<string, string>>({});
  const pdfUrlsRef = useRef<Record<string, string>>({});

  useEffect(() => {
    pdfUrlsRef.current = pdfUrls;
  }, [pdfUrls]);

  useEffect(() => {
    return () => {
      for (const url of Object.values(pdfUrlsRef.current)) {
        URL.revokeObjectURL(url);
      }
    };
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
      const text = new TextDecoder("utf-8").decode(buf);
      const parsed = csvToRows(parseCSV(text));
      if (parsed.length === 0) {
        setBanner({
          text: `Nenhum registro de documento assinado encontrado em "${file.name}" (NaoAssinado e AssinadoOutro são ignorados).`,
          tone: "info",
        });
        return;
      }

      setBanner({
        text: `Sincronizando ${parsed.length} registros de documentos assinados no banco privado...`,
        tone: "info",
      });
      const synced = await syncDocumentsToServer(parsed);
      setRows(synced.documents);
      setBanner({
        text: `${parsed.length} registros de documentos assinados lidos de "${file.name}" e sincronizados no banco privado (total salvo: ${synced.total}).`,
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
    if (!files.length) return;

    setBusy(true);
    setBanner({
      text: `Calculando SHA-256 de ${files.length} PDF(s) localmente...`,
      tone: "info",
    });

    try {
      const processed: Array<{
        nome: string;
        sha256: string;
        tamanho: number;
        modificado: string;
      }> = [];
      const newBlobUrls: Record<string, string> = { ...pdfUrlsRef.current };

      for (let i = 0; i < files.length; i++) {
        const f = files[i];
        const buf = await readArrayBuffer(f);
        const hash = await sha256(buf);
        if (newBlobUrls[f.name]) {
          URL.revokeObjectURL(newBlobUrls[f.name]);
        }
        newBlobUrls[f.name] = URL.createObjectURL(f);
        const modificado = new Date(f.lastModified).toISOString().slice(0, 10);
        processed.push({
          nome: f.name,
          sha256: hash,
          tamanho: f.size,
          modificado,
        });
        setBanner({
          text: `Processado ${i + 1} de ${files.length} PDF(s)...`,
          tone: "info",
        });
      }

      setPdfUrls(newBlobUrls);

      const bySha = new Map<string, SignedDocument>();
      const byName = new Map<string, SignedDocument>();
      for (const r of rows) {
        if (r.sha256) bySha.set(r.sha256, r);
        byName.set(r.nome, r);
      }

      let added = 0;
      let ok = 0;
      let div = 0;
      const toSync: SignedDocument[] = [];

      for (const p of processed) {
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
          toSync.push({
            ...existing,
            doc_key: makeDocKey(finalSha, existing.nome),
            sha256: finalSha,
            tamanho: p.tamanho,
            modificado: p.modificado,
            verificacao,
          });
        } else {
          toSync.push({
            doc_key: makeDocKey(p.sha256, p.nome),
            nome: p.nome,
            data_hora: "",
            data: p.modificado,
            origem: "",
            destino: "",
            status: "Carregado",
            metodo: "",
            assinante: "",
            sha256: p.sha256,
            detalhes: "PDF carregado sem registro no CSV.",
            tamanho: p.tamanho,
            modificado: p.modificado,
            verificacao: "Hash calculado a partir do PDF",
          });
          added++;
        }
      }

      setBanner({
        text: "Sincronizando metadados e hashes SHA-256 no banco privado...",
        tone: "info",
      });
      const synced = await syncDocumentsToServer(toSync);
      setRows(synced.documents);
      setBanner({
        text: `${files.length} PDF(s) processados: ${ok} conferem com o CSV, ${div} divergentes, ${added} sem registro no CSV. Metadados e hashes SHA-256 sincronizados no banco privado (PDFs ficam apenas nesta sessão).`,
        tone: div > 0 ? "err" : "ok",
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
        "Apagar todos os documentos salvos no seu banco de dados privado?",
      )
    ) {
      return;
    }

    setBusy(true);
    try {
      const res = await fetch("/api/documents", { method: "DELETE" });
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
    let comPdf = 0;
    for (const r of rows) {
      if (r.status === "Copiado" || r.status === "Simulado") nCopied++;
      if (r.status === "JaExiste") nDup++;
      if (r.status === "Erro") nErr++;
      if (r.tamanho != null) comPdf++;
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
      comPdf,
      anos,
      meses,
      situacoes,
      metodos,
      anoTopLabel: anoTop ? `${anoTop} (${anos[anoTop]})` : "—",
      mesesCount: Object.keys(meses).length,
    };
  }, [rows, dupShaMap]);

  const statusOptions = useMemo(() => uniqueSorted(rows, (r) => r.status), [rows]);
  const anoOptions = useMemo(() => uniqueSorted(rows, getAno), [rows]);
  const metodoOptions = useMemo(() => uniqueSorted(rows, (r) => r.metodo), [rows]);

  const filteredRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const out = rows.filter((r) => {
      if (filterStatus && r.status !== filterStatus) return false;
      if (filterAno && getAno(r) !== filterAno) return false;
      if (filterMes && (r.data || "").slice(5, 7) !== filterMes) return false;
      if (filterMetodo && r.metodo !== filterMetodo) return false;
      if (q) {
        const haystack = [
          r.nome,
          r.sha256,
          r.detalhes,
          r.assinante,
          r.origem,
          r.destino,
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    return out.sort((a, b) => {
      const x = String(a[sortKey] || "").toLowerCase();
      const y = String(b[sortKey] || "").toLowerCase();
      return x < y ? -sortDir : x > y ? sortDir : 0;
    });
  }, [
    rows,
    query,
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

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === 1 ? -1 : 1));
    } else {
      setSortKey(key);
      setSortDir(1);
    }
  };

  const handleResetFilters = () => {
    setQuery("");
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

  return (
    <>
      <header>
        <div>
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
            accept=".csv,text/csv,text/plain"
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
          <div className="card">
            <h2>Carregando documentos salvos...</h2>
            <p className="muted">
              Consultando seu banco de dados privado de documentos assinados.
            </p>
          </div>
        ) : authError ? (
          <div className="card">
            <h2>Autenticação necessária</h2>
            <p>{authError}</p>
          </div>
        ) : rows.length === 0 ? (
          <div className="card">
            <h2>Nenhum dado carregado</h2>
            <p>
              Use <b>Carregar CSV</b> para abrir o{" "}
              <code>relatorio_varredura.csv</code> gerado pelo script e/ou{" "}
              <b>Carregar PDFs</b> para selecionar os arquivos da pasta{" "}
              <i>Documentos Assinados</i> (dá para selecionar todos de uma vez).
            </p>
            <p className="muted" style={{ marginBottom: 0 }}>
              Apenas os <b>metadados e hashes SHA-256</b> dos documentos
              assinados são salvos no seu <b>banco de dados privado</b>,
              sincronizados automaticamente entre computador e celular. Os
              arquivos PDF não são enviados ao servidor — a verificação local e
              a pré-visualização ficam disponíveis apenas na sessão em que os
              PDFs forem selecionados.
            </p>
          </div>
        ) : (
          <div>
            <p className="sync-note noprint">
              Sincronizado no seu banco de dados privado (acessível no
              computador e no celular): apenas metadados e hashes SHA-256 são
              armazenados; pré-visualizações de PDF permanecem locais nesta
              sessão.
            </p>

            <section className="kpis">
              <div className="kpi">
                <b>{rows.length}</b>
                <span>Total de documentos</span>
              </div>
              <div className="kpi ok">
                <b>{stats.nCopied}</b>
                <span>Copiados</span>
              </div>
              <div className="kpi warn">
                <b>{stats.nDup}</b>
                <span>Duplicados (já existiam)</span>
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
                <b>{stats.comPdf}</b>
                <span>PDFs carregados</span>
              </div>
              <div className="kpi">
                <b>{stats.anoTopLabel}</b>
                <span>Ano mais frequente</span>
              </div>
              <div className="kpi">
                <b>{stats.mesesCount}</b>
                <span>Meses com documentos</span>
              </div>
            </section>

            <section className="charts">
              <div className="card">
                <h2>Documentos por ano</h2>
                <BarChart
                  data={stats.anos}
                  color="#1f6feb"
                  ariaLabel="Gráfico de documentos por ano"
                />
              </div>
              <div className="card">
                <h2>Documentos por mês</h2>
                <BarChart
                  data={stats.meses}
                  color="#2e9e5b"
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

            <section className="card">
              <h2>
                Documentos{" "}
                <span className="muted">
                  ({filteredRows.length} de {rows.length})
                </span>
              </h2>
              <div className="bar noprint" style={{ marginBottom: 10 }}>
                <input
                  type="search"
                  placeholder="Buscar por nome, hash, detalhes..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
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
                <button
                  type="button"
                  className="sec filter-reset"
                  onClick={handleResetFilters}
                >
                  Limpar filtros
                </button>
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
                        <td colSpan={6} className="muted">
                          Nenhum documento com esses filtros.
                        </td>
                      </tr>
                    ) : (
                      filteredRows.map((r) => (
                        <tr
                          key={r.doc_key}
                          onClick={() => setSelectedDocKey(r.doc_key)}
                        >
                          <td>{r.nome}</td>
                          <td>{r.data || "—"}</td>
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
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}
      </main>

      <DocumentModal
        doc={selectedDoc}
        duplicateCount={selectedDoc?.sha256 ? dupShaMap[selectedDoc.sha256] ?? 0 : 0}
        pdfBlobUrl={selectedDoc ? safeBlobUrl(pdfUrls[selectedDoc.nome]) : ""}
        onClose={() => setSelectedDocKey(null)}
      />
    </>
  );
}
