"use client";

import { useEffect, useMemo } from "react";
import { pdfFileApiPath, safePdfPreviewUrl } from "@/lib/pdf-url";
import { findMatchSnippet } from "@/lib/search";
import type { SignedDocument } from "@/lib/types";

interface DocumentModalProps {
  doc: SignedDocument | null;
  duplicateCount: number;
  /** Optional local blob: URL (same session after selecting files). */
  pdfBlobUrl: string;
  pdfLoading?: boolean;
  activeQuery: string;
  onClose: () => void;
}

/** @deprecated use safePdfPreviewUrl — kept for existing imports */
export function safeBlobUrl(url: string | undefined): string {
  return typeof url === "string" && url.startsWith("blob:") ? url : "";
}

export function DocumentModal({
  doc,
  duplicateCount,
  pdfBlobUrl,
  pdfLoading = false,
  activeQuery,
  onClose,
}: DocumentModalProps) {
  useEffect(() => {
    if (!doc) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [doc, onClose]);

  const apiUrl = useMemo(
    () => (doc?.has_pdf ? pdfFileApiPath(doc.doc_key) : ""),
    [doc],
  );

  const previewUrl = useMemo(() => {
    const local = safePdfPreviewUrl(pdfBlobUrl);
    if (local) return local;
    return safePdfPreviewUrl(apiUrl);
  }, [pdfBlobUrl, apiUrl]);

  const openUrl = apiUrl || previewUrl;

  if (!doc) return null;

  const contentSnippet = activeQuery
    ? findMatchSnippet(doc.content_text, activeQuery, 140) ||
      findMatchSnippet(doc.detalhes, activeQuery, 140) ||
      findMatchSnippet(doc.nome, activeQuery, 140)
    : null;

  const items: Array<{
    label: string;
    value: string;
    mono?: boolean;
    badge?: boolean;
  }> = [
    {
      label: "Processo",
      value: doc.process_number || "Não identificado",
      badge: Boolean(doc.process_number),
    },
    { label: "Documento", value: doc.nome },
    { label: "Situação", value: doc.status },
    { label: "Data do registro", value: doc.data_hora || doc.data || "—" },
    { label: "Data do arquivo (PDF)", value: doc.modificado || "—" },
    { label: "Assinante encontrado", value: doc.assinante || "—" },
    { label: "Método de detecção", value: doc.metodo || "—" },
    { label: "Origem", value: doc.origem || "—" },
    { label: "Destino", value: doc.destino || "—" },
    { label: "SHA-256", value: doc.sha256 || "—", mono: true },
    {
      label: "Verificação",
      value: doc.verificacao || "Carregue o PDF para verificar",
    },
    {
      label: "Tamanho",
      value:
        doc.tamanho != null ? `${(doc.tamanho / 1024).toFixed(1)} KB` : "—",
    },
    {
      label: "Mesmo SHA-256 em",
      value: duplicateCount > 1 ? `${duplicateCount} registros` : "único",
    },
    {
      label: "Indexação de texto",
      value: doc.content_text
        ? `Indexado (${doc.content_text.length.toLocaleString("pt-BR")} caracteres)`
        : "Não indexado (selecione o PDF/pasta para indexar)",
    },
    {
      label: "Arquivo PDF",
      value: doc.has_pdf
        ? "Guardado no banco privado (pré-visualização remota)"
        : "Ainda não guardado no banco privado",
    },
    { label: "Detalhes", value: doc.detalhes || "—" },
  ];

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detalhe-titulo"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-box">
        <div
          className="bar noprint"
          style={{ justifyContent: "space-between", marginBottom: 10 }}
        >
          <h2 id="detalhe-titulo" style={{ margin: 0 }}>
            Detalhe do documento
          </h2>
          <span className="bar">
            {openUrl ? (
              <a
                className="btn sec"
                href={openUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{ textDecoration: "none" }}
              >
                Abrir PDF
              </a>
            ) : null}
            <button
              type="button"
              className="sec"
              onClick={() => window.print()}
            >
              Imprimir
            </button>
            <button type="button" onClick={onClose}>
              Fechar
            </button>
          </span>
        </div>

        {contentSnippet && (
          <div className="snippet" style={{ marginBottom: 12 }}>
            <strong style={{ display: "block", marginBottom: 3, fontSize: 11.5 }}>
              Trecho correspondente à busca:
            </strong>
            {contentSnippet.prefixEllipsis ? "…" : ""}
            {contentSnippet.before}
            <mark>{contentSnippet.match}</mark>
            {contentSnippet.after}
            {contentSnippet.suffixEllipsis ? "…" : ""}
          </div>
        )}

        <dl className="dl">
          {items.map((item) => (
            <div key={item.label} style={{ display: "contents" }}>
              <dt>{item.label}</dt>
              <dd className={item.mono ? "mono" : undefined}>
                {item.badge ? (
                  <span className="proc-badge">{item.value}</span>
                ) : (
                  item.value
                )}
              </dd>
            </div>
          ))}
        </dl>

        {doc.content_text && (
          <details className="noprint" style={{ marginTop: 10 }}>
            <summary
              className="muted"
              style={{ cursor: "pointer", fontSize: 13 }}
            >
              Ver texto indexado do PDF
            </summary>
            <div className="text-preview">{doc.content_text}</div>
          </details>
        )}

        {previewUrl ? (
          <>
            <object
              className="pdf-frame noprint"
              data={previewUrl}
              type="application/pdf"
              aria-label="Pré-visualização do PDF"
            >
              <iframe
                className="pdf-frame noprint"
                src={previewUrl}
                title="Pré-visualização do PDF"
              />
            </object>
            <p className="noprint pdf-open-row">
              <a
                className="modal-link"
                href={openUrl || previewUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Abrir PDF em nova aba
              </a>
              {doc.has_pdf ? (
                <span className="muted" style={{ marginLeft: 10, fontSize: 12 }}>
                  Arquivo no banco privado · mesma conta em qualquer dispositivo
                </span>
              ) : (
                <span className="muted" style={{ marginLeft: 10, fontSize: 12 }}>
                  Pré-visualização local desta sessão
                </span>
              )}
            </p>
            <p className="muted noprint pdf-mobile-hint">
              No celular, se a prévia ficar em branco, use{" "}
              <b>Abrir PDF</b> / <b>Abrir PDF em nova aba</b>.
            </p>
          </>
        ) : pdfLoading ? (
          <p className="muted noprint" style={{ marginBottom: 0, fontSize: 12.5 }}>
            Carregando pré-visualização do banco privado...
          </p>
        ) : doc.has_pdf ? (
          <p className="muted noprint" style={{ marginBottom: 0, fontSize: 12.5 }}>
            Não foi possível montar a pré-visualização. Tente{" "}
            <a
              className="modal-link"
              href={pdfFileApiPath(doc.doc_key)}
              target="_blank"
              rel="noopener noreferrer"
            >
              abrir o PDF diretamente
            </a>
            .
          </p>
        ) : (
          <p className="muted noprint" style={{ marginBottom: 0, fontSize: 12.5 }}>
            PDF ainda não está no banco privado. Use <b>Carregar PDFs</b> ou{" "}
            <b>Pasta de PDFs</b> para guardar o arquivo e liberar a pré-visualização
            em qualquer dispositivo.
          </p>
        )}
      </div>
    </div>
  );
}
