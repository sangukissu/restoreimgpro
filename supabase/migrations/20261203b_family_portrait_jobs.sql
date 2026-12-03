-- Family portraits run in the background, like Santa Camera clips (lib/family-portrait-jobs).
-- On Cloudflare Workers a request is cancelled the moment the phone's connection drops, so a portrait made inside the
-- request was lost whenever a customer's connection dropped during the 1-2 minute render: never saved, never recorded,
-- still billed by fal. Now the request only starts the render; fal calls a webhook when it is done, and the portrait
-- is saved whether or not the customer is still on the page.
--
--   fal_request_id   the fal queue job making this portrait; a webhook must name it to finish or fail the row.
--   credits_charged  taken when the render starts, given back if it fails.
--   finish_options   what the finishing step needs that only the starting request knew (the theme, the skin colour
--                    the page measured in the photos).
-- status already allows 'processing'.

alter table public.family_portraits add column if not exists fal_request_id text;
alter table public.family_portraits add column if not exists credits_charged integer not null default 0;
alter table public.family_portraits add column if not exists finish_options jsonb;
