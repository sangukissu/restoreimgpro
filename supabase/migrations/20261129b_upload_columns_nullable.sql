-- The media cleanup and a customer's own delete both clear an upload column (set it to null) once its file is gone.
-- These three were created NOT NULL, unlike every other upload column, so clearing them would fail after the files
-- were already deleted: the row would keep pointing at a missing file and the cleanup would report the same error
-- every night (95 animations and 13 hug videos were due on 29 Nov 2026). Everything that reads them already
-- handles an empty value.

alter table public.video_generations alter column original_image_url drop not null;
alter table public.nostalgic_hug_generations alter column sofa_image_url drop not null;
alter table public.nostalgic_hug_generations alter column hug_image_url drop not null;
