-- DRAFT: private, moderated creator suggestions. No automatic publication.
begin;
create table public.gv_creator_suggestions (
 id uuid primary key default gen_random_uuid(),
 creator_name text not null check(char_length(btrim(creator_name)) between 2 and 100),
 channel_url text not null check(char_length(channel_url)<=500 and channel_url ~ '^https://[^[:space:]]+$'),
 channel_key text not null check(char_length(channel_key) between 1 and 500),
 reason text not null default '' check(char_length(reason)<=500),
 submitter_hash text not null check(submitter_hash ~ '^[0-9a-f]{64}$'),
 request_id uuid not null,
 language text not null check(language in ('en','sr')),
 status text not null default 'new' check(status in ('new','under_review','accepted','declined','duplicate','added')),
 admin_note text not null default '' check(char_length(admin_note)<=2000),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 unique(submitter_hash,request_id),
 unique(submitter_hash,channel_key)
);
create index gv_suggestions_queue_idx on public.gv_creator_suggestions(status,created_at desc);
create index gv_suggestions_submitter_idx on public.gv_creator_suggestions(submitter_hash,created_at desc);
alter table public.gv_creator_suggestions enable row level security;
revoke all on public.gv_creator_suggestions from public,anon,authenticated;
grant select(id,creator_name,channel_url,reason,language,status,admin_note,created_at,updated_at) on public.gv_creator_suggestions to authenticated;
grant update(status,admin_note) on public.gv_creator_suggestions to authenticated;
create policy gv_suggestions_admin_read on public.gv_creator_suggestions for select to authenticated
 using(exists(select 1 from public.admin_users where user_id=(select auth.uid())));
create policy gv_suggestions_admin_update on public.gv_creator_suggestions for update to authenticated
 using(exists(select 1 from public.admin_users where user_id=(select auth.uid())))
 with check(exists(select 1 from public.admin_users where user_id=(select auth.uid())));
create function gv_internal.touch_suggestion() returns trigger language plpgsql security invoker set search_path='' as $$
begin new.updated_at=clock_timestamp();return new;end;
$$;
revoke all on function gv_internal.touch_suggestion() from public,anon,authenticated;
create trigger gv_suggestion_touch before update on public.gv_creator_suggestions for each row execute function gv_internal.touch_suggestion();
grant select,insert on public.gv_creator_suggestions to service_role;
create function public.gv_submit_creator_suggestion(p_name text,p_url text,p_key text,p_reason text,p_hash text,p_request uuid,p_language text)
returns jsonb language plpgsql security invoker set search_path='' as $$
begin
 if p_name is null or char_length(btrim(p_name)) not between 2 and 100
 or p_url is null or char_length(p_url)>500 or p_url !~ '^https://[^[:space:]]+$'
 or p_key is null or char_length(p_key) not between 1 and 500
 or p_reason is null or char_length(p_reason)>500
 or p_hash is null or p_hash !~ '^[0-9a-f]{64}$'
 or p_request is null or p_language is null or p_language not in ('en','sr') then
  return jsonb_build_object('status','invalid');
 end if;
 perform pg_advisory_xact_lock(hashtextextended('gv-suggestion:'||p_hash,0));
 if exists(select 1 from public.gv_creator_suggestions where submitter_hash=p_hash and (request_id=p_request or channel_key=p_key)) then
  return jsonb_build_object('status','received');
 end if;
 if (select count(*) from public.gv_creator_suggestions where submitter_hash=p_hash and created_at>=now()-interval '24 hours')>=5 then
  return jsonb_build_object('status','rate_limited');
 end if;
 insert into public.gv_creator_suggestions(creator_name,channel_url,channel_key,reason,submitter_hash,request_id,language)
 values(btrim(p_name),p_url,p_key,btrim(p_reason),p_hash,p_request,p_language);
 return jsonb_build_object('status','received');
end;
$$;
revoke all on function public.gv_submit_creator_suggestion(text,text,text,text,text,uuid,text) from public,anon,authenticated;
grant execute on function public.gv_submit_creator_suggestion(text,text,text,text,text,uuid,text) to service_role;
commit;
