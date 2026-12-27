-- Share Your Art: exact-version rights checks. No publication or public grants.
begin;
create function public.gv_admin_guest_rights(p_version_id uuid)
returns jsonb language plpgsql stable security invoker set search_path='' as $$
declare v record; required_types text[]; k text; e record; checks jsonb:='[]'::jsonb; ok boolean:=true; state text; source_ok boolean:=true;
begin
 if not exists(select 1 from public.admin_users where user_id=(select auth.uid())) then
  raise exception 'Administrator required' using errcode='42501';
 end if;
 select x.*,a.creator_id into v from public.gv_guest_article_versions x join public.gv_guest_articles a on a.id=x.article_id where x.id=p_version_id;
 if not found then raise exception 'Unknown article version' using errcode='22023';end if;
 required_types:=case when v.kind='translation' then array['article_publication','article_translation'] else array['article_publication'] end;
 if v.kind='translation' then
  select exists(select 1 from public.gv_guest_article_versions s where s.id=v.source_version_id and s.editorial_status<>'withdrawn') into source_ok;
 end if;
 foreach k in array required_types loop
  select h.id,h.status,h.scope,h.effective_at,h.evidence_reference into e
   from public.gv_permission_history h where h.creator_id=v.creator_id and h.asset_key='guest-version:'||v.id::text and h.right_type=k order by h.id desc limit 1;
  if not found then state:='missing';
  elsif e.effective_at>now() then state:='not_effective';
  elsif e.status='granted' and length(btrim(coalesce(e.evidence_reference,'')))=0 then state:='missing_evidence';
  else state:=e.status;end if;
  if state<>'granted' then ok:=false;end if;
  checks:=checks||jsonb_build_array(jsonb_build_object('right_type',k,'status',state,'event_id',e.id,'scope',e.scope,'effective_at',e.effective_at));
 end loop;
 return jsonb_build_object('version_id',v.id,'rights_recorded',ok,'source_not_withdrawn',source_ok,'editorial_ready',v.editorial_status='ready','checks',checks,'manual_scope_review_required',true);
end;
$$;
revoke all on function public.gv_admin_guest_rights(uuid) from public,anon,authenticated;
grant execute on function public.gv_admin_guest_rights(uuid) to authenticated;
-- Reserved keys must reference a real version belonging to the selected author.
create function gv_internal.validate_guest_permission() returns trigger language plpgsql security invoker set search_path='' as $$
declare v record;
begin
 if left(new.asset_key,14)<>'guest-version:' then return new;end if;
 if new.asset_key !~ '^guest-version:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then raise exception 'Invalid guest version key' using errcode='23514';end if;
 select x.kind,a.creator_id into v from public.gv_guest_article_versions x join public.gv_guest_articles a on a.id=x.article_id where x.id=substring(new.asset_key from 15)::uuid;
 if not found or v.creator_id<>new.creator_id then raise exception 'Guest version does not belong to this creator' using errcode='23514';end if;
 if new.right_type not in ('article_publication','article_translation') or (v.kind='original' and new.right_type='article_translation') then raise exception 'Invalid right type for guest version' using errcode='23514';end if;
 if new.effective_at>now() then raise exception 'Future guest permission event not supported' using errcode='23514';end if;
 return new;
end;
$$;
revoke all on function gv_internal.validate_guest_permission() from public,anon,authenticated;
create trigger gv_validate_guest_permission before insert on public.gv_permission_history for each row execute function gv_internal.validate_guest_permission();
commit;
