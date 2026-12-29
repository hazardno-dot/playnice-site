import React,{useEffect,useRef,useState} from "react";
import {supabase} from "./supabase";

const fields="creator_id,professional_email,communication_status,last_contact_on,follow_up_on,internal_note,updated_at";
const statuses={not_contacted:"Not contacted",awaiting_reply:"Awaiting reply",replied:"Replied",connected:"Connected",paused:"Paused",do_not_contact:"Do not contact"};
const blocked=s=>s==="paused"||s==="do_not_contact";
const contacted=s=>["awaiting_reply","replied","connected"].includes(s);
const empty={professional_email:"",communication_status:"not_contacted",last_contact_on:"",follow_up_on:"",internal_note:""};
const toDraft=row=>Object.fromEntries(Object.keys(empty).map(k=>[k,row?.[k]??empty[k]]));
function today(){
 const parts=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Podgorica",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date());
 const get=k=>parts.find(p=>p.type===k).value;
 return get("year")+"-"+get("month")+"-"+get("day");
}
const due=(row,date)=>!!row?.follow_up_on&&!blocked(row.communication_status)&&row.follow_up_on<=date;
const formatDate=value=>value?value.split("-").reverse().join("."):"—";

import {creatorCapabilities} from "../lib/creator-workflow.mjs";
export default function CreatorOutreach({creators,onNavigationGuard}){
 const [records,setRecords]=useState(null);
 const [revision,setRevision]=useState(0);
 const [selected,setSelected]=useState("");
 const [draft,setDraft]=useState(()=>toDraft(null));
 const [filter,setFilter]=useState("all");
 const [query,setQuery]=useState("");
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState("");
 const [notice,setNotice]=useState("");
 const [date,setDate]=useState(today);
 const lock=useRef(false),active=useRef(false);
 const current=records?.find(r=>r.creator_id===selected);
 const creator=creators.find(c=>c.id===selected);
 const outreachEnabled=!!creator&&creatorCapabilities(creator).outreach;
 const dirty=!!creator&&JSON.stringify(draft)!==JSON.stringify(toDraft(current));
 useEffect(()=>{active.current=true;const timer=setInterval(()=>setDate(today()),60000);return()=>{active.current=false;clearInterval(timer);};},[]);
 useEffect(()=>{
  let live=true;setRecords(null);setError("");setNotice("");setSelected("");setDraft(toDraft(null));
  (async()=>{try{
   const all=[];
   for(let offset=0;;offset+=500){
    const {data,error}=await supabase.from("gv_outreach_workspace").select(fields).order("creator_id").range(offset,offset+499);
    if(error)throw error;if(!live)return;
    if(!Array.isArray(data))throw Error("Invalid outreach response.");
    all.push(...data);if(data.length<500)break;
   }
   if(live)setRecords(all);
  }catch(e){if(live)setError(e.message||"Unable to load outreach.");}})();
  return()=>{live=false;};
 },[revision]);
 const canLeave=()=>!lock.current&&(!dirty||window.confirm("Discard unsaved outreach changes?"));
 useEffect(()=>{
  if(!onNavigationGuard)return;
  onNavigationGuard(()=>!lock.current&&(!dirty||window.confirm("Discard unsaved outreach changes?")));
  return()=>onNavigationGuard(null);
 },[dirty,onNavigationGuard]);
 useEffect(()=>{
  if(!dirty&&!busy)return;
  const warn=e=>{e.preventDefault();e.returnValue="";};
  window.addEventListener("beforeunload",warn);
  return()=>window.removeEventListener("beforeunload",warn);
 },[dirty,busy]);
 const selectCreator=id=>{
  if(id===selected||!canLeave())return;
  setSelected(id);setDraft(toDraft(records.find(r=>r.creator_id===id)));setError("");setNotice("");
 };
 const edit=(key,value)=>{
  setDraft(d=>({...d,[key]:value,...(key==="communication_status"&&blocked(value)?{follow_up_on:""}:{})}));
  setError("");setNotice("");
 };
 const save=async e=>{
  e.preventDefault();if(lock.current||!records||!creator||!dirty)return;
  setError("");setNotice("");
  const email=draft.professional_email.trim(),note=draft.internal_note.trim(),last=draft.last_contact_on,follow=draft.follow_up_on,status=draft.communication_status;
  if(email&&(email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))){setError("Enter a valid professional email.");return;}
  if(note.length>1000||!Object.prototype.hasOwnProperty.call(statuses,status)){setError("Check the communication status and note.");return;}
  if((last&&last>today())||(contacted(status)&&!last)){setError("Enter a valid last contact date, not in the future.");return;}
  if(follow&&(blocked(status)||(last&&follow<last))){setError("Follow-up must not precede last contact or be set while contact is paused.");return;}
  lock.current=true;setBusy(true);
  try{
   const payload={professional_email:email||null,communication_status:status,last_contact_on:last||null,follow_up_on:follow||null,internal_note:note};
   const request=current?supabase.from("gv_outreach_workspace").update(payload).eq("creator_id",selected).eq("updated_at",current.updated_at):supabase.from("gv_outreach_workspace").insert({...payload,creator_id:selected});
   const {data,error}=await request.select(fields).maybeSingle();
   if(error)throw error;if(!data)throw Error("Record changed or access denied. Refresh before saving again.");
   if(active.current){setRecords(old=>[...old.filter(r=>r.creator_id!==data.creator_id),data]);setDraft(toDraft(data));setNotice("Outreach details saved.");}
  }catch(e){if(active.current)setError(e.code==="23505"?"Another session created this record. Refresh before saving again.":e.message||"Save failed.");}
  finally{lock.current=false;if(active.current)setBusy(false);}
 };
 const byId=new Map((records||[]).map(r=>[r.creator_id,r]));
 const all=creators.map(c=>({creator:c,row:byId.get(c.id),status:byId.get(c.id)?.communication_status||"not_contacted"}));
 const filtered=all.filter(x=>(filter==="all"||(filter==="due"?due(x.row,date):x.status===filter))&&x.creator.name.toLowerCase().includes(query.trim().toLowerCase()));
 return <article className="cc-gv-detail cc-gv-outreach">
  <div className="cc-gv-voting-heading"><div><small>GLOBAL VOICES · PRIVATE RELATIONSHIP TRACKER</small><h2>Creator Outreach</h2></div><button type="button" disabled={busy} onClick={()=>{if(canLeave())setRevision(n=>n+1);}}>Refresh</button></div>
  <p>Email remains the communication channel. This is the authoritative communication status; editorial visibility, permissions and promotion agreements are managed separately. Nothing is sent or published by this module.</p>
  {error&&<p role="alert">{error}</p>}
  {!records?<p role="status">{error?"Unable to load outreach. Use Refresh to retry.":"Loading outreach…"}</p>:<>
   <div className="cc-gv-kpis">{[["Total creators",all.length],["Awaiting reply",all.filter(x=>x.status==="awaiting_reply").length],["Responded / connected",all.filter(x=>["replied","connected"].includes(x.status)).length],["Follow-up due",all.filter(x=>due(x.row,date)).length]].map(([label,value])=><div key={label}><small>{label}</small><strong>{value}</strong></div>)}</div>
   <div className="cc-gv-editor cc-gv-editor-grid"><label>Find creator<input type="search" value={query} onChange={e=>setQuery(e.target.value)}/></label><label>Communication status<select value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">All creators</option><option value="due">Follow-up due</option>{Object.entries(statuses).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label></div>
   <div className="cc-gv-outreach-layout">
    <div className="cc-gv-connection-list">{filtered.map(({creator:c,row,status})=><button key={c.id} type="button" disabled={busy} aria-pressed={selected===c.id} onClick={()=>selectCreator(c.id)}><strong>{c.name}</strong><span>{statuses[status]} · Last contact: {formatDate(row?.last_contact_on)}</span><small className={due(row,date)?"cc-gv-outreach-due":""}>Follow-up: {formatDate(row?.follow_up_on)}{due(row,date)?" · Due":""}</small></button>)}{!filtered.length&&<p>No matching creators.</p>}</div>
    {creator?<form className="cc-gv-editor cc-gv-connection-form" onSubmit={save}>
     <h3>{creator.name}</h3>
     {!outreachEnabled&&<p>Outreach is disabled for this creator. Existing contact history remains visible.</p>}
     <fieldset disabled={busy||!outreachEnabled}>
      <label>Professional email<input type="email" maxLength={254} value={draft.professional_email} onChange={e=>edit("professional_email",e.target.value)} placeholder="Business email address"/></label>
      <label>Communication status<select value={draft.communication_status} onChange={e=>edit("communication_status",e.target.value)}>{Object.entries(statuses).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>
      <div className="cc-gv-editor-grid"><label>Last contact<input type="date" max={date} required={contacted(draft.communication_status)} value={draft.last_contact_on} onChange={e=>edit("last_contact_on",e.target.value)}/></label><label>Next follow-up<input type="date" disabled={blocked(draft.communication_status)} min={draft.last_contact_on||undefined} value={draft.follow_up_on} onChange={e=>edit("follow_up_on",e.target.value)}/></label></div>
      {blocked(draft.communication_status)&&<p>Follow-up disabled for this contact status.</p>}
      <label>Internal note / next action<textarea rows={3} maxLength={1000} value={draft.internal_note} onChange={e=>edit("internal_note",e.target.value)} placeholder="Important agreement or next step; do not copy email threads."/></label>
      <small>{draft.internal_note.length}/1000 · Private · Dates in Montenegro local time</small>
      <button type="submit" disabled={busy||!dirty||!outreachEnabled}>{busy?"Saving…":"Save outreach"}</button>
      {notice&&<p role="status">{notice}</p>}
     </fieldset>
    </form>:<p>Select a creator to manage contact details.</p>}
   </div>
  </>}
 </article>;
}
