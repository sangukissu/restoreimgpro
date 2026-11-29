-- Customer reviews for the site (29 Nov 2026).
-- A customer is asked at most twice: under a thumbs up, and once by a dashboard message from their 3rd result.
-- Nothing shows on the site until an admin approves it, and only with the customer's own "show my words" tick.

create table if not exists public.customer_reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users (id) on delete cascade,
  -- Exactly what the customer wrote. Never changed.
  body text not null check (char_length(body) between 1 and 1500),
  -- The admin's typo fix, shown on the site instead of body when set.
  edited_body text check (edited_body is null or char_length(edited_body) between 1 and 1500),
  display_name text check (display_name is null or char_length(display_name) <= 60),
  country text check (country is null or char_length(country) <= 60),
  show_words boolean not null default false,
  show_name boolean not null default false,
  source text not null check (source in ('thumbs_up', 'message')),
  status text not null default 'waiting' check (status in ('waiting', 'approved', 'hidden')),
  reviewed_by text,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists customer_reviews_status_idx on public.customer_reviews (status, created_at desc);

-- When each ask happened, so nobody is asked a third time.
create table if not exists public.review_asks (
  user_id uuid primary key references auth.users (id) on delete cascade,
  thumbs_up_at timestamptz,
  message_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.customer_reviews enable row level security;
alter table public.review_asks enable row level security;
-- No policies: only the server (service role) reads or writes these.

-- Everything the asking rules need, in one round trip: finished results across all tools (not admin-sent),
-- results the customer disliked, and help reports the admin hasn't marked handled.
create or replace function public.review_standing(p_user_id uuid)
returns table (results integer, dislikes integer, open_help integer)
language sql
stable
set search_path = public
as $$
  select
    (
      (select count(*) from image_restorations where user_id = p_user_id and status = 'completed' and coalesce(added_by_admin, false) = false)
      + (select count(*) from family_portraits where user_id = p_user_id and status = 'completed' and coalesce(added_by_admin, false) = false)
      + (select count(*) from add_person_generations where user_id = p_user_id and status = 'completed' and coalesce(added_by_admin, false) = false)
      + (select count(*) from remove_person_generations where user_id = p_user_id and status = 'completed' and coalesce(added_by_admin, false) = false)
      + (select count(*) from video_generations where user_id = p_user_id and status = 'completed' and coalesce(added_by_admin, false) = false)
    )::integer,
    (select count(*) from product_feedback where user_id = p_user_id and kind = 'result' and verdict = 'dislike')::integer,
    (
      select count(*) from product_feedback f
      where f.user_id = p_user_id and f.kind = 'help'
        and not exists (select 1 from admin_handled h where h.ref = 'feedback:' || f.id)
    )::integer
$$;

revoke all on function public.review_standing(uuid) from public, anon, authenticated;
