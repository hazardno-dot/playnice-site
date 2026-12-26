-- Applied corrective migration: avoid schema USAGE grant to authenticated.
create or replace function gv_internal.validate_guest_publication_selection() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 if new.active then
  new.selected_at=clock_timestamp();new.selected_by=auth.uid();
  if new.reviewed_until<=new.selected_at or new.reviewed_until>new.selected_at+interval '1 year' then raise exception 'Review expiry must be within one year' using errcode='23514';end if;
  if not exists(
  select 1 from public.gv_guest_article_versions v
  join public.gv_guest_articles a on a.id=v.article_id
  join public.gv_permission_history h on h.id=new.publication_event_id
  where v.id=new.version_id and v.article_id=new.article_id and v.language=new.language
   and v.editorial_status='ready' and new.active and new.reviewed_until>now()
   and h.creator_id=a.creator_id and h.asset_key='guest-version:'||v.id::text
   and h.right_type='article_publication' and h.status='granted' and h.effective_at<=now()
   and length(btrim(coalesce(h.evidence_reference,'')))>0
   and h.id=(select max(q.id) from public.gv_permission_history q where q.creator_id=a.creator_id and q.asset_key=h.asset_key and q.right_type=h.right_type)
   and ((v.kind='original' and new.translation_event_id is null)
    or (v.kind='translation' and exists(select 1 from public.gv_guest_article_versions s where s.id=v.source_version_id and s.editorial_status<>'withdrawn')
     and exists(select 1 from public.gv_permission_history t where t.id=new.translation_event_id and t.creator_id=a.creator_id and t.asset_key=h.asset_key and t.right_type='article_translation' and t.status='granted' and t.effective_at<=now() and length(btrim(coalesce(t.evidence_reference,'')))>0
     and t.id=(select max(q.id) from public.gv_permission_history q where q.creator_id=a.creator_id and q.asset_key=t.asset_key and q.right_type=t.right_type))))
  ) then raise exception 'Version, editorial readiness or pinned permission invalid' using errcode='23514';end if;
 end if;
 return new;
end;
$$;
