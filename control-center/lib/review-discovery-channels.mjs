// Curated source references from Global Voices portraits; lookup is not ownership attestation.
export const CHANNELS=Object.freeze([
 {creatorId:"daniel-rene",name:"Daniel René",id:"UCPt9IJf4w02VqT2ttrVJFEg",source:"https://www.youtube.com/channel/UCPt9IJf4w02VqT2ttrVJFEg",reviewRequired:true},
 {creatorId:"eau-derica",name:"Eau D’ Erica",id:"UCzi8yTLv2_lF22VqwfteRLA",handle:"@eauderica",source:"https://www.youtube.com/@eauderica"},
 {creatorId:"visionary-fragrances",name:"Visionary Fragrances",id:"UC48Dfj7aBwggC21qD0YGreg",source:"https://www.youtube.com/channel/UC48Dfj7aBwggC21qD0YGreg"},
 {creatorId:"noel-deyzel",name:"Noel Deyzel",handle:"@noeldeyzelfragrances",source:"https://www.youtube.com/@noeldeyzelfragrances"},
 {creatorId:"hamza-saab",name:"Hamza Saab",id:"UCmCiNRRSXNR38_i3l6HqW0Q",handle:"@HamzaSaab",source:"https://www.youtube.com/@HamzaSaab"},
 {creatorId:"ag-fragrances",name:"AG Fragrances",id:"UCNrJ8eqhHZAlTEENgGEUx7g",handle:"@aromagicbyaa",source:"https://www.youtube.com/@aromagicbyaa"},
 {creatorId:"the-tanya-sway",name:"The Tanya Sway",handle:"@thetanyasway",source:"https://www.youtube.com/@thetanyasway"},
 {creatorId:"gents-scents",name:"Gents Scents",handle:"@GentsScents",source:"https://www.youtube.com/@GentsScents"},
 {creatorId:"curlyfragrance",name:"CurlyFragrance",id:"UCcwPIKNTMO5S-Vd7z-RrIhg",source:"https://www.youtube.com/channel/UCcwPIKNTMO5S-Vd7z-RrIhg"}
].map(Object.freeze));
const validId=x=>typeof x==="string"&&/^UC[A-Za-z0-9_-]{22}$/.test(x);
const validPlaylist=(x,id)=>typeof x==="string"&&x==="UU"+id.slice(2);
export async function resolveChannels(fetcher,key){
 const query=async params=>{
  const u=new URL("https://www.googleapis.com/youtube/v3/channels");
  u.search=new URLSearchParams({part:"snippet,contentDetails,statistics",fields:"items(id,snippet(title,customUrl),contentDetails(relatedPlaylists(uploads)),statistics(videoCount))",...params}).toString();
  const r=await fetcher(u.toString(),{headers:{"X-Goog-Api-Key":key,Accept:"application/json"},redirect:"error",signal:AbortSignal.timeout(7000)});
  if(!r.ok)throw Error("Channel lookup failed");
  const d=await r.json();if(!Array.isArray(d?.items))throw Error("Invalid channel response");return d.items;
 };
 const ids=CHANNELS.filter(c=>c.id).map(c=>c.id);
 const direct=await query({id:ids.join(",")});
 const handleResults=await Promise.all(CHANNELS.filter(c=>c.handle).map(async c=>({creatorId:c.creatorId,items:await query({forHandle:c.handle})})));
 const rows=CHANNELS.map(c=>{
  const base={creatorId:c.creatorId,name:c.name,source:c.source,ownershipVerified:false};
  if(!c.id&&!c.handle)return {...base,status:"source_required"};
  const a=c.id?direct.find(x=>x.id===c.id):null;
  const b=c.handle?handleResults.find(x=>x.creatorId===c.creatorId)?.items:null;
  if(c.handle&&b?.length!==1)return {...base,status:"unresolved_handle"};
  if(c.id&&!a)return {...base,status:"unresolved_id"};
  if(a&&b&&a.id!==b[0].id)return {...base,status:"source_conflict"};
  const item=a||b?.[0];
  const uploads=item?.contentDetails?.relatedPlaylists?.uploads;
  if(!validId(item?.id)||!validPlaylist(uploads,item.id))return {...base,status:"invalid_metadata"};
  return {...base,status:"resolved",channelId:item.id,channelTitle:item.snippet?.title||"",uploadsPlaylistId:uploads,publicVideoCount:/^\d+$/.test(String(item.statistics?.videoCount??""))&&Number.isSafeInteger(Number(item.statistics.videoCount))?Number(item.statistics.videoCount):null,reviewRequired:true};
 });
 const counts=new Map();for(const r of rows)if(r.channelId)counts.set(r.channelId,(counts.get(r.channelId)||0)+1);
 return rows.map(r=>r.channelId&&counts.get(r.channelId)>1?{creatorId:r.creatorId,name:r.name,source:r.source,ownershipVerified:false,status:"duplicate_channel"}:r);
}
