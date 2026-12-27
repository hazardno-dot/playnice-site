-- One authoritative launch flag for guest articles. Retain legacy table locked/off for migration history.
begin;
create or replace view public.gv_public_guest_articles with (security_barrier=true) as
 select a.slug,a.creator_id,c.name as author_name,v.language,v.kind,v.title,v.summary,v.body_text,v.translator_credit,v.source_language,p.selected_at
 from public.gv_guest_publications p
 join public.gv_guest_articles a on a.id=p.article_id
 join public.gv_guest_article_versions v on v.id=p.version_id
 join public.gv_public_profiles c on c.id=a.creator_id
 where exists(select 1 from public.gv_launch_control l where l.singleton and l.master_enabled and l.portraits_enabled and l.guest_enabled)
 and gv_internal.guest_publication_valid(p);
revoke all on public.gv_public_guest_articles from public,anon,authenticated,service_role;
grant select on public.gv_public_guest_articles to service_role;
grant usage on schema gv_internal to service_role;
grant execute on function gv_internal.guest_publication_valid(public.gv_guest_publications) to service_role;
-- No client access to obsolete flag; no data destruction.
revoke all on public.gv_guest_launch from public,anon,authenticated,service_role;
commit;
