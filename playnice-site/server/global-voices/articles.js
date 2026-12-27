// Only read the whitelisted projection; never access private article or permission tables.
const URL_BASE=process.env.SUPABASE_URL||"https://fsujznyfdrstinqexxgs.supabase.co";
const KEY=process.env.GV_VOTING_SUPABASE_SECRET;
const validSlug=s=>typeof s==="string"&&s.length<=140&&/^[a-z0-9]+(-[a-z0-9]+)*$/.test(s);
module.exports=async function(req,res){
 res.setHeader("Cache-Control","no-store, max-age=0");res.setHeader("X-Content-Type-Options","nosniff");
 if(req.method!=="GET"){res.setHeader("Allow","GET");return res.status(405).json({error:"Method not allowed"});}
 const {slug,creator}=req.query||{};
 if((slug!==undefined&&!validSlug(slug))||(creator!==undefined&&!validSlug(creator))||(slug!==undefined&&creator!==undefined))return res.status(400).json({error:"Invalid article filter"});
 // No public access until launch infrastructure and DB grants have been reviewed.
 if(process.env.GV_GUEST_ARTICLES_ENABLED!=="true")return res.status(200).json({articles:[],enabled:false,truncated:false});
 if(!KEY)return res.status(503).json({error:"Articles unavailable"});
 const fields="slug,creator_id,author_name,language,kind,title,summary,translator_credit,source_language,selected_at"+(slug?",body_text":"");
 const query=new URLSearchParams({select:fields,order:"selected_at.desc,slug.asc,language.asc",limit:"101"});
 if(slug)query.set("slug","eq."+slug);if(creator)query.set("creator_id","eq."+creator);
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),4000);
 try{
  const headers={apikey:KEY};if(!KEY.startsWith("sb_secret_"))headers.Authorization="Bearer "+KEY;
  const response=await fetch(URL_BASE+"/rest/v1/gv_public_guest_articles?"+query,{headers,signal:controller.signal});
  if(!response.ok)throw Error("Unavailable");const rows=await response.json();if(!Array.isArray(rows))throw Error("Invalid response");
  const articles=rows.slice(0,100).map(row=>Object.fromEntries(fields.split(",").map(k=>[k,row[k]])));
  return res.status(200).json({articles,enabled:true,truncated:rows.length>100});
 }catch{return res.status(503).json({error:"Articles unavailable"});}finally{clearTimeout(timer);}
};
