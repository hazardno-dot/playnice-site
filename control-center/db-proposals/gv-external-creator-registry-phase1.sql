-- Review-only migration proposal. Do not apply before CC isolation and staging QA.
-- Existing creator rows retain their curated status. No public policy changes.
begin;
alter table public.gv_creators
 add column creator_type text not null default 'curated',
 add column youtube_channel_id text collate "C";
alter table public.gv_creators
 add constraint gv_creator_type_check check (creator_type in ('curated','external')),
 add constraint gv_creator_channel_format_check check (youtube_channel_id is null or youtube_channel_id ~ '^UC[A-Za-z0-9_-]{22}$'),
 add constraint gv_external_creator_identity_check check (
   creator_type <> 'external' or (
     youtube_channel_id is not null
     and id = 'external-' || encode(convert_to(youtube_channel_id,'UTF8'),'hex')
     and editorial_status <> 'published'
     and relationship_status = 'not_contacted'
   )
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
   select creator_type into kind from public.gv_creators where id=new.creator_id;
   if kind='external' and (new.show_portrait or new.placement_type<>'editorial' or new.status='published' or new.show_pdp) then
      raise exception 'External connections are private drafts until PDP integration is enabled';
   end if;
   return new;
 end;
 $$;
create trigger gv_external_connection_guard before insert or update on public.gv_fragrance_connections
 for each row execute function gv_internal.guard_external_connection();
-- Phase 1 intentionally does not expose external creators to public profiles,
-- public connection reads, voting, analytics or manifest generation.
commit;
