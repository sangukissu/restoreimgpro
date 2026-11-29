-- Videos the admin makes by hand and sends to a customer's My Media ("Send a photo or video" on the admin user
-- page). Like the sent photos (20261118d), they live in the tool's own table, video_generations, so playing,
-- download, delete and account deletion already work, and they are marked so they never count as the customer's
-- generations.

alter table public.video_generations add column if not exists added_by_admin boolean not null default false;

-- Same columns as 20261118f; only the admin-sent videos are now left out too.
create or replace view public.admin_generations as
with g as (
  select id, user_id, 'restore'::text as tool, status, error_message, created_at, updated_at, deleted_by_customer_at, deleted_reason
    from public.image_restorations where not added_by_admin
  union all
  select id, user_id, 'animate'::text, status, error_message, created_at, updated_at, deleted_by_customer_at, deleted_reason
    from public.video_generations where not added_by_admin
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
