-- "I made this": each signed-in person marks the recipes they have cooked.
-- Only adds a table. Nothing existing changes.

create table if not exists public.recipe_cooks (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  recipe_id uuid not null references public.recipes (id) on delete cascade,
  made_at timestamptz not null default now(),
  primary key (user_id, recipe_id)
);

create index if not exists recipe_cooks_recipe_id_idx on public.recipe_cooks (recipe_id);

alter table public.recipe_cooks enable row level security;

-- Each person sees and changes only their own marks.
drop policy if exists "people see their own cooks" on public.recipe_cooks;
create policy "people see their own cooks" on public.recipe_cooks
  for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "people add their own cooks" on public.recipe_cooks;
create policy "people add their own cooks" on public.recipe_cooks
  for insert to authenticated
  with check (user_id = (select auth.uid()));

drop policy if exists "people update their own cooks" on public.recipe_cooks;
create policy "people update their own cooks" on public.recipe_cooks
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

drop policy if exists "people remove their own cooks" on public.recipe_cooks;
create policy "people remove their own cooks" on public.recipe_cooks
  for delete to authenticated
  using (user_id = (select auth.uid()));

grant select, insert, update, delete on public.recipe_cooks to authenticated;
