import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { auditSeasonalGreeting, parseSeasonalGreeting, renderSeasonalGreeting } from "../../playnice-site/src/features/seasonal-greeting/seasonalGreetingContract.mjs";
const source = readFileSync(new URL("../../playnice-site/src/features/seasonal-greeting/seasonalGreeting.generated.js", import.meta.url), "utf8");
const live = parseSeasonalGreeting(source);
assert.deepEqual(auditSeasonalGreeting(live).errors, []);
assert.equal(renderSeasonalGreeting(live), source);
assert.deepEqual(parseSeasonalGreeting(renderSeasonalGreeting(live)), live);
for (const patch of [{enabled:"true"}, {endsAt:live.startsAt}, {startsAt:"2027-01-01T00:00:00"}, {standardMs:0}, {greetingMs:20000}, {copy:{sr:{title:"x".repeat(26),subtitle:"test"},en:live.copy.en}}]) {
  assert.ok(auditSeasonalGreeting({...live,...patch}).errors.length);
  assert.throws(()=>renderSeasonalGreeting({...live,...patch}));
}
assert.throws(()=>parseSeasonalGreeting(source+"console.log('unexpected')"));
assert.deepEqual(auditSeasonalGreeting({...live,enabled:false}).errors, []);
for (const action of ["openShop","openGlobalVoices","openExhibition","openJournal","openCommunity"]) {
  const value = {...live,action};
  assert.deepEqual(auditSeasonalGreeting(value).errors, []);
  assert.equal(parseSeasonalGreeting(renderSeasonalGreeting(value)).action,action);
}
assert.ok(auditSeasonalGreeting({...live,action:"openProduct"}).errors.length);
assert.ok(auditSeasonalGreeting({...live,action:"https://example.com"}).errors.length);
assert.deepEqual(auditSeasonalGreeting({...live,action:"none"}).payload,live);
console.log("PASS seasonal CTA validation and generated config roundtrip");
