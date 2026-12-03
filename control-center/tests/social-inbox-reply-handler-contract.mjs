import assert from "node:assert/strict";
const savedEnv={...process.env},savedFetch=globalThis.fetch;
try {
Object.assign(process.env,{VITE_SUPABASE_URL:"https://fixture.invalid",VITE_SUPABASE_PUBLISHABLE_KEY:"fixture",META_FACEBOOK_PAGE_ID:"fixture-page",META_PAGE_ACCESS_TOKEN:"fixture-token",META_SYSTEM_USER_ACCESS_TOKEN:"",VERCEL_ENV:"production"});
const {default:handler}=await import("../server/social-inbox-reply.js?isolated-handler-fixture");
let claims=new Map(), sends=0, mode="success", inboundReads=0;
const ok=(v,status=200)=>new Response(JSON.stringify(v),{status});
const inbound={id:"inbound",sent_at:new Date(Date.now()-1000).toISOString()};
globalThis.fetch=async(url,init={})=>{
const u=new URL(url),method=init.method||"GET",body=init.body?JSON.parse(init.body):null;
if(u.hostname==="graph.facebook.com"){assert.equal(method,"POST");assert.equal(u.pathname.split("/").at(-1),"messages");sends++;if(mode==="uncertain")throw Error("fixture lost response");return ok({message_id:"fixture-meta"});}
assert.equal(u.hostname,"fixture.invalid");
const table=u.pathname.split("/").at(-1);
if(table==="admin_users")return ok([{user_id:"admin"}]);
if(table==="social_inbox_threads")return method==="GET"?ok([{id:"thread",platform:"facebook",participant_id:"fixture-recipient",metadata:{}}]):ok([]);
if(table==="social_inbox_messages"){if(method==="POST"){if(mode==="storage")throw Error("fixture local storage");return ok([{id:"stored"}]);}inboundReads++;return ok([mode==="stale"&&inboundReads>1?{...inbound,id:"new"}:inbound]);}
if(table==="social_inbox_send_attempts"){
if(method==="POST"){if(mode==="unavailable")return ok({},503);const key=body.source_message_id+body.reply_sha256;if(claims.has(key))return ok({code:"23505"},409);claims.set(key,body);return ok([body],201);}
const id=u.searchParams.get("id").slice(3),row=[...claims.values()].find(x=>x.id===id);if(!row||row.state!=="claimed")return ok([]);Object.assign(row,body);return ok([row]);}
throw Error("unexpected fixture request "+u.pathname);
};
const invoke=async(extra={})=>{let result;const res={status(s){return {json(b){result={status:s,body:b};return result;}}}};await handler({method:"POST",headers:{authorization:"Bearer fixture"},body:{thread_id:"thread",text:"fixture reply",approved:true,...extra}},res);return result;};
const reset=m=>{claims=new Map();sends=0;mode=m;inboundReads=0;};
reset("success");const both=await Promise.all([invoke(),invoke()]);assert.deepEqual(both.map(x=>x.status).sort(),[200,409]);assert.equal(sends,1);
reset("uncertain");assert.equal((await invoke()).body.delivery_uncertain,true);assert.equal((await invoke()).status,409);assert.equal(sends,1);
reset("storage");assert.equal((await invoke()).body.sent,true);assert.equal((await invoke()).status,409);assert.equal(sends,1);
reset("unavailable");assert.equal((await invoke()).status,503);assert.equal(sends,0);
reset("stale");assert.equal((await invoke()).status,409);assert.equal(sends,0);
reset("success");assert.equal((await invoke({expected_source_message_id:"older-message"})).status,409);assert.equal(sends,0);assert.equal((await invoke({expected_source_message_id:"inbound"})).status,200);assert.equal(sends,1);
reset("success");process.env.VERCEL_ENV="preview";assert.equal((await invoke()).status,403);assert.equal(sends,0);
console.log("PASS Inbox handler concurrency, uncertain delivery, post-send storage failure, stale inbound, unavailable ledger and preview block");
} finally {globalThis.fetch=savedFetch;for(const key of Object.keys(process.env))if(!(key in savedEnv))delete process.env[key];Object.assign(process.env,savedEnv);}
