-- DRAFT: requires explicit production approval. Preserve service-role access and snapshot contract.
CREATE OR REPLACE FUNCTION public.get_shop_inventory_source_v1()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_events_count integer;
  v_orders_count integer;
  v_items_count integer;
  v_events jsonb;
  v_orders jsonb;
  v_items jsonb;
begin
  if (current_setting('request.jwt.claims', true)::jsonb->>'role') is distinct from 'service_role' then
    raise exception 'SERVICE_ROLE_REQUIRED' using errcode='42501';
  end if;

  -- Bound each source before JSON construction; the extra row detects overflow.
  -- STABLE preserves a single statement snapshot. Do not return partial data.
  WITH events AS MATERIALIZED (
    SELECT id,product_name,event_type,quantity_ml,note,created_at
    FROM public.fragrance_inventory_events LIMIT 2001
  ), orders AS MATERIALIZED (
    SELECT id,order_id,environment,origin,status,created_at,updated_at,packed_at,shipped_at,
      jsonb_build_object('items',source_payload->'items','giftSamples',source_payload->'giftSamples','freeGift',source_payload->>'freeGift') AS source_payload
    FROM public.checkout_orders WHERE environment='production' LIMIT 251
  ), items AS MATERIALIZED (
    SELECT i.order_record_id,i.id,i.product_name,i.size_label,i.size_ml,i.quantity,
      jsonb_build_object('bundleItems',i.source_data->'bundleItems') AS source_data
    FROM public.order_items i JOIN orders o ON o.id=i.order_record_id LIMIT 5001
  ), counts AS (
    SELECT (SELECT count(*) FROM events) ec,(SELECT count(*) FROM orders) oc,(SELECT count(*) FROM items) ic
  )
  SELECT ec,oc,ic,
    CASE WHEN ec<=2000 AND oc<=250 AND ic<=5000 THEN
      (SELECT coalesce(jsonb_agg(to_jsonb(e) ORDER BY e.created_at,e.id),'[]'::jsonb) FROM events e) END,
    CASE WHEN ec<=2000 AND oc<=250 AND ic<=5000 THEN
      (SELECT coalesce(jsonb_agg(to_jsonb(o) ORDER BY o.created_at,o.id),'[]'::jsonb) FROM orders o) END,
    CASE WHEN ec<=2000 AND oc<=250 AND ic<=5000 THEN
      (SELECT coalesce(jsonb_agg(to_jsonb(i)-'id' ORDER BY i.order_record_id,i.id),'[]'::jsonb) FROM items i) END
  INTO v_events_count,v_orders_count,v_items_count,v_events,v_orders,v_items FROM counts;
  IF v_events_count>2000 OR v_orders_count>250 OR v_items_count>5000 THEN
    RETURN jsonb_build_object('complete',false,'reason','SOURCE_TOO_LARGE');
  END IF;

  -- The counts are checked inside the same STABLE statement snapshot.
  if jsonb_array_length(v_events)<>v_events_count or
     jsonb_array_length(v_orders)<>v_orders_count or
     jsonb_array_length(v_items)<>v_items_count
    then return jsonb_build_object('complete',false,'reason','INCOMPLETE_SNAPSHOT');
  end if;

  return jsonb_build_object(
    'complete',true,'snapshot_at',statement_timestamp(),
    'events',v_events,'orders',v_orders,'items',v_items
  );
end;
$function$;
