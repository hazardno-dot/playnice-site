import React,{useState,useRef,useEffect} from "react";
import {products} from "@shop/data/products/index.js";
import {renderSignatureImage,SIGNATURE_DEFAULTS} from "./signatureImageEngine.mjs";
import {optimizeImage,IMAGE_OPTIMIZER_PRESETS} from "./imageOptimizer.mjs";
import "./signature-image-studio.css";
import {saveSignatureRow,loadSignatureRows,restoreSignatureRows,importMissingSignatureRows,generatedApprovalCandidates,approveGeneratedSignatureRows} from "./signatureBulkStorage.mjs";

import {exportSignaturePackage,importSignaturePackage} from "./signatureBulkTransfer.mjs";
import {signatureBatchPlan} from "./signatureBulkPlan.mjs";
import {supabase} from "./supabase";
import {prepareBulkSignature,finalizeBulkSignature} from "./signatureBulkApply.mjs";

const catalog=products.filter(p=>p.slug);
const labelRect={x:0.075,y:0.47,width:0.85,height:0.32};
const master="/playnice-signature-decant-master.webp";
const preset=p=>{
  try {const saved=JSON.parse(localStorage.getItem("pn-signature-v2-master:"+p.slug)||"{}")||{};return {name:saved.name??p.shortName??p.name,settings:{...SIGNATURE_DEFAULTS,...saved.settings},labelRect:saved.labelRect||labelRect};}
  catch{return {name:p.shortName||p.name,settings:SIGNATURE_DEFAULTS,labelRect};}
};
export default function SignatureBulkStudio(){
  const [open,setOpen]=useState(false),[rows,setRows]=useState({}),[busy,setBusy]=useState(false),[filter,setFilter]=useState("all"),[query,setQuery]=useState(""),[limit,setLimit]=useState("10"),[zoom,setZoom]=useState(null);
  const [storageReady,setStorageReady]=useState(false),[storageError,setStorageError]=useState(""),[saving,setSaving]=useState(false);
  const results=useRef({}),run=useRef(null),mounted=useRef(true),writing=useRef(false);
  useEffect(()=>{
    mounted.current=true;let cancelled=false;
    loadSignatureRows().then(records=>{
      if(cancelled)return;
      const restored={};
      for(const row of restoreSignatureRows(records,catalog)){
        restored[row.slug]={...row,url:row.blob?URL.createObjectURL(row.blob):undefined,thumbUrl:row.thumbnail?URL.createObjectURL(row.thumbnail):undefined};
      }
      results.current=restored;setRows(restored);setStorageReady(true);
    }).catch(error=>{if(!cancelled)setStorageError("Could not restore local results: "+error.message);});
    return()=>{cancelled=true;mounted.current=false;run.current?.abort();Object.values(results.current).forEach(r=>{if(r.url)URL.revokeObjectURL(r.url);if(r.thumbUrl)URL.revokeObjectURL(r.thumbUrl);});};
  },[]);
  useEffect(()=>{if(!zoom)return;const close=e=>{if(e.key==="Escape")setZoom(null);};window.addEventListener("keydown",close);return()=>window.removeEventListener("keydown",close);},[zoom]);
  async function save(slug,row){
    try {await saveSignatureRow(slug,row);} catch(error){if(row.url&&row.url!==results.current[slug]?.url)URL.revokeObjectURL(row.url);if(row.thumbUrl&&row.thumbUrl!==results.current[slug]?.thumbUrl)URL.revokeObjectURL(row.thumbUrl);if(mounted.current)setStorageError("Local save failed: "+error.message);throw error;}
    if(!mounted.current){if(row.url)URL.revokeObjectURL(row.url);if(row.thumbUrl)URL.revokeObjectURL(row.thumbUrl);return;}
    const prior=results.current[slug];
    if(prior?.url&&prior.url!==row.url)URL.revokeObjectURL(prior.url);
    if(prior?.thumbUrl&&prior.thumbUrl!==row.thumbUrl)URL.revokeObjectURL(prior.thumbUrl);
    results.current={...results.current,[slug]:row};if(mounted.current)setRows(results.current);
  }
  async function generate(items){
    if(run.current||writing.current||!storageReady||!items.length)return;
    setStorageError("");
    const controller=new AbortController();run.current=controller;setBusy(true);
    try{
      for(const p of items){
        if(controller.signal.aborted)break;
        let source="";
        try{
          if(!/^\/products\/[\p{L}\p{M}\p{N}._'’ -]+\.(?:png|webp|jpe?g)$/iu.test(p.image||"")||p.image.includes(".."))throw Error("Unsupported original path.");
          const response=await fetch("https://www.playniceshop.me/products/"+encodeURIComponent(p.image.slice("/products/".length)),{signal:controller.signal,credentials:"omit"});
          if(!response.ok)throw Error("Original unavailable ("+response.status+").");
          const original=await response.blob();
          const file=new File([original],p.image.slice("/products/".length),{type:original.type});
          // Preserve the existing original canvas whenever it is already 600 x 600.
          source=URL.createObjectURL(file);
          const probe=new Image();probe.src=source;await probe.decode();
          if(probe.naturalWidth!==600||probe.naturalHeight!==600){
            const normalized=await optimizeImage(file,IMAGE_OPTIMIZER_PRESETS.productShop);
            URL.revokeObjectURL(source);source=URL.createObjectURL(normalized.blob);
          }
          const config=preset(p);
          const r=await renderSignatureImage({source,template:master,...config});
          if(controller.signal.aborted||!mounted.current)break;
          await save(p.slug,{sourcePath:p.image,status:r.layout.reduced?"review":"generated",url:URL.createObjectURL(r.blob),thumbUrl:URL.createObjectURL(r.thumbnail),blob:r.blob,thumbnail:r.thumbnail,color:r.color,reduced:r.layout.reduced,config});
        }catch(error){if(!controller.signal.aborted&&mounted.current){
          try{await save(p.slug,{sourcePath:p.image,status:"error",error:error.message||String(error)});}catch{controller.abort();break;}
        }}
        finally{if(source)URL.revokeObjectURL(source);}
        if(!controller.signal.aborted)await new Promise(resolve=>setTimeout(resolve,30));
      }
    }finally{if(run.current===controller)run.current=null;if(mounted.current)setBusy(false);}
  }
  const [transferMessage,setTransferMessage]=useState("");
  const [confirmAll,setConfirmAll]=useState(false),[approvalMessage,setApprovalMessage]=useState("");
  const candidates=generatedApprovalCandidates(Object.entries(rows).map(([slug,row])=>({...row,slug,version:1})),catalog);
  useEffect(()=>{setConfirmAll(false);},[rows]);
  async function approveAll(){
    if(!storageReady||run.current||writing.current||!confirmAll||!candidates.length)return;
    writing.current=true;setSaving(true);setStorageError("");setApprovalMessage("");
    try{
      const updated=await approveGeneratedSignatureRows(catalog,candidates.map(r=>r.slug));
      if(mounted.current){
        const next={...results.current};
        for(const row of updated)next[row.slug]={...next[row.slug],...row};
        results.current=next;setRows(next);setApprovalMessage(updated.length+" generated products approved and saved locally.");
      }
    }catch(error){if(mounted.current)setStorageError(error.message);}
    finally{writing.current=false;if(mounted.current){setSaving(false);setConfirmAll(false);}}
  }
  const [prepared,setPrepared]=useState(null),[applyMessage,setApplyMessage]=useState(""),[applyResult,setApplyResult]=useState(null);
  useEffect(()=>{setPrepared(null);setApplyResult(null);setApplyMessage("");},[rows]);
  async function apply(kind){
    if(!storageReady||run.current||writing.current)return;
    writing.current=true;setSaving(true);setStorageError("");
    try{
      const {data:{session}}=await supabase.auth.getSession();
      if(!session?.access_token)throw Error("Admin session expired.");
      if(kind==="prepare"){
        setPrepared(null);setApplyResult(null);
        const plan=signatureBatchPlan(results.current);
        if(!plan.products)throw Error("Approve at least one product.");
        setApplyMessage("Preparing 0 / "+plan.products);
        const value=await prepareBulkSignature(session.access_token,plan,n=>setApplyMessage("Prepared "+n+" / "+plan.products));
        setPrepared(value);setApplyMessage("All approved pairs prepared. No branch or deployment created.");
      }else{
        if(!prepared)throw Error("Prepare approved files first.");
        const result=await finalizeBulkSignature(session.access_token,prepared);
        setApplyResult(result);setApplyMessage(result.unchanged?"All approved files already match main.":"Draft PR created. Visual QA and merge approval still required.");
      }
    }catch(error){setStorageError(error.message);setApplyMessage("Bulk operation stopped.");}
    finally{writing.current=false;if(mounted.current)setSaving(false);}
  }
  async function transfer(kind,file){
    if(!storageReady||run.current||writing.current)return;
    writing.current=true;setSaving(true);setStorageError("");setTransferMessage("");
    try{
      if(kind==="export"){
        const blob=await exportSignaturePackage(results.current);
        const url=URL.createObjectURL(blob);
        const a=document.createElement("a");a.href=url;a.download="playnice-signature-backup-"+new Date().toISOString().slice(0,10)+".json";a.click();
        setTimeout(()=>URL.revokeObjectURL(url),1000);
        setTransferMessage("Backup exported.");
      }else{
        const pkg=await importSignaturePackage(file,catalog);
        const added=await importMissingSignatureRows(pkg.records);
        const records=await loadSignatureRows();
        const restored={};
        for(const row of restoreSignatureRows(records,catalog)){
          restored[row.slug]={...row,url:row.blob?URL.createObjectURL(row.blob):undefined,thumbUrl:row.thumbnail?URL.createObjectURL(row.thumbnail):undefined};
        }
        if(mounted.current){
          Object.values(results.current).forEach(r=>{if(r.url)URL.revokeObjectURL(r.url);if(r.thumbUrl)URL.revokeObjectURL(r.thumbUrl);});
          results.current=restored;setRows(restored);setZoom(null);
          setTransferMessage(added.added+" restored · "+(added.skipped+pkg.skipped)+" skipped (existing or no longer in catalog).");
        }else{Object.values(restored).forEach(r=>{if(r.url)URL.revokeObjectURL(r.url);if(r.thumbUrl)URL.revokeObjectURL(r.thumbUrl);});}
      }
    }catch(error){if(mounted.current)setStorageError("Backup transfer failed: "+error.message);}
    finally{writing.current=false;if(mounted.current)setSaving(false);}
  }
  let uploadPlan=null;try{uploadPlan=signatureBatchPlan(rows);}catch{}
  const values=Object.values(rows),approved=values.filter(r=>r.status==="approved").length;
  const pending=catalog.filter(p=>!rows[p.slug]);
  const visible=catalog.filter(p=>(!query||[p.name,p.slug,p.shortName].join(" ").toLowerCase().includes(query.toLowerCase()))&&(filter==="all"||(rows[p.slug]?.status||"pending")===filter));
  const select=async(p,status)=>{
    const r=results.current[p.slug];if(!r?.blob||run.current||writing.current||!storageReady)return;
    writing.current=true;setSaving(true);setStorageError("");
    try{await save(p.slug,{...r,status});}catch{}finally{writing.current=false;if(mounted.current)setSaving(false);}
  };
  return <section className="signature-studio signature-bulk">
    <header><strong>Bulk Signature Generator</strong><button type="button" onClick={()=>setOpen(v=>!v)}>{open?"Hide":"Open"}</button></header>
    <small>{catalog.length} catalog products · {values.length} processed · {approved} approved · Local review only</small>
    <small role="status">{storageReady?(saving?"Saving locally…":"Local storage ready · results restored on reload"):"Opening local storage…"}</small>
    {storageError&&<p role="alert">{storageError}</p>}
    {open&&<>
      <div className="signature-bulk-toolbar"><button type="button" disabled={!storageReady||saving||busy||!values.length} onClick={()=>transfer("export")}>Export backup</button><label>Import backup <input type="file" accept=".json,application/json" disabled={!storageReady||saving||busy} onChange={e=>{const file=e.target.files?.[0];e.target.value="";if(file)transfer("import",file);}}/></label></div>
      {transferMessage&&<small role="status">{transferMessage}</small>}
      <div className="signature-bulk-toolbar"><button type="button" disabled={!storageReady||saving||busy||!candidates.length} onClick={()=>setConfirmAll(true)}>Approve all generated ({candidates.length})</button></div>
      {confirmAll&&<div className="signature-bulk-card" role="group" aria-label="Confirm bulk approval"><strong>Approve {candidates.length} generated products?</strong><small>Confirm that you have visually reviewed these compositions. Products marked Review or Error are excluded. No GitHub writes.</small><div className="signature-bulk-toolbar"><button type="button" disabled={saving||busy} onClick={approveAll}>Confirm approval</button><button type="button" disabled={saving} onClick={()=>setConfirmAll(false)}>Cancel</button></div></div>}
      {approvalMessage&&<small role="status">{approvalMessage}</small>}
      {uploadPlan&&<small>Approved upload plan: {uploadPlan.products} products · {uploadPlan.files} Signature files · {uploadPlan.chunks.length} preparation batches.</small>}
      <div className="signature-bulk-toolbar"><button type="button" disabled={!storageReady||saving||busy||!uploadPlan?.products} onClick={()=>apply("prepare")}>Prepare approved files</button><button type="button" disabled={!prepared||saving||busy||Boolean(applyResult)} onClick={()=>apply("finalize")}>Create bulk preview PR</button></div>
      {applyMessage&&<small role="status">{applyMessage}</small>}{applyResult?.url&&<a href={applyResult.url} target="_blank" rel="noreferrer">Open Draft PR #{applyResult.pr}</a>}
      <div className="signature-bulk-toolbar">
        <label>Batch size <select value={limit} disabled={!storageReady||saving||busy} onChange={e=>setLimit(e.target.value)}><option value="10">10</option><option value="25">25</option><option value="all">All remaining</option></select></label>
        <button type="button" disabled={!storageReady||saving||busy||!pending.length} onClick={()=>generate(limit==="all"?pending:pending.slice(0,Number(limit)))}>Generate next batch</button>
        <button type="button" disabled={!busy} onClick={()=>run.current?.abort()}>Stop after current</button>
        <button type="button" disabled={!storageReady||saving||busy||!values.some(r=>r.status==="error")} onClick={()=>generate(catalog.filter(p=>rows[p.slug]?.status==="error"))}>Retry errors</button>
      </div>
      <progress max={catalog.length||1} value={values.length}/>
      <small>{values.filter(r=>r.status==="generated").length} generated · {values.filter(r=>r.status==="review").length} needs review · {values.filter(r=>r.status==="error").length} errors · {pending.length} pending</small>
      <div className="signature-bulk-toolbar"><input placeholder="Search fragrance" value={query} onChange={e=>setQuery(e.target.value)}/><select value={filter} onChange={e=>setFilter(e.target.value)}>{["all","pending","generated","review","approved","error"].map(v=><option key={v} value={v}>{v}</option>)}</select></div>
      <div className="signature-bulk-grid">{visible.map(p=>{
        const r=rows[p.slug];return <article key={p.slug} className="signature-bulk-card">
          <div className="signature-bulk-image">{r?.url?<button type="button" className="signature-preview-zoom" onClick={()=>setZoom(r.url)}><img src={r.url} alt={p.name}/></button>:<span>{r?.status==="error"?"Generation failed":"Not generated"}</span>}</div>
          <strong>{p.shortName||p.name}</strong><small>{r?.status||"pending"}{r?.color?" · "+r.color:""}{r?.blob?" · "+(r.blob.size/1000).toFixed(1)+" kB":""}</small>
          {r?.error&&<small role="alert">{r.error}</small>}{r?.reduced&&<small>Decant reduced — inspect geometry.</small>}
          <div className="signature-bulk-toolbar">
            <button type="button" disabled={!storageReady||saving||busy} onClick={()=>generate([p])}>{r?"Regenerate":"Generate"}</button>
            {r?.blob&&<><button type="button" disabled={!storageReady||saving||busy||r.status==="approved"} onClick={()=>select(p,"approved")}>Approve</button><button type="button" disabled={!storageReady||saving||busy||r.status==="review"} onClick={()=>select(p,"review")}>Review</button><a href={r.url} download={p.slug+".webp"}>600</a><a href={r.thumbUrl} download={p.slug+"-thumb.webp"}>320</a></>}
          </div>
        </article>;
      })}</div>
      <small>Generated files and approvals are saved in IndexedDB for this browser and exact site address. Clearing site data or switching Preview URLs can make results unavailable. Only explicit bulk apply prepares Git blobs and creates a Draft PR.</small>
    </>}
    {zoom&&<div className="signature-zoom-overlay" role="dialog" aria-modal="true" aria-label="Signature preview" onClick={()=>setZoom(null)}><button type="button" autoFocus onClick={()=>setZoom(null)}>Close ×</button><img src={zoom} alt="Enlarged signature" onClick={e=>e.stopPropagation()}/></div>}
  </section>;
}
