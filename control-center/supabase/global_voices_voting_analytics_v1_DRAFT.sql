-- Admin-only aggregate analytics; invoker RLS stays effective.
begin;
create function public.gv_admin_vote_analytics()
returns jsonb language plpgsql stable security invoker set search_path='' as $$
declare result jsonb;
begin
 if not exists(select 1 from public.admin_users where user_id=(select auth.uid())) then
   raise exception 'Administrator required' using errcode='42501';
 end if;
 select jsonb_build_object(
  'total_votes',(select count(*) from public.gv_votes),
  'unique_voters',(select count(distinct voter_hash) from public.gv_votes),
  'votes_today',(select count(*) from public.gv_votes where created_at >= (date_trunc('day',now() at time zone 'Europe/Podgorica') at time zone 'Europe/Podgorica')),
  'active_profiles',(select count(*) from public.gv_public_profiles),
  'creators',coalesce((select jsonb_agg(to_jsonb(s) order by s.votes desc,s.name asc) from (
    select c.id,c.name,c.editorial_status,(p.id is not null) as is_public,count(v.creator_id) as votes,
    count(v.creator_id) filter(where v.created_at >= (date_trunc('day',now() at time zone 'Europe/Podgorica') at time zone 'Europe/Podgorica')) as votes_today
    from public.gv_creators c left join public.gv_public_profiles p on p.id=c.id left join public.gv_votes v on v.creator_id=c.id
    group by c.id,c.name,c.editorial_status,p.id
  ) s),'[]'::jsonb)
 ) into result;
 return result;
end;
$$;
revoke all on function public.gv_admin_vote_analytics() from public,anon,authenticated;
grant execute on function public.gv_admin_vote_analytics() to authenticated;
commit;
