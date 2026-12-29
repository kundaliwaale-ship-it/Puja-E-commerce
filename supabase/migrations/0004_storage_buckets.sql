-- Incremental Migration 0004: Supabase Storage Buckets & Policies
-- Buckets: products, puja-packages, categories, banners
-- Public read access; admin-only upload, replace, and delete.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('products', 'products', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/avif']),
  ('puja-packages', 'puja-packages', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/avif']),
  ('categories', 'categories', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/avif']),
  ('banners', 'banners', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Public Read Access
drop policy if exists "Public can view store images" on storage.objects;
create policy "Public can view store images"
  on storage.objects for select
  using (bucket_id in ('products', 'puja-packages', 'categories', 'banners'));

-- Admin-only Upload
drop policy if exists "Admins can upload store images" on storage.objects;
create policy "Admins can upload store images"
  on storage.objects for insert
  with check (
    bucket_id in ('products', 'puja-packages', 'categories', 'banners')
    and public.is_admin()
  );

-- Admin-only Replace/Update
drop policy if exists "Admins can update store images" on storage.objects;
create policy "Admins can update store images"
  on storage.objects for update
  using (
    bucket_id in ('products', 'puja-packages', 'categories', 'banners')
    and public.is_admin()
  )
  with check (
    bucket_id in ('products', 'puja-packages', 'categories', 'banners')
    and public.is_admin()
  );

-- Admin-only Delete
drop policy if exists "Admins can delete store images" on storage.objects;
create policy "Admins can delete store images"
  on storage.objects for delete
  using (
    bucket_id in ('products', 'puja-packages', 'categories', 'banners')
    and public.is_admin()
  );
