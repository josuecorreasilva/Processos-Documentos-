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
}

export interface DocumentsGetResponse {
  documents: SignedDocument[];
}

export interface DocumentsPostResponse {
  saved: number;
  total: number;
  documents: SignedDocument[];
}
