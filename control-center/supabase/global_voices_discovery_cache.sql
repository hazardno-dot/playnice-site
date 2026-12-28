-- Applied in Supabase migration history: 20261227233027 global_voices_discovery_cache. Do not reapply to production.
-- Existing pg_cron required. Per-admin cache, independent of editorial records.
begin;
create table public.gv_discovery_cache_pages (
 user_id uuid not null default auth.uid(),
 creator_id text not null check (creator_id in ('daniel-rene','eau-derica','visionary-fragrances','noel-deyzel','hamza-saab','ag-fragrances','the-tanya-sway','gents-scents','curlyfragrance')),
 cursor_key text not null check (length(cursor_key)<=512),
 payload jsonb not null check (jsonb_typeof(payload)='object' and octet_length(payload::text)<=2000000),
 fetched_at timestamptz not null default clock_timestamp(),
 primary key(user_id,creator_id,cursor_key)
);
create index gv_discovery_cache_expiry on public.gv_discovery_cache_pages(fetched_at);
alter table public.gv_discovery_cache_pages enable row level security;
revoke all on public.gv_discovery_cache_pages from public,anon,authenticated;
grant select,delete on public.gv_discovery_cache_pages to authenticated;
grant insert(creator_id,cursor_key,payload) on public.gv_discovery_cache_pages to authenticated;
create policy gv_cache_read on public.gv_discovery_cache_pages for select to authenticated using (user_id=(select auth.uid()) and fetched_at>now()-interval '21 days' and exists(select 1 from public.admin_users a where a.user_id=(select auth.uid())));
create policy gv_cache_insert on public.gv_discovery_cache_pages for insert to authenticated with check (user_id=(select auth.uid()) and exists(select 1 from public.admin_users a where a.user_id=(select auth.uid())));
create policy gv_cache_delete on public.gv_discovery_cache_pages for delete to authenticated using (user_id=(select auth.uid()) and exists(select 1 from public.admin_users a where a.user_id=(select auth.uid())));
select cron.schedule('gv-discovery-cache-expiry','17 * * * *',$$delete from public.gv_discovery_cache_pages where fetched_at <= now()-interval '21 days'$$);
commit;
