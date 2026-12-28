import assert from "node:assert/strict";
import {scanBatch} from "../lib/review-discovery-batch.mjs";
const calls=[];const fetchPage=async(id,cursor)=>{calls.push([id,cursor]);return {channel:{creatorId:id,channelId:id},items:[{id:"same"},{id:cursor||"first"}],nextPageToken:cursor?null:"NEXT"};};
let r=await scanBatch({ids:["a","b"],depth:3,fetchPage});assert.equal(r.progress.pages,4);assert.equal(r.state.a.items.length,3);assert.equal(r.state.b.complete,true);assert.deepEqual(calls.map(x=>x[0]),["a","b","a","b"]);
r=await scanBatch({ids:["a"],depth:1,fetchPage});r=await scanBatch({ids:["a"],depth:1,initial:r.state,fetchPage});assert.equal(r.state.a.complete,true);
r=await scanBatch({ids:["a","b"],depth:3,fetchPage,shouldStop:()=>true});assert.equal(r.progress.pages,0);assert.equal(r.progress.stopped,true);
r=await scanBatch({ids:["a","b"],depth:3,fetchPage:async(id,c)=>{if(id==="a")throw Error("failed");return fetchPage(id,c);}});assert.equal(r.errors.length,1);assert.equal(r.state.b.complete,true);
console.log("PASS: bounded fair batch scan, resume, cancellation, deduplication and error isolation");
