-- Ingredient prices and cost settings: anyone can read them,
-- only the site's owner (Asi) can add, change or delete them.
-- Ship the site code that saves prices as the signed-in visitor first.

-- Who counts as the site's owner. Not readable through the API.
create table if not exists public.site_admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);
alter table public.site_admins enable row level security;
revoke all on public.site_admins from anon, authenticated;

insert into public.site_admins (user_id)
values ('f95fdf1c-0813-4f0c-a0a7-22e83f72ebb7')  -- Asi's Google sign-in
on conflict do nothing;

create or replace function public.is_site_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.site_admins where user_id = (select auth.uid())
  );
$$;
revoke all on function public.is_site_admin() from public;
grant execute on function public.is_site_admin() to anon, authenticated;

-- ingredients
drop policy if exists "public all ingredients" on public.ingredients;
create policy "ingredients are public" on public.ingredients
  for select using (true);
create policy "owner adds ingredients" on public.ingredients
  for insert to authenticated with check ((select public.is_site_admin()));
create policy "owner changes ingredients" on public.ingredients
  for update to authenticated
  using ((select public.is_site_admin()))
  with check ((select public.is_site_admin()));
create policy "owner deletes ingredients" on public.ingredients
  for delete to authenticated using ((select public.is_site_admin()));

-- app_settings (hourly rate, currency)
drop policy if exists "public all app_settings" on public.app_settings;
create policy "settings are public" on public.app_settings
  for select using (true);
create policy "owner adds settings" on public.app_settings
  for insert to authenticated with check ((select public.is_site_admin()));
create policy "owner changes settings" on public.app_settings
  for update to authenticated
  using ((select public.is_site_admin()))
  with check ((select public.is_site_admin()));
create policy "owner deletes settings" on public.app_settings
  for delete to authenticated using ((select public.is_site_admin()));
