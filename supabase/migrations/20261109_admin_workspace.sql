-- 20261109_admin_workspace.sql
-- The admin workspace (/admin). Run this whole file once in the Supabase SQL editor.
--
-- It only adds. No table, column or row is removed, and no customer data changes.
-- The two NOT NULL drops let a failed job be saved without a result image.
-- Everything new is reachable by the service role only.

begin;

-- ---------------------------------------------------------------------------
-- 1. Audit: a retried request can't write twice.
-- ---------------------------------------------------------------------------
alter table public.admin_audit_log add column if not exists idempotency_key text;
create unique index if not exists admin_audit_log_idempotency_key_idx
  on public.admin_audit_log (idempotency_key)
  where idempotency_key is not null;

-- ---------------------------------------------------------------------------
-- 2. "Done" marks for anything in the Today queue.
--    ref is 'feedback:<id>', 'job:<tool>:<id>', 'checkout:<id>' or 'payment:<id>'.
-- ---------------------------------------------------------------------------
create table if not exists public.admin_handled (
  ref text primary key,
  handled_by text not null,
  handled_at timestamptz not null default now()
);
alter table public.admin_handled enable row level security;
revoke all on public.admin_handled from anon, authenticated;
grant all on public.admin_handled to service_role;

-- ---------------------------------------------------------------------------
-- 3. Record failed Add Person, Remove Person and Family Portrait attempts.
-- ---------------------------------------------------------------------------
alter table public.add_person_generations alter column composed_image_url drop not null;
alter table public.add_person_generations add column if not exists error_message text;
alter table public.remove_person_generations alter column result_image_url drop not null;
alter table public.remove_person_generations add column if not exists error_message text;
alter table public.family_portraits alter column composed_image_url drop not null;
alter table public.family_portraits add column if not exists error_message text;

create or replace view public.admin_generations as
with g as (
  select id, user_id, 'restore'::text as tool, status, error_message, created_at, updated_at from public.image_restorations
  union all
  select id, user_id, 'animate', status, error_message, created_at, updated_at from public.video_generations
  union all
  select id, user_id, 'hug', status, null::text, created_at, updated_at from public.nostalgic_hug_generations
  union all
  select id, user_id, 'add_person', status, error_message, created_at, updated_at from public.add_person_generations
  union all
  select id, user_id, 'remove_person', status, error_message, created_at, updated_at from public.remove_person_generations
  union all
  select id, user_id, 'family_portrait', status, error_message, created_at, updated_at from public.family_portraits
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
-- 4. One meaning of "abandoned": opened over 30 minutes ago, unfinished,
--    and no purchase afterwards.
-- ---------------------------------------------------------------------------
create or replace view public.admin_checkouts as
select
  c.*,
  case
    when c.completed_at is not null then 'completed'
    when c.failed_at is not null then 'failed'
    when c.created_at >= now() - interval '30 minutes' then 'open'
    when exists (
      select 1 from public.payments p
      where p.user_id = c.user_id and p.status = 'completed' and p.created_at >= c.created_at
    ) then 'recovered'
    else 'abandoned'
  end as state
from public.checkout_attempts c;

revoke all on public.admin_checkouts from anon, authenticated;
grant select on public.admin_checkouts to service_role;

-- Same user list as before. Abandoned now follows the rule above, and
-- last_emailed_at includes the automatic emails.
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
  from public.admin_checkouts
  where state = 'abandoned'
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
-- 5. Feedback with its done mark.
-- ---------------------------------------------------------------------------
create or replace view public.admin_feedback as
select f.*, h.handled_at, h.handled_by
from public.product_feedback f
left join public.admin_handled h on h.ref = 'feedback:' || f.id;

revoke all on public.admin_feedback from anon, authenticated;
grant select on public.admin_feedback to service_role;

create or replace function public.admin_feedback_stats()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  with votes as (
    select tool, verdict, reason from public.product_feedback where kind = 'result'
  ), tools as (
    select
      tool,
      count(*) filter (where verdict = 'like')::int as likes,
      count(*) filter (where verdict = 'dislike')::int as dislikes
    from votes
    group by tool
  ), reasons as (
    select distinct on (tool) tool, reason as top_reason, n as top_count
    from (
      select tool, reason, count(*)::int as n
      from votes
      where verdict = 'dislike' and reason is not null
      group by tool, reason
    ) r
    order by tool, n desc, reason
  )
  select jsonb_build_object(
    'help', (select count(*)::int from public.product_feedback where kind = 'help'),
    'by_tool', coalesce((
      select jsonb_agg(jsonb_build_object(
        'tool', t.tool, 'likes', t.likes, 'dislikes', t.dislikes,
        'top_reason', r.top_reason, 'top_count', r.top_count
      ))
      from tools t left join reasons r on r.tool = t.tool
    ), '[]'::jsonb)
  );
$$;

revoke execute on function public.admin_feedback_stats() from public, anon, authenticated;
grant execute on function public.admin_feedback_stats() to service_role;

-- ---------------------------------------------------------------------------
-- 6. Today: everything that still needs the owner.
-- ---------------------------------------------------------------------------
create or replace view public.admin_queue as
with q as (
  select
    'feedback:' || f.id as ref,
    case when f.kind = 'help' then 'help' else 'report' end as kind,
    f.created_at as at,
    f.user_id,
    f.tool,
    f.reason,
    left(coalesce(f.note, ''), 200) as detail
  from public.product_feedback f
  where f.kind = 'help' or (f.kind = 'result' and f.verdict = 'dislike')

  union all

  select
    'job:' || g.tool || ':' || g.id,
    case
      when r.id is not null then 'credit_not_returned'
      when g.state = 'stuck' then 'job_stuck'
      else 'job_failed'
    end,
    coalesce(g.updated_at, g.created_at),
    g.user_id,
    g.tool,
    null,
    left(coalesce(g.error_message, ''), 200)
  from public.admin_generations g
  left join public.image_restorations r
    on g.tool = 'restore' and r.id = g.id
    and r.status = 'failed' and r.credit_refunded = false and coalesce(r.credits_charged, 0) > 0
  where g.state in ('failed', 'stuck')
    and (r.id is not null or coalesce(g.updated_at, g.created_at) > now() - interval '14 days')

  union all

  select 'checkout:' || c.id, 'payment_failed', c.failed_at, c.user_id, null, c.plan_id, coalesce(c.exit_reason, '')
  from public.checkout_attempts c
  where c.failed_at is not null and c.completed_at is null and c.failed_at > now() - interval '14 days'

  union all

  select 'payment:' || p.id, 'payment_failed', p.created_at, p.user_id, null, p.payment_plan_id, ''
  from public.payments p
  where p.status = 'failed' and p.created_at > now() - interval '14 days'
    and not exists (
      select 1 from public.checkout_attempts c
      where c.user_id = p.user_id and c.failed_at is not null
        and c.failed_at between p.created_at - interval '2 hours' and p.created_at + interval '2 hours'
    )
)
select q.*
from q
where not exists (select 1 from public.admin_handled h where h.ref = q.ref);

revoke all on public.admin_queue from anon, authenticated;
grant select on public.admin_queue to service_role;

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
    'abandoned_checkouts',  (select count(*) from public.admin_checkouts where state = 'abandoned'),
    'queue_open',           (select count(*) from public.admin_queue),
    'stage_counts',         (select coalesce(jsonb_object_agg(stage, n), '{}'::jsonb)
                             from (select stage, count(*) as n from public.admin_user_summary group by stage) s)
  );
$$;

revoke execute on function public.admin_overview() from public, anon, authenticated;
grant execute on function public.admin_overview() to service_role;

-- ---------------------------------------------------------------------------
-- 7. Credit change and audit row succeed or fail together.
--    Refuses if the balance moved after the admin reviewed it. A retry with the
--    same key returns the first result instead of applying twice. Creates the
--    missing profile row for accounts that never got one.
-- ---------------------------------------------------------------------------
create or replace function public.admin_adjust_credits(
  p_actor_email text,
  p_user_id uuid,
  p_mode text,
  p_amount integer,
  p_reason text,
  p_expected_before integer,
  p_idempotency_key text,
  p_context jsonb default '{}'::jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_before integer;
  v_after integer;
  v_existing jsonb;
begin
  if p_mode not in ('add', 'remove', 'set') then
    return jsonb_build_object('ok', false, 'code', 'bad_mode');
  end if;
  if p_amount is null or p_amount < 0 or p_amount > 1000000 or (p_mode <> 'set' and p_amount = 0) then
    return jsonb_build_object('ok', false, 'code', 'bad_amount');
  end if;
  if coalesce(trim(p_reason), '') = '' then
    return jsonb_build_object('ok', false, 'code', 'reason_required');
  end if;
  if coalesce(p_idempotency_key, '') = '' then
    return jsonb_build_object('ok', false, 'code', 'key_required');
  end if;

  select details into v_existing
  from public.admin_audit_log where idempotency_key = p_idempotency_key;
  if found then
    return jsonb_build_object('ok', true, 'duplicate', true, 'before', v_existing -> 'before', 'after', v_existing -> 'after');
  end if;

  select coalesce(credits, 0) into v_before
  from public.user_profiles where user_id = p_user_id for update;

  if not found then
    insert into public.user_profiles (user_id, email, name, credits)
    select u.id, coalesce(u.email, ''), coalesce(u.raw_user_meta_data ->> 'full_name', u.raw_user_meta_data ->> 'name', u.email, 'User'), 0
    from auth.users u where u.id = p_user_id;
    if not found then
      return jsonb_build_object('ok', false, 'code', 'no_user');
    end if;
    v_before := 0;
  end if;

  if p_expected_before is not null and v_before <> p_expected_before then
    return jsonb_build_object('ok', false, 'code', 'balance_changed', 'before', v_before);
  end if;

  if p_mode = 'add' then
    v_after := least(1000000, v_before + p_amount);
  elsif p_mode = 'remove' then
    if p_amount > v_before then
      return jsonb_build_object('ok', false, 'code', 'not_enough', 'before', v_before);
    end if;
    v_after := v_before - p_amount;
  else
    v_after := p_amount;
  end if;

  update public.user_profiles set credits = v_after where user_id = p_user_id;

  insert into public.admin_audit_log (actor_email, action, target_user_id, details, idempotency_key)
  values (
    p_actor_email,
    'credits.' || p_mode,
    p_user_id,
    coalesce(p_context, '{}'::jsonb) || jsonb_build_object('amount', p_amount, 'before', v_before, 'after', v_after, 'reason', trim(p_reason)),
    p_idempotency_key
  );

  return jsonb_build_object('ok', true, 'duplicate', false, 'before', v_before, 'after', v_after);
exception
  when unique_violation then
    select details into v_existing
    from public.admin_audit_log where idempotency_key = p_idempotency_key;
    return jsonb_build_object('ok', true, 'duplicate', true, 'before', v_existing -> 'before', 'after', v_existing -> 'after');
end;
$$;

revoke execute on function public.admin_adjust_credits(text, uuid, text, integer, text, integer, text, jsonb) from public, anon, authenticated;
grant execute on function public.admin_adjust_credits(text, uuid, text, integer, text, integer, text, jsonb) to service_role;

commit;
