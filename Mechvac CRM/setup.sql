-- My Work Diary: run in Supabase > SQL Editor. Safe to run again.
-- Creates two tables if they are missing. It does not change or delete any entry.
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
revoke truncate, references, trigger on public.crm_entries from authenticated;
grant select, insert, update, delete on public.crm_entries to authenticated;
drop policy if exists "own entries only" on public.crm_entries;
create policy "own entries only" on public.crm_entries
  for all to authenticated
  using ((select auth.uid()) = owner)
  with check ((select auth.uid()) = owner);

-- Older versions: every edit or delete keeps the previous version here, for Backup & recover.
create table if not exists public.crm_history (
  hid        bigint generated always as identity primary key,
  owner      uuid not null,
  id         text not null,
  data       jsonb not null,
  op         text not null check (op in ('UPDATE','DELETE')),
  changed_at timestamptz not null default now()
);
create index if not exists crm_history_owner_hid on public.crm_history (owner, hid desc);
alter table public.crm_history enable row level security;
revoke all on public.crm_history from anon, authenticated;
grant select on public.crm_history to authenticated;
drop policy if exists "own history only" on public.crm_history;
create policy "own history only" on public.crm_history
  for select to authenticated using ((select auth.uid()) = owner);

create or replace function public.crm_keep_history() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'DELETE' or old.data is distinct from new.data then
    insert into public.crm_history (owner, id, data, op) values (old.owner, old.id, old.data, tg_op);
  end if;
  return null;
end $$;
revoke all on function public.crm_keep_history() from public, anon, authenticated;
drop trigger if exists crm_keep_history on public.crm_entries;
create trigger crm_keep_history after update or delete on public.crm_entries
  for each row execute function public.crm_keep_history();
