-- Step 1 of 2 for Google sign-in. Safe to run before the new site code:
-- it only adds things and keeps today's open rules in place.

-- One public row per signed-in person: the name and picture shown on their recipes.
-- No email is kept here, so visitors never see it.
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  avatar_url text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "profiles are public" on public.profiles;
create policy "profiles are public" on public.profiles
  for select using (true);

drop policy if exists "people edit their own profile" on public.profiles;
create policy "people edit their own profile" on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- Fill the profile from the Google account when someone signs in the first time.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    coalesce(new.raw_user_meta_data ->> 'avatar_url', new.raw_user_meta_data ->> 'picture')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Who added each recipe. New recipes get the signed-in person automatically.
-- Existing recipes stay empty until they are given an owner.
alter table public.recipes
  add column if not exists owner_id uuid default auth.uid()
    references public.profiles (id) on delete set null;

create index if not exists recipes_owner_id_idx on public.recipes (owner_id);
