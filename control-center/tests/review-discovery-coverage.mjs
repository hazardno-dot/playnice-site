import assert from "node:assert/strict";
import {channelCoverage} from "../lib/review-discovery-coverage.mjs";
import {scanBatch} from "../lib/review-discovery-batch.mjs";
assert.deepEqual(channelCoverage({publicVideoCount:100},{items:Array(25)}),{scanned:25,total:100,complete:false,remaining:75,percent:25});
assert.equal(channelCoverage({publicVideoCount:100},{items:[],complete:true}).remaining,null);
assert.equal(channelCoverage({},{}).total,null);
let n=0;const fetchPage=async(id)=>({channel:{creatorId:id,channelId:id},items:[{id:String(++n)}],nextPageToken:String(n)});
let r=await scanBatch({ids:["a","b"],depth:0,fetchPage});assert.equal(r.progress.pages,100);assert.equal(r.progress.limitReached,true);assert.equal(r.state.a.items.length,50);
r=await scanBatch({ids:["a"],depth:0,fetchPage:async id=>({channel:{creatorId:id,channelId:id},items:[],nextPageToken:null})});assert.equal(r.progress.pages,1);assert.equal(r.state.a.complete,true);
console.log("PASS coverage and bounded full archive scan");

assert.equal(r.progress.archiveComplete,true);assert.equal(r.progress.limitReached,false);
r=await scanBatch({ids:["a"],depth:0,fetchPage,shouldStop:()=>true});assert.equal(r.progress.archiveComplete,false);assert.equal(r.progress.stopped,true);
r=await scanBatch({ids:["a"],depth:0,fetchPage:async()=>{throw Error("fixture");}});assert.equal(r.progress.archiveComplete,false);assert.equal(r.progress.failed,true);
r=await scanBatch({ids:["a","b"],depth:0,fetchPage:async id=>({channel:{creatorId:id,channelId:id},items:[],nextPageToken:null})});assert.equal(r.progress.archiveComplete,true);assert.equal(r.progress.pages,2);
