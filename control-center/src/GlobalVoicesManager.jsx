import React, { useEffect, useMemo, useState, useRef, useCallback } from "react";
import { globalVoices } from "@shop/features/global-voices/globalVoices.js";
import { supabase } from "./supabase";
import "./global-voices-manager.css";
import {creatorCapabilities,canSaveProfile} from "../lib/creator-workflow.mjs";
import CreatorSuggestionsManager from "./CreatorSuggestionsManager";
import FragranceConnectionsManager from "./FragranceConnectionsManager";
import ReviewDiscoveryManager from "./ReviewDiscoveryManager";
import CreatorPerformanceDashboard from "./CreatorPerformanceDashboard";
import PromotionRegister from "./PromotionRegister";
import CreatorOutreach from "./CreatorOutreach";
import RightsPermissionsManager from "./RightsPermissionsManager";
import GuestArticleManager from "./GuestArticleManager";
import GlobalVoicesLaunchControl from "./GlobalVoicesLaunchControl";

const EDITORIAL = ["draft","under_review","ready","published","hidden","archived"];
const SECTIONS = ["Creators","Rights & Permissions","Outreach","Community Voting","Creator Suggestions","Fragrance Connections","Review Discovery","Creator Performance","Promotion Register","Share Your Art","Publishing & SEO"];
const label = s => String(s || "").replace(/_/g," ").replace(/\b\w/g,c=>c.toUpperCase());
const https = url => { try { return new URL(url).protocol === "https:"; } catch { return false; } };
const links = (items = []) => items.filter(item=>https(item.url)).map(item => <li key={item.url}><a href={item.url} target="_blank" rel="noopener noreferrer">{item.label} ↗</a></li>);
const fields = "id,name,editorial_payload,editorial_status,relationship_status,updated_at";
const fromRow = row => ({...row.editorial_payload,...row});
function CreatorEditor({creator,onSaved}) {
  const [draft,setDraft] = useState(()=>({name:creator.name, editorial_payload:JSON.parse(JSON.stringify(creator.editorial_payload)),editorial_status:creator.editorial_status}));
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");
  const [saved,setSaved] = useState(false);
  const edit = (key,lang,value) => setDraft(d=>({...d,editorial_payload:{...d.editorial_payload,[key]:{...d.editorial_payload[key],[lang]:value}}}));
  const capabilities=creatorCapabilities(draft);
  const toggleCapability=(key,value)=>setDraft(d=>({...d,editorial_payload:{...d.editorial_payload,workflowCapabilities:{...creatorCapabilities(d),[key]:value}}}));
  const needsBiography=["ready","published"].includes(draft.editorial_status);
  const save = async event => {
    event.preventDefault(); if(busy)return;
    setBusy(true);setError("");setSaved(false);
    try {
      if(!canSaveProfile(draft)) throw new Error("A name is required. Ready or published portraits require enabled portrait workflow, focus and biography in both languages.");
      const {data,error} = await supabase.from("gv_creators").update({...draft,name:draft.name.trim()}).eq("id",creator.id).eq("updated_at",creator.updated_at).select(fields).maybeSingle();
      if(error)throw error;
      if(!data)throw new Error("Profile changed or access denied. Reload before saving.");
      setSaved(true);onSaved(data);
    } catch(e){setError(e.message||"Save failed.");} finally{setBusy(false);}
  };
  return <form className="cc-gv-editor cc-gv-portrait-editor" onSubmit={save}>
    <label>Name<input required value={draft.name} onChange={e=>{setSaved(false);setDraft(d=>({...d,name:e.target.value}));}} /></label>
    <div className="cc-gv-editor-grid"><label>Editorial status<select value={draft.editorial_status} onChange={e=>setDraft(d=>({...d,editorial_status:e.target.value}))}>{EDITORIAL.map(s=><option key={s} value={s}>{label(s)}</option>)}</select></label></div>
    <fieldset><legend>Creator workflow</legend><p>Internal editorial preferences. These settings do not authorize contact, grant rights or publish content. Community voting still follows public portrait visibility; reciprocal promotion is managed separately.</p>{[["reviews","Fragrance reviews"],["portrait","Editorial portrait"],["outreach","Outreach"],["guestArticles","Guest articles"],["archiveDiscovery","Archive discovery"]].map(([key,label])=><label key={key}><input type="checkbox" checked={capabilities[key]} disabled={busy||key==="portrait"&&needsBiography} onChange={e=>toggleCapability(key,e.target.checked)}/>{label}</label>)}</fieldset>
    {["en","sr"].map(lang=><fieldset key={lang}><legend>{lang.toUpperCase()}</legend><label>Editorial title<input value={draft.editorial_payload.editorialTitle?.[lang]||""} onChange={e=>edit("editorialTitle",lang,e.target.value)}/></label><label>Opening thought<textarea className="cc-gv-opening-thought" rows={3} value={draft.editorial_payload.openingThought?.[lang]||""} onChange={e=>edit("openingThought",lang,e.target.value)}/></label><label>Creative identity<input required={needsBiography} value={draft.editorial_payload.focus?.[lang]||""} onChange={e=>edit("focus",lang,e.target.value)}/></label><label>Editorial portrait<textarea className="cc-gv-editorial-portrait" required={needsBiography} rows={14} value={draft.editorial_payload.bio?.[lang]||""} onChange={e=>edit("bio",lang,e.target.value)}/></label></fieldset>)}
    <p>Communication status is managed only in Outreach. Editorial publication is independent of contact status. Saving Published exposes the editorial profile through the public projection.</p>
    {error&&<p role="alert">{error}</p>}{saved&&<p role="status">Saved.</p>}
    <button type="submit" disabled={busy}>{busy?"Saving…":"Save profile"}</button>
  </form>;
}
function VotingAnalytics() {
  const [data,setData]=useState(null);
  const [error,setError]=useState("");
  const [revision,setRevision]=useState(0);
  useEffect(()=>{
    let active=true;setData(null);setError("");
    (async()=>{try{
      const {data,error}=await supabase.rpc("gv_admin_vote_analytics");
      if(error)throw error;
      if(!Array.isArray(data?.creators))throw new Error("Invalid analytics response.");
      if(active)setData(data);
    }catch(e){if(active)setError(e.message||"Voting analytics unavailable.");}})();
    return()=>{active=false;};
  },[revision]);
  return <article className="cc-gv-detail cc-gv-voting">
    <div className="cc-gv-voting-heading"><div><small>GLOBAL VOICES · COMMUNITY</small><h2>Community Voting</h2></div><button type="button" onClick={()=>setRevision(n=>n+1)}>Refresh</button></div>
    {error?<p role="alert">{error}</p>:!data?<p role="status">Loading voting analytics…</p>:<>
      <div className="cc-gv-kpis">{[["Active votes",data.total_votes],["Unique browsers",data.unique_voters],["Active votes cast today",data.votes_today],["Public profiles",data.active_profiles]].map(([key,value])=><div key={key}><small>{key}</small><strong>{value}</strong></div>)}</div>
      <p>Active votes only. Today uses Montenegro local time. Withdrawn votes are not included; browser identifiers are not verified people.</p>
      <div className="cc-gv-voting-table"><table><thead><tr><th>Creator</th><th>Editorial status</th><th>Visibility</th><th>Votes</th><th>Today</th></tr></thead><tbody>{data.creators.map(c=><tr key={c.id}><td>{c.name}</td><td>{label(c.editorial_status)}</td><td>{c.is_public?"Public":"Private"}</td><td>{c.votes}</td><td>{c.votes_today}</td></tr>)}</tbody></table></div>
    </>}
  </article>;
}

export default function GlobalVoicesManager() {
  const [query,setQuery]=useState("");
  const [selectedId,setSelectedId]=useState(globalVoices[0]?.id);
  const [language,setLanguage]=useState("en");
  const [section,setSection]=useState("Creators");
  const [pendingOnly,setPendingOnly]=useState(false);
  const [draftCounts,setDraftCounts]=useState(null);
  const [draftCountError,setDraftCountError]=useState("");
  const [draftRevision,setDraftRevision]=useState(0);
  const refreshDraftCounts=useCallback(()=>setDraftRevision(n=>n+1),[]);
  const registerGuard=useRef(null);
  const setRegisterGuard=useCallback(guard=>{registerGuard.current=guard;},[]);
  const changeSection=item=>{
    if(item===section)return;
    if(["Promotion Register","Outreach","Rights & Permissions","Share Your Art","Review Discovery","Fragrance Connections"].includes(section)&&registerGuard.current&&!registerGuard.current())return;
    setSection(item);
  };
  const [rows,setRows]=useState(null);
  const [error,setError]=useState("");
  const [loading,setLoading]=useState(true);
  const [reload,setReload]=useState(0);
  useEffect(()=>{let active=true;setLoading(true);setError("");setRows(null);(async()=>{try{const {data,error}=await supabase.from("gv_creators").select(fields).order("name");if(error)throw error;if(!data?.length)throw new Error("No accessible database profiles.");if(active)setRows(data);}catch(e){if(active)setError(e.message||"Database unavailable.");}finally{if(active)setLoading(false);}})();return()=>{active=false};},[reload]);
  useEffect(()=>{
    if(section!=="Fragrance Connections"||!rows)return;
    let live=true;setDraftCountError("");
    (async()=>{try{
      const counts=Object.create(null);
      for(let offset=0;;offset+=500){
        const {data,error}=await supabase.from("gv_fragrance_connections").select("id,creator_id").eq("status","draft").order("id").range(offset,offset+499);
        if(error)throw error;
        if(!Array.isArray(data))throw Error("Invalid draft count response.");
        for(const r of data)counts[r.creator_id]=(counts[r.creator_id]||0)+1;
        if(data.length<500)break;
      }
      if(live)setDraftCounts(counts);
    }catch{if(live){setDraftCounts(null);setDraftCountError("Draft counts unavailable. Retry.");}}})();
    return()=>{live=false;};
  },[section,rows,draftRevision]);
  const creators=rows?rows.map(fromRow):globalVoices;
  const pendingTotal=draftCounts?Object.values(draftCounts).reduce((sum,n)=>sum+n,0):null;
  const visible=useMemo(()=>creators.filter(c=>(c.name+" "+c.id).toLowerCase().includes(query.trim().toLowerCase())&&(section!=="Fragrance Connections"||!pendingOnly||!draftCounts||draftCounts[c.id]>0)),[creators,query,section,pendingOnly,draftCounts]);
  const creator=visible.find(c=>c.id===selectedId)||(section==="Fragrance Connections"&&pendingOnly?creators.find(c=>c.id===selectedId):null)||visible[0];
  const creatorId=creator?.id;
  const onSaved=row=>setRows(old=>old.map(r=>r.id===row.id?row:r));
  const onCreatorRegistered=row=>setRows(old=>old?([...old.filter(r=>r.id!==row.id),row].sort((a,b)=>a.name.localeCompare(b.name))):old);
  return <section className="cc-gv">
    <div className="cc-gv-kpis">{[["Creators",creators.length],["Ready",rows?rows.filter(r=>r.editorial_status==="ready").length:"—"],["Marked published",rows?rows.filter(r=>r.editorial_status==="published").length:"—"],["Guest articles","—"]].map(([key,value])=><div key={key}><small>{key}</small><strong>{value}</strong></div>)}</div>
    <div className="cc-gv-notice"><strong>{loading?"Checking database…":rows?"Database connected · Editorial workspace":"Branch preview · Read only"}</strong><p>{rows?"Published profiles synchronize to the public projection. Other statuses remain private.":error||"Checking internal profile access."}</p>{!loading&&!rows&&<button type="button" onClick={()=>setReload(n=>n+1)}>Retry connection</button>}</div>
    <nav className="cc-gv-tabs cc-gv-primary-navigation" aria-label="Global Voices sections">{SECTIONS.map(item=><button key={item} type="button" className={["Fragrance Connections","Review Discovery"].includes(item)?"cc-gv-workflow-tab":undefined} aria-pressed={section===item} onClick={()=>changeSection(item)}>{item}</button>)}</nav>
    {section==="Review Discovery"?(rows?<ReviewDiscoveryManager creators={creators} onNavigationGuard={setRegisterGuard} onCreatorRegistered={onCreatorRegistered}/>:<article className="cc-gv-detail"><p>Connect to the database to use Review Discovery.</p></article>):section==="Publishing & SEO"?(rows?<GlobalVoicesLaunchControl onNavigationGuard={setRegisterGuard}/>:<article className="cc-gv-detail"><p>Connect to the database to manage launch controls.</p></article>):section==="Community Voting"?<VotingAnalytics/>:section==="Creator Suggestions"?<CreatorSuggestionsManager/>:section==="Creator Performance"?<CreatorPerformanceDashboard creators={creators}/>:section==="Share Your Art"?(rows?<GuestArticleManager creators={creators} onNavigationGuard={setRegisterGuard}/>:<article className="cc-gv-detail"><p>Connect to the database to manage guest articles.</p></article>):section==="Rights & Permissions"?(rows?<RightsPermissionsManager creators={creators} onNavigationGuard={setRegisterGuard}/>:<article className="cc-gv-detail"><p>Connect to the database to manage permissions.</p></article>):section==="Outreach"?(rows?<CreatorOutreach creators={creators} onNavigationGuard={setRegisterGuard}/>:<article className="cc-gv-detail"><p>Connect to the database to manage outreach.</p></article>):section==="Promotion Register"?(rows?<PromotionRegister creators={creators} onNavigationGuard={setRegisterGuard}/>:<article className="cc-gv-detail"><p>Connect to the database to manage promotion activities.</p></article>):<div className="cc-gv-layout"><aside className={`cc-gv-list${section==="Creators"?" cc-gv-creator-navigation":""}`}><label>Find a creator<input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search creators…"/></label>{section==="Fragrance Connections"&&rows&&<><div className="cc-gv-tabs" aria-label="Review draft filter"><button type="button" aria-pressed={!pendingOnly} onClick={()=>{if(registerGuard.current&&!registerGuard.current())return;setPendingOnly(false);}}>All creators</button><button type="button" disabled={!draftCounts} aria-pressed={pendingOnly} onClick={()=>{if(registerGuard.current&&!registerGuard.current())return;setPendingOnly(true);}}>Pending drafts · {pendingTotal??"—"}</button></div>{draftCountError&&<p role="status">{draftCountError} <button type="button" onClick={refreshDraftCounts}>Retry</button></p>}</>}{visible.map(c=><button type="button" key={c.id} aria-pressed={creatorId===c.id} onClick={()=>{if(section==="Fragrance Connections"&&registerGuard.current&&!registerGuard.current())return;setSelectedId(c.id);}}><span className="cc-gv-monogram">{c.initials}</span><span><strong>{c.name}</strong><small>{rows?label(c.editorial_status):"Branch preview"}</small>{section==="Fragrance Connections"&&draftCounts?.[c.id]>0&&<small style={{color:"#dfbd7a",fontWeight:600}}>{draftCounts[c.id]} review {draftCounts[c.id]===1?"draft":"drafts"}</small>}</span></button>)}{!visible.length&&<p>No matching creators.</p>}</aside>
    <article className="cc-gv-detail">{creator?<>
      <div className="cc-gv-heading"><span className="cc-gv-monogram">{creator.initials}</span><div><small>GLOBAL VOICES · INDEPENDENT</small><h2>{creator.name}</h2>{creator.editorial_status==="published"?<code>/global-voices/{creator.id}</code>:<small>Private editorial profile</small>}</div></div>
      {section==="Creators"?<>
      {rows?<CreatorEditor key={creator.id+creator.updated_at} creator={creator} onSaved={onSaved}/>:<><div className="cc-gv-tabs" aria-label="Biography language">{["en","sr"].map(lang=><button key={lang} type="button" aria-pressed={language===lang} onClick={()=>setLanguage(lang)}>{lang.toUpperCase()}</button>)}</div><h3>{creator.editorialTitle?.[language]||"Editorial portrait"}</h3>{creator.openingThought?.[language]&&<p>{creator.openingThought[language]}</p>}<h3>Creative identity</h3><p>{creator.focus?.[language]}</p><h3>Professional journey</h3>{(creator.bio?.[language]||"").split(/\n\s*\n/).filter(Boolean).map((p,i)=><p key={i}>{p}</p>)}</>}
      <h3>Official channels</h3><ul>{links(creator.channels||[{label:"Channel",url:creator.url}])}</ul><h3>Editorial sources</h3><ul>{links(creator.sources)}</ul></>:section==="Fragrance Connections"?(rows?<FragranceConnectionsManager key={creator.id} creator={creator} onNavigationGuard={setRegisterGuard} onConnectionsChanged={refreshDraftCounts}/>:<p>Connect to the database to manage fragrance connections.</p>):<><h3>{section}</h3><p>This workflow is not connected yet. No records or actions are available.</p></>}
    </>:<p>Select a creator.</p>}</article></div>}
  </section>;
}
