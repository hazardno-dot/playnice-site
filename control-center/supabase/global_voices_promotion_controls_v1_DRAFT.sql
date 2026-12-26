-- Separate editorial inclusion from product-page promotion.
begin;
alter table public.gv_fragrance_connections
 add column show_portrait boolean not null default true,
 add column show_pdp boolean not null default false,
 add column placement_type text not null default 'editorial' check(placement_type in ('editorial','reciprocal')),
 add constraint gv_connection_placement_check check(show_portrait or show_pdp);
grant select(show_portrait,show_pdp,placement_type) on public.gv_fragrance_connections to anon;
grant insert(show_portrait,show_pdp,placement_type),update(show_portrait,show_pdp,placement_type) on public.gv_fragrance_connections to authenticated;
create table public.gv_creator_promotion (
 creator_id text primary key references public.gv_creators(id) on delete restrict,
 collaboration_status text not null default 'independent' check(collaboration_status in ('independent','pilot','proposed','agreed','paused')),
 pdp_product_limit integer not null default 10 check(pdp_product_limit between 0 and 500),
 admin_note text not null default '' check(char_length(admin_note)<=2000),
 updated_at timestamptz not null default now()
);
alter table public.gv_creator_promotion enable row level security;
revoke all on public.gv_creator_promotion from public,anon,authenticated;
grant select on public.gv_creator_promotion to authenticated;
grant insert(creator_id,collaboration_status,pdp_product_limit,admin_note),update(collaboration_status,pdp_product_limit,admin_note) on public.gv_creator_promotion to authenticated;
create policy gv_promotion_admin_read on public.gv_creator_promotion for select to authenticated using(exists(select 1 from public.admin_users where user_id=(select auth.uid())));
create policy gv_promotion_admin_insert on public.gv_creator_promotion for insert to authenticated with check(exists(select 1 from public.admin_users where user_id=(select auth.uid())));
create policy gv_promotion_admin_update on public.gv_creator_promotion for update to authenticated using(exists(select 1 from public.admin_users where user_id=(select auth.uid()))) with check(exists(select 1 from public.admin_users where user_id=(select auth.uid())));
-- Serialize allocation and policy changes per creator. Count distinct reserved PDP products,
-- including draft/hidden connections: hiding a profile never silently frees its allocation.
create function gv_internal.check_connection_allocation() returns trigger language plpgsql security invoker set search_path='' as $$
declare lim integer; mode text; used integer;
begin
 perform pg_advisory_xact_lock(hashtextextended('gv-promotion:'||new.creator_id,0));
 if not new.show_pdp and new.placement_type='editorial' then return new; end if;
 select pdp_product_limit,collaboration_status into lim,mode from public.gv_creator_promotion where creator_id=new.creator_id;
 if new.placement_type='reciprocal' and coalesce(mode,'independent')<>'agreed' then raise exception 'Reciprocal placement requires an agreed collaboration'; end if;
 if not new.show_pdp then return new;end if;
 if mode is null or mode not in ('pilot','proposed','agreed') then raise exception 'Enable a pilot or collaboration before allocating PDP placement';end if;
 select count(distinct product_slug) into used from public.gv_fragrance_connections where creator_id=new.creator_id and show_pdp and id<>new.id and product_slug<>new.product_slug;
 if used>=lim then raise exception 'PDP product limit reached';end if;
 return new;
end;
$$;
create function gv_internal.check_promotion_policy() returns trigger language plpgsql security invoker set search_path='' as $$
declare used integer;
begin
 perform pg_advisory_xact_lock(hashtextextended('gv-promotion:'||new.creator_id,0));
 select count(distinct product_slug) into used from public.gv_fragrance_connections where creator_id=new.creator_id and show_pdp;
 if used>new.pdp_product_limit then raise exception 'Remove PDP allocations before reducing limit';end if;
 if new.collaboration_status not in ('pilot','proposed','agreed') and used>0 then raise exception 'Remove PDP allocations before disabling promotion';end if;
 if new.collaboration_status<>'agreed' and exists(select 1 from public.gv_fragrance_connections where creator_id=new.creator_id and placement_type='reciprocal') then raise exception 'Remove reciprocal classifications before changing collaboration status';end if;
 new.updated_at=clock_timestamp();return new;
end;
$$;
revoke all on function gv_internal.check_connection_allocation(),gv_internal.check_promotion_policy() from public,anon,authenticated;
create trigger gv_connection_allocation before insert or update on public.gv_fragrance_connections for each row execute function gv_internal.check_connection_allocation();
create trigger gv_promotion_policy before insert or update on public.gv_creator_promotion for each row execute function gv_internal.check_promotion_policy();
commit;
