-- Photos the admin makes by hand and sends to a customer's My Media ("Send a photo" on the admin user page).
-- They live in the same tables as the tool results, so download, delete and account deletion already work, but
-- they are marked so they never count as the customer's generations (stats, lifecycle, first-result email).

alter table public.image_restorations add column if not exists added_by_admin boolean not null default false;
alter table public.family_portraits add column if not exists added_by_admin boolean not null default false;
alter table public.add_person_generations add column if not exists added_by_admin boolean not null default false;
alter table public.remove_person_generations add column if not exists added_by_admin boolean not null default false;

-- Same columns as before; only the admin-sent rows are left out. Everything else reads this view
-- (admin_user_summary, admin_activity, admin_queue, admin_overview).
create or replace view public.admin_generations as
with g as (
  select id, user_id, 'restore'::text as tool, status, error_message, created_at, updated_at
    from public.image_restorations where not added_by_admin
  union all
  select id, user_id, 'animate'::text, status, error_message, created_at, updated_at
    from public.video_generations
  union all
  select id, user_id, 'hug'::text, status, null::text, created_at, updated_at
    from public.nostalgic_hug_generations
  union all
  select id, user_id, 'add_person'::text, status, error_message, created_at, updated_at
    from public.add_person_generations where not added_by_admin
  union all
  select id, user_id, 'remove_person'::text, status, error_message, created_at, updated_at
    from public.remove_person_generations where not added_by_admin
  union all
  select id, user_id, 'family_portrait'::text, status, error_message, created_at, updated_at
    from public.family_portraits where not added_by_admin
)
select id, user_id, tool, status, error_message, created_at, updated_at,
  case
    when status = 'completed' then 'completed'
    when status = 'failed' then 'failed'
    when coalesce(updated_at, created_at) < now() - interval '1 hour' then 'stuck'
    else 'in_progress'
  end as state
from g;
