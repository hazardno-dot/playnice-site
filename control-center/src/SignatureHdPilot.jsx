import React,{useEffect,useState} from "react";
import {optimizeImage,IMAGE_OPTIMIZER_PRESETS} from "./imageOptimizer.mjs";
import {supabase} from "./supabase";
import {createHdPreview} from "./signatureBulkApply.mjs";
import {renderSignatureImage} from "./signatureImageEngine.mjs";
export default function SignatureHdPilot({slug,name,settings,labelRect,template,rawSourceFile,onHdReady,onEditHdReady,unifiedUpdate=false,autoOpen=false}){
 const [manualFile,setFile]=useState(null),[result,setResult]=useState(null),[error,setError]=useState(""),[busy,setBusy]=useState(false),[zoom,setZoom]=useState(100);
 const [publishing,setPublishing]=useState(false),[publication,setPublication]=useState(null),[publishError,setPublishError]=useState(""),[approved,setApproved]=useState(false);
 const file=rawSourceFile||manualFile;
 const stagingMode=Boolean(rawSourceFile);
 const color=settings.color,ratio=settings.ratio,gap=settings.gap,offset=settings.bottomOffset,showName=settings.showName,capColor=settings.capColor,liquidColor=settings.liquidColor;
 const labelKey=JSON.stringify(labelRect);
 useEffect(()=>{
  let cancelled=false;const urls=[];
  const makeUrl=blob=>{const u=URL.createObjectURL(blob);urls.push(u);return u;};
  setResult(null);setError("");setApproved(false);setPublication(null);setPublishError("");setBusy(Boolean(file));
  async function run(){
   try{
    if(!file)return;
    const original=await optimizeImage(file,{...IMAGE_OPTIMIZER_PRESETS.productShop,width:1200,height:1200,maxBytes:8000000});
    if(cancelled)return;
    const normal=await optimizeImage(file,IMAGE_OPTIMIZER_PRESETS.productShop);
    if(cancelled)return;
    const opts={template,name,settings:{color,ratio,gap,bottomOffset:offset,showName,capColor,liquidColor},labelRect:JSON.parse(labelKey)};
    const [sd,hd]=await Promise.all([renderSignatureImage({...opts,source:makeUrl(normal.blob)}),renderSignatureImage({...opts,source:makeUrl(original.blob),hd:true})]);
    if(cancelled)return;
    setResult({sourceFile:file,renderName:name,renderColor:color,renderRatio:ratio,renderGap:gap,renderOffset:offset,renderShowName:showName,renderCapColor:capColor,renderLiquidColor:liquidColor,renderLabelKey:labelKey,hdBlob:hd.blob,sd:makeUrl(sd.blob),hd:makeUrl(hd.blob),sdBytes:sd.blob.size,hdBytes:hd.blob.size,width:original.originalWidth,height:original.originalHeight});
   }catch(e){if(!cancelled)setError(e.message);}
   finally{if(!cancelled)setBusy(false);}
  }
  run();
  return()=>{cancelled=true;urls.forEach(u=>URL.revokeObjectURL(u));};
 },[file,template,name,color,ratio,gap,offset,showName,capColor,liquidColor,labelKey]);
 const current=Boolean(result&&result.sourceFile===file&&result.renderName===name&&result.renderColor===color&&result.renderRatio===ratio&&result.renderGap===gap&&result.renderOffset===offset&&result.renderShowName===showName&&result.renderCapColor===capColor&&result.renderLiquidColor===liquidColor&&result.renderLabelKey===labelKey);
 useEffect(()=>{
  onHdReady?.(stagingMode&&current&&approved&&!busy&&result.hdBytes<=200000?{sourceFile:rawSourceFile,blob:result.hdBlob}:null);
  return()=>onHdReady?.(null);
 },[onHdReady,stagingMode,current,approved,busy,result,rawSourceFile]);
 useEffect(()=>{
  onEditHdReady?.(!stagingMode&&current&&approved&&!busy?{blob:result.hdBlob,settingsKey:JSON.stringify([name,color,ratio,gap,offset,showName,capColor,liquidColor,labelKey])}:null);
  return()=>onEditHdReady?.(null);
 },[onEditHdReady,stagingMode,current,approved,busy,result,name,color,ratio,gap,offset,showName,capColor,liquidColor,labelKey]);
 const canPublish=Boolean(!stagingMode&&current&&approved&&result&&!publishing&&!busy&&!publication&&result.hdBytes<=200000);
 async function publish(){
  if(!canPublish)return;
  setPublishing(true);setPublishError("");
  try{const {data:{session}}=await supabase.auth.getSession();if(!session?.access_token)throw Error("Admin session expired.");setPublication(await createHdPreview(session.access_token,slug,result.hdBlob));}catch(e){setPublishError(e.message);}finally{setPublishing(false);}
 }
 return <details className="signature-studio" open={autoOpen||undefined}><summary>{stagingMode?"HD zoom · review generated image":"Signature HD · comparison / controlled upload"}</summary>
 <small>{stagingMode?"The uploaded original is used automatically. Compare sharpness and approve the current composition.":"Choose a high-resolution transparent original, not an existing Signature image. Preview is local."}</small>
 {stagingMode?<small>HD source: primary original, before optimization. No second upload needed.</small>:<label>HD source<input type="file" disabled={publishing} accept="image/png,image/webp,image/jpeg" onChange={e=>setFile(e.target.files?.[0]||null)}/></label>}
 {busy&&<p>Rendering standard and HD…</p>}{error&&<p role="alert">{error}</p>}
 {current&&result&&<>
 <small>Source: {result.width} × {result.height} px · {Math.max(result.width,result.height)<1200?"Limited source resolution: bottle detail cannot be recovered by upscale.":"Compare actual sharpness; pixel count does not guarantee detail."}</small>
 <label>Comparison zoom: {zoom}% <input type="range" min="100" max="400" step="25" value={zoom} onChange={e=>setZoom(Number(e.target.value))}/></label>
 <div className="signature-studio-previews">{[["600 × 600",result.sd,result.sdBytes],["1200 × 1200",result.hd,result.hdBytes]].map(([label,url,bytes])=><div key={label} style={{overflow:"auto",aspectRatio:"1",display:"block"}}><img src={url} alt={label} style={{width:zoom+"%",height:"auto",maxWidth:"none",maxHeight:"none",position:"static"}}/><span>{label} · {(bytes/1000).toFixed(1)} kB</span></div>)}</div>
 <small>Standard: {(result.sdBytes/1000).toFixed(1)} kB · HD: {(result.hdBytes/1000).toFixed(1)} kB / 200 kB · {result.hdBytes<=200000?"Within HD budget":"Over HD budget"}</small>
 <small style={{display:"block"}}>Output: /products/signature/hd/{slug}.webp · Existing images are not replaced.</small>
 <label><input type="checkbox" checked={approved} disabled={publishing||!!publication} onChange={e=>setApproved(e.target.checked)}/> I reviewed this HD composition and approve it for preview.</label>
 <div className="signature-hd-actions">
 {!stagingMode&&!unifiedUpdate&&<button type="button" className="signature-hd-publish" disabled={!canPublish} onClick={publish}>{publishing?"Creating HD preview…":"Create HD preview PR"}</button>}
 <a href={result.hd} download={slug+"-signature-hd.webp"}>Export HD WebP</a>
 </div>
 {stagingMode&&<small className="signature-hd-help">{approved?"HD included when you click Stage product media.":"HD optional — standard staging remains available."}</small>}
 {!stagingMode&&!unifiedUpdate&&!approved&&<small className="signature-hd-help">Approve the composition above to unlock the HD preview upload.</small>}
 {unifiedUpdate&&<small className="signature-hd-help">{approved?"HD approved for the unified update below.":"Approve HD to include it in the update."}</small>}
 {publishError&&<p role="alert">{publishError}</p>}
 {publication&&<div className="signature-hd-help">{publication.unchanged?<small>Already published, no change needed.</small>:<a href={publication.url} target="_blank" rel="noreferrer">Open Draft PR #{publication.pr} — visual QA required</a>}</div>}
 </>}
 </details>;
}
