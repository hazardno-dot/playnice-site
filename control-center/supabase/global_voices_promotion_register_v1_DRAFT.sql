-- Private promotion activity register. Records actual evidence separately from editorial profiles.
begin;
create table public.gv_promotion_activities (
 id uuid primary key default gen_random_uuid(),
 creator_id text not null references public.gv_creators(id) on delete restrict,
 direction text not null check(direction in ('playnice_to_creator','creator_to_playnice')),
 activity_type text not null check(activity_type in ('pdp_placement','portrait_feature','social_post','story','video','article','newsletter','other')),
 basis text not null default 'independent' check(basis in ('independent','agreed_reciprocal')),
 title text not null check(char_length(btrim(title)) between 1 and 180),
 platform text not null default 'website' check(platform in ('website','instagram','youtube','tiktok','facebook','email','other')),
 status text not null default 'planned' check(status in ('planned','confirmed','completed','cancelled')),
 planned_on date,
 completed_on date,
 evidence_url text check(evidence_url is null or (char_length(evidence_url)<=700 and evidence_url ~ '^https://[^[:space:]]+$')),
 agreement_reference text not null default '' check(char_length(agreement_reference)<=500),
 admin_note text not null default '' check(char_length(admin_note)<=2000),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 created_by uuid not null default auth.uid(),
 updated_by uuid not null default auth.uid(),
 constraint gv_promotion_activity_completion check(status<>'completed' or (completed_on is not null and (evidence_url is not null or char_length(btrim(admin_note))>0))),
 constraint gv_promotion_activity_agreement check(basis<>'agreed_reciprocal' or char_length(btrim(agreement_reference))>0)
);
create index gv_promotion_activities_creator_idx on public.gv_promotion_activities(creator_id,created_at desc,id);
alter table public.gv_promotion_activities enable row level security;
revoke all on public.gv_promotion_activities from public,anon,authenticated;
grant select on public.gv_promotion_activities to authenticated;
grant insert(creator_id,direction,activity_type,basis,title,platform,status,planned_on,completed_on,evidence_url,agreement_reference,admin_note),
update(direction,activity_type,basis,title,platform,status,planned_on,completed_on,evidence_url,agreement_reference,admin_note) on public.gv_promotion_activities to authenticated;
create policy gv_activity_admin_read on public.gv_promotion_activities for select to authenticated using(exists(select 1 from public.admin_users where user_id=(select auth.uid())));
create policy gv_activity_admin_insert on public.gv_promotion_activities for insert to authenticated with check(exists(select 1 from public.admin_users where user_id=(select auth.uid())));
create policy gv_activity_admin_update on public.gv_promotion_activities for update to authenticated using(exists(select 1 from public.admin_users where user_id=(select auth.uid()))) with check(exists(select 1 from public.admin_users where user_id=(select auth.uid())));
create function gv_internal.stamp_promotion_activity() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 if new.completed_on is not null and new.completed_on>(now() at time zone 'Europe/Podgorica')::date then raise exception 'Completion date cannot be in the future';end if;
 if new.status<>'completed' and new.completed_on is not null then raise exception 'Completion date requires completed status';end if;
 new.updated_at=clock_timestamp();new.updated_by=auth.uid();return new;
end;
$$;
revoke all on function gv_internal.stamp_promotion_activity() from public,anon,authenticated;
create trigger gv_promotion_activity_stamp before insert or update on public.gv_promotion_activities for each row execute function gv_internal.stamp_promotion_activity();
commit;
