// Read-only pilot. No arbitrary queries, database writes or publication.
export const PILOT_IDS = Object.freeze(["GPC1h9X3GfM","VdIlkEB9X8Q","gDROoFttVbI","uaCSynFfPpc","quAIa5PaQ9g","wCWlz6uMMnM"]);
export function createHandler({fetcher=globalThis.fetch,env=process.env}={}) {
 return async function handler(req,res) {
  res.setHeader("Cache-Control","private, no-store, max-age=0");
  res.setHeader("X-Content-Type-Options","nosniff");
  const send=(status,body)=>res.status(status).json(body);
  if(req.method!=="POST"){res.setHeader("Allow","POST");return send(405,{error:"Method not allowed"});}
  const header=req.headers?.authorization;
  const token=typeof header==="string"&&header.startsWith("Bearer ")?header.slice(7):"";
  if(!token)return send(401,{error:"Missing admin session."});
  const base=env.VITE_SUPABASE_URL,anon=env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if(!base||!anon)return send(503,{error:"Admin authentication is unavailable."});
  const headers={apikey:anon,Authorization:"Bearer "+token};
  try {
   const userRes=await fetcher(base+"/auth/v1/user",{headers,redirect:"error",signal:AbortSignal.timeout(5000)});
   if(!userRes.ok)return send(401,{error:"Invalid admin session."});
   const user=await userRes.json();
   if(typeof user?.id!=="string"||!/^[0-9a-f-]{36}$/i.test(user.id))return send(401,{error:"Invalid admin session."});
   const adminRes=await fetcher(base+"/rest/v1/admin_users?select=user_id&limit=1&user_id=eq."+encodeURIComponent(user.id),{headers,redirect:"error",signal:AbortSignal.timeout(5000)});
   if(!adminRes.ok)return send(403,{error:"Admin authorization failed."});
   const admins=await adminRes.json();
   if(!Array.isArray(admins)||!admins.some(a=>a.user_id===user.id))return send(403,{error:"Admin authorization failed."});
   const key=env.YOUTUBE_DATA_API_KEY;
   if(!key)return send(503,{error:"YouTube integration is not configured."});
   const url=new URL("https://www.googleapis.com/youtube/v3/videos");
   url.search=new URLSearchParams({part:"snippet,contentDetails,status",id:PILOT_IDS.join(","),fields:"items(id,snippet(title,description,channelId,channelTitle,publishedAt),contentDetails(duration),status(privacyStatus,uploadStatus))"}).toString();
   const response=await fetcher(url.toString(),{headers:{"X-Goog-Api-Key":key,Accept:"application/json"},redirect:"error",signal:AbortSignal.timeout(8000)});
   if(!response.ok)return send(502,{error:"YouTube metadata request failed.",upstreamStatus:response.status});
   const data=await response.json();
   if(!Array.isArray(data?.items))return send(502,{error:"Unexpected YouTube response."});
   const items=PILOT_IDS.map(id=>{
    const item=data.items.find(v=>v?.id===id);
    if(!item||item.status?.privacyStatus!=="public")return {id,available:false};
    const s=item.snippet||{};
    return {id,available:true,url:"https://www.youtube.com/shorts/"+id,title:s.title||"",description:s.description||"",channelId:s.channelId||"",channelTitle:s.channelTitle||"",publishedAt:s.publishedAt||"",duration:item.contentDetails?.duration||"",uploadStatus:item.status?.uploadStatus||""};
   });
   return send(200,{ok:true,mode:"metadata_only",items});
  } catch {return send(502,{error:"Metadata lookup unavailable."});}
 };
}
export default createHandler();
