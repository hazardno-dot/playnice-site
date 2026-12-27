import React,{useRef,useState} from "react";
import {supabase} from "./supabase";
import {products} from "@shop/data/products/index.js";
import {buildCatalogIndex,matchVideo} from "../lib/review-discovery-matching.mjs";
const catalogIndex=buildCatalogIndex(products);
export default function ReviewDiscoveryManager(){
 const [rows,setRows]=useState(null),[busy,setBusy]=useState(false),[error,setError]=useState("");
 const lock=useRef(false);
 const [scan,setScan]=useState(null);
 const [matchesOnly,setMatchesOnly]=useState(true);
 const [productFilter,setProductFilter]=useState("");
 const matched=scan?.items.map(v=>({...v,matches:matchVideo(v,catalogIndex)}))||[];
 const visible=matched.filter(v=>(!matchesOnly||v.matches.length)&&(!productFilter||v.matches.some(m=>m.slug===productFilter)));
 async function scanPage(creatorId,cursor=null){if(lock.current)return;lock.current=true;setBusy(true);setError("");if(!cursor)setScan(null);
 try{const {data,error}=await supabase.auth.getSession();if(error||!data?.session?.access_token)throw Error("Admin session required.");const r=await fetch("/api/review-discovery-videos",{method:"POST",headers:{Authorization:"Bearer "+data.session.access_token,"Content-Type":"application/json"},body:JSON.stringify({creatorId,cursor}),cache:"no-store"});const j=await r.json();if(!r.ok||!j.ok||!Array.isArray(j.items)||!j.channel)throw Error(j.error||"Channel unavailable.");setScan(old=>({...j,items:[...new Map([...(cursor&&old?old.items:[]),...j.items].map(v=>[v.id,v])).values()]}));}catch(e){setError(e.message||"Discovery failed.");}finally{lock.current=false;setBusy(false);}}
 async function run(){if(lock.current)return;lock.current=true;setBusy(true);setError("");setRows(null);setScan(null);
 try{const {data,error}=await supabase.auth.getSession();if(error||!data?.session?.access_token)throw Error("Admin session required.");
 const r=await fetch("/api/review-discovery-channels",{method:"POST",headers:{Authorization:"Bearer "+data.session.access_token},cache:"no-store"});
 const j=await r.json();if(!r.ok||!j.ok||!Array.isArray(j.items))throw Error(j.error||"Lookup failed.");setRows(j.items);
 }catch(e){setError(e.message||"Lookup failed.");}finally{lock.current=false;setBusy(false);}}
 return <article className="cc-gv-detail"><div className="cc-gv-voting-heading"><div><small>GLOBAL VOICES · PRIVATE EDITORIAL TOOLS</small><h2>Review Discovery</h2></div><button type="button" disabled={busy} onClick={run}>{busy?"Resolving…":"Resolve creator channels"}</button></div>
 <p>Resolve curated channel references and uploads playlists. API resolution is not editorial ownership verification. No database writes or publication.</p>
 {error&&<p role="alert">{error}</p>}
 {rows&&<><div className="cc-gv-kpis">{[["Creators",rows.length],["Resolved",rows.filter(r=>r.status==="resolved").length],["Needs attention",rows.filter(r=>r.status!=="resolved").length]].map(([k,v])=><div key={k}><small>{k}</small><strong>{v}</strong></div>)}</div><div className="cc-gv-voting-table"><table><thead><tr><th>Creator</th><th>API result</th><th>Channel / uploads playlist</th><th>Source</th></tr></thead><tbody>{rows.map(r=><tr key={r.creatorId}><td>{r.name}</td><td>{r.status==="resolved"?"Resolved · editorial review required":r.status.replaceAll("_"," ")}</td><td>{r.channelTitle||"—"}<div>{r.channelId}</div><div>{r.uploadsPlaylistId}</div></td><td><a href={r.source} target="_blank" rel="noopener noreferrer">Original reference ↗</a>{r.status==="resolved"&&<div><button type="button" disabled={busy} onClick={()=>scanPage(r.creatorId)}>Browse uploads</button></div>}</td></tr>)}</tbody></table></div></>}
 {scan&&<section className="cc-gv-editor"><h3>{scan.channel.name} — public uploads</h3><p>{scan.items.length} loaded · {matched.filter(v=>v.matches.length).length} with catalog evidence · {catalogIndex.length} catalog entries. Candidates only, no editorial approval.</p><div className="cc-gv-suggestion-toolbar"><label><input type="checkbox" checked={matchesOnly} onChange={e=>setMatchesOnly(e.target.checked)}/> Catalog matches only</label><label>Fragrance<select value={productFilter} onChange={e=>setProductFilter(e.target.value)}><option value="">All fragrances</option>{catalogIndex.map(p=><option key={p.slug} value={p.slug}>{p.name}</option>)}</select></label></div><div className="cc-gv-connection-list">{visible.map(v=><article key={v.id}><strong>{v.title}</strong>{v.matches.map(m=><p key={m.slug}><strong>{m.name}</strong> · {m.evidence.replaceAll("_"," ")} · Editorial review required</p>)}<small>{v.publishedAt.slice(0,10)} · {v.duration}</small><div><a href={v.url} target="_blank" rel="noopener noreferrer">Open original ↗</a></div><details><summary>Description</summary><p>{v.description}</p></details></article>)}</div>{scan.nextPageToken&&<button type="button" disabled={busy} onClick={()=>scanPage(scan.channel.creatorId,scan.nextPageToken)}>Load next 50</button>}</section>}
 </article>;
}
