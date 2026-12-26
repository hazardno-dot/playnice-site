import React,{useState,useRef} from "react";
import {TrackedConnection,useVoicesAnalytics,trackVoicesOutbound} from "./voicesAnalytics";
import {useFragranceConnections} from "./FragranceConnections";
import "./ProductVoices.css";

const platformNames={youtube:"YouTube",instagram:"Instagram",tiktok:"TikTok",website:"Web",other:"Original source"};
const types={en:{review:"Review",mention:"Mention",comparison:"Comparison",interview:"Interview",article:"Article"},sr:{review:"Recenzija",mention:"Pominjanje",comparison:"Poređenje",interview:"Intervju",article:"Članak"}};
const demoRows=[
 {id:"qa-1",creatorName:"Demo Creator A",platform:"youtube",contentType:"review",language:"en",placementType:"editorial",title:"Sample fragrance review — Il Padrino"},
 {id:"qa-2",creatorName:"Demo Creator B",platform:"instagram",contentType:"mention",language:"en",placementType:"reciprocal",title:"Sample fragrance impression"},
 {id:"qa-3",creatorName:"Demo Creator C",platform:"youtube",contentType:"comparison",language:"en",placementType:"editorial",title:"Sample fragrance comparison"},
 {id:"qa-4",creatorName:"Demo Creator D",platform:"website",contentType:"article",language:"sr",placementType:"editorial",title:"Sample editorial article"}
];
export default function ProductVoices({productSlug,language="en"}){
 const lang=language==="sr"?"sr":"en";
 const sr=lang==="sr";
 const requestDemo=productSlug==="sospiro-il-padrino"&&typeof window!=="undefined"&&new URLSearchParams(window.location.search).get("gvDemo")==="1";
 const {rows:liveRows,state,truncated,previewDemo}=useFragranceConnections("pdp",productSlug,requestDemo);
 const demo=previewDemo===true;
 const rows=demo?demoRows:liveRows;
 const [expanded,setExpanded]=useState(false);
 const seenImpressions=useRef(new Set());
 const analyticsEnabled=useVoicesAnalytics(state==="ready"&&rows.length>0&&!demo);
 if(state!=="ready"||!rows.length)return null;
 return <section className="pn-product-voices" aria-label={sr?"Global Voices — originalni sadržaj":"Global Voices — original content"}>
  {demo&&<p className="pn-pv-demo-banner" role="status">PREVIEW DEMO · {sr?"Izmišljeni sadržaj za vizuelni QA. Linkovi nisu aktivni.":"Fictional content for visual QA. Links are disabled."}</p>}
  <header><span className="pn-pv-kicker">PLAYNICE · GLOBAL VOICES</span><h2>{sr?"Pogled iz drugog ugla.":"A different perspective."}</h2><p>{sr?"Istraži originalni sadržaj kreatora o ovom parfemu.":"Explore original creator content about this fragrance."}</p></header>
  <ul>{rows.slice(0,expanded?rows.length:3).map(row=><TrackedConnection key={row.id} connectionId={row.id} placement="pdp" enabled={analyticsEnabled} seen={seenImpressions}>
   <div className="pn-pv-copy">{demo?<span className="pn-pv-creator pn-pv-demo-link">{row.creatorName}</span>:<a className="pn-pv-creator" href={"/global-voices/"+row.creatorId}>{row.creatorName}</a>}<span>{platformNames[row.platform]} · {types[lang][row.contentType]}{row.language?" · "+row.language.toUpperCase():""}</span>
   {demo?<span className="pn-pv-source pn-pv-demo-link">{row.title} ↗</span>:<a className="pn-pv-source" href={row.url} onClick={event=>trackVoicesOutbound(event,row.id,"pdp",analyticsEnabled)} onAuxClick={event=>trackVoicesOutbound(event,row.id,"pdp",analyticsEnabled)} target="_blank" rel={row.placementType==="reciprocal"?"sponsored nofollow noopener noreferrer":"noopener noreferrer"}>{row.title} <span aria-hidden="true">↗</span></a>}
   {row.placementType==="reciprocal"&&<small className="pn-pv-disclosure">{sr?"Link je deo dogovorene uzajamne promocije.":"Link is part of an agreed reciprocal promotion."}</small>}</div>
  </TrackedConnection>)}</ul>
  {rows.length>3&&<button type="button" className="pn-pv-more" aria-expanded={expanded} onClick={()=>setExpanded(v=>!v)}>{expanded?(sr?"Prikaži manje":"Show less"):(sr?"Prikaži sve":"Show all")}</button>}
  {truncated&&!demo&&<p className="pn-pv-note">{sr?"Dodatni sadržaj može biti dostupan.":"Additional content may be available."}</p>}
 </section>;
}
