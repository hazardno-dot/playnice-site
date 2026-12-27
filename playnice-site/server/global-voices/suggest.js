const {validateJsonBody}=require("./request-validation");
const {createHmac,randomBytes,timingSafeEqual}=require("node:crypto");
const COOKIE="__Host-pn_gvs";
const tokenPattern=/^[a-f0-9]{64}$/;
const requestPattern=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const sign=(secret,token)=>createHmac("sha256",secret).update("gv-suggestion-cookie-v1:"+token).digest("hex");
function readToken(req,secret){
 const entry=String(req.headers.cookie||"").split(";").map(s=>s.trim()).find(s=>s.startsWith(COOKIE+"="));
 const [token,signature,extra]=String(entry||"").slice(COOKIE.length+1).split(".");
 if(extra!==undefined||!tokenPattern.test(token||"")||!tokenPattern.test(signature||""))return null;
 return timingSafeEqual(Buffer.from(signature,"hex"),Buffer.from(sign(secret,token),"hex"))?token:null;
}
function normalizeChannel(value){
 if(typeof value!=="string"||value.length>500)return null;
 try{
  const url=new URL(value.trim());
  if(url.protocol!=="https:"||url.username||url.password||url.port||!url.hostname.includes(".")||url.hostname.endsWith(".local")||/^\d+(\.\d+){3}$/.test(url.hostname))return null;
  url.hash="";
  for(const key of Array.from(url.searchParams.keys()))if(/^utm_/i.test(key)||["fbclid","igsh","si","gclid"].includes(key.toLowerCase()))url.searchParams.delete(key);
  url.searchParams.sort();
  const host=url.hostname.toLowerCase().replace(/^www\./,"");
  const key=host+url.pathname.replace(/\/+$/,"")+url.search;
  if(url.href.length>500||key.length>500)return null;
  return {url:url.href,key};
 }catch{return null;}
}
module.exports=async function handler(req,res){
 res.setHeader("Cache-Control","private, no-store, max-age=0");
 res.setHeader("X-Content-Type-Options","nosniff");
 if(!["GET","POST"].includes(req.method)){res.setHeader("Allow","GET, POST");return res.status(405).json({status:"invalid"});}
 const secret=String(process.env.GV_VOTER_HMAC_SECRET||"");
 const key=String(process.env.GV_VOTING_SUPABASE_SECRET||"");
 if(process.env.GV_SUGGESTIONS_ENABLED!=="true"||secret.length<32||!key)return res.status(503).json({status:"unavailable"});
 if(req.method==="GET")return res.status(200).json({status:"ok"});
 if(String(req.headers.origin||"")!=="https://"+String(req.headers.host||"")||!req.headers.host||!/^application\/json(?:\s*;|$)/i.test(String(req.headers["content-type"]||"")))return res.status(403).json({status:"invalid"});
 const invalid=validateJsonBody(req,4096,["name","reason","channelUrl","requestId","language"]);if(invalid)return res.status(invalid).json({status:"invalid"});
 const input=req.body;
 if(!input||typeof input!=="object"||Array.isArray(input))return res.status(400).json({status:"invalid"});
 const name=typeof input.name==="string"?input.name.trim():"";
 const reason=typeof input.reason==="string"?input.reason.trim():null;
 const channel=normalizeChannel(input.channelUrl);
 if(name.length<2||name.length>100||reason===null||reason.length>500||!channel||typeof input.requestId!=="string"||!requestPattern.test(input.requestId)||!["en","sr"].includes(input.language))return res.status(400).json({status:"invalid"});
 let token=readToken(req,secret);
 if(!token){
  token=randomBytes(32).toString("hex");
  res.setHeader("Set-Cookie",COOKIE+"="+token+"."+sign(secret,token)+"; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=31536000");
 }
 const hash=createHmac("sha256",secret).update("gv-suggestion-v1:"+token).digest("hex");
 const base=String(process.env.SUPABASE_URL||"https://fsujznyfdrstinqexxgs.supabase.co").replace(/\/$/,"");
 const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),4000);
 try{
  const headers={apikey:key,"Content-Type":"application/json"};
  if(!key.startsWith("sb_secret_"))headers.Authorization="Bearer "+key;
  const response=await fetch(base+"/rest/v1/rpc/gv_submit_creator_suggestion",{method:"POST",headers,signal:controller.signal,body:JSON.stringify({p_name:name,p_url:channel.url,p_key:channel.key,p_reason:reason,p_hash:hash,p_request:input.requestId,p_language:input.language})});
  if(!response.ok)throw Error("Unavailable");
  const data=await response.json();
  if(data?.status==="rate_limited"){res.setHeader("Retry-After","86400");return res.status(429).json({status:"rate_limited"});}
  if(data?.status==="invalid")return res.status(400).json({status:"invalid"});
  if(data?.status!=="received")throw Error("Unavailable");
  return res.status(200).json({status:"received"});
 }catch{return res.status(503).json({status:"unavailable"});}
 finally{clearTimeout(timer);}
};
