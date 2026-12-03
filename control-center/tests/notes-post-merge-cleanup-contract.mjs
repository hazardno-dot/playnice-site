import assert from "node:assert/strict";
import fs from "node:fs";

const router = fs.readFileSync("control-center/api/router.js", "utf8");
assert.ok(router.includes('"reconcile-note-drafts"'), "Control Center API router must expose Notes reconciliation.");
const notesManager = fs.readFileSync("control-center/src/NotesManager.jsx", "utf8");
const noteApplyManager = fs.readFileSync("control-center/src/NoteApplyManager.jsx", "utf8");
const reconcileApi = fs.readFileSync("control-center/server/reconcile-note-drafts.js", "utf8");

assert.ok(notesManager.includes('/api/reconcile-note-drafts'), "Notes Manager must reconcile merged apply PRs.");
assert.ok(notesManager.includes('window.addEventListener("focus", onFocus)'), "Notes reconciliation must run again when the admin returns to Control Center.");
assert.ok(noteApplyManager.includes("Close after merge"), "Notes apply UI must expose a manual close-after-merge fallback.");
assert.ok(noteApplyManager.includes('body: JSON.stringify({ note_key: noteKey })'), "Manual Notes cleanup must target the selected note.");
const guard = fs.readFileSync("control-center/server/note-reconciliation-guard.mjs", "utf8");
assert.ok(guard.includes("pr?.merged_at"), "Notes reconciliation must require GitHub merge evidence.");
const rpcSql = fs.readFileSync("control-center/supabase/reconciliation_revision_rpc_v1_DRAFT.sql", "utf8");
const rpcIndex = reconcileApi.indexOf('supabaseFetch("/rest/v1/rpc/cc_close_note_revision"');
assert.ok(rpcIndex > reconcileApi.indexOf("const contentError = verifyPublishedNote"), "Notes cleanup must follow live publication verification.");
assert.ok(reconcileApi.includes('body: JSON.stringify({ expected: draft })'), "Notes cleanup must submit the full revision.");
assert.ok(reconcileApi.indexOf("deleted.length !== 1", rpcIndex) > rpcIndex, "Notes cleanup must confirm exactly one deleted row.");
const noteSql = rpcSql.slice(rpcSql.indexOf("CREATE FUNCTION public.cc_close_note_revision"), rpcSql.indexOf("CREATE FUNCTION public.cc_close_product_revision"));
assert.ok(noteSql.includes("DELETE FROM public.note_drafts") && noteSql.includes("d.payload IS NOT DISTINCT FROM snapshot.payload") && noteSql.includes("SECURITY INVOKER"), "Notes RPC must atomically delete only the verified revision under existing RLS.");
assert.ok(reconcileApi.includes("PR #") && reconcileApi.includes("is not merged yet"), "Manual cleanup must refuse to close an unmerged PR.");

console.log("PASS  merged Notes PRs automatically leave the active draft workflow with a guarded manual fallback");
