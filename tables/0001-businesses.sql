-- One row for each business that the identity check knows. Its key stands here only as a digest: a copy of this table opens nothing.
create table businesses (
  business text primary key,
  name text not null,
  address text not null,
  company_number text not null,
  key_digest text not null unique,
  since timestamptz not null default now()
);
