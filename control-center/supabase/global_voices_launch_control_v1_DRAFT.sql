-- Central launch configuration. All flags default off.
begin;
create table public.gv_launch_control (
 singleton boolean primary key default true check(singleton),
 master_enabled boolean not null default false,
 directory_enabled boolean not null default false,
 portraits_enabled boolean not null default false,
 voting_enabled boolean not null default false,
 suggestions_enabled boolean not null default false,
 pdp_enabled boolean not null default false,
 analytics_enabled boolean not null default false,
 guest_enabled boolean not null default false,
 updated_at timestamptz not null default clock_timestamp(),
 updated_by uuid
);
insert into public.gv_launch_control(singleton) values(true);
alter table public.gv_launch_control enable row level security;
revoke all on public.gv_launch_control from public,anon,authenticated;
grant select(singleton,master_enabled,directory_enabled,portraits_enabled,voting_enabled,suggestions_enabled,pdp_enabled,analytics_enabled,guest_enabled,updated_at) on public.gv_launch_control to anon,authenticated;
grant update(master_enabled,directory_enabled,portraits_enabled,voting_enabled,suggestions_enabled,pdp_enabled,analytics_enabled,guest_enabled) on public.gv_launch_control to authenticated;
create policy gv_launch_read on public.gv_launch_control for select to anon,authenticated using(true);
create policy gv_launch_admin_update on public.gv_launch_control for update to authenticated using(exists(select 1 from public.admin_users where user_id=(select auth.uid()))) with check(exists(select 1 from public.admin_users where user_id=(select auth.uid())));
create function gv_internal.stamp_launch_control() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 new.updated_at=clock_timestamp();new.updated_by=auth.uid();
 return new;
end;
$$;
revoke all on function gv_internal.stamp_launch_control() from public,anon,authenticated;
create trigger gv_launch_stamp before update on public.gv_launch_control for each row execute function gv_internal.stamp_launch_control();
commit;
