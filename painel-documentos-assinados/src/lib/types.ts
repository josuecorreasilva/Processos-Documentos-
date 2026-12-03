export interface SignedDocument {
  doc_key: string;
  nome: string;
  origem: string;
  destino: string;
  data_hora: string;
  data: string;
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
  has_pdf?: boolean;
  updated_at?: string;
}

export interface SignedDocumentPayload {
  nome: string;
  origem?: string;
  destino?: string;
  data_hora?: string;
  dataHora?: string;
  data?: string;
  status?: string;
  metodo?: string;
  assinante?: string;
  sha256?: string;
  sha?: string;
  detalhes?: string;
  tamanho?: number | null;
  modificado?: string;
  verificacao?: string;
  process_number?: string;
  processNumber?: string;
  content_text?: string;
  contentText?: string;
}

export interface DocumentsGetResponse {
  documents: SignedDocument[];
}

export interface DocumentsPostResponse {
  saved: number;
  total: number;
  documents: SignedDocument[];
}
