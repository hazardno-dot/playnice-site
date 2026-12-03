CREATE ROLE anon NOLOGIN;
CREATE ROLE authenticated NOLOGIN;
CREATE ROLE service_role NOLOGIN;
CREATE SCHEMA auth;
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT NULLIF(current_setting('request.jwt.claims',true)::jsonb->>'sub','')::uuid $$;
CREATE TABLE public.admin_users(user_id uuid PRIMARY KEY);
INSERT INTO public.admin_users VALUES ('00000000-0000-4000-8000-000000000099');
GRANT USAGE ON SCHEMA auth,public TO authenticated,anon;
GRANT SELECT ON public.admin_users TO authenticated;
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
CREATE POLICY self_read ON public.admin_users FOR SELECT TO authenticated USING(user_id=auth.uid());
CREATE TABLE public.social_inbox_threads(id uuid PRIMARY KEY);
CREATE TABLE public.social_inbox_messages(id uuid PRIMARY KEY,thread_id uuid REFERENCES public.social_inbox_threads(id),direction text,platform text);
CREATE TABLE public.social_inbox_drafts(id uuid PRIMARY KEY,thread_id uuid REFERENCES public.social_inbox_threads(id),source_message_id uuid REFERENCES public.social_inbox_messages(id),status text);
INSERT INTO public.social_inbox_threads VALUES ('00000000-0000-4000-8000-000000000001'),('00000000-0000-4000-8000-000000000002');
INSERT INTO public.social_inbox_messages VALUES
('00000000-0000-4000-8000-000000000011','00000000-0000-4000-8000-000000000001','inbound','facebook'),
('00000000-0000-4000-8000-000000000012','00000000-0000-4000-8000-000000000001','inbound','facebook'),
('00000000-0000-4000-8000-000000000013','00000000-0000-4000-8000-000000000002','inbound','facebook'),
('00000000-0000-4000-8000-000000000014','00000000-0000-4000-8000-000000000001','outbound','facebook');
INSERT INTO public.social_inbox_drafts VALUES ('00000000-0000-4000-8000-000000000021','00000000-0000-4000-8000-000000000001','00000000-0000-4000-8000-000000000011','ready');
GRANT SELECT ON public.social_inbox_threads,public.social_inbox_messages,public.social_inbox_drafts TO authenticated;
ALTER TABLE public.social_inbox_threads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.social_inbox_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.social_inbox_drafts ENABLE ROW LEVEL SECURITY;
CREATE POLICY admin_read ON public.social_inbox_threads FOR SELECT TO authenticated USING(EXISTS(SELECT 1 FROM public.admin_users WHERE user_id=auth.uid()));
CREATE POLICY admin_read ON public.social_inbox_messages FOR SELECT TO authenticated USING(EXISTS(SELECT 1 FROM public.admin_users WHERE user_id=auth.uid()));
CREATE POLICY admin_read ON public.social_inbox_drafts FOR SELECT TO authenticated USING(EXISTS(SELECT 1 FROM public.admin_users WHERE user_id=auth.uid()));
