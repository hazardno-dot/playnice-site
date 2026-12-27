import React,{useEffect,useState,useMemo} from "react";
import {supabase} from "./supabase";
const HOST="https://www.playniceshop.me";
const validSlug=s=>typeof s==="string"&&s.length<=140&&/^[a-z0-9]+(-[a-z0-9]+)*$/.test(s);
const validLang=s=>typeof s==="string"&&s.length<=20&&/^[a-z]{2,3}(-[a-z0-9]{2,8})*$/.test(s);
async function rows(table,fields,order){
 const result=[];
 for(let offset=0;offset<10000;offset+=200){
  let q=supabase.from(table).select(fields);
  for(const k of order)q=q.order(k,{ascending:true});
  const {data,error}=await q.range(offset,offset+199);
  if(error)throw error;if(!Array.isArray(data))throw Error("Invalid database response");
  result.push(...data);if(data.length<200)return result;
 }
 throw Error("SEO inventory limit exceeded. Review pagination.");
}
export default function GlobalVoicesPublishingSeo({launch}){
 const [snapshot,setSnapshot]=useState(null),[error,setError]=useState(""),[loading,setLoading]=useState(true),[revision,setRevision]=useState(0),[filter,setFilter]=useState(""),[mode,setMode]=useState("all"),[limit,setLimit]=useState(25),[copied,setCopied]=useState("");
 useEffect(()=>{let live=true;setLoading(true);setError("");setSnapshot(null);Promise.all([
  rows("gv_creators","id,name,editorial_status",["id"]),
  rows("gv_guest_articles","id,creator_id,slug",["id"]),
  rows("gv_guest_publications","article_id,language,version_id,active,reviewed_until",["article_id","language"]),
  rows("gv_guest_article_versions","id,article_id,language,editorial_status,title",["id"])
 ]).then(([creators,articles,selections,versions])=>{if(live)setSnapshot({creators,articles,selections,versions});}).catch(e=>{if(live)setError(e.message||"Unable to load editorial inventory.");}).finally(()=>{if(live)setLoading(false);});return()=>{live=false;};},[revision,launch?.updated_at]);
 const inventory=useMemo(()=>{
  if(!snapshot)return [];
  const {creators,articles,selections,versions}=snapshot;
  const authors=new Map(creators.map(c=>[c.id,c])),identities=new Map(articles.map(a=>[a.id,a])),texts=new Map(versions.map(v=>[v.id,v]));
  const result=[{key:"directory",kind:"Directory",title:"Global Voices",path:"/global-voices",status:launch?.master_enabled&&launch.directory_enabled?"Central gate ON":"Central gate OFF"}];
  for(const c of creators){if(!validSlug(c.id))continue;result.push({key:"creator:"+c.id,kind:"Portrait",title:c.name,path:"/global-voices/"+c.id,status:c.editorial_status==="published"?"Editorially published":"Editorial: "+c.editorial_status});}
  for(const s of selections){const a=identities.get(s.article_id),v=texts.get(s.version_id),c=authors.get(a?.creator_id);if(!a||!validSlug(a.slug)||!validLang(s.language))continue;
   const status=!s.active?"Inactive selection":!v?"Version unavailable":v.editorial_status!=="ready"?"Editorial: "+v.editorial_status:!Number.isFinite(Date.parse(s.reviewed_until))||Date.parse(s.reviewed_until)<=Date.now()?"Review expired / invalid":c?.editorial_status!=="published"?"Author not published":"Selected — rights not verified here";
   result.push({key:"art:"+a.id+":"+s.language,kind:"Article",title:v?.title||a.slug,path:"/global-voices/art/"+a.slug+"/"+s.language,status});
  }
  return result;
 },[snapshot,launch]);
 const filtered=inventory.filter(x=>(mode==="all"||x.kind===mode)&&[x.title,x.path,x.status].join(" ").toLowerCase().includes(filter.trim().toLowerCase()));
 const copy=async x=>{try{await navigator.clipboard.writeText(HOST+x.path);setCopied(x.key);}catch{setCopied("error");}};
 return <section className="cc-gv-publishing-seo" aria-label="Publishing and SEO inventory">
 <div className="cc-gv-voting-heading"><div><small>EDITORIAL INVENTORY · READ ONLY</small><h2>Publishing &amp; SEO</h2></div><button type="button" disabled={loading} onClick={()=>{setCopied("");setRevision(n=>n+1);}}>Refresh inventory</button></div>
 <p>Canonical URL candidates are derived from editorial records, not from a live crawl. No content is published, indexed or submitted by this panel.</p>
 <div className="cc-gv-launch-warning"><strong>Indexing release interlocked</strong><p>Global Voices is integrated into production. Locked-state HTTP routes, API responses and exclusion from the Shop sitemap were verified on 27 December 2026. Public activation and indexing still require separate release approval and enabled-state QA.</p></div>
 <div className="cc-gv-kpis"><div><small>Creator records</small><strong>{snapshot?.creators.length??"—"}</strong></div><div><small>Editorially published creators</small><strong>{snapshot?snapshot.creators.filter(c=>c.editorial_status==="published").length:"—"}</strong></div><div><small>Guest article identities</small><strong>{snapshot?.articles.length??"—"}</strong></div><div><small>Active article selections</small><strong>{snapshot?snapshot.selections.filter(s=>s.active).length:"—"}</strong></div></div>
 <div className="cc-gv-launch-list"><div className="cc-gv-launch-row"><div><strong>Global Voices sitemap</strong><p><code>/global-voices-sitemap.xml</code></p><small>Separate from Shop sitemap · release interlocked · dedicated sitemap requires launch verification</small></div></div><div className="cc-gv-launch-row"><div><strong>Canonical / hreflang / structured data</strong><p>Implemented for eligible content; live canonical, hreflang and structured data require verification after approved activation.</p><small>Enabled-state verification pending</small></div></div><div className="cc-gv-launch-row"><div><strong>Indexing protection</strong><p>Locked directory and portrait routes verified with noindex · no sitemap submission by this panel</p><small>Last locked-state production verification: 27 December 2026 · not a live HTTP measurement</small></div></div></div>
 {error&&<p role="alert">{error}</p>}
 {loading?<p role="status">Loading editorial inventory…</p>:!snapshot?<p>Inventory unavailable. No availability inferred.</p>:<>
 <h3>Canonical URL candidates</h3><div className="cc-gv-editor-grid"><label>Search<input type="search" value={filter} onChange={e=>{setFilter(e.target.value);setLimit(25);}} placeholder="Title, URL, status"/></label><label>Content type<select value={mode} onChange={e=>{setMode(e.target.value);setLimit(25);}}>{["all","Directory","Portrait","Article"].map(v=><option key={v} value={v}>{v==="all"?"All":v}</option>)}</select></label></div>
 <p><small>Showing {Math.min(limit,filtered.length)} of {filtered.length} · editorial candidates, not confirmed public URLs</small></p>
 <div className="cc-gv-seo-inventory">{filtered.slice(0,limit).map(x=><div key={x.key} className="cc-gv-launch-row"><div><strong>{x.title}</strong><p><code>{x.path}</code></p><small>{x.kind} · {x.status}</small></div><button type="button" onClick={()=>copy(x)}>{copied===x.key?"Copied":"Copy URL"}</button></div>)}</div>
 {!filtered.length&&<p>No matching records.</p>}{filtered.length>limit&&<button type="button" onClick={()=>setLimit(n=>n+25)}>Show more</button>}{copied==="error"&&<p role="alert">Clipboard unavailable. Copy the displayed path manually.</p>}
 <p><small>Article list shows selected versions only. Grant validity, environment flags, live HTTP status and search-engine indexing are not established by this inventory.</small></p>
 </>}
 </section>;
}
