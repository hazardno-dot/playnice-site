-- Direct access enforcement. Default-off; no public content grants.
begin;
grant select(singleton,master_enabled,directory_enabled,portraits_enabled,voting_enabled,suggestions_enabled,pdp_enabled,analytics_enabled,guest_enabled) on public.gv_launch_control to service_role;
alter policy gv_public_profiles_read on public.gv_public_profiles using (exists(select 1 from public.gv_launch_control where singleton and master_enabled and (portraits_enabled or directory_enabled)));
alter policy gv_connections_public_read on public.gv_fragrance_connections using (status='published' and exists(select 1 from public.gv_launch_control where singleton and master_enabled and (portraits_enabled and (gv_fragrance_connections.show_portrait or (gv_fragrance_connections.show_pdp and pdp_enabled)))) and exists(select 1 from public.gv_public_profiles p where p.id=gv_fragrance_connections.creator_id));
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
 if not exists(select 1 from public.gv_fragrance_connections c join public.gv_public_profiles p on p.id=c.creator_id
 where c.id=p_connection and c.status='published' and ((p_placement='portrait' and c.show_portrait) or (p_placement='pdp' and c.show_pdp))) then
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
CREATE OR REPLACE FUNCTION public.gv_record_guarded_connection_event(p_event uuid, p_connection uuid, p_placement text, p_kind text, p_bucket text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare n integer; stamp timestamptz:=clock_timestamp();
begin
 if not exists(select 1 from public.gv_launch_control where singleton and master_enabled and (analytics_enabled and portraits_enabled and (p_placement='portrait' or (p_placement='pdp' and pdp_enabled)))) then return jsonb_build_object('status','unavailable');end if;
 if p_bucket is null or p_bucket !~ '^[a-f0-9]{64}$' or p_event is null or p_connection is null or p_placement is null or p_placement not in ('portrait','pdp') or p_kind is null or p_kind not in ('impression','click') then return jsonb_build_object('status','invalid');end if;
 insert into public.gv_analytics_rate_buckets as b(bucket_hash,window_start,attempts) values(p_bucket,stamp,1)
 on conflict(bucket_hash) do update set
 window_start=case when b.window_start<=stamp-interval '1 minute' then stamp else b.window_start end,
 attempts=case when b.window_start<=stamp-interval '1 minute' then 1 else least(121,b.attempts+1) end
 returning attempts into n;
 if n>120 then return jsonb_build_object('status','rate_limited');end if;
 return public.gv_record_connection_event(p_event,p_connection,p_placement,p_kind);
end;
$function$;
CREATE OR REPLACE FUNCTION public.gv_set_vote(p_creator text, p_voter text, p_active boolean)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare v_attempts integer; v_count bigint; v_active boolean;
begin
 if not exists(select 1 from public.gv_launch_control where singleton and master_enabled and (voting_enabled and portraits_enabled)) then return jsonb_build_object('status','unavailable');end if;
  if p_creator is null or p_creator !~ '^[a-z0-9]+(-[a-z0-9]+)*$' or length(p_creator)>100
    or p_voter is null or p_voter !~ '^[0-9a-f]{64}$' or p_active is null then
    return jsonb_build_object('status','invalid');
  end if;
  -- Lock public projection row to serialize with withdrawal. No private creator read.
  perform 1 from public.gv_public_profiles where id=p_creator for share;
  if not found then
    return jsonb_build_object('status','unavailable');
  end if;
  insert into public.gv_vote_limits(voter_hash,window_start,attempts)
  values(p_voter,now(),1)
  on conflict(voter_hash) do update set
    attempts=case when public.gv_vote_limits.window_start <= now()-interval '1 minute' then 1 else least(public.gv_vote_limits.attempts+1,30) end,
    window_start=case when public.gv_vote_limits.window_start <= now()-interval '1 minute' then now() else public.gv_vote_limits.window_start end
  returning attempts into v_attempts;
  if v_attempts>=30 then return jsonb_build_object('status','rate_limited'); end if;
  if p_active then
    insert into public.gv_votes(creator_id,voter_hash) values(p_creator,p_voter) on conflict do nothing;
  else
    delete from public.gv_votes where creator_id=p_creator and voter_hash=p_voter;
  end if;
  select count(*) into v_count from public.gv_votes where creator_id=p_creator;
  select exists(select 1 from public.gv_votes where creator_id=p_creator and voter_hash=p_voter) into v_active;
  return jsonb_build_object('status','ok','votes',v_count,'active',v_active);
end;
$function$;
CREATE OR REPLACE FUNCTION public.gv_submit_creator_suggestion(p_name text, p_url text, p_key text, p_reason text, p_hash text, p_request uuid, p_language text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
begin
 if not exists(select 1 from public.gv_launch_control where singleton and master_enabled and (suggestions_enabled and directory_enabled)) then return jsonb_build_object('status','unavailable');end if;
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
$function$;
CREATE OR REPLACE FUNCTION public.gv_vote_totals(p_voter text DEFAULT NULL::text)
 RETURNS TABLE(creator_id text, votes bigint, active boolean)
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
 select p.id,count(v.creator_id),coalesce(bool_or(v.voter_hash=p_voter),false)
 from public.gv_public_profiles p left join public.gv_votes v on v.creator_id=p.id
 where exists(select 1 from public.gv_launch_control where singleton and master_enabled and (voting_enabled and portraits_enabled))
 group by p.id order by p.id
$function$;
commit;
