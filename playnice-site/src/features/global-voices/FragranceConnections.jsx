import React,{useEffect,useMemo,useState,useRef} from "react";
import {TrackedConnection,useVoicesAnalytics,trackVoicesOutbound} from "./voicesAnalytics";
import {products} from "../../data/products";
import "./FragranceConnections.css";
import {requestConnections,takeInitialPdp} from "./connectionRequest";
import {publishedPdpSeed,validatedPdpRows} from "./publishedPdpSeed";
import {pendingPdpVisual} from "./pdpRevalidation";

const catalog=new Map(products.map(p=>[p.slug,p]));
const EMPTY=Object.freeze([]);
const initial={key:null,rows:EMPTY,truncated:false,state:"loading"};
const platformNames={youtube:"YouTube",instagram:"Instagram",tiktok:"TikTok",website:"Website",other:"Original source"};
const typeNames={en:{review:"Review",mention:"Mention",comparison:"Comparison",interview:"Interview",article:"Article"},sr:{review:"Recenzija",mention:"Pominjanje",comparison:"Poređenje",interview:"Intervju",article:"Članak"}};
const copy={
 en:{eyebrow:"GLOBAL VOICES · ORIGINAL CONTENT",title:"Fragrance Connections",intro:"Explore fragrances from the PlayNice collection through the creator’s original content.",source:"Explore original content",product:"Explore fragrance",reciprocal:"Reciprocal promotion",disclosure:"This link is part of an agreed reciprocal promotional arrangement.",more:"Show more",limited:"Additional connections may be available.",retry:"Retry",unavailable:"Fragrance connections are temporarily unavailable."},
 sr:{eyebrow:"GLOBAL VOICES · ORIGINALNI SADRŽAJ",title:"Parfemske veze",intro:"Istražite parfeme iz PlayNice kolekcije kroz originalni sadržaj ovog kreatora.",source:"Istražite originalni sadržaj",product:"Istražite parfem",reciprocal:"Uzajamna promocija",disclosure:"Ovaj link je deo dogovorene uzajamne promocije.",more:"Prikaži još",limited:"Dodatne veze mogu biti dostupne.",retry:"Pokušaj ponovo",unavailable:"Parfemske veze trenutno nisu dostupne."}
};
function safeUrl(value){
 try{
  if(typeof value!=="string"||value.length>700)return "";
  const u=new URL(value);
  return u.protocol==="https:"&&!u.username&&!u.password&&!u.port&&u.hostname.includes(".")?u.href:"";
 }catch{return "";}
}
export function useFragranceConnections(placement,slug){
 const [snapshot,setSnapshot]=useState(initial);
 const [revision,setRevision]=useState(0);
 const firstRequest=useRef(null);
 const key=slug&&(placement==="portrait"||placement==="pdp")?JSON.stringify([placement,slug,revision]):null;
 const [seedScope,setSeedScope]=useState({slug,placement,key});
 if(seedScope.slug!==slug||seedScope.placement!==placement)setSeedScope({slug,placement,key});
 useEffect(()=>{
  if(!key){setSnapshot(initial);return;}
  if(placement==="pdp"&&!publishedPdpSeed(slug).length){setSnapshot({key,rows:EMPTY,truncated:false,state:"ready"});return;}
  let active=true;
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),6500);
  setSnapshot(old=>pendingPdpVisual(old,placement,slug,revision)?old:{key,rows:EMPTY,truncated:false,state:"loading"});
  if(revision===0&&placement==="pdp"&&firstRequest.current?.key!==key)firstRequest.current={key,promise:takeInitialPdp(placement,slug)};
  const boot=firstRequest.current?.key===key?firstRequest.current.promise:null;
  (async()=>{try{
   const payload=await (boot||requestConnections(placement,slug,controller.signal));
   if(payload?.placement!==placement||!Array.isArray(payload.connections))throw Error("Invalid response");
   const seen=new Set();
   const rows=payload.connections.filter(row=>{
    if(!row||typeof row.id!=="string"||seen.has(row.id)||!catalog.has(row.productSlug)||!safeUrl(row.url)||typeof row.title!=="string"||!row.title.trim()||typeof row.creatorName!=="string"||typeof row.creatorId!=="string"||!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(row.creatorId)||!Object.prototype.hasOwnProperty.call(platformNames,row.platform)||!Object.prototype.hasOwnProperty.call(typeNames.en,row.contentType)||!["editorial","reciprocal"].includes(row.placementType)||!(placement==="portrait"?row.creatorId===slug:row.productSlug===slug))return false;
    seen.add(row.id);return true;
   }).map(row=>({...row,url:safeUrl(row.url)}));
   if(active)setSnapshot({key,rows:placement==="pdp"?validatedPdpRows(slug,rows):rows,truncated:payload.truncated===true,state:"ready"});
  }catch{if(active)setSnapshot({key,rows:EMPTY,truncated:false,state:"error"});}
  finally{clearTimeout(timeout);}
  })();
  return()=>{active=false;clearTimeout(timeout);controller.abort();};
 },[key,placement,slug]);
 useEffect(()=>{if(placement!=="pdp")return;const refresh=()=>{if(document.visibilityState==="visible"){setRevision(n=>n+1);}};document.addEventListener("visibilitychange",refresh);return()=>document.removeEventListener("visibilitychange",refresh);},[placement]);
 const pending=pendingPdpVisual(snapshot,placement,slug,revision);
 const current=key&&snapshot.key===key?snapshot:pending||initial;
 const seed=placement==="pdp"&&seedScope.key===key&&current.state==="loading"?publishedPdpSeed(slug):EMPTY;
 return {...current,...(seed.length?{rows:seed,state:"ready",previewSeed:true}:{}),retry:()=>setRevision(n=>n+1)};
}
export default function FragranceConnections({creatorId,language="en"}){
 const lang=language==="sr"?"sr":"en";
 const t=copy[lang];
 const {rows,state,truncated,retry}=useFragranceConnections("portrait",creatorId);
 const [visible,setVisible]=useState(6);
 const seenImpressions=useRef(new Set());
 const analyticsEnabled=useVoicesAnalytics(state==="ready"&&rows.length>0);
 const groups=useMemo(()=>{
  const grouped=new Map();
  rows.forEach(row=>{
   if(!grouped.has(row.productSlug))grouped.set(row.productSlug,[]);
   grouped.get(row.productSlug).push(row);
  });
  return [...grouped].map(([slug,links])=>({product:catalog.get(slug),links})).sort((a,b)=>a.product.name.localeCompare(b.product.name));
 },[rows]);
 if(state==="error")return <div className="gv-connections-unavailable"><p role="status">{t.unavailable}</p><button type="button" onClick={retry}>{t.retry}</button></div>;
 if(state!=="ready"||!groups.length)return null;
 return <section className="gv-connections" aria-labelledby="gv-connections-title">
  <p className="gv-eyebrow">{t.eyebrow}</p>
  <h2 id="gv-connections-title">{t.title}</h2>
  <p className="gv-connections-intro">{t.intro}</p>
  <div className="gv-connections-grid">{groups.slice(0,visible).map(({product,links})=><article className="gv-connection-card" key={product.slug}>
    <h3>{product.name}</h3>
    <ul>{links.map(row=><TrackedConnection key={row.id} connectionId={row.id} placement="portrait" enabled={analyticsEnabled} seen={seenImpressions}>
      <span className="gv-connection-meta">{platformNames[row.platform]} · {typeNames[lang][row.contentType]}{row.language?" · "+row.language.toUpperCase():""}</span>
      <a className="gv-connection-source" href={row.url} onClick={event=>trackVoicesOutbound(event,row.id,"portrait",analyticsEnabled)} onAuxClick={event=>trackVoicesOutbound(event,row.id,"portrait",analyticsEnabled)} target="_blank" rel={row.placementType==="reciprocal"?"sponsored nofollow noopener noreferrer":"noopener noreferrer"} aria-label={t.source+" — "+row.title}>{row.title} <span aria-hidden="true">↗</span></a>
      {row.placementType==="reciprocal"&&<span className="gv-connection-disclosure">{t.disclosure}</span>}
    </TrackedConnection>)}</ul>
    <a className="gv-connection-product" href={"/product/"+product.slug}>{t.product} <span aria-hidden="true">→</span></a>
   </article>)}</div>
  {groups.length>visible&&<button className="gv-connections-more" type="button" onClick={()=>setVisible(n=>n+6)}>{t.more}</button>}
  {truncated&&<p className="gv-connections-note">{t.limited}</p>}
 </section>;
}
