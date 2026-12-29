import {withDeadline} from "./review-discovery-usability.mjs";
// Cache pages are immutable and expire independently. Never advance through a gap.
export const ROOT_CURSOR=":root";
export function restoreCache(rows,channels,now=Date.now()){
 const state={};const ttl=21*86400000;
 for(const channel of channels.filter(c=>c.status==="resolved")){
  const pages=new Map(rows.filter(r=>r.creator_id===channel.creatorId&&Number.isFinite(Date.parse(r.fetched_at))&&Date.parse(r.fetched_at)>now-ttl&&Date.parse(r.fetched_at)<=now+60000).map(r=>[r.cursor_key,r]));
  let cursor=ROOT_CURSOR;const seen=new Set(),items=new Map();let oldest=null,complete=false,invalid=false;
  while(pages.has(cursor)&&!seen.has(cursor)){
   const row=pages.get(cursor),p=row.payload;
   if(p?.nextPageToken===ROOT_CURSOR||seen.has(p?.nextPageToken)||p?.nextPageToken===cursor){invalid=true;break;}
   if(p?.channel?.creatorId!==channel.creatorId||p.channel.channelId!==channel.channelId||!Array.isArray(p.items)||p.items.length>50||!(p.nextPageToken===null||typeof p.nextPageToken==="string"&&/^[A-Za-z0-9_=-]{1,512}$/.test(p.nextPageToken)))break;
   seen.add(cursor);oldest=oldest===null?Date.parse(row.fetched_at):Math.min(oldest,Date.parse(row.fetched_at));
   for(const v of p.items)if(typeof v?.id==="string"&&/^[A-Za-z0-9_-]{11}$/.test(v.id))items.set(v.id,v);
   if(!p.nextPageToken){complete=true;cursor=null;break;}cursor=p.nextPageToken;
  }
  if(!invalid&&seen.size&&!seen.has(cursor))state[channel.creatorId]={channel,items:[...items.values()],nextPageToken:cursor,complete,oldestFetchedAt:oldest};
 }
 return state;
}
export async function loadCache(client,channels){
 const ids=channels.filter(c=>c.status==="resolved").map(c=>c.creatorId);if(!ids.length)return {};const all=[];for(let offset=0;offset<10000;offset+=100){
  const {data,error}=await withDeadline(signal=>client.from("gv_discovery_cache_pages").select("creator_id,cursor_key,payload,fetched_at").in("creator_id",ids).order("creator_id").order("cursor_key").range(offset,offset+99).abortSignal(signal),20000,"Cache read");
  if(error)throw Error("Persistent cache unavailable.");all.push(...data);if(data.length<100)return restoreCache(all,channels);
 }throw Error("Cache page limit reached.");
}
export async function persistPage(client,id,cursor,page){
 if(page?.channel?.creatorId!==id||!Array.isArray(page.items)||page.items.length>50)throw Error("Invalid cache page.");
 const {error}=await withDeadline(signal=>client.from("gv_discovery_cache_pages").insert({creator_id:id,cursor_key:cursor||ROOT_CURSOR,payload:{channel:page.channel,items:page.items,nextPageToken:page.nextPageToken??null}}).abortSignal(signal),15000,"Cache write");
 if(error)throw Error("Cache write failed or another session already saved this page. Reload cache before continuing.");
}
export async function clearCache(client,ids){
 const {error}=await withDeadline(signal=>client.from("gv_discovery_cache_pages").delete().in("creator_id",ids).abortSignal(signal),20000,"Cache clear");
 if(error)throw Error("Cache clear failed.");
}
