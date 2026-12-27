import React,{useRef,useState} from "react";
import {supabase} from "./supabase";
export default function ReviewDiscoveryPilot(){
 const [data,setData]=useState(null),[error,setError]=useState(""),[busy,setBusy]=useState(false);
 const lock=useRef(false);
 async function run(){
  if(lock.current)return;lock.current=true;setBusy(true);setError("");setData(null);
  try{
   const {data:session,error:authError}=await supabase.auth.getSession();
   if(authError||!session?.session?.access_token)throw Error("Admin session required.");
   const response=await fetch("/api/review-discovery-pilot",{method:"POST",headers:{Authorization:"Bearer "+session.session.access_token},cache:"no-store"});
   const result=await response.json();
   if(!response.ok||!result.ok||!Array.isArray(result.items))throw Error(result.error||"Metadata lookup failed.");
   setData(result.items);
  }catch(e){setError(e.message||"Lookup failed.");}finally{lock.current=false;setBusy(false);}
 }
 return <section className="cc-gv-editor"><h3>YouTube Review Discovery — private pilot</h3><p>Read-only metadata lookup for six supplied Shorts. No editorial verification, database writes or publication.</p><button type="button" onClick={run} disabled={busy}>{busy?"Checking…":"Check six original videos"}</button>{error&&<p role="alert">{error}</p>}{data&&<div className="cc-gv-connection-list">{data.map(v=><article key={v.id}><strong>{v.available?v.title:v.id}</strong><p>{v.available?v.channelTitle+" · "+v.duration:"Not returned as public"}</p>{v.available&&<><small>{v.channelId} · {v.publishedAt}</small><p>{v.description}</p><a href={v.url} target="_blank" rel="noopener noreferrer">Open original ↗</a></>}</article>)}</div>}</section>;
}
