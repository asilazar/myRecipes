-- Step 2 of 2 for Google sign-in. Run only after:
--   1. the new site code is live,
--   2. Asi has signed in once, and
--   3. the existing recipes have an owner (query at the bottom, run first).
-- Anyone can still read every recipe. Only signed-in people can add one,
-- and only the person who added a recipe can change it, its photo or delete it.

-- recipes
drop policy if exists "public insert" on public.recipes;
drop policy if exists "public update" on public.recipes;
drop policy if exists "public delete" on public.recipes;

create policy "signed-in people add their own recipes" on public.recipes
  for insert to authenticated
  with check (owner_id = (select auth.uid()));

create policy "owners update their recipes" on public.recipes
  for update to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

create policy "owners delete their recipes" on public.recipes
  for delete to authenticated
  using (owner_id = (select auth.uid()));

-- recipe_ingredients: everyone reads, only the recipe's owner changes them
drop policy if exists "public all recipe_ingredients" on public.recipe_ingredients;

create policy "recipe ingredients are public" on public.recipe_ingredients
  for select using (true);

create policy "owners change their recipe ingredients" on public.recipe_ingredients
  for all to authenticated
  using (exists (
    select 1 from public.recipes r
    where r.id = recipe_id and r.owner_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.recipes r
    where r.id = recipe_id and r.owner_id = (select auth.uid())
  ));

-- recipe photos: files live under "<recipe id>/...", everyone can see them,
-- only the recipe's owner can add, replace or remove them
drop policy if exists "recipe photos public insert" on storage.objects;
drop policy if exists "recipe photos public update" on storage.objects;
drop policy if exists "recipe photos public delete" on storage.objects;

create policy "recipe photos owner insert" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'recipe-photos'
    and exists (
      select 1 from public.recipes r
      where r.id::text = (storage.foldername(name))[1]
        and r.owner_id = (select auth.uid())
    )
  );

create policy "recipe photos owner update" on storage.objects
  for update to authenticated
  using (
    bucket_id = 'recipe-photos'
    and exists (
      select 1 from public.recipes r
      where r.id::text = (storage.foldername(name))[1]
        and r.owner_id = (select auth.uid())
    )
  );

create policy "recipe photos owner delete" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'recipe-photos'
    and exists (
      select 1 from public.recipes r
      where r.id::text = (storage.foldername(name))[1]
        and r.owner_id = (select auth.uid())
    )
  );

-- Run before this file, once Asi has signed in (replace the email if needed):
-- update public.recipes
--   set owner_id = (select id from auth.users where email = '<Asi''s Google email>')
--   where owner_id is null;
