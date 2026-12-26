import React,{useEffect,useRef,useState} from "react";
import {supabase} from "./supabase";
const fields="article_id,language,version_id,publication_event_id,translation_event_id,reviewed_until,selected_at,active";
export default function GuestPublicationControls({version,rights,disabled,onChanged}){
 const [row,setRow]=useState(undefined),[launch,setLaunch]=useState(null),[error,setError]=useState(""),[notice,setNotice]=useState(""),[until,setUntil]=useState(""),[confirmed,setConfirmed]=useState(false),[busy,setBusy]=useState(false),[revision,setRevision]=useState(0);
 const lock=useRef(false);
 useEffect(()=>{let live=true;setRow(undefined);setLaunch(null);setError("");setConfirmed(false);setUntil("");Promise.all([supabase.from("gv_guest_publications").select(fields).eq("article_id",version.article_id).eq("language",version.language).maybeSingle(),supabase.from("gv_launch_control").select("master_enabled,portraits_enabled,guest_enabled").eq("singleton",true).single()]).then(([p,l])=>{if(!live)return;if(p.error||l.error){setError(p.error?.message||l.error?.message);return;}setRow(p.data);if(!l.data||!["master_enabled","portraits_enabled","guest_enabled"].every(k=>typeof l.data[k]==="boolean")){setError("Invalid launch configuration.");return;}setLaunch(l.data.master_enabled&&l.data.portraits_enabled&&l.data.guest_enabled);}).catch(e=>{if(live)setError(e.message);});return()=>{live=false;};},[version.id,version.updated_at,revision]);
 const grant=rights?.checks?.find(c=>c.right_type==="article_publication"&&c.status==="granted");
 const translation=rights?.checks?.find(c=>c.right_type==="article_translation"&&c.status==="granted");
 const eligible=rights?.version_id===version.id&&rights.rights_recorded&&rights.source_not_withdrawn&&version.editorial_status==="ready"&&grant?.event_id&&(version.kind==="original"||translation?.event_id);
 const save=async withdraw=>{
  if(lock.current||disabled||row===undefined||launch===null)return;
  if(withdraw&&(!row?.active||row.version_id!==version.id))return;
  if(!withdraw&&(!eligible||!confirmed||!until))return;
  const date=new Date(until+"T00:00:00Z");
  if(!withdraw&&(!Number.isFinite(date.getTime())||date<=new Date())){setError("Review expiry must be a future date (00:00 UTC).");return;}
  if(!window.confirm(withdraw?"Withdraw this selected version?":"Select this exact version and grant events for publication? It may become visible whenever launch is enabled."))return;
  lock.current=true;setBusy(true);setError("");setNotice("");
  try{
   const payload=withdraw?{active:false}:{version_id:version.id,publication_event_id:grant.event_id,translation_event_id:version.kind==="translation"?translation.event_id:null,reviewed_until:date.toISOString(),active:true};
   const q=row?supabase.from("gv_guest_publications").update(payload).eq("article_id",version.article_id).eq("language",version.language).eq("selected_at",row.selected_at).eq("active",row.active):supabase.from("gv_guest_publications").insert({...payload,article_id:version.article_id,language:version.language});
   const {data,error}=await q.select(fields).maybeSingle();if(error)throw error;if(!data)throw Error("Selection changed elsewhere. Refresh before retrying.");
   setRow(data);setConfirmed(false);setUntil("");setNotice(withdraw?"Selection withdrawn.":"Version selected. Public eligibility is checked on every read.");onChanged?.();
  }catch(e){setError(e.message||"Selection failed.");}finally{lock.current=false;setBusy(false);}
 };
 return <section className="cc-gv-permissions"><h3>Publication selection</h3><p>Central launch eligibility: {launch===null?"Unknown":launch?"Enabled":"Off"}. Selection is not proof of current public visibility.</p>
 {error&&<p role="alert">{error}</p>}{notice&&<p role="status">{notice}</p>}
 <button type="button" disabled={busy||disabled} onClick={()=>setRevision(n=>n+1)}>Refresh selection</button>
 {row!==undefined&&launch!==null&&<><p>{row?.active?(row.version_id===version.id?"This version is selected.":"Another version is selected for this language."):"No active selection."}{row?.active?" Review expiry: "+row.reviewed_until:""}</p>
 <label>Review expiry date (00:00 UTC)<input type="date" disabled={busy||disabled} value={until} onChange={e=>setUntil(e.target.value)}/></label>
 <label><input type="checkbox" checked={confirmed} disabled={busy||disabled} onChange={e=>setConfirmed(e.target.checked)}/> I reviewed the evidence, exact scope, expiry and source authority for this version.</label>
 <button type="button" disabled={busy||disabled||!eligible||!confirmed||!until} onClick={()=>save(false)}>Select version for publication</button>
 {row?.active&&row.version_id===version.id&&<button type="button" disabled={busy||disabled} onClick={()=>save(true)}>Withdraw selection</button>}</>}
 </section>;
}
