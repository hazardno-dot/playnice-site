import { normalizeNotePayload, resolveLiveNote, stableJson } from "./note-apply-engine.mjs";

export const NOTE_SOURCE_PATH = "playnice-site/src/features/note-map/TheNoteMapImpl.jsx";
export const NOTE_ASSET_ROOT = "playnice-site/public/note-map";
export const SNAPSHOT_FIELDS = ["note_key","payload","approved_payload","review_status","reviewed_at","reviewed_by","created_at","created_by","updated_at","baseline_snapshot","prepared_at","prepared_by","apply_branch","apply_pr_number","apply_created_at","apply_created_by"];
const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const sha = /^[a-f0-9]{40}$/;

export function validateReconciliationDraft(draft) {
  if (!draft || !slug.test(draft.note_key || "") || draft.review_status !== "approved" || !Number.isSafeInteger(draft.apply_pr_number) || draft.apply_pr_number <= 0 || !draft.apply_branch || !draft.created_at || !draft.updated_at || !draft.apply_created_at || !draft.prepared_at || !draft.baseline_snapshot?.source_sha) return "invalid_draft";
  if (SNAPSHOT_FIELDS.some(key => !Object.hasOwn(draft,key))) return "incomplete_revision";
  if (!draft.approved_payload || stableJson(draft.payload) !== stableJson(draft.approved_payload)) return "approval_mismatch";
  const note = normalizeNotePayload(draft.approved_payload);
  if (note.key !== draft.note_key || !note.srLabel || !note.enLabel || note.assetPath !== "/note-map/"+draft.note_key+".webp") return "invalid_payload";
  const stage = draft.approved_payload.mediaStage;
  if (stage && (stage.file !== NOTE_ASSET_ROOT+"/"+draft.note_key+".webp" || stage.assetPath !== note.assetPath || !sha.test(stage.blobSha || ""))) return "unverifiable_staged_asset";
  return null;
}

export function verifyTrackedNotePr(draft, pr, repo) {
  if (pr?.number !== draft.apply_pr_number || pr?.base?.ref !== "main" || pr?.base?.repo?.full_name !== repo || pr?.head?.ref !== draft.apply_branch || pr?.head?.repo?.full_name !== repo) return "pr_identity_mismatch";
  if (!pr?.merged_at || pr.merged !== true || !sha.test(pr.merge_commit_sha || "")) return "not_merged";
  return null;
}

export function verifyPublishedNote(draft, source, asset) {
  const live = resolveLiveNote(source, draft.note_key);
  if (!live || live.mode !== "library" || stableJson(live.payload) !== stableJson(normalizeNotePayload(draft.approved_payload))) return "published_payload_mismatch";
  if (asset?.type !== "file" || !sha.test(asset.sha || "") || !(asset.size > 0)) return "published_asset_missing";
  const stage = draft.approved_payload.mediaStage;
  if (stage && stage.blobSha !== asset.sha) return "published_asset_mismatch";
  return null;
}

// PostgREST filters are ANDed on the DELETE itself. Quote JSON/scalar values
// with PostgREST grammar escaping, then URL-encode via URLSearchParams.
// Include every snapshot field, including nulls and JSONB equality, to guard
// against changes that do not advance updated_at.
export function revisionDeleteQuery(draft) {
  if (validateReconciliationDraft(draft)) throw new Error("Invalid Notes revision for deletion");
  const filters = new URLSearchParams();
  const quote = v => '"' + String(v).replaceAll("\\","\\\\").replaceAll('"','\\"') + '"';
  for (const key of SNAPSHOT_FIELDS) {
    const v = draft[key];
    if (v === null) filters.set(key,"is.null");
    else if (["payload","approved_payload","baseline_snapshot"].includes(key)) filters.set(key,"eq."+quote(JSON.stringify(v)));
    else filters.set(key,"eq."+quote(v));
  }
  filters.set("select","note_key");
  return "/rest/v1/note_drafts?"+filters.toString();
}
