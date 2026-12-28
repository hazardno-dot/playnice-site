-- Applied in Supabase migration history: 20261228160605 global_voices_connection_delete. Do not reapply to production.
grant delete on public.gv_fragrance_connections to authenticated;
create policy gv_connections_admin_delete on public.gv_fragrance_connections for delete to authenticated using (exists(select 1 from public.admin_users a where a.user_id=(select auth.uid())));
