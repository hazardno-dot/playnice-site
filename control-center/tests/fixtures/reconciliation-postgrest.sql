CREATE ROLE fixture_client NOLOGIN;
CREATE TABLE product_drafts (
id uuid PRIMARY KEY, product_slug text, payload jsonb, created_by uuid, created_at timestamptz, updated_at timestamptz, review_status text, reviewed_at timestamptz, reviewed_by uuid, baseline_snapshot jsonb, approved_payload jsonb, prepared_at timestamptz, prepared_by uuid, apply_branch text, apply_pr_number integer, apply_created_at timestamptz, apply_created_by uuid, preview_verified_at timestamptz, preview_verified_by uuid, published_at timestamptz, published_by uuid, published_commit_sha text, published_pr_number integer
);
CREATE TABLE journal_drafts (id uuid PRIMARY KEY,article_id integer,payload jsonb,created_by uuid,created_at timestamptz,updated_at timestamptz,review_status text,reviewed_at timestamptz,reviewed_by uuid,approved_payload jsonb,baseline_snapshot jsonb,prepared_at timestamptz,prepared_by uuid,apply_branch text,apply_pr_number integer,apply_created_at timestamptz,apply_created_by uuid);
CREATE TABLE note_drafts (note_key text PRIMARY KEY,payload jsonb,approved_payload jsonb,review_status text,reviewed_at timestamptz,reviewed_by uuid,created_at timestamptz,created_by uuid,updated_at timestamptz,baseline_snapshot jsonb,prepared_at timestamptz,prepared_by uuid,apply_branch text,apply_pr_number integer,apply_created_at timestamptz,apply_created_by uuid);
CREATE TABLE social_events (id uuid PRIMARY KEY,source_id text,status text,channels text[],updated_at timestamptz,published_at timestamptz,scheduled_for timestamptz,approved_at timestamptz,approved_content jsonb,draft_content jsonb,payload jsonb,media jsonb,execution_token uuid,execution_lease_until timestamptz);
GRANT USAGE ON SCHEMA public TO fixture_client;
GRANT SELECT,INSERT,UPDATE,DELETE ON ALL TABLES IN SCHEMA public TO fixture_client;

CREATE ROLE authenticated NOLOGIN;
CREATE ROLE anon NOLOGIN;
CREATE ROLE service_role NOLOGIN;
CREATE SCHEMA auth;
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT NULLIF(current_setting('request.jwt.claims',true)::jsonb->>'sub','')::uuid $$;
CREATE TABLE public.admin_users(user_id uuid PRIMARY KEY);
INSERT INTO public.admin_users VALUES ('00000000-0000-4000-8000-000000000099');
GRANT USAGE ON SCHEMA auth,public TO authenticated,anon;
GRANT SELECT ON public.admin_users TO authenticated;
GRANT SELECT,INSERT,UPDATE,DELETE ON public.product_drafts,public.note_drafts,public.journal_drafts,public.social_events TO authenticated;
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
CREATE POLICY self_read ON public.admin_users FOR SELECT TO authenticated USING(user_id=auth.uid());
ALTER TABLE public.note_drafts ENABLE ROW LEVEL SECURITY;
CREATE POLICY admin_access ON public.note_drafts FOR ALL TO authenticated USING (created_by=auth.uid() AND EXISTS(SELECT 1 FROM public.admin_users WHERE user_id=auth.uid())) WITH CHECK (created_by=auth.uid() AND EXISTS(SELECT 1 FROM public.admin_users WHERE user_id=auth.uid()));
CREATE POLICY fixture_seed ON public.note_drafts FOR ALL TO fixture_client USING(true) WITH CHECK(true);
ALTER TABLE public.product_drafts ENABLE ROW LEVEL SECURITY;
CREATE POLICY admin_access ON public.product_drafts FOR ALL TO authenticated USING (created_by=auth.uid() AND EXISTS(SELECT 1 FROM public.admin_users WHERE user_id=auth.uid())) WITH CHECK (created_by=auth.uid() AND EXISTS(SELECT 1 FROM public.admin_users WHERE user_id=auth.uid()));
CREATE POLICY fixture_seed ON public.product_drafts FOR ALL TO fixture_client USING(true) WITH CHECK(true);
ALTER TABLE public.journal_drafts ENABLE ROW LEVEL SECURITY;
CREATE POLICY admin_access ON public.journal_drafts FOR ALL TO authenticated USING (created_by=auth.uid() AND EXISTS(SELECT 1 FROM public.admin_users WHERE user_id=auth.uid())) WITH CHECK (created_by=auth.uid() AND EXISTS(SELECT 1 FROM public.admin_users WHERE user_id=auth.uid()));
CREATE POLICY fixture_seed ON public.journal_drafts FOR ALL TO fixture_client USING(true) WITH CHECK(true);
ALTER TABLE public.social_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY admin_access ON public.social_events FOR ALL TO authenticated USING (EXISTS(SELECT 1 FROM public.admin_users WHERE user_id=auth.uid())) WITH CHECK (EXISTS(SELECT 1 FROM public.admin_users WHERE user_id=auth.uid()));
CREATE POLICY fixture_seed ON public.social_events FOR ALL TO fixture_client USING(true) WITH CHECK(true);
