const SUPABASE_URL=(process.env.SUPABASE_URL||"https://fsujznyfdrstinqexxgs.supabase.co").replace(/\/$/,"");
const SUPABASE_ANON_KEY=process.env.SUPABASE_ANON_KEY||"sb_publishable_XzvxcEV7Cye44oF4bRWxtQ_VUq9gcNN";
const slug=(value,max)=>typeof value==="string"&&value.length<=max&&/^[a-z0-9]+(-[a-z0-9]+)*$/.test(value);
const uuid=value=>typeof value==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
const safeUrl=value=>{try{if(typeof value!=="string"||value.length>700)return "";const u=new URL(value);return u.protocol==="https:"&&!u.username&&!u.password&&!u.port&&u.hostname.includes(".")?u.href:"";}catch{return "";}};
const platforms=["youtube","instagram","tiktok","website","other"];
const types=["review","mention","comparison","interview","article"];
const fields="id,creator_id,product_slug,title,source_url,platform,content_type,content_language,status,show_portrait,show_pdp,placement_type";
module.exports=async function handler(req,res){
 res.setHeader("Cache-Control","private, no-store, max-age=0");
 res.setHeader("X-Content-Type-Options","nosniff");
 if(req.method!=="GET"){res.setHeader("Allow","GET");return res.status(405).json({error:"Method not allowed"});}
 const {creator,product}=req.query||{};
 const hasCreator=creator!==undefined,hasProduct=product!==undefined;
 if(hasCreator===hasProduct||(hasCreator&&!slug(creator,100))||(hasProduct&&!slug(product,160)))return res.status(400).json({error:"Specify one valid creator or product slug"});
 const placement=hasCreator?"portrait":"pdp";
 // Temporary visual QA: fail closed outside Vercel Preview on the feature branch.
 // Never writes to Supabase and never impersonates actual creators.
 if(process.env.VERCEL_ENV==="preview"&&process.env.VERCEL_GIT_COMMIT_REF==="feature/global-voices-v1"&&hasProduct&&product==="sospiro-il-padrino"&&req.query?.gvDemo==="1"){
  return res.status(200).json({placement,connections:[],truncated:false,previewDemo:true});
 }

 const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),4000);
 try{
  const headers={apikey:SUPABASE_ANON_KEY};
  if(!SUPABASE_ANON_KEY.startsWith("sb_publishable_"))headers.Authorization="Bearer "+SUPABASE_ANON_KEY;
  const q=new URLSearchParams({select:fields,status:"eq.published",order:"id.asc",limit:"101"});
  q.set(hasCreator?"creator_id":"product_slug","eq."+(hasCreator?creator:product));
  q.set(hasCreator?"show_portrait":"show_pdp","eq.true");
  const response=await fetch(SUPABASE_URL+"/rest/v1/gv_fragrance_connections?"+q,{headers,signal:controller.signal});
  if(!response.ok)throw Error("Connections unavailable");
  const rows=await response.json();
  if(!Array.isArray(rows))throw Error("Invalid response");
  const valid=rows.filter(row=>row&&uuid(row.id)&&slug(row.creator_id,100)&&slug(row.product_slug,160)&&row.status==="published"&&(hasCreator?row.creator_id===creator&&row.show_portrait===true:row.product_slug===product&&row.show_pdp===true)&&safeUrl(row.source_url)&&typeof row.title==="string"&&row.title.trim()&&row.title.length<=180&&platforms.includes(row.platform)&&types.includes(row.content_type)&&typeof row.content_language==="string"&&/^[a-zA-Z0-9-]{2,12}$/.test(row.content_language)&&["editorial","reciprocal"].includes(row.placement_type)).slice(0,100);
  if(!valid.length)return res.status(200).json({placement,connections:[],truncated:rows.length>100});
  const ids=[...new Set(valid.map(row=>row.creator_id))];
  const profileQuery=new URLSearchParams({select:"id,name",id:"in.("+ids.join(",")+")"});
  const profileRes=await fetch(SUPABASE_URL+"/rest/v1/gv_public_profiles?"+profileQuery,{headers,signal:controller.signal});
  if(!profileRes.ok)throw Error("Profiles unavailable");
  const profiles=await profileRes.json();
  if(!Array.isArray(profiles))throw Error("Invalid profiles");
  const names=new Map(profiles.filter(p=>p&&ids.includes(p.id)&&typeof p.name==="string"&&p.name.trim()).map(p=>[p.id,p.name]));
  const connections=valid.filter(row=>names.has(row.creator_id)).map(row=>({id:row.id,creatorId:row.creator_id,creatorName:names.get(row.creator_id),productSlug:row.product_slug,title:row.title.trim(),url:safeUrl(row.source_url),platform:row.platform,contentType:row.content_type,language:row.content_language,placementType:row.placement_type}));
  return res.status(200).json({placement,connections,truncated:rows.length>100});
 }catch{return res.status(503).json({error:"Fragrance Connections unavailable"});}
 finally{clearTimeout(timer);}
};
