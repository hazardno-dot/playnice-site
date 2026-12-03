CREATE ROLE anon NOLOGIN;
CREATE ROLE authenticated NOLOGIN;
CREATE ROLE service_role NOLOGIN;
CREATE TABLE public.publish_history (
id uuid PRIMARY KEY,product_slug text,payload jsonb,approved_payload jsonb,baseline_snapshot jsonb,apply_branch text,apply_pr_number integer,preview_verified_at timestamptz,published_at timestamptz,published_commit_sha text,published_by uuid,created_at timestamptz
);
INSERT INTO public.publish_history
SELECT ('00000000-0000-4000-8000-'||lpad(i::text,12,'0'))::uuid,
'fixture-'||pr,jsonb_build_object('name','Fixture '||pr,'text','Čaj & +'),jsonb_build_object('name','Fixture '||pr),NULL,'cc-fixture-'||pr,pr,NULL,'2026-12-03T12:00:00Z',repeat('a',40),'00000000-0000-4000-8000-000000000999'::uuid,'2026-12-03T12:00:00Z'::timestamptz+i*interval '1 second'
FROM generate_series(1,135) i CROSS JOIN LATERAL (SELECT CASE WHEN i<=79 THEN i ELSE i-79 END AS pr) x;
