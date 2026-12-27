import React,{useEffect,useRef,useState} from "react";
import {supabase} from "./supabase";
const fields="id,creator_name,channel_url,reason,language,status,admin_note,created_at,updated_at";
const statuses=["new","under_review","accepted","declined","duplicate","added"];
const label=s=>s.replace(/_/g," ").replace(/\b\w/g,c=>c.toUpperCase());
const pageSize=25;
const date=value=>new Intl.DateTimeFormat("en-GB",{dateStyle:"medium",timeStyle:"short",timeZone:"Europe/Podgorica"}).format(new Date(value));
function safeLink(value){try{const u=new URL(value);return u.protocol==="https:"&&!u.username&&!u.password?u.href:null;}catch{return null;}}
function Review({row,onSaved,onDirty}){
 const [status,setStatus]=useState(row.status);
 const [note,setNote]=useState(row.admin_note||"");
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState("");
 const lock=useRef(false);
 const dirty=status!==row.status||note!==(row.admin_note||"");
 useEffect(()=>{onDirty(dirty);},[dirty,onDirty]);
 const save=async e=>{
  e.preventDefault();if(lock.current||!dirty)return;
  lock.current=true;setBusy(true);setError("");
  try{
   const {data,error}=await supabase.from("gv_creator_suggestions").update({status,admin_note:note.trim()}).eq("id",row.id).eq("updated_at",row.updated_at).select(fields).maybeSingle();
   if(error)throw error;
   if(!data)throw Error("Suggestion changed or access denied. Refresh before retrying.");
   onSaved(data);
  }catch(e){setError(e.message||"Unable to save review.");}
  finally{lock.current=false;setBusy(false);}
 };
 const url=safeLink(row.channel_url);
 return <form className="cc-gv-editor cc-gv-review" onSubmit={save}>
  <div><small>{date(row.created_at)} · {row.language.toUpperCase()}</small><h2>{row.creator_name}</h2>{url?<a href={url} target="_blank" rel="noopener noreferrer">{url} ↗</a>:<p>Invalid channel link.</p>}</div>
  <div><h3>Community reason</h3><p className="cc-gv-suggestion-reason">{row.reason||"No reason provided."}</p></div>
  <label>Review status<select disabled={busy} value={status} onChange={e=>setStatus(e.target.value)}>{statuses.map(s=><option key={s} value={s}>{label(s)}</option>)}</select></label>
  <label>Internal editorial note<textarea disabled={busy} rows={5} maxLength={2000} value={note} onChange={e=>setNote(e.target.value)}/><small>{note.length}/2000</small></label>
  <p>Accepted and Added are moderation labels only. Saving does not create or publish a creator profile.</p>
  {error&&<p role="alert">{error}</p>}
  <button type="submit" disabled={busy||!dirty}>{busy?"Saving…":"Save review"}</button>
 </form>;
}
export default function CreatorSuggestionsManager(){
 const [filter,setFilter]=useState("all");
 const [page,setPage]=useState(0);
 const [revision,setRevision]=useState(0);
 const [rows,setRows]=useState(null);
 const [count,setCount]=useState(0);
 const [selected,setSelected]=useState(null);
 const [error,setError]=useState("");
 const [message,setMessage]=useState("");
 const [dirty,setDirty]=useState(false);
 const allow=()=>!dirty||window.confirm("Discard unsaved review changes?");
 useEffect(()=>{
  let active=true;setRows(null);setError("");
  (async()=>{try{
   let q=supabase.from("gv_creator_suggestions").select(fields,{count:"exact"});
   if(filter!=="all")q=q.eq("status",filter);
   const {data,error,count}=await q.order("created_at",{ascending:false}).order("id",{ascending:false}).range(page*pageSize,(page+1)*pageSize-1);
   if(error)throw error;
   if(active){setRows(data||[]);setCount(count||0);}
  }catch(e){if(active)setError(e.message||"Suggestions unavailable.");}})();
  return()=>{active=false;};
 },[filter,page,revision]);
 useEffect(()=>{if(!dirty)return;const warn=e=>{e.preventDefault();e.returnValue="";};window.addEventListener("beforeunload",warn);return()=>window.removeEventListener("beforeunload",warn);},[dirty]);
 const change=fn=>{if(!allow())return;setDirty(false);setSelected(null);setMessage("");fn();};
 const current=rows?.find(r=>r.id===selected);
 const saved=row=>{setDirty(false);setMessage("Review saved.");setSelected(null);setPage(0);setRevision(n=>n+1);};
 return <article className="cc-gv-detail cc-gv-suggestions">
  <div className="cc-gv-voting-heading"><div><small>GLOBAL VOICES · COMMUNITY</small><h2>Creator Suggestions</h2></div><button type="button" onClick={()=>change(()=>setRevision(n=>n+1))}>Refresh</button></div>
  <p>Private editorial queue. Each row is a submitted suggestion, not a published profile.</p>
  <div className="cc-gv-suggestion-toolbar"><label>Status<select value={filter} onChange={e=>{const value=e.target.value;change(()=>{setFilter(value);setPage(0);});}}><option value="all">All statuses</option>{statuses.map(s=><option key={s} value={s}>{label(s)}</option>)}</select></label>{rows&&<span>{count} matching suggestions</span>}</div>
  {message&&<p role="status">{message}</p>}
  {error?<p role="alert">{error}</p>:rows===null?<p role="status">Loading suggestions…</p>:rows.length===0?<p role="status">No suggestions in this view.</p>:<div className="cc-gv-suggestion-layout">
   <div className="cc-gv-list cc-gv-suggestion-list">{rows.map(row=><button type="button" key={row.id} aria-pressed={selected===row.id} onClick={()=>{if(selected===row.id||!allow())return;setDirty(false);setSelected(row.id);setMessage("");}}><span><strong>{row.creator_name}</strong><small>{label(row.status)} · {date(row.created_at)}</small></span></button>)}</div>
   {current?<Review key={current.id+current.updated_at} row={current} onSaved={saved} onDirty={setDirty}/>:<p>Select a suggestion to review.</p>}
  </div>}
  {rows&&count>pageSize&&<div className="cc-gv-suggestion-pagination"><button type="button" disabled={page===0} onClick={()=>change(()=>setPage(n=>n-1))}>Previous</button><span>Page {page+1} of {Math.ceil(count/pageSize)}</span><button type="button" disabled={(page+1)*pageSize>=count} onClick={()=>change(()=>setPage(n=>n+1))}>Next</button></div>}
 </article>;
}
