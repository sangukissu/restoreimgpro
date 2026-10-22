-- 20261022_admin_panel.sql
-- Admin panel (/admin): email log, audit log, and read-only reporting views.
--
-- Everything here is read/written only by the service role from server code.
-- anon/authenticated get no access: the tables have RLS with no policies, and
-- the views/function have their grants revoked (Supabase's default privileges
-- would otherwise expose new views in `public` through the API).

-- ---------------------------------------------------------------------------
-- 1. Email log + audit log
-- ---------------------------------------------------------------------------
create table if not exists public.admin_email_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  to_email text not null,
  from_email text not null,
  reply_to text,
  subject text not null,
  body_text text not null,
  template_key text,
  batch_id uuid,
  resend_id text,
  status text not null default 'sent' check (status in ('sent', 'failed')),
  error text,
  sent_by text not null,
  created_at timestamptz not null default now()
);
create index if not exists admin_email_logs_user_id_idx on public.admin_email_logs (user_id, created_at desc);
create index if not exists admin_email_logs_created_at_idx on public.admin_email_logs (created_at desc);
alter table public.admin_email_logs enable row level security;
revoke all on public.admin_email_logs from anon, authenticated;

create table if not exists public.admin_audit_log (
  id uuid primary key default gen_random_uuid(),
  actor_email text not null,
  action text not null,
  target_user_id uuid references auth.users(id) on delete set null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists admin_audit_log_created_at_idx on public.admin_audit_log (created_at desc);
create index if not exists admin_audit_log_target_idx on public.admin_audit_log (target_user_id, created_at desc);
alter table public.admin_audit_log enable row level security;
revoke all on public.admin_audit_log from anon, authenticated;

-- ---------------------------------------------------------------------------
-- 2. Every generation across all tools, in one shape.
--    state: completed | failed | in_progress | stuck (unfinished for > 1 hour)
-- ---------------------------------------------------------------------------
create or replace view public.admin_generations as
with g as (
  select id, user_id, 'restore'::text as tool, status, error_message, created_at, updated_at from public.image_restorations
  union all
  select id, user_id, 'animate', status, error_message, created_at, updated_at from public.video_generations
  union all
  select id, user_id, 'hug', status, null::text, created_at, updated_at from public.nostalgic_hug_generations
  union all
  select id, user_id, 'add_person', status, null::text, created_at, updated_at from public.add_person_generations
  union all
  select id, user_id, 'remove_person', status, null::text, created_at, updated_at from public.remove_person_generations
  union all
  select id, user_id, 'family_portrait', status, null::text, created_at, updated_at from public.family_portraits
)
select
  g.*,
  case
    when g.status = 'completed' then 'completed'
    when g.status = 'failed' then 'failed'
    when coalesce(g.updated_at, g.created_at) < now() - interval '1 hour' then 'stuck'
    else 'in_progress'
  end as state
from g;

revoke all on public.admin_generations from anon, authenticated;
grant select on public.admin_generations to service_role;

-- ---------------------------------------------------------------------------
-- 3. One row per user with everything the admin list needs, so filtering,
--    sorting and paging happen in Postgres instead of in the app.
--    A checkout is "abandoned" when it was opened > 30 min ago and never
--    completed or failed.
-- ---------------------------------------------------------------------------
create or replace view public.admin_user_summary as
with pay as (
  select
    user_id,
    count(*) filter (where status = 'completed') as completed_payments,
    coalesce(sum(amount_cents) filter (where status = 'completed'), 0) as revenue_cents,
    max(created_at) filter (where status = 'completed') as last_paid_at
  from public.payments
  group by user_id
), chk as (
  select user_id, count(*) as abandoned_checkouts, max(created_at) as last_abandoned_at
  from public.checkout_attempts
  where completed_at is null and failed_at is null and created_at < now() - interval '30 minutes'
  group by user_id
), gen as (
  select
    user_id,
    count(*) as generations,
    count(*) filter (where state = 'failed') as failed_generations,
    max(created_at) as last_generation_at
  from public.admin_generations
  group by user_id
), last_gen as (
  select distinct on (user_id) user_id, state as last_generation_state, tool as last_generation_tool
  from public.admin_generations
  order by user_id, created_at desc
), mail as (
  select user_id, max(created_at) as last_emailed_at
  from public.admin_email_logs
  where status = 'sent' and user_id is not null
  group by user_id
)
select
  u.id,
  coalesce(nullif(p.email, ''), u.email, '') as email,
  coalesce(nullif(p.name, ''), u.raw_user_meta_data ->> 'full_name', u.raw_user_meta_data ->> 'name', '') as name,
  u.created_at,
  u.last_sign_in_at,
  u.raw_app_meta_data ->> 'provider' as provider,
  coalesce(p.credits, 0) as credits,
  coalesce(p.is_admin, false) as is_admin,
  coalesce(pay.completed_payments, 0)::int as completed_payments,
  coalesce(pay.revenue_cents, 0)::bigint as revenue_cents,
  pay.last_paid_at,
  coalesce(chk.abandoned_checkouts, 0)::int as abandoned_checkouts,
  chk.last_abandoned_at,
  coalesce(gen.generations, 0)::int as generations,
  coalesce(gen.failed_generations, 0)::int as failed_generations,
  gen.last_generation_at,
  last_gen.last_generation_state,
  last_gen.last_generation_tool,
  mail.last_emailed_at,
  case
    when last_gen.last_generation_state = 'failed' then 'generation_failed'
    when coalesce(pay.completed_payments, 0) > 0 and coalesce(gen.generations, 0) > 0 then 'customer'
    when coalesce(pay.completed_payments, 0) > 0 then 'paid_no_generation'
    when coalesce(chk.abandoned_checkouts, 0) > 0 then 'checkout_abandoned'
    when coalesce(gen.generations, 0) > 0 then 'tried_free'
    else 'signed_up'
  end as stage
from auth.users u
left join public.user_profiles p on p.user_id = u.id
left join pay on pay.user_id = u.id
left join chk on chk.user_id = u.id
left join gen on gen.user_id = u.id
left join last_gen on last_gen.user_id = u.id
left join mail on mail.user_id = u.id;

revoke all on public.admin_user_summary from anon, authenticated;
grant select on public.admin_user_summary to service_role;

-- ---------------------------------------------------------------------------
-- 4. Activity feed: signups, purchases, abandoned checkouts (that never led to
--    a purchase), failed generations.
-- ---------------------------------------------------------------------------
create or replace view public.admin_activity as
select 'signup:' || u.id as key, 'signup'::text as kind, u.created_at as at, u.id as user_id,
       coalesce('via ' || (u.raw_app_meta_data ->> 'provider'), '') as detail
from auth.users u
union all
select 'pay:' || p.id, 'purchase', p.created_at, p.user_id,
       '$' || to_char(p.amount_cents / 100.0, 'FM999990.00') || ' · ' || p.credits_purchased || ' credits'
from public.payments p
where p.status = 'completed'
union all
select 'abandon:' || c.id, 'checkout_abandoned', c.created_at, c.user_id,
       coalesce(c.plan_id, '') || coalesce(' · reason: ' || c.exit_reason, '')
from public.checkout_attempts c
where c.completed_at is null and c.failed_at is null and c.created_at < now() - interval '30 minutes'
  and not exists (
    select 1 from public.payments p2
    where p2.user_id = c.user_id and p2.status = 'completed' and p2.created_at >= c.created_at
  )
union all
select 'fail:' || g.id, 'generation_failed', coalesce(g.updated_at, g.created_at), g.user_id,
       g.tool || coalesce(' · ' || left(g.error_message, 120), '')
from public.admin_generations g
where g.state = 'failed';

revoke all on public.admin_activity from anon, authenticated;
grant select on public.admin_activity to service_role;

-- ---------------------------------------------------------------------------
-- 5. Overview numbers in one round trip.
-- ---------------------------------------------------------------------------
create or replace function public.admin_overview()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'total_users',          (select count(*) from auth.users),
    'signups_24h',          (select count(*) from auth.users where created_at > now() - interval '1 day'),
    'signups_7d',           (select count(*) from auth.users where created_at > now() - interval '7 days'),
    'customers',            (select count(distinct user_id) from public.payments where status = 'completed'),
    'revenue_total_cents',  (select coalesce(sum(amount_cents), 0) from public.payments where status = 'completed'),
    'revenue_30d_cents',    (select coalesce(sum(amount_cents), 0) from public.payments where status = 'completed' and created_at > now() - interval '30 days'),
    'purchases_7d',         (select count(*) from public.payments where status = 'completed' and created_at > now() - interval '7 days'),
    'generations_7d',       (select count(*) from public.admin_generations where created_at > now() - interval '7 days'),
    'generations_active',   (select count(*) from public.admin_generations where state = 'in_progress'),
    'generations_stuck',    (select count(*) from public.admin_generations where state = 'stuck'),
    'generations_failed_7d',(select count(*) from public.admin_generations where state = 'failed' and created_at > now() - interval '7 days'),
    'outstanding_credits',  (select coalesce(sum(credits), 0) from public.user_profiles),
    'stage_counts',         (select coalesce(jsonb_object_agg(stage, n), '{}'::jsonb)
                             from (select stage, count(*) as n from public.admin_user_summary group by stage) s)
  );
$$;

revoke execute on function public.admin_overview() from public, anon, authenticated;
grant execute on function public.admin_overview() to service_role;
