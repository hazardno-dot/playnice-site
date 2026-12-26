import React,{useState,useRef} from "react";
import {TrackedConnection,useVoicesAnalytics,trackVoicesOutbound} from "./voicesAnalytics";
import {useFragranceConnections} from "./FragranceConnections";
import "./ProductVoices.css";

const platformNames={youtube:"YouTube",instagram:"Instagram",tiktok:"TikTok",website:"Web",other:"Original source"};
const types={en:{review:"Review",mention:"Mention",comparison:"Comparison",interview:"Interview",article:"Article"},sr:{review:"Recenzija",mention:"Pominjanje",comparison:"Poređenje",interview:"Intervju",article:"Članak"}};
export default function ProductVoices({productSlug,language="en"}){
 const lang=language==="sr"?"sr":"en";
 const sr=lang==="sr";
 const {rows,state,truncated}=useFragranceConnections("pdp",productSlug);
 const [expanded,setExpanded]=useState(false);
 const seenImpressions=useRef(new Set());
 const analyticsEnabled=useVoicesAnalytics(state==="ready"&&rows.length>0);
 if(state!=="ready"||!rows.length)return null;
 return <section className="pn-product-voices" aria-label={sr?"Global Voices — originalni sadržaj":"Global Voices — original content"}>
  <div className="pn-pv-heading"><span className="pn-pv-kicker">PLAYNICE · GLOBAL VOICES</span><h2>{sr?"Pogled iz drugog ugla.":"A different perspective."}</h2></div>
  <ul>{rows.slice(0,expanded?rows.length:3).map(row=><TrackedConnection key={row.id} connectionId={row.id} placement="pdp" enabled={analyticsEnabled} seen={seenImpressions}>
   <div className="pn-pv-copy"><a className="pn-pv-creator" href={"/global-voices/"+row.creatorId}>{row.creatorName}</a><span className="pn-pv-meta">{platformNames[row.platform]} · {types[lang][row.contentType]}{row.language?" · "+row.language.toUpperCase():""}</span>
   <a className="pn-pv-source" href={row.url} onClick={event=>trackVoicesOutbound(event,row.id,"pdp",analyticsEnabled)} onAuxClick={event=>trackVoicesOutbound(event,row.id,"pdp",analyticsEnabled)} target="_blank" rel={row.placementType==="reciprocal"?"sponsored nofollow noopener noreferrer":"noopener noreferrer"}>{row.title} <span aria-hidden="true">↗</span></a>
   {row.placementType==="reciprocal"&&<small className="pn-pv-disclosure">{sr?"Dogovorena uzajamna promocija.":"Agreed reciprocal promotion."}</small>}</div>
  </TrackedConnection>)}</ul>
  {rows.length>3&&<button type="button" className="pn-pv-more" aria-expanded={expanded} onClick={()=>setExpanded(v=>!v)}>{expanded?(sr?"Prikaži manje":"Show less"):(sr?"Prikaži sve":"Show all")}</button>}
  {truncated&&<p className="pn-pv-note">{sr?"Dodatni sadržaj može biti dostupan.":"Additional content may be available."}</p>}
 </section>;
}
