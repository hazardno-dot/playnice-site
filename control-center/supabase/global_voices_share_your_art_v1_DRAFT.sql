-- Share Your Art v1: private editorial workspace, immutable content versions.
-- Deliberately no public grants, public projection or publish state in this migration.
-- Every permission must target an exact version: asset_key = 'guest-version:' || version.id.
-- Original: article_publication grant. Translation: article_publication AND article_translation
-- grants for that translated version. Review scope, source authorization and expiry at publication.
begin;
create table public.gv_guest_articles (
 id uuid primary key default gen_random_uuid(),
 creator_id text not null references public.gv_creators(id) on delete restrict,
 slug text not null unique check(char_length(slug)<=140 and slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
 created_at timestamptz not null default now(),
 created_by uuid not null default auth.uid()
);
create index gv_guest_articles_creator_idx on public.gv_guest_articles(creator_id);
create table public.gv_guest_article_versions (
 id uuid primary key default gen_random_uuid(),
 article_id uuid not null references public.gv_guest_articles(id) on delete restrict,
 kind text not null check(kind in ('original','translation')),
 language text not null check(char_length(language)<=20 and language ~ '^[a-z]{2,3}(-[a-z0-9]{2,8})*$'),
 source_version_id uuid,
 source_language text,
 source_kind text generated always as ('original'::text) stored,
 title text not null check(char_length(btrim(title)) between 1 and 200),
 summary text not null default '' check(char_length(summary)<=600),
 body_text text not null check(char_length(btrim(body_text)) between 1 and 60000),
 translator_credit text not null default '' check(char_length(translator_credit)<=180),
 editorial_status text not null default 'draft' check(editorial_status in ('draft','under_review','ready','withdrawn')),
 created_at timestamptz not null default now(),
 created_by uuid not null default auth.uid(),
 updated_at timestamptz not null default now(),
 updated_by uuid not null default auth.uid(),
 unique(id,article_id,kind,language),
 constraint gv_guest_version_source check(
 (kind='original' and source_version_id is null and source_language is null and translator_credit='')
 or (kind='translation' and source_version_id is not null and source_language is not null and source_language<>language and char_length(btrim(translator_credit))>0)),
 constraint gv_guest_version_source_fk foreign key(source_version_id,article_id,source_kind,source_language)
 references public.gv_guest_article_versions(id,article_id,kind,language) on delete restrict
);
create index gv_guest_versions_article_idx on public.gv_guest_article_versions(article_id,created_at desc,id);
create index gv_guest_versions_source_idx on public.gv_guest_article_versions(source_version_id) where source_version_id is not null;
alter table public.gv_guest_articles enable row level security;
alter table public.gv_guest_article_versions enable row level security;
revoke all on public.gv_guest_articles,public.gv_guest_article_versions from public,anon,authenticated;
grant select on public.gv_guest_articles,public.gv_guest_article_versions to authenticated;
grant insert(creator_id,slug) on public.gv_guest_articles to authenticated;
grant insert(article_id,kind,language,source_version_id,source_language,title,summary,body_text,translator_credit) on public.gv_guest_article_versions to authenticated;
grant update(editorial_status) on public.gv_guest_article_versions to authenticated;
create policy gv_guest_articles_admin_read on public.gv_guest_articles for select to authenticated using(exists(select 1 from public.admin_users where user_id=(select auth.uid())));
create policy gv_guest_articles_admin_insert on public.gv_guest_articles for insert to authenticated with check(exists(select 1 from public.admin_users where user_id=(select auth.uid())) and created_by=(select auth.uid()));
create policy gv_guest_versions_admin_read on public.gv_guest_article_versions for select to authenticated using(exists(select 1 from public.admin_users where user_id=(select auth.uid())));
create policy gv_guest_versions_admin_insert on public.gv_guest_article_versions for insert to authenticated with check(exists(select 1 from public.admin_users where user_id=(select auth.uid())) and created_by=(select auth.uid()) and updated_by=(select auth.uid()));
create policy gv_guest_versions_admin_update on public.gv_guest_article_versions for update to authenticated using(exists(select 1 from public.admin_users where user_id=(select auth.uid()))) with check(exists(select 1 from public.admin_users where user_id=(select auth.uid())));
create function gv_internal.stamp_guest_version_status() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 new.updated_at=clock_timestamp();
 new.updated_by=auth.uid();
 return new;
end;
$$;
revoke all on function gv_internal.stamp_guest_version_status() from public,anon,authenticated;
create trigger gv_guest_version_stamp before update on public.gv_guest_article_versions for each row execute function gv_internal.stamp_guest_version_status();
commit;
