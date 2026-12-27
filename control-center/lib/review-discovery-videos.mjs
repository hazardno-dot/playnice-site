import {resolveChannels} from "./review-discovery-channels.mjs";
const videoId=id=>typeof id==="string"&&/^[A-Za-z0-9_-]{11}$/.test(id);
export async function discoverPage(fetcher,key,creatorId,cursor){
 const channels=await resolveChannels(fetcher,key);
 const channel=channels.find(c=>c.creatorId===creatorId&&c.status==="resolved");
 if(!channel)return {channel:null,items:[],nextPageToken:null};
 const request=async(path,params)=>{
  const u=new URL("https://www.googleapis.com/youtube/v3/"+path);
  u.search=new URLSearchParams(params).toString();
  const r=await fetcher(u.toString(),{headers:{"X-Goog-Api-Key":key,Accept:"application/json"},redirect:"error",signal:AbortSignal.timeout(7000)});
  if(!r.ok)throw Error("Metadata request failed");
  const d=await r.json();if(!Array.isArray(d?.items))throw Error("Invalid metadata response");return d;
 };
 const page=await request("playlistItems",{part:"contentDetails",playlistId:channel.uploadsPlaylistId,maxResults:"50",fields:"nextPageToken,items(contentDetails(videoId))",...(cursor?{pageToken:cursor}:{})});
 const ids=[...new Set(page.items.map(i=>i?.contentDetails?.videoId).filter(videoId))].slice(0,50);
 const details=ids.length?await request("videos",{part:"snippet,contentDetails,status",id:ids.join(","),fields:"items(id,snippet(title,description,channelId,publishedAt),contentDetails(duration),status(privacyStatus,uploadStatus))"}):{items:[]};
 const items=details.items.filter(v=>ids.includes(v?.id)&&v.snippet?.channelId===channel.channelId&&v.status?.privacyStatus==="public"&&v.status?.uploadStatus==="processed").map(v=>({id:v.id,title:v.snippet.title||"",description:v.snippet.description||"",publishedAt:v.snippet.publishedAt||"",duration:v.contentDetails?.duration||"",url:"https://www.youtube.com/watch?v="+v.id}));
 return {channel,items,nextPageToken:typeof page.nextPageToken==="string"?page.nextPageToken:null};
}
