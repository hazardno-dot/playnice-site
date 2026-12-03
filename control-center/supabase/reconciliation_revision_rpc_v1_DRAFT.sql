-- REVIEW ONLY: apply separately after isolated verification and approval.
BEGIN;

CREATE FUNCTION public.cc_close_note_revision(expected jsonb)
RETURNS SETOF public.note_drafts
LANGUAGE plpgsql SECURITY INVOKER SET search_path = ''
AS $$
DECLARE snapshot public.note_drafts%ROWTYPE;
BEGIN
  IF (SELECT auth.uid()) IS NULL OR NOT EXISTS (SELECT 1 FROM public.admin_users a WHERE a.user_id=(SELECT auth.uid())) THEN
    RAISE EXCEPTION 'Admin authorization required' USING ERRCODE='42501';
  END IF;
  IF jsonb_typeof(expected) IS DISTINCT FROM 'object' OR NOT (expected ?& ARRAY['note_key','payload','approved_payload','review_status','reviewed_at','reviewed_by','created_at','created_by','updated_at','baseline_snapshot','prepared_at','prepared_by','apply_branch','apply_pr_number','apply_created_at','apply_created_by']) THEN
    RAISE EXCEPTION 'Incomplete revision' USING ERRCODE='22023';
  END IF;
  snapshot := jsonb_populate_record(NULL::public.note_drafts, expected);
  IF snapshot.note_key IS NULL THEN RAISE EXCEPTION 'Missing identity' USING ERRCODE='22023'; END IF;
  RETURN QUERY
  DELETE FROM public.note_drafts AS d
  WHERE d.note_key=snapshot.note_key
    AND d.created_by=(SELECT auth.uid()) AND d.review_status='approved' AND d.approved_payload IS NOT NULL AND d.payload=d.approved_payload AND d.apply_pr_number>0 AND d.apply_branch IS NOT NULL
    AND d.payload IS NOT DISTINCT FROM snapshot.payload
    AND d.approved_payload IS NOT DISTINCT FROM snapshot.approved_payload
    AND d.review_status IS NOT DISTINCT FROM snapshot.review_status
    AND d.reviewed_at IS NOT DISTINCT FROM snapshot.reviewed_at
    AND d.reviewed_by IS NOT DISTINCT FROM snapshot.reviewed_by
    AND d.created_at IS NOT DISTINCT FROM snapshot.created_at
    AND d.created_by IS NOT DISTINCT FROM snapshot.created_by
    AND d.updated_at IS NOT DISTINCT FROM snapshot.updated_at
    AND d.baseline_snapshot IS NOT DISTINCT FROM snapshot.baseline_snapshot
    AND d.prepared_at IS NOT DISTINCT FROM snapshot.prepared_at
    AND d.prepared_by IS NOT DISTINCT FROM snapshot.prepared_by
    AND d.apply_branch IS NOT DISTINCT FROM snapshot.apply_branch
    AND d.apply_pr_number IS NOT DISTINCT FROM snapshot.apply_pr_number
    AND d.apply_created_at IS NOT DISTINCT FROM snapshot.apply_created_at
    AND d.apply_created_by IS NOT DISTINCT FROM snapshot.apply_created_by
  RETURNING d.*;
END;
$$;
REVOKE ALL ON FUNCTION public.cc_close_note_revision(jsonb) FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.cc_close_note_revision(jsonb) TO authenticated;

CREATE FUNCTION public.cc_close_product_revision(expected jsonb)
RETURNS SETOF public.product_drafts
LANGUAGE plpgsql SECURITY INVOKER SET search_path = ''
AS $$
DECLARE snapshot public.product_drafts%ROWTYPE;
BEGIN
  IF (SELECT auth.uid()) IS NULL OR NOT EXISTS (SELECT 1 FROM public.admin_users a WHERE a.user_id=(SELECT auth.uid())) THEN
    RAISE EXCEPTION 'Admin authorization required' USING ERRCODE='42501';
  END IF;
  IF jsonb_typeof(expected) IS DISTINCT FROM 'object' OR NOT (expected ?& ARRAY['id','product_slug','payload','created_by','created_at','updated_at','review_status','reviewed_at','reviewed_by','baseline_snapshot','approved_payload','prepared_at','prepared_by','apply_branch','apply_pr_number','apply_created_at','apply_created_by','preview_verified_at','preview_verified_by','published_at','published_by','published_commit_sha','published_pr_number']) THEN
    RAISE EXCEPTION 'Incomplete revision' USING ERRCODE='22023';
  END IF;
  snapshot := jsonb_populate_record(NULL::public.product_drafts, expected);
  IF snapshot.id IS NULL THEN RAISE EXCEPTION 'Missing identity' USING ERRCODE='22023'; END IF;
  RETURN QUERY
  DELETE FROM public.product_drafts AS d
  WHERE d.id=snapshot.id
    AND d.created_by=(SELECT auth.uid()) AND d.review_status='approved' AND d.approved_payload IS NOT NULL AND d.payload=d.approved_payload AND d.apply_pr_number>0 AND d.apply_branch IS NOT NULL
    AND d.product_slug IS NOT DISTINCT FROM snapshot.product_slug
    AND d.payload IS NOT DISTINCT FROM snapshot.payload
    AND d.created_by IS NOT DISTINCT FROM snapshot.created_by
    AND d.created_at IS NOT DISTINCT FROM snapshot.created_at
    AND d.updated_at IS NOT DISTINCT FROM snapshot.updated_at
    AND d.review_status IS NOT DISTINCT FROM snapshot.review_status
    AND d.reviewed_at IS NOT DISTINCT FROM snapshot.reviewed_at
    AND d.reviewed_by IS NOT DISTINCT FROM snapshot.reviewed_by
    AND d.baseline_snapshot IS NOT DISTINCT FROM snapshot.baseline_snapshot
    AND d.approved_payload IS NOT DISTINCT FROM snapshot.approved_payload
    AND d.prepared_at IS NOT DISTINCT FROM snapshot.prepared_at
    AND d.prepared_by IS NOT DISTINCT FROM snapshot.prepared_by
    AND d.apply_branch IS NOT DISTINCT FROM snapshot.apply_branch
    AND d.apply_pr_number IS NOT DISTINCT FROM snapshot.apply_pr_number
    AND d.apply_created_at IS NOT DISTINCT FROM snapshot.apply_created_at
    AND d.apply_created_by IS NOT DISTINCT FROM snapshot.apply_created_by
    AND d.preview_verified_at IS NOT DISTINCT FROM snapshot.preview_verified_at
    AND d.preview_verified_by IS NOT DISTINCT FROM snapshot.preview_verified_by
    AND d.published_at IS NOT DISTINCT FROM snapshot.published_at
    AND d.published_by IS NOT DISTINCT FROM snapshot.published_by
    AND d.published_commit_sha IS NOT DISTINCT FROM snapshot.published_commit_sha
    AND d.published_pr_number IS NOT DISTINCT FROM snapshot.published_pr_number
  RETURNING d.*;
END;
$$;
REVOKE ALL ON FUNCTION public.cc_close_product_revision(jsonb) FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.cc_close_product_revision(jsonb) TO authenticated;

CREATE FUNCTION public.cc_close_journal_revision(expected jsonb)
RETURNS SETOF public.journal_drafts
LANGUAGE plpgsql SECURITY INVOKER SET search_path = ''
AS $$
DECLARE snapshot public.journal_drafts%ROWTYPE;
BEGIN
  IF (SELECT auth.uid()) IS NULL OR NOT EXISTS (SELECT 1 FROM public.admin_users a WHERE a.user_id=(SELECT auth.uid())) THEN
    RAISE EXCEPTION 'Admin authorization required' USING ERRCODE='42501';
  END IF;
  IF jsonb_typeof(expected) IS DISTINCT FROM 'object' OR NOT (expected ?& ARRAY['id','article_id','payload','created_by','created_at','updated_at','review_status','reviewed_at','reviewed_by','approved_payload','baseline_snapshot','prepared_at','prepared_by','apply_branch','apply_pr_number','apply_created_at','apply_created_by']) THEN
    RAISE EXCEPTION 'Incomplete revision' USING ERRCODE='22023';
  END IF;
  snapshot := jsonb_populate_record(NULL::public.journal_drafts, expected);
  IF snapshot.id IS NULL THEN RAISE EXCEPTION 'Missing identity' USING ERRCODE='22023'; END IF;
  RETURN QUERY
  DELETE FROM public.journal_drafts AS d
  WHERE d.id=snapshot.id
    AND d.created_by=(SELECT auth.uid()) AND d.review_status='approved' AND d.approved_payload IS NOT NULL AND d.payload=d.approved_payload AND d.apply_pr_number>0 AND d.apply_branch IS NOT NULL
    AND d.article_id IS NOT DISTINCT FROM snapshot.article_id
    AND d.payload IS NOT DISTINCT FROM snapshot.payload
    AND d.created_by IS NOT DISTINCT FROM snapshot.created_by
    AND d.created_at IS NOT DISTINCT FROM snapshot.created_at
    AND d.updated_at IS NOT DISTINCT FROM snapshot.updated_at
    AND d.review_status IS NOT DISTINCT FROM snapshot.review_status
    AND d.reviewed_at IS NOT DISTINCT FROM snapshot.reviewed_at
    AND d.reviewed_by IS NOT DISTINCT FROM snapshot.reviewed_by
    AND d.approved_payload IS NOT DISTINCT FROM snapshot.approved_payload
    AND d.baseline_snapshot IS NOT DISTINCT FROM snapshot.baseline_snapshot
    AND d.prepared_at IS NOT DISTINCT FROM snapshot.prepared_at
    AND d.prepared_by IS NOT DISTINCT FROM snapshot.prepared_by
    AND d.apply_branch IS NOT DISTINCT FROM snapshot.apply_branch
    AND d.apply_pr_number IS NOT DISTINCT FROM snapshot.apply_pr_number
    AND d.apply_created_at IS NOT DISTINCT FROM snapshot.apply_created_at
    AND d.apply_created_by IS NOT DISTINCT FROM snapshot.apply_created_by
  RETURNING d.*;
END;
$$;
REVOKE ALL ON FUNCTION public.cc_close_journal_revision(jsonb) FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.cc_close_journal_revision(jsonb) TO authenticated;

CREATE FUNCTION public.cc_publish_social_revision(expected jsonb, verified_published_at timestamptz)
RETURNS SETOF public.social_events
LANGUAGE plpgsql SECURITY INVOKER SET search_path = ''
AS $$
DECLARE snapshot public.social_events%ROWTYPE;
BEGIN
  IF (SELECT auth.uid()) IS NULL OR NOT EXISTS (SELECT 1 FROM public.admin_users a WHERE a.user_id=(SELECT auth.uid())) THEN
    RAISE EXCEPTION 'Admin authorization required' USING ERRCODE='42501';
  END IF;
  IF jsonb_typeof(expected) IS DISTINCT FROM 'object' OR NOT (expected ?& ARRAY['id','source_id','status','channels','updated_at','published_at','scheduled_for','approved_at','approved_content','draft_content','payload','media','execution_token','execution_lease_until']) THEN
    RAISE EXCEPTION 'Incomplete revision' USING ERRCODE='22023';
  END IF;
  snapshot := jsonb_populate_record(NULL::public.social_events, expected);
  IF snapshot.id IS NULL THEN RAISE EXCEPTION 'Missing identity' USING ERRCODE='22023'; END IF;
  RETURN QUERY
  UPDATE public.social_events AS d SET status='published',published_at=verified_published_at,scheduled_for=NULL
  WHERE d.id=snapshot.id
    AND d.status IN ('draft','ready','scheduled','cancelled') AND d.published_at IS NULL AND d.execution_token IS NULL AND d.execution_lease_until IS NULL AND verified_published_at IS NOT NULL
    AND d.source_id IS NOT DISTINCT FROM snapshot.source_id
    AND d.status IS NOT DISTINCT FROM snapshot.status
    AND d.channels IS NOT DISTINCT FROM snapshot.channels
    AND d.updated_at IS NOT DISTINCT FROM snapshot.updated_at
    AND d.published_at IS NOT DISTINCT FROM snapshot.published_at
    AND d.scheduled_for IS NOT DISTINCT FROM snapshot.scheduled_for
    AND d.approved_at IS NOT DISTINCT FROM snapshot.approved_at
    AND d.approved_content IS NOT DISTINCT FROM snapshot.approved_content
    AND d.draft_content IS NOT DISTINCT FROM snapshot.draft_content
    AND d.payload IS NOT DISTINCT FROM snapshot.payload
    AND d.media IS NOT DISTINCT FROM snapshot.media
    AND d.execution_token IS NOT DISTINCT FROM snapshot.execution_token
    AND d.execution_lease_until IS NOT DISTINCT FROM snapshot.execution_lease_until
  RETURNING d.*;
END;
$$;
REVOKE ALL ON FUNCTION public.cc_publish_social_revision(jsonb,timestamptz) FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.cc_publish_social_revision(jsonb,timestamptz) TO authenticated;
COMMIT;
