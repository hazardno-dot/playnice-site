import assert from "node:assert/strict";
import {CHANNELS} from "../lib/review-discovery-channels.mjs";
import {discoverPage} from "../lib/review-discovery-videos.mjs";
const a=CHANNELS.find(c=>c.creatorId==="eau-derica"),id=a.id;
const ids=["aaaaaaaaaaa","bbbbbbbbbbb","ccccccccccc"];
const item=x=>({id:x,snippet:{title:"Fixture"},contentDetails:{relatedPlaylists:{uploads:"UU"+x.slice(2)}}});
const calls=[];
const fetcher=async(url,opts)=>{const u=new URL(url);calls.push(u);assert.equal(opts.headers["X-Goog-Api-Key"],"secret");assert.ok(!url.includes("secret"));
 let items=[],nextPageToken;
 if(u.pathname.endsWith("/channels")){const h=u.searchParams.get("forHandle"),c=CHANNELS.find(x=>x.handle===h);items=h?[item(c.id||"UC"+String(CHANNELS.indexOf(c)).repeat(22))]:u.searchParams.get("id").split(",").map(item);}
 if(u.pathname.endsWith("/playlistItems")){assert.equal(u.searchParams.get("playlistId"),"UU"+id.slice(2));assert.equal(u.searchParams.get("maxResults"),"50");items=[...ids,ids[0],"invalid"].map(videoId=>({contentDetails:{videoId}}));nextPageToken="NEXT";}
 if(u.pathname.endsWith("/videos")){assert.equal(u.searchParams.get("id"),ids.join(","));items=ids.map((v,i)=>({id:v,snippet:{channelId:i===1?"wrong":id,title:"Fixture"},status:{privacyStatus:i===2?"private":"public",uploadStatus:"processed"}}));}
 return {ok:true,json:async()=>({items,nextPageToken})};};
const r=await discoverPage(fetcher,"secret",a.creatorId,null);assert.equal(r.items.length,1);assert.equal(r.items[0].id,ids[0]);assert.equal(r.nextPageToken,"NEXT");assert.equal(calls.length,9);
console.log("PASS: paginated creator uploads, bounded requests, source identity, deduplication and public status");
