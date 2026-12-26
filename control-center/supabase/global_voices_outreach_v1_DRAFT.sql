-- Private creator outreach: professional contact channels, next action, communication log.
-- No outbound messaging, no public projection, no automatic editorial or promotion changes.
begin;
create table public.gv_outreach_contacts (
 id uuid primary key default gen_random_uuid(),
 creator_id text not null references public.gv_creators(id) on delete restrict,
 channel text not null check(channel in ('email','instagram','youtube','tiktok','website','other')),
 contact_value text not null check(char_length(btrim(contact_value)) between 1 and 500),
 source_url text check(source_url is null or (char_length(source_url)<=700 and source_url ~ '^https://[^[:space:]]+$')),
 label text not null default '' check(char_length(label)<=100),
 verified_on date,
 active boolean not null default true,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 created_by uuid not null default auth.uid(),
 updated_by uuid not null default auth.uid(),
 unique(creator_id,channel,contact_value)
);
create table public.gv_outreach_workspace (
 creator_id text primary key references public.gv_creators(id) on delete restrict,
 contact_preference text not null default 'normal' check(contact_preference in ('normal','paused','do_not_contact')),
 next_action text not null default '' check(char_length(next_action)<=500),
 follow_up_on date,
 internal_note text not null default '' check(char_length(internal_note)<=2000),
 updated_at timestamptz not null default now(),
 updated_by uuid not null default auth.uid(),
 constraint gv_outreach_followup_check check(follow_up_on is null or (contact_preference='normal' and char_length(btrim(next_action))>0))
);
create table public.gv_outreach_log (
 id uuid primary key default gen_random_uuid(),
 creator_id text not null references public.gv_creators(id) on delete restrict,
 direction text not null check(direction in ('outbound','inbound','internal')),
 channel text not null check(channel in ('email','instagram','youtube','tiktok','website','other','internal')),
 event_type text not null check(event_type in ('introduction','follow_up','reply','meeting','note','objection','correction','other')),
 occurred_at timestamptz not null,
 subject text not null check(char_length(btrim(subject)) between 1 and 180),
 summary text not null default '' check(char_length(summary)<=4000),
 evidence_reference text not null default '' check(char_length(evidence_reference)<=700),
 recorded_at timestamptz not null default now(),
 recorded_by uuid not null default auth.uid(),
 constraint gv_outreach_internal_check check((direction='internal')=(channel='internal'))
);
create index gv_outreach_log_creator_idx on public.gv_outreach_log(creator_id,occurred_at desc,id);
create index gv_outreach_workspace_followup_idx on public.gv_outreach_workspace(follow_up_on) where follow_up_on is not null;
alter table public.gv_outreach_contacts enable row level security;
alter table public.gv_outreach_workspace enable row level security;
alter table public.gv_outreach_log enable row level security;
revoke all on public.gv_outreach_contacts,public.gv_outreach_workspace,public.gv_outreach_log from public,anon,authenticated;
grant select on public.gv_outreach_contacts,public.gv_outreach_workspace,public.gv_outreach_log to authenticated;
grant insert(creator_id,channel,contact_value,source_url,label,verified_on,active),update(channel,contact_value,source_url,label,verified_on,active) on public.gv_outreach_contacts to authenticated;
grant insert(creator_id,contact_preference,next_action,follow_up_on,internal_note),update(contact_preference,next_action,follow_up_on,internal_note) on public.gv_outreach_workspace to authenticated;
grant insert(creator_id,direction,channel,event_type,occurred_at,subject,summary,evidence_reference) on public.gv_outreach_log to authenticated;
-- Logs are append-only for administrators; corrections can be added as new entries.
do $policy$
declare tbl text;
begin
 foreach tbl in array array['gv_outreach_contacts','gv_outreach_workspace','gv_outreach_log'] loop
 execute format('create policy %I on public.%I for select to authenticated using (exists(select 1 from public.admin_users where user_id=(select auth.uid())))',tbl||'_admin_read',tbl);
 execute format('create policy %I on public.%I for insert to authenticated with check (exists(select 1 from public.admin_users where user_id=(select auth.uid())))',tbl||'_admin_insert',tbl);
 if tbl<>'gv_outreach_log' then
 execute format('create policy %I on public.%I for update to authenticated using (exists(select 1 from public.admin_users where user_id=(select auth.uid()))) with check (exists(select 1 from public.admin_users where user_id=(select auth.uid())))',tbl||'_admin_update',tbl);
 end if;
 end loop;
end $policy$;
create function gv_internal.stamp_outreach_update() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 new.updated_at=clock_timestamp();new.updated_by=auth.uid();return new;
end;
$$;
create function gv_internal.validate_outreach_contact() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 new.contact_value=btrim(new.contact_value);
 if new.channel='email' and new.contact_value !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' then raise exception 'Invalid professional email';end if;
 if new.verified_on>(now() at time zone 'Europe/Podgorica')::date then raise exception 'Verification date cannot be in the future';end if;
 return new;
end;
$$;
create function gv_internal.validate_outreach_log() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 if new.occurred_at>clock_timestamp()+interval '5 minutes' then raise exception 'Communication event cannot be in the future';end if;
 return new;
end;
$$;
revoke all on function gv_internal.stamp_outreach_update(),gv_internal.validate_outreach_contact(),gv_internal.validate_outreach_log() from public,anon,authenticated;
create trigger gv_outreach_contact_stamp before insert or update on public.gv_outreach_contacts for each row execute function gv_internal.stamp_outreach_update();
create trigger gv_outreach_contact_validate before insert or update on public.gv_outreach_contacts for each row execute function gv_internal.validate_outreach_contact();
create trigger gv_outreach_workspace_stamp before insert or update on public.gv_outreach_workspace for each row execute function gv_internal.stamp_outreach_update();
create trigger gv_outreach_log_validate before insert on public.gv_outreach_log for each row execute function gv_internal.validate_outreach_log();
commit;
