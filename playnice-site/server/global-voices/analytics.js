const {validateJsonBody}=require("./request-validation");
const {createHmac}=require("node:crypto");
const {isIP}=require("node:net");
// Production-only analytics intake. No browser identifiers or raw IP storage.
// Activation requires both the production GV_ANALYTICS_ENABLED environment flag and Launch Control.
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const connectionUuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
module.exports=async function handler(req,res){
 res.setHeader("Cache-Control","private, no-store, max-age=0");
 res.setHeader("X-Content-Type-Options","nosniff");
 if(!["GET","POST"].includes(req.method)){res.setHeader("Allow","GET, POST");return res.status(405).json({status:"invalid"});}
 const key=String(process.env.GV_VOTING_SUPABASE_SECRET||"");
 const secret=String(process.env.GV_VOTER_HMAC_SECRET||"");
 const enabled=process.env.VERCEL_ENV==="production"&&process.env.GV_ANALYTICS_ENABLED==="true"&&!!key&&secret.length>=32;
 if(req.method==="GET")return res.status(200).json({enabled});
 if(!enabled)return res.status(503).json({status:"unavailable"});
 const headers=req.headers||{};
 const host=String(headers.host||"");
 if(!["www.playniceshop.me","playniceshop.me"].includes(host)||headers.origin!=="https://"+host)return res.status(403).json({status:"invalid"});
 if(!/^application\/json(?:\s*;|$)/i.test(String(headers["content-type"]||"")))return res.status(415).json({status:"invalid"});
 const invalid=validateJsonBody(req,1024,["eventId","connectionId","placement","kind"]);if(invalid)return res.status(invalid).json({status:"invalid"});
 const input=req.body;
 if(!input||typeof input!=="object"||Array.isArray(input)||Object.keys(input).length!==4||!["eventId","connectionId","placement","kind"].every(k=>Object.prototype.hasOwnProperty.call(input,k)))return res.status(400).json({status:"invalid"});
 if(typeof input.eventId!=="string"||!uuid.test(input.eventId)||typeof input.connectionId!=="string"||!connectionUuid.test(input.connectionId)||!["portrait","pdp"].includes(input.placement)||!["impression","click"].includes(input.kind))return res.status(400).json({status:"invalid"});
 // Use Vercel's platform-provided IP header only; fail closed if absent or malformed.
 const ip=String(headers["x-vercel-forwarded-for"]||"").trim();
 if(!isIP(ip))return res.status(403).json({status:"invalid"});
 const day=new Date().toISOString().slice(0,10);
 const bucket=createHmac("sha256",secret).update("gv-analytics-rate-v1:"+day+":"+ip).digest("hex");
 const base=String(process.env.SUPABASE_URL||"https://fsujznyfdrstinqexxgs.supabase.co").replace(/\/$/,"");
 const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),3500);
 try{
  const rpcHeaders={apikey:key,"Content-Type":"application/json"};
  if(!key.startsWith("sb_secret_"))rpcHeaders.Authorization="Bearer "+key;
  const response=await fetch(base+"/rest/v1/rpc/gv_record_guarded_connection_event",{method:"POST",headers:rpcHeaders,signal:controller.signal,body:JSON.stringify({p_event:input.eventId,p_connection:input.connectionId,p_placement:input.placement,p_kind:input.kind,p_bucket:bucket})});
  if(!response.ok)throw Error("Unavailable");
  const data=await response.json();
  if(data?.status==="rate_limited"){res.setHeader("Retry-After","60");return res.status(429).json({status:"rate_limited"});}
  if(data?.status==="invalid")return res.status(400).json({status:"invalid"});
  if(data?.status==="unavailable")return res.status(409).json({status:"unavailable"});
  if(data?.status!=="received")throw Error("Unavailable");
  return res.status(200).json({status:"received"});
 }catch{return res.status(503).json({status:"unavailable"});}
 finally{clearTimeout(timer);}
};
