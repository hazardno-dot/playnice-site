import assert from "node:assert/strict";
import {createHandler,PILOT_IDS} from "../server/review-discovery-pilot.js";
const uid="12345678-1234-1234-1234-123456789abc";
const env={VITE_SUPABASE_URL:"https://test.invalid",VITE_SUPABASE_PUBLISHABLE_KEY:"anon",YOUTUBE_DATA_API_KEY:"fixture-secret"};
async function test({method="POST",token="fixture",admin=true,key=true,upstream=200,fail=false}={}){
 const calls=[];let status,body;const headers={};
 const fetcher=async(url,options)=>{
  calls.push({url,options});
  if(url.includes("/auth/"))return {ok:true,json:async()=>({id:uid})};
  if(url.includes("/admin_users"))return {ok:true,json:async()=>admin?[{user_id:uid}]:[]};
  if(fail)throw Error("fixture-secret");
  return {ok:upstream===200,status:upstream,json:async()=>({items:[{id:PILOT_IDS[0],snippet:{title:"Fixture",channelTitle:"Author"},status:{privacyStatus:"public"}},{id:PILOT_IDS[1],status:{privacyStatus:"private"}}]})};
 };
 const res={setHeader:(k,v)=>headers[k]=v,status:n=>{status=n;return res;},json:b=>{body=b;return b;}};
 await createHandler({fetcher,env:{...env,YOUTUBE_DATA_API_KEY:key?env.YOUTUBE_DATA_API_KEY:""}})({method,headers:token?{authorization:"Bearer "+token}:{},query:{id:"untrusted"},body:{id:"untrusted"}},res);
 assert.equal(headers["Cache-Control"],"private, no-store, max-age=0");
 assert.ok(!JSON.stringify(body).includes("fixture-secret"));
 return {calls,status,body};
}
let r=await test({method:"GET"});assert.equal(r.status,405);assert.equal(r.calls.length,0);
r=await test({token:""});assert.equal(r.status,401);assert.equal(r.calls.length,0);
r=await test({admin:false});assert.equal(r.status,403);assert.equal(r.calls.length,2);
r=await test({key:false});assert.equal(r.status,503);assert.equal(r.calls.length,2);
r=await test();assert.equal(r.status,200);assert.equal(r.calls.length,3);assert.equal(r.body.items.length,6);assert.equal(r.body.items[0].available,true);assert.equal(r.body.items[1].available,false);
const call=r.calls[2];assert.equal(new URL(call.url).searchParams.get("id"),PILOT_IDS.join(","));assert.ok(!call.url.includes("fixture-secret"));assert.equal(call.options.headers["X-Goog-Api-Key"],"fixture-secret");assert.equal(call.options.redirect,"error");
r=await test({upstream:403});assert.equal(r.status,502);assert.equal(r.body.upstreamStatus,403);
r=await test({fail:true});assert.equal(r.status,502);
console.log("PASS: Review Discovery pilot authorization, fixed batch, secret isolation, missing/private items and upstream failures");
