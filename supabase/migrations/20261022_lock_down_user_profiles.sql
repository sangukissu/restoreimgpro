-- 20261022_lock_down_user_profiles.sql
-- Security fix: stop end users from writing to user_profiles or calling
-- credit-granting functions directly with the public (anon) key.
--
-- Before this migration, 11_clean_payment_schema.sql granted ALL on
-- user_profiles to `authenticated`, and the "Users can update own profile"
-- RLS policy allowed any signed-in user to update their own row. That meant
-- anyone could run, from the browser console:
--   supabase.from("user_profiles").update({ is_admin: true, credits: 999999 })
-- and become an admin with unlimited credits.
--
-- All legitimate writes now go through the server with the service-role
-- client (supabaseAdmin), which bypasses these grants and RLS.

-- 1. user_profiles: users may only READ (their own row, via RLS).
revoke insert, update, delete on public.user_profiles from anon, authenticated;
grant select on public.user_profiles to authenticated;

drop policy if exists "Users can update own profile" on public.user_profiles;
drop policy if exists "Users can insert own profile" on public.user_profiles;

-- 2. Refund function: it had no ownership check, so any signed-in user could
--    call it on their own completed restorations and get credits back.
--    Only the server (service role) may call it now.
revoke execute on function public.fail_restoration_and_refund(uuid, text) from public, anon, authenticated;
grant execute on function public.fail_restoration_and_refund(uuid, text) to service_role;

-- 3. Referral reward: Postgres grants EXECUTE to PUBLIC by default, so anyone
--    could call this and mint referral credits. Only the payment webhook
--    (service role) should.
revoke execute on function public.process_referral_reward(uuid, integer) from public, anon, authenticated;
grant execute on function public.process_referral_reward(uuid, integer) to service_role;

-- reserve_restore_credits stays callable by users: it only ever subtracts
-- 1-5 credits and checks auth.uid() = p_user_id.

-- 4. Verify after running (should return no rows for anon/authenticated):
--   select grantee, privilege_type from information_schema.role_table_grants
--   where table_name = 'user_profiles' and grantee in ('anon','authenticated')
--     and privilege_type <> 'SELECT';
