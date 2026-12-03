import React,{useEffect,useRef,useState} from "react";
import {createCollector} from "./technicalDiagnostics.mjs";
import {supabase} from "./supabase";
import "./technical-diagnostics.css";

const CAPTURE_MS=10*60*1000;
export default function TechnicalDiagnostics({activeModule}){
  const visible=activeModule==="Technical Diagnostics";
  const activeRef=useRef(activeModule);
  const session=useRef(null);
  const [running,setRunning]=useState(false);
  const [report,setReport]=useState(null);
  const [notice,setNotice]=useState("");
  const [seconds,setSeconds]=useState(0);
  useEffect(()=>{activeRef.current=activeModule;const s=session.current;if(s){s.collector.module(activeModule);s.sample?.("entry");}},[activeModule]);
  function stop(why="manual",publish=true){
    const s=session.current;if(!s)return;
    session.current=null;
    s.cleanup();
    s.sample?.("stop");
    s.collector.stop(why);
    if(publish){setReport(s.collector.report());setRunning(false);}
  }
  useEffect(()=>()=>stop("manual",false),[]);
  function start(){
    if(session.current)return;
    setNotice("");setReport(null);setSeconds(0);
    const collector=createCollector({origin:window.location.origin});
    const cleanups=[];
    let added=0,removed=0;
    const cleanup=()=>{for(const fn of cleanups.splice(0).reverse()){try{fn()}catch{}}};
    session.current={collector,cleanup};
    collector.module(activeRef.current);
    try{
      const handleEntries=entries=>entries.forEach(e=>collector.resource(e));
      if(typeof PerformanceObserver==="function" && PerformanceObserver.supportedEntryTypes?.includes("resource")){
        const observer=new PerformanceObserver(list=>handleEntries(list.getEntries()));
        observer.observe({type:"resource",buffered:false});
        cleanups.push(()=>{handleEntries(observer.takeRecords());observer.disconnect()});
      }else setNotice("Resource Timing observer unavailable.");
      if(typeof MutationObserver==="function"){
        const onRecords=records=>{
          collector.mutation(records.length);
          for(const record of records){added+=record.addedNodes.length;removed+=record.removedNodes.length}
        };
        const observer=new MutationObserver(onRecords);
        observer.observe(document.documentElement,{childList:true,subtree:true});
        cleanups.push(()=>{onRecords(observer.takeRecords());observer.disconnect()});
      }
      const onError=e=>collector.error(e.target===window?"script":"resource");
      const onRejection=()=>collector.error("rejection");
      window.addEventListener("error",onError,true);
      window.addEventListener("unhandledrejection",onRejection);
      cleanups.push(()=>window.removeEventListener("error",onError,true),()=>window.removeEventListener("unhandledrejection",onRejection));
      const started=performance.now();
      const sample=(phase="interval")=>{
        collector.sample({phase,elements:document.getElementsByTagName("*").length,heapBytes:performance.memory?.usedJSHeapSize,channels:typeof supabase.getChannels==="function"?supabase.getChannels().length:undefined,added,removed});
        added=0;removed=0;
      };
      session.current.sample=sample;
      sample("start");
      const interval=window.setInterval(()=>{sample();setSeconds(Math.floor((performance.now()-started)/1000));},5000);
      const timeout=window.setTimeout(()=>stop("timeout"),CAPTURE_MS);
      cleanups.push(()=>window.clearInterval(interval),()=>window.clearTimeout(timeout));
      setRunning(true);
    }catch{
      stop("manual");
      setNotice("Capture initialization failed. Partial report retained.");
    }
  }
  async function copy(){
    try{await navigator.clipboard.writeText(JSON.stringify(report,null,2));setNotice("Report copied.")}catch{setNotice("Clipboard unavailable. Use Export JSON.")}
  }
  function download(){
    const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:"application/json"}));
    try{const a=document.createElement("a");a.href=url;a.download="playnice-cc-diagnostics.json";a.click()}finally{URL.revokeObjectURL(url)}
  }
  if(!visible)return running?<aside className="cc-diagnostics-live" aria-label="Diagnostic capture active"><span>● CAPTURING · {seconds}s</span><button type="button" className="secondary-btn" onClick={()=>stop()}>Stop capture</button></aside>:null;
  return <section className="cc-diagnostics">
    <span className="eyebrow">LOCAL / PASSIVE / OPT-IN</span>
    <h2>Technical Diagnostics</h2>
    <p>Start a capture, navigate normally, then return here and stop. Automatically stops after ten minutes. No diagnostic requests or reports are sent to a server.</p>
    <p>Existing modules may still perform their usual operations. This is not a write-blocking sandbox. Do not use active drafts or publishing actions for a read-only audit.</p>
    <div className="cc-diagnostics-actions">
      <button type="button" className="secondary-btn" onClick={start} disabled={running}>Start passive capture</button>
      <button type="button" className="secondary-btn" onClick={()=>stop()} disabled={!running}>Stop &amp; review</button>
      <strong role="status">{running?"CAPTURING · "+seconds+"s":report?"CAPTURE COMPLETE":"IDLE"}</strong>
    </div>
    {report&&<><div className="cc-diagnostics-grid">
      <div><small>Resource entries</small><strong>{report.requests}</strong></div>
      <div><small>Error events</small><strong>{Object.values(report.errors).reduce((a,b)=>a+b,0)}</strong></div>
      <div><small>Mutation records</small><strong>{report.mutationRecords}</strong></div>
      <div><small>Duration (sec)</small><strong>{Math.round(report.durationMs/1000)}</strong></div>
    </div><div className="cc-diagnostics-actions"><button className="secondary-btn" type="button" onClick={copy}>Copy report</button><button className="secondary-btn" type="button" onClick={download}>Export JSON</button></div>
    <h3>Module resource activity</h3><div className="cc-diagnostics-table-wrap"><table className="cc-diagnostics-table"><thead><tr><th>Module at request start</th><th>Category</th><th>Count</th><th>Mean ms</th><th>HTTP errors</th><th>Status unknown</th></tr></thead><tbody>{report.moduleResources.map(row=><tr key={row.module+"|"+row.category}><td>{row.module}</td><td>{row.category}</td><td>{row.count}</td><td>{row.meanDurationMs}</td><td>{row.failed}</td><td>{row.statusUnavailable}</td></tr>)}</tbody></table></div>
    <h3>Observations — not confirmed defects</h3><ul>{report.findings.map(f=><li key={f.code}>{f.code}: {f.count!==undefined?f.count:f.delta!==undefined?`${f.baseline} → ${f.final} (Δ ${f.delta})`:f.resources.map(r=>`${r.category}: ${r.count}`).join(", ")||"None"}</li>)}</ul>
    <details><summary>Report preview</summary><pre>{JSON.stringify(report,null,2)}</pre></details></>}
    {notice&&<p role="status">{notice}</p>}
  </section>
}
