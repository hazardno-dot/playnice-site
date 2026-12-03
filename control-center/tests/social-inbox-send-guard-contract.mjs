import assert from "node:assert/strict";
import {replyFingerprint,claimReply,recordReplyOutcome} from "../lib/social-inbox-send-guard.mjs";
const claim={id:"fixture",state:"claimed",reply_sha256:replyFingerprint(" test ")};
assert.equal(claim.reply_sha256,replyFingerprint("test"));
assert.notEqual(replyFingerprint("test"),replyFingerprint("other"));
const res=(rows,status=200)=>new Response(JSON.stringify(rows),{status});
let used=false;
const fake=async()=>{if(used)return res([]);used=true;return res([claim],201);};
const outcomes=await Promise.all([claimReply(fake,claim),claimReply(fake,claim)]);
assert.equal(outcomes.filter(x=>x.claimed).length,1);
assert.equal((await claimReply(async()=>res({},503),claim)).claimed,false);
assert.equal((await claimReply(async()=>res([{id:"wrong",state:"claimed"}]),claim)).claimed,false);
assert.equal(await recordReplyOutcome(async()=>res([{id:claim.id,state:"sent"}]),claim.id,"sent","meta-1"),true);
assert.equal(await recordReplyOutcome(async()=>res([]),claim.id,"uncertain"),false);
console.log("PASS Inbox durable claim fixture, duplicate suppression and outcome confirmation");

assert.equal((await claimReply(async()=>res({code:"23505"},409),claim)).reason,"duplicate_or_unresolved");
assert.equal((await claimReply(async()=>res({code:"23503"},409),claim)).reason,"guard_unavailable");
