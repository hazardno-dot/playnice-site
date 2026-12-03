import { PRODUCT_FIELDS, ARCHIVE_FIELDS, validateProductRevision, productRevisionDeleteQuery, archiveId, archiveMatches } from "./product-reconciliation-guard.mjs";
import { productPublishedEvent } from "../src/socialEventProducer.mjs";

const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const SUPABASE_KEY = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
const REPO = "hazardno-dot/playnice-site";
const [OWNER, REPO_NAME] = REPO.split("/");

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

async function createProductSocialShadowEvent({ draft, token, userId, pr }) {
  try {
    const payload = draft.approved_payload || draft.payload || {};
    const core = payload?.core && typeof payload.core === "object" ? payload.core : payload;
    const media = [];
    if (core.socialSquareImage || payload.socialSquareImage) media.push({ src: core.socialSquareImage || payload.socialSquareImage, format: "1:1" });
    if (core.socialStoryImage || payload.socialStoryImage) media.push({ src: core.socialStoryImage || payload.socialStoryImage, format: "9:16" });
    if (core.image || payload.image) media.push({ src: core.image || payload.image, format: "product_image" });

    const event = productPublishedEvent({
      slug: draft.product_slug,
      payload,
      media,
      sourceUrl: `/product/${draft.product_slug}`,
    });

    const existingRes = await supabaseFetch(
      `/rest/v1/social_events?event_type=eq.${encodeURIComponent(event.event_type)}&source_type=eq.${encodeURIComponent(event.source_type)}&source_id=eq.${encodeURIComponent(event.source_id)}&select=id&limit=1`,
      token,
    );
    if (!existingRes.ok) return { status: "schema_unavailable" };
    const existing = await existingRes.json();
    if (existing.length) return { status: "deduped", id: existing[0].id };

    const createRes = await supabaseFetch("/rest/v1/social_events", token, {
      method: "POST",
      body: JSON.stringify({
        ...event,
        created_by: userId,
        metadata: {
          ...(event.metadata || {}),
          apply_pr_number: draft.apply_pr_number,
          merge_commit_sha: pr.merge_commit_sha,
          merged_at: pr.merged_at,
          producer: "sync-publish-status",
        },
      }),
    });
    if (!createRes.ok) return { status: "create_failed" };
    const [created] = await createRes.json();

    await supabaseFetch("/rest/v1/social_audit_log", token, {
      method: "POST",
      body: JSON.stringify({
        social_event_id: created.id,
        actor_id: userId,
        action: "shadow_event_created_from_product_publish",
        details: {
          product_slug: draft.product_slug,
          apply_pr_number: draft.apply_pr_number,
          merge_commit_sha: pr.merge_commit_sha,
        },
      }),
    });

    return { status: "created", id: created.id };
  } catch (error) {
    console.warn("Social shadow event creation skipped", error);
    return { status: "skipped" };
  }
}

export default async function handler(req, res) {
  if (req.method !== "POST") return json(res, 405, { error: "Method not allowed" });
  if (!SUPABASE_URL || !SUPABASE_KEY || !GITHUB_TOKEN) return json(res, 500, { error: "Server configuration is incomplete." });

  try {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
    if (!token) return json(res, 401, { error: "Missing admin session." });

    const userRes = await supabaseFetch("/auth/v1/user", token);
    if (!userRes.ok) return json(res, 401, { error: "Invalid admin session." });
    const user = await userRes.json();

    const adminRes = await supabaseFetch(`/rest/v1/admin_users?user_id=eq.${encodeURIComponent(user.id)}&select=user_id&limit=1`, token);
    const admins = adminRes.ok ? await adminRes.json() : [];
    if (!admins.length) return json(res, 403, { error: "This account is not authorized." });

    const slug = String(req.body?.product_slug || "").trim();
    if (!slug) return json(res, 400, { error: "product_slug is required." });

    const draftRes = await supabaseFetch(`/rest/v1/product_drafts?product_slug=eq.${encodeURIComponent(slug)}&select=${PRODUCT_FIELDS.join(",")}&limit=2`, token);
    if (!draftRes.ok) return json(res, 400, { error: "Could not load draft." });
    const rows = await draftRes.json();
    if (!Array.isArray(rows) || rows.length > 1) return json(res,409,{error:"Ambiguous Product draft identity; no changes made."});
    const [draft] = rows;
    if (!draft) return json(res, 200, { ok: true, status: "no_active_draft" });
    if (!draft.apply_pr_number || !draft.apply_branch) return json(res, 200, { ok: true, status: "not_ready" });

    if (!validateProductRevision(draft)) return json(res,409,{error:"Product draft revision or approval changed; draft preserved."});
    const pr = await github(`/repos/${OWNER}/${REPO_NAME}/pulls/${draft.apply_pr_number}`);
    if (pr.number !== draft.apply_pr_number || pr.base?.repo?.full_name !== REPO || pr.head?.repo?.full_name !== REPO) return json(res,409,{error:"Tracked PR repository or identity mismatch."});
    if (pr.base?.ref !== "main") return json(res, 409, { error: "Tracked apply PR does not target main." });
    if (pr.head?.ref !== draft.apply_branch) return json(res, 409, { error: "Tracked apply PR head no longer matches the stored apply branch." });
    if (!pr.merged_at) return json(res, 200, { ok: true, status: draft.preview_verified_at ? "not_merged" : "awaiting_visual_qa", pr_number: draft.apply_pr_number });
    if (pr.merged !== true || !/^[a-f0-9]{40}$/.test(pr.merge_commit_sha || "")) return json(res,409,{error:"GitHub merge evidence incomplete."});
    const reconciledWithoutPreviewVerification = !draft.preview_verified_at;

    const expected = {
      product_slug: draft.product_slug,
      payload: draft.payload,
      approved_payload: draft.approved_payload,
      baseline_snapshot: draft.baseline_snapshot,
      apply_branch: draft.apply_branch,
      apply_pr_number: draft.apply_pr_number,
      preview_verified_at: draft.preview_verified_at,
      published_at: pr.merged_at,
      published_commit_sha: pr.merge_commit_sha,
    };
    const readArchive = async () => {
      const response = await supabaseFetch(`/rest/v1/publish_history?apply_pr_number=eq.${draft.apply_pr_number}&select=id,${ARCHIVE_FIELDS.join(",")}&limit=2`, token);
      if (!response.ok) throw Error("Could not verify publish history; draft preserved.");
      const rows = await response.json();
      if (!Array.isArray(rows)) throw Error("Invalid publish history response.");
      return rows;
    };
    let existing = await readArchive();
    if (existing.length > 1 || existing.some(row=>!archiveMatches(row,expected))) return json(res,409,{error:"Conflicting or duplicate publish history; draft preserved."});
    let social = { status: "publish_history_already_exists" };
    let inserted = false;
    if (!existing.length) {
      const historyRes = await supabaseFetch("/rest/v1/publish_history?on_conflict=id", token, {
        method: "POST",
        headers: { Prefer: "resolution=ignore-duplicates,return=representation" },
        body: JSON.stringify({id:archiveId(REPO,draft.apply_pr_number),...expected,published_by:user.id}),
      });
      if (!historyRes.ok) throw Error("Could not archive published change.");
      const created = await historyRes.json();
      inserted = Array.isArray(created) && created.length === 1 && archiveMatches(created[0],expected);
      existing = await readArchive();
      if (existing.length !== 1 || !archiveMatches(existing[0],expected)) return json(res,409,{error:"Publish archive not uniquely confirmed; draft preserved."});
    }
    if (inserted) {
      await supabaseFetch("/rest/v1/draft_audit_log", token, {
        method: "POST",
        body: JSON.stringify({
          product_slug: draft.product_slug,
          actor_id: user.id,
          action: "published_live",
          details: {
            pr_number: draft.apply_pr_number,
            branch: draft.apply_branch,
            merge_commit_sha: pr.merge_commit_sha,
            merged_at: pr.merged_at,
            reconciled_without_preview_verification: reconciledWithoutPreviewVerification,
          },
        }),
      });

      social = await createProductSocialShadowEvent({ draft, token, userId: user.id, pr });
    }

    const deleteRes = await supabaseFetch(productRevisionDeleteQuery(draft), token, { method: "DELETE", headers: { Prefer: "return=representation" } });
    if (!deleteRes.ok) throw new Error("Published change was archived but active draft could not be cleared.");
    const deleted = await deleteRes.json();
    if (!Array.isArray(deleted) || deleted.length !== 1 || deleted[0]?.id !== draft.id) return json(res,409,{error:"Draft revision changed or was already closed; no deletion confirmed."});

    return json(res, 200, {
      ok: true,
      status: "published",
      product_slug: slug,
      pr_number: draft.apply_pr_number,
      merge_commit_sha: pr.merge_commit_sha,
      published_at: pr.merged_at,
      social_shadow_event: social,
      reconciled_without_preview_verification: reconciledWithoutPreviewVerification,
    });
  } catch (error) {
    return json(res, 500, { error: error?.message || "Publish status sync failed." });
  }
}
