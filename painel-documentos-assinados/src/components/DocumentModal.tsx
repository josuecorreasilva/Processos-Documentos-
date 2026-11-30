"use client";

import { useEffect } from "react";
import type { SignedDocument } from "@/lib/types";

interface DocumentModalProps {
  doc: SignedDocument | null;
  duplicateCount: number;
  pdfBlobUrl: string;
  onClose: () => void;
}

export function safeBlobUrl(url: string | undefined): string {
  return typeof url === "string" && url.startsWith("blob:") ? url : "";
}

export function DocumentModal({
  doc,
  duplicateCount,
  pdfBlobUrl,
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

  if (!doc) return null;

  const safeUrl = safeBlobUrl(pdfBlobUrl);

  const items: Array<{ label: string; value: string; mono?: boolean }> = [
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

        <dl className="dl">
          {items.map((item) => (
            <div key={item.label} style={{ display: "contents" }}>
              <dt>{item.label}</dt>
              <dd className={item.mono ? "mono" : undefined}>{item.value}</dd>
            </div>
          ))}
        </dl>

        {safeUrl ? (
          <>
            <iframe
              className="pdf-frame noprint"
              src={safeUrl}
              title="Pré-visualização do PDF"
            />
            <p className="noprint">
              <a href={safeUrl} target="_blank" rel="noopener noreferrer">
                Abrir PDF em nova aba
              </a>
            </p>
          </>
        ) : (
          <p className="muted noprint">
            Pré-visualização disponível apenas nesta sessão após carregar o PDF
            localmente.
          </p>
        )}
      </div>
    </div>
  );
}
