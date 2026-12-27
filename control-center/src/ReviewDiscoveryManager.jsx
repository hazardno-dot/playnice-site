import React,{useRef,useState} from "react";
import {supabase} from "./supabase";
export default function ReviewDiscoveryManager(){
 const [rows,setRows]=useState(null),[busy,setBusy]=useState(false),[error,setError]=useState("");
 const lock=useRef(false);
 async function run(){if(lock.current)return;lock.current=true;setBusy(true);setError("");setRows(null);
 try{const {data,error}=await supabase.auth.getSession();if(error||!data?.session?.access_token)throw Error("Admin session required.");
 const r=await fetch("/api/review-discovery-channels",{method:"POST",headers:{Authorization:"Bearer "+data.session.access_token},cache:"no-store"});
 const j=await r.json();if(!r.ok||!j.ok||!Array.isArray(j.items))throw Error(j.error||"Lookup failed.");setRows(j.items);
 }catch(e){setError(e.message||"Lookup failed.");}finally{lock.current=false;setBusy(false);}}
 return <article className="cc-gv-detail"><div className="cc-gv-voting-heading"><div><small>GLOBAL VOICES · PRIVATE EDITORIAL TOOLS</small><h2>Review Discovery</h2></div><button type="button" disabled={busy} onClick={run}>{busy?"Resolving…":"Resolve creator channels"}</button></div>
 <p>Resolve curated channel references and uploads playlists. API resolution is not editorial ownership verification. No database writes or publication.</p>
 {error&&<p role="alert">{error}</p>}
 {rows&&<><div className="cc-gv-kpis">{[["Creators",rows.length],["Resolved",rows.filter(r=>r.status==="resolved").length],["Needs attention",rows.filter(r=>r.status!=="resolved").length]].map(([k,v])=><div key={k}><small>{k}</small><strong>{v}</strong></div>)}</div><div className="cc-gv-voting-table"><table><thead><tr><th>Creator</th><th>API result</th><th>Channel / uploads playlist</th><th>Source</th></tr></thead><tbody>{rows.map(r=><tr key={r.creatorId}><td>{r.name}</td><td>{r.status==="resolved"?"Resolved · editorial review required":r.status.replaceAll("_"," ")}</td><td>{r.channelTitle||"—"}<div>{r.channelId}</div><div>{r.uploadsPlaylistId}</div></td><td><a href={r.source} target="_blank" rel="noopener noreferrer">Original reference ↗</a></td></tr>)}</tbody></table></div></>}
 </article>;
}
