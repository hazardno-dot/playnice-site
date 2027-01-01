import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {auditSeasonalGreeting,parseSeasonalGreeting,renderSeasonalGreeting,auditSeasonalCampaigns,parseSeasonalCampaigns,renderSeasonalCampaigns,resolveCampaignPhase} from "../../playnice-site/src/features/seasonal-greeting/seasonalGreetingContract.mjs";
const source=readFileSync(new URL("../../playnice-site/src/features/seasonal-greeting/seasonalGreeting.generated.js",import.meta.url),"utf8");
const live=parseSeasonalCampaigns(source);
assert.deepEqual(auditSeasonalCampaigns(live).errors,[]);
assert.deepEqual(parseSeasonalCampaigns(renderSeasonalCampaigns(live)),live);
const fixture={id:"new-year-test",enabled:true,startsAt:"2027-01-01T00:00:00+01:00",endsAt:"2027-01-04T00:00:00+01:00",standardMs:10000,greetingMs:6000,copy:{sr:{title:"Test",subtitle:"Test"},en:{title:"Test",subtitle:"Test"}}};
assert.deepEqual(parseSeasonalGreeting(renderSeasonalGreeting(fixture)),fixture);
for(const patch of [{enabled:"true"},{endsAt:fixture.startsAt},{startsAt:"2027-01-01T00:00:00"},{standardMs:0},{greetingMs:20000},{copy:{sr:{title:"x".repeat(26),subtitle:"test"},en:fixture.copy.en}},{action:"openProduct"},{action:"https://example.com"}]){
 assert.ok(auditSeasonalGreeting({...fixture,...patch}).errors.length);
 assert.throws(()=>renderSeasonalGreeting({...fixture,...patch}));
}
assert.throws(()=>parseSeasonalCampaigns(source+"console.log('unexpected')"));
const second={...fixture,id:"global-voices-test",priority:20,action:"openGlobalVoices",endsAt:"2027-01-08T00:00:00+01:00"};
const collection={version:2,campaigns:[second,{...fixture,priority:1}]};
assert.deepEqual(auditSeasonalCampaigns(collection).errors,[]);
assert.ok(auditSeasonalCampaigns({version:2,campaigns:[fixture,fixture]}).errors.length);
assert.ok(auditSeasonalCampaigns({version:2,campaigns:[{...fixture,priority:-1}]}).errors.length);
const now=Date.parse(fixture.startsAt);
const phase=(offset,available=true)=>resolveCampaignPhase(collection,now+offset,now,available).campaign?.id||null;
assert.equal(phase(0),null);assert.equal(phase(9999),null);assert.equal(phase(10000),fixture.id);assert.equal(phase(16000),null);assert.equal(phase(26000),second.id);assert.equal(phase(32000),null);assert.equal(phase(26000,false),fixture.id);
const expiry=Date.parse(fixture.endsAt);
assert.equal(resolveCampaignPhase(collection,expiry,now).campaign,null);
assert.equal(resolveCampaignPhase(collection,expiry+10000,now).campaign.id,second.id);
assert.equal(resolveCampaignPhase(collection,Date.parse(second.endsAt),now).campaign,null);
assert.equal(resolveCampaignPhase({version:2,campaigns:[]},now,now).nextMs,null);
console.log("PASS seasonal CTA legacy, collection validation, rotation, gate and expiry");
