import {CHANNELS} from "../lib/review-discovery-channels.mjs";
import {discoverPage} from "../lib/review-discovery-videos.mjs";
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
   const {creatorId,cursor}=req.body||{};
   if(!CHANNELS.some(c=>c.creatorId===creatorId)||!(cursor==null||typeof cursor==="string"&&/^[A-Za-z0-9_=-]{1,512}$/.test(cursor)))return send(400,{error:"Invalid creator or page token."});
   const result=await discoverPage(fetcher,key,creatorId,cursor);
   return send(200,{ok:true,mode:"video_discovery_only",...result});
  }catch{return send(502,{error:"Video discovery unavailable."});}
 };
}
export default createHandler();
