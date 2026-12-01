alter table signed_documents
  add column if not exists pdf_blob bytea,
  add column if not exists pdf_content_type text not null default 'application/pdf',
  add column if not exists has_pdf boolean not null default false;

create index if not exists idx_signed_documents_owner_has_pdf
  on signed_documents (owner_sub, has_pdf);
