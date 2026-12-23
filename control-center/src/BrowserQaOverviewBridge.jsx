import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { supabase } from "./supabase";
import "./browser-qa.css";
import { classifyQa } from "./browserQaStatus.mjs";

const fmtAge = (value) => {
  if (!value) return "no runs yet";
  const delta = Math.max(0, Date.now() - new Date(value).getTime());
  const minutes = Math.floor(delta / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
};

export default function BrowserQaOverviewBridge() {
  const [slot, setSlot] = useState(null);
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");
  const [now, setNow] = useState(() => Date.now());
  const dialogRef=useRef(null), triggerRef=useRef(null);

  const load = useCallback(async () => {
    const results=await Promise.all(["daily","full"].map(check_type=>supabase.from("browser_qa_history").select("id,checked_at,check_type,overall,failed_checks,warning_checks,passed_checks,summary,findings,not_tested,viewport").eq("check_type",check_type).order("checked_at",{ascending:false}).limit(1).maybeSingle()));
    const failed=results.find(r=>r.error);
    if(failed){setError(failed.error.message);return;}
    setError("");
    setRows(results.map(r=>r.data).filter(Boolean));
    setNow(Date.now());
  }, []);

  useEffect(() => {
    const mainStage = document.querySelector(".main-stage");
    if (!mainStage) return;
    const sync = () => {
      const heading = mainStage.querySelector(".topbar h1")?.textContent?.trim();
      if (heading !== "Overview") { setSlot(null); return; }
      const firstCard = mainStage.querySelector(".overview-card");
      const grid = firstCard?.parentElement;
      if (!grid) { setSlot(null); return; }
      let node = grid.querySelector("#browser-qa-overview-slot");
      if (!node) {
        node = document.createElement("div");
        node.id = "browser-qa-overview-slot";
        node.className = "browser-qa-overview-slot";
        grid.appendChild(node);
      }
      setSlot(node);
    };
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(mainStage, { childList: true, subtree: true, characterData: true });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!slot) return;
    load();
    const channel = supabase
      .channel("browser-qa-overview")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "browser_qa_history" }, load)
      .subscribe();
    const timer = window.setInterval(() => setNow(Date.now()), 60000);
    const onFocus = () => load();
    window.addEventListener("focus", onFocus);
    return () => {
      supabase.removeChannel(channel);
      window.clearInterval(timer);
      window.removeEventListener("focus", onFocus);
    };
  }, [slot, load]);

  const daily = useMemo(() => rows.find(row=>row.check_type==="daily")||null,[rows]);
  const full = useMemo(() => rows.find(row=>row.check_type==="full")||null,[rows]);
  if(!slot)return null;
  const status=classifyQa(daily,full,now,!!error);
  const info=(row,stale)=>row?`${row.overall.toUpperCase()} · ${fmtAge(row.checked_at)}${stale?" · stale":""}`:"no report";
  const detail=error?"QA history unavailable":`Daily ${info(daily,status.dailyStale)} | Full ${info(full,status.fullStale)}`;
  const count=key=>rows.length?rows.reduce((sum,r)=>sum+(Number(r[key])||0),0):"—";
  const report=(row,type,stale)=><section className="qa-report-block" key={type}>
    <h3>{type} QA <small>{row?.overall?.toUpperCase()||"NO DATA"}{stale?" · STALE":""}</small></h3>
    {!row?<p>No report recorded.</p>:<>
      <p>{new Date(row.checked_at).toLocaleString("en-GB")} · {row.viewport||"Viewport not recorded"}</p>
      <p>{row.summary}</p><p>{row.passed_checks??"—"} passed · {row.failed_checks??"—"} failed · {row.warning_checks??"—"} warnings</p>
      <h4>Findings</h4>{Array.isArray(row.findings)&&row.findings.length?<ul>{row.findings.map((f,i)=><li key={i}>{typeof f==="string"?f:<><strong>{f.severity||"finding"}</strong><p>{f.reproduction}</p><p>{f.observed||f.description||f.message||JSON.stringify(f)}</p></>}</li>)}</ul>:<p>No recorded findings.</p>}
      <h4>Not tested</h4>{Array.isArray(row.not_tested)&&row.not_tested.length?<ul>{row.not_tested.map((f,i)=><li key={i}>{typeof f==="string"?f:JSON.stringify(f)}</li>)}</ul>:<p>No untested surfaces recorded.</p>}
    </>}
  </section>;
  return createPortal(<>
    <button type="button" ref={triggerRef} className={`overview-card browser-qa-overview-card ${status.state}`} aria-haspopup="dialog" onClick={()=>dialogRef.current?.showModal()}>
      <span>PRODUCTION QA</span><strong>{status.label}</strong><small>{detail}</small>
      <div className="browser-qa-overview-meta"><em>{count("failed_checks")} failed</em><em>{count("warning_checks")} warnings</em><em>View reports →</em></div>
    </button>
    <dialog ref={dialogRef} className="qa-report-dialog" aria-labelledby="qa-report-title" onClose={()=>triggerRef.current?.focus()} onClick={e=>{if(e.target===e.currentTarget)e.currentTarget.close();}}>
      <div className="qa-report-inner"><header><div><span className="eyebrow">SYSTEM / PRODUCTION QA</span><h2 id="qa-report-title">Production QA reports</h2><p>{status.label} · {detail}</p></div><button className="secondary-btn" type="button" onClick={()=>dialogRef.current?.close()} autoFocus>Close ✕</button></header>
      <div className="qa-report-body">{error&&<p role="alert">Unable to refresh reports. Any displayed results are last known.</p>}{report(daily,"Daily",status.dailyStale)}{report(full,"Full",status.fullStale)}<p>Daily freshness: 48 hours. Full freshness: 17 days. Reports are read-only; historical findings are preserved.</p></div></div>
    </dialog></>,slot);
}
