import assert from "node:assert/strict";
import {stageMediaAtomic} from "../server/create-product-media-apply.js";
const files=Array.from({length:5},(_,i)=>({path:"image-"+i,content:"YQ=="}));
for(const existing of [false,true]){
 const calls=[];const branch="stage";const readRef=async b=>b==="main"?{object:{sha:"base"}}:existing?{object:{sha:"old"}}:null;
 const github=async(p,o={})=>{calls.push([p,o]);if(p.includes("/git/commits/"))return {tree:{sha:"base-tree"}};return {sha:p.endsWith("/trees")?"new-tree":"new-sha"};};
 await stageMediaAtomic({github,readRef,repoPath:"/repo",branch,baseSha:"base",files,slug:"test"});
 assert.equal(calls.filter(([p])=>p.endsWith("/blobs")).length,5);
 assert.equal(calls.filter(([p])=>p.endsWith("/trees")).length,1);
 assert.equal(calls.filter(([p])=>p.endsWith("/commits")).length,1);
 const writes=calls.filter(([p])=>p.includes("/git/refs"));
 assert.equal(writes.length,1);assert.equal(writes[0][1].method,existing?"PATCH":"POST");
 assert.equal(calls.some(([p])=>p.includes("/contents/")),false);
}
console.log("PASS atomic staging: five blobs, one tree, one commit, one ref write");
