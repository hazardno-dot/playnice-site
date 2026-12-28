export async function globalSearch(fetcher,key,{query,cursor=null}){
 const q=typeof query==="string"?query.trim():"";
 if(q.length<3||q.length>180||/[\x00-\x1f\x7f]/.test(q)||!(cursor===null||typeof cursor==="string"&&/^[A-Za-z0-9_=-]{1,512}$/.test(cursor)))throw new RangeError("Invalid search query or page token.");
 const request=async(path,params)=>{
  const url=new URL("https://www.googleapis.com/youtube/v3/"+path);
  url.search=new URLSearchParams(params).toString();
  const response=await fetcher(url.toString(),{headers:{"X-Goog-Api-Key":key,Accept:"application/json"},redirect:"error",signal:AbortSignal.timeout(8000)});
  if(!response.ok){const e=Error("YouTube search unavailable.");e.upstreamStatus=response.status;throw e;}
  const data=await response.json();if(!Array.isArray(data?.items))throw Error("Invalid response.");return data;
 };
 const found=await request("search",{part:"snippet",type:"video",order:"relevance",maxResults:"50",q,fields:"nextPageToken,items(id(videoId))",...(cursor?{pageToken:cursor}:{})});
 const ids=[...new Set(found.items.map(v=>v?.id?.videoId).filter(id=>typeof id==="string"&&/^[A-Za-z0-9_-]{11}$/.test(id)))].slice(0,50);
 const details=ids.length?await request("videos",{part:"snippet,contentDetails,status",id:ids.join(","),fields:"items(id,snippet(title,description,channelId,channelTitle,publishedAt),contentDetails(duration),status(privacyStatus,uploadStatus))"}):{items:[]};
 const byId=new Map(details.items.map(v=>[v.id,v]));
 const items=ids.map(id=>byId.get(id)).filter(v=>v?.status?.privacyStatus==="public"&&v.status.uploadStatus==="processed"&&/^UC[A-Za-z0-9_-]{22}$/.test(v.snippet?.channelId||"")).map(v=>({id:v.id,title:v.snippet.title||"",description:v.snippet.description||"",channelId:v.snippet.channelId,channelTitle:v.snippet.channelTitle||"",publishedAt:v.snippet.publishedAt||"",duration:v.contentDetails?.duration||"",url:"https://www.youtube.com/watch?v="+v.id}));
 return {items,nextPageToken:typeof found.nextPageToken==="string"&&found.nextPageToken!==cursor?found.nextPageToken:null};
}
