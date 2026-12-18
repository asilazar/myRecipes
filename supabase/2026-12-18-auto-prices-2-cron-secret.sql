-- Run after 2026-12-18-auto-prices.sql.
-- The weekly job sends the Vault secret refresh_prices_cron_secret; the Edge
-- Function asks the database whether it matches. The secret is made here, inside
-- the database, so nobody has to copy it anywhere.
do $$
begin
  if not exists (select 1 from vault.secrets where name = 'refresh_prices_cron_secret') then
    perform vault.create_secret(encode(extensions.gen_random_bytes(32), 'hex'),
                                'refresh_prices_cron_secret',
                                'Shared secret for the weekly refresh-prices job');
  end if;
end $$;

create or replace function public.check_refresh_prices_cron_secret(p_secret text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(p_secret <> '' and p_secret = (
    select decrypted_secret from vault.decrypted_secrets
    where name = 'refresh_prices_cron_secret'), false);
$$;
revoke all on function public.check_refresh_prices_cron_secret(text) from public, anon, authenticated;
grant execute on function public.check_refresh_prices_cron_secret(text) to service_role;
