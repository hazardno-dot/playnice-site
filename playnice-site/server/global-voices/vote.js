const {validateJsonBody}=require("./request-validation");
const {createHmac,randomBytes,timingSafeEqual}=require("node:crypto");
// Production community activation requires both Launch Control and server environment configuration.
const COOKIE="__Host-pn_gv";
const tokenPattern=/^[a-f0-9]{64}$/;
const sign=(secret,token)=>createHmac("sha256",secret).update("gv-cookie-v1:"+token).digest("hex");
function readToken(req,secret){
  const entry=String(req.headers.cookie||"").split(";").map(s=>s.trim()).find(s=>s.startsWith(COOKIE+"="));
  const [token,signature,extra]=String(entry||"").slice(COOKIE.length+1).split(".");
  if(extra!==undefined||!tokenPattern.test(token||"")||!tokenPattern.test(signature||""))return null;
  return timingSafeEqual(Buffer.from(signature,"hex"),Buffer.from(sign(secret,token),"hex"))?token:null;
}
module.exports=async function handler(req,res){
  res.setHeader("Cache-Control","private, no-store, max-age=0");
  res.setHeader("X-Content-Type-Options","nosniff");
  if(!["GET","POST"].includes(req.method)){res.setHeader("Allow","GET, POST");return res.status(405).json({status:"invalid"});}
  const secret=String(process.env.GV_VOTER_HMAC_SECRET||"");
  const key=String(process.env.GV_VOTING_SUPABASE_SECRET||"");
  const base=String(process.env.SUPABASE_URL||"https://fsujznyfdrstinqexxgs.supabase.co").replace(/\/$/,"");
  if(secret.length<32||!key||process.env.GV_VOTING_ENABLED!=="true")return res.status(503).json({status:"unavailable"});
  let token=readToken(req,secret);
  let name="gv_vote_totals",body={p_voter:token?createHmac("sha256",secret).update("gv-voter-v1:"+token).digest("hex"):null};
  if(req.method==="POST"){
    const origin=String(req.headers.origin||"");
    const host=String(req.headers.host||"");
    if(!host||origin!=="https://"+host||!/^application\/json(?:\s*;|$)/i.test(String(req.headers["content-type"]||"")))return res.status(403).json({status:"invalid"});
    const invalid=validateJsonBody(req,1024,["creatorId","active"]);if(invalid)return res.status(invalid).json({status:"invalid"});
    const input=req.body;
    if(!input||typeof input!=="object"||Array.isArray(input)||typeof input.creatorId!=="string"||input.creatorId.length>100||!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(input.creatorId)||typeof input.active!=="boolean")return res.status(400).json({status:"invalid"});
    if(!token){
      token=randomBytes(32).toString("hex");
      res.setHeader("Set-Cookie",COOKIE+"="+token+"."+sign(secret,token)+"; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=31536000");
    }
    name="gv_set_vote";
    body={p_creator:input.creatorId,p_voter:createHmac("sha256",secret).update("gv-voter-v1:"+token).digest("hex"),p_active:input.active};
  }
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),4000);
  try{
    const headers={apikey:key,"Content-Type":"application/json"};
    if(!key.startsWith("sb_secret_"))headers.Authorization="Bearer "+key;
    const response=await fetch(base+"/rest/v1/rpc/"+name,{method:"POST",headers,body:JSON.stringify(body),signal:controller.signal});
    if(!response.ok)throw Error("RPC unavailable");
    const data=await response.json();
    if(req.method==="GET"){
      if(!Array.isArray(data))throw Error("Invalid totals");
      return res.status(200).json({status:"ok",totals:data.map(x=>({creatorId:x.creator_id,votes:Number(x.votes),active:x.active===true}))});
    }
    const status=data?.status;
    if(status==="rate_limited"){res.setHeader("Retry-After","60");return res.status(429).json({status});}
    if(status==="unavailable")return res.status(409).json({status});
    if(status!=="ok")return res.status(400).json({status:"invalid"});
    return res.status(200).json({status:"ok",votes:Number(data.votes),active:data.active===true});
  }catch{return res.status(503).json({status:"unavailable"});}
  finally{clearTimeout(timer);}
};
