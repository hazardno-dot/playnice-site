import React,{useEffect,useState,useMemo} from "react";
import "./ShareYourArt.css";
import {artUrl as url} from "./artRoutes";
import {useArticleSeo} from "../../app/seo/globalVoicesSeo";
const slugOk=s=>typeof s==="string"&&s.length<=140&&/^[a-z0-9]+(-[a-z0-9]+)*$/.test(s);
const langOk=s=>typeof s==="string"&&s.length<=20&&/^[a-z]{2,3}(-[a-z0-9]{2,8})*$/.test(s);
const valid=(r,detail)=>r&&slugOk(r.slug)&&slugOk(r.creator_id)&&langOk(r.language)&&["original","translation"].includes(r.kind)&&typeof r.title==="string"&&typeof r.author_name==="string"&&typeof r.summary==="string"&&(!detail||typeof r.body_text==="string");
function useArticles(filter){
 const [result,setResult]=useState(null),[retry,setRetry]=useState(0);
 const key=filter||"all";
 useEffect(()=>{
  let live=true;const ctrl=new AbortController();const timer=setTimeout(()=>ctrl.abort(),6500);
  setResult(null);
  fetch("/api/global-voices-articles"+(filter?"?"+filter:""),{signal:ctrl.signal,cache:"no-store"}).then(async r=>{if(!r.ok)throw Error("Unavailable");const d=await r.json();if(typeof d.enabled!=="boolean"||!Array.isArray(d.articles)||d.articles.some(a=>!valid(a,filter?.startsWith("slug="))))throw Error("Invalid response");if(live)setResult({key,...d});}).catch(()=>{if(live)setResult({key,error:true});}).finally(()=>clearTimeout(timer));
  return()=>{live=false;clearTimeout(timer);ctrl.abort();};
 },[filter,key,retry]);
 return {data:result?.key===key?result:null,retry:()=>setRetry(n=>n+1)};
}
const languageName=(code,sr)=>{try{return new Intl.DisplayNames([sr?"sr-Latn":"en"],{type:"language"}).of(code)||code.toUpperCase();}catch{return code.toUpperCase();}};
export function ArtCollection({language,creatorId}){
 const sr=language==="sr";const {data}=useArticles(creatorId?"creator="+encodeURIComponent(creatorId):"");
 if(!data?.enabled||!data.articles.length)return null;
 const grouped=new Map();
 for(const row of data.articles){const previous=grouped.get(row.slug);if(!previous||row.language===language&&previous.language!==language||previous.language!==language&&row.kind==="original"&&previous.kind!=="original")grouped.set(row.slug,row);}
 return <section className="gv-art-collection" aria-labelledby="gv-art-collection-title"><p className="gv-eyebrow">GLOBAL VOICES · SHARE YOUR ART</p><h2 id="gv-art-collection-title">{sr?"Priče bez granica.":"Stories without borders."}</h2><p className="gv-art-intro">{sr?"Autorski radovi. Različite teme, lični pogledi i sloboda stvaranja.":"Original contributions. Different subjects, personal perspectives and creative freedom."}</p><div className="gv-art-grid">{[...grouped.values()].map(a=><article key={a.slug} className="gv-art-card"><p className="gv-eyebrow">{languageName(a.language,sr)} · {a.kind==="original"?(sr?"Original":"Original"):(sr?"Prevod":"Translation")}</p><h3 lang={a.language}><a href={url(a.slug,a.language)}>{a.title}</a></h3><p className="gv-art-byline">{a.author_name}</p>{a.summary&&<p lang={a.language}>{a.summary}</p>}<a className="gv-art-read" href={url(a.slug,a.language)}>{sr?"Pročitaj tekst":"Read article"} →</a></article>)}</div>{data.truncated&&<p>{sr?"Prikazan je deo dostupnih tekstova.":"Showing a selection of available articles."}</p>}</section>;
}
export function ArtReader({language,slug,requestedLanguage}){
 const sr=language==="sr";const {data,retry}=useArticles("slug="+encodeURIComponent(slug));
 const rows=useMemo(()=>data?.enabled?data.articles.filter(a=>a.slug===slug):[],[data,slug]);
 const article=requestedLanguage?rows.find(a=>a.language===requestedLanguage):rows.find(a=>a.language===language)||rows.find(a=>a.kind==="original")||rows[0];
 useArticleSeo(article,rows,"https://www.playniceshop.me",slug+":"+requestedLanguage);
 return <section className="global-voices gv-art-reader"><a className="gv-back" href="/global-voices">← {sr?"Nazad na Global Voices":"Back to Global Voices"}</a>
 {!data?<p role="status">{sr?"Učitavanje teksta…":"Loading article…"}</p>:data.error?<div role="status"><p>{sr?"Tekst trenutno nije dostupan.":"Article temporarily unavailable."}</p><button type="button" onClick={retry}>{sr?"Pokušaj ponovo":"Try again"}</button></div>:!article?<h1>{sr?"Tekst nije dostupan.":"Article unavailable."}</h1>:<>
 <header className="gv-art-header"><p className="gv-eyebrow">PLAYNICE · SHARE YOUR ART</p><h1 lang={article.language}>{article.title}</h1><p className="gv-art-byline"><a href={"/global-voices/"+article.creator_id}>{article.author_name}</a></p><p>{languageName(article.language,sr)} · {article.kind==="original"?"Original":sr?"Prevod":"Translation"}</p>{article.kind==="translation"&&<p>{sr?"Izvorni jezik":"Original language"}: {languageName(article.source_language,sr)} · {sr?"Prevod":"Translation"}: {article.translator_credit}</p>}
 {rows.length>1&&<nav aria-label={sr?"Jezik članka":"Article language"} className="gv-art-languages">{rows.map(a=><a key={a.language} href={url(slug,a.language)} lang={a.language} aria-current={article.language===a.language?"page":undefined}>{languageName(a.language,sr)}</a>)}</nav>}</header>
 <article className="gv-art-text" lang={article.language}>{article.summary&&<p className="gv-art-deck">{article.summary}</p>}{article.body_text.split(/\n\s*\n/).filter(p=>p.trim()).map((p,i)=><p key={i}>{p}</p>)}</article><footer className="gv-art-footer"><span className="gv-eyebrow">SHARE YOUR ART</span><p className="gv-signature" lang="en">Born in Montenegro. Built for the world.</p><a href={"/global-voices/"+article.creator_id}>{sr?"O autoru":"About the author"} →</a></footer></>}</section>;
}

