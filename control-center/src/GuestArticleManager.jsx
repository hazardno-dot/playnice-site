import React,{useEffect,useRef,useState} from "react";
import {supabase} from "./supabase";
import GuestPublicationControls from "./GuestPublicationControls";
const af="id,creator_id,slug,created_at";
const vf="id,article_id,kind,language,source_version_id,source_language,title,summary,body_text,translator_credit,editorial_status,created_at,updated_at";
const states={draft:"Draft",under_review:"Under review",ready:"Ready",withdrawn:"Withdrawn"};
const blank={kind:"original",language:"en",source_version_id:"",title:"",summary:"",body_text:"",translator_credit:""};
const stamp=v=>new Date(v).toLocaleString("en-GB",{timeZone:"Europe/Podgorica"});
const assetKey=v=>"guest-version:"+v.id;
const toDraft=v=>Object.fromEntries(Object.keys(blank).map(k=>[k,v[k]??blank[k]]));
async function allRows(table,fields,filter){
 const all=[];
 for(let offset=0;;offset+=100){
  let q=supabase.from(table).select(fields);
  if(filter)q=q.eq(filter[0],filter[1]);
  const {data,error}=await q.order("created_at",{ascending:false}).order("id").range(offset,offset+99);
  if(error)throw error;if(!Array.isArray(data))throw Error("Invalid database response.");
  all.push(...data);if(data.length<100)return all;
 }
}
import {creatorCapabilities} from "../lib/creator-workflow.mjs";
export default function GuestArticleManager({creators,onNavigationGuard}){
 const [articles,setArticles]=useState(null),[versions,setVersions]=useState(null);
 const [articleId,setArticleId]=useState(""),[versionId,setVersionId]=useState("");
 const eligibleAuthors=creators.filter(c=>creatorCapabilities(c).guestArticles);
 const [author,setAuthor]=useState(eligibleAuthors[0]?.id||""),[slug,setSlug]=useState("");
 const [draft,setDraft]=useState({...blank}),[status,setStatus]=useState("draft");
 const [revision,setRevision]=useState(0),[filter,setFilter]=useState("all"),[query,setQuery]=useState("");
 const [busy,setBusy]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState("");
 const [versionError,setVersionError]=useState("");
 const [rights,setRights]=useState(null),[rightsError,setRightsError]=useState(""),[rightsRevision,setRightsRevision]=useState(0);
 const lock=useRef(false),active=useRef(false);
 const article=articles?.find(a=>a.id===articleId);
 const version=versions?.find(v=>v.id===versionId);
 const originals=(versions||[]).filter(v=>v.kind==="original");
 const dirty=!!slug.trim()||JSON.stringify(draft)!==JSON.stringify(blank)||!!version&&status!==version.editorial_status;
 const canLeave=()=>!lock.current&&(!dirty||window.confirm("Discard unsaved article changes?"));
 useEffect(()=>{active.current=true;return()=>{active.current=false;};},[]);
 useEffect(()=>{let live=true;setArticles(null);setError("");allRows("gv_guest_articles",af).then(a=>{if(live)setArticles(a);}).catch(e=>{if(live)setError(e.message||"Unable to load articles.");});return()=>{live=false;};},[revision]);
 useEffect(()=>{let live=true;setVersions(null);setVersionId("");setDraft({...blank});setStatus("draft");setVersionError("");if(articleId)allRows("gv_guest_article_versions",vf,["article_id",articleId]).then(v=>{if(live)setVersions(v);}).catch(e=>{if(live)setVersionError(e.message||"Unable to load versions.");});return()=>{live=false;};},[articleId,revision]);
 useEffect(()=>{if(!onNavigationGuard)return;onNavigationGuard(()=>!lock.current&&(!dirty||window.confirm("Discard unsaved article changes?")));return()=>onNavigationGuard(null);},[dirty,onNavigationGuard]);
 useEffect(()=>{if(!dirty&&!busy)return;const warn=e=>{e.preventDefault();e.returnValue="";};window.addEventListener("beforeunload",warn);return()=>window.removeEventListener("beforeunload",warn);},[dirty,busy]);
 useEffect(()=>{let live=true;setRights(null);setRightsError("");if(versionId){supabase.rpc("gv_admin_guest_rights",{p_version_id:versionId}).then(({data,error})=>{if(!live)return;if(error||!data||data.version_id!==versionId||!Array.isArray(data.checks))setRightsError(error?.message||"Invalid rights response.");else setRights(data);}).catch(e=>{if(live)setRightsError(e.message||"Unable to check permissions.");});}return()=>{live=false;};},[versionId,version?.updated_at,rightsRevision]);
 const clear=()=>{setDraft({...blank});setVersionId("");setStatus("draft");setError("");setNotice("");};
 const selectArticle=id=>{if(id===articleId||!canLeave())return;setSlug("");clear();setVersions(null);setArticleId(id);};
 const selectVersion=v=>{if(!canLeave())return;setSlug("");setDraft({...blank});setVersionId(v.id);setStatus(v.editorial_status);setError("");setNotice("");};
 const refresh=()=>{if(!canLeave())return;setSlug("");clear();setRevision(n=>n+1);};
 const begin=()=>{lock.current=true;setBusy(true);setError("");setNotice("");};
 const end=()=>{lock.current=false;if(active.current)setBusy(false);};
 const fail=e=>{if(active.current)setError(e.message||"Operation failed.");};
 const createArticle=async e=>{
  e.preventDefault();if(lock.current||!articles)return;
  const key=slug.trim();
  if(!eligibleAuthors.some(c=>c.id===author)||key.length>140||!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(key)){setError("Select an author and a unique lowercase URL slug.");return;}
  if(!window.confirm("Create this permanent article identity? Author and slug cannot be edited."))return;
  begin();
  try{const {data,error}=await supabase.from("gv_guest_articles").insert({creator_id:author,slug:key}).select(af).single();if(error)throw error;if(!data)throw Error("Article creation not confirmed.");if(active.current){setArticles(old=>[data,...old]);setSlug("");clear();setArticleId(data.id);setNotice("Article created. Add the first original version.");}}catch(e){fail(e);}finally{end();}
 };
 const edit=(k,v)=>{setDraft(d=>({...d,[k]:v,...(k==="kind"?{source_version_id:"",translator_credit:""}:{})}));setError("");setNotice("");};
 const createVersion=async e=>{
  e.preventDefault();if(lock.current||!article||!versions)return;
  const lang=draft.language.trim().toLowerCase(),title=draft.title.trim(),credit=draft.translator_credit.trim();
  const source=originals.find(v=>v.id===draft.source_version_id);
  if(lang.length>20||!/^[a-z]{2,3}(-[a-z0-9]{2,8})*$/.test(lang)||!title||title.length>200||draft.summary.length>600||!draft.body_text.trim()||draft.body_text.length>60000||credit.length>180){setError("Check language code, title, summary and text lengths.");return;}
  if(draft.kind==="translation"&&(!source||source.language===lang||!credit)){setError("Select an exact original in a different language and enter translator credit.");return;}
  if(!window.confirm("Save an immutable new version? Later changes require a new version and separate permission."))return;
  begin();
  try{
   const payload={article_id:article.id,kind:draft.kind,language:lang,title,summary:draft.summary,body_text:draft.body_text,translator_credit:draft.kind==="translation"?credit:"",source_version_id:draft.kind==="translation"?source.id:null,source_language:draft.kind==="translation"?source.language:null};
   const {data,error}=await supabase.from("gv_guest_article_versions").insert(payload).select(vf).single();if(error)throw error;if(!data)throw Error("Version creation not confirmed.");
   if(active.current){setVersions(old=>[data,...old]);setDraft({...blank});setVersionId(data.id);setStatus(data.editorial_status);setNotice("New private version saved. Record permissions using its exact asset key.");}
  }catch(e){fail(e);}finally{end();}
 };
 const saveStatus=async()=>{
  if(lock.current||!version||status===version.editorial_status)return;
  if(!window.confirm("Change editorial status? Ready is private and does not authorize publication."))return;
  begin();
  try{const {data,error}=await supabase.from("gv_guest_article_versions").update({editorial_status:status}).eq("id",version.id).eq("updated_at",version.updated_at).select(vf).maybeSingle();if(error)throw error;if(!data)throw Error("Version status changed elsewhere. Refresh before saving.");if(active.current){setVersions(old=>old.map(v=>v.id===data.id?data:v));setStatus(data.editorial_status);setNotice("Editorial status saved.");}}catch(e){fail(e);}finally{end();}
 };
 const name=id=>creators.find(c=>c.id===id)?.name||id;
 const visible=(articles||[]).filter(a=>(filter==="all"||a.creator_id===filter)&&(a.slug+" "+name(a.creator_id)).toLowerCase().includes(query.trim().toLowerCase()));
 return <article className="cc-gv-detail cc-gv-guest">
  <div className="cc-gv-voting-heading"><div><small>GLOBAL VOICES · PRIVATE EDITORIAL WORKSPACE</small><h2>Share Your Art</h2></div><button type="button" disabled={busy} onClick={refresh}>Refresh</button></div>
  <p>Creative contributions on any subject. Preserve the original, credit translations and request rights for each exact saved version. All content stays private.</p>
  {error&&<p role="alert">{error}</p>}{notice&&<p role="status">{notice}</p>}
  {!articles?<p role="status">{error?"Unable to load articles. Refresh to retry.":"Loading articles…"}</p>:<>
   <div className="cc-gv-kpis"><div><small>Guest articles</small><strong>{articles.length}</strong></div><div><small>Contributing profiles</small><strong>{new Set(articles.map(a=>a.creator_id)).size}</strong></div><div><small>Selected article versions</small><strong>{versions?.length??"—"}</strong></div><div><small>Public publishing</small><strong>Controlled</strong></div></div>
   <div className="cc-gv-editor cc-gv-editor-grid"><label>Find article<input type="search" value={query} onChange={e=>setQuery(e.target.value)}/></label><label>Author<select value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">All creators</option>{creators.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label></div>
   <div className="cc-gv-connection-list">{visible.map(a=><button key={a.id} type="button" disabled={busy} aria-pressed={articleId===a.id} onClick={()=>selectArticle(a.id)}><strong>{a.slug}</strong><span>{name(a.creator_id)} · {stamp(a.created_at)}</span></button>)}{!visible.length&&<p>No matching guest articles.</p>}</div>
   <form className="cc-gv-editor cc-gv-connection-form" onSubmit={createArticle}><h3>New article</h3><fieldset disabled={busy||!!version||JSON.stringify(draft)!==JSON.stringify(blank)}><div className="cc-gv-editor-grid"><label>Author<select value={author} onChange={e=>setAuthor(e.target.value)}><option value="">Choose eligible creator</option>{eligibleAuthors.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label><label>Permanent slug<input required maxLength={140} value={slug} onChange={e=>setSlug(e.target.value)} placeholder="a-story-worth-sharing"/></label></div><button type="submit" disabled={!slug.trim()||!eligibleAuthors.some(c=>c.id===author)}>Create article</button></fieldset></form>
   {article&&<><h3>{name(article.creator_id)} · {article.slug}</h3>{versionError?<p role="alert">{versionError}</p>:!versions?<p role="status">Loading versions…</p>:<>
    <div className="cc-gv-voting-heading"><h3>Version history · {versions.length}</h3><button type="button" disabled={busy} onClick={()=>{if(canLeave()){setSlug("");clear();}}}>+ New version</button></div>
    <div className="cc-gv-connection-list">{versions.map(v=><button key={v.id} type="button" disabled={busy} aria-pressed={versionId===v.id} onClick={()=>selectVersion(v)}><strong>{v.title}</strong><span>{v.kind} · {v.language.toUpperCase()} · {states[v.editorial_status]}</span><small>{stamp(v.created_at)} · {v.id.slice(0,8)}</small></button>)}{!versions.length&&<p>No versions yet. Add an original first.</p>}</div>
    {version?<section className="cc-gv-editor cc-gv-connection-form">
     <h3>{version.title}</h3><p>{version.kind} · {version.language.toUpperCase()} · {stamp(version.created_at)}</p>
     {version.source_version_id&&<p>Source original: {originals.find(v=>v.id===version.source_version_id)?.title||version.source_version_id} · {version.source_version_id}<br/>Translation: {version.translator_credit}</p>}
     {version.summary&&<p>{version.summary}</p>}<div className="cc-gv-guest-body">{version.body_text}</div>
     <label>Rights register asset key<input readOnly value={assetKey(version)} onFocus={e=>e.target.select()}/></label>
     <div className="cc-gv-permissions"><div><strong>Exact-version permissions</strong><button type="button" disabled={busy} onClick={()=>setRightsRevision(n=>n+1)}>Refresh rights</button></div>{rightsError?<p role="alert">{rightsError}</p>:rights?.version_id!==version.id?<p role="status">Checking permissions…</p>:<>{rights.checks.map(c=><div key={c.right_type}><strong>{c.right_type.replace(/_/g," ")}</strong><span>{c.status.replace(/_/g," ")}{c.scope?" · "+c.scope:""}</span></div>)}<p>{rights.rights_recorded?"Required grants recorded.":"Required grants missing or inactive."} {!rights.source_not_withdrawn?"Source original withdrawn. ":""}Scope, expiry and source authority require manual review. Launch control is separate.</p></>}</div>
     <GuestPublicationControls key={version.id} version={version} rights={rights} disabled={busy||status!==version.editorial_status} onChanged={()=>setRightsRevision(n=>n+1)}/>
     <label>Editorial status<select disabled={busy} value={status} onChange={e=>setStatus(e.target.value)}>{Object.entries(states).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>
     <button type="button" disabled={busy||status===version.editorial_status} onClick={saveStatus}>Save editorial status</button>
     <button type="button" disabled={busy} onClick={()=>{if(canLeave()){setSlug("");setDraft(toDraft(version));setVersionId("");setStatus("draft");setError("");setNotice("Revision draft. Saving creates a distinct version.");}}}>Create revision from this text</button>
    </section>:<form className="cc-gv-editor cc-gv-connection-form" onSubmit={createVersion}><h3>New content version</h3><fieldset disabled={busy}>
     <div className="cc-gv-editor-grid"><label>Type<select value={draft.kind} onChange={e=>edit("kind",e.target.value)}><option value="original">Original</option><option value="translation" disabled={!originals.length}>Translation</option></select></label><label>Language code<input required maxLength={20} value={draft.language} onChange={e=>edit("language",e.target.value)} placeholder="en, sr, fr, pt-br"/></label></div>
     {draft.kind==="translation"&&<><label>Exact original version<select required value={draft.source_version_id} onChange={e=>edit("source_version_id",e.target.value)}><option value="">Select original</option>{originals.map(v=><option key={v.id} value={v.id}>{v.title} · {v.language} · {stamp(v.created_at)} · {v.id.slice(0,8)}</option>)}</select></label><label>Translator credit<input required maxLength={180} value={draft.translator_credit} onChange={e=>edit("translator_credit",e.target.value)}/></label></>}
     <label>Title<input required maxLength={200} value={draft.title} onChange={e=>edit("title",e.target.value)}/></label><label>Summary<textarea rows={3} maxLength={600} value={draft.summary} onChange={e=>edit("summary",e.target.value)}/></label><label>Article text · plain text<textarea required className="cc-gv-guest-text" rows={14} maxLength={60000} value={draft.body_text} onChange={e=>edit("body_text",e.target.value)}/></label><small>{draft.body_text.length}/60000 · Saved versions cannot be overwritten.</small><button type="submit">Save new private version</button>
    </fieldset></form>}
   </>}</>}
  </>}
 </article>;
}
