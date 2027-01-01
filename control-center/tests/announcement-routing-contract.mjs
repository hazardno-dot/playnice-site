import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { auditAnnouncementDraft } from "../src/announcementDraft.mjs";

const manager = readFileSync(new URL("../src/AnnouncementManager.jsx", import.meta.url), "utf8");
const router = readFileSync(new URL("../api/router.js", import.meta.url), "utf8");
const routes = {
  prepareChange: "prepare-announcement-change",
  createDraftPr: "create-announcement-apply-v2",
  openPreview: "resolve-announcement-preview",
  mergeVerifiedPr: "finalize-announcement-apply",
};
for (const [fn, route] of Object.entries(routes)) {
  const start = manager.indexOf("const " + fn + " =");
  assert.ok(start >= 0, fn);
  const end = manager.indexOf("\n  const ", start + 1);
  const block = manager.slice(start, end < 0 ? undefined : end);
  assert.ok(block.includes('fetch("/api/' + route + '"'), fn + " must use its dedicated route");
  assert.ok(router.includes('"' + route + '":'), route + " must be registered");
}
assert.ok(!manager.includes('fetch("/api/create-apply"'));
for (const action of ["none","openProduct","openShop","openGlobalVoices","openExhibition","openJournal","openCommunity"]) {
  const draft = { id: "holiday-message", text: { sr: "Poruka", en: "Message" }, action, priority: 5 };
  assert.equal(auditAnnouncementDraft(draft).errors.length, action === "openProduct" ? 1 : 0);
  if (action === "openProduct") assert.deepEqual(auditAnnouncementDraft({...draft, slug: "test-product"}).errors, []);
  else {
    const result = auditAnnouncementDraft({...draft, slug: "stale-product"});
    assert.equal(result.payload.action, action);
    assert.equal(result.payload.slug, "");
  }
}
assert.ok(auditAnnouncementDraft({id:"test",text:{sr:"Poruka",en:"Message"},action:"https://example.com"}).errors.length);
console.log("PASS announcement dedicated API routing and action contract");
