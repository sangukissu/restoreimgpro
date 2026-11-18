-- The dashboard's credit count listens for changes to the customer's own profile row (hooks/use-credits.ts),
-- but the table was never published, so the count only changed on reload. Row level security still applies:
-- customers only ever receive their own row, and the hook filters to it.
alter publication supabase_realtime add table public.user_profiles;
