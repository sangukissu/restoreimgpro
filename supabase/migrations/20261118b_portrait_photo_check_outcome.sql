-- 20261118b_portrait_photo_check_outcome.sql
-- Records whether each family portrait photo check worked and, if not, why ("timeout", "bad_numbers", an API
-- error...). Lets failures be seen in the database without reading Vercel logs.
--
-- Only adds two columns with defaults. No existing row changes meaning; older rows read as ok = true.

begin;

alter table public.portrait_photo_checks add column if not exists ok boolean not null default true;
alter table public.portrait_photo_checks add column if not exists failure text;

commit;
