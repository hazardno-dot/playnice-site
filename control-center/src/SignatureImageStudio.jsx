import React, {useEffect,useState} from "react";
import {optimizeImage,IMAGE_OPTIMIZER_PRESETS} from "./imageOptimizer.mjs";
import {renderSignatureImage,SIGNATURE_DEFAULTS} from "./signatureImageEngine.mjs";
import "./signature-image-studio.css";

const template="/playnice-signature-decant.webp";
const logo="/playnice-header-logo.svg";
// Initial crop calibration; verify against the actual photograph in preview.
const initialLabel={x:0.10,y:0.55,width:0.80,height:0.30};
export default function SignatureImageStudio({sourceFile,initialName=""}) {
  const [localFile,setLocalFile]=useState(null);
  const [name,setName]=useState(initialName);
  const [settings,setSettings]=useState({...SIGNATURE_DEFAULTS});
  const [labelRect,setLabelRect]=useState(initialLabel);
  const [source,setSource]=useState("");
  const [preview,setPreview]=useState("");
  const [result,setResult]=useState(null);
  const [error,setError]=useState("");
  const [light,setLight]=useState(false);
  const [busy,setBusy]=useState(false);
  const file=localFile||sourceFile;
  useEffect(()=>{
    let cancelled=false,url="";
    setSource("");setError("");
    if(file) optimizeImage(file,IMAGE_OPTIMIZER_PRESETS.productShop).then(r=>{
      if(cancelled)return;
      url=URL.createObjectURL(r.blob);setSource(url);
    }).catch(e=>{if(!cancelled)setError(e.message);});
    return ()=>{cancelled=true;if(url)URL.revokeObjectURL(url);};
  },[file]);
  useEffect(()=>{
    let cancelled=false,url="";
    setPreview("");setResult(null);
    if(!source){setBusy(false);return;}
    setBusy(true);setError("");
    renderSignatureImage({source,template,logo,name,settings,labelRect}).then(r=>{
      if(cancelled)return;
      url=URL.createObjectURL(r.blob);setPreview(url);setResult(r);
    }).catch(e=>{if(!cancelled)setError(e.message);}).finally(()=>{if(!cancelled)setBusy(false);});
    return ()=>{cancelled=true;if(url)URL.revokeObjectURL(url);};
  },[source,name,settings,labelRect]);
  const change=(key,value)=>setSettings(s=>({...s,[key]:value}));
  const reset=()=>{setSettings({...SIGNATURE_DEFAULTS});setLabelRect(initialLabel);setName(initialName);};
  const range=(label,key,min,max,step)=> <label>{label}: {settings[key]}<input type="range" min={min} max={max} step={step} value={settings[key]} onChange={e=>change(key,Number(e.target.value))}/></label>;
  return <section className="signature-studio">
    <header><strong>Signature Image Studio</strong><small>Local preview · no GitHub writes</small></header>
    <label>Original image<input type="file" accept="image/png,image/webp,image/jpeg" onChange={e=>setLocalFile(e.target.files?.[0]||null)}/></label>
    <div className={"signature-studio-previews"+(light?" is-light":"")}>
      <div>{source&&<img src={source} alt="Original"/>}<span>Original</span></div>
      <div>{preview&&<img src={preview} alt="Signature composition"/>}<span>{busy?"Rendering…":"Signature"}</span></div>
    </div>
    <div className="signature-studio-controls">
      <label>Fragrance name<input value={name} onChange={e=>setName(e.target.value)}/></label>
      <label>Label color<input type="color" value={settings.color||result?.analysis.color||"#232328"} onChange={e=>change("color",e.target.value)}/></label>
      <button type="button" onClick={()=>change("color",null)}>Auto color</button>
      {range("Decant height ratio","ratio",0.35,0.70,0.01)}
      {range("Gap (px)","gap",2,24,1)}
      {range("Baseline offset (px)","bottomOffset",-24,24,1)}
      <label><input type="checkbox" checked={settings.showName} onChange={e=>change("showName",e.target.checked)}/> Show fragrance name</label>
      <label><input type="checkbox" checked={light} onChange={e=>setLight(e.target.checked)}/> Light preview background</label>
      <details><summary>Template label calibration</summary>{Object.keys(initialLabel).map(k=><label key={k}>{k}: {labelRect[k].toFixed(2)}<input type="range" min={0.01} max={0.99} step={0.01} value={labelRect[k]} onChange={e=>setLabelRect(r=>({...r,[k]:Number(e.target.value)}))}/></label>)}</details>
      <button type="button" onClick={reset}>Reset</button>
      {preview&&<a download="signature.webp" href={preview}>Export WebP</a>}
    </div>
    {error&&<p role="alert">{error}</p>}
    {result?.layout.reduced&&<p>Decant reduced to fit available transparent space.</p>}
  </section>;
}
