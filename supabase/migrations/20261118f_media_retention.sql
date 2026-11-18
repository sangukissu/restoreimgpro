-- Media retention (see the privacy page):
--   * Uploads are kept 30 days, so a problem can be looked into, then deleted.
--   * Results stay in My Media while the customer uses their account. After 3 months without a visit they get an
--     email, and a week later their results are deleted. Every visit to the dashboard restarts the clock.
-- Rows are never deleted by either cleanup; their file links are cleared and the reason is recorded.

-- The uploads behind a portrait, an added person or a removed person (restore and animate already keep theirs in
-- original_image_url).
alter table public.family_portraits add column if not exists input_keys text[];
alter table public.add_person_generations add column if not exists input_keys text[];
alter table public.remove_person_generations add column if not exists input_keys text[];

-- Why the files are gone: the customer deleted them, or the account was unused for 3 months.
-- (deleted_by_customer_at holds the date in both cases.)
alter table public.image_restorations add column if not exists deleted_reason text check (deleted_reason in ('customer', 'inactive'));
alter table public.family_portraits add column if not exists deleted_reason text check (deleted_reason in ('customer', 'inactive'));
alter table public.add_person_generations add column if not exists deleted_reason text check (deleted_reason in ('customer', 'inactive'));
alter table public.remove_person_generations add column if not exists deleted_reason text check (deleted_reason in ('customer', 'inactive'));
alter table public.video_generations add column if not exists deleted_reason text check (deleted_reason in ('customer', 'inactive'));
alter table public.nostalgic_hug_generations add column if not exists deleted_reason text check (deleted_reason in ('customer', 'inactive'));

update public.image_restorations set deleted_reason = 'customer' where deleted_by_customer_at is not null and deleted_reason is null;
update public.family_portraits set deleted_reason = 'customer' where deleted_by_customer_at is not null and deleted_reason is null;
update public.add_person_generations set deleted_reason = 'customer' where deleted_by_customer_at is not null and deleted_reason is null;
update public.remove_person_generations set deleted_reason = 'customer' where deleted_by_customer_at is not null and deleted_reason is null;
update public.video_generations set deleted_reason = 'customer' where deleted_by_customer_at is not null and deleted_reason is null;
update public.nostalgic_hug_generations set deleted_reason = 'customer' where deleted_by_customer_at is not null and deleted_reason is null;

-- The 3-month clock. Existing customers start today, so nobody loses anything sooner than 3 months from now.
alter table public.user_profiles add column if not exists last_active_at timestamptz not null default now();
-- When the "your photos will be deleted" email went out; only counts if it is after their last visit.
alter table public.user_profiles add column if not exists media_warning_sent_at timestamptz;
create index if not exists user_profiles_last_active_at_idx on public.user_profiles (last_active_at);

-- Same view as before, with deleted_reason added as the last column.
create or replace view public.admin_generations as
with g as (
  select id, user_id, 'restore'::text as tool, status, error_message, created_at, updated_at, deleted_by_customer_at, deleted_reason
    from public.image_restorations where not added_by_admin
  union all
  select id, user_id, 'animate'::text, status, error_message, created_at, updated_at, deleted_by_customer_at, deleted_reason
    from public.video_generations
  union all
  select id, user_id, 'hug'::text, status, null::text, created_at, updated_at, deleted_by_customer_at, deleted_reason
    from public.nostalgic_hug_generations
  union all
  select id, user_id, 'add_person'::text, status, error_message, created_at, updated_at, deleted_by_customer_at, deleted_reason
    from public.add_person_generations where not added_by_admin
  union all
  select id, user_id, 'remove_person'::text, status, error_message, created_at, updated_at, deleted_by_customer_at, deleted_reason
    from public.remove_person_generations where not added_by_admin
  union all
  select id, user_id, 'family_portrait'::text, status, error_message, created_at, updated_at, deleted_by_customer_at, deleted_reason
    from public.family_portraits where not added_by_admin
)
select id, user_id, tool, status, error_message, created_at, updated_at,
  case
    when status = 'completed' then 'completed'
    when status = 'failed' then 'failed'
    when coalesce(updated_at, created_at) < now() - interval '1 hour' then 'stuck'
    else 'in_progress'
  end as state,
  deleted_by_customer_at,
  deleted_reason
from g;

-- When the inactivity cleanup last finished with someone (their results deleted, or nothing to delete). Only counts
-- if it is after their last visit.
alter table public.user_profiles add column if not exists media_cleared_at timestamptz;

-- Where each customer stands on the 3-month clock, for the daily cleanup only (never exposed to customers).
create or replace view public.media_retention_profiles as
select
  user_id,
  email,
  name,
  credits,
  last_active_at,
  media_warning_sent_at,
  media_cleared_at,
  (media_warning_sent_at is not null and media_warning_sent_at >= last_active_at) as warned,
  (media_cleared_at is not null and media_cleared_at >= last_active_at) as cleared
from public.user_profiles
where coalesce(is_admin, false) = false;

revoke all on public.media_retention_profiles from anon, authenticated;
grant select on public.media_retention_profiles to service_role;
