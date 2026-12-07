-- Fase 1: aplicar en pruebas primero. No cambia la vista que usa el sitio actual.
-- La vista se ejecuta con los permisos de su propietario para calcular un
-- ranking global, pero su contrato público solo entrega producto y posición.
begin;

create view public.trending_product_rank
with (security_barrier = true) as
select
  t.product_id,
  row_number() over (order by t.units desc, t.product_id asc) as rank
from public.trending_products as t
order by t.units desc, t.product_id asc
limit 30;

revoke all privileges on table public.trending_product_rank
  from public, anon, authenticated;
grant select on table public.trending_product_rank to anon, authenticated;

commit;
