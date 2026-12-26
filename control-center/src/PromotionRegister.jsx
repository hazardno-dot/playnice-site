import React,{useEffect,useRef,useState} from "react";
import {supabase} from "./supabase";
const fields="id,creator_id,direction,activity_type,basis,title,platform,status,planned_on,completed_on,evidence_url,agreement_reference,admin_note,created_at,updated_at";
const directions=["playnice_to_creator","creator_to_playnice"];
const types=["pdp_placement","portrait_feature","social_post","story","video","article","newsletter","other"];
const platforms=["website","instagram","youtube","tiktok","facebook","email","other"];
const statuses=["planned","confirmed","completed","cancelled"];
const bases=["independent","agreed_reciprocal"];
const label=s=>({playnice_to_creator:"PlayNice → Creator",creator_to_playnice:"Creator → PlayNice",pdp_placement:"PDP placement",agreed_reciprocal:"Agreed reciprocal"}[s]||String(s).replace(/_/g," ").replace(/^./,c=>c.toUpperCase()));
const options=values=>values.map(v=><option key={v} value={v}>{label(v)}</option>);
const defaults={direction:directions[0],activity_type:types[0],basis:bases[0],title:"",platform:platforms[0],status:statuses[0],planned_on:"",completed_on:"",evidence_url:"",agreement_reference:"",admin_note:""};
const toDraft=row=>row?Object.fromEntries(Object.keys(defaults).map(k=>[k,row[k]??""])):{...defaults};
const safeUrl=value=>{try{const u=new URL(value);return u.protocol==="https:"&&!u.username&&!u.password&&!u.port&&u.hostname.includes(".")?u.href:null;}catch{return null;}};
const localToday=()=>{const p=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Podgorica",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date());const get=k=>p.find(x=>x.type===k).value;return get("year")+"-"+get("month")+"-"+get("day");};
export default function PromotionRegister({creators,onNavigationGuard}){
 const [creatorId,setCreatorId]=useState(creators[0]?.id||"");
 const [rows,setRows]=useState(null);
 const [revision,setRevision]=useState(0);
 const [editing,setEditing]=useState(null);
 const [draft,setDraft]=useState(()=>toDraft(null));
 const [direction,setDirection]=useState("all");
 const [status,setStatus]=useState("all");
 const [basis,setBasis]=useState("all");
 const [query,setQuery]=useState("");
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState("");
 const [notice,setNotice]=useState("");
 const lock=useRef(false);
 const active=useRef(false);
 const dirty=JSON.stringify(draft)!==JSON.stringify(toDraft(editing));
 useEffect(()=>{active.current=true;return()=>{active.current=false;};},[]);
 useEffect(()=>{
  let live=true;setRows(null);setError("");setEditing(null);setDraft(toDraft(null));
  if(!creatorId)return;
  (async()=>{try{
   const all=[];let offset=0;
   for(;;){
    const {data,error}=await supabase.from("gv_promotion_activities").select(fields).eq("creator_id",creatorId).order("created_at",{ascending:false}).order("id").range(offset,offset+499);
    if(error)throw error;if(!live)return;
    const batch=data||[];all.push(...batch);if(batch.length<500)break;offset+=500;
   }
   if(live)setRows(all);
  }catch(e){if(live)setError(e.message||"Unable to load register.");}})();
  return()=>{live=false;};
 },[creatorId,revision]);
 useEffect(()=>{
  if(!dirty&&!busy)return;
  const warn=e=>{e.preventDefault();e.returnValue="";};
  window.addEventListener("beforeunload",warn);
  return()=>window.removeEventListener("beforeunload",warn);
 },[dirty,busy]);
 useEffect(()=>{
  if(!onNavigationGuard)return;
  const guard=()=>!lock.current&&(!dirty||window.confirm("Discard unsaved promotion activity changes?"));
  onNavigationGuard(guard);
  return()=>onNavigationGuard(null);
 },[dirty,onNavigationGuard]);
 const canLeave=()=>!lock.current&&(!dirty||window.confirm("Discard unsaved promotion activity changes?"));
 const selectCreator=id=>{if(id===creatorId||!canLeave())return;setNotice("");setRows(null);setCreatorId(id);};
 const selectActivity=row=>{if(!canLeave())return;setEditing(row);setDraft(toDraft(row));setError("");setNotice("");};
 const edit=(k,v)=>{setDraft(d=>({...d,[k]:v,...(k==="status"&&v!=="completed"?{completed_on:""}:{})}));setError("");setNotice("");};
 const save=async e=>{
  e.preventDefault();if(lock.current||!rows||!creatorId)return;
  setError("");setNotice("");
  const title=draft.title.trim();const note=draft.admin_note.trim();const ref=draft.agreement_reference.trim();
  const evidence=draft.evidence_url.trim()?safeUrl(draft.evidence_url.trim()):null;
  if(!title||title.length>180||note.length>2000||ref.length>500||(draft.evidence_url.trim()&&(!evidence||evidence.length>700))){setError("Check title, evidence URL and field lengths.");return;}
  if(draft.basis==="agreed_reciprocal"&&!ref){setError("Enter a reference to the actual reciprocal agreement.");return;}
  if(draft.status==="completed"&&(!draft.completed_on||draft.completed_on>localToday()||(!evidence&&!note))){setError("Completed activity requires a valid completion date and evidence or an internal note.");return;}
  if(draft.status==="completed"&&editing?.status!=="completed"&&!window.confirm("Confirm that this promotion activity actually took place."))return;
  lock.current=true;setBusy(true);
  try{
   const payload={...draft,title,admin_note:note,agreement_reference:ref,evidence_url:evidence,planned_on:draft.planned_on||null,completed_on:draft.status==="completed"?draft.completed_on:null};
   const q=editing?supabase.from("gv_promotion_activities").update(payload).eq("id",editing.id).eq("creator_id",creatorId).eq("updated_at",editing.updated_at):supabase.from("gv_promotion_activities").insert({...payload,creator_id:creatorId});
   const {data,error}=await q.select(fields).maybeSingle();
   if(error)throw error;if(!data)throw Error("Activity changed or access denied. Refresh and retry.");
   if(active.current){setRows(old=>editing?old.map(r=>r.id===data.id?data:r):[data,...old]);setEditing(data);setDraft(toDraft(data));setNotice("Activity saved.");}
  }catch(e){if(active.current)setError(e.message||"Save failed.");}
  finally{lock.current=false;if(active.current)setBusy(false);}
 };
 const filtered=(rows||[]).filter(r=>(direction==="all"||r.direction===direction)&&(status==="all"||r.status===status)&&(basis==="all"||r.basis===basis)&&[r.title,r.platform,r.activity_type].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
 const completed=d=>rows?.filter(r=>r.direction===d&&r.status==="completed").length??"—";
 return <article className="cc-gv-detail cc-gv-register">
  <div className="cc-gv-voting-heading"><div><small>GLOBAL VOICES · PRIVATE BUSINESS REGISTER</small><h2>Promotion Register</h2></div><button type="button" disabled={busy} onClick={()=>{if(canLeave()){setNotice("");setRevision(n=>n+1);}}}>Refresh</button></div>
  <p>Record independent and agreed reciprocal activities. Entries do not publish content, change collaboration status, or allocate PDP products.</p>
  <div className="cc-gv-editor"><label>Creator<select value={creatorId} disabled={busy} onChange={e=>selectCreator(e.target.value)}>{creators.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label></div>
  {error&&<p role="alert">{error}</p>}{notice&&<p role="status">{notice}</p>}
  {!rows?<p role="status">{error?"Unable to load activities. Use Refresh to retry.":"Loading promotion activities…"}</p>:<>
  <div className="cc-gv-kpis"><div><small>PlayNice → Creator · completed</small><strong>{completed(directions[0])}</strong></div><div><small>Creator → PlayNice · completed</small><strong>{completed(directions[1])}</strong></div><div><small>Planned / confirmed</small><strong>{rows.filter(r=>["planned","confirmed"].includes(r.status)).length}</strong></div><div><small>Total activities</small><strong>{rows.length}</strong></div></div>
  <div className="cc-gv-voting-heading"><h3>Activity history</h3><button type="button" disabled={busy} onClick={()=>selectActivity(null)}>+ New activity</button></div>
  <div className="cc-gv-performance-filters"><label>Direction<select value={direction} onChange={e=>setDirection(e.target.value)}><option value="all">All directions</option>{options(directions)}</select></label><label>Status<select value={status} onChange={e=>setStatus(e.target.value)}><option value="all">All statuses</option>{options(statuses)}</select></label><label>Basis<select value={basis} onChange={e=>setBasis(e.target.value)}><option value="all">All bases</option>{options(bases)}</select></label></div>
  <div className="cc-gv-editor"><label>Search activities<input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Title, platform or activity type"/></label></div>
  <div className="cc-gv-connection-list">{filtered.map(r=><button type="button" key={r.id} disabled={busy} aria-pressed={editing?.id===r.id} onClick={()=>selectActivity(r)}><strong>{r.title}</strong><span>{label(r.direction)} · {label(r.platform)} · {label(r.status)}</span><small>{label(r.basis)} · {r.completed_on||r.planned_on||"No activity date"}</small></button>)}{!filtered.length&&<p>No matching activities.</p>}</div>
  <form className="cc-gv-editor cc-gv-connection-form" onSubmit={save}>
   <h3>{editing?"Edit activity":"New activity"}</h3>
   <fieldset disabled={busy}>
   <label>Title<input required maxLength={180} value={draft.title} onChange={e=>edit("title",e.target.value)}/></label>
   <div className="cc-gv-editor-grid">{[["Direction","direction",directions],["Activity","activity_type",types],["Platform","platform",platforms],["Basis","basis",bases],["Status","status",statuses]].map(([name,k,values])=><label key={k}>{name}<select value={draft[k]} onChange={e=>edit(k,e.target.value)}>{options(values)}</select></label>)}</div>
   <div className="cc-gv-editor-grid"><label>Planned date<input type="date" value={draft.planned_on} onChange={e=>edit("planned_on",e.target.value)}/></label>{draft.status==="completed"&&<label>Completion date<input type="date" required max={localToday()} value={draft.completed_on} onChange={e=>edit("completed_on",e.target.value)}/></label>}</div>
   <label>Evidence URL<input type="url" maxLength={700} value={draft.evidence_url} onChange={e=>edit("evidence_url",e.target.value)}/></label>
   {safeUrl(draft.evidence_url)&&<a href={safeUrl(draft.evidence_url)} target="_blank" rel="noopener noreferrer">Open evidence ↗</a>}
   <label>Agreement reference<input required={draft.basis==="agreed_reciprocal"} maxLength={500} value={draft.agreement_reference} onChange={e=>edit("agreement_reference",e.target.value)}/></label>
   <label>Internal note / evidence<textarea rows={4} maxLength={2000} value={draft.admin_note} onChange={e=>edit("admin_note",e.target.value)}/></label>
   <p>For completed activities, provide a date and evidence URL or internal evidence note. Agreed reciprocal activity requires an actual agreement reference.</p>
   {editing&&<small>Last updated: {new Date(editing.updated_at).toLocaleString("en-GB",{timeZone:"Europe/Podgorica"})}</small>}
   <button type="submit" disabled={busy||!dirty}>{busy?"Saving…":"Save activity"}</button>
   </fieldset>
  </form>
  </>}
 </article>;
}
