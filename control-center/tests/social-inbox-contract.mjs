import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const managers = fs.readFileSync(path.join(root, "control-center/src/ControlCenterManagers.jsx"), "utf8");
const inbox = fs.readFileSync(path.join(root, "control-center/src/SocialInboxManager.jsx"), "utf8");
const syncApi = fs.readFileSync(path.join(root, "control-center/server/social-inbox-sync.js"), "utf8");
const replyApi = fs.readFileSync(path.join(root, "control-center/server/social-inbox-reply.js"), "utf8");
const webhookApi = fs.readFileSync(path.join(root, "control-center/server/social-inbox-webhook.js"), "utf8");
const webhookManageApi = fs.readFileSync(path.join(root, "control-center/server/social-inbox-webhook-manage.js"), "utf8");
const assistant = fs.readFileSync(path.join(root, "control-center/lib/social-inbox-assistant.mjs"), "utf8");
const notify = fs.readFileSync(path.join(root, "control-center/lib/social-inbox-notify.mjs"), "utf8");
const schemaV1 = fs.readFileSync(path.join(root, "control-center/supabase/social_inbox_v1.sql"), "utf8");
const schemaV2 = fs.readFileSync(path.join(root, "control-center/supabase/social_inbox_assistant_v2.sql"), "utf8");
const schemaHeartbeat = fs.readFileSync(path.join(root, "control-center/supabase/social_inbox_webhook_heartbeat.sql"), "utf8");
const supabaseServerAuth = fs.readFileSync(path.join(root, "control-center/lib/supabase-server-auth.mjs"), "utf8");

assert.ok(managers.includes('import SocialInboxManager from "./SocialInboxManager";'));
assert.ok(managers.includes("<SocialInboxManager />"));
const shell = fs.readFileSync(path.join(root, "control-center/src/App.jsx"), "utf8");
assert.ok(shell.includes('name: "Inbox"'), "Inbox must remain a registered navigation module.");
assert.ok(shell.includes("restoreActiveModule(()=>window.sessionStorage,NAV,PRIMARY_NAV)"), "Inbox must participate in shared refresh restoration.");

for (const token of [
  "SOCIAL INBOX V2",
  "/api/social-inbox-sync",
  "/api/social-inbox-reply",
  "/api/social-inbox-webhook-manage",
  "social_inbox_drafts",
  "Activate automation",
  "Activation was not confirmed",
  "App subscription:",
  "Page subscription:",
  "Test Telegram",
  "Detect chat ID",
  "detect_telegram_chat",
  "test_telegram",
  "notification_ready",
  "webhook_ready",
  "webhook_heartbeat",
  "social-inbox-webhook-heartbeat",
  "Last webhook:",
  "social-inbox-missing-config",
  "Assistant setup is incomplete",
  "ASSISTANT DRAFT",
  "NO AUTO-SEND",
  "Approve & Send",
  "assistant_draft_id",
  "sentDraftId",
  "setDrafts((current) => current.filter((draft) => draft.id !== sentDraftId))",
  "Meta 24-hour response window is enforced server-side.",
  "postgres_changes",
]) {
  assert.ok(inbox.includes(token), `Social Inbox UI contract missing: ${token}`);
}

for (const token of [
  "resolveMetaPageAccessToken",
  "prepareAssistantDrafts",
  "/conversations",
  'platform === "instagram"',
  "instagram_manage_messages",
  "pages_messaging",
  "facebook: true",
  "instagram: false",
  "social_inbox_threads",
  "social_inbox_messages",
  "thread_ids",
  "supabaseRestHeaders",
  "SUPABASE_SERVICE_ROLE_KEY",
  'status: last?.direction === "outbound" ? "replied" : "open"',
]) {
  assert.ok(syncApi.includes(token), `Social Inbox sync contract missing: ${token}`);
}
assert.ok(!syncApi.includes('messaging_type: "RESPONSE"'), "Inbox sync must never send a Meta message.");

for (const token of [
  "resolveMetaPageAccessToken",
  "markAssistantDraftSent",
  "assistantDraftId",
  "source_message_id",
  "A newer customer message arrived",
  'thread.platform !== "facebook"',
  "req.body?.approved !== true",
  'messaging_type: "RESPONSE"',
  "/messages",
  "24-hour response window",
  'approval: "explicit_admin"',
  "approved_by: auth.user.id",
]) {
  assert.ok(replyApi.includes(token), `Facebook reply contract missing: ${token}`);
}

for (const token of [
  'ASSISTANT_RULES_VERSION = "assistant-v2.1"',
  "playnice-site/src/data/products/index.js",
  "GITHUB_TOKEN",
  "loadLiveProducts",
  "buildAssistantDraft",
  "detectIjekavian",
  "www.playniceshop.me",
  "conversationAlreadySharedWebsite",
  "shouldProactivelyShareWebsite",
  "asksOffer",
  "limit=100",
  "prepareAssistantDrafts",
  "notification_candidates",
  "supabaseRestHeaders",
  "SUPABASE_SERVICE_ROLE_KEY",
  "RESPONSE_WINDOW_MS",
  "outside_response_window",
  'status: "needs_review"',
  "social_inbox_drafts",
  "auto_send: false",
]) {
  assert.ok(assistant.includes(token), `Assistant engine contract missing: ${token}`);
}
assert.ok(!assistant.includes("api.openai.com"), "Assistant v2 must not depend on OpenAI.");
assert.ok(!assistant.includes("OPENAI_API_KEY"), "Assistant v2 must not require an OpenAI API key.");

for (const token of [
  "SUPABASE_SECRET_KEY",
  "resolveMetaPageAccessToken",
  "syncPlatform",
  "prepareAssistantDrafts",
  "notifyAssistantDrafts",
  'process.env.VERCEL_ENV === "production"',
  "inboundSenderIds",
  "recordWebhookState",
  "supabaseRestHeaders",
  "social_inbox_webhook_state",
  'last_reason: "processed"',
  'last_reason: "error"',
  "accepted: true",
  "auto_send: false",
]) {
  assert.ok(webhookApi.includes(token), `Inbox webhook contract missing: ${token}`);
}
assert.ok(!webhookApi.includes('messaging_type: "RESPONSE"'), "Inbox webhook must never send a Meta reply.");

for (const token of [
  'process.env.VERCEL_ENV !== "production"',
  "/subscriptions",
  "/subscribed_apps",
  "detectAssistantTelegramChats",
  "detect_telegram_chat",
  "sendAssistantTelegramTest",
  "test_telegram",
  'fields: "messages"',
  "webhook_ready",
  "metaFieldNames",
  "activation_confirmed",
  "webhookHeartbeat",
  "supabaseRestHeaders",
  "webhook_heartbeat",
  "social_inbox_webhook_state",
  "missing",
  "SUPABASE_SECRET_KEY",
  "META_APP_ID",
  "META_APP_SECRET",
  "TELEGRAM_BOT_TOKEN",
  "TELEGRAM_CHAT_ID",
  "automation_active",
  "auto_send: false",
]) {
  assert.ok(webhookManageApi.includes(token), `Webhook management contract missing: ${token}`);
}

for (const token of [
  "TELEGRAM_BOT_TOKEN",
  "TELEGRAM_CHAT_ID",
  "ODGOVOR JE SPREMAN",
  "PORUKA TRAŽI PREGLED",
  "Approve & Send ostaje obavezan",
  "notified_at",
  "claimDraftNotification",
  "supabaseRestHeaders",
  "SUPABASE_SERVICE_ROLE_KEY",
  "sendAssistantTelegramTest",
  "detectAssistantTelegramChats",
  "getUpdates",
  "the bot's own ID",
]) {
  assert.ok(notify.includes(token), `Assistant notification contract missing: ${token}`);
}

for (const token of [
  "create table if not exists public.social_inbox_threads",
  "create table if not exists public.social_inbox_messages",
  "enable row level security",
  "social_inbox_threads_admin_select",
  "social_inbox_messages_admin_select",
  "grant select, insert, update on table public.social_inbox_threads to service_role",
  "grant select, insert, update on table public.social_inbox_messages to service_role",
  "supabase_realtime",
]) {
  assert.ok(schemaV1.includes(token), `Social Inbox v1 schema contract missing: ${token}`);
}

for (const token of [
  "create table if not exists public.social_inbox_drafts",
  "source_message_id",
  "social_inbox_drafts_admin_select",
  "social_inbox_drafts_admin_insert",
  "social_inbox_drafts_admin_update",
  "social_inbox_drafts_source_message_idx",
  "grant select, insert, update on table public.social_inbox_drafts to service_role",
  "security invoker",
  "supabase_realtime",
]) {
  assert.ok(schemaV2.includes(token), `Social Inbox v2 schema contract missing: ${token}`);
}

console.log("PASS  Social Inbox v2 remains admin-only and preserves explicit send approval");
console.log("PASS  Assistant drafts use deterministic PlayNice rules and the live catalog with no OpenAI dependency");
console.log("PASS  Meta webhook can wake sync + draft preparation but has no Facebook send path");
console.log("PASS  Telegram notifications are draft alerts only; customer send remains manual");
console.log("PASS  Assistant draft storage has RLS, Realtime and source-message idempotency");

for (const token of [
  "create table if not exists public.social_inbox_webhook_state",
  "last_received_at",
  "last_sender_count",
  "last_reason",
  "enable row level security",
  "revoke all on table public.social_inbox_webhook_state from anon, authenticated",
  "grant select, insert, update on table public.social_inbox_webhook_state to service_role",
  "social_inbox_webhook_state_no_client_access",
  "using (false)",
]) {
  assert.ok(schemaHeartbeat.includes(token), `Webhook heartbeat schema contract missing: ${token}`);
}

console.log("PASS  Webhook heartbeat stores delivery diagnostics without customer message content");

for (const token of [
  "isModernSupabaseSecretKey",
  "sb_secret_",
  "headers.apikey = secretKey",
  "if (!isModernSupabaseSecretKey(secretKey))",
  "headers.Authorization = `Bearer ${secretKey}`",
]) {
  assert.ok(supabaseServerAuth.includes(token), `Supabase server auth helper contract missing: ${token}`);
}

console.log("PASS  Modern Supabase secret keys use apikey auth without being treated as JWT Bearer tokens");
