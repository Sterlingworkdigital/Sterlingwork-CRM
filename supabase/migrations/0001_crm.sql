-- Sterling Work CRM: one table of records, locked to invited people who passed two-step login.
create schema if not exists private;
revoke all on schema private from anon, authenticated;
grant usage on schema private to authenticated;

-- Who may use the CRM. Only the Supabase dashboard (or SQL editor) can add someone.
create table public.members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  added_at timestamptz not null default now()
);
alter table public.members enable row level security;
revoke all on public.members from anon, authenticated;
grant select on public.members to authenticated;
create policy "see your own membership" on public.members for select to authenticated
  using (user_id = (select auth.uid()));

-- True only for an invited member whose session has passed the authenticator code.
create function private.allowed() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(auth.jwt()->>'aal', '') = 'aal2'
     and exists (select 1 from public.members m where m.user_id = auth.uid())
$$;
revoke all on function private.allowed() from public, anon;
grant execute on function private.allowed() to authenticated;

create table public.records (
  collection text not null check (collection in ('contacts','tasks','campaigns','approvals','agents','reports','dashboards','quotes','products','rules','templates','views','config')),
  id text not null check (id ~ '^[A-Za-z0-9_-]{1,80}$'),
  data jsonb not null check (jsonb_typeof(data) = 'object' and octet_length(data::text) <= 262144),
  updated_at timestamptz not null default now(),
  updated_by uuid,
  primary key (collection, id)
);
alter table public.records enable row level security;
revoke all on public.records from anon, authenticated;
grant select, insert, update, delete on public.records to authenticated;
create policy "read"   on public.records for select to authenticated using ((select private.allowed()));
create policy "add"    on public.records for insert to authenticated with check ((select private.allowed()));
create policy "change" on public.records for update to authenticated using ((select private.allowed())) with check ((select private.allowed()));
create policy "remove" on public.records for delete to authenticated using ((select private.allowed()));

-- Every change and deletion keeps the previous version for 90 days. Not reachable from the browser.
create table private.record_history (
  n bigint generated always as identity primary key,
  collection text not null, id text not null, data jsonb not null,
  action text not null, by_user uuid, at timestamptz not null default now()
);
create index on private.record_history (collection, id, at desc);
create index on private.record_history (at);
alter table private.record_history enable row level security;

create function private.stamp() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op <> 'INSERT' and (tg_op = 'DELETE' or old.data is distinct from new.data) then
    insert into private.record_history (collection, id, data, action, by_user)
    values (old.collection, old.id, old.data, lower(tg_op), auth.uid());
    if random() < 0.01 then
      delete from private.record_history where at < now() - interval '90 days';
    end if;
  end if;
  if tg_op = 'DELETE' then return old; end if;
  new.updated_at := now(); new.updated_by := auth.uid();
  return new;
end $$;
revoke all on function private.stamp() from public, anon, authenticated;
create trigger stamp before insert or update or delete on public.records
  for each row execute function private.stamp();

-- Live updates between your devices. The read policy above also decides who hears them.
alter publication supabase_realtime add table public.records;
