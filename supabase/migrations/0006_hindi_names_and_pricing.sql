-- Incremental Migration 0006: Hindi Names, Purchase Price & Dev Data Marker
-- Preserves English primary names alongside separate hindi_name columns,
-- supports independent purchase_price_paise editing, and flags temporary seed data.

alter table public.products
  add column if not exists hindi_name text,
  add column if not exists purchase_price_paise integer check (purchase_price_paise is null or purchase_price_paise >= 0),
  add column if not exists is_demo_data boolean not null default false;

alter table public.puja_packages
  add column if not exists hindi_name text,
  add column if not exists is_demo_data boolean not null default false;
