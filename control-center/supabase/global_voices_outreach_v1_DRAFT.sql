-- Outreach Lite v1. Private metadata only; email remains the communication system.
begin;
create table public.gv_outreach_workspace (
 creator_id text primary key references public.gv_creators(id) on delete restrict,
 professional_email text check(professional_email is null or (char_length(professional_email)<=254 and professional_email ~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$')),
 communication_status text not null default 'not_contacted' check(communication_status in ('not_contacted','awaiting_reply','replied','connected','paused','do_not_contact')),
 last_contact_on date,
 follow_up_on date,
 internal_note text not null default '' check(char_length(internal_note)<=1000),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 updated_by uuid not null default auth.uid(),
 constraint gv_outreach_followup_check check(follow_up_on is null or (communication_status not in ('paused','do_not_contact') and (last_contact_on is null or follow_up_on>=last_contact_on))),
 constraint gv_outreach_contact_date_check check(communication_status not in ('awaiting_reply','replied','connected') or last_contact_on is not null)
);
create index gv_outreach_workspace_followup_idx on public.gv_outreach_workspace(follow_up_on) where follow_up_on is not null;
alter table public.gv_outreach_workspace enable row level security;
revoke all on public.gv_outreach_workspace from public,anon,authenticated;
grant select on public.gv_outreach_workspace to authenticated;
grant insert(creator_id,professional_email,communication_status,last_contact_on,follow_up_on,internal_note),update(professional_email,communication_status,last_contact_on,follow_up_on,internal_note) on public.gv_outreach_workspace to authenticated;
create policy gv_outreach_admin_read on public.gv_outreach_workspace for select to authenticated using(exists(select 1 from public.admin_users where user_id=(select auth.uid())));
create policy gv_outreach_admin_insert on public.gv_outreach_workspace for insert to authenticated with check(exists(select 1 from public.admin_users where user_id=(select auth.uid())));
create policy gv_outreach_admin_update on public.gv_outreach_workspace for update to authenticated using(exists(select 1 from public.admin_users where user_id=(select auth.uid()))) with check(exists(select 1 from public.admin_users where user_id=(select auth.uid())));
create function gv_internal.stamp_outreach_update() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 new.professional_email=nullif(btrim(new.professional_email),'');
 if new.last_contact_on>(now() at time zone 'Europe/Podgorica')::date then raise exception 'Last contact cannot be in the future';end if;
 new.updated_at=clock_timestamp();new.updated_by=auth.uid();return new;
end;
$$;
revoke all on function gv_internal.stamp_outreach_update() from public,anon,authenticated;
create trigger gv_outreach_workspace_stamp before insert or update on public.gv_outreach_workspace for each row execute function gv_internal.stamp_outreach_update();
commit;
