-- DRAFT: requires explicit production SQL approval. No ACL or ownership changes.
CREATE OR REPLACE FUNCTION public.get_control_center_inventory_stock()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_uid uuid:=auth.uid();v_result jsonb;
begin
 if v_uid is null or not exists(select 1 from public.admin_users a where a.user_id=v_uid) then raise exception 'ADMIN_REQUIRED' using errcode='42501';end if;
 with ledger as (
 select lower(product_name) k,
 coalesce(sum(quantity_ml) filter(where event_type='RESTOCK'),0) restock_ml,
 coalesce(-sum(quantity_ml) filter(where event_type='MANUAL_OUT'),0) manual_out_ml
 from public.fragrance_inventory_events group by 1
 ), openings as (
 select distinct on (lower(product_name)) lower(product_name) k,product_name,created_at,quantity_ml,note
 from public.fragrance_inventory_events where event_type='OPENING'
 order by lower(product_name),created_at asc,id asc
 ), baselines as (
 select distinct on (lower(product_name)) lower(product_name) k,id,product_name,quantity_ml
 from public.fragrance_inventory_events where event_type='BASELINE_SET'
 order by lower(product_name),created_at desc,id desc
 ), states as (
 select coalesce(b.product_name,o.product_name) product_name,o.created_at tracking_started_at,
 coalesce(b.quantity_ml,o.quantity_ml,0) opening_balance_ml,l.restock_ml,l.manual_out_ml,
 (b.id is not null or o.note='PROVISIONAL_100_ML_HISTORICAL' or o.note='Historical opening estimate — 100 ml, before recorded shipments') estimated,
 (b.id is not null) baseline_verified,
 (b.id is not null or o.note='PROVISIONAL_100_ML_HISTORICAL' or o.note='Historical opening estimate — 100 ml, before recorded shipments') historical_baseline
 from ledger l left join openings o using(k) left join baselines b using(k)
 ),
 rows as (
 select *, opening_balance_ml+restock_ml stock_in_ml from states where product_name is not null
 )
 select coalesce(jsonb_agg(to_jsonb(rows) order by lower(product_name)),'[]'::jsonb) into v_result from rows;
 return v_result;
end;$function$;
