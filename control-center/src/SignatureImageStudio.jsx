import React, {useEffect,useState} from "react";
import {optimizeImage,IMAGE_OPTIMIZER_PRESETS} from "./imageOptimizer.mjs";
import {renderSignatureImage,SIGNATURE_DEFAULTS} from "./signatureImageEngine.mjs";
import "./signature-image-studio.css";
import SignatureHdPilot from "./SignatureHdPilot";
import {supabase} from "./supabase";
import {signatureUpdatePayload,inspectSignatureUpdate,publishSignatureUpdate,readSignatureRelease} from "./signatureBulkApply.mjs";

const template="/playnice-signature-decant-master.webp";
// Initial crop calibration; verify against the actual photograph in preview.
const initialLabel={x:0.075,y:0.47,width:0.85,height:0.32};
function loadPreferences(slug) {
  try { return JSON.parse(localStorage.getItem("pn-signature-v2-master:"+slug)) || {}; } catch { return {}; }
}
export default function SignatureImageStudio({slug,sourceFile,catalogImage,initialName="",onSignatureReady,rawSourceFile,onHdReady,unifiedMediaStudio=false}) {
  const [saved]=useState(()=>loadPreferences(slug));
  const [zoom,setZoom]=useState(false);
  const [sourceLoading,setSourceLoading]=useState(false);
  const [localFile,setLocalFile]=useState(null);
  const [name,setName]=useState(saved.name ?? initialName);
  const [settings,setSettings]=useState({...SIGNATURE_DEFAULTS,...saved.settings});
  const [labelRect,setLabelRect]=useState(saved.labelRect || initialLabel);
  const [source,setSource]=useState("");
  const [preview,setPreview]=useState("");
  const [thumbnail,setThumbnail]=useState("");
  const [result,setResult]=useState(null);
  const [error,setError]=useState("");
  const [light,setLight]=useState(false);
  const [busy,setBusy]=useState(false);
  const [approvedResult,setApprovedResult]=useState(null),[editHd,setEditHd]=useState(null),[publishing,setPublishing]=useState(false),[publication,setPublication]=useState(null),[publishError,setPublishError]=useState("");
  const [updatePlan,setUpdatePlan]=useState(null);
  const [release,setRelease]=useState(null),[checkingRelease,setCheckingRelease]=useState(false),[releaseError,setReleaseError]=useState(""),[hdReset,setHdReset]=useState(0);
  const receiptKey="pn-signature-release:"+slug;
  const [receipt,setReceipt]=useState(()=>{try{const r=JSON.parse(localStorage.getItem(receiptKey));return Number.isSafeInteger(r?.pr)&&typeof r.branch==="string"?r:null;}catch{return null;}});
  const finished=release?.merged||release?.state==="closed";
  async function refreshRelease(){
    if(!receipt||checkingRelease)return;
    setCheckingRelease(true);setReleaseError("");
    try{const {data:{session}}=await supabase.auth.getSession();if(!session?.access_token)throw Error("Admin session expired.");
      const next=await readSignatureRelease(session.access_token,slug,receipt);setRelease(next);
      if(next.merged||next.state==="closed"){setApprovedResult(null);setUpdatePlan(null);setPublication(null);setHdReset(n=>n+1);}
    }catch(e){setReleaseError(e.message);}finally{setCheckingRelease(false);}
  }
  function startNextUpdate(){if(!finished||checkingRelease)return;try{localStorage.removeItem(receiptKey);}catch{}setReceipt(null);setRelease(null);setReleaseError("");setApprovedResult(null);setPublication(null);setUpdatePlan(null);setPublishError("");}

  const activeLocalFile=sourceFile&&unifiedMediaStudio?null:localFile;
  const file=activeLocalFile||sourceFile;
  useEffect(()=>{
    try { localStorage.setItem("pn-signature-v2-master:"+slug,JSON.stringify({name,settings,labelRect})); } catch {}
  },[slug,name,settings,labelRect]);
  useEffect(()=>{
    let cancelled=false,url="";
    const controller=new AbortController();
    setSource("");setResult(null);onSignatureReady?.(null);setError("");setSourceLoading(Boolean(file||catalogImage));
    async function load(){
      try {
        let input=file;
        if(!input && catalogImage){
          if(!/^\/products\/[a-z0-9._-]+\.png$/i.test(catalogImage)) throw new Error("Unsupported catalog image path. Choose a local original.");
          const response=await fetch("https://www.playniceshop.me"+catalogImage,{signal:controller.signal,credentials:"omit"});
          if(!response.ok)throw new Error("Catalog image unavailable. Choose a local original.");
          const blob=await response.blob();
          input=new File([blob],"original.png",{type:blob.type});
        }
        if(!input)return;
        const r=await optimizeImage(input,IMAGE_OPTIMIZER_PRESETS.productShop);
        if(cancelled)return;
        url=URL.createObjectURL(r.blob);setSource(url);
      }catch(e){if(!cancelled)setError("Could not load original: "+e.message+" — local upload remains available.");}
      finally{if(!cancelled)setSourceLoading(false);}
    }
    load();
    return ()=>{cancelled=true;controller.abort();if(url)URL.revokeObjectURL(url);};
  },[file,catalogImage]);
  useEffect(()=>{
    if(!zoom)return;
    const close=e=>{if(e.key==="Escape")setZoom(false);};
    window.addEventListener("keydown",close);
    return ()=>window.removeEventListener("keydown",close);
  },[zoom]);
  useEffect(()=>{
    let cancelled=false,url="",thumbUrl="";
    setPreview("");setThumbnail("");setResult(null);onSignatureReady?.(null);
    if(!source){setBusy(false);return;}
    setBusy(true);setError("");
    renderSignatureImage({source,template,name,settings,labelRect}).then(r=>{
      if(cancelled)return;
      url=URL.createObjectURL(r.blob);thumbUrl=URL.createObjectURL(r.thumbnail);setPreview(url);setThumbnail(thumbUrl);setResult({...r,renderSource:source,renderFile:file,renderName:name,renderSettings:settings,renderLabel:labelRect});
    }).catch(e=>{if(!cancelled)setError(e.message);}).finally(()=>{if(!cancelled)setBusy(false);});
    return ()=>{cancelled=true;if(url)URL.revokeObjectURL(url);if(thumbUrl)URL.revokeObjectURL(thumbUrl);};
  },[source,name,settings,labelRect]);
  useEffect(()=>{
    onSignatureReady?.(sourceFile && !activeLocalFile && result && result.renderSource===source && result.renderFile===sourceFile && result.renderName===name && result.renderSettings===settings && result.renderLabel===labelRect && !busy && !sourceLoading ? {sourceFile,blob:result.blob,thumbnail:result.thumbnail} : null);
    return ()=>onSignatureReady?.(null);
  },[onSignatureReady,sourceFile,activeLocalFile,result,busy,sourceLoading,source,name,settings,labelRect]);
  const existingMode=Boolean(catalogImage&&!sourceFile&&!activeLocalFile);
  const currentResult=Boolean(result&&result.renderSource===source&&result.renderFile===file&&result.renderName===name&&result.renderSettings===settings&&result.renderLabel===labelRect&&!busy&&!sourceLoading);
  const hdKey=JSON.stringify([name,result?.color||settings.color,settings.ratio,settings.gap,settings.bottomOffset,settings.showName,settings.capColor,settings.liquidColor,JSON.stringify(labelRect)]);
  const matchingHd=editHd?.settingsKey===hdKey?editHd.blob:null;
  const canPublish=existingMode&&currentResult&&approvedResult===result&&!publishing&&!publication&&!receipt;
  useEffect(()=>{setApprovedResult(null);setPublication(null);setPublishError("");setUpdatePlan(null);},[result,matchingHd]);
  async function publishSignature(){
    if(!canPublish)return;
    setPublishing(true);setPublishError("");
    try{
      const {data:{session}}=await supabase.auth.getSession();
      if(!session?.access_token)throw Error("Admin session expired.");
      const payload=await signatureUpdatePayload(slug,result.blob,result.thumbnail,matchingHd);
      if(!updatePlan){const plan=await inspectSignatureUpdate(session.access_token,payload);setUpdatePlan(plan);if(plan.needsHd)throw Error("Published HD exists. Approve matching HD before updating the standard composition.");if(!plan.plan.paths.length)setPublication({unchanged:true});return;}
      const next=await publishSignatureUpdate(session.access_token,payload,updatePlan.proof);setPublication(next);
      if(next.pr&&next.branch){const r={pr:next.pr,branch:next.branch};setReceipt(r);setRelease(null);try{localStorage.setItem(receiptKey,JSON.stringify(r));}catch{}}

    }catch(e){setPublishError(e.message);}finally{setPublishing(false);}
  }
  const change=(key,value)=>setSettings(s=>({...s,[key]:value}));
  const reset=()=>{setSettings({...SIGNATURE_DEFAULTS});setLabelRect(initialLabel);setName(initialName);};
  const range=(label,key,min,max,step)=> <label>{label}: {settings[key]}<input type="range" min={min} max={max} step={step} value={settings[key]} onChange={e=>change(key,Number(e.target.value))}/></label>;
  function renderSignatureUpdate(){return <fieldset className="signature-control-group">
      <legend>Signature update</legend>
      <small>One update for standard and HD images. Compares generated files against published GitHub content; only different files are included. Originals stay unchanged.</small>
      {!receipt&&<><small>Candidates: 600 × 600 + 320 × 320{matchingHd?" + approved 1200 × 1200 HD":""}</small>
      <label><input type="checkbox" checked={currentResult&&approvedResult===result} disabled={!currentResult||publishing||!!publication} onChange={e=>setApprovedResult(e.target.checked?result:null)}/> I reviewed the composition and approve checking the update.</label>
      <div className="signature-hd-actions"><button type="button" className="signature-hd-publish" disabled={!canPublish||!!updatePlan?.needsHd} onClick={publishSignature}>{publishing?"Processing…":updatePlan?"Create Signature Update PR":"Check Signature changes"}</button></div>
      {updatePlan&&!publication&&<small>{updatePlan.plan.paths.length? "Changed files: "+updatePlan.plan.paths.map(p=>p.includes("/hd/")?"HD 1200":p.includes("/thumbs/")?"Thumbnail 320":"Standard 600").join(" · "):"No changed files."}</small>}
      {publishError&&<p role="alert">{publishError}</p>}
      {publication?.unchanged&&<small>Already on main, no change needed.</small>}</>}
      {receipt&&<div className="signature-control-group" role="status">
        <strong>{({draft:"Draft PR — visual QA required",open:"PR open — awaiting merge",merged:"Merged — deployment not confirmed",deploying:"Merged — production deploying",published:"Published — production deployment completed","deployment-failed":"Merged — production deployment failed",closed:"Closed without merge"})[release?.state]||"PR created — refresh to verify status"} · #{receipt.pr}</strong>
        <a href={"https://github.com/hazardno-dot/playnice-site/pull/"+receipt.pr} target="_blank" rel="noreferrer">Open PR #{receipt.pr}</a>
        <div className="signature-hd-actions"><button type="button" disabled={checkingRelease} onClick={refreshRelease}>{checkingRelease?"Checking…":"Refresh status"}</button>{finished&&<button type="button" disabled={checkingRelease} onClick={startNextUpdate}>Start new update</button>}</div>
        {releaseError&&<p role="alert">{releaseError}</p>}
        <small>Status is checked only when you click Refresh status. Published refers to the merge commit deployment.</small>
      </div>}
    </fieldset>;}
  return <section className="signature-studio">
    <header><strong>{unifiedMediaStudio?"2 · Decant appearance & composition":"Signature Image Studio"}</strong><small>Local preview · no GitHub writes</small></header>
    {(!unifiedMediaStudio||!sourceFile)&&<details className="media-studio-advanced"><summary>Advanced · local preview source override</summary><label>{sourceLoading?"Loading catalog image…":"Original image · optional local override"}<input type="file" accept="image/png,image/webp,image/jpeg" onChange={e=>setLocalFile(e.target.files?.[0]||null)}/></label>
    {localFile&&<button type="button" onClick={()=>setLocalFile(null)}>Use catalog / Shop image</button>}</details>}
    <div className={"signature-studio-previews"+(light?" is-light":"")}>
      <div>{source&&<img src={source} alt="Original"/>}<span>Original</span></div>
      <div>{preview&&<button className="signature-preview-zoom" type="button" onClick={()=>setZoom(true)} aria-label="Enlarge signature preview"><img src={preview} alt="Signature composition"/></button>}<span>{busy?"Rendering…":preview?"Signature · click to enlarge":"Signature"}</span></div>
    </div>
    <div className="signature-studio-controls signature-studio-organized">
      <fieldset className="signature-control-group">
        <legend>Decant appearance</legend>
        <label className="signature-name-field">Fragrance name<input value={name} onChange={e=>setName(e.target.value)}/></label>
        <div className="signature-color-grid">
          <div className="signature-color-field"><label>Label color<input type="color" value={settings.color||result?.analysis.color||"#232328"} onChange={e=>change("color",e.target.value)}/></label><button type="button" onClick={()=>change("color",null)}>Auto color</button></div>
          <div className="signature-color-field"><label>Liquid color<input type="color" value={settings.liquidColor||"#e8ba52"} onChange={e=>change("liquidColor",e.target.value)}/></label><button type="button" onClick={()=>change("liquidColor",null)} disabled={!settings.liquidColor}>Original liquid</button></div>
          <div className="signature-color-field"><label>Cap color<input type="color" value={settings.capColor||"#151515"} onChange={e=>change("capColor",e.target.value)}/></label><button type="button" onClick={()=>change("capColor",null)} disabled={!settings.capColor}>Original cap</button></div>
        </div>
      </fieldset>
      <fieldset className="signature-control-group">
        <legend>Composition</legend>
        <div className="signature-geometry-grid">
          {range("Decant height ratio","ratio",0.35,0.70,0.01)}
          {range("Gap (px)","gap",2,24,1)}
          {range("Baseline offset (px)","bottomOffset",-24,24,1)}
        </div>
      </fieldset>
      <fieldset className="signature-control-group">
        <legend>Preview &amp; calibration</legend>
        <div className="signature-preview-options">
          <label><input type="checkbox" checked={settings.showName} onChange={e=>change("showName",e.target.checked)}/> Show fragrance name</label>
          <label><input type="checkbox" checked={light} onChange={e=>setLight(e.target.checked)}/> Light preview background</label>
        </div>
        <details><summary>Template label calibration</summary>{Object.keys(initialLabel).map(k=><label key={k}>{k}: {labelRect[k].toFixed(2)}<input type="range" min={0.01} max={0.99} step={0.01} value={labelRect[k]} onChange={e=>setLabelRect(r=>({...r,[k]:Number(e.target.value)}))}/></label>)}</details>
      </fieldset>
      <details className="media-studio-advanced"><summary>Optional · export files</summary><div className="signature-studio-actions">
        {preview&&<a download={slug+"-signature.webp"} href={preview}>Export 600 × 600 WebP</a>}
        {thumbnail&&<a download={slug+"-signature-thumb.webp"} href={thumbnail}>Export 320 × 320 WebP</a>}
        </div></details>
      <button type="button" className="signature-reset-all" onClick={reset}>Reset decant settings</button>
    </div>
    {zoom&&preview&&<div className="signature-zoom-overlay" role="dialog" aria-modal="true" aria-label="Signature preview" onClick={()=>setZoom(false)}><button autoFocus type="button" onClick={()=>setZoom(false)}>Close ×</button><img src={preview} alt="Enlarged signature composition" onClick={e=>e.stopPropagation()}/></div>}
    {result&&<small>Signature: {Math.round(result.blob.size/1000)} kB / 500 kB · Thumbnail: {(result.thumbnail.size/1000).toFixed(1)} kB / 30 kB</small>}
    {(!unifiedMediaStudio||rawSourceFile)&&<SignatureHdPilot key={slug+":"+hdReset} autoOpen={Boolean(unifiedMediaStudio&&rawSourceFile)} slug={slug} name={name} settings={{...settings,color:result?.color||settings.color}} labelRect={labelRect} template={template} rawSourceFile={activeLocalFile?null:rawSourceFile} onHdReady={onHdReady} onEditHdReady={setEditHd} unifiedUpdate={existingMode} />}
    {unifiedMediaStudio&&existingMode&&<details className="media-studio-advanced"><summary>Advanced · Signature-only update (keep originals)</summary>
    <SignatureHdPilot key={slug+":"+hdReset+":advanced"} slug={slug} name={name} settings={{...settings,color:result?.color||settings.color}} labelRect={labelRect} template={template} onEditHdReady={setEditHd} unifiedUpdate />
    {renderSignatureUpdate()}</details>}
    {!unifiedMediaStudio&&existingMode&&renderSignatureUpdate()}
    <small>Settings saved locally for this product · no catalog changes.</small>
    {error&&<p role="alert">{error}</p>}
    {result?.layout.reduced&&<p>Decant reduced to fit available transparent space.</p>}
  </section>;
}
