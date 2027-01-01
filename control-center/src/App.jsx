import React, { useEffect, useMemo, useState } from "react";
import { products } from "@shop/data/products/index.js";
import { productCopy } from "@shop/data/products/productCopy.js";
import { productWearContext } from "@shop/data/products/productWearContext.js";
import { productDoNotWearContext } from "@shop/data/products/productDoNotWearContext.js";
import { productWhatToWearContext } from "@shop/data/products/productWhatToWearContext.js";
import discoveryProfiles from "@shop/data/products/discoveryProfiles.js";
import { journalArticles } from "@shop/data/journal/index.js";
import { BASE_HERO_SLIDES } from "@shop/data/heroSlides.generated.js";
import { supabase } from "./supabase";
import { OPEN_PRODUCT_EVENT } from "./productNavigation.mjs";
import TechnicalDiagnostics from "./TechnicalDiagnostics";
import { createRefreshQueue } from "./refreshQueue.mjs";
import { restoreActiveModule, rememberActiveModule } from "./activeModulePersistence.mjs";
import CollectionValuation from "./CollectionValuation";
import OverviewNewOrders from "./OverviewNewOrders";
import GlobalVoicesManager from "./GlobalVoicesManager";
import SeasonalCtaManager from "./SeasonalCtaManager";
import { buildCollectionValuation } from "../lib/collection-valuation.mjs";
import "./audit.css";
import "./editor.css";

const SHOP_ORIGIN = "https://www.playniceshop.me";
const NAV = [
  { section: "", items: [{ name: "Overview", icon: "O" }] },
  { section: "MANAGE", items: [{ name: "Products", icon: "P" }, { name: "Hero", icon: "H" }, { name: "Announcement", icon: "A" }, { name: "Sticky CTA", icon: "C" }, { name: "Journal", icon: "J" }, { name: "Notes", icon: "N" }, { name: "Exhibition", icon: "E" }, { name: "Global Voices", icon: "G" }] },
  { section: "OPERATIONS", items: [{ name: "Orders", icon: "O" }] },
  { section: "SOCIAL", items: [{ name: "Social", icon: "S" }, { name: "Inbox", icon: "I" }] },
  { section: "INTELLIGENCE", items: [{ name: "Commerce", icon: "C" }, { name: "Inventory", icon: "I" }, { name: "Conversion", icon: "V" }] },
  { section: "COMMUNITY", items: [{ name: "Scent Requests", icon: "R" }, { name: "Journal Feedback", icon: "F" }] },
  { section: "SYSTEM", items: [{ name: "Site Health", icon: "S" }, { name: "Workflow", icon: "W" }, { name: "Technical Diagnostics", icon: "D" }] }
];
const PRIMARY_NAV = [
  { name: "Overview", modules: ["Overview"] },
  { name: "Manage", modules: ["Products", "Hero", "Announcement", "Sticky CTA", "Journal", "Notes", "Exhibition", "Global Voices"] },
  { name: "Operations", modules: ["Orders"] },
  { name: "Social", modules: ["Social", "Inbox"] },
  { name: "Intelligence", modules: ["Commerce", "Inventory", "Conversion"] },
  { name: "Community", modules: ["Scent Requests", "Journal Feedback"] },
  { name: "System", modules: ["Site Health", "Workflow", "Technical Diagnostics"] }
];
const MODULE_META = {
  Overview: { eyebrow: "PLAYNICE / INTERNAL", description: "Operational cockpit for catalog integrity, managed content and workflow state." },
  Products: { eyebrow: "MANAGE / CATALOG", description: "Product data, copy, pricing, discovery intelligence and controlled drafts." },
  Hero: { eyebrow: "MANAGE / EXPERIENCE", description: "Hero contract, media, actions and approved Controlled Apply workflow." },
  Announcement: { eyebrow: "MANAGE / PROMO", description: "Editorial announcement copy and storefront promo configuration." },
  "Sticky CTA": { eyebrow: "MANAGE / CAMPAIGNS", description: "Manage scheduled promotional campaigns and controlled Storefront rotation." },
  Journal: { eyebrow: "MANAGE / EDITORIAL", description: "Bilingual editorial library, CTA contracts and controlled article drafts." },
  Notes: { eyebrow: "MANAGE / NOTE MAP", description: "Canonical note library, labels, assets and usage across the catalog." },
  Exhibition: { eyebrow: "MANAGE / VISUAL ARCHIVE", description: "Curated campaigns, stories, films and retired Hero ideas with canonical preview." },
  "Global Voices": { eyebrow: "MANAGE / GLOBAL COMMUNITY", description: "Independent creator portraits, editorial sources and consent workflow foundation." },
  Orders: { eyebrow: "OPERATIONS / FULFILLMENT", description: "Order intake, packing, shipping, tracking, delivery timeline and COD settlement." },
  Social: { eyebrow: "SOCIAL / PUBLISHER", description: "Create, review and manually publish Instagram and Facebook content from live PlayNice sources." },
  Inbox: { eyebrow: "SOCIAL / INBOX", description: "Facebook intake, prepared replies and explicit approval before every send." },
  Commerce: { eyebrow: "INTELLIGENCE / COMMERCE", description: "Revenue, orders, fragrance volume, customers and sales composition." },
  Conversion: { eyebrow: "INTELLIGENCE / CONVERSION", description: "Verified order outcomes and product demand. Visitor funnel requires a GA4 connection." },
  Inventory: { eyebrow: "INTELLIGENCE / INVENTORY", description: "Measured fragrance stock, consumption, restocks and low-stock watch." },
  "Scent Requests": { eyebrow: "COMMUNITY / DEMAND", description: "Community fragrance demand, request volume and automatic collection matching." },
  "Journal Feedback": { eyebrow: "COMMUNITY / JOURNAL", description: "Reader reactions, article-level feedback and free-text comments from the Journal." },
  "Site Health": { eyebrow: "SYSTEM / PRODUCTION", description: "Live production contracts, runtime delivery, history and incident intelligence." },
  "Technical Diagnostics": { eyebrow: "SYSTEM / DIAGNOSTICS", description: "Opt-in passive runtime measurements and local reports." },
  Workflow: { eyebrow: "SYSTEM / WORKFLOW", description: "Draft state, release queue and recent Control Center activity." }
};
const FILTERS = [["all","All"],["complete","Complete"],["copy","Missing Copy"],["wear","Missing Wear"],["do-not-wear","Missing Do Not Wear"],["what-to-wear","Missing What To Wear"],["discovery","Missing Discovery"],["note-map","Missing Note Map"],["recommendations","Missing Recommendations"]];
const metricKeys = [["category","Category"],["season","Season"],["rating","Rating"],["ratingLabel","Rating label"],["badge","Badge"]];
const titleCase = (value) => String(value || "").replace(/[-_]/g," ").replace(/\b\w/g,(l)=>l.toUpperCase());
const emptyWorkflow = { productDrafts:0, heroDrafts:0, journalDrafts:0, noteDrafts:0, approved:0, ready:0 };

function getCoverage(product){
  const draftPayload=product?.__draftPayload;
  const copy=draftPayload?.copy||productCopy[product.name];
  const wear=draftPayload?.wear||productWearContext[product.name];
  const doNotWear=draftPayload?.doNotWear||productDoNotWearContext[product.name];
  const whatToWear=draftPayload?.whatToWear||productWhatToWearContext[product.name];
  const discovery=draftPayload?.discovery||discoveryProfiles[product.slug];
  const checks=[["Core",Boolean(product)],["Copy",Boolean(copy&&Object.keys(copy).length)],["Wear",Boolean(wear&&Object.keys(wear).length)],["Do not wear",Boolean(doNotWear&&Object.keys(doNotWear).length)],["What to wear",Boolean(whatToWear&&Object.keys(whatToWear).length)],["Discovery",Boolean(discovery&&Object.keys(discovery).length)],["Note map",Boolean(product.noteMap)],["Recommendations",(product.recommendations||[]).length===3]];
  const complete=checks.filter(([,ok])=>ok).length;
  return {copy,wear,doNotWear,whatToWear,discovery,checks,complete,total:checks.length};
}
function matchesCoverageFilter(product,filter){
  const c=getCoverage(product);
  if(filter==="all")return true;
  if(filter==="complete")return c.complete===c.total;
  const labels={copy:"Copy",wear:"Wear","do-not-wear":"Do not wear","what-to-wear":"What to wear",discovery:"Discovery","note-map":"Note map",recommendations:"Recommendations"};
  return c.checks.some(([name,ok])=>name===labels[filter]&&!ok);
}
function makeDraft(product){
  const {copy,wear,doNotWear,whatToWear,discovery}=getCoverage(product);
  return {
    core:{name:product.name||"",shortName:product.shortName||"",category:product.category||"",image:product.image||"",badge:product.badge||"",rating:product.rating??"",ratingLabel:product.ratingLabel||"",season:product.season||"",moods:(product.moods||[]).join(", "),inspiredBy:{name:product.inspiredBy?.name||"",short:product.inspiredBy?.short||""},sizes:{...(product.sizes||{})},discount:product.discount?{size:product.discount.size||"",percent:product.discount.percent??""}:null,noteMap:{top:(product.noteMap?.top||[]).join(", "),heart:(product.noteMap?.heart||[]).join(", "),base:(product.noteMap?.base||[]).join(", ")},recommendations:(product.recommendations||[]).join(", ")},
    copy:JSON.parse(JSON.stringify(copy||{})),wear:JSON.parse(JSON.stringify(wear||{})),doNotWear:JSON.parse(JSON.stringify(doNotWear||{})),whatToWear:JSON.parse(JSON.stringify(whatToWear||{})),discovery:{...(discovery||{})},savedAt:null
  };
}
function makeBlankDraft(){
  const discoveryKeys=Object.keys(discoveryProfiles[products[0]?.slug]||{});
  return {
    core:{name:"",shortName:"",category:"Arabian",image:"/products/",badge:"",rating:"",ratingLabel:"",season:"all",moods:"",inspiredBy:{name:"",short:""},sizes:{},discount:null,noteMap:{top:"",heart:"",base:""},recommendations:""},
    copy:{miniTag:{sr:"",en:""},scentType:{sr:"",en:""},card:{sr:"",en:""},modal:{sr:"",en:""},dominantNotes:{sr:"",en:""},tags:{sr:"",en:""},whyChoose:{sr:"",en:""}},
    wear:{sr:"",en:""},doNotWear:{sr:"",en:""},whatToWear:{sr:"",en:""},discovery:Object.fromEntries(discoveryKeys.map((key)=>[key,0])),savedAt:null
  };
}
// Media staging can persist only core.image and mediaStage before Save Draft.
function editorInitialDraft(product, saved){
  const base=product.__new?makeBlankDraft():makeDraft(product);
  if(!saved)return base;
  const core=saved.core||{};
  return {...base,...saved,
    core:{...base.core,...core,
      sizes:core.sizes??base.core.sizes,
      inspiredBy:{...base.core.inspiredBy,...core.inspiredBy},
      noteMap:{...base.core.noteMap,...core.noteMap}},
    copy:{...base.copy,...saved.copy},
    wear:{...base.wear,...saved.wear},
    doNotWear:{...base.doNotWear,...saved.doNotWear},
    whatToWear:{...base.whatToWear,...saved.whatToWear},
    discovery:{...base.discovery,...saved.discovery}
  };
}
const csvList=(value)=>Array.isArray(value)?value:String(value||"").split(",").map((item)=>item.trim()).filter(Boolean);
function draftProductFromPayload(slug,payload){
  const core=payload?.core||{};
  return {slug,__new:true,__draftPayload:payload,name:core.name||slug,shortName:core.shortName||core.name||slug,category:core.category||"Arabian",image:core.image||"",badge:core.badge||"",rating:core.rating??"",ratingLabel:core.ratingLabel||"",season:core.season||"",moods:csvList(core.moods),inspiredBy:core.inspiredBy||{},sizes:{...(core.sizes||{})},discount:core.discount?{size:core.discount.size||"",percent:core.discount.percent??""}:null,noteMap:{top:csvList(core.noteMap?.top),heart:csvList(core.noteMap?.heart),base:csvList(core.noteMap?.base)},recommendations:csvList(core.recommendations)};
}

function ProductList({items,selectedSlug,onSelect,drafts}){
  if(!items.length)return <div className="empty-filter">No products match this audit filter.</div>;
  return <div className="product-list">{items.map((p)=>{const c=getCoverage(p);return <button key={p.slug} className={`product-row ${selectedSlug===p.slug?"is-active":""}`} onClick={()=>onSelect(p)}>
    <div className="product-thumb-wrap">{p.image&&!p.image.endsWith("/")?<img className="product-thumb" src={`${SHOP_ORIGIN}${p.image}`} alt="" loading="lazy"/>:null}</div>
    <div className="product-row-copy"><strong>{p.shortName||p.name}</strong><span>{p.category} · {Object.keys(p.sizes||{}).join(" / ")}</span></div>
    <div className="row-flags">{drafts[p.slug]?<span className="draft-dot" title="Supabase draft saved"/>:null}<span className={`coverage-dot ${c.complete===c.total?"ok":"warn"}`}/>{p.isNew?<span className="new-pill">NEW</span>:null}</div>
  </button>;})}</div>;
}
function CoveragePanel({coverage}){const ok=coverage.complete===coverage.total;return <section className="coverage-panel"><div><span className="eyebrow">DATA COVERAGE</span><strong>{coverage.complete}/{coverage.total} layers</strong></div><div className={`coverage-status ${ok?"complete":"incomplete"}`}>{ok?"COMPLETE":"CHECK DATA"}</div><div className="coverage-checks">{coverage.checks.map(([l,v])=><span key={l} className={v?"ok":"missing"}>{v?"✓":"!"} {l}</span>)}</div></section>}
function Field({label,value,onChange,type="text",step}){return <label className="edit-field"><span>{label}</span><input type={type} step={step} value={value??""} onChange={(e)=>onChange(e.target.value)}/></label>}
function SelectField({label,value,onChange,options=[]}){return <label className="edit-field"><span>{label}</span><select value={value??""} onChange={(e)=>onChange(e.target.value)}>{options.map((option)=>{const item=typeof option==="string"?{value:option,label:option}:option;return <option key={item.value} value={item.value}>{item.label}</option>})}</select></label>}
function TextField({label,value,onChange}){return <label className="edit-field edit-wide"><span>{label}</span><textarea value={value??""} onChange={(e)=>onChange(e.target.value)}/></label>}
function LangPair({label,value={},onChange,multiline=false,hint=""}){const C=multiline?TextField:Field;return <div className="lang-pair"><C label={`${label} · SR`} value={value?.sr||""} onChange={(v)=>onChange({...value,sr:v})}/><C label={`${label} · EN`} value={value?.en||""} onChange={(v)=>onChange({...value,en:v})}/>{hint?<small className="field-hint">{hint}</small>:null}</div>}

function DraftEditor({product,initial,onCancel,onSave}){
  const [draft,setDraft]=useState(initial);
  const [saving,setSaving]=useState(false);
  const [sizeLabel,setSizeLabel]=useState("");
  const [sizePrice,setSizePrice]=useState("");
  const [sizeError,setSizeError]=useState("");
  const core=draft.core;
  const setCore=(key,val)=>setDraft((d)=>({...d,core:{...d.core,[key]:val}}));
  const setSize=(key,val)=>setDraft((d)=>({...d,core:{...d.core,sizes:{...d.core.sizes,[key]:val}}}));
  const removeSize=(key)=>setDraft((d)=>{const sizes={...d.core.sizes};delete sizes[key];return {...d,core:{...d.core,sizes}}});
  const addSize=()=>{
    const key=sizeLabel.trim();
    const price=String(sizePrice).trim();
    if(!/^\d+(?:\.\d+)?ml$/i.test(key)){setSizeError("Use a size label such as 2ml, 5ml or 10ml.");return;}
    if(price===""||!Number.isFinite(Number(price))||Number(price)<0){setSizeError("Enter a valid price.");return;}
    if(Object.prototype.hasOwnProperty.call(core.sizes||{},key)){setSizeError(`${key} already exists.`);return;}
    setSize(key,price);setSizeLabel("");setSizePrice("");setSizeError("");
  };
  const setNote=(key,val)=>setDraft((d)=>({...d,core:{...d.core,noteMap:{...d.core.noteMap,[key]:val}}}));
  const setInspired=(key,val)=>setDraft((d)=>({...d,core:{...d.core,inspiredBy:{...d.core.inspiredBy,[key]:val}}}));
  const setCopy=(key,val)=>setDraft((d)=>({...d,copy:{...d.copy,[key]:val}}));
  const save=async()=>{setSaving(true);try{await onSave({...draft,savedAt:new Date().toISOString()});}finally{setSaving(false)}};
  return <article className="product-detail edit-mode">
    <div className="editor-head"><div><span className="eyebrow">PRODUCT / DRAFT EDITOR</span><h2>{core.name||product.name}</h2><p className="slug">{product.slug} · slug locked</p></div><div className="editor-actions"><button className="secondary-btn" onClick={onCancel} disabled={saving}>Cancel</button><button className="primary-btn" onClick={save} disabled={saving}>{saving?"Saving…":"Save Draft"}</button></div></div>
    <div className="draft-warning">SUPABASE DRAFT ONLY · nothing here can change the Shop or Production.</div>
    <section className="edit-section"><div className="section-heading"><span>IDENTITY & CLASSIFICATION</span><h3>Core product data</h3></div><div className="edit-grid"><Field label="Name" value={core.name} onChange={(v)=>setCore("name",v)}/><Field label="Short name" value={core.shortName} onChange={(v)=>setCore("shortName",v)}/><SelectField label="Category" value={core.category} onChange={(v)=>setCore("category",v)} options={["Arabian","Designer","Niche"]}/><Field label="Image path" value={core.image} onChange={(v)=>setCore("image",v)}/><Field label="Inspired by · name" value={core.inspiredBy?.name||""} onChange={(v)=>setInspired("name",v)}/><Field label="Inspired by · short" value={core.inspiredBy?.short||""} onChange={(v)=>setInspired("short",v)}/><Field label="Badge · optional" value={core.badge} onChange={(v)=>setCore("badge",v)}/><Field label="Rating" type="number" step="0.1" value={core.rating} onChange={(v)=>setCore("rating",v)}/><Field label="Rating label" value={core.ratingLabel} onChange={(v)=>setCore("ratingLabel",v)}/><SelectField label="Season" value={core.season} onChange={(v)=>setCore("season",v)} options={[{value:"all",label:"All seasons"},{value:"summer",label:"Summer"},{value:"winter",label:"Winter"}]}/><Field label="Moods · comma separated" value={core.moods} onChange={(v)=>setCore("moods",v)}/></div></section>
    <section className="edit-section"><div className="section-heading"><span>COMMERCE</span><h3>Sizes & prices</h3></div><div className="edit-grid compact">{Object.entries(core.sizes||{}).map(([s,p])=><div key={s} className="size-edit-row"><Field label={s} type="number" step="0.5" value={p} onChange={(v)=>setSize(s,v)}/><button type="button" className="secondary-btn" onClick={()=>removeSize(s)}>Remove</button></div>)}</div><div className="size-composer"><label><span>NEW SIZE</span><input value={sizeLabel} onChange={(e)=>setSizeLabel(e.target.value)} placeholder="5ml"/></label><label><span>PRICE €</span><input type="number" step="0.5" min="0" value={sizePrice} onChange={(e)=>setSizePrice(e.target.value)} placeholder="9"/></label><button type="button" className="secondary-btn" onClick={addSize}>+ Add size</button></div>{sizeError?<div className="inline-form-error">{sizeError}</div>:null}<div className="discount-editor"><label className="discount-toggle"><input type="checkbox" checked={Boolean(core.discount)} onChange={(e)=>setCore("discount",e.target.checked?{size:Object.keys(core.sizes||{})[0]||"",percent:10}:null)}/><span>Discount active</span></label>{core.discount?<div className="edit-grid compact"><SelectField label="Discount size" value={core.discount.size||""} onChange={(v)=>setCore("discount",{...core.discount,size:v})} options={[{value:"",label:"Choose size"},...Object.keys(core.sizes||{}).map((size)=>({value:size,label:size}))]}/><Field label="Discount %" type="number" step="1" value={core.discount.percent} onChange={(v)=>setCore("discount",{...core.discount,percent:v})}/><div className="discount-preview"><span>PREVIEW</span><strong>{(()=>{const price=Number(core.sizes?.[core.discount.size]);const percent=Number(core.discount.percent);if(!Number.isFinite(price)||!Number.isFinite(percent)||percent<=0)return "Choose a valid size and %";return `€${price.toFixed(2)} → €${(price*(1-percent/100)).toFixed(2)}`;})()}</strong></div></div>:<small className="field-hint">OFF removes the SALE badge and restores the regular size price everywhere on the storefront.</small>}</div></section>
    <section className="edit-section"><div className="section-heading"><span>FRAGRANCE DNA</span><h3>Notes & recommendations</h3></div><div className="edit-grid"><Field label="Top notes · comma separated" value={core.noteMap.top} onChange={(v)=>setNote("top",v)}/><Field label="Heart notes · comma separated" value={core.noteMap.heart} onChange={(v)=>setNote("heart",v)}/><Field label="Base notes · comma separated" value={core.noteMap.base} onChange={(v)=>setNote("base",v)}/><Field label="Recommendation slugs · 3 comma separated" value={core.recommendations} onChange={(v)=>setCore("recommendations",v)}/></div></section>
    <section className="edit-section"><div className="section-heading"><span>EDITORIAL</span><h3>Product copy</h3></div><div className="edit-stack"><LangPair label="Mini tag" value={draft.copy.miniTag} onChange={(v)=>setCopy("miniTag",v)} hint={'Format: emoji + 2 short traits separated by " / " · e.g. 🌶️ Spicy / Woody'}/><LangPair label="Scent type" value={draft.copy.scentType} onChange={(v)=>setCopy("scentType",v)}/><LangPair label="Card copy" multiline value={draft.copy.card} onChange={(v)=>setCopy("card",v)}/><LangPair label="Modal copy" multiline value={draft.copy.modal} onChange={(v)=>setCopy("modal",v)}/><LangPair label="Dominant notes · comma separated" value={draft.copy.dominantNotes} onChange={(v)=>setCopy("dominantNotes",v)}/><LangPair label="Tags · comma separated" value={draft.copy.tags} onChange={(v)=>setCopy("tags",v)}/><LangPair label="Why choose" multiline value={draft.copy.whyChoose} onChange={(v)=>setCopy("whyChoose",v)}/></div></section>
    <section className="edit-section"><div className="section-heading"><span>WEAR CONTEXT</span><h3>When to wear</h3></div><div className="lang-pair"><TextField label="Wear · SR" value={draft.wear?.sr||""} onChange={(v)=>setDraft((d)=>({...d,wear:{...d.wear,sr:v}}))}/><TextField label="Wear · EN" value={draft.wear?.en||""} onChange={(v)=>setDraft((d)=>({...d,wear:{...d.wear,en:v}}))}/></div></section>
    <section className="edit-section"><div className="section-heading"><span>EDITORIAL CONTEXT</span><h3>When NOT to wear</h3></div><div className="lang-pair"><TextField label="Do not wear · SR" value={draft.doNotWear?.sr||""} onChange={(v)=>setDraft((d)=>({...d,doNotWear:{...d.doNotWear,sr:v}}))}/><TextField label="Do not wear · EN" value={draft.doNotWear?.en||""} onChange={(v)=>setDraft((d)=>({...d,doNotWear:{...d.doNotWear,en:v}}))}/></div></section>
    <section className="edit-section"><div className="section-heading"><span>STYLE CONTEXT</span><h3>What to wear</h3></div><div className="lang-pair"><TextField label="What to wear · SR" value={draft.whatToWear?.sr||""} onChange={(v)=>setDraft((d)=>({...d,whatToWear:{...d.whatToWear,sr:v}}))}/><TextField label="What to wear · EN" value={draft.whatToWear?.en||""} onChange={(v)=>setDraft((d)=>({...d,whatToWear:{...d.whatToWear,en:v}}))}/></div></section>
    <section className="edit-section"><div className="section-heading"><span>DISCOVERY INTELLIGENCE</span><h3>Scent profile</h3></div><div className="discovery-edit-grid">{Object.entries(draft.discovery||{}).map(([k,v])=><Field key={k} label={titleCase(k)} type="number" step="0.1" value={v} onChange={(x)=>setDraft((d)=>({...d,discovery:{...d.discovery,[k]:x}}))}/>)}</div></section>
    <div className="editor-actions bottom"><button className="secondary-btn" onClick={onCancel} disabled={saving}>Cancel</button><button className="primary-btn" onClick={save} disabled={saving}>{saving?"Saving…":"Save Draft"}</button></div>
  </article>;
}

function ProductDetail({product,draft,onEdit}){
  if(!product)return <div className="empty-detail"><h2>Select a fragrance</h2></div>;
  const c=getCoverage(product); const {copy,wear,doNotWear,whatToWear,discovery}=c;
  return <article className="product-detail"><div className="detail-hero"><div><div className="detail-title-row"><span className="eyebrow">PRODUCT / READ ONLY</span>{draft?<span className="draft-badge">DRAFT SAVED</span>:null}</div><h2>{product.name}</h2><p className="slug">{product.slug}</p><button className="edit-btn" onClick={onEdit}>Edit product</button></div>{product.image&&!product.image.endsWith("/")?<img src={`${SHOP_ORIGIN}${product.image}`} alt={product.name}/>:null}</div>
    <CoveragePanel coverage={c}/><div className="detail-grid">{metricKeys.map(([k,l])=><div className="metric" key={k}><span>{l}</span><strong>{product[k]??"—"}</strong></div>)}</div>
    <section className="detail-section"><div className="section-heading"><span>COMMERCE</span><h3>Sizes & prices</h3></div><div className="price-grid">{Object.entries(product.sizes||{}).map(([s,p])=><div className="price-chip" key={s}><span>{s}</span><strong>€{Number(p).toFixed(2).replace(".00","")}</strong></div>)}</div>{product.discount?<div className="discount-live-summary"><span>ACTIVE DISCOUNT</span><strong>{product.discount.size} · -{product.discount.percent}%</strong></div>:null}</section>
    <section className="detail-section"><div className="section-heading"><span>CLASSIFICATION</span><h3>Moods</h3></div><div className="tag-row">{(product.moods||[]).map((m)=><span key={m}>{m}</span>)}</div></section>
    <section className="detail-section"><div className="section-heading"><span>EDITORIAL</span><h3>Product copy</h3></div>{copy?<div className="copy-grid"><div><span>Mini tag</span><p>{copy.miniTag?.sr||"—"}</p><small>{copy.miniTag?.en||"—"}</small></div><div><span>Scent type</span><p>{copy.scentType?.sr||"—"}</p><small>{copy.scentType?.en||"—"}</small></div><div className="copy-wide"><span>Card copy</span><p>{copy.card?.sr||"—"}</p><small>{copy.card?.en||"—"}</small></div></div>:null}</section>
    <section className="detail-section"><div className="section-heading"><span>WEAR CONTEXT</span><h3>When to wear</h3></div>{wear?<div className="bilingual-copy"><p>{wear.sr}</p><small>{wear.en}</small></div>:null}</section>
    <section className="detail-section"><div className="section-heading"><span>EDITORIAL CONTEXT</span><h3>When NOT to wear</h3></div>{doNotWear?<div className="bilingual-copy"><p>{doNotWear.sr}</p><small>{doNotWear.en}</small></div>:null}</section>
    <section className="detail-section"><div className="section-heading"><span>STYLE CONTEXT</span><h3>What to wear</h3></div>{whatToWear?<div className="bilingual-copy"><p>{whatToWear.sr}</p><small>{whatToWear.en}</small></div>:null}</section>
    <section className="detail-section"><div className="section-heading"><span>FRAGRANCE DNA</span><h3>Note map</h3></div><div className="notes-grid">{["top","heart","base"].map((level)=><div key={level}><span className="note-level">{level}</span><div className="tag-row">{(product.noteMap?.[level]||[]).map((n)=><span key={n}>{n}</span>)}</div></div>)}</div></section>
    <section className="detail-section"><div className="section-heading"><span>DISCOVERY INTELLIGENCE</span><h3>Scent profile</h3></div><div className="discovery-grid">{Object.entries(discovery||{}).map(([k,v])=><div className="discovery-metric" key={k}><div><span>{titleCase(k)}</span><strong>{v}</strong></div><div className="meter"><span style={{width:`${Math.max(0,Math.min(10,Number(v)))*10}%`}}/></div></div>)}</div></section>
    <section className="detail-section"><div className="section-heading"><span>RECOMMENDATIONS</span><h3>Linked products</h3></div><ol className="recommendations">{(product.recommendations||[]).map((slug)=><li key={slug}>{products.find((p)=>p.slug===slug)?.name||slug}</li>)}</ol></section>
  </article>;
}

function Overview({audit,workflow,workflowLoading,workflowError,stockWatch,onNavigate}){
  const workflowValue=(value)=>workflowLoading?"…":workflowError?"—":value;
  const layers=[["Copy",audit.layerCounts.Copy],["Wear",audit.layerCounts.Wear],["Do not wear",audit.layerCounts["Do not wear"]],["What to wear",audit.layerCounts["What to wear"]],["Discovery",audit.layerCounts.Discovery],["Note map",audit.layerCounts["Note map"]],["Recommendations",audit.layerCounts.Recommendations]];
  const totalDrafts=workflow.productDrafts+workflow.heroDrafts+workflow.journalDrafts+workflow.noteDrafts;
  return <div className="overview-v2"><div className="overview-grid overview-grid-v2">
    <button type="button" className="overview-card overview-card-link" onClick={()=>onNavigate("Products")}><span>Products</span><strong>{products.length}</strong><small>live catalog records</small></button>
    <button type="button" className="overview-card overview-card-link good" onClick={()=>onNavigate("Products","complete")}><span>Complete products</span><strong>{audit.complete}</strong><small>all product layers aligned</small></button>
    <button type="button" className="overview-card overview-card-link" onClick={()=>onNavigate("Journal")}><span>Journal</span><strong>{journalArticles.length}</strong><small>live editorial articles</small></button>
    <button type="button" className="overview-card overview-card-link" onClick={()=>onNavigate("Hero")}><span>Hero</span><strong>{BASE_HERO_SLIDES.length}</strong><small>live storefront slides</small></button>
    <button type="button" className={`overview-card overview-card-link ${workflowError?"":totalDrafts?"warn":"good"}`} onClick={()=>onNavigate("Workflow")}><span>Active drafts</span><strong>{workflowValue(totalDrafts)}</strong><small>Products · Hero · Journal · Notes</small></button>
    <button type="button" className={`overview-card overview-card-link ${workflowError?"":workflow.approved?"warn":"good"}`} onClick={()=>onNavigate("Workflow")}><span>Approved</span><strong>{workflowValue(workflow.approved)}</strong><small>awaiting controlled next step</small></button>
  </div>
  <section className={`overview-stock-watch ${stockWatch.status==="ready" ? stockWatch.critical ? "overview-stock-critical" : stockWatch.low ? "overview-stock-low" : "overview-stock-clear" : "overview-stock-unavailable"}`} aria-label="Inventory replenishment status">
    <div className="overview-stock-watch-heading">
      <div><span className="eyebrow">INVENTORY / REPLENISHMENT WATCH</span><h2>Stock alerts</h2></div>
      <button type="button" className="overview-stock-link" onClick={()=>onNavigate("Inventory")}>Open Inventory Watch →</button>
    </div>
    {stockWatch.status==="ready" ? <>
      <div className="overview-stock-watch-counts">
        <div><span>LOW STOCK · ≤20 ml</span><strong>{stockWatch.low}</strong></div>
        <div><span>CRITICAL · ≤10 ml</span><strong>{stockWatch.critical}</strong></div>
        <div><span>DEPLETED · 0 ml</span><strong>{stockWatch.depleted}</strong></div>
      </div>
      {stockWatch.alerts.length ?
        <div className="overview-stock-alert-list">
          {stockWatch.alerts.slice(0,4).map((row)=><button type="button" key={row.name} onClick={()=>onNavigate("Inventory")}>
            <span className={row.remaining<=10?"is-critical":"is-low"}>{row.remaining<=10?"CRITICAL":"LOW"}</span>
            <strong>{row.name}</strong><small>{row.remaining.toLocaleString("en-IE",{maximumFractionDigits:1})} ml remaining</small>
          </button>)}
          {stockWatch.alerts.length>4?<small className="overview-stock-more">+{stockWatch.alerts.length-4} more in Inventory Watch</small>:null}
        </div>
        : <p className="overview-stock-note">All clear — no fragrance at or below 20 ml.</p>}
    </> : <p className="overview-stock-note">{stockWatch.status==="loading"?"Checking current inventory…":"Inventory data unavailable — open Inventory Watch to retry."}</p>}
  </section>
  <CollectionValuation stockWatch={stockWatch}/>
  <section className="workflow-overview-panel"><div className="audit-head"><div><span className="eyebrow">CONTROL CENTER WORKFLOW</span><h2>Managed content state</h2></div><div className="audit-status">{workflowLoading?"Syncing…":workflowError?"Workflow data unavailable":`${totalDrafts} active drafts · ${workflow.ready} ready · ${workflow.approved} approved`}</div></div><div className="workflow-module-grid">{[["Products",workflow.productDrafts],["Hero",workflow.heroDrafts],["Journal",workflow.journalDrafts],["Notes",workflow.noteDrafts]].map(([name,count])=><div className={count?"has-work":""} key={name}><span>{name}</span><strong>{workflowValue(count)}</strong><small>{workflowError?"unavailable":count?"workflow active":"clean"}</small></div>)}</div></section>
  <section className="audit-panel"><div className="audit-head"><div><span className="eyebrow">GLOBAL DATA AUDIT</span><h2>Catalog integrity</h2></div><div className="audit-status">{audit.complete}/{products.length} products fully complete</div></div><div className="audit-list">{layers.map(([l,c])=><div className={`audit-row ${c===products.length?"ok":"warn"}`} key={l}><strong>{l}</strong><span>{c}/{products.length} covered · {products.length-c} missing</span></div>)}</div></section></div>;
}

function NewProductDialog({open,onClose,onCreate,products,drafts}){
  const [slug,setSlug]=useState("");
  const [error,setError]=useState("");
  useEffect(()=>{if(open){setSlug("");setError("");}},[open]);
  if(!open)return null;
  const submit=(event)=>{
    event.preventDefault();
    const value=slug.trim();
    if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)){setError("Slug must be lowercase kebab-case.");return;}
    if(products.some((p)=>p.slug===value)||drafts[value]){setError("That slug already exists in live data or drafts.");return;}
    onCreate(value);
  };
  return <div className="cc-modal-backdrop" onMouseDown={(e)=>{if(e.target===e.currentTarget)onClose();}}><form className="cc-modal-card" onSubmit={submit}><span className="eyebrow">PRODUCT / NEW DRAFT</span><h2>Create product draft</h2><p>Choose the permanent product slug first. Nothing is written to Production.</p><label><span>PRODUCT SLUG</span><input autoFocus value={slug} onChange={(e)=>setSlug(e.target.value)} placeholder="brand-fragrance-name"/></label>{error?<div className="inline-form-error">{error}</div>:null}<div className="cc-modal-actions"><button type="button" className="secondary-btn" onClick={onClose}>Cancel</button><button type="submit" className="primary-btn">Create draft</button></div></form></div>;
}

export default function App(){
  const [active,setActive]=useState(()=>restoreActiveModule(()=>window.sessionStorage,NAV,PRIMARY_NAV));
  useEffect(()=>{
    rememberActiveModule(()=>window.sessionStorage,active);
  },[active]);
  useEffect(()=>{const open=()=>{setActive("Site Health");setEditing(false);};window.addEventListener("playnice:site-health-details",open);return()=>window.removeEventListener("playnice:site-health-details",open);},[]);
  const [query,setQuery]=useState("");
  const [coverageFilter,setCoverageFilter]=useState("all");
  const [selected,setSelected]=useState(products[0]||null);
  const [editing,setEditing]=useState(false);
  const [drafts,setDrafts]=useState({});
  const [draftsLoading,setDraftsLoading]=useState(true);
  const [workflow,setWorkflow]=useState(emptyWorkflow);
  const [workflowLoading,setWorkflowLoading]=useState(true);
  const [workflowError,setWorkflowError]=useState("");
  const [newProductOpen,setNewProductOpen]=useState(false);
  const [stockWatch,setStockWatch]=useState({status:"loading",low:0,critical:0,depleted:0,alerts:[]});
  const audit=useMemo(()=>{const cs=products.map(getCoverage),layerCounts={};cs.forEach((c)=>c.checks.forEach(([l,ok])=>{layerCounts[l]=(layerCounts[l]||0)+(ok?1:0)}));return {complete:cs.filter((c)=>c.complete===c.total).length,layerCounts};},[]);
  const catalogProducts=useMemo(()=>{const draftOnly=Object.entries(drafts).filter(([slug])=>!products.some((p)=>p.slug===slug)).map(([slug,payload])=>draftProductFromPayload(slug,payload));return [...products,...draftOnly];},[drafts]);
  const filtered=useMemo(()=>{const q=query.trim().toLowerCase();return catalogProducts.filter((p)=>(!q||[p.name,p.shortName,p.slug,p.category,p.badge].filter(Boolean).some((v)=>String(v).toLowerCase().includes(q)))&&matchesCoverageFilter(p,coverageFilter));},[query,coverageFilter,catalogProducts]);
  const totalWorkflowDrafts=workflow.productDrafts+workflow.heroDrafts+workflow.journalDrafts+workflow.noteDrafts;
  const meta=MODULE_META[active]||MODULE_META.Overview;

  useEffect(()=>{
    if(active!=="Overview")return;
    const controller=new AbortController();
    const queue=createRefreshQueue(async(_keys,alive)=>{
      try{
        const {data,error}=await supabase.auth.getSession();
        if(error||!data?.session?.access_token)throw error||new Error("Admin session required");
        const response=await fetch("/api/orders?view=analytics",{
          headers:{Authorization:"Bearer "+data.session.access_token},cache:"no-store",signal:controller.signal
        });
        if(!response.ok)throw new Error("Inventory unavailable");
        const payload=await response.json();
        const rows=payload.analytics?.inventory?.rows;
        if(!Array.isArray(rows))throw new Error("Inventory rows unavailable");
        const alerts=rows.filter(row=>row?.product_name &&
          Number.isFinite(Number(row.remaining_ml)) &&
          Number(row.remaining_ml)>=0 && Number(row.remaining_ml)<=20)
          .map(row=>({name:String(row.product_name),remaining:Number(row.remaining_ml)}))
          .sort((a,b)=>a.remaining-b.remaining||a.name.localeCompare(b.name));
        if(alive())setStockWatch({
          status:"ready",alerts,valuation:buildCollectionValuation(products,rows),
          low:alerts.filter(row=>row.remaining>10).length,
          critical:alerts.filter(row=>row.remaining<=10).length,
          depleted:alerts.filter(row=>row.remaining===0).length
        });
      }catch{
        if(alive())setStockWatch(current=>({...current,status:"unavailable"}));
      }
    });
    const load=()=>queue.request("inventory");
    load();
    const refresh=window.setInterval(load,60000);
    window.addEventListener("focus",load);
    return()=>{queue.dispose();controller.abort();window.clearInterval(refresh);window.removeEventListener("focus",load);};
  },[active]);

  useEffect(()=>{
    const names=["product_drafts","hero_drafts","journal_drafts","note_drafts"];
    const snapshots=new Map(),errors=new Map();
    const controller=new AbortController();
    const queue=createRefreshQueue(async(keys,alive)=>{
      const results=await Promise.all(keys.map(async(table)=>{
        try{
          let query=supabase.from(table).select(table==="product_drafts"?"product_slug,payload,updated_at,review_status":"review_status");
          if(table==="product_drafts")query=query.order("updated_at",{ascending:false});
          return [table,await query.abortSignal(controller.signal)];
        }catch(error){return [table,{error}];}
      }));
      if(!alive())return;
      for(const [table,result] of results){
        if(result.error){errors.set(table,result.error);continue;}
        errors.delete(table);snapshots.set(table,result.data||[]);
        if(table==="product_drafts"){
          const mapped={};(result.data||[]).forEach(row=>{mapped[row.product_slug]={...(row.payload||{}),savedAt:row.updated_at||row.payload?.savedAt||null};});
          setDrafts(mapped);
        }
      }
      if(keys.includes("product_drafts"))setDraftsLoading(false);
      if(errors.size){setWorkflowError(errors.values().next().value?.message||"Workflow data unavailable");}
      else if(names.every(table=>snapshots.has(table))){
        const groups=names.map(table=>snapshots.get(table)),all=groups.flat();
        setWorkflow({productDrafts:groups[0].length,heroDrafts:groups[1].length,journalDrafts:groups[2].length,noteDrafts:groups[3].length,approved:all.filter(r=>r.review_status==="approved").length,ready:all.filter(r=>r.review_status==="ready").length});
        setWorkflowError("");
      }
      setWorkflowLoading(false);
    });
    const refreshAll=()=>queue.request(...names);
    refreshAll();
    const channel=supabase.channel("shell-draft-summary");
    for(const table of names)channel.on("postgres_changes",{event:"*",schema:"public",table},()=>queue.request(table));
    let connected=false;
    channel.subscribe(status=>{if(status==="SUBSCRIBED"){if(connected)refreshAll();connected=true;}});
    window.addEventListener("focus",refreshAll);
    return()=>{queue.dispose();controller.abort();supabase.removeChannel(channel);window.removeEventListener("focus",refreshAll);};
  },[]);

  useEffect(()=>{
    let secondFrame=0;
    const firstFrame=window.requestAnimationFrame(()=>{
      secondFrame=window.requestAnimationFrame(()=>{
        window.scrollTo({top:0,left:0,behavior:"smooth"});
        const mainStage=document.querySelector(".main-stage");
        if(mainStage && (mainStage.scrollTop||mainStage.scrollLeft)){
          mainStage.scrollTo({top:0,left:0,behavior:"smooth"});
        }
      });
    });
    return()=>{
      window.cancelAnimationFrame(firstFrame);
      if(secondFrame)window.cancelAnimationFrame(secondFrame);
    };
  },[active]);

  useEffect(()=>{
    const handleOpenProduct=(event)=>{
      const slug=String(event.detail?.slug||"").trim();if(!slug)return;
      setActive("Products");setCoverageFilter("all");setQuery(slug);
      const live=products.find((p)=>p.slug===slug);
      if(live){setSelected(live);setEditing(false);return;}
      const savedDraft=drafts[slug];if(!savedDraft)return;
      setSelected(draftProductFromPayload(slug,savedDraft));setEditing(false);
    };
    window.addEventListener(OPEN_PRODUCT_EVENT,handleOpenProduct);return()=>window.removeEventListener(OPEN_PRODUCT_EVENT,handleOpenProduct);
  },[drafts]);

  const choose=(p)=>{setSelected(p);setEditing(false)};
  const createNew=(slug)=>{setNewProductOpen(false);setActive("Products");setCoverageFilter("all");setQuery(slug);setSelected({slug,__new:true,name:"",shortName:"",category:"Arabian",image:"/products/",sizes:{},moods:[],noteMap:{top:[],heart:[],base:[]},recommendations:[]});setEditing(true);};
  const saveDraft=async(draft)=>{
    const {data:{user},error:userError}=await supabase.auth.getUser();if(userError||!user)throw userError||new Error("No authenticated admin session");
    const {data:existing,error:existingError}=await supabase.from("product_drafts").select("payload").eq("product_slug",selected.slug).maybeSingle();
    if(existingError)throw existingError;
    const preservedMediaStage=existing?.payload?.mediaStage||draft?.mediaStage||null;
    const nextDraft=preservedMediaStage?{...draft,mediaStage:preservedMediaStage}:draft;
    const {data,error}=await supabase.from("product_drafts").upsert({product_slug:selected.slug,payload:nextDraft,created_by:user.id},{onConflict:"created_by,product_slug"}).select("product_slug,payload,updated_at").single();
    if(error)throw error;
    const saved={...(data.payload||nextDraft),savedAt:data.updated_at||nextDraft.savedAt};setDrafts((current)=>({...current,[selected.slug]:saved}));
    if(selected.__new)setSelected(draftProductFromPayload(selected.slug,saved));setEditing(false);
    window.requestAnimationFrame(()=>window.scrollTo({top:0,behavior:"smooth"}));
  };

  return <div className="app-shell"><div className="cc-navigation"><div className="cc-primary-row"><div className="brand-block"><div><strong>PlayNice</strong><span>Control Center</span></div></div><nav className="cc-primary-nav">{PRIMARY_NAV.map((group)=><button key={group.name} className={group.modules.includes(active)?"active":""} onClick={()=>{if(group.name==="Overview")setActive("Overview");else if(group.name==="Manage"&&!group.modules.includes(active))setActive("Products");else if(group.name==="Operations"&&!group.modules.includes(active))setActive("Orders");else if(group.name==="Social"&&!group.modules.includes(active))setActive("Social");else if(group.name==="Intelligence"&&!group.modules.includes(active))setActive("Commerce");else if(group.name==="Community"&&!group.modules.includes(active))setActive("Scent Requests");else if(group.name==="System"&&!group.modules.includes(active))setActive("Technical Diagnostics");setEditing(false)}}>{group.name}</button>)}</nav><div className="cc-shell-status"><span className="status-dot"/><span>Shop read only</span></div></div><nav className="cc-secondary-nav">{NAV.flatMap((group)=>group.items).filter((item)=>{const current=PRIMARY_NAV.find((group)=>group.modules.includes(active));return current&&current.name!=="Overview"&&current.modules.includes(item.name)}).map((item)=><button key={item.name} title={item.name} data-hero-manager-nav={item.name==="Hero"?"true":undefined} data-exhibition-manager-nav={item.name==="Exhibition"?"true":undefined} data-social-manager-nav={item.name==="Social"?"true":undefined} data-social-inbox-manager-nav={item.name==="Inbox"?"true":undefined} data-scent-requests-manager-nav={item.name==="Scent Requests"?"true":undefined} data-journal-feedback-manager-nav={item.name==="Journal Feedback"?"true":undefined} className={active===item.name?"active":""} onMouseDown={()=>{if(item.name==="Hero"){setActive("Hero");setEditing(false)}}} onClick={()=>{setActive(item.name);setEditing(false)}}>{item.name}</button>)}</nav></div>
    <main className="main-stage"><header className="topbar"><div className="topbar-copy"><span className="eyebrow">{meta.eyebrow}</span><h1>{active}</h1><p>{meta.description}</p></div><div className="topbar-actions">{active==="Overview"?<OverviewNewOrders onOpen={()=>{setActive("Orders");setEditing(false);}}/>:null}<button type="button" className={`workflow-pill ${workflowError?"unavailable":totalWorkflowDrafts?"active":"clean"}`} onClick={()=>setActive("Workflow")} title={workflowError?"Workflow data unavailable":`Products ${workflow.productDrafts} · Hero ${workflow.heroDrafts} · Journal ${workflow.journalDrafts} · Notes ${workflow.noteDrafts}`}><span>WORKFLOW</span><strong>{workflowLoading?"…":workflowError?"—":totalWorkflowDrafts}</strong></button><div className={`read-only-badge${active==="Global Voices"?" cc-gv-publishing-badge":""}`}>{active==="Global Voices"?"PUBLISHING LOCKED":"NO PUBLISH"}</div></div></header><div id="controlled-apply-slot" className="controlled-apply-slot" data-visible={active==="Overview"||active==="Products"?"true":"false"}/>
    {active==="Overview"?<Overview audit={audit} workflow={workflow} workflowLoading={workflowLoading} workflowError={workflowError} stockWatch={stockWatch} onNavigate={(module,filter)=>{setActive(module);setEditing(false);if(module==="Products"&&filter)setCoverageFilter(filter);}}/>:active==="Products"?<div className="products-layout"><section className="catalog-panel"><div className="catalog-head"><div><span className="eyebrow">CATALOG</span><h2>{products.length} fragrances</h2></div><div className="editor-actions"><button className="secondary-btn" onClick={()=>setNewProductOpen(true)}>+ New product</button><span className="catalog-count">{filtered.length}</span></div></div><div className="search-wrap"><input value={query} onChange={(e)=>setQuery(e.target.value)} placeholder="Search name, slug, category…"/></div><div className="filter-bar">{FILTERS.map(([v,l])=><button key={v} className={`filter-btn ${coverageFilter===v?"active":""}`} onClick={()=>setCoverageFilter(v)}>{l}</button>)}</div><ProductList items={filtered} selectedSlug={selected?.slug} onSelect={choose} drafts={drafts}/></section><section className="detail-panel">{editing?<DraftEditor key={selected.slug} product={selected} initial={editorInitialDraft(selected,drafts[selected.slug])} onCancel={()=>setEditing(false)} onSave={saveDraft}/>:<ProductDetail product={selected} draft={drafts[selected?.slug]} onEdit={()=>setEditing(true)}/>}</section></div>:active==="Global Voices"?<GlobalVoicesManager/>:active==="Sticky CTA"?<SeasonalCtaManager/>:active==="Technical Diagnostics"?null:<section className="placeholder-panel"><span className="eyebrow">MODULE ACTIVE</span><h2>{active}</h2><p>{meta.description}</p></section>}<TechnicalDiagnostics activeModule={active}/></main>
    <NewProductDialog open={newProductOpen} onClose={()=>setNewProductOpen(false)} onCreate={createNew} products={products} drafts={drafts}/>
  </div>;
}
