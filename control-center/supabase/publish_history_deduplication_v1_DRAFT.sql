-- REVIEW ONLY. Do not run until explicitly approved, with a verified external backup.
-- Expected snapshot audited 2026-12-03. Any drift aborts the entire transaction.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '60s';
LOCK TABLE public.publish_history IN ACCESS EXCLUSIVE MODE;

DO $$
DECLARE n bigint; k bigint; conflicts bigint;
BEGIN
  SELECT count(*),count(DISTINCT apply_pr_number) INTO n,k FROM public.publish_history;
  IF n <> 135 OR k <> 79 OR EXISTS (SELECT 1 FROM public.publish_history WHERE apply_pr_number IS NULL) THEN
    RAISE EXCEPTION 'Publish history snapshot changed; re-audit before migration';
  END IF;
  SELECT count(*) INTO conflicts FROM (
    SELECT apply_pr_number FROM public.publish_history GROUP BY apply_pr_number
    HAVING count(DISTINCT (to_jsonb(publish_history) - 'id' - 'created_at')) > 1
  ) x;
  IF conflicts <> 0 THEN RAISE EXCEPTION 'Conflicting archive content; migration aborted'; END IF;
  IF EXISTS (SELECT 1 FROM pg_constraint WHERE contype='f' AND confrelid='public.publish_history'::regclass) THEN
    RAISE EXCEPTION 'New foreign key dependency; re-audit before migration';
  END IF;
END $$;

-- Dedicated non-public backup, restricted to the migration owner.
CREATE SCHEMA cc_publish_history_backup_v1;
REVOKE ALL ON SCHEMA cc_publish_history_backup_v1 FROM PUBLIC, anon, authenticated, service_role;
CREATE TABLE cc_publish_history_backup_v1.original_rows AS SELECT * FROM public.publish_history;
ALTER TABLE cc_publish_history_backup_v1.original_rows ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE cc_publish_history_backup_v1.original_rows FROM PUBLIC, anon, authenticated, service_role;

DO $$
DECLARE removed bigint;
BEGIN
  IF (SELECT count(*) FROM cc_publish_history_backup_v1.original_rows) <> 135 THEN
    RAISE EXCEPTION 'Backup count mismatch';
  END IF;
  WITH ranked AS (
    SELECT id,row_number() OVER(PARTITION BY apply_pr_number ORDER BY created_at ASC,id ASC) rn
    FROM public.publish_history
  )
  DELETE FROM public.publish_history h USING ranked r WHERE h.id=r.id AND r.rn>1;
  GET DIAGNOSTICS removed = ROW_COUNT;
  IF removed <> 56 OR (SELECT count(*) FROM public.publish_history) <> 79 THEN
    RAISE EXCEPTION 'Unexpected cleanup result: %',removed;
  END IF;
END $$;

-- Global protection, including writers that do not use deterministic UUIDs.
CREATE UNIQUE INDEX publish_history_apply_pr_number_unique ON public.publish_history (apply_pr_number);
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM public.publish_history GROUP BY apply_pr_number HAVING count(*)>1) THEN
    RAISE EXCEPTION 'Duplicate PR identities remain';
  END IF;
  IF EXISTS (
    SELECT 1 FROM cc_publish_history_backup_v1.original_rows b
    WHERE NOT EXISTS (
      SELECT 1 FROM public.publish_history h
      WHERE h.apply_pr_number=b.apply_pr_number
        AND (to_jsonb(h)-'id'-'created_at')=(to_jsonb(b)-'id'-'created_at')
    )
  ) THEN RAISE EXCEPTION 'Business content not preserved'; END IF;
END $$;
COMMIT;
