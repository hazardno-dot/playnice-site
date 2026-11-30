import React,{useEffect,useState} from "react";
import {optimizeImage,IMAGE_OPTIMIZER_PRESETS} from "./imageOptimizer.mjs";
import {renderSignatureImage} from "./signatureImageEngine.mjs";
export default function SignatureHdPilot({slug,name,settings,labelRect,template}){
 const [file,setFile]=useState(null),[result,setResult]=useState(null),[error,setError]=useState(""),[busy,setBusy]=useState(false),[zoom,setZoom]=useState(100);
 const color=settings.color,ratio=settings.ratio,gap=settings.gap,offset=settings.bottomOffset,showName=settings.showName;
 const labelKey=JSON.stringify(labelRect);
 useEffect(()=>{
  let cancelled=false;const urls=[];
  const makeUrl=blob=>{const u=URL.createObjectURL(blob);urls.push(u);return u;};
  setResult(null);setError("");setBusy(Boolean(file));
  async function run(){
   try{
    if(!file)return;
    const original=await optimizeImage(file,{...IMAGE_OPTIMIZER_PRESETS.productShop,width:1200,height:1200,maxBytes:8000000});
    if(cancelled)return;
    const normal=await optimizeImage(file,IMAGE_OPTIMIZER_PRESETS.productShop);
    if(cancelled)return;
    const opts={template,name,settings:{color,ratio,gap,bottomOffset:offset,showName},labelRect:JSON.parse(labelKey)};
    const [sd,hd]=await Promise.all([renderSignatureImage({...opts,source:makeUrl(normal.blob)}),renderSignatureImage({...opts,source:makeUrl(original.blob),hd:true})]);
    if(cancelled)return;
    setResult({sd:makeUrl(sd.blob),hd:makeUrl(hd.blob),sdBytes:sd.blob.size,hdBytes:hd.blob.size,width:original.originalWidth,height:original.originalHeight});
   }catch(e){if(!cancelled)setError(e.message);}
   finally{if(!cancelled)setBusy(false);}
  }
  run();
  return()=>{cancelled=true;urls.forEach(u=>URL.revokeObjectURL(u));};
 },[file,template,name,color,ratio,gap,offset,showName,labelKey]);
 return <details className="signature-studio"><summary>Signature HD · experimental comparison</summary>
 <small>Local only. Choose the original high-resolution transparent photograph, not an existing Signature image. No catalog or staging changes.</small>
 <label>HD source<input type="file" accept="image/png,image/webp,image/jpeg" onChange={e=>setFile(e.target.files?.[0]||null)}/></label>
 {busy&&<p>Rendering standard and HD…</p>}{error&&<p role="alert">{error}</p>}
 {result&&<>
 <small>Source: {result.width} × {result.height} px · {Math.max(result.width,result.height)<1200?"Limited source resolution: bottle detail cannot be recovered by upscale.":"Compare actual sharpness; pixel count does not guarantee detail."}</small>
 <label>Comparison zoom: {zoom}% <input type="range" min="100" max="400" step="25" value={zoom} onChange={e=>setZoom(Number(e.target.value))}/></label>
 <div className="signature-studio-previews">{[["600 × 600",result.sd,result.sdBytes],["1200 × 1200",result.hd,result.hdBytes]].map(([label,url,bytes])=><div key={label} style={{overflow:"auto",aspectRatio:"1",display:"block"}}><img src={url} alt={label} style={{width:zoom+"%",height:"auto",maxWidth:"none",maxHeight:"none",position:"static"}}/><span>{label} · {(bytes/1000).toFixed(1)} kB</span></div>)}</div>
 <a href={result.hd} download={slug+"-signature-hd.webp"}>Export experimental HD WebP</a>
 </>}
 </details>;
}
