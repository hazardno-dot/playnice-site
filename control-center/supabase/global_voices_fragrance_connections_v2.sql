-- Applied migration 20261227191453 (global_voices_fragrance_connections_v2).
-- Historical reference; do not rerun on an already migrated database.
-- All launch flags must remain OFF. No seed data or flag updates.
begin;
do $$
begin
 if exists(select 1 from public.gv_launch_control where master_enabled or directory_enabled or portraits_enabled or voting_enabled or suggestions_enabled or pdp_enabled or analytics_enabled or guest_enabled) then
  raise exception 'V2 schema requires all launch flags OFF';
 end if;
 if exists(select 1 from public.gv_fragrance_connections where status='published') then
  raise exception 'Review existing published connections before V2 migration';
 end if;
end;
$$;
alter table public.gv_fragrance_connections
 add column editorial_priority integer not null default 50 check(editorial_priority between 1 and 100),
 add column verified_at timestamptz,
 add constraint gv_connection_verified_publish_check check(status <> 'published' or verified_at is not null);
grant select(editorial_priority,verified_at) on public.gv_fragrance_connections to anon;
grant insert(editorial_priority,verified_at),update(editorial_priority,verified_at) on public.gv_fragrance_connections to authenticated;
create index gv_connections_pdp_priority_idx on public.gv_fragrance_connections(product_slug,editorial_priority,id) where status='published' and show_pdp and verified_at is not null;
create function gv_internal.guard_connection_verification() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 if tg_op='UPDATE' then
  if row(new.creator_id,new.product_slug,new.title,new.source_url,new.platform,new.content_type,new.content_language,new.placement_type)
     is distinct from row(old.creator_id,old.product_slug,old.title,old.source_url,old.platform,old.content_type,old.content_language,old.placement_type)
     and new.verified_at is not distinct from old.verified_at then
   new.verified_at=null;
   if new.status='published' then new.status='draft'; end if;
  end if;
 end if;
 if new.verified_at is not null then
  if tg_op='INSERT' then new.verified_at=clock_timestamp();
  elsif new.verified_at is distinct from old.verified_at then new.verified_at=clock_timestamp();
  end if;
 end if;
 return new;
end;
$$;
revoke all on function gv_internal.guard_connection_verification() from public,anon,authenticated;
create trigger gv_connection_verification before insert or update on public.gv_fragrance_connections for each row execute function gv_internal.guard_connection_verification();
commit;
