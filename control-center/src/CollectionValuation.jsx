import React, { useEffect, useMemo, useRef, useState } from "react";
import "./collection-valuation.css";

const eur = n => n.toLocaleString("en-IE",{style:"currency",currency:"EUR"});
const num = n => n.toLocaleString("en-IE",{maximumFractionDigits:2});

export default function CollectionValuation({stockWatch}) {
  const [expanded,setExpanded]=useState(false),[query,setQuery]=useState(""),[category,setCategory]=useState("All"),[sort,setSort]=useState("value");
  const [valueVisible,setValueVisible]=useState(false);
  const dialogRef=useRef(null);
  const triggerRef=useRef(null);
  useEffect(()=>{const dialog=dialogRef.current;if(!dialog)return;if(expanded&&!dialog.open)dialog.showModal();else if(!expanded&&dialog.open)dialog.close();},[expanded]);
  const data=stockWatch.valuation;
  const ready=stockWatch.status==="ready"&&data?.complete;
  const rows=useMemo(()=>{
    const q=query.trim().toLowerCase();
    return (data?.rows||[]).filter(r=>(category==="All"||r.category===category)&&(!q||r.name.toLowerCase().includes(q)))
      .sort((a,b)=>(sort==="name"?a.name.localeCompare(b.name):b[sort]-a[sort])||a.name.localeCompare(b.name));
  },[data,query,category,sort]);
  return <section className="collection-valuation" aria-label="Collection retail valuation">
    <div className="collection-valuation-toggle">
      <div className="collection-valuation-main"><span className="eyebrow">INVENTORY / COLLECTION VALUATION</span><h2>Collection Retail Value</h2>
        {ready?<button type="button" className="collection-privacy-toggle" aria-label={valueVisible?"Hide collection retail value":"Reveal collection retail value"} aria-pressed={valueVisible} onClick={()=>setValueVisible(v=>!v)}>
          <strong className="collection-value">{valueVisible?eur(data.value):<span className="collection-private-placeholder" aria-hidden="true">€••,•••.••</span>}</strong>
          <svg className="collection-privacy-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>{valueVisible&&<path d="m3 3 18 18"/>}</svg>
        </button>:<strong className="collection-value">{stockWatch.status==="loading"?"…":"—"}</strong>}
        <small>Based on current 5 ml retail prices · <button type="button" className="collection-details-trigger" ref={triggerRef} aria-haspopup="dialog" aria-expanded={expanded} aria-controls="collection-valuation-details" onClick={()=>setExpanded(true)}>View details →</button></small></div>
      {ready&&<div className="collection-metrics"><div><span>FRAGRANCES</span><strong>{data.rows.length}</strong></div><div><span>REMAINING</span><strong>{num(data.ml)} ml</strong></div><div><span>AVG. 5 ML</span><strong>{data.avg5===null?"—":eur(data.avg5)}</strong></div></div>}
    </div>
    {ready&&<><div className="collection-value-bar" aria-hidden="true">{data.categories.map(c=><span key={c.category} data-category={c.category} style={{flex:c.value||0}}/>)}</div>
      <div className="collection-category-legend">{data.categories.map(c=><span key={c.category}>{c.category} · {data.value?num(c.value/data.value*100):0}%</span>)}</div></>}
    {!ready&&stockWatch.status!=="loading"&&<p className="collection-note">Valuation unavailable or incomplete. {data?.issues?.length?data.issues.length+" catalog records require review.":""}</p>}
    <dialog ref={dialogRef} id="collection-valuation-details" className="collection-details" aria-labelledby="collection-dialog-title" onClose={()=>{setExpanded(false);triggerRef.current?.focus();}} onClick={e=>{if(e.target===e.currentTarget)e.currentTarget.close();}}><div className="collection-dialog-inner"><header className="collection-dialog-header"><div><span className="eyebrow">INVENTORY / FINANCIAL INTELLIGENCE</span><h2 id="collection-dialog-title">Collection Valuation</h2>{expanded&&ready&&<strong className="collection-value">{eur(data.value)}</strong>}</div><button type="button" className="secondary-btn collection-close" onClick={()=>dialogRef.current?.close()} autoFocus aria-label="Close collection valuation">✕ Close</button></header><div className="collection-dialog-body">
      {expanded&&(ready?<><div className="collection-detail-summary"><div>Complete 5 ml decants <strong>{num(data.units)}</strong></div><div>Complete-decant revenue <strong>{eur(data.wholeValue)}</strong></div><div>Proportional remainder value <strong>{eur(data.value-data.wholeValue)}</strong></div></div>
      <div className="collection-category-legend">{data.categories.map(c=><span key={c.category}>{c.category}: {eur(c.value)} · {num(c.ml)} ml · {c.count} fragrances</span>)}</div>
      <div className="collection-filters"><input aria-label="Search fragrances" placeholder="Search fragrances…" value={query} onChange={e=>setQuery(e.target.value)}/><select aria-label="Category" value={category} onChange={e=>setCategory(e.target.value)}><option>All</option>{data.categories.map(c=><option key={c.category}>{c.category}</option>)}</select><select aria-label="Sort by" value={sort} onChange={e=>setSort(e.target.value)}><option value="value">Highest value</option><option value="ml">Most remaining</option><option value="price5">Highest 5 ml price</option><option value="name">Name A–Z</option></select></div>
      <div className="collection-filter-total"><span>{rows.length} fragrances · {num(rows.reduce((sum,r)=>sum+r.ml,0))} ml</span><strong>{eur(rows.reduce((sum,r)=>sum+r.value,0))}</strong><button className="secondary-btn" type="button" onClick={()=>{const cell=v=>'"'+String(v).replace(/"/g,'""')+'"';const content=[["Fragrance","Category","Remaining ml","5 ml price EUR","Retail value EUR"],...rows.map(r=>[r.name,r.category,r.ml,r.price5,r.value.toFixed(2)])].map(row=>row.map(cell).join(",")).join("\r\n");const url=URL.createObjectURL(new Blob(["\uFEFF",content],{type:"text/csv;charset=utf-8"}));const link=document.createElement("a");link.href=url;link.download="playnice-collection-valuation.csv";link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}}>Export CSV</button></div>
      <div className="collection-table-wrap"><table><thead><tr><th>Fragrance</th><th>Remaining</th><th>5 ml price</th><th>Retail value</th></tr></thead><tbody>{rows.map(r=><tr key={r.slug}><td><strong>{r.name}</strong><small>{r.category}</small></td><td>{num(r.ml)} ml</td><td>{eur(r.price5)}</td><td>{eur(r.value)}</td></tr>)}</tbody></table>{!rows.length&&<p className="collection-note">No matching fragrances.</p>}</div>
      <p className="collection-note">{rows.length} of {data.rows.length} fragrances · {data.excluded} non-catalog inventory records excluded. Gross potential revenue, not profit. Remainders valued proportionally. Catalog base prices, before promotions and costs.</p></>:<p className="collection-note">{stockWatch.status==="loading"?"Loading inventory…":data?.issues?.length?"Review: "+data.issues.join(", "):"Inventory unavailable."}</p>)}
    </div></div></dialog>
  </section>;
}
