-- 20261022_lock_down_user_profiles.sql
-- Security fix: stop end users from writing to user_profiles or calling
-- credit-granting functions directly with the public (anon) key.
--
-- Before this migration, 11_clean_payment_schema.sql granted ALL on
-- user_profiles to `authenticated`, and the "Users can update own profile"
-- RLS policy allowed any signed-in user to update their own row. That meant
-- anyone could run, from the browser console:
--   supabase.from("user_profiles").update({ is_admin: true, credits: 999999 })
--
-- All legitimate writes now go through the server with the service-role
-- client (supabaseAdmin), which bypasses these grants and RLS.
--
-- Written to be safe on databases where earlier migrations (admin role,
-- batch restore, referrals) were never applied: missing functions are skipped.

-- 1. Admin flag (from 20260708_admin_role.sql, in case it was never applied).
alter table public.user_profiles
  add column if not exists is_admin boolean not null default false;

-- 2. user_profiles: users may only READ (their own row, via RLS).
revoke all on public.user_profiles from anon, authenticated;
grant select on public.user_profiles to authenticated;

drop policy if exists "Users can update own profile" on public.user_profiles;
drop policy if exists "Users can insert own profile" on public.user_profiles;

-- 3. Credit-granting functions: server (service role) only.
--    fail_restoration_and_refund had no ownership check (users could refund
--    their own completed restorations), and process_referral_reward was
--    executable by PUBLIC by default (anyone could mint referral credits).
--    Every overload that exists is locked down; missing ones are skipped.
do $$
declare
  fn regprocedure;
begin
  for fn in
    select p.oid::regprocedure
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public'
      and p.proname in ('fail_restoration_and_refund', 'process_referral_reward')
  loop
    execute format('revoke execute on function %s from public, anon, authenticated', fn);
    execute format('grant execute on function %s to service_role', fn);
    raise notice 'locked down %', fn;
  end loop;
end
$$;

-- reserve_restore_credits stays callable by users: it only ever subtracts
-- 1-5 credits and checks auth.uid() = p_user_id.

-- Verify after running (should return no rows):
--   select grantee, privilege_type from information_schema.role_table_grants
--   where table_name = 'user_profiles' and grantee in ('anon','authenticated')
--     and privilege_type <> 'SELECT';
