import React,{useEffect,useMemo,useState} from "react";
import {supabase} from "./supabase";
import {products} from "@shop/data/products/index.js";
const catalog=new Map(products.map(p=>[p.slug,p.name]));
const number=new Intl.NumberFormat("en-GB");
const ctr=(clicks,impressions)=>impressions?(100*clicks/impressions).toFixed(2)+"%":"—";
const dateString=d=>new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Podgorica",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(d).filter(p=>["year","month","day"].includes(p.type)).reduce((a,p)=>({...a,[p.type]:p.value}),{});
function range(days){
 const {year,month,day}=dateString(new Date());
 const end=year+"-"+month+"-"+day;
 const start=new Date(end+"T12:00:00Z");start.setUTCDate(start.getUTCDate()-days+1);
 return {from:start.toISOString().slice(0,10),to:end};
}
const sum=rows=>rows.reduce((a,r)=>({impressions:a.impressions+r.impressions,clicks:a.clicks+r.clicks}),{impressions:0,clicks:0});
function aggregate(rows,key,name){
 const map=new Map();
 for(const row of rows){
  const id=key(row);
  const item=map.get(id)||{id,name:name(row),impressions:0,clicks:0};
  item.impressions+=row.impressions;item.clicks+=row.clicks;map.set(id,item);
 }
 return [...map.values()].sort((a,b)=>b.clicks-a.clicks||b.impressions-a.impressions||a.name.localeCompare(b.name));
}
function MetricTable({title,rows,firstLabel}){
 return <section><h3>{title}</h3><div className="cc-gv-voting-table cc-gv-performance-table"><table><thead><tr><th>{firstLabel}</th><th>Impressions</th><th>Clicks</th><th>CTR</th></tr></thead><tbody>{rows.map(row=><tr key={row.id}><td>{row.name}</td><td>{number.format(row.impressions)}</td><td>{number.format(row.clicks)}</td><td>{ctr(row.clicks,row.impressions)}</td></tr>)}</tbody></table></div></section>;
}
export default function CreatorPerformanceDashboard({creators=[]}){
 const [period,setPeriod]=useState("30");
 const [dates,setDates]=useState(()=>range(30));
 const [creator,setCreator]=useState("all");
 const [placement,setPlacement]=useState("all");
 const [revision,setRevision]=useState(0);
 const [snapshot,setSnapshot]=useState(null);
 const [error,setError]=useState("");
 const [loading,setLoading]=useState(true);
 const [page,setPage]=useState(0);
 const key=dates.from+":"+dates.to+":"+revision;
 useEffect(()=>{
  let active=true;
  setLoading(true);setError("");setSnapshot(null);
  (async()=>{try{
   const {data,error}=await supabase.rpc("gv_admin_connection_analytics",{p_from:dates.from,p_to:dates.to});
   if(error)throw error;
   if(!Array.isArray(data?.rows)||data.from!==dates.from||data.to!==dates.to)throw Error("Invalid analytics response.");
   const rows=data.rows.map(r=>({...r,impressions:Number(r.impressions),clicks:Number(r.clicks)}));
   if(rows.some(r=>!r.connection_id||!r.creator_id||!["portrait","pdp"].includes(r.placement)||!Number.isSafeInteger(r.impressions)||r.impressions<0||!Number.isSafeInteger(r.clicks)||r.clicks<0))throw Error("Invalid analytics counters.");
   if(active)setSnapshot({key,rows});
  }catch(e){if(active)setError(e.message||"Performance analytics unavailable.");}finally{if(active)setLoading(false);}})();
  return()=>{active=false;};
 },[dates.from,dates.to,revision,key]);
 const rows=useMemo(()=>(snapshot?.key===key?snapshot.rows:[]).filter(r=>(creator==="all"||r.creator_id===creator)&&(placement==="all"||r.placement===placement)),[snapshot,key,creator,placement]);
 const options=useMemo(()=>{const map=new Map(creators.map(c=>[c.id,c.name]));(snapshot?.rows||[]).forEach(r=>map.set(r.creator_id,r.creator_name));return [...map].sort((a,b)=>a[1].localeCompare(b[1]));},[creators,snapshot]);
 const totals=sum(rows);
 const byCreator=aggregate(rows,r=>r.creator_id,r=>r.creator_name);
 const byProduct=aggregate(rows,r=>r.product_slug,r=>catalog.get(r.product_slug)||r.product_slug);
 const byPlacement=["pdp","portrait"].filter(p=>placement==="all"||placement===p).map(p=>({id:p,name:p==="pdp"?"Product detail page":"Creator portrait",...sum(rows.filter(r=>r.placement===p))}));
 const details=[...rows].sort((a,b)=>b.clicks-a.clicks||b.impressions-a.impressions||a.connection_id.localeCompare(b.connection_id)||a.placement.localeCompare(b.placement));
 const pageSize=25;
 const refresh=()=>{setDates(range(Number(period)));setPage(0);setRevision(n=>n+1);};
 const ready=!loading&&!error&&snapshot?.key===key;
 return <article className="cc-gv-detail cc-gv-performance">
  <div className="cc-gv-voting-heading"><div><small>GLOBAL VOICES · PERFORMANCE</small><h2>Creator Performance</h2></div><button type="button" onClick={refresh}>Refresh</button></div>
  <p>Qualified review impressions and outbound link activations. Counts are not unique visitors or confirmed views on external platforms.</p>
  <div className="cc-gv-performance-filters"><label>Period<select value={period} onChange={e=>{setPeriod(e.target.value);setDates(range(Number(e.target.value)));setPage(0);}}>{[7,30,90,365].map(n=><option key={n} value={n}>Last {n} days</option>)}</select></label><label>Creator<select value={creator} onChange={e=>{setCreator(e.target.value);setPage(0);}}><option value="all">All creators</option>{options.map(([id,name])=><option key={id} value={id}>{name}</option>)}</select></label><label>Placement<select value={placement} onChange={e=>{setPlacement(e.target.value);setPage(0);}}><option value="all">All placements</option><option value="pdp">Product detail page</option><option value="portrait">Creator portrait</option></select></label></div>
  <p className="cc-gv-performance-period">{dates.from} — {dates.to} · Europe/Podgorica · includes today (partial day)</p>
  {error?<p role="alert">{error}</p>:!ready?<p role="status">Loading performance analytics…</p>:<>
   <div className="cc-gv-kpis">{[["Impressions",number.format(totals.impressions)],["Outbound clicks",number.format(totals.clicks)],["CTR",ctr(totals.clicks,totals.impressions)],["Connections with events",new Set(rows.map(r=>r.connection_id)).size]].map(([k,v])=><div key={k}><small>{k}</small><strong>{v}</strong></div>)}</div>
   {!rows.length?<p role="status">No recorded events for these filters. This does not indicate a tracking error or confirm that collection is enabled.</p>:<>
    <MetricTable title="Performance by placement" rows={byPlacement} firstLabel="Placement"/>
    <MetricTable title="Performance by creator" rows={byCreator} firstLabel="Creator"/>
    <MetricTable title="Performance by fragrance" rows={byProduct} firstLabel="Fragrance"/>
    <h3>Original content breakdown</h3><div className="cc-gv-voting-table cc-gv-performance-details"><table><thead><tr><th>Creator / fragrance / content</th><th>Placement</th><th>Current status</th><th>Impressions</th><th>Clicks</th><th>CTR</th></tr></thead><tbody>{details.slice(page*pageSize,(page+1)*pageSize).map(r=><tr key={r.connection_id+":"+r.placement}><td><strong>{r.creator_name}</strong><small>{catalog.get(r.product_slug)||r.product_slug}</small><small>{r.title}</small></td><td>{r.placement==="pdp"?"PDP":"Portrait"}</td><td>{r.status}</td><td>{number.format(r.impressions)}</td><td>{number.format(r.clicks)}</td><td>{ctr(r.clicks,r.impressions)}</td></tr>)}</tbody></table></div>
    {details.length>pageSize&&<div className="cc-gv-suggestion-pagination"><button disabled={page===0} type="button" onClick={()=>setPage(n=>n-1)}>Previous</button><span>Page {page+1} of {Math.ceil(details.length/pageSize)}</span><button disabled={(page+1)*pageSize>=details.length} type="button" onClick={()=>setPage(n=>n+1)}>Next</button></div>}
   </>}
   <p className="cc-gv-performance-period">CTR = clicks / qualified impressions. Clicks before the visibility threshold and repeat clicks may produce CTR above 100%; no impressions means CTR is undefined. Historical counts include withdrawn content; names and status reflect current records.</p>
  </>}
 </article>;
}
