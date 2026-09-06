-- Run in your new Supabase project's SQL editor, or with `supabase db push`.
-- This migration creates only app-owned tables; it does not modify auth.users.
begin;

create table if not exists public.saved_places (
  user_id uuid not null references auth.users(id) on delete cascade,
  place_id text not null check (length(place_id) between 1 and 500),
  restaurant jsonb not null check (
    jsonb_typeof(restaurant) = 'object'
    and restaurant ? 'place_id'
    and restaurant ? 'name'
    and restaurant ->> 'place_id' = place_id
    and jsonb_typeof(restaurant -> 'name') = 'string'
    and length(restaurant::text) < 50000
  ),
  saved_at timestamptz not null default now(),
  primary key (user_id, place_id)
);

create index if not exists saved_places_user_saved_at on public.saved_places (user_id, saved_at desc);
alter table public.saved_places enable row level security;
revoke all on public.saved_places from anon;
grant select, insert, update, delete on public.saved_places to authenticated;

create policy "Read own saved places" on public.saved_places for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "Insert own saved places" on public.saved_places for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "Update own saved places" on public.saved_places for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Delete own saved places" on public.saved_places for delete to authenticated
  using ((select auth.uid()) = user_id);

commit;
