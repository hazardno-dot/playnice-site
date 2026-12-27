-- DRAFT: independent editorial links to original public creator content.
-- Product slugs are selected from the canonical storefront catalog in CC.
-- No copied reviews, thumbnails, embeds, endorsements or private notes.
begin;
create table public.gv_fragrance_connections (
 id uuid primary key default gen_random_uuid(),
 creator_id text not null references public.gv_creators(id) on delete restrict,
 product_slug text not null check(char_length(product_slug)<=160 and product_slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
 title text not null check(char_length(btrim(title)) between 1 and 180),
 source_url text not null check(char_length(source_url)<=700 and source_url ~ '^https://[^[:space:]]+$'),
 platform text not null check(platform in ('youtube','instagram','tiktok','website','other')),
 content_type text not null default 'review' check(content_type in ('review','mention','comparison','interview','article')),
 content_language text not null default 'en' check(char_length(content_language) between 2 and 12),
 status text not null default 'draft' check(status in ('draft','published','hidden')),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 unique(creator_id,product_slug,source_url)
);
create index gv_connections_product_idx on public.gv_fragrance_connections(product_slug,status);
create index gv_connections_creator_idx on public.gv_fragrance_connections(creator_id,status);
alter table public.gv_fragrance_connections enable row level security;
revoke all on public.gv_fragrance_connections from public,anon,authenticated;
-- Every field is editorial/public metadata; private annotations belong elsewhere.
grant select(id,creator_id,product_slug,title,source_url,platform,content_type,content_language,status) on public.gv_fragrance_connections to anon;
grant select on public.gv_fragrance_connections to authenticated;
grant insert(creator_id,product_slug,title,source_url,platform,content_type,content_language,status) on public.gv_fragrance_connections to authenticated;
grant update(product_slug,title,source_url,platform,content_type,content_language,status) on public.gv_fragrance_connections to authenticated;
create policy gv_connections_public_read on public.gv_fragrance_connections for select to anon,authenticated
 using(status='published' and exists(select 1 from public.gv_public_profiles p where p.id=creator_id));
create policy gv_connections_admin_read on public.gv_fragrance_connections for select to authenticated
 using(exists(select 1 from public.admin_users where user_id=(select auth.uid())));
create policy gv_connections_admin_insert on public.gv_fragrance_connections for insert to authenticated
 with check(exists(select 1 from public.admin_users where user_id=(select auth.uid())));
create policy gv_connections_admin_update on public.gv_fragrance_connections for update to authenticated
 using(exists(select 1 from public.admin_users where user_id=(select auth.uid())))
 with check(exists(select 1 from public.admin_users where user_id=(select auth.uid())));
create function gv_internal.touch_connection() returns trigger language plpgsql security invoker set search_path='' as $$
begin new.updated_at=clock_timestamp();return new;end;
$$;
revoke all on function gv_internal.touch_connection() from public,anon,authenticated;
create trigger gv_connection_touch before update on public.gv_fragrance_connections for each row execute function gv_internal.touch_connection();
commit;
