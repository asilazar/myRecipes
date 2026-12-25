-- One category per recipe, for grouping and filtering on the recipes page.
-- Nullable, so recipes without one still show (under "Other").
alter table public.recipes
  add column if not exists category text
  check (category in ('main', 'soup', 'savory_baking', 'sweet_baking', 'sides', 'breakfast_drinks'));
