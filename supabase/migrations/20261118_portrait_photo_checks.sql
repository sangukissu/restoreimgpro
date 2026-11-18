-- 20261118_portrait_photo_checks.sql
-- Daily cap on the family portrait photo check (one Gemini call per check). Run this whole file once in the
-- Supabase SQL editor.
--
-- It only adds one table. No existing table, column or row changes. Reachable by the service role only.
-- Until it exists, /api/family-portrait/check skips the cap and still requires credits.

begin;

create table if not exists public.portrait_photo_checks (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  photo_count smallint not null,
  created_at timestamptz not null default now()
);

create index if not exists portrait_photo_checks_user_created_idx
  on public.portrait_photo_checks (user_id, created_at desc);

alter table public.portrait_photo_checks enable row level security;
revoke all on public.portrait_photo_checks from anon, authenticated;
grant all on public.portrait_photo_checks to service_role;

commit;
