import React, { useMemo, useState } from "react";
import "./collection-valuation.css";

const eur = n => n.toLocaleString("en-IE",{style:"currency",currency:"EUR"});
const num = n => n.toLocaleString("en-IE",{maximumFractionDigits:2});

export default function CollectionValuation({stockWatch}) {
  const [expanded,setExpanded]=useState(false),[query,setQuery]=useState(""),[category,setCategory]=useState("All"),[sort,setSort]=useState("value");
  const data=stockWatch.valuation;
  const ready=stockWatch.status==="ready"&&data?.complete;
  const rows=useMemo(()=>{
    const q=query.trim().toLowerCase();
    return (data?.rows||[]).filter(r=>(category==="All"||r.category===category)&&(!q||r.name.toLowerCase().includes(q)))
      .sort((a,b)=>(sort==="name"?a.name.localeCompare(b.name):b[sort]-a[sort])||a.name.localeCompare(b.name));
  },[data,query,category,sort]);
  return <section className="collection-valuation" aria-label="Collection retail valuation">
    <button type="button" className="collection-valuation-toggle" aria-expanded={expanded} aria-controls="collection-valuation-details" onClick={()=>setExpanded(v=>!v)}>
      <div><span className="eyebrow">INVENTORY / COLLECTION VALUATION</span><h2>Collection Retail Value</h2>
        <strong className="collection-value">{ready?eur(data.value):stockWatch.status==="loading"?"…":"—"}</strong>
        <small>Based on current 5 ml retail prices · {expanded?"Hide details":"View details →"}</small></div>
      {ready&&<div className="collection-metrics"><div><span>FRAGRANCES</span><strong>{data.rows.length}</strong></div><div><span>REMAINING</span><strong>{num(data.ml)} ml</strong></div><div><span>AVG. 5 ML</span><strong>{data.avg5===null?"—":eur(data.avg5)}</strong></div></div>}
    </button>
    {ready&&<><div className="collection-value-bar" aria-hidden="true">{data.categories.map(c=><span key={c.category} data-category={c.category} style={{flex:c.value||0}}/>)}</div>
      <div className="collection-category-legend">{data.categories.map(c=><span key={c.category}>{c.category} · {data.value?num(c.value/data.value*100):0}%</span>)}</div></>}
    {!ready&&stockWatch.status!=="loading"&&<p className="collection-note">Valuation unavailable or incomplete. {data?.issues?.length?data.issues.length+" catalog records require review.":""}</p>}
    {expanded&&<div id="collection-valuation-details" className="collection-details">
      {ready?<><div className="collection-detail-summary"><div>Complete 5 ml decants <strong>{num(data.units)}</strong></div><div>Complete-decant revenue <strong>{eur(data.wholeValue)}</strong></div><div>Proportional remainder value <strong>{eur(data.value-data.wholeValue)}</strong></div></div>
      <div className="collection-category-legend">{data.categories.map(c=><span key={c.category}>{c.category}: {eur(c.value)} · {num(c.ml)} ml · {c.count} fragrances</span>)}</div>
      <div className="collection-filters"><input aria-label="Search fragrances" placeholder="Search fragrances…" value={query} onChange={e=>setQuery(e.target.value)}/><select aria-label="Category" value={category} onChange={e=>setCategory(e.target.value)}><option>All</option>{data.categories.map(c=><option key={c.category}>{c.category}</option>)}</select><select aria-label="Sort by" value={sort} onChange={e=>setSort(e.target.value)}><option value="value">Highest value</option><option value="ml">Most remaining</option><option value="price5">Highest 5 ml price</option><option value="name">Name A–Z</option></select></div>
      <div className="collection-table-wrap"><table><thead><tr><th>Fragrance</th><th>Category</th><th>Remaining</th><th>5 ml price</th><th>Retail value</th></tr></thead><tbody>{rows.map(r=><tr key={r.slug}><td>{r.name}</td><td>{r.category}</td><td>{num(r.ml)} ml</td><td>{eur(r.price5)}</td><td>{eur(r.value)}</td></tr>)}</tbody></table>{!rows.length&&<p className="collection-note">No matching fragrances.</p>}</div>
      <p className="collection-note">{rows.length} of {data.rows.length} fragrances · {data.excluded} non-catalog inventory records excluded. Gross potential revenue, not profit. Remainders valued proportionally. Catalog base prices, before promotions and costs.</p></>:<p className="collection-note">{stockWatch.status==="loading"?"Loading inventory…":data?.issues?.length?"Review: "+data.issues.join(", "):"Inventory unavailable."}</p>}
    </div>}
  </section>;
}
