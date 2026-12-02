import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { journalArticles } from "../../playnice-site/src/data/journal/index.js";
import { findJournalArticleBlock, findOpenJournalApplyPr, normalizeJournalArticle, renderJournalArticle, replaceJournalArticle, stableJson } from "../server/journal-apply-engine.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const journalPath = path.resolve(here, "../../playnice-site/src/data/journal/index.js");
const source = fs.readFileSync(journalPath, "utf8");
const beforeDisk = Buffer.from(source);
const article = journalArticles.find((item) => Number(item.id) === 20) || journalArticles[journalArticles.length - 1];
assert.ok(article, "Journal fixture article is required");

const located = findJournalArticleBlock(source, article.id);
assert.ok(located.block.includes(`id: ${article.id}`), "existing article block must be located by id");
console.log("PASS  existing Journal article resolves from live source");

const approved = normalizeJournalArticle(article);
approved.title = { ...approved.title, en: `${approved.title.en} [controlled apply regression]` };
const result = replaceJournalArticle(source, article.id, located.block, approved);
assert.notEqual(result.source, source, "approved change must produce a source change");
assert.ok(result.after.includes("controlled apply regression"), "approved title must render into article block");
assert.equal(result.source.slice(0, located.start), source.slice(0, located.start), "bytes before target article must remain unchanged");
assert.equal(result.source.slice(located.start + result.after.length), source.slice(located.end), "bytes after target article must remain unchanged");
console.log("PASS  existing article replacement is isolated to one Journal object");

assert.throws(() => replaceJournalArticle(source, article.id, `${located.block}\n// stale`, approved), /LIVE DRIFT/, "stale source baseline must be blocked");
console.log("PASS  exact source-block drift guard blocks stale preparation");

const tricky = normalizeJournalArticle(article);
tricky.content = { ...tricky.content, en: "Backtick ` and interpolation ${must-not-run} stay text." };
const rendered = renderJournalArticle(tricky);
assert.ok(rendered.includes("\\`"), "backticks must be escaped in template literals");
assert.ok(rendered.includes("\\${must-not-run}"), "template interpolation must be escaped");
console.log("PASS  Journal renderer escapes template-literal hazards");

const multiline = normalizeJournalArticle(article);
multiline.content = { ...multiline.content, en: "Line one\nLine two" };
const multilineRendered = renderJournalArticle(multiline);
assert.ok(multilineRendered.includes("`Line one\nLine two`"), "content newlines must be preserved exactly");
assert.ok(!multilineRendered.includes("Line one\n      Line two"), "renderer must not inject indentation into Journal content");
console.log("PASS  Journal renderer preserves multiline content whitespace exactly");

assert.equal(stableJson(normalizeJournalArticle(article)), stableJson(normalizeJournalArticle(article)), "stable comparison must be deterministic");
assert.deepEqual(fs.readFileSync(journalPath), beforeDisk, "regression must not modify live Journal data on disk");
console.log("Production untouched: yes (in-memory Journal apply regression only)");

const articleId = 25;
const validPr = {
  number: 611, state: "open", title: "Control Center Journal: #25 · Example",
  head: { ref: "cc-journal-25-202612022234", repo: { full_name: "hazardno-dot/playnice-site" } },
  base: { ref: "main" },
};
assert.equal(findOpenJournalApplyPr([validPr], 25, "hazardno-dot/playnice-site")?.number, 611);
assert.equal(findOpenJournalApplyPr([{ ...validPr, state: "closed" }], 25, "hazardno-dot/playnice-site"), null);
assert.equal(findOpenJournalApplyPr([{ ...validPr, head: { ...validPr.head, ref: "cc-journal-250-202612022234" } }], 25, "hazardno-dot/playnice-site"), null);
assert.equal(findOpenJournalApplyPr([{ ...validPr, head: { ...validPr.head, repo: { full_name: "elsewhere/repo" } } }], 25, "hazardno-dot/playnice-site"), null);
assert.equal(findOpenJournalApplyPr([{ ...validPr, base: { ref: "develop" } }], 25, "hazardno-dot/playnice-site"), null);
assert.throws(() => findOpenJournalApplyPr([validPr, { ...validPr, number: 612, head: { ...validPr.head, ref: "cc-journal-25-202612022240" } }], 25, "hazardno-dot/playnice-site"), /Multiple open Journal PRs/);
console.log("PASS  edited Journal draft recovers only one exact open PR, never an ambiguous or unrelated one");
