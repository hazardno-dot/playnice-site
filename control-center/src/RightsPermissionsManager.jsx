import React,{useEffect,useRef,useState} from "react";
import {supabase} from "./supabase";
const types={photography:"Photography",video:"Video",article_publication:"Article publication",article_translation:"Article translation",commercial_usage:"Commercial usage"};
const statuses={pending:"Pending",granted:"Granted",declined:"Declined",revoked:"Revoked"};
const fields="id,right_type,asset_key,status,scope,evidence_reference,effective_at,recorded_at";
const empty={right_type:"photography",asset_key:"",status:"pending",scope:"",evidence_reference:"",effective_date:""};
const keyOf=r=>JSON.stringify([r.right_type,r.asset_key]);
const localDate=value=>new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/Podgorica",dateStyle:"medium",timeStyle:"short"}).format(new Date(value));
function localToday(){
 const p=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Podgorica",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date());
 const get=k=>p.find(x=>x.type===k).value;
 return get("year")+"-"+get("month")+"-"+get("day");
}
// Date input records calendar day in Montenegro. Resolve local midnight without assuming a fixed UTC offset.
function localMidnight(day){
 const base=Date.parse(day+"T00:00:00Z");
 const fmt=new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/Podgorica",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"});
 let t=base;
 for(let i=0;i<3;i++){const p=fmt.formatToParts(new Date(t)),get=k=>p.find(x=>x.type===k).value;const local=Date.parse(get("year")+"-"+get("month")+"-"+get("day")+"T"+get("hour")+":"+get("minute")+":"+get("second")+"Z");t+=base-local;}
 return new Date(t).toISOString();
}
export default function RightsPermissionsManager({creators,onNavigationGuard}){
 const [creatorId,setCreatorId]=useState(creators[0]?.id||"");
 const [rows,setRows]=useState(null);
 const [revision,setRevision]=useState(0);
 const [draft,setDraft]=useState({...empty});
 const [asset,setAsset]=useState(null);
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState("");
 const [notice,setNotice]=useState("");
 const [showHistory,setShowHistory]=useState(false);
 const [page,setPage]=useState(1);
 const lock=useRef(false),active=useRef(false);
 const dirty=JSON.stringify(draft)!==JSON.stringify(empty);
 const canLeave=()=>!lock.current&&(!dirty||window.confirm("Discard unsaved permission details?"));
 useEffect(()=>{active.current=true;return()=>{active.current=false;};},[]);
 useEffect(()=>{
  let live=true;setRows(null);setError("");setDraft({...empty});setAsset(null);setShowHistory(false);setPage(1);
  if(!creatorId)return;
  (async()=>{try{
   const all=[];
   for(let offset=0;;offset+=500){
    const {data,error}=await supabase.from("gv_permission_history").select(fields).eq("creator_id",creatorId).order("id",{ascending:false}).range(offset,offset+499);
    if(error)throw error;if(!live)return;if(!Array.isArray(data))throw Error("Invalid permission response.");
    all.push(...data);if(data.length<500)break;
   }
   if(live)setRows(all);
  }catch(e){if(live)setError(e.message||"Unable to load permissions.");}})();
  return()=>{live=false;};
 },[creatorId,revision]);
 useEffect(()=>{
  if(!onNavigationGuard)return;
  onNavigationGuard(()=>!lock.current&&(!dirty||window.confirm("Discard unsaved permission details?")));
  return()=>onNavigationGuard(null);
 },[dirty,onNavigationGuard]);
 useEffect(()=>{if(!dirty&&!busy)return;const warn=e=>{e.preventDefault();e.returnValue="";};window.addEventListener("beforeunload",warn);return()=>window.removeEventListener("beforeunload",warn);},[dirty,busy]);
 const latest=[...new Map((rows||[]).slice().reverse().map(r=>[keyOf(r),r])).values()].reverse();
 const edit=(k,v)=>{setDraft(d=>({...d,[k]:v}));setError("");setNotice("");};
 const reset=()=>{setDraft({...empty});setAsset(null);setError("");setNotice("");};
 const choose=r=>{
  if(!canLeave())return;
  setAsset(r);setDraft({...empty,right_type:r.right_type,asset_key:r.asset_key,scope:r.scope,status:"pending"});setError("");setNotice("");
 };
 const save=async e=>{
  e.preventDefault();if(lock.current||!rows||!creatorId)return;setError("");setNotice("");
  const assetKey=draft.asset_key.trim(),scope=draft.scope.trim(),evidence=draft.evidence_reference.trim();
  if(!assetKey||assetKey.length>180||!scope||scope.length>1500||evidence.length>1000){setError("Enter an asset identifier, specific permitted use and valid field lengths.");return;}
  if(!Object.prototype.hasOwnProperty.call(types,draft.right_type)||!Object.prototype.hasOwnProperty.call(statuses,draft.status)){setError("Invalid permission type or status.");return;}
  if(["granted","revoked"].includes(draft.status)&&!evidence){setError("A reference to actual evidence is required for grants and revocations.");return;}
  if(draft.effective_date&&draft.effective_date>localToday()){setError("Future effective dates are not supported in this register.");return;}
  const existing=latest.find(r=>r.right_type===draft.right_type&&r.asset_key===assetKey);
  if(existing&&!asset){setError("This asset already exists. Select its current record to add a new event.");return;}
  if(draft.status==="revoked"&&!existing){setError("Select an existing asset before recording a revocation.");return;}
  if(!window.confirm("Record this permission event? It becomes the latest recorded status for this asset and use. No content is automatically published or removed."))return;
  lock.current=true;setBusy(true);
  try{
   const {data:check,error:checkError}=await supabase.from("gv_permission_history").select("id").eq("creator_id",creatorId).eq("right_type",draft.right_type).eq("asset_key",assetKey).order("id",{ascending:false}).limit(1).maybeSingle();
   if(checkError)throw checkError;
   if((check?.id??null)!==(existing?.id??null))throw Error("Permission history changed. Refresh before recording.");
   const payload={creator_id:creatorId,right_type:draft.right_type,asset_key:assetKey,status:draft.status,scope,evidence_reference:evidence||null,...(draft.effective_date?{effective_at:localMidnight(draft.effective_date)}:{})};
   const {data,error}=await supabase.from("gv_permission_history").insert(payload).select(fields).single();
   if(error)throw error;if(!data)throw Error("Permission event not confirmed.");
   if(active.current){setRows(old=>[data,...old]);setDraft({...empty});setAsset(null);setPage(1);setNotice("Permission event recorded. Review any affected published material separately.");}
  }catch(e){if(active.current)setError(e.message||"Unable to record permission.");}
  finally{lock.current=false;if(active.current)setBusy(false);}
 };
 return <article className="cc-gv-detail cc-gv-rights">
  <div className="cc-gv-voting-heading"><div><small>GLOBAL VOICES · PRIVATE RIGHTS REGISTER</small><h2>Rights &amp; Permissions</h2></div><button type="button" disabled={busy} onClick={()=>{if(canLeave()){setNotice("");setRevision(n=>n+1);}}}>Refresh</button></div>
  <p>Record permission for a specific asset and use. Use a distinct asset identifier for each independently granted scope. No recorded permission is not consent. This register does not automatically publish or remove material.</p>
  <div className="cc-gv-editor"><label>Creator<select value={creatorId} disabled={busy} onChange={e=>{if(e.target.value!==creatorId&&canLeave()){setNotice("");setCreatorId(e.target.value);}}}>{creators.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label></div>
  {error&&<p role="alert">{error}</p>}{notice&&<p role="status">{notice}</p>}
  {!rows?<p role="status">{error?"Unable to load rights. Use Refresh to retry.":"Loading permissions…"}</p>:<>
   <div className="cc-gv-kpis">{Object.entries(statuses).map(([k,v])=><div key={k}><small>{v} · latest recorded</small><strong>{latest.filter(r=>r.status===k).length}</strong></div>)}</div>
   <div className="cc-gv-voting-heading"><h3>Latest recorded permissions</h3><button type="button" disabled={busy} onClick={()=>{if(canLeave())reset();}}>+ New asset</button></div>
   <div className="cc-gv-connection-list">{latest.map(r=><button key={r.id} type="button" disabled={busy} aria-pressed={asset?.id===r.id} onClick={()=>choose(r)}><strong>{r.asset_key}</strong><span>{types[r.right_type]} · {statuses[r.status]}</span><small>{r.scope}</small><small>Effective: {localDate(r.effective_at)}{r.evidence_reference?" · Evidence recorded":""}</small></button>)}{!latest.length&&<p>No recorded permissions. No consent is inferred.</p>}</div>
   <form className="cc-gv-editor cc-gv-connection-form" onSubmit={save}>
    <h3>{asset?"Record new event for "+asset.asset_key:"Record permission"}</h3>
    <fieldset disabled={busy}>
     <div className="cc-gv-editor-grid"><label>Permission type<select disabled={!!asset} value={draft.right_type} onChange={e=>edit("right_type",e.target.value)}>{Object.entries(types).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label><label>Status<select value={draft.status} onChange={e=>edit("status",e.target.value)}>{Object.entries(statuses).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label></div>
     <label>Asset / use identifier<input required readOnly={!!asset} maxLength={180} value={draft.asset_key} onChange={e=>edit("asset_key",e.target.value)} placeholder="portrait-photo-01-web-only"/></label>
     <label>Scope and restrictions<textarea required maxLength={1500} rows={3} value={draft.scope} onChange={e=>edit("scope",e.target.value)} placeholder="Describe the specific use, channels, limits and any expiry."/></label>
     <label>Evidence reference<input required={["granted","revoked"].includes(draft.status)} maxLength={1000} value={draft.evidence_reference} onChange={e=>edit("evidence_reference",e.target.value)} placeholder="Email subject/date or agreement reference"/></label>
     <label>Effective date (optional)<input type="date" max={localToday()} value={draft.effective_date} onChange={e=>edit("effective_date",e.target.value)}/></label>
     <p>Blank date records the current time. A selected date means midnight in Montenegro. Latest recorded event supersedes earlier entries for the same identifier; review scope and expiry manually.</p>
     <button type="submit" disabled={busy||!dirty}>{busy?"Recording…":"Record event"}</button>
    </fieldset>
   </form>
   <div className="cc-gv-voting-heading"><h3>Permission history · {rows.length}</h3><button type="button" aria-expanded={showHistory} onClick={()=>setShowHistory(v=>!v)}>{showHistory?"Hide history":"Show history"}</button></div>
   {showHistory&&<><div className="cc-gv-rights-history">{rows.slice(0,page*20).map(r=><section key={r.id}><strong>{r.asset_key} · {statuses[r.status]}</strong><small>{types[r.right_type]} · Effective {localDate(r.effective_at)} · Recorded {localDate(r.recorded_at)}</small><p>{r.scope}</p><small>Evidence: {r.evidence_reference||"Not recorded"}</small></section>)}</div>{rows.length>page*20&&<button type="button" onClick={()=>setPage(n=>n+1)}>Show more events</button>}</>}
  </>}
 </article>;
}
