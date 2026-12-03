alter table signed_documents
  add column if not exists process_number text not null default '',
  add column if not exists content_text text not null default '';

create index if not exists idx_signed_documents_owner_process
  on signed_documents (owner_sub, process_number);
