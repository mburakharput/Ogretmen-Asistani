begin;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('account-files','account-files',false,4194304,array['application/pdf','application/vnd.openxmlformats-officedocument.wordprocessingml.document','text/plain','image/jpeg','image/png','image/webp'])
on conflict(id) do update set public=false,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;

create table if not exists public.account_files (
 id uuid primary key,
 user_id uuid not null references auth.users(id),
 name text not null check(length(name) between 1 and 180),
 path text not null unique,
 mime text not null,
 size integer not null check(size between 1 and 4194304),
 created_at timestamptz not null default now(),
 check(split_part(path,'/',1)=user_id::text)
);
alter table public.account_files enable row level security;
revoke all on public.account_files from anon;
grant select,insert on public.account_files to authenticated;
create index if not exists account_files_owner_created on public.account_files(user_id,created_at desc);
drop policy if exists account_files_read_own on public.account_files;
create policy account_files_read_own on public.account_files for select to authenticated using(user_id=(select auth.uid()));
drop policy if exists account_files_insert_own on public.account_files;
create policy account_files_insert_own on public.account_files for insert to authenticated with check(user_id=(select auth.uid()));

-- Restrictive policy protects this bucket even if another broad storage policy exists.
drop policy if exists private_account_files_guard on storage.objects;
create policy private_account_files_guard on storage.objects as restrictive for all to public
using(bucket_id<>'account-files' or (storage.foldername(name))[1]=(select auth.uid())::text)
with check(bucket_id<>'account-files' or (storage.foldername(name))[1]=(select auth.uid())::text);
drop policy if exists private_account_files_read on storage.objects;
create policy private_account_files_read on storage.objects for select to authenticated
using(bucket_id='account-files' and (storage.foldername(name))[1]=(select auth.uid())::text);
drop policy if exists private_account_files_insert on storage.objects;
create policy private_account_files_insert on storage.objects for insert to authenticated
with check(bucket_id='account-files' and (storage.foldername(name))[1]=(select auth.uid())::text);
drop policy if exists private_account_files_cleanup on storage.objects;
create policy private_account_files_cleanup on storage.objects for delete to authenticated
using(bucket_id='account-files' and (storage.foldername(name))[1]=(select auth.uid())::text);
commit;
