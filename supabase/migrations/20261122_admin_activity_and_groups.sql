-- Admin: when each user last did something, and groups that remember who was already emailed.
--
-- 1. admin_user_summary gains last_activity_at (the latest of signing up, signing in,
--    opening checkout, paying or starting a job), last_checkout_at and last_paid_cents.
--    The users list sorts on last_activity_at, so today's buyers sit on top.
-- 2. admin_email_logs.segment records which group a group email went to.
-- 3. One definition of the groups (admin_user_in_group) feeds both the Users tabs and
--    the Emails page, so their counts always match.
-- 4. "Already emailed" for a group = got an email sent to that group, or got that
--    group's usual template one by one from a user page (admin_group_template).

alter table public.admin_email_logs add column if not exists segment text;
create index if not exists admin_email_logs_user_sent_idx on public.admin_email_logs (user_id) where status = 'sent';

create or replace view public.admin_user_summary as
with pay as (
  select
    user_id,
    count(*) filter (where status = 'completed') as completed_payments,
    coalesce(sum(amount_cents) filter (where status = 'completed'), 0) as revenue_cents,
    max(created_at) filter (where status = 'completed') as last_paid_at,
    (array_agg(amount_cents order by created_at desc) filter (where status = 'completed'))[1] as last_paid_cents
  from public.payments
  group by user_id
), chk as (
  select user_id, count(*) as abandoned_checkouts, max(created_at) as last_abandoned_at
  from public.admin_checkouts
  where state = 'abandoned'
  group by user_id
), chk_any as (
  select user_id, max(created_at) as last_checkout_at
  from public.admin_checkouts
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
  greatest(mail.last_emailed_at, p.winback_email_1_sent_at, p.winback_email_2_sent_at, p.first_result_email_sent_at) as last_emailed_at,
  case
    when last_gen.last_generation_state = 'failed' then 'generation_failed'
    when coalesce(pay.completed_payments, 0) > 0 and coalesce(gen.generations, 0) > 0 then 'customer'
    when coalesce(pay.completed_payments, 0) > 0 then 'paid_no_generation'
    when coalesce(chk.abandoned_checkouts, 0) > 0 then 'checkout_abandoned'
    when coalesce(gen.generations, 0) > 0 then 'tried_free'
    else 'signed_up'
  end as stage,
  -- New columns go last so create or replace keeps working.
  pay.last_paid_cents::int as last_paid_cents,
  chk_any.last_checkout_at,
  greatest(u.created_at, u.last_sign_in_at, pay.last_paid_at, chk_any.last_checkout_at, gen.last_generation_at) as last_activity_at
from auth.users u
left join public.user_profiles p on p.user_id = u.id
left join pay on pay.user_id = u.id
left join chk on chk.user_id = u.id
left join chk_any on chk_any.user_id = u.id
left join gen on gen.user_id = u.id
left join last_gen on last_gen.user_id = u.id
left join mail on mail.user_id = u.id;

revoke all on public.admin_user_summary from anon, authenticated;
grant select on public.admin_user_summary to service_role;

-- ---------------------------------------------------------------------------
-- Groups
-- ---------------------------------------------------------------------------

-- Keep these keys in step with lib/admin/segments.ts.
create or replace function public.admin_user_in_group(p_created_at timestamptz, p_completed_payments int, p_stage text, p_group text)
returns boolean
language sql
stable
set search_path = public
as $$
  select case p_group
    when 'all' then true
    when 'new_24h' then p_created_at > now() - interval '1 day'
    when 'signed_up_7d' then p_created_at > now() - interval '7 days'
    when 'customers' then p_completed_payments > 0
    when 'never_paid' then p_completed_payments = 0
    when 'checkout_abandoned' then p_stage = 'checkout_abandoned'
    when 'paid_no_generation' then p_stage = 'paid_no_generation'
    when 'generation_failed' then p_stage = 'generation_failed'
    else false
  end
$$;

-- The template that, sent one by one, also counts as "already emailed" for a group.
create or replace function public.admin_group_template(p_group text)
returns text
language sql
immutable
as $$
  select case p_group
    when 'checkout_abandoned' then 'abandoned_checkout'
    when 'paid_no_generation' then 'paid_no_generation'
    when 'generation_failed' then 'generation_failed'
    when 'new_24h' then 'welcome'
    when 'signed_up_7d' then 'welcome'
    when 'never_paid' then 'welcome'
    else null
  end
$$;

create or replace function public.admin_emailed_for_group(p_user_id uuid, p_group text)
returns boolean
language sql
stable
set search_path = public
as $$
  select exists (
    select 1 from public.admin_email_logs l
    where l.user_id = p_user_id
      and l.status = 'sent'
      and (l.segment = p_group or l.template_key = public.admin_group_template(p_group))
  )
$$;

-- Everyone in a group, optionally only those not emailed for it yet.
-- PostgREST filters, sorting and paging apply on top.
create or replace function public.admin_users_in_group(p_group text, p_fresh_only boolean default false)
returns setof public.admin_user_summary
language sql
stable
set search_path = public
as $$
  select s.*
  from public.admin_user_summary s
  where public.admin_user_in_group(s.created_at, s.completed_payments, s.stage, p_group)
    and (not p_fresh_only or not public.admin_emailed_for_group(s.id, p_group))
$$;

-- Per group: how many people, how many already emailed for it, when it was last written to.
create or replace function public.admin_group_counts()
returns jsonb
language sql
stable
set search_path = public
as $$
  with g(key) as (
    select unnest(array['all', 'new_24h', 'signed_up_7d', 'customers', 'never_paid', 'checkout_abandoned', 'paid_no_generation', 'generation_failed'])
  ), mailed as (
    select
      user_id,
      array_agg(distinct segment) filter (where segment is not null) as segs,
      array_agg(distinct template_key) filter (where template_key is not null) as tmpls
    from public.admin_email_logs
    where status = 'sent' and user_id is not null
    group by user_id
  ), u as (
    select s.id, s.created_at, s.completed_payments, s.stage, coalesce(m.segs, '{}') as segs, coalesce(m.tmpls, '{}') as tmpls
    from public.admin_user_summary s
    left join mailed m on m.user_id = s.id
  ), counts as (
    select
      g.key,
      count(u.id) as total,
      count(u.id) filter (where g.key = any(u.segs) or coalesce(public.admin_group_template(g.key) = any(u.tmpls), false)) as emailed
    from g
    left join u on public.admin_user_in_group(u.created_at, u.completed_payments, u.stage, g.key)
    group by g.key
  ), last_sent as (
    select g.key, max(l.created_at) as at
    from g
    join public.admin_email_logs l
      on l.status = 'sent' and (l.segment = g.key or l.template_key = public.admin_group_template(g.key))
    group by g.key
  )
  select coalesce(jsonb_object_agg(c.key, jsonb_build_object('total', c.total, 'emailed', c.emailed, 'last_sent_at', ls.at)), '{}'::jsonb)
  from counts c
  left join last_sent ls on ls.key = c.key
$$;

revoke execute on function public.admin_user_in_group(timestamptz, int, text, text) from public, anon, authenticated;
revoke execute on function public.admin_group_template(text) from public, anon, authenticated;
revoke execute on function public.admin_emailed_for_group(uuid, text) from public, anon, authenticated;
revoke execute on function public.admin_users_in_group(text, boolean) from public, anon, authenticated;
revoke execute on function public.admin_group_counts() from public, anon, authenticated;
grant execute on function public.admin_user_in_group(timestamptz, int, text, text) to service_role;
grant execute on function public.admin_group_template(text) to service_role;
grant execute on function public.admin_emailed_for_group(uuid, text) to service_role;
grant execute on function public.admin_users_in_group(text, boolean) to service_role;
grant execute on function public.admin_group_counts() to service_role;
