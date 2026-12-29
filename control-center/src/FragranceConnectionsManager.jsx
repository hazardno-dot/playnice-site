import {creatorCapabilities} from "../lib/creator-workflow.mjs";
import PdpPublishingStatus from "./PdpPublishingStatus";
import React,{useEffect,useMemo,useRef,useState} from "react";
import {products} from "@shop/data/products/index.js";
import {supabase} from "./supabase";
import {exportPublishedPdpManifest} from "./globalVoicesPdpManifest";
import {originalSource} from "@shop/features/global-voices/reviewSource.cjs";

const connectionFields="id,creator_id,product_slug,title,source_url,platform,content_type,content_language,status,show_portrait,show_pdp,placement_type,editorial_priority,verified_at,updated_at";
const policyFields="creator_id,collaboration_status,pdp_product_limit,admin_note,updated_at";
const modes=["independent","pilot","proposed","agreed","paused"];
const platforms=["youtube","instagram","tiktok","website","other"];
const types=["review","mention","comparison","interview","article"];
const statuses=["draft","published","hidden"];
const label=s=>String(s).replace(/_/g," ").replace(/\b\w/g,c=>c.toUpperCase());
const catalog=[...products].sort((a,b)=>a.name.localeCompare(b.name));
const productBySlug=new Map(catalog.map(p=>[p.slug,p]));
const defaults={product_slug:"",title:"",source_url:"",platform:"youtube",content_type:"review",content_language:"en",status:"draft",show_portrait:true,show_pdp:false,placement_type:"editorial",editorial_priority:50,verified_at:null};
const policyDefaults={collaboration_status:"pilot",pdp_product_limit:10,admin_note:""};
const policyPayload=p=>({collaboration_status:p.collaboration_status,pdp_product_limit:p.pdp_product_limit,admin_note:p.admin_note});
const connectionPayload=c=>Object.fromEntries(Object.keys(defaults).map(k=>[k,c[k]]));
const safeUrl=value=>{try{const u=new URL(value);return u.protocol==="https:"&&!u.username&&!u.password&&!u.port&&u.hostname.includes(".")?u.href:null;}catch{return null;}};
const sourceIdentity=(value,platform)=>{const valid=originalSource(value,platform);if(!valid)return "";if(platform!=="youtube")return valid;const u=new URL(valid);return u.pathname==="/watch"?u.searchParams.get("v"):u.pathname.split("/").filter(Boolean).at(-1);};
const choices=values=>values.map(x=><option key={x} value={x}>{label(x)}</option>);
export default function FragranceConnectionsManager({creator,initialDraft=null,onNavigationGuard,onDraftSaved,onConnectionsChanged,discoveryMode=false}){
 const pendingDraft=useRef(initialDraft);
 const [snapshot,setSnapshot]=useState(null);
 const [revision,setRevision]=useState(0);
 const [error,setError]=useState("");
 const [notice,setNotice]=useState("");
 const [manifestOpen,setManifestOpen]=useState(false);
 const [manifestBlocking,setManifestBlocking]=useState(true);
 const [manifestExpectedPr,setManifestExpectedPr]=useState(null);
 const [manifestPublishError,setManifestPublishError]=useState("");
 const [manifestRequesting,setManifestRequesting]=useState(false);
 const [manifestRefresh,setManifestRefresh]=useState(0);
 const [policy,setPolicy]=useState(policyDefaults);
 const [draft,setDraft]=useState(defaults);
 const [editing,setEditing]=useState(null);
 const [search,setSearch]=useState("");
 const [filter,setFilter]=useState("all");
 const [busy,setBusy]=useState(false);
 const lock=useRef(false);
 const active=useRef(false);
 useEffect(()=>{active.current=true;return()=>{active.current=false;};},[]);
 useEffect(()=>{
  let live=true;setSnapshot(null);setError("");
  (async()=>{try{
   const p=await supabase.from("gv_creator_promotion").select(policyFields).eq("creator_id",creator.id).maybeSingle();
   if(p.error)throw p.error;
   const all=[];let start=0;
   for(;;){
    const q=await supabase.from("gv_fragrance_connections").select(connectionFields).eq("creator_id",creator.id).order("id").range(start,start+499);
    if(q.error)throw q.error;
    const batch=q.data||[];all.push(...batch);if(batch.length<500)break;start+=500;
    if(!live)return;
   }
   if(live){setSnapshot({policy:p.data,connections:all});setPolicy(p.data?policyPayload(p.data):policyDefaults);setDraft(pendingDraft.current?{...defaults,...pendingDraft.current}:defaults);if(!discoveryMode)pendingDraft.current=null;setEditing(null);}
  }catch(e){if(live)setError(e.message||"Unable to load connections.");}})();
  return()=>{live=false;};
 },[creator.id,revision]);
 const policyDirty=!!snapshot&&JSON.stringify(policy)!==JSON.stringify(snapshot.policy?policyPayload(snapshot.policy):policyDefaults);
 const draftDirty=!!snapshot&&JSON.stringify(draft)!==JSON.stringify(editing?connectionPayload(editing):defaults);
 useEffect(()=>{if(!policyDirty&&!draftDirty)return;const warn=e=>{e.preventDefault();e.returnValue="";};window.addEventListener("beforeunload",warn);return()=>window.removeEventListener("beforeunload",warn);},[policyDirty,draftDirty]);
 useEffect(()=>{if(!onNavigationGuard)return;onNavigationGuard(()=>!lock.current&&(!(policyDirty||draftDirty)||window.confirm("Discard unsaved connection or promotion changes?")));return()=>onNavigationGuard(null);},[onNavigationGuard,policyDirty,draftDirty]);
 const allocated=useMemo(()=>new Set((snapshot?.connections||[]).filter(c=>c.show_pdp).map(c=>c.product_slug)),[snapshot]);
 const savedMode=snapshot?.policy?.collaboration_status||"independent";
 const savedLimit=snapshot?.policy?.pdp_product_limit??10;
 const availablePdp=["pilot","proposed","agreed"].includes(savedMode)&&savedLimit>0;
 const verificationFields=new Set(["product_slug","title","source_url","platform","content_type","content_language","placement_type"]);
 const portraitEligible=creator.editorial_status==="published"&&creatorCapabilities(creator).portrait;
 const suggestedPlacement=d=>!discoveryMode&&availablePdp&&creatorCapabilities(creator).reviews&&d.status==="draft"&&!d.show_pdp&&d.placement_type==="editorial"&&(allocated.has(d.product_slug)||allocated.size<savedLimit)?{...d,show_pdp:true,show_portrait:portraitEligible}:d;
 const edit=(k,v)=>{setError("");setDraft(d=>({...d,[k]:v,...(verificationFields.has(k)&&d[k]!==v?{verified_at:null,status:d.status==="published"?"draft":d.status}:{}),...(k==="show_pdp"&&v&&!portraitEligible?{show_portrait:false}:{})}));};
 const verify=()=>{if(!productBySlug.has(draft.product_slug)||!draft.title.trim()||!originalSource(draft.source_url.trim(),draft.platform)){setError("Choose a fragrance, title and valid original URL before verifying.");return;}if(window.confirm("Confirm that you checked the original public content, creator ownership, exact fragrance version and placement classification. This is editorial verification, not a commercial licence.")){setDraft(d=>({...d,verified_at:new Date().toISOString()}));setError("");}};
 const changePolicy=(k,v)=>{setError("");setPolicy(p=>({...p,[k]:v}));};
 const canDiscard=()=>!draftDirty||window.confirm("Discard unsaved connection changes?");
 const refresh=()=>{if(lock.current)return;if((policyDirty||draftDirty)&&!window.confirm("Discard unsaved changes?"))return;setNotice("");setRevision(n=>n+1);onConnectionsChanged?.();};
 const run=async(fn)=>{if(lock.current)return;lock.current=true;setBusy(true);setError("");setNotice("");try{await fn();}catch(e){if(active.current)setError(e.message||"Save failed.");}finally{lock.current=false;if(active.current)setBusy(false);}};
 const savePolicy=e=>{e.preventDefault();if(!snapshot||discoveryMode)return;run(async()=>{
  const n=Number(policy.pdp_product_limit);
  if(policy.pdp_product_limit===""||!Number.isInteger(n)||n<0||n>500)throw Error("Enter a whole number between 0 and 500.");
  if(n<allocated.size)throw Error("Remove existing PDP allocations before reducing the limit.");
  if(policy.collaboration_status==="agreed"&&savedMode!=="agreed"&&!window.confirm("Confirm that a reciprocal collaboration has actually been agreed."))return;
  const payload={...policy,pdp_product_limit:n,admin_note:policy.admin_note.trim()};
  const q=snapshot.policy?supabase.from("gv_creator_promotion").update(payload).eq("creator_id",creator.id).eq("updated_at",snapshot.policy.updated_at):supabase.from("gv_creator_promotion").insert({...payload,creator_id:creator.id});
  const {data,error}=await q.select(policyFields).maybeSingle();if(error)throw error;if(!data)throw Error("Policy changed or access denied. Refresh and retry.");
  if(active.current){setSnapshot(s=>({...s,policy:data}));setPolicy(policyPayload(data));setNotice("Promotion settings saved.");}
 });};
 const saveConnection=e=>{e.preventDefault();if(!snapshot)return;run(async()=>{
  if(!creatorCapabilities(creator).reviews&&(!editing||draft.status==="published"))throw Error("Fragrance reviews are disabled for this creator. Existing connections can be saved as draft or hidden.");
  if(draft.status==="published"&&draft.show_portrait&&!creatorCapabilities(creator).portrait)throw Error("Portrait placement is disabled for this creator. Remove portrait placement before publishing.");
  if(draft.status==="published"&&creator.editorial_status!=="published"&&(!draft.show_pdp||draft.show_portrait||draft.placement_type!=="editorial"))throw Error("Private creators can publish independent editorial PDP connections only.");
  if(!productBySlug.has(draft.product_slug))throw Error("Select a fragrance from the current catalog.");
  const url=originalSource(draft.source_url.trim(),draft.platform);if(!url||url.length>700||!draft.title.trim())throw Error("Enter a title and an original HTTPS content URL matching the selected platform (not a profile or short redirect).");
  if(!draft.show_portrait&&!draft.show_pdp)throw Error("Select at least one placement.");
  if(draft.show_pdp&&!availablePdp)throw Error("Save an enabled promotion policy first.");
  if(draft.placement_type==="reciprocal"&&savedMode!=="agreed")throw Error("Reciprocal placement requires an agreed collaboration.");
  const priority=Number(draft.editorial_priority);
  if(draft.editorial_priority===""||!Number.isInteger(priority)||priority<1||priority>100)throw Error("Editorial priority must be a whole number from 1 to 100.");
  if(discoveryMode&&(editing&&editing.status!=="draft"||draft.status!=="draft"||draft.show_pdp||draft.placement_type!=="editorial"))throw Error("Discovery imports must remain independent editorial drafts without PDP allocation. Manage placements separately in Fragrance Connections.");
  if(!/^[a-z]{2,12}$/i.test(draft.content_language.trim()))throw Error("Confirm the content language before saving.");
  if(draft.status==="published"&&!draft.verified_at)throw Error("Verify the original content before publishing.");
  if(draft.status==="published"&&!window.confirm("Confirm that the original content, fragrance match and placement disclosure have been verified. Publish this connection?"))return;
  const payload={...draft,editorial_priority:priority,title:draft.title.trim(),source_url:url,content_language:draft.content_language.trim().toLowerCase()};
  if(!editing&&snapshot.connections.some(c=>c.product_slug===payload.product_slug&&c.platform===payload.platform&&sourceIdentity(c.source_url,c.platform)===sourceIdentity(url,payload.platform)))throw Error("This connection already exists. Edit the existing record.");
  const q=editing?supabase.from("gv_fragrance_connections").update(payload).eq("id",editing.id).eq("updated_at",editing.updated_at):supabase.from("gv_fragrance_connections").insert({...payload,creator_id:creator.id});
  const {data,error}=await q.select(connectionFields).maybeSingle();if(error)throw error;if(!data)throw Error("Connection changed or access denied. Refresh and retry.");
  if(active.current){setSnapshot(s=>({...s,connections:editing?s.connections.map(c=>c.id===data.id?data:c):[...s.connections,data]}));setDraft(connectionPayload(data));setEditing(data);setNotice("Connection saved.");onConnectionsChanged?.();if(discoveryMode)onDraftSaved?.(data);else window.scrollTo({top:0,behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});}
 });};
 const deleteConnection=()=>{if(!snapshot||!editing||discoveryMode||lock.current)return;
  const target=editing;
  if(!window.confirm("Permanently delete this connection?\n\n"+target.title+"\n\nThis removes its portrait/PDP placement and discards unsaved connection edits. Other connections and the creator policy remain unchanged."))return;
  run(async()=>{
   const {data,error}=await supabase.from("gv_fragrance_connections").delete().eq("id",target.id).eq("creator_id",creator.id).eq("updated_at",target.updated_at).select("id").maybeSingle();
   if(error)throw error;if(!data)throw Error("Connection changed or access denied. Refresh and retry.");
   if(active.current){setSnapshot(s=>({...s,connections:s.connections.filter(c=>c.id!==target.id)}));setDraft(defaults);setEditing(null);setNotice("Connection deleted. PDP allocation recalculated.");onConnectionsChanged?.();}
  });
 };
 const exportManifest=()=>run(async()=>{const manifest=await exportPublishedPdpManifest(supabase);const url=URL.createObjectURL(new Blob([JSON.stringify(manifest,null,2)+"\n"],{type:"application/json"}));const a=document.createElement("a");a.href=url;a.download="publishedPdpManifest.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);setNotice("Published visual manifest exported. Storefront deployment required to update visual hints.");});
 const publishManifest=()=>{if(manifestBlocking||lock.current)return;run(async()=>{const {data,error}=await supabase.auth.getSession();if(error||!data.session?.access_token)throw Error("Admin session required.");const request=async body=>{const response=await fetch("/api/publish-gv-pdp-manifest",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+data.session.access_token},body:JSON.stringify(body)});const payload=await response.json();if(!response.ok)throw Error(payload.error||"Manifest publishing failed.");return payload;};const prepared=await request({action:"prepare"});if(prepared.unchanged){setNotice("PDP manifest already matches main. No deployment required.");return;}if(!window.confirm("Prepare one draft PR for "+prepared.connections+" connections across "+prepared.products+" fragrances? Review and merge separately."))return;setManifestPublishError("");setManifestOpen(true);setManifestRequesting(true);try{const published=await request({action:"publish",fingerprint:prepared.fingerprint});setNotice(published.unchanged?"Manifest unchanged.":"Draft manifest PR #"+published.pr_number+" created. Review in GitHub before merge.");if(published.pr_url){setManifestExpectedPr(published.pr_number);setManifestBlocking(true);setManifestRefresh(n=>n+1);}}catch(e){setManifestPublishError(e.message||"Manifest publishing failed.");setManifestRefresh(n=>n+1);throw e;}finally{setManifestRequesting(false);}});};
 const filtered=(snapshot?.connections||[]).filter(c=>(filter==="all"||c.status===filter)&&[c.title,productBySlug.get(c.product_slug)?.name,c.product_slug].join(" ").toLowerCase().includes(search.trim().toLowerCase()));
 const selectConnection=c=>{if(busy||discoveryMode||!canDiscard())return;setEditing(c);setDraft(suggestedPlacement(c?connectionPayload(c):defaults));setNotice("");setError("");};
 return <div className="cc-gv-connections">
  {!discoveryMode&&<div className="cc-gv-voting-heading"><div><small>GLOBAL VOICES · EDITORIAL PLACEMENT</small><h2>Fragrance Connections</h2></div><button type="button" disabled={busy} onClick={exportManifest}>Export PDP manifest</button><button type="button" disabled={busy||policyDirty||draftDirty||manifestBlocking} onClick={publishManifest}>Publish PDP manifest</button><button type="button" disabled={busy} onClick={refresh}>Refresh</button></div>}
  {discoveryMode&&<p role="status">Discovery candidate. Confirm language, content type and exact fragrance. Save as draft only; publishing remains in Fragrance Connections.</p>}
  {error&&<p role="alert">{error}</p>}{notice&&<p role="status">{notice}</p>}{!discoveryMode&&<PdpPublishingStatus refreshKey={manifestRefresh} open={manifestOpen} onClose={()=>setManifestOpen(false)} onOpen={()=>setManifestOpen(true)} onBlockingChange={setManifestBlocking} requesting={manifestRequesting} expectedPr={manifestExpectedPr} publishError={manifestPublishError}/>}
  {!snapshot?<p role="status">{error?"Unable to load connections. Close and retry.":"Loading connections…"}</p>:<>
   {!discoveryMode&&<><div className="cc-gv-kpis cc-gv-connection-kpis">{[["Connections",snapshot.connections.length],["Published",snapshot.connections.filter(c=>c.status==="published").length],["PDP reserved",allocated.size+" / "+savedLimit],["Available",availablePdp?Math.max(0,savedLimit-allocated.size):0]].map(([k,v])=><div key={k}><small>{k}</small><strong>{v}</strong></div>)}</div>
   <form className="cc-gv-editor cc-gv-promotion" onSubmit={savePolicy}>
    <h3>Promotion management</h3><p>Independent editorial inclusion does not require a reciprocal agreement. Pilot is an internal editorial allocation, not a creator agreement. PDP placement requires a saved pilot or collaboration policy.</p>
    <fieldset disabled={busy||discoveryMode}><div className="cc-gv-editor-grid"><label>Collaboration status<select value={policy.collaboration_status} onChange={e=>changePolicy("collaboration_status",e.target.value)}>{choices(modes)}</select></label><label>PDP product limit<input type="number" min={0} max={500} step={1} required value={policy.pdp_product_limit} onChange={e=>changePolicy("pdp_product_limit",e.target.value)}/></label></div>
     <label>Internal collaboration note<textarea rows={3} maxLength={2000} value={policy.admin_note} onChange={e=>changePolicy("admin_note",e.target.value)}/></label>
     <p>Reserved products include draft and hidden connections. To pause, remove PDP allocations and reciprocal classifications first.</p>
     <button type="submit" disabled={busy||(!policyDirty&&!!snapshot.policy)}>Save promotion settings</button></fieldset>
   </form>
   <div className="cc-gv-voting-heading"><h3>Original content links</h3><button type="button" disabled={busy||discoveryMode} onClick={()=>selectConnection(null)}>+ New connection</button></div>
   <div className="cc-gv-suggestion-toolbar"><label>Find connection<input type="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Fragrance or title"/></label><label>Status<select value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">All statuses</option>{choices(statuses)}</select></label></div>
   <div className="cc-gv-connection-list">{filtered.map(c=><button type="button" key={c.id} disabled={busy||discoveryMode} aria-pressed={editing?.id===c.id} onClick={()=>selectConnection(c)}><strong>{productBySlug.get(c.product_slug)?.name||c.product_slug}</strong><span>{c.title}</span><small>{label(c.status)} · {c.show_portrait?"Portrait":""}{c.show_portrait&&c.show_pdp?" + ":""}{c.show_pdp?"PDP":""} · {label(c.placement_type)} · Priority {c.editorial_priority} · {c.verified_at?"Verified":"Unverified"}</small></button>)}{!filtered.length&&<p>No matching connections.</p>}</div>
   </>}
   <form className="cc-gv-editor cc-gv-connection-form" onSubmit={saveConnection}>
    {!discoveryMode&&<h3>{editing?"Edit connection":"New connection"}</h3>}
    <fieldset disabled={busy}>
    <label>Fragrance<select required value={draft.product_slug} onChange={e=>edit("product_slug",e.target.value)}><option value="">Choose from PlayNice catalog</option>{draft.product_slug&&!productBySlug.has(draft.product_slug)&&<option value={draft.product_slug} disabled>{draft.product_slug} (not in catalog)</option>}{catalog.map(p=><option key={p.slug} value={p.slug}>{p.name}</option>)}</select></label>
    <label>Original content title<input required maxLength={180} value={draft.title} onChange={e=>edit("title",e.target.value)}/></label>
    {!discoveryMode&&<label>Original source URL<input required type="url" maxLength={700} value={draft.source_url} onChange={e=>edit("source_url",e.target.value)}/></label>}
    {safeUrl(draft.source_url)&&<a className="cc-gv-source-verification-link" href={safeUrl(draft.source_url)} target="_blank" rel="noopener noreferrer">Open original content for verification ↗</a>}
    <div className="cc-gv-editor-grid">{!discoveryMode&&<label>Platform<select value={draft.platform} onChange={e=>edit("platform",e.target.value)}>{choices(platforms)}</select></label>}<label>Content type<select value={draft.content_type} onChange={e=>edit("content_type",e.target.value)}>{choices(types)}</select></label><label>Content language<input required minLength={2} maxLength={12} value={draft.content_language} onChange={e=>edit("content_language",e.target.value)}/></label>{!discoveryMode&&<label>Editorial status<select value={draft.status} onChange={e=>edit("status",e.target.value)}>{choices(statuses)}</select></label>}</div>
    <div className="cc-gv-editor-grid">{!discoveryMode&&<label>Editorial priority (1 = highest)<input type="number" min={1} max={100} step={1} required value={draft.editorial_priority} onChange={e=>edit("editorial_priority",e.target.value)}/></label>}<div><small>Editorial verification</small><p>{draft.verified_at?new Date(draft.verified_at).toLocaleString("en-GB",{timeZone:"Europe/Podgorica"}):"Not verified"}</p><button type="button" onClick={verify}>Confirm source verification</button></div></div>
    <p>Changing content or classification resets verification. Verification does not grant commercial usage rights.</p>
    <div className="cc-gv-placement"><label><input type="checkbox" checked={draft.show_portrait} onChange={e=>edit("show_portrait",e.target.checked)}/>Show on creator portrait</label>{!discoveryMode&&<label><input type="checkbox" checked={draft.show_pdp} disabled={discoveryMode||!availablePdp&&!draft.show_pdp} onChange={e=>edit("show_pdp",e.target.checked)}/>Show on product detail page</label>}</div>
    {!discoveryMode&&<><label>Placement classification<select value={draft.placement_type} onChange={e=>edit("placement_type",e.target.value)}><option value="editorial">Independent editorial</option><option value="reciprocal" disabled={discoveryMode||savedMode!=="agreed"}>Reciprocal promotion</option></select></label>
    <p>When opening an editorial draft with an enabled saved promotion policy and available capacity, PDP placement is suggested automatically; portrait placement is suggested only for a published eligible profile. Changes are saved only with Save connection. Reciprocal placements require a public profile and disclosure.</p></>}
    {discoveryMode&&<p>Draft · Independent editorial · Priority 50 · PDP disabled</p>}
    <div className="cc-gv-connection-actions"><button type="submit" disabled={busy||!draftDirty}>{busy?"Working…":discoveryMode?"Save draft":"Save connection"}</button>{!discoveryMode&&editing&&<button type="button" className="cc-gv-delete-connection" disabled={busy} onClick={deleteConnection}>Delete connection</button>}</div>
    </fieldset>
   </form>
  </>}
 </div>;
}
