import {createHmac} from "node:crypto";
import assert from "node:assert/strict";
import {PRODUCT_FIELDS,productRevisionDeleteQuery} from "../server/product-reconciliation-guard.mjs";
import {JOURNAL_FIELDS,journalRevisionDeleteQuery} from "../server/journal-reconciliation-guard.mjs";
import {SNAPSHOT_FIELDS,revisionDeleteQuery} from "../server/note-reconciliation-guard.mjs";
import {RECONCILE_FIELDS,reconcilePatchQuery} from "../server/social-reconciliation-guard.mjs";
const origin="http://127.0.0.1:3000";
const ts="2026-12-03T12:00:00.123456+00:00";
const id="00000000-0000-4000-8000-000000000001";
const payload={core:{name:"Čaj, \"quote\" & + % (a) \\ line\nnext"}};
const fill=(fields,values)=>({...Object.fromEntries(fields.map(k=>[k,null])),...values});
const admin="00000000-0000-4000-8000-000000000099";
const common={id,created_by:admin,created_at:ts,updated_at:ts,prepared_at:ts,apply_created_at:ts,review_status:"approved",apply_branch:"cc-fixture",apply_pr_number:12,baseline_snapshot:{kind:"new_product"},payload,approved_payload:payload};
const fixtures=[
 ["product_drafts",fill(PRODUCT_FIELDS,{...common,product_slug:"fixture"}),productRevisionDeleteQuery],
 ["journal_drafts",fill(JOURNAL_FIELDS,{...common,article_id:12,payload:{...payload,id:12},approved_payload:{...payload,id:12}}),journalRevisionDeleteQuery],
 ["note_drafts",fill(SNAPSHOT_FIELDS,{...Object.fromEntries(Object.entries(common).filter(([k])=>k!=="id")),note_key:"fixture",apply_branch:"cc-note-fixture-202612031200",baseline_snapshot:{source_sha:"a".repeat(40)},payload:{key:"fixture",srLabel:"Čaj",enLabel:"Tea",assetPath:"/note-map/fixture.webp"},approved_payload:{key:"fixture",srLabel:"Čaj",enLabel:"Tea",assetPath:"/note-map/fixture.webp"}}),revisionDeleteQuery],
];
async function rest(path,method="GET",body){
 const r=await fetch(origin+path.replace(/^\/rest\/v1/,""),{method,headers:{"Content-Type":"application/json",Prefer:"return=representation"},...(body===undefined?{}:{body:JSON.stringify(body)})});
 const raw=await r.text();assert.ok(r.ok,method+" "+path.slice(0,100)+" "+r.status+" "+raw.slice(0,400));return raw?JSON.parse(raw):null;
}
for(const [table,row,query] of fixtures){
 const key=table==="note_drafts"?"note_key":"id";
 const where="/"+table+"?"+key+"=eq."+row[key];
 for(const change of [{payload:{changed:true}},{review_status:"draft"},{apply_pr_number:13}]){
  await rest("/"+table,"POST",row);
  await rest(where,"PATCH",change);
  assert.equal((await rest(query(row),"DELETE")).length,0,table+" stale revision");
  assert.equal((await rest(where)).length,1);
  await rest(where,"DELETE");
 }
 await rest("/"+table,"POST",row);
 const results=await Promise.all([rest(query(row),"DELETE"),rest(query(row),"DELETE")]);
 assert.equal(results.reduce((n,r)=>n+r.length,0),1,table+" concurrent delete");
 console.log("PASS",table,"stale payload/status/PR and concurrent exact delete");
}
const event=fill(RECONCILE_FIELDS,{id,source_id:"fixture",status:"ready",channels:["instagram_feed","facebook"],updated_at:ts,approved_content:payload,payload,media:[]});
await rest("/social_events","POST",event);
const patch={status:"published",published_at:ts};
const updates=await Promise.all([rest(reconcilePatchQuery(event),"PATCH",patch),rest(reconcilePatchQuery(event),"PATCH",patch)]);
assert.equal(updates.reduce((n,r)=>n+r.length,0),1);
console.log("PASS social event conditional concurrent patch with array and JSON");
const [,j,query]=fixtures[1];
for(const size of [2000,10000,30000]){
 const p={...j.payload,content:{sr:"Čaj & + ".repeat(size/8),en:"x".repeat(size)}};
 const large={...j,payload:p,approved_payload:p};
 await rest("/journal_drafts","POST",large);
 const path=query(large);
 try{const rows=await rest(path,"DELETE");assert.equal(rows.length,1);console.log("LARGE_PAYLOAD",size,"url_bytes",Buffer.byteLength(path),"PASS");}
 catch(error){assert.equal((await rest("/journal_drafts?id=eq."+id)).length,1);await rest("/journal_drafts?id=eq."+id,"DELETE");console.log("LARGE_PAYLOAD",size,"url_bytes",Buffer.byteLength(path),"BLOCKED_PRESERVED",String(error).slice(0,180));}
}

const jwt=(sub,role="authenticated")=>{
 const head=Buffer.from(JSON.stringify({alg:"HS256",typ:"JWT"})).toString("base64url");
 const body=Buffer.from(JSON.stringify({sub,role})).toString("base64url");
 return head+"."+body+"."+createHmac("sha256","fixture-only-secret-at-least-32-characters").update(head+"."+body).digest("base64url");
};
async function rpc(name,body,token=jwt(admin),allowed=true){
 const response=await fetch(origin+"/rpc/"+name,{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+token},body:JSON.stringify(body)});
 const raw=await response.text();
 if(!allowed){assert.ok([401,403,404].includes(response.status),raw);return null;}
 assert.ok(response.ok,response.status+" "+raw.slice(0,300));return JSON.parse(raw);
}
for(const [table,row] of fixtures){
 const fn="cc_close_"+table.split("_")[0]+"_revision";
 const key=table==="note_drafts"?"note_key":"id",where="/"+table+"?"+key+"=eq."+row[key];
 for(const change of [{payload:{changed:true}},{review_status:"draft"},{apply_pr_number:13}]){
  await rest("/"+table,"POST",row);await rest(where,"PATCH",change);
  assert.equal((await rpc(fn,{expected:row})).length,0);
  await rest(where,"DELETE");
 }
 await rest("/"+table,"POST",row);
 await rpc(fn,{expected:row},jwt("00000000-0000-4000-8000-000000000098"),false);
 await rpc(fn,{expected:row},jwt(admin,"anon"),false);
 const both=await Promise.all([rpc(fn,{expected:row}),rpc(fn,{expected:row})]);
 assert.equal(both.reduce((n,x)=>n+x.length,0),1);
 console.log("PASS RPC",table,"stale, concurrent, non-admin and anon");
}
await rest("/social_events?id=eq."+id,"DELETE");
await rest("/social_events","POST",event);
const socialBody={expected:event,verified_published_at:ts};
const both=await Promise.all([rpc("cc_publish_social_revision",socialBody),rpc("cc_publish_social_revision",socialBody)]);
assert.equal(both.reduce((n,x)=>n+x.length,0),1);
for(const size of [2000,10000,30000]){
 const p={...j.payload,content:{sr:"Čaj & + ".repeat(size/8),en:"x".repeat(size)}};
 const large={...j,payload:p,approved_payload:p};
 await rest("/journal_drafts","POST",large);
 assert.equal((await rpc("cc_close_journal_revision",{expected:large})).length,1);
 console.log("PASS RPC LARGE_PAYLOAD",size,"body_bytes",Buffer.byteLength(JSON.stringify({expected:large})));
}
