-- Fase 3: aplicar únicamente después de desplegar la app que lee el ranking
-- y comprobar Tendencias con y sin sesión. No aplicar esta fase junto a fase 1.
begin;

revoke all privileges on table public.trending_products
  from public, anon, authenticated;
revoke select (product_id, units) on table public.trending_products
  from public, anon, authenticated;

-- Proteger contra permisos heredados que dejarían las cifras accesibles.
do $$
begin
  if pg_catalog.has_any_column_privilege('anon', 'public.trending_products', 'SELECT')
    or pg_catalog.has_any_column_privilege('authenticated', 'public.trending_products', 'SELECT') then
    raise exception 'La vista anterior conserva permisos de lectura heredados; no se completó el cambio.';
  end if;
  if not pg_catalog.has_table_privilege('anon', 'public.trending_product_rank', 'SELECT')
    or not pg_catalog.has_table_privilege('authenticated', 'public.trending_product_rank', 'SELECT') then
    raise exception 'Faltan permisos de lectura para el ranking nuevo; no se completó el cambio.';
  end if;
end $$;

commit;
