-- Portrait touch-ups (3 Dec 2026): a guided chat where a customer touches up a family portrait face that doesn't
-- look like the person, instead of waiting for the admin.
--
-- The customer marks the person on the portrait (an ellipse, an arrow and an "Image N" label, drawn by the page) and
-- picks that person's own photo. GPT Image 2.6 edit redraws only that head, and the server pastes the redrawn head
-- back onto the original, so nobody else in the portrait can change (lib/portrait-touch-up).
--
-- Free touch-ups come with every purchase: Starter 1, Value 2, Family 3, Christmas pack 5, counted from payments, so
-- existing buyers have them too and nothing needs granting when a payment arrives. Every attempt uses one; one that
-- fails on our side gives it back. When they run out the chat can only send the case to the team.
-- Customer-facing copy says "touch-up", never "fix", and touch-ups are never advertised (owner, 3 Dec 2026).

-- A touched-up portrait is a family_portraits row of its own, so the background job, the status check and My Media
-- work for it unchanged.
--   fixed_from_id  the portrait it was made from; the original is kept.
--   faces          the heads Gemini found in this portrait, found once when the touch-up page first opens it.
--   render_input   the exact fal input (prompt, size, quality) and the input photos in Image order, saved from now on,
--                  so "remake the whole portrait" can send the same render again.
alter table public.family_portraits add column if not exists fixed_from_id uuid references public.family_portraits(id) on delete set null;
alter table public.family_portraits add column if not exists faces jsonb;
alter table public.family_portraits add column if not exists render_input jsonb;
create index if not exists family_portraits_fixed_from on public.family_portraits (fixed_from_id) where fixed_from_id is not null;

-- Touch-ups the admin gave back or gave as a goodwill gesture.
alter table public.user_profiles add column if not exists extra_touch_ups integer not null default 0;

-- One row per attempt.
--   root_id             the portrait the customer first made (its photos are the ones offered).
--   portrait_id         the portrait this attempt edits: the original, or an earlier touch-up they were happy with.
--   result_portrait_id  the new family_portraits row this attempt makes.
--   targets             who was marked and with which photo: [{ head, photoKey, photoNumber, note }].
--   used                false once given back (a failure on our side).
create table if not exists public.portrait_touch_ups (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  root_id uuid not null references public.family_portraits(id) on delete cascade,
  portrait_id uuid not null references public.family_portraits(id) on delete cascade,
  result_portrait_id uuid references public.family_portraits(id) on delete set null,
  kind text not null check (kind in ('face', 'remake')),
  targets jsonb not null default '[]'::jsonb,
  used boolean not null default true,
  verdict text check (verdict in ('good', 'bad')),
  created_at timestamptz not null default now()
);
create index if not exists portrait_touch_ups_user on public.portrait_touch_ups (user_id, created_at desc);
create index if not exists portrait_touch_ups_root on public.portrait_touch_ups (root_id, created_at);
create unique index if not exists portrait_touch_ups_result on public.portrait_touch_ups (result_portrait_id) where result_portrait_id is not null;

-- The conversation, one per original portrait, so the customer can come back to it and the admin sees what happened.
-- events are structured steps written by the server ({ "at", "by": "bot"|"customer", "step", "text"?, ... }); the bot's
-- words come from fixed lines in the page, never from an AI.
create table if not exists public.portrait_touch_up_chats (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  root_id uuid not null references public.family_portraits(id) on delete cascade,
  events jsonb not null default '[]'::jsonb,
  status text not null default 'open' check (status in ('open', 'sent_to_team')),
  feedback_id uuid references public.product_feedback(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, root_id)
);

alter table public.portrait_touch_ups enable row level security;
alter table public.portrait_touch_up_chats enable row level security;
drop policy if exists "Own touch-ups" on public.portrait_touch_ups;
create policy "Own touch-ups" on public.portrait_touch_ups for select using (auth.uid() = user_id);
drop policy if exists "Own touch-up chats" on public.portrait_touch_up_chats;
create policy "Own touch-up chats" on public.portrait_touch_up_chats for select using (auth.uid() = user_id);
-- Every write goes through the server's admin client.

-- How many touch-ups a customer has left: every completed purchase brings its pack's touch-ups, by its credits (each
-- pack has its own count, and older payment rows have no plan id): 150 credits (Christmas) 5, 60 (Family) 3,
-- 15-20 (Value) 2, anything smaller (Starter) 1. Plus any the admin gave, minus attempts that used one.
create or replace function public.touch_ups_left(p_user_id uuid)
returns integer
language sql
stable
security definer
set search_path = public
as $$
  select greatest(0,
    coalesce((
      select sum(case
        when p.credits_purchased >= 150 then 5
        when p.credits_purchased >= 60 then 3
        when p.credits_purchased >= 15 then 2
        when p.credits_purchased >= 1 then 1
        else 0
      end)
      from public.payments p
      where p.user_id = p_user_id and p.status in ('completed', 'succeeded', 'paid')
    ), 0)
    + coalesce((select u.extra_touch_ups from public.user_profiles u where u.user_id = p_user_id), 0)
    - (select count(*) from public.portrait_touch_ups t where t.user_id = p_user_id and t.used)
  )::integer
$$;

-- Starts an attempt: one at a time per customer, and only with a touch-up left. The lock makes a double click (or two
-- tabs) count once. Returns {"id": ...} or {"error": "busy" | "none_left"}.
create or replace function public.claim_portrait_touch_up(
  p_user_id uuid,
  p_root_id uuid,
  p_portrait_id uuid,
  p_kind text,
  p_targets jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
begin
  perform pg_advisory_xact_lock(hashtext('touch-up:' || p_user_id::text));

  if exists (
    select 1
    from public.portrait_touch_ups t
    left join public.family_portraits f on f.id = t.result_portrait_id
    where t.user_id = p_user_id
      and t.used
      and (
        f.status = 'processing'
        -- Claimed a moment ago and its render not started yet.
        or (t.result_portrait_id is null and t.created_at > now() - interval '2 minutes')
      )
  ) then
    return jsonb_build_object('error', 'busy');
  end if;

  if public.touch_ups_left(p_user_id) < 1 then
    return jsonb_build_object('error', 'none_left');
  end if;

  insert into public.portrait_touch_ups (user_id, root_id, portrait_id, kind, targets)
  values (p_user_id, p_root_id, p_portrait_id, p_kind, coalesce(p_targets, '[]'::jsonb))
  returning id into v_id;

  return jsonb_build_object('id', v_id);
end;
$$;

-- Only the server (service role) may count or claim.
revoke all on function public.touch_ups_left(uuid) from public, anon, authenticated;
revoke all on function public.claim_portrait_touch_up(uuid, uuid, uuid, text, jsonb) from public, anon, authenticated;
grant execute on function public.touch_ups_left(uuid) to service_role;
grant execute on function public.claim_portrait_touch_up(uuid, uuid, uuid, text, jsonb) to service_role;
