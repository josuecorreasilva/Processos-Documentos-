create table if not exists signed_documents (
  owner_sub text not null,
  doc_key text not null,
  nome text not null,
  origem text not null default '',
  destino text not null default '',
  data_hora text not null default '',
  status text not null default 'Copiado',
  metodo text not null default '',
  assinante text not null default '',
  sha256 text not null default '',
  detalhes text not null default '',
  tamanho bigint,
  modificado text not null default '',
  verificacao text not null default '',
  updated_at timestamptz not null default now(),
  primary key (owner_sub, doc_key)
);

create index if not exists idx_signed_documents_owner_data
  on signed_documents (owner_sub, data_hora desc);
