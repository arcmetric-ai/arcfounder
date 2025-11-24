-- Run this in Supabase SQL Editor to fix the broken images

-- 1. Make the 'media' bucket public so getPublicUrl works
update storage.buckets
set public = true
where id = 'media';

-- 2. Ensure the bucket exists if it wasn't created
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do update set public = true;

-- 3. Ensure public access policy exists
drop policy if exists "Public Access" on storage.objects;
create policy "Public Access" on storage.objects for select using ( bucket_id = 'media' );

-- 4. Ensure upload policy exists
drop policy if exists "Auth Upload" on storage.objects;
create policy "Auth Upload" on storage.objects for insert with check ( bucket_id = 'media' and auth.role() = 'authenticated' );
