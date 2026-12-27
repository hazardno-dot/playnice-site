import assert from "node:assert/strict";
import {createHandler as videos} from "../server/review-discovery-videos.js";
import {createHandler as channels} from "../server/review-discovery-channels.js";
const uid="12345678-1234-1234-1234-123456789abc";
const env={VITE_SUPABASE_URL:"https://test.invalid",VITE_SUPABASE_PUBLISHABLE_KEY:"anon",YOUTUBE_DATA_API_KEY:"fixture-secret"};
for(const create of [videos,channels]){
 async function run({method="POST",token="fixture",admin=true,key=true,invalid=false}={}){
  let status,body;const headers={},calls=[];
  const res={setHeader(k,v){headers[k]=v;},status(n){status=n;return this;},json(v){body=v;}};
  const fetcher=async(url)=>{calls.push(url);if(url.includes("/auth/"))return {ok:true,json:async()=>({id:uid})};if(url.includes("/admin_users"))return {ok:true,json:async()=>admin?[{user_id:uid}]:[]};throw Error("fixture-secret");};
  await create({fetcher,env:{...env,YOUTUBE_DATA_API_KEY:key?env.YOUTUBE_DATA_API_KEY:""}})({method,headers:token?{authorization:"Bearer "+token}:{},body:{creatorId:invalid?"unknown":"eau-derica"}},res);
  assert.equal(headers["Cache-Control"],"private, no-store, max-age=0");assert.ok(!JSON.stringify(body).includes("fixture-secret"));return {status,calls};
 }
 let r=await run({method:"GET"});assert.equal(r.status,405);assert.equal(r.calls.length,0);
 r=await run({token:""});assert.equal(r.status,401);assert.equal(r.calls.length,0);
 r=await run({admin:false});assert.equal(r.status,403);assert.equal(r.calls.length,2);
 r=await run({key:false});assert.equal(r.status,503);assert.equal(r.calls.length,2);
 r=await run();assert.equal(r.status,502);
 if(create===videos){r=await run({invalid:true});assert.equal(r.status,400);assert.equal(r.calls.length,2);}
}
console.log("PASS: both discovery routes fail closed, no secret disclosure, invalid scope rejected");
