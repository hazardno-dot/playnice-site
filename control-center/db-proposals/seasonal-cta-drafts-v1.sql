-- Proposal: apply only after review, before CC Preview workflow QA.
begin;
create table public.seasonal_cta_drafts (
  draft_key text primary key check (draft_key = 'seasonal-cta'),
  payload jsonb not null,
  review_status text not null default 'draft' check (review_status in ('draft','ready','approved')),
  approved_payload jsonb, reviewed_at timestamptz, reviewed_by uuid,
  created_by uuid not null, created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  baseline_snapshot jsonb, prepared_at timestamptz, prepared_by uuid,
  apply_branch text, apply_pr_number bigint, apply_created_at timestamptz, apply_created_by uuid,
  preview_verified_at timestamptz, preview_verified_by uuid, verified_head_sha text,
  merged_at timestamptz, merged_by uuid, merged_commit_sha text
);
alter table public.seasonal_cta_drafts enable row level security;
revoke all on public.seasonal_cta_drafts from public, anon, authenticated;
grant select, insert, update, delete on public.seasonal_cta_drafts to authenticated;
create policy seasonal_cta_admin_own on public.seasonal_cta_drafts for all to authenticated
using (created_by = (select auth.uid()) and exists (select 1 from public.admin_users au where au.user_id = (select auth.uid())))
with check (created_by = (select auth.uid()) and exists (select 1 from public.admin_users au where au.user_id = (select auth.uid())));
commit;
