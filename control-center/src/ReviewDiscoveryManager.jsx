import React,{useEffect,useMemo,useRef,useState} from "react";
import {supabase} from "./supabase";
import {products} from "@shop/data/products/index.js";
import {buildCatalogIndex,matchVideo} from "../lib/review-discovery-matching.mjs";
import {scanBatch} from "../lib/review-discovery-batch.mjs";
import {candidateDraft} from "../lib/review-discovery-transfer.mjs";
import FragranceConnectionsManager from "./FragranceConnectionsManager";
const catalogIndex=buildCatalogIndex(products);
export default function ReviewDiscoveryManager({creators,onNavigationGuard}){
 const [proposal,setProposal]=useState(null);
 const editorGuard=useRef(null);
 const setEditorGuard=React.useCallback(guard=>{editorGuard.current=guard;},[]);
 function openCandidate(v,m){if(lock.current||editorGuard.current&&!editorGuard.current())return;try{setProposal(candidateDraft(v,m,creators,products));setError("");}catch(e){setError(e.message);}}
 function closeCandidate(){if(editorGuard.current&&!editorGuard.current())return;setProposal(null);}
 const [rows,setRows]=useState(null),[busy,setBusy]=useState(false),[error,setError]=useState("");
 const [progress,setProgress]=useState(null),[scans,setScans]=useState({});
 const [matchesOnly,setMatchesOnly]=useState(true),[productFilter,setProductFilter]=useState(""),[creatorFilter,setCreatorFilter]=useState(""),[category,setCategory]=useState("initial"),[depth,setDepth]=useState(3);
 const lock=useRef(false),stop=useRef(false),mounted=useRef(false);
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;stop.current=true;};},[]);
 useEffect(()=>{if(!onNavigationGuard)return;onNavigationGuard(()=>!lock.current&&(!editorGuard.current||editorGuard.current()));return()=>onNavigationGuard(null);},[onNavigationGuard]);
 const matched=useMemo(()=>Object.values(scans).flatMap(s=>s.items.map(v=>({...v,creatorId:s.channel.creatorId,creatorName:s.channel.name,matches:matchVideo(v,catalogIndex)}))),[scans]);
 const visible=useMemo(()=>matched.filter(v=>(!creatorFilter||v.creatorId===creatorFilter)&&(!matchesOnly||v.matches.some(m=>(category!=="initial"||["Niche","Designer"].includes(m.category))&&(!productFilter||m.slug===productFilter)))&&(!productFilter||v.matches.some(m=>m.slug===productFilter))),[matched,matchesOnly,creatorFilter,category,productFilter]);
 async function request(route,body){
  const {data,error}=await supabase.auth.getSession();if(error||!data?.session?.access_token)throw Error("Admin session required.");
  const r=await fetch("/api/"+route,{method:"POST",headers:{Authorization:"Bearer "+data.session.access_token,"Content-Type":"application/json"},body:JSON.stringify(body||{}),cache:"no-store"});
  const j=await r.json();if(!r.ok||!j.ok)throw Error(j.error||"Lookup failed.");return j;
 }
 async function run(){if(lock.current||editorGuard.current&&!editorGuard.current())return;setProposal(null);lock.current=true;setBusy(true);setError("");setRows(null);setScans({});setProgress(null);
 try{const j=await request("review-discovery-channels");if(!Array.isArray(j.items))throw Error("Invalid registry response.");if(mounted.current)setRows(j.items);}
 catch(e){if(mounted.current)setError(e.message||"Lookup failed.");}finally{lock.current=false;if(mounted.current)setBusy(false);}}
 async function scan(ids,pages=1){
  if(lock.current)return;lock.current=true;stop.current=false;setBusy(true);setError("");
  try{const outcome=await scanBatch({ids,depth:pages,initial:scans,shouldStop:()=>stop.current||!mounted.current,fetchPage:async(creatorId,cursor)=>request("review-discovery-videos",{creatorId,cursor}),onPage:(state,p)=>{if(mounted.current){setScans({...state});setProgress(p);}}});if(mounted.current){setScans(outcome.state);setProgress(outcome.progress);if(outcome.errors.length)setError(outcome.errors.join(" · "));}}
  catch(e){if(mounted.current)setError(e.message||"Discovery failed.");}finally{lock.current=false;if(mounted.current)setBusy(false);}
 }
 const resolved=rows?.filter(r=>r.status==="resolved")||[];
 const remaining=resolved.filter(r=>!scans[r.creatorId]?.complete);
 const total=matched.length,matchedCount=matched.filter(v=>v.matches.some(m=>category!=="initial"||["Niche","Designer"].includes(m.category))).length;
 return <article className="cc-gv-detail">
 <div className="cc-gv-voting-heading"><div><small>GLOBAL VOICES · PRIVATE EDITORIAL TOOLS</small><h2>Review Discovery</h2></div><button type="button" disabled={busy} onClick={run}>{busy?"Working…":"Resolve creator channels"}</button></div>
 <p>Curated public sources only. Metadata evidence is not editorial verification. Session-only results; no database writes or publication.</p>
 {error&&<p role="alert">{error}</p>}
 {rows&&<>
 <div className="cc-gv-kpis">{[["Creators",rows.length],["Resolved",resolved.length],["Needs attention",rows.length-resolved.length],["Videos scanned",total],["Candidate videos",matchedCount]].map(([k,v])=><div key={k}><small>{k}</small><strong>{v}</strong></div>)}</div>
 <div className="cc-gv-suggestion-toolbar"><label>Pages per creator<select value={depth} disabled={busy} onChange={e=>setDepth(Number(e.target.value))}><option value={1}>1 · up to 50</option><option value={3}>3 · up to 150</option><option value={5}>5 · up to 250</option></select></label><button type="button" disabled={busy||!remaining.length} onClick={()=>scan(remaining.map(r=>r.creatorId),depth)}>Scan / continue all channels</button>{busy&&<button type="button" onClick={()=>{stop.current=true;}}>Stop after current request</button>}</div>
 <p>Sequential scan; at most {remaining.length*depth} pages this run, up to {remaining.length*depth*50} video IDs. Up to nine YouTube requests per page with current channel resolution. Progress retained in this tab until refresh.</p>
 {progress&&<p role="status">{progress.pages} / {progress.maxPages} page requests · {progress.stopped?"Stopped":busy?"Scanning":"Run ended"} · {progress.current||"—"}</p>}
 <div className="cc-gv-voting-table"><table><thead><tr><th>Creator</th><th>API result</th><th>Channel</th><th>Discovery</th></tr></thead><tbody>{rows.map(r=><tr key={r.creatorId}><td>{r.name}</td><td>{r.status==="resolved"?"Resolved · editorial review required":r.status.replaceAll("_"," ")}</td><td>{r.channelTitle||"—"}<div>{r.channelId}</div><a href={r.source} target="_blank" rel="noopener noreferrer">Original reference ↗</a></td><td>{r.status==="resolved"&&<><small>{scans[r.creatorId]?.items.length||0} videos · {scans[r.creatorId]?.complete?"End reached":"Partial / not scanned"}</small><div><button type="button" disabled={busy||scans[r.creatorId]?.complete} onClick={()=>scan([r.creatorId],depth)}>Scan / continue</button></div></>}</td></tr>)}</tbody></table></div></>}
 {total>0&&<section className="cc-gv-editor"><h3>Editorial candidates</h3><p>{total} unique channel videos · {matchedCount} with catalog evidence · {catalogIndex.length} catalog entries.</p>
 <div className="cc-gv-suggestion-toolbar"><label><input type="checkbox" checked={matchesOnly} onChange={e=>setMatchesOnly(e.target.checked)}/> Catalog matches only</label><label>Scope<select value={category} onChange={e=>{setCategory(e.target.value);setProductFilter("");}}><option value="initial">Niche + Designer</option><option value="all">All categories</option></select></label><label>Creator<select value={creatorFilter} onChange={e=>setCreatorFilter(e.target.value)}><option value="">All creators</option>{resolved.map(r=><option key={r.creatorId} value={r.creatorId}>{r.name}</option>)}</select></label><label>Fragrance<select value={productFilter} onChange={e=>setProductFilter(e.target.value)}><option value="">All fragrances</option>{catalogIndex.filter(p=>category==="all"||["Niche","Designer"].includes(p.category)).map(p=><option key={p.slug} value={p.slug}>{p.name}</option>)}</select></label></div>
 <p>{visible.length} shown</p><div className="cc-gv-connection-list">{visible.map(v=><article key={v.creatorId+":"+v.id}><strong>{v.title}</strong><div>{v.creatorName}</div>{v.matches.filter(m=>(category==="all"||["Niche","Designer"].includes(m.category))&&(!productFilter||m.slug===productFilter)).map(m=><p key={m.slug}><strong>{m.name}</strong> · {m.evidence.replaceAll("_"," ")} · Editorial review required <button type="button" disabled={busy} onClick={()=>openCandidate(v,m)}>Prepare draft</button></p>)}<small>{v.publishedAt.slice(0,10)} · {v.duration}</small><div><a href={v.url} target="_blank" rel="noopener noreferrer">Open original ↗</a></div><details><summary>Description</summary><p>{v.description}</p></details></article>)}</div></section>}
 {proposal&&<section className="cc-gv-editor"><div className="cc-gv-voting-heading"><h3>Prepare connection · {creators.find(c=>c.id===proposal.creatorId)?.name}</h3><button type="button" onClick={closeCandidate}>Close editor</button></div><FragranceConnectionsManager key={proposal.creatorId+":"+proposal.draft.product_slug+":"+proposal.draft.source_url} creator={creators.find(c=>c.id===proposal.creatorId)} initialDraft={proposal.draft} discoveryMode onNavigationGuard={setEditorGuard}/></section>}
 </article>;
}
