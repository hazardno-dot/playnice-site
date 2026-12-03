import { JOURNAL_FIELDS, validateJournalRevision, journalRevisionDeleteQuery, journalMediaPath, journalMediaMatches } from "./journal-reconciliation-guard.mjs";
import { findJournalArticleBlock, normalizeJournalArticle, renderJournalArticle } from "./journal-apply-engine.mjs";
import { journalPublishedEvent } from "../src/socialEventProducer.mjs";

const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const SUPABASE_KEY = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
const REPO = "hazardno-dot/playnice-site";
const [OWNER, REPO_NAME] = REPO.split("/");
const JOURNAL_PATH = "playnice-site/src/data/journal/index.js";

const json = (res, status, body) => res.status(status).json(body);

async function supabaseFetch(path, token, options = {}) {
  return fetch(`${SUPABASE_URL}${path}`, {
    ...options,
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      Prefer: "return=representation",
      ...(options.headers || {}),
    },
  });
}

async function github(path) {
  const response = await fetch(`https://api.github.com${path}`, {
    headers: {
      Authorization: `Bearer ${GITHUB_TOKEN}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
    },
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data?.message || `GitHub request failed (${response.status})`);
  return data;
}

async function authenticate(req) {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
  if (!token) return { error: [401, "Missing admin session."] };
  const userRes = await supabaseFetch("/auth/v1/user", token);
  if (!userRes.ok) return { error: [401, "Invalid admin session."] };
  const user = await userRes.json();
  const adminRes = await supabaseFetch(`/rest/v1/admin_users?user_id=eq.${encodeURIComponent(user.id)}&select=user_id&limit=1`, token);
  const admins = adminRes.ok ? await adminRes.json() : [];
  if (!admins.length) return { error: [403, "This account is not authorized."] };
  return { token, user };
}

async function createJournalSocialShadowEvent({ articleId, payload, token, userId, pr }) {
  try {
    const media = payload?.image ? [{ src: payload.image, format: "journal_cover" }] : [];
    const event = journalPublishedEvent({
      articleId,
      payload,
      media,
      sourceUrl: `/journal/${articleId}`,
    });

    const existingRes = await supabaseFetch(
      `/rest/v1/social_events?event_type=eq.${encodeURIComponent(event.event_type)}&source_type=eq.${encodeURIComponent(event.source_type)}&source_id=eq.${encodeURIComponent(event.source_id)}&select=id&limit=1`,
      token,
    );
    if (!existingRes.ok) return { status: "schema_unavailable" };
    const existing = await existingRes.json();
    if (existing.length) return { status: "deduped", id: existing[0].id };

    const createRes = await supabaseFetch("/rest/v1/social_events?on_conflict=event_type,source_type,source_id", token, {
      method: "POST",
      headers: { Prefer: "resolution=ignore-duplicates,return=representation" },
      body: JSON.stringify({
        ...event,
        created_by: userId,
        metadata: {
          ...(event.metadata || {}),
          apply_pr_number: pr.number,
          merge_commit_sha: pr.merge_commit_sha,
          merged_at: pr.merged_at,
          producer: "sync-journal-publish-status",
        },
      }),
    });
    if (!createRes.ok) return { status: "create_failed" };
    const createdRows = await createRes.json();
    if (!Array.isArray(createdRows)) return { status: "create_failed" };
    if (!createdRows.length) return { status: "deduped" };
    const [created] = createdRows;
    if (!created?.id) return { status: "create_failed" };

    await supabaseFetch("/rest/v1/social_audit_log", token, {
      method: "POST",
      body: JSON.stringify({
        social_event_id: created.id,
        actor_id: userId,
        action: "shadow_event_created_from_journal_publish",
        details: { article_id: articleId, apply_pr_number: pr.number, merge_commit_sha: pr.merge_commit_sha },
      }),
    });

    return { status: "created", id: created.id };
  } catch (error) {
    console.warn("Journal Social shadow event creation skipped", error);
    return { status: "skipped" };
  }
}

export default async function handler(req, res) {
  if (req.method !== "POST") return json(res, 405, { error: "Method not allowed" });
  if (!SUPABASE_URL || !SUPABASE_KEY || !GITHUB_TOKEN) return json(res, 500, { error: "Server configuration is incomplete." });

  try {
    const auth = await authenticate(req);
    if (auth.error) return json(res, auth.error[0], { error: auth.error[1] });
    const { token, user } = auth;
    const articleId = Number(req.body?.article_id);
    if (!Number.isInteger(articleId) || articleId <= 0) return json(res, 400, { error: "article_id must be a positive integer." });

    const draftRes = await supabaseFetch(`/rest/v1/journal_drafts?article_id=eq.${articleId}&select=${JOURNAL_FIELDS.join(",")}&limit=2`, token);
    if (!draftRes.ok) return json(res, 400, { error: "Could not load Journal draft." });
    const rows = await draftRes.json();
    if (!Array.isArray(rows) || rows.length > 1) return json(res,409,{error:"Ambiguous Journal draft identity; draft preserved."});
    const [draft] = rows;
    if (!draft) return json(res, 200, { ok: true, status: "no_active_draft" });
    if (draft.review_status !== "approved" || !draft.approved_payload) return json(res, 200, { ok: true, status: "not_ready" });
    if (!draft.apply_pr_number || !draft.apply_branch) return json(res, 200, { ok: true, status: "not_ready" });

    if (!validateJournalRevision(draft)) return json(res,409,{error:"Journal draft revision or approval changed; draft preserved."});
    const pr = await github(`/repos/${OWNER}/${REPO_NAME}/pulls/${draft.apply_pr_number}`);
    if (pr.number !== draft.apply_pr_number || pr.base?.repo?.full_name !== REPO || pr.head?.repo?.full_name !== REPO) return json(res,409,{error:"Tracked Journal PR repository or identity mismatch."});
    if (pr.base?.ref !== "main") return json(res, 409, { error: "Tracked Journal apply PR does not target main." });
    if (pr.head?.ref !== draft.apply_branch) return json(res, 409, { error: "Tracked Journal apply PR head no longer matches the stored apply branch." });
    if (!pr.merged_at) return json(res, 200, { ok: true, status: "not_merged", pr_number: draft.apply_pr_number });

    if (pr.merged !== true || !/^[a-f0-9]{40}$/.test(pr.merge_commit_sha || "") || !/^[a-f0-9]{40}$/.test(pr.head?.sha || "")) return json(res,409,{error:"GitHub merge evidence incomplete."});
    const main = await github(`/repos/${OWNER}/${REPO_NAME}/git/ref/heads/main`);
    const ref = main?.object?.sha;
    if (!/^[a-f0-9]{40}$/.test(ref || "")) return json(res,409,{error:"Main revision unavailable; draft preserved."});
    const file = await github(`/repos/${OWNER}/${REPO_NAME}/contents/${JOURNAL_PATH}?ref=${ref}`);
    if (file?.type !== "file" || file.encoding !== "base64" || !file.content) return json(res,409,{error:"Published Journal source unavailable; draft preserved."});
    const source = Buffer.from(file.content, "base64").toString("utf8");
    const located = findJournalArticleBlock(source, articleId);
    if (!located?.block) return json(res, 409, { error: `POST-MERGE SAFETY BLOCK: Journal article #${articleId} is missing from main.` });

    const approved = normalizeJournalArticle(draft.approved_payload);
    const expectedBlock = renderJournalArticle(approved);
    if (located.block !== expectedBlock) {
      return json(res, 409, { error: `POST-MERGE SAFETY BLOCK: Journal article #${articleId} does not match the approved snapshot.` });
    }

    const mediaPath = journalMediaPath(draft);
    if (mediaPath) {
      // Legacy Journal stages store a branch, not an immutable approved blob SHA.
      // Compare the merged PR head's asset against the observed main asset.
      const prAsset = await github(`/repos/${OWNER}/${REPO_NAME}/contents/${mediaPath}?ref=${pr.head.sha}`);
      const liveAsset = await github(`/repos/${OWNER}/${REPO_NAME}/contents/${mediaPath}?ref=${ref}`);
      if (!journalMediaMatches(prAsset,liveAsset)) return json(res,409,{error:"Published Journal image does not match merged PR; draft preserved."});
    }
    // Preserve the established producer-before-delete contract. The existing
    // unique event identity also protects concurrent producer calls.
    const social = await createJournalSocialShadowEvent({ articleId, payload: approved, token, userId: user.id, pr });
    const latest = await github(`/repos/${OWNER}/${REPO_NAME}/git/ref/heads/main`);
    if (latest?.object?.sha !== ref) return json(res,409,{error:"Main revision changed; draft preserved."});
    const deleteRes = await supabaseFetch(journalRevisionDeleteQuery(draft), token, { method: "DELETE", headers: { Prefer: "return=representation" } });
    if (!deleteRes.ok) throw new Error("Published Journal article was verified, but active draft could not be cleared.");
    const deleted = await deleteRes.json();
    if (!Array.isArray(deleted) || deleted.length !== 1 || deleted[0]?.id !== draft.id || deleted[0]?.article_id !== articleId) return json(res,409,{error:"Journal draft revision changed or was already closed; no deletion confirmed."});

    return json(res, 200, {
      ok: true,
      status: "published",
      article_id: articleId,
      pr_number: draft.apply_pr_number,
      merge_commit_sha: pr.merge_commit_sha,
      published_at: pr.merged_at,
      verified_main_sha: ref,
      social_shadow_event: social,
    });
  } catch (error) {
    return json(res, 500, { error: error?.message || "Journal publish status sync failed." });
  }
}
