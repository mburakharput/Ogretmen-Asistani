-- Run once in the existing Supabase project's SQL Editor.
-- This creates a separate backup table without changing existing school tables.
begin;
create table if not exists public.exam_cloud_backups (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 created_at timestamptz not null default now(),
 label text not null check (char_length(label) between 1 and 120),
 payload jsonb not null check (jsonb_typeof(payload) = 'object' and payload -> 'version' = '1'::jsonb and octet_length(payload::text) <= 10485760),
 sha256 text not null check (sha256 ~ '^[a-f0-9]{64}$'),
 bytes integer not null check (bytes between 1 and 10485760),
 question_count integer not null check (question_count between 0 and 10000),
 passage_count integer not null check (passage_count between 0 and 1000),
 exam_count integer not null check (exam_count between 0 and 1000)
);
create index if not exists exam_cloud_backups_user_date on public.exam_cloud_backups (user_id, created_at desc);
alter table public.exam_cloud_backups enable row level security;
revoke all on public.exam_cloud_backups from anon;
revoke all on public.exam_cloud_backups from authenticated;
grant select, insert, delete on public.exam_cloud_backups to authenticated;
drop policy if exists exam_backup_read_own on public.exam_cloud_backups;
create policy exam_backup_read_own on public.exam_cloud_backups for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists exam_backup_insert_own on public.exam_cloud_backups;
create policy exam_backup_insert_own on public.exam_cloud_backups for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists exam_backup_delete_own on public.exam_cloud_backups;
create policy exam_backup_delete_own on public.exam_cloud_backups for delete to authenticated using ((select auth.uid()) = user_id);
commit;
