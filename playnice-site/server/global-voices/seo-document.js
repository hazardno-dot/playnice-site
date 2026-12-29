// Server HTML, with the same public projection and launch guards as the JSON API.
// No private tables, user-supplied origins, or raw HTML from editorial content.
const {integrateShell,readShell}=require("./seo-shell");
const {indexingAllowed}=require("./indexing");
const editorialCopy=require("../../src/features/global-voices/editorialCopy.json");
const HOST="https://www.playniceshop.me";
const BASE=(process.env.SUPABASE_URL||"https://fsujznyfdrstinqexxgs.supabase.co").replace(/\/$/,"");
const ANON=process.env.SUPABASE_ANON_KEY||"sb_publishable_XzvxcEV7Cye44oF4bRWxtQ_VUq9gcNN";
const SECRET=process.env.GV_VOTING_SUPABASE_SECRET;
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const slug=(s,max=140)=>typeof s==="string"&&s.length<=max&&/^[a-z0-9]+(-[a-z0-9]+)*$/.test(s);
const lang=s=>typeof s==="string"&&s.length<=20&&/^[a-z]{2,3}(-[a-z0-9]{2,8})*$/.test(s);
function parseRoute(path){
 if(path===""||path===undefined)return {kind:"directory",path:"/global-voices"};
 if(typeof path!=="string"||path.length>180)return null;
 const p=path.replace(/\/$/,"").split("/");
 if(p.length===1&&slug(p[0],100)&&p[0]!=="art")return {kind:"portrait",creator:p[0],path:"/global-voices/"+p[0]};
 if(p.length===2&&p[0]==="art"&&slug(p[1]))return {kind:"article-alias",slug:p[1],path:"/global-voices/art/"+p[1]};
 if(p.length===3&&p[0]==="art"&&slug(p[1])&&lang(p[2]))return {kind:"article",slug:p[1],language:p[2],path:"/global-voices/art/"+p[1]+"/"+p[2]};
 return null;
}
const paragraphs=s=>String(s||"").split(/\n\s*\n/).filter(p=>p.trim()).map(p=>"<p>"+esc(p)+"</p>").join("");
const link=(path,label)=>'<a href="'+esc(path)+'">'+esc(label)+'</a>';
const description=s=>String(s||"").replace(/\s+/g," ").trim().slice(0,300);
const editorialSection=(content,label)=>"<section><h2>"+esc(label)+"</h2><h3>"+esc(content.title)+"</h3>"+(content.subtitle?"<p>"+esc(content.subtitle)+"</p>":"")+paragraphs(content.body)+"</section>";
function model(route,profiles=[],articles=[],portraitsEnabled=true){
 if(route.kind==="directory"){
  return {title:"Global Voices | PlayNice",description:"Different voices. One shared passion. Born in Montenegro. Built for the world.",path:route.path,language:"en",type:"website",body:"<h1>Global Voices.</h1><p>Different voices. One shared passion.</p>"+editorialSection(editorialCopy.en.manifesto,"The Manifesto")+"<ul>"+profiles.filter(p=>slug(p.id,100)).map(p=>"<li>"+(portraitsEnabled?link("/global-voices/"+p.id,p.name):esc(p.name))+"</li>").join("")+"</ul>"+editorialSection(editorialCopy.en.share,"Share Your Art")};
 }
 if(route.kind==="portrait"){
  const p=profiles.find(p=>p.id===route.creator);if(!p||typeof p.name!=="string"||typeof p.profile?.bio?.en!=="string")return null;
  return {title:p.name+" | Global Voices | PlayNice",description:description(p.profile.focus?.en||p.profile.bio.en),path:route.path,language:"en",type:"website",body:"<h1>"+esc(p.name)+"</h1>"+(p.profile.editorialTitle?.en?"<h2>"+esc(p.profile.editorialTitle.en)+"</h2>":"")+(p.profile.openingThought?.en?"<blockquote>"+esc(p.profile.openingThought.en)+"</blockquote>":"")+paragraphs(p.profile.bio.en),schema:{"@context":"https://schema.org","@type":"ProfilePage",mainEntity:{"@type":"Person",name:p.name},url:HOST+route.path}};
 }
 const a=articles.find(a=>a.slug===route.slug&&a.language===route.language);if(!a||typeof a.body_text!=="string"||typeof a.title!=="string"||!slug(a.creator_id,100))return null;
 const alternates=articles.filter(v=>v.slug===a.slug&&lang(v.language)).map(v=>({language:v.language,path:"/global-voices/art/"+v.slug+"/"+v.language}));
 return {title:a.title+" | Share Your Art | PlayNice",description:description(a.summary||a.body_text),path:route.path,language:a.language,type:"article",alternates,body:"<article><h1>"+esc(a.title)+"</h1><p>"+link("/global-voices/"+a.creator_id,a.author_name)+"</p>"+(a.kind==="translation"?"<p>Translation: "+esc(a.translator_credit)+"</p>":"")+paragraphs(a.body_text)+"</article><nav>"+alternates.map(v=>link(v.path,v.language)).join(" · ")+"</nav>",schema:{"@context":"https://schema.org","@type":"Article",headline:a.title,inLanguage:a.language,description:description(a.summary||a.body_text),mainEntityOfPage:HOST+route.path,author:{"@type":"Person",name:a.author_name,url:HOST+"/global-voices/"+a.creator_id},publisher:{"@type":"Organization",name:"PlayNice"},...(a.kind==="translation"&&a.translator_credit?{translator:{"@type":"Person",name:a.translator_credit}}:{})}};
}
function renderHtml(m,indexable=false){
 const canonical=HOST+m.path;
 return '<!doctype html><html lang="'+esc(m.language)+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(m.title)+'</title><meta name="description" content="'+esc(m.description)+'"><meta name="robots" content="'+(indexable?"index, follow":"noindex, follow")+'"><link rel="canonical" href="'+esc(canonical)+'"><meta property="og:type" content="'+esc(m.type)+'"><meta property="og:title" content="'+esc(m.title)+'"><meta property="og:description" content="'+esc(m.description)+'"><meta property="og:url" content="'+esc(canonical)+'">'+(m.alternates||[]).map(v=>'<link rel="alternate" hreflang="'+esc(v.language)+'" href="'+esc(HOST+v.path)+'">').join("")+(m.schema?'<script type="application/ld+json">'+JSON.stringify(m.schema).replace(/</g,"\\u003c")+'</script>':"")+'</head><body><main>'+m.body+'<p>'+link("/global-voices","Global Voices")+'</p></main></body></html>';
}
async function read(table,query,key,signal){
 if(!key)throw Error("Missing credential");
 const headers={apikey:key};if(!key.startsWith("sb_publishable_")&&!key.startsWith("sb_secret_"))headers.Authorization="Bearer "+key;
 const response=await fetch(BASE+"/rest/v1/"+table+"?"+new URLSearchParams(query),{headers,signal,cache:"no-store"});
 if(!response.ok)throw Error("Unavailable");const result=await response.json();if(!Array.isArray(result))throw Error("Invalid response");return result;
}
async function seoDocument(req,res,state){
 res.setHeader("Cache-Control","no-store, max-age=0");res.setHeader("X-Robots-Tag","noindex, follow");res.setHeader("X-Content-Type-Options","nosniff");res.setHeader("Content-Type","text/html; charset=utf-8");
 if(!["GET","HEAD"].includes(req.method)){res.setHeader("Allow","GET, HEAD");return res.status(405).end();}
 let route=parseRoute(req.query?.gvPath);
 const legacy=req.query?.art;
 if(route?.kind==="directory"&&legacy!==undefined){route=slug(legacy)&&(!req.query.artLang||lang(req.query.artLang))?parseRoute("art/"+legacy+(req.query.artLang?"/"+req.query.artLang:"")):null;}
 const send=(status,m)=>{const indexable=status===200&&req.query?.gvShell==="1"&&["directory","portrait"].includes(route?.kind)&&indexingAllowed(state);let html=renderHtml(m,indexable);if(req.query?.gvShell==="1"){try{html=integrateShell(readShell(),html);}catch{res.status(503);return req.method==="HEAD"?res.end():res.send(renderHtml({title:"Global Voices | PlayNice",description:"Temporarily unavailable.",path:route?.path||"/global-voices",language:"en",type:"website",body:"<h1>Temporarily unavailable.</h1>"}));}}res.setHeader("X-Robots-Tag",indexable?"index, follow":"noindex, follow");res.status(status);return req.method==="HEAD"?res.end():res.send(html);};
 const unavailable=status=>send(status,{title:"Global Voices | PlayNice",description:"Content unavailable.",path:route?.path||"/global-voices",language:"en",type:"website",body:"<h1>Content unavailable.</h1>"});
 if(!route)return unavailable(404);if(!state)return unavailable(503);
 if(!state.master_enabled||!(route.kind==="directory"?state.directory_enabled:state.portraits_enabled))return unavailable(404);
 if((route.kind==="article"||route.kind==="article-alias")&&(!state.guest_enabled||process.env.GV_GUEST_ARTICLES_ENABLED!=="true"))return unavailable(404);
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),4000);
 try{
  let profiles=[],articles=[];
  if(route.kind==="directory")profiles=await read("gv_public_profiles",{select:"id,name",order:"id.asc",limit:"1000"},ANON,controller.signal);
  if(route.kind==="portrait")profiles=await read("gv_public_profiles",{select:"id,name,profile",id:"eq."+route.creator,limit:"1"},ANON,controller.signal);
  if(route.kind==="article"||route.kind==="article-alias")articles=await read("gv_public_guest_articles",{select:"slug,creator_id,author_name,language,kind,title,summary,body_text,translator_credit",slug:"eq."+route.slug,order:"language.asc",limit:"1000"},SECRET,controller.signal);
  if(route.kind==="article-alias"){const selected=articles.find(a=>a.slug===route.slug&&a.kind==="original"&&lang(a.language))||articles.find(a=>a.slug===route.slug&&lang(a.language));if(!selected)return unavailable(404);res.setHeader("Location",HOST+"/global-voices/art/"+route.slug+"/"+selected.language);return res.status(302).end();}
  const m=model(route,profiles,articles,state.portraits_enabled);return m?send(200,m):unavailable(404);
 }catch{return unavailable(503);}finally{clearTimeout(timer);}
}
module.exports={parseRoute,model,renderHtml,seoDocument};
