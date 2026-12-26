// Independent dynamic sitemap. Existing Shop sitemap stays untouched.
const HOST="https://www.playniceshop.me";
const base=(process.env.SUPABASE_URL||"https://fsujznyfdrstinqexxgs.supabase.co").replace(/\/$/,"");
const anon=process.env.SUPABASE_ANON_KEY||"sb_publishable_XzvxcEV7Cye44oF4bRWxtQ_VUq9gcNN";
const secret=process.env.GV_VOTING_SUPABASE_SECRET;
const slug=(s,max=140)=>typeof s==="string"&&s.length<=max&&/^[a-z0-9]+(-[a-z0-9]+)*$/.test(s);
const lang=s=>typeof s==="string"&&s.length<=20&&/^[a-z]{2,3}(-[a-z0-9]{2,8})*$/.test(s);
const escape=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"}[c]));
// Release interlock: enable only together with verified server-side indexing.
const INDEXING_READY=false;
function buildPaths(state,profiles,articles,ready){
 if(!ready||!state?.master_enabled)return [];
 const paths=new Set();
 if(state.directory_enabled)paths.add("/global-voices");
 if(state.portraits_enabled)for(const p of profiles){if(!slug(p.id,100))throw Error("Invalid profile");paths.add("/global-voices/"+p.id);}
 if(state.portraits_enabled&&state.guest_enabled)for(const a of articles){if(!slug(a.slug)||!lang(a.language))throw Error("Invalid article");paths.add("/global-voices/art/"+a.slug+"/"+a.language);}
 return [...paths].sort();
}
function xml(paths){
 return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+paths.map(p=>"  <url><loc>"+escape(HOST+p)+"</loc></url>").join("\n")+"\n</urlset>\n";
}
async function rows(table,fields,order,key,signal){
 if(!key)throw Error("Missing credential");
 const headers={apikey:key};if(!key.startsWith("sb_publishable_")&&!key.startsWith("sb_secret_"))headers.Authorization="Bearer "+key;
 const result=[];
 for(let offset=0;offset<50000;offset+=500){
  const query=new URLSearchParams({select:fields,order,offset:String(offset),limit:"500"});
  const response=await fetch(base+"/rest/v1/"+table+"?"+query,{headers,signal,cache:"no-store"});
  if(!response.ok)throw Error("Unavailable");const page=await response.json();
  if(!Array.isArray(page)||page.length>500)throw Error("Invalid response");
  result.push(...page);if(page.length<500)return result;
 }
 throw Error("Sitemap limit exceeded");
}
async function sitemap(req,res,state){
 res.setHeader("Cache-Control","no-store, max-age=0");res.setHeader("X-Content-Type-Options","nosniff");
 res.setHeader("Content-Type","application/xml; charset=utf-8");
 if(!["GET","HEAD"].includes(req.method)){res.setHeader("Allow","GET, HEAD");return res.status(405).end();}
 const send=(status,paths)=>{res.status(status);return req.method==="HEAD"?res.end():res.send(xml(paths));};
 if(!state)return send(503,[]);
 if(!INDEXING_READY||process.env.GV_INDEXING_ENABLED!=="true"||!state.master_enabled)return send(200,[]);
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),4000);
 try{
  const [profiles,articles]=await Promise.all([
   state.portraits_enabled?rows("gv_public_profiles","id","id.asc",anon,controller.signal):[],
   state.portraits_enabled&&state.guest_enabled&&process.env.GV_GUEST_ARTICLES_ENABLED==="true"?rows("gv_public_guest_articles","slug,language","slug.asc,language.asc",secret,controller.signal):[]
  ]);
  const paths=buildPaths(state,profiles,articles,true);
  if(paths.length>50000)throw Error("Sitemap limit exceeded");
  return send(200,paths);
 }catch{return send(503,[]);}finally{clearTimeout(timer);}
}
module.exports={sitemap,buildPaths,xml,INDEXING_READY};
