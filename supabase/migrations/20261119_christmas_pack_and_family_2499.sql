-- 20261119_christmas_pack_and_family_2499.sql
-- Christmas 2026 pricing. Applied to production on 2026-11-19.
--
-- 1) New Christmas Pack: 150 credits for $49.99, Dodo product pdt_0NsGGvF4LPv5bRUlWFhTD.
--    The site hides it and checkout refuses it after 24 Dec 2026, 11:59 pm Pacific (lib/pricing.ts).
-- 2) Family Pack: $21.99 -> $24.99 for the same 60 credits. The Dodo product's own price must say $24.99 too,
--    because Dodo charges its product price, not this row.

begin;

insert into public.payment_plans (id, name, price_cents, credits, dodo_product_id)
values ('christmas-plan', 'Christmas Pack', 4999, 150, 'pdt_0NsGGvF4LPv5bRUlWFhTD')
on conflict (id) do update
  set name = excluded.name,
      price_cents = excluded.price_cents,
      credits = excluded.credits,
      dodo_product_id = excluded.dodo_product_id;

update public.payment_plans set price_cents = 2499 where id = 'family-plan' and credits = 60;

commit;
