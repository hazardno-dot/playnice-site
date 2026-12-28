-- Review-only proposal. Do not apply until the read-only public contract is reviewed.
-- No new table, no new creator type, no modification of public portraits or voting.
begin;
create function public.gv_public_pdp_reviews(p_product text default null)
returns table(id uuid, creator_id text, creator_name text, product_slug text, title text, source_url text, platform text, content_type text, content_language text, status text, show_portrait boolean, show_pdp boolean, placement_type text, editorial_priority integer, verified_at timestamptz)
language sql stable security definer set search_path to '' as $function$
 select f.id,f.creator_id,c.name,f.product_slug,f.title,f.source_url,f.platform,f.content_type,f.content_language,f.status,f.show_portrait,f.show_pdp,f.placement_type,f.editorial_priority::integer,f.verified_at
 from public.gv_fragrance_connections f
 join public.gv_creators c on c.id=f.creator_id
 where f.status='published' and f.show_pdp and f.verified_at is not null
 and (p_product is null or f.product_slug=p_product)
 and exists(select 1 from public.gv_launch_control where singleton and master_enabled and portraits_enabled and pdp_enabled)
 and (exists(select 1 from public.gv_public_profiles p where p.id=c.id)
 or (c.editorial_status in ('draft','under_review','ready') and c.editorial_payload#>'{workflowCapabilities,reviews}'='true'::jsonb
 and not f.show_portrait and f.placement_type='editorial'))
 order by f.editorial_priority,f.id;
$function$;
revoke all on function public.gv_public_pdp_reviews(text) from public,anon,authenticated;
grant execute on function public.gv_public_pdp_reviews(text) to anon,authenticated,service_role;
-- This deliberately public read-only function returns only explicitly published,
-- verified review metadata and creator display name. No private profile payload.
CREATE OR REPLACE FUNCTION public.gv_record_connection_event(p_event uuid, p_connection uuid, p_placement text, p_kind text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare n integer; local_day date:=(now() at time zone 'Europe/Podgorica')::date;
begin
 if not exists(select 1 from public.gv_launch_control where singleton and master_enabled and (analytics_enabled and portraits_enabled and (p_placement='portrait' or (p_placement='pdp' and pdp_enabled)))) then return jsonb_build_object('status','unavailable');end if;
 if p_event is null or p_connection is null or p_placement is null or p_placement not in ('portrait','pdp') or p_kind is null or p_kind not in ('impression','click') then
 return jsonb_build_object('status','invalid');end if;
 if not (
 (p_placement='portrait' and exists(select 1 from public.gv_fragrance_connections c join public.gv_public_profiles p on p.id=c.creator_id where c.id=p_connection and c.status='published' and c.show_portrait and c.verified_at is not null))
 or (p_placement='pdp' and exists(select 1 from public.gv_fragrance_connections c join lateral public.gv_public_pdp_reviews(c.product_slug) p on p.id=c.id where c.id=p_connection))
 ) then
 return jsonb_build_object('status','unavailable');end if;
 insert into public.gv_connection_event_receipts(event_id) values(p_event) on conflict do nothing;
 get diagnostics n=row_count;
 if n=0 then return jsonb_build_object('status','received');end if;
 insert into public.gv_connection_daily(connection_id,day,placement,impressions,clicks)
 values(p_connection,local_day,p_placement,case when p_kind='impression' then 1 else 0 end,case when p_kind='click' then 1 else 0 end)
 on conflict(connection_id,day,placement) do update set
 impressions=public.gv_connection_daily.impressions+excluded.impressions,
 clicks=public.gv_connection_daily.clicks+excluded.clicks;
 return jsonb_build_object('status','received');
end;
$function$;
commit;
