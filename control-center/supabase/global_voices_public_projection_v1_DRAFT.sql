-- Public projection only. No creator is published by this migration.
begin;
create schema if not exists gv_internal;
revoke all on schema gv_internal from public, anon, authenticated;
create table public.gv_public_profiles (
  id text primary key references public.gv_creators(id) on delete cascade,
  name text not null,
  profile jsonb not null check (jsonb_typeof(profile) = 'object')
);
alter table public.gv_public_profiles enable row level security;
revoke all on public.gv_public_profiles from public, anon, authenticated;
grant select on public.gv_public_profiles to anon, authenticated;
create policy gv_public_profiles_read on public.gv_public_profiles for select to anon, authenticated using (true);
-- The trigger is not an exposed RPC. Only the explicit public fields are copied.
create function gv_internal.sync_public_profile() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.editorial_status <> 'published' then
    delete from public.gv_public_profiles where id = new.id;
  else
    insert into public.gv_public_profiles(id,name,profile) values (
      new.id,new.name,jsonb_build_object(
        'initials',new.editorial_payload->>'initials',
        'focus',jsonb_build_object('en',new.editorial_payload#>>'{focus,en}','sr',new.editorial_payload#>>'{focus,sr}'),
        'bio',jsonb_build_object('en',new.editorial_payload#>>'{bio,en}','sr',new.editorial_payload#>>'{bio,sr}'),
        'url',new.editorial_payload->>'url',
        'channels',coalesce((select jsonb_agg(jsonb_build_object('label',x->>'label','url',x->>'url')) from jsonb_array_elements(case when jsonb_typeof(new.editorial_payload->'channels')='array' then new.editorial_payload->'channels' else '[]'::jsonb end) x where x->>'url' ~ '^https://'), '[]'::jsonb),
        'sources',coalesce((select jsonb_agg(jsonb_build_object('label',x->>'label','url',x->>'url')) from jsonb_array_elements(case when jsonb_typeof(new.editorial_payload->'sources')='array' then new.editorial_payload->'sources' else '[]'::jsonb end) x where x->>'url' ~ '^https://'), '[]'::jsonb)
      )
    ) on conflict(id) do update set name=excluded.name,profile=excluded.profile;
  end if;
  return new;
end;
$$;
revoke all on function gv_internal.sync_public_profile() from public, anon, authenticated;
create trigger gv_sync_public_profile after insert or update on public.gv_creators for each row execute function gv_internal.sync_public_profile();
-- Fail closed: existing published rows (if any) require explicit review and re-save.
commit;
