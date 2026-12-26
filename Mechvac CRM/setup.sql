-- My Work Diary: run once in Supabase > SQL Editor.
-- Creates one new table. It does not change or delete any existing table.
create table if not exists public.crm_entries (
  owner      uuid not null default auth.uid() references auth.users(id) on delete cascade,
  id         text not null,
  data       jsonb not null,
  company    text generated always as (data->>'company') stored,
  contact    text generated always as (data->>'name') stored,
  updated_at timestamptz not null default now(),
  primary key (owner, id)
);
alter table public.crm_entries enable row level security;
revoke all on public.crm_entries from anon;
grant select, insert, update, delete on public.crm_entries to authenticated;
drop policy if exists "own entries only" on public.crm_entries;
create policy "own entries only" on public.crm_entries
  for all to authenticated
  using ((select auth.uid()) = owner)
  with check ((select auth.uid()) = owner);
