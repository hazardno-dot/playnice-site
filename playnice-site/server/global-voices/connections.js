const SUPABASE_URL=(process.env.SUPABASE_URL||"https://fsujznyfdrstinqexxgs.supabase.co").replace(/\/$/,"");
const SUPABASE_ANON_KEY=process.env.SUPABASE_ANON_KEY||"sb_publishable_XzvxcEV7Cye44oF4bRWxtQ_VUq9gcNN";
const slug=(value,max)=>typeof value==="string"&&value.length<=max&&/^[a-z0-9]+(-[a-z0-9]+)*$/.test(value);
const uuid=value=>typeof value==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
const safeUrl=value=>{try{if(typeof value!=="string"||value.length>700)return "";const u=new URL(value);return u.protocol==="https:"&&!u.username&&!u.password&&!u.port&&u.hostname.includes(".")?u.href:"";}catch{return "";}};
const {originalSource}=require("../../src/features/global-voices/reviewSource.cjs");
const manifest=require("../../src/features/global-voices/publishedPdpManifest.json");
const {seedFor,gatePdpRows}=require("../../src/features/global-voices/pdpManifestGate.cjs");
const platforms=["youtube","instagram","tiktok","website","other"];
const types=["review","mention","comparison","interview","article"];
const fields="id,creator_id,product_slug,title,source_url,platform,content_type,content_language,status,show_portrait,show_pdp,placement_type,editorial_priority,verified_at";
module.exports=async function handler(req,res){
 res.setHeader("Cache-Control","private, no-store, max-age=0");
 res.setHeader("X-Content-Type-Options","nosniff");
 if(req.method!=="GET"){res.setHeader("Allow","GET");return res.status(405).json({error:"Method not allowed"});}
 const {creator,product}=req.query||{};
 const hasCreator=creator!==undefined,hasProduct=product!==undefined;
 if(hasCreator===hasProduct||(hasCreator&&!slug(creator,100))||(hasProduct&&!slug(product,160)))return res.status(400).json({error:"Specify one valid creator or product slug"});
 const placement=hasCreator?"portrait":"pdp";
 const allowed=hasProduct?seedFor(product,manifest):[];
 if(hasProduct&&!allowed.length)return res.status(200).json({placement,connections:[],truncated:false});
 const allowedIds=hasProduct?"in.("+allowed.map(r=>r.id).join(",")+")":null;
 const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),4000);
 try{
  const headers={apikey:SUPABASE_ANON_KEY};
  if(!SUPABASE_ANON_KEY.startsWith("sb_publishable_"))headers.Authorization="Bearer "+SUPABASE_ANON_KEY;
  const q=new URLSearchParams({select:fields,status:"eq.published",order:"editorial_priority.asc,id.asc",verified_at:"not.is.null",limit:"101"});
  q.set(hasCreator?"creator_id":"product_slug","eq."+(hasCreator?creator:product));
  q.set(hasCreator?"show_portrait":"show_pdp","eq.true");
  if(hasProduct)q.set("id",allowedIds);
  const profileQuery=new URLSearchParams({select:"id,name"});
  if(hasCreator)profileQuery.set("id","eq."+creator);
  let rpcRows=null;
  if(hasProduct){const rpc=await fetch(SUPABASE_URL+"/rest/v1/rpc/gv_public_pdp_reviews?"+new URLSearchParams({p_product:product,id:allowedIds,order:"editorial_priority.asc,id.asc",limit:"101"}),{headers,signal:controller.signal});if(rpc.ok){rpcRows=await rpc.json();if(!Array.isArray(rpcRows))throw Error("Invalid PDP reviews");}else{const failure=await rpc.json().catch(()=>({}));if(rpc.status!==404||failure.code!=="PGRST202")throw Error("PDP reviews unavailable");}}
  const [response,profileRes]=rpcRows!==null?[{ok:true,json:async()=>rpcRows},{ok:true,json:async()=>rpcRows.map(r=>({id:r.creator_id,name:r.creator_name}))}]:await Promise.all([
   fetch(SUPABASE_URL+"/rest/v1/gv_fragrance_connections?"+q,{headers,signal:controller.signal}),
   fetch(SUPABASE_URL+"/rest/v1/gv_public_profiles?"+profileQuery,{headers,signal:controller.signal})
  ]);
  if(!response.ok)throw Error("Connections unavailable");
  const rows=await response.json();
  if(!Array.isArray(rows))throw Error("Invalid response");
  const valid=rows.filter(row=>row&&uuid(row.id)&&slug(row.creator_id,100)&&slug(row.product_slug,160)&&row.status==="published"&&Number.isInteger(row.editorial_priority)&&row.editorial_priority>=1&&row.editorial_priority<=100&&typeof row.verified_at==="string"&&Number.isFinite(Date.parse(row.verified_at))&&(hasCreator?row.creator_id===creator&&row.show_portrait===true:row.product_slug===product&&row.show_pdp===true)&&originalSource(row.source_url,row.platform)&&typeof row.title==="string"&&row.title.trim()&&row.title.length<=180&&platforms.includes(row.platform)&&types.includes(row.content_type)&&typeof row.content_language==="string"&&/^[a-zA-Z0-9-]{2,12}$/.test(row.content_language)&&["editorial","reciprocal"].includes(row.placement_type)).slice(0,100);
  if(!valid.length)return res.status(200).json({placement,connections:[],truncated:rows.length>100});
  const ids=[...new Set(valid.map(row=>row.creator_id))];
  if(!profileRes.ok)throw Error("Profiles unavailable");
  const profiles=await profileRes.json();
  if(!Array.isArray(profiles))throw Error("Invalid profiles");
  const names=new Map(profiles.filter(p=>p&&ids.includes(p.id)&&typeof p.name==="string"&&p.name.trim()).map(p=>[p.id,p.name]));
  const connections=valid.filter(row=>names.has(row.creator_id)).map(row=>({id:row.id,creatorId:row.creator_id,creatorName:names.get(row.creator_id),productSlug:row.product_slug,title:row.title.trim(),url:safeUrl(row.source_url),platform:row.platform,contentType:row.content_type,language:row.content_language,placementType:row.placement_type}));
  return res.status(200).json({placement,connections:placement==="pdp"?gatePdpRows(product,connections,manifest):connections,truncated:placement==="portrait"&&rows.length>100});
 }catch{return res.status(503).json({error:"Fragrance Connections unavailable"});}
 finally{clearTimeout(timer);}
};
