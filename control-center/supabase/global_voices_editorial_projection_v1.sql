-- Editorial projection v1: already applied to playnice-control-center by a guarded direct SQL transaction.
-- Verified 2026-12-27: deployed function body exactly matches this file; SECURITY DEFINER,
-- empty search_path, EXECUTE revoked from PUBLIC, anon and authenticated.
-- This is a canonical schema record, not a pending production migration. Do not replay on the live project.
-- Direct SQL execution did not create a Supabase migration-history entry. See GLOBAL_VOICES_EDITORIAL_PROJECTION_V1.md.
begin;
create or replace function gv_internal.sync_public_profile() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.editorial_status <> 'published' then
    delete from public.gv_public_profiles where id = new.id;
  else
    insert into public.gv_public_profiles(id,name,profile) values (
      new.id,new.name,jsonb_build_object(
        'initials',new.editorial_payload->>'initials',
        'focus',jsonb_build_object('en',new.editorial_payload#>>'{focus,en}','sr',new.editorial_payload#>>'{focus,sr}'),
        'editorialTitle',jsonb_build_object('en',new.editorial_payload#>>'{editorialTitle,en}','sr',new.editorial_payload#>>'{editorialTitle,sr}'),
        'openingThought',jsonb_build_object('en',new.editorial_payload#>>'{openingThought,en}','sr',new.editorial_payload#>>'{openingThought,sr}'),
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
commit;
