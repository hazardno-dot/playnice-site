import React,{useEffect,useRef,useState} from "react";
import {supabase} from "./supabase";
import "./global-voices-launch.css";
import GlobalVoicesPublishingSeo from "./GlobalVoicesPublishingSeo";
const options=[
 ["master_enabled","Master Launch Control","Overrides every public feature.",[]],
 ["directory_enabled","Global Voices Directory","Public creator directory.",[]],
 ["portraits_enabled","Creator Portraits","Public individual profiles and editorial connections.",[]],
 ["voting_enabled","Community Voting","Appreciation and public totals.",["portraits_enabled"]],
 ["suggestions_enabled","Creator Suggestions","Public creator suggestions.",["directory_enabled"]],
 ["pdp_enabled","PDP Fragrance Connections","Eligible review links on product pages.",["portraits_enabled"]],
 ["analytics_enabled","Creator Performance Tracking","Eligible connection analytics; production environment safeguards also apply.",["portraits_enabled"]],
 ["guest_enabled","Share Your Art","Public guest articles; separate publication rights and infrastructure gates also apply.",["portraits_enabled"]]
];
const keys=options.map(([k])=>k);
const fields=["singleton",...keys,"updated_at"].join(",");
const valid=row=>row?.singleton===true&&typeof row.updated_at==="string"&&keys.every(k=>typeof row[k]==="boolean");
const fromRow=row=>Object.fromEntries(keys.map(k=>[k,row[k]]));
// Keep activation interlocked until the complete gate integration and preview QA are approved.
// Emergency disabling remains available; this constant is not the database security boundary.
const activationReady=false;
export default function GlobalVoicesLaunchControl({onNavigationGuard}){
 const [row,setRow]=useState(null),[draft,setDraft]=useState(null),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState(""),[revision,setRevision]=useState(0);
 const lock=useRef(false),alive=useRef(false);
 const dirty=!!row&&!!draft&&keys.some(k=>row[k]!==draft[k]);
 useEffect(()=>{alive.current=true;return()=>{alive.current=false;};},[]);
 useEffect(()=>{let live=true;setLoading(true);setError("");setRow(null);setDraft(null);supabase.from("gv_launch_control").select(fields).eq("singleton",true).single().then(({data,error})=>{if(!live)return;if(error||!valid(data)){setError(error?.message||"Invalid launch configuration.");return;}setRow(data);setDraft(fromRow(data));}).catch(e=>{if(live)setError(e.message||"Unable to load launch configuration.");}).finally(()=>{if(live)setLoading(false);});return()=>{live=false;};},[revision]);
 useEffect(()=>{if(!onNavigationGuard)return;onNavigationGuard(()=>!lock.current&&(!dirty||window.confirm("Discard unsaved launch changes?")));return()=>onNavigationGuard(null);},[dirty,onNavigationGuard]);
 useEffect(()=>{if(!dirty&&!busy)return;const warn=e=>{e.preventDefault();e.returnValue="";};window.addEventListener("beforeunload",warn);return()=>window.removeEventListener("beforeunload",warn);},[dirty,busy]);
 const refresh=()=>{if(lock.current||dirty&&!window.confirm("Discard unsaved launch changes?"))return;setNotice("");setRevision(n=>n+1);};
 const save=async emergency=>{
  if(lock.current||!row||!draft||loading)return;
  const payload=emergency?{master_enabled:false}:draft;
  if(!emergency&&!dirty)return;
  if(!activationReady&&keys.some(k=>payload[k]===true&&!row[k])){setError("Activation is interlocked until integration QA is approved.");return;}
  if(!window.confirm(emergency?"Switch Master OFF immediately? Individual saved settings will remain unchanged; unsaved edits will be discarded.":"Save these launch settings? This affects public availability."))return;
  lock.current=true;setBusy(true);setError("");setNotice("");
  try{
   const {data,error}=await supabase.from("gv_launch_control").update(payload).eq("singleton",true).eq("updated_at",row.updated_at).select(fields).maybeSingle();
   if(error)throw error;if(!valid(data))throw Error("Configuration changed elsewhere or access denied. Refresh before retrying.");
   if(alive.current){setRow(data);setDraft(fromRow(data));setNotice(emergency?"Master OFF saved.":"Launch configuration saved.");}
  }catch(e){if(alive.current)setError(e.message||"Save failed.");}finally{lock.current=false;if(alive.current)setBusy(false);}
 };
 const eligible=(k,deps)=>!!row?.[k]&&(k==="master_enabled"||row.master_enabled&&deps.every(dep=>row[dep]));
 return <article className="cc-gv-detail cc-gv-launch">
 <div className="cc-gv-voting-heading"><div><small>GLOBAL VOICES · PUBLISHING &amp; SEO</small><h2>Launch Control</h2></div><button type="button" disabled={busy||loading} onClick={refresh}>Refresh</button></div>
 <p>Manage saved public feature flags independently of deployment. Master OFF overrides feature flags without resetting them. A saved ON flag alone does not prove live availability.</p>
 {!activationReady&&<div className="cc-gv-launch-warning" role="status"><strong>Activation interlocked</strong><p>Production integration is complete, but activation remains interlocked pending formal launch approval, enabled-state QA and confirmation of database enforcement and guest publication safeguards. Existing settings can be switched off.</p></div>}
 {error&&<p role="alert">{error}</p>}{notice&&<p role="status">{notice}</p>}
 {loading?<p role="status">Loading launch configuration…</p>:!row||!draft?<p>Configuration unavailable. Do not infer public availability. Refresh to retry.</p>:<>
 <div className="cc-gv-launch-master"><div><small>SAVED MASTER FLAG</small><strong>{row.master_enabled?"ON":"OFF"}</strong><span>{row.master_enabled?"Feature gates evaluated individually":"All central public gates disabled"}</span></div><button type="button" disabled={busy||!row.master_enabled} onClick={()=>save(true)}>Emergency Master OFF</button></div>
 <div className="cc-gv-launch-list">{options.map(([k,label,description,deps])=><div key={k} className="cc-gv-launch-row"><div><strong>{label}</strong><p>{description}</p><small>Saved: {row[k]?"ON":"OFF"} · Central eligibility: {eligible(k,deps)?"ON":"OFF"}{draft[k]!==row[k]?" · Unsaved change":""}</small></div><label className="cc-gv-launch-switch"><input type="checkbox" role="switch" aria-label={label} checked={draft[k]} disabled={busy||!activationReady&&!row[k]} onChange={e=>{setDraft(d=>({...d,[k]:e.target.checked}));setNotice("");}}/><span aria-hidden="true"/></label></div>)}</div>
 <div className="cc-gv-launch-actions"><button type="button" disabled={busy||!dirty} onClick={()=>save(false)}>{busy?"Saving…":"Save launch settings"}</button><button type="button" disabled={busy||!dirty} onClick={()=>{setDraft(fromRow(row));setError("");setNotice("");}}>Discard changes</button></div>
 <p><small>Last saved: {new Date(row.updated_at).toLocaleString("en-GB",{timeZone:"Europe/Podgorica"})} · Europe/Podgorica</small></p>
 </>}
 <hr/><GlobalVoicesPublishingSeo launch={row}/>
 </article>;
}
