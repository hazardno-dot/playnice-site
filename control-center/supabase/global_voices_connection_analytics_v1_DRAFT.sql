-- Creator performance: anonymous aggregate events, no visitor identifiers.
-- Only trusted server RPC may record events; Preview/demo must be rejected by API.
begin;
create table public.gv_connection_event_receipts (
 event_id uuid primary key,
 received_at timestamptz not null default now()
);
create index gv_event_receipts_time_idx on public.gv_connection_event_receipts(received_at);
create table public.gv_connection_daily (
 connection_id uuid not null references public.gv_fragrance_connections(id) on delete restrict,
 day date not null,
 placement text not null check(placement in ('portrait','pdp')),
 impressions bigint not null default 0 check(impressions>=0),
 clicks bigint not null default 0 check(clicks>=0),
 primary key(connection_id,day,placement)
);
alter table public.gv_connection_event_receipts enable row level security;
alter table public.gv_connection_daily enable row level security;
revoke all on public.gv_connection_event_receipts,public.gv_connection_daily from public,anon,authenticated;
grant select,insert,delete on public.gv_connection_event_receipts to service_role;
grant select,insert,update on public.gv_connection_daily to service_role;
grant select on public.gv_connection_daily to authenticated;
create policy gv_connection_daily_admin_read on public.gv_connection_daily for select to authenticated
 using(exists(select 1 from public.admin_users where user_id=(select auth.uid())));
grant select(id,creator_id,status,show_portrait,show_pdp) on public.gv_fragrance_connections to service_role;
grant select(id) on public.gv_public_profiles to service_role;
create function public.gv_record_connection_event(p_event uuid,p_connection uuid,p_placement text,p_kind text)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare n integer; local_day date:=(now() at time zone 'Europe/Podgorica')::date;
begin
 if p_event is null or p_connection is null or p_placement is null or p_placement not in ('portrait','pdp') or p_kind is null or p_kind not in ('impression','click') then
 return jsonb_build_object('status','invalid');end if;
 if not exists(select 1 from public.gv_fragrance_connections c join public.gv_public_profiles p on p.id=c.creator_id
 where c.id=p_connection and c.status='published' and ((p_placement='portrait' and c.show_portrait) or (p_placement='pdp' and c.show_pdp))) then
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
$$;
revoke all on function public.gv_record_connection_event(uuid,uuid,text,text) from public,anon,authenticated;
grant execute on function public.gv_record_connection_event(uuid,uuid,text,text) to service_role;
-- Explicit admin-only aggregation; include hidden connections in historical reporting.
create function public.gv_admin_connection_analytics(p_from date,p_to date)
returns jsonb language plpgsql stable security invoker set search_path='' as $$
declare output jsonb;
begin
 if not exists(select 1 from public.admin_users where user_id=(select auth.uid())) then raise exception 'Access denied' using errcode='42501';end if;
 if p_from is null or p_to is null or p_from>p_to or p_to-p_from>365 then raise exception 'Invalid date range' using errcode='22023';end if;
 select coalesce(jsonb_agg(to_jsonb(a) order by a.creator_name,a.product_slug,a.connection_id,a.placement),'[]'::jsonb) into output
 from (select c.creator_id,cr.name as creator_name,c.id as connection_id,c.product_slug,c.title,c.status,d.placement,
 sum(d.impressions)::bigint as impressions,sum(d.clicks)::bigint as clicks
 from public.gv_connection_daily d join public.gv_fragrance_connections c on c.id=d.connection_id
 join public.gv_creators cr on cr.id=c.creator_id
 where d.day between p_from and p_to group by c.creator_id,cr.name,c.id,c.product_slug,c.title,c.status,d.placement) a;
 return jsonb_build_object('from',p_from,'to',p_to,'rows',output);
end;
$$;
revoke all on function public.gv_admin_connection_analytics(date,date) from public,anon,authenticated;
grant execute on function public.gv_admin_connection_analytics(date,date) to authenticated;
commit;
