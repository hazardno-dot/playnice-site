-- DRAFT: Global Voices voting. Apply only after review and rollback QA.
-- Server-only voter identity: HMAC of a random browser token, never an IP address.
begin;
create table public.gv_votes (
  creator_id text not null references public.gv_creators(id) on delete restrict,
  voter_hash text not null check (voter_hash ~ '^[0-9a-f]{64}$'),
  created_at timestamptz not null default now(),
  primary key (creator_id,voter_hash)
);
create index gv_votes_voter_idx on public.gv_votes(voter_hash);
create table public.gv_vote_limits (
  voter_hash text primary key check (voter_hash ~ '^[0-9a-f]{64}$'),
  window_start timestamptz not null,
  attempts integer not null check (attempts between 1 and 30)
);
alter table public.gv_votes enable row level security;
alter table public.gv_vote_limits enable row level security;
revoke all on public.gv_votes,public.gv_vote_limits from public,anon,authenticated;
grant select on public.gv_votes to authenticated;
create policy gv_votes_admin_read on public.gv_votes for select to authenticated
using (exists(select 1 from public.admin_users a where a.user_id=(select auth.uid())));
-- PostgreSQL requires UPDATE privilege on at least one column for FOR SHARE.
-- Only the trusted server role gets this narrow grant, never browser roles.
grant select on public.gv_public_profiles to service_role;
grant update (id) on public.gv_public_profiles to service_role;
grant select,insert,delete on public.gv_votes to service_role;
grant select,insert,update,delete on public.gv_vote_limits to service_role;
-- Service-role only RPC, invoker privileges. Public API must authenticate its own requests.
create function public.gv_set_vote(p_creator text,p_voter text,p_active boolean)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare v_attempts integer; v_count bigint; v_active boolean;
begin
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
$$;
revoke all on function public.gv_set_vote(text,text,boolean) from public,anon,authenticated;
grant execute on function public.gv_set_vote(text,text,boolean) to service_role;
-- Private data never returned. Service API projects only these aggregates.
create function public.gv_vote_totals(p_voter text default null)
returns table(creator_id text,votes bigint,active boolean)
language sql stable security invoker set search_path='' as $$
 select p.id,count(v.creator_id),coalesce(bool_or(v.voter_hash=p_voter),false)
 from public.gv_public_profiles p left join public.gv_votes v on v.creator_id=p.id
 group by p.id order by p.id
$$;
revoke all on function public.gv_vote_totals(text) from public,anon,authenticated;
grant execute on function public.gv_vote_totals(text) to service_role;
commit;
