-- Automatic ingredient prices from Shufersal's published price file.
-- Run after 2026-12-17-owner-only-prices.sql (it needs public.is_site_admin()).
--
-- * ingredient_price_sources: which Shufersal product prices each ingredient.
--   Only the site's owner can see or change it. Ingredients with no row, or with
--   enabled = false, keep the price they have.
-- * price_refresh_runs: one row per refresh, with what changed and what was skipped.
-- * A weekly job (Sunday 03:00 UTC, 05:00 or 06:00 in Israel) calls the
--   refresh-prices Edge Function. The job reads the shared secret from Vault
--   (name: refresh_prices_cron_secret), so no key is written in this file.

create table if not exists public.ingredient_price_sources (
  ingredient_id uuid primary key references public.ingredients (id) on delete cascade,
  chain text not null default 'shufersal',
  store_id text not null default '413',          -- Shufersal ONLINE
  item_code text not null,                       -- barcode, or Shufersal's code for loose produce
  item_name text,                                -- product name as the file lists it
  -- How many of the ingredient's units one priced item holds.
  -- 500 g pack for an ingredient sold per kg: 0.5. Loose produce priced per kg
  -- for an ingredient counted "each" at about 150 g: 6.67 (lemons per kg).
  units_per_item numeric not null check (units_per_item > 0),
  enabled boolean not null default true,
  notes text,
  last_item_price numeric,                       -- shekels, as the file listed it
  last_seen_at timestamptz,
  updated_at timestamptz not null default now()
);
alter table public.ingredient_price_sources enable row level security;
revoke all on public.ingredient_price_sources from anon;
create policy "owner reads price sources" on public.ingredient_price_sources
  for select to authenticated using ((select public.is_site_admin()));
create policy "owner adds price sources" on public.ingredient_price_sources
  for insert to authenticated with check ((select public.is_site_admin()));
create policy "owner changes price sources" on public.ingredient_price_sources
  for update to authenticated
  using ((select public.is_site_admin()))
  with check ((select public.is_site_admin()));
create policy "owner deletes price sources" on public.ingredient_price_sources
  for delete to authenticated using ((select public.is_site_admin()));

create table if not exists public.price_refresh_runs (
  id bigint generated always as identity primary key,
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  trigger text not null check (trigger in ('weekly', 'button')),
  status text not null default 'running' check (status in ('running', 'done', 'failed')),
  file_name text,
  updated_count int not null default 0,
  unchanged_count int not null default 0,
  -- [{ "ingredient": "...", "reason": "not_in_file" | "big_change", "old_cents": n, "new_cents": n }]
  skipped jsonb not null default '[]'::jsonb,
  error text
);
alter table public.price_refresh_runs enable row level security;
revoke all on public.price_refresh_runs from anon;
create policy "owner reads refresh runs" on public.price_refresh_runs
  for select to authenticated using ((select public.is_site_admin()));
-- Only the Edge Function (service role) writes runs.

-- Weekly schedule
create extension if not exists pg_net;
create extension if not exists pg_cron;

select cron.unschedule(jobid) from cron.job where jobname = 'refresh-prices-weekly';
select cron.schedule(
  'refresh-prices-weekly',
  '0 3 * * 0',
  $$
  select net.http_post(
    url := 'https://ahfsrzrpbridnlqwosda.supabase.co/functions/v1/refresh-prices',
    headers := jsonb_build_object(
      'content-type', 'application/json',
      'x-cron-secret', (select decrypted_secret from vault.decrypted_secrets
                         where name = 'refresh_prices_cron_secret')
    ),
    body := '{"trigger":"weekly"}'::jsonb,
    timeout_milliseconds := 120000
  );
  $$
);
