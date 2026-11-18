-- When a customer deletes a photo or video, its files go straight away but the row stays as a small record
-- ("Deleted by customer"), so reports, the admin's Generations page and the stats keep it. Customer-facing reads
-- skip rows where this is set. Deleting the account still removes the rows.

alter table public.image_restorations add column if not exists deleted_by_customer_at timestamptz;
alter table public.family_portraits add column if not exists deleted_by_customer_at timestamptz;
alter table public.add_person_generations add column if not exists deleted_by_customer_at timestamptz;
alter table public.remove_person_generations add column if not exists deleted_by_customer_at timestamptz;
alter table public.video_generations add column if not exists deleted_by_customer_at timestamptz;
alter table public.nostalgic_hug_generations add column if not exists deleted_by_customer_at timestamptz;

-- Same view as before, with deleted_by_customer_at added as the last column.
create or replace view public.admin_generations as
with g as (
  select id, user_id, 'restore'::text as tool, status, error_message, created_at, updated_at, deleted_by_customer_at
    from public.image_restorations where not added_by_admin
  union all
  select id, user_id, 'animate'::text, status, error_message, created_at, updated_at, deleted_by_customer_at
    from public.video_generations
  union all
  select id, user_id, 'hug'::text, status, null::text, created_at, updated_at, deleted_by_customer_at
    from public.nostalgic_hug_generations
  union all
  select id, user_id, 'add_person'::text, status, error_message, created_at, updated_at, deleted_by_customer_at
    from public.add_person_generations where not added_by_admin
  union all
  select id, user_id, 'remove_person'::text, status, error_message, created_at, updated_at, deleted_by_customer_at
    from public.remove_person_generations where not added_by_admin
  union all
  select id, user_id, 'family_portrait'::text, status, error_message, created_at, updated_at, deleted_by_customer_at
    from public.family_portraits where not added_by_admin
)
select id, user_id, tool, status, error_message, created_at, updated_at,
  case
    when status = 'completed' then 'completed'
    when status = 'failed' then 'failed'
    when coalesce(updated_at, created_at) < now() - interval '1 hour' then 'stuck'
    else 'in_progress'
  end as state,
  deleted_by_customer_at
from g;
