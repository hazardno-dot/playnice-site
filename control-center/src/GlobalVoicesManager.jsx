import React, { useEffect, useMemo, useState, useRef, useCallback } from "react";
import { globalVoices } from "@shop/features/global-voices/globalVoices.js";
import { supabase } from "./supabase";
import "./global-voices-manager.css";
import CreatorSuggestionsManager from "./CreatorSuggestionsManager";
import FragranceConnectionsManager from "./FragranceConnectionsManager";
import CreatorPerformanceDashboard from "./CreatorPerformanceDashboard";
import PromotionRegister from "./PromotionRegister";
import CreatorOutreach from "./CreatorOutreach";

const RIGHTS = ["photography","video","article_publication","article_translation","commercial_usage"];
const EDITORIAL = ["draft","under_review","ready","published","hidden","archived"];
const RELATIONSHIP = ["not_contacted","contacted","replied","connected","contributor"];
const SECTIONS = ["Creators","Rights & Permissions","Outreach","Community Voting","Creator Suggestions","Fragrance Connections","Creator Performance","Promotion Register","Share Your Art","Publishing & SEO"];
const label = s => String(s || "").replace(/_/g," ").replace(/\b\w/g,c=>c.toUpperCase());
const https = url => { try { return new URL(url).protocol === "https:"; } catch { return false; } };
const links = (items = []) => items.filter(item=>https(item.url)).map(item => <li key={item.url}><a href={item.url} target="_blank" rel="noopener noreferrer">{item.label} ↗</a></li>);
const fields = "id,name,editorial_payload,editorial_status,relationship_status,updated_at";
const fromRow = row => ({...row.editorial_payload,...row});
function CreatorEditor({creator,onSaved}) {
  const [draft,setDraft] = useState(()=>({name:creator.name, editorial_payload:JSON.parse(JSON.stringify(creator.editorial_payload)),editorial_status:creator.editorial_status,relationship_status:creator.relationship_status}));
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");
  const [saved,setSaved] = useState(false);
  const edit = (key,lang,value) => setDraft(d=>({...d,editorial_payload:{...d.editorial_payload,[key]:{...d.editorial_payload[key],[lang]:value}}}));
  const save = async event => {
    event.preventDefault(); if(busy)return;
    setBusy(true);setError("");setSaved(false);
    try {
      if(!draft.name.trim() || ["en","sr"].some(lang=>!draft.editorial_payload.bio?.[lang]?.trim()||!draft.editorial_payload.focus?.[lang]?.trim())) throw new Error("Name, focus and biography are required in both languages.");
      const {data,error} = await supabase.from("gv_creators").update({...draft,name:draft.name.trim()}).eq("id",creator.id).eq("updated_at",creator.updated_at).select(fields).maybeSingle();
      if(error)throw error;
      if(!data)throw new Error("Profile changed or access denied. Reload before saving.");
      setSaved(true);onSaved(data);
    } catch(e){setError(e.message||"Save failed.");} finally{setBusy(false);}
  };
  return <form className="cc-gv-editor" onSubmit={save}>
    <label>Name<input required value={draft.name} onChange={e=>{setSaved(false);setDraft(d=>({...d,name:e.target.value}));}} /></label>
    <div className="cc-gv-editor-grid"><label>Editorial status<select value={draft.editorial_status} onChange={e=>setDraft(d=>({...d,editorial_status:e.target.value}))}>{EDITORIAL.map(s=><option key={s} value={s}>{label(s)}</option>)}</select></label><label>Creator relationship<select value={draft.relationship_status} onChange={e=>setDraft(d=>({...d,relationship_status:e.target.value}))}>{RELATIONSHIP.map(s=><option key={s} value={s}>{label(s)}</option>)}</select></label></div>
    {["en","sr"].map(lang=><fieldset key={lang}><legend>{lang.toUpperCase()}</legend><label>Fragrance focus<input required value={draft.editorial_payload.focus?.[lang]||""} onChange={e=>edit("focus",lang,e.target.value)}/></label><label>Professional biography<textarea required rows={9} value={draft.editorial_payload.bio?.[lang]||""} onChange={e=>edit("bio",lang,e.target.value)}/></label></fieldset>)}
    <p>Editorial status is stored independently of creator relationship. Saving Published exposes the editorial profile through the public projection.</p>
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
  const registerGuard=useRef(null);
  const setRegisterGuard=useCallback(guard=>{registerGuard.current=guard;},[]);
  const changeSection=item=>{
    if(item===section)return;
    if(["Promotion Register","Outreach"].includes(section)&&registerGuard.current&&!registerGuard.current())return;
    setSection(item);
  };
  const [rows,setRows]=useState(null);
  const [error,setError]=useState("");
  const [loading,setLoading]=useState(true);
  const [reload,setReload]=useState(0);
  const [history,setHistory]=useState(null);
  const [historyError,setHistoryError]=useState("");
  useEffect(()=>{let active=true;setLoading(true);setError("");setRows(null);(async()=>{try{const {data,error}=await supabase.from("gv_creators").select(fields).order("name");if(error)throw error;if(!data?.length)throw new Error("No accessible database profiles.");if(active)setRows(data);}catch(e){if(active)setError(e.message||"Database unavailable.");}finally{if(active)setLoading(false);}})();return()=>{active=false};},[reload]);
  const creators=rows?rows.map(fromRow):globalVoices;
  const visible=useMemo(()=>creators.filter(c=>(c.name+" "+c.id).toLowerCase().includes(query.trim().toLowerCase())),[creators,query]);
  const creator=visible.find(c=>c.id===selectedId)||visible[0];
  const creatorId=creator?.id;
  useEffect(()=>{let active=true;setHistory(null);setHistoryError("");if(!rows||!creatorId||section!=="Rights & Permissions")return; (async()=>{try{const {data,error}=await supabase.from("gv_permission_history").select("id,right_type,asset_key,status,scope,effective_at,recorded_at").eq("creator_id",creatorId).order("id",{ascending:false});if(error)throw error;if(active)setHistory(data);}catch(e){if(active)setHistoryError(e.message||"Rights register unavailable.");}})();return()=>{active=false};},[rows,creatorId,section]);
  const onSaved=row=>setRows(old=>old.map(r=>r.id===row.id?row:r));
  return <section className="cc-gv">
    <div className="cc-gv-kpis">{[["Creators",creators.length],["Ready",rows?rows.filter(r=>r.editorial_status==="ready").length:"—"],["Marked published",rows?rows.filter(r=>r.editorial_status==="published").length:"—"],["Guest articles","—"]].map(([key,value])=><div key={key}><small>{key}</small><strong>{value}</strong></div>)}</div>
    <div className="cc-gv-notice"><strong>{loading?"Checking database…":rows?"Database connected · Editorial workspace":"Branch preview · Read only"}</strong><p>{rows?"Published profiles synchronize to the public projection. Other statuses remain private.":error||"Checking internal profile access."}</p>{!loading&&!rows&&<button type="button" onClick={()=>setReload(n=>n+1)}>Retry connection</button>}</div>
    <nav className="cc-gv-tabs" aria-label="Global Voices sections">{SECTIONS.map(item=><button key={item} type="button" aria-pressed={section===item} onClick={()=>changeSection(item)}>{item}</button>)}</nav>
    {section==="Community Voting"?<VotingAnalytics/>:section==="Creator Suggestions"?<CreatorSuggestionsManager/>:section==="Creator Performance"?<CreatorPerformanceDashboard creators={creators}/>:section==="Outreach"?(rows?<CreatorOutreach creators={creators} onNavigationGuard={setRegisterGuard}/>:<article className="cc-gv-detail"><p>Connect to the database to manage outreach.</p></article>):section==="Promotion Register"?(rows?<PromotionRegister creators={creators} onNavigationGuard={setRegisterGuard}/>:<article className="cc-gv-detail"><p>Connect to the database to manage promotion activities.</p></article>):<div className="cc-gv-layout"><aside className="cc-gv-list"><label>Find a creator<input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search creators…"/></label>{visible.map(c=><button type="button" key={c.id} aria-pressed={creatorId===c.id} onClick={()=>setSelectedId(c.id)}><span className="cc-gv-monogram">{c.initials}</span><span><strong>{c.name}</strong><small>{rows?label(c.editorial_status):"Branch preview"}</small></span></button>)}{!visible.length&&<p>No matching creators.</p>}</aside>
    <article className="cc-gv-detail">{creator?<>
      <div className="cc-gv-heading"><span className="cc-gv-monogram">{creator.initials}</span><div><small>GLOBAL VOICES · INDEPENDENT</small><h2>{creator.name}</h2><code>/global-voices/{creator.id}</code></div></div>
      {section==="Creators"?<>
      {rows?<CreatorEditor key={creator.id+creator.updated_at} creator={creator} onSaved={onSaved}/>:<><div className="cc-gv-tabs" aria-label="Biography language">{["en","sr"].map(lang=><button key={lang} type="button" aria-pressed={language===lang} onClick={()=>setLanguage(lang)}>{lang.toUpperCase()}</button>)}</div><h3>Fragrance focus</h3><p>{creator.focus?.[language]}</p><h3>Professional journey</h3>{(creator.bio?.[language]||"").split(/\n\s*\n/).filter(Boolean).map((p,i)=><p key={i}>{p}</p>)}</>}
      <h3>Official channels</h3><ul>{links(creator.channels||[{label:"Channel",url:creator.url}])}</ul><h3>Editorial sources</h3><ul>{links(creator.sources)}</ul></>:section==="Fragrance Connections"?(rows?<FragranceConnectionsManager key={creator.id} creator={creator}/>:<p>Connect to the database to manage fragrance connections.</p>):section==="Rights & Permissions"?<>
      <h3>Rights register</h3><p>Rights apply to individual assets and uses, not to editorial inclusion or voting.</p>
      {historyError?<p role="alert">{historyError}</p>:history===null?<p>{rows?"Loading…":"Database not connected."}</p>:<div className="cc-gv-permissions">{RIGHTS.map(right=>{const entries=history.filter(h=>h.right_type===right);const current=entries.filter((h,i)=>entries.findIndex(x=>x.asset_key===h.asset_key)===i);return <div key={right}><strong>{label(right)}</strong><span>{current.length?current.map(h=>h.asset_key+": "+label(h.status)).join(" · "):"No recorded rights"}</span></div>})}</div>}
      </>:<><h3>{section}</h3><p>This workflow is not connected yet. No records or actions are available.</p></>}
    </>:<p>Select a creator.</p>}</article></div>}
  </section>;
}
