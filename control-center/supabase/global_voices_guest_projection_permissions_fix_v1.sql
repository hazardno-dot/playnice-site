-- Evaluate the same exact-version rights predicate inside the owner-context, server-only view.
begin;
create or replace view public.gv_public_guest_articles with (security_barrier=true) as
select a.slug,a.creator_id,c.name as author_name,v.language,v.kind,v.title,v.summary,v.body_text,v.translator_credit,v.source_language,p.selected_at
from public.gv_guest_publications p
join public.gv_guest_articles a on a.id=p.article_id
join public.gv_guest_article_versions v on v.id=p.version_id
join public.gv_public_profiles c on c.id=a.creator_id
where exists(select 1 from public.gv_launch_control l where l.singleton and l.master_enabled and l.portraits_enabled and l.guest_enabled)
and exists(
  select 1 from public.gv_guest_article_versions v
  join public.gv_guest_articles a on a.id=v.article_id
  join public.gv_permission_history h on h.id=p.publication_event_id
  where v.id=p.version_id and v.article_id=p.article_id and v.language=p.language
   and v.editorial_status='ready' and p.active and p.reviewed_until>now()
   and h.creator_id=a.creator_id and h.asset_key='guest-version:'||v.id::text
   and h.right_type='article_publication' and h.status='granted' and h.effective_at<=now()
   and length(btrim(coalesce(h.evidence_reference,'')))>0
   and h.id=(select max(q.id) from public.gv_permission_history q where q.creator_id=a.creator_id and q.asset_key=h.asset_key and q.right_type=h.right_type)
   and ((v.kind='original' and p.translation_event_id is null)
    or (v.kind='translation' and exists(select 1 from public.gv_guest_article_versions s where s.id=v.source_version_id and s.editorial_status<>'withdrawn')
     and exists(select 1 from public.gv_permission_history t where t.id=p.translation_event_id and t.creator_id=a.creator_id and t.asset_key=h.asset_key and t.right_type='article_translation' and t.status='granted' and t.effective_at<=now() and length(btrim(coalesce(t.evidence_reference,'')))>0
     and t.id=(select max(q.id) from public.gv_permission_history q where q.creator_id=a.creator_id and q.asset_key=t.asset_key and q.right_type=t.right_type))))
);
revoke execute on function gv_internal.guest_publication_valid(public.gv_guest_publications) from service_role;
revoke usage on schema gv_internal from service_role;
commit;
