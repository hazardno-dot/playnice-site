-- Share Your Art: explicit publication selections, pinned rights events, fail-closed read projection.
-- The launch singleton remains false; no public access is enabled by this migration.
begin;
create table public.gv_guest_launch (
 singleton boolean primary key default true check(singleton),
 enabled boolean not null default false
);
insert into public.gv_guest_launch(singleton,enabled) values(true,false);
alter table public.gv_guest_launch enable row level security;
revoke all on public.gv_guest_launch from public,anon,authenticated;
grant select on public.gv_guest_launch to authenticated;
create policy gv_guest_launch_admin_read on public.gv_guest_launch for select to authenticated using(exists(select 1 from public.admin_users where user_id=(select auth.uid())));

create table public.gv_guest_publications (
 article_id uuid not null references public.gv_guest_articles(id) on delete restrict,
 language text not null,
 version_id uuid not null references public.gv_guest_article_versions(id) on delete restrict,
 publication_event_id bigint not null references public.gv_permission_history(id) on delete restrict,
 translation_event_id bigint references public.gv_permission_history(id) on delete restrict,
 reviewed_until timestamptz not null,
 selected_at timestamptz not null default now(),
 selected_by uuid not null default auth.uid(),
 active boolean not null default true,
 primary key(article_id,language),
 check(reviewed_until>selected_at)
);
alter table public.gv_guest_publications enable row level security;
revoke all on public.gv_guest_publications from public,anon,authenticated;
grant select on public.gv_guest_publications to authenticated;
grant insert(article_id,language,version_id,publication_event_id,translation_event_id,reviewed_until,active),update(version_id,publication_event_id,translation_event_id,reviewed_until,active) on public.gv_guest_publications to authenticated;
create policy gv_guest_pub_admin_read on public.gv_guest_publications for select to authenticated using(exists(select 1 from public.admin_users where user_id=(select auth.uid())));
create policy gv_guest_pub_admin_insert on public.gv_guest_publications for insert to authenticated with check(exists(select 1 from public.admin_users where user_id=(select auth.uid())) and selected_by=(select auth.uid()));
create policy gv_guest_pub_admin_update on public.gv_guest_publications for update to authenticated using(exists(select 1 from public.admin_users where user_id=(select auth.uid()))) with check(exists(select 1 from public.admin_users where user_id=(select auth.uid())));

-- Same predicate is used at selection and on every public read. New permission events
-- invalidate the pinned review, even if the new event is another grant.
create function gv_internal.guest_publication_valid(p public.gv_guest_publications)
returns boolean language sql stable security invoker set search_path='' as $$
 select exists(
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
$$;
revoke all on function gv_internal.guest_publication_valid(public.gv_guest_publications) from public,anon,authenticated;
grant execute on function gv_internal.guest_publication_valid(public.gv_guest_publications) to authenticated;
create function gv_internal.validate_guest_publication_selection() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 if new.active then
  new.selected_at=clock_timestamp();new.selected_by=auth.uid();
  if new.reviewed_until<=new.selected_at or new.reviewed_until>new.selected_at+interval '1 year' then raise exception 'Review expiry must be within one year' using errcode='23514';end if;
  if not gv_internal.guest_publication_valid(new) then raise exception 'Version, editorial readiness or pinned permission invalid' using errcode='23514';end if;
 end if;
 return new;
end;
$$;
revoke all on function gv_internal.validate_guest_publication_selection() from public,anon,authenticated;
create trigger gv_guest_pub_selection before insert or update on public.gv_guest_publications for each row execute function gv_internal.validate_guest_publication_selection();

-- Deliberate owner-context view: narrowly whitelisted projection, no private evidence,
-- no grant of access yet. The owner can see private tables solely through the static predicate.
create view public.gv_public_guest_articles with (security_barrier=true) as
 select a.slug,a.creator_id,c.name as author_name,v.language,v.kind,v.title,v.summary,v.body_text,v.translator_credit,v.source_language,p.selected_at
 from public.gv_guest_publications p
 join public.gv_guest_articles a on a.id=p.article_id
 join public.gv_guest_article_versions v on v.id=p.version_id
 join public.gv_public_profiles c on c.id=a.creator_id
 where exists(select 1 from public.gv_guest_launch l where l.singleton and l.enabled)
 and gv_internal.guest_publication_valid(p);
revoke all on public.gv_public_guest_articles from public,anon,authenticated;
commit;
