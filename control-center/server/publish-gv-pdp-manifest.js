import vm from "node:vm";
import {createHash} from "node:crypto";
import {originalSource} from "../../playnice-site/src/features/global-voices/reviewSource.cjs";
const REPO="/repos/hazardno-dot/playnice-site";
const PATH="playnice-site/src/features/global-voices/publishedPdpManifest.json";
const CATALOG="playnice-site/src/data/products/index.js";
const BRANCH="cc-gv-pdp-manifest";
const slug=s=>typeof s==="string"&&s.length<=160&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s);
export function buildManifest(rows,profiles,catalog,flags){
 const result={version:1,products:{}};
 if(!flags||!["master_enabled","portraits_enabled","pdp_enabled"].every(k=>typeof flags[k]==="boolean"))throw Error("Invalid launch state");
 if(!flags.master_enabled||!flags.portraits_enabled||!flags.pdp_enabled)return result;
 const names=new Map(profiles.filter(p=>slug(p.id)&&typeof p.name==="string"&&p.name.trim()).map(p=>[p.id,p.name.trim()]));
 const seen=new Set();
 for(const r of rows.filter(r=>r&&typeof r.id==="string").sort((a,b)=>a.editorial_priority-b.editorial_priority||a.id.localeCompare(b.id))){
  if(!r||typeof r.id!=="string"||!/^[0-9a-f-]{36}$/i.test(r.id)||seen.has(r.id)||!slug(r.product_slug)||!catalog.has(r.product_slug)||!names.has(r.creator_id)||r.status!=="published"||r.show_pdp!==true||!Number.isFinite(Date.parse(r.verified_at))||!Number.isInteger(r.editorial_priority)||r.editorial_priority<1||r.editorial_priority>100||!originalSource(r.source_url,r.platform)||!["review","mention","comparison","interview","article"].includes(r.content_type)||!["editorial","reciprocal"].includes(r.placement_type))continue;
  const list=result.products[r.product_slug]??(result.products[r.product_slug]=[]);
  if(list.length<3){seen.add(r.id);list.push({id:r.id,creatorId:r.creator_id,creatorName:names.get(r.creator_id),productSlug:r.product_slug,platform:r.platform,contentType:r.content_type,placementType:r.placement_type});}
 }
 result.products=Object.fromEntries(Object.entries(result.products).sort(([a],[b])=>a.localeCompare(b)));
 return result;
}
export function catalogFromSource(source){
 const sandbox={};vm.runInNewContext(source.replace(/export\s+const\s+/g,"const ")+"\n;globalThis.__catalog=products;",sandbox,{timeout:1000});
 const list=Array.from(sandbox.__catalog||[],p=>p.slug);
 if(!list.length||list.some(x=>!slug(x))||new Set(list).size!==list.length)throw Error("Invalid main catalog");
 return new Set(list);
}
const serialize=x=>JSON.stringify(x,null,2)+"\n";
const digest=x=>createHash("sha256").update(x).digest("hex");
export function publishingStage(pr,check){
 if(pr.state==="closed"&&!pr.merged)return "closed";
 const state=check?.state;
 if(state==="failure"||state==="error")return "failed";
 if(state==="success")return pr.merged?"production_build_ready":"awaiting_merge";
 return pr.merged?"production_pending":"preview_pending";
}
export function createHandler({fetcher=globalThis.fetch,env=process.env}={}){
 return async function handler(req,res){
  res.setHeader("Cache-Control","private, no-store, max-age=0");res.setHeader("X-Content-Type-Options","nosniff");
  const send=(status,body)=>res.status(status).json(body);
  if(req.method!=="POST"){res.setHeader("Allow","POST");return send(405,{error:"Method not allowed"});}
  const token=typeof req.headers?.authorization==="string"&&req.headers.authorization.startsWith("Bearer ")?req.headers.authorization.slice(7):"";
  if(!token)return send(401,{error:"Missing admin session."});
  const base=env.VITE_SUPABASE_URL,anon=env.VITE_SUPABASE_PUBLISHABLE_KEY,githubToken=env.GITHUB_TOKEN;
  if(!base||!anon||!githubToken)return send(503,{error:"Publishing configuration unavailable."});
  const authHeaders={apikey:anon,Authorization:"Bearer "+token};
  const publicHeaders={apikey:anon,...(!anon.startsWith("sb_publishable_")?{Authorization:"Bearer "+anon}:{})};
  const sb=(p,headers)=>fetcher(base+p,{headers,redirect:"error",cache:"no-store",signal:AbortSignal.timeout(5000)});
  const gh=async(p,method="GET",body)=>{const response=await fetcher("https://api.github.com"+REPO+p,{method,headers:{Authorization:"Bearer "+githubToken,Accept:"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28","Content-Type":"application/json"},redirect:"error",signal:AbortSignal.timeout(8000),...(body?{body:JSON.stringify(body)}:{})});if(!response.ok){const e=Error("GitHub request failed");e.status=response.status;throw e;}return response.json();};
  const read=async(table,query)=>{const response=await sb("/rest/v1/"+table+"?"+new URLSearchParams(query),publicHeaders);if(!response.ok)throw Error("Public projection unavailable");const rows=await response.json();if(!Array.isArray(rows))throw Error("Invalid public projection");return rows;};
  const flags=async()=>{const rows=await read("gv_launch_control",{select:"master_enabled,portraits_enabled,pdp_enabled",singleton:"eq.true"});if(rows.length!==1)throw Error("Missing launch configuration");return rows[0];};
  try{
   const userRes=await sb("/auth/v1/user",authHeaders);if(!userRes.ok)return send(401,{error:"Invalid admin session."});const user=await userRes.json();
   if(typeof user?.id!=="string"||!/^[0-9a-f-]{36}$/i.test(user.id))return send(401,{error:"Invalid admin session."});
   const ar=await sb("/rest/v1/admin_users?select=user_id&limit=1&user_id=eq."+encodeURIComponent(user.id),authHeaders);const admins=ar.ok?await ar.json():[];
   if(!Array.isArray(admins)||!admins.some(a=>a.user_id===user.id))return send(403,{error:"Admin authorization failed."});
   const action=req.body?.action;if(!["prepare","publish","status"].includes(action))return send(400,{error:"Invalid action."});
   if(action==="status"){
    const list=await gh("/pulls?state=all&head=hazardno-dot:"+BRANCH+"&base=main&sort=created&direction=desc&per_page=10");
    if(!Array.isArray(list))throw Error("Invalid PR history");
    const latest=list.filter(p=>p.head?.ref===BRANCH&&p.base?.ref==="main").sort((a,b)=>b.number-a.number)[0];
    if(!latest)return send(200,{ok:true,job:null});
    const pr=await gh("/pulls/"+latest.number);
    const sha=pr.merged?pr.merge_commit_sha:pr.head?.sha;
    if(!/^[a-f0-9]{40}$/i.test(sha||""))throw Error("Missing deployment commit");
    const checks=await gh("/commits/"+sha+"/status");
    const check=checks.statuses?.find(s=>s.context==="Vercel – playnice-site");
    const previewCheck=pr.merged?await gh("/commits/"+pr.head.sha+"/status").then(r=>r.statuses?.find(s=>s.context==="Vercel – playnice-site")?.state||null).catch(()=>null):check?.state||null;
    const safeUrl=value=>{try{const u=new URL(value);return u.origin==="https://vercel.com"&&u.pathname.startsWith("/hazardno-dots-projects/playnice-site/")?u.href:null;}catch{return null;}};
    const file=await gh("/contents/"+PATH+"?ref="+sha);
    const manifest=JSON.parse(Buffer.from(file.content,"base64").toString("utf8"));
    const products=Object.keys(manifest.products||{}).length;
    const connections=Object.values(manifest.products||{}).reduce((n,a)=>n+(Array.isArray(a)?a.length:0),0);
    return send(200,{ok:true,job:{number:pr.number,prUrl:"https://github.com/hazardno-dot/playnice-site/pull/"+pr.number,stage:publishingStage(pr,check),previewState:previewCheck,draft:pr.draft,sha,products,connections,checkUrl:safeUrl(check?.target_url),merged:pr.merged}});
   }
   const main=(await gh("/git/ref/heads/main")).object.sha;
   const catalogFile=await gh("/contents/"+CATALOG+"?ref="+main);const catalog=catalogFromSource(Buffer.from(catalogFile.content,"base64").toString("utf8"));
   const state=await flags();let rows=[],profiles=[];
   if(state.master_enabled&&state.portraits_enabled&&state.pdp_enabled){
    const rpc=await sb("/rest/v1/rpc/gv_public_pdp_reviews?order=editorial_priority.asc,id.asc&limit=500&offset=0",publicHeaders);
    if(rpc.ok){let batch=await rpc.json();if(!Array.isArray(batch))throw Error("Invalid PDP review response");rows.push(...batch);for(let offset=500;batch.length===500;offset+=500){if(offset>=10000)throw Error("Projection too large");batch=await read("rpc/gv_public_pdp_reviews",{order:"editorial_priority.asc,id.asc",limit:"500",offset:String(offset)});rows.push(...batch);}profiles=rows.map(r=>({id:r.creator_id,name:r.creator_name}));}
    else {const failure=await rpc.json().catch(()=>({}));if(rpc.status!==404||failure.code!=="PGRST202")throw Error("PDP review projection unavailable");
    for(let offset=0;offset<10000;offset+=500){const batch=await read("gv_fragrance_connections",{select:"id,creator_id,product_slug,source_url,platform,content_type,placement_type,editorial_priority,verified_at,status,show_pdp",status:"eq.published",show_pdp:"eq.true",verified_at:"not.is.null",order:"editorial_priority.asc,id.asc",limit:"500",offset:String(offset)});rows.push(...batch);if(batch.length<500)break;if(offset===9500)throw Error("Projection too large");}
    profiles=await read("gv_public_profiles",{select:"id,name",limit:"1000"});if(profiles.length>=1000)throw Error("Profile projection too large");
    }
   }
   if(JSON.stringify(state)!==JSON.stringify(await flags()))return send(409,{error:"Launch settings changed. Prepare again."});
   const manifest=buildManifest(rows,profiles,catalog,state);const content=serialize(manifest);const fingerprint=digest(main+"\n"+content);
   const count=Object.values(manifest.products).reduce((n,a)=>n+a.length,0);
   let current;try{current=await gh("/contents/"+PATH+"?ref="+main);}catch(e){if(e.status===404)return send(409,{error:"Manifest publishing becomes available after the initial feature PR is merged."});throw e;}
   const unchanged=serialize(JSON.parse(Buffer.from(current.content,"base64").toString("utf8")))===content;
   if(action==="prepare")return send(200,{ok:true,fingerprint,products:Object.keys(manifest.products).length,connections:count,unchanged});
   if(req.body?.fingerprint!==fingerprint)return send(409,{error:"Manifest or main changed since preparation. Prepare again."});
   if(unchanged)return send(200,{ok:true,unchanged:true});
   const open=await gh("/pulls?state=open&head=hazardno-dot:"+BRANCH+"&base=main");
   if(open.length)return send(409,{error:"A manifest PR is already open. Review or close it before publishing again.",pr_url:open[0].html_url});
   const history=await gh("/pulls?state=all&head=hazardno-dot:"+BRANCH+"&base=main&sort=created&direction=desc&per_page=1");
   if(!Array.isArray(history))throw Error("Invalid PR history");
   if(history[0]){const previous=await gh("/pulls/"+history[0].number);if(previous.merged){const checks=await gh("/commits/"+previous.merge_commit_sha+"/status");const check=checks.statuses?.find(s=>s.context==="Vercel – playnice-site");if(publishingStage(previous,check)==="production_pending")return send(409,{error:"Previous production build has not reached a terminal status. Check deployment before publishing again."});}}
   // Fixed branch, no force and no direct write to main. A stale branch must be explicitly cleaned up.
   try{await gh("/git/ref/heads/"+BRANCH);return send(409,{error:"A previous manifest branch still exists. Remove it after reviewing its PR."});}catch(e){if(e.status!==404)throw e;}
   if((await gh("/git/ref/heads/main")).object.sha!==main)return send(409,{error:"Main changed. Prepare again."});
   await gh("/git/refs","POST",{ref:"refs/heads/"+BRANCH,sha:main});
   await gh("/contents/"+PATH,"PUT",{message:"Control Center: synchronize published PDP visual manifest",content:Buffer.from(content).toString("base64"),sha:current.sha,branch:BRANCH});
   const pr=await gh("/pulls","POST",{title:"Global Voices: publish PDP visual manifest",head:BRANCH,base:"main",draft:true,body:"Generated from the public Supabase projection. Visual hints only; no outbound URLs. "+count+" connections. Review current editorial state before merge. No automatic merge."});
   return send(200,{ok:true,pr_number:pr.number,pr_url:pr.html_url,connections:count});
  }catch{return send(502,{error:"Manifest publishing failed. Check GitHub for a partially created branch or PR before retrying."});}
 };
}
export default createHandler();
