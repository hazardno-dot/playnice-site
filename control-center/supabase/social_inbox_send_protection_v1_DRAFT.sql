-- REVIEW ONLY: apply separately before enabling new reply handler.
BEGIN;
CREATE TABLE public.social_inbox_send_attempts (
  id uuid PRIMARY KEY,
  thread_id uuid NOT NULL REFERENCES public.social_inbox_threads(id) ON DELETE RESTRICT,
  source_message_id uuid NOT NULL REFERENCES public.social_inbox_messages(id) ON DELETE RESTRICT,
  assistant_draft_id uuid REFERENCES public.social_inbox_drafts(id) ON DELETE RESTRICT,
  actor_id uuid NOT NULL,
  reply_sha256 text NOT NULL CHECK(reply_sha256 ~ '^[a-f0-9]{64}$'),
  state text NOT NULL CHECK(state IN ('claimed','sent','uncertain','blocked')),
  meta_message_id text,
  created_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz,
  UNIQUE(thread_id,source_message_id,reply_sha256),
  UNIQUE(assistant_draft_id),
  CHECK(state <> 'sent' OR meta_message_id IS NOT NULL)
);
ALTER TABLE public.social_inbox_send_attempts ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.social_inbox_send_attempts FROM PUBLIC,anon,authenticated,service_role;
GRANT SELECT,INSERT ON public.social_inbox_send_attempts TO authenticated;
GRANT UPDATE(state,meta_message_id,completed_at) ON public.social_inbox_send_attempts TO authenticated;
CREATE POLICY inbox_send_attempt_admin_read ON public.social_inbox_send_attempts FOR SELECT TO authenticated
USING (EXISTS(SELECT 1 FROM public.admin_users a WHERE a.user_id=(SELECT auth.uid())));
CREATE POLICY inbox_send_attempt_admin_claim ON public.social_inbox_send_attempts FOR INSERT TO authenticated
WITH CHECK (actor_id=(SELECT auth.uid()) AND state='claimed' AND meta_message_id IS NULL AND completed_at IS NULL
AND EXISTS(SELECT 1 FROM public.admin_users a WHERE a.user_id=(SELECT auth.uid()))
AND EXISTS(SELECT 1 FROM public.social_inbox_messages m WHERE m.id=social_inbox_send_attempts.source_message_id AND m.thread_id=social_inbox_send_attempts.thread_id AND m.direction='inbound' AND m.platform='facebook')
AND (assistant_draft_id IS NULL OR EXISTS(SELECT 1 FROM public.social_inbox_drafts d WHERE d.id=social_inbox_send_attempts.assistant_draft_id AND d.thread_id=social_inbox_send_attempts.thread_id AND d.source_message_id=social_inbox_send_attempts.source_message_id AND d.status IN ('ready','needs_review'))));
CREATE POLICY inbox_send_attempt_admin_complete ON public.social_inbox_send_attempts FOR UPDATE TO authenticated
USING (actor_id=(SELECT auth.uid()) AND state='claimed' AND EXISTS(SELECT 1 FROM public.admin_users a WHERE a.user_id=(SELECT auth.uid())))
WITH CHECK (actor_id=(SELECT auth.uid()) AND state IN ('sent','uncertain','blocked') AND completed_at IS NOT NULL AND EXISTS(SELECT 1 FROM public.admin_users a WHERE a.user_id=(SELECT auth.uid())));
COMMIT;
