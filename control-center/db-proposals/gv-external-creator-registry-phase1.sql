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
-- Keep external identities out of public portraits and voting. Analytics extension remains a separate verification item.

commit;
