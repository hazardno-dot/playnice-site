-- Restore exact production definition captured 2026-12-04. Requires separate production approval.
CREATE OR REPLACE FUNCTION public.get_control_center_inventory_stock()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_uid uuid:=auth.uid();v_result jsonb;
begin
 if v_uid is null or not exists(select 1 from public.admin_users a where a.user_id=v_uid) then raise exception 'ADMIN_REQUIRED' using errcode='42501';end if;
 with keys as (select lower(product_name) k from public.fragrance_inventory_events group by lower(product_name)),
 states as (
 select coalesce(b.product_name,o.product_name) product_name,o.created_at tracking_started_at,
 coalesce(b.quantity_ml,o.quantity_ml,0) opening_balance_ml,
 coalesce((select sum(quantity_ml) from public.fragrance_inventory_events e where lower(e.product_name)=k.k and event_type='RESTOCK'),0) restock_ml,
 coalesce((select -sum(quantity_ml) from public.fragrance_inventory_events e where lower(e.product_name)=k.k and event_type='MANUAL_OUT'),0) manual_out_ml,
 (b.id is not null or o.note='PROVISIONAL_100_ML_HISTORICAL' or o.note='Historical opening estimate — 100 ml, before recorded shipments') estimated,
 (b.id is not null) baseline_verified,
 (b.id is not null or o.note='PROVISIONAL_100_ML_HISTORICAL' or o.note='Historical opening estimate — 100 ml, before recorded shipments') historical_baseline
 from keys k
 left join lateral (select * from public.fragrance_inventory_events e where lower(e.product_name)=k.k and event_type='OPENING' order by created_at asc,id asc limit 1) o on true
 left join lateral (select * from public.fragrance_inventory_events e where lower(e.product_name)=k.k and event_type='BASELINE_SET' order by created_at desc,id desc limit 1) b on true
 ), rows as (
 select *, opening_balance_ml+restock_ml stock_in_ml from states where product_name is not null
 )
 select coalesce(jsonb_agg(to_jsonb(rows) order by lower(product_name)),'[]'::jsonb) into v_result from rows;
 return v_result;
end;$function$;
