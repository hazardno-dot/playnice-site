import assert from "node:assert/strict";
import {globalSearch} from "../lib/review-discovery-global.mjs";
import {createHandler} from "../server/review-discovery-global.js";
const id="abcdefghijk",channelId="UC"+"a".repeat(22);let calls=[];
const fetcher=async(url,opts)=>{const u=new URL(url);calls.push(u);assert.equal(opts.headers["X-Goog-Api-Key"],"secret");assert.ok(!url.includes("secret"));return {ok:true,json:async()=>u.pathname.endsWith("/search")?{items:[{id:{videoId:id}},{id:{videoId:id}}],nextPageToken:"NEXT"}:{items:[{id,snippet:{channelId,title:"Il Padrino"},status:{privacyStatus:"public",uploadStatus:"processed"}}]}}};
const r=await globalSearch(fetcher,"secret",{query:"Sospiro Il Padrino"});assert.equal(r.items.length,1);assert.equal(r.nextPageToken,"NEXT");assert.equal(calls.length,2);assert.equal(calls[0].searchParams.get("type"),"video");assert.equal(calls[0].searchParams.get("channelId"),null);
await assert.rejects(globalSearch(fetcher,"secret",{query:"x"}),RangeError);assert.equal(calls.length,2);
let status;const res={setHeader(){},status(n){status=n;return this;},json(){}};await createHandler({fetcher:()=>{throw Error("unexpected");},env:{}})({method:"POST",headers:{}},res);assert.equal(status,401);
console.log("PASS: global search scope, deduplication, bounded page, key isolation and authentication");
