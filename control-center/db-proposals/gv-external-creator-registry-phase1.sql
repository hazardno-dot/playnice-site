-- Review-only migration proposal. Do not apply before CC isolation and staging QA.
-- Existing creator rows retain their curated status and original public policy.
begin;
alter table public.gv_creators
 add column creator_type text not null default 'curated',
 add column youtube_channel_id text collate "C";
alter table public.gv_creators
 add constraint gv_creator_type_check check (creator_type in ('curated','external')),
 add constraint gv_creator_channel_format_check check (youtube_channel_id is null or youtube_channel_id ~ '^UC[A-Za-z0-9_-]{22}$'),
 add constraint gv_external_creator_identity_check check (
   (creator_type = 'external') = (id like 'external-%')
   and (creator_type <> 'external' or (
     youtube_channel_id is not null
     and id = 'external-' || encode(convert_to(youtube_channel_id,'UTF8'),'hex')
     and editorial_status <> 'published'
     and relationship_status = 'not_contacted'
   ))
 ),
 add constraint gv_creator_channel_unique unique (youtube_channel_id);
-- Existing RLS on gv_creators continues to restrict writes to admins.
-- Private drafts may be saved without a placement. Published rows must retain one.
alter table public.gv_fragrance_connections
 drop constraint gv_connection_placement_check,
 add constraint gv_connection_placement_check check (show_portrait or show_pdp or status in ('draft','hidden'));
-- Protect external rows independently of client validation.
create function gv_internal.guard_external_connection() returns trigger
 language plpgsql set search_path to '' as $$
 declare kind text;
 begin
   if tg_op='UPDATE' and new.creator_id<>old.creator_id then raise exception 'Connection creator identity is immutable'; end if;
   select creator_type into kind from public.gv_creators where id=new.creator_id;
   if kind='external' and (new.show_portrait or new.placement_type<>'editorial' or (new.status='published' and not new.show_pdp)) then
      raise exception 'External connections must be independent PDP-only sources';
   end if;
   return new;
 end;
 $$;
create trigger gv_external_connection_guard before insert or update on public.gv_fragrance_connections
 for each row execute function gv_internal.guard_external_connection();
-- Only verified published PDP sources enter a separate minimal projection.
create table public.gv_public_pdp_sources (
 id text primary key references public.gv_creators(id) on delete cascade,
 name text not null
);
alter table public.gv_public_pdp_sources enable row level security;
revoke all on public.gv_public_pdp_sources from public,anon,authenticated;
grant select on public.gv_public_pdp_sources to anon,authenticated;
create policy gv_public_pdp_sources_read on public.gv_public_pdp_sources for select to anon,authenticated using (
 exists(select 1 from public.gv_launch_control where singleton and master_enabled and portraits_enabled and pdp_enabled)
);
create function gv_internal.sync_external_pdp_source() returns trigger
 language plpgsql security definer set search_path to '' as $function$
 declare cid text;
 begin
  cid:=case when tg_table_name='gv_creators' then to_jsonb(new)->>'id' else coalesce(to_jsonb(new)->>'creator_id',to_jsonb(old)->>'creator_id') end;
  perform pg_advisory_xact_lock(hashtextextended('gv-external-projection:'||cid,0));
  delete from public.gv_public_pdp_sources where id=cid;
  insert into public.gv_public_pdp_sources(id,name)
  select c.id,c.name from public.gv_creators c where c.id=cid and c.creator_type='external'
   and exists(select 1 from public.gv_fragrance_connections f where f.creator_id=c.id and f.status='published' and f.show_pdp and not f.show_portrait and f.verified_at is not null and f.placement_type='editorial');
  return null;
 end;
 $function$;
revoke all on function gv_internal.sync_external_pdp_source() from public,anon,authenticated;
create trigger gv_sync_external_source_creator after insert or update on public.gv_creators for each row execute function gv_internal.sync_external_pdp_source();
create trigger gv_sync_external_source_connection after insert or update or delete on public.gv_fragrance_connections for each row execute function gv_internal.sync_external_pdp_source();
create policy gv_connections_external_pdp_read on public.gv_fragrance_connections for select to anon,authenticated using (
 status='published' and show_pdp and not show_portrait and verified_at is not null and placement_type='editorial'
 and exists(select 1 from public.gv_public_pdp_sources p where p.id=creator_id)
);
-- Preserve existing analytics authorization, receipt deduplication and launch controls.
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
 if not exists(select 1 from public.gv_fragrance_connections c 
 where c.id=p_connection and c.status='published' and (exists(select 1 from public.gv_public_profiles p where p.id=c.creator_id) or (p_placement='pdp' and exists(select 1 from public.gv_public_pdp_sources e where e.id=c.creator_id))) and ((p_placement='portrait' and c.show_portrait) or (p_placement='pdp' and c.show_pdp))) then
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
-- Exclude external creators from voting statistics.
CREATE OR REPLACE FUNCTION public.gv_admin_vote_analytics()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE
 SET search_path TO ''
AS $function$
declare result jsonb;
begin
 if not exists(select 1 from public.admin_users where user_id=(select auth.uid())) then
   raise exception 'Administrator required' using errcode='42501';
 end if;
 select jsonb_build_object(
  'total_votes',(select count(*) from public.gv_votes),
  'unique_voters',(select count(distinct voter_hash) from public.gv_votes),
  'votes_today',(select count(*) from public.gv_votes where created_at >= (date_trunc('day',now() at time zone 'Europe/Podgorica') at time zone 'Europe/Podgorica')),
  'active_profiles',(select count(*) from public.gv_public_profiles),
  'creators',coalesce((select jsonb_agg(to_jsonb(s) order by s.votes desc,s.name asc) from (
    select c.id,c.name,c.editorial_status,(p.id is not null) as is_public,count(v.creator_id) as votes,
    count(v.creator_id) filter(where v.created_at >= (date_trunc('day',now() at time zone 'Europe/Podgorica') at time zone 'Europe/Podgorica')) as votes_today
    from public.gv_creators c left join public.gv_public_profiles p on p.id=c.id left join public.gv_votes v on v.creator_id=c.id
    where c.creator_type='curated'
    group by c.id,c.name,c.editorial_status,p.id
  ) s),'[]'::jsonb)
 ) into result;
 return result;
end;
$function$;

commit;
