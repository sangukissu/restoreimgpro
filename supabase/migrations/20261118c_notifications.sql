-- 20261118c_notifications.sql
-- Dashboard notifications: personal messages (every one-to-one admin email is mirrored here), account updates
-- (credits added), announcements to a segment, and the replies customers send back. Run this whole file once.
--
-- It only adds. Three new tables, reachable by the service role only (the app reads and writes them through its own
-- API after checking who is signed in), and customer replies added to the admin Today queue.

begin;

create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 120),
  body text not null check (char_length(body) between 1 and 2000),
  action_label text check (action_label is null or char_length(action_label) between 1 and 40),
  action_href text check (action_href is null or action_href ~ '^/[A-Za-z0-9]'),
  image_path text check (image_path is null or image_path ~ '^/[A-Za-z0-9]'),
  segment text not null,
  show_card boolean not null default false,
  recipients integer not null default 0,
  sent_by text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  -- message: from Harvansh (can be replied to). account: credits and other account changes (can be replied to).
  -- announcement: BringBack news to a group (no replies).
  kind text not null check (kind in ('message', 'account', 'announcement')),
  title text not null check (char_length(title) between 1 and 200),
  body text not null check (char_length(body) between 1 and 6000),
  credits_added integer check (credits_added is null or credits_added > 0),
  -- The item it is about, as an admin ref ('feedback:<id>' or 'job:<tool>:<id>'), and a frozen copy of what the
  -- customer reported, so the notification still reads right if the report is later deleted.
  report_ref text,
  report jsonb,
  action_label text check (action_label is null or char_length(action_label) between 1 and 40),
  action_href text check (action_href is null or action_href ~ '^/[A-Za-z0-9]'),
  image_path text check (image_path is null or image_path ~ '^/[A-Za-z0-9]'),
  announcement_id uuid references public.announcements (id) on delete set null,
  show_card boolean not null default false,
  sent_by text,
  -- Stops a retried admin action from creating the same notification twice.
  dedupe_key text unique,
  created_at timestamptz not null default now(),
  -- Moves forward when either side replies, so active conversations sort first.
  last_activity_at timestamptz not null default now(),
  read_at timestamptz,
  card_dismissed_at timestamptz
);

create index if not exists notifications_user_activity_idx on public.notifications (user_id, last_activity_at desc);
create index if not exists notifications_announcement_idx on public.notifications (announcement_id) where announcement_id is not null;

create table if not exists public.notification_replies (
  id uuid primary key default gen_random_uuid(),
  notification_id uuid not null references public.notifications (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  author text not null check (author in ('customer', 'admin')),
  body text not null check (char_length(body) between 1 and 2000),
  sent_by text,
  created_at timestamptz not null default now()
);

create index if not exists notification_replies_thread_idx on public.notification_replies (notification_id, created_at);
create index if not exists notification_replies_customer_idx on public.notification_replies (user_id, created_at desc) where author = 'customer';

alter table public.announcements enable row level security;
alter table public.notifications enable row level security;
alter table public.notification_replies enable row level security;
revoke all on public.announcements, public.notifications, public.notification_replies from anon, authenticated;
grant all on public.announcements, public.notifications, public.notification_replies to service_role;

-- Customer replies join the Today queue as 'reply:<id>', handled with the same Done marks as everything else.
create or replace view public.admin_queue as
 WITH q AS (
         SELECT 'feedback:'::text || f.id AS ref,
                CASE
                    WHEN f.kind = 'help'::text THEN 'help'::text
                    ELSE 'report'::text
                END AS kind,
            f.created_at AS at,
            f.user_id,
            f.tool,
            f.reason,
            "left"(COALESCE(f.note, ''::text), 200) AS detail
           FROM product_feedback f
          WHERE f.kind = 'help'::text OR f.kind = 'result'::text AND f.verdict = 'dislike'::text
        UNION ALL
         SELECT (('job:'::text || g.tool) || ':'::text) || g.id,
                CASE
                    WHEN r.id IS NOT NULL THEN 'credit_not_returned'::text
                    WHEN g.state = 'stuck'::text THEN 'job_stuck'::text
                    ELSE 'job_failed'::text
                END AS "case",
            COALESCE(g.updated_at, g.created_at) AS "coalesce",
            g.user_id,
            g.tool,
            NULL::text,
            "left"(COALESCE(g.error_message, ''::text), 200) AS "left"
           FROM admin_generations g
             LEFT JOIN image_restorations r ON g.tool = 'restore'::text AND r.id = g.id AND r.status = 'failed'::text AND r.credit_refunded = false AND COALESCE(r.credits_charged, 0) > 0
          WHERE (g.state = ANY (ARRAY['failed'::text, 'stuck'::text])) AND (r.id IS NOT NULL OR COALESCE(g.updated_at, g.created_at) > (now() - '14 days'::interval))
        UNION ALL
         SELECT 'checkout:'::text || c.id,
            'payment_failed'::text,
            c.failed_at,
            c.user_id,
            NULL::text,
            c.plan_id,
            COALESCE(c.exit_reason, ''::text) AS "coalesce"
           FROM checkout_attempts c
          WHERE c.failed_at IS NOT NULL AND c.completed_at IS NULL AND c.failed_at > (now() - '14 days'::interval)
        UNION ALL
         SELECT 'payment:'::text || p.id,
            'payment_failed'::text,
            p.created_at,
            p.user_id,
            NULL::text,
            p.payment_plan_id,
            ''::text
           FROM payments p
          WHERE p.status = 'failed'::text AND p.created_at > (now() - '14 days'::interval) AND NOT (EXISTS ( SELECT 1
                   FROM checkout_attempts c
                  WHERE c.user_id = p.user_id AND c.failed_at IS NOT NULL AND c.failed_at >= (p.created_at - '02:00:00'::interval) AND c.failed_at <= (p.created_at + '02:00:00'::interval)))
        UNION ALL
         SELECT 'reply:'::text || nr.id,
            'reply'::text,
            nr.created_at,
            nr.user_id,
            NULL::text,
            NULL::text,
            "left"(nr.body, 200)
           FROM notification_replies nr
          WHERE nr.author = 'customer'::text
        )
 SELECT ref,
    kind,
    at,
    user_id,
    tool,
    reason,
    detail
   FROM q
  WHERE NOT (EXISTS ( SELECT 1
           FROM admin_handled h
          WHERE h.ref = q.ref));

commit;
