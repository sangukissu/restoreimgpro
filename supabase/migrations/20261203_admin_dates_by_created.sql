-- Failed and stuck jobs are dated by when they were made, not by their last edit.
-- The nightly media cleanup (on since 30 Nov 2026) clears a job's upload 30 days after it was made, and the
-- updated_at trigger then stamps the row "now". Dated by updated_at, every old failure came back to Today as if it
-- had just failed (an animation from 11 Apr showed as "4h ago" on 3 Dec), with nothing left to do about it.
-- Dated by created_at, the 14-day window counts from the day the job ran, so an old job can never come back.
-- A restore whose credits were never given back still shows at any age: that one is a real to-do.

begin;

-- Stuck: still not finished an hour after it started (an edit no longer restarts that hour).
create or replace view public.admin_generations as
 WITH g AS (
         SELECT image_restorations.id,
            image_restorations.user_id,
            'restore'::text AS tool,
            image_restorations.status,
            image_restorations.error_message,
            image_restorations.created_at,
            image_restorations.updated_at,
            image_restorations.deleted_by_customer_at,
            image_restorations.deleted_reason
           FROM image_restorations
          WHERE (NOT image_restorations.added_by_admin)
        UNION ALL
         SELECT video_generations.id,
            video_generations.user_id,
            'animate'::text AS text,
            video_generations.status,
            video_generations.error_message,
            video_generations.created_at,
            video_generations.updated_at,
            video_generations.deleted_by_customer_at,
            video_generations.deleted_reason
           FROM video_generations
          WHERE (NOT video_generations.added_by_admin)
        UNION ALL
         SELECT nostalgic_hug_generations.id,
            nostalgic_hug_generations.user_id,
            'hug'::text AS text,
            nostalgic_hug_generations.status,
            NULL::text AS text,
            nostalgic_hug_generations.created_at,
            nostalgic_hug_generations.updated_at,
            nostalgic_hug_generations.deleted_by_customer_at,
            nostalgic_hug_generations.deleted_reason
           FROM nostalgic_hug_generations
        UNION ALL
         SELECT add_person_generations.id,
            add_person_generations.user_id,
            'add_person'::text AS text,
            add_person_generations.status,
            add_person_generations.error_message,
            add_person_generations.created_at,
            add_person_generations.updated_at,
            add_person_generations.deleted_by_customer_at,
            add_person_generations.deleted_reason
           FROM add_person_generations
          WHERE (NOT add_person_generations.added_by_admin)
        UNION ALL
         SELECT remove_person_generations.id,
            remove_person_generations.user_id,
            'remove_person'::text AS text,
            remove_person_generations.status,
            remove_person_generations.error_message,
            remove_person_generations.created_at,
            remove_person_generations.updated_at,
            remove_person_generations.deleted_by_customer_at,
            remove_person_generations.deleted_reason
           FROM remove_person_generations
          WHERE (NOT remove_person_generations.added_by_admin)
        UNION ALL
         SELECT family_portraits.id,
            family_portraits.user_id,
            'family_portrait'::text AS text,
            family_portraits.status,
            family_portraits.error_message,
            family_portraits.created_at,
            family_portraits.updated_at,
            family_portraits.deleted_by_customer_at,
            family_portraits.deleted_reason
           FROM family_portraits
          WHERE (NOT family_portraits.added_by_admin)
        )
 SELECT id,
    user_id,
    tool,
    status,
    error_message,
    created_at,
    updated_at,
        CASE
            WHEN (status = 'completed'::text) THEN 'completed'::text
            WHEN (status = 'failed'::text) THEN 'failed'::text
            WHEN (created_at < (now() - '01:00:00'::interval)) THEN 'stuck'::text
            ELSE 'in_progress'::text
        END AS state,
    deleted_by_customer_at,
    deleted_reason
   FROM g;

create or replace view public.admin_queue as
 WITH q AS (
         SELECT ('feedback:'::text || f.id) AS ref,
                CASE
                    WHEN (f.kind = 'help'::text) THEN 'help'::text
                    ELSE 'report'::text
                END AS kind,
            f.created_at AS at,
            f.user_id,
            f.tool,
            f.reason,
            "left"(COALESCE(f.note, ''::text), 200) AS detail
           FROM product_feedback f
          WHERE ((f.kind = 'help'::text) OR ((f.kind = 'result'::text) AND (f.verdict = 'dislike'::text)))
        UNION ALL
         SELECT ((('job:'::text || g.tool) || ':'::text) || g.id),
                CASE
                    WHEN (r.id IS NOT NULL) THEN 'credit_not_returned'::text
                    WHEN (g.state = 'stuck'::text) THEN 'job_stuck'::text
                    ELSE 'job_failed'::text
                END AS "case",
            g.created_at,
            g.user_id,
            g.tool,
            NULL::text AS text,
            "left"(COALESCE(g.error_message, ''::text), 200) AS "left"
           FROM (admin_generations g
             LEFT JOIN image_restorations r ON (((g.tool = 'restore'::text) AND (r.id = g.id) AND (r.status = 'failed'::text) AND (r.credit_refunded = false) AND (COALESCE(r.credits_charged, 0) > 0))))
          WHERE ((g.state = ANY (ARRAY['failed'::text, 'stuck'::text])) AND ((r.id IS NOT NULL) OR (g.created_at > (now() - '14 days'::interval))))
        UNION ALL
         SELECT ('checkout:'::text || c.id),
            'payment_failed'::text AS text,
            c.failed_at,
            c.user_id,
            NULL::text AS text,
            c.plan_id,
            COALESCE(c.exit_reason, ''::text) AS "coalesce"
           FROM checkout_attempts c
          WHERE ((c.failed_at IS NOT NULL) AND (c.completed_at IS NULL) AND (c.failed_at > (now() - '14 days'::interval)))
        UNION ALL
         SELECT ('payment:'::text || p.id),
            'payment_failed'::text AS text,
            p.created_at,
            p.user_id,
            NULL::text AS text,
            p.payment_plan_id,
            ''::text AS text
           FROM payments p
          WHERE ((p.status = 'failed'::text) AND (p.created_at > (now() - '14 days'::interval)) AND (NOT (EXISTS ( SELECT 1
                   FROM checkout_attempts c
                  WHERE ((c.user_id = p.user_id) AND (c.failed_at IS NOT NULL) AND (c.failed_at >= (p.created_at - '02:00:00'::interval)) AND (c.failed_at <= (p.created_at + '02:00:00'::interval)))))))
        UNION ALL
         SELECT ('reply:'::text || nr.id),
            'reply'::text AS text,
            nr.created_at,
            nr.user_id,
            NULL::text AS text,
            NULL::text AS text,
            "left"(nr.body, 200) AS "left"
           FROM notification_replies nr
          WHERE (nr.author = 'customer'::text)
        )
 SELECT ref,
    kind,
    at,
    user_id,
    tool,
    reason,
    detail
   FROM q
  WHERE (NOT (EXISTS ( SELECT 1
           FROM admin_handled h
          WHERE (h.ref = q.ref))));

create or replace view public.admin_activity as
 SELECT ('signup:'::text || u.id) AS key,
    'signup'::text AS kind,
    u.created_at AS at,
    u.id AS user_id,
    COALESCE(('via '::text || (u.raw_app_meta_data ->> 'provider'::text)), ''::text) AS detail
   FROM auth.users u
UNION ALL
 SELECT ('pay:'::text || p.id) AS key,
    'purchase'::text AS kind,
    p.created_at AS at,
    p.user_id,
    (((('$'::text || to_char(((p.amount_cents)::numeric / 100.0), 'FM999990.00'::text)) || ' · '::text) || p.credits_purchased) || ' credits'::text) AS detail
   FROM payments p
  WHERE (p.status = 'completed'::text)
UNION ALL
 SELECT ('abandon:'::text || c.id) AS key,
    'checkout_abandoned'::text AS kind,
    c.created_at AS at,
    c.user_id,
    (COALESCE(c.plan_id, ''::text) || COALESCE((' · reason: '::text || c.exit_reason), ''::text)) AS detail
   FROM checkout_attempts c
  WHERE ((c.completed_at IS NULL) AND (c.failed_at IS NULL) AND (c.created_at < (now() - '00:30:00'::interval)) AND (NOT (EXISTS ( SELECT 1
           FROM payments p2
          WHERE ((p2.user_id = c.user_id) AND (p2.status = 'completed'::text) AND (p2.created_at >= c.created_at))))))
UNION ALL
 SELECT ('fail:'::text || g.id) AS key,
    'generation_failed'::text AS kind,
    g.created_at AS at,
    g.user_id,
    (g.tool || COALESCE((' · '::text || "left"(g.error_message, 120)), ''::text)) AS detail
   FROM admin_generations g
  WHERE (g.state = 'failed'::text);

commit;
